// The rules of the board, the same in every edition: what a cell is, prices and rents.
// Names, drawings and colours are in shared/editions.
export const maxPlayers = 6;
// There are more figurines than seats at a table.
export const pieceCount = 16;
// Figurines nobody has taken yet: bots get them in this order.
export const freePieces = (taken) =>
  Array.from({ length: pieceCount }, (_, i) => i).filter(
    (i) => !taken.includes(i),
  );

const groups = [
  [1, 3],
  [6, 8, 9],
  [11, 13, 14],
  [16, 18, 19],
  [21, 23, 24],
  [26, 27, 29],
  [31, 32, 34],
  [37, 39],
];
const prices = [
  [60, 60],
  [100, 100, 120],
  [140, 140, 160],
  [180, 180, 200],
  [220, 220, 240],
  [260, 260, 280],
  [300, 300, 320],
  [350, 400],
];
// Vacant plot, 1 to 4 houses, hotel. A full vacant set doubles the first rate.
// The same numbers are in balance/nedvizhimost.csv, a test compares them.
const rents = {
  1: [2, 10, 30, 90, 160, 250],
  3: [4, 20, 60, 180, 320, 450],
  6: [6, 30, 90, 270, 400, 550],
  8: [6, 30, 90, 270, 400, 550],
  9: [8, 40, 100, 300, 450, 600],
  11: [10, 50, 150, 450, 625, 750],
  13: [10, 50, 150, 450, 625, 750],
  14: [12, 60, 180, 500, 700, 900],
  16: [14, 70, 200, 550, 750, 950],
  18: [14, 70, 200, 550, 750, 950],
  19: [16, 80, 220, 600, 800, 1000],
  21: [18, 90, 250, 700, 875, 1050],
  23: [18, 90, 250, 700, 875, 1050],
  24: [20, 100, 300, 750, 925, 1100],
  26: [22, 110, 330, 800, 975, 1150],
  27: [22, 110, 330, 800, 975, 1150],
  29: [24, 120, 360, 850, 1025, 1200],
  31: [26, 130, 390, 900, 1100, 1275],
  32: [26, 130, 390, 900, 1100, 1275],
  34: [28, 150, 450, 1000, 1200, 1400],
  37: [35, 175, 500, 1100, 1300, 1500],
  39: [50, 200, 600, 1400, 1700, 2000],
};
export const board = Array.from({ length: 40 }, (_, i) => {
  const group = groups.findIndex((g) => g.includes(i));
  if (group >= 0) {
    const price = prices[group][groups[group].indexOf(i)];
    return {
      i,
      type: "property",
      group,
      price,
      house: 50 * (Math.floor(group / 2) + 1),
      rent: rents[i],
    };
  }
  if ([5, 15, 25, 35].includes(i)) return { i, type: "station", price: 200 };
  if ([12, 28].includes(i)) return { i, type: "utility", price: 150 };
  const type = [2, 17, 33].includes(i)
    ? "chest"
    : [7, 22, 36].includes(i)
      ? "chance"
      : [4, 38].includes(i)
        ? "tax"
        : { 0: "start", 10: "jail", 20: "rest", 30: "gojail" }[i];
  return { i, type, amount: i === 4 ? 200 : 100 };
});
export const colorGroups = groups;
export const mortgageFee = (i) => Math.ceil(board[i].price / 20);
export const releaseCost = (i) => board[i].price / 2 + mortgageFee(i);
export const transferCost = (game, indices) =>
  indices.reduce(
    (v, i) => v + (game.assets[i].mortgaged ? mortgageFee(i) : 0),
    0,
  );
export const liquidValue = (game, id) =>
  game.assets.reduce(
    (n, a, i) =>
      n +
      (a?.owner === id
        ? (a.mortgaged ? 0 : board[i].price / 2) +
          (a.buildings * (board[i].house || 0)) / 2
        : 0),
    game.players[id].cash,
  );

// Before a debt is paid, preserve its coverage or improve a shortfall.
export function debtTradeError(game, { from, to, give, take, cash, request }) {
  const debt = game.debt;
  if (!debt || (debt.player !== from && debt.player !== to)) return "";
  const sender = debt.player === from;
  const incoming = sender ? take : give;
  const outgoing = sender ? give : take;
  const collateral = (lots) =>
    lots.reduce(
      (sum, i) => sum + (game.assets[i].mortgaged ? 0 : board[i].price / 2),
      0,
    );
  const before = liquidValue(game, debt.player);
  const after =
    before +
    (sender ? request - cash : cash - request) +
    collateral(incoming) -
    collateral(outgoing) -
    transferCost(game, incoming);
  return after >= debt.amount || after > before
    ? ""
    : "Сделка должна помочь погасить долг. Увеличьте сумму для должника.";
}
