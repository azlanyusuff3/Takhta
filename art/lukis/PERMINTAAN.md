# TAKHTA · painted art, the big request

> **Changed on 1 January 2027: do NOT paint W01 to W16, F01, F02 or B01 to B06.** All people, faces and fighters are now made in code (`tools/watak`). Still open, but ask Azlan first: H, T, A and L.

Azlan chose this look on 31 December 2026: gouache-like anime RPG figures seen from the corner. ChatGPT paints, Claude cuts, checks and places. **This file replaces `art/nds/REQUESTS.md`.**

**Work through the whole table from top to bottom without stopping to ask.** One picture is one file. Commit each file (or small group) straight to `main` as soon as it is good, then go on with the next. If a session ends, continue with the first file that is not yet in `art/lukis/source/`. Never paint again what is already there, unless its row says **AGAIN**.

## Look at these first

1. `art/lukis/hero/traveller_walk.webp` and `traveller_walk_02.webp`: **the hero. This is the style and the angle for everybody.**
2. `art/source/03/inn.png`, `cottage.png`, `art/source/03/interiors_02.png`, `art/source/04/goblin.png`: houses, furniture and enemies in the same hand.
3. `art/lukis/panduan/`: the grid for each kind of sheet. The pale figure only shows place, size and angle. Never leave guide lines, words or the pale figure in your picture.

## Rules for every picture

- Same hand as the hero: soft gouache, thin dark brown outline, muted warm colours, small careful details (seams, patches, laces). About five heads tall for a grown person, not chibi, not pixel art, not photographic, no 3D render.
- Seen from slightly above, turned 45 degrees (isometric, like the hero). **"Front-left" means walking towards the lower left of the picture; "back-left" towards the upper left**, back mostly to us. The game mirrors these for the right side.
- Light from the upper left. No ground, no cast shadow, no glow, no words, no frame.
- PNG with a **really transparent** background. No chequered pattern painted in, no white, no haze around figures. If the tool cannot make transparency, use flat pure magenta `#ff00ff` everywhere behind the figure and use that colour nowhere else.
- Exactly the size and cells given. Cells touch, without gaps. Nothing crosses a cell's edge: tails, ears, hats, staffs and wide skirts stay inside the blue box, so make the whole figure a little smaller if needed.
- The lowest foot touches the red line in every cell. One person has the same face, clothes, colours and size in all of their cells.
- Everything original. Nothing from known games, films or brands.

## The table

All files go to `art/lukis/source/`. Size **S** = 1024 x 1024, 4 columns x 4 rows. **L** = 1536 x 1024. (1254 x 1254 is fine for S if that is what the tool gives.)

| Order | File | Size and guide | What |
|---|---|---|---|
| 1 | `W01.png` to `W08.png` | S, `orang.png` | the people of the story, two on each sheet |
| 2 | `F01.png` | S, `muka.png` | faces of the story people |
| 3 | `B01.png` to `B06.png` | S (`B06` is L) | fights |
| 4 | `W09.png` to `W16.png` | S, `orang.png` | ordinary villagers, two on each sheet |
| 5 | `F02.png` | S, `muka.png` | faces of the villagers |
| 6 | `H01.png` to `H03.png` | L, `rumah.png` | six different houses, two on each sheet |
| 7 | `T01.png` to `T03.png` | S and L | things in the village and in rooms |
| 8 | `A01.png`, `A02.png` | S, `haiwan.png` | animals |
| 9 | `L01.png`, `L02.png` | 1024 x 1536 | land behind a fight |

34 pictures in all. Commit messages: `Add W01 Rosa and Mira`, and so on. Do not touch code, guides, or other art.

## 1 and 4 · Walking people (W)

Rows: **1** person A front-left, **2** person A back-left, **3** person B front-left, **4** person B back-left. Columns: **1** standing at rest, **2** left foot forward, **3** passing (legs close together), **4** right foot forward. Arms swing against the legs. Clothes, hair and tails move a little.

People must be told apart by shape alone: body, hair, clothes outline. **Do not repaint the hero in other colours.** Give them real variety: thin, fat, broad, short, tall, stooped, upright, different skin tones and faces. Draw every body kindly, never as a joke. All clothes cover the body in an everyday village way.

