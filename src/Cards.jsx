import React, { useState, useEffect, useRef } from "react";
import {
  Banknote,
  Building2,
  Check,
  Gift,
  Handshake,
  Home,
  Layers,
  LockKeyhole,
  Mail,
  Minus,
  Plus,
  Ticket,
  TrainFront,
  X,
  Zap,
} from "lucide-react";
import {
  board,
  colorGroups,
  transferCost,
  releaseCost,
  liquidValue,
  debtTradeError,
} from "../shared/board.js";
import { cellsOf, edition } from "../shared/editions.js";
import { file } from "./link.js";
import { rent } from "../shared/engine.js";
import { completed } from "./hints.js";

export const price = (n) => new Intl.NumberFormat("ru-RU").format(n);
const purchaseUnits = { one: "монету", few: "монеты", many: "монет" };
const purchasePrice = (n) =>
  "Куплено за " +
  price(n) +
  " " +
  purchaseUnits[new Intl.PluralRules("ru").select(n)];
export function Coin({ n }) {
  return (
    <span className="coin">
      <i aria-label="монет" />
      {price(n)}
    </span>
  );
}
// Counts to the new amount once the coins have landed. Without a delay it waits for one.
export function Cash({ value, delay = 0 }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    if (from === value || delay == null) return;
    let frame;
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (t) => {
        const u = Math.min(1, Math.max(0, (t - start) / 900));
        current.current = Math.round(
          from + (value - from) * (1 - (1 - u) ** 3),
        );
        setShown(current.current);
        if (u < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      current.current = value;
    };
  }, [value, delay == null]);
  return <Coin n={shown} />;
}
// A figurine by its number, of: the edition it belongs to.
export function Piece({ id, of }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    let alive = true;
    // Without WebGL there is nothing to photograph, the drawing takes its place.
    import("./snapshot.js")
      .then((m) => m.snapshot(of, id))
      .catch(() => null)
      .then((url) => {
        const piece = edition(of).pieces[id];
        if (alive) setUrl(url ?? (piece && artFile(piece)));
      });
    return () => {
      alive = false;
    };
  }, [id, of]);
  return (
    <span className="piece" aria-hidden="true">
      {url ? (
        <img alt="" src={url} />
      ) : (
        <i style={{ background: edition(of).pieces[id]?.color }} />
      )}
    </span>
  );
}
// Money flies out of the bank and back, it finds the place by data-seat.
export function Bank({ of }) {
  const { bank } = edition(of);
  return (
    <div className="bank" data-seat="bank">
      <img alt={bank.name} src={artFile(bank)} />
    </div>
  );
}
const holdings = (g, id) =>
  g.assets
    .flatMap((a, i) => (a?.owner === id ? [i] : []))
    .sort((a, b) => (board[a].group ?? 9) - (board[b].group ?? 9) || a - b);
// deal: "in" when this player has offered a deal, "out" when they think about one.
export function Player({
  g,
  p,
  active,
  me,
  onClick,
  disabled,
  delay,
  note,
  deal,
}) {
  const cards = holdings(g, p.id),
    out = p.resigned ? "Вне игры" : "Банкрот",
    cells = cellsOf(g);
  return (
    <button
      type="button"
      className={
        "person " +
        (active ? "active " : "") +
        (me ? "mine " : "") +
        (p.bankrupt ? "out" : "")
      }
      data-seat={p.id}
      disabled={disabled}
      onClick={onClick}
      style={{ "--pc": p.color }}
      title={
        p.bankrupt
          ? out
          : me
            ? "Открыть инвентарь"
            : deal
              ? p.name + ": открыть сделку"
              : p.name + ": предложить сделку"
      }
    >
      {deal && (
        <span className={"dealBadge " + deal}>
          <Handshake size={16} aria-hidden="true" />
          {deal === "in" ? "Предлагает сделку" : "Думает над сделкой"}
        </span>
      )}
      <Piece id={p.piece} of={g.edition} />
      <span className="who">
        <b>{p.name}</b>
        <span className="purse">
          {p.bankrupt ? out : <Cash value={p.cash} delay={delay} />}
          {p.passes.length > 0 && (
            <Ticket
              size={18}
              role="img"
              aria-label={"Карты выхода: " + p.passes.length}
            />
          )}
        </span>
        <span className="chips" aria-label={"Участков: " + cards.length}>
          {cards.map((i) => (
            <i
              key={i}
              className={g.assets[i].mortgaged ? "pawned" : ""}
              style={{ background: cells[i].color }}
            />
          ))}
        </span>
        {note && <small>{note}</small>}
      </span>
    </button>
  );
}

