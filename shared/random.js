// The same in Node.js and in a browser.
export const randomUUID = () => crypto.randomUUID();
export function randomInt(min, max) {
  if (max === undefined) [min, max] = [0, min];
  const span = max - min,
    limit = 2 ** 32 - (2 ** 32 % span),
    box = new Uint32Array(1);
  do crypto.getRandomValues(box);
  while (box[0] >= limit);
  return min + (box[0] % span);
}

// SHA-256 at once: crypto.subtle only answers later.
const primes = [];
for (let n = 2; primes.length < 64; n++)
  if (primes.every((p) => n % p)) primes.push(n);
const bits = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0;
const K = primes.map((p) => bits(Math.cbrt(p)));
const turn = (x, n) => (x >>> n) | (x << (32 - n));
export function sha256(text) {
  const bytes = new TextEncoder().encode(text),
    blocks = new DataView(
      new ArrayBuffer(Math.ceil((bytes.length + 9) / 64) * 64),
    );
  new Uint8Array(blocks.buffer).set(bytes);
  blocks.setUint8(bytes.length, 128);
  blocks.setUint32(blocks.byteLength - 4, bytes.length * 8);
  const hash = primes.slice(0, 8).map((p) => bits(Math.sqrt(p)));
  for (let at = 0; at < blocks.byteLength; at += 64) {
    const w = [];
    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = blocks.getInt32(at + i * 4);
      else {
        const x = w[i - 15],
          y = w[i - 2];
        w[i] =
          (w[i - 16] +
            w[i - 7] +
            (turn(x, 7) ^ turn(x, 18) ^ (x >>> 3)) +
            (turn(y, 17) ^ turn(y, 19) ^ (y >>> 10))) |
          0;
      }
      const t =
        h +
        (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) +
        ((e & f) ^ (~e & g)) +
        K[i] +
        w[i];
      const u =
        (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) +
        ((a & b) ^ (a & c) ^ (b & c));
      [a, b, c, d, e, f, g, h] = [(t + u) | 0, a, b, c, (d + t) | 0, e, f, g];
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => (hash[i] = (hash[i] + v) | 0));
  }
  return hash.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
}
