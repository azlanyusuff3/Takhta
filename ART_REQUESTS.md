# TAKHTA | Art requests, Batch 01

For ChatGPT. Read [art/PROMPTS.md](art/PROMPTS.md) first for style, then this file for exact measurements. The look is [river_hamlet.png](art/concepts/river_hamlet.png): use it as a style reference, never cut pieces from it.

Images 1 to 3 and 5 to 8 are **approved and in the game**. Image 4 is in the game but needs **one repaint**. Images 9 to 14 are **pending**; the game draws flat labelled shapes in their place.

## Rules for every image

1. Save as `art/source/01/<file>.png` on `main`. Spell the name exactly. Change no other file.
2. The size must match exactly. The importer rejects any other size.
3. Open the matching guide in `art/templates/01/` and paint over its positions. **No guide line, cross, label or grid may appear in the final image.**
4. Background of objects and characters: transparent PNG. If true transparency is not possible, use one flat `#FF00FF`, edge to edge, and no magenta or hot pink in the subject. Textures are fully opaque.
5. Light from the upper left. Umber contour (about `#4A3527`), soft gouache, broad colour planes, no photographic texture, no bloom.
6. **No cast shadow, no ground patch, no base plate.** The game draws shadows, water movement, night and selection.
7. No words, numbers, logos or frames.
8. Everything is painted for the same 2:1 isometric view: ground edges fall 1 pixel for every 2 across, vertical lines stay vertical, no perspective.

How to read the numbers: *anchor* is the pixel that touches the ground at the object's map position. *Scale* is how much the game shrinks the source; 1 terrain tile is 128 × 64 on the map.

## Order of work

Next: the repaint of 4, then 9 to 14. Leave 1 to 3 and 5 to 8 unchanged. Keep new images matte with a thin umber contour like the concept: no glossy highlights, no strong orange.

### Repaint of image 4, `traveller_walk.png`

Rows, directions, foot positions and alternating steps are right: keep them. Three things to change:

1. **Shoulders and arms.** The far shoulder sits beside the ear and the arms look attached separately. This came from an error in the guide, which is now **corrected: open the new one**. Shoulders sit clearly below the scarf, at the same height as in `traveller_walk_02.png`, and each arm grows naturally out of the sleeve.
2. **Edges.** They are jagged like pixel art. Paint each figure large, then reduce it with smooth resampling, so contours are as soft as in `traveller_walk_02.png`.
3. **One painted body per frame.** Draw each pose as a whole figure, not as moved cut-out limbs. Same face, hair, colours and head size as `traveller_walk_02.png`.

Save over the old file with the same name and size.

| # | File | Size | What | Guide |
|---|---|---|---|---|
| 1 | `traveller_base.png` | 1536 × 1024 | Turnaround, 3 columns | [guide](art/templates/01/traveller_base.png) |
| 2 | `traveller_walk_02.png` | 1024 × 1024 | Standing, 4 facings | [guide](art/templates/01/traveller_walk_02.png) |
| 3 | `meadow.png` | 1024 × 1024 | Grass texture | [guide](art/templates/01/meadow.png) |
| 4 | `traveller_walk.png` | 1024 × 1024 | Walk, 4 facings × 4 frames | [guide](art/templates/01/traveller_walk.png) |
| 5 | `woodland.png` | 1024 × 1024 | Oak, round crown | [guide](art/templates/01/woodland.png) |
| 6 | `woodland_02.png` | 1024 × 1024 | Oak, leaning, wider | [guide](art/templates/01/woodland_02.png) |
| 7 | `bridge.png` | 1536 × 1024 | Deck and back rail | [guide](art/templates/01/bridge.png) |
| 8 | `bridge_02.png` | 1536 × 1024 | Front rail only | [guide](art/templates/01/bridge_02.png) |
| 9 | `river_bank.png` | 1024 × 1024 | Water texture | [guide](art/templates/01/river_bank.png) |
| 10 | `meadow_02.png` | 1024 × 1024 | Dirt lane texture | [guide](art/templates/01/meadow_02.png) |
| 11 | `river_bank_02.png` | 1536 × 1024 | 6 waterside props | [guide](art/templates/01/river_bank_02.png) |
| 12 | `woodland_03.png` | 1536 × 1024 | 6 forest floor props | [guide](art/templates/01/woodland_03.png) |
| 13 | `meadow_03.png` | 1536 × 1024 | 6 small plants | [guide](art/templates/01/meadow_03.png) |
| 14 | `app_icon.png` | 1024 × 1024 | App icon, optional | none |

## The traveller (1, 2, 4)

F-rank adventurer from the concept: tousled black hair, indigo tunic, patched hide vest, rust scarf, dark loose trousers with a tan patch, wrapped shins, brown boots. Adult, **five heads tall**. Empty hands: the sword, pack and scarf tails become separate layers in Batch 02, so keep the scarf close to the neck and leave out the sword and backpack.

**1. `traveller_base.png`.** Three columns of 512: front, side (facing left), back. Feet on y = 940, top of the head on y = 100. Neutral stance, arms slightly away from the body. Design reference only; the game does not load it. Images 2 and 4 must match it.

