import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate } from "./physics.js";
import { holds, makeRoute, reading, stepSounds, legAt } from "./src/events.js";
import { bindDice } from "./src/throw.js";
import { play } from "./src/sound.js";

function route(from, steps, bot = false, reduced = false) {
  return makeRoute(
    { revision: 1, players: [{ bot }] },
    { revision: 2, move: { player: 0, seq: 2, from, steps } },
    5000,
    reduced,
  );
}

test("A tap per tile, one accent at rest, including crossing start", () => {
  for (const bot of [false, true]) {
    const r = route(38, [{ to: 4 }], bot);
    const cues = stepSounds(r);
    assert.deepEqual(
      cues.map((c) => c.kind),
      [...Array(5).fill("step"), "land"],
    );
    cues.forEach((c, i) => {
      const { fraction } = legAt(r, r.start + c.at);
      assert.equal(Math.round(fraction * 6), i + 1);
      assert.equal(c.at, 600 + (i + 1) * (bot ? 170 : 210));
    });
    assert.equal(cues.at(-1).at, r.total);
  }
});

test("Jumps and reduced motion skip imaginary tiles, arrests walk backwards", () => {
  const jump = route(4, [{ to: 7 }, { to: 4 }]);
  assert.deepEqual(
    stepSounds(jump).map((c) => c.at),
    [810, 1020, 1230, jump.total],
  );
  const jail = route(28, [{ to: 30 }, { to: 10, arrest: true }]);
  assert.equal(stepSounds(jail).length, 22);
  assert.equal(stepSounds(jail).at(-1).at, jail.total);
  assert.deepEqual(stepSounds(route(1, [{ to: 12 }], false, true)), [
    { kind: "land", at: 0 },
  ]);
});

test("A drawn card stops the walk until its reader lets it go on", () => {
  assert.deepEqual(holds(route(4, [{ to: 7 }])), []);
  // The last card stays on the table anyway: nothing comes after it.
  assert.deepEqual(holds(route(4, [{ to: 7, card: 13 }])), []);
  const r = route(4, [
    { to: 7, card: 5 },
    { to: 10, arrest: true },
  ]);
  const [stop, ...rest] = holds(r);
  assert.equal(rest.length, 0);
  assert.equal(stop.leg, 0);
  assert.equal(stop.at, 600 + 3 * 210);
  assert.equal(r.legs[1].start, stop.at + reading);
  assert.equal(stop.resume, r.legs[1].start - 900);
  // While it waits, only the legs before the card are known: the figurine stands still.
  const held = { ...r, legs: r.legs.slice(0, stop.leg + 1) };
  assert.deepEqual(
    [legAt(held, r.start + 1e6).to, legAt(held, r.start + 1e6).fraction],
    [7, 1],
  );
});

function throwPair() {
  let x = 327;
  return simulate(
    () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296,
  );
}
test("Recorded impulse times follow the dice animation and fire once per hit", (t) => {
  const rolling = { id: 1, ...throwPair() };
  const hits = [];
  const live = {
    current: {
      game: {},
      rolling,
      onSound: (kind, force) => hits.push([kind, force]),
    },
  };
  const ctl = bindDice(
    new EventTarget(),
    live,
    () => null,
    () => {},
    new EventTarget(),
  );
  t.after(() => ctl.dispose());
  assert.deepEqual(
    new Set(rolling.impacts.map((h) => h.kind)),
    new Set(["floor", "dice", "rim", "house"]),
  );
  assert.ok(rolling.impacts.every((h) => h.force > 0 && h.force <= 1));
  ctl.draw(1000);
  ctl.draw(1092);
  assert.equal(hits.length, 0);
  for (let ms = 0; ms <= rolling.duration + 16; ms += 16) {
    ctl.draw(1092 + ms);
    ctl.draw(1092 + ms);
    assert.equal(
      hits.length,
      rolling.impacts.filter(
        (h) => h.frame <= (ms / rolling.duration) * (rolling.frames.length - 1),
      ).length,
    );
  }
  assert.deepEqual(
    hits,
    rolling.impacts.map((h) => [h.kind, h.force]),
  );
  const count = hits.length;
  ctl.draw(15000);
  assert.equal(hits.length, count);
  live.current.rolling = { ...rolling, id: 2, impacts: undefined };
  ctl.draw(16000);
  for (let ms = 0; ms < rolling.duration; ms += 16) ctl.draw(16092 + ms);
  assert.ok(hits.slice(count).some(([kind]) => kind === "floor"));
});

test("Board sounds have distinct waveforms, a stronger landing and softer rebounds", (t) => {
  const rendered = [];
  globalThis.AudioContext = class {
    sampleRate = 48000;
    state = "running";
    createBuffer(_, n) {
      const pcm = new Float32Array(n);
      return { getChannelData: () => pcm };
    }
    createGain() {
      return { gain: {}, connect() {} };
    }
    createBufferSource() {
      return {
        playbackRate: {},
        connect(node) {
          this.output = node;
          return node;
        },
        start() {
          const pcm = this.buffer.getChannelData(0);
          const rms = Math.sqrt(
            pcm.reduce((sum, x) => sum + x * x, 0) / pcm.length,
          );
          rendered.push({ pcm, rms: rms * this.output.gain.value });
        },
      };
    }
  };
  t.after(() => delete globalThis.AudioContext);
  for (const name of [
    "step",
    "land",
    "floor",
    "house",
    "rim",
    "dice",
    "rattle",
  ])
    play(name, 1);
  play("floor", 0.15);
  assert.equal(rendered.length, 8);
  assert.ok(rendered[1].rms > rendered[0].rms * 1.5);
  assert.ok(rendered[7].rms < rendered[2].rms * 0.5);
  assert.notDeepEqual(rendered[2].pcm, rendered[3].pcm);
  assert.ok(rendered.every((r) => Number.isFinite(r.rms) && r.rms > 0));
});
