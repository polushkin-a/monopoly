# Промпты для Midjourney, издание «Города мира»

Плоский рисунок с характером: земля ровная, но каждый дом наклонён по-своему и сужается клином, крыши острые и изогнутые, тени вырезаны острыми формами, по крышам и кустам идут тонкие цветные линии. Без бликов и градиентов.

Города, вокзалы, службы, сборы, «Диппочта» и «Шанс» рисуются сценой с небом и закрывают всю клетку. Углы, банк, фишки и карточки событий нужны на белом фоне, их я вырезаю.

| Страна         | Главный цвет    | На поле |
| -------------- | --------------- | ------- |
| Иран           | chocolate brown | #8b4513 |
| Беларусь       | sky blue        | #4cb6e0 |
| Россия         | raspberry pink  | #d93870 |
| Польша         | warm orange     | #f58220 |
| Чехия          | warm red        | #e31b23 |
| Франция        | ochre yellow    | #f2be28 |
| Великобритания | leaf green      | #1fb25a |
| США            | deep royal blue | #0072bb |

## Как запускать

1. В Style Reference для всех промптов поставьте две картинки: Париж `art/world/29.png` и Москву `art/world/14.png`. Остальное уберите.
2. Копируйте блок целиком одной строкой. Всё после `--no` — это список запретов. Niji не включайте.
3. Начните с первой партии, затем идите по порядку. Присылайте выбранные картинки в полном размере.
4. Главное держите в середине: на карточке видна средняя часть картинки, края срезаются.

## Если вышло не то

| Проблема                              | Что поменять                                                |
| ------------------------------------- | ----------------------------------------------------------- |
| Стиль слабо похож на Париж            | Дописать `--sw 300`                                         |
| Везде парижские дома и красный навес  | Дописать `--sw 50`                                          |
| Кадр завален набок                    | Дописать `--sw 50` или повторить                            |
| Дома стоят скучно и ровно             | Дописать `--sw 200`                                         |
| Верх башни обрезан                    | Повторить или сделать Zoom Out                              |
| Каша из домов                         | Убрать из описания один-два дома                            |
| Достопримечательность не узнать       | Приложить её фото как Image Prompt и дописать `--iw 0.5`    |
| Всё уходит в красный, перекрашу и сам | В Style Reference заменить Париж на Минск `art/world/9.png` |
| Появились блики                       | `--stylize 50` и повторить                                  |

## Начните с этих, 4

### Лондон, `world-34`, готово

```text
Stylized flat vector illustration of London, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. Big Ben with a dark green pointed roof and a round clock without numerals rises high in the middle and is recognized first. Tightly around it four white terraced houses with green doors and chimneys, a cathedral with a big grey dome behind, a red double-decker bus and a red telephone booth in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant leaf green, with ochre yellow, warm red, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Москва, `world-14`, готово

```text
Stylized flat vector illustration of Moscow, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. Saint Basil's Cathedral with a tall tent roof and four striped onion domes rises high in the middle and is recognized first. Tightly around it a brick red Kremlin tower with a green pointed roof, one tall stepped cream skyscraper with a spire behind, two pink houses. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant raspberry pink, with white, leaf green, ochre yellow, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Ницца, `world-26`, готово

```text
Stylized flat vector illustration of Nice, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A wide cream seaside hotel with a big pink dome on the corner tower rises high in the middle and is recognized first. Tightly around it three narrow yellow and pink houses with shutters, two palm trees, a sandy beach with one striped umbrella and blue sea in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant ochre yellow, with royal blue, raspberry pink, sky blue, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Нью-Йорк, `world-39`, готово

```text
Stylized flat vector illustration of New York, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A tall stepped skyscraper with a long spire rises high in the middle and is recognized first. Tightly around it four dark blue and cream skyscrapers of different height, two old brick red houses with a round wooden water tank on the roof, the small mint green Statue of Liberty on blue water in front, one yellow taxi. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant deep royal blue, with ochre yellow, mint green, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Иран и Беларусь, 5

### Исфахан, `world-01`, готово

```text
Stylized flat vector illustration of Isfahan, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A mosque with one big smooth turquoise dome, a deep pointed arch and two slim minarets rises high in the middle and is recognized first. Tightly around it four sand brown flat-roofed houses with arched windows and small domes, a low bridge with three arches in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant chocolate brown, with turquoise, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Тегеран, `world-03`, готово

```text
Stylized flat vector illustration of Tehran, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. The white Azadi Tower with four wide curved legs and a big pointed arch rises high in the middle and is recognized first. Tightly around it four brown apartment blocks of different height with small balconies, two round trees, one snowy mountain behind. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant chocolate brown, with turquoise, white, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Гродно, `world-06`, готово

