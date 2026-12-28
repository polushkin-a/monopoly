# Промпты для Midjourney

Все 36 картинок поля вместе с банком готовы и лежат в `art`. Городок для центра тоже готов. Карты событий и рубашки тоже в игре, рисовать больше ничего не нужно. Промпты ниже остаются на случай переделки. Все фигурки уже в игре.

## Как запускать

1. В Style Reference всегда одна картинка: Лодочная из `art/cell-01.png`. Другие картинки не добавляйте.
2. Копируйте блок целиком, параметры уже внутри.
3. Присылайте сетки по 3–4 штуки одной картинкой, как раньше.
4. Свет слева, не тот цвет и мелкий мусор не повод переделывать: это правится при вставке.
5. Сохраняйте 1024 × 1024, увеличивать не нужно.

## Если вышло не то

| Проблема | Что поменять |
| --- | --- |
| Лезут доски, вода, синяя крыша из Лодочной | `--sw 100`, затем `--sw 50` |
| Слишком объёмно или много контуров | `--sw 300` |
| Земля плоская, вытянута или повёрнута | Добавить ту же Лодочную как Image Prompt с `--iw 0.5` |
| Много мелочей | Добавить в начало `Very simple` и поставить `--stylize 50` |

## Сюрприз, розовая колода, 8

### Ближайшее предприятие, `event-power`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. One big glowing yellow light bulb on a round brass socket and one big glossy blue water drop standing side by side, short black cable with a plug in front of the bulb, short copper pipe with a red valve in front of the drop, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Ближайший транспорт, `event-transport`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Small red tram on short rails, small white and blue boat on a patch of turquoise water beside it, small blue and cream striped airship floating low above them, one blank round blue stop sign on a post, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Выход из тюрьмы, `event-ticket`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Short thick blue stone wall with a wide open gate of steel bars, one big golden key with a bright red ribbon leaning against the wall, open golden padlock on the ground, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Назад на 3 клетки, `event-back`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. One big glossy red arrow curved backwards in a U-turn shape, standing on a path of exactly three large round stepping stones, one small green bush, filling almost the entire base. Compact square base of smooth clean green lawn with only two or three grass tufts and plain brown soil with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Общий ремонт, `event-repair-all`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Small cream house with a red pitched roof surrounded by simple wooden scaffolding, leaning ladder, big open bucket of blue paint with a paint roller, neat stack of orange bricks, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Штраф за превышение, `event-speeding`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Small shiny red sports car, big speed camera on a thick pole with a bright yellow flash, two orange traffic cones, filling almost the entire base. Compact square base of smooth grey asphalt with one white stripe with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Председатель правления, `event-chairman`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big red velvet armchair with a golden frame, tall black top hat with a golden band lying on the seat, five small equal stacks of plain gold coins in a row in front, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Выплата по займу, `event-loan`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big golden balance scale with two wide pans, tiny cream house with a red roof on the left pan, heap of plain gold coins on the right pan, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

## Письмо, жёлтая колода, 13

