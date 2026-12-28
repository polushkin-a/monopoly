# Промпты для Midjourney, издание «Классика»

Плоские 2D-рисунки: ровные цвета с одним теневым тоном, чистый чёрный контур средней толщины, гладкие стены, вид спереди или сбоку, без изометрии. Образец стиля: отель Boardwalk с двумя башнями и пальмой.

Цвета взяты с классической доски. У каждой улицы главный цвет её группы, общие для всех кремовый, мятно-зелёный и чёрный.

| Группа | Цвет в промпте | На поле |
| --- | --- | --- |
| Коричневая | chocolate brown | #8b4513 |
| Голубая | light sky blue | #87ceeb |
| Розовая | magenta pink | #d93870 |
| Оранжевая | bright orange | #f58220 |
| Красная | bright red | #e31b23 |
| Жёлтая | bright yellow | #ffdd00 |
| Зелёная | emerald green | #1fb25a |
| Синяя | deep royal blue | #0072bb |

## Как запускать

1. Boardwalk уже готов: берите первый вариант слева. Скачайте его крупно.
2. Ко всем остальным промптам ставьте этот отель в Style Reference. Старые изометрические картинки не добавляйте.
3. Копируйте блок целиком, параметры уже внутри.
4. Сначала паровоз, сундук и цилиндр. После проверки на поле запускайте остальные партии.
5. Можно присылать сетки по 3–4 штуки одной картинкой. Рубашки присылайте отдельно, они вытянутые.

## Если вышло не то

| Проблема | Что поменять |
| --- | --- |
| Лезут башни, маркизы, пальма и синий цвет отеля | Дописать `--sw 50` |
| Стиль уплывает от отеля | Дописать `--sw 200` |
| Слишком подробно | `--stylize 50` и убрать из описания одну-две мелочи |
| Слишком просто | `--stylize 100` |
| Предмет мелкий в кадре | Дописать перед `--ar`: `, fills the whole frame` |

## Проба, 4

### Boardwalk, `classic-39`

```text
Flat 2D board game illustration of an elegant seaside hotel. Wide cream building with two round corner towers with dark blue cone roofs, dark blue main roof with two dormer windows, two rows of four tall windows with blue shutters, red and white striped awnings on the ground floor, double door with three steps, one palm tree on the side. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of deep royal blue, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Reading Railroad, `classic-05`

```text
Flat 2D board game illustration of a classic black steam locomotive. Three big red wheels with spokes, tall smokestack with a golden rim, round golden headlight, cab with one window and a red roof, one puff of white steam, short straight rail with sleepers. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of black, bright red, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Community Chest, `classic-chest`

```text
Flat 2D board game illustration of an open wooden treasure chest. Rounded lid, two dark blue metal bands, big golden lock, full of plain gold coins, three coins on the floor in front. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of warm brown, golden yellow, deep royal blue, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Top Hat, `classic-piece-0`

```text
Flat 2D board game character: Tall black top hat with a bright red ribbon, eyes looking out from the shadow under the brim, slightly tilted, reserved and polite. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of black, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

## Коричневые и голубые улицы, 5

### Mediterranean Ave, `classic-01`

```text
Flat 2D board game illustration of a small old fisherman's cottage. Cream walls, brown pitched roof with a chimney, one round window, wooden door, barrel and a folded fishing net beside it, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of chocolate brown, tan, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Baltic Ave, `classic-03`

```text
Flat 2D board game illustration of a two-storey harbor tavern. Cream walls, brown pitched roof, four windows with brown shutters, wooden double door, big yellow lantern on a bracket, one wooden crate, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of chocolate brown, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Oriental Ave, `classic-06`

```text
Flat 2D board game illustration of a small tea shop. Cream walls, light blue pitched roof, big red teapot sign above the door, wide display window with three cups, light blue striped awning, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of light sky blue, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Vermont Ave, `classic-08`

```text
Flat 2D board game illustration of a country cottage. Cream walls, light blue pitched roof, tall chimney, two windows with shutters, wooden door, one big round maple tree and a small stack of firewood, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of light sky blue, orange, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Connecticut Ave, `classic-09`

```text
Flat 2D board game illustration of a white colonial house. Light blue roof with one dormer window, front porch with four white columns, four windows with light blue shutters, two clipped round bushes, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of light sky blue, white, green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Розовые и оранжевые улицы, 6

### St. Charles Place, `classic-11`

```text
Flat 2D board game illustration of an elegant guest house. Cream walls, magenta pink roof with one dormer window, three arched windows, small balcony above an arched door, pink flower boxes, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of magenta pink, green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### States Ave, `classic-13`