```text
Stylized flat vector illustration of Grodno, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. An old castle with a round gate tower and a light blue dome rises high in the middle and is recognized first. Tightly around it a small white baroque church with two towers, three narrow old town houses with light blue roofs, an arched stone bridge in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant sky blue, with white, warm brown, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Брест, `world-08`, готово

```text
Stylized flat vector illustration of Brest, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A terracotta fortress gate with four round towers and three dark arches rises high in the middle and is recognized first. Tightly around it three low cream houses with light blue roofs, a small church with one onion dome, one big old street lantern in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant sky blue, with terracotta, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Минск, `world-09`, готово

```text
Stylized flat vector illustration of Minsk, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. The National Library shaped like a huge faceted light blue glass diamond on a round base rises high in the middle and is recognized first. Tightly around it two tall stepped cream towers with pointed tops, two cream apartment houses with light blue roofs, a strip of blue river in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant sky blue, with white, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Россия и Польша, 5

### Казань, `world-11`, готово

```text
Stylized flat vector illustration of Kazan, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A white mosque with a big light blue dome and four slim minarets rises high in the middle and is recognized first. Tightly around it a white fortress wall with a round tower, a tall stepped brick red tower, two pink wooden houses with carved window frames. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant raspberry pink, with white, sky blue, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Санкт-Петербург, `world-13`, готово

```text
Stylized flat vector illustration of Saint Petersburg, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A raised drawbridge over a strip of blue water in front rises high in the middle and is recognized first. Tightly around it a slim golden spire of a cathedral behind it, a long pink palace with white columns, two canal houses, one big golden dome. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant raspberry pink, with white, royal blue, ochre yellow, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Гданьск, `world-16`, готово

```text
Stylized flat vector illustration of Gdansk, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A medieval dark brown wooden port crane between two round towers rises high in the middle and is recognized first. Tightly around it four tall narrow merchant houses with stepped gables in orange, cream and brick red, one small sailboat on a strip of blue water in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm orange, with brick red, dark brown, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Краков, `world-18`, готово

```text
Stylized flat vector illustration of Krakow, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A gigantic green dragon statue on a high grey rock, as tall as a church tower, rises in the middle and is recognized first: raised head, open wings, long curled tail, a big bright orange flame bursts from its open mouth into the sky. Right behind it a brick church with two square towers of different height, the taller one with a golden crown. At its foot a long market hall with a row of white arches and three orange houses with steep roofs. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm orange, with brick red, ochre yellow, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Варшава, `world-19`, готово

```text
Stylized flat vector illustration of Warsaw, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. The tall stepped cream Palace of Culture with a long spire rises high in the middle and is recognized first. Tightly around it four narrow old town houses in orange, cream and brick red, one modern glass skyscraper behind, a small red tram in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm orange, with brick red, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Чехия и Франция, 5

### Карловы Вары, `world-21`, готово

```text
Stylized flat vector illustration of Karlovy Vary, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A white spa colonnade with six columns and a hot spring with a column of steam rises high in the middle and is recognized first. Tightly around it four tall ornate spa houses in cream and brick red with small towers, standing on a green hillside, a small bridge over a stream in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm red, with ochre yellow, white, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Брно, `world-23`, готово

```text
Stylized flat vector illustration of Brno, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A cathedral with two very slim dark pointed towers on a green hill rises high in the middle and is recognized first. Tightly around it five cream houses with red roofs at the foot of the hill, a white villa with a flat roof, a small red tram in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm red, with ochre yellow, leaf green, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Прага, `world-24`, готово

```text
Stylized flat vector illustration of Prague, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. The huge gothic Saint Vitus Cathedral stands on the castle hill high in the middle and is recognized first: dark stone walls, two pointed front towers with openwork spires and one taller bell tower with a green baroque dome, flying buttresses, long steep roof. Below the hill the old town: a clock tower with one big round astronomical clock without numerals, five cream houses with steep red roofs, a stone bridge with three arches over a blue river in front. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm red, with ochre yellow, royal blue, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Лион, `world-27`, готово

```text
Stylized flat vector illustration of Lyon, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A white basilica with four stout towers on a green hill rises high in the middle and is recognized first. Tightly around it five tall narrow houses along the river, a small restaurant with a striped awning, a stone bridge in front with one small pale stone lion on its end post, no taller than a door. Houses are mostly cream and sand, two of them soft ochre yellow, with muted blue roofs. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and sand, with soft ochre yellow, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no giant statue, red walls, red roofs, tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Париж, `world-29`, готово

