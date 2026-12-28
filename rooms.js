// The tables: who sits where, whose move it is, timers and bots. It knows nothing
// about the network: server.js connects sockets to it, and the version without
// a server (src/link.js) runs it right in the browser.
import { simulate } from "./physics.js";
import {
  createGame,
  apply,
  botAction,
  drawLots,
  dress,
} from "./shared/engine.js";
import { freePieces, maxPlayers } from "./shared/board.js";
import { edition, editions } from "./shared/editions.js";
import { randomInt, randomUUID } from "./shared/random.js";
import { makeRoute, reading } from "./src/events.js";
import { fingerprint, pack, unpack } from "./saves.js";
const clients = new Set();
const rooms = new Map();
const takeoverDelay = Number(globalThis.process?.env?.TAKEOVER_MS || 180000);
const seatDelay = Math.min(60000, takeoverDelay);
function send(ws, data) {
  if (ws.readyState === 1) ws.send(JSON.stringify(data));
}
// Tracks how long the game has been waiting for one player's move.
function touch(r, id) {
  const s = r.game;
  const waitFor = s.auction?.actor ?? s.debt?.player ?? s.turn;
  if (waitFor !== r.waitFor || id === waitFor) {
    r.waitFor = waitFor;
    r.waitSince = Date.now();
    clearTimeout(r.idleTimer);
    r.idleTimer = setTimeout(() => publish(r), takeoverDelay + 20);
  }
}
function idle(r) {
  const p = r.game?.players[r.waitFor];
  return p &&
    !p.bot &&
    !r.rolling &&
    r.game.phase !== "finished" &&
    r.seats[p.id]?.ws &&
    Date.now() - r.waitSince >= takeoverDelay
    ? p.id
    : null;
}
// The one who opened the table runs it. A guest on the last place of a saved game may
// have to give it back, even a host: then it is the first of the others.
function hostOf(r) {
  const seat =
    r.seats.find((s) => s.key && s.key === r.host) ??
    r.seats.find((s) => s.ws) ??
    r.seats.find((s) => s.key);
  r.host = seat?.key;
  return seat?.id;
}
// Where a person sits, or whose place in a saved game waits for them.
const seatOf = (r, key) =>
  r.seats.find((s) => s.key === key) ?? r.seats.find((s) => s.owner === key);
const vacant = (r) =>
  r.seats.filter((s) => !s.ws && !r.saved.players[s.id].bankrupt);
// A second tab of the same browser is a second person with an id of its own.
const newToken = (r, player) =>
  /^[0-9a-f-]{36}$/.test(player) && !seatOf(r, fingerprint(player))
    ? player
    : randomUUID();
