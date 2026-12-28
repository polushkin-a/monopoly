import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { editions } from "../shared/editions.js";
import { cluster, cylinder, mesh } from "./kit.js";
import { file as publicFile } from "./link.js";

// Figurines and buildings from public/models: small, already painted and turned to the viewer, so
// they need no light. They are loaded before the first screen, a file shared by editions once.
// ponytail: all editions at once, load only the chosen one if there are many of them.
const models = {};
const used = () =>
  new Set(
    Object.values(editions)
      .flatMap((e) => [...e.pieces, ...e.cells, e.officer, e.center])
      .flatMap((x) => x.model ?? []),
  );
// Figurines without a model: their drawings with a white margin, and the bare cardboard.
const cutouts = {};
async function cutOut(art) {
  const img = new Image();
  img.src = publicFile(`art/${art}.webp`);
  await img.decode();
  const margin = 11,
    w = img.width + 2 * margin,
    h = img.height + 2 * margin;
  const sheet = (color, print) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const q = c.getContext("2d");
    for (let a = 0; a < 6.28; a += 0.2)
      q.drawImage(
        img,
        margin + margin * Math.cos(a),
        margin + margin * Math.sin(a),
      );
    q.globalCompositeOperation = "source-in";
    q.fillStyle = color;
    q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = "source-over";
    if (print) q.drawImage(img, margin, margin);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return { map, dots: q.getImageData(0, 0, w, h).data };
  };
  const front = sheet("#fffdf4", true),
    // The last row that is not empty stands on the ground.
    last = front.dots.findLastIndex((v, i) => i % 4 === 3 && v > 127);
  cutouts[art] = {
    w: w / 330,
    h: h / 330,
    foot: 1 - Math.ceil(last / 4 / w) / h,
    layers: [...Array(4).fill(sheet("#cfb78f").map), front.map],
  };
}
// Leans back a lot: the board is seen almost from above.
function standee(g, art) {
  const c = cutouts[art];
  if (!c) return;
  const m = cluster(g, 0, 0.15, 0.06);
  m.rotation.x = -0.8;
  c.layers.forEach((map, k) =>
    mesh(
      m,
      new T.PlaneGeometry(c.w, c.h).translate(0, c.h * (0.5 - c.foot), 0),
      new T.MeshBasicMaterial({ map, alphaTest: 0.5, alphaToCoverage: true }),
      0,
      0,
      k * 0.014,
    ),
  );
}
export const loadModels = () =>
  Promise.allSettled(
    [
      ...new Set(
        Object.values(editions)
          .flatMap((e) => e.pieces)
          .flatMap((p) => (p.model ? [] : p.art)),
      ),
    ]
      .map(cutOut)
      .concat(
        [...used()].map(async (file) => {
          const { scene } = await new GLTFLoader().loadAsync(
            publicFile(`models/${file}.glb`),
          );
          scene.traverse((o) => {
            if (o.isMesh) models[file] = o;
          });
        }),
      ),
  );
// Adds a painted model, or nothing if its file has not come.
export function model(g, file, x, y, z, scale = 1) {
  if (!models[file]) return;
  const { geometry, material } = models[file];
  const { map } = material;
  if (map) map.anisotropy = 8;
  // Painted in Meshy with a texture and lit here, or the older ones point by point.
  const m = new T.Mesh(
    geometry,
    map
      ? new T.MeshLambertMaterial({ map })
      : new T.MeshBasicMaterial({ vertexColors: true }),
  );
  m.position.set(x, y, z);
  m.scale.setScalar(scale);
  m.castShadow = true;
  g.add(m);
  return m;
}
// A figurine of the edition or its officer.
export function pawn(scene, { model: file, art, color }) {
  const g = cluster(scene, 0, 0, 0);
  cylinder(g, 0, 0.065, 0, 0.31, 0.13, color, 0.34);
  cylinder(g, 0, 0.135, 0, 0.25, 0.03, "#fff3d9");
  if (!file) standee(g, art);
  // Leans back, or from above only the top of the head is seen.
  const m = model(g, file, 0, 0.15, 0);
  if (m) m.rotation.x = -0.25;
  return g;
}
