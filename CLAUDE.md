# TAKHTA | Claude implementation guide

> **Where things stand (Azlan, 30 December 2026).** The game is now the handheld one: `index.html`, `nds.css`, `src/nds`. Its plan is [docs/TAKHTA_NDS.md](docs/TAKHTA_NDS.md); state and next steps are in PROGRESS.md; art goes through [art/lukis/PERMINTAAN.md](art/lukis/PERMINTAAN.md) (painted isometric look, `src/nds/iso.js`, `tools/iso/bake.py`); people come from code, `tools/watak`. **Since 1 January 2027 the game is the 3D world in `src/dunia` (see PROGRESS.md), entirely built in code with Azlan's go-ahead, with rules, story and words in `src/nds`; the flat look rests on branch `takhta-2d`.** The first game (3D walking world, batches 01 to 08) and the two 2D trials rest in `arkib/` with their code in `src/`. **Never delete them: Azlan may want them later. Do not link to them from the game, and do not work on batches 09 to 14 unless he asks.** The batch prompts below belong to the first game. Rules 1, 4 and 5 and the art and originality rules still hold.

Claude owns all programming, integration, tests, tooling and runtime asset conversion. Claude also builds people, clothes and hand-held gear as 3D models in code (approved by Azlan, 28 December 2026). ChatGPT owns visual design, art direction and all other original images: terrain, buildings, scenery, icons, portraits and UI. Azlan owns product decisions. Read GAME_DESIGN.md and art/PROMPTS.md before changing code. Do not modify other repositories. Use DesaKu for camera feel and Gempur for strategy controls if available. Keep TAKHTA independent.

## How to start

Paste the block for one batch into Claude Code with this repository open. Each block invokes the rules below. Start at 01. When asked to continue, inspect actual progress and finish the earliest incomplete batch first.

## Rules for every batch

1. Inspect the current branch, changes, existing instructions and tests. Preserve user work. For an empty project choose and document a lightweight browser stack, local assets and reproducible build. Do not require a backend. Keep source art separate from runtime bundles.
2. Implement the selected batch as playable increments. Keep one authoritative world with stable IDs and a deterministic simulation clock separate from rendering. Stream nearby chunks, approximate distant work with scheduled events, reconcile exactly once. Use workers where profiling supports them. Validate saves before replacing a slot. Never silently discard old saves.
3. Use art/PROMPTS.md IDs. Load through a manifest with anchors, footprints, frame order, layer order and fallback bounds. Missing images may use labelled geometric debug placeholders. Never generate final art, except people and what they wear or hold (src/render/model.js), and never overwrite art sources. Record missing assets and precise template needs in ART_REQUESTS.md. Supply reference grids for ChatGPT. Keep inputs usable on touch and desktop. Separate translatable strings.
4. Run existing regressions and targeted checks below. Test mobile and desktop layouts and offline reload. Record actual devices or emulation, commands, results, performance and anything untested. Include a reproducible manual route and a deterministic fixture for rare events. Do not represent mockups or stub actions as complete.
5. Maintain PROGRESS.md with completed criteria, pending work, migrations and asset requests. Commit only relevant files on the working branch. Report commit, changed files, how to launch and test, missing art and next batch. Stop before the next batch. If interrupted, leave the current increment runnable and report the exact remaining checks.

## External game references (Azlan-approved research)

Before implementing or polishing a relevant batch, review the corresponding projects below. Read their README, design notes and relevant implementation at a high level; try a demo when useful. These are research references, not dependencies, required features, or a request to clone any game.