| File | A (rows 1, 2) | B (rows 3, 4) |
|---|---|---|
| W01 | **Rosa**, innkeeper, about 45, plump, warm, sure of herself: brown skin, dark hair in a ponytail, teal dress with pale hem, cream apron, sleeves rolled up | **Mira**, shopkeeper, about 30, slim, quick: shoulder-length brown hair, brick red dress with pale hem, small coin purse at the belt |
| W02 | **Liora**, demonkin guild clerk, late twenties, calm and dry: violet hair, two dark curved horns, thin dark tail, slate blue shirt with neat collar and sash, long skirt | **Nessa**, elf healer, gentle: long silver hair, long ears, long plum dress, herb pouch. No staff |
| W03 | **Teo**, beastkin angler and archer, about 20, cheerful: messy brown hair, tall animal ears, bushy tail, teal shirt, belt, brown boots. No bow | **Pip**, half-elf boy of 9, lively: blond mop, short pointed ears, blue shirt a bit too big, short trousers |
| W04 | **Maelis**, dragonkin guild master, woman of 61, tall, dignified, strong: long white hair, two pale horns, red-brown dragon tail, red scarf, teal sleeves, leather vest | **Oswin**, old farmer, thin, a little stooped: short white hair, ochre work shirt, dark trousers, sun-browned face, straw hat hanging on his back |
| W05 | **Hilda**, dwarf potion brewer, short and round: ginger hair with a side plait, green dress with pale hem, small bottle at the belt | **Borin**, dwarf smith, short and very broad: red hair, big red beard, cream shirt with rolled sleeves, long leather apron |
| W06 | **Bront**, dwarf bridge keeper, clearly not Borin: iron cap, dark plaited beard, long dark padded coat, ring of keys | **Edric**, half-elf teacher, 44, very thin, thoughtful: grey-blue hair tied back, short pointed ears, long purple tunic, a book at the belt |
| W07 | **Salma**, travelling cook, 38, chubby, laughing: brown skin, patterned headscarf, terracotta dress, broad belt, ladle and pouch | **Village guard**, big man of 35: short dark hair, moustache, padded green coat, simple helmet, round shield on his back. No weapon in hand |
| W08 | **Krik**, goblin, wiry: green skin, big ears, patched leather cap and vest, belt of odd finds. Empty hands | **Kok**, goblin, smaller, round and shy: green skin, one bent ear, too-large brown hood, pouch of pebbles. Empty hands |
| W09 | **Boy of 8**, skinny, brown skin, short black curls, mustard shirt, bare shins, sandals | **Girl of 9**, red plaits, freckles, green pinafore dress, boots too large |
| W10 | **Chubby boy of 7**, straw-coloured bowl cut, striped shirt, braces | **Little girl of 4**, black hair in two buns, lilac smock, holding a cloth rabbit |
| W11 | **Boy of 16**, long and thin, dark brown skin, short locs, rolled-up sleeves, tool belt | **Girl of 15**, sturdy, short dark hair, orange tunic over trousers, basket on her back |
| W12 | **Big woman of 40**, fat, cheerful baker: pale skin, blond bun, flour-dusted apron, pink sleeves | **Big man of 50**, fat, proud: bald, grey beard, wine-red waistcoat over a round belly |
| W13 | **Tall thin farmer of 30**, wide straw hat, brown skin, faded blue shirt, muddy boots | **Thin tailor woman of 35**, long neck, black hair pinned up, grey-green dress, measuring tape, pin cushion on the wrist |
| W14 | **Grandmother of 78**, small, stooped, walking stick, grey bun, knitted shawl | **Grandfather of 80**, thin, long white beard, flat cap, dark green coat, walking stick |
| W15 | **Fisherman of 45**, broad, weathered, dark skin, woollen cap, oilcloth apron, rope over the shoulder | **Mother of 28**, East Asian features, long black plait, rust-red wrap dress, sleeping baby tied on her back in a cloth |
| W16 | **Merchant of 55**, short and round, trimmed black beard, blue turban, long yellow coat, large backpack | **Musician woman of 24**, curly auburn hair, feathered hat, plum jacket, lute on her back |

## 2 and 5 · Faces (F)

Head and shoulders, **looking a little to the left**, filling the cell from top to bottom edge, shoulders cut off by the lower edge. Transparent. Same faces and clothes as on the walking sheets, larger and livelier. Grid order is left to right, then down.

- **F01**: 1 the hero, 2 Teo, 3 Liora, 4 Nessa, 5 Pip, 6 Maelis, 7 Rosa, 8 Mira, 9 Oswin, 10 Hilda, 11 Borin, 12 Bront, 13 Edric, 14 Salma, 15 Krik, 16 Kok.
- **F02**: 1 to 16: the people of W09 to W16 in order (W09 A, W09 B, W10 A, and so on).

## 3 · Fights (B)

The same people at the same angle, so that walking and fighting look like one game. **Our side faces lower right, enemies face lower left.** Figures about 80% of the cell's height when standing; weapons stay inside the cell. No hit stars, slashes, flying arrows or magic: the game adds them.

`B01` hero with a plain old sword, `B02` Teo with a short wooden bow and quiver, `B03` Nessa with an ash staff (guide `lawan-kawan.png`):