```text
Stylized flat vector illustration of Paris, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A stout Eiffel Tower in one warm bronze mustard color, with four heavy legs and big round arches rises high in the middle and is recognized first. Tightly around it three cream Haussmann houses with dark blue mansard roofs, small balconies and chimneys, a corner cafe with a red awning and two tables, a small white church with three domes on a hill behind, two round trees. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant ochre yellow, with royal blue, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Великобритания и США, 3

### Эдинбург, `world-31`, готово

```text
Stylized flat vector illustration of Edinburgh, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A grey castle with toothed walls on a high dark rock rises high in the middle and is recognized first. Tightly around the foot of the rock five tall narrow houses with chimneys, a pointed gothic monument, a small square with a stone column and one small pale stone unicorn on its top, no bigger than a window. Houses are mostly light grey and cream, two of them soft sage green, with dark green roofs. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly light grey and cream, with soft sage green, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no giant statue, red walls, red roofs, tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Манчестер, `world-32`, готово

```text
Stylized flat vector illustration of Manchester, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A gothic town hall with a tall pointed clock tower without numerals rises high in the middle and is recognized first. Tightly around it an old cotton mill with rows of large windows and one round chimney, three small terraced houses, a narrowboat on a canal in front, one small bee emblem on the mill wall, no bigger than a window. Buildings are mostly cream and light grey, two of them soft sage green, with dark green roofs. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and light grey, with soft sage green, sand, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no giant statue, red walls, red roofs, tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Лос-Анджелес, `world-37`, готово

```text
Stylized flat vector illustration of Los Angeles, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. A white observatory with a big dark blue dome on a low hill rises high in the middle and is recognized first. Tightly around it three skyscrapers of different height, two white villas, three very tall palm trees, a low roadside cafe with one small doughnut sign on the roof, no bigger than its door, a small convertible car in front. Buildings are mostly white and sand, the skyscrapers muted blue. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly white and sand, with muted blue, dark blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no giant statue, red walls, red roofs, tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Хабы, службы и сборы, 8

### Хитроу Экспресс, `world-35`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. An airport railway station: one big curved glass and steel roof over the platform, a modern light grey train with a long sloped nose and one raspberry pink stripe under it. Beside it only a slim airport control tower and a small white airplane taking off in the sky. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly light grey and cream, with muted blue, soft raspberry pink, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Вокзал Минск-Пасс., `world-05`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. The main railway station of Minsk, low and very wide: a broad white roof curved like a wide arc, under it a dark bronze glass front that bulges forward in the center, a small glass pyramid on top of the center, two wide white diagonal staircases with thin yellow edges that run down from both sides to a small red entrance. Beside it only the two Gates of Minsk, one on the left and one on the right: twin cream stone towers with stepped tops and corner turrets, a big round clock without numerals on the left tower. A modern electric train, white with a wide light blue stripe and a rounded front, stands on a straight track along the whole front, seen from the side, large and clearly visible, lower than the building. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and light grey, with dark bronze, soft sky blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Краков-Главный, `world-15`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. The old main railway station of Krakow: a long two-storey cream palace with rows of tall arched windows, a taller central part with a round clock without numerals, soft green roofs. Beside it only a short platform with a light canopy. A classic dark blue electric locomotive with a pantograph and two cream carriages stands on a straight track along the whole front, seen from the side, large and clearly visible, lower than the building. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and light grey, with soft terracotta, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Гар-дю-Нор, `world-25`

```text
Stylized flat vector illustration of one building, modern board game box art. The Gare du Nord railway station in Paris, seen straight from the front: a wide pale stone facade, in the center a tall pavilion with a low triangular gable and one huge half-round arched window, a smaller arched window close on each side of it, two lower wings with a smaller gable at both ends, flat stone pilasters, a row of small standing stone statues along the roof edge and one on the very top. Beside it only two old street lamps. A dark blue high-speed train with a long pointed nose and one thin golden stripe stands on a straight track along the whole front, seen from the side, large and clearly visible, lower than the building. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and light grey, with muted blue, sand, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no grand central terminal, new york, skyscraper, city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Энергосеть, `world-12`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. An old city power station: a big brick hall in sand color with tall arched windows and two tall round chimneys, a small yellow lightning sign above the door. Beside it only two power line pylons with a few wires and a small transformer box. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly sand and light grey, with soft ochre yellow, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Водоканал, `world-28`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. An old round stone water tower with a wide top and a pointed teal roof. Beside it only a low pump house with arched windows, one thick blue pipe along the wall and a small street water pump with a round basin. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly light grey and cream, with soft sky blue, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Визовый сбор, `world-04`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. A consulate: a cream mansion with four columns, a blue door, a balcony, one plain blue flag on the roof, a small plain round stamp emblem above the door. Beside it only a small border booth with a striped barrier and two suitcases on the pavement. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and sand, with muted blue, soft brown, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Налог на роскошь, `world-38`, готово

```text
Stylized flat vector illustration of one building, modern board game box art. A luxurious old jewellery store on a street corner: a tall cream building with a round dome, big shop windows, a striped awning, a small light blue diamond emblem above the door. Beside it only two street lamps and a long dark blue vintage car. The building stands on level ground, fills most of the picture and is drawn playfully: walls lean and taper a little, roof lines swoop. No town around, only open sky behind. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Calm clean colors: mostly cream and light grey, with soft gold, muted blue, dark green. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no city skyline, old town, row of houses, giant objects, red walls, red roofs, tilted horizon, cropped wall in the foreground, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Углы, почта, шанс, банк и рубашки, 9

