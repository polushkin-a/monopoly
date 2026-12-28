import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const inkColor = "#17244d";
// Three flat tones instead of smooth shading: the look of a painted illustration.
const tones = new T.DataTexture(
  new Uint8Array([158, 214, 255]),
  3,
  1,
  T.RedFormat,
);
tones.minFilter = tones.magFilter = T.NearestFilter;
tones.needsUpdate = true;
export const paint = (color) =>
  new T.MeshToonMaterial({ color, gradientMap: tones });

export function mesh(g, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, typeof mat === "string" ? paint(mat) : mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
export function box(g, x, y, z, w, h, d, c, r = 0.05) {
  const geo = new RoundedBoxGeometry(
    w,
    h,
    d,
    2,
    Math.min(r, w / 2, h / 2, d / 2),
  );
  return mesh(g, geo, c, x, y, z);
}
// A single projection across all six faces keeps the print continuous over
// the bevel. Vertical walls pick up the edge texels, not a second label.
export function paintedTile(group, w, d, map) {
  const material = new T.MeshLambertMaterial({ map, color: 0xf5f8ff });
  const tile = box(group, 0, 0, 0, w, 0.161, d, material, 0.046);
  const { position, uv } = tile.geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / w, 0.5 - position.getZ(i) / d);
  }
  return tile;
}
export function ball(g, x, y, z, w, h, d, c) {
  // Big ones are cut in facets like the drawings, small ones stay cheap.
  const big = Math.max(w, h, d) > 0.14,
    geo = big
      ? new T.IcosahedronGeometry(1, 1)
      : new T.SphereGeometry(1, 10, 6);
  if (big) geo.computeVertexNormals();
  const m = mesh(g, geo, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function cylinder(g, x, y, z, r, h, c, r2 = r) {
  return mesh(g, new T.CylinderGeometry(r, r2, h, 32), c, x, y, z);
}
// A flat figure given by its corners, d deep, z is its middle.
export function prism(g, x, y, z, points, d, c) {
  const geo = new T.ExtrudeGeometry(
    new T.Shape(points.map(([u, v]) => new T.Vector2(u, v))),
    { depth: d, bevelEnabled: false },
  ).translate(0, 0, -d / 2);
  return mesh(g, geo, c, x, y, z);
}
// A gabled roof, ridge along Z. y is the eaves level.
export const gable = (g, x, y, z, w, h, d, c) =>
  prism(
    g,
    x,
    y,
    z,
    [
      [-w / 2, 0],
      [w / 2, 0],
      [0, h],
    ],
    d,
    c,
  );
export function cluster(g, x, y, z, scale = 1) {
  const part = new T.Group();
  g.add(part);
  part.position.set(x, y, z);
  part.scale.setScalar(scale);
  return part;
}
// Static parts are merged by colour to keep the number of draws small.
export function batch(g) {
  g.updateMatrixWorld(true);
  const inverse = g.matrixWorld.clone().invert();
  const groups = new Map();
  g.traverse((o) => {
    if (o.isMesh) {
      const key = o.material.color.getHexString();
      if (!groups.has(key)) groups.set(key, []);
      const geo = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      geo.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
      groups.get(key).push(geo);
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  g.clear();
  for (const [color, geos] of groups) {
    mesh(g, mergeGeometries(geos), "#" + color, 0, 0, 0);
    geos.forEach((t) => t.dispose());
  }
  return g;
}