```text
Flat 2D board game illustration of a hat shop. Cream walls, magenta pink roof, big black hat sign above the entrance, wide display window with two hats on stands, pink and white striped awning, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of magenta pink, white, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Virginia Ave, `classic-14`

```text
Flat 2D board game illustration of a small theatre. Magenta pink facade with a triangular pediment, comedy and tragedy masks above the entrance, blank marquee with round light bulbs, two red doors, three steps with a red carpet. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of magenta pink, golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### St. James Place, `classic-16`

```text
Flat 2D board game illustration of a jazz club. Warm orange walls, dark orange roof, big golden saxophone sign above the door, two tall windows, blank awning, one street lamp, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, golden yellow, brick red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Tennessee Ave, `classic-18`

```text
Flat 2D board game illustration of a guitar maker's workshop. Cream walls, orange pitched roof, wide open wooden door, one big acoustic guitar leaning on the wall, two guitars hanging in the window, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, warm brown, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### New York Ave, `classic-19`

```text
Flat 2D board game illustration of a tall narrow city apartment house. Orange walls, cream cornice, three rows of two windows, black fire escape stairs on one side, front steps with a dark door, red fire hydrant on the sidewalk. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, brick red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Красные и жёлтые улицы, 6

### Kentucky Ave, `classic-21`

```text
Flat 2D board game illustration of a red horse stable. Gambrel roof with white trim, big golden horseshoe above wide white double doors, one round window, bale of hay, short white fence, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, golden yellow, white, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Indiana Ave, `classic-23`

```text
Flat 2D board game illustration of a racing garage. Cream walls, red roof, wide open garage door with the front of a red vintage race car inside, stack of three black tires, one checkered flag. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, black, white, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Illinois Ave, `classic-24`

```text
Flat 2D board game illustration of a three-storey department store. Cream walls, red flat roof with a round corner tower, two rows of wide windows, big display windows with red awnings, glass entrance door, one red flag. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Atlantic Ave, `classic-26`

```text
Flat 2D board game illustration of a beach cafe. Cream walls, yellow roof, wide serving window with a counter and two stools, one yellow and white striped sun umbrella with a table, red surfboard on the wall, strip of sand. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, light sky blue, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Ventnor Ave, `classic-27`

```text
Flat 2D board game illustration of an old cinema. Yellow facade with rounded corners, tall blank vertical sign with light bulbs, wide blank marquee, two glass doors, small red ticket booth in the middle. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Marvin Gardens, `classic-29`

```text
Flat 2D board game illustration of a cozy family house. Cream walls, yellow pitched roof with a chimney, three windows with green shutters, green door, three tall sunflowers, low garden gate, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, green, brick red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Зелёные и синяя улицы, 4

### Pacific Ave, `classic-31`

```text
Flat 2D board game illustration of a beach house. White walls, green pitched roof, wide veranda with a railing, two big windows, low grey rocks, one small white sailboat on blue waves in front. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, royal blue, white, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### North Carolina Ave, `classic-32`

```text
Flat 2D board game illustration of a wide southern manor. White walls, green roof with two dormer windows, long veranda with six white columns, double door, one tall pine tree on the side, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, white, warm brown, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Pennsylvania Ave, `classic-34`

```text
Flat 2D board game illustration of a grey stone mansion. Green roof with two dormer windows, big round clock without numerals above the entrance, two rows of four windows, dark green door, low black iron fence, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, light grey, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Park Place, `classic-37`

```text
Flat 2D board game illustration of a tall elegant apartment tower. Cream walls, dark blue stepped top with a golden spire, four rows of three windows, dark blue canopy with golden trim above the entrance, two round trees in planters. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of deep royal blue, golden yellow, green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Дороги, предприятия и налоги, 7

### Pennsylvania Railroad, `classic-15`

```text
Flat 2D board game illustration of a vintage streamlined green locomotive. Rounded nose with one big headlight, wide golden stripe along the side, three windows, black wheels, short straight rail with sleepers. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, golden yellow, black, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### B. & O. Railroad, `classic-25`

```text
Flat 2D board game illustration of a small blue steam locomotive pulling one red open freight car with a pile of black coal. Short smokestack, golden headlight, black wheels, short straight rail with sleepers. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of royal blue, bright red, black, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Short Line, `classic-35`

```text
Flat 2D board game illustration of a short orange vintage tram car. Four large windows, cream roof, one round headlight, folding door, black wheels, short straight rail with sleepers. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, black, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Electric Company, `classic-12`