### Аэропорт, `world-00`, готово

```text
Stylized flat vector illustration, modern board game box art. A small airport. Tall control tower with a wide glass top, low terminal with one long window, white passenger airplane taking off above it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm red, with sky blue, white, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Тюрьма для Meshy, `world-10`, готово

Один рисунок пойдёт и в карточку, и в модель на поле. В Image Prompt положите нынешнюю тюрьму `art/cell-10.png`: она держит ракурс и двор. В Style Reference Париж и Москва.

```text
Stylized vector illustration of a small square prison fort on a thin flat square cream stone base, seen from high above at a steep angle, the whole base is visible. The big empty flat square yard in the middle is open to the sky and is the main thing in the picture, it takes more than half of the fort. Around it low thin cream stone walls with a few big simple battlements. Four short square corner towers no more than twice as tall as the walls, three with flat tops and one watchtower with a swooping pointed orange roof. In the middle of the front wall one wide arched gate with five thick dark blue bars and a big golden padlock above it. One small brown suitcase stands outside next to the gate. The towers lean a little and taper like wedges, the ground is level. Few large details, chunky simple shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes. Calm clean colors: mostly cream and light grey stone, deep teal blue battlements, warm orange roof and yard floor, a little ochre yellow. One compact object, isolated on a plain white background --ar 1:1 --iw 1 --sw 100 --style raw --stylize 50 --no roof over the yard, buildings in the yard, objects in the yard, tall castle, high walls, flags, flagpole, thin parts, small bricks, cracks, rubble, sky, clouds, grass, trees, glossy highlights, reflections, glow, gradients, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

Выбирайте вариант, где двор широкий и пустой, а стены низкие: фигурки стоят внутри, и их должно быть видно. В Meshy: Image to 3D, с текстурой, GLB. Поворот и размер подгоню сам.

### Duty Free, `world-20`, готово

```text
Stylized flat vector illustration, modern board game box art. One big green shopping bag with a blank front, a perfume bottle, a box of chocolates with a ribbon and round sunglasses beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with raspberry pink, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Депортация, `world-30`, готово

```text
Stylized flat vector illustration, modern board game box art. One blue suitcase standing in front of a red round no entry sign on a pole, small white airplane flying away behind it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant deep royal blue, with warm red, white, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Диппочта, `world-mail`, готово

```text
Stylized flat vector illustration, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. Closed dark blue diplomatic mail bag tied with a red cord and a big red wax seal, one blank white envelope in front. It stands as tall as a house on a small square, an embassy with two columns and a blue door behind it. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant deep royal blue, with warm red, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Шанс, `world-chance`, готово

```text
Stylized flat vector illustration, modern board game box art. Playful crooked buildings on level ground: every house leans a little in its own direction and tapers like a wedge, steep pointed roofs of different height with swooping edges, the main landmark is slightly bent too. One big thick orange question mark with a blank luggage tag hanging on it, a small golden star on each side. It is as tall as a house and stands on a small square, three small leaning houses behind it. Everything else is lower. Free sky above and at both sides. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the roofs and bushes, simple window grids. Rich clean colors: dominant warm orange, with ochre yellow, deep teal blue, dark green, cream. Full scene that fills the whole square, plain flat pale teal sky, two round ball trees and a thin row of low dark green bushes at the very bottom --ar 1:1 --style raw --stylize 100 --no tilted horizon, cropped wall in the foreground, straight symmetrical row of houses, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Центробанк, `world-bank`, готово

