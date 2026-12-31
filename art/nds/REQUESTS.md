# Art requests · handheld game (`nds.html`)

> **Closed on 31 December 2026.** Azlan chose the painted isometric look. Do not paint anything from this file; new requests are in [art/lukis/PERMINTAAN.md](../lukis/PERMINTAAN.md).

ChatGPT paints, Claude cuts and places. Work through the requests **in order**. Only a request marked **OPEN** should be painted now. Azlan approved the hero's style on 30 December 2026: **`art/nds/source/N01-hero-walk.png` is now the model for everybody.**

| ID | What | File to deliver | Status |
|---|---|---|---|
| N01 | Hero in the green hood, walking | `N01-hero-walk.png` | done, **style approved by Azlan** |
| N02 | Teo, Liora, Nessa, Pip, walking | `N02-<name>-walk.png`, 4 files | done, in the game |
| N03 | Maelis, Rosa, Mira, Oswin, Hilda, Borin, Bront, Edric, walking | `N03-<name>-walk.png`, 8 files | done, in the game |
| N04 | Hero and Teo in battle | `N04-hero-battle.png`, `N04-teo-battle.png` | done, in the game |
| N05 | The slimes: battle and field | `N05-slime-battle.png`, `N05-anak-battle.png`, `N05-slime-map.png` | done, in the game |
| N06 | Five houses, trees, well, cart, village things | `N06-house-inn.png`, `-guild`, `-shop`, `-smith`, `-cottage`, `N06-big.png`, `N06-props.png` | done, in the game |
| N07a | Rooms: furniture, big things, tiles | `N07-furniture.png`, `N07-big.png`, `N07-tiles.png` | done, in the game: **this is the standard** |
| N07b | Garden and animals, land behind a fight, bag icons | `N07-yard.png`, `N07-battle-field.png`, `N07-icons.png` | **OPEN, paint again** |
| N08 | Nessa in battle, goblins, Salma (the guardian is done, Azlan's own) | later | waits for N07 |

All files go to `art/nds/source/`. Names in small letters.

Later requests get their own guide and exact sizes here before anybody paints them.

## Style for everything here

- Original pixel art for a handheld fantasy game: big heads, small bodies, clear shapes, warm evening light. Our own world and people. No Pokémon characters, clothes, logos, tiles or copied sprites.
- Light comes from the **upper left**. One dark warm outline (`#2b1d1a` or close), never pure black. Three tones for each material: light, middle, shade.
- 24 to 32 colours in a whole sheet. Suggested base: hood `#5f9a35` `#467a2b` `#2f5723`, scarf `#4f8a63`, tunic `#b0713a` `#8a5228`, belt gold `#e0b04a`, trousers `#54463f`, boots `#a5602f` `#7a4322`, skin `#f6c79a` `#dc9f74`, hair `#3a2c2b`.
- No ground, no shadow, no glow, no text, no frame, no grid lines in the picture. The game draws the shadow itself.

## N01 · Hero walking

**Look at first**

1. `art/nds/templates/N01-hero-walk-guide.png`: the exact grid, with a pale figure in every cell.
2. `art/nds/templates/N01-hero-walk-temporary.png`: what the game uses now. Keep who he is (green hood, dark fringe, brown tunic, green cloak); draw him far better.
3. `art/nds/templates/scale-in-game.png`: how small he is among houses and trees.

**Sheet**

| | |
|---|---|
| File | PNG, 1024 x 1536, really transparent background |
| Cells | 4 columns x 4 rows, each 256 x 384, touching, no gaps |
| Pixels | one art pixel = a flat 8 x 8 block, on a grid that starts at 0,0. So one cell is 32 x 48 art pixels |
| Columns | 1 standing · 2 left foot forward · 3 passing (feet together, body 1 art pixel higher) · 4 right foot forward |
| Rows | 1 down (towards us) · 2 left · 3 right · 4 up (back to us) |
| Feet | the lowest art pixel sits in row 45 of 0 to 47, just above the red line, in **every** cell, whichever foot is down. In the passing frame the feet stay there too; only head and body rise |
| Middle | the body stands on the blue centre line, between art pixels 15 and 16 |
| Space | keep 2 art pixels free left, right and on top (blue box). Head to toe about 40 art pixels |

**He must**

- be the same person in all 16 cells: same head size, colours and clothes;
- be readable at a glance from every side; from the side one eye and the nose can be seen past the hood;
- show steps clearly: legs and arms swing in opposite directions, the cloak follows half a beat late;
- in row 3 be drawn for the right side (a mirrored row 2 is allowed).

**Before delivering, check**

- [ ] exactly 1024 x 1536, transparent corners, no chequered pattern painted in
- [ ] every edge is hard: alpha only 0 or 255, no blur
- [ ] every block is one flat colour of 8 x 8, all on the same grid
- [ ] feet on the line in 16 of 16 cells; nothing touches a cell's side
- [ ] no guide lines, labels or red and blue marks left

Commit only that file, to `main`, with the message `Add N01 hero walk sheet`. Do not touch code, templates or other art.

## N02 and N03 · The people of Seri, walking

One file for each person. **Sheet, grid, frames, rows, feet and checklist are exactly those of N01.** Each has its own `<ID>-guide.png` (grid) and `<ID>-temporary.png` (who it is now) in `art/nds/templates/`.

Match the hero: same head size for the build, same eyes, outline, three tones, light and amount of detail. Side by side they must look painted by one hand. Do not simply recolour the hero: hair, ears, clothes and outline must tell people apart at a glance, also from behind.

Heights include hair but not horns, counted in art pixels from the feet line. Horns, ears and tails must also stay inside the box, with 2 free pixels on every side: bend or shorten them rather than cut them off.

| Person | Who | Must be seen | Height |
|---|---|---|---|
| **teo** | Beastkin angler and archer, nimble, cheerful; the hero's first friend | brown messy hair, tall animal ears, bushy tail, teal shirt, belt, brown boots. No bow | 40 |
| **liora** | Demonkin guild clerk, calm and dry | violet hair, two dark curved horns, thin dark tail, slate blue shirt with a neat clerk's touch such as a collar or sash | 40 |
| **nessa** | Elf healer, gentle | long silver hair, long ears, long plum dress, small herb pouch. No staff | 40 |
| **pip** | Half-elf village child, lively | blond mop of hair, short pointed ears, blue shirt a bit too big. Clearly a child | 33 |
| **maelis** | Dragonkin guild master, 61, dignified, strong | long white hair, two pale horns, red-brown dragon tail, red scarf, teal sleeves, leather vest | 41 |
| **rosa** | Innkeeper, warm, sure of herself | brown skin, dark hair in a ponytail, teal dress with pale hem, cream apron | 40 |
| **mira** | Human shopkeeper, quick, charming | shoulder-length brown hair, brick red dress with pale hem, small coin purse | 40 |
| **oswin** | Old farmer, hardy | short white hair, ochre work shirt, dark trousers, sun-browned face | 39 |
| **hilda** | Dwarf potion brewer, steady | ginger hair with a side plait, green dress with pale hem, a small bottle at the belt | 34 |
| **borin** | Dwarf blacksmith, broad | red hair, big red beard, cream shirt with rolled sleeves, long leather apron | 34 |
| **bront** | Dwarf bridge keeper. Borin's twin in the temporary picture: **make him different** | darker red hair under a simple iron cap, plaited beard, dark padded coat, a ring of keys | 34 |
| **edric** | Half-elf teacher, 44, thoughtful | grey-blue hair tied back, short pointed ears, purple tunic, a book at the belt | 40 |

Deliver N02 first, look at the four beside the hero, correct what does not match, then go on with N03. One commit for each group: `Add N02 walk sheets` and `Add N03 walk sheets`.

## N04 and N05 · Battle and slimes

Every sheet is a PNG of **1024 x 1024**, transparent, **4 columns x 4 rows, cells of 256 x 256**. The name of every cell is on its `-guide.png` in `art/nds/templates/`; `scale-in-battle.png` shows the fight on a phone. Style rules and hard edges as in N01.

| Sheet | One art pixel | Cell in art pixels | Feet line: last filled row | Middle |
|---|---|---|---|---|
| N04-hero-battle, N04-teo-battle | flat **4 x 4** block | 64 x 64 | row 60 | x = 24 |
| N05-slime-battle | flat **4 x 4** block | 64 x 64 | row 60 | x = 32 |
| N05-anak-battle, N05-slime-map | flat **8 x 8** block | 32 x 32 | row 29 | x = 16 |

- The lowest pixel stands on the red line in **every** cell, also when leaping or lying: the game itself lifts and moves them. Keep 2 art pixels free left, right and on top, weapons included.
- No hit stars, slashes, flying arrows, shadows or letters: the game adds them.
- The pale figures on the guides only show place and size. Many of them repeat one pose; **draw the pose described here.**

### N04 · Hero and Teo in battle

The very same people as in `N01-hero-walk.png` and `N02-teo-walk.png` (same head, colours, clothes, about 40 art pixels tall), seen from the side and a little from the front, **facing right**. The hero holds a plain old sword, Teo a short wooden bow; the quiver is on his back.

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **idle1** ready, knees soft | **idle2** the same, breathing: body 1 pixel lower | **guard** hero: sword across the body; Teo: crouched behind his arm | **hurt** head thrown back, eyes shut |
| 2 | **attack1** hero draws back; Teo takes an arrow | **attack2** hero sword high; Teo puts it to the string | **attack3** hero cuts down, leaning far forward; Teo fully drawn | **attack4** end of the blow; Teo has let go, no arrow, string straight |
| 3 | **skill1** hero lifts the sword upright beside a small bronze bell at his belt; Teo takes three arrows | **skill2** hero gathers strength low; Teo aims steeply up | **skill3** hero's wide strong cut; Teo fully drawn upward | **skill4** held pose, cloak or tail flying |
| 4 | **weak** on one knee, tired, still holding the weapon | **down** lying on the ground, eyes shut, peaceful; at most 56 wide | **win1** weapon lowered, big smile | **win2** arm raised, small hop pose |

### N05 · The slimes

Friendly jelly with a face, frightened rather than evil: blue-green, see-through, a light spot upper left, one or two small leaves floating inside, small dark eyes. An original design: no crown, no drop shape with a point on top. **In both battle sheets they face left.** They must look soft: when wide they are low, when narrow they are tall.

- **N05-slime-battle, the old one:** a parent, tired brows, a little moss on top. Resting about 52 wide and 40 high.
- **N05-anak-battle, the little one:** rounder, bigger eyes, brighter. Resting about 24 wide and 19 high.
- **N05-slime-map:** the old one seen small in the field, about 26 wide and 21 high.

| Battle row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **idle1** | **idle2** a little lower and wider | **hurt** dented on the left, eyes shut | **calm** soft smile |
| 2 | **crouch** pressed flat | **stretch** pulled to the upper left | **air** long and round, mouth open | **land** wide splash of itself |
| 3 | **shiver1** wobbling left, worried | **shiver2** wobbling right | **lookBack** face turned to the right, afraid of something behind | **sink** half gone into the ground, eyes closed, calm |
| 4, old one | **rise** swelling up | **high** very tall and heavy | **slam** as flat and wide as the cell allows | **recover** coming back to shape |
| 4, little one | **inhale** puffing up | **puff** round cheeks | **spit** mouth forward, no gel drawn | **settle** surprised at itself |

**N05-slime-map** has the rows down, left, right, up like the people (from behind no face) and the columns **idle1**, **idle2** (lower and wider), **air** (stretched), **land** (flat).

Commit each group on its own: `Add N04 battle sheets`, `Add N05 slime sheets`. Do not begin N06.

## N06 · Houses, trees and things of the village

One art pixel is a flat **4 x 4** block in every sheet. Same outline, light from the upper left and three tones as the people, who must stand out in front: **houses and trees a little calmer in colour than the clothes.** Seen from the front and slightly from above, like the temporary pictures. Everybody is 40 art pixels tall, so a door is about 26 x 37.

No ground, grass, path or shadow under anything. No people, animals or readable letters.

### Houses: five files, 1536 x 1024, one house in each

Guide: `N06-house-<name>-guide.png`. The house fills the dashed box and never leaves it; its lowest row (doorstep) stands on the red line. **Keep the door and the chimney exactly where the pale house has them**: people walk in there and smoke rises there. Everything else may become richer: roof shape, beams, ivy, flower boxes, stones, patches.

**Window glass has only these two colours, and nothing else in the picture uses them:** `#8ec7cc` glass and `#d4eeea` shine. The game turns them into warm light at night. Up to 60 colours in a house.

| File | Box | House |
|---|---|---|
| N06-house-inn | 240 x 168 | Rosa's inn: two floors, warm red tiles, two dormer windows, hanging sign with a mug, flowers. The cosiest house in Seri |
| N06-house-guild | 272 x 172 | the guild: proud, teal slates, big gable with a gold compass star, small bell tower, two teal banners beside the door |
| N06-house-shop | 176 x 146 | Mira's shop: honey-coloured roof, red and cream awning, a stand of fruit and goods right of the door |
| N06-house-smith | 208 x 150 | Borin's smithy: dark slate, thick stone chimney, open forge glowing right of the door |
| N06-house-cottage | 176 x 144 | Oswin's cottage: old green mossy roof, small, crooked, loved |

### N06-big: 1536 x 1024, 3 columns x 2 rows, cells 512 x 512 (128 x 128 art pixels)

Feet line: last filled row 119, middle x = 64.

| Row | 1 | 2 | 3 |
|---|---|---|---|
| 1 | **oak1** wide leaning oak, about 82 x 74 | **oak2** round oak, about 74 x 78 | **oak3** wide oak leaning the other way, about 88 x 80 |
| 2 | **oak4** the biggest round oak, about 80 x 84 | **well** stone ring, red tile roof, dark water, about 66 x 74 | **cart** broken: one wheel lies flat, bed tilted, two boxes, about 94 x 52 |

Trees are the most repeated picture in the game: calm crowns in big leaf clumps, no single striking leaf or fruit.

### N06-props: 1024 x 1024, 4 columns x 4 rows, cells 256 x 256 (64 x 64 art pixels)

Feet line: last filled row 60, middle x = 32. Sizes are width x height in art pixels.

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **barrel** 22 x 27 | **crate** 26 x 27 | **sign** wooden, scratches instead of letters 26 x 28 | **lamp** post with a lit oil lamp in the top 14 rows 18 x 46 |
| 2 | **bench** 32 x 20 | **hay** bale 30 x 26 | **rock1** 20 x 16 | **rock2** mossy 32 x 27 |
| 3 | **bush1** 38 x 27 | **bush2** another, a few berries 38 x 27 | **log** mossy 44 x 20 | **chest** closed 26 x 23 |
| 4 | **chestOpen** the same, open and empty 28 x 30 | **sacks** two flour sacks 30 x 24 | **pot** clay pot with flowers 20 x 26 | **bucket** wooden, with water 18 x 18 |

Deliver in this order and look at each beside the hero: inn, N06-props, N06-big, guild, shop, smith, cottage. Commit: `Add N06 village sheets`.

## N07 · Indoors, garden, fight and bag

Whatever is still drawn in code. `N07-before.png` shows it in the game: next to the painted houses the rooms look poor. **Whoever steps through the inn's painted door should feel the same house inside**: dark timber, cream plaster, warm lamp light, much used wood. Same outline and light as N06, a little calmer than the people. Sizes are width x height in art pixels. Up to 100 colours in a sheet.

**N07a came back splendid and is in the game. N07b is still to be painted the same way.** The first delivery was turned down (30 December 2026). Furniture, garden and big things were 97 to 100% our own temporary pictures from the old guides, with rectangles laid over them; the icons were plain squares. That is not painting. What is wanted is work of the standard of **N06-house-inn and N06-props**: every plank, jar, stone and blanket drawn with grain, wear, three tones, light from the upper left.

- The guides now hold only frames and lines. Start from an empty canvas. Never paste, trace or recolour anything out of `templates/`.
- Paint **one file, compare it with N06-props.png side by side, improve it, then go on**. Three files in a round, not six.
- A shelf that is only rows of coloured rectangles, a flat rug or a wall in plain bands will be turned down again.

### N07-tiles: 1024 x 1024, 4 x 4 cells of 256 x 256, one art pixel = 8 x 8, a cell = 32 x 32

**No transparency: every cell is filled to its very edge.** The dashed box means nothing here. Tiles stand side by side, so left and right edges must join, floors also above and below, in any order.

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **floor1** worn boards lying across | **floor2** other joints and nails | **floor3** a knot, a scratch | **mat** the same floor with a red door mat, small arrow down |
| 2 | **guildWall** cream plaster above, teal wainscot in the lowest 11 rows, dark beam in the top 4 | **guildPost** the same with a timber post in the middle | **guildWindow** with a small window | **guildDecor** with a small crest or sword |
| 3 | **innWall** the same build, brick red wainscot | **innPost** | **innWindow** | **innDecor** dried herbs or a pan |
| 4 | **kedaiWall** the same build, plum wainscot | **kedaiPost** | **kedaiWindow** | **kedaiDecor** price board without letters, or hanging onions |

Beam and wainscot sit at the same height in all twelve walls.

### N07-furniture: 1024 x 1024, 4 x 4 cells of 256 x 256, one art pixel = 4 x 4, a cell = 64 x 64, transparent

Lowest filled row 60, middle x = 32. The dashed box marks one floor tile (x 16 to 47).

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **shelfBooks** 32 x 50 | **shelfGoods1** jars, cloth, bread 32 x 50 | **shelfGoods2** tools, bottles, baskets 32 x 50 | **cupboard** plates and mugs 32 x 50 |
| 2 | **board** wide notice board on two posts, papers without letters 60 x 42 | **counterLeft** 32 x 38 | **counterMid** 32 x 38 | **counterRight** 32 x 38 |
| 3 | **stool** 18 x 18 | **plant** leafy, clay pot 24 x 34 | **bedGreen** seen from the foot end, green blanket 28 x 52 | **bedRed** red blanket 28 x 52 |
| 4 | **paper** with ink pot 14 x 9 | **cup** mug 8 x 10 | **books** two lying 14 x 9 | **bottle** 6 x 13 |

The three counters fill x 16 to 47 **exactly**, without a gap, and join: left, any number of mid, right. Their top is 10 rows deep and empty; row 4 is put on it by the game.

### N07-big: 1536 x 1024, 3 x 2 cells of 512 x 512, one art pixel = 4 x 4, a cell = 128 x 128, transparent

Lowest filled row 119, middle x = 64.

| Row | 1 | 2 | 3 |
|---|---|---|---|
| 1 | **rugGuild** lying flat, teal with a gold compass star **exactly 96 x 64** | **rugShop** plum with gold edge **exactly 64 x 32** | **bridge** seen from above, wooden, boards upright, path runs left to right, a rail with posts along the upper and the lower edge **96 wide exactly**, 76 high |
| 2 | **hearth** stone fireplace with mantel, dark empty opening 34 x 22 in the middle that begins 5 rows above the bottom; no fire, the game lights it **64 wide exactly**, 58 high | **table** long, worn, a mug and a plate 60 x 34 | **crack** in the earth, the story begins here: jagged, black inside, embers glowing orange deep down, scorched broken edges, no grass 60 x 28 |

### N07-yard: 1024 x 1024, like N07-furniture

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **fenceLeft** post in the middle, two rails going to x = 47 exactly | **fenceMid** post, rails from x 16 to 47 exactly | **fenceRight** post, rails from x 16 to the post. All 24 high, rails at the same height | **crop1** two small carrot plants, no soil 26 x 14 |
| 2 | **crop2** two bigger plants, orange showing 26 x 18 | **crop3** two different ones 26 x 18 | **grass1** a row of tall grass, uneven tips, base unbroken 36 x 19 | **grass2** another, with seed heads 36 x 19 |
| 3 | **henWhite1** facing right, 18 x 17 | **henWhite2** the other foot forward | **henBrown1** | **henBrown2** |
| 4 | **cat1** grey, sitting, facing right 24 x 18 | **cat2** the same, tail up | **henWhitePeck** beak to the ground | **henBrownPeck** |

### N07-battle-field: 1024 x 1536, one whole picture, one art pixel = 4 x 4 (256 x 384), no transparency

- Horizon on row 160 (dashed line): above it late afternoon sky, soft clouds, far hills, **the oaks of N06 as a calm row of trees**; below it 224 rows of meadow.
- The very top row is one flat colour, because the game carries the sky on. The lowest 48 rows are plain grass that may repeat downwards.
- Fighters stand between rows 190 and 330 on the left and right. Keep that part quiet: short grass, a few pale tufts, no stones, flowers only at the edges. A phone shows only the middle 195 columns.

### N07-icons: 1024 x 1024, 4 x 4 cells of 256 x 256, one art pixel = 8 x 8, a cell = 32 x 32, transparent

Each thing alone, about 24 x 24, centred, 2 pixels free on every side; no feet line needed.

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | **ubat** red potion | **roti** loaf | **gel** blue-green slime jelly | **coin** bronze and gold |
| 2 | **bell** the hero's small old bronze bell | **serpih** splinter of dark bronze, faint orange glow | **key** old iron | **letter** sealed with wax |
| 3 | **herb** bundle | **fish** | **torch** unlit | **rope** coil |
| 4 | **bijih** lump of iron ore | **badge** of the guild, teal and gold star | **madu** jar of honey with a cloth lid | **blueUbat** blue potion |

Order: tiles, furniture, big, battle-field, yard, icons. After the first three put them together once as a room with the hero in it and look whether it is one house. Commit: `Add N07 rooms and field sheets`.

**Afterwards Claude** runs `npm run nds:art`. It checks size, damage, transparency, flat blocks, colours, feet and sides, shrinks the sheet and puts it in the game. A person without a sheet keeps the temporary picture, so sheets may come a few at a time. The original stays as it is.