```text
Flat 2D board game illustration of one big glowing yellow light bulb with a visible filament and a brass socket, short simple rays around it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, golden brown, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Water Works, `classic-28`

```text
Flat 2D board game illustration of one big old brass water tap with a red round handle, one large blue drop falling from it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, royal blue, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Income Tax, `classic-tax`

```text
Flat 2D board game illustration of neat stack of blank paper bills tied with a red ribbon, three stacks of plain gold coins, a quill pen in an ink bottle. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Luxury Tax, `classic-38`

```text
Flat 2D board game illustration of golden ring with a huge light blue diamond, short simple rays around the stone. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, light sky blue, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Углы, Chance, банк и рубашки, 8

### GO, `classic-00`

```text
Flat 2D board game illustration of one huge thick bright red arrow pointing to the left, slightly curved like a road, small checkered flag at its tail. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Jail, `classic-10`

```text
Flat 2D board game illustration of a jail window. Orange stone wall piece, one large window with five thick black bars, big golden padlock on the bars, small empty bench below. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, brick red, dark grey, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Free Parking, `classic-20`

```text
Flat 2D board game illustration of a shiny red vintage 1930s automobile. Black fenders, round headlights, two big wheels with cream hubs, spare wheel on the side, cream roof. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, black, white, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Go To Jail, `classic-30`

```text
Flat 2D board game illustration of a dark blue police cap with a golden badge above a large silver whistle on a red cord and a pair of open handcuffs. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of royal blue, light grey, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Chance, `classic-chance`

```text
Flat 2D board game illustration of one big thick orange question mark, a small golden star on each side. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Банк, `classic-bank`

```text
Flat 2D board game illustration of a white classical bank. Triangular pediment with one plain gold coin, six columns, dark green double door, wide steps, two round bushes, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of white, golden yellow, emerald green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Рубашка Chance, 5:7, `classic-back-chance`

```text
Playing card back design, full bleed, one big thick question mark in a large round medallion in the center, wide sun rays behind it, a small star in each corner, cream border line along the edge, symmetrical. Flat 2D board game illustration, clean black outlines of medium width, flat colors, limited palette of bright orange, cream and black, straight flat view --ar 5:7 --style raw --stylize 75 --no 3d render, perspective, gradients, glossy highlights, paper texture, letters, words, numbers, logo, watermark, dollar sign, people, table, rounded corners, shadow
```

### Рубашка Community Chest, 5:7, `classic-back-chest`

```text
Playing card back design, full bleed, one closed wooden treasure chest in a large round medallion in the center, wide sun rays behind it, a small star in each corner, cream border line along the edge, symmetrical. Flat 2D board game illustration, clean black outlines of medium width, flat colors, limited palette of deep royal blue, golden yellow, cream and black, straight flat view --ar 5:7 --style raw --stylize 75 --no 3d render, perspective, gradients, glossy highlights, paper texture, letters, words, numbers, logo, watermark, dollar sign, people, table, rounded corners, shadow
```

## Фишки, 7

### Iron, `classic-piece-1`

```text
Flat 2D board game character: Old heavy flat iron with a wooden handle, grey blue metal, half-closed sleepy eyes on the side, calm and warm. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of grey blue, warm brown, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Racecar, `classic-piece-2`

```text
Flat 2D board game character: Small chubby vintage race car with thick wheels, eyes on the windshield, focused and a little stubborn. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, black, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Battleship, `classic-piece-3`

```text
Flat 2D board game character: Small chubby battleship with two short chimneys and one short cannon, eyes on the bridge, serious and important. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of royal blue, light grey, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Scottie Dog, `classic-piece-4`

```text
Flat 2D board game character: Scottish terrier, square beard, bushy frowning eyebrows, kind look, short legs, tartan scarf. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of warm brown, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Boot, `classic-piece-5`

```text
Flat 2D board game character: Old high leather boot with a thick sole, one lace untied, slightly lost and thoughtful. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, dark brown, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Wheelbarrow, `classic-piece-6`

```text
Flat 2D board game character: Garden wheelbarrow with one thick wheel, a heap of soil with one small sprout inside, shy eyes on the front. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, warm brown, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

### Thimble, `classic-piece-7`