export const art = (b) => ({ "--stripe": b.color });
// A drawing by its name in the edition.
export const artFile = ({ art }) => file("art/" + art + ".webp");
// A drawing under the sky, on a hill of its district's colour, or a whole scene.
export function Picture({ b, file, scene }) {
  return (
    <span className="picture">
      <svg
        className="scenery"
        viewBox="0 0 200 120"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <g fill="#fff" opacity=".85">
          <path d="M18 34q4-12 17-9 9-12 21-2 14-1 13 11z" />
          <path d="M138 24q4-9 14-7 8-9 17-1 12 0 11 8z" />
        </g>
        <path
          fill="var(--stripe)"
          opacity=".45"
          d="M0 120V84q36-20 76-4t76-6 48 4v42z"
        />
        <path fill="var(--stripe)" d="M0 120V101q30-13 62-5t70-3 68 5v22z" />
      </svg>
      <img
        alt=""
        className={(file ? scene : b.scene) ? "scene" : undefined}
        src={artFile(file ? { art: file } : b)}
      />
    </span>
  );
}
export function locked(g, i) {
  return !!colorGroups[board[i].group]?.some((j) => g.assets[j].buildings > 0);
}
export function status(a) {
  return a.mortgaged
    ? "В залоге"
    : a.buildings === 5
      ? "Отель"
      : a.buildings
        ? "Домов: " + a.buildings
        : "Без застройки";
}
const setOf = (b) =>
  colorGroups[b.group] ??
  board.filter((x) => x.price && x.type === b.type).map((x) => x.i);
function KindIcon({ b }) {
  const Icon =
    b.group != null
      ? Home
      : ({
          station: TrainFront,
          utility: Zap,
          chance: Gift,
          chest: Mail,
          tax: Banknote,
          jail: LockKeyhole,
          gojail: LockKeyhole,
        }[b.type] ?? Building2);
  return <Icon size={14} strokeWidth={2.8} />;
}
// The coloured header: kind, progress of the set, and price.
function Band({ g, b, children }) {
  const owner = g.assets[b.i]?.owner;
  return (
    <span className="band">
      <span className="kind">
        <KindIcon b={b} />
      </span>
      {b.price && (
        <span className="dots">
          {setOf(b).map((j) => (
            <i
              key={j}
              className={
                owner != null && g.assets[j].owner === owner ? "on" : ""
              }
            />
          ))}
        </span>
      )}
      {children}
      {b.price && <span className="tag">{b.price}</span>}
    </span>
  );
}
const rentNow = (g, i) =>
  board[i].type === "utility" && !g.assets[i].mortgaged
    ? g.assets[12].owner === g.assets[28].owner
      ? "×10"
      : "×4"
    : price(
        g.assets[i].owner == null ? (board[i].rent?.[0] ?? 25) : rent(g, i),
      );
export function MiniCard({ g, i, chosen, onPick }) {
  const b = cellsOf(g)[i],
    a = g.assets[i],
    frozen = locked(g, i);
  const Tag = onPick ? "button" : "div";
  return (
    <Tag
      className={
        "mini paper " +
        (chosen ? "picked " : "") +
        (frozen && onPick ? "frozen" : "")
      }
      style={art(b)}
      {...(onPick
        ? {
            type: "button",
            disabled: frozen,
            "aria-pressed": chosen,
            onClick: () => onPick(i),
          }
        : {})}
    >
      <Band g={g} b={b} />
      <Picture b={b} />
      {onPick && (
        <span className="pickMark">
          {frozen ? (
            <LockKeyhole size={13} />
          ) : chosen ? (
            <Check size={16} />
          ) : (
            <Plus size={15} />
          )}
        </span>
      )}
      <span className="miniInfo">
        <b>{b.name}</b>
        <span>
          Аренда <strong>{rentNow(g, i)}</strong>
        </span>
        {a.mortgaged && <em>В залоге, сбор {transferCost(g, [i])}</em>}
        {frozen && <span>{a.buildings ? status(a) : "Квартал застроен"}</span>}
      </span>
    </Tag>
  );
}
export function Hand({ g, owned, selected, onPick, onPoint, open }) {
  const cards = [...owned].sort(
    (a, b) => (board[a].group ?? 9) - (board[b].group ?? 9) || a - b,
  );
  const middle = (cards.length - 1) / 2;
  return (
    <section
      className="hand"
      aria-label="Мои карточки"
      style={{ "--n": Math.max(2, cards.length) }}
    >
      {!cards.length && (
        <button className="handEmpty" onClick={open}>
          <Layers size={20} />
          <span>Здесь будут ваши карточки. Купите первый участок.</span>
        </button>
      )}
      {cards.map((i, k) => {
        const b = cellsOf(g)[i],
          a = g.assets[i],
          off = k - middle;
        return (
          <button
            type="button"
            className={"heldCard paper " + (a.mortgaged ? "pawned" : "")}
            data-asset={i}
            key={i}
            style={{
              ...art(b),
              "--tilt": Math.max(-9, Math.min(9, off * 2.4)) + "deg",
              "--drop": Math.min(12, off * off * 0.8) + "px",
            }}
            aria-pressed={i === selected}
            title={b.name + ", " + b.set + ", " + status(a)}
            onPointerEnter={(e) => {
              if (e.pointerType !== "touch") onPoint(i);
            }}
            onPointerLeave={() => onPoint(null)}
            onFocus={() => onPoint(i)}
            onBlur={() => onPoint(null)}
            onClick={() => onPick(i)}
          >
            <Band g={g} b={b} />
            <Picture b={b} />
            <b>{b.name}</b>
            <span className="earn">
              {a.mortgaged
                ? "В залоге"
                : b.type === "utility"
                  ? rentNow(g, i)
                  : "+" + rentNow(g, i)}
            </span>
            {a.buildings > 0 && (
              <span className="built" aria-label={status(a)}>
                {a.buildings === 5 ? (
                  <i className="hotel" />
                ) : (
                  Array.from({ length: a.buildings }, (_, n) => <i key={n} />)
                )}
              </span>
            )}
          </button>
        );
      })}
    </section>
  );
}

