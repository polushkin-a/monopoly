import { matchFaces } from "./throw.js";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Volume2,
  VolumeX,
  BookOpen,
  Users,
  Plus,
  Minus,
  RotateCcw,
  Map,
  Dices,
  Download,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  DoorClosed,
  Flag,
  Handshake,
  Lightbulb,
  ScrollText,
  Palette,
  Backpack,
  Hand as HandIcon,
  X,
} from "lucide-react";
import Board from "./Board.jsx";
import {
  Player,
  Bank,
  Goods,
  Piece,
  Trade,
  Offers,
  Hand,
  Inventory,
  LotActions,
  LotCard,
  buildHint,
  locked,
  price,
} from "./Cards.jsx";
import {
  Amount,
  Auction,
  Burst,
  Flight,
  Lots,
  Sold,
  Swapped,
  Victory,
  effects,
} from "./Stage.jsx";
import { Home, Room, download } from "./Lobby.jsx";
import { changes, holds, reading, stepSounds } from "./events.js";
import { advice } from "./hints.js";
import Preview from "./Preview.jsx";
import { loadModels } from "./figures.js";
import { alone, local, openSocket, server } from "./link.js";
import { play, unlockSound } from "./sound.js";
import { cssVars, modes, palettes, resolve } from "./theme.js";
import { liquidValue } from "../shared/board.js";
import { cellsOf, edition, editions } from "../shared/editions.js";
import { rent } from "../shared/engine.js";

import "@fontsource-variable/nunito";
import "./style.css";
import "./flat.css";

