import { bindDice } from "./throw.js";
import FlatDice from "./FlatDice.jsx";
import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { field } from "../shared/dice.js";
import {
  boardCamera,
  deep,
  half,
  jailAt,
  jailWide,
  pitch,
  standing,
} from "./view.js";
import { cellsOf, edition } from "../shared/editions.js";
import { paintedTile } from "./kit.js";
import { artFile } from "./Cards.jsx";
import { legAt } from "./events.js";
import {
  district,
  fountain,
  ball,
  box,
  mesh,
  cluster,
  die,
  floorY,
  park,
  parkScale,
  shop,
  pawn,
  model,
  drawing,
} from "./garden.js";

const narrow = pitch - 0.026,
  edge = half - deep / 2;
const flatStep = (v) => Math.max(-5, Math.min(5, Math.round(v / pitch)));
// Where a cell lies on the table: 0 far, 1 right, 2 near, 3 left.
const sideOf = (i) => (Math.floor(i / 10) + 2) % 4;
// The start is at the bottom right and play runs clockwise.
function pos(i) {
  const side = Math.floor(i / 10),
    n = i % 10,
    x = n ? (5 - n) * pitch : edge;
  return [
    [x, edge],
    [-edge, x],
    [-x, -edge],
    [edge, -x],
  ][side];
}

// Figurines pass the jail along its outer corner.
const bend = (i) => (i === 10 ? [-0.72, 0.74] : [0, 0]);
const way = (i) => pos(i).map((v, k) => v + bend(i)[k]);
// A point between two neighbouring cells, v may be fractional, and the hop there.
function along(v) {
  const a = Math.floor(v),
    u = v - a,
    [x, z] = way((a + 40) % 40),
    [xx, zz] = way((a + 41) % 40);
  return [x + (xx - x) * u, z + (zz - z) * u, Math.sin(u * Math.PI)];
}
// Where the policeman waits, and how he goes for a player and back. Null: at his post.
const post = pos(30).map((v, k) => v + [0.45, -0.4][k]);
function patrol({ start, leg }, t) {
  const begin = start + leg.start,
    end = begin + leg.duration,
    fetch = leg.from === 30 ? 0 : Math.min(900, leg.pause),
    dir = Math.sign(10 - leg.from),
    mix = (a, b, u) => a.map((v, k) => v + ((b[k] ?? 0) - v) * u);
  const beside = leg.from === 30 ? post : mix(way(leg.from), [0, 0], 0);
  if (leg.from !== 30) beside[0] += 0.6;
  // He keeps out of the way of the figurine that hops over the bars.
  const gate = way(10);
  gate[dir < 0 ? 0 : 1] += dir < 0 ? 0.75 : -0.75;
  if (t < begin - fetch) return null;
  if (t < begin) {
    const u = (t - begin + fetch) / fetch;
    return [...mix(post, beside, u), 3 * Math.sin(u * Math.PI)];
  }
  if (t < end) {
    const span = Math.abs(10 - leg.from),
      gone = ((t - begin) / leg.duration) * span + 0.8;
    const [x, z, hop] = along(leg.from + dir * Math.min(span, gone));
    const u = Math.min(1, (t - begin) / 250),
      last = Math.max(0, Math.min(1, gone - span + 0.2));
    const [px, pz] = mix(mix(beside, [x, z], u), gate, last);
    return [px, pz, hop * 0.4];
  }
  const back = (t - end - 900) / 2600;
  if (back < 0) return [...gate, 0];
  if (back >= 1) return null;
  const [x, z, hop] = along(10 + 20 * back);
  const near = Math.min(1, back * 8, (1 - back) * 8);
  return [...mix(back < 0.5 ? gate : post, [x, z], near), hop * 0.4];
}

// Drawings of the cells, decoded once and kept for every rebuild of the board.
const pictures = {};
async function loadPicture({ art }) {
  if (pictures[art]) return;
  const img = new Image();
  img.src = artFile({ art });
  await img.decode();
  pictures[art] = img;
}
const mix = (a, b, k) =>
  "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString();
