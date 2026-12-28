// The version without a server: the table runs next to the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { randomInt, sha256 } from "./shared/random.js";
import { LocalSocket } from "./src/link.js";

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
  say({ type: "create", demo: true, bots: 2, edition: "classic", name: "Я" });
  const start = await until((m) => m.type === "state");
  assert.equal(start.game.players.length, 3);
  assert.equal(start.edition, "classic");
  say({ type: "action", action: { type: "roll" } });
  await until((m) => m.rolling);
  const { save, game } = await until((m) => m.game?.lastRoll && !m.rolling);
  assert.ok(game.dice.every((d) => d >= 1 && d <= 6));
  say({ type: "leave" });
  await until((m) => m.type === "left");
  // The save continues the game, as after a reload of the page.
  say({ type: "restore", save, name: "Я" });
  const again = await until((m) => m.game?.log[0].startsWith("Партия продолж"));
  assert.equal(again.game.round, game.round);
  // Getting up closes the table together with its timers.
  inbox.length = 0;
  say({ type: "leave" });
  await until((m) => m.type === "left");
  ws.close();
});
