# TAKHTA | Progress

Save version: 2. Version 1 saves open automatically (tested with a real one in `tests/fixtures`). Next: Batch 03, Village life.

## Batch 02 · Creation and equipment · complete

| Criterion | State | Checked by |
|---|---|---|
| Creator: 7 ancestries, body, skin, hair, face, eyes, clothes, class, trait, talent, name | Done | Browser, by touch; all 77 ancestry and class pairs in `npm test` |
| F adventurer start | Done | Weapon by class, 12 coins, bread |
| Other origins | Shown, closed | Each names the batch that opens it |
| Inventory, gold, attributes, 10 slots, inspection | Done | `npm test` and browser |
| Pick up, drop | Done | Reload after a drop: nothing doubled or lost |
| Live paper doll, gear on the moving avatar | Done | Browser |
| Swap sword, cloak and boots while moving | Done | The path walked is identical with and without 240 swaps |
| Face, skin and feet preserved | Done | Face compared pixel for pixel; the person record does not change |
| Invalid slots rejected | Done | Commands and damaged saves |
| No duplication | Done | 1,000 random moves with 20 reloads |
| People in 3D (0.4.0) | Done | 155 pictures checked: every ancestry, look and wearable item differs and nothing is cut off; works offline; plain figures without WebGL |

**Works now:** Strength (carrying), Agility (pace), Appraisal (exact worth), Spatial Storage (10 more spaces). **Chosen now, works later:** the other attributes and eight talents; the game says which batch. Food and potions have no use yet.

### Decisions

- Time runs while the bag is open, so gear can be changed on a journey. Pause first to stop it.
- Lost belongings lie along the first stretch of road, because there are no shops before Batch 03. An old save gets some near the player once.
- People are 3D models built in code and photographed into 2D pictures. Painted limbs, whole painted bodies and pasted clothes were tried first; joints showed, or each new garment needed every pose painted again. Saves are unaffected.

- The figure turns 360 degrees in the bag and the creator (0.4.1): drag it sideways, tap it, or use the arrow keys.
- **For Batch 04 (asked by Azlan, 28 December 2026):** everybody can fight, residents included, with every weapon and class. Each hold (sword, dagger, staff, bow, shield, bare hands) and each class ability needs its own pose in `model.js`.

### Not tested

- Everything listed under Batch 01 that needs a real phone
- How fast a real phone draws a new 3D pose. Without a graphics card it takes about 0.1 s each, once; a walk has 12 per direction

## Batch 01 · World and camera · complete

| Criterion | State | Checked by |
|---|---|---|
| Seeded meadow, stream, bridge, trees, walkable avatar | Done | 25 seeds in `npm test` |
| Crosses the bridge, never walks through water | Done | Tap route on 25 seeds; 80 simulated minutes of random steering; touch in browser |
| Tap to move, joystick, keyboard, pointer | Done | Browser, real touch events |
| Pinch and wheel zoom, follow, free look | Done | Browser |
| Occlusion (crowns fade) and collision | Done | Browser and `npm test` |
| Chunk streaming; leave and revisit a chunk | Done | Edits survive after the chunk is dropped |
| Clock, pause, 1x 2x 5x 10x | Done | Measured within 20% of nominal |
| Background time freezes, no catch-up | Done | Emulated hidden tab |
| Seed, edits, actor IDs, positions, camera, time persist | Done | Saved mid-journey, continues identically for 9,000 ticks |
| Autosave (3 active minutes, on hide), 5 slots, backups | Done | Includes a sudden close with database writes blocked |
| Export, import into a fresh profile | Done | Identical content; tampered file refused |
| Check for a new version from the menu | Done | Updates, keeps the world, reports when offline |
| Offline reload | Done | Server stopped and network off |
| Shared stores for people, land, factions, orders | Done | Checked on every save and load |
| Runtime art | Done | All 14 images imported and viewed in the game; see [ART_REQUESTS.md](ART_REQUESTS.md) |

World edits a player can make now: cut back a bramble (it regrows after 3 to 5 days) and stack or collect a cairn.

### Decisions

- Holding the joystick or keys always runs time at 1x; tap-to-move travels at the chosen speed. Otherwise 10x would mean running 10 times faster by hand.
- Kingdom Mode has its switch, camera bookmark and rule, but no button until Batch 08.
- The change of light through the day is only a tint. Weather, seasons and night rules belong to Batch 12.
- Renderer: 2D layered sprites, for now.

### Tested on

Chromium in a Linux workspace **without a graphics card**, 28 December 2026: Galaxy S9+ emulation with touch, 360 × 640, 740 × 360, 820 × 1180, 1366 × 768, 1920 × 1080.

Drawing work per frame while walking: median about 0.4 ms, slowest about 9 ms. With the processor slowed 4x: about 2 ms and 39 ms. Memory about 10 MB plus about 24 MB of ground tiles. Actual frame rate there was 30 to 60, and 7 or so when slowed 4x, because the processor also had to do the graphics card's work. That does not predict a real phone in either direction.

### Not tested

- Any real phone or tablet, including frame rate, heat and battery
- iPhone and Safari, Firefox
- Installing as an app, and the phone's own Back gesture (it leaves the game after saving)

### Known limits

- A tap on a very distant or hard to reach place walks to the nearest point it could reach
- Only one bridge direction exists, because all streams run the same way
- No sound

### Try it by hand

1. New world, seed `seri`. The bridge is just up the path. Tap it, then tap beyond it.
2. Drag towards the water: the traveller slides along the bank.
3. Stand by the bramble left of the path and press the green button. Walk far away, return: still cut.
4. Set 10x and wait: around day 4 to 6 it is back.
5. Menu, Export. Open a private window, Import: same place, same time.
6. Load once online, switch on flight mode, reload.
