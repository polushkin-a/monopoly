import test from "node:test";
import assert from "node:assert/strict";
import { createGame, apply, rent, botAction, drawLots } from "./engine.js";
import { board } from "./board.js";
test("Поле содержит 40 клеток и 28 объектов", () => {
  assert.equal(board.length, 40);
  assert.equal(board.filter((b) => b.price).length, 28);
});
test("Покупка, аренда и завершение хода", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  let rolls = [0, 0.2];
  apply(s, 0, { type: "roll" }, () => rolls.shift());
  assert.equal(s.players[0].pos, 3);
  apply(s, 0, { type: "buy" });
  apply(s, 0, { type: "end" });
  assert.equal(s.turn, 1);
  apply(s, 1, { type: "roll" }, () => 0.4);
  assert.equal(s.players[1].pos, 6);
  apply(s, 1, { type: "buy" });
  assert.equal(s.assets[6].owner, 1);
  assert.equal(s.players[1].cash, 1400);
  assert.equal(rent(s, 6), 6);
});
test("Обмен передаёт деньги и собственность атомарно", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.assets[1].owner = 0;
  s.assets[3].owner = 1;
  apply(s, 0, {
    type: "offer",
    to: 1,
    give: [1],
    take: [3],
    cash: 40,
    request: 0,
  });
  apply(s, 1, { type: "accept", id: s.offers[0].id });
  assert.equal(s.assets[1].owner, 1);
  assert.equal(s.assets[3].owner, 0);
  assert.equal(s.players[0].cash, 1460);
  assert.equal(s.players[1].cash, 1540);
});
test("Равномерная застройка и залог", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.assets[1].owner = 0;
  s.assets[3].owner = 0;
  apply(s, 0, { type: "build", index: 1 });
  assert.throws(() => apply(s, 0, { type: "build", index: 1 }));
  assert.throws(() => apply(s, 0, { type: "mortgage", index: 3 }));
  apply(s, 0, { type: "sell", index: 1 });
  apply(s, 0, { type: "mortgage", index: 3 });
  assert.equal(rent(s, 3), 0);
  apply(s, 0, { type: "unmortgage", index: 3 });
  assert.equal(rent(s, 3), 8);
});
test("Аукцион завершается после пасов", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.players[0].pos = 1;
  s.phase = "buy";
  apply(s, 0, { type: "auction" });
  apply(s, 1, { type: "bid", amount: 20 });
  apply(s, 0, { type: "pass" });
  assert.equal(s.assets[1].owner, 1);
  assert.equal(s.players[1].cash, 1480);
  assert.equal(s.phase, "end");
});
test("Боты способны выполнять последовательность ходов", () => {
  const s = createGame(["А", "Б"], "city", [true, true]);
  for (let n = 0; n < 150 && s.phase !== "finished"; n++) {
    const id = s.phase === "auction" ? s.auction.actor : s.turn;
    const a = botAction(s, id);
    assert.ok(a);
    apply(s, id, a);
  }
  assert.ok(s.revision > 30);
});
test("Бот предлагает обмен ради квартала и не повторяет его сразу после отказа", () => {
  const s = createGame(["А", "Б"], "city", [true, false]);
  s.phase = "end";
  s.assets[1].owner = 0;
  s.assets[3].owner = 1;
  const offer = botAction(s, 0);
  assert.equal(offer.type, "offer");
  assert.deepEqual(offer.take, [3]);
  assert.ok(offer.cash > board[3].price);
  apply(s, 0, offer);
  apply(s, 1, { type: "reject", id: s.offers[0].id });
  assert.equal(botAction(s, 0).type, "end");
  s.round += 3;
  assert.equal(botAction(s, 0).type, "offer");
});
test("Бот не отдаёт последний участок квартала по номиналу", () => {
  const s = createGame(["А", "Б"], "city", [false, true]);
  s.assets[1].owner = 0;
  s.assets[3].owner = 1;
  const reply = (cash) => {
    apply(s, 0, { type: "offer", to: 1, take: [3], cash });
    return botAction(s, 1).type;
  };
  assert.equal(reply(60), "reject");
  assert.equal(reply(120), "accept");
});
test("Партии ботов завершаются: медиана не дольше 60 раундов", () => {
  const rounds = [];
  for (let seed = 1; seed <= 40; seed++) {
    let x = seed;
    const rng = () => (x = (x * 48271) % 2147483647) / 2147483647;
    const s = createGame(undefined, "city", [true, true, true, true]);
    while (s.phase !== "finished" && s.round <= 200) {
      const id = s.players.findIndex((p) => botAction(s, p.id));
      apply(s, id, botAction(s, id), rng);
    }
    rounds.push(s.round);
  }
  rounds.sort((a, b) => a - b);
  assert.ok(rounds[20] <= 60, "медиана " + rounds[20]);
});
test("Долг можно погасить после залога", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.players[0].cash = 0;
  s.assets[1].owner = 0;
  s.assets[5].owner = 1;
  s.players[0].pos = 2;
  let rolls = [0, 0.2];
  apply(s, 0, { type: "roll" }, () => rolls.shift());
  assert.equal(s.phase, "debt");
  assert.equal(s.debt.amount, 25);
  assert.throws(() => apply(s, 0, { type: "settle" }));
  apply(s, 0, { type: "mortgage", index: 1 });
  apply(s, 0, { type: "settle" });
  assert.equal(s.players[0].cash, 5);
  assert.equal(s.players[1].cash, 1525);
  assert.equal(s.phase, "end");
});
test("Банкротство завершает игру двух игроков", () => {
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.players[0].cash = 0;
  s.players[0].pos = 2;
  s.assets[5].owner = 1;
  let rolls = [0, 0.2];
  apply(s, 0, { type: "roll" }, () => rolls.shift());
  apply(s, 0, { type: "surrender" });
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, 1);
});
test("Первый ход разыгрывают кубиками, равные бросают ещё раз", () => {
  const s = drawLots(
    createGame(["А", "Б", "В"], "city", [false, false, false]),
  );
  const roll = (id, a, b) =>
    apply(s, id, { type: "roll" }, Math.random, [a, b]);
  assert.throws(() => roll(1, 1, 1));
  roll(0, 2, 2);
  roll(1, 5, 5);
  roll(2, 4, 6);
  // У первого было меньше: он больше не бросает, дубль ничего не даёт.
  assert.deepEqual([s.phase, s.turn, s.order.among], ["order", 1, [1, 2]]);
  roll(1, 1, 1);
  roll(2, 1, 2);
  assert.deepEqual([s.phase, s.turn, s.first, s.doubles], ["roll", 2, 2, 0]);
  assert.ok(s.players.every((p) => p.pos === 0 && p.cash === 1500));
  // Раунд начинается с того, кто ходил первым.
  for (const [id, round] of [
    [2, 1],
    [0, 1],
    [1, 2],
  ]) {
    assert.equal(s.turn, id);
    s.phase = "end";
    apply(s, id, { type: "end" });
    assert.equal(s.round, round);
  }
});
test("Сдаться можно в любой момент: участки свободны, партия идёт дальше", () => {
  const s = createGame(["А", "Б", "В"], "city", [false, false, false]);
  Object.assign(s.assets[1], { owner: 1, buildings: 2 });
  Object.assign(s.assets[5], { owner: 1, mortgaged: true });
  s.players[1].passes = [14];
  s.phase = "debt";
  s.debt = { player: 0, amount: 100, recipient: [1, 2] };
  apply(s, 1, { type: "resign" });
  assert.deepEqual(s.assets[1], {
    owner: null,
    buildings: 0,
    mortgaged: false,
  });
  assert.deepEqual(s.assets[5], {
    owner: null,
    buildings: 0,
    mortgaged: false,
  });
  assert.deepEqual([s.players[1].cash, s.players[1].passes], [0, []]);
  assert.deepEqual([s.debt.amount, s.debt.recipient], [50, [2]]);
  assert.throws(() => apply(s, 1, { type: "resign" }));
  apply(s, 0, { type: "settle" });
  assert.equal(s.players[2].cash, 1550);
  apply(s, 0, { type: "resign" });
  assert.deepEqual([s.phase, s.winner], ["finished", 2]);
});
test("Сдавшийся должник отдаёт имущество кредитору, во время торгов сдаться нельзя", () => {
  const s = createGame(["А", "Б", "В"], "city", [false, false, false]);
  s.assets[1].owner = 0;
  s.phase = "debt";
  s.debt = { player: 0, amount: 100, recipient: 1 };
  apply(s, 0, { type: "resign" });
  assert.equal(s.assets[1].owner, 1);
  assert.deepEqual([s.phase, s.turn], ["roll", 1]);
  s.players[1].pos = 3;
  s.phase = "buy";
  apply(s, 1, { type: "auction" });
  assert.throws(() => apply(s, 2, { type: "resign" }), /торги/);
});
test("Подсказка есть в любой момент партии и не содержит дыр", async () => {
  const { advice, completed, stake } = await import("../src/hints.js");
  for (const id of ["city", "coast", "world"]) {
    const s = drawLots(createGame(undefined, id, [true, true, true, true]));
    for (let n = 0; n < 900 && s.phase !== "finished"; n++) {
      for (const p of s.players)
        assert.doesNotMatch(advice(s, p.id), /undefined|null|NaN/);
      const who = s.auction?.actor ?? s.turn;
      apply(s, who, botAction(s, who));
    }
  }
  const s = createGame(["А", "Б"], "city", [false, false]);
  s.assets[1].owner = 0;
  assert.match(stake(s, 0, 3), /последний участок/);
  assert.match(stake(s, 1, 3), /у игрока А/);
  assert.equal(completed(s, 0, [3]).length, 1);
  assert.equal(completed(s, 0, [3], [1]).length, 0);
});