| Row | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | idle1: ready, knees soft | idle2: the same, breathing out, slightly lower | guard: weapon across the body | hurt: thrown back, eyes shut |
| 2 | attack1: draws back (Teo takes an arrow) | attack2: weapon high (Teo puts it to the string) | attack3: the blow, leaning far forward (Teo fully drawn) | attack4: end of the blow (Teo has let go, no arrow) |
| 3 | skill1: gathers himself, weapon upright | skill2: low, full of strength (Teo aims steeply up) | skill3: one wide strong move (Nessa lifts her staff, eyes closed) | skill4: held pose, clothes flying |
| 4 | weak: on one knee, tired | down: lying, eyes shut, peaceful | win1: big smile, weapon lowered | win2: arm in the air |

`B04` Krik with a wooden club, `B05` Kok with a sling and pebbles (guide `lawan-musuh.png`). They are frightened rather than evil. Rows 1 and 2 as above; row 3: throw1 picks up a pebble, throw2 swings back, throw3 throws, throw4 surprised at himself; row 4: scared, down (sitting dizzy), happy (jumping), eating bread.

`B06`, **L**, 3 x 2 cells (guide `penjaga.png`): the stone guardian of the bridge. Keep Azlan's own design from `art/nds/comfy/penjaga.png` (orange helmet, grey stone body, yellow eyes, amber belt stone, rust-red cloth), repainted in this style and angle, facing lower left. Moss in the cracks. Cells: idle1, idle2 (lower), hurt; arms high, strike (both fists down in front), sitting asleep with eyes dark.

## 6 · Houses (H)

**L**, two houses, one in the left half and one in the right. Same angle, walls and roof work as `art/source/03/cottage.png`: long front wall with the door running down to the right, side wall going up to the right, base edges at a slope of 1 in 2. Lit windows. The lowest corner on the red line. No ground, trees or people.

| File | Left half | Right half |
|---|---|---|
| H01 | bakery: round stone oven bulging from the side, orange tiles, bread sign without words | fisherman's house: blue-grey boards, nets, oars and a barrel by the wall |
| H02 | farmhouse: thatched roof, wooden veranda, clay jars | tall narrow house of two floors, green tiles, small balcony with flowers |
| H03 | barn: large double door, hay under the roof, red-brown boards | small water mill: stone foot, wooden wheel on the side wall |

## 7 · Things (T)

`T01`, S, guide `benda-16.png`, one thing in each cell, isometric like the crates in `art/source/03/interiors_03.png`:
1 flower pot with red flowers · 2 flower pot with yellow flowers · 3 large green indoor plant · 4 bucket of water · 5 signpost, blank boards · 6 lantern post, unlit · 7 lantern post, lit · 8 bench, long side down to the right · 9 hay bale · 10 stack of firewood · 11 clay water jar · 12 basket of vegetables · 13 fence piece running down to the right, 14 the same fence running down to the left · 15 fence post alone · 16 washing line with clothes.

`T02`, L, guide `benda-6.png`: 1 round stone well with small tiled roof · 2 hand cart with crates · 3 market stall with red striped cloth and fruit · 4 market stall with blue striped cloth and fish · 5 wooden notice board, blank papers · 6 rowing boat.

`T03`, S, guide `benda-16.png`, for rooms:
1 bed with red blanket · 2 bed with green blanket · 3 small child's bed · 4 cupboard · 5 bookshelf · 6 shelf with jars · 7 shop counter piece · 8 round table with cups · 9 stool · 10 chair · 11 cooking pot on a fire · 12 weapon rack · 13 anvil · 14 wash tub · 15 spinning wheel · 16 toy box.

## 8 · Animals (A)

S, guide `haiwan.png`. Each row one animal, columns: front-left standing, front-left stepping, back-left standing, back-left stepping. Natural and drawn with care, not cartoonish. Fill the box; the game makes them the right size.

- **A01**: white hen, brown hen, ginger cat, brown village dog.
- **A02**: brown and white cow, goat, sheep, duck.

## 9 · Land behind a fight (L)

1024 x 1536, one whole picture without transparency. Same gouache style, seen from slightly above. The lower 60% is calm open ground with little detail, because figures stand there; the upper part is scenery. No people, animals or words. Late afternoon light.

- **L01**: meadow with a path, tall grass at the sides, the old trees of `art/source/01/woodland.png` behind.
- **L02**: wide old stone bridge, low walls, turquoise river and forest behind.

## Before each commit

- [ ] size right, cells right, corners really transparent (or flat magenta)
- [ ] nothing cut off or crossing into the next cell
- [ ] feet on one line in every cell of a row
- [ ] the same person in all of their cells; two different people on the sheet
- [ ] set beside the hero it looks painted by the same hand

Claude then runs `python3 tools/lukis/semak.py`, writes **AGAIN** with a reason into this table where needed, and puts the rest into the game.
