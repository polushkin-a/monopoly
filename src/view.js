import * as T from "three";

// Cells are cards: narrow along the edge, deep towards the park. Nine of them and two
// corners make a side, so their width sets the size of the whole board.
export const deep = 2.1,
  pitch = 1.19,
  half = 4.5 * pitch + deep;

// The jail stands in the corner of its cell next to the park, visitors keep to the
// two outer sides. Everything is measured from the middle of the cell.
export const jailAt = [0.3, -0.3];
// Its width outside, and of the yard inside where the prisoners stand.
export const jailWide = 1.46,
  yard = 0.67;
const visitors = [
  [-0.72, 0.1],
  [-0.72, -0.52],
  [-0.72, 0.74],
  [-0.1, 0.74],
  [0.42, 0.74],
  [0.86, 0.74],
];
// Place k of n figurines sharing a cell: [x, z, size].
export function standing(cell, k, n, wide, jailed) {
  if (cell === 10 && !jailed) return [...visitors[k], n > 3 ? 0.62 : 0.8];
  const columns = jailed ? (n > 4 ? 3 : Math.min(n, 2)) : wide,
    row = Math.floor(k / columns),
    inRow = Math.min(columns, n - row * columns),
    x = (k % columns) - (inRow - 1) / 2,
    z = row - (Math.ceil(n / columns) - 1) / 2;
  if (jailed) {
    const step = columns === 3 ? 0.22 : 0.33;
    return [
      jailAt[0] + x * step,
      jailAt[1] + z * step,
      n === 1 ? 0.75 : columns === 3 ? 0.32 : 0.48,
    ];
  }
  // On a corner the figurines stand in front of the building.
  const corner = cell % 10 === 0,
    step = corner ? 0.66 : 0.56;
  return [x * step, z * step + (corner ? 0.42 : 0), n > 1 ? 0.9 : 1.2];
}

// Fit the projected top and underside, including the near corners at oblique angles.
// Recenter in camera space so the near edge never falls outside the canvas.
// The pan is in pixels from the middle of the free area, y up. The canvas may be larger
// than that area: it lies under the whole interface. Returns the middle of the area in
// the coordinates of the canvas, -1 to 1.
export function fitView(
  camera,
  width,
  height,
  zoom = 1,
  pan = [0, 0],
  canvas = { width, height, left: 0, top: 0 },
) {
  camera.updateMatrixWorld();
  const corner = new T.Vector3(),
    end = half + 0.2;
  let l = Infinity,
    r = -Infinity,
    b = Infinity,
    t = -Infinity;
  for (const x of [-end, end])
    for (const z of [-end, end])
      for (const y of [-0.61, 0.62]) {
        corner.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        const u = corner.x / -corner.z,
          v = corner.y / -corner.z;
        l = Math.min(l, u);
        r = Math.max(r, u);
        b = Math.min(b, v);
        t = Math.max(t, v);
      }
  const margin = Math.max(6, Math.min(width, height) * 0.019);
  const fit = Math.min(
    (width - 2 * margin) / (r - l),
    (height - 2 * margin) / (t - b),
  );
  const scale = fit * zoom;
  // An enlarged board may move until its edge meets the edge of the free area.
  [width, height].forEach((full, i) => {
    const spare = Math.max(
      0,
      ((i ? t - b : r - l) * scale - full) / 2 + margin,
    );
    pan[i] = zoom > 1 ? T.MathUtils.clamp(pan[i], -spare, spare) : 0;
  });
  const w = width,
    h = height;
  camera.aspect = w / h;
  camera.fov = 2 * T.MathUtils.radToDeg(Math.atan((0.5 * h) / scale));
  camera.updateProjectionMatrix();
  // Center the projected footprint, not its world-space pivot.
  camera.projectionMatrix.elements[8] = ((l + r) * scale - 2 * pan[0]) / w;
  camera.projectionMatrix.elements[9] = ((t + b) * scale - 2 * pan[1]) / h;
  const at = [
    (2 * canvas.left + w) / canvas.width - 1,
    1 - (2 * canvas.top + h) / canvas.height,
  ];
  [w / canvas.width, h / canvas.height].forEach((part, i) => {
    const m = camera.projectionMatrix.elements;
    m[i * 5] *= part;
    m[8 + i] = m[8 + i] * part - at[i];
  });
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return at;
}

export function boardCamera(el, renderer, camera) {
  let yaw = 0,
    tilt = 0.46,
    zoom = 1;
  const pan = [0, 0];
  let canvas, middle;
  function renderView() {
    const width = el.clientWidth,
      height = el.clientHeight;
    if (!width || !height) return;
    canvas = { width, height, left: 0, top: 0 };
    // The preview keeps to its own frame, the game board lies under the whole app.
    const app =
      !el.closest?.(".previewBoard") &&
      el.closest?.(".app")?.getBoundingClientRect();
    if (app) {
      const area = el.getBoundingClientRect();
      canvas = {
        width: app.width,
        height: app.height,
        left: area.left - app.left,
        top: area.top - app.top,
      };
    }
    if (
      renderer.domElement.clientWidth !== canvas.width ||
      renderer.domElement.clientHeight !== canvas.height ||
      !renderer.domElement.style.width
    )
      renderer.setSize(canvas.width, canvas.height);
    camera.position.setFromSphericalCoords(52, tilt, yaw);
    camera.lookAt(0, 0, 0);
    middle = fitView(camera, width, height, zoom, pan, canvas);
  }
  const observer = new ResizeObserver(renderView);
  observer.observe(el);
  renderView();
  return {
    reset() {
      yaw = 0;
      tilt = 0.46;
      zoom = 1;
      renderView();
    },
    top() {
      yaw = 0;
      tilt = 0.015;
      zoom = 1;
      renderView();
    },
    // Whatever is under the given point stays there.
    zoom(factor, at = [0, 0]) {
      const next = T.MathUtils.clamp(zoom * factor, 0.62, Math.max(3, zoom));
      pan.forEach((p, i) => (pan[i] = at[i] - ((at[i] - p) * next) / zoom));
      zoom = Math.abs(next - 1) < 0.03 ? 1 : next;
      renderView();
    },
    move(dx, dy) {
      pan[0] += dx;
      pan[1] -= dy;
      renderView();
    },
    get enlarged() {
      return zoom > 1;
    },
    // An enlarged board turns around the place in the middle of the view and keeps its size.
    rotate(dx, dy) {
      const eye = camera.position,
        size = camera.projectionMatrix.elements[5],
        spot = new T.Vector3(...middle, 0.5).unproject(camera).sub(eye);
      spot.multiplyScalar(-eye.y / spot.y).add(eye);
      yaw -= dx * 0.006;
      tilt = T.MathUtils.clamp(tilt - dy * 0.005, 0.015, 1.05);
      renderView();
      if (zoom <= 1) return;
      zoom = Math.max(
        1.01,
        (zoom * size) / camera.projectionMatrix.elements[5],
      );
      renderView();
      spot.project(camera);
      pan[0] -= ((spot.x - middle[0]) * canvas.width) / 2;
      pan[1] -= ((spot.y - middle[1]) * canvas.height) / 2;
      renderView();
    },
    get yaw() {
      return yaw;
    },
    dispose() {
      observer.disconnect();
    },
  };
}
