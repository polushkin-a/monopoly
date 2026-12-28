import { World, Body, Box, ConvexPolyhedron, Cylinder, Vec3 } from "cannon-es";
import { clearance, field, upward } from "./shared/dice.js";
import { edition } from "./shared/editions.js";
const vector = (...v) => new Vec3(...v);
const hz = 120;
export function throwInput(raw) {
  if (
    !raw ||
    !["x", "z", "vx", "vz", "shake"].every((k) => Number.isFinite(raw[k]))
  )
    return null;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const scale = 18 / Math.max(18, Math.hypot(raw.vx, raw.vz));
  return {
    x: clamp(raw.x, -field.reach, field.reach),
    z: clamp(raw.z, -field.reach, field.reach),
    vx: raw.vx * scale,
    vz: raw.vz * scale,
    shake: clamp(raw.shake, 0, 1),
    mix: Number.isFinite(raw.mix) ? raw.mix >>> 0 : 0,
  };
}
// Walls under a pointed roof, so that a die never comes to rest up there.
function gable(w, h, d) {
  const [x, z] = [w / 2, d / 2];
  return new ConvexPolyhedron({
    vertices: [
      [-x, 0, z],
      [x, 0, z],
      [0, h, z],
      [-x, 0, -z],
      [x, 0, -z],
      [0, h, -z],
    ].map((v) => vector(...v)),
    faces: [
      [0, 1, 2],
      [4, 3, 5],
      [1, 4, 5, 2],
      [3, 0, 2, 5],
      [0, 3, 4, 1],
    ],
  });
}
const solid = (p) => {
  const [x, z, w, d, h] = [p.x, p.z, p.w, p.d, p.h].map((n) => n / field.unit),
    wall = h * 0.5,
    round = p.kind === "round" || p.kind === "fountain";
  return {
    at: [x, z],
    sound: p.kind === "house" ? "house" : "rim",
    parts: round
      ? [
          [new Cylinder(w / 2, w / 2, wall, 8), wall / 2],
          [new Cylinder(0.05, w / 2, h - wall, 8), (h + wall) / 2],
        ]
      : [
          [new Box(vector(w / 2, wall / 2, d / 2)), wall / 2],
          [gable(w, h - wall, d), wall],
        ],
  };
};
// The shapes of an edition are made once.
const built = new Map();
function solidsOf(props) {
  if (!built.has(props)) built.set(props, props.map(solid));
  return built.get(props);
}
// A die behind a house could not be read.
const hidden = (x, z, props) =>
  props.some(
    (p) =>
      p.h > 1 &&
      Math.abs(x * field.unit - p.x) < p.w / 2 &&
      z * field.unit < p.z &&
      z * field.unit > p.z - p.d / 2 - p.h * 0.45,
  );
