import test from "node:test";
import assert from "node:assert/strict";
import { createGame, apply, rent, botAction } from "./engine.js";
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