**2. `traveller_walk_02.png`.** 2 × 2 cells of 512, read left to right, then down: SW, SE, NE, NW. Anchor in each cell (256, 448), midway between the feet. Head top near y = 70. Scale 0.25. Relaxed, both feet down.

**4. `traveller_walk.png`.** 4 × 4 cells of 256. Rows from the top: SW, SE, NE, NW. Columns: left step, passing, right step, passing. Anchor in each cell (128, 224). Head top near y = 34. Keep 4 px clear at every cell edge. Scale 0.5.

- SW and SE show the face in three-quarter view. NE and NW show the back. SW walks to the lower left, SE to the lower right, NE to the upper right, NW to the upper left.
- In the guide, **blue is the character's own left side, orange the right**. Discs are the hands: Batch 02 weapons attach there, so keep hands on them within about 6 px.
- Column 1 has the left foot forward and right arm forward; column 3 is the opposite. Columns 2 and 4 lift opposite feet. All four must look clearly different.
- Same head size, body size and colours in all 16 cells. Exact joint positions: [traveller_joints.json](art/templates/01/traveller_joints.json).

## Textures (3, 9, 10)

1024 × 1024, opaque, **seamless**: the left edge continues the right, the top continues the bottom. Painted as already seen from the game's angle, evenly lit, with no single eye-catching spot, because it repeats every 4 tiles. Scale 0.5.

- **3. `meadow.png`** soft leaf-green grass, short strokes, small light and dark patches. No flowers, stones or paths.
- **10. `meadow_02.png`** warm tan trodden earth, faint ruts, a few tiny pebbles. No grass edges: the game blends the sides.
- **9. `river_bank.png`** clear turquoise stream, soft teal depth, a few pale ripples running from upper left to lower right. No banks, rocks or foam edges.

## The bridge (7, 8)

Low timber footbridge for a stream that runs from upper left to lower right. It crosses from the lower-left bank to the upper-right bank. Footprint 2 × 5 tiles. Both files share one canvas: **anchor (768, 640)** is the footprint centre at ground level. Deck corners at the ground: west (320, 736), south (576, 864), east (1216, 544), north (960, 416). The deck arches up 56 px at mid-span. Scale 0.5.

- **7. `bridge.png`** planks, the visible front side of the beams, and the **back** rail with its 6 posts (upper-left edge). No front rail.
- **8. `bridge_02.png`** **only** the front rail and its 6 posts (lower-right edge), in exactly the position it would have on the same canvas. Everything between the rails stays transparent so a walking figure shows through.
- Rails stand 84 px above the deck. No lantern: lights come as their own object later.
- Easiest route: paint the complete bridge once, then make the two versions from it without moving anything.

## Oaks (5, 6)

1024 × 1024, anchor (512, 944) at the base of the trunk. Scale 0.3. Bare trunk **below** the blue fade line, all leaves **above** it: when the player walks behind, only the part above the line turns transparent. Fade line: y = 724 for `woodland.png`, y = 744 for `woodland_02.png`. Crown top: about y = 71 and y = 131. Keep 40 px clear at the sides. Visible clumps of leaves, some gaps, no fruit.

## Prop sheets (11, 12, 13)

1536 × 1024, six cells of 512, left to right then down. Every object stands on **(256, 432)** in its own cell and stays 60 px inside the cell. The purple dotted line in the guide is the intended height; relative sizes inside a cell do not matter to the game, the height line does.

| Cell | 11. `river_bank_02` | 12. `woodland_03` | 13. `meadow_03` |
|---|---|---|---|
| 1 | reeds | bramble: dense thorny bush with dark red berries, blocks the way | white flowers |
| 2 | cattails | the same bramble cut back to short stubs | violet flowers |
| 3 | rounded bank rock | large grey boulder | short grass tuft |
| 4 | flat pebbles | small rock | tall grass |
| 5 | lily pads, one pale flower | fallen mossy log | clover patch |
| 6 | driftwood | trail cairn: 4 stacked stones | two red mushrooms |

## App icon (14)

1024 × 1024, opaque, no transparency and no words. One clear symbol that still reads at 48 px, inside the central 80% (Android cuts the corners). A brass compass star over a turquoise stream on indigo would match the concept. Save as `app_icon.png`; it is used by `npm run icons`.

## Differences from art/PROMPTS.md

| Brief | Used here | Why |
|---|---|---|
| Ground as diamond tiles with painted joins and bends | Three seamless textures; the game draws every bend, bank and lane edge | The stream curves freely and matches collision exactly. No join tiles are needed |
| Oak canopy and trunk apart | One image with a fade line | Cannot drift out of line |
| Idle not listed | `traveller_walk_02` | A passing frame looks unbalanced when standing still |
| Renderer undecided | 2D layered sprites | Closest to the concept. Test one cloak, boots and sword set in Batch 02 before painting a wardrobe |

## After upload (Claude)

`npm run art` checks size, transparency, margins, anchors and texture seams, then `npm run build`. An image that is missing or rejected keeps its placeholder and never stops the game.
