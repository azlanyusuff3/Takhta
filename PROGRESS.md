# TAKHTA | Progress

Save version: 1 (no migrations yet). Next: Batch 02, Creation and equipment.

## Batch 01 · World and camera · playable, art pending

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
| Offline reload | Done | Server stopped and network off |
| Shared stores for people, land, factions, orders | Done | Checked on every save and load |
| Runtime art | **3 of 14** | In: turnaround, standing traveller, grass. Rest in [ART_REQUESTS.md](ART_REQUESTS.md) |

World edits a player can make now: cut back a bramble (it regrows after 3 to 5 days) and stack or collect a cairn. Neither gives an item, because inventory starts in Batch 02.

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
- The remaining 11 images; until `traveller_walk` arrives the traveller glides in the standing pose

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
