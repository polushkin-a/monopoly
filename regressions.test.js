import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame, apply, botAction } from "./shared/engine.js";
import { edition } from "./shared/editions.js";
import { changes } from "./src/events.js";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { WebSocket } from "ws";

test(
  "Development reloads and gameplay use separate WebSocket handlers on the same port",
  { timeout: 10000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: { ...process.env, NODE_ENV: "development", PORT: "0" },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    const url = "ws://127.0.0.1:" + port;
    const hmr = new WebSocket(url, "vite-hmr");
    t.after(() => hmr.terminate());
    const [message] = await once(hmr, "message", {
      signal: AbortSignal.timeout(2500),
    });
    assert.equal(JSON.parse(message).type, "connected");
    const game = new WebSocket(url);
    t.after(() => game.terminate());
    await once(game, "open");
    game.send(JSON.stringify({ type: "lobby" }));
    const [lobby] = await once(game, "message");
    assert.equal(JSON.parse(lobby).type, "lobby");
  },
);

function taxpayer() {
  const s = createGame();
  s.players[0].pos = 1;
  s.players[0].cash = 10;
  s.assets[39].owner = 0;
  return s;
}
const tax = (s) => apply(s, 0, { type: "roll" }, Math.random, [1, 2]);
const gift = { type: "offer", to: 1, give: [39], cash: 10 };

test("Neither side can drain funds reserved for a debt", () => {
  const s = taxpayer();
  tax(s);
  const prev = structuredClone(s);
  assert.throws(() => apply(s, 0, gift), /долг/);
  assert.throws(
    () => apply(s, 1, { type: "offer", to: 0, take: [39], request: 10 }),
    /долг/,
  );
  assert.deepEqual(s, prev);
  // An exchange that actually funds the payment remains possible.
  apply(s, 0, { ...gift, cash: 0, request: 190 });
  apply(s, 1, { type: "accept", id: s.offers[0].id });
  apply(s, 0, { type: "settle" });
  assert.equal(s.players[0].cash, 0);
});

test("Opening a debt also invalidates a previously affordable gift", () => {
  const s = taxpayer();
  apply(s, 0, gift);
  const id = s.offers[0].id;
  tax(s);
  assert.throws(() => apply(s, 1, { type: "accept", id }));
  assert.equal(s.offers.length, 0);
  assert.equal(s.assets[39].owner, 0);
});

test("A forced bail debt clears old gifts before the bot can accept", () => {
  const s = taxpayer();
  Object.assign(s.players[0], { pos: 10, jail: true, jailTurns: 2 });
  apply(s, 0, gift);
  tax(s);
  assert.equal(s.debt.amount, 50);
  assert.equal(s.offers.length, 0);
  assert.equal(botAction(s, 1), null);
});

test("An insolvent debtor may improve recovery, but cannot ignore a transfer fee", () => {
  const s = taxpayer();
  s.assets[39].mortgaged = true;
  s.assets[37].owner = 1;
  s.assets[37].mortgaged = true;
  tax(s);
  // The mortgaged property carries a fee of 18, and adds no collateral.
  assert.throws(
    () => apply(s, 1, { type: "offer", to: 0, give: [37], cash: 15 }),
    /долг/,
  );
  apply(s, 1, { type: "offer", to: 0, give: [37], cash: 40 });
  apply(s, 0, { type: "accept", id: s.offers[0].id });
  assert.equal(s.players[0].cash, 32);
  assert.equal(s.phase, "debt");
});

test("Liquidation and actual settlement generate separate notifications", () => {
  const s = taxpayer();
  tax(s);
  const prev = structuredClone(s);
  apply(s, 0, { type: "mortgage", index: 39 });
  const kinds = (a, b) => changes(a, b, 0).events.map((e) => e.kind);
  assert.deepEqual(kinds(prev, s), ["mortgage"]);
  const ready = structuredClone(s);
  apply(s, 0, { type: "settle" });
  assert.deepEqual(kinds(ready, s), ["settle"]);
});

test("A finished trade tells who got what, a refused one does not", () => {
  const s = createGame(["A", "B", "C"]);
  s.phase = "end";
  s.assets[1].owner = 0;
  s.assets[3].owner = 1;
  // This one dies with the same lot and must not be taken for the accepted offer.
  apply(s, 2, { type: "offer", to: 0, take: [1], cash: 10 });
  apply(s, 0, { type: "offer", to: 1, give: [1], take: [3], cash: 40 });
  const id = s.offers.at(-1).id,
    prev = structuredClone(s),
    refused = structuredClone(s);
  apply(s, 1, { type: "accept", id });
  const last = (g) => changes(prev, g, 0).events.find((e) => /exchange|closed/.test(e.kind));
  assert.deepEqual(last(s).swap, [
    { player: 0, lots: [3], cash: 0, passes: 0 },
    { player: 1, lots: [1], cash: 40, passes: 0 },
  ]);
  apply(refused, 1, { type: "reject", id });
  assert.equal(last(refused).kind, "closed");
  assert.equal(last(refused).swap, undefined);
});

