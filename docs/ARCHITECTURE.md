# TAKHTA | Architecture

Plain JavaScript modules, Canvas 2D, IndexedDB and a service worker. No framework, no runtime dependency, no backend. The repo root runs as it is on any static host. Playwright is needed only for tests, templates and art import.

## The rule everything follows

There is **one world**, a plain JSON object ([world.js](../src/world/world.js)). Adventure and Kingdom are two cameras and two sets of controls over that object. There is no kingdom copy and no adventure copy, so nothing has to be synchronised.

```
touch, mouse, keys      steward, AI (later)
        |                      |
      view  ---------->  commands.js  ---> world (JSON) <--- save / load
                               ^              |
                        sim: 20 ticks/s       v
                     events -> systems     renderer (reads only)
```

1. **Only commands and systems change the world.** Players, stewards and AI use the same [commands](../src/sim/commands.js), which check their own rules.
2. **Only `Sim.tick()` moves time.** 20 ticks are one second at 1x, 2,400 are a day. Real time enters only through `Pacer`, which drops gaps instead of catching up.
3. **Systems never touch** the DOM, camera, `Date` or `Math.random`. Random results come from `roll(world, 'stream')`, whose counters are saved.
4. **Due work is an event.** It leaves the queue in the tick that applies it and the queue is saved, so it happens exactly once: across reloads, view changes and unloaded chunks.
5. **IDs are never reused.** One counter serves every store.
6. **Views save cameras, nothing else.** A test proves that switching mid-journey gives the same world as not switching.

## Land

[gen.js](../src/world/gen.js) is a pure function of seed and position. Chunks (16 × 16 tiles) are a cache that can be dropped at any time. Only differences are saved, in `world.edits`. Streams are curves, and collision uses the same curve that is painted. Lanes join the bridges, so both banks are always reachable. The land is flat for now.

## People and belongings

A **person** has a name, ancestry, looks, origin, leaning, temper, talent, rank and gold. An **actor** is only a body on the map. Attributes, weight and pace are worked out by [person.js](../src/sim/person.js) and never stored.

Each **item** has exactly one place, `at`: with a person, worn by a person in a slot, or on the ground. Nothing keeps a second list, so an item cannot be in two places. Moves are all or nothing: if the result does not fit, every item goes back. Shops, chests and corpses (batches 03, 04, 06) become new kinds of place.

A person is one jointed 3D model, built in code by [model.js](../src/render/model.js) from ancestry, looks and worn items. Clothes hang on the same joints as the body, so they follow every pose and direction. [figure.js](../src/render/figure.js) photographs the model from the map's camera angle into a picture, and keeps it in a limited cache; the map itself stays 2D. A new garment or weapon is one more shape in `build` or `holding`, and a new action is a new `pose`. The 3D library is a trimmed copy of three.js in `src/vendor` (MIT), stored for offline use. Without WebGL, or while the system has taken it away, plain figures are drawn and nothing is cached. 

## Villages

[hamlet.js](../src/world/hamlet.js) places the first hamlet as a pure function of the seed; [settle.js](../src/world/settle.js) turns it into saved `places` and people, once. What a building, room or resident is made of lives in [village.js](../src/data/village.js).

- **Rooms** are strips of the same tile plane far beyond the walkable land (`ROOM_Y`). Bodies, paths, dropped things and saves therefore need no second kind of location. A door is one function, `cross`, and leaving always uses the position of the same building.
- **Routines** ([routine.js](../src/sim/routine.js)) derive from the clock alone. Near the player residents walk; more than 60 tiles away they are simply put where the hour wants them, so nothing has to be caught up.
- **Stock** is items whose place is a building. A shop has one inventory in every view. **Tasks** hold the agreed pay until the work is finished, or give it back.
- Sleep and shifts are a `pose` with an end tick. The game merely runs its ordinary ticks faster until then.
- At most one new picture of another person is made per frame, so a crowd never stops the game.

## Reading and drawing

The ground is painted once into 512 px squares at a few detail levels and then copied. Objects and actors are sorted by depth each frame; long thin objects (rails now, walls later) are cut into one-tile slices. Art and placeholders go through the same `sprite()` call with bounds from [manifest.js](../src/data/manifest.js). The loop runs at full rate only while something moves, slowly for idle water, and not at all when paused or hidden.

The painted interface is `ui.css` over the plain `style.css`: every panel except the title gets the frame (`framed`) and one scrolling body (`.sysbody`), `#backdrop` holds the painting behind loading and title, and pieces of art lie in `assets/ui`, copied unchanged from `art/ui/kit`.

## Saves

`pack` and `unpack` are the only way in and out for slots, backups and files. Order: checksum, migrate, validate every reference, and only then replace. The replaced save becomes the slot's backup in the same transaction. A save that cannot be read is kept aside and can be exported. To change the format, raise `SAVE_VERSION`, add one function to `MIGRATIONS` and keep an old save as a test fixture.

## Where each batch plugs in

