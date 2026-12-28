// Классическое издание (оригинальные названия клеток).
// Цены, аренда и логика карточек берутся из общих shared/board.js и shared/cards.js.

export default {
  name: "Классика",
  subtitle: "Atlantic City",
  accent: "#2e8b57",
  ground: "#d5e8d4",

  cells: {
    0: { name: "GO", note: "+200 за круг" },
    1: { name: "Mediterranean Ave" },
    2: { name: "Community Chest" },
    3: { name: "Baltic Ave" },
    4: { name: "Income Tax" },
    5: { name: "Reading Railroad" },
    6: { name: "Oriental Ave" },
    7: { name: "Chance" },
    8: { name: "Vermont Ave" },
    9: { name: "Connecticut Ave" },

    10: { name: "Jail", note: "Just Visiting" },
    11: { name: "St. Charles Place" },
    12: { name: "Electric Company" },
    13: { name: "States Ave" },
    14: { name: "Virginia Ave" },
    15: { name: "Pennsylvania Railroad" },
    16: { name: "St. James Place" },
    17: { name: "Community Chest" },
    18: { name: "Tennessee Ave" },
    19: { name: "New York Ave" },

    20: { name: "Free Parking", note: "Отдых" },
    21: { name: "Kentucky Ave" },
    22: { name: "Chance" },
    23: { name: "Indiana Ave" },
    24: { name: "Illinois Ave" },
    25: { name: "B. & O. Railroad" },
    26: { name: "Atlantic Ave" },
    27: { name: "Ventnor Ave" },
    28: { name: "Water Works" },
    29: { name: "Marvin Gardens" },

    30: { name: "Go To Jail", note: "Без +200" },
    31: { name: "Pacific Ave" },
    32: { name: "North Carolina Ave" },
    33: { name: "Community Chest" },
    34: { name: "Pennsylvania Ave" },
    35: { name: "Short Line" },
    36: { name: "Chance" },
    37: { name: "Park Place" },
    38: { name: "Luxury Tax" },
    39: { name: "Boardwalk", art: "classic/39" },
  },

  districts: {
    0: { name: "Brown", color: "#8b4513", panel: "#efe3da" }, // 1, 3
    1: { name: "Light Blue", color: "#87ceeb", panel: "#e6f5fc" }, // 6, 8, 9
    2: { name: "Pink", color: "#d93870", panel: "#fae3eb" }, // 11, 13, 14
    3: { name: "Orange", color: "#f58220", panel: "#feecdc" }, // 16, 18, 19
    4: { name: "Red", color: "#e31b23", panel: "#fce0e1" }, // 21, 23, 24
    5: { name: "Yellow", color: "#ffdd00", panel: "#fffbe0" }, // 26, 27, 29
    6: { name: "Green", color: "#1fb25a", panel: "#e0f5e9" }, // 31, 32, 34
    7: { name: "Dark Blue", color: "#0072bb", panel: "#dbeaf5" }, // 37, 39
  },

  kinds: {
    start: {
      color: "#e31b23",
      panel: "#fff5d6",
      about: "За каждый пройденный круг банк выплачивает 200.",
      visit: "Пройдено поле GO: +200",
    },
    jail: {
      color: "#f58220",
      panel: "#f2f2f2",
      about: "Вы просто посещаете. Платить и пропускать ход не нужно.",
      visit: "Just Visiting, без штрафа",
    },
    rest: {
      color: "#e31b23",
      panel: "#f2f2f2",
      about: "Бесплатная стоянка: ни сборов, ни аренды.",
      visit: "Отдых без сборов",
    },
    gojail: {
      color: "#0072bb",
      panel: "#dce6f2",
      about: "Отправляйтесь прямо в тюрьму. Доход за круг не начисляется.",
      visit: "Арест, без выплаты за круг",
    },
    chance: {
      color: "#f58220",
      panel: "#fff4e5",
      about: "Возьмите карточку из колоды Chance.",
    },
    chest: {
      color: "#0072bb",
      panel: "#e5f0fa",
      about: "Возьмите карточку из колоды Community Chest.",
    },
    tax: { color: "#333333", panel: "#f0f0f0", name: "Tax" },
    station: {
      color: "#222222",
      panel: "#ebebeb",
      name: "Railroad",
      many: "Railroads",
      units: ["дорога", "дороги"],
    },
    utility: {
      color: "#4a6fa5",
      panel: "#e6eef7",
      name: "Utility",
      many: "Utilities",
      units: ["предприятие", "предприятия"],
    },
  },

  phrases: {
    lap: "Пройдено поле GO",
    arrest: "Отправляется в Jail",
  },

  pieces: {
    0: { name: "Top Hat", color: "#4a4a4a" },
    1: { name: "Iron", color: "#6c7a89" },
    2: { name: "Racecar", color: "#c0392b" },
    3: { name: "Battleship", color: "#2980b9" },
    4: { name: "Scottie Dog", color: "#8e6c52" },
    5: { name: "Boot", color: "#d35400" },
    6: { name: "Wheelbarrow", color: "#27ae60" },
    7: { name: "Thimble", color: "#7f8c8d" },
  },

  bots: ["Барон", "Банкир", "Делец", "Магнат", "Рантье"],
  bank: { name: "Банк" },

  decks: {
    chest: { color: "#0072bb" },
    chance: { color: "#f58220" },
  },

  cards: {
    // Chance
    start: {
      title: "Advance to GO",
      text: "Отправляйтесь на поле GO и получите 200 монет",
    },
    circus: {
      title: "Advance to Illinois Ave",
      text: "Отправляйтесь на «{to}». Если пройдёте GO, получите 200 монет",
    },
    bakery: {
      title: "Advance to St. Charles Place",
      text: "Отправляйтесь на «{to}». Если пройдёте GO, получите 200 монет",
    },
    nearUtility: {
      title: "Nearest Utility",
      text: "Перейдите к ближайшему Utility. Если оно занято, бросьте кубики и заплатите 10× сумму",
    },
    nearStation: {
      title: "Nearest Railroad",
      text: "Перейдите к ближайшему Railroad. Если он занят, заплатите двойную аренду",
    },
    dividends: {
      title: "Bank Dividends",
      text: "Банк выплачивает вам дивиденды: {cash} монет",
    },
    pass: {
      title: "Get Out of Jail Free",
      text: "Бесплатный выход из тюрьмы. Карточку можно сохранить или продать",
    },
    back: {
      title: "Go Back {back} Spaces",
      text: "Вернитесь на {back} поля назад",
    },
    jail: {
      title: "Go To Jail",
      text: "Отправляйтесь прямо в Jail. Не проходите GO и не получайте 200 монет",
    },
    repairAll: {
      title: "General Repairs",
      text: "Оплатите ремонт всей недвижимости: {house} монет за дом, {hotel} за отель",
    },
    speeding: {
      title: "Speeding Fine",
      text: "Заплатите штраф {cash} монет",
    },
    tram: {
      title: "Reading Railroad",
      text: "Отправляйтесь на «{to}». Если пройдёте GO, получите 200 монет",
    },
    townHall: {
      title: "Walk on the Boardwalk",
      text: "Отправляйтесь на «{to}»",
    },
    chairman: {
      title: "Chairman of the Board",
      text: "Вас избрали председателем совета директоров. Выплатите каждому игроку по {each} монет",
    },
    loan: {
      title: "Building Loan Matures",
      text: "Срок вашей ссуды на строительство истёк. Получите {cash} монет",
    },

    // Community Chest
    bankError: {
      title: "Bank Error",
      text: "Банковская ошибка в вашу пользу. Получите {cash} монет",
    },
    doctor: {
      title: "Doctor's Fee",
      text: "Оплатите визит к врачу: {cash} монет",
    },
    stocks: {
      title: "Sale of Stock",
      text: "От продажи акций вы получаете {cash} монет",
    },
    award: {
      title: "Holiday Fund Matures",
      text: "Срок выплаты из праздничного фонда наступил. Получите {cash} монет",
    },
    taxBack: {
      title: "Income Tax Refund",
      text: "Возврат подоходного налога. Получите {cash} монет",
    },
    birthday: {
      title: "It Is Your Birthday",
      text: "С днём рождения! Получите по {each} монет от каждого игрока",
    },
    insurance: {
      title: "Life Insurance Matures",
      text: "Срок страхования жизни истёк. Получите {cash} монет",
    },
    hospital: {
      title: "Hospital Fees",
      text: "Оплатите лечение в больнице: {cash} монет",
    },
    school: {
      title: "School Fees",
      text: "Оплатите сбор за обучение: {cash} монет",
    },
    consulting: {
      title: "Consultancy Fee",
      text: "Получите гонорар за консультацию: {cash} монет",
    },
    repairRoad: {
      title: "Street Repairs",
      text: "С вас взыскивается сбор на ремонт улиц: {house} монет за дом, {hotel} за отель",
    },
    contest: {
      title: "Beauty Contest",
      text: "Вы заняли второе место в конкурсе красоты. Получите {cash} монет",
    },
    heritage: {
      title: "You Inherit",
      text: "Вы получили наследство: {cash} монет",
    },
  },
};