// Tables anyone may join, for the people on the start screen.
function openTables() {
  return [...rooms.values()]
    .filter(
      (r) =>
        r.open &&
        !r.game &&
        !r.saved &&
        r.seats.length < maxPlayers &&
        r.seats[hostOf(r)]?.ws,
    )
    .slice(0, 30)
    .map((r) => ({
      code: r.code,
      edition: r.edition,
      host: r.seats[hostOf(r)].name,
      pieces: r.seats.map((s) => s.piece),
      bots: r.bots,
    }));
}
// Tables where the place of this very person is empty.
function ownTables(key) {
  return [...rooms.values()]
    .filter((r) => {
      const seat = key && seatOf(r, key);
      return seat && (!seat.ws || seat.key !== key);
    })
    .map((r) => ({
      code: r.code,
      host: r.seats[hostOf(r)]?.name,
      playing: !!r.game,
    }));
}
function announce() {
  const rooms = openTables();
  for (const ws of clients) {
    if (!ws.browsing) continue;
    const data = { type: "lobby", rooms, mine: ownTables(ws.key) },
      text = JSON.stringify(data);
    if (text === ws.announced) continue;
    ws.announced = text;
    send(ws, data);
  }
}
function publish(r) {
  const host = hostOf(r),
    save =
      r.game?.revision && r.game.phase !== "order" && !r.rolling
        ? pack(r)
        : undefined;
  for (const seat of r.seats)
    if (seat?.ws)
      send(seat.ws, {
        type: "state",
        code: r.code,
        seat: seat.id,
        version: 4,
        rolling: r.rolling ?? null,
        idle: idle(r),
        game: r.game
          ? {
              ...r.game,
              decks: undefined,
              offers: r.game.offers.filter(
                (o) => o.to === seat.id || o.from === seat.id,
              ),
            }
          : null,
        // Only the host's browser stores the game.
        save: seat.id === host ? save : undefined,
        saved: r.saved && {
          round: r.saved.round,
          players: r.saved.players.map((p) => ({
            name: p.name,
            cash: p.cash,
            bankrupt: p.bankrupt,
            lots: r.saved.assets.filter((a) => a?.owner === p.id).length,
          })),
        },
        waiting: !r.game,
        people: r.seats.map((s) =>
          s
            ? { name: s.name, online: !!s.ws, piece: s.piece, ready: s.ready }
            : null,
        ),
        host,
        open: r.open,
        address: seat.ws.address?.() ?? null,
        edition: r.edition,
        bots: r.bots,
      });
  announce();
}
function execute(r, id, action) {
  if (r.rolling) throw Error("Дождитесь остановки кубиков");
  const s = r.game;
  if (action.type === "roll") {
    if (
      id !== s.turn ||
      !["roll", "order"].includes(s.phase) ||
      s.players[id].bankrupt
    )
      throw Error("Бросок сейчас недоступен");
    const { frames, values, duration, impacts } = simulate(
      () => randomInt(0x100000000) / 0x100000000,
      action.gesture,
      edition(s.edition).props,
    );
    const first = s.phase === "order";
    clearTimeout(r.timer);
    r.rolling = {
      type: "DICE_ROLLED",
      playerId: id,
      frames,
      impacts,
      duration,
      id: s.revision + 1,
    };
    publish(r);
    r.timer = setTimeout(() => {
      r.rolling = null;
      apply(s, id, { type: "roll" }, Math.random, values);
      s.resting = frames.at(-1);
      touch(r, id);
      publish(r);
      // Everybody reads who goes first before a bot does.
      schedule(r, first && s.phase === "roll" ? 3200 : 0);
    }, duration + 160);
    return;
  }
  const free = () => s.assets.filter((a) => a && a.owner == null).length;
  const lots = free(),
    auction = !!s.auction;
  apply(s, id, action);
  touch(r, id);
  publish(r);
  // Everybody looks at the card of a sold lot, after an auction also at the gavel.
  schedule(r, free() < lots ? (auction ? 6600 : 3600) : 0);
}
function takeOver(r, seat) {
  const p = r.game.players[seat.id];
  p.bot = true;
  r.game.log.unshift(
    p.name +
      (!seat.key
        ? " покидает партию"
        : seat.ws
          ? " долго не ходит"
          : " не в сети") +
      ". Ходы делает бот",
  );
  publish(r);
  schedule(r);
}
function giveBack(r, seat) {
  const p = r.game?.players[seat.id];
  if (!p?.bot) return;
  p.bot = false;
  r.game.log.unshift(p.name + " снова в игре");
  schedule(r);
}
// Restarts the replacement timers. With nobody online the game simply waits.
function watch(r) {
  const online = r.seats.some((s) => s.ws);
  for (const seat of r.seats) {
    clearTimeout(seat.timer);
    if (online && !r.game && !r.saved && !seat.ws) {
      seat.timer = setTimeout(() => {
        if (seat.key === r.host) return close(r);
        removeSeat(r, seat);
        publish(r);
      }, seatDelay);
      continue;
    }
    const p = r.game?.players[seat.id];
    if (!online || !p || seat.ws || p.bot || p.bankrupt) continue;
    seat.timer = setTimeout(
      () => {
        if (r.game.phase !== "finished") takeOver(r, seat);
      },
      Math.max(0, seat.offlineSince + takeoverDelay - Date.now()),
    );
  }
}
function destroy(r) {
  clearTimeout(r.timer);
  clearTimeout(r.idleTimer);
  r.seats.forEach((s) => clearTimeout(s.timer));
  rooms.delete(r.code);
  announce();
}
// The table belongs to its host: once they get up, everybody goes back to the lobby.
function close(r) {
  const message =
    "Хозяин закрыл стол." +
    (r.game && r.game.phase !== "finished"
      ? " Партия сохранена у хозяина, он может её продолжить."
      : "");
  for (const { ws } of r.seats)
    if (ws) {
      ws.room = null;
      send(ws, { type: "left", message });
    }
  destroy(r);
}
// Before the game the others move up, so seats always match the players to come.
function removeSeat(r, seat) {
  clearTimeout(seat.timer);
  if (seat.ws) seat.ws.room = null;
  r.seats = r.seats.filter((s) => s !== seat);
  r.seats.forEach((s, id) => {
    s.id = id;
    if (s.ws) s.ws.seat = id;
  });
  if (!r.seats.length) destroy(r);
}
// In a saved game the places stay, only the people change.
function vacate(r, seat) {
  if (seat.ws) seat.ws.room = null;
  seat.key = seat.token = seat.ws = null;
  seat.ready = false;
  seat.name = r.saved.players[seat.id].name;
}
function swap(r, a, b) {
  for (const k of ["key", "token", "ws", "ready", "name"])
    [a[k], b[k]] = [b[k], a[k]];
  for (const s of [a, b])
    if (s.ws) s.ws.seat = s.id;
    else vacate(r, s);
}
// The connection is gone, the seat is kept for a while.
function disconnect(ws) {
  const r = ws.room,
    seat = r?.seats[ws.seat];
  if (seat?.ws !== ws) return;
  seat.ws = null;
  seat.offlineSince = r.emptySince = Date.now();
  publish(r);
  watch(r);
}
// The player gets up for good: a bot finishes the game for them.
function quit(ws) {
  const r = ws.room,
    seat = r?.seats[ws.seat];
  ws.room = null;
  if (seat?.ws !== ws) return;
  if (r.host === seat.key) {
    seat.ws = null;
    return close(r);
  }
  if (r.saved) {
    vacate(r, seat);
    if (!r.seats.some((s) => s.ws)) return destroy(r);
  } else if (!r.game) removeSeat(r, seat);
  else {
    clearTimeout(seat.timer);
    seat.ws = seat.token = seat.key = null;
    r.emptySince = Date.now();
    if (!r.seats.some((s) => s.key)) return destroy(r);
    const p = r.game.players[seat.id];
    if (!p.bot && !p.bankrupt && r.game.phase !== "finished") takeOver(r, seat);
  }
  if (r.seats.length) publish(r);
  watch(r);
}
// Back to the lobby with everyone who is still here.
function rematch(r) {
  clearTimeout(r.timer);
  clearTimeout(r.idleTimer);
  r.game = r.waitFor = null;
  for (const seat of r.seats.filter((s) => !s.ws)) removeSeat(r, seat);
  r.seats.forEach((s) => (s.ready = false));
  r.bots = seatsLeft(r.seats.length, r.bots);
}
function newSeat(r, m) {
  let n = 1;
  while (r.seats.some((s) => s.name === "Игрок " + n)) n++;
  const free = freePieces(r.seats.map((s) => s.piece)),
    token = newToken(r, m.player);
  const seat = {
    id: r.seats.length,
    name:
      String(m.name ?? "")
        .trim()
        .slice(0, 20) || "Игрок " + n,
    piece: free.includes(m.piece) ? m.piece : free[0],
    ready: false,
    token,
    key: fingerprint(token),
    ws: null,
  };
  r.seats.push(seat);
  r.bots = seatsLeft(r.seats.length, r.bots);
  return seat;
}
function schedule(r, show = 0) {
  // The end of a roll resolves it and schedules the next move itself.
  if (r.rolling) return;
  clearTimeout(r.timer);
  if (!r.game || r.game.phase === "finished") return;
  const s = r.game;
  const ids = s.players.filter((p) => p.bot && !p.bankrupt).map((p) => p.id);
  const id = ids.find((i) => botAction(s, i));
  if (id === undefined) return;
  // Leave time to watch the walk and read the card before a bot goes on.
  const delay =
    s.move?.seq === s.revision
      ? makeRoute({ revision: s.revision - 1, players: s.players }, s, 0)
          .total + (s.move.steps.at(-1).card == null ? 2800 : reading)
      : show || (s.phase === "order" ? 700 : 1800);
  r.timer = setTimeout(() => {
    try {
      const a = botAction(s, id);
      if (a) execute(r, id, a);
    } catch (e) {
      console.error(e.message);
      schedule(r);
    }
  }, delay);
}
function start(r) {
  const names = [
    ...r.seats.map((s) => s.name),
    ...edition(r.edition).bots.slice(0, r.bots),
  ];
  if (names.length < 2) throw Error("Нужны хотя бы два игрока. Добавьте бота");
  const taken = r.seats.map((s) => s.piece);
  r.game = createGame(
    names,
    r.edition,
    names.map((_, i) => !r.seats[i]),
    [...taken, ...freePieces(taken)],
  );
  drawLots(r.game);
  r.id = randomUUID();
  touch(r);
  publish(r);
  schedule(r);
}
// Those who have not come yet are played by bots and may take over at any time.
function proceed(r) {
  const s = (r.game = r.saved);
  r.saved = null;
  dress(s, r.edition);
  for (const seat of r.seats) {
    const p = s.players[seat.id];
    p.bot = !seat.ws && !p.bankrupt;
    p.name = seat.name;
    if (!seat.key && !r.seats.some((x) => x.key === seat.owner))
      seat.key = seat.owner;
    seat.owner = null;
  }
  s.log.unshift("Партия продолжается, раунд " + s.round);
  touch(r);
  publish(r);
  schedule(r);
}
// People come first: bots only fill what is left of the table.
function seatsLeft(people, wanted) {
  return Math.max(0, Math.min(Math.trunc(+wanted) || 0, maxPlayers - people));
}
// Puts a person on a place of a saved game or back on their own.
function sit(ws, r, seat, token, name) {
  const key = fingerprint(token);
  if (seat.ws && seat.key !== key) {
    // Somebody else was keeping the place warm.
    const other = vacant(r)[0],
      guest = seat.ws;
    if (other) swap(r, seat, other);
    else {
      vacate(r, seat);
      send(guest, {
        type: "left",
        message: "Вернулся игрок, чьё место вы заняли",
      });
    }
  }
  seat.key = key;
  seat.token = token;
  if (r.saved)
    seat.name =
      String(name ?? "")
        .trim()
        .slice(0, 20) || seat.name;
  attach(ws, r, seat);
}
function attach(ws, r, seat) {
  if (ws.room && ws.room !== r) quit(ws);
  ws.browsing = false;
  if (seat.ws && seat.ws !== ws) {
    send(seat.ws, { type: "replaced" });
    seat.ws.close();
  }
  seat.ws = ws;
  ws.room = r;
  ws.seat = seat.id;
  giveBack(r, seat);
  if (r.game) touch(r, seat.id);
  send(ws, { type: "session", code: r.code, token: seat.token });
  publish(r);
  watch(r);
}
// ws needs readyState, send and close. address, if any, tells the link for friends.
export function connect(ws) {
  clients.add(ws);
  function message(raw) {
    let requestKind;
    try {
      const m = JSON.parse(raw);
      requestKind = m.type;
      let r = ws.room;
      if (m.type === "lobby") {
        if (r) throw Error("Вы уже за столом");
        ws.browsing = true;
        ws.key = m.player && fingerprint(m.player);
        ws.announced = null;
        announce();
      } else if (m.type === "create") {
        let code;
        do {
          code = randomInt(100000, 1000000).toString();
        } while (rooms.has(code));
        r = {
          code,
          edition: edition(m.edition).id,
          seats: [],
          // A quick game against bots needs no lobby.
          open: !!m.open && !m.demo,
          bots: m.demo ? seatsLeft(1, m.bots ?? 3) || 1 : 0,
          game: null,
        };
        rooms.set(code, r);
        const seat = newSeat(r, m);
        r.host = seat.key;
        if (m.demo) start(r);
        attach(ws, r, seat);
      } else if (m.type === "restore") {
        if (r) throw Error("Вы уже за столом");
        const save = unpack(m.save),
          key = fingerprint(m.player);
        const live = [...rooms.values()].find(
          (x) => x.id === save.id && seatOf(x, key),
        );
        if (live) return sit(ws, live, seatOf(live, key), m.player, m.name);
        // The old code still works, unless another table has it.
        while (rooms.has(save.code))
          save.code = randomInt(100000, 1000000).toString();
        r = {
          id: save.id,
          code: save.code,
          edition: save.game.edition,
          seats: save.seats.map((owner, id) => ({
            id,
            owner,
            key: null,
            name: save.game.players[id].name,
            piece: save.game.players[id].piece,
            ready: false,
            token: null,
            ws: null,
          })),
          open: false,
          bots: save.game.players.length - save.seats.length,
          game: null,
          saved: save.game,
        };
        const seat = seatOf(r, key) ?? vacant(r)[0];
        if (!seat) throw Error("В этой партии не осталось живых игроков");
        const token = seat.owner === key ? m.player : newToken(r, m.player);
        r.host = fingerprint(token);
        rooms.set(r.code, r);
        sit(ws, r, seat, token, m.name);
        // Nobody else to wait for.
        if (r.seats.length === 1) proceed(r);
      } else if (m.type === "join" || m.type === "resume") {
        r = rooms.get(String(m.code).trim());
        if (!r) throw Error("Комната не найдена");
        const id = m.type === "resume" ? m.token : m.player,
          key = fingerprint(id),
          own = id && seatOf(r, key);
        if (m.type === "resume") {
          if (!own) throw Error("Сессия истекла");
          sit(ws, r, own, id, m.name);
        } else {
          if (ws.room === r) throw Error("Вы уже в комнате");
          if (own && (r.game || !own.ws || own.key !== key))
            return sit(ws, r, own, id, m.name);
          if (r.saved) {
            const [seat] = vacant(r);
            if (!seat) throw Error("В комнате нет мест");
            return sit(ws, r, seat, newToken(r, m.player), m.name);
          }
          if (r.game) throw Error("Партия в этой комнате уже идёт");
          if (r.seats.length >= maxPlayers) throw Error("В комнате нет мест");
          const seat = newSeat(r, m);
          attach(ws, r, seat);
        }
      } else {
        if (!r || r.seats[ws.seat]?.ws !== ws)
          throw Error("Сначала войдите в комнату");
        if (m.type === "edition") {
          if (
            ws.seat !== hostOf(r) ||
            r.rolling ||
            !Object.hasOwn(editions, m.edition)
          )
            throw Error("Недоступно");
          r.edition = m.edition;
          if (r.game) dress(r.game, m.edition);
          publish(r);
        } else if (m.type === "leave") {
          quit(ws);
          send(ws, { type: "left" });
        } else if (m.type === "kick") {
          const seat = r.seats[m.seat];
          if (ws.seat !== hostOf(r) || r.game || !seat || seat.ws === ws)
            throw Error("Недоступно");
          const target = seat.ws;
          if (r.saved) vacate(r, seat);
          else removeSeat(r, seat);
          if (target)
            send(target, {
              type: "left",
              message: "Хозяин освободил ваше место за столом",
            });
          publish(r);
        } else if (m.type === "seat") {
          const from = r.seats[m.from],
            to = r.seats[m.to],
            host = ws.seat === hostOf(r),
            lost = (seat) => r.saved.players[seat.id].bankrupt;
          // The host seats anybody anywhere, the others may only pick a free place.
          if (
            !r.saved ||
            !from?.ws ||
            !to ||
            from === to ||
            lost(to) ||
            (to.ws && lost(from)) ||
            (!host && (from.ws !== ws || to.ws))
          )
            throw Error("Недоступно");
          const key = from.key;
          swap(r, from, to);
          if (host) {
            // From now on the place belongs to that person.
            to.owner = key;
            if (from.owner === key) from.owner = from.key;
          }
          publish(r);
        } else if (m.type === "piece") {
          if (r.game || r.saved || !Number.isInteger(m.piece))
            throw Error("Недоступно");
          const seat = r.seats[ws.seat];
          const others = r.seats.filter((s) => s !== seat).map((s) => s.piece);
          if (!freePieces(others).includes(m.piece))
            throw Error("Эту фигурку уже выбрали");
          seat.piece = m.piece;
          publish(r);
        } else if (m.type === "ready") {
          if (r.game) throw Error("Партия уже идёт");
          r.seats[ws.seat].ready = !!m.ready;
          publish(r);
        } else if (m.type === "open") {
          if (ws.seat !== hostOf(r) || r.game || r.saved)
            throw Error("Недоступно");
          r.open = !!m.open;
          publish(r);
        } else if (m.type === "again") {
          if (ws.seat !== hostOf(r) || r.game?.phase !== "finished")
            throw Error("Недоступно");
          rematch(r);
          publish(r);
        } else if (m.type === "bots") {
          if (ws.seat !== hostOf(r) || r.game || r.saved)
            throw Error("Недоступно");
          r.bots = seatsLeft(r.seats.length, m.count);
          publish(r);
        } else if (m.type === "start") {
          if (ws.seat !== hostOf(r) || r.game) throw Error("Недоступно");
          if (
            r.seats.some((s) => s.ws !== ws && !s.ready && (s.ws || !r.saved))
          )
            throw Error("Не все игроки готовы");
          if (r.saved) proceed(r);
          else start(r);
          watch(r);
        } else if (m.type === "replace") {
          const seat = r.seats[m.seat],
            p = r.game?.players[seat?.id];
          if (
            ws.seat !== hostOf(r) ||
            !p ||
            p.bot ||
            p.bankrupt ||
            (seat.ws && idle(r) !== seat.id)
          )
            throw Error("Недоступно");
          clearTimeout(seat.timer);
          takeOver(r, seat);
        } else if (m.type === "return") {
          if (!r.game) throw Error("Игра не началась");
          giveBack(r, r.seats[ws.seat]);
          touch(r, ws.seat);
          publish(r);
        } else if (m.type === "action") {
          if (!r.game) throw Error("Игра не началась");
          giveBack(r, r.seats[ws.seat]);
          execute(r, ws.seat, m.action);
        }
      }
    } catch (e) {
      send(ws, { type: "error", message: e.message, operation: requestKind });
    }
  }
  return {
    message,
    close() {
      clients.delete(ws);
      disconnect(ws);
    },
  };
}
setInterval(() => {
  for (const r of rooms.values())
    if (!r.seats.some((s) => s.ws) && Date.now() - r.emptySince >= 300000) {
      destroy(r);
    }
}, 300000).unref?.();
