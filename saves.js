import { board, colorGroups, pieceCount } from "./shared/board.js";
import { cards, decks } from "./shared/cards.js";
import { editions } from "./shared/editions.js";
import { dress } from "./shared/engine.js";
import { randomInt, sha256 } from "./shared/random.js";

// A player's id is a secret of their browser: a save keeps only its fingerprint.
export const fingerprint = (id) => sha256(String(id));

// What the host's browser keeps. The order of the decks is not told, or the host
// could read the coming cards.
export function pack(r) {
  const sorted = (type) => r.game.decks[type].toSorted((a, b) => a - b);
  return {
    app: "city-estates",
    version: 1,
    id: r.id,
    code: r.code,
    saved: Date.now(),
    seats: r.seats.map((s) => s.key),
    game: {
      ...r.game,
      decks: { chest: sorted("chest"), chance: sorted("chance") },
      resting: undefined,
    },
  };
}

const int = (v, min, max = 1e9) => Number.isInteger(v) && v >= min && v <= max;
const list = (v, ok) =>
  Array.isArray(v) && new Set(v).size === v.length && v.every(ok);
function must(ok) {
  if (!ok) throw Error("invalid save");
}
// The file comes from outside, so every field the rules rely on is checked and
// everything unknown is dropped.
function read(save) {
  const g = save.game;
  // «Города мира» took the place of «Классика», old saves still name it.
  if (g.edition === "classic") g.edition = "world";
  must(save.app === "city-estates" && save.version === 1);
  must(/^[\w-]{1,40}$/.test(save.id) && /^\d{6}$/.test(save.code));
  must(int(g.players.length, 2, 6) && int(save.seats.length, 1));
  must(save.seats.length <= g.players.length);
  must(save.seats.every((k) => k === null || /^[0-9a-f]{64}$/.test(k)));
  must(Object.hasOwn(editions, g.edition));

  const pass = (id) => int(id, 0) && cards[id]?.pass;
  const players = g.players.map((p, id) => {
    must(typeof p.name === "string" && p.name.trim() && p.name.length <= 20);
    must(int(p.piece, 0, pieceCount - 1) && int(p.cash, 0));
    must(int(p.pos, 0, 39) && (!p.jail || p.pos === 10));
    must(int(p.jailTurns, 0, 3) && list(p.passes, pass));
    must(p.offeredRound === undefined || int(p.offeredRound, 0));
    return {
      id,
      name: p.name,
      bot: true,
      piece: p.piece,
      cash: p.cash,
      pos: p.pos,
      jail: !!p.jail,
      jailTurns: p.jailTurns,
      bankrupt: !!p.bankrupt,
      resigned: !!p.resigned,
      passes: [...p.passes],
      offeredRound: p.offeredRound,
    };
  });
  const held = players.flatMap((p) => p.passes);
  must(list(held, pass));
  must(new Set(players.map((p) => p.piece)).size === players.length);
  const alive = (id) => int(id, 0) && !!players[id] && !players[id].bankrupt;
  must(players.filter((p) => !p.bankrupt).length > 1);

  must(g.assets.length === board.length);
  const assets = board.map((b, i) => {
    if (!b.price) return null;
    const a = g.assets[i];
    must(a.owner === null || alive(a.owner));
    must(int(a.buildings, 0, colorGroups[b.group] && a.owner !== null ? 5 : 0));
    must(!a.mortgaged || (!a.buildings && a.owner !== null));
    return {
      owner: a.owner,
      buildings: a.buildings,
      mortgaged: !!a.mortgaged,
    };
  });
  const vacant = (i) => int(i, 0) && assets[i]?.owner === null;

  must(["roll", "buy", "end", "auction", "debt"].includes(g.phase));
  must(int(g.turn, 0, players.length - 1));
  must(alive(g.turn) || g.phase === "auction");
  must(g.phase !== "buy" || vacant(players[g.turn].pos));
  must(int(g.doubles, 0, 2) && int(g.round, 1) && int(g.revision, 0));
  must(g.dice.length === 2 && g.dice.every((d) => int(d, 1, 6)));
  must(g.lastRoll === undefined || int(g.lastRoll, 0));
  must(g.first === undefined || int(g.first, 0, players.length - 1));
  must(g.log.every((line) => typeof line === "string" && line.length <= 300));

  let auction = null,
    debt = null;
  if (g.phase === "auction") {
    const { index, bidders, actor, highBidder, bid } = g.auction;
    must(vacant(index) && list(bidders, alive) && bidders.includes(actor));
    must(int(bid, 0) && actor !== highBidder);
    must(
      highBidder === null
        ? bid === 0
        : bidders.includes(highBidder) && int(bid, 1, players[highBidder].cash),
    );
    auction = { index, bidders: [...bidders], actor, highBidder, bid };
  }
  if (g.phase === "debt") {
    const { player, amount, recipient, jailMove } = g.debt;
    const other = (id) => alive(id) && id !== player;
    must(player === g.turn && int(amount, 1));
    must(
      recipient === null ||
        other(recipient) ||
        (list(recipient, other) && recipient.length),
    );
    must(jailMove === undefined || int(jailMove, 2, 12));
    debt = { player, amount, recipient, jailMove };
  }
  const bankSales = g.bankSales ?? [];
  must(list(bankSales, vacant));

  const shuffled = (type) => {
    const deck = [...g.decks[type]];
    must(list(deck, (id) => decks[type].includes(id) && !held.includes(id)));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  };
  const game = dress(
    {
      decks: { chest: shuffled("chest"), chance: shuffled("chance") },
      players,
      assets,
      turn: g.turn,
      first: g.first,
      phase: g.phase,
      doubles: g.doubles,
      dice: [...g.dice],
      lastRoll: g.lastRoll,
      round: g.round,
      log: g.log.slice(0, 80),
      auction,
      debt,
      bankSales: [...bankSales],
      // Deals offered before the break are not kept.
      offers: [],
      winner: null,
      revision: g.revision,
      move: null,
    },
    g.edition,
  );
  return { id: save.id, code: save.code, seats: [...save.seats], game };
}
export function unpack(save) {
  try {
    return read(save);
  } catch {
    throw Error("Файл партии повреждён или создан другой версией игры");
  }
}
