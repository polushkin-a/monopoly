// What the event cards do, the same in every edition. The number of a card is the one from
// balance/kartochki.csv, its title, text and drawing are in the edition under the key.
// cash: coins from (+) or to (-) the bank; each: the same with every other player;
// to: walk to a cell; near: walk on to the next cell of that type;
// back: cells to step back; house, hotel: repair rates; jail; pass: leave jail free.
export const effects = ["cash", "each", "to", "near", "back", "house", "hotel"];
export const cards = [
  { key: "award", cash: 100 }, // 0
  { key: "repairRoad", house: 40, hotel: 115 }, // 1
  { key: "start", to: 0 }, // 2
  { key: "speeding", cash: -15 }, // 3
  { key: "stocks", cash: 50 }, // 4
  { key: "jail", jail: true }, // 5
  { key: "taxBack", cash: 20 }, // 6
  { key: "tram", to: 5 }, // 7
  { key: "circus", to: 24 }, // 8
  { key: "bakery", to: 11 }, // 9
  { key: "nearUtility", near: "utility" }, // 10
  { key: "nearStation", near: "station" }, // 11
  { key: "nearStation", near: "station" }, // 12
  { key: "dividends", cash: 50 }, // 13
  { key: "pass", pass: true }, // 14
  { key: "back", back: 3 }, // 15
  { key: "repairAll", house: 25, hotel: 100 }, // 16
  { key: "townHall", to: 39 }, // 17
  { key: "chairman", each: -50 }, // 18
  { key: "loan", cash: 150 }, // 19
  { key: "start", to: 0 }, // 20
  { key: "bankError", cash: 200 }, // 21
  { key: "doctor", cash: -50 }, // 22
  { key: "pass", pass: true }, // 23
  { key: "jail", jail: true }, // 24
  { key: "birthday", each: 10 }, // 25
  { key: "insurance", cash: 100 }, // 26
  { key: "hospital", cash: -100 }, // 27
  { key: "school", cash: -50 }, // 28
  { key: "consulting", cash: 25 }, // 29
  { key: "contest", cash: 10 }, // 30
  { key: "heritage", cash: 100 }, // 31
];
export const decks = {
  chance: [2, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 3, 7, 17, 18, 19],
  chest: [20, 21, 22, 4, 23, 24, 0, 6, 25, 26, 27, 28, 29, 1, 30, 31],
};
