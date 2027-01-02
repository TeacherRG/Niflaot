# Промт для картинок Memo (Бааль ґа-Турим)

12 раскрасок одним листом: контуры без заливки, без текста, каждая картинка вертикальная 3:4.
Готовый лист → `python3 scripts/memo-frame.py --sheet <лист.png> src/lessons/NN-slug/memo <Parsha>`
(делит лист по белым промежуткам между рамками; ряды любой длины, всего 12). **Порядок картинок —
слева направо, сверху вниз = номера пар 1–12**; не совпал — переименовать файлы перед запуском.
Подписи `caption` в `i18n/<язык>.ts` должны описывать то, что нарисовано.

## Общая часть — вставлять всегда

```
A printable colouring page for children: ONE sheet with 12 separate pictures in a grid
of 4 columns × 3 rows, each picture in its own thin rounded rectangular frame, portrait 3:4,
with clear white gaps between the frames. Order: left to right, top to bottom, numbered 1–12
in my list (do NOT draw the numbers).
Style: clean black line art only, bold even outlines, simple shapes, large areas to colour,
no shading, no grey, no fill, no colour, white background. Warm storybook feel, friendly.
People: the land of Israel in biblical times, modest clothing — long tunics and cloaks, men with
beards and head coverings, women in long dresses with head coverings; kind faces; no violence, no blood.
Absolutely no text, no letters, no numbers, no Hebrew or Latin script anywhere (scrolls and
documents are blank or have only wavy lines).
The 12 pictures:
```

## Общая часть для цветного листа (26.12.2026, проверена на «Шмот»)

Список картинок — тот же; к каждой дописать свой цвет фона («Background: …»), чтобы карточки легко различались. Готовый лист —
`python3 scripts/memo-frame.py --color --sheet <лист.png> src/lessons/<урок>/memo <Глава>`.

```
A full-colour illustrated card sheet for a children's memory game: ONE sheet with 12 separate pictures in a grid of 4 columns × 3 rows, each picture in its own thin rounded rectangular frame, portrait 3:4, with clear white gaps between the frames. Order: left to right, top to bottom, as in my list (do NOT draw the numbers).
Style: warm storybook illustration in full colour, clean dark outlines, soft watercolour-like shading, rich but gentle palette. The same style, line weight and light in all 12 pictures. One clear main subject in each picture, large and centred, simple uncluttered background, easy to recognise at small size. Each picture has its own dominant background colour.
People: the land of Israel in biblical times, modest clothing — long tunics and cloaks, men with beards and head coverings; kind faces; no violence, no blood. No angels, no halos, no idols.
Keep every object count exactly as written. All counted objects must be fully visible, separate and not overlapping.
Absolutely no text, no letters, no numbers, no hieroglyphs, no Hebrew or Latin script anywhere (scrolls and tablets have only wavy lines).
The 12 pictures:
```

## Ваеце (`15-baal-haturim-vayetze`)

```
1. An open blank scroll on a low table next to a small clay oil lamp with a flame — a study room.
2. A lone traveller with a staff on a long road; a big round sun high in the sky.
3. Three pilgrims in cloaks walking together up a path towards a mountain.
4. The sun half hidden behind hills, its rays fading; a few first stars.
5. A tall ladder rising from the ground up into the clouds.
6. A staircase of steps going upwards; at the top a bright sunrise.
7. A group of people standing close together, praying, heads slightly bowed.
8. A standing stone pillar with a jug pouring oil onto its top.
9. A stone well with a round lid moved aside, several sheep drinking around it.
10. A mandrake plant with leaves on top and a root that looks like a little human figure.
11. Old-fashioned balance scales with two pans, perfectly level.
12. A messenger running fast across a desert, sand dunes behind him.
```

## Ваишлах (`17-baal-haturim-vayishlach`)

```
1. A rolled scroll tied with a ribbon (blank, no writing).
2. The head of a strong ox with big curved horns, seen from the front.
3. A man holding a wooden staff, standing on the bank of a river.
4. A mother hugging two small children.
5. A small open cloth pouch with gemstones spilling out.
6. Two figures wrestling at night under a sky full of stars.
7. A sheaf of straw with flames rising next to it.
8. A stone altar with a fire burning on top.
9. The sun rising over gentle hills, long rays.
10. A man bowing low to the ground; above him a row of seven small circles.
11. Two bearded brothers embracing; above them a row of six small dots.
12. A document with a wax seal and a ribbon (blank, no writing).
```

