import React, { useEffect, useRef } from "react";
import { Matrix4, Quaternion } from "three";
import { bindDice } from "./throw";
import { faces, field } from "../shared/dice.js";
import { edition } from "../shared/editions.js";
import { artFile } from "./Cards.jsx";

const wide = field.half * 2;
const share = (n) => (n * 100) / (wide * field.unit) + "%";

const pipLayout = [
  [4],
  [0, 8],
  [0, 4, 8],
  [0, 2, 6, 8],
  [0, 2, 4, 6, 8],
  [0, 2, 3, 5, 6, 8],
];
const angles = [
  "rotateY(90deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
  "rotateY(0deg)",
  "rotateY(180deg)",
];
export default function FlatDice({ live, controlRef }) {
  const ref = useRef(null),
    { props, decks } = edition(live.current.game.edition);
  useEffect(() => {
    const el = ref.current,
      dice = Array.from(el.querySelectorAll(".cube"));
    function pick(e, hit) {
      const r = el.getBoundingClientRect();
      if (
        hit &&
        !dice.some((d) => {
          const b = d.getBoundingClientRect();
          return (
            Math.hypot(
              e.clientX - b.left - b.width / 2,
              e.clientY - b.top - b.height / 2,
            ) < Math.max(24, r.width * 0.08)
          );
        })
      )
        return null;
      return [
        ((e.clientX - r.left - r.width / 2) * wide) / r.width,
        ((e.clientY - r.top - r.height / 2) * wide) / r.height,
      ];
    }
    const controller = bindDice(el, live, pick, () => {});
    controlRef.current = {
      pickup: () => controller.pickup(),
      cancel: () => controller.cancel(),
      toss: () => controller.toss(),
    };
    let id;
    function animate(t) {
      controller.draw(t).forEach(([x, y, z, qx, qy, qz, qw], i) => {
        const s = dice[i].style;
        s.left = 50 + (x * 100) / wide + "%";
        s.top = 50 + ((z - (y - 0.51) * 0.5) * 100) / wide + "%";
        const mat = new Matrix4().makeRotationFromQuaternion(
          new Quaternion(-qx, qy, -qz, qw).normalize(),
        );
        s.transform =
          "translate(-50%,-50%) scale(" +
          (1 + (y - 0.51) * 0.12) +
          ") rotateX(-68deg) matrix3d(" +
          mat.elements.join(",") +
          ")";
      });
      id = requestAnimationFrame(animate);
    }
    id = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(id);
      controller.dispose();
      controlRef.current = null;
    };
  }, []);
  return (
    <div ref={ref} className="flatDice" aria-label="Кубики">
      <>
        {props.map(({ kind, x, z, w, d }) => {
          const style = {
            left: `calc(50% + ${share(x)})`,
            top: `calc(50% + ${share(z)})`,
            width: share(w),
            height: share(d),
          };
          return decks[kind] ? (
            <img
              key={kind}
              className="prop"
              alt=""
              src={artFile(decks[kind])}
              style={style}
            />
          ) : (
            <i key={kind + x + z} className={"prop " + kind} style={style} />
          );
        })}
        {[0, 1].map((n) => (
          <div className="cube" key={n}>
            {faces.map((v, i) => (
              <div
                className="side"
                key={v}
                style={{ transform: angles[i] + " translateZ(var(--half))" }}
              >
                {pipLayout[v - 1].map((p) => (
                  <i
                    key={p}
                    style={{
                      gridColumn: (p % 3) + 1,
                      gridRow: Math.floor(p / 3) + 1,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        ))}
      </>
    </div>
  );
}