```text
Stylized flat vector illustration, modern board game box art. A white classical central bank. Triangular pediment with one plain gold coin, six columns, dark blue double door, wide steps, one small blue globe on the roof. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant white, with ochre yellow, deep royal blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Рубашка «Шанс», 5:7, `world-back-chance`, готово

```text
Playing card back design, full bleed, one big thick question mark in a large round medallion in the center, wide plain sun rays behind it, a small star in each corner, cream border line along the edge, symmetrical. Stylized flat vector illustration, modern board game art. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the medallion. Rich clean colors: dominant warm orange, with deep teal blue, dark green, cream. Straight flat view --ar 5:7 --style raw --stylize 100 --no perspective, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, table, rounded corners, buildings
```

### Рубашка «Диппочта», 5:7, `world-back-mail`, готово

```text
Playing card back design, full bleed, one closed envelope with a big round wax seal in a large round medallion in the center, wide plain sun rays behind it, a small star in each corner, cream border line along the edge, symmetrical. Stylized flat vector illustration, modern board game art. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the medallion. Rich clean colors: dominant deep royal blue, with warm red, deep teal blue, dark green, cream. Straight flat view --ar 5:7 --style raw --stylize 100 --no perspective, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, table, rounded corners, buildings
```

## Центр поля, 2

В Image Prompt положите нынешний центр `art/center.png`: он держит ракурс, расстановку и размер домиков. В Style Reference только Париж и Москва, с малым весом `--sw 100`: города на них крупные, и при большом весе дома вырастают на пол-лужайки.

Домики нужны маленькие и у краёв: кубики катаются по середине и отскакивают от стен. Пустая площадка в ближнем углу остаётся под две колоды.

### Городок со всего света для Meshy, `world-center`, готово

```text
Stylized vector illustration of a wide open town park on a square board game platform, seen from very high above at a steep angle, the whole platform is visible with a low cream stone border. Nine big square lawns in three rows divided by broad straight cream paths. Empty flat grass is the main thing in the picture and covers most of it. Miniature toy houses like tiny game pieces stand far from the center, in pairs, pressed to the outer border: each one is very small, one storey, one door, one window, a simple pointed roof, no taller than a path is wide, and covers less than a tenth of its lawn. Roofs of different countries: dark blue, orange stepped gable, steep red, small turquoise dome, small striped onion dome, light blue, green. In the middle lawn a low small fountain with a little blue and green globe, around it a flat compass rose of light and dark paving stones. One corner lawn has no houses, only an empty flat cream paved square. A few tiny round ball trees no taller than the houses. Every house leans a little and tapers like a wedge. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes. Calm clean colors: soft sage green lawns, cream paths, with deep teal blue, warm orange, ochre yellow, raspberry pink. Isolated on a plain white background --ar 1:1 --iw 2 --sw 100 --style raw --stylize 50 --no big houses, large buildings, tall buildings, multi-storey houses, towers, mansions, row of houses, skyline, close-up, giant statue, landmark, houses in the center, sky, clouds, glossy highlights, reflections, glow, gradients, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, cars
```

Выбирайте вариант, где домики не сливаются друг с другом и видны все четыре угла площадки. В Meshy: Image to 3D, одна модель, с текстурой, GLB. Файл можно прислать как есть, поворот, размер и стены для кубиков я подгоню сам.

### Запасной: плоская карта сверху, без Meshy, `world-center-flat`

Печатается прямо на поле, как сами клетки. Для кубиков остаётся открытое поле, отскакивать им будет не от чего, кроме колод и бортов. Image Prompt здесь не нужен.

```text
Stylized flat vector illustration, square city map seen straight from above, exact top view without perspective. In the middle a round plaza with a big compass rose of light and dark paving stones and a small round blue pool in its center. Four wide cream avenues run from the plaza to the middle of each side. Between them soft sage green parks with tiny roofs seen from above only along the outer edges: dark blue mansard, orange, red, turquoise dome, striped onion dome, green. One narrow blue canal with two small bridges crosses a corner. The lower left park has no roofs, only an empty flat cream paved square. Round ball trees with short hard shadows, a thin dashed flight route with one tiny white airplane crosses the map. Calm composition with a lot of free lawn. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges. Calm clean colors: soft sage green, cream, deep teal blue, warm orange, ochre yellow, raspberry pink. Full bleed, fills the whole square --ar 1:1 --style raw --stylize 100 --no perspective, isometric, side view, horizon, frame, border, 3d render, tall buildings, skyscrapers, giant statue, landmark, crowded houses, houses in the center, sky, clouds, glossy highlights, reflections, glow, gradients, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, cars
```

## Домик и отель, 2

Ставятся на цветную полосу города: до четырёх домиков в ряд или один отель. На поле они совсем маленькие, поэтому формы крупные, деталей почти нет. Домик зелёный, отель красный, как значки на карточках. В Style Reference Париж и Москва, Image Prompt не нужен.

### Домик для Meshy, `world-house`

```text
Stylized vector illustration of one single small toy house, a board game token, seen from above at a steep angle, front side turned to the viewer. Narrow and compact, one storey, the short gable wall with the door is in front, the house is a little deeper than wide. Plain cream walls that taper like a wedge, one big dark teal door, one small square window above it. A big heavy swooping pointed roof in bright leaf green covers most of the house and hangs over the walls, one short thick crooked chimney in warm orange. The house leans a little, its bottom is flat and level. Very few large details, chunky simple shapes that stay readable at the size of a fingernail. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes. Clean colors: leaf green, cream, dark teal, a little warm orange. Isolated on a plain white background, the whole object is visible with free space around it --ar 1:1 --sw 100 --style raw --stylize 50 --no ground plate, garden, trees, bushes, fence, other houses, street, thin parts, antenna, flags, small bricks, shingles, many windows, sky, clouds, glossy highlights, reflections, glow, gradients, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Отель для Meshy, `world-hotel`