## Шмот (`26-baal-haturim-shemot`)

В общей части для этого листа — «the land of Israel and ancient Egypt in biblical times». Число предметов —
смысл пары: проверить на готовом листе № 2 (две свечи), № 3 (шесть малышей), № 4 (двенадцать камней),
№ 7 (пять корон), № 10 (двенадцать долей круга), № 11 (десять знаков: 3, 3 и 4), № 12 (девять звёзд).

```
1. A blank name tag — a small wooden tablet with only wavy lines — hanging on a short chain of five links.
2. Exactly two Shabbat candles in simple candlesticks on a small table, both burning with calm flames.
3. Exactly six happy swaddled babies lying side by side in one row.
4. A royal crown at the top; below it exactly twelve round stones arranged in three rows of four.
5. A wall of clay bricks half built; next to it a wooden brick mould and a small pile of straw. No people.
6. A bearded man in a long tunic with a walking stick walking along a winding road towards distant hills and a rising sun.
7. An open scroll on two wooden rollers with only wavy lines; above it exactly five small crowns in a row.
8. A covered wicker basket floating among tall reeds on gentle river waves.
9. A low thorn bush on rocky desert ground with flames rising from it; the bush is whole and leafy, not burnt.
10. A big circle divided like a wheel into exactly twelve equal empty segments, a small sun in the centre.
11. A wooden staff standing upright; on it exactly ten small simple notches from top to bottom, in groups of three, three and four.
12. A shepherd's staff leaning diagonally; around it exactly nine five-pointed stars.
```

## Ваэра (`27-baal-haturim-vaera`)

В общей части для этого листа — «the land of Israel and ancient Egypt in biblical times». Число предметов — смысл пары: проверить на
готовом листе № 2 (два здания), № 3 (три звезды), № 5 (четыре бокала), № 11 (трон и три кресла).

```
1. A stone well with a wooden roof and a bucket on a rope, in the desert. No people.
2. Exactly two beautiful stone buildings with columns standing side by side on a hill. No symbols on them.
3. A tent at night; above it exactly three bright stars.
4. A field of ripe golden grain, full heavy ears close up.
5. Exactly four silver wine cups standing in one row on a white tablecloth.
6. An hourglass with the last grains of sand running down; bricks in the background.
7. A royal Egyptian crown and below it a heart made of grey cracked stone.
8. A large serpent on a stone palace floor next to a plain dry wooden staff.
9. A river flowing between palm trees into a sea with high waves.
10. A green frog sitting next to a big clay oven with a fire burning inside.
11. A royal throne; in front of it exactly three empty wooden council chairs. No people.
12. A mountain under a dark thundercloud with lightning; a clear strip of light on the horizon.
```

## Бо (`30-baal-haturim-bo`)

В общей части для этого листа — «ancient Egypt in biblical times». Число предметов и вид луны — смысл пары: проверить на готовом листе № 1
(три ступени), № 3 (два посоха), № 7 (молодой серп — освещена правая сторона), № 8 (одна маслина), № 11 (луна полная: ночь пятнадцатого).

```
1. A tall closed palace door of ancient Egypt; exactly three wide stone steps leading up to it. No people.
2. A pair of big leather sandals and next to it a pair of small child's sandals on sand.
3. A huge cluster of grapes hanging from a wooden pole; exactly two plain wooden staffs beside it. No people.
4. One large five-pointed star in the night sky over an Egyptian palace with columns.
5. A locust resting quietly on an ear of grain.
6. Closed city gates at night; a round full moon above them.
7. A thin crescent of the new moon, lit on its right side; below it a royal crown.
8. An olive twig with leaves and exactly one olive; an empty round plate below it.
9. A wooden house door with a lintel and two doorposts; a bunch of hyssop tied with a cord leaning beside it. No blood.
10. One round handmade matzah on a plate.
11. The sky divided in two: on the left a night with a full moon and stars, on the right a sunrise over hills.
12. Black leather tefillin for the head — one cube box on its base with straps. No letters.
```
