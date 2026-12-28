import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "vite";
import { WebSocket } from "ws";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Scene, Texture, Vector3, Quaternion, PerspectiveCamera } from "three";
import { paintedTile } from "./src/kit.js";
import {
  boardCamera,
  fitView,
  half,
  jailAt,
  jailWide,
  standing,
  yard,
} from "./src/view.js";
import { district, die } from "./src/garden.js";
import { simulate } from "./physics.js";
import { faces, field } from "./shared/dice.js";
import { createGame, apply, botAction, rent } from "./shared/engine.js";
import { board, mortgageFee, releaseCost } from "./shared/board.js";
import { decks } from "./shared/cards.js";
import { edition } from "./shared/editions.js";
import { fingerprint, pack, unpack } from "./saves.js";

const game = () => createGame(["A", "B", "C"], "city", [false, false, false]);
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
function readPips(row) {
  const q = new Quaternion().fromArray(row, 3);
  const axes = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const up = axes.map((v) => new Vector3(...v).applyQuaternion(q).y);
  assert.equal(up.filter((v) => v > 0.999).length, 1);
  return faces[up.indexOf(Math.max(...up))];
}
test("Both Three.js scenes assemble with finite coordinates and correct pip counts", (t) => {
  // Drawings are loaded through <img>, here they never come.
  globalThis.document = {
    createElementNS: () => ({ addEventListener() {} }),
  };
  t.after(() => delete globalThis.document);
  for (const [id, lawn] of [
    ["coast", "77c9c4"],
    ["city", "99d881"],
  ]) {
    const scene = new Scene();
    const city = district(scene, edition(id));
    assert.ok(city.children.length && city.children.length < 65);
    assert.ok(
      city.children.some((o) => o.material.color.getHexString() === lawn),
    );
    const cube = die(scene, "#ffeadd");
    assert.deepEqual(
      cube.children.slice(1).map((s) => s.children.length),
      faces,
    );
    scene.traverse((m) => {
      if (m.geometry) {
        m.geometry.computeBoundingSphere();
        assert.ok(Number.isFinite(m.geometry.boundingSphere.radius));
      }
    });
  }
});
test("Board artwork wraps the bevel on one solid tile in all orientations", () => {
  for (const [w, d] of [
    [0.93, 2.1],
    [2.1, 0.93],
    [2.1, 2.1],
  ]) {
    const scene = new Scene();
    const map = new Texture();
    const tile = paintedTile(scene, w, d, map);
    assert.equal(scene.children.length, 1);
    assert.equal(tile.material.map, map);
    assert.ok(tile.material.depthWrite && !tile.material.transparent);
    const { position, uv } = tile.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      // Vertices shared by adjacent faces must sample the same paint.
      assert.ok(Math.abs((uv.getX(i) - 0.5) * w - position.getX(i)) < 1e-6);
      assert.ok(Math.abs((0.5 - uv.getY(i)) * d - position.getZ(i)) < 1e-6);
    }
    tile.geometry.dispose();
    tile.material.dispose();
    map.dispose();
  }
});
test("Zoom enlarges the board on every canvas and keeps the aimed point still", () => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  for (const [w, h] of [
    [1760, 966],
    [790, 840],
    [370, 322],
  ]) {
    const camera = new PerspectiveCamera(14, 1, 0.1, 120);
    const view = boardCamera(
      { clientWidth: w, clientHeight: h },
      { domElement: { style: {} }, setSize() {} },
      camera,
    );
    const at = (x, z) => {
      const p = new Vector3(x, 0, z).project(camera);
      return [(p.x * w) / 2, (p.y * h) / 2];
    };
    const span = () => at(6, 0)[0] - at(-6, 0)[0];
    const before = span(),
      aimed = at(4, 3);
    view.zoom(2, aimed);
    assert.ok(Math.abs(span() / before - 2) < 1e-6);
    // Where the whole width still fits there is nothing to follow.
    if (w < 1000)
      at(4, 3).forEach((v, i) => assert.ok(Math.abs(v - aimed[i]) < 1e-6));
    // The board cannot be dragged out of sight.
    view.move(1e5, 1e5);
    assert.ok(at(-half - 0.2, 0)[0] < 0 && at(0, -half - 0.2)[1] > 0);
    for (let i = 0; i < 9; i++) view.zoom(0.8);
    assert.ok(span() < before);
    view.reset();
    assert.ok(Math.abs(span() - before) < 1e-6);
  }
});
test("An enlarged board turns around the place in the middle of the view", () => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  const camera = new PerspectiveCamera(14, 1, 0.1, 120),
    view = boardCamera(
      { clientWidth: 1000, clientHeight: 800 },
      { domElement: { style: {} }, setSize() {} },
      camera,
    ),
    at = () => {
      const p = new Vector3(2, 0, 1).project(camera);
      return [p.x * 500, p.y * 400];
    };
  view.zoom(2.5);
  const [x, y] = at();
  view.move(-x, y);
  const size = camera.projectionMatrix.elements[5];
  for (let i = 0; i < 40; i++) view.rotate(9, i % 2 ? 4 : -3);
  assert.ok(Math.abs(camera.projectionMatrix.elements[5] - size) < 1e-6);
  assert.ok(Math.abs(view.yaw) > 2);
  assert.ok(Math.hypot(...at()) < 1);
});
test("Every edge fits the usable canvas at wide, narrow and rotated zoom settings", () => {
  const camera = new PerspectiveCamera(14, 1, 0.1, 120);
  for (const [w, h] of [
    [1760, 966],
    [790, 840],
    [370, 322],
    [1087, 1040],
    [2520, 950],
  ]) {
    for (const angle of [0, 0.15, 0.55, Math.PI / 4, Math.PI / 2, 3.8, 5.1]) {
      for (const tilt of [0.015, 0.55, 0.97, 1.05]) {
        camera.position.setFromSphericalCoords(52, tilt, angle);
        camera.lookAt(0, 0, 0);
        for (const zoom of [0.62, 0.92, 1]) {
          fitView(camera, w, h, zoom);
          for (const x of [-half - 0.15, half + 0.15])
            for (const y of [-0.58, 0.4])
              for (const z of [-half - 0.15, half + 0.15]) {
                const p = new Vector3(x, y, z).project(camera);
                assert.ok(Math.max(Math.abs(p.x), Math.abs(p.y)) < 1);
                assert.ok(
                  p
                    .clone()
                    .unproject(camera)
                    .distanceTo(new Vector3(x, y, z)) < 1e-8,
                );
              }
        }
      }
    }
  }
});
test("On a full-screen canvas the board stays in the free area between the plates", () => {
  const camera = new PerspectiveCamera(14, 1, 0.1, 120),
    canvas = { width: 1400, height: 900, left: 250, top: 60 },
    [w, h] = [900, 600];
  camera.position.setFromSphericalCoords(52, 0.46, 0.4);
  camera.lookAt(0, 0, 0);
  const spots = () =>
    [-half - 0.15, half + 0.15].flatMap((x) =>
      [-half - 0.15, half + 0.15].map((z) =>
        new Vector3(x, 0, z).project(camera),
      ),
    );
  fitView(camera, w, h);
  const alone = spots().map((p) => [((p.x + 1) * w) / 2, ((1 - p.y) * h) / 2]);
  const at = fitView(camera, w, h, 1, [0, 0], canvas);
  spots().forEach((p, i) => {
    const x = ((p.x + 1) * canvas.width) / 2 - canvas.left,
      y = ((1 - p.y) * canvas.height) / 2 - canvas.top;
    assert.ok(Math.hypot(x - alone[i][0], y - alone[i][1]) < 1e-6);
  });
  assert.ok(Math.abs(at[0]) < 1e-9 && Math.abs(at[1] - 0.2) < 1e-9);
});
test("100 throws: all top faces match settled Three.js orientation and dice move", () => {
  const rng = seeded(1914),
    values = new Set();
  for (let n = 0; n < 100; n++) {
    const { frames, values: v } = simulate(rng);
    assert.ok(frames.length > 10);
    assert.deepEqual(frames.at(-1).map(readPips), v);
    for (const x of v) values.add(x);
    assert.ok(frames[0].every((p) => p[1] > 2));
  }
  assert.equal(values.size, 6);
});
test("Dice cross the park, bounce off what stands there and stop in plain sight", () => {
  const rng = seeded(77),
    { props } = edition(),
    r = field.size / 2;
  let far = 0;
  for (let n = 0; n < 60; n++) {
    // Every second throw is dropped by a still hand, right on top of something.
    const p = props[n % props.length];
    const { frames } = simulate(
      rng,
      n % 2
        ? { x: p.x / field.unit, z: p.z / field.unit, vx: 0, vz: 0, shake: 0 }
        : undefined,
    );
    for (const [x, y, z] of frames.flat())
      for (const p of props) {
        // Well inside even a round thing.
        const inside =
          Math.abs(x - p.x / field.unit) < (p.w / field.unit) * 0.3 &&
          Math.abs(z - p.z / field.unit) < (p.d / field.unit) * 0.3;
        assert.ok(y > r + 0.3 || !inside, p.kind);
      }
    for (const [x, y, z] of frames.at(-1)) {
      assert.ok(Math.abs(y - r) < 0.02);
      assert.ok(Math.max(Math.abs(x), Math.abs(z)) < field.half);
    }
    if (n % 2 === 0)
      far +=
        Math.hypot(
          frames[0][0][0] - frames.at(-1)[0][0],
          frames[0][0][2] - frames.at(-1)[0][2],
        ) / 30;
  }
  assert.ok(far > 4, "average way " + far);
});
test("React renders initial view, lobby, player actions and dialogs", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  });
  try {
    const { App } = await vite.ssrLoadModule("/src/main.jsx");
    const render = (initial, initialModal = "") =>
      renderToStaticMarkup(React.createElement(App, { initial, initialModal }));
    assert.ok(render(null).includes("Подключение"));
    // A button in a form sends it unless told otherwise: "+" once started the game.
    const forms = render(null).match(/<form.*?<\/form>/gs);
    assert.equal(forms.length, 3);
    for (const form of forms)
      assert.equal(form.match(/<button(?![^>]*type="button")/g).length, 1);
    const props = {
      version: 2,
      people: [{ online: true }, { online: true }, { online: true }],
      seat: 0,
      waiting: true,
      code: "123456",
    };
    assert.ok(render(props).includes("123456"));
    props.waiting = false;
    props.game = game();
    props.game.assets[3].owner = 0;
    apply(props.game, 0, { type: "offer", to: 1, give: [3] });
    for (const m of [
      "",
      "history",
      "editions",
      "theme",
      "portfolio",
      "offers",
      "rules",
      "trade",
      "room",
    ])
      assert.ok(render(props, m).includes("Бросить кубики"));
    for (const phase of ["buy", "debt", "auction", "finished"]) {
      const s = game();
      s.phase = phase;
      s.players[0].pos = 6;
      if (phase === "auction")
        s.auction = { actor: 0, bid: 0, index: 6, bidders: [0, 1, 2] };
      if (phase === "debt") s.debt = { amount: 200 };
      if (phase === "finished") s.winner = 0;
      assert.ok(render({ ...props, game: s }).includes("Игроки"));
    }
  } finally {
    await vite.close();
  }
});
test("Two portfolios reflect the trade, mortgage fee and recipient perspective", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  });
  try {
    const { Trade, Offers, summary, locked } =
      await vite.ssrLoadModule("/src/Cards.jsx");
    const g = game();
    g.assets[9].owner = 0;
    g.assets[11].owner = 1;
    g.assets[11].mortgaged = true;
    g.assets[19].owner = 2;
    const draft = { to: 1, give: [9], take: [11], cash: 50, request: 0 };
    const view = renderToStaticMarkup(
      React.createElement(Trade, { g, seat: 0, draft, permitted: true }),
    );
    assert.ok(
      view.includes("Пасека") &&
        view.includes("Пекарня") &&
        !view.includes("Книжная"),
    );
    assert.equal((view.match(/aria-pressed="true"/g) || []).length, 3);
    const { Hand } = await vite.ssrLoadModule("/src/Cards.jsx");
    const hand = renderToStaticMarkup(
      React.createElement(Hand, { g, owned: [9], selected: 9 }),
    );
    assert.match(hand, /aria-pressed="true"/);
    assert.ok(hand.includes("Пасека") && !hand.includes("Пекарня"));
    const preview = summary(g, 0, 1, [9], [11], 50, 0);
    assert.deepEqual(preview, {
      fee: 7,
      theirFee: 0,
      after: 1443,
      theirAfter: 1550,
      error: "",
    });
    assert.ok(summary(g, 0, 1, [9], [11], 1500, 0).error);
    apply(g, 0, { type: "offer", ...draft });
    const reverse = renderToStaticMarkup(
      React.createElement(Offers, {
        g,
        seat: 1,
        offers: g.offers,
        permitted: true,
      }),
    );
    assert.ok(
      reverse.indexOf("Пекарня") >= 0 &&
        reverse.indexOf("Пекарня") < reverse.indexOf("Пасека"),
    );
    apply(g, 1, { type: "accept", id: g.offers[0].id });
    assert.equal(g.players[0].cash, preview.after);
    assert.equal(g.players[1].cash, preview.theirAfter);
    assert.ok(summary(g, 0, 1, [9], [11], 50, 0).error);
    g.assets[6].buildings = 1;
    assert.ok(locked(g, 9));
  } finally {
    await vite.close();
  }
});
test("Mortgage rounding, charge and stale offer cancellation", () => {
  const s = game();
  s.assets[6].owner = 0;
  assert.equal(releaseCost(6), 55);
  assert.equal(releaseCost(12), 83);
  apply(s, 0, { type: "offer", to: 1, give: [6] });
  apply(s, 0, { type: "mortgage", index: 6 });
  assert.throws(() => apply(s, 1, { type: "accept", id: 1 }));
  assert.equal(s.offers.length, 0);
  apply(s, 0, { type: "offer", to: 1, give: [6] });
  apply(s, 1, { type: "accept", id: s.offers[0].id });
  assert.equal(s.players[1].cash, 1495);
  assert.equal(rent(s, 6), 0);
});
test("Last player can open bidding after everyone else passes", () => {
  const s = game();
  s.players[0].pos = 3;
  s.phase = "buy";
  apply(s, 0, { type: "auction" });
  apply(s, 1, { type: "pass" });
  apply(s, 2, { type: "pass" });
  assert.equal(s.auction.actor, 0);
  apply(s, 0, { type: "bid", amount: 12 });
  assert.equal(s.assets[3].owner, 0);
  assert.equal(s.players[0].cash, 1488);
});
test("Debt supports rescue trades and blocks solvent surrender", () => {
  const s = game();
  s.phase = "debt";
  s.debt = { player: 0, recipient: 1, amount: 80 };
  s.players[0].cash = 0;
  s.assets[5].owner = 0;
  assert.throws(() => apply(s, 0, { type: "surrender" }));
  apply(s, 0, { type: "offer", to: 2, give: [5], request: 150 });
  apply(s, 2, { type: "accept", id: s.offers[0].id });
  apply(s, 0, { type: "settle" });
  assert.equal(s.players[0].cash, 70);
  assert.equal(s.players[1].cash, 1580);
});
test("Bank auctions every returned asset before new turn", () => {
  const s = game();
  s.phase = "debt";
  s.debt = { player: 0, recipient: null, amount: 200 };
  s.players[0].cash = 0;
  s.assets[1].owner = s.assets[3].owner = 0;
  apply(s, 0, { type: "surrender" });
  for (const index of [1, 3]) {
    assert.equal(s.auction.index, index);
    apply(s, 1, { type: "bid", amount: 10 });
    apply(s, 2, { type: "pass" });
    assert.equal(s.assets[index].owner, 1);
  }
  assert.equal(s.turn, 1);
  assert.equal(s.phase, "roll");
});
test("Three doubles, bail on third failure and no extra turn after release", () => {
  const s = game();
  s.doubles = 2;
  apply(s, 0, { type: "roll" }, () => 0);
  assert.equal(s.players[0].jail, true);
  assert.equal(s.doubles, 0);
  s.phase = "roll";
  s.players[0].jailTurns = 2;
  s.players[0].cash = 1;
  s.assets[5].owner = 0;
  apply(s, 0, { type: "roll" }, Math.random, [1, 2]);
  assert.equal(s.phase, "debt");
  assert.equal(s.players[0].pos, 10);
  apply(s, 0, { type: "mortgage", index: 5 });
  apply(s, 0, { type: "settle" });
  assert.equal(s.players[0].pos, 13);
  assert.equal(s.players[0].cash, 51);
});
test("20 bot games for 2 to 6 players: finite balances, ownership and legal actions", () => {
  for (let i = 1; i <= 20; i++) {
    const names = [..."ABCDEF"].slice(0, 2 + (i % 5));
    const s = createGame(
        names,
        "city",
        names.map(() => true),
      ),
      rng = seeded(i);
    for (let n = 0; n < 1500 && s.phase !== "finished"; n++) {
      const id = s.auction?.actor ?? s.turn;
      const a = botAction(s, id);
      assert.ok(a);
      apply(s, id, a, rng);
      assert.ok(
        s.players.every((p) => Number.isSafeInteger(p.cash) && p.cash >= 0),
      );
      assert.ok(
        s.assets.every((a) => a?.owner == null || !s.players[a.owner].bankrupt),
      );
    }
  }
});
test(
  "Two clients receive the same throw. Extra roll rejected. Resume retains seat.",
  { timeout: 15000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: { ...process.env, NODE_ENV: "production", PORT: "0" },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    async function connect() {
      const ws = new WebSocket("ws://127.0.0.1:" + port);
      t.after(() => ws.terminate());
      const queue = [],
        waiting = [];
      ws.on("message", (raw) => {
        const data = JSON.parse(raw);
        if (waiting.length) waiting.shift()(data);
        else queue.push(data);
      });
      await once(ws, "open");
      return {
        send: (data) => ws.send(JSON.stringify(data)),
        next: () =>
          queue.length
            ? Promise.resolve(queue.shift())
            : new Promise((resolve) => waiting.push(resolve)),
        ws,
      };
    }
    const a = await connect(),
      b = await connect();
    a.send({ type: "create", name: "A" });
    const session = await a.next();
    await a.next();
    b.send({ type: "join", name: "B", code: session.code });
    await b.next();
    await b.next();
    await a.next();
    b.send({ type: "ready", ready: true });
    await a.next();
    await b.next();
    a.send({ type: "start" });
    await a.next();
    await b.next();
    a.send({
      type: "action",
      action: {
        type: "roll",
        dice: [8, 8],
        gesture: { x: 0.5, z: 0.25, vx: 5, vz: 3, shake: 0.7 },
      },
    });
    const roll = await a.next();
    assert.equal(roll.rolling.type, "DICE_ROLLED");
    assert.ok(roll.rolling.impacts.some((hit) => hit.kind === "floor"));
    assert.equal(roll.rolling.frames[0][0][0], -0.41);
    assert.equal(roll.rolling.frames[0][0][2], 0.25);
    assert.deepEqual(roll.rolling, (await b.next()).rolling);
    a.send({ type: "action", action: { type: "roll" } });
    assert.equal((await a.next()).type, "error");
    const result = await a.next();
    assert.deepEqual(
      result.game.dice,
      roll.rolling.frames.at(-1).map(readPips),
    );
    assert.deepEqual(result.game, (await b.next()).game);
    a.ws.close();
    await b.next();
    const resumed = await connect();
    resumed.send({ ...session, type: "resume" });
    await resumed.next();
    const state = await resumed.next();
    assert.equal(state.seat, 0);
    assert.deepEqual(state.game, result.game);
  },
);
test(
  "Offline player: only the host skips the wait, timeout replaces, return restores control",
  // A double gives the bot a second turn, with all its pauses.
  { timeout: 60000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: "0",
        TAKEOVER_MS: "1500",
      },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    async function connect(hello) {
      const ws = new WebSocket("ws://127.0.0.1:" + port);
      t.after(() => ws.terminate());
      const seen = [];
      ws.on("message", (raw) => seen.push(JSON.parse(raw)));
      await once(ws, "open");
      const c = {
        ws,
        send: (m) => ws.send(JSON.stringify(m)),
        async until(ok) {
          for (;;) {
            while (seen.length) {
              const m = seen.shift();
              if (ok(m)) return m;
            }
            await once(ws, "message");
          }
        },
      };
      c.send(hello);
      c.session = await c.until((m) => m.type === "session");
      return c;
    }
    const bot = (id, value) => (m) => m.game?.players[id].bot === value;
    const host = await connect({ type: "create", name: "A" });
    const { code } = host.session;
    const b = await connect({ type: "join", name: "B", code });
    const c = await connect({ type: "join", name: "C", code });
    b.send({ type: "ready", ready: true });
    c.send({ type: "ready", ready: true });
    await host.until((m) => m.people?.filter((p) => p.ready).length === 2);
    host.send({ type: "start" });
    await c.until((m) => m.game);

    host.send({ type: "replace", seat: 1 });
    await host.until((m) => m.type === "error");

    b.ws.close();
    await host.until((m) => m.people?.[1].online === false);
    c.send({ type: "replace", seat: 1 });
    await c.until((m) => m.type === "error");
    const asked = Date.now();
    host.send({ type: "replace", seat: 1 });
    await host.until(bot(1, true));
    assert.ok(Date.now() - asked < 1000);
    const b2 = await connect({ ...b.session, type: "resume" });
    await host.until(bot(1, false));

    // The host leaves mid-roll on their own turn: the roll must still resolve.
    host.send({ type: "action", action: { type: "roll" } });
    await c.until((m) => m.rolling);
    host.ws.close();
    await c.until(bot(0, true));
    const played = await c.until((m) => m.game?.turn === 1);
    assert.equal(played.rolling, null);
    const host2 = await connect({ ...host.session, type: "resume" });
    await c.until(bot(0, false));

    // B is online but does not move: replaceable by the host only after the wait.
    host2.send({ type: "replace", seat: 1 });
    await host2.until((m) => m.type === "error");
    await host2.until((m) => m.idle === 1);
    c.send({ type: "replace", seat: 1 });
    await c.until((m) => m.type === "error");
    host2.send({ type: "replace", seat: 1 });
    await b2.until(bot(1, true));
    b2.send({ type: "return" });
    const back = await b2.until(bot(1, false));
    assert.equal(back.idle, null);
  },
);
test(
  "Lobby: host adds bots, people take their places, six seats at most",
  { timeout: 15000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: { ...process.env, NODE_ENV: "production", PORT: "0" },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    async function connect(hello) {
      const ws = new WebSocket("ws://127.0.0.1:" + port);
      t.after(() => ws.terminate());
      const seen = [];
      ws.on("message", (raw) => seen.push(JSON.parse(raw)));
      await once(ws, "open");
      const c = {
        send: (m) => ws.send(JSON.stringify(m)),
        async until(ok) {
          for (;;) {
            while (seen.length) {
              const m = seen.shift();
              if (ok(m)) return m;
            }
            await once(ws, "message");
          }
        },
      };
      c.send(hello);
      return c;
    }
    const failed = (m) => m.type === "error";
    const host = await connect({ type: "create", name: "A" });
    const { code } = await host.until((m) => m.type === "session");
    host.send({ type: "start" });
    await host.until(failed);
    host.send({ type: "bots", count: 99 });
    assert.equal((await host.until((m) => m.bots)).bots, 5);
    const b = await connect({ type: "join", name: "B", code });
    assert.equal((await host.until((m) => m.people?.length === 2)).bots, 4);
    b.send({ type: "bots", count: 0 });
    await b.until(failed);
    const guests = [b];
    for (const name of ["C", "D", "E", "F"])
      guests.push(await connect({ type: "join", name, code }));
    assert.equal((await host.until((m) => m.people?.length === 6)).bots, 0);
    host.send({ type: "start" });
    await host.until(failed);
    guests.forEach((c) => c.send({ type: "ready", ready: true }));
    await host.until((m) => m.people?.filter((p) => p.ready).length === 5);
    await (await connect({ type: "join", name: "G", code })).until(failed);
    host.send({ type: "start" });
    const { game } = await host.until((m) => m.game);
    assert.equal(game.players.length, 6);
    assert.ok(game.players.every((p) => !p.bot));

    const quick = await connect({ type: "create", demo: true, bots: 5 });
    const solo = (await quick.until((m) => m.game)).game;
    assert.deepEqual(
      solo.players.map((p) => p.bot),
      [false, true, true, true, true, true],
    );
    assert.equal(new Set(solo.players.map((p) => p.color)).size, 6);
  },
);
test(
  "Tables: public list, figurines, kick, host leaving, a bot for the one who left",
  { timeout: 15000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: { ...process.env, NODE_ENV: "production", PORT: "0" },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    async function connect(hello) {
      const ws = new WebSocket("ws://127.0.0.1:" + port);
      t.after(() => ws.terminate());
      const seen = [];
      ws.on("message", (raw) => seen.push(JSON.parse(raw)));
      await once(ws, "open");
      const c = {
        ws,
        send: (m) => ws.send(JSON.stringify(m)),
        async until(ok) {
          for (;;) {
            while (seen.length) {
              const m = seen.shift();
              if (ok(m)) return m;
            }
            await once(ws, "message");
          }
        },
      };
      c.send(hello);
      return c;
    }
    const failed = (m) => m.type === "error",
      left = (m) => m.type === "left",
      size = (n) => (m) => m.people?.length === n;
    const guest = await connect({ type: "lobby" });
    assert.deepEqual((await guest.until((m) => m.rooms)).rooms, []);
    const a = await connect({ type: "create", name: "A", piece: 3 });
    const { code } = await a.until((m) => m.type === "session");
    a.send({ type: "open", open: true });
    const [table] = (await guest.until((m) => m.rooms?.length)).rooms;
    assert.deepEqual([table.code, table.host], [code, "A"]);

    // The figurine is taken, so the newcomer gets a free one and may change it.
    guest.send({ type: "join", name: "B", piece: 3, code });
    const joined = await guest.until(size(2));
    assert.notEqual(joined.people[1].piece, 3);
    guest.send({ type: "piece", piece: 3 });
    await guest.until(failed);
    guest.send({ type: "piece", piece: 7 });
    await a.until((m) => m.people?.[1]?.piece === 7);
    guest.send({ type: "kick", seat: 0 });
    await guest.until(failed);

    const c = await connect({ type: "join", name: "C", code });
    const { token } = await c.until((m) => m.type === "session");
    a.send({ type: "kick", seat: 2 });
    assert.ok((await c.until(left)).message);
    c.send({ type: "resume", code, token });
    await c.until(failed);
    c.send({ type: "join", name: "C", code });
    await c.until(size(3));

    for (const x of [guest, c]) x.send({ type: "ready", ready: true });
    await a.until((m) => m.people?.filter((p) => p.ready).length === 2);
    a.send({ type: "start" });
    const { game } = await c.until((m) => m.game);
    assert.equal(game.players[1].piece, 7);
    assert.equal(game.phase, "order");
    c.send({ type: "again" });
    await c.until(failed);

    // A guest leaves: a bot plays on for them.
    guest.send({ type: "leave" });
    await guest.until(left);
    const on = await c.until((m) => m.game?.players[1].bot);
    assert.equal(on.host, 0);
    // The host leaves: the table is gone for everybody.
    a.send({ type: "leave" });
    await a.until(left);
    assert.match((await c.until(left)).message, /Хозяин закрыл стол/);
    c.send({ type: "join", name: "C", code });
    assert.match((await c.until(failed)).message, /не найдена/);

    // The same before the game.
    a.send({ type: "create", name: "A" });
    const next = await a.until((m) => m.type === "session");
    c.send({ type: "join", name: "C", code: next.code });
    await c.until(size(2));
    a.send({ type: "leave" });
    await c.until(left);
  },
);
test("A save survives the round trip at any moment and a broken one is refused", () => {
  const phases = new Set();
  let last;
  for (let i = 1; i <= 12; i++) {
    const s = createGame(["A", "B", "C", "D"], "coast", [1, 1, 1, 1]),
      rng = seeded(i * 7);
    const room = {
      id: "party-" + i,
      code: "123456",
      seats: [{ key: fingerprint("a") }, { key: null }],
      game: s,
    };
    for (let n = 0; n < 1500 && s.phase !== "finished"; n++) {
      const id = s.auction?.actor ?? s.turn;
      apply(s, id, botAction(s, id), rng);
      if (s.phase === "finished") break;
      phases.add(s.phase);
      const file = JSON.stringify(pack(room)),
        { game } = unpack(JSON.parse(file));
      for (const k of ["assets", "turn", "phase", "round", "auction", "log"])
        assert.deepEqual(game[k], s[k], k);
      assert.deepEqual(game.debt, s.debt && { jailMove: undefined, ...s.debt });
      assert.deepEqual(
        game.players.map((p) => [p.cash, p.pos, p.jail, p.passes, p.bankrupt]),
        s.players.map((p) => [p.cash, p.pos, p.jail, p.passes, p.bankrupt]),
      );
      assert.deepEqual(game.decks.chance.toSorted(), s.decks.chance.toSorted());
      last = file;
    }
  }
  assert.deepEqual([...phases].sort(), [
    "auction",
    "buy",
    "debt",
    "end",
    "roll",
  ]);
  const broken = [
    (s) => (s.game.players[0].cash = -5),
    (s) => (s.game.players[0].cash = "1e9"),
    (s) => (s.game.players[1].pos = 40),
    (s) => (s.game.players[1].piece = s.game.players[0].piece),
    (s) => s.game.assets.pop(),
    (s) => (s.game.assets[1].owner = 9),
    (s) => (s.game.assets[5].buildings = 3),
    (s) => (s.game.phase = "auction") && (s.game.auction = null),
    (s) => (s.game.phase = "debt") && (s.game.debt = {}),
    (s) => (s.game.phase = "finished"),
    (s) => (s.game.turn = 7),
    (s) => (s.game.edition = "constructor"),
    (s) => (s.game.decks.chance = [99]),
    (s) => (s.seats = []),
    (s) => delete s.game,
  ];
  for (const spoil of broken) {
    const save = JSON.parse(last);
    spoil(save);
    assert.throws(() => unpack(save), /повреждён/, String(spoil));
  }
  for (const junk of [null, 5, [], {}]) assert.throws(() => unpack(junk));
});
test(
  "Two clients: a saved game goes on after a server restart, everybody on their place",
  { timeout: 30000 },
  async (t) => {
    async function serve() {
      const child = spawn(process.execPath, ["server.js"], {
        env: { ...process.env, NODE_ENV: "production", PORT: "0" },
        windowsHide: true,
      });
      t.after(() => child.kill());
      const [line] = await once(child.stdout, "data");
      const port = line.toString().match(/localhost:(\d+)/)[1];
      async function connect(hello) {
        const ws = new WebSocket("ws://127.0.0.1:" + port);
        t.after(() => ws.terminate());
        const seen = [];
        ws.on("message", (raw) => seen.push(JSON.parse(raw)));
        await once(ws, "open");
        const c = {
          ws,
          send: (m) => ws.send(JSON.stringify(m)),
          async until(ok) {
            for (;;) {
              while (seen.length) {
                const m = seen.shift();
                if (ok(m)) return m;
              }
              await once(ws, "message");
            }
          },
        };
        c.send(hello);
        return c;
      }
      return { child, connect };
    }
    const session = (m) => m.type === "session",
      failed = (m) => m.type === "error",
      ids = [1, 2, 3].map(() => crypto.randomUUID());
    let { child, connect } = await serve();
    let a = await connect({ type: "create", name: "A", player: ids[0] });
    const { code, token } = await a.until(session);
    assert.equal(token, ids[0]);
    // A second tab of the same browser is another person.
    const twin = await connect({ type: "join", code, player: ids[0] });
    assert.notEqual((await twin.until(session)).token, ids[0]);
    twin.send({ type: "leave" });
    await twin.until((m) => m.type === "left");
    let b = await connect({ type: "join", name: "B", code, player: ids[1] });
    let c = await connect({ type: "join", name: "C", code, player: ids[2] });
    for (const x of [b, c]) x.send({ type: "ready", ready: true });
    await a.until((m) => m.people?.filter((p) => p.ready).length === 2);
    a.send({ type: "start" });
    // Everybody throws for the first move, before that there is nothing to save.
    for (const x of [a, b, c])
      x.ws.on("message", (raw) => {
        const { game: s, rolling, seat } = JSON.parse(raw);
        if (s?.phase === "order" && !rolling && s.turn === seat)
          x.send({ type: "action", action: { type: "roll" } });
      });
    const { save, game } = await a.until((m) => m.save);
    assert.deepEqual([game.phase, game.turn], ["roll", game.first]);
    assert.equal(save.game.first, game.first);
    const seen = await b.until((m) => m.game?.revision === game.revision);
    assert.equal(seen.save, undefined);
    assert.ok(!ids.some((id) => JSON.stringify(save).includes(id)));

    // The browser is closed and opened again while the game goes on.
    b.ws.close();
    b = await connect({ type: "lobby", player: ids[1] });
    const [going] = (await b.until((m) => m.mine?.length)).mine;
    assert.deepEqual([going.code, going.playing], [code, true]);
    b.send({ type: "join", code, player: ids[1] });
    assert.equal((await b.until((m) => m.game)).seat, 1);

    const gone = once(child, "exit");
    child.kill();
    await gone;
    ({ child, connect } = await serve());
    b = await connect({ type: "lobby", player: ids[1] });
    a = await connect({ type: "restore", save: { ...save, seats: 1 } });
    await a.until(failed);
    a.send({ type: "restore", save, player: ids[0] });
    const lobby = await a.until((m) => m.saved);
    assert.deepEqual([lobby.code, lobby.seat, lobby.host], [code, 0, 0]);
    assert.equal(lobby.saved.players[0].cash, save.game.players[0].cash);
    // The others are called back, a stranger takes what is free.
    assert.equal((await b.until((m) => m.mine?.length)).mine[0].code, code);
    const x = await connect({ type: "join", name: "X", code });
    assert.equal((await x.until((m) => m.saved)).seat, 1);
    b.send({ type: "join", name: "B", code, player: ids[1] });
    assert.equal((await b.until((m) => m.saved)).seat, 1);
    assert.equal((await x.until((m) => m.seat === 2)).seat, 2);

    // Only the host moves other people.
    x.send({ type: "seat", from: 1, to: 2 });
    await x.until(failed);
    a.send({ type: "seat", from: 2, to: 1 });
    await b.until((m) => m.seat === 2);
    a.send({ type: "seat", from: 1, to: 0 });
    const moved = await a.until((m) => m.seat === 1);
    assert.deepEqual([moved.host, moved.people[0].name], [1, "X"]);
    a.send({ type: "seat", from: 1, to: 0 });
    await a.until((m) => m.seat === 0);
    a.send({ type: "seat", from: 2, to: 1 });
    await b.until((m) => m.seat === 1);
    // The place was given to X, but C is still known by the id.
    a.send({ type: "kick", seat: 2 });
    await x.until((m) => m.type === "left");
    a.send({ type: "start" });
    await a.until(failed);
    b.send({ type: "ready", ready: true });
    await a.until((m) => m.people?.[1].ready);
    a.send({ type: "start" });
    const on = await b.until((m) => m.game);
    assert.deepEqual(
      on.game.players.map((p) => [p.name, p.bot, p.cash]),
      save.game.players.map((p, i) => [p.name, i === 2, p.cash]),
    );
    assert.deepEqual(on.game.assets, save.game.assets);
    a.send({ type: "leave" });
    await a.until((m) => m.type === "left");
    assert.ok((await b.until((m) => m.type === "left")).message);
  },
);
test("Counteroffer is atomic, cancel only by sender, stale response rejected", () => {
  const s = game();
  s.assets[6].owner = 0;
  apply(s, 0, { type: "offer", to: 1, give: [6], request: 150 });
  assert.throws(() => apply(s, 1, { type: "cancel", id: 1 }));
  assert.throws(() =>
    apply(s, 1, { type: "offer", replyTo: 1, to: 0, take: [6], cash: 9000 }),
  );
  assert.equal(s.offers[0].id, 1);
  apply(s, 1, { type: "offer", replyTo: 1, to: 0, take: [6], cash: 125 });
  assert.equal(s.offers.length, 1);
  assert.throws(() => apply(s, 1, { type: "accept", id: 1 }));
  apply(s, 0, { type: "accept", id: 2 });
  assert.equal(s.players[0].cash, 1625);
  assert.equal(s.assets[6].owner, 1);
});
test("Distinct decks, no replacement within a cycle and exactly one start award", () => {
  const s = game();
  const rng = seeded(55);
  for (let i = 15; i >= 0; i--) {
    s.phase = "roll";
    s.debt = null;
    Object.assign(s.players[0], { pos: 14, jail: false, cash: 5000 });
    apply(s, 0, { type: "roll" }, rng, [1, 2]);
    assert.equal(s.decks.chest.length, i);
    assert.equal(s.decks.chance.length, 0);
  }
  // The deck comes back without the pass that is still in the player's hands.
  assert.deepEqual(s.players[0].passes, [23]);
  Object.assign(s.players[0], { pos: 14, jail: false, cash: 5000 });
  s.phase = "roll";
  s.debt = null;
  apply(s, 0, { type: "roll" }, rng, [1, 2]);
  assert.equal(s.decks.chest.length, 14);
  assert.ok(!s.decks.chest.includes(23));
  s.decks.chance = [2];
  s.phase = "roll";
  s.debt = null;
  Object.assign(s.players[0], { pos: 4, jail: false, cash: 5000 });
  const cash = s.players[0].cash;
  apply(s, 0, { type: "roll" }, rng, [1, 2]);
  assert.equal(s.players[0].cash, cash + 200);
  assert.equal(s.players[0].pos, 0);
});
test("Board data, station and utility rates, group rent and construction", () => {
  const s = game();
  for (const [kind, count] of Object.entries({
    property: 22,
    station: 4,
    utility: 2,
    chance: 3,
    chest: 3,
    tax: 2,
  }))
    assert.equal(board.filter((b) => b.type === kind).length, count);
  for (const i of [1, 3, 5, 15, 12, 28]) s.assets[i].owner = 0;
  assert.equal(rent(s, 5), 50);
  assert.equal(rent(s, 12, 8), 80);
  apply(s, 0, { type: "mortgage", index: 3 });
  assert.equal(rent(s, 1), 4);
  apply(s, 0, { type: "unmortgage", index: 3 });
  apply(s, 0, { type: "build", index: 1 });
  assert.ok(rent(s, 1) > 4);
});
import {
  bindDice,
  matchFaces,
  releaseGesture,
  sampleGesture,
} from "./src/throw.js";
import { throwInput } from "./physics.js";