```text
Stylized vector illustration of one single grand hotel, a board game token, seen from above at a steep angle, long front side turned to the viewer. Wide and compact, about one and a half times wider than deep, three storeys, clearly bigger than a cottage. Plain cream walls that taper like a wedge, one row of three big dark teal windows, one wide dark teal door under a thick golden awning. A big heavy swooping mansard roof in warm red covers the whole top, in the middle of the roof one thick golden ball on a short red turret. The hotel leans a little, its bottom is flat and level. Very few large details, chunky simple shapes that stay readable at the size of a fingernail. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes. Clean colors: warm red, cream, dark teal, a little ochre yellow. Isolated on a plain white background, the whole object is visible with free space around it --ar 1:1 --sw 100 --style raw --stylize 50 --no ground plate, garden, trees, bushes, fence, other houses, street, thin parts, antenna, flags, small bricks, shingles, many windows, sky, clouds, glossy highlights, reflections, glow, gradients, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

Выбирайте варианты, где крыша большая и сразу видна сверху. В Meshy: Image to 3D, с текстурой, GLB, каждый отдельным файлом. Размер и поворот подгоню сам.

## Фишки, 8

Все восемь уже в игре картонными фишками, вырезанными из рисунков. Пришлёте модель из Meshy, она заменит картонную.

### Самолёт, `world-piece-0`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Short chubby passenger airplane with small rounded wings, eyes on the cockpit window, dreamy and a little absent-minded. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant sky blue, with white, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Чемодан, `world-piece-1`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Old thick travel suitcase with a rounded handle and two metal corners, sleepy eyes on the front, calm and patient. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant violet, with warm brown, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Компас, `world-piece-2`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Thick round pocket compass standing on its edge with a ring on top, eyes on the dial above one red and white needle, serious and a little stubborn. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant ochre yellow, with warm red, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Глобус, `world-piece-3`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Round globe on a short wide stand, big simple green continents, one sceptical raised eyebrow, thoughtful. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant leaf green, with sky blue, warm brown, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Паспорт, `world-piece-4`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Thick closed passport booklet standing upright with a plain golden circle on the cover, reserved eyes above it, strict but kind. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant warm red, with ochre yellow, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Поезд, `world-piece-5`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Short chubby steam locomotive with thick wheels and a wide smokestack, heavy eyelids, slow and reliable. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant slate grey, with warm red, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Яхта, `world-piece-6`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Short chubby sailing yacht with one thick puffed sail, eyes on the hull, shy and quiet. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant turquoise, with white, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

### Камера, `world-piece-7`, готово

```text
Stylized flat vector illustration of one board game character, modern board game box art. Thick vintage photo camera with one big lens as a single eye and a small flash, curious and careful. Small calm eyes, quiet personality, slightly tilted lively pose, bold tapered shape, simple solid body without thin parts. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the body. Rich clean colors: dominant raspberry pink, with dark grey, deep teal blue, dark green, cream. Three-quarter front view, single object, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people, ground, human, hands, second character, happy grin, buildings
```

## Карточки «Шанс», 8

### Газ обиделся, `world-event-power`, готово

```text
Stylized flat vector illustration, modern board game box art. Cast iron radiator wrapped in a knitted scarf, a gas pipe with a big round valve wheel beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ochre yellow, with warm red, light grey, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Небо закрыто, `world-event-transport`, готово

```text
Stylized flat vector illustration, modern board game box art. Front of a blue train on a short piece of track, a tiny white airplane above it flying in a big loop. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant royal blue, with warm red, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Почётный консул, `world-event-ticket`, готово

```text
Stylized flat vector illustration, modern board game box art. Dark green passport with a plain golden circle on the cover, behind it a tiny round island with one palm and a plain flag. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with ochre yellow, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Разворот над Атлантикой, `world-event-back`, готово

