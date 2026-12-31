import { board } from "./board.js";
import { cards, effects } from "./cards.js";
import { deckSize } from "./dice.js";
import city from "./editions/city.js";
import coast from "./editions/coast.js";
import world from "./editions/world.js";

// A new edition needs a line above and its name here.
export const files = { world, city, coast };

const plain = (v) => v && typeof v === "object";
// A list is replaced as a whole, or changed in parts by an object with numbers as keys.
function merge(base, own) {
  if (own === undefined) return base;
  if (!plain(base) || !plain(own) || Array.isArray(own)) return own;
  const all = Array.isArray(base) ? [...base] : { ...base };
  for (const k in own) all[k] = merge(base[k], own[k]);
  return all;
}
// Names, drawings and colours are put on top of the rules: a cell or a card of an edition
// has everything the screen needs.
export function build(id, own) {
  const all = merge(city, own);
  const cells = board.map((rule, i) => {
    const { color, panel, name } =
      all.districts[rule.group] ?? all.kinds[rule.type];
    return {
      ...rule,
      color,
      panel,
      set:
        rule.group == null ? (name ?? "") : all.quarter.replace("{name}", name),
      ...all.cells[i],
    };
  });
  const fill = (rule, text) =>
    text.replace(/\{(\w+)\}/g, (_, k) =>
      k === "to" ? cells[rule.to]?.name : Math.abs(rule[k]),
    );
  return {
    ...all,
    id,
    cells,
    cards: cards.map((rule) => {
      const { more = [], ...card } = all.cards[rule.key];
      const [first, ...rest] = [card, ...more].map((story) => {
        // A story with an effect of its own drops the one of the rule. One that sends
        // somewhere shows that cell, not the drawing of the card.
        const own = effects.some((k) => k in story),
          does = own ? story : rule;
        return {
          ...(own ? { key: rule.key } : rule),
          ...card,
          ...(own && story.to != null && { art: undefined }),
          ...story,
          title: fill(does, story.title),
          text: fill(does, story.text),
        };
      });
      return { ...first, more: rest };
    }),
    // Everything on the lawn the dice may hit.
    props: [
      ...all.center.obstacles.map(([kind, x0, x1, z0, z1, h]) => ({
        kind,
        x: (x0 + x1) / 2,
        z: (z0 + z1) / 2,
        w: x1 - x0,
        d: z1 - z0,
        h,
      })),
      ...["chest", "chance"].map((kind) => {
        const [x, z] = all.decks[kind].at;
        return { kind, x, z, ...deckSize };
      }),
    ],
  };
}
export const editions = Object.fromEntries(
  Object.entries(files).map(([id, own]) => [id, build(id, own)]),
);
export const edition = (id) =>
  Object.hasOwn(editions, id ?? "") ? editions[id] : editions.city;
// A card may have several stories. The number of the move picks one,
// so the journal on the server and the card on the screen tell the same story.
export function cardOf(look, id, seq) {
  const card = look.cards[id],
    stories = [card, ...card.more];
  return stories[(seq + id) % stories.length];
}
export const cellsOf = (game) => edition(game?.edition).cells;
