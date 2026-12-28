import * as T from "three";
import { pawn } from "./figures.js";
import { edition } from "../shared/editions.js";

// Portraits are photographs of the same figurines that stand on the board.
const cache = new Map();
let studio;
function open() {
  if (studio !== undefined) return studio;
  try {
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(1);
    renderer.setSize(720, 660);
    // Before the first frame three.js clears to opaque black.
    renderer.setClearColor(0, 0);
    // One frame for all, so a low figurine looks low. The stand is at the bottom.
    const camera = new T.OrthographicCamera(
      -0.724,
      0.804,
      1.226,
      -0.174,
      1,
      30,
    );
    camera.position.set(0, 4.2, 9);
    camera.lookAt(0, 0, 0);
    studio = { renderer, camera };
  } catch {
    studio = null;
  }
  return studio;
}
export function snapshot(of, id) {
  const piece = edition(of).pieces[id];
  if (cache.has(piece)) return cache.get(piece);
  const s = open();
  if (!s) return null;
  const scene = new T.Scene();
  scene.add(new T.HemisphereLight("#ffffff", "#c9cfe8", 1.9));
  const sun = new T.DirectionalLight("#fff6e0", 2.2);
  sun.position.set(-3, 6, 5);
  scene.add(sun);
  pawn(scene, piece).rotation.y = 0.18;
  s.renderer.render(scene, s.camera);
  const url = s.renderer.domElement.toDataURL();
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  cache.set(piece, url);
  return url;
}
