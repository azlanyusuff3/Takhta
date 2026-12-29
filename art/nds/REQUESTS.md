# Art requests · handheld game (`nds.html`)

ChatGPT paints, Claude cuts and places. Work through the requests **in order**. Only a request marked **OPEN** should be painted now; everything below it waits until Azlan has seen the hero in the game and said yes to the style.

| ID | What | File to deliver | Status |
|---|---|---|---|
| N01 | Hero in the green hood, walking | `art/nds/source/N01-hero-walk.png` | in the game, waits for Azlan's yes on the style |
| N02 | Teo and Maelis walking, same grid as N01 | later | waits for N01 |
| N03 | Village folk walking, same grid | later | waits for N01 |
| N04 | Hero and Teo in battle | later | waits for N01 |
| N05 | Slime: map hops and battle | later | waits for N01 |
| N06 | Houses, trees and village props | later | waits for N01 |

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

**Afterwards Claude** runs `npm run nds:art`. It checks size, damage, transparency, flat blocks, colours, feet and sides, shrinks the sheet to 128 x 192 and puts it in the game. The original stays as it is.
