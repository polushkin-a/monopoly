import * as T from "three";
import {
  ball,
  batch,
  box,
  cluster,
  cylinder,
  gable,
  inkColor,
  mesh,
} from "./kit.js";
import { deckSize, faces, field } from "../shared/dice.js";
export * from "./kit.js";
import { model } from "./figures.js";
import { deep, half } from "./view.js";
import { file as publicFile } from "./link.js";
export { model };
export { pawn } from "./figures.js";

// The lawn, both in the world and in the park.
export const floorY = 0.257;
// The park, 9.52 wide, fills what the cells leave.
export const parkScale = (half - deep) / 4.78;
export const park = (scene) =>
  cluster(scene, 0, floorY * (1 - parkScale), 0, parkScale);
// A drawing that stands on the board and always faces the camera. The point is the
// near corner of the ground it is drawn on.
const loader = new T.TextureLoader();
function picture(file, ready) {
  const map = loader.load(publicFile("art/" + file + ".webp"), ready);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function drawing(g, file, x, y, z, size) {
  const s = new T.Sprite(new T.SpriteMaterial({ alphaTest: 0.3 }));
  s.visible = false;
  s.center.set(0.5, 0);
  s.position.set(x, y, z);
  s.material.map = picture(file, ({ image }) => {
    const k = size / Math.max(image.width, image.height);
    s.scale.set(image.width * k, image.height * k, 1);
    s.visible = true;
  });
  g.add(s);
  return s;
}
function block(g, x, y, z, w, h, d, c) {
  return mesh(g, new T.BoxGeometry(w, h, d), c, x, y, z);
}
// A single instanced mesh carries the fountain droplets.
export function fountain(scene) {
  const jet = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.MeshStandardMaterial({
      color: "#adf4ff",
      roughness: 0.18,
      emissive: "#286f85",
      emissiveIntensity: 0.3,
    }),
    56,
  );
  jet.frustumCulled = false;
  scene.add(jet);
  const m = new T.Matrix4();
  return (t) => {
    for (let k = 0; k < 56; k++) {
      const a = (Math.floor(k / 7) * Math.PI) / 4,
        u = (k / 7 + t * 0.00084) % 1;
      const r = 0.12 + 0.44 * u,
        y = 0.75 + 0.42 * u - 0.7 * u * u;
      const radius = 0.035 - 0.012 * u;
      m.makeScale(radius, radius * (1 + u), radius);
      m.setPosition(Math.cos(a) * r, y, Math.sin(a) * r);
      jet.setMatrixAt(k, m);
    }
    jet.instanceMatrix.needsUpdate = true;
  };
}
// The table, the lawn, the decks and what stands in the middle, all from the edition.
export function district(scene, e, look = {}) {
  const frame = look.frame ?? "#edb974",
    rim = look.rim ?? "#c38b50";
  const all = cluster(scene, 0, 0, 0);
  let g = all;
  const wide = 2 * half + 0.3,
    bed = wide - 0.24;
  box(g, 0, -0.234, 0, wide, 0.69, wide, rim, 0.09);
  box(g, 0, -0.066, 0, wide, 0.416, wide, frame, 0.06);
  box(g, 0, 0.082, 0, bed, 0.177, bed, rim, 0.03);
  g = park(all);
  block(g, 0, 0.14, 0, 9.52, 0.08, 9.52, e.ground ?? look.ground ?? "#99d881");
  const decks = [e.decks.chest, e.decks.chance],
    [[ax, az], [bx, bz]] = decks.map((d) => d.at);
  // One paved place for both, over the two that are painted on the model.
  box(
    g,
    (ax + bx) / 2,
    floorY + 0.05,
    (az + bz) / 2,
    Math.abs(ax - bx) + deckSize.w + 0.18,
    0.1,
    Math.abs(az - bz) + deckSize.d + 0.48,
    e.center.paving,
    0.018,
  );
  for (const { at, color } of decks) {
    const pile = cluster(g, at[0], floorY, at[1]);
    for (let k = 0; k < 6; k++)
      box(
        pile,
        0,
        0.042 + k * 0.057,
        0,
        0.94,
        0.055,
        1.34,
        k % 2 ? "#fffbec" : "#d7cdb5",
        0.027,
      );
    box(pile, 0, 0.378, 0, 0.96, 0.071, 1.36, color, 0.035);
  }
  batch(all);
  // Painted things take no shadows, they fall on a clear sheet over the lawn.
  const town = park(scene);
  model(town, e.center.model, 0, floorY - e.center.lawn, 0);
  const sheet = new T.Mesh(
    new T.PlaneGeometry(9.3, 9.3),
    new T.ShadowMaterial({ opacity: 0.28, depthWrite: false }),
  );
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.y = floorY + 0.004;
  sheet.receiveShadow = true;
  town.add(sheet);
  for (const {
    art,
    at: [x, z],
  } of decks) {
    const back = mesh(
      town,
      new T.PlaneGeometry(0.9, 1.29),
      new T.MeshBasicMaterial({ map: picture(art) }),
      x,
      floorY + 0.418,
      z,
    );
    back.rotation.x = -Math.PI / 2;
    back.castShadow = false;
  }
  return all;
}
// One to four houses side by side, or a hotel: the count reads at a glance.
export function shop(g, c, level) {
  const roof =
    "#" + new T.Color(c).lerp(new T.Color(inkColor), 0.45).getHexString();
  if (level === 5) {
    box(g, 0, 0.36, 0, 0.62, 0.72, 0.4, "#f0593f", 0.03);
    box(g, 0, 0.75, 0, 0.7, 0.08, 0.48, "#fff6e2", 0.02);
    box(g, 0, 0.86, 0, 0.34, 0.16, 0.26, "#f0593f", 0.03);
    for (const y of [0.26, 0.42, 0.58])
      for (const x of [-0.19, 0, 0.19])
        box(g, x, y, 0.2, 0.1, 0.09, 0.03, "#ffe17a", 0.01);
    box(g, 0, 0.1, 0.2, 0.18, 0.2, 0.05, "#8a4326", 0.02);
    for (const x of [-0.12, 0, 0.12])
      ball(g, x, 0.99, 0, 0.045, 0.055, 0.045, "#ffc93c");
  } else
    for (let k = 0; k < level; k++) {
      const x = (k - (level - 1) / 2) * 0.27;
      box(g, x, 0.11, 0, 0.18, 0.22, 0.3, "#fff6e2", 0.02);
      gable(g, x, 0.2, -0.03, 0.22, 0.15, 0.28, roof);
      box(g, x, 0.075, 0.137, 0.07, 0.13, 0.02, "#8a4326", 0.008);
    }
  return batch(g);
}
export function die(scene, color) {
  const g = cluster(scene, 0, 0, 0);
  const r = field.size / 2;
  box(g, 0, 0, 0, 2 * r, 2 * r, 2 * r, color, 0.13);
  const pips = [
    [],
    [[0, 0]],
    [
      [-1, -1],
      [1, 1],
    ],
    [
      [0, 0],
      [-1, -1],
      [1, 1],
    ],
    [
      [-1, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
    ],
  ];
  pips.push([...pips[4], [0, 0]], [...pips[4], [-1, 0], [1, 0]]);
  faces.forEach((value, i) => {
    const side = cluster(g, 0, 0, 0);
    if (i === 2 || i === 3)
      side.rotation.x = i === 2 ? -Math.PI / 2 : Math.PI / 2;
    else side.rotation.y = [Math.PI / 2, -Math.PI / 2, 0, 0, 0, Math.PI][i];
    for (const [u, v] of pips[value])
      ball(
        side,
        u * 0.256,
        v * 0.256,
        r,
        value === 1 ? 0.15 : 0.1,
        value === 1 ? 0.15 : 0.1,
        0.012,
        value === 1 ? "#f0593f" : inkColor,
      );
  });
  return g;
}