| Batch | Adds | Uses what is already here |
|---|---|---|
| 01 World and camera | done | |
| 02 Creation, equipment | done | |
| 03 Village life | done | |
| 04 Combat | combat system, status | commands, `roll` streams, tick order |
| 05 Guild | done | |
| 06 Party, dungeons | done | |
| 07 Crafting, familiars | done | |
| 08 Kingdom Mode | done | |
| 09 Economy | goods movement, wages, prices | building stock from 03, so a shop has one inventory in both views |
| 10 Diplomacy | relations, treaties, dated memories | factions, events |
| 11 RTS, siege | group orders, walls, fog | orders, rail slices for walls, input gestures |
| 12 Weather | climate system | events, streams for flooding, `light()` already tints by hour |
| 13 Family | kinship, succession | person and body are separate, so `player.person` can pass to an heir |
| 14 Endless | regions, save compaction, workers | pure generation, events for distant places |

`factions` holds the adventuring parties. `places` and `tasks` came with save version 3. Later stores are added by a migration rather than guessed today.

**Fighting (Batch 04).** `src/data/combat.js` holds every weapon, ability, creature, class step and deed. `src/sim/body.js` works out life, stamina and mana from the person, never stored twice. `src/sim/battle.js` is one system in the tick: a blow is paid for when it begins (`actor.move`), lands after its wind-up, and the ground is marked meanwhile. Creatures are actors with `beast` instead of `person`. Lairs are a pure function of the seed (`src/world/lairs.js`); a save holds only lairs somebody has been near: how many are left and when they return. `sim.sparks` carries things to show once and is never saved. Everybody, residents included, uses the same rules and poses.

**The guild (Batch 05).** `src/data/guild.js` holds ranks, trials, titles, sponsors and stories; `src/sim/quests.js` the board and rivals; `src/sim/guild.js` commands, trials, lessons and the daily events. A quest carries its pay from the moment it is pinned up. `settleQuest` is the only place that pays, and it removes the quest in the same step, so a bounty cannot be claimed twice. Titles earned, promotion criteria and ranking are worked out, never stored. Training constructs use the lair key `trial` and fight only the player.

**Dungeons and the band (Batch 06).** `src/world/dungeons.js` lays out four dungeons as a pure function of the seed; a save holds only pressure, cleared rooms and opened chests. Their rooms use the same far strip as interiors, from slot 1000 on, with a gate to the next room. Creatures in a room are an ordinary den named `dg0:1`; an outbreak is the den `break`. The band is a faction of kind `band`; `src/sim/bond.js` answers who follows, `src/sim/dungeon.js` does the rest. Rooms are drawn from a copy counted from their own corner, because a canvas loses precision a million tiles out.

**Work and familiars (Batch 07).** `src/data/craft.js` holds nodes, fish, crops, recipes, runes and creature families. `src/sim/craft.js` keeps work in progress as `pose.job` on the actor; only `finishJob` spends and gives, in one step, so stopping early costs nothing and copies nothing. `w.pets` holds a creature's identity (family, form, trust, wins); its actor comes and goes. `w.plots` holds tilled ground and grows by the daily event.

**Settlements (Batch 08).** `src/world/town.js` answers where things fit, what a store holds and what finishes when; `src/sim/town.js` holds the commands, the day of the people and two events: `toil` every hour for builders, and the morning. `w.land[id]` keeps owner, name, banner, seat, roads and standing orders; its buildings are ordinary `places` with `town`, so a shop is the same shop in both views. `site` is a building under way, `up` the next stage of the seat. `w.spans` holds built bridges; `land.bridge()` finds these and the old ones alike. The steward uses the same checks and the same store as the player. `views.pick` is the one selection, `src/ui/town.js` draws Kingdom Mode.

**Distant places.** Actors near the player run every tick. From Batch 03, a settlement out of range should be advanced by events, with the time it was last settled stored on it, and brought up to date once on approach. The simulation has no DOM access, so it can move into a worker if profiling ever calls for it.

**Finds and the story (0.14.0).** `src/world/finds.js` places finds as a pure function of the seed (at most one per 23-tile cell); `world.finds[id]` holds only what happened there. `Land.wild` turns them into props per chunk; a camp or nest is a den to `battle.js` through `densNear`. `src/sim/finds.js` has the commands and the coming and going of travellers. `src/sim/journey.js` reads the state of the story from the world; `world.journey.n` only remembers which rewards were given. Screens are in `src/ui/journey.js`.

## Borrowed ideas

- **DesaKu:** floating joystick with tap-to-walk, camera easing, slow idle loop, magenta key art.
- **Gempur (TerokaKu):** saves that are checked and never thrown away, own-cache-only service worker on a shared origin, spare public build without source art.

Code here is new. Neither repository was changed.

**The handheld game, the only one offered since 0.20.0.** `index.html` shares no state with the first game, which rests in `arkib/`. `src/nds/rules.js` is the clock, save check and turn fight without a screen (seeded, so a fight can be replayed); `maps.js` the rooms, one letter a tile, and where people are by day and night; `story.js` what happens, `text.js` every word; `main.js` input, screen and menu; `art.js` pictures, `sound.js` sounds. The world is painted on a small canvas, 32 px a tile, and the browser enlarges it by a whole number of real pixels; `pace` in `main.js` limits how often. `update.js` keeps the offline copy and takes up new versions. `manifest.js` names painted sheets; one is used only when `tools/nds-art.mjs` has checked it and listed it in `ready.js`, otherwise the temporary picture stays. `tools/build.mjs` lists for offline play only what `index.html` can reach.
