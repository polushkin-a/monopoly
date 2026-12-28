import {
  board,
  colorGroups,
  releaseCost,
  transferCost,
  liquidValue,
  debtTradeError,
} from "./board.js";
import { cards, decks } from "./cards.js";
import { cardOf, cellsOf, edition as look } from "./editions.js";

// The host may change the edition during a game: the rules stay, only the looks change.
export function dress(s, id) {
  const { id: known, pieces } = look(id);
  s.edition = known;
  for (const p of s.players) p.color = pieces[p.piece]?.color;
  return s;
}

export function createGame(
  names = ["Вы", "Атлас", "Нова", "Орион"],
  edition = "city",
  bots = [false, true, true, true],
  pieces = names.map((_, id) => id),
) {
  const s = {
    decks: { chest: [], chance: [] },
    players: names.map((name, id) => ({
      id,
      name,
      bot: !!bots[id],
      piece: pieces[id],
      cash: 1500,
      pos: 0,
      jail: false,
      jailTurns: 0,
      bankrupt: false,
      passes: [],
    })),
    assets: board.map((b) =>
      b.price ? { owner: null, buildings: 0, mortgaged: false } : null,
    ),
    turn: 0,
    phase: "roll",
    doubles: 0,
    dice: [1, 1],
    round: 1,
    log: ["Игра началась. Первым ходит " + names[0]],
    auction: null,
    debt: null,
    offers: [],
    winner: null,
    revision: 0,
    move: null,
  };
  return dress(s, edition);
}
// Who goes first is thrown for: the highest sum, equal ones throw again.
export function drawLots(s) {
  const all = s.players.map((p) => p.id);
  s.phase = "order";
  s.turn = all[0];
  s.order = { among: all, left: [...all], rolls: all.map(() => null) };
  s.log = ["Бросаем кубики: кто ходит первым"];
  return s;
}
function lotThrown(s, p, sum) {
  const o = s.order;
  o.rolls[p.id] = sum;
  o.left.shift();
  if (!o.left.length) {
    const top = Math.max(...o.among.map((i) => o.rolls[i])),
      best = o.among.filter((i) => o.rolls[i] === top);
    if (best.length === 1) {
      s.first = s.turn = best[0];
      s.phase = "roll";
      log(s, "Первым ходит " + active(s).name);
      return;
    }
    for (const i of best) o.rolls[i] = null;
    o.among = best;
    o.left = [...best];
    log(
      s,
      "Поровну. Бросают ещё раз: " +
        best.map((i) => s.players[i].name).join(", "),
    );
  }
  s.turn = o.left[0];
}
function assert(ok, msg = "Действие сейчас недоступно") {
  if (!ok) throw Error(msg);
}
function log(s, t) {
  s.log.unshift(t);
  s.log = s.log.slice(0, 80);
}
function active(s) {
  return s.players[s.turn];
}
function credit(s, p, n) {
  p.cash += n;
}
// The recipient is the bank (null), a player or a list of players with equal shares.
function pay(s, recipient, n) {
  const list = [recipient ?? []].flat();
  for (const id of list) s.players[id].cash += Math.floor(n / list.length);
}
function charge(s, p, n, recipient = null) {
  if (p.cash < n) {
    s.debt = { player: p.id, amount: n, recipient };
    s.phase = "debt";
    log(s, p.name + " должен " + n + ". Продайте здания или заложите участки.");
    return;
  }
  p.cash -= n;
  pay(s, recipient, n);
}
export function rent(s, i, dice = s.dice[0] + s.dice[1]) {
  const a = s.assets[i],
    b = board[i];
  if (!a || a.owner === null || a.mortgaged) return 0;
  if (b.type === "station") {
    const count = board.filter(
      (x, j) => x.type === "station" && s.assets[j].owner === a.owner,
    ).length;
    return 25 * 2 ** (count - 1);
  }
  if (b.type === "utility") {
    const count = board.filter(
      (x, j) => x.type === "utility" && s.assets[j].owner === a.owner,
    ).length;
    return dice * (count === 2 ? 10 : 4);
  }
  if (b.type === "property") {
    const full = colorGroups[b.group].every(
      (j) => s.assets[j].owner === a.owner,
    );
    return a.buildings ? b.rent[a.buildings] : b.rent[0] * (full ? 2 : 1);
  }
  return 0;
}
// One action may lead through several cells: every stop is kept for the animation.
function step(s, p, to, extra) {
  const seq = s.revision + 1;
  if (s.move?.seq !== seq)
    s.move = { player: p.id, seq, from: p.pos, steps: [] };
  s.move.steps.push({ to, ...extra });
  p.pos = to;
}
function sendJail(s, p) {
  step(s, p, 10, { arrest: true });
  p.jail = true;
  p.jailTurns = 0;
  s.doubles = 0;
  log(s, p.name + " " + look(s.edition).phrases.sent);
}
function move(s, p, to) {
  const bonus = to < p.pos;
  if (bonus) {
    credit(s, p, 200);
    log(s, p.name + " проходит старт и получает 200");
  }
  step(s, p, to, { bonus });
}
// "by" is the card that sent the player here: it may raise the rent.
function land(s, p, random, by = null) {
  const b = board[p.pos],
    a = s.assets[p.pos],
    stop = s.move.steps.at(-1);
  s.phase = "end";
  if (a) {
    if (a.owner === null) {
      s.phase = "buy";
      log(s, p.name + " на поле «" + cellsOf(s)[p.pos].name + "»");
    } else if (a.owner !== p.id && !a.mortgaged) {
      let n = rent(s, p.pos);
      if (by?.near === "station") n *= 2;
      if (by?.near === "utility") {
        stop.dice = [0, 0].map(() => 1 + Math.floor(random() * 6));
        n = 10 * (stop.dice[0] + stop.dice[1]);
        log(s, p.name + " бросает " + stop.dice.join(" + ") + " за аренду");
      }
      stop.rent = n;
      log(s, p.name + " платит аренду " + n);
      charge(s, p, n, a.owner);
    }
  } else if (b.type === "tax") {
    log(s, p.name + " платит сбор " + b.amount);
    charge(s, p, b.amount);
  } else if (b.type === "gojail") sendJail(s, p);
  else if (decks[b.type]) {
    stop.card = draw(s, b.type, random);
    play(s, p, stop, random);
  }
}
function draw(s, type, random) {
  const deck = s.decks[type];
  if (!deck.length) {
    // A pass stays out of the deck while somebody holds it.
    const held = s.players.flatMap((p) => p.passes);
    deck.push(...decks[type].filter((id) => !held.includes(id)));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }
  return deck.pop();
}
function play(s, p, stop, random) {
  const c = cardOf(look(s.edition), stop.card, s.move.seq);
  log(s, p.name + ": «" + c.title + "» " + c.text);
  if (c.cash > 0) credit(s, p, c.cash);
  if (c.cash < 0) charge(s, p, -c.cash);
  if (c.each) {
    const others = s.players.filter((q) => q !== p && !q.bankrupt);
    if (c.each < 0)
      charge(
        s,
        p,
        -c.each * others.length,
        others.map((q) => q.id),
      );
    // ponytail: a guest short of coins gives what is left, debts out of turn are not modelled.
    else
      for (const q of others) {
        const n = Math.min(c.each, q.cash);
        q.cash -= n;
        p.cash += n;
      }
  }
  if (c.house) {
    stop.sum = s.assets.reduce((v, a) => {
      if (a?.owner !== p.id) return v;
      return v + (a.buildings === 5 ? c.hotel : a.buildings * c.house);
    }, 0);
    charge(s, p, stop.sum);
  }
  if (c.pass) p.passes.push(stop.card);
  if (c.jail) sendJail(s, p);
  if (c.to != null) {
    move(s, p, c.to);
    land(s, p, random);
  }
  if (c.near) {
    const cells = board.flatMap((b, i) => (b.type === c.near ? [i] : []));
    move(s, p, cells.find((i) => i > p.pos) ?? cells[0]);
    land(s, p, random, c);
  }
  if (c.back) {
    step(s, p, (p.pos - c.back + 40) % 40);
    land(s, p, random);
  }
}
function next(s) {
  s.doubles = 0;
  s.auction = null;
  s.offers = s.offers.filter((o) => o.status === "open");
  let alive = s.players.filter((p) => !p.bankrupt);
  if (alive.length <= 1) {
    s.phase = "finished";
    s.winner = alive[0]?.id ?? null;
    return;
  }
  do {
    s.turn = (s.turn + 1) % s.players.length;
    if (s.turn === (s.first ?? 0)) s.round++;
  } while (s.players[s.turn].bankrupt);
  s.phase = "roll";
  log(s, "Ходит " + active(s).name);
}
function canTrade(s, id, indices) {
  return indices.every(
    (i) =>
      Number.isInteger(i) &&
      s.assets[i]?.owner === id &&
      (!colorGroups[board[i].group] ||
        colorGroups[board[i].group].every((j) => !s.assets[j].buildings)),
  );
}
function auctionNext(s) {
  const a = s.auction;
  if (!a) return;
  if (!a.bidders.length || (a.bidders.length === 1 && a.highBidder !== null)) {
    const winner = a.highBidder;
    if (winner !== null) {
      s.assets[a.index].owner = winner;
      s.players[winner].cash -= a.bid;
      log(s, s.players[winner].name + " выигрывает аукцион за " + a.bid);
    }
    s.auction = null;
    if (s.bankSales?.length) beginAuction(s, s.bankSales.shift(), s.turn);
    else if (active(s).bankrupt) next(s);
    else s.phase = "end";
    return;
  }
  do {
    a.actor = (a.actor + 1) % s.players.length;
  } while (!a.bidders.includes(a.actor) || a.actor === a.highBidder);
}
function beginAuction(s, index, actor) {
  const bidders = s.players.filter((p) => !p.bankrupt).map((p) => p.id);
  s.phase = "auction";
  s.auction = { index, bidders, actor, highBidder: null, bid: 0 };
  if (!bidders.includes(actor)) auctionNext(s);
}
function stillValid(s, o) {
  const a = s.players[o.from],
    b = s.players[o.to];
  return (
    !a.bankrupt &&
    !b.bankrupt &&
    canTrade(s, a.id, o.give) &&
    canTrade(s, b.id, o.take) &&
    a.passes.length >= o.givePasses &&
    b.passes.length >= o.takePasses &&
    a.cash >= o.cash &&
    b.cash >= o.request &&
    o.giveFee === transferCost(s, o.give) &&
    o.takeFee === transferCost(s, o.take) &&
    a.cash + o.request - o.cash >= o.takeFee &&
    b.cash + o.cash - o.request >= o.giveFee &&
    !debtTradeError(s, o)
  );
}
export function apply(
  s,
  id,
  action,
  random = Math.random,
  physicalRoll = null,
) {
  const p = s.players[id];
  assert(p && !p.bankrupt && s.phase !== "finished", "Игрок недоступен");
  const turn = () => assert(id === s.turn, "Сейчас ход другого игрока");
  const { type } = action;
  if (type === "roll") {
    turn();
    assert(s.phase === "roll" || s.phase === "order");
    const d = physicalRoll ?? [
      1 + Math.floor(random() * 6),
      1 + Math.floor(random() * 6),
    ];
    s.dice = d;
    s.lastRoll = s.revision + 1;
    const dbl = d[0] === d[1];
    log(s, p.name + " бросает " + d.join(" + "));
    if (s.phase === "order") {
      lotThrown(s, p, d[0] + d[1]);
      s.revision++;
      return s;
    }
    if (p.jail) {
      p.jailTurns++;
      if (dbl) {
        p.jail = false;
        s.doubles = 0;
      } else if (p.jailTurns >= 3) {
        charge(s, p, 50);
        p.jail = false;
        s.doubles = 0;
        if (s.debt) s.debt.jailMove = d[0] + d[1];
      } else {
        s.phase = "end";
        s.revision++;
        return s;
      }
    } else {
      s.doubles = dbl ? s.doubles + 1 : 0;
      if (s.doubles === 3) {
        sendJail(s, p);
        s.phase = "end";
        s.revision++;
        return s;
      }
    }
    // Defer only movement on unpaid bail. Pending trades still need validation.
    if (!s.debt) {
      move(s, p, (p.pos + d[0] + d[1]) % 40);
      land(s, p, random);
    }
  } else if (type === "buy") {
    turn();
    assert(s.phase === "buy");
    const b = board[p.pos];
    assert(p.cash >= b.price, "Недостаточно средств");
    p.cash -= b.price;
    s.assets[p.pos].owner = id;
    log(s, p.name + " покупает " + cellsOf(s)[p.pos].name);
    s.phase = "end";
  } else if (type === "auction") {
    turn();
    assert(s.phase === "buy");
    beginAuction(s, p.pos, (id + 1) % s.players.length);
  } else if (type === "bid" || type === "pass") {
    assert(s.phase === "auction" && s.auction.actor === id);
    const a = s.auction;
    if (type === "bid") {
      const n = Number(action.amount);
      assert(
        Number.isInteger(n) && n > a.bid && n <= p.cash,
        "Некорректная ставка",
      );
      a.bid = n;
      a.highBidder = id;
    } else a.bidders = a.bidders.filter((x) => x !== id);
    auctionNext(s);
  } else if (type === "end") {
    turn();
    assert(s.phase === "end");
    if (s.doubles > 0 && !p.jail && !p.bankrupt) {
      s.phase = "roll";
    } else next(s);
  } else if (type === "bail") {
    turn();
    assert(s.phase === "roll" && p.jail && p.cash >= 50);
    p.cash -= 50;
    p.jail = false;
    s.doubles = 0;
    log(s, p.name + " платит залог 50");
  } else if (type === "pardon") {
    turn();
    assert(s.phase === "roll" && p.jail && p.passes.length);
    p.passes.shift();
    p.jail = false;
    s.doubles = 0;
    log(s, p.name + " использует карту выхода");
  } else if (
    type === "mortgage" ||
    type === "unmortgage" ||
    type === "build" ||
    type === "sell" ||
    type === "sellGroup"
  ) {
    assert(
      s.phase === "roll" ||
        s.phase === "end" ||
        s.phase === "buy" ||
        (s.phase === "debt" &&
          s.debt.player === id &&
          ["sell", "mortgage", "sellGroup"].includes(type)),
    );
    assert(Number.isInteger(action.index));
    const i = action.index,
      a = s.assets[i],
      b = board[i];
    assert(a && a.owner === id);
    const group = colorGroups[b.group];
    const members = group?.map((j) => s.assets[j]);
    if (type === "mortgage") {
      assert(!a.mortgaged && (!members || members.every((x) => !x.buildings)));
      a.mortgaged = true;
      p.cash += b.price / 2;
    }
    if (type === "unmortgage") {
      const cost = releaseCost(i);
      assert(a.mortgaged && p.cash >= cost);
      p.cash -= cost;
      a.mortgaged = false;
    }
    const houses = s.assets.reduce(
        (n, x) => n + (x && x.buildings < 5 ? x.buildings : 0),
        0,
      ),
      hotels = s.assets.filter((x) => x?.buildings === 5).length;
    if (type === "build") {
      assert(
        group &&
          members.every((x) => x.owner === id && !x.mortgaged) &&
          a.buildings < 5 &&
          a.buildings === Math.min(...members.map((x) => x.buildings)) &&
          p.cash >= b.house,
      );
      assert(
        a.buildings === 4 ? hotels < 12 : houses < 32,
        "В банке нет зданий",
      );
      p.cash -= b.house;
      a.buildings++;
    }
    if (type === "sellGroup") {
      assert(
        group &&
          members.every((x) => x.owner === id) &&
          members.some((x) => x.buildings),
      );
      for (const x of members) {
        p.cash += (x.buildings * b.house) / 2;
        x.buildings = 0;
      }
    }
    if (type === "sell") {
      assert(
        group &&
          a.buildings > 0 &&
          a.buildings === Math.max(...members.map((x) => x.buildings)),
      );
      assert(
        a.buildings !== 5 || houses <= 28,
        "В банке недостаточно домов для замены отеля",
      );
      a.buildings--;
      p.cash += b.house / 2;
    }
    log(
      s,
      p.name +
        ": " +
        {
          mortgage: "залог",
          unmortgage: "выкуп",
          build: "строительство",
          sell: "продажа здания",
          sellGroup: "продажа всей застройки",
        }[type] +
        " — " +
        cellsOf(s)[i].name,
    );
  } else if (type === "resign" && s.debt?.player !== id) {
    assert(s.phase !== "order", "Сначала решите, кто ходит первым");
    assert(!s.auction, "Сначала закончите торги");
    // Nobody is owed anything, so the lots are free again, without an auction.
    for (const a of s.assets)
      if (a?.owner === id)
        Object.assign(a, { owner: null, buildings: 0, mortgaged: false });
    Object.assign(p, { cash: 0, passes: [], bankrupt: true, resigned: true });
    log(s, p.name + " сдаётся. Участки снова свободны");
    if (s.players.filter((q) => !q.bankrupt).length < 2) {
      s.debt = null;
      next(s);
    } else if (s.debt?.recipient === id) s.debt.recipient = null;
    else if (Array.isArray(s.debt?.recipient)) {
      const { amount, recipient } = s.debt,
        rest = recipient.filter((q) => q !== id);
      s.debt.amount = (amount / recipient.length) * rest.length;
      s.debt.recipient = rest;
    }
  } else if (["settle", "surrender", "resign"].includes(type)) {
    assert(s.phase === "debt" && s.debt?.player === id);
    const d = s.debt;
    if (type === "settle") {
      assert(p.cash >= d.amount, "Недостаточно средств");
      p.cash -= d.amount;
      pay(s, d.recipient, d.amount);
      log(s, p.name + " погашает долг");
    } else {
      assert(
        type === "resign" || liquidValue(s, id) < d.amount,
        "Сначала используйте доступные средства, застройку и залог",
      );
      // With no single creditor the bank sells the property.
      const heir = Number.isInteger(d.recipient) ? d.recipient : null;
      if (heir === null) s.bankSales = [];
      else s.players[heir].passes.push(...p.passes);
      p.passes = [];
      for (const [i, a] of s.assets.entries())
        if (a?.owner === id) {
          p.cash += (a.buildings * (board[i].house || 0)) / 2;
          a.owner = heir;
          a.buildings = 0;
          if (heir === null) {
            a.mortgaged = false;
            s.bankSales.push(i);
          }
        }
      pay(s, d.recipient, p.cash);
      p.cash = 0;
      p.bankrupt = true;
      p.resigned = type === "resign";
      log(s, p.name + (p.resigned ? " сдаётся" : " объявляет банкротство"));
    }
    s.debt = null;
    s.phase = "end";
    if (
      p.bankrupt &&
      s.bankSales?.length &&
      s.players.filter((x) => !x.bankrupt).length > 1
    )
      beginAuction(s, s.bankSales.shift(), id);
    if (type === "settle" && d.jailMove) {
      move(s, p, (p.pos + d.jailMove) % 40);
      land(s, p, random);
    }
  } else if (type === "offer") {
    assert(["roll", "end", "buy", "debt"].includes(s.phase));
    const to = action.to;
    assert(
      Number.isInteger(to) &&
        to !== id &&
        s.players[to] &&
        !s.players[to].bankrupt,
    );
    const give = action.give ?? [],
      take = action.take ?? [],
      cash = Number(action.cash ?? 0),
      request = Number(action.request ?? 0),
      givePasses = action.givePasses ?? 0,
      takePasses = action.takePasses ?? 0;
    assert(
      Array.isArray(give) &&
        Array.isArray(take) &&
        new Set(give).size === give.length &&
        new Set(take).size === take.length &&
        canTrade(s, id, give) &&
        canTrade(s, to, take),
    );
    assert(
      Number.isInteger(cash) &&
        Number.isInteger(request) &&
        cash >= 0 &&
        request >= 0 &&
        cash <= p.cash &&
        request <= s.players[to].cash &&
        (give.length ||
          take.length ||
          cash ||
          request ||
          givePasses ||
          takePasses),
    );
    assert(
      [givePasses, takePasses].every((n) => Number.isInteger(n) && n >= 0) &&
        givePasses <= p.passes.length &&
        takePasses <= s.players[to].passes.length,
    );
    if (action.replyTo != null)
      assert(
        s.offers.some(
          (o) => o.id === action.replyTo && o.from === to && o.to === id,
        ),
        "Исходное предложение недоступно",
      );
    const offer = {
      id: s.revision + 1,
      from: id,
      to,
      give,
      take,
      cash,
      request,
      givePasses,
      takePasses,
      status: "open",
      giveFee: transferCost(s, give),
      takeFee: transferCost(s, take),
    };
    if (!stillValid(s, offer))
      throw Error(
        debtTradeError(s, offer) || "Недостаточно денег на комиссию за залог",
      );
    s.offers = s.offers.filter(
      (o) =>
        o.status === "open" &&
        o.id !== action.replyTo &&
        !(o.from === id && o.to === to),
    );
    s.offers.push(offer);
    p.offeredRound = s.round;
    log(s, p.name + " предлагает сделку " + s.players[to].name);
  } else if (type === "accept" || type === "reject" || type === "cancel") {
    const o = s.offers.find((x) => x.id === action.id && x.status === "open");
    assert(
      o && (type === "cancel" ? o.from === id : o.to === id),
      "Предложение уже недоступно",
    );
    if (type === "accept") {
      assert(
        ["roll", "end", "buy", "debt"].includes(s.phase) && stillValid(s, o),
      );
      const from = s.players[o.from];
      from.cash += o.request - o.cash - o.takeFee;
      p.cash += o.cash - o.request - o.giveFee;
      const given = from.passes.splice(0, o.givePasses);
      from.passes.push(...p.passes.splice(0, o.takePasses));
      p.passes.push(...given);
      o.give.forEach((i) => (s.assets[i].owner = id));
      o.take.forEach((i) => (s.assets[i].owner = o.from));
      log(s, "Сделка между " + from.name + " и " + p.name + " завершена");
    } else
      log(
        s,
        (type === "cancel" ? "Сделка отозвана: " : "Сделка отклонена: ") +
          p.name,
      );
    o.status = type === "accept" ? "accepted" : "rejected";
  } else throw Error("Неизвестное действие");
  if (s.debt) s.phase = "debt";
  s.offers = s.offers.filter((o) => o.status === "open" && stillValid(s, o));
  if (s.phase === "finished") s.offers = [];
  if (active(s).bankrupt && s.phase !== "finished" && !s.auction) next(s);
  s.revision++;
  return s;
}
// How much a swap is worth to a bot, money aside: list prices, plus the group's
// price for completing it, minus half of what the other side gains that way.
function tradeGain(s, id, other, get, lose) {
  const value = (arr) =>
    arr.reduce(
      (v, i) => v + board[i].price / (s.assets[i].mortgaged ? 2 : 1),
      0,
    );
  const bonus = (who, plus, minus) =>
    colorGroups.reduce((v, group) => {
      const before = group.every((i) => s.assets[i].owner === who);
      const after = group.every(
        (i) =>
          plus.includes(i) || (s.assets[i].owner === who && !minus.includes(i)),
      );
      return (
        v + (after - before) * group.reduce((n, i) => n + board[i].price, 0)
      );
    }, 0);
  return (
    value(get) -
    value(lose) -
    transferCost(s, get) +
    bonus(id, get, lose) -
    bonus(other, lose, get) / 2
  );
}
// Best deal that completes a group for the bot at the lowest price the other
// side should accept. Offered at most once every three rounds.
function botOffer(s, id) {
  const p = s.players[id];
  if (s.round - (p.offeredRound ?? -3) < 3) return null;
  let best = null;
  for (const group of colorGroups) {
    const take = group.filter((i) => s.assets[i].owner !== id);
    const to = s.assets[take[0]]?.owner;
    if (
      !take.length ||
      take.length === group.length ||
      to == null ||
      !canTrade(s, to, take)
    )
      continue;
    const spare = s.assets.flatMap((a, i) =>
      a?.owner === id && !group.includes(i) && canTrade(s, id, [i]) ? [i] : [],
    );
    for (const give of [[], ...spare.map((i) => [i])]) {
      const cash = Math.max(0, Math.ceil(-tradeGain(s, to, id, give, take)));
      const gain = tradeGain(s, id, to, take, give) - cash;
      if (
        gain > (best?.gain ?? 0) &&
        p.cash - cash - transferCost(s, take) >= 150 &&
        s.players[to].cash + cash >= transferCost(s, give)
      )
        best = { gain, action: { type: "offer", to, give, take, cash } };
    }
  }
  return best?.action ?? null;
}
// At the stock limit, consolidate houses into a hotel. Each transfer uses
// ordinary sell/build actions, and the hotel returns four houses to the bank.
function planHotel(s, id, free) {
  const level = (i) => s.assets[i].buildings;
  const groups = colorGroups.filter((group) =>
    group.every(
      (i) => s.assets[i].owner === id && !s.assets[i].mortgaged && level(i) < 5,
    ),
  );
  const missing = (group) => group.reduce((n, i) => n + 4 - level(i), 0);
  const target = groups.sort((a, b) => missing(a) - missing(b))[0];
  if (!target) return null;
  const needed = missing(target);
  if (s.players[id].cash < (needed + 1) * board[target[0]].house + 200)
    return null;
  const donors = groups
    .slice(1)
    .flat()
    .filter((i) => level(i) > 0);
  if (needed > free + donors.reduce((n, i) => n + level(i), 0)) return null;
  if (!needed || free > 0) {
    const index = target.find(
      (i) => level(i) === Math.min(...target.map(level)),
    );
    return { type: "build", index };
  }
  // Sell a highest-level house in the cheapest eligible district.
  const index = donors
    .filter((i) =>
      colorGroups[board[i].group].every((j) => level(j) <= level(i)),
    )
    .sort((a, b) => board[a].house - board[b].house)[0];
  return { type: "sell", index };
}
export function botAction(s, id) {
  const p = s.players[id];
  if (!p || p.bankrupt) return null;
  const offer = s.offers.find((o) => o.to === id && o.status === "open");
  if (offer && ["roll", "end", "buy", "debt"].includes(s.phase)) {
    const gain =
      tradeGain(s, id, offer.from, offer.give, offer.take) +
      offer.cash -
      offer.request +
      // A pass is worth the bail it saves.
      50 * (offer.givePasses - offer.takePasses);
    return { type: gain >= 0 ? "accept" : "reject", id: offer.id };
  }
  if (s.phase === "auction" && s.auction.actor === id) {
    const a = s.auction,
      n = a.bid + 10;
    return n <= board[a.index].price * 0.8 && p.cash - n >= 150
      ? { type: "bid", amount: n }
      : { type: "pass" };
  }
  if (s.turn !== id) return null;
  if (s.phase === "order") return { type: "roll" };
  if (s.phase === "debt") {
    if (p.cash >= s.debt.amount) return { type: "settle" };
    const houses = s.assets.reduce(
      (n, x) => n + (x && x.buildings < 5 ? x.buildings : 0),
      0,
    );
    const built = s.assets.findIndex(
      (a, i) =>
        a?.owner === id &&
        a.buildings > 0 &&
        (a.buildings !== 5 || houses <= 28) &&
        colorGroups[board[i].group].every(
          (j) => s.assets[j].buildings <= a.buildings,
        ),
    );
    if (built >= 0) return { type: "sell", index: built };
    const hotel = s.assets.findIndex(
      (a) => a?.owner === id && a.buildings === 5,
    );
    if (hotel >= 0) return { type: "sellGroup", index: hotel };
    const free = s.assets.findIndex(
      (a, i) =>
        a?.owner === id &&
        !a.mortgaged &&
        (!colorGroups[board[i].group] ||
          colorGroups[board[i].group].every((j) => !s.assets[j].buildings)),
    );
    return free >= 0
      ? { type: "mortgage", index: free }
      : { type: "surrender" };
  }
  if (s.phase === "roll" && p.jail && p.passes.length)
    return { type: "pardon" };
  if (s.phase === "roll")
    return { type: p.jail && p.cash >= 200 ? "bail" : "roll" };
  if (s.phase === "buy")
    return { type: p.cash >= board[p.pos].price ? "buy" : "auction" };
  if (s.phase === "end") {
    const offer = botOffer(s, id);
    if (offer) return offer;
    const pledged = s.assets.findIndex(
      (a, i) =>
        a?.owner === id && a.mortgaged && p.cash >= releaseCost(i) + 200,
    );
    if (pledged >= 0) return { type: "unmortgage", index: pledged };
    const houses = s.assets.reduce(
      (n, a) => n + (a && a.buildings < 5 ? a.buildings : 0),
      0,
    );
    const hotels = s.assets.filter((a) => a?.buildings === 5).length;
    if (houses >= 31 && hotels < 12) {
      const action = planHotel(s, id, 32 - houses);
      if (action) return action;
    }
    const index = s.assets.findIndex(
      (a, i) =>
        a?.owner === id &&
        board[i].type === "property" &&
        a.buildings < 5 &&
        (a.buildings === 4 ? hotels < 12 : houses < 32) &&
        p.cash >= board[i].house + 200 &&
        colorGroups[board[i].group].every(
          (j) =>
            s.assets[j].owner === id &&
            !s.assets[j].mortgaged &&
            s.assets[j].buildings >= a.buildings,
        ),
    );
    return index < 0 ? { type: "end" } : { type: "build", index };
  }
  return null;
}
