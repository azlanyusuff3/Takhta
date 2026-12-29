# Art requests · handheld game (`nds.html`)

ChatGPT paints, Claude cuts and places. Work through the requests **in order**. Only a request marked **OPEN** should be painted now. Azlan approved the hero's style on 30 December 2026: **`art/nds/source/N01-hero-walk.png` is now the model for everybody.**

| ID | What | File to deliver | Status |
|---|---|---|---|
| N01 | Hero in the green hood, walking | `N01-hero-walk.png` | done, **style approved by Azlan** |
| N02 | Teo, Liora, Nessa, Pip, walking | `N02-<name>-walk.png`, 4 files | **OPEN, first** |
| N03 | Maelis, Rosa, Mira, Oswin, Hilda, Borin, Bront, Edric, walking | `N03-<name>-walk.png`, 8 files | **OPEN, after N02** |
| N04 | Hero and Teo in battle, portraits | later | waits for N02 |
| N05 | Slime: map hops and battle | later | waits |
| N06 | Houses, trees and village props | later | waits |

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

**Afterwards Claude** runs `npm run nds:art`. It checks size, damage, transparency, flat blocks, colours, feet and sides, shrinks the sheet to 128 x 192 and puts it in the game. A person without a sheet keeps the temporary picture, so sheets may come a few at a time. The original stays as it is.