test("Legacy replay preserves all six reported faces and moves both bodies", () => {
  const rng = seeded(9128);
  for (let v = 1; v <= 6; v++) {
    const values = [v, 7 - v],
      event = matchFaces(simulate(rng), values);
    assert.deepEqual(event.frames.at(-1).map(readPips), values);
    event.frames[0].forEach((row, i) =>
      assert.notDeepEqual(row, event.frames[9][i]),
    );
  }
});
test("Dragging both dice blocks camera, changes pose, releases once, and cancels safely", (t) => {
  const target = new EventTarget();
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    setPointerCapture(id) {
      this.id = id;
    },
    releasePointerCapture() {
      this.id = null;
    },
    hasPointerCapture(id) {
      return this.id === id;
    },
  });
  const inputs = [],
    locks = [];
  const live = {
    current: {
      canRoll: true,
      game: {},
      onThrow: (data) => inputs.push(data),
      setGrabbing: () => {},
    },
  };
  const controller = bindDice(
    canvas,
    live,
    (e) => [e.x, e.z],
    (v) => locks.push(v),
    target,
  );
  const event = (type, x, z) =>
    canvas.dispatchEvent(
      Object.assign(new Event(type), { pointerId: 5, x, z, button: 0 }),
    );
  t.after(() => controller.dispose());
  const idle = controller.draw(0);
  event("pointerdown", -0.8, 0);
  event("pointermove", 1, 0.5);
  event("pointermove", -0.7, 0);
  const held = controller.draw(performance.now());
  assert.ok(held.every((p, i) => p[1] > idle[i][1]));
  event("pointercancel", -0.7, 0);
  assert.equal(inputs.length, 0);
  event("pointerdown", 0, 0);
  event("pointermove", 1, 0.2);
  event("pointerup", 1, 0.2);
  event("pointerup", 1, 0.2);
  assert.equal(inputs.length, 1);
  assert.ok(inputs[0].vx > 0 && inputs[0].shake > 0);
  assert.deepEqual(locks, [true, false, true, false]);
  live.current.canRoll = false;
  // The pair does not hang in the air while the server is thinking.
  let start = performance.now(),
    last = controller.draw(start);
  for (let i = 0; i < 25; i++) {
    const next = controller.draw((start += 16));
    next.forEach((row, k) => {
      const way = Math.hypot(...[0, 1, 2].map((n) => row[n] - last[k][n]));
      assert.ok(way > 0.001 && way < 0.6, "step " + i + ": " + way);
      assert.ok(row[1] >= field.size / 2 && Math.abs(row[0]) < field.half);
    });
    last = next;
  }
  const r = simulate(seeded(96), inputs[0]);
  live.current.rolling = { ...r, id: 1 };
  // The real flight takes over without a jump.
  controller
    .draw(start)
    .forEach((row, k) => assert.ok(Math.abs(row[0] - last[k][0]) < 0.01));
  controller.draw(start);
  const mid = controller.draw(start + 340);
  const end = controller.draw(start + r.duration + 100);
  assert.deepEqual(end.map(readPips), r.values);
  assert.ok(mid.every((row, i) => Math.abs(row[1] - end[i][1]) > 0.01));
  event("pointerdown", 1, 1);
  event("pointermove", 0, 0);
  event("pointerup", 0, 0);
  assert.equal(inputs.length, 1);
});
test("Tap-to-hold consumes the camera gesture, ignores a second finger and survives the first capture loss", () => {
  const target = new EventTarget();
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    setPointerCapture(id) {
      this.id = id;
    },
    hasPointerCapture(id) {
      return this.id === id;
    },
    releasePointerCapture() {
      this.id = null;
    },
  });
  let cameraStarts = 0,
    throws = 0,
    blocked = 0;
  const live = {
    current: {
      canRoll: true,
      game: {},
      onThrow() {
        throws++;
      },
      setGrabbing() {},
      onUnavailable() {
        blocked++;
      },
    },
  };
  const controller = bindDice(
    canvas,
    live,
    (e) => (e.x === 99 ? null : [e.x, 0]),
    () => {},
    target,
  );
  canvas.addEventListener("pointerdown", () => cameraStarts++);
  const send = (type, x, id = 1) =>
    canvas.dispatchEvent(
      Object.assign(new Event(type), { pointerId: id, button: 0, x }),
    );
  send("pointerdown", 0);
  send("pointerup", 0);
  send("lostpointercapture", 0);
  assert.ok(controller.held);
  send("pointermove", 1);
  send("pointerdown", 1);
  send("pointerdown", 2, 2);
  send("pointerup", 2, 2);
  assert.equal(throws, 0);
  send("pointerup", 1);
  assert.equal(throws, 1);
  assert.equal(cameraStarts, 0);
  live.current.canRoll = false;
  send("pointerdown", 0);
  assert.equal(blocked, 1);
  send("pointerdown", 99);
  assert.equal(cameraStarts, 1);
  controller.dispose();
});
test("Shake and flick influence velocity and spin, server bounds excessive inputs", () => {
  const hand = { x: 0, z: 0, time: 0, turn: 0, shake: 0, vx: 0, vz: 0 };
  for (let i = 1; i <= 9; i++)
    sampleGesture(hand, [i % 2 ? 0.9 : -0.9, 0.2], i * 32);
  const input = releaseGesture(hand, 290);
  assert.ok(input.shake > 0.6 && input.vx > 0);
  const right = simulate(seeded(997), input);
  const left = simulate(seeded(997), { ...input, vx: -input.vx });
  assert.ok(right.frames[1][0][0] > left.frames[1][0][0]);
  assert.equal(throwInput({ x: NaN }), null);
  const safe = throwInput({ x: 90, z: -100, vx: 80, vz: -900, shake: 12 });
  assert.ok(
    safe.x <= field.reach &&
      safe.z >= -field.reach &&
      Math.hypot(safe.vx, safe.vz) < 18.01 &&
      safe.shake === 1,
  );
});

