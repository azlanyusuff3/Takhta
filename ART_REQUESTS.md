# TAKHTA | Art requests

For ChatGPT. Read [art/PROMPTS.md](art/PROMPTS.md) for style, then use the measurements here. Everything already in `art/source` stays unchanged ([Batch 01](docs/ART_BATCH_01.md), [Batch 02](docs/ART_BATCH_02.md)).

**First finish [Batch 03](docs/ART_BATCH_03.md)** (buildings, rooms, icons; the cottage is done). Then the images below. The game is playable with simple shapes in all these places, so nothing waits.

People, clothes, hand-held things and their fighting poses are 3D and made by Claude: **do not paint any person.** Warnings on the ground, numbers and button signs are drawn by the game.

## Batch 04 · Combat

One image at a time, saved as `art/source/04/<file>.png`, exactly 1536 x 1024, six cells of 512 x 512 (three across, two down).

| # | File | What | Guide |
|---|---|---|---|
| 1 | `slime.png` | Round, friendly but stubborn meadow slime, translucent blue-green, a leaf or two inside | [guide](art/templates/04/slime.png) |
| 2 | `wolf.png` | Lean grey wolf, amber eyes | [guide](art/templates/04/wolf.png) |
| 3 | `goblin.png` | Short green goblin, patched leather, wooden club in one hand, leather cap | [guide](art/templates/04/goblin.png) |
| 4 | `spoils.png` | Four inventory icons: slime gel, wolf pelt, fang, bone charm. Cells 5 and 6 empty. Same style as `starter_gear.png` | [guide](art/templates/04/spoils.png) |
| 5 | `class_kit.png` | Three helpers seen from the front, facing down-left: glowing wisp, stone warden with a blue-green core, brass automaton. Cells 4 to 6 empty | [guide](art/templates/04/class_kit.png) |
| 6 | `combat_fx.png` | Six bursts, one per cell: fire, ice, light, shadow, earth, acid. No creature, no ground | [guide](art/templates/04/combat_fx.png) |

**The six cells of a creature:**

| | Calm | Winding up (crouched, clearly about to strike) | Striking |
|---|---|---|---|
| Top row | from the front, facing **down-left** | same view | same view |
| Bottom row | from behind, facing **up-left** | same view | same view |

The game mirrors them for the other two directions and adds breathing, hopping, squashing and tilting by itself. **No walking frames are needed.**

Rules:

1. The same creature in all six cells: same size, colours and markings. Feet on the red cross, inside the green frame.
2. Transparent background, or flat `#FF00FF`. No ground and no cast shadow.
3. Light from the upper left, thin umber contour, matte gouache, as in the approved trees and cottage. Readable at 60 pixels high.
4. No letters, numbers, blood or gore. No guide lines in the final image.
