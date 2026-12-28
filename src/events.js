import { cardOf, edition } from "../shared/editions.js";

const number = (n) => new Intl.NumberFormat("ru-RU").format(n);
const fee = (n) => number(n) + " монет";
// How long the card of somebody else lies on the table. The own one waits for a button.
export const reading = 5500;
function drawn(look, player, index, step, seq) {
  const { icon, title, text, house, to, jail, art, scene } = cardOf(look, step.card, seq);
  return {
    kind: icon,
    title,
    body:
      text +
      (house
        ? step.sum
          ? ". К оплате " + fee(step.sum)
          : ". Строений нет, платить не нужно"
        : ""),
    index,
    player,
    source: look.cells[index].type,
    // The card shows where it sends.
    shows: jail ? 30 : to,
    art,
    scene,
    large: true,
    drawn: true,
  };
}
// The engine lists every stop of a move. The first one is walked cell by cell,
// the next ones are hops after a pause to read the card. An arrest is walked too:
// the policeman comes during the pause and leads the way without crossing the start.
export function makeRoute(prev, next, now, reduced = false) {
  const m = next.move;
  if (!m || m.seq !== next.revision || prev.revision + 1 !== next.revision)
    return null;
  const { bot } = prev.players[m.player];
  const pause = reduced ? 320 : bot ? 1700 : 2200;
  // The number on the dice is read before the figurine sets off.
  let from = m.from,
    total = reduced ? 0 : 600;
  // Early servers sent a single destination instead of a list of stops.
  const steps = m.steps ?? [{ to: m.to, arrest: next.players[m.player].jail }];
  const legs = steps.map((step, k) => {
    const arrest = !!step.arrest,
      jump = k > 0 && !arrest;
    const rest = steps[k - 1]?.card == null ? pause : reading;
    if (k || arrest) total += rest;
    let duration = ((step.to - from + 40) % 40) * (bot ? 170 : 210);
    if (jump) duration = bot ? 700 : 850;
    if (arrest)
      duration =
        Math.max(6, Math.min(20, Math.abs(step.to - from))) * (bot ? 130 : 180);
    if (reduced) duration = 0;
    const leg = { ...step, from, jump, start: total, duration, pause: rest };
    total += duration;
    from = step.to;
    return leg;
  });
  return { player: m.player, seq: m.seq, to: from, start: now, legs, total };
}
// Where a walk waits until its player has read the card and presses the button:
// after which leg, when it stops and from where on the clock of the walk it goes on.
export const holds = (route) =>
  route.legs.flatMap((leg, k) => {
    const next = route.legs[k + 1];
    // The policeman needs the last moments of the pause to come.
    return leg.card != null && next
      ? [
          {
            leg: k,
            at: leg.start + leg.duration,
            resume: next.start - (next.arrest ? Math.min(900, next.pause) : 150),
          },
        ]
      : [];
  });