import { palettes, resolve, pairs, contrast } from "./src/theme.js";
import { readFileSync } from "node:fs";
test("Every palette keeps text readable in both themes, bad settings fall back", () => {
  for (const palette in palettes)
    for (const mode of ["dark", "light"]) {
      const t = resolve({ palette, mode });
      for (const [a, b] of pairs)
        assert.ok(contrast(t[a], t[b]) >= 4.5, [palette, mode, a, b].join(" "));
    }
  assert.equal(
    resolve({ palette: "constructor", mode: 5 }).palette,
    "midnight",
  );
  assert.equal(resolve({ mode: "auto" }, false).mode, "light");
});
const table = (name) =>
  readFileSync("balance/" + name + ".csv", "utf8")
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(";").map((v) => v.replace(/^"|"$/g, "")));
test("The game uses the numbers and texts from the balance tables", () => {
  const { cells, cards, districts } = edition(),
    lots = table("nedvizhimost");
  assert.equal(lots.length, board.filter((b) => b.price).length);
  for (const row of lots) {
    const b = cells[row[0]],
      n = (k) => Number(row[k]);
    assert.deepEqual([b.name, b.price], [row[1], n(4)]);
    assert.deepEqual(
      [b.price / 2, releaseCost(b.i), mortgageFee(b.i)],
      [n(13), n(14), n(15)],
    );
    if (b.type !== "property") continue;
    assert.deepEqual([districts[b.group].name, b.house], [row[3], n(5)]);
    assert.deepEqual(b.rent, [6, 8, 9, 10, 11, 12].map(n), b.name);
    assert.equal(b.rent[0] * 2, n(7));
  }
  const rows = table("kartochki");
  assert.equal(rows.length, cards.length);
  for (const [k, type] of [
    ["Сюрприз", "chance"],
    ["Письмо", "chest"],
  ])
    assert.deepEqual(
      rows.filter((r) => r[0] === k).map((r) => Number(r[2])),
      decks[type],
    );
  for (const [, , id, title, text, effect] of rows) {
    const c = cards[id];
    assert.equal(c.title, title.replace(/ \(\d\/\d\)$/, ""));
    assert.equal(c.text, text);
    if (c.cash || c.each)
      assert.equal(parseInt(effect), c.cash ?? c.each, title);
    if (c.house)
      assert.deepEqual(effect.match(/\d+/g).map(Number), [c.house, c.hotel]);
    if (c.to != null) assert.ok(effect.includes("(" + c.to + ")"), title);
  }
});
test("Cards: nearest cells, three back, payments to everyone, repairs", () => {
  // Player 0 steps from "from" by 1 + 2 onto a card cell and draws the card.
  const draw = (from, id, prepare = () => {}) => {
    const s = game();
    s.players[0].pos = from;
    s.decks[board[from + 3].type] = [id];
    prepare(s);
    return apply(s, 0, { type: "roll" }, () => 0.5, [1, 2]);
  };
  const cash = (s) => s.players.map((p) => p.cash);

  // Nearest means onward: from 36 the way leads over the start.
  let s = draw(33, 11);
  assert.deepEqual([s.players[0].pos, s.phase], [5, "buy"]);
  assert.equal(s.players[0].cash, 1700);
  s = draw(19, 12, (s) => (s.assets[25].owner = s.assets[5].owner = 1));
  assert.deepEqual([s.players[0].pos, cash(s)], [25, [1400, 1600, 1500]]);
  // The utility card throws its own dice: 4 + 4 here, whatever the owner has.
  s = draw(19, 10, (s) => (s.assets[28].owner = 2));
  assert.deepEqual([s.players[0].pos, cash(s)], [28, [1420, 1500, 1580]]);
  assert.deepEqual(s.move.steps.at(-1).dice, [4, 4]);
  s = draw(
    19,
    10,
    (s) => (s.assets[28] = { ...s.assets[28], owner: 2, mortgaged: true }),
  );
  assert.deepEqual(cash(s), [1500, 1500, 1500]);

  // 36 → 33 is a letter: the second card is drawn at once.
  s = draw(33, 15, (s) => (s.decks.chest = [20]));
  assert.deepEqual(
    s.move.steps.map((x) => x.to),
    [36, 33, 0],
  );
  assert.deepEqual([s.players[0].pos, s.players[0].cash], [0, 1700]);
  assert.equal(draw(4, 15).players[0].cash, 1300);

  assert.deepEqual(cash(draw(4, 18)), [1400, 1550, 1550]);
  s = draw(14, 25, (s) => (s.players[1].cash = 4));
  assert.deepEqual(cash(s), [1514, 0, 1490]);
  const built = (s) => {
    s.assets[1] = { owner: 0, buildings: 5, mortgaged: false };
    s.assets[3] = { owner: 0, buildings: 4, mortgaged: false };
  };
  assert.equal(draw(4, 16, built).players[0].cash, 1500 - 100 - 4 * 25);
  assert.equal(draw(14, 1, built).players[0].cash, 1500 - 115 - 4 * 40);

  // A debt to everybody is shared, bankruptcy sends the property to auction.
  const poor = (s) => {
    s.players[0].cash = 60;
    s.assets[5].owner = 0;
  };
  s = draw(4, 18, poor);
  assert.equal(s.phase, "debt");
  apply(s, 0, { type: "mortgage", index: 5 });
  apply(s, 0, { type: "settle" });
  assert.deepEqual(cash(s), [60, 1550, 1550]);
  s = draw(4, 18, (s) => {
    s.players[0].cash = 60;
    s.assets[1] = { owner: 0, buildings: 0, mortgaged: true };
  });
  apply(s, 0, { type: "surrender" });
  assert.deepEqual(cash(s), [0, 1530, 1530]);
  assert.equal(s.auction.index, 1);
});
test("A jail pass is kept, sold in a trade, used once and inherited", () => {
  const s = game();
  s.players[0].pos = 4;
  s.decks.chance = [14];
  apply(s, 0, { type: "roll" }, () => 0, [1, 2]);
  assert.deepEqual(s.players[0].passes, [14]);
  assert.throws(() => apply(s, 0, { type: "pardon" }));
  for (const givePasses of [2, -1, 0.5, "1"])
    assert.throws(() => apply(s, 0, { type: "offer", to: 1, givePasses }));
  apply(s, 0, { type: "offer", to: 1, givePasses: 1, request: 40 });
  apply(s, 1, { type: "accept", id: s.offers[0].id });
  assert.deepEqual(
    s.players.map((p) => [p.cash, p.passes.length]),
    [
      [1540, 0],
      [1460, 1],
      [1500, 0],
    ],
  );
  apply(s, 0, { type: "end" });
  Object.assign(s.players[1], { pos: 10, jail: true, bot: true });
  assert.deepEqual(botAction(s, 1), { type: "pardon" });
  apply(s, 1, { type: "pardon" });
  assert.deepEqual([s.players[1].jail, s.players[1].passes], [false, []]);
  assert.equal(s.players[1].cash, 1460);
  assert.throws(() => apply(s, 1, { type: "pardon" }));

  s.players[1].passes = [23];
  s.players[1].cash = 0;
  s.phase = "debt";
  s.debt = { player: 1, amount: 90, recipient: 2 };
  apply(s, 1, { type: "surrender" });
  assert.deepEqual(s.players[2].passes, [23]);
});
test("Every game event has its own animation", async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: "custom",
  });
  try {
    const { effects } = await vite.ssrLoadModule("/src/Stage.jsx");
    const { changes, legAt } = await vite.ssrLoadModule("/src/events.js");
    const source = readFileSync("src/events.js", "utf8");
    const kinds = new Set([
      ...edition().cards.map((c) => c.icon),
      ...[...source.matchAll(/add\(\s*"(\w+)"/g)].map((m) => m[1]),
      ...[...source.matchAll(/kind = "(\w+)"/g)].map((m) => m[1]),
      ...board.filter((b) => !b.price).map((b) => b.type),
    ]);
    for (const kind of ["chance", "chest"]) kinds.delete(kind);
    assert.ok(kinds.size > 20);
    for (const kind of kinds) assert.ok(effects[kind], kind);
    // Play whole games: each step must yield known events and exact cash changes.
    const rng = seeded(7);
    const s = createGame(["A", "B", "C"], "city", [true, true, true]);
    for (let n = 0; n < 600 && s.phase !== "finished"; n++) {
      const prev = structuredClone(s);
      const id = s.auction?.actor ?? s.turn;
      apply(s, id, botAction(s, id), rng);
      const { events, cash, route } = changes(prev, s, 0);
      if (route) {
        const p = s.players[route.player];
        assert.equal(route.to, p.pos);
        assert.ok(events.every((e) => !/undefined|NaN/.test(e.body)));
        assert.equal(legAt(route, route.total).to, p.pos);
      }
      for (const e of events) assert.ok(effects[e.kind], e.kind);
      for (const c of cash)
        assert.equal(
          s.players[c.player].cash - prev.players[c.player].cash,
          c.amount,
        );
    }
  } finally {
    await vite.close();
  }
});
test("The shake picks the throw, but cannot favour a face", () => {
  const hand = { x: 0.4, z: 0.1, vx: 6, vz: -2, shake: 0.9, mix: 123456789 };
  const outcome = (mix) =>
    JSON.stringify(simulate(seeded(5), { ...hand, mix }).frames.at(-1));
  assert.equal(outcome(1000), outcome(1000));
  assert.notEqual(outcome(1000), outcome(1001));
  // Repeating one and the same gesture 600 times: chi-square, 5 degrees of freedom.
  const rng = seeded(4242),
    count = Array(7).fill(0);
  for (let n = 0; n < 600; n++)
    for (const v of simulate(rng, hand).values) count[v]++;
  const chi = count.slice(1).reduce((sum, c) => sum + (c - 200) ** 2 / 200, 0);
  assert.ok(chi < 20.5, "chi " + chi.toFixed(1) + " " + count.slice(1));
});