### Банковская ошибка, `event-bank-error`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big round-cornered teal steel safe with a wide open door, far too many plain gold coins spilling out onto the ground, one overfilled plain money bag, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Счёт от врача, `event-doctor`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big red doctor's bag with a white heart emblem, silver stethoscope draped over it, one big green medicine bottle, two large colorful pills, one long blank paper bill, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Продажа акций, `event-stocks`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Four chart columns rising like steps from left to right in teal, yellow, orange and pink, one big green arrow climbing above them, one stack of plain gold coins, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Городская премия, `event-award`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big golden trophy cup with two handles and a star emblem on a round purple pedestal, long red ribbon around the pedestal, a few big confetti pieces, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Возврат налога, `event-tax-back`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. One huge open white envelope with an orange lining standing upright, seven plain gold coins flying up out of it in an arc, broken red wax seal, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### День рождения, `event-birthday`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big three-tier birthday cake with pink icing and five burning candles, three wrapped gift boxes, two balloons on strings, filling almost the entire base. Compact square base of smooth clean green lawn with only two or three grass tufts and plain brown soil with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Страховая выплата, `event-insurance`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Tiny cream house with a blue roof standing safe under one huge open red and white umbrella, small grey cloud above with a few big blue raindrops, one puddle, filling almost the entire base. Compact square base of smooth clean green lawn with only two or three grass tufts and plain brown soil with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Больничные расходы, `event-hospital`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. White hospital building with a mint green flat roof and a big red heart emblem above wide glass doors, small white and red ambulance with a blue light in front, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Оплата обучения, `event-school`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Small red brick school with a bell tower and a blue roof, big yellow school backpack in front, big blank green chalkboard on a stand, two giant colored pencils, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Гонорар за консультацию, `event-consulting`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Big brown leather briefcase with golden locks, two big blank speech bubbles standing behind it, one teal and one orange, one stack of plain gold coins, one fountain pen, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Время ремонта, `event-repair-road`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Chunky yellow road roller, three orange traffic cones, one red and white striped barrier, small pile of gravel with a shovel, filling almost the entire base. Compact square base of smooth grey asphalt with one white stripe with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Приз в конкурсе, `event-contest`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Blank winners podium with three steps in blue and white, one big silver medal on a blue ribbon on the second step, big bouquet of pink flowers, small golden tiara on a cushion, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

### Наследство, `event-heritage`

```text
High isometric view from above, camera looking down at 35 degrees, one corner of the square base exactly at the bottom center. Open old wooden chest with golden fittings full of plain gold coins and big jewels, one antique silver candlestick, one empty golden picture frame leaning against the chest, filling almost the entire base. Compact square base of beige pavement with a very thick chunky edge like a solid block, both sides equal length. Light from the upper right: right-facing walls bright, left-facing walls in soft lavender shadow. Stylized casual game building illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details, plain white background, centered, full object visible --ar 1:1 --style raw --stylize 100 --sw 200 --no low camera, eye level view, light from the left, empty ground, wide base, thin base, rounded base, gradients, 3d render, giant objects on roof, asian architecture, text, letters, numbers, logo, watermark, characters, people, scratches, cracks, black outlines, dollar sign, currency symbols
```

## Карточки, для которых рисовать ничего не нужно, 7

На них пойдут готовые картинки клеток.

| Карточка | Картинка |
| --- | --- |
| На вокзал! | `cell-00` |
| В цирк! | `cell-24` |
| В пекарню! | `cell-11` |
| Билет на трамвай | `cell-05` |
| Визит в ратушу | `cell-39` |
| В тюрьму! | `cell-30` |
| Дивиденды банка | `bank` |

## Рубашки колод, 2

Вертикальные, рисунок до самых краёв.

### Сюрприз, `back-chance`

```text
Flat decorative vertical poster seen straight from the front, symmetrical layout: one big cream circle in the center with a bright pink gift box with a golden bow inside it, coral pink background with a sparse pattern of small stars and confetti, row of simple city houses in darker pink along the bottom edge with one smooth wave line below them. Artwork fills the whole image edge to edge. Stylized casual game illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details --ar 5:7 --style raw --stylize 100 --sw 50 --no perspective, isometric, table, hands, stack of cards, mockup, border, frame, rounded corners, water, boat, gradients, 3d render, text, letters, numbers, logo, watermark, characters, people, black outlines
```

### Письмо, `back-chest`

```text
Flat decorative vertical poster seen straight from the front, symmetrical layout: one big cream circle in the center with a white envelope with a red wax seal inside it, golden yellow background with a sparse pattern of small stars and postage stamps, row of simple city houses in darker orange along the bottom edge with one smooth wave line below them. Artwork fills the whole image edge to edge. Stylized casual game illustration, hand-painted 2D look, chunky simplified shapes, large flat clean color areas with hard-edged shadows, bright saturated colors, crisp cel shading, no outlines, only a few large details --ar 5:7 --style raw --stylize 100 --sw 50 --no perspective, isometric, table, hands, stack of cards, mockup, border, frame, rounded corners, water, boat, gradients, 3d render, text, letters, numbers, logo, watermark, characters, people, black outlines
```