```text
Stylized flat vector illustration, modern board game box art. White passenger airplane turning around above blue ocean waves, one thick arrow bent backwards. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ocean blue, with white, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Сделаем отель снова великим, `world-event-repair-all`, готово

```text
Stylized flat vector illustration, modern board game box art. Small three-storey hotel painted completely gold, with a huge golden chandelier over the door and wooden scaffolding at the side. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant gold yellow, with warm brown, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Лоукостер, `world-event-speeding`, готово

```text
Stylized flat vector illustration, modern board game box art. Overstuffed small backpack squeezed into a narrow metal baggage sizer frame, one striped sock sticking out. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant sky blue, with light grey, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Саммит о мире, `world-event-chairman`, готово

```text
Stylized flat vector illustration, modern board game box art. Banquet table with a white cloth, three small plain flags, two microphones, a white dove asleep on top of a big cake. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant white, with ochre yellow, raspberry pink, royal blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Сделка века, `world-event-loan`, готово

```text
Stylized flat vector illustration, modern board game box art. Snowy white island with two tiny wooden houses, tied with a big gift ribbon, a blank price tag hanging on it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant white, with ice blue, warm red, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Карточки «Дипломатическая почта», 13

### Пошлины туда-сюда, `world-event-bank-error`, готово

```text
Stylized flat vector illustration, modern board game box art. Cargo container with two thick arrows on top, one pointing up and one pointing down, plain gold coins pouring out of its open door. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Пластырь в Америке, `world-event-doctor`, готово

```text
Stylized flat vector illustration, modern board game box art. One small sticking plaster lying on a velvet cushion under a glass dome like a jewel, a stack of plain gold coins beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant deep royal blue, with ochre yellow, light beige, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Президентский мемкоин, `world-event-stocks`, готово

```text
Stylized flat vector illustration, modern board game box art. Plain gold coin with a big swooping blond quiff hairstyle sitting on a small rocket, a thick red arrow falling down behind it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ochre yellow, with leaf green, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Премия мира, `world-event-award`, готово

```text
Stylized flat vector illustration, modern board game box art. Golden medal with a white dove on a blue ribbon, behind it a shelf bending under eight small golden cups. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ochre yellow, with royal blue, white, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Tax Free, `world-event-tax-back`, готово

```text
Stylized flat vector illustration, modern board game box art. Shopping bag with a blank front, an endlessly long blank receipt folded around it, two wooden rubber stamps beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant royal blue, with ochre yellow, white, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Торт на досмотре, `world-event-birthday`, готово

```text
Stylized flat vector illustration, modern board game box art. Two-tier birthday cake with three candles riding on a conveyor belt out of an airport x-ray scanner. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant raspberry pink, with sky blue, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Чемодан нашёлся, `world-event-insurance`, готово

```text
Stylized flat vector illustration, modern board game box art. Battered brown suitcase covered with blank colorful stickers, wearing a straw hat and sunglasses, standing on a baggage carousel. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant royal blue, with warm brown, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Завтрак в аэропорту, `world-event-hospital`, готово

```text
Stylized flat vector illustration, modern board game box art. One croissant and a small water bottle on a silver tray, chained with a big padlock, a tall stack of plain gold coins beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ochre yellow, with light grey, sky blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Экзамен для переезда, `world-event-school`, готово

```text
Stylized flat vector illustration, modern board game box art. Leaning tower of six thick dictionaries with a graduation cap on top, two blank speech bubbles beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm red, with sky blue, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Визовый эксперт, `world-event-consulting`, готово

```text
Stylized flat vector illustration, modern board game box art. Huge leaning pile of blank paper forms with round eyeglasses and a magnifying glass on top. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm brown, with ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Стена на границе, `world-event-repair-road`, готово

```text
Stylized flat vector illustration, modern board game box art. Unfinished brick wall standing alone in a meadow, a ladder higher than the wall leaning on it, one empty open wallet in front. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant terracotta, with leaf green, warm brown, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Фото на паспорт, `world-event-contest`, готово

```text
Stylized flat vector illustration, modern board game box art. Framed passport photo of a very sad lemon, a blank silver medal on a pink ribbon hanging on the frame. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant lemon yellow, with raspberry pink, light grey, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Замороженный счёт, `world-event-heritage`, готово

```text
Stylized flat vector illustration, modern board game box art. Old bank safe frozen inside a big melting block of ice, plain gold coins and a red wax seal in front. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ice blue, with dark grey, ochre yellow, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

## Новые истории для карточек, 20

