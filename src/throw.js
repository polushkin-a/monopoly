import { Euler, Quaternion, Vector3 } from "three";
import { clearance, faces, field } from "../shared/dice.js";
import { edition } from "../shared/editions.js";

const limit = (n, min, max) => Math.max(min, Math.min(n, max));
export const rest = [
  [2.7, field.size / 2, 3.5, 0, 0.12, 0, 0.993],
  [4.3, field.size / 2, 3.7, 0, 0, 0.707107, 0.707107],
];
const axes = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
function normal(v) {
  return new Vector3(...axes[faces.indexOf(v)]);
}

// Compatibility for ongoing v1 games which send a result without any frames.
// A cube symmetry changes the face labels while retaining the collision path.
export function matchFaces(roll, values) {
  const rotations = values.map((v, i) =>
    new Quaternion().setFromUnitVectors(normal(v), normal(roll.values[i])),
  );
  for (const frame of roll.frames)
    frame.forEach((row, i) => {
      new Quaternion()
        .fromArray(row, 3)
        .multiply(rotations[i])
        .normalize()
        .toArray(row, 3);
    });
  return { ...roll, values };
}
export function legacyRest(values) {
  return rest.map((r, i) => [
    ...r.slice(0, 3),
    ...new Quaternion()
      .setFromUnitVectors(normal(values[i]), new Vector3(0, 1, 0))
      .toArray(),
  ]);
}

export function sampleGesture(hand, point, now) {
  const [x, z] = point;
  const elapsed = Math.max(8, now - hand.time);
  const dx = x - hand.x,
    dz = z - hand.z,
    dist = Math.hypot(dx, dz);
  // A sharp change of direction knocks the dice against each other.
  if (dist > 0.06 && dx * hand.vx + dz * hand.vz < 0) {
    hand.knocks = (hand.knocks ?? 0) + 1;
    hand.knock = now;
  }
  // The whole path of the hand is folded into one number. The server mixes it into
  // its own randomness: every shake changes the outcome, nobody can aim it.
  hand.mix =
    Math.imul(
      (hand.mix ?? 2166136261) ^ Math.round(x * 997 + z * 7919 + now),
      16777619,
    ) >>> 0;
  const k = 1 - Math.exp(-elapsed / 37);
  hand.vx += ((dx * 1000) / elapsed - hand.vx) * k;
  hand.vz += ((dz * 1000) / elapsed - hand.vz) * k;
  hand.shake = limit(
    hand.shake * Math.exp(-elapsed / 900) + dist * 0.088,
    0,
    1,
  );
  hand.turn += Math.min(0.85, dist * 0.65);
  hand.x = x;
  hand.z = z;
  hand.time = now;
}
export function releaseGesture(h, now) {
  const decay = Math.exp(-Math.max(0, now - h.time - 33) / 85);
  const strength = 15 / Math.max(15, Math.hypot(h.vx, h.vz));
  return {
    x: limit(h.x, -field.reach, field.reach),
    z: limit(h.z, -field.reach, field.reach),
    vx: h.vx * strength * decay,
    vz: h.vz * strength * decay,
    shake: h.shake,
    mix: h.mix ?? 0,
  };
}
function holdPose(h, t, props) {
  const a = releaseGesture(h, t);
  const hit = h.knock ? Math.exp(-(t - h.knock) / 80) : 0;
  const phase = h.turn + (t - h.start) * 0.0016 + hit * 0.5;
  return [-1, 1].map((sign) => {
    const q = new Quaternion().setFromEuler(
      new Euler(sign * phase, 0.38 + phase, sign * 0.55 * phase),
    );
    const x = a.x + sign * (0.91 - 0.24 * hit);
    return [
      x,
      1.65 +
        0.54 * a.shake +
        0.09 * Math.sin(phase * 3 + sign) +
        0.3 * hit * (0.6 + 0.4 * sign) +
        clearance(x, a.z, props),
      a.z,
      ...q.toArray(),
    ];
  });
}
// The server decides every throw, and its answer takes a moment. Until it comes the dice
// fly on from the hand the way physics.js will most likely send them, then the real
// flight takes over at the same moment of the throw.
// ponytail: houses are not in the way of this guess, it lasts a fraction of a second.
function flyOn(release, t) {
  const { half, size } = field,
    edge = half - size / 2;
  const dt = Math.min(0.05, Math.max(0, t - release.at) / 1000);
  release.at = Math.max(release.at, t);
  const bounce = (n, v) => (Math.abs(n) > edge && n * v > 0 ? -0.41 * v : v);
  release.pose = release.pose.map((row, i) => {
    const v = release.speed[i],
      p = row.slice(0, 3).map((n, k) => n + v[k] * dt);
    v[1] = p[1] < size / 2 && v[1] < 0 ? -0.41 * v[1] : v[1] - 24 * dt;
    v[0] = bounce(p[0], v[0]);
    v[2] = bounce(p[2], v[2]);
    const spin = new Quaternion().setFromAxisAngle(
      new Vector3(v[2], i ? 3 : -3, -v[0]).normalize(),
      release.spin * dt,
    );
    return [
      limit(p[0], -edge, edge),
      Math.max(size / 2, p[1]),
      limit(p[2], -edge, edge),
      ...spin
        .multiply(new Quaternion().fromArray(row, 3))
        .normalize()
        .toArray(),
    ];
  });
  return release.pose;
}
export function interpolate(a, b, u) {
  return a.map((row, i) => {
    const next = b[i];
    const q = new Quaternion()
      .fromArray(row, 3)
      .normalize()
      .slerp(new Quaternion().fromArray(next, 3).normalize(), u);
    return [
      ...row.slice(0, 3).map((v, j) => v + (next[j] - v) * u),
      ...q.toArray(),
    ];
  });
}

