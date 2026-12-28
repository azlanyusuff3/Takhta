# TAKHTA | ChatGPT art direction and production queue

[River hamlet concept](concepts/river_hamlet.png) · [World design](../GAME_DESIGN.md) · [Claude batches](../CLAUDE.md)

![Village, wardrobe and equipment concept](concepts/river_hamlet.png)

This 1536 × 1024 board establishes a proposed look. It is a concept painting. Never slice it into runtime sprites. Claude handles code, templates, masks, attachments, packing and profiling. ChatGPT designs and paints the source art. Use original designs throughout.

## Visual language

A warm hand-painted isekai world with the readable 2.5D village perspective of DesaKu. Delicate umber contours, broad planes of colour, soft gouache texture, amber evening windows, leaf greens, turquoise streams and indigo shadows. Light comes from upper left. Use stronger contrast on characters and interactable doors than on terrain. Save gold for important details. Show wear, repairs and craft marks. Avoid photographic textures and excessive bloom.

Use close adventure framing for expressions and visible gear. Pull back for formations and roads. Keep roofs distinct at a distance. Fade foreground canopies and roofs in the renderer. Render shadows, water motion, smoke, weather, night light and selection separately. Keep large UI touch targets clear of fine ornament.

## Proposed asset contract

* Source paths use art/source/NN/id.png where NN is the two-digit batch and id is a queue name. Example: art/source/01/river_bank.png. Additional pages use _02, _03. Raw concept boards live in art/concepts/. Claude supplies matching templates under art/templates/ and records exceptions in ART_REQUESTS.md before production.
* Default terrain diamond 128 × 64 logical pixels. Project east down-right and south down-left. Ground tiles join at exact diamond edges. Use a 2× working grid for terrain. Object ground pivot is the centre of the occupied footprint. Record a separate entrance tile. Keep sky, scenery, base plates and cast shadows out of isolated objects.
* Buildings use a 1536 × 1536 transparent canvas per view with footprint and entrance guides supplied by Claude. Use southwest-facing doors by default. A cottage occupies 2 × 2 tiles, smith 3 × 2, guild 4 × 3, hall 3 × 3. Test each at map scale before expanding variants.
* Character design turnarounds use 1536 × 1024, three 512-wide columns for front, side and back. Same five-head adult proportions, stance and scale. Animation prototype uses four 256 × 256 cells per row, rows facing SW, SE, NE, NW, frames left step, passing, right step, passing. Foot anchor (128,224) per cell. Use the same joint guides and hand sockets for every wearable. Split back and front layers where needed. Validate one body, cloak, boots and sword in motion before producing a full wardrobe. If Claude prototypes rigged 3D actors, use the turnarounds as modelling references and defer additional walk sheets until the renderer is chosen.
* Inventory icons use a 1536 × 1024 sheet of six 512-square cells, 60 px clear margins, ordered left to right then down. Separate world drops, hand-held versions and icons. Transparent PNG by default. If keyed output is requested use a flat agreed key absent from the subject. No baked words, grid lines, watermark or UI frame.
* For every sheet log ID, path, logical size, cell order, pivots, layers, footprint, collision, sockets, variants and review state. If a template conflicts with these defaults, resolve the discrepancy in the manifest before producing a series.

## Wardrobe and equipment bible

Build the body, ears, hair, eyes, horns, tail and costume separately. Keep skin and face unchanged when swapping equipment. Support head, torso, legs, hands, boots, back, main hand, off hand, jewellery and mount tack. Provide ear and horn openings, tail clearance, hair masks, quiver clearance and front/back cloak pieces. Fit every ancestry without changing profession colours.

| Family | Starting silhouette and kit | Masterwork signature |
|---|---|---|
| Warrior | Indigo tunic, patched hide, rust scarf, wrapped shins, worn blade | Split cobalt coat, bright tempered sword |
| Guardian | Quilted vest, wide belt, round buckler | Ivory plate and tall sun shield |
| Archer | Leaf hood, short cape, bracers, longbow, quiver | Feather mantle and spirit bow |
| Mage | Teal split cloak, cream robe, brass clasp, crescent staff | Floating crystal focus and star embroidery |
| Healer | Pearl tabard, sage sash, satchel, wand | Petal collar and luminous censer |
| Rogue | Plum half-cape, slim boots, twin knives | Smoke-grey scarf and hooked blades |
| Tamer | Ochre vest, rope, glove, whistle | Scale guards and dragon saddle |
| Summoner | Violet stole, charms, bound tome | Orbital seals and chained grimoire |
| Alchemist | Waxed apron, goggles, vial belt | Copper harness and prism flasks |
| Monk | Saffron wraps, loose trousers, knuckle guards | Knotted silk and carved gauntlets |
| Blacksmith | Soot shirt, leather apron, tongs, hammer | Rune-etched steel apron and forge maul |