### Помилование не глядя, `world-event-ticket-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Tall leaning stack of papers with a golden ribbon seal on top, a huge black marker pen lying beside it, an open pair of handcuffs in front. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant ochre yellow, with warm red, dark grey, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Обмен, `world-event-ticket-3`, готово

```text
Stylized flat vector illustration, modern board game box art. Small bridge with a striped barrier in the middle, a brown suitcase on one side, a trench coat with a hat and a phone on a tripod on the other side. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant deep teal blue, with warm brown, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Спутник заглушили, `world-event-back-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Yellow taxi standing on a folded paper map, a little satellite with bent antennas above it, a big curved arrow turning back around the taxi. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant taxi yellow, with royal blue, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Туристический налог, `world-event-repair-all-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Cobbled square with a crooked house wearing a sun hat, a big coin turnstile in front of its door, a pile of suitcases beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm red, with ochre yellow, cream, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Кофе с видом, `world-event-speeding-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Tiny espresso cup on a very tall round cafe table, a small cathedral behind it, a long blank bill hanging from the table to the ground. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm brown, with warm red, cream, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Пошлина на соседей, `world-event-chairman-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Wooden shipping crate with a big red stamp mark on it, a red cap on top, three open empty hands of statues reaching to it from the sides. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm red, with warm brown, royal blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Золотой паспорт, `world-event-loan-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Golden passport standing upright on a tiny sandbank with one palm, waves around it, a price tag without text on a string. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant golden yellow, with sky blue, leaf green, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Обменник у выхода, `world-event-bank-error-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Small currency exchange booth with an open empty window, banknotes flying out of it, a dropped cap on the ground. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with ochre yellow, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Укус обезьяны, `world-event-doctor-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Cheerful monkey sitting on a doctor's bag, holding a long blank bill, a bandaged banana beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm brown, with lemon yellow, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Пост в три часа ночи, `world-event-stocks-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Smartphone standing upright like a launch tower, a zigzag red chart line taking off from it like a rocket, a night lamp beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant deep royal blue, with warm red, ochre yellow, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Пассажир года, `world-event-award-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Golden cup in the shape of a suitcase with a handle, a thick rule book with a magnifying glass beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant golden yellow, with warm red, royal blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Рейс задержан, `world-event-tax-back-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Airplane covered with cobwebs standing at the gate, a big alarm clock and a snail with a small coin bag in front. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant sky blue, with ochre yellow, warm brown, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Юбилей у гейта, `world-event-birthday-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Row of airport waiting seats, a sandwich with one burning candle on the middle seat, party hats on three suitcases around it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant raspberry pink, with ochre yellow, royal blue, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Мелкий шрифт, `world-event-insurance-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Very long paper contract rolled across the ground, a huge magnifying glass standing on it, an umbrella with a small puddle under it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant royal blue, with warm red, cream, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Роуминг включился сам, `world-event-hospital-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Smartphone with a cat face on the screen, big gold coins with little wings flying out of it, a tiny satellite dish beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant raspberry pink, with golden yellow, light grey, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Курс бюрократии, `world-event-school-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Old school desk with a mountain of blank forms on it, a big round rubber stamp, a tangled red ribbon around everything. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm brown, with warm red, cream, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Гид поневоле, `world-event-consulting-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Raised closed umbrella with a little flag on its tip, a row of six ducklings with cameras following it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with lemon yellow, warm red, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Миграционная реформа, `world-event-repair-road-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Half built crooked house with empty scaffolding, a lonely yellow helmet, a trowel in a dry bucket, a tie hanging on the ladder. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant warm orange, with ochre yellow, light grey, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Одна звезда, `world-event-contest-2`, готово

```text
Stylized flat vector illustration, modern board game box art. One big plain golden star with a sad cocktail umbrella on it, a glass of sea water with a tiny fish, a salt shaker beside it. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant sky blue, with golden yellow, raspberry pink, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```

### Дядя из офшора, `world-event-heritage-2`, готово

```text
Stylized flat vector illustration, modern board game box art. Tiny tropical island with one palm, a huge pile of gold coins under it, an old patched jacket on a hanger on the palm. Slightly tilted lively composition, exaggerated perspective, bold tapered shapes. Solid flat color shapes with sharp edges, two or three solid tones per object, hard angular shadow shapes, thin colored contour lines along the edges of the objects. Rich clean colors: dominant leaf green, with golden yellow, warm brown, deep teal blue, dark green, cream. One compact group, isolated on a plain white background, fills the frame --ar 1:1 --style raw --stylize 100 --no sky, eiffel tower, glossy highlights, reflections, glow, gradients, 3d render, clay, chibi, vintage poster, sticker, paper texture, black outlines, signature, text, letters, numbers, logo, people
```