test("Bail paid on the third attempt may immediately create a separate rent debt", () => {
  const s = createGame();
  Object.assign(s.players[0], { pos: 10, jail: true, jailTurns: 2, cash: 20 });
  s.assets[1].owner = 0;
  s.assets[13].owner = 1;
  tax(s);
  apply(s, 0, { type: "mortgage", index: 1 });
  const prev = structuredClone(s);
  apply(s, 0, { type: "settle" });
  const kinds = changes(prev, s, 0).events.map((e) => e.kind);
  assert.deepEqual(kinds, ["settle", "rent", "debt"]);
  assert.equal(s.debt.recipient, 1);
});

test("The last bidder's first bid is the sale price shown on screen", () => {
  const s = createGame(["A", "B"]);
  tax(s);
  apply(s, 0, { type: "auction" });
  apply(s, 1, { type: "pass" });
  const prev = structuredClone(s);
  apply(s, 0, { type: "bid", amount: 47 });
  assert.equal(s.players[0].cash, 1453);
  assert.match(
    changes(prev, s, 0).events.find((e) => e.kind === "won").body,
    /47 монет/,
  );
});

test("A bot can free a house for a hotel when all 32 houses are in use", () => {
  const s = createGame(["A", "B"], "city", [true, true]);
  s.phase = "end";
  s.players[0].cash = 6000;
  for (const [owner, indices, levels] of [
    [0, [1, 3, 6, 8, 9, 21, 23, 24], [2, 1, 3, 4, 4, 1, 1, 0]],
    [1, [11, 13, 14, 16, 18, 19], [3, 3, 4, 2, 2, 2]],
  ])
    indices.forEach((i, k) =>
      Object.assign(s.assets[i], { owner, buildings: levels[k] }),
    );
  for (
    let n = 0;
    n < 12 && s.turn === 0 && !s.assets.some((a) => a?.buildings === 5);
    n++
  ) {
    apply(s, 0, botAction(s, 0));
  }
  assert.ok(s.assets.some((a) => a?.buildings === 5));
});

test("A lot keeps its owner's transparent stamp across building changes and shows the winning bid", async (t) => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  });
  t.after(() => vite.close());
  const { LotCard } = await vite.ssrLoadModule("/src/Cards.jsx");
  const g = createGame(["Лиса", "Кит"]);
  apply(g, 0, { type: "roll" }, Math.random, [1, 2]);
  const card = (event) => renderToStaticMarkup(React.createElement(LotCard, {
    g, seat: 0, room: "123456", b: edition().cells[3], visitor: g.players[0], event,
  }));
  const imprint = (html) => html.match(/class="ownerStamp" style="([^"]+)"/)?.[1];
  assert.match(card(), /class="ownerSlot"/);
  assert.doesNotMatch(card(), /ownerStamp|currentRate/);
  const prev = structuredClone(g);
  apply(g, 0, { type: "buy" });
  const bought = card(changes(prev, g, 0).events.find(e => e.deal));
  assert.match(bought, /ЛИСА/);
  assert.match(bought, /stampTool/);
  assert.match(bought, /Куплено за 60 монет/);
  assert.ok(imprint(bought));
  assert.match(bought, /<rect [^>]+fill="none"/);
  g.assets[1].owner = 0;
  for (const index of [3, 1, 3]) {
    apply(g, 0, { type: "build", index });
    const opened = card();
    assert.equal(imprint(opened), imprint(bought));
    assert.doesNotMatch(opened, /stampTool/);
    assert.equal(opened.match(/currentRate/g).length, 1);
    assert.match(opened, new RegExp('currentRate"><span>' + g.assets[3].buildings + ' дом'));
  }
  Object.assign(g, prev);
  apply(g, 0, { type: "auction" });
  apply(g, 1, { type: "bid", amount: 83 });
  const bidding = structuredClone(g);
  apply(g, 0, { type: "pass" });
  const won = card(changes(bidding, g, 0).events.find(e => e.deal));
  assert.match(won, /КИТ/);
  assert.match(won, /Куплено за 83 монеты/);
  assert.notEqual(imprint(won), imprint(bought));
});

test("Older v3 rooms still render, and trades preview the same debt rule as the server", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  });
  try {
    const { App } = await vite.ssrLoadModule("/src/main.jsx");
    const { summary } = await vite.ssrLoadModule("/src/Cards.jsx");
    const game = taxpayer();
    const initial = {
      version: 3,
      seat: 0,
      code: "123456",
      people: [{ online: true }],
      game,
    };
    const legacy = structuredClone(initial);
    for (const p of legacy.game.players) {
      delete p.passes;
      delete p.piece;
    }
    const render = (initial) =>
      renderToStaticMarkup(React.createElement(App, { initial }));
    assert.match(render(legacy), /Бросить кубики/);
    const moved = structuredClone(legacy.game);
    moved.revision++;
    moved.players[0].pos = 8;
    moved.move = { player: 0, from: 1, to: 8, seq: moved.revision };
    assert.equal(changes(legacy.game, moved, 0).route.to, 8);
    tax(game);
    assert.match(summary(game, 0, 1, [39], [], 10, 0).error, /долг/);
    assert.match(summary(game, 1, 0, [], [39], 0, 10).error, /долг/);
    apply(game, 0, { type: "mortgage", index: 39 });
    assert.doesNotMatch(render(initial), /Не хватает денег/);
  } finally {
    await vite.close();
  }
});
