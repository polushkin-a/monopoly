import React, { useLayoutEffect, useRef, useState, useEffect } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  ChevronDown,
  BellRing,
  Cake,
  Coins,
  Dices,
  DoorOpen,
  FileCheck2,
  FileLock2,
  Gavel as GavelIcon,
  Hammer,
  HandCoins,
  HeartCrack,
  Home,
  KeyRound,
  LockKeyhole,
  Mail,
  MailX,
  MapPin,
  PackageOpen,
  Ticket,
  TrainFront,
  TramFront,
  TreePine,
  Trophy,
  Undo2,
  Wrench,
  Zap,
} from "lucide-react";
import { cellsOf } from "../shared/editions.js";
import { Coin, LotCard, MiniCard, Piece, price, art, Picture } from "./Cards.jsx";

// kind → icon, tone, motion, sound. Every event in events.js has a line here.
export const effects = {
  turn: [ArrowRight, "calm", "slide", "turn"],
  first: [Dices, "good", "spin", "turn"],
  double: [Dices, "good", "spin", "good"],
  start: [TrainFront, "good", "pop", "gain"],
  buy: [KeyRound, "good", "stamp", null],
  won: [GavelIcon, "good", "stamp", "sold"],
  auction: [GavelIcon, "calm", "pop", "gavel"],
  build: [Hammer, "good", "drop", "build"],
  sell: [PackageOpen, "calm", "rise", "pay"],
  mortgage: [FileLock2, "bad", "flip", "card"],
  release: [FileCheck2, "good", "flip", "good"],
  trade: [Mail, "calm", "slide", "card"],
  exchange: [ArrowLeftRight, "good", "spin", "good"],
  closed: [MailX, "bad", "slide", "card"],
  debt: [HandCoins, "bad", "shake", "bad"],
  settle: [Coins, "good", "pop", "gain"],
  locked: [LockKeyhole, "bad", "bars", "jail"],
  jail: [LockKeyhole, "bad", "bars", "jail"],
  gojail: [LockKeyhole, "bad", "bars", "jail"],
  free: [DoorOpen, "good", "rise", "good"],
  bankrupt: [HeartCrack, "bad", "shake", "bad"],
  win: [Trophy, "good", "pop", "win"],
  rent: [Banknote, "bad", "shake", "pay"],
  tax: [Banknote, "bad", "shake", "pay"],
  fine: [Banknote, "bad", "shake", "pay"],
  repairs: [Wrench, "bad", "shake", "pay"],
  award: [Coins, "good", "pop", "gain"],
  profit: [Coins, "good", "pop", "gain"],
  refund: [Coins, "good", "pop", "gain"],
  tram: [TramFront, "calm", "slide", "card"],
  trip: [MapPin, "calm", "slide", "card"],
  power: [Zap, "calm", "slide", "card"],
  back: [Undo2, "calm", "slide", "card"],
  ticket: [Ticket, "good", "flip", "good"],
  gift: [Cake, "good", "pop", "gain"],
  lot: [Home, "calm", "pop", "card"],
  home: [Home, "good", "pop", "card"],
  rest: [TreePine, "good", "pop", "card"],
  mail: [Mail, "calm", "flip", "card"],
};
const star = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 41 : 49,
    a = (i * Math.PI) / 16;
  return (
    (50 + r * Math.cos(a)).toFixed(1) + "," + (50 + r * Math.sin(a)).toFixed(1)
  );
}).join(" ");
export function Burst({ kind, title, body }) {
  const [Icon, tone, motion] = effects[kind] ?? [BellRing, "calm", "pop"];
  return (
    <div className={"burst " + tone + " m-" + motion} role="status">
      <span className="badge">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points={star} />
        </svg>
        <Icon size={30} strokeWidth={2.5} />
        {motion === "bars" && (
          <span className="bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
      <span className="burstText">
        <b>{title}</b>
        {body && <span>{body}</span>}
      </span>
    </div>
  );
}

const center = (selector) => {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
const place = (seat, seatOfMe, card) =>
  center(
    card && seat === seatOfMe ? ".hand" : '[data-seat="' + seat + '"] .piece',
  ) ??
  center('[data-seat="bank"]');
// Coins and cards travel between the places where players see them: plates, hand, bank.
export function Flight({ from, to, coins = 0, index, amount, me, g }) {
  const ref = useRef(null),
    b = cellsOf(g)[index];
  useLayoutEffect(() => {
    const card = index != null,
      a = place(from, me, card),
      b = place(to, me, card);
    if (!a || !b) return;
    const lift = Math.min(
      170,
      60 + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.22,
    );
    const runs = [...ref.current.querySelectorAll("[data-fly]")].map(
      (el, i) => {
        const at = (x, y, scale, turn) =>
          `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale}) rotate(${turn}deg)`;
        const dx = card ? 0 : (i % 3) * 15 - 15,
          dy = card ? 0 : (i % 2) * 14 - 7;
        return el.animate(
          [
            {
              transform: at(a[0] + dx, a[1] + dy, card ? 1 : 0.3, 0),
              opacity: card ? 1 : 0,
            },
            {
              transform: at(
                a[0] + dx * 2,
                a[1] + dy - 26,
                card ? 1.12 : 1.1,
                card ? -4 : 60,
              ),
              opacity: 1,
              offset: 0.2,
              easing: "cubic-bezier(.5,0,.6,1)",
            },
            {
              transform: at(
                (a[0] + b[0]) / 2,
                (a[1] + b[1]) / 2 - lift,
                1,
                card ? 6 : 250,
              ),
              opacity: 1,
              offset: 0.62,
              easing: "cubic-bezier(.4,0,.7,1)",
            },
            {
              transform: at(b[0], b[1], card ? 0.42 : 0.6, card ? 0 : 420),
              opacity: card ? 0.5 : 1,
            },
          ],
          { duration: card ? 1600 : 1300, delay: i * 95, fill: "both" },
        );
      },
    );
    return () => runs.forEach((r) => r.cancel());
  }, []);
  return (
    <div className="flight" ref={ref} aria-hidden="true">
      {index != null ? (
        <div className="flyCard" data-fly>
          <div className="mini paper" style={art(b)}>
            <span className="band" />
            <Picture b={b} />
            <span className="miniInfo">
              <b>{b.name}</b>
            </span>
          </div>
        </div>
      ) : (
        Array.from({ length: coins }, (_, i) => (
          <i className="flyCoin" data-fly key={i} />
        ))
      )}
    </div>
  );
}
// The amount jumps out of the plate it belongs to and stands beside it, so that the
// balance can be read: to the right of the column, under or over the row of a phone.
export function Amount({ player, amount }) {
  const [at, setAt] = useState(null);
  useLayoutEffect(() => {
    const r = document
      .querySelector('[data-seat="' + player + '"]')
      ?.getBoundingClientRect();
    if (!r) return;
    const middle = (r.left + r.right) / 2;
    setAt(
      innerWidth > 820
        ? { left: r.right + 12, top: (r.top + r.bottom) / 2, side: "right" }
        : {
            left: Math.max(48, Math.min(innerWidth - 48, middle)),
            top: r.top < innerHeight / 2 ? r.bottom + 20 : r.top - 20,
          },
    );
  }, []);
  if (!at) return null;
  const { side, ...style } = at;
  return (
    <span
      className={"amount " + (amount > 0 ? "plus" : "minus")}
      data-side={side}
      style={style}
    >
      {amount > 0 ? "+" : "−"}
      {price(Math.abs(amount))}
    </span>
  );
}

export function Gavel({ strike, sold }) {
  return (
    <svg
      key={strike}
      className={"gavel " + (sold ? "sold" : strike ? "hit" : "wait")}
      viewBox="0 0 220 170"
      aria-hidden="true"
    >
      <g
        className="shock"
        stroke="var(--accent)"
        strokeWidth="7"
        strokeLinecap="round"
      >
        <path d="M22 118L4 108M34 98L22 82M122 98l12-16M134 118l18-10" />
      </g>
      <g>
        <ellipse cx="78" cy="148" rx="62" ry="15" fill="#8a4f2d" />
        <path d="M16 134v14c0 20 124 20 124 0v-14z" fill="#a9653b" />
        <ellipse cx="78" cy="134" rx="62" ry="15" fill="#d08a55" />
        <g className="hammer">
          <rect x="92" y="77" width="118" height="17" rx="8" fill="#d08a55" />
          <rect x="182" y="73" width="28" height="25" rx="9" fill="#a9653b" />
          <rect x="52" y="44" width="52" height="82" rx="10" fill="#b8703f" />
          <rect x="46" y="40" width="64" height="20" rx="8" fill="#d08a55" />
          <rect x="46" y="110" width="64" height="20" rx="8" fill="#d08a55" />
          <rect x="50" y="78" width="56" height="13" fill="#ffc93c" />
        </g>
      </g>
    </svg>
  );
}
// Everybody's throw for the first move.
export function Lots({ g, seat }) {
  const { among, rolls } = g.order,
    done = g.phase !== "order";
  return (
    <ul className="lots" aria-label="Кто ходит первым">
      {g.players.map((p) => (
        <li
          key={p.id}
          style={{ "--pc": p.color }}
          className={
            (done ? g.first === p.id : g.turn === p.id)
              ? "now"
              : among.includes(p.id) && !done
                ? ""
                : "passed"
          }
        >
          <Piece id={p.piece} of={g.edition} />
          <span>{p.id === seat ? "Вы" : p.name}</span>
          <b>{rolls[p.id] ?? "–"}</b>
        </li>
      ))}
    </ul>
  );
}
export function Auction({ g, seat, act, onFold }) {
  const a = g.auction,
    b = cellsOf(g)[a.index],
    me = g.players[seat],
    mine = a.actor === seat,
    lead = g.players[a.highBidder];
  const top = me.cash,
    next = Math.min(top, a.bid + 10);
  const [bid, setBid] = useState(next);
  useEffect(() => setBid(next), [a.bid, a.index]);
  const valid = Number.isSafeInteger(bid) && bid > a.bid && bid <= top;
  return (
    <section className="auctionStage" aria-label={"Аукцион: " + b.name}>
      <button className="fold" onClick={onFold}>
        <ChevronDown size={18} /> Свернуть
      </button>
      <div className="lotOnSale">
        <MiniCard g={g} i={a.index} />
      </div>
      <div className="podium">
        <Gavel strike={a.bid} />
        <p className="bidNow" key={a.bid}>
          {a.bid ? price(a.bid) : "0"}
        </p>
        <p className="lead">
          {lead ? "Лидирует " + lead.name : "Ставок ещё нет"}
        </p>
        <p className="aside">Обычная цена {price(b.price)}</p>
      </div>
      <ul className="bidders">
        {g.players
          .filter((p) => !p.bankrupt)
          .map((p) => (
            <li
              key={p.id}
              style={{ "--pc": p.color }}
              className={
                (a.actor === p.id ? "now " : "") +
                (a.bidders.includes(p.id) ? "" : "passed ") +
                (a.highBidder === p.id ? "leads" : "")
              }
            >
              <Piece id={p.piece} of={g.edition} />
              <b>{p.name}</b>
              <span>
                {!a.bidders.includes(p.id)
                  ? "Пас"
                  : a.highBidder === p.id
                    ? "Лидер"
                    : a.actor === p.id
                      ? "Думает"
                      : "Ждёт"}
              </span>
            </li>
          ))}
      </ul>
      {mine ? (
        <div className="bidForm">
          <div className="bidSteps">
            {[10, 50, 100].map((n) => (
              <button
                key={n}
                disabled={a.bid + n > top}
                onClick={() => setBid(a.bid + n)}
              >
                +{n}
              </button>
            ))}
            <input
              aria-label="Размер ставки"
              type="number"
              min={a.bid + 1}
              max={top}
              value={bid}
              onChange={(e) => setBid(+e.target.value)}
            />
          </div>
          <div className="bidSteps">
            <button
              className="primary"
              disabled={!valid}
              onClick={() => act("bid", { amount: bid })}
            >
              Поставить {valid ? price(bid) : ""}
            </button>
            <button onClick={() => act("pass")}>Пас</button>
          </div>
        </div>
      ) : (
        <p className="lead">
          {a.bidders.includes(seat)
            ? "Сейчас ставит " + g.players[a.actor].name
            : "Вы вышли из торгов"}
        </p>
      )}
    </section>
  );
}
export function Sold({ title, body }) {
  return (
    <div className="soldStage" role="status">
      <Gavel strike={1} sold />
      <b className="stampText">Продано!</b>
      <span>{body ?? title}</span>
    </div>
  );
}
// Each side with what it has just received, the cards cross over from the other one.
export function Swapped({ g, swap }) {
  return (
    <div className="soldStage swapped" role="status">
      <b className="stampText">По рукам!</b>
      <div className="exchange">
        {swap.map(({ player, lots, cash, passes }) => {
          const p = g.players[player];
          return (
            <section className="sideAssets" key={player}>
              <div className="sideHead">
                <Piece id={p.piece} of={g.edition} />
                <div>
                  <b>{p.name}</b>
                  <small>Получает</small>
                </div>
              </div>
              <div className="gains">
                {lots.slice(0, 2).map((i) => (
                  <MiniCard key={i} g={g} i={i} />
                ))}
                {lots.length > 2 && <span>И ещё участков: {lots.length - 2}</span>}
                {cash > 0 && <Coin n={cash} />}
                {passes > 0 && <span>Карты выхода: {passes}</span>}
                {!lots.length && !cash && !passes && <span>Ничего</span>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
export function Victory({ g, seat, action, waits, onNew, onClose }) {
  const p = g.players[g.winner];
  return (
    <div className="victory" role="status">
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              background: [
                "#ffc93c",
                "#f0593f",
                "#4cb6e0",
                "#5bba62",
                "#ee6b9b",
              ][i % 5],
              animationDelay: (i % 12) * 0.13 + "s",
              animationDuration: 2.4 + (i % 7) * 0.3 + "s",
            }}
          />
        ))}
      </div>
      <Piece id={p.piece} of={g.edition} />
      <h2>{p.id === seat ? "Вы победили!" : "Победитель: " + p.name}</h2>
      <p>
        Монет на счету: {price(p.cash)}. Сыграно раундов: {g.round}.
        {waits &&
          " Останьтесь за столом, если хотите сыграть ещё раз: новую партию собирает хозяин."}
      </p>
      <div className="row">
        <button className="primary" onClick={onNew}>
          {action}
        </button>
        <button onClick={onClose}>Осмотреть поле</button>
      </div>
    </div>
  );
}
export { LotCard };
