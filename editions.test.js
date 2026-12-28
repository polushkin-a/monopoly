// "npm run editions": checks every edition and lists everything that is wrong at once.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { build, cardOf, editions, files } from "./shared/editions.js";
import { maxPlayers, pieceCount } from "./shared/board.js";
import { cards, decks } from "./shared/cards.js";
import { simulate } from "./physics.js";
import { apply, createGame } from "./shared/engine.js";
import { changes } from "./src/events.js";
import city from "./shared/editions/city.js";
import { palettes } from "./src/theme.js";

const icons = new Set(
  [
    ...readFileSync("src/Stage.jsx", "utf8").matchAll(/^ {2}(\w+): \[\w+, "/gm),
  ].map((m) => m[1]),
);
// Fields city.js has only in some places.
const optional = [
  "note",
  "model",
  "art",
  "scene",
  "name",
  "about",
  "visit",
  "more",
];

export function problems(id, own) {
  const list = [],
    say = (ok, text) => ok || list.push(text);
  const plain = (v) => v && typeof v === "object" && !Array.isArray(v);
  // A misspelt name would silently leave everything as it is in city.js.
  (function known(part, base, path) {
    for (const k in part) {
      const at = path + k;
      if (!(k in base) && !(path && optional.includes(k)))
        list.push(at + ": в city.js такого поля нет");
      else if (plain(part[k]) && base[k]) known(part[k], base[k], at + ".");
    }
  })(own, city, "");
  if (list.length) return list;

  let e;
  try {
    e = build(id, own);
  } catch (error) {
    return ["Издание не собирается: " + error.message];
  }
  const text = (v, at) =>
    say(
      typeof v === "string" && v.trim() && !/[{}]|undefined|NaN/.test(v),
      at + ": нет текста или в нём осталась неизвестная {подстановка}",
    );
  const color = (v, at) =>
    say(/^#[0-9a-f]{6}$/i.test(v), at + ": нужен цвет вида #4cb6e0");
  const file = (dir, name, type, at) =>
    say(
      name && existsSync("public/" + dir + "/" + name + type),
      at + ": нет файла public/" + dir + "/" + name + type,
    );
  const art = (x, at) => file("art", x.art, ".webp", at + ".art");
  const model = (x, at) => file("models", x.model, ".glb", at + ".model");
  const count = (v, n, at) =>
    say(v.length === n, at + ": нужно " + n + ", сейчас " + v.length);

  for (const k of ["name", "subtitle"]) text(e[k], k);
  color(e.accent, "accent");
  if (e.ground !== null) color(e.ground, "ground");

  say(
    e.look.palette in palettes,
    "look.palette: в src/theme.js нет " + e.look.palette,
  );
  say(
    ["round", "flat"].includes(e.look.style),
    "look.style: round или flat, а не " + e.look.style,
  );

  if (Array.isArray(own.cells)) count(own.cells, 40, "cells");
  e.cells.forEach((c, i) => {
    const at = "cells." + i;
    text(c.name, at + ".name");
    art(c, at);
    if (c.model) model(c, at);
    if (i % 10 === 0) text(c.note, at + ".note");
    else say(!c.model, at + ".model: модель можно поставить только на угол");
  });
  count(e.districts, 8, "districts");
  for (const [part, group] of [
    ["districts", e.districts],
    ["kinds", e.kinds],
  ])
    for (const k in group) {
      color(group[k].color, part + "." + k + ".color");
      color(group[k].panel, part + "." + k + ".panel");
    }
  e.districts.forEach((d, i) => text(d.name, "districts." + i + ".name"));
  for (const k in city.kinds)
    for (const field in city.kinds[k])
      if (field === "units") {
        count(e.kinds[k].units, 2, "kinds." + k + ".units");
        e.kinds[k].units.forEach((u) => text(u, "kinds." + k + ".units"));
      } else text(e.kinds[k][field], "kinds." + k + "." + field);
  for (const k in city.phrases) text(e.phrases[k], "phrases." + k);

  count(e.pieces, pieceCount, "pieces");
  e.pieces.forEach((p, i) => {
    const at = "pieces." + i;
    text(p.name, at + ".name");
    color(p.color, at + ".color");
    if (p.model) model(p, at);
    art(p, at);
  });
  say(
    new Set(e.pieces.map((p) => p.color)).size === e.pieces.length,
    "pieces: цвета фишек должны быть разными",
  );
  model(e.officer, "officer");
  color(e.officer.color, "officer.color");
  say(
    new Set(e.bots).size >= maxPlayers - 1,
    "bots: нужно не меньше " + (maxPlayers - 1) + " разных имён",
  );
  e.bots.forEach((b, i) => text(b, "bots." + i));
  text(e.bank.name, "bank.name");
  art(e.bank, "bank");

  e.cards.forEach((c) => {
    const at = "cards." + c.key;
    text(c.title, at + ".title");
    text(c.text, at + ".text");
    say(icons.has(c.icon), at + ".icon: в src/Stage.jsx нет " + c.icon);
    if (c.art) art(c, at);
    else say(c.to != null || c.jail, at + ".art: у карточки нет рисунка");
    c.more.forEach((story, i) => {
      text(story.title, at + ".more." + i + ".title");
      text(story.text, at + ".more." + i + ".text");
      if (story.art) art(story, at + ".more." + i);
      if ("to" in story)
        say(e.cells[story.to], at + ".more." + i + ".to: такой клетки нет");
      say(
        !c.pass === !story.pass && !c.jail === !story.jail,
        at + ".more." + i + ": тюрьму и выход из неё менять нельзя",
      );
    });
  });

  model(e.center, "center");
  color(e.center.paving, "center.paving");
  say(Number.isFinite(e.center.lawn), "center.lawn: нужно число");
  for (const k of ["chest", "chance"]) {
    art(e.decks[k], "decks." + k);
    color(e.decks[k].color, "decks." + k + ".color");
  }
  const edge = 4.76,
    half = (v) => v / 2;
  let solid = true;
  e.props.forEach((p, i) => {
    const at = e.decks[p.kind] ? "decks." + p.kind : "center.obstacles." + i;
    const ok =
      [p.x, p.z, p.w, p.d, p.h].every(Number.isFinite) &&
      p.w > 0 &&
      p.d > 0 &&
      p.h > 0 &&
      Math.abs(p.x) + half(p.w) <= edge &&
      Math.abs(p.z) + half(p.d) <= edge;
    solid &&= ok;
    say(ok, at + ": границы перепутаны или выходят за край парка (±4.76)");
    say(
      e.decks[p.kind] || ["house", "round", "fountain"].includes(p.kind),
      at + ": вид препятствия house, round или fountain, а не " + p.kind,
    );
  });
  if (solid)
    try {
      for (let i = 0; i < 40; i++) simulate(Math.random, undefined, e.props);
    } catch {
      list.push("center.obstacles: кубикам негде остановиться");
    }
  return [...new Set(list)];
}

for (const [id, own] of Object.entries(files))
  test("Издание «" + editions[id].name + "» (" + id + ") собрано", () => {
    const list = problems(id, own);
    assert.equal(list.length, 0, "\n" + list.join("\n"));
  });

test("An edition changes only what it names, and mistakes are found", () => {
  const own = {
    cells: { 3: { name: "Мол" }, 24: { name: "Аквапарк" } },
    pieces: { 0: { name: "Краб" } },
    cards: { doctor: { title: "Солнечный ожог" } },
  };
  const e = build("test", own);
  assert.deepEqual(problems("test", own), []);
  assert.equal(e.cells[3].name, "Мол");
  assert.equal(e.cells[3].art, "cell-03");
  assert.equal(e.cells[3].rent, editions.city.cells[3].rent);
  assert.equal(e.pieces[0].model, "piece-0");
  // The name of the cell gets into the text of its card, the sum comes from the rules.
  const card = (key) => e.cards[cards.findIndex((c) => c.key === key)];
  assert.match(card("circus").text, /«Аквапарк»/);
  assert.equal(card("doctor").text, "Оплатите визит к врачу: 50 монет");
  assert.equal(editions.city.cells[3].name, "Маяк");

  const wrong = (own, pattern) =>
    assert.match(problems("test", own).join("\n"), pattern);
  wrong({ peices: {} }, /^peices: в city\.js/);
  wrong({ cards: { docter: {} } }, /^cards\.docter/);
  wrong({ cells: { 5: { art: "none" } } }, /^cells\.5\.art: нет файла/);
  wrong({ pieces: [] }, /^pieces: нужно 16/);
  wrong({ accent: "red" }, /^accent/);
  wrong({ look: { palette: "none" } }, /^look\.palette/);
  wrong({ cards: { doctor: { text: "Минус {cahs}" } } }, /подстановка/);
  wrong({ center: { obstacles: [["house", 1, 9, 0, 1, 1]] } }, /obstacles\.0/);
});

test("Stories of a card take turns, the journal and the screen tell the same one", () => {
  const { world } = editions,
    told = new Set();
  for (let revision = 0; revision < 3; revision++) {
    const before = createGame(["А", "Б"], "world", [false, false]);
    Object.assign(before, { revision, decks: { chance: [], chest: [24] } });
    before.players[0].pos = 14;
    const after = structuredClone(before);
    apply(after, 0, { type: "roll" }, Math.random, [1, 2]);
    const { title, text } = cardOf(world, 24, after.move.seq);
    assert.ok(after.log.includes("А: «" + title + "» " + text));
    const seen = changes(before, after, 0).events.find((e) => e.large);
    assert.deepEqual([seen.title, seen.body], [title, text]);
    told.add(title);
  }
  assert.equal(told.size, 1 + world.cards[24].more.length);

  // Every story fits the card and names its sums. The added ones repeat no city and
  // no sum, neither of the old cards nor of each other.
  const unique = [...new Map(world.cards.map((c) => [c.key, c])).values()],
    more = unique.flatMap((c) => c.more),
    sums = (c) =>
      [c.cash, c.each, c.house, c.hotel].filter(Boolean).map(Math.abs);
  for (const c of [...unique, ...more]) {
    assert.ok(c.text.length <= 125, c.title + ": " + c.text.length);
    for (const n of sums(c)) assert.ok(c.text.includes(String(n)), c.title);
  }
  const seen = new Set(
    unique.flatMap((c) => [c.title, "to" + c.to, ...sums(c)]),
  );
  for (const c of more)
    for (const v of [
      c.title,
      ...(c.to == null ? [] : ["to" + c.to]),
      ...sums(c),
    ]) {
      assert.ok(!seen.has(v), c.title + ": " + v);
      seen.add(v);
    }
});

test("Every added card does what it says", () => {
  const { world } = editions;
  for (const type of ["chance", "chest"])
    for (const id of decks[type])
      for (let revision = 0; revision < 3; revision++) {
        const from = type === "chance" ? 7 : 2,
          before = createGame(["А", "Б", "В"], "world", [false, false, false]);
        Object.assign(before, { revision, decks: { chance: [], chest: [] } });
        before.decks[type] = [id];
        before.players[0].pos = (from + 37) % 40;
        before.assets[1] = { owner: 0, buildings: 2, mortgaged: false };
        const after = structuredClone(before);
        apply(after, 0, { type: "roll" }, Math.random, [1, 2]);
        const card = cardOf(world, id, after.move.seq),
          [me, other] = after.players,
          lap = from === 2 ? 200 : 0,
          gain = me.cash - 1500 - lap;
        if (card.cash) assert.equal(gain, card.cash, card.title);
        if (card.each) assert.equal(other.cash, 1500 - card.each, card.title);
        if (card.house) assert.equal(gain, -2 * card.house, card.title);
        if (card.back)
          assert.equal(after.move.steps[1].to, from - card.back, card.title);
        if (card.to != null) {
          assert.equal(me.pos, card.to, card.title);
          assert.equal(gain, card.to < from ? 200 : 0, card.title);
        }
        assert.equal(me.jail, !!card.jail);
        assert.equal(me.passes.length, card.pass ? 1 : 0);
      }
});

test("The jail has the name its edition gives it", () => {
  const before = createGame(["А", "Б"], "world", [false, false]);
  before.doubles = 2;
  const after = structuredClone(before);
  apply(after, 0, { type: "roll" }, Math.random, [1, 1]);
  assert.ok(after.log.includes("А отправляется в тюрьму"));
  const said = JSON.stringify([after.log, changes(before, after, 0).events]);
  assert.match(said, /В тюрьме/);
  assert.match(said, /Депортация в тюрьму/);
  assert.doesNotMatch(JSON.stringify(editions.world), /тамож|транзит/i);
});