| Reference | What to study for TAKHTA | Relevant batches |
|---|---|---|
| [Autonomous World](https://github.com/gddickinson/autonomous_world) · [browser simulation](https://gddickinson.github.io/autonomous_world/) | Living NPC routines, jobs, needs, relationships and memories; efficient world simulation; adventure/strategy view transitions. The browser companion is a limited simulation, not the full game. | 03, 06, 08, 09, 13, 14 |
| [Everworld](https://github.com/Gariyuuu/everworld) · [demo](https://everworld-iota.vercel.app/) | Procedural realms, dynamic NPC families and factions, event-driven quests, trade disruption, diplomacy, succession and world chronicles. | 05, 09, 10, 12, 13, 14 |
| [Beyond Nations](https://github.com/Preponderous-Software/Beyond-Nations) | Citizen-to-leader progression, founding a settlement, nation membership, resources and political management. Distinguish planned systems from implemented ones. | 08, 09, 10 |
| [2D&D](https://github.com/synctune-gaming/2dnd) · [web game](https://2dnd.synctune.it/) | Browser JRPG usability, character creation, classes, party equipment, exploration, dungeons, interiors, map navigation and responsive UI. Its turn-based combat is not a mandate to replace TAKHTA's real-time combat. | 02, 03, 04, 06 and polish |
| [Valyria Tear](https://github.com/ValyriaTear/ValyriaTear) | Classic JRPG exploration, character management, readable battle feedback and environmental storytelling. | 03, 04, 06 and polish |
| [Adventurers Guild Tech Demo](https://github.com/JocieOaks/Adventurers-Guild-Tech-Demo) | Guild recruitment, quest dispatch, guild hall organization, adventurer AI and relationships. Treat planned features as ideas rather than shipped functionality. | 05, 06 |

**Research priorities:** Autonomous World and Everworld for simulation and interconnected systems; 2D&D and Valyria Tear for JRPG usability and presentation; Beyond Nations for kingdom progression; Adventurers Guild for guild operations.

**Rules for using references:**

- GAME_DESIGN.md, art/PROMPTS.md, Azlan's decisions and the current batch remain the authority. Preserve TAKHTA's original world, hand-painted gouache identity, real-time combat, offline-first browser architecture and shared Adventure/Kingdom simulation.
- Study general mechanics, architecture and trade-offs; design and implement original solutions appropriate to TAKHTA. Do not copy proprietary or third-party artwork, music, characters, names, stories, maps, distinctive UI, or game assets. Do not import third-party source code or dependencies as part of this research; any proposed reuse requires separate approval and license verification. Public repositories are not automatically licensed for reuse.
- Research only the relevant systems for the active batch; do not expand scope, redo completed batches, or postpone delivery to match another game. If a reference is unavailable, record that and continue with the approved design.
- In PROGRESS.md, briefly record the reference studied, applicable lesson, whether it was adopted, and how TAKHTA's implementation was verified. Distinguish documented plans from working features.
- At the post-Batch-08 polish checkpoint, compare the playable experience with these references for clarity, interaction flow, performance and depth, then propose a prioritized list of improvements for Azlan's approval.

## Copy-ready prompts

### 01 · World and camera

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 01 only (World and camera).

Build a modular offline-first PWA with a seeded meadow, stream, bridge, trees and a walkable avatar. Add touch joystick or tap-to-move, keyboard, pointer, pinch/wheel zoom, follow, occlusion, collision, chunk streaming and a clock. Persist seed, world edits, actor IDs, positions, camera and time. Include pause, speeds, slots, backup and export/import. Reserve shared stores for people, land, factions and orders.

Acceptance checks. Cross the bridge but never walk through water. Leave and revisit a chunk. Reload offline and import a save into a fresh profile. Check pause and background time.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 02 · Creation and equipment

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 02 only (Creation and equipment).

Build the creator with all ancestries, appearance controls, talents and origin data. Start the playable route as an F adventurer. Expose other origins only when their starting activities work. Add inventory, gold, attributes, slots, inspection, pickup, drop and a live paper doll. Bind equipped art to the moving avatar.

Acceptance checks. Swap sword, cloak and boots during movement. Preserve face, skin and feet. Reject invalid slots. Reload without duplicating drops or losing gear.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 03 · Village life

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 03 only (Village life).

Add the river hamlet, homes, inn, shop, smith, guild exterior and enterable interiors. Give named residents households, work schedules, dialogue, beds and opening hours. Implement local stock, buy/sell, lodging and basic paid work. Enable commoner.

Acceptance checks. Follow the smith from home to work. Buy the last item, sleep and reload. Verify stock and money persist and the door returns to the right street.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 04 · Combat and classes

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 04 only (Combat and classes).

Implement real-time targeting, movement, basic attacks, dodge, telegraphs, stamina, mana, cooldowns, healing, status, loot, XP and defeat recovery. Start with warrior, archer and mage kits versus slimes, wolves and goblins. Add progression data and working abilities for the remaining class paths, hidden deeds and talent limits.

Acceptance checks. Complete melee, ranged and magic fights on touch. A failed fight must allow recovery. Test simultaneous kills, single loot awards and class prerequisites.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 05 · Guild and reputation

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 05 only (Guild and reputation).

Open the guild. Register heroes, simulate rival adventurers, add quests from real conditions, expiry, rewards, reputation, titles, bestiary, ranking board, promotion trials F through S and sponsorship. Implement an academy and student start.

Acceptance checks. Demonstrate F to E normally. Use test fixtures for upper trials. XP alone cannot promote. Two parties pursuing one bounty cannot both claim it.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 06 · Party and dungeons

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 06 only (Party and dungeons).

Add recruitable companions, party roles, relationships, retreat rules, manual and delegated adventures. Generate persistent dungeon rooms, treasure, bosses, pressure, warnings and breaks. Include rescue and a way to recover a failed expedition.

Acceptance checks. Reload mid-room, return after retreat and prove chests stay empty. Ignore one warning and contain the resulting outbreak with companions.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 07 · Crafting and familiars

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 07 only (Crafting and familiars).

Implement gathering, fishing, farming, cooking, smithing, alchemy, enchanting and tools. Add taming, trust, feeding, ranches, breeding, riding and affinity evolution. Support a wolf family and scale to the design bestiary through data.

Acceptance checks. Gather ore and craft a usable blade. Interrupt crafting without duplication. Raise a wolf to one exclusive evolution and persist its identity across riding and travel.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 08 · Land and Kingdom Mode

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 08 only (Land and Kingdom Mode).

Implement deeds, unclaimed land and village invitation. Unlock naming, colours, heraldry and chief start. Build homes, hall, roads, bridges, smith and palace stages with footprint, cost, work and access validation. Add zoomed-out controls, shared selection and steward orders.

Acceptance checks. Found and name a village. Build a smithy, appoint the smith, change mode, walk inside and buy from the same stock. Switch during travel and reload without teleporting or advancing twice.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 09 · Economy and citizens

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 09 only (Economy and citizens).

Add household needs, jobs, migration, taxation, wages, logistics, finite stores, trade routes, carts, dynamic prices, research, civil magic and automation. Implement settlement milestones, offices and merchant start. Include iron, food and horse production chains.

Acceptance checks. Block ore deliveries, observe shortages, import ore and resume production. Confirm budgets balance, a recruit leaves work and steward reserves survive a long trip.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 10 · Realms and diplomacy

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 10 only (Realms and diplomacy).

Generate rival courts, borders, independent towns and specialist villages. Simulate AI-to-AI deals, dated memories, grievances, treaties, claims, embargoes, aid and protection. Connect diplomacy to prices and quests. Add grants and peaceful accession.

Acceptance checks. Rescue a neutral village and negotiate voluntary union. Compare a gift, sale and refusal under identical drought conditions. Save and restore treaty terms.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 11 · RTS and siege

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 11 only (RTS and siege).

Add soldier start, recruitment, wages, commanders, mercenary contracts, selection, groups, rally, patrol, formations, terrain, fog of war, morale, supplies, walls, gates, garrisons, siege, fleets and peace. Implement conquest and liberation with civilian recovery.

Acceptance checks. On touch, select units without placing buildings. Test cavalry against braced spears, supply loss, wall breach, surrender, rescue and a truce respected by AI.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 12 · Weather and crises

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 12 only (Weather and crises).

Add climate by region, forecasts, day/night, monsoon, storms, drought, floods, frost, fog, fires, pests and illness. Link routes, crops, visibility and guild requests. Include mitigations, emergency policies and relief.

Acceptance checks. Replay a seeded flood with and without drainage. Show different damage, a rescue quest and recovery. Reload during a fire without reapplying damage.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 13 · Family and succession

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 13 only (Family and succession).

Add ageing, courtship between adults, marriage, families, inheritance, regency, rival claims, exile, succession and a searchable chronicle. Enable the exiled heir and marriage-based land agreements. Preserve party histories and heirlooms.

Acceptance checks. Simulate succession with and without a named heir. Lose the capital, seek refuge and rebuild in the same save. Verify ownership, kinship and old friendships.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```

### 14 · Endless world

```text
Work in azlanyusuff3/Takhta. Read CLAUDE.md, GAME_DESIGN.md, art/PROMPTS.md and any PROGRESS.md. Follow the rules for every batch. Implement Batch 14 only (Endless world).

Extend discovery by land and sea, new continents, emerging polities, secession, long projects, legendary encounters and ongoing guild careers. Tune remote simulation, workers, chunk eviction, save compaction and migrations. Audit earlier content coverage and remaining origins.

Acceptance checks. Run a reproducible multi-generation soak. Revisit an old city, migrate an early save, inspect memory and save size, and prove play continues after empire status or collapse.

Run regressions, update progress and art requests, commit the tested increment and stop. Report any unmet criteria explicitly.
```