// Paint the entire tile, including the area around the lettering.
function tileMap(b) {
  const c = document.createElement("canvas"),
    corner = b.i % 10 === 0,
    row = sideOf(b.i),
    side = !corner && row % 2 === 1,
    long = 650,
    short = 360,
    w = corner || side ? long : short,
    h = corner || !side ? long : short;
  c.width = w * 1.5;
  c.height = h * 1.5;
  const q = c.getContext("2d");
  q.scale(1.5, 1.5);
  const ink = "#17244d",
    tint = b.color,
    deepTint = mix(tint, ink, 0.55);
  q.fillStyle = b.panel;
  q.fillRect(0, 0, w, h);
  function text(str, max, x, y, width, color = ink) {
    let size = max;
    q.textAlign = "center";
    q.textBaseline = "middle";
    do q.font = "1000 " + size + 'px "Nunito Variable",Arial';
    while (q.measureText(str).width > width && --size > 20);
    q.fillStyle = color;
    q.fillText(str, x, y);
  }
  function title(x, y, width) {
    // Every word has its line, only short ones share it: "B. & O.", "New York".
    // A long name of one word breaks at its last hyphen: "Los-", "Angeles".
    const words = [],
      parts = b.name.split(
        /^\S{8,}$/.test(b.name) ? /(?<=-)(?=[^-]+$)/ : " ",
      );
    for (const word of parts) {
      const line = words.at(-1) + " " + word;
      if (words.length && line.length < 10 && /^\S{1,3} | \S{1,2}$/.test(line))
        words[words.length - 1] = line;
      else words.push(word);
    }
    words.forEach((str, k) =>
      text(
        str,
        words.length > 1 ? 54 : 66,
        x,
        y + (k - (words.length - 1) / 2) * 48,
        width,
      ),
    );
  }
  // Fills everything below y, the upper edge is a wave.
  function wave(x, y, ww, bottom, color, rise = 12) {
    q.fillStyle = color;
    q.beginPath();
    q.moveTo(x, bottom);
    q.lineTo(x, y);
    q.bezierCurveTo(
      x + ww * 0.3,
      y - rise * 2,
      x + ww * 0.6,
      y + rise * 2,
      x + ww,
      y - rise * 0.4,
    );
    q.lineTo(x + ww, bottom);
    q.fill();
  }
  // The drawing keeps clear of the foot, where the price is.
  function picture(x, y, pw, ph, foot) {
    q.save();
    q.beginPath();
    q.rect(x, y, pw, ph);
    q.clip();
    const img = pictures[b.art];
    if (img && b.scene) {
      // A whole scene is printed from edge to edge.
      // Above a foot it keeps its width, its top line of sky fills the rest.
      const room = ph - foot,
        wide = pw / img.width,
        k = foot ? wide : Math.max(wide, room / img.height),
        gap = room - img.height * k;
      if (gap > 0) q.drawImage(img, 0, 0, img.width, 1, x, y, pw, gap + 1);
      q.drawImage(
        img,
        x + (pw - img.width * k) / 2,
        y + (gap > 0 ? gap : gap * 0.15),
        img.width * k,
        img.height * k,
      );
      return q.restore();
    }
    const sky = q.createLinearGradient(0, y, 0, y + ph);
    sky.addColorStop(0, "#9fd8f6");
    sky.addColorStop(1, "#eefaff");
    q.fillStyle = sky;
    q.fillRect(x, y, pw, ph);
    wave(x, y + (ph - foot) * 0.74, pw, y + ph, mix(tint, "#ffffff", 0.35));
    if (img) {
      const k = 0.84 * Math.min(pw / img.width, (ph - foot) / img.height);
      q.drawImage(
        img,
        x + (pw - img.width * k) / 2,
        y + (ph - foot - img.height * k) / 2,
        img.width * k,
        img.height * k,
      );
    }
    q.restore();
  }
  const cost = b.price ?? (b.type === "tax" ? "−" + b.amount : ""),
    // With scenes every cell has a band, a quiet one without a district: so the
    // drawings and the words of a whole side stand in one line.
    band = b.group == null && !b.scene ? 0 : 92,
    bandColor = b.group == null ? mix(b.panel, deepTint, 0.22) : b.color;
  if (b.i === 10) {
    text(b.name, 104, w / 2, 556, w - 60);
    q.translate(98, 235);
    q.rotate(-Math.PI / 2);
    text(b.note, 58, 0, 0, 380, "#4f5a85");
  } else if (corner) {
    text(b.name, 104, w / 2, 500, w - 50);
    text(b.note, 58, w / 2, 588, w - 50, "#4f5a85");
  } else if (side) {
    // The band faces the park, the price stays at the outer edge, the name is over both.
    const left = row === 3,
      foot = cost || b.scene ? 232 : 0,
      room = w - band,
      head = 84;
    q.fillStyle = bandColor;
    if (band) q.fillRect(left ? room : 0, 0, band, h);
    text(b.name, 66, band * !left + room / 2, head / 2 + 3, room - 84);
    picture(left ? foot : band, head, room - foot, h - head, 0);
    q.fillStyle = cost ? deepTint : bandColor;
    if (foot) q.fillRect(left ? 0 : w - foot, head, foot, h - head);
    // The flag of the owner covers the very edge.
    if (cost)
      text(
        cost,
        84,
        left ? foot / 2 + 14 : w - foot / 2 - 14,
        head + (h - head) / 2 + 4,
        foot - 50,
        "#fff",
      );
  } else {
    const top = row === 0,
      start = !top && band ? band : 0,
      end = top ? h - band : h,
      foot = !cost && !b.scene ? 0 : top ? 84 : 112;
    q.fillStyle = bandColor;
    if (band) q.fillRect(0, top ? h - band : 0, w, band);
    // On the far side the flag of the owner covers the very edge.
    title(w / 2, start + (top ? 76 : 64), w - 18);
    // Houses rise in front of the far side: its prices keep off them, all in one line.
    const lift = top ? 128 - band : 0;
    picture(0, start + 126, w, end - start - 126, foot + lift);
    if (foot)
      wave(0, end - foot - lift, w, end, cost ? deepTint : bandColor, b.scene ? 0 : 8);
    if (cost) text(cost, 78, w / 2, end - foot - lift + (top ? 44 : 40), w - 30, "#fff");
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}
const houseScale = 0.94,
  up = new T.Vector3(0, 1, 0);
const spring = (u) =>
  u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
// Each player's seals share one texture. Loading a portrait after a trade
// updates only that player's texture, never the plot's new owner's badge.
function portraitMap({ color, art }) {
  const c = document.createElement("canvas");
  c.width = c.height = 192;
  const q = c.getContext("2d");
  for (const [radius, tone] of [[95, "#fffdf1"], [88, color], [74, "#fffdf1"]]) {
    q.beginPath();
    q.arc(96, 96, radius, 0, Math.PI * 2);
    q.fillStyle = tone;
    q.fill();
  }
  q.clip();
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const image = new Image();
  image.onload = () => {
    q.drawImage(image, 6, 8, 180, 180);
    map.needsUpdate = true;
  };
  image.src = artFile({ art });
  map.addEventListener("dispose", () => { image.onload = null; });
  return map;
}
// A lot in pledge: its tile goes dark under a ribbon that can be read from afar.
function pledgeMap(side) {
  const c = document.createElement("canvas"),
    [w, h] = side ? [650, 360] : [360, 650];
  c.width = w;
  c.height = h;
  const q = c.getContext("2d");
  q.fillStyle = "rgba(24, 28, 48, .58)";
  q.fillRect(0, 0, w, h);
  q.translate(w / 2, h / 2);
  q.rotate(-0.3);
  q.fillStyle = "#c8402f";
  q.fillRect(-w, -52, 2 * w, 104);
  q.fillStyle = "#fffdf1";
  q.fillRect(-w, -44, 2 * w, 4);
  q.fillRect(-w, 40, 2 * w, 4);
  q.font = '1000 74px "Nunito Variable",Arial';
  q.textAlign = "center";
  q.textBaseline = "middle";
  q.fillText("Залог", 0, 3);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}
// Where the drawing or the model of a corner stands and how large it is.
const stands = {
  0: [0, 0.2, 1.2],
  10: [...jailAt, jailWide],
  20: [0, 0.1, 1.2],
  30: [-0.36, 0.02, 1.1],
};
function buildBoard(scene, { cells: plan, pieces }) {
  const portraits = new Map();
  const tiles = [],
    lots = [],
    cells = [];
  for (const b of plan) {
    const i = b.i,
      [x, z] = pos(i),
      side = sideOf(i),
      corner = i % 10 === 0;
    const w = corner || side % 2 ? deep : narrow,
      d = corner || !(side % 2) ? deep : narrow;
    const group = cluster(scene, x, 0.23, z);
    const base = paintedTile(group, w, d, tileMap(b));
    // A raised, rounded enamel edge sits behind the selected tile.
    const trim = box(
      group,
      0,
      -0.038,
      0,
      w + 0.079,
      0.179,
      d + 0.079,
      "#139d85",
      0.02,
    );
    trim.visible = false;
    cells.push({ group, base, trim });
    base.userData.index = i;
    tiles.push(base);
    if (corner) {
      const [u, v, size] = stands[i];
      if (b.model) model(group, b.model, u, 0.089, v, size);
      else drawing(group, b.art, u, 0.1, v, size);
    }
    // Houses stand on the coloured band, next to the park.
    const inner = deep / 2 - 0.148;
    const u = side === 1 ? -inner : side === 3 ? inner : 0;
    const v = side === 0 ? inner : side === 2 ? -inner : 0;
    if (!b.price) continue;
    // Ownership is on the outside edge, independent of the district stripe.
    const flag = cluster(group, 0, 0.098, 0);
    flag.rotation.y = (-side * Math.PI) / 2;
    const out = -deep / 2;
    const stripe = box(flag, 0, 0.03, out, 1.1, 0.11, 0.17, "#fff", 0.015);
    box(flag, 0, 0.019, out, narrow, 0.06, 0.215, "#fffdf1", 0.01);
    const pledge = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    );
    pledge.userData.side = side % 2;
    pledge.rotation.x = -Math.PI / 2;
    pledge.position.y = 0.086;
    pledge.visible = false;
    group.add(pledge);
    // Keep the portrait upright as the board rotates.
    const seal = new T.Sprite(
      new T.SpriteMaterial({ depthWrite: false, transparent: true }),
    );
    seal.scale.setScalar(0.56);
    seal.position.set(side % 2 ? 0 : 0.36, 0.21, out - 0.14);
    flag.add(seal);
    const lot = cluster(group, u, 0.098, v, houseScale);
    if (side % 2) lot.rotation.y = Math.PI / 2;
    lots.push({ i, flag, stripe, pledge, seal, lot, level: -1 });
  }
  // Once more when the font has come.
  function letter() {
    const maps = [pledgeMap(false), pledgeMap(true)];
    for (const { pledge } of lots) {
      pledge.material.map?.dispose();
      pledge.material.map = maps[pledge.userData.side];
      pledge.material.needsUpdate = true;
    }
  }
  letter();
  return {
    tiles,
    letter,
    dispose() {
      for (const l of lots) l.seal.material.map = null;
      for (const map of portraits.values()) map.dispose();
    },
    lift: (i) => cells[i].group.position.y - 0.23,
    // New houses drop onto the plot and settle.
    tick(t) {
      for (const l of lots)
        if (l.changed) {
          l.born ??= t;
          const u = Math.min(1, (t - l.born) / 620);
          l.lot.scale.setScalar(houseScale * Math.max(0.01, spring(u)));
          l.lot.position.y = 0.098 + 1.6 * (1 - Math.min(1, u * 1.7)) ** 2;
          if (u === 1) l.changed = l.born = undefined;
        }
    },
    highlight(selected, current, hovered, reduced) {
      for (const [i, c] of cells.entries()) {
        const pressed = i === selected,
          over = i === hovered,
          active = i === current;
        const rise = pressed ? 0.217 : over ? 0.158 : active ? 0.055 : 0;
        c.group.position.y +=
          (0.23 + rise - c.group.position.y) * (reduced ? 1 : 0.24);
        const state = pressed ? 3 : over ? 2 : active ? 1 : 0;
        if (c.state === state) continue;
        c.state = state;
        c.trim.visible = !!state;
        c.trim.material.color.set(
          pressed ? "#22b8a8" : over ? "#ffc93c" : "#ff6f52",
        );
        c.base.material.color.set(
          pressed ? 0xe6fff9 : over ? 0xfff9ea : 0xf5f8ff,
        );
      }
    },
    update(g) {
      for (const l of lots) {
        const a = g.assets[l.i];
        l.flag.visible = a.owner !== null;
        l.pledge.visible = a.mortgaged;
        if (l.flag.visible) {
          l.stripe.material.color.set(g.players[a.owner].color);
          const owner = g.players[a.owner];
          const id = owner.piece ?? owner.id;
          if (!portraits.has(id)) portraits.set(id, portraitMap(pieces[id]));
          if (l.seal.material.map !== portraits.get(id)) {
            l.seal.material.map = portraits.get(id);
            l.seal.material.needsUpdate = true;
          }
        }
        if (a.buildings !== l.level) {
          l.changed = l.level >= 0;
          l.born = undefined;
          l.level = a.buildings;
          l.lot.traverse((o) => {
            o.geometry?.dispose();
            o.material?.dispose();
          });
          l.lot.clear();
          if (l.level) shop(l.lot, plan[l.i].color, l.level);
        }
      }
    },
  };
}
export default function Board({
  game,
  rolling,
  selected,
  onSelect,
  controlRef,
  canRoll,
  onThrow,
  setGrabbing,
  onUnavailable,
  pointed,
  route,
  theme,
  onHover,
  onSound,
}) {
  const host = useRef(null),
    live = useRef(),
    [fallback, setFallback] = useState(false);
  live.current = {
    game,
    rolling,
    selected,
    onSelect,
    canRoll,
    onThrow,
    setGrabbing,
    onUnavailable,
    pointed,
    route,
    onHover,
    onSound,
  };
  useEffect(() => {
    const el = host.current;
    if (fallback) return;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFallback(true);
      return;
    }
    const canvas = renderer.domElement;
    el.appendChild(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(14, 1, 0.1, 120);
    const controls = boardCamera(el, renderer, camera);
    scene.add(new T.HemisphereLight("#ffffff", "#d5d9ee", 1.75));
    const sun = new T.DirectionalLight("#fff6e4", 2.05);
    sun.position.set(-5, 12, 5);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -11.5,
      right: 11.5,
      top: 11.5,
      bottom: -11.5,
      near: 0.1,
      far: 36,
    });
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.normalBias = 0.018;
    sun.shadow.bias = -0.0002;
    scene.add(sun);
    const look = edition(game.edition),
      { cells } = look;
    district(scene, look, theme);
    const table = buildBoard(scene, look);
    const sprays = look.props
      .filter((p) => p.kind === "fountain")
      .map((p) => fountain(cluster(park(scene), p.x, 0, p.z)));
    for (const spray of sprays) spray(0);
    let disposed = false;
    const redraw = (o) => {
      o.material.map.dispose();
      o.material.map = tileMap(cells[o.userData.index]);
      o.material.needsUpdate = true;
    };
    (async () => {
      await document.fonts.load('900 42px "Nunito Variable"', "Пасека");
      if (!disposed) {
        table.tiles.forEach(redraw);
        table.letter();
      }
      // The board is playable from the start, drawings come as they load.
      for (const o of table.tiles) {
        const b = cells[o.userData.index];
        if (b.i % 10 === 0 || pictures[b.art]) continue;
        loadPicture(b)
          .then(() => disposed || redraw(o))
          .catch(() => {});
      }
    })();
    const arena = cluster(scene, 0, floorY, 0, field.unit * parkScale);
    const dice = [die(arena, "#fffbee"), die(arena, "#fffbee")];
    const pieces = game.players.map((p) => pawn(scene, look.pieces[p.piece ?? p.id]));
    const officer = pawn(scene, look.officer);
    // What ties the prisoner to the policeman.
    const rope = mesh(
      scene,
      new T.CylinderGeometry(0.022, 0.022, 1, 8),
      "#ffc93c",
      0,
      0,
      0,
    );
    rope.visible = false;
    // Every figurine's shift from the walking line and its size, eased every frame.
    const shifts = [];
    let arrest = null,
      before = 0;
    const fallen = live.current.game.players.map((p) => p.bankrupt);
    const ray = new T.Raycaster(),
      pointer = new T.Vector2();
    let down = null,
      hovered = null;
    function aim(e) {
      const r = canvas.getBoundingClientRect();
      pointer.set(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      );
      ray.setFromCamera(pointer, camera);
      return r;
    }
    function tileAt(e) {
      aim(e);
      return (
        ray.intersectObjects(table.tiles, false)[0]?.object.userData.index ??
        null
      );
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -floorY - 0.4);
    const controller = bindDice(
      canvas,
      live,
      (e, hit) => {
        const r = aim(e);
        if (hit) {
          if (down) return null;
          // The projected silhouette and a small touch halo both count as a pickup.
          const near = dice.some((d) => {
            const center = d.getWorldPosition(new T.Vector3()).project(camera);
            const dx = ((pointer.x - center.x) * r.width) / 2,
              dy = ((pointer.y - center.y) * r.height) / 2;
            const size =
              (r.height * camera.projectionMatrix.elements[5] * arena.scale.x) /
              (2 * camera.position.length());
            return (
              Math.hypot(dx, dy) <
              Math.max(e.pointerType === "touch" ? 29 : 19, size * 0.86 + 5)
            );
          });
          if (!near && !ray.intersectObjects(dice, true).length) return null;
          hovered = null;
        }
        const pt = ray.ray.intersectPlane(plane, new T.Vector3());
        return pt
          ? [
              (pt.x - arena.position.x) / arena.scale.x,
              (pt.z - arena.position.z) / arena.scale.x,
            ]
          : null;
      },
      () => {
        down = null;
        hovered = null;
      },
    );
    controlRef.current = {
      ...controls,
      pickup: () => controller.pickup(),
      cancel: () => controller.cancel(),
      toss: () => controller.toss(),
    };
    // Dice get first refusal in the capture phase. Only a background drag may rotate.
    // The right button or two fingers move an enlarged board.
    const fingers = new Map();
    const middle = (x, y) => {
      const r = el.getBoundingClientRect();
      return [x - r.left - r.width / 2, r.top + r.height / 2 - y];
    };
    const wheel = (e) => {
      e.preventDefault();
      if (controller.held) return;
      const delta = e.deltaY * (e.deltaMode ? 33 : 1);
      controls.zoom(
        Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0015)),
        middle(e.clientX, e.clientY),
      );
    };
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onpointerdown = (e) => {
      if (controller.held) return;
      if (e.pointerType === "touch") {
        fingers.set(e.pointerId, [e.clientX, e.clientY]);
        if (fingers.size > 1) {
          down = null;
          return;
        }
      }
      if ((e.button !== 0 && e.button !== 2) || down || e.isPrimary === false)
        return;
      down = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        drag: false,
        move: e.button === 2,
      };
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (fingers.size === 2 && fingers.has(e.pointerId)) {
        const pair = () => {
          const [a, b] = [...fingers.values()];
          return {
            x: (a[0] + b[0]) / 2,
            y: (a[1] + b[1]) / 2,
            gap: Math.max(12, Math.hypot(a[0] - b[0], a[1] - b[1])),
          };
        };
        const was = pair();
        fingers.set(e.pointerId, [e.clientX, e.clientY]);
        const now = pair();
        controls.move(now.x - was.x, now.y - was.y);
        controls.zoom(now.gap / was.gap, middle(now.x, now.y));
        return;
      }
      if (down && down.id === e.pointerId) {
        const dx = e.clientX - down.x,
          dy = e.clientY - down.y;
        if (!down.drag && Math.hypot(dx, dy) < 5) return;
        down.drag = true;
        hovered = null;
        if (controls.enlarged && down.move) controls.move(dx, dy);
        else controls.rotate(dx, dy);
        down.x = e.clientX;
        down.y = e.clientY;
      } else if (
        !down &&
        !controller.held &&
        !e.buttons &&
        e.pointerType !== "touch"
      ) {
        hovered = canvas.style.cursor ? null : tileAt(e);
        if (hovered != null) canvas.style.cursor = "pointer";
        live.current.onHover?.(hovered);
      }
    };
    canvas.onpointerleave = () => {
      hovered = null;
      live.current.onHover?.(null);
    };
    canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
      fingers.delete(e.pointerId);
      if (down?.id === e.pointerId) down = null;
    };
    canvas.onpointerup = (e) => {
      fingers.delete(e.pointerId);
      if (!down || down.id !== e.pointerId) return;
      const tap =
        !down.drag &&
        !down.move &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6;
      down = null;
      if (tap) {
        const i = tileAt(e);
        if (i != null) live.current.onSelect(i);
      }
    };
    let lastGame, frame;

    // The route outlives the state that brought it: a quick purchase must not cut a walk short.
    const legOf = (p, i, t) => {
      const r = live.current.route;
      return r?.player === i && r.to === p.pos
        ? legAt(r, t)
        : { from: p.pos, to: p.pos, fraction: 1 };
    };
    const whereabouts = (s, i, t) => {
      const leg = legOf(s.players[i], i, t);
      return leg.fraction === 1 ? leg.to : null;
    };
    const animate = (t) => {
      const { game: s, selected } = live.current;
      if (lastGame !== s) {
        table.update(s);
        lastGame = s;
      }
      if (!reduced) for (const spray of sprays) spray(t);
      table.tick(t);
      const poses = controller.draw(t);
      dice.forEach((die, i) => {
        die.position.fromArray(poses[i]);

        die.quaternion.fromArray(poses[i], 3).normalize();
      });
      table.highlight(
        selected,
        s.auction?.index ?? whereabouts(s, s.turn, t),
        live.current.pointed ?? hovered,
        reduced,
      );
      s.players.forEach((p, i) => {
        const path = legOf(p, i, t),
          m = pieces[i];
        const f = path.fraction,
          dist = path.arrest
            ? path.to - path.from
            : (path.to - path.from + 40) % 40;
        const v = path.from + f * dist;
        let [x, z, air] = along(v);
        if (path.jump) {
          const a = way(path.from),
            b = way(path.to);
          x = a[0] + (b[0] - a[0]) * f;
          z = a[1] + (b[1] - a[1]) * f;
          air = Math.sin(f * Math.PI);
        }
        // On the way to the jail nobody is a prisoner yet.
        const mates = s.players.filter(
          (q) => !q.bankrupt && q.pos === path.to && q.jail === p.jail,
        );
        const wide = path.to % 10 === 0 || sideOf(path.to) % 2 ? 3 : 2;
        const rest = standing(
            path.to,
            Math.max(0, mates.indexOf(p)),
            Math.max(1, mates.length),
            wide,
            p.jail && path.to === 10,
          ),
          goal =
            f === 1
              ? [
                  rest[0] - bend(path.to)[0],
                  rest[1] - bend(path.to)[1],
                  rest[2],
                ]
              : [0, 0, 1.2];
        const shift = (shifts[i] ??= goal);
        const ease = reduced ? 1 : 1 - Math.exp(-(t - before) / 85);
        shifts[i] = shift.map((n, k) => n + (goal[k] - n) * ease);
        const [sx, sz, size] = shifts[i];
        // In and out of the jail figurines go over the bars.
        const away = Math.hypot(goal[0] - sx, goal[1] - sz),
          over =
            path.to === 10 && f === 1 && away > 0.02
              ? Math.sin(Math.PI * Math.min(1, away / 1.5))
              : 0;
        const lift = air * (path.jump ? 3 : 0.5) + over;
        // Cardboard neighbours lean alike: a hair of height keeps them out of one plane.
        m.position.set(
          x + sx,
          0.33 + i * 0.012 + lift + table.lift(path.to) * f,
          z + sz,
        );
        // Stretch in the air, squash on landing, breathe while it is this player's turn.
        const idle =
            f === 1 && i === s.turn && !reduced ? 0.03 * Math.sin(t / 260) : 0,
          tall = f < 1 ? 0.9 + 0.24 * air : 1 + idle;
        m.rotation.set(0, controls.yaw, 0);
        m.scale.set(size * (2 - tall), size * tall, size * (2 - tall));
        m.visible = !p.bankrupt;
        if (p.bankrupt && fallen[i] !== true) {
          fallen[i] ||= t;
          const k = reduced ? 1 : Math.min(1, (t - fallen[i]) / 1100);
          m.visible = k < 1;
          m.rotation.z = -1.5 * Math.min(1, k * 1.8) ** 2;
          m.position.y -= Math.max(0, k - 0.6) * 1.6;
          if (k === 1) fallen[i] = true;
        }
      });
      before = t;
      // He finishes his round even if the next roll has already begun.
      const r = live.current.route,
        leg = r?.legs.find((l) => l.arrest);
      if (leg && arrest?.seq !== r.seq)
        arrest = { seq: r.seq, start: r.start, player: r.player, leg };
      const spot = arrest && !reduced ? patrol(arrest, t) : null;
      const [ox, oz, oy] = spot ?? [...post, table.lift(30)];
      officer.position.set(ox, 0.33 + oy, oz);
      officer.rotation.y = controls.yaw;
      officer.scale.setScalar(spot ? 1.15 : 1.25);
      const led =
        spot &&
        t >= arrest.start + arrest.leg.start &&
        t < arrest.start + arrest.leg.start + arrest.leg.duration;
      rope.visible = !!led;
      if (led) {
        const hand = officer.position.clone().setY(officer.position.y + 0.42),
          held = pieces[arrest.player].position.clone();
        held.y += 0.42;
        rope.position.copy(hand).add(held).multiplyScalar(0.5);
        const line = held.sub(hand);
        rope.scale.y = line.length();
        rope.quaternion.setFromUnitVectors(up, line.normalize());
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      disposed = true;
      table.dispose();
      cancelAnimationFrame(frame);
      canvas.removeEventListener("wheel", wheel);
      canvas.oncontextmenu =
        canvas.onpointerdown =
        canvas.onpointerup =
        canvas.onpointermove =
        canvas.onpointercancel =
        canvas.onlostpointercapture =
        canvas.onpointerleave =
          null;
      controller.dispose();
      controls.dispose();
      controlRef.current = null;
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [game.edition, fallback, theme?.frame, theme?.ground]);
  if (fallback)
    return (
      <div className="flat">
        {cellsOf(game).map((b) => {
          const [x, z] = pos(b.i);
          const owner = game.players[game.assets[b.i]?.owner];
          return (
            <button
              key={b.i}
              className={game.assets[b.i]?.mortgaged ? "pledged" : undefined}
              style={{
                gridColumn: 6 + flatStep(x),
                gridRow: 6 + flatStep(z),
                borderTopColor: b.color,
                boxShadow:
                  game.assets[b.i]?.owner != null
                    ? "inset 0 -5px " +
                      game.players[game.assets[b.i].owner].color
                    : "none",
              }}
              onClick={() => onSelect(b.i)}
            >
              <img alt="" src={artFile(b)} />
              {owner && <img className="flatOwner" alt={owner.name} src={artFile(edition(game.edition).pieces[owner.piece ?? owner.id])} style={{ borderColor: owner.color }} />}
              {b.name}
              <span className="flatPawns">
                {game.players
                  .filter((p) => p.pos === b.i && !p.bankrupt)
                  .map((p) => (
                    <img
                      key={p.id}
                      alt={p.name}
                      src={artFile(edition(game.edition).pieces[p.piece ?? p.id])}
                      style={{ borderColor: p.color }}
                    />
                  ))}
              </span>
            </button>
          );
        })}
        <div className="flatCenter">
          <FlatDice live={live} controlRef={controlRef} />
          <span>
            {rolling
              ? "Бросок…"
              : game.lastRoll
                ? game.dice.join(" + ")
                : "City Estates"}
          </span>
          <small>
            Браузер не показывает 3D. Включите в его настройках аппаратное
            ускорение и обновите страницу.
          </small>
        </div>
      </div>
    );
  return (
    <div
      ref={host}
      className="canvas-host"
      aria-label="Игровое поле. Поверните мышью или выберите участок."
    />
  );
}