// A card jumps straight to its destination. Jail walks the signed distance
// instead of crossing Start. With reduced motion only the arrival is visible.
export function stepSounds(route) {
  const cues = [];
  for (const leg of route.legs) {
    const count =
      leg.jump || !leg.duration
        ? 1
        : leg.arrest
          ? Math.abs(leg.to - leg.from)
          : (leg.to - leg.from + 40) % 40;
    for (let i = 1; i <= count; i++) {
      const at = leg.start + (leg.duration * i) / count;
      cues.push({ at, kind: at === route.total ? "land" : "step" });
    }
  }
  return cues;
}
export function legAt(r, now) {
  const dt = now - r.start;
  const leg = r.legs.findLast((l) => dt >= l.start) ?? r.legs[0];
  return {
    from: leg.from,
    to: leg.to,
    jump: leg.jump,
    arrest: !!leg.arrest,
    fraction: leg.duration
      ? Math.max(0, Math.min(1, (dt - leg.start) / leg.duration))
      : 1,
  };
}
function landing(g, id, index, step) {
  const look = edition(g.edition),
    b = look.cells[index],
    a = g.assets[index],
    owner = g.players[a?.owner];
  let kind = b.type,
    title = b.name,
    body = "";
  if (a) {
    kind = "lot";
    if (!owner) body = "Свободно, цена " + fee(b.price);
    else if (a.mortgaged) {
      body = "В залоге, аренды нет";
      kind = "mortgage";
    } else if (owner.id === id) {
      body = "Собственный участок";
      kind = "home";
    } else {
      kind = "rent";
      body = g.debt
        ? "Долг по аренде " + fee(g.debt.amount)
        : (step.dice ? "Выпало " + step.dice.join(" + ") + ". " : "") +
          "Аренда" +
          (step.rent == null ? "" : " " + fee(step.rent)) +
          ", получает " +
          owner.name;
    }
  } else if (kind === "tax") {
    title = b.set;
    body = g.debt ? "К оплате " + fee(b.amount) : "В банк " + fee(b.amount);
  } else if (kind === "jail") {
    body = g.players[id].jail ? "Фишка " + look.phrases.held.toLowerCase() : look.kinds.jail.visit;
  } else body = look.kinds[kind].visit ?? "";
  const summary = kind === "rent" && !g.debt
    ? (step.dice ? step.dice.join(" + ") + " · " : "") +
      "Аренда" + (step.rent == null ? "" : " " + fee(step.rent))
    : undefined;
  return { kind, title, body, summary, index, player: id, source: index, large: true };
}
export function changes(prev, g, seat, now = 0, reduced = false) {
  const events = [];
  if (!prev || !g || prev.revision + 1 !== g.revision)
    return { events, route: null };
  const look = edition(g.edition);
  const route = makeRoute(prev, g, now, reduced);
  const add = (kind, title, body, player, index, delay = 0) =>
    events.push({ kind, title, body, player, index, delay, source: index });
  const who = prev.turn,
    actor = g.players[who];
  const rolled = g.lastRoll !== prev.lastRoll;
  if (prev.phase === "order" && rolled) {
    if (g.phase !== "order")
      add(
        "first",
        g.turn === seat ? "Вы ходите первым" : "Первым ходит " + g.players[g.turn].name,
        "Выпало " + g.order.rolls[g.turn],
        g.turn,
      );
    else if (g.order.among.length < prev.order.among.length || !g.order.rolls[who])
      add("first", "Поровну", "Бросают ещё раз", who);
    return { events, route: null, cash: [] };
  }
  // Paying bail may land the player on a new debt in the same action.
  const debtPaid =
    prev.debt &&
    !g.players[prev.debt.player].bankrupt &&
    (!g.debt || (prev.debt.jailMove && route));
  const failed = g.players.find(
    (p) => p.bankrupt && !prev.players[p.id].bankrupt,
  );
  const purchase = g.assets.findIndex(
    (a, i) => a && a.owner != null && prev.assets[i].owner == null,
  );
  const cash = g.players.flatMap((p, i) =>
    p.cash !== prev.players[i].cash
      ? [{ player: i, amount: p.cash - prev.players[i].cash }]
      : [],
  );
  if (rolled) {
    if (g.dice[0] === g.dice[1] && !actor.jail)
      add("double", "Дубль!", g.dice.join(" + "), who);
    if (prev.players[who].jail) {
      if (actor.jail)
        add(
          "locked",
          "Дубль не выпал",
          "Попытка " + actor.jailTurns + " из 3",
          who,
          10,
        );
      else if (g.debt?.jailMove)
        add("debt", look.phrases.release, "Нужно заплатить 50 монет", who, 10);
      else
        add(
          "free",
          "На свободе",
          g.dice[0] === g.dice[1] ? "Выпал дубль" : "Залог 50 монет",
          who,
          10,
        );
    }
  }
  if (prev.debt && debtPaid)
    add("settle", "Долг погашен", fee(prev.debt.amount), prev.debt.player);
  if (route) {
    const { player } = route,
      p = g.players[player];
    route.legs.forEach((leg, k) => {
      const { from, to, jump, bonus, start, duration } = leg,
        delay = start + duration;
      if (bonus && to !== 0)
        add(
          "start",
          look.phrases.lap,
          "+200 монет за круг",
          player,
          0,
          k ? delay : start + (duration * (40 - from)) / (40 + to - from),
        );
      if (leg.card != null) events.push({ ...drawn(look, player, to, leg, g.move.seq), delay });
      else if (leg.arrest) {
        if (!k)
          events.push({
            ...landing(g, player, to, leg),
            title: "Три дубля подряд",
            body: look.phrases.arrest,
          });
        add(
          "locked",
          look.phrases.held,
          "Выход за дубль, 50 монет или по карте",
          player,
          10,
          delay,
        );
      } else if (k && to === 0)
        add("start", look.cells[0].name, "+200 монет за круг", player, 0, delay);
      else events.push({ ...landing(g, player, to, leg), delay });
    });
  } else if (!rolled && !prev.debt && prev.players[who].jail && !actor.jail)
    add(
      "free",
      look.phrases.release,
      actor.passes.length < prev.players[who].passes.length
        ? "По карте, без залога"
        : "Залог 50 монет",
      who,
      10,
    );
  if (g.debt && (!prev.debt || debtPaid))
    add(
      "debt",
      "Не хватает средств",
      "К оплате " + fee(g.debt.amount),
      g.debt.player,
      undefined,
      route?.total,
    );
  if (failed)
    add(
      "bankrupt",
      failed.resigned ? failed.name + " сдаётся" : "Банкротство",
      failed.resigned && prev.debt?.player !== failed.id
        ? "Участки снова свободны"
        : "Имущество передано кредитору или банку",
      failed.id,
    );
  if (prev.auction) {
    const a = prev.auction;
    if (g.auction?.index === a.index) {
      const bid = g.auction.bid > a.bid;
      add(
        "auction",
        bid ? "Ставка " + fee(g.auction.bid) : "Пас",
        look.cells[a.index].name,
        a.actor,
        a.index,
      );
    } else if (purchase === -1)
      add(
        "auction",
        "Торги завершены",
        "Участок остался у банка",
        a.actor,
        a.index,
      );
  }
  if (purchase >= 0) {
    const owner = g.assets[purchase].owner,
      won = !!prev.auction;
    const paid = won
      ? prev.players[owner].cash - g.players[owner].cash
      : look.cells[purchase].price;
    add(
      won ? "won" : "buy",
      won ? "Победа на торгах" : "Участок куплен",
      look.cells[purchase].name + ", " + fee(paid),
      owner,
      purchase,
    );
    // Everybody is shown the card with its new owner.
    events.at(-1).paid = paid;
    events.at(-1).deal = g.players[owner].name + " покупает за " + fee(paid);
  }
  if (g.auction && prev.auction?.index !== g.auction.index)
    add(
      "auction",
      "Открыты торги",
      look.cells[g.auction.index].name,
      g.auction.actor,
      g.auction.index,
    );
  if (!failed) {
    const modified = g.assets.flatMap((a, i) =>
      a &&
      a.owner != null &&
      a.owner === prev.assets[i].owner &&
      (a.mortgaged !== prev.assets[i].mortgaged ||
        a.buildings !== prev.assets[i].buildings)
        ? [i]
        : [],
    );
    if (modified.length) {
      const i = modified[0],
        a = g.assets[i],
        before = prev.assets[i];
      const [kind, title] =
        a.buildings > before.buildings
          ? ["build", a.buildings === 5 ? "Отель построен" : "Дом построен"]
          : a.buildings < before.buildings
            ? [
                "sell",
                modified.length > 1 ? "Застройка продана" : "Здание продано",
              ]
            : a.mortgaged
              ? ["mortgage", "Участок заложен"]
              : ["release", "Залог снят"];
      add(
        kind,
        title,
        modified.map((j) => look.cells[j].name).join(", "),
        a.owner,
        i,
      );
    }
  }
  const offer = g.offers.find((o) => o.id === g.revision);
  const missing = prev.offers.filter(
    (o) => !g.offers.some((x) => x.id === o.id),
  );
  if (offer) {
    const other = offer.from === seat ? offer.to : offer.from;
    add(
      "trade",
      missing.length
        ? "Новое предложение"
        : offer.from === seat
          ? "Сделка предложена"
          : "Входящая сделка",
      g.players[other].name,
      offer.from,
    );
  } else if (
    g.log[0]?.startsWith("Сделка между ") &&
    g.log[0]?.endsWith(" завершена") &&
    g.log[0] !== prev.log[0]
  ) {
    const names = g.log[0].slice(13, -10);
    // Offers that became impossible leave together with the accepted one.
    const o = missing.find(
      (o) => g.players[o.from].name + " и " + g.players[o.to].name === names,
    );
    add("exchange", "Обмен завершён", names, o?.from ?? who);
    // Everybody is shown who got what.
    if (o)
      events.at(-1).swap = [
        { player: o.from, lots: o.take, cash: o.request, passes: o.takePasses },
        { player: o.to, lots: o.give, cash: o.cash, passes: o.givePasses },
      ];
  } else if (missing.length && !failed) {
    // The journal names the one who has said no.
    const [, how, name] =
      g.log[0]?.match(/^(Сделка (?:отклонена|отозвана)): (.*)$/) ?? [];
    add(
      "closed",
      how ?? "Предложение закрыто",
      name ?? "Условия изменились",
      seat,
    );
  }
  if (g.phase === "finished" && g.winner != null)
    events.push({
      kind: "win",
      title: "Победа!",
      body: g.players[g.winner].name,
      player: g.winner,
      large: true,
    });
  else if (g.turn !== prev.turn)
    add(
      "turn",
      g.turn === seat ? "Ваш ход" : "Ходит " + g.players[g.turn].name,
      "Раунд " + g.round,
      g.turn,
    );
  else if (prev.phase === "end" && g.phase === "roll")
    add("double", "Ещё один бросок", "За дубль", g.turn);
  return { events, route, cash };
}
