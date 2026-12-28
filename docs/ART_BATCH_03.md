# TAKHTA | Art requests, Batch 03 (complete)

**All 9 images are approved and in the game.** Kept for reference.

For ChatGPT. Read [art/PROMPTS.md](../art/PROMPTS.md) for style and look at [river_hamlet.png](../art/concepts/river_hamlet.png), then use the measurements here. Leave everything in `art/source/01` and `art/source/02` unchanged ([Batch 01](ART_BATCH_01.md), [Batch 02](ART_BATCH_02.md)).

**The game is already playable with simple shapes in these places.** Each image replaces one of them as soon as it is in; nothing waits for the others. People, clothes and hand-held things are 3D and made by Claude: **do not paint any person.**

Paint **one image at a time**, commit it, then go on. **`cottage` is in and approved.** Look at [cottage.png](../art/source/03/cottage.png): every other building follows its paint, outline, light, stone footing, beams and window glow.

| # | File | Size | What | Guide |
|---|---|---|---|---|
| 1 done | `cottage.png` | 1536 x 1536 | Moss-roof limewashed cottage, stone footing, beams, chimney | [guide](../art/templates/03/cottage.png) |
| 2 | `smith.png` | 1536 x 1536 | Smithy: slate roof, brick chimney, open glowing work bay right of the door | [guide](../art/templates/03/smith.png) |
| 3 | `shop.png` | 1536 x 1536 | General shop: thatch or shingle roof, striped awning left of the door | [guide](../art/templates/03/shop.png) |
| 4 | `inn.png` | 1536 x 1536 | Inn, two floors, warm red roof, hanging sign with a picture of a bed or mug, no letters | [guide](../art/templates/03/inn.png) |
| 5 | `guild.png` | 1536 x 1536 | Guild hall: blue-green gables, brass compass star, two banners. Doors closed | [guide](../art/templates/03/guild.png) |
| 6 | `interiors.png` | 1024 x 1024 | Plank floor texture, seamless on all four sides, planks running along the guide lines | [guide](../art/templates/03/interiors.png) |
| 7 | `interiors_02.png` | 1536 x 1024 | Six cells: bed (made, no blanket), blanket alone, table, stool, chest, hearth with fire | [guide](../art/templates/03/interiors_02.png) |
| 8 | `interiors_03.png` | 1536 x 1024 | Six cells: counter, shelf with goods, barrel, crate, anvil on a block, forge | [guide](../art/templates/03/interiors_03.png) |
| 9 | `residents.png` | 1536 x 1024 | Inventory icons, five cells: linen shirt, linen dress, leather apron, hammer, wrapped parcel. Sixth cell empty. Same style as `starter_gear.png` | [guide](../art/templates/03/residents.png) |

## Rules for every image

1. Save as `art/source/03/<file>.png` on `main`. Exact name, exact size. Change no other file.
2. Paint over the guide. No guide line, cross, label or border in the final image.
3. Transparent background, or one flat `#FF00FF` if that is not possible (never for `interiors.png`, which is fully opaque). No ground, grass, path or cast shadow under a building or a piece of furniture.
4. **Walls stand exactly on the blue footprint. The door is exactly the red shape**, closed, and that size: the game walks people to that spot.
   The stone footing belongs inside the blue line too; the cottage came out about 30 px too wide and low, so check this before saving.
5. Projection as in the guide: vertical lines stay vertical, ground lines fall 1 down for every 2 across. The front wall faces down-left, the side wall down-right.
6. Light from the upper left. Thin umber contour, matte gouache, as in the approved trees and bridge. Windows softly lit.
7. Everything inside the green dashed frame. No letters or numbers anywhere.
8. `blanket` lies on `bed` in the game with a sleeping person between them: same cell position, same size, with the pillow end left free.
