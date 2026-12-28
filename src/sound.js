// All sounds are synthesised, so there are no audio files to load.
let ctx;
export function unlockSound() {
  try {
    ctx ??= new AudioContext({ latencyHint: "interactive" });
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  } catch {
    // The game is also playable without Web Audio.
  }
}

// Each material rings at a few inharmonic frequencies. Values are frequency
// in Hz, decay time in milliseconds and amplitude. The higher modes die first.
const materials = {
  stamp: [[148, 29, 0.62], [337, 15, 0.36], [866, 8, 0.32], [1820, 5, 0.16]],
  step: [
    [430, 14, 0.53],
    [965, 8, 0.29],
    [1910, 4, 0.18],
  ],
  land: [
    [265, 22, 0.58],
    [575, 13, 0.32],
    [1210, 8, 0.26],
    [2130, 4, 0.15],
  ],
  floor: [
    [196, 16, 0.43],
    [487, 10, 0.36],
    [1190, 6, 0.32],
    [2460, 3, 0.21],
  ],
  house: [
    [350, 24, 0.45],
    [785, 17, 0.4],
    [1505, 9, 0.34],
    [2670, 5, 0.15],
  ],
  rim: [
    [610, 12, 0.48],
    [1335, 7, 0.36],
    [2405, 5, 0.24],
  ],
  dice: [
    [1135, 9, 0.34],
    [2150, 6, 0.49],
    [3430, 4, 0.33],
    [4735, 2, 0.15],
  ],
};
const samples = new Map();
function strike(kind, strength, pitch = 1) {
  let buffer = samples.get(kind);
  if (!buffer) {
    const rate = ctx.sampleRate;
    buffer = ctx.createBuffer(1, Math.ceil(rate * 0.14), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      let v = (Math.random() * 2 - 1) * 0.28 * Math.exp(-t * 440);
      for (const [freq, decay, gain] of materials[kind])
        v +=
          gain *
          Math.sin(2 * Math.PI * freq * t) *
          Math.exp((-1000 * t) / decay);
      data[i] = v * Math.min(1, t * 3600, (data.length - i) / 100);
    }
    samples.set(kind, buffer);
  }
  const src = ctx.createBufferSource(),
    gain = ctx.createGain();
  src.buffer = buffer;
  src.playbackRate.value = pitch * (0.94 + Math.random() * 0.12);
  gain.gain.value = strength;
  src.connect(gain).connect(ctx.destination);
  src.start();
}
function tone(freq, at, length, volume, type = "sine", slide = freq) {
  const osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    t = ctx.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(slide, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}
function knock(freq, at, length, volume) {
  const size = Math.ceil(ctx.sampleRate * length),
    buffer = ctx.createBuffer(1, size, ctx.sampleRate),
    data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 3;
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  src.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = freq;
  gain.gain.value = volume;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(ctx.currentTime + at);
}
const coins = (n) => {
  for (let i = 0; i < n; i++) {
    tone(1180 + i * 90, i * 0.07, 0.13, 0.05, "triangle");
    tone(1770 + i * 90, i * 0.07 + 0.03, 0.16, 0.035, "triangle");
  }
};
const gavel = (at) => {
  knock(420, at, 0.12, 0.9);
  tone(150, at, 0.14, 0.22, "sine", 70);
};
const notes = (list, gap, length, volume = 0.06) =>
  list.forEach((f, i) => tone(f, i * gap, length, volume, "triangle"));
const library = {
  stamp: () => {
    strike("stamp", 0.39);
    knock(1100, 0, 0.048, 0.38);
    knock(1950, 0.105, 0.038, 0.16);
  },
  step: () => strike("step", 0.15),
  land: () => strike("land", 0.26),
  rattle: (force = 0.5) => strike("dice", 0.045 + 0.115 * force, 0.8),
  floor: (force) => strike("floor", 0.235 * force ** 0.72),
  house: (force) => strike("house", 0.245 * force ** 0.72),
  rim: (force) => strike("rim", 0.19 * force ** 0.72),
  dice: (force) => strike("dice", 0.2 * force ** 0.72),
  card: () => knock(2600, 0, 0.09, 0.28),
  gain: () => coins(4),
  pay: () => {
    coins(2);
    tone(330, 0.12, 0.2, 0.05, "triangle", 220);
  },
  gavel: () => gavel(0),
  sold: () => {
    gavel(0);
    gavel(0.2);
    gavel(0.48);
    notes([523, 659, 784], 0.09, 0.2);
  },
  build: () => {
    knock(700, 0.3, 0.08, 0.6);
    knock(900, 0.46, 0.06, 0.4);
    notes([523, 784], 0.12, 0.18);
  },
  bad: () => notes([311, 233], 0.16, 0.3, 0.07),
  jail: () => {
    knock(900, 0, 0.3, 0.6);
    tone(196, 0, 0.5, 0.1, "square", 98);
  },
  good: () => notes([523, 659, 784], 0.08, 0.2),
  turn: () => notes([659, 880], 0.1, 0.18, 0.05),
  win: () => notes([523, 659, 784, 1047, 784, 1047], 0.14, 0.4, 0.08),
};
export function play(name, value) {
  if (!Object.hasOwn(library, name) || globalThis.document?.hidden) return;
  try {
    if (!ctx || ctx.state !== "running") unlockSound();
    if (ctx?.state !== "running") return;
    library[name](value);
  } catch {}
}