Civilian sets cover linen farmwear, rolled fisher trousers, miner lamps, trader coats, inn aprons, guild uniforms, academy robes, watch mail, court dress and royal regalia. Add rain capes, winter layers, festival dress and travel packs. Rank is a removable badge. Preserve the player's chosen clothes as prestige rises.

## Building families

Begin with a moss-roof limewashed cottage, exposed beams, amber lantern and flower box. Add a loft, stone footing, then a courtyard townhouse. Keep the door and footprint stable within a family. Larger extensions require placement previews. The guild uses blue-green gables, a brass compass star and paired banners. The smith has a brick chimney, ember awning, external anvil and open work bay. The ruler's timber hall acquires a stone keep, audience wing, gardens and a palace skyline with player-coloured banners.

Forest settlements use curved timber and leaf glazing. Mountain halls use basalt arches and copper roofs. Plains towns use woven canopies and portable stalls. Arcane cities use dark ceramic and inset crystals. Coastal ports use raised decks and wind vanes. Keep signs pictorial and allow mixed populations.

## Production queue aligned to Claude batches

Each ID is an asset family. Expand into individual views, stages and clips against actual gameplay needs. All production families start pending.

| Batch | IDs and required subjects |
|---|---|
| 01 | meadow, river_bank, bridge, woodland, traveller_base, traveller_walk. Grass joins, bends, water edges, timber crossing, oak canopy and trunk, rocks, F traveller. |
| 02 | ancestry, face, hair, wardrobe, starter_gear, creator_ui. Seven ancestries, modular outfits and six icons in order: rusty sword, buckler, pack, potion, staff, bow. |
| 03 | cottage, inn, smith, shop, guild, residents, interiors. Doors, cutaway roofs, counters, beds, workstations and portraits. |
| 04 | class_kit, slime, wolf, goblin, combat_fx. Idle, move, strike, cast, hurt, fall and readable warning zones. |
| 05 | guild_inside, rank_badge, quest_board, academy, guild_ui. Seven distinct badge silhouettes, seals and bestiary. |
| 06 | party_portrait, cave, ruins, chest, guardian, dungeon_break. Modular rooms, open/closed loot and escalating warning states. |
| 07 | crops, tools, forge, ranch, familiar, mount. Growth stages, tools in hand, wolf evolutions, saddle and rider alignment. |
| 08 | camp, hall, palace, heraldry, road, build_ui. Construction stages, modular wings, tint masks and placement previews. |
| 09 | farm, mill, mine, smelter, stable, warehouse, market, port, cart, magic_workshop. Show work, shortage and idle states. |
| 10 | realm_style, village_trade, envoy, treaty, world_map. Specialist villages, court portraits, border styles and trade markers. |
| 11 | troops, commander, wall, gate, siege, fleet. Eight-way wall joins, towers, damage, breached gates, mounts, ships and banners. |
| 12 | seasons, flood, storm, fire, frost, relief. Ground overlays, weather particles, warning icons and damaged variants. |
| 13 | household, heirloom, crown, chronicle. Age variations, family portraits, regalia, memorials and history panels. |
| 14 | frontier, wonder, ancient_boss, expedition. New biomes, canals, island cities, great bridges and legendary encounters. |

## Copy-ready ChatGPT prompt

> Open azlanyusuff3/Takhta on main. Read art/PROMPTS.md, GAME_DESIGN.md and any ART_REQUESTS.md. Inspect art/concepts/river_hamlet.png and the matching Claude template. Work on the requested batch in queue order, one original PNG at a time. Keep guide positions, light, scale and identity consistent. For a missing precision guide, identify the required anchors and keep any exploratory painting in concepts. Check dimensions, alpha, margins, seams, silhouette at gameplay zoom, clothing alignment and distinct animation poses. Show the result and state what remains untested. When upload is requested, commit only the intended art files, verify the remote blob against the original and return the commit link. Leave code to Claude.