// A room, lot and buyer share one impression across clients and reopens.
function stampStyle(room, index, owner) {
  let seed = (Number(room) || 0) * 400 + index * 10 + owner;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const angle = 7 + random() * 12;
  return {
    "--tilt": (random() < 0.5 ? -angle : angle) + "deg",
    "--dx": (random() - 0.5) * 32 + "px",
    "--dy": (random() - 0.5) * 14 + "px",
  };
}
function OwnerStamp({ name, style, fresh, onStamp }) {
  const letters = Array.from(name.toUpperCase());
  const split = Math.ceil(letters.length / 2);
  const lines =
    letters.length > 11
      ? [letters.slice(0, split), letters.slice(split)]
      : [letters];
  return (
    <span
      className="ownerStamp"
      style={style}
      data-fresh={fresh || undefined}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 220 84"
        className="ownerInk"
        onAnimationStart={fresh ? onStamp : undefined}
      >
        <rect
          x="4"
          y="4"
          width="212"
          height="76"
          rx="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
        />
        <rect
          x="10"
          y="10"
          width="200"
          height="64"
          rx="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <g fill="currentColor" textAnchor="middle" fontWeight="1000">
          <text x="110" y="30" fontSize="16" letterSpacing="2">
            ВЛАДЕЛЕЦ
          </text>
          <path d="M31 14l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1zM189 14l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" />
          {lines.map((line, i) => (
            <text
              key={i}
              x="110"
              y={lines.length === 1 ? 63 : 49 + 19 * i}
              fontSize={lines.length === 1 ? 32 : 20}
              textLength={
                line.length >= (lines.length === 1 ? 6 : 9) ? 180 : undefined
              }
              lengthAdjust="spacingAndGlyphs"
            >
              {line.join("").trim()}
            </text>
          ))}
        </g>
      </svg>
      {fresh && (
        <span className="stampTool">
          <i />
        </span>
      )}
    </span>
  );
}

