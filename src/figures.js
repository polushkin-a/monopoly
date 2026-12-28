import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { editions } from "../shared/editions.js";
import { cluster, cylinder } from "./kit.js";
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
export const loadModels = () =>
  Promise.allSettled(
    [...used()].map(async (file) => {
      const { scene } = await new GLTFLoader().loadAsync(
        publicFile(`models/${file}.glb`),
      );
      scene.traverse((o) => {
        if (o.isMesh) models[file] = o;
      });
    }),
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
export function pawn(scene, { model: file, color }) {
  const g = cluster(scene, 0, 0, 0);
  cylinder(g, 0, 0.065, 0, 0.31, 0.13, color, 0.34);
  cylinder(g, 0, 0.135, 0, 0.25, 0.03, "#fff3d9");
  // Leans back, or from above only the top of the head is seen.
  const m = model(g, file, 0, 0.15, 0);
  if (m) m.rotation.x = -0.25;
  return g;
}
