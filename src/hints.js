// One line of advice for whoever looks at the table now. Only words: what is allowed is
// decided by the engine.
import { board, colorGroups, releaseCost } from "../shared/board.js";
import { edition } from "../shared/editions.js";

const number = (n) => new Intl.NumberFormat("ru-RU").format(n);
const lots = (n) => (n === 1 ? " участок" : " участка");

// What it means for this player to get the lot.
export function stake(g, seat, i) {
  const { cells, kinds } = edition(g.edition),
    b = cells[i],
    owner = (j) => g.assets[j].owner,
    set =
      colorGroups[b.group] ??
      board.filter((x) => x.price && x.type === b.type).map((x) => x.i),
    others = set.filter((j) => j !== i),
    mine = others.filter((j) => owner(j) === seat).length;
  if (b.type === "station")
    return `Аренда растёт с каждым участком «${kinds.station.many}». С этим у вас будет ${mine + 1}, аренда ${25 * 2 ** mine}.`;
  if (b.type === "utility")
    return mine
      ? "С ним у вас будут оба: аренда вырастет до броска ×10."
      : "Аренда зависит от броска: сумма на кубиках ×4, а если собрать оба, ×10.";
  if (mine === others.length)
    return "Это последний участок квартала: аренда удвоится и можно будет строить дома.";
  const rival = g.players[owner(others[0])];
  if (rival && rival.id !== seat && others.every((j) => owner(j) === rival.id))
    return `Остальной квартал уже у игрока ${rival.name}. Не отдавайте последний участок.`;
  return mine
    ? `С ним у вас будет ${mine + 1} из ${set.length} участков квартала.`
    : `Соберите весь квартал, ${set.length + lots(set.length)}: аренда удвоится и можно будет строить.`;
}
// Districts that become complete for a player who gets these lots and gives those.
export function completed(g, id, get, lose = []) {
  const { districts } = edition(g.edition);
  return colorGroups.flatMap((set, k) =>
    set.some((j) => get.includes(j)) &&
    set.every(
      (j) => get.includes(j) || (g.assets[j].owner === id && !lose.includes(j)),
    )
      ? [districts[k].name]
      : [],
  );
}
// Something useful to do between throws.
function idea(g, seat) {
  const { cells, districts } = edition(g.edition),
    { cash } = g.players[seat],
    mine = (i) => g.assets[i].owner === seat;
  const ready = colorGroups.findIndex(
    (set) =>
      set.every((i) => mine(i) && !g.assets[i].mortgaged) &&
      set.some((i) => g.assets[i].buildings < 5) &&
      cash >= board[set[0]].house,
  );
  if (ready >= 0)
    return `Квартал «${districts[ready].name}» собран. Нажмите на его участок и постройте дом за ${board[colorGroups[ready][0]].house}.`;
  const pawned = g.assets.findIndex(
    (a, i) => a?.mortgaged && mine(i) && cash >= releaseCost(i) + 200,
  );
  if (pawned >= 0)
    return `«${cells[pawned].name}» в залоге и не приносит аренду. Выкуп стоит ${releaseCost(pawned)}.`;
  for (const set of colorGroups) {
    const gap = set.filter((i) => !mine(i)),
      rival = g.players[g.assets[gap[0]]?.owner];
    if (gap.length === 1 && rival)
      return `До квартала не хватает только «${cells[gap[0]].name}», он у игрока ${rival.name}. Предложите сделку.`;
  }
  return null;
}
const spare = [
  "Нажмите на любую клетку поля, чтобы увидеть владельца и аренду.",
  "Сделку можно предложить и в чужой ход: нажмите на плашку игрока.",
  "Залог даёт половину цены участка, но аренда с него не идёт.",
  "Поле можно вращать мышью и приближать колесом.",
  "Полный квартал удваивает аренду даже без домов.",
];
export function advice(g, seat) {
  const me = g.players[seat],
    { cells } = edition(g.edition),
    b = cells[me.pos],
    myTurn = g.turn === seat;
  if (g.phase === "finished") return null;
  if (me.bankrupt) return "Вы выбыли, но партию можно досмотреть.";
  if (g.phase === "order")
    return "Первым ходит тот, у кого выпадет больше. При равенстве бросают ещё раз.";
  if (g.phase === "auction") return stake(g, seat, g.auction.index);
  if (g.offers.some((o) => o.to === seat))
    return "Вам предлагают сделку, она ждёт наверху. Можно принять, отклонить или изменить условия.";
  if (myTurn && g.phase === "debt") {
    const lack = g.debt.amount - me.cash;
    return lack > 0
      ? `Не хватает ${number(lack)}. Заложите участок, продайте дома или предложите сделку.`
      : "Денег хватает: погасите долг.";
  }
  if (myTurn && g.phase === "buy") {
    const lack = b.price - me.cash;
    return lack > 0
      ? `Не хватает ${number(lack)}. Заложите что-нибудь или отправьте участок на аукцион.`
      : stake(g, seat, b.i);
  }
  if (myTurn && g.phase === "end" && g.doubles)
    return "Выпал дубль: бросайте ещё раз.";
  if (myTurn && g.phase === "roll" && me.jail)
    return `Выбросьте дубль, попытка ${me.jailTurns + 1} из 3, заплатите 50 или выйдите по карте.`;
  if (myTurn && g.phase === "roll" && g.round === 1)
    return "Бросьте кубики кнопкой или схватите их прямо на поле, потрясите и отпустите.";
  return (
    idea(g, seat) ??
    (myTurn && g.phase === "end"
      ? "Можно строить и меняться. Потом завершите ход."
      : spare[g.round % spare.length])
  );
}