// The large card in the middle of the table: for the cell a player has landed on
// and for any cell the player looks at.
export function LotCard({ g, b, room, seat, visitor, event, close, onStamp }) {
  const { cells, kinds } = edition(g.edition),
    a = g.assets[b.i],
    owner = g.players[a?.owner],
    purchased = !!event?.deal && event.player === owner?.id,
    verdict = event && !event.deal && owner && owner.id !== visitor?.id,
    // The whole district in one hand: the rent of a vacant lot is doubled.
    full =
      !!owner &&
      !!colorGroups[b.group]?.every((j) => g.assets[j].owner === owner.id);
  const rows = b.rent
    ? ["Аренда", "1 дом", "2 дома", "3 дома", "4 дома", "Отель"].map((l, k) => [
        k === 0 && full && !a.buildings ? "Аренда ×2" : l,
        k === 0 && owner && !a.buildings
          ? rent(g, b.i) || b.rent[0]
          : b.rent[k],
      ])
    : b.type === "station"
      ? [1, 2, 3, 4].map((n) => [
          n + " " + kinds.station.units[+(n > 1)],
          25 * 2 ** (n - 1),
        ])
      : b.type === "utility"
        ? [
            ["1 " + kinds.utility.units[0], "бросок ×4"],
            ["2 " + kinds.utility.units[1], "бросок ×10"],
          ]
        : [];
  const count = b.price
    ? b.type === "property"
      ? a.buildings
      : setOf(b).filter((j) => owner && g.assets[j].owner === owner.id).length -
        1
    : -1;
  return (
    <article
      className={"lotCard paper " + (event ? "event-" + event.kind : "")}
      style={art(b)}
    >
      <Band g={g} b={b}>
        {b.price && (
          <span className="ownerSlot">
            {owner && (
              <span
                className="ownerTag"
                style={{ "--pc": owner.color }}
                title={owner.name}
              >
                {owner.id === seat ? "Ваш" : owner.name}
              </span>
            )}
          </span>
        )}
      </Band>
      <Picture
        b={cells[event?.shows] ?? b}
        file={event?.art}
        scene={event?.scene}
      />
      {owner && event?.kind !== "lot" && (
        <OwnerStamp
          name={owner.name}
          style={stampStyle(room, b.i, owner.id)}
          fresh={purchased}
          onStamp={onStamp}
        />
      )}
      {close && (
        <button
          className="closeCard"
          aria-label="Закрыть карточку"
          onClick={close}
        >
          <X size={17} strokeWidth={3} />
        </button>
      )}
      <div className="lotBody">
        <h2>{event && !b.price ? event.title : b.name}</h2>
        {b.price ? (
          <>
            <p
              className={
                verdict ? "sub verdict" + (a.mortgaged ? "" : " bad") : "sub"
              }
              title={purchased ? event.deal : verdict ? event.body : undefined}
            >
              {purchased
                ? purchasePrice(event.paid)
                : verdict
                  ? event.summary || event.body
                  : b.set + (full ? ", собран" : "")}
            </p>
            <div className="rates">
              {rows.map(([label, amount], k) => (
                <div
                  key={label}
                  className={
                    owner && !a.mortgaged && count === k ? "currentRate" : ""
                  }
                >
                  <span>{label}</span>
                  <b>{amount}</b>
                </div>
              ))}
            </div>
            <div className="cost">
              <span>
                Цена <Coin n={b.price} />
              </span>
              <span>
                {b.house ? "Дом " : "Залог "}
                <Coin n={b.house || b.price / 2} />
              </span>
            </div>
          </>
        ) : (
          <p className="story">
            {event?.body ||
              (b.type === "tax"
                ? "Заплатите банку " + b.amount + "."
                : b.type === "jail" && visitor?.jail
                  ? "Выбросьте дубль, заплатите 50 или используйте карту выхода."
                  : kinds[b.type].about)}
          </p>
        )}
      </div>
    </article>
  );
}

// What the owner can do with a lot right now: under its card and in the inventory.
export function LotActions({ g, seat, i, act }) {
  const b = board[i],
    a = g.assets[i],
    me = g.players[seat],
    set = colorGroups[b.group],
    full = !!set?.every((j) => g.assets[j].owner === seat),
    levels = (set ?? [i]).map((j) => g.assets[j].buildings),
    pawned = set?.some((j) => g.assets[j].mortgaged),
    free = ["roll", "end", "buy"].includes(g.phase),
    debt = g.phase === "debt" && g.debt?.player === seat;
  return (
    <>
      {full && a.buildings < 5 && (
        <button
          className="primary"
          disabled={
            !free ||
            pawned ||
            a.buildings > Math.min(...levels) ||
            me.cash < b.house
          }
          onClick={() => act("build", { index: i })}
        >
          {a.buildings === 4 ? "Отель" : "Дом"} −{b.house}
        </button>
      )}
      {a.buildings > 0 && (
        <button
          disabled={!(free || debt) || a.buildings < Math.max(...levels)}
          onClick={() => act("sell", { index: i })}
        >
          Продать {a.buildings === 5 ? "отель" : "дом"} +{b.house / 2}
        </button>
      )}
      {a.buildings === 5 && (
        <button
          disabled={!(free || debt)}
          onClick={() => act("sellGroup", { index: i })}
        >
          Снести квартал +{(levels.reduce((n, l) => n + l, 0) * b.house) / 2}
        </button>
      )}
      {!levels.some(Boolean) && (
        <button
          disabled={
            a.mortgaged ? !free || me.cash < releaseCost(i) : !(free || debt)
          }
          onClick={() =>
            act(a.mortgaged ? "unmortgage" : "mortgage", { index: i })
          }
        >
          {a.mortgaged
            ? "Выкупить −" + releaseCost(i)
            : "Заложить +" + b.price / 2}
        </button>
      )}
    </>
  );
}
// Why the owner cannot build here yet.
export function buildHint(g, seat, i) {
  const b = board[i],
    set = colorGroups[b.group],
    own = set?.filter((j) => g.assets[j].owner === seat).length,
    level = g.assets[i].buildings;
  if (!set || level === 5) return null;
  if (own < set.length)
    return `Дома можно строить, когда весь квартал ваш. Сейчас ${own} из ${set.length}.`;
  if (set.some((j) => g.assets[j].mortgaged))
    return "Чтобы строить, выкупите залог в этом квартале.";
  if (level > Math.min(...set.map((j) => g.assets[j].buildings)))
    return "Квартал застраивают поровну: следующий дом на соседнем участке.";
  if (g.players[seat].cash < b.house)
    return "На дом не хватает " + price(b.house - g.players[seat].cash) + ".";
  return null;
}

