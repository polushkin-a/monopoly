// The version without a server: the table runs next to the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { randomInt, sha256 } from "./shared/random.js";
import { spawn } from "node:child_process";
import { once } from "node:events";
import http from "node:http";
import { alone, LocalSocket } from "./src/link.js";

test("the own SHA-256 agrees with Node.js", () => {
  for (const n of [0, 1, 36, 55, 56, 63, 64, 65, 119, 120, 500]) {
    const text = "яz".repeat(n).slice(0, n);
    assert.equal(sha256(text), createHash("sha256").update(text).digest("hex"));
  }
});
test("random numbers stay in their range", () => {
  const seen = new Set(Array.from({ length: 400 }, () => randomInt(3, 7)));
  assert.deepEqual([...seen].sort(), [3, 4, 5, 6]);
  assert.ok(randomInt(0x100000000) >= 0);
});
test("a game with bots goes on without a server", async () => {
  const ws = new LocalSocket(),
    inbox = [];
  let wake;
  ws.onmessage = (e) => (inbox.push(JSON.parse(e.data)), wake?.());
  const until = async (ok) => {
    for (;;) {
      const found = inbox.find(ok);
      if (found) return found;
      await new Promise((resolve) => (wake = resolve));
    }
  };
  await new Promise((resolve) => (ws.onopen = resolve));
  const say = (m) => ws.send(JSON.stringify(m));
  say({ type: "create", demo: true, bots: 2, edition: "world", name: "Я" });
  const start = await until((m) => m.type === "state");
  assert.equal(start.game.players.length, 3);
  assert.equal(start.edition, "world");
  assert.equal(start.game.phase, "order");
  // The bots throw for the first move by themselves, a tie is thrown again.
  let seen = 0;
  for (;;) {
    const m = await until(
      (m) =>
        m.game &&
        !m.rolling &&
        m.game.revision >= seen &&
        (m.save || m.game.turn === 0),
    );
    if (m.save) break;
    seen = m.game.revision + 1;
    say({ type: "action", action: { type: "roll" } });
  }
  const { save, game } = await until((m) => m.save);
  assert.ok(game.dice.every((d) => d >= 1 && d <= 6));
  say({ type: "leave" });
  await until((m) => m.type === "left");
  // The save continues the game, as after a reload of the page.
  // It may also come from the time of an edition that is gone.
  save.game.edition = "classic";
  say({ type: "restore", save, name: "Я" });
  const again = await until((m) => m.game?.log[0].startsWith("Партия продолж"));
  assert.equal(again.game.round, game.round);
  assert.equal(again.edition, "world");
  // Getting up closes the table together with its timers.
  inbox.length = 0;
  say({ type: "leave" });
  await until((m) => m.type === "left");
  ws.close();
});
test("only games nobody can join are played in the browser", () => {
  assert.ok(alone({ type: "create", demo: true }));
  assert.ok(!alone({ type: "create", open: true }));
  assert.ok(alone({ type: "restore", save: { seats: ["a"] } }));
  assert.ok(!alone({ type: "restore", save: { seats: ["a", null] } }));
  assert.ok(!alone({ type: "restore", save: null }));
  assert.ok(!alone({ type: "join" }));
});
test(
  "the server of the site has tables and sends browsers to the page",
  { timeout: 15000 },
  async (t) => {
    const child = spawn(process.execPath, ["server.js"], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        PORT: "0",
        SITE: "https://example.test/monopoly/",
      },
      windowsHide: true,
    });
    t.after(() => child.kill());
    const [line] = await once(child.stdout, "data");
    const port = line.toString().match(/localhost:(\d+)/)[1];
    const get = async (path) => {
      const [res] = await once(
        http.get({ host: "127.0.0.1", port, path }),
        "response",
      );
      res.resume();
      return res;
    };
    // A broken address must not stop the server.
    assert.equal((await get("//")).statusCode, 404);
    const res = await get("/?room=123456");
    assert.equal(res.statusCode, 302);
    assert.equal(
      res.headers.location,
      "https://example.test/monopoly/?room=123456",
    );
    const ws = new WebSocket("ws://127.0.0.1:" + port);
    await once(ws, "open");
    ws.send(JSON.stringify({ type: "create", name: "Я" }));
    // The page says "ping" at a table to keep a free server awake.
    ws.send(JSON.stringify({ type: "ping" }));
    ws.send(JSON.stringify({ type: "bots", count: 2 }));
    const inbox = [];
    ws.onmessage = (e) => inbox.push(JSON.parse(e.data));
    while (!inbox.some((m) => m.bots === 2)) await once(ws, "message");
    assert.ok(!inbox.some((m) => m.type === "error"));
    ws.close();
  },
);
