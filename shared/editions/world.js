// Издание «Города мира». Переопределяет только то, что отличается от city.js.
// Цены, аренда и логика карточек берутся из общих shared/board.js и shared/cards.js.

import city from "./city.js";

export default {
  name: "Города мира",
  subtitle: "Вокруг света",
  accent: "#3b82f6",
  ground: "#d8e9d6",
  look: { palette: "atlas", style: "flat" },

  cells: {
    0: { name: "Аэропорт", art: "world/0", note: "+200 за круг" },
    1: { name: "Исфахан", art: "world/1", scene: true },
    2: { name: "Диппочта", art: "world/mail", scene: true },
    3: { name: "Тегеран", art: "world/3", scene: true },
    4: { name: "Визовый сбор", art: "world/4", scene: true },
    5: { name: "Вокзал Минск-Пасс.", art: "world/5", scene: true },
    6: { name: "Гродно", art: "world/6", scene: true },
    7: { name: "Шанс", art: "world/chance", scene: true },
    8: { name: "Брест", art: "world/8", scene: true },
    9: { name: "Минск", art: "world/9", scene: true },

    10: {
      name: "Тюрьма",
      art: "world/10",
      model: "world/jail",
      note: "В гостях",
    },
    11: { name: "Казань", art: "world/11", scene: true },
    12: { name: "Энергосеть", art: "world/12", scene: true },
    13: { name: "Санкт-Петербург", art: "world/13", scene: true },
    14: { name: "Москва", art: "world/14", scene: true },
    15: { name: "Краков-Главный", art: "world/15", scene: true },
    16: { name: "Гданьск", art: "world/16", scene: true },
    17: { name: "Диппочта", art: "world/mail", scene: true },
    18: { name: "Краков", art: "world/18", scene: true },
    19: { name: "Варшава", art: "world/19", scene: true },

    20: { name: "Duty Free", art: "world/20", note: "Отдых" },
    21: { name: "Карловы Вары", art: "world/21", scene: true },
    22: { name: "Шанс", art: "world/chance", scene: true },
    23: { name: "Брно", art: "world/23", scene: true },
    24: { name: "Прага", art: "world/24", scene: true },
    25: { name: "Гар-дю-Нор", art: "world/25", scene: true },
    26: { name: "Ницца", art: "world/26", scene: true },
    27: { name: "Лион", art: "world/27", scene: true },
    28: { name: "Водоканал", art: "world/28", scene: true },
    29: { name: "Париж", art: "world/29", scene: true },

    30: { name: "Депортация", art: "world/30", note: "В тюрьму" },
    31: { name: "Эдинбург", art: "world/31", scene: true },
    32: { name: "Манчестер", art: "world/32", scene: true },
    33: { name: "Диппочта", art: "world/mail", scene: true },
    34: { name: "Лондон", art: "world/34", scene: true },
    35: { name: "Хитроу Экспресс", art: "world/35", scene: true },
    36: { name: "Шанс", art: "world/chance", scene: true },
    37: { name: "Лос-Анджелес", art: "world/37", scene: true },
    38: { name: "Налог на роскошь", art: "world/38", scene: true },
    39: { name: "Нью-Йорк", art: "world/39", scene: true },
  },

  quarter: "{name}",
  districts: {
    0: { name: "Иран", color: "#8b4513", panel: "#efe3da" }, // 1, 3
    1: { name: "Беларусь", color: "#4cb6e0", panel: "#ddf1fa" }, // 6, 8, 9
    2: { name: "Россия", color: "#d93870", panel: "#fae3eb" }, // 11, 13, 14
    3: { name: "Польша", color: "#f58220", panel: "#feecdc" }, // 16, 18, 19
    4: { name: "Чехия", color: "#e31b23", panel: "#fce0e1" }, // 21, 23, 24
    5: { name: "Франция", color: "#f2be28", panel: "#fdf0cd" }, // 26, 27, 29
    6: { name: "Великобритания", color: "#1fb25a", panel: "#e0f5e9" }, // 31, 32, 34
    7: { name: "США", color: "#0072bb", panel: "#dbeaf5" }, // 37, 39
  },

  kinds: {
    start: {
      color: "#e31b23",
      panel: "#fff5d6",
      about: "За каждый пройденный круг банк выплачивает 200.",
      visit: "Пройден вылет: +200",
    },
    jail: { color: "#6f83a8", panel: "#f2f2f2" },
    rest: {
      color: "#1fb25a",
      panel: "#f2f2f2",
      about: "Зона Duty Free: ни сборов, ни аренды.",
      visit: "Передышка без сборов",
    },
    gojail: {
      color: "#0072bb",
      panel: "#dce6f2",
      about:
        "Депортируют не домой, а прямо в тюрьму. Выплаты за круг не будет.",
      visit: "Депортация в тюрьму, без выплаты за круг",
    },
    chance: {
      color: "#f58220",
      panel: "#fff4e5",
      about: "Карта из колоды «Шанс».",
    },
    chest: {
      color: "#0072bb",
      panel: "#e5f0fa",
      about: "Карта из колоды «Дипломатическая почта».",
    },
    tax: { color: "#333333", panel: "#f0f0f0", name: "Сбор" },
    station: {
      color: "#222222",
      panel: "#ebebeb",
      name: "Хаб",
      many: "Транспортные хабы",
      units: ["хаб", "хаба"],
    },
    utility: {
      color: "#4a6fa5",
      panel: "#e6eef7",
      name: "Служба",
      many: "Городские службы",
      units: ["служба", "службы"],
    },
  },

  phrases: {
    lap: "Завершён круг",
    arrest: "Депортация в тюрьму",
  },

  // Дорожные вещи вперёд, звери за ними
  // Saves keep the number of a piece, so new ones go to the end.
  pieces: [
    ...city.pieces.slice(8, 16),
    ...city.pieces.slice(0, 8),
    ...city.pieces.slice(16),
  ],

  bots: ["Дипломат", "Пилигрим", "Авиатор", "Капитан", "Кочевник"],
  bank: { name: "Центробанк", art: "world/bank" },

  // Городок со всего света, постройки измерены по модели, как в city.js
  center: {
    model: "world/center",
    lawn: 0.484,
    obstacles: [
      ["house", -4.04, -2.86, -4.21, -3.22, 1.29],
      ["house", -4.06, -2.88, -2.88, -1.99, 1.25],
      ["round", -1.48, -0.11, -4.33, -3.02, 1.09],
      ["house", 0.15, 1.26, -4.28, -3.18, 1.2],
      ["round", 0.14, 0.99, -3.08, -2.23, 1.06],
      ["house", 2.75, 3.78, -4.32, -3.16, 1.42],
      ["house", 2.72, 3.92, -3.04, -1.97, 1.25],
      ["round", -4.18, -2.94, -1.17, 0.07, 1.32],
      ["house", -4.07, -2.97, 0.33, 1.52, 1.17],
      ["round", -1.33, -0.53, -1.41, -0.61, 0.99],
      ["fountain", -0.98, 0.96, -0.96, 1.01, 0.49],
      ["round", 0.65, 1.44, 0.59, 1.36, 0.99],
      ["house", 3.03, 4.19, -1.1, 0.03, 1.32],
      ["house", 3.04, 4.22, 0.13, 1.26, 1.29],
      ["house", 3.36, 4.22, 2.12, 2.92, 1.72],
      ["house", 3.29, 4.23, 3.3, 4.18, 1.52],
      ["round", -1.57, -0.28, 3.03, 4.32, 1.19],
      ["house", 0.07, 1.17, 3.15, 4.29, 1.19],
    ],
    paving: "#e5c69c",
  },

  decks: {
    chest: { art: "world/back-mail", color: "#0072bb" },
    chance: { art: "world/back-chance", color: "#f58220" },
  },

  // more: другие истории на том же месте колоды, игра чередует их. Своё действие истории
  // заменяет общее из shared/cards.js, её суммы близки к нему. scene: рисунок целиком, с фоном.
  cards: {
    // Шанс (chance)
    start: {
      title: "Прямых рейсов нет",
      text: "Любая дорога теперь идёт через пересадку. Вернитесь в аэропорт и получите 200 монет",
      more: [
        {
          title: "Персидский ковёр",
          text: "Приехали за магнитом, а торгуетесь уже третий день. Езжайте в город «{to}». За полный круг 200 монет",
          to: 1,
          icon: "trip",
        },
        {
          title: "Окно на двадцать минут",
          text: "Небо закрыли, открыли и снова закрыли, но пилот успел. Летите в город «{to}». За полный круг 200 монет",
          to: 3,
          icon: "trip",
        },
      ],
    },
    circus: {
      title: "Виза на три дня",
      text: "Ждали полгода, дали на выходные. Бегом в город «{to}»! Если пройдёте круг, получите 200 монет",
      more: [
        {
          title: "Дракон на пенсии",
          text: "Дышит огнём по расписанию и берёт только злотые. Езжайте в город «{to}». За полный круг 200 монет",
          to: 18,
        },
      ],
    },
    bakery: {
      title: "Мальдивы отменяются",
      text: "Карта за границей не работает, зато чак-чак работает. Езжайте в город «{to}». За полный круг 200 монет",
      more: [
        {
          title: "Белые ночи",
          text: "Темноты нет, мосты развели, такси по цене самолёта. Езжайте в город «{to}». За полный круг 200 монет",
          to: 13,
        },
      ],
    },
    nearUtility: {
      art: "world/event-power",
      scene: true,
      title: "Газ обиделся",
      text: "Политики поссорились, счёт пришёл вам. Идите к ближайшей службе. Если она чужая, бросьте кубики и заплатите 10× сумму",
      more: [
        {
          title: "Чужая розетка",
          text: "Вилка не подошла, а переходник стоит как отель. Идите на клетку «{to}». За полный круг 200 монет",
          to: 12,
        },
      ],
    },
    nearStation: {
      art: "world/event-transport",
      scene: true,
      title: "Небо закрыто",
      text: "Самолёт облетает три страны, поездом быстрее. Идите к ближайшему хабу. Если он чужой, заплатите двойную аренду",
      more: [
        {
          title: "Забастовка",
          text: "Бастуют все, кроме цен. Ходит один поезд: «{to}». За полный круг 200 монет",
          to: 35,
        },
        {
          title: "Дрон над аэропортом",
          text: "Все рейсы стоят, и только дрон улетел по расписанию. Вам на поезд: «{to}». За полный круг 200 монет",
          to: 25,
        },
      ],
    },
    dividends: {
      art: "world/bank",
      title: "Белорусские креветки",
      text: "Моря нет, а экспорт есть. За обход санкций получите {cash} монет",
      more: [
        {
          title: "Параллельный импорт",
          text: "Телефон ехал к вам через пять стран и повидал больше вас. Получите {cash} монет",
          cash: 80,
        },
      ],
    },
    pass: {
      art: "world/event-ticket",
      scene: true,
      title: "Почётный консул",
      text: "Страну никто не признал, зато паспорт настоящий. Бесплатный выход из тюрьмы. Можно сохранить или продать",
      more: [
        {
          title: "Помилование не глядя",
          art: "world/event-ticket-2",
          text: "Президент подписал всю стопку, вы лежали в середине. Бесплатный выход из тюрьмы. Можно сохранить или продать",
        },
        {
          title: "Обмен",
          art: "world/event-ticket-3",
          text: "Вас обменяли на двух шпионов и одного блогера. Бесплатный выход из тюрьмы. Можно сохранить или продать",
        },
      ],
    },
    back: {
      art: "world/event-back",
      scene: true,
      title: "Разворот над Атлантикой",
      text: "Пока вы летели, Трамп написал пост. Вернитесь на {back} клетки назад",
      more: [
        {
          title: "Спутник заглушили",
          art: "world/event-back-2",
          text: "По карте вы уже час плывёте по лётному полю. Вернитесь на {back} клетки назад",
          back: 4,
        },
      ],
    },
    jail: {
      title: "Не тот мем",
      text: "Пограничник полистал ваш телефон и не засмеялся. Отправляйтесь прямо в тюрьму без выплаты за круг",
      more: [
        {
          title: "Лишний йогурт",
          text: "В баночке 120 миллилитров вместо ста, сапёры уже выехали. Отправляйтесь прямо в тюрьму без выплаты за круг",
        },
        {
          title: "Фото на память",
          text: "Красивый мост оказался секретным объектом. Отправляйтесь прямо в тюрьму без выплаты за круг",
        },
      ],
    },
    repairAll: {
      art: "world/event-repair-all",
      scene: true,
      title: "Сделаем отель снова великим",
      text: "Золотой лифт, золотой кран, золотой счёт. Заплатите {house} монет за дом и {hotel} за отель",
      more: [
        {
          title: "Туристический налог",
          art: "world/event-repair-all-2",
          text: "Город устал от туристов, но не от их денег. Заплатите {house} монет за дом и {hotel} за отель",
          house: 30,
          hotel: 90,
        },
      ],
    },
    speeding: {
      art: "world/event-speeding",
      scene: true,
      title: "Лоукостер",
      text: "Билет стоил 9 монет, но рюкзак на сантиметр толще рамки. Доплатите {cash} монет",
      more: [
        {
          title: "Кофе с видом",
          art: "world/event-speeding-2",
          text: "Эспрессо недорогой, а вот смотреть на собор платно. Заплатите {cash} монет",
          cash: -35,
        },
      ],
    },
    tram: {
      title: "Очередь на границе",
      text: "Автобус стоит вторые сутки, в салоне сыграли свадьбу. Вам на поезд: «{to}». За полный круг 200 монет",
      more: [
        {
          title: "Стыковка 18 часов",
          text: "Дешевле было только пешком. Пересадка здесь: «{to}». За полный круг 200 монет",
          to: 15,
        },
      ],
    },
    townHall: {
      title: "Запись на визу",
      text: "Ближайшее окно в 2031 году, но кто-то не выдержал и отказался. Летите в город «{to}»",
      more: [
        {
          title: "Цель поездки",
          text: "В посольстве вы честно ответили: посмотреть на цены. Летите в город «{to}». За полный круг 200 монет",
          to: 34,
        },
      ],
    },
    chairman: {
      art: "world/event-chairman",
      scene: true,
      title: "Саммит о мире",
      text: "Все пожали руки, сфотографировались и ничего не решили. Банкет за ваш счёт: каждому игроку по {each} монет",
      more: [
        {
          title: "Пошлина на соседей",
          art: "world/event-chairman-2",
          text: "Тарифы ввели против них, а платите почему-то вы. Отдайте каждому игроку по {each} монет",
          each: -45,
        },
      ],
    },
    loan: {
      art: "world/event-loan",
      scene: true,
      title: "Сделка века",
      text: "Вы продали Трампу Гренландию. Она не ваша, но он не спросил. Получите {cash} монет",
      more: [
        {
          title: "Золотой паспорт",
          art: "world/event-loan-2",
          text: "Вы продали гражданство острова, который видно только в отлив. Получите {cash} монет",
          cash: 110,
        },
      ],
    },

    // Дипломатическая почта (chest)
    bankError: {
      art: "world/event-bank-error",
      scene: true,
      title: "Пошлины туда-сюда",
      text: "Утром ввели, днём отменили, вечером вернули с лишним. Получите {cash} монет",
      more: [
        {
          title: "Обменник у выхода",
          art: "world/event-bank-error-2",
          text: "Кассир перепутал покупку с продажей и убежал на самолёт. Получите {cash} монет",
          cash: 85,
        },
      ],
    },
    doctor: {
      art: "world/event-doctor",
      scene: true,
      title: "Пластырь в Америке",
      text: "Страховка покрыла всё, кроме врача, пластыря и воздуха в кабинете. Заплатите {cash} монет",
      more: [
        {
          title: "Укус обезьяны",
          art: "world/event-doctor-2",
          text: "Обезьяна здорова, а вот счёт из клиники кусается сильнее. Заплатите {cash} монет",
          cash: -70,
        },
      ],
    },
    stocks: {
      art: "world/event-stocks",
      scene: true,
      title: "Президентский мемкоин",
      text: "Вы продали его за минуту до обвала. Получите {cash} монет",
      more: [
        {
          title: "Пост в три часа ночи",
          art: "world/event-stocks-2",
          text: "Президент написал слово с ошибкой, и рынок взлетел. Получите {cash} монет",
          cash: 60,
        },
      ],
    },
    award: {
      art: "world/event-award",
      scene: true,
      title: "Премия мира",
      text: "Вы остановили восемь войн, о трёх из них никто не слышал. Получите {cash} монет",
      more: [
        {
          title: "Пассажир года",
          art: "world/event-award-2",
          text: "Вы единственный, кто прочитал правила провоза багажа. Получите {cash} монет",
          cash: 48,
        },
      ],
    },
    taxBack: {
      art: "world/event-tax-back",
      scene: true,
      title: "Tax Free",
      text: "Три часа в очереди, четыре печати, ни одной улыбки. Получите {cash} монет",
      more: [
        {
          title: "Рейс задержан",
          art: "world/event-tax-back-2",
          text: "Самолёт опоздал на девять часов, авиакомпания всё возместит. Получите {cash} монету",
          cash: 1,
        },
      ],
    },
    birthday: {
      art: "world/event-birthday",
      scene: true,
      title: "Торт на досмотре",
      text: "С днём рождения! Крем признали жидкостью. Получите по {each} монет от каждого игрока",
      more: [
        {
          title: "Юбилей у гейта",
          art: "world/event-birthday-2",
          text: "Торта нет, зато поёт весь задержанный рейс. Получите по {each} монет от каждого игрока",
          each: 5,
        },
      ],
    },
    insurance: {
      art: "world/event-insurance",
      scene: true,
      title: "Чемодан нашёлся",
      text: "Он объехал шесть стран без единой визы. За моральный ущерб получите {cash} монет",
      more: [
        {
          title: "Мелкий шрифт",
          art: "world/event-insurance-2",
          text: "Ваш адвокат дочитал договор до конца, и страховая заплакала. Получите {cash} монет",
          cash: 58,
        },
      ],
    },
    hospital: {
      art: "world/event-hospital",
      scene: true,
      title: "Завтрак в аэропорту",
      text: "Круассан, вода и рассрочка на два года. Заплатите {cash} монет",
      more: [
        {
          title: "Роуминг включился сам",
          art: "world/event-hospital-2",
          text: "Вы открыли карту и одно фото кота. Заплатите {cash} монет",
          cash: -95,
        },
      ],
    },
    school: {
      art: "world/event-school",
      scene: true,
      title: "Экзамен для переезда",
      text: "Нужно знать язык лучше того, кто его принимает. Заплатите за курсы {cash} монет",
      more: [
        {
          title: "Курс бюрократии",
          art: "world/event-school-2",
          text: "Урок первый: как получить справку о том, что вам нужна справка. Заплатите за курсы {cash} монет",
          cash: -65,
        },
      ],
    },
    consulting: {
      art: "world/event-consulting",
      scene: true,
      title: "Визовый эксперт",
      text: "В анкете 48 страниц, вы поняли одну. Соседи уже платят за совет. Получите {cash} монет",
      more: [
        {
          title: "Гид поневоле",
          art: "world/event-consulting-2",
          text: "Вы вслух прочитали табличку, и за вами пошла экскурсия. Получите {cash} монет",
          cash: 75,
        },
      ],
    },
    repairRoad: {
      art: "world/event-repair-road",
      scene: true,
      title: "Стена на границе",
      text: "Платить обещали соседи, но они отказались. С вас {house} монет за дом и {hotel} за отель",
      more: [
        {
          title: "Миграционная реформа",
          art: "world/event-repair-road-2",
          text: "Рабочих выслали, и вдруг стало некому строить. С вас {house} монет за дом и {hotel} за отель",
          house: 55,
          hotel: 140,
        },
      ],
    },
    contest: {
      art: "world/event-contest",
      scene: true,
      title: "Фото на паспорт",
      text: "Второе место в конкурсе самых несчастных лиц. Получите {cash} монет",
      more: [
        {
          title: "Одна звезда",
          art: "world/event-contest-2",
          text: "Вы написали, что море солёное, и отзыв признали лучшим. Получите {cash} монет",
          cash: 7,
        },
      ],
    },
    heritage: {
      art: "world/event-heritage",
      scene: true,
      title: "Замороженный счёт",
      text: "Дядино наследство пять лет ждало одну печать. Счёт оттаял. Получите {cash} монет",
      more: [
        {
          title: "Дядя из офшора",
          art: "world/event-heritage-2",
          text: "Всю жизнь он занимал у вас на обед, а остров записан на него. Получите {cash} монет",
          cash: 47,
        },
      ],
    },
  },
};
