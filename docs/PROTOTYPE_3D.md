# Prototype: 3D hero from ComfyUI (TakhtaSwap)

Branch `prototype-3d-character` only. Off by default. Deleting the files below and the marked lines in `src/nds/main.js` removes it.

## How it fits

Takhta draws tiles and sprites on a 2D canvas, not WebGL. The hero is therefore rendered in a small WebGL canvas (120 x 104) at the game's own pixel size and drawn where the painted hero would be. Depth order with houses and trees, tall grass, night light, hit flashes, collision, movement and the turn fight are the game's own and unchanged.

| File | Work |
|---|---|
| `assets/3d/characters/hero.glb` | Azlan's file, byte for byte |
| `src/c3d/character.js` | reads a GLB; states, crossfades, ground, sockets, facts |
| `src/c3d/gear.js` | socket table for nine slots; temporary sword and shield |
| `src/c3d/stage.js` | renderer and camera |
| `src/nds/hero3d.js` | the game's side: which state, which way, what is held |
| `src/nds/store3d.js` | imported files (IndexedDB) and the switch (`takhta.c3d` in localStorage, not in the save) |
| `uji3d.html`, `uji3d.css`, `src/c3d/tester.js` | the test page |
| `src/vendor/three-c3d.js` | three.js r188 (MIT) with GLTFLoader and skinning, which the first game's trimmed copy lacks. Built with esbuild `--bundle --minify --format=esm` from `tools/vendor/three-c3d.entry.js` |

## Try it

`npm start`, then `http://localhost:8080`. A phone on the same Wi-Fi: `http://<PC address>:8080`.

- Game: Menu > Tetapan > **Watak hero**. Same button goes back to 2D.
- Test page: Menu > Tetapan > **Uji watak 3D**, or `/uji3d.html`.

## Bringing in another GLB

1. Export from TakhtaSwap in Light mode, one `.glb` with textures and clips inside (no Draco or Meshopt compression).
2. Test page > **Buka fail GLB** (or drop it on the page). Warnings appear under Maklumat.
3. **Simpan dalam phone ni**, then **Guna dalam game**. The file stays on that device and in that browser.
4. To ship it to everyone, replace `assets/3d/characters/hero.glb` and run `npm run build`.

Front must be +Z, up +Y. Any size works. Clip names are matched without regard to case; missing ones fall back: Run > Walk > Idle, Attack and Block > Idle, Death > Hurt > Idle. Best kept under 30,000 triangles and 1024 px textures.

## States

Walk and Run follow `b.go` in main.js; fights follow the picture names it already uses (attack, skill > Attack; guard > Block; hurt > Hurt; down > Death). Winning has no clip: Idle. The generated clips floated up to 6% (Walk) and sank 13% (Death); the floor of every clip is measured on loading and corrected.

## Gear

Slots use the first game's item names: head, hair, torso, hands, boots, main, off, pack, back. The skeleton has no hand bones, so the hand is found as the far end of what the forearm moves; offsets can be tuned on the test page. Only main and off have shapes. **The handheld game has no equipment system yet**, so in a fight the hero holds the sword the painted hero also has (brighter once Borin sharpened it); `holds()` in `hero3d.js` is the one place to connect real slots.

Modular clothes later: `character.dress(slot, other)` binds another skinned GLB to the same bones by name (tested with the hero's own mesh). It needs a base body in underclothes and clothes exported on the identical 13 bones. The present clothes are part of the body and cannot come off.

## Measured, 30 December 2026

| | hero.glb |
|---|---|
| File | 1.9 MB |
| Triangles, vertices | 24,157 and 12,450 |
| Bones, draw calls | 13 and 2 (+1 per piece of gear) |
| Textures | 2 of 1254 x 1254, about 16 MB in memory |
| First use | 0.6 MB code + 1.9 MB hero, kept offline afterwards |

Main thread busy in Chromium, phone size, **software WebGL (no graphics chip)**: 2D standing 4%, walking 7%; 3D 22% and 30%. A real phone has a graphics chip, but copying the picture back each time costs something there too. At most 30 pictures a second, 15 standing. **Not tested on any real phone; heat on the iPhone is unknown.**

`npm run test:3d` 18 checks; `npm test` 9; `npm run test:browser` 20: all pass.

## Known limits

- A grown man of natural proportions among chibi villagers: at 48 pixels his head is about 7 pixels wide and he looks thin and dark. A chibi reference would suit this game much better.
- Portraits and turn badges still show the painted hero.
- Legs run at most 2.4 times their recorded speed. The game walks about 3.1 body heights a second, the Walk clip 1.0, so feet slide a little.
- Attack is a small swing at the waist; it wants a wider arc in TakhtaSwap.
- Front and back are projected, so sides stretch a little when close up.