// Older servers only stream poses. A sharp change of velocity, after
// subtracting gravity, approximates an impulse between two 30 Hz frames.
function legacyImpacts(frames, props) {
  const hits = [];
  for (let frame = 1; frame < frames.length - 1; frame++) {
    frames[frame].forEach((pose, die) => {
      const delta = (k) =>
        30 *
        (frames[frame + 1][die][k] - 2 * pose[k] + frames[frame - 1][die][k]);
      const impulse = Math.hypot(delta(0), delta(1) + 24 / 30, delta(2));
      if (impulse < 1.65) return;
      const [x, y, z] = pose;
      const nearHouse = props.some(
        (p) =>
          p.kind === "house" &&
          Math.abs(x * field.unit - p.x) < p.w / 2 + 0.55 &&
          Math.abs(z * field.unit - p.z) < p.d / 2 + 0.55,
      );
      const kind =
        y < 0.94 && delta(1) > 1 ? "floor" : nearHouse ? "house" : "rim";
      const prev = hits.at(-1);
      if (prev?.kind === kind && frame - prev.frame < 2) return;
      hits.push({ frame, kind, force: Math.min(1, impulse / 10) });
    });
  }
  return hits;
}

// Both renderers use the same event timeline, even if a slow frame overlaps the result.
export function bindDice(canvas, live, pick, lock, target = window) {
  let hand,
    release,
    roll,
    impacts,
    nextImpact,
    from,
    started,
    lead,
    blend,
    shown = rest;
  const stop = (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  // A direct drag owns the pointer through release. A tap (or the pickup
  // button) keeps the pair in hand until the next press and release.
  function pickup(point = [3.5, 3.6], id = null) {
    if (hand || release || !live.current.canRoll) return false;
    const now = performance.now();
    hand = {
      id,
      x: point[0],
      z: point[1],
      vx: 0,
      vz: 0,
      turn: 0,
      shake: 0,
      time: now,
      start: now,
      latched: id === null,
      from: shown,
    };
    lock(true);
    canvas.style.cursor = "grabbing";
    live.current.setGrabbing(true);
    if (id !== null) canvas.setPointerCapture(id);
    return true;
  }
  function down(e) {
    if (hand) {
      stop(e);
      if (hand.id !== null || e.button !== 0) return;
      hand.id = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      const p = pick(e, false);
      if (p) sampleGesture(hand, p, performance.now());
      return;
    }
    if (e.button !== 0 || e.isPrimary === false) return;
    const p = pick(e, true);
    if (!p) return;
    stop(e);
    if (!live.current.canRoll) {
      live.current.onUnavailable?.();
      return;
    }
    pickup(p, e.pointerId);
  }
  function move(e) {
    if (!hand) {
      if (!e.buttons)
        canvas.style.cursor = pick(e, true)
          ? live.current.canRoll
            ? "grab"
            : "not-allowed"
          : "";
      return;
    }
    stop(e);
    if (hand.id !== null && hand.id !== e.pointerId) return;
    const point = pick(e, false);
    if (point) {
      const before = hand.knocks;
      sampleGesture(hand, point, performance.now());
      if (hand.knocks !== before) {
        live.current.onSound?.("rattle", hand.shake);
        globalThis.navigator?.vibrate?.(8 + Math.round(14 * hand.shake));
      }
    }
  }
  function cancel(e) {
    if (!hand || (e?.pointerId != null && e.pointerId !== hand.id)) return;
    const id = hand.id;
    hand = null;
    if (id !== null && canvas.hasPointerCapture(id))
      canvas.releasePointerCapture(id);
    lock(false);
    canvas.style.cursor = "";
    live.current.setGrabbing(false);
  }
  function toss() {
    if (!hand) return;
    if (!live.current.canRoll) {
      cancel();
      return;
    }
    const now = performance.now(),
      gesture = releaseGesture(hand, now);
    // The mean of the speeds simulate() gives a pair thrown like this.
    release = {
      pose: shown,
      time: now,
      at: now,
      spin: 5 + gesture.shake * 12,
      speed: [-1, 1].map((sign) => [
        gesture.vx + sign * 1.45,
        2.4 + gesture.shake * 4.4,
        gesture.vz + sign * 2.1,
      ]),
    };
    cancel();
    live.current.onThrow(gesture);
  }
  function up(e) {
    if (!hand || e.pointerId !== hand.id) return;
    stop(e);
    if (
      !hand.latched &&
      hand.turn < 0.105 &&
      performance.now() - hand.start < 230
    ) {
      hand.id = null;
      hand.latched = true;
      if (canvas.hasPointerCapture(e.pointerId))
        canvas.releasePointerCapture(e.pointerId);
    } else toss();
  }
  const events = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
  };
  for (const [name, fn] of Object.entries(events))
    canvas.addEventListener(name, fn, true);
  const escape = (e) => {
    if (e.key === "Escape") cancel();
  };
  target.addEventListener("keydown", escape);
  target.addEventListener("blur", cancel);
  return {
    pickup,
    toss,
    cancel,
    get held() {
      return !!hand;
    },
    draw(t) {
      const { game: s, rolling, canRoll } = live.current,
        { props } = edition(s?.edition);
      if (hand && !canRoll) cancel();
      if (rolling && roll?.id !== rolling.id) {
        roll = rolling;
        impacts = roll.impacts ?? legacyImpacts(roll.frames, props);
        nextImpact = 0;
        started = t;
        from = release ?? { pose: shown };
        // A thrown pair is in the air already: join its flight where it is by now.
        lead = release ? Math.min(600, Math.max(0, t - release.time)) : -92;
        blend = release ? 180 : 92;
        release = null;
      }
      if (release && t - release.time > 1900) release = null;
      if (hand) {
        const input = releaseGesture(hand, t);
        const power = Math.min(
          1,
          0.12 +
            0.53 * input.shake +
            (0.55 * Math.hypot(input.vx, input.vz)) / 10,
        );
        canvas
          .closest?.(".boardarea")
          ?.style.setProperty("--force", String(power));
        const lift = Math.min(1, Math.max(0, (t - hand.start) / 125));
        shown = interpolate(
          hand.from,
          holdPose(hand, t, props),
          1 - (1 - lift) ** 3,
        );
      } else if (release) shown = flyOn(release, t);
      else if (roll && (rolling || t - started < roll.duration - lead)) {
        const elapsed = Math.max(0, t - started + lead);
        const u =
          Math.min(1, elapsed / roll.duration) * (roll.frames.length - 1);
        const i = Math.floor(u);
        // Use the animation cursor (including the pickup or the lead), not the
        // socket arrival time. Skip stale hits after a suspended tab wakes.
        while (nextImpact < impacts.length && impacts[nextImpact].frame <= u) {
          const hit = impacts[nextImpact++];
          if (
            elapsed - (hit.frame * roll.duration) / (roll.frames.length - 1) <
            100
          )
            live.current.onSound?.(hit.kind, hit.force);
        }
        shown = interpolate(
          roll.frames[i],
          roll.frames[i + 1] || roll.frames[i],
          u - i,
        );
        if (t - started < blend)
          shown = interpolate(
            from.speed ? flyOn(from, t) : from.pose,
            shown,
            (t - started) / blend,
          );
      } else shown = s.resting ?? (s.lastRoll ? legacyRest(s.dice) : rest);
      return shown;
    },
    dispose() {
      cancel();
      for (const [name, fn] of Object.entries(events))
        canvas.removeEventListener(name, fn, true);
      target.removeEventListener("keydown", escape);
      target.removeEventListener("blur", cancel);
    },
  };
}
