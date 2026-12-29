// The first edition and the base of all others: they only list what differs from it.
// How to make a new one is in EDITIONS.md, "npm run editions" checks the result.
//
// art    a drawing, public/art/<name>.webp
// scene  true: the drawing has its own sky and fills the whole window
// model  a painted 3D model, public/models/<name>.glb
// Prices, rents and what a card does are common rules: shared/board.js, shared/cards.js.

const mail = { name: "Письмо", art: "cell-chest" };
const surprise = { name: "Сюрприз", art: "cell-chance" };
const tax = { name: "Сбор", art: "cell-tax" };

export default {
  name: "Восемь кварталов",
  subtitle: "Кольцевая",
  accent: "#5bb85f",
  // The lawn in the middle. Null: the colour of the chosen palette.
  ground: null,
  // How buttons, panels and cards look: a palette of src/theme.js until the player picks
  // another one, and a style: "round" is src/style.css alone, "flat" adds src/flat.css.
  look: { palette: "midnight", style: "round" },

  // Clockwise from the start. note: the second line on a corner.
  // A corner with a model shows it on the board, its drawing stays on the card.
  cells: [
    { name: "Вокзал", art: "cell-00", note: "+200 за круг" },
    { name: "Лодочная", art: "cell-01" },
    mail,
    { name: "Маяк", art: "cell-03" },
    tax,
    { name: "Трамвай", art: "cell-05" },
    { name: "Теплица", art: "cell-06" },
    surprise,
    { name: "Цветочная", art: "cell-08" },
    { name: "Пасека", art: "cell-09" },

    { name: "Тюрьма", art: "cell-10", model: "jail", note: "В гостях" },
    { name: "Пекарня", art: "cell-11" },
    { name: "Электросеть", art: "cell-12" },
    { name: "Кофейня", art: "cell-13" },
    { name: "Торты", art: "cell-14" },
    { name: "Катер", art: "cell-15" },
    { name: "Гончарная", art: "cell-16" },
    mail,
    { name: "Ателье", art: "cell-18" },
    { name: "Книжная", art: "cell-19" },

    { name: "Ярмарка", art: "cell-20", note: "Отдых" },
    { name: "Кинозал", art: "cell-21" },
    surprise,
    { name: "Кукольный театр", art: "cell-23" },
    { name: "Цирк", art: "cell-24" },
    { name: "Канатка", art: "cell-25" },
    { name: "Баня", art: "cell-26" },
    { name: "Каток", art: "cell-27" },
    { name: "Водоканал", art: "cell-28" },
    { name: "Кемпинг", art: "cell-29" },

    { name: "В тюрьму", art: "cell-30", note: "Без +200" },
    { name: "Музей", art: "cell-31" },
    { name: "Читальня", art: "cell-32" },
    mail,
    { name: "Телескоп", art: "cell-34" },
    { name: "Дирижабль", art: "cell-35" },
    surprise,
    { name: "Башня", art: "cell-37" },
    tax,
    { name: "Ратуша", art: "cell-39" },
  ],

  // How a card names the set of its lot.
  quarter: "Квартал «{name}»",
  // color: the band, the houses and the hill on the cards. panel: the paper of the cell.
  districts: [
    { name: "Набережная", color: "#4cb6e0", panel: "#ddf1fa" }, // 1, 3
    { name: "Садовая", color: "#5bba62", panel: "#e0f2dc" }, // 6, 8, 9
    { name: "Сладкая", color: "#f89039", panel: "#fde8d3" }, // 11, 13, 14
    { name: "Мастеровая", color: "#9970d2", panel: "#eae1f6" }, // 16, 18, 19
    { name: "Театральная", color: "#ee6b9b", panel: "#fbe0e9" }, // 21, 23, 24
    { name: "Привольная", color: "#f2be28", panel: "#fdf0cd" }, // 26, 27, 29
    { name: "Учёная", color: "#426fd1", panel: "#dbe6fa" }, // 31, 32, 34
    { name: "Верхняя", color: "#df483e", panel: "#f9ddda" }, // 37, 39
  ],

  // The other cells by type. about: the text of an opened card, visit: when a figurine
  // stops there. units: "1 маршрут", "2 маршрута". many: the heading in the inventory.
  kinds: {
    start: {
      color: "#f0593f",
      panel: "#ffe89b",
      about: "За каждый пройденный круг банк платит 200.",
      visit: "За круг +200 монет",
    },
    jail: {
      color: "#8a97c4",
      panel: "#ffdcbd",
      about: "Вы в гостях. Платить и пропускать ход не нужно.",
      visit: "В гостях, без штрафа",
    },
    rest: {
      color: "#5bba62",
      panel: "#ffbbd3",
      about: "Передышка: ни сборов, ни аренды.",
      visit: "Передышка без сборов",
    },
    gojail: {
      color: "#8a97c4",
      panel: "#d2def2",
      about: "Полицейский отведёт фишку в тюрьму. Дохода за круг не будет.",
      visit: "Полицейский отведёт фишку в тюрьму, без выплаты за круг",
    },
    chance: {
      color: "#ee6b9b",
      panel: "#fff1bc",
      about: "Карта из розовой колоды.",
    },
    chest: {
      color: "#f5b82e",
      panel: "#fff1bc",
      about: "Карта из жёлтой колоды.",
    },
    tax: { color: "#f5b82e", panel: "#ffedc5", name: "Городской сбор" },
    station: {
      color: "#6f86c9",
      panel: "#ebeaf1",
      name: "Транспорт",
      many: "Транспорт",
      units: ["маршрут", "маршрута"],
    },
    utility: {
      color: "#35b3a6",
      panel: "#e2eff5",
      name: "Предприятие",
      many: "Предприятия",
      units: ["предприятие", "предприятия"],
    },
  },
  phrases: {
    lap: "Пройден вокзал",
    arrest: "Полицейский отведёт фишку в тюрьму",
    // After the name of a player.
    sent: "отправляется в тюрьму",
    held: "В тюрьме",
    release: "Выход из тюрьмы",
  },

  // art: the portrait on the seals of bought lots. Without a model the figurine is this
  // drawing cut out of cardboard. Exactly sixteen, at a table there are six people at most.
  pieces: [
    { name: "Лиса", color: "#f37762", model: "piece-0", art: "piece-0" },
    { name: "Дракон", color: "#20b6a7", model: "piece-1", art: "piece-1" },
    { name: "Единорог", color: "#a379ed", model: "piece-2", art: "piece-2" },
    { name: "Лев", color: "#f6af18", model: "piece-3", art: "piece-3" },
    { name: "Осьминог", color: "#4f97ee", model: "piece-4", art: "piece-4" },
    { name: "НЛО", color: "#93c83d", model: "piece-5", art: "piece-5" },
    { name: "Козочка", color: "#bb8455", model: "piece-6", art: "piece-6" },
    { name: "Лягушка", color: "#ee6fa6", model: "piece-7", art: "piece-7" },
    { name: "Самолёт", color: "#1f5fbf", art: "world/piece-0" },
    { name: "Чемодан", color: "#c2410c", art: "world/piece-1" },
    { name: "Компас", color: "#9a6b00", art: "world/piece-2" },
    { name: "Глобус", color: "#15803d", art: "world/piece-3" },
    { name: "Паспорт", color: "#a81e2d", art: "world/piece-4" },
    { name: "Поезд", color: "#475569", art: "world/piece-5" },
    { name: "Яхта", color: "#0e7490", art: "world/piece-6" },
    { name: "Камера", color: "#be185d", art: "world/piece-7" },
    { name: "Котик", color: "#6d28d9", art: "world/piece-8" },
  ],
  // Takes figurines to the jail.
  officer: { model: "officer", color: "#33509f" },
  bots: ["Атлас", "Нова", "Орион", "Вега", "Комета"],
  bank: { name: "Банк", art: "bank" },

  // What lies in the middle of the board. Dice bounce off the obstacles, so they have to
  // match the model: kind, left, right, far, near and the height above the lawn. The
  // middle of the park is 0, its edges are at 4.76. Kinds: house, round, fountain.
  center: {
    model: "town",
    // The height of the lawn in the file of the model.
    lawn: 0.484,
    obstacles: [
      ["house", -4.16, -3.08, -4.36, -3.4, 1.49],
      ["house", -4.16, -3.16, -3.24, -2.2, 1.27],
      ["round", -1.28, -0.12, -4.36, -3.2, 1.25],
      ["house", 0.2, 1.24, -4.28, -3.28, 1.41],
      ["round", 0.32, 0.96, -3.2, -2.64, 1],
      ["house", 3, 4.08, -4.36, -3.4, 1.49],
      ["house", 3.08, 4.08, -3.28, -2.2, 1.37],
      ["house", -4.28, -3.16, -1.2, -0.16, 1.49],
      ["house", -4.2, -3.16, 0.16, 1.2, 1.35],
      ["round", -1.32, -0.76, -1.16, -0.56, 1.06],
      ["fountain", -0.84, 0.84, -0.84, 0.84, 0.5],
      ["round", 0.68, 1.28, 0.52, 1.08, 1.05],
      ["house", 3.28, 4.24, -1.08, 0, 1.48],
      ["house", 3.28, 4.24, 0.12, 1.16, 1.34],
      ["house", 3.52, 4.16, 2.24, 2.96, 1.68],
      ["house", 3.2, 4.24, 3.4, 4.36, 1.33],
      ["house", -1.24, -0.2, 3.04, 4.08, 1.49],
      ["house", 0.16, 1.2, 3.12, 4.12, 1.42],
    ],
    // The slab under both decks.
    paving: "#ecd3b4",
  },
  // art: the back of the cards, at: the middle of the pile.
  decks: {
    chest: { art: "back-chest", color: "#e79a06", at: [-3.78, 3.36] },
    chance: { art: "back-chance", color: "#fb6a55", at: [-2.68, 3.36] },
  },

  // The numbers come from the rules: {cash}, {each}, {house}, {hotel}, {back}, and {to} is
  // the name of the cell. icon: the animation and the sound, one of effects in
  // src/Stage.jsx. Without art a card shows the cell it sends to.
  cards: {
    // Розовая колода, chance
    start: {
      title: "На вокзал!",
      text: "Перейдите на старт и получите 200 монет",
      icon: "start",
    },
    circus: {
      title: "В цирк!",
      text: "Перейдите на клетку «{to}». Если пройдёте старт, получите 200 монет",
      icon: "trip",
    },
    bakery: {
      title: "В пекарню!",
      text: "Перейдите на клетку «{to}». Если пройдёте старт, получите 200 монет",
      icon: "trip",
    },
    nearUtility: {
      title: "Ближайшее предприятие",
      text: "Перейдите к ближайшему предприятию. Если оно занято, бросьте кубики и заплатите 10× сумму",
      icon: "power",
      art: "event-power",
    },
    nearStation: {
      title: "Ближайший транспорт",
      text: "Перейдите к ближайшему транспорту. Если он занят, заплатите двойную аренду",
      icon: "tram",
      art: "event-transport",
    },
    dividends: {
      title: "Дивиденды банка",
      text: "Банк выплачивает вам дивиденды в размере {cash} монет",
      icon: "profit",
      art: "bank",
    },
    pass: {
      title: "Выход из тюрьмы",
      text: "Бесплатный выход из тюрьмы. Можно сохранить или продать",
      icon: "ticket",
      art: "event-ticket",
    },
    back: {
      title: "Назад на {back} клетки",
      text: "Вернитесь на {back} клетки назад",
      icon: "back",
      art: "event-back",
    },
    jail: {
      title: "В тюрьму!",
      text: "Перейдите в тюрьму без выплаты за круг",
      icon: "jail",
    },
    repairAll: {
      title: "Общий ремонт",
      text: "Оплатите ремонт всех зданий: {house} монет за дом, {hotel} за отель",
      icon: "repairs",
      art: "event-repair-all",
    },
    speeding: {
      title: "Штраф за превышение",
      text: "Заплатите штраф {cash} монет",
      icon: "fine",
      art: "event-speeding",
    },
    tram: {
      title: "Билет на трамвай",
      text: "Перейдите на клетку «{to}». Если пройдёте старт, получите 200 монет",
      icon: "tram",
    },
    townHall: {
      title: "Визит в ратушу",
      text: "Перейдите на клетку «{to}»",
      icon: "trip",
    },
    chairman: {
      title: "Председатель правления",
      text: "Вас избрали председателем. Выплатите каждому игроку по {each} монет",
      icon: "fine",
      art: "event-chairman",
    },
    loan: {
      title: "Выплата по займу",
      text: "Срок вашего строительного займа истёк. Получите {cash} монет",
      icon: "profit",
      art: "event-loan",
    },
    // Жёлтая колода, chest: в ней есть ещё start, jail и pass
    bankError: {
      title: "Банковская ошибка",
      text: "Ошибка банка в вашу пользу. Получите {cash} монет",
      icon: "award",
      art: "event-bank-error",
    },
    doctor: {
      title: "Счёт от врача",
      text: "Оплатите визит к врачу: {cash} монет",
      icon: "fine",
      art: "event-doctor",
    },
    stocks: {
      title: "Продажа акций",
      text: "Выгодно проданы акции. Получите {cash} монет",
      icon: "profit",
      art: "event-stocks",
    },
    award: {
      title: "Городская премия",
      text: "Выплата из праздничного фонда. Получите {cash} монет",
      icon: "award",
      art: "event-award",
    },
    taxBack: {
      title: "Возврат налога",
      text: "Переплата налога возвращена. Получите {cash} монет",
      icon: "refund",
      art: "event-tax-back",
    },
    birthday: {
      title: "День рождения",
      text: "Сегодня ваш день рождения! Получите по {each} монет от каждого игрока",
      icon: "gift",
      art: "event-birthday",
    },
    insurance: {
      title: "Страховая выплата",
      text: "Срок страховки истёк. Получите {cash} монет",
      icon: "profit",
      art: "event-insurance",
    },
    hospital: {
      title: "Больничные расходы",
      text: "Оплатите лечение в больнице: {cash} монет",
      icon: "fine",
      art: "event-hospital",
    },
    school: {
      title: "Оплата обучения",
      text: "Оплатите сбор за обучение: {cash} монет",
      icon: "fine",
      art: "event-school",
    },
    consulting: {
      title: "Гонорар за консультацию",
      text: "Получите {cash} монет за консультацию",
      icon: "profit",
      art: "event-consulting",
    },
    repairRoad: {
      title: "Время ремонта",
      text: "Оплатите ремонт дорог: {house} монет за дом, {hotel} за отель",
      icon: "repairs",
      art: "event-repair-road",
    },
    contest: {
      title: "Приз в конкурсе",
      text: "Вы заняли второе место в конкурсе красоты. Получите {cash} монет",
      icon: "award",
      art: "event-contest",
    },
    heritage: {
      title: "Наследство",
      text: "Вы получили наследство в размере {cash} монет",
      icon: "award",
      art: "event-heritage",
    },
  },
};