```text
Flat 2D board game character: Small sewing thimble with a wide rim and a few big round dimples, tiny and proud. One single character with big calm eyes and a quiet personality, simple chunky solid shape without thin parts. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, golden brown, cream, mint green and black, tidy and readable, smooth plain surfaces, three-quarter front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, ground, human, hands, second character, happy grin
```

## Карточки Chance, 8

### Nearest Utility, `classic-event-power`

```text
Flat 2D board game illustration of yellow light bulb and a big blue water drop side by side. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, royal blue, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Nearest Railroad, `classic-event-transport`

```text
Flat 2D board game illustration of railway signal post with two round lamps next to the front of a black steam locomotive. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of black, bright red, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Get Out of Jail Free, `classic-event-ticket`

```text
Flat 2D board game illustration of open barred cell door with a big golden key in the lock, small white bird flying out. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright orange, golden yellow, dark grey, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Go Back 3 Spaces, `classic-event-back`

```text
Flat 2D board game illustration of three footprints of a shoe walking backwards under one big red U-turn arrow. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, black, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### General Repairs, `classic-event-repair-all`

```text
Flat 2D board game illustration of small house with a green roof in wooden scaffolding, ladder, bucket of paint with a brush. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Speeding Fine, `classic-event-speeding`

```text
Flat 2D board game illustration of red vintage car with speed lines behind it, policeman's whistle in front of it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, light grey, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Chairman of the Board, `classic-event-chairman`

```text
Flat 2D board game illustration of big red leather armchair with a golden frame, black top hat lying on the seat, wooden gavel beside it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, golden yellow, black, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Building Loan Matures, `classic-event-loan`

```text
Flat 2D board game illustration of balance scale with a small house on one pan and plain gold coins on the other pan. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, emerald green, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

## Карточки Community Chest, 13

### Bank Error, `classic-event-bank-error`

```text
Flat 2D board game illustration of open round steel bank safe with plain gold coins pouring out. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of light grey, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Doctor's Fee, `classic-event-doctor`

```text
Flat 2D board game illustration of black doctor's bag with a red heart on the side, stethoscope in front. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of black, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Sale of Stock, `classic-event-stocks`

```text
Flat 2D board game illustration of stock ticker machine under a glass dome with a long blank paper ribbon, green arrow going up. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, emerald green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Holiday Fund Matures, `classic-event-award`

```text
Flat 2D board game illustration of small Christmas tree with a golden star, bag of plain gold coins and one gift under it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of emerald green, golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Income Tax Refund, `classic-event-tax-back`

```text
Flat 2D board game illustration of open envelope with a red wax seal, blank paper bills and plain gold coins inside. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### It Is Your Birthday, `classic-event-birthday`

```text
Flat 2D board game illustration of two-tier birthday cake with three lit candles, one wrapped gift beside it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of magenta pink, light sky blue, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Life Insurance Matures, `classic-event-insurance`

```text
Flat 2D board game illustration of big open royal blue umbrella protecting a small house with a red roof. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of royal blue, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Hospital Fees, `classic-event-hospital`

```text
Flat 2D board game illustration of small white hospital building with a big red heart above the entrance, two windows, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of white, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### School Fees, `classic-event-school`

```text
Flat 2D board game illustration of small red schoolhouse with a bell tower, stack of books and an apple in front, on a short strip of mint green ground. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright red, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Consultancy Fee, `classic-event-consulting`

```text
Flat 2D board game illustration of brown leather briefcase, round eyeglasses and a big magnifying glass. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of warm brown, golden yellow, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Street Repairs, `classic-event-repair-road`

```text
Flat 2D board game illustration of vintage yellow road roller, one striped barrier in front. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of bright yellow, black, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight side view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### Beauty Contest, `classic-event-contest`

```text
Flat 2D board game illustration of silver trophy cup with a blank magenta ribbon, bouquet of flowers beside it. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of light grey, magenta pink, green, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```

### You Inherit, `classic-event-heritage`

```text
Flat 2D board game illustration of old jewelry box with pearls next to a framed oval portrait of a cat, rolled document with a red seal. Clean black outlines of medium width, flat colors with one darker tone on the shadow side, limited palette of warm brown, golden yellow, bright red, cream, mint green and black, tidy and readable, smooth plain surfaces, straight front view, large in the frame, plain white background, full object visible --ar 1:1 --style raw --stylize 75 --no app icon, emoji, ornament, tiny details, bricks, roof tiles, isometric view, 3d render, gradients, glossy highlights, paper texture, hatching, text, letters, numbers, logo, watermark, frame, dollar sign, people
```