test("Prisoners stand inside the jail and visitors beside it", () => {
  for (const jailed of [true, false])
    for (let n = 1; n <= 6; n++) {
      const spots = Array.from({ length: n }, (_, k) => {
        const [x, z, size] = standing(10, k, n, 3, jailed);
        return { x, z, r: 0.345 * size };
      });
      spots.forEach((a, k) => {
        const off = Math.max(
          Math.abs(a.x - jailAt[0]),
          Math.abs(a.z - jailAt[1]),
        );
        if (jailed) assert.ok(off + a.r < yard / 2);
        else assert.ok(off - a.r > jailWide / 2);
        for (const b of spots.slice(k + 1))
          assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r - 0.01);
      });
    }
});

test("The policeman walks a player to the jail along the board", async () => {
  const { legAt, makeRoute } = await import("./src/events.js");
  const g = game();
  g.phase = "roll";
  g.turn = 0;
  g.players[0].pos = 27;
  const next = structuredClone(g);
  apply(next, 0, { type: "roll" }, Math.random, [1, 2]);
  const route = makeRoute(g, next, 0, false),
    leg = route.legs.at(-1);
  assert.deepEqual([leg.from, leg.to, leg.arrest], [30, 10, true]);
  const middle = legAt(route, leg.start + leg.duration / 2);
  assert.ok(middle.arrest && middle.fraction > 0.4 && middle.fraction < 0.6);
  assert.equal(legAt(route, route.total).to, 10);
  assert.equal(next.players[0].cash, g.players[0].cash);
});

test("A purchase shows everyone its card, bots wait until a walk is over", async () => {
  const { changes, makeRoute } = await import("./src/events.js");
  const s = createGame(["A", "B"], "city", [true, true]);
  apply(s, 0, { type: "roll" }, Math.random, [1, 2]);
  const before = structuredClone(s);
  apply(s, 0, { type: "buy" });
  for (const seat of [0, 1]) {
    const sale = changes(before, s, seat).events.find((e) => e.kind === "buy");
    assert.equal(sale.index, 3);
    assert.match(sale.deal, /^A покупает за 60/);
  }
  // The server knows only the new state and must get the same length of the walk.
  const known = { revision: before.revision - 1, players: before.players };
  assert.ok(makeRoute(known, before, 0).total > 1000);
});