// Everything the player owns, by set, with the actions that apply right now.
// Districts, stations and services of which the player has at least one lot.
const setsOf = (g, owned) => {
  const { districts, kinds } = edition(g.edition);
  return [
    ...colorGroups.map((list, k) => [districts[k].name, list]),
    [kinds.station.many, [5, 15, 25, 35]],
    [kinds.utility.many, [12, 28]],
  ].filter(([, list]) => list.some((i) => owned.includes(i)));
};
// The place of a lot that is still missing, and who has it.
function Slot({ g, i, seat }) {
  const b = cellsOf(g)[i],
    owner = g.players[g.assets[i].owner];
  return (
    <div className="slot" style={art(b)}>
      <b>{b.name}</b>
      <small>
        {!owner
          ? "Свободен"
          : owner.id === seat
            ? "У вас"
            : "У игрока " + owner.name}
      </small>
    </div>
  );
}
export function Inventory({ g, seat, owned, act, selected, pick }) {
  const me = g.players[seat],
    cells = cellsOf(g),
    sets = setsOf(g, owned);
  const houses = owned.reduce(
    (n, i) => n + (g.assets[i].buildings % 5 ? g.assets[i].buildings : 0),
    0,
  );
  const hotels = owned.filter((i) => g.assets[i].buildings === 5).length;
  return (
    <>
      <dl className="wealth">
        <div>
          <dt>Монеты</dt>
          <dd>{price(me.cash)}</dd>
        </div>
        <div>
          <dt>Можно собрать</dt>
          <dd>{price(liquidValue(g, seat))}</dd>
        </div>
        <div>
          <dt>Участки</dt>
          <dd>{owned.length}</dd>
        </div>
        <div>
          <dt>Дома и отели</dt>
          <dd>
            {houses} / {hotels}
          </dd>
        </div>
      </dl>
      {me.passes.length > 0 && (
        <p className="passes">
          <Ticket size={20} aria-hidden="true" />
          Карты выхода: {me.passes.length}. Используйте сами или продайте через
          сделку.
        </p>
      )}
      {!owned.length && (
        <p>
          Участков пока нет. Когда фишка встанет на свободную клетку, её можно
          купить или выставить на аукцион.
        </p>
      )}
      {sets.map(([name, list]) => {
        const mine = list.filter((i) => owned.includes(i)),
          full = mine.length === list.length;
        return (
          <section className="set" key={name}>
            <h3>
              {name}
              <small>
                {full
                  ? board[list[0]].group != null
                    ? "Собран, можно строить"
                    : "Собран"
                  : mine.length + " из " + list.length}
              </small>
            </h3>
            <div className="setCards">
              {list.map((i) => {
                const b = cells[i],
                  a = g.assets[i];
                if (!owned.includes(i))
                  return <Slot key={i} g={g} i={i} seat={seat} />;
                return (
                  <div
                    className={"owned " + (selected === i ? "chosen" : "")}
                    key={i}
                  >
                    <MiniCard g={g} i={i} />
                    <div className="ownedActions">
                      <LotActions g={g} seat={seat} i={i} act={act} />
                      <button className="quiet" onClick={() => pick(i)}>
                        На поле
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}

const ids = (g, id) => g.assets.flatMap((a, i) => (a?.owner === id ? [i] : []));
export function summary(
  g,
  left,
  right,
  give,
  take,
  cash,
  request,
  givePasses = 0,
  takePasses = 0,
) {
  const a = g.players[left],
    b = g.players[right],
    fee = transferCost(g, take),
    theirFee = transferCost(g, give);
  const after = a.cash - cash + request - fee,
    theirAfter = (b?.cash ?? 0) + cash - request - theirFee;
  const valid = (list, id) =>
    list.every((i) => g.assets[i]?.owner === id && !locked(g, i));
  let error = "";
  if (!b || b.bankrupt || b.id === left) error = "Выберите партнёра";
  else if (
    !valid(give, left) ||
    !valid(take, right) ||
    givePasses > a.passes.length ||
    takePasses > b.passes.length
  )
    error = "Состав активов изменился. Обновите выбор.";
  else if (![cash, request].every((n) => Number.isSafeInteger(n) && n >= 0))
    error = "Укажите целую сумму от нуля";
  else if (cash > a.cash || after < 0) error = "У вас недостаточно монет";
  else if (request > b.cash || theirAfter < 0)
    error = "У партнёра недостаточно монет";
  else if (
    !give.length &&
    !take.length &&
    !cash &&
    !request &&
    !givePasses &&
    !takePasses
  )
    error = "Выберите карточку или укажите сумму";
  else
    error = debtTradeError(g, {
      from: left,
      to: right,
      give,
      take,
      cash,
      request,
    });
  return { fee, theirFee, after, theirAfter, error };
}
// What changes hands, in one glance: lots, coins and jail passes.
export function Goods({ g, lots, cash, passes }) {
  const cells = cellsOf(g);
  return (
    <ul className="goods">
      {lots.map((i) => (
        <li key={i} style={art(cells[i])}>
          <i className="swatchDot" />
          {cells[i].name}
        </li>
      ))}
      {cash > 0 && (
        <li>
          <Coin n={cash} />
        </li>
      )}
      {passes > 0 && (
        <li>
          <Ticket size={17} aria-hidden="true" />
          Выход из тюрьмы{passes > 1 ? " ×" + passes : ""}
        </li>
      )}
      {!lots.length && !cash && !passes && <li className="none">Ничего</li>}
    </ul>
  );
}
export function Stepper({ value, min, max, onChange, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="circle"
        aria-label="Меньше"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={18} strokeWidth={3} />
      </button>
      <output>{value}</output>
      <button
        type="button"
        className="circle"
        aria-label="Больше"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={18} strokeWidth={3} />
      </button>
    </div>
  );
}
function Column({
  g,
  id,
  seat,
  chosen,
  set,
  cash,
  change,
  passes,
  setPasses,
  fee,
  after,
  heading,
  readOnly,
}) {
  const p = g.players[id],
    assets = readOnly ? chosen : ids(g, id);
  const pick = (i) =>
    set(chosen.includes(i) ? chosen.filter((j) => j !== i) : [...chosen, i]);
  return (
    <section className="sideAssets">
      <div className="sideHead">
        <Piece id={p.piece} of={g.edition} />
        <div>
          <b>{heading}</b>
          <small>{p.name}</small>
        </div>
        <span className="has">
          <small>На счету</small>
          <Coin n={p.cash} />
        </span>
      </div>
      <div className="stakes">
        {(!readOnly || cash > 0) && (
          <div className="stake" data-on={cash > 0 || undefined}>
            <i className="bigCoin" aria-hidden="true" />
            <b>Монеты</b>
            {readOnly ? (
              <strong>{price(cash)}</strong>
            ) : (
              <>
                <input
                  aria-label={heading + ", монеты"}
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  max={p.cash}
                  value={cash === 0 ? "" : cash}
                  placeholder="0"
                  onChange={(e) => change(Number(e.target.value))}
                />
                <span className="quick">
                  {[10, 50, 100].map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={cash + n > p.cash}
                      onClick={() => change(cash + n)}
                    >
                      +{n}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={!cash}
                    onClick={() => change(0)}
                  >
                    Убрать
                  </button>
                </span>
              </>
            )}
          </div>
        )}
        {(!readOnly || passes > 0) && (
          <div className="stake" data-on={passes > 0 || undefined}>
            <span className="passIcon" aria-hidden="true">
              <Ticket size={22} />
            </span>
            <b>
              Карта выхода из тюрьмы
              {!readOnly && (
                <small>
                  {p.passes.length
                    ? "Есть: " + p.passes.length
                    : "Таких карт нет"}
                </small>
              )}
            </b>
            {readOnly ? (
              <strong>×{passes}</strong>
            ) : (
              p.passes.length > 0 && (
                <Stepper
                  label={heading + ", карты выхода"}
                  value={passes}
                  min={0}
                  max={p.passes.length}
                  onChange={setPasses}
                />
              )
            )}
          </div>
        )}
      </div>
      {(!readOnly || assets.length > 0) && (
        <h4>
          Участки
          {!readOnly && assets.length > 0 && (
            <small>
              Выбрано {chosen.length} из {assets.length}
            </small>
          )}
        </h4>
      )}
      {readOnly && assets.length > 0 && (
        <div className="deck">
          {assets.map((i) => (
            <MiniCard key={i} g={g} i={i} chosen />
          ))}
        </div>
      )}
      {!readOnly && (
        <div className="tradeSets">
          {setsOf(g, assets).map(([name, list]) => {
            const has = (who) =>
                list.filter((i) => g.assets[i].owner === who).length,
              own = has(id);
            return (
              <section className="tradeSet" key={name}>
                <h5 style={art(cellsOf(g)[list[0]])}>
                  <i className="swatchDot" />
                  {name}
                  <small>
                    {own === list.length
                      ? "Собран"
                      : own + " из " + list.length}
                    {id !== seat && has(seat) > 0 && ", у вас " + has(seat)}
                  </small>
                </h5>
                <div className="tradeCards">
                  {list.map((i) =>
                    g.assets[i].owner === id ? (
                      <MiniCard
                        key={i}
                        g={g}
                        i={i}
                        chosen={chosen.includes(i)}
                        onPick={pick}
                      />
                    ) : (
                      <Slot key={i} g={g} i={i} seat={seat} />
                    ),
                  )}
                </div>
              </section>
            );
          })}
          {!assets.length && <div className="empty">Пока нет участков</div>}
        </div>
      )}
      <div className="funds">
        <span className={after < 0 ? "negative" : ""}>
          После сделки на счету <Coin n={after} />
        </span>
        {fee > 0 && <small>Комиссия за участки в залоге −{fee}</small>}
      </div>
    </section>
  );
}
// Which districts a deal completes, and for whom.
function Outcome({ g, seat, to, give, take }) {
  const mine = completed(g, seat, take, give),
    theirs = completed(g, to, give, take);
  return (
    <>
      {mine.length > 0 && (
        <p className="outcome good">Вы соберёте квартал: {mine.join(", ")}.</p>
      )}
      {theirs.length > 0 && (
        <p className="outcome bad">
          {g.players[to].name} соберёт квартал: {theirs.join(", ")}.
        </p>
      )}
    </>
  );
}

export function Trade({ g, seat, draft, permitted, onSend, openOffers }) {
  const [to, setTo] = useState(
    draft?.to ?? g.players.find((p) => p.id !== seat && !p.bankrupt)?.id,
  );
  const [give, setGive] = useState(draft?.give ?? []),
    [take, setTake] = useState(draft?.take ?? []);
  const [cash, setCash] = useState(draft?.cash ?? 0),
    [request, setRequest] = useState(draft?.request ?? 0);
  const [givePasses, setGivePasses] = useState(draft?.givePasses ?? 0),
    [takePasses, setTakePasses] = useState(draft?.takePasses ?? 0);
  const [example, setExample] = useState(false);
  const partners = g.players.filter((p) => p.id !== seat && !p.bankrupt);
  if (!partners.length) return <p>Других участников нет.</p>;
  const relevant = g.offers.filter(
    (o) => o.status === "open" && (o.from === seat || o.to === seat),
  );
  const table = example ? exampleGame(g, seat, to) : g;
  const calc = summary(
    table,
    seat,
    to,
    give,
    take,
    cash,
    request,
    givePasses,
    takePasses,
  );
  const clear = () => {
    setTake([]);
    setGive([]);
    setCash(0);
    setRequest(0);
    setGivePasses(0);
    setTakePasses(0);
  };
  const replyTo = to === draft?.to ? draft?.replyTo : null;
  const error = !permitted
    ? "Дождитесь окончания броска или аукциона"
    : replyTo && !g.offers.some((o) => o.id === replyTo)
      ? "Исходное предложение недоступно"
      : calc.error;
  return (
    <>
      <div className="partners">
        <strong>Партнёр</strong>
        {partners.map((p) => (
          <button
            key={p.id}
            className={p.id === to ? "chosen" : ""}
            aria-pressed={p.id === to}
            onClick={() => {
              if (p.id !== to) {
                setTo(p.id);
                clear();
                setExample(false);
              }
            }}
          >
            <i style={{ background: p.color }} />
            {p.name}
            {!example && " (" + ids(g, p.id).length + ")"}
          </button>
        ))}
        {relevant.length > 0 && (
          <button onClick={openOffers}>Сделки ({relevant.length})</button>
        )}
      </div>
      {example && (
        <div className="example">
          Это пример с вымышленными участками, отправить его нельзя.
        </div>
      )}
      <div className="exchange">
        <Column
          g={table}
          id={seat}
          seat={seat}
          chosen={give}
          set={setGive}
          cash={cash}
          change={setCash}
          passes={givePasses}
          setPasses={setGivePasses}
          after={calc.after}
          fee={calc.fee}
          heading="Вы отдаёте"
        />
        <Column
          key={to}
          g={table}
          id={to}
          seat={seat}
          chosen={take}
          set={setTake}
          cash={request}
          change={setRequest}
          passes={takePasses}
          setPasses={setTakePasses}
          after={calc.theirAfter}
          fee={calc.theirFee}
          heading="Вы получаете"
        />
      </div>
      <div className="dealFooter">
        <div aria-live="polite">
          {error || (
            <>
              <div className="terms">
                <b>Отдаёте</b>
                <Goods g={g} lots={give} cash={cash} passes={givePasses} />
                <b>Получаете</b>
                <Goods g={g} lots={take} cash={request} passes={takePasses} />
              </div>
              <Outcome g={table} {...{ seat, to, give, take }} />
            </>
          )}
          {!example &&
            [seat, to].some((id) => ids(g, id).some((i) => locked(g, i))) && (
              <small>Для обмена продайте всю застройку квартала.</small>
            )}
        </div>
        {((!ids(g, seat).length && !ids(g, to).length) || example) && (
          <button
            onClick={() => {
              clear();
              setExample(!example);
            }}
          >
            {example ? "Вернуться в партию" : "Пример сделки"}
          </button>
        )}
        {!example && (
          <>
            <button onClick={clear}>Сбросить</button>
            <button
              className="primary"
              disabled={!!error}
              onClick={() =>
                onSend({
                  to,
                  give,
                  take,
                  cash,
                  request,
                  givePasses,
                  takePasses,
                  replyTo,
                })
              }
            >
              {replyTo ? "Отправить встречное" : "Предложить сделку"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
function exampleGame(g, seat, to) {
  const assets = g.assets.map((a, i) =>
    a
      ? {
          owner: [1, 6, 9, 24].includes(i)
            ? seat
            : [3, 8, 11, 19].includes(i)
              ? to
              : null,
          buildings: 0,
          mortgaged: i === 11,
        }
      : null,
  );
  const players = g.players.map((p) => ({ ...p, passes: [] }));
  return { ...g, assets, players };
}
export function Offers({ g, seat, offers, act, counter, permitted }) {
  return (
    <>
      {!offers.length && <p>Нет открытых предложений.</p>}
      {offers.map((o) => {
        const sent = o.from === seat;
        const d = sent
          ? o
          : {
              to: o.from,
              give: o.take,
              take: o.give,
              cash: o.request,
              request: o.cash,
              givePasses: o.takePasses,
              takePasses: o.givePasses,
            };
        const c = summary(
          g,
          seat,
          d.to,
          d.give,
          d.take,
          d.cash,
          d.request,
          d.givePasses,
          d.takePasses,
        );
        return (
          <article className="proposal" key={o.id}>
            <h3>
              {sent
                ? "Ждём ответа: " + g.players[o.to].name
                : g.players[o.from].name + " предлагает сделку"}
            </h3>
            <Outcome g={g} seat={seat} to={d.to} give={d.give} take={d.take} />
            <div className="exchange">
              <Column
                readOnly
                g={g}
                id={seat}
                chosen={d.give}
                cash={d.cash}
                passes={d.givePasses}
                after={c.after}
                fee={c.fee}
                heading="Вы отдаёте"
              />
              <Column
                readOnly
                g={g}
                id={d.to}
                chosen={d.take}
                cash={d.request}
                passes={d.takePasses}
                after={c.theirAfter}
                fee={c.theirFee}
                heading="Вы получаете"
              />
            </div>
            <div className="row">
              {sent ? (
                <button onClick={() => act("cancel", { id: o.id })}>
                  Отозвать
                </button>
              ) : (
                <>
                  <button
                    className="primary"
                    disabled={!permitted || !!c.error}
                    onClick={() => act("accept", { id: o.id })}
                  >
                    Принять
                  </button>
                  <button onClick={() => counter({ ...d, replyTo: o.id })}>
                    Изменить условия
                  </button>
                  <button onClick={() => act("reject", { id: o.id })}>
                    Отклонить
                  </button>
                </>
              )}
            </div>
          </article>
        );
      })}
    </>
  );
}