export function simulate(source = Math.random, raw, props = edition().props) {
  const hand = throwInput(raw);
  // Shifting a uniform number by any amount, modulo 1, leaves it uniform: the shake
  // decides which throw it is, while the odds of every face stay the same.
  let step = 0;
  const random = hand?.mix
    ? () =>
        (source() +
          (Math.imul(hand.mix, 1597334677 + 2 * step++) >>> 0) / 4294967296) %
        1
    : source;
  const { half, size } = field;
  for (let attempt = 0; attempt < 60; attempt++) {
    const world = new World({ gravity: vector(0, -24, 0), allowSleep: true });
    world.solver.iterations = 18;
    // Compare boxes, not spheres: the walls' spheres reach over the whole park and every
    // step paid for a full check against each of them. The throws stay the same.
    world.broadphase.useBoundingBoxes = true;
    Object.assign(world.defaultContactMaterial, {
      friction: 0.41,
      restitution: 0.41,
    });
    const surfaces = new Map();
    function wall(a, b, c, px, py, pz, sound = "rim") {
      const body = new Body({
        mass: 0,
        shape: new Box(vector(a, b, c)),
        position: vector(px, py, pz),
      });
      world.addBody(body);
      surfaces.set(body, sound);
    }
    wall(half + 1, 0.5, half + 1, 0, -0.5, 0, "floor");
    for (const sign of [-1, 1]) {
      wall(0.5, 9, half + 1, sign * (half + 0.5), 8, 0);
      wall(half + 1, 9, 0.5, 0, 8, sign * (half + 0.5));
    }
    for (const { at, parts, sound } of solidsOf(props)) {
      const body = new Body({ mass: 0, position: vector(at[0], 0, at[1]) });
      surfaces.set(body, sound);
      for (const [shape, y] of parts) body.addShape(shape, vector(0, y, 0));
      world.addBody(body);
    }
    // Without a hand the pair flies from the near right corner across the park.
    const aim = random() * 1.3 + 0.14,
      power = 9 + random() * 6;
    // A throw that did not count is repeated, harder and towards the open lawn.
    const push = (from, to) => (Math.sign(to - from) || 1) * attempt * 0.9;
    const spin = () => (random() * 2 - 1) * (hand ? 7 + hand.shake * 18 : 15);
    const dice = [-1, 1].map((sign) => {
      const body = new Body({
        shape: new Box(vector(size / 2, size / 2, size / 2)),
        mass: 1,
        position: hand
          ? vector(
              hand.x + sign * 0.91,
              1.65 +
                0.54 * hand.shake +
                clearance(hand.x + sign * 0.91, hand.z, props),
              hand.z,
            )
          : vector(3.6 + 0.8 * sign, 2.1 + random() * 0.85, 4.7 - 0.7 * sign),
        velocity: hand
          ? vector(
              hand.vx + sign * (0.6 + random() * 1.7) + push(hand.x, 3.5),
              1.4 + random() * 2 + hand.shake * 4.4,
              hand.vz + sign * (1.3 + random() * 1.6) + push(hand.z, 3.5),
            )
          : vector(
              -Math.cos(aim) * power + random() * 2 - 1,
              1 + random() * 2.5,
              -Math.sin(aim) * power + random() * 2 - 1,
            ),
        angularVelocity: vector(spin(), spin(), spin()),
        angularDamping: 0.29,
        linearDamping: 0.13,
        sleepSpeedLimit: 0.09,
        sleepTimeLimit: 0.18,
      });
      const u = random(),
        a = random() * Math.PI * 2,
        b = random() * Math.PI * 2;
      body.quaternion.set(
        Math.sqrt(1 - u) * Math.sin(a),
        Math.sqrt(1 - u) * Math.cos(a),
        Math.sqrt(u) * Math.sin(b),
        Math.sqrt(u) * Math.cos(b),
      );
      world.addBody(body);
      return body;
    });
    const frames = [],
      impacts = [];
    // Several contact points can support one die. Combine them per surface,
    // then ignore resting pressure and chatter from adjacent solver steps.
    const impulses = [new Map(), new Map()],
      last = [new Map(), new Map()];
    for (let i = 0; i < 6 * hz; i++) {
      if (i % 4 === 0) {
        const frame = dice.map((d) =>
          [...d.position.toArray(), ...d.quaternion.toArray()].map(
            (n) => Math.round(n * 1e5) / 1e5,
          ),
        );
        frames.push(frame);
        if (dice.every((d) => d.sleepState === Body.SLEEPING)) {
          const result = frame.map((row) => upward(row.slice(3)));
          if (
            result.every((n) => n.alignment > 0.999) &&
            frame.every(
              ([px, py, pz]) =>
                Math.abs(py - size / 2) < 0.02 &&
                Math.abs(px) < half &&
                Math.abs(pz) < half &&
                !hidden(px, pz, props),
            )
          )
            return {
              frames,
              impacts,
              values: result.map((n) => n.value),
              duration: Math.ceil(((frames.length - 1) * 1000) / 30),
            };
          break;
        }
      }
      world.step(1 / hz);
      for (const hits of impulses) hits.clear();
      for (const { bi, bj, multiplier, enabled } of world.contacts) {
        if (!enabled || multiplier <= 0) continue;
        const surface = surfaces.get(bi) ?? surfaces.get(bj) ?? "dice";
        const hits = impulses[bi === dice[0] || bj === dice[0] ? 0 : 1];
        hits.set(surface, (hits.get(surface) ?? 0) + multiplier / hz);
      }
      for (const [die, hits] of impulses.entries()) {
        for (const [kind, impulse] of hits) {
          if (impulse < 1 || i - (last[die].get(kind) ?? -Infinity) < 6)
            continue;
          last[die].set(kind, i);
          impacts.push({
            frame: (i + 1) / 4,
            kind,
            force: Math.min(1, Math.round(impulse * 10) / 100),
          });
        }
      }
    }
  }
  throw Error("Кубик встал на ребро. Повторите бросок.");
}
