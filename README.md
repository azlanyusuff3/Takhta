# Takhta
An endless fantasy kingdom simulation with adventurers, diplomacy, exploration and real-time strategy.

**Status:** Batch 05 of 14, Guild and reputation. Playable; creatures, the academy, the quest board and the rank badges use simple shapes until their art is in. After Batch 08 development pauses to polish the game.

## Play

`npm start`, then open http://localhost:8080. Any static host works too, for example GitHub Pages from `main`, folder `/ (root)`. After one visit it plays offline.

| | Touch | Desktop |
|---|---|---|
| Walk | Tap a place, or drag for a joystick | Click, WASD or arrows |
| Zoom | Pinch, + and − | Wheel, + and − |
| Look around | Drag two fingers together | Drag with the right button |
| Back to character | Round target button | F |
| Action, pick up | Green button | E |
| Bag and character | Bag button | I |
| Pause, speed | Top right | Space, 1 to 4 |
| Menu | Top right | Esc |
| Get the newest version | Menu, *Semak versi baharu* | same |

## Work on it

| Command | Does |
|---|---|
| `npm test` | Rules, land, pathfinding, saves (Node 20 or later, nothing to install) |
| `npm run test:browser` | Plays the game in Chromium: touch, offline, layouts, art import |
| `npm run art` | Checks and imports `art/source/**` |
| `npm run templates` | Redraws the guides in `art/templates/` |
| `npm run build` | Updates `precache.js` and writes `dist/`. **Run after every change**, or players keep the old version |

Browser commands need `npm install` and `npx playwright install chromium` once.

[Game design](GAME_DESIGN.md) · [Batches](CLAUDE.md) · [Progress](PROGRESS.md) · [Architecture](docs/ARCHITECTURE.md) · [Art direction](art/PROMPTS.md) · [Art requests](ART_REQUESTS.md)

Fonts: Alegreya and Alegreya Sans, SIL Open Font License (`assets/fonts/`).
