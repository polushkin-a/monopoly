import React, { useMemo, useRef, useState } from "react";
import Board from "./Board.jsx";
import { art, artFile, Picture } from "./Cards.jsx";
import { edition, editions } from "../shared/editions.js";
import { createGame } from "../shared/engine.js";

// A game that has gone on for a while, only to be looked at.
function sample(id) {
  const g = createGame(["", "", ""], id);
  [24, 0, 11].forEach((pos, i) => (g.players[i].pos = pos));
  for (const [i, owner, buildings] of [
    [16, 0, 2],
    [18, 0, 3],
    [19, 0, 5],
    [37, 1, 1],
    [39, 1, 1],
    [5, 2, 0],
    [8, 2, 0],
  ])
    Object.assign(g.assets[i], { owner, buildings });
  return g;
}
const nothing = () => {};
// The real board of an edition and its drawings, before the game.
export default function Preview({ of, theme, onChoose }) {
  const [id, setId] = useState(of),
    [spot, setSpot] = useState(39),
    [over, setOver] = useState(null),
    camera = useRef(null),
    g = useMemo(() => sample(id), [id]);
  const { cells, cards, subtitle } = edition(id),
    b = cells[over ?? spot],
    arts = [...new Set(cards.map((c) => c.art).filter(Boolean))];
  return (
    <>
      <div className="row tabs">
        {Object.entries(editions).map(([k, v]) => (
          <button key={k} aria-pressed={k === id} onClick={() => setId(k)}>
            {v.name}
          </button>
        ))}
      </div>
      <p>{subtitle}</p>
      <div className="previewStage">
        <div className="previewBoard">
          <Board
            key={id}
            game={g}
            selected={spot}
            onSelect={setSpot}
            onHover={setOver}
            setGrabbing={nothing}
            controlRef={camera}
            theme={theme}
          />
        </div>
        <figure style={art(b)}>
          <Picture b={b} />
          <figcaption>
            <b>{b.name}</b>
            <small>{b.set || b.note}</small>
          </figcaption>
        </figure>
      </div>
      <div className="previewArts" aria-label="Рисунки клеток и карточек">
        {cells
          .filter((c) => c.price)
          .map((c) => (
            <button
              key={c.i}
              className="paper"
              style={art(c)}
              title={c.name}
              aria-label={c.name}
              aria-pressed={c.i === spot}
              onClick={() => setSpot(c.i)}
            >
              <Picture b={c} />
            </button>
          ))}
        {arts.map((name) => (
          <img key={name} alt="" loading="lazy" src={artFile({ art: name })} />
        ))}
      </div>
      {onChoose && (
        <button className="primary big" onClick={() => onChoose(id)}>
          Играть на поле «{edition(id).name}»
        </button>
      )}
    </>
  );
}
