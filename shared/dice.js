// Face order of Three.js BoxGeometry: +X, -X, +Y, -Y, +Z, -Z.
export const faces = [3, 4, 1, 6, 2, 5];
// The dice roll over the whole park: half its width and the size of a die, in units of
// the throw; a hand reaches a little less far. One such unit is 0.61 of the park in garden.js.
export const field = { half: 7.6, reach: 5.9, size: 1.02, unit: 0.61 };
// A pile of event cards, in park units.
export const deckSize = { w: 0.96, d: 1.36, h: 0.5 };
// The height a hand needs above this point, in units of the throw. What stands in the
// park (props) belongs to the edition.
export function clearance(x, z, props) {
  const { unit } = field;
  return Math.max(
    ...props.map((p) => {
      const gap = Math.hypot(
          Math.max(0, Math.abs(x - p.x / unit) - p.w / unit / 2),
          Math.max(0, Math.abs(z - p.z / unit) - p.d / unit / 2),
        ),
        u = Math.max(0, Math.min(1, 1.9 - gap));
      return (u * u * (3 - 2 * u) * p.h) / unit;
    }),
  );
}
export function upward([x, y, z, w]) {
  const axes = [
    2 * (x * y + w * z),
    1 - 2 * (x * x + z * z),
    2 * (y * z - w * x),
  ];
  const alignment = Math.max(...axes.map(Math.abs));
  const axis = axes.findIndex((n) => Math.abs(n) === alignment);
  return { alignment, value: faces[axis * 2 + Number(axes[axis] < 0)] };
}