const money = (n) => price(n) + " монет";
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
function saved(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
// The server knows a person by the id kept in this browser.
const signed = (m) =>
  ["lobby", "create", "join", "restore"].includes(m.type)
    ? { ...m, player: saved("city-player", undefined) }
    : m;
// The newest state of every game this browser hosted, five games at most.
function keep(game) {
  const others = saved("city-saves", []).filter((s) => s.id !== game.id);
  const list =
    game.game.phase === "finished" ? others : [game, ...others].slice(0, 5);
  save("city-saves", list);
  return list;
}
const nothing = {
  queue: [],
  fx: [],
  landing: null,
  sold: null,
  total: null,
  busy: false,
  hold: false,
  cashDelay: 0,
};
// These events end the visit to a cell, so its card leaves the table.
const closing = ["buy", "auction", "won", "turn", "settle", "bankrupt", "win"];
const area = (g, id) =>
  g?.assets.flatMap((a, i) => (a?.owner === id ? [i] : [])) || [];
// Moves the focus into a dialog once, when it opens.
const focusDialog = (el) =>
  el && !el.contains(document.activeElement) && el.focus();
function Action({ name, icon: Icon, onClick }) {
  return (
    <button className="circle" aria-label={name} title={name} onClick={onClick}>
      <Icon size={21} />
    </button>
  );
}
// The offer on the table: who, what for what.
function Incoming({ g, o, more }) {
  return (
    <span className="incomingDeal">
      <b>
        {g.players[o.from].name} предлагает сделку
        {more > 0 && ", и ещё предложений: " + more}
      </b>
      <span className="terms">
        <b>Отдаёте</b>
        <Goods g={g} lots={o.take} cash={o.request} passes={o.takePasses} />
        <b>Получаете</b>
        <Goods g={g} lots={o.give} cash={o.cash} passes={o.givePasses} />
      </span>
    </span>
  );
}
// An invitation looks like /?room=123456.
const invitation = () =>
  typeof location === "undefined"
    ? null
    : (new URLSearchParams(location.search)
        .get("room")
        ?.match(/^\d{6}$/)?.[0] ?? null);
// Some earlier v3 servers omitted piece IDs and jail cards entirely.
function readState(message) {
  const game = message?.game;
  if (!game || message.version >= 4) return message;
  return {
    ...message,
    game: {
      ...game,
      players: game.players.map((p) => ({
        ...p,
        passes: p.passes ?? [],
        piece: p.piece ?? p.id,
      })),
    },
  };
}
export function App({ initial = null, initialModal = "" }) {
  const [state, setState] = useState(() => readState(initial)),
    [connected, setConnected] = useState(false),
    [modal, setModal] = useState(initialModal),
    [selected, setSelected] = useState(null),
    [error, setError] = useState(""),
    [sound, setSound] = useState(() => saved("city-sound", true)),
    [tips, setTips] = useState(() => saved("city-tips", true)),
    // The buttons of the turn or the auction are put aside to look at the board.
    [folded, setFolded] = useState(false),
    // The same for a deal that is being made up.
    [tucked, setTucked] = useState(false);
  const [profile, setProfile] = useState(() =>
      saved("city-profile", { name: "", piece: 0 }),
    ),
    [tables, setTables] = useState([]),
    [mine, setMine] = useState([]),
    [saves, setSaves] = useState(() => saved("city-saves", [])),
    [invite, setInvite] = useState(invitation);
  const [draft, setDraft] = useState(null);
  const [look, setLook] = useState(() => saved("city-theme", {}));
  const [systemDark, setSystemDark] = useState(true);
  const [field, setField] = useState("world"),
    ed = state?.game?.edition || state?.edition || field;
  // The player's palette is kept for every edition apart.
  const theme = useMemo(() => {
    const picked = look.palettes?.[ed] ?? (ed === "city" && look.palette);
    return resolve(
      { mode: look.mode, palette: picked || edition(ed).look.palette },
      systemDark,
    );
  }, [look, systemDark, ed]);
  // Everything that is moving on the table right now.
  const [show, setShow] = useState(nothing);
  const [route, setRoute] = useState(null);
  const [peek, setPeek] = useState(null);
  const [toured, setToured] = useState(false);
  const patch = (part) =>
    setShow((v) => ({
      ...v,
      ...(typeof part === "function" ? part(v) : part),
    }));
  const timers = useRef(new Set()),
    serial = useRef(0),
    stage = useRef(null),
    // Lets the figurine go on after its player has read the card.
    resume = useRef(null);
  const socket = useRef(null),
    // The message that opened a game run by this browser, and a way to switch.
    solo = useRef(null),
    reopen = useRef(null),
    controls = useRef(null),
    soundRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const previous = useRef(null),
    pendingGesture = useRef(null);
  const [grabbing, setGrabbing] = useState(false);
  const [pointed, setPointed] = useState(null);
  const stamped = useRef(null);
  const pickTile = (i) => setSelected((prev) => (prev === i ? null : i));
  soundRef.current = sound;
  const sfx = (name, value) => soundRef.current && play(name, value);
  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }
  function stop() {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    resume.current = null;
  }
  function addFx(items, ms) {
    const list = items.map((x) => ({ ...x, id: ++serial.current }));
    patch((v) => ({ fx: [...v.fx, ...list] }));
    later(
      () => patch((v) => ({ fx: v.fx.filter((x) => !list.includes(x)) })),
      ms,
    );
  }
  // Turns the difference between two states into motion: a walk, cards, coins, sounds.
  stage.current = (before, m) => {
    if (m.code !== before?.code || !before.game || !m.game) {
      stop();
      setShow(nothing);
      setRoute(null);
      setToured(false);
      return;
    }
    if (m.rolling && !before.rolling) {
      patch({ landing: null });
    }
    const prev = before.game,
      next = m.game;
    if (!prev || !next || prev.revision === next.revision) return;
    const calm = reducedMotion();
    const {
      events,
      route: walk,
      cash = [],
    } = changes(prev, next, m.seat, performance.now(), calm);
    // Everything below happens at its moment on the clock of the walk. The clock stops at
    // a card this player has drawn and goes on when the button is pressed.
    const cues = [],
      cue = (at, fn) => cues.push([at, fn]),
      stops =
        walk?.player === m.seat && !next.players[m.seat].bot ? holds(walk) : [],
      pay = walk ? walk.total + 500 : 60;
    function run(from, n) {
      const hold = stops[n],
        after = n ? stops[n - 1].at : -1,
        until = hold?.at ?? Infinity,
        now = performance.now();
      if (walk)
        setRoute({
          ...walk,
          start: now - from,
          legs: walk.legs.slice(0, hold && hold.leg + 1),
        });
      patch({ cashDelay: hold ? null : calm ? 0 : pay + 1250 - from });
      for (const [at, fn] of cues)
        if (at > after && at <= until) {
          const wait = Math.max(0, at - from);
          later(() => fn(performance.now() - now - wait), wait);
        }
      if (hold)
        later(() => {
          if (previous.current?.game?.move?.seq !== walk.seq) return;
          patch({ hold: true });
          resume.current = () => {
            resume.current = null;
            patch({ hold: false, landing: null });
            run(hold.resume, n + 1);
          };
        }, hold.at - from);
    }
    if (walk) {
      resume.current = null;
      for (const { at, kind } of stepSounds(walk))
        cue(at, (late) => late < 110 && sfx(kind));
      patch({ busy: walk.seq, hold: false });
      cue(walk.total, () =>
        patch((v) => (v.busy === walk.seq ? { busy: false } : {})),
      );
    }
    const rolled = next.lastRoll !== prev.lastRoll;
    if (
      walk ||
      rolled ||
      (!resume.current && events.some((e) => closing.includes(e.kind)))
    )
      // The card of a purchase stays its time even if the turn has passed on.
      patch((v) => (v.landing?.deal && !rolled ? {} : { landing: null }));
    if (rolled) {
      const id = ++serial.current;
      patch({ total: { id, n: next.dice[0] + next.dice[1] } });
      later(
        () => patch((v) => (v.total?.id === id ? { total: null } : {})),
        2000,
      );
    }
    for (const e of events) {
      const card = { ...e, id: ++serial.current };
      cue(e.delay ?? 0, () => {
        const sound = effects[e.kind]?.[3];
        // Give the landing its own attack before a payment or card sound.
        if (walk && e.delay > 0) {
          if (!["home", "lot", "rest"].includes(e.kind))
            later(() => sfx(sound), 95);
        } else sfx(sound);
        if (e.kind === "win") return;
        const lay = () => {
          const now = previous.current;
          if (e.deal && (now?.rolling || now?.game?.lastRoll !== next.lastRoll))
            return;
          if (e.deal) setSelected(null);
          patch({ landing: card });
          if (e.deal || e.player !== m.seat)
            later(
              () =>
                patch((v) =>
                  v.landing?.id === card.id ? { landing: null } : {},
                ),
              e.drawn ? reading : 3400,
            );
        };
        if (e.kind === "won" || e.swap) {
          patch({ sold: card });
          // The window with the offer would cover the handshake.
          if (e.swap?.some((s) => s.player === m.seat))
            setModal((v) => (v === "offers" ? "" : v));
          later(
            () => {
              patch((v) => (v.sold?.id === card.id ? { sold: null } : {}));
              if (!e.swap) lay();
            },
            e.swap ? 3800 : 3000,
          );
        } else if (e.large || e.deal) lay();
        else if (!(e.kind === "auction" && next.auction))
          patch((v) => ({ queue: [...v.queue.slice(-4), card] }));
      });
    }
    if (cash.length)
      cue(pay, () =>
        addFx(
          cash.map((c) => ({ type: "amount", ...c })),
          2700,
        ),
      );
    if (calm) return run(0, 0);
    const losers = cash.filter((c) => c.amount < 0),
      gainers = cash.filter((c) => c.amount > 0);
    const payers = losers.map((c) => [
        c.player,
        gainers[0]?.player ?? "bank",
        -c.amount,
      ]),
      receivers = gainers
        .slice(losers.length ? 1 : 0)
        .map((c) => ["bank", c.player, c.amount]);
    const transfers = // One player pays everybody else.
      (
        losers.length === 1 && gainers.length > 1
          ? gainers.map((c) => [losers[0].player, c.player, c.amount])
          : [...payers, ...receivers]
      ).map(([from, to, amount]) => ({
        type: "flight",
        from,
        to,
        coins: Math.max(3, Math.min(9, Math.round(amount / 25))),
      }));
    const moved = next.assets
      .flatMap((a, i) =>
        a && a.owner !== prev.assets[i].owner
          ? [
              {
                type: "flight",
                index: i,
                from: prev.assets[i].owner ?? "bank",
                to: a.owner ?? "bank",
              },
            ]
          : [],
      )
      .slice(0, 6);
    if (transfers.length + moved.length)
      cue(pay, () => addFx([...transfers, ...moved], 2900));
    run(0, 0);
  };
  function send(m) {
    if (server && alone(m)) {
      if (!solo.current) {
        solo.current = signed(m);
        reopen.current();
      }
      return true;
    }
    if (socket.current?.readyState === 1) {
      socket.current.send(JSON.stringify(signed(m)));
      return true;
    }
    setError("Нет соединения с сервером");
    return false;
  }
  function act(type, extra = {}) {
    if (state?.rolling) {
      setError("Дождитесь остановки кубиков");
      return;
    }
    if (type === "roll") pendingGesture.current = extra.gesture;
    send({ type: "action", action: { type, ...extra } });
  }
  useEffect(() => {
    let stopped = false,
      timer;
    function connect() {
      const own = local || !!solo.current,
        ws = openSocket(own);
      socket.current = ws;
      ws.onopen = () => {
        setConnected(true);
        let session;
        try {
          session = JSON.parse(sessionStorage.getItem("city-session"));
        } catch {}
        ws.send(
          JSON.stringify(
            // An invitation to another table wins over the one left in this tab.
            solo.current ??
              (session && (!invitation() || invitation() === session.code)
                ? { type: "resume", ...session }
                : signed({ type: "lobby" })),
          ),
        );
      };
      let chain = Promise.resolve();
      ws.onmessage = (e) => {
        const msg = readState(JSON.parse(e.data));
        chain = chain
          .then(async () => {
            if (stopped || socket.current !== ws) return;
            const prev = previous.current;
            if (
              msg.type === "state" &&
              !msg.version &&
              prev?.game &&
              prev.code === msg.code &&
              msg.game?.lastRoll &&
              msg.game.lastRoll !== prev.game.lastRoll
            ) {
              const { simulate } = await import("../physics.js");
              const seed = Number(msg.code) + msg.game.lastRoll;
              let n = seed;
              const random = () => {
                n = (Math.imul(1664525, n) + 1013904223) >>> 0;
                return n / 4294967296;
              };
              let event;
              try {
                event = matchFaces(
                  simulate(
                    random,
                    prev.seat === prev.game.turn
                      ? pendingGesture.current
                      : null,
                  ),
                  msg.game.dice,
                );
              } catch {
                receive(msg);
                return;
              }
              pendingGesture.current = null;
              const duration = Math.min(1350, event.duration);
              if (stopped || socket.current !== ws) return;
              setState({
                ...prev,
                rolling: {
                  ...event,
                  duration,
                  id: msg.game.lastRoll,
                  type: "DICE_ROLLED",
                },
              });
              await new Promise((resolve) =>
                setTimeout(resolve, duration + 130),
              );
              msg.game.resting = event.frames.at(-1);
            } else if (
              !msg.version &&
              msg.game &&
              prev?.game?.resting &&
              prev.code === msg.code &&
              msg.game.lastRoll === prev.game.lastRoll
            )
              msg.game.resting = prev.game.resting;
            if (!stopped && socket.current === ws) receive(msg);
          })
          .catch(() => {
            setError("Ошибка показа броска");
            receive(msg);
          });
      };
      function receive(m) {
        if (m.type === "session") {
          // A table in this browser is gone with the page, only the save is left.
          if (!own)
            sessionStorage.setItem(
              "city-session",
              JSON.stringify({ code: m.code, token: m.token }),
            );
          if (!saved("city-player", null)) save("city-player", m.token);
          setError("");
          setInvite(null);
          if (location.search)
            history.replaceState(null, "", location.pathname);
        }
        if (m.type === "lobby") {
          setTables(m.rooms);
          setMine(m.mine ?? []);
          setSaves((list) => saved("city-saves", list));
        }
        if (m.type === "left") {
          sessionStorage.removeItem("city-session");
          previous.current = null;
          setState(null);
          setModal("");
          setSelected(null);
          if (m.message) setError(m.message);
          if (solo.current) {
            solo.current = null;
            reopen.current();
          } else ws.send(JSON.stringify(signed({ type: "lobby" })));
        }
        if (m.type === "replaced") {
          stopped = true;
          setPaused(true);
          return;
        }
        if (m.type === "state") {
          const before = previous.current;
          if (m.save) setSaves(keep(m.save));
          delete m.save;
          m.solo = own;
          if (m.code !== before?.code) {
            setSelected(null);
            setModal("");
          }
          if (before && before.waiting !== m.waiting) setModal("");
          // The offer has gone out: the plate of the partner shows that it is there.
          if (
            m.game?.revision !== before?.game?.revision &&
            m.game?.offers.some(
              (o) => o.from === m.seat && o.id === m.game.revision,
            )
          )
            setModal("");
          // The last offer is answered or withdrawn: nothing is left to read there.
          const mine = (s) =>
            s?.game?.offers.some((o) => [o.from, o.to].includes(m.seat));
          if (mine(before) && !mine(m))
            setModal((v) => (v === "offers" ? "" : v));
          if (m.game?.lastRoll !== before?.game?.lastRoll) setSelected(null);
          previous.current = m;
          setState(m);
          stage.current(before, m);
        }
        if (m.type === "error") {
          setError(
            m.operation === "resume"
              ? "Этого стола больше нет. Хозяин может продолжить партию из «Прошлых партий»."
              : m.message,
          );
          if (solo.current && !previous.current) {
            solo.current = null;
            reopen.current();
          }
          if (m.operation === "resume") {
            sessionStorage.removeItem("city-session");
            previous.current = null;
            setState(null);
            ws.send(JSON.stringify(signed({ type: "lobby" })));
          }
        }
      }
      ws.onclose = () => {
        if (socket.current !== ws) return;
        setConnected(false);
        if (!stopped) timer = setTimeout(connect, 1800);
      };
    }
    reopen.current = () => {
      const old = socket.current;
      clearTimeout(timer);
      setConnected(false);
      connect();
      old.close();
    };
    connect();
    // A free server falls asleep after 15 minutes of silence and forgets its tables.
    const awake = setInterval(() => {
      if (previous.current && socket.current.readyState === 1)
        socket.current.send('{"type":"ping"}');
    }, 300000);
    return () => {
      stopped = true;
      clearInterval(awake);
      clearTimeout(timer);
      stop();
      socket.current?.close();
    };
  }, []);
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)"),
      sync = () => setSystemDark(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const el = document.documentElement;
    for (const [k, v] of Object.entries(cssVars(theme)))
      el.style.setProperty(k, v);
    el.style.colorScheme = theme.mode;
    el.style.setProperty("--plates", theme.plates);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme.bg);
  }, [theme]);
  useEffect(() => save("city-theme", look), [look]);
  useEffect(() => save("city-sound", sound), [sound]);
  useEffect(() => save("city-tips", tips), [tips]);
  useEffect(() => setTucked(false), [modal, draft]);
  useEffect(() => save("city-profile", profile), [profile]);
  const burst = show.queue[0];
  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(
      () => patch((v) => ({ queue: v.queue.slice(1) })),
      show.queue.length > 2 ? 1400 : 2400,
    );
    return () => clearTimeout(t);
  }, [burst?.id]);
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 4500);
    return () => clearTimeout(t);
  }, [error]);
  const g = state?.game,
    me = g?.players[state?.seat],
    current = g?.players[g?.turn],
    { cells, phrases } = edition(ed);

  const seat = state?.seat,
    rolling = !!state?.rolling;
  const auction = g?.auction,
    auctionMine = !!auction && auction.actor === seat;
  const myTurn = !!g && g.turn === seat && !me?.bankrupt;
  const owned = area(g, seat);
  const offers =
    g?.offers.filter(
      (o) => o.status === "open" && (o.to === seat || o.from === seat),
    ) || [];
  const incoming = offers.some((o) => o.to === seat);

  const phase = g?.phase;
  // A new decision comes to the middle of the table again.
  useEffect(
    () => setFolded(false),
    [state?.code, g?.turn, phase, auction?.index],
  );
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") {
        // A deal put aside is not thrown away.
        if (!document.querySelector(".backdrop[hidden]")) setModal("");
        setSelected(null);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function openTrade(to, lots) {
    const other =
      to ??
      g.players
        .filter((p) => p.id !== seat && !p.bankrupt)
        .sort((a, b) => area(g, b.id).length - area(g, a.id).length)[0]?.id;
    setDraft({ to: other, ...lots, n: ++serial.current });
    setModal("trade");
  }
  const leave = () => send({ type: "leave" });
  const hosting = seat === (state?.host ?? 0);
  const backup = hosting && saves.find((s) => s.code === state?.code);
  // After the last turn the host gathers the same company again.
  const onward = () => (hosting ? send({ type: "again" }) : leave());
  const isBuy = phase === "buy",
    isDebt = phase === "debt",
    isLots = phase === "order",
    toRoll = phase === "roll" || isLots,
    finished = phase === "finished";
  const lot = cells[auction?.index ?? current?.pos];
  const canTrade =
    connected &&
    g &&
    !finished &&
    !me.bankrupt &&
    !rolling &&
    !auction &&
    !isLots;
  const actor = g?.players[auction?.actor ?? g?.turn];
  const walking = !!show.busy;
  const caption = rolling
    ? "Кубики в движении"
    : finished
      ? g.winner === seat
        ? "Вы победили!"
        : "Победитель: " + g.players[g.winner]?.name
      : auction
        ? "Идут торги"
        : isLots
          ? myTurn
            ? "Бросайте: кто ходит первым?"
            : "Бросает " + actor.name
          : myTurn
            ? "Ваш ход"
            : actor
              ? "Ходит " + actor.name
              : "Загрузка…";
  const tip = g && !rolling && !walking ? advice(g, seat) : null;
  const actionType = isBuy
    ? "buy"
    : isDebt
      ? "settle"
      : phase === "end"
        ? "end"
        : "roll";
  const actionText = finished
    ? hosting
      ? "Сыграть ещё раз"
      : "Выйти в лобби"
    : isBuy
      ? "Купить " +
        (selected != null && selected !== lot.i ? "«" + lot.name + "» " : "") +
        "за " +
        price(lot.price)
      : isDebt
        ? "Погасить " + price(g.debt.amount)
        : phase === "end"
          ? g.doubles
            ? "Ещё один бросок"
            : "Завершить ход"
          : "Бросить кубики";
  const ready =
    connected &&
    !rolling &&
    !walking &&
    (finished ||
      (myTurn &&
        !auction &&
        (!isBuy || me.cash >= lot.price) &&
        (!isDebt || me.cash >= g.debt.amount)));
  const turnsMine = (myTurn || finished) && !auction && !walking && !rolling,
    // Only the buttons of the turn fold, a card opened on the board stays open.
    foldable = turnsMine && !finished && !toRoll && selected == null,
    low = foldable && folded;
  const shownIndex = low
    ? null
    : (selected ??
      show.landing?.index ??
      (isBuy && !walking && !rolling ? lot.i : null));
  const shown = shownIndex == null ? null : cells[shownIndex],
    shownOwner = g?.assets[shownIndex]?.owner;
  // Under an opened card come the buttons of its lot. Those of the turn return with
  // them only when they are about the same thing.
  const lotButtons = selected != null && shownOwner != null && !me.bankrupt,
    turnButtons =
      turnsMine &&
      (selected == null || isDebt || (isBuy && selected === lot.i)),
    prompt = turnButtons
      ? toRoll || finished || low
        ? null
        : tip
      : lotButtons && shownOwner === seat
        ? buildHint(g, seat, selected)
        : null;
  const seen = peek != null ? cells[peek] : null,
    seenLot = seen && g?.assets[peek];
  return (
    <div
      className="app"
      onPointerDownCapture={sound ? unlockSound : undefined}
      onKeyDownCapture={sound ? unlockSound : undefined}
      data-edition={ed}
      data-look={edition(ed).look.style}
      data-mode={theme.mode}
      style={cssVars(theme)}
    >
      <header>
        <div className="brand">
          <span className="brandIcon">
            <Dices size={24} strokeWidth={2.4} />
          </span>
          <b>City Estates</b>
        </div>
        <div className="round">
          <span
            className="status"
            data-on={connected}
            title={connected ? "Сервер подключён" : "Нет подключения"}
          />
          {g ? "Раунд " + g.round : connected ? "На связи" : "Нет связи"}
        </div>
        <nav>
          <Action
            name={sound ? "Выключить звук" : "Включить звук"}
            icon={sound ? Volume2 : VolumeX}
            onClick={() => {
              if (!sound) unlockSound();
              setSound(!sound);
            }}
          />
          <Action
            name="Оформление"
            icon={Palette}
            onClick={() => setModal("theme")}
          />
          <Action
            name="Правила"
            icon={BookOpen}
            onClick={() => setModal("rules")}
          />
          {g && (
            <button
              className="rooms"
              aria-label="Партия"
              onClick={() => setModal("room")}
            >
              <Users size={20} />
              <span>Партия</span>
            </button>
          )}
        </nav>
      </header>
      {state && (state.version ?? 0) < 4 && (
        <div className="legacy" role="status">
          Прежняя версия сервера. Новые правила сделок вступят в силу после
          обновления сервера.
        </div>
      )}
      {!finished &&
        g?.players
          .filter(
            (p) =>
              p.id !== seat &&
              !p.bot &&
              !p.bankrupt &&
              (state.idle === p.id || state.people[p.id]?.online === false),
          )
          .map((p) => (
            <div className="offline" key={p.id} role="status">
              <span>
                <b>{p.name}</b>{" "}
                {state.people[p.id]?.online
                  ? "не ходит больше 3 минут."
                  : "не в сети. Через 3 минуты после отключения подключится бот."}
              </span>
              {hosting && (
                <button onClick={() => send({ type: "replace", seat: p.id })}>
                  Заменить ботом
                </button>
              )}
            </div>
          ))}
      {!finished && me?.bankrupt && (
        <div className="offline" role="status">
          <span>Вы выбыли из игры. Партию можно досмотреть.</span>
          <button onClick={() => setModal("room")}>
            {hosting ? "Закрыть стол" : "Выйти в лобби"}
          </button>
        </div>
      )}
      {!finished && me?.bot && !me.bankrupt && (
        <div className="offline" role="status">
          <span>За вас играет бот.</span>
          <button onClick={() => send({ type: "return" })}>
            Вернуть управление
          </button>
        </div>
      )}
      {paused ? (
        <div className="lobby home">
          <section className="hero">
            <h1>Игра открыта в другой вкладке</h1>
            <button className="primary big" onClick={() => location.reload()}>
              Продолжить здесь
            </button>
          </section>
        </div>
      ) : !state ? (
        <Home
          edition={field}
          setEdition={setField}
          key={invite}
          connected={connected}
          tables={tables}
          mine={mine}
          saves={saves}
          onError={setError}
          profile={profile}
          setProfile={setProfile}
          invite={invite}
          send={send}
          onPreview={() => setModal("preview")}
        />
      ) : !g ? (
        <Room
          state={state}
          connected={connected}
          send={send}
          onLeave={leave}
          onPreview={() => setModal("preview")}
        />
      ) : (
        <main>
          <section
            className="players"
            aria-label="Игроки"
            data-many={g?.players.length > 4 || undefined}
          >
            {g?.players
              .filter((p) => p.id !== seat)
              .map((p) => ({
                p,
                deal: offers.some((o) => o.from === p.id)
                  ? "in"
                  : offers.some((o) => o.to === p.id)
                    ? "out"
                    : null,
              }))
              .map(({ p, deal }) => (
                <Player
                  key={p.id}
                  g={g}
                  p={p}
                  active={p.id === actor.id && !finished}
                  disabled={p.bankrupt || !canTrade}
                  deal={deal}
                  delay={show.cashDelay}
                  note={
                    p.jail && !walking ? phrases.held : p.bot ? "Бот" : null
                  }
                  onClick={() => (deal ? setModal("offers") : openTrade(p.id))}
                />
              ))}
          </section>
          <section className="boardarea">
            <Board
              key={state.code + ed}
              game={g}
              rolling={state.rolling}
              selected={selected}
              onSelect={pickTile}
              pointed={owned.includes(pointed) ? pointed : null}
              route={route}
              theme={theme}
              onHover={setPeek}
              onSound={sfx}
              onUnavailable={() =>
                setError(
                  auction
                    ? "Сначала завершите аукцион"
                    : rolling
                      ? "Кубики уже в движении"
                      : "Кубики можно взять в начале своего хода",
                )
              }
              controlRef={controls}
              canRoll={ready && toRoll && (!modal || tucked)}
              setGrabbing={setGrabbing}
              onThrow={(gesture) => act("roll", { gesture })}
            />
            {seen && (
              <div className="peek" style={{ "--stripe": seen.color }}>
                <b>{seen.name}</b>
                {seenLot && (
                  <span>
                    {seenLot.owner == null
                      ? "Свободен, цена " + price(seen.price)
                      : g.players[seenLot.owner].name +
                        (seenLot.mortgaged
                          ? ", в залоге"
                          : seen.type === "utility"
                            ? ", аренда по броску"
                            : ", аренда " + price(rent(g, peek)))}
                  </span>
                )}
              </div>
            )}
            <div className="turnbar" data-mine={myTurn || undefined}>
              <span aria-live="polite">
                {actor && <Piece id={actor.piece ?? actor.id} of={ed} />}
                <b>{caption}</b>
              </span>
              {(isLots ||
                (g.order && !g.move && g.round === 1 && !rolling)) && (
                <Lots g={g} seat={seat} />
              )}
              {!!offers.length && (
                <button
                  className={"notice " + (incoming ? "incoming" : "")}
                  onClick={() => setModal("offers")}
                >
                  <Handshake size={22} aria-hidden="true" />
                  {incoming ? (
                    <Incoming
                      g={g}
                      o={offers.find((o) => o.to === seat)}
                      more={offers.length - 1}
                    />
                  ) : (
                    <span>
                      Ждём ответа:{" "}
                      {offers.map((o) => g.players[o.to].name).join(", ")}
                    </span>
                  )}
                </button>
              )}
              {tucked && (
                <button className="notice" onClick={() => setTucked(false)}>
                  <ChevronUp size={20} aria-hidden="true" />
                  Вернуться к черновику сделки
                </button>
              )}
            </div>
            {(shown || turnButtons) &&
              !auction &&
              !show.sold &&
              (!finished || toured) && (
                <div
                  className="center"
                  data-purchase={
                    (selected == null &&
                      show.landing?.deal &&
                      myTurn &&
                      phase === "end") ||
                    undefined
                  }
                  data-low={
                    (!shown && (toRoll || finished || low)) || undefined
                  }
                >
                  {foldable && !low && !show.landing?.deal && (
                    <button className="fold" onClick={() => setFolded(true)}>
                      <ChevronDown size={18} /> Свернуть
                    </button>
                  )}
                  {shown && (
                    <LotCard
                      key={
                        shownIndex +
                        "-" +
                        (selected == null ? show.landing?.id : "")
                      }
                      g={g}
                      b={shown}
                      room={state.code}
                      seat={seat}
                      visitor={g.players[show.landing?.player ?? g.turn]}
                      event={selected == null ? show.landing : null}
                      onStamp={() => {
                        const id = show.landing?.id;
                        if (id == null || stamped.current === id) return;
                        stamped.current = id;
                        sfx("stamp");
                      }}
                      close={
                        selected != null
                          ? () => setSelected(null)
                          : isBuy
                            ? null
                            : () =>
                                resume.current
                                  ? resume.current()
                                  : patch({ landing: null })
                      }
                    />
                  )}
                  {show.hold && selected == null && (
                    <div className="actions">
                      <button
                        className="primary big"
                        onClick={() => resume.current?.()}
                      >
                        Дальше
                      </button>
                    </div>
                  )}
                  {prompt && <p className="prompt">{prompt}</p>}
                  {(lotButtons || turnButtons) && (
                    <div className="actions">
                      {turnButtons && (
                        <>
                          <button
                            className="primary big"
                            disabled={!ready}
                            onClick={() =>
                              grabbing
                                ? controls.current?.toss()
                                : finished
                                  ? onward()
                                  : act(actionType)
                            }
                          >
                            {actionType === "roll" && !finished ? (
                              <Dices size={24} />
                            ) : null}
                            {grabbing ? "Бросить" : actionText}
                          </button>
                          {myTurn && toRoll && (!me.jail || grabbing) && (
                            <button
                              disabled={!ready}
                              onClick={() =>
                                grabbing
                                  ? controls.current?.cancel()
                                  : controls.current?.pickup()
                              }
                            >
                              <HandIcon size={20} />
                              {grabbing ? "Положить" : "Взять и потрясти"}
                            </button>
                          )}
                          {myTurn && isBuy && (
                            <button onClick={() => act("auction")}>
                              На аукцион
                            </button>
                          )}
                          {myTurn &&
                            phase === "roll" &&
                            me.jail &&
                            me.passes.length > 0 &&
                            !grabbing && (
                              <button onClick={() => act("pardon")}>
                                Выйти по карте
                              </button>
                            )}
                          {myTurn &&
                            phase === "roll" &&
                            me.jail &&
                            !grabbing && (
                              <button
                                disabled={me.cash < 50}
                                onClick={() => act("bail")}
                              >
                                Выйти за 50
                              </button>
                            )}
                          {myTurn && isDebt && selected == null && (
                            <button onClick={() => setModal("portfolio")}>
                              Найти деньги
                            </button>
                          )}
                          {myTurn &&
                            isDebt &&
                            liquidValue(g, seat) < g.debt.amount && (
                              <button onClick={() => setModal("bankrupt")}>
                                Банкротство
                              </button>
                            )}
                          {low && (
                            <button onClick={() => setFolded(false)}>
                              <ChevronUp size={20} /> Развернуть
                            </button>
                          )}
                        </>
                      )}
                      {lotButtons && shownOwner === seat && (
                        <LotActions g={g} seat={seat} i={selected} act={act} />
                      )}
                      {lotButtons && canTrade && !locked(g, shownIndex) && (
                        <button
                          onClick={() =>
                            shownOwner === seat
                              ? openTrade(null, { give: [shownIndex] })
                              : openTrade(shownOwner, { take: [shownIndex] })
                          }
                        >
                          {shownOwner === seat
                            ? "Обменять"
                            : "Предложить обмен"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            <div className="cam">
              <Action
                name="Вид сверху"
                icon={Map}
                onClick={() => controls.current?.top?.()}
              />
              <Action
                name="Уменьшить"
                icon={Minus}
                onClick={() => controls.current?.zoom?.(1 / 1.3)}
              />
              <Action
                name="Увеличить"
                icon={Plus}
                onClick={() => controls.current?.zoom?.(1.3)}
              />
              <Action
                name="Вернуть камеру"
                icon={RotateCcw}
                onClick={() => controls.current?.reset?.()}
              />
            </div>
            {grabbing && (
              <div className="force">
                <b>Сила броска</b>
                <span>
                  <i />
                </span>
              </div>
            )}
            {show.total && !grabbing && (
              <div className="rollTotal" key={show.total.id} aria-hidden="true">
                {show.total.n}
              </div>
            )}
            {burst && !auction && !show.sold && (
              <Burst key={burst.id} {...burst} />
            )}
            {auction &&
              !show.sold &&
              (folded ? (
                <div className="center" data-low>
                  <p className="prompt">
                    Торги за «{lot.name}»,{" "}
                    {auction.bid
                      ? "ставка " + price(auction.bid)
                      : "ставок ещё нет"}
                    .{" "}
                    {auctionMine
                      ? "Ваша очередь."
                      : "Ставит " + actor.name + "."}
                  </p>
                  <div className="actions">
                    <button
                      className={auctionMine ? "primary big" : "big"}
                      onClick={() => setFolded(false)}
                    >
                      <ChevronUp size={22} />
                      {auctionMine ? "Сделать ставку" : "Вернуться к торгам"}
                    </button>
                  </div>
                </div>
              ) : (
                <Auction
                  g={g}
                  seat={seat}
                  act={act}
                  onFold={() => setFolded(true)}
                />
              ))}
            {show.sold &&
              (show.sold.swap ? (
                <Swapped key={show.sold.id} g={g} swap={show.sold.swap} />
              ) : (
                <Sold key={show.sold.id} {...show.sold} />
              ))}
            {finished && !toured && (
              <Victory
                g={g}
                seat={seat}
                action={hosting ? "Сыграть ещё раз" : "Выйти в лобби"}
                waits={!hosting}
                onNew={onward}
                onClose={() => setToured(true)}
              />
            )}
          </section>
          <aside className="rail">
            <Bank of={ed} />
            {tips && tip && !prompt && (
              <div className="tip" role="note">
                <Lightbulb size={20} aria-hidden="true" />
                <span>{tip}</span>
                <button
                  className="closeTip"
                  aria-label="Выключить подсказки"
                  title="Выключить подсказки. Вернуть их можно в правилах"
                  onClick={() => setTips(false)}
                >
                  <X size={14} strokeWidth={3} />
                </button>
              </div>
            )}
            <button className="logstrip" onClick={() => setModal("history")}>
              <b>
                <ScrollText size={16} /> Журнал
              </b>
              {/* The result stays secret until the figurine has arrived. */}
              {(rolling || walking
                ? [
                    actor.name +
                      (walking ? " идёт по полю…" : " бросает кубики…"),
                  ]
                : (g?.log ?? []).slice(0, 3)
              ).map((line, i) => (
                <span key={g.revision + "-" + i}>{line}</span>
              ))}
            </button>
          </aside>
          <section className="self" aria-label="Мой инвентарь">
            {me && (
              <Player
                g={g}
                p={me}
                me
                active={actor.id === seat && !finished}
                delay={show.cashDelay}
                note={me.jail && !walking ? phrases.held : null}
                onClick={() => setModal("portfolio")}
              />
            )}
            <div className="row">
              <button disabled={!me} onClick={() => setModal("portfolio")}>
                <Backpack size={18} /> Инвентарь
              </button>
              <button disabled={!canTrade} onClick={() => openTrade()}>
                Сделка
              </button>
            </div>
          </section>
          {g && (
            <Hand
              g={g}
              owned={owned}
              selected={selected}
              onPick={pickTile}
              onPoint={setPointed}
              open={() => setModal("portfolio")}
            />
          )}
        </main>
      )}
      {show.fx.map((x) =>
        x.type === "flight" ? (
          <Flight key={x.id} {...x} me={seat} g={g} />
        ) : (
          <Amount key={x.id} {...x} />
        ),
      )}
      {!connected && state && (
        <div className="toast">
          {paused
            ? "Эта партия открыта в другой вкладке"
            : "Восстанавливаю соединение…"}
        </div>
      )}
      {error && <div className="toast">{error}</div>}
      {modal && (
        <div
          className="backdrop"
          hidden={tucked}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal("");
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className={"dialog " + modal}
            tabIndex={-1}
            ref={focusDialog}
          >
            <div className="dialoghead">
              <h2>
                {
                  {
                    room: "Партия " + state?.code,
                    resign: "Сдаться?",
                    preview: "Поле и рисунки",
                    editions: "Издание поля",
                    theme: "Оформление",
                    rules: "Правила игры",
                    portfolio: "Инвентарь",
                    trade: draft?.replyTo ? "Встречное предложение" : "Сделка",
                    offers: "Предложения сделок",
                    bankrupt: "Банкротство",
                    history: "Журнал партии",
                  }[modal]
                }
              </h2>
              {modal === "trade" && (
                <button
                  className="fold"
                  onClick={() => {
                    setTucked(true);
                    setFolded(true);
                  }}
                >
                  <ChevronDown size={18} /> Свернуть
                </button>
              )}
              <button
                aria-label="Закрыть"
                className="circle"
                onClick={() => setModal("")}
              >
                <X size={20} strokeWidth={3} />
              </button>
            </div>
            {modal === "bankrupt" && (
              <>
                <p>
                  Здания будут проданы, а участки перейдут кредитору или на
                  аукцион банка. Вы покинете партию.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    act("surrender");
                    setModal("");
                  }}
                >
                  Подтвердить банкротство
                </button>
              </>
            )}
            {modal === "resign" && (
              <>
                <p>
                  {isDebt && myTurn
                    ? "Участки перейдут тому, кому вы должны, или на аукцион банка."
                    : "Ваши здания исчезнут, участки снова станут свободными, монеты вернутся в банк."}{" "}
                  Партия продолжится без вас, отменить это нельзя.
                </p>
                <div className="row">
                  <button className="primary" onClick={() => setModal("")}>
                    Играть дальше
                  </button>
                  <button
                    onClick={() => {
                      act("resign");
                      setModal("");
                    }}
                  >
                    <Flag size={18} /> Сдаться
                  </button>
                </div>
              </>
            )}
            {modal === "preview" && (
              <Preview
                of={ed}
                theme={theme}
                onChoose={
                  state && !hosting
                    ? null
                    : (edition) => {
                        if (state) send({ type: "edition", edition });
                        else setField(edition);
                        setModal("");
                      }
                }
              />
            )}
            {modal === "history" && g && (
              <ol>
                {g.log.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ol>
            )}
            {modal === "room" && (
              <>
                <p>
                  {finished
                    ? "Партия окончена."
                    : hosting
                      ? "Стол ведёте вы. Если его закрыть, партия остановится для всех, кто за ним сидит."
                      : me?.bankrupt
                        ? "Вы выбыли. Партия продолжится без вас."
                        : "Если выйти, вашу партию доиграет бот. Вернуться за стол будет нельзя."}
                </p>
                {backup && (
                  <>
                    <p>
                      Партия сохраняется в этом браузере после каждого хода.
                      Продолжить её можно с первого экрана.
                    </p>
                    <button onClick={() => download(backup)}>
                      <Download size={18} /> Скачать файл партии
                    </button>
                  </>
                )}
                <div className="row">
                  <button className="primary" onClick={() => setModal("")}>
                    Остаться
                  </button>
                  {g && !finished && !me.bankrupt && (
                    <button
                      disabled={!canTrade}
                      title={
                        canTrade
                          ? undefined
                          : "Дождитесь конца броска, жребия или торгов"
                      }
                      onClick={() => setModal("resign")}
                    >
                      <Flag size={18} /> Сдаться
                    </button>
                  )}
                  <button onClick={leave}>
                    <DoorClosed size={18} />
                    {hosting ? "Закрыть стол" : "Выйти в лобби"}
                  </button>
                </div>
              </>
            )}
            {modal === "editions" && (
              <>
                <p>
                  Владелец комнаты может сменить оформление для всех участников
                  во время партии. Состояние игры сохранится.
                </p>
                {Object.entries(editions).map(([k, v]) => (
                  <button
                    className="editionchoice"
                    key={k}
                    disabled={!hosting}
                    onClick={() => {
                      send({ type: "edition", edition: k });
                      setModal("");
                    }}
                  >
                    <span style={{ background: v.accent }} />
                    <div>
                      <b>{v.name}</b>
                      <small>
                        {v.subtitle}
                        {k === ed ? ", сейчас на столе" : ""}
                      </small>
                    </div>
                    <ArrowRight />
                  </button>
                ))}
              </>
            )}
            {modal === "rules" && (
              <>
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={tips}
                    onChange={(e) => setTips(e.target.checked)}
                  />
                  Показывать подсказки во время игры
                </label>
                <p>
                  Цель — остаться последним платёжеспособным игроком. Бросайте
                  два кубика, приобретайте свободные участки и получайте аренду.
                  Перед партией каждый бросает кубики: первым ходит тот, у кого
                  выпало больше, при равенстве бросают ещё раз.
                </p>
                <h3>Экономика</h3>
                <p>
                  Отказ от покупки запускает аукцион. Полная цветовая группа
                  удваивает аренду пустых участков и позволяет строить
                  равномерно. Здания продаются банку за половину цены. Залог
                  даёт половину стоимости участка, выкуп стоит 110% суммы
                  залога.
                </p>
                <h3>Торговля и {cells[10].name.toLowerCase()}</h3>
                <p>
                  Предлагайте обмен участками и деньгами. Участки группы со
                  зданиями нельзя обменивать до продажи зданий. {phrases.held}{" "}
                  можно заплатить 50, использовать карту выхода или пытаться
                  выбросить дубль до трёх ходов. После третьей неудачи нужно
                  заплатить и передвинуться. Три дубля подряд за один ход
                  отправят вас туда же.
                </p>
                <h3>Правила City Estates</h3>
                <p>
                  За прохождение старта начисляется 200. Торги идут по очереди,
                  минимальное повышение 1. За каждый принятый в залоге объект
                  банк сразу удерживает 10% суммы залога с округлением вверх.
                  Карту выхода можно хранить и включать в сделку. Сам залог
                  сохраняется. Обмен отменяется при изменении залога или утрате
                  платёжеспособности одной из сторон.
                </p>
                <p>
                  Прототип использует собственные названия и набор событий.
                  Основа механики сверена с классическими правилами Hasbro.
                </p>
              </>
            )}
            {modal === "portfolio" && me && (
              <Inventory
                g={g}
                seat={seat}
                owned={owned}
                selected={selected}
                act={act}
                pick={(i) => {
                  setSelected(i);
                  setModal("");
                }}
              />
            )}
            {modal === "theme" && (
              <>
                <h3>Палитра</h3>
                <div className="palettes">
                  {Object.entries(palettes).map(([k, p]) => {
                    const c = p[theme.mode];
                    return (
                      <button
                        key={k}
                        aria-pressed={theme.palette === k}
                        onClick={() =>
                          setLook({
                            ...look,
                            palettes: { ...look.palettes, [ed]: k },
                          })
                        }
                      >
                        <span className="swatch" style={{ background: c.bg }}>
                          <i style={{ background: c.card }} />
                          <i style={{ background: c.button }} />
                          <i style={{ background: c.accent }} />
                        </span>
                        <b>{p.name}</b>
                        <small>{p.note}</small>
                      </button>
                    );
                  })}
                </div>
                <h3>Тема</h3>
                <div className="row tabs">
                  {Object.entries(modes).map(([k, label]) => (
                    <button
                      key={k}
                      aria-pressed={theme.chosen === k}
                      onClick={() => setLook({ ...look, mode: k })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {g && (
                  <>
                    <h3>Поле</h3>
                    <button onClick={() => setModal("editions")}>
                      Издание: {edition(ed).name}
                    </button>
                  </>
                )}
              </>
            )}
            {modal === "trade" && g && (
              <Trade
                key={draft?.n}
                g={g}
                seat={seat}
                draft={draft}
                permitted={canTrade}
                onSend={(data) => act("offer", data)}
                openOffers={() => setModal("offers")}
              />
            )}
            {modal === "offers" && g && (
              <Offers
                g={g}
                seat={seat}
                offers={offers}
                permitted={canTrade}
                act={act}
                counter={(data) => {
                  setDraft({ ...data, n: ++serial.current });
                  setModal("trade");
                }}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
if (typeof document !== "undefined")
  loadModels().then(() =>
    createRoot(document.getElementById("root")).render(<App />),
  );
