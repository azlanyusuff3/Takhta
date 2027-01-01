# TAKHTA | Progress

> **The world in three dimensions (0.31.0, Azlan, 1 January 2027).** He found the walking on tiles blocky, wants it smooth, a view that turns all the way round, and fights on the spot without another screen; the rest was left to Claude. The game is now `src/dunia/`:
> - `alam.js` builds every place from the same letters in `src/nds/maps.js`: ground (painted meadow and roads, baked from above by `tools/dunia/tanah.py`), water, trees, grass, houses, rooms. `pentas.js`: camera, light, day and night, people, sparks. `badan.js`: the people of the Studio, written by `node tools/watak/ke-game.mjs` (never edit by hand). `makhluk.js`: slime, guardian, hens, cat. `lawan.js`: fights. `main.js`: hands, talk, menu.
> - Rules, story, words and saves (`src/nds`) are as before; old saves go on. The turn fight in `rules.js` stays for its numbers and tests, but is not played.
> - Hands: left thumb walks, right thumb turns the view, two fingers bring it nearer, a tap goes there or greets. Keyboard: WASD, Q and R turn, Space or J strike, K skill, L dodge, U medicine.
> - Fights: real time. A red ring shows where a blow will land. Strike, skill, dodge, medicine; friends fight by themselves. Foes last 2 to 2.6 times as long as in turns (`KIND`).
> - The flat isometric game is kept whole on branch `takhta-2d`; its code is still in `src/nds` (iso.js, art.js, main.js) but not offered. Download fell from 12.4 to 3.6 MB.
> - Checked: 12 rule tests, 25 browser checks through both chapters, by eye in Chromium. About 300 000 triangles and 100 draws a picture in the village. **Not tried on a real iPhone: speed and heat.** A slow phone gets a softer picture by itself; *Jimat bateri* draws 30 a second.
> - Known: buildings are now built in code, after the painted ones. Open: sound of the new fights, more foes, chapter three.

> **People made in code (0.30.0, Azlan, 1 January 2027).** He approved the hero of the Character Studio and wants everybody made the same way, varied. 33 people are recipes (`ORANG`) in `tools/watak/studio.html`; open it in a browser to see and change them, then `node tools/watak/cetak.mjs [name ...]` prints them to `assets/iso` (walk, run for the party, fights, faces) and writes `src/nds/watak.js`. The game still draws flat pictures, so nothing 3D runs on the phone. 17 villagers are new, with a line or more each and places by day (most sleep at night: `night: null`). Goblins are new too. Slime and Penjaga Batu (Azlan's own picture) are as before. Sheets are opened per place and let go again. **Cancelled for ChatGPT: all W, F and B sheets.** Checked: 12 rule tests, 26 browser checks, by eye in Chromium. Not tried on a real iPhone: heat.
> Houses were looked at next to the new people: they fit and stay. Weakest are the inner walls of the inn, the well, the cart and the pots; H01 to H03 would only add variety. Azlan decides.

> **The painted isometric look (0.29.0, Azlan, 31 December 2026).** The same game seen from the corner, with the first game's paintings (hero, houses, trees, rooms, slime, goblin). He agreed to change to it and wants fights in the same figures and many kinds of villagers. `src/nds/iso.js` draws world and fights, `tools/iso/bake.py` prepares the art (`cepat`: all but the grounds). Rules, story and maps are unchanged. **Waiting for ChatGPT:** 34 pictures in `art/lukis/PERMINTAAN.md`; a finished `W..` sheet is taken up by the next bake, the other kinds still need their importer. Until then villagers are the hero in other colours, and guardian, pots, cart and the land behind a fight are the older pictures. To do: place the new villagers (W09 to W16) with words of their own; heat on a real iPhone.

Save version: 9. Versions 1 to 8 open automatically (real ones are kept in `tests/fixtures`). Next: the polish checkpoint. Batch 09 waits until the adventuring part feels right.

**Plan (Azlan, 29 December 2026):** build up to Batch 08, then stop and polish the game. Batch 09 onwards only once the adventuring part feels right.

## Full screen (0.24.0)

Azlan, 30 December 2026: the Menu button lay over B; he wants no joycon under the picture but to walk with a finger on a full screen.

- Walking fills the whole screen. Drag anywhere to walk, further out to run; tap to go there, greet or look. The A button shows only when something lies in front. B is gone (Shift or X still runs on a keyboard).
- The bar and Menu float on top; talk, choices and the menu rise from below. The camera shifts at map edges so nobody stands under them. Fights keep the picture above and the commands below.
- The picture is held under about 1.75 million pixels, to spare the phone. More is drawn than before.
- Checked: 10 rule tests, 20 browser checks (drag by real touch events, five screen sizes), and by eye in Chromium at 440 x 956. Not checked on a real iPhone: heat, and the area behind the clock (`black-translucent`; a home screen copy may need adding again).

## A new guardian (0.27.1)

Azlan, 31 December 2026: the painted guardian of 0.26.0 did not sit well beside the villagers. He made new ones in ComfyUI with flat colours and a dark outline; `penjaga_06` is in the game, six poses from the one picture as before, with a heavier line. Asleep he sits on the bridge, eyes shut.

- What works for new pictures: one prompt on ONE line (the node makes one picture a line), with "thick dark brown outline, flat cel shading, simple shapes".
- Next pictures: goblins (Krik, Kok), then Salma, then Nessa in fights. No change of weapons or clothes in the handheld game yet; only Borin's sharpening.

## A map (0.27.0)

Azlan, 31 December 2026: hard to know where one is; wants a map as in Gempur.

- A small map under Menu outdoors: red arrow the player, yellow diamond the goal (or the door or edge that leads there), pale dots people. A press opens the large one.
- Menu > Peta: names of places, all three outdoor places to look at (the bridge once chapter two begins). Pressing a spot walks there. Indoors it shows the village and the house one is in. Hidden chests are not shown.
- Pictures are drawn once from the game's own ground, trees and houses (`src/nds/peta.js`); no new art. The small one is redrawn only when somebody moves.
- Checked in Chromium by rules, touch and eye on five sizes, not on a real phone.

## The guardian of the bridge (0.26.0)

Azlan's own picture (ComfyUI, 31 December 2026) replaces the pile of village stones, in the fight, on the bridge and in the order of turns.

- Six poses from one picture (`tools/lukisan/penjaga.py`): two for breathing, arms up with glowing eyes before the great blow, leaning into it, hurt, asleep. Small sheet `N08-guardian`, fine sheet `penjaga.webp`. The stones remain as the fallback.
- Checked: 11 rule tests, 23 browser checks, every pose by eye in Chromium at 440 x 956. Not tried on a real phone.
- Still stand-ins: Nessa in fights, goblins, Salma.

## New versions from the title screen (0.26.1)

Azlan, 31 December 2026: wants to update from the main menu as in Gempur, not only in Tetapan. The version line under the title buttons is now a button: it checks, fetches and opens the new version, and says so when there is none or no connection. Tetapan keeps its own. Checked in Chromium, not on a real phone.

## Nobody in the way (0.25.1)

Azlan, 31 December 2026: at night Nessa stood in the only way into the inn.

- Moved: Nessa and Borin at the inn, Maelis (she closed the way to the notice board in the guild), Salma in Mira's shop after chapter two.
- Whoever still stands in the way gives way after a third of a second of walking into them: aside, or by changing places; they go back afterwards. Tapping behind somebody works too. Staff behind counters stay.
- People leaving a house look for another way when somebody blocks them.
- A rule test checks every map, day and night, in six chapters; a browser check pushes past people. Not tried on a real phone.

## Azlan's own pictures (0.25.0)

Azlan made the N07 set himself in ComfyUI (SDXL, no ChatGPT): 16 icons, fence, crops, tall grass, hen, cat and the place to fight in. All three waiting sheets (N07-icons, N07-yard, N07-battle-field) are now in the game, fine and small. Six icons are in use (bag); coin, bell, key, letter, herb, fish, torch, rope, badge and blueUbat wait for things that need them. 

## The painted look (0.23.0, branch gaya-lukisan)

Azlan, 30 December 2026: too blocky; wants it to look like ChatGPT's pictures. The delivered files hold no finer detail (every 4 x 4 or 8 x 8 block is one flat colour, as REQUESTS.md asked), so the smooth version is drawn from them.

- 457 pictures and 6 grounds at three times the size in `assets/halus` (3 MB), made by [tools/lukisan](tools/lukisan/README.md). Eyes and small smiles are drawn anew on every face, tall grass too. Small sheets stay the source and the fallback.
- `src/nds/art.js`: every small picture has a key; `draw()` uses its painted form where there is one. The canvas holds up to 3 real pixels for one small one; movement glides in finer steps.
- Tetapan > **Gaya pixel lama** goes back. *Jimat bateri* also draws at 2 instead of 3.
- Main thread in Chromium without a graphics chip, 390 x 844 x 3, standing and walking: pixel 7% and 14%, painted 20% and 35%, painted at night 45% and 78%, painted with Jimat bateri 19% and 19%. **Not tried on a real phone: watch the heat on Azlan's iPhone, above all at night.**
- Still plain: goblins, Salma and the guardian (N08), crops, fence, hens and cat (N07b).

## Chapter two: Jambatan Batu (0.21.0)

Starts once chapter one is done and the hero has slept until morning at Rosa's.

- Nessa joins: heals everybody in a fight. Two friends now walk behind the hero. Older saves gain her by themselves.
- New place east of Seri: river, stone bridge, tracks into the thicket, broken wall, stranded cart. Before the chapter Bront sends you back.
- The stone on the bridge shakes the party back; tracks lead to two hungry goblins. **Bread** (one loaf, from Mira) makes friends and brings a present; **a fight** also gets the wheel back; or leave and return. Either way they tell how to stand up to the guardian.
- Penjaga Batu shows a blow on everybody one turn ahead: guard then. He is put to sleep, not killed, and leaves a bronze splinter.
- Reasons to return: hidden ore, with which Borin sharpens the sword (+2); Salma's honey in Mira's shop; new words from nearly everybody. The guild pays once and raises the rank to E. The splinter points to Rimba Lama.
- Checked: 600 played fights (careful party wins all), saves, story places, six browser checks by touch, no real phone.

Azlan, 30 December 2026: the iPhone no longer gets warm.

## One game, and a cooler phone (0.20.0)

0.20.2: the trees behind a fight are the new oaks.

0.20.1: ChatGPT's village (N06: five houses, trees, well, cart, sixteen things) passed every check and is in the game; painted windows light up at night; flower pots, flour sacks and a bucket placed in Seri.

Azlan, 30 December 2026: the handheld game is the game now; take the first game and the 2D trial out of sight, but delete nothing. And his iPhone gets warm.

- `index.html` is the handheld game; `nds.html` leads to it. The first game, `cuba` and `petak` rest in `arkib/` with their styles, code stays in `src/`, art and tests stay. Nothing links to them. Their saves on players' phones are not touched.
- Offline copy: only what the game uses, 89 files and 2.9 MB instead of 226 and 9.6 MB. New versions are taken up on the title screen, or in Tetapan with *Semak versi baharu*.
- Heat. Found: every picture was drawn on a canvas of full screen resolution, as often as the screen allowed; sound never went to rest; the whole art of the first game was loaded. Now the canvas holds only the small pixels and the browser enlarges it; 60 pictures a second while something moves, 30 standing, 12 in the menu; sound sleeps after four seconds; *Jimat bateri* in Tetapan caps all at 30.
- Measured in Chromium at 390 x 844 x 3: main thread busy 27% to 6% standing, 22% to 8% walking by day, 26% to 9% at night. **The heat itself can only be judged on Azlan's iPhone.**
- Tests: `npm test` and `npm run test:browser` (14 checks) are the game's; `npm run test:arkib` and `test:arkib:browser` the first game's. The latter stops at its offline check, which belonged to the old front page.

## Handheld game · pending list

- Still drawn in code: fence, crops, tall grass, hens, cat, land behind a fight; bag icons are from the first game (N07b in [REQUESTS](art/nds/REQUESTS.md)). 0.21.1: rooms, furniture, rugs, hearth, wooden bridge and the crack are painted (N07a, second delivery).
- Temporary in chapter two: goblins (first game's picture made small), Salma (a 3D figure made small), Nessa in a fight (her walking sheet), the guardian (built from N06 stones), stone bridge (code). To be asked for as N08.
- Next in the story: Rimba Lama. Kampung Embun stays shut behind fallen trees and says so.

## Handheld game, M1 · played by Azlan (0.17.1)

Azlan, 30 December 2026: walking is fine though it feels like an NDS game, keep it so for now; fighting is fine; the village feels alive..

- 0.19.0: battle sheets of the hero, Teo and both slimes, and the slime in the field (N04, N05), all checks passed.
- 0.18.0: all twelve villagers by ChatGPT (N02, N03) passed every check and are in the game; portraits in talk are cut from the same sheets. Every line of talk, sign and journal rewritten as spoken Malay (house style on top of `SAY` in `src/nds/text.js`).
- Style approved by Azlan the same day.
- 0.17.1: ChatGPT's hero sheet N01 passed every check in `npm run nds:art` and walks in the game.


Azlan, 29 December 2026: the tile trial is right; build the game this way. The approved plan is [docs/TAKHTA_NDS.md](docs/TAKHTA_NDS.md). This is its M1 only. Batch 09 waits, nothing of the main game is migrated.

- `nds.html` (title screen, *Baharu: Petang di Kampung Seri*). Code in `src/nds`; see [ARCHITECTURE](docs/ARCHITECTURE.md). Own save `takhta.nds`, version 1, checked before use; a damaged one is refused and kept until a new game starts.
- In it: Kampung Seri with inn, guild, shop and houses; evening falls and lamps light; villagers have day and night places; the first bell; a job that can be refused; Teo walks behind; Padang Slime with a cart, a clue and a hidden find; a slime that hops about in sight; turn fights where foes show the next blow (attack, skill, guard, potion, run); defeat wakes you at the inn; paid once; the bell again and trouble at Jambatan Batu. Then it says M1 is over and lets you walk on.
- Pictures are temporary: people come from the main game's own figures made small, houses and ground are drawn in code. ChatGPT's first job is the hero alone, as a style test: [art/nds/REQUESTS.md](art/nds/REQUESTS.md), guides in `art/nds/templates`, `npm run nds:art` brings the sheet in.
- Checked: `tests/nds.test.js` (maps reachable, saves, 600 played fights), ten browser checks by touch (doors, follower, refusal, early meeting, running, defeat, one reward, rest, reload, damaged save, offline, five screens). Main game: 151 unit and 88 browser checks in all. Three random players for 150 s each without getting stuck.
- Untested: a real phone, Safari on iPhone, sound by ear. Malay only.
- Reference: the brief's description of handheld JRPG camera and movement. Nothing of Pokémon is copied.

## Tile trial · accepted as the way to go (0.16.0)

Azlan, 29 December 2026, after opening the 2D story trial: could it play like Pokémon HeartGold? He asked for a quick trial of that kind of play only; he will have ChatGPT write the design brief afterwards.

- `petak.html` (title screen, *Cuba gaya petak*). `src/petak/data.js` holds creatures, kinds, moves, prices, maps (one letter a tile), people and teams; `story.js` the words and events; `rules.js` fights, taming and growing without a screen; `art.js` pictures; `main.js` screens. Its save is `takhta.petak`.
- In it: walking tile by tile (pad, keys or a tap), running, doors, five rooms, ledges, tall grass, trainers who see the player, a rival, three first creatures, taming with a bell, six kinds strong and weak against each other, levels, new moves, one growth, shop, healing, pen for more than six, creature book, a guardian, one badge. Evening and night follow the clock.
- All creatures, names, maps and words are our own. Nothing of Pokémon is copied.
- Houses, rooms, paths and cave walls are plain code drawings that stand in for a tile set. Trees, plants, rocks, creatures, people and buttons are the game's own.
- Checked: `tests/petak.test.js` (maps whole and reachable, 180 played chapters), browser checks by touch. Main game: 151 unit and 88 browser checks in all. Three random players for 150 s each. Found and fixed on the way: A and B covered the pad on 320 px phones; one could slip past Teo without a creature. Untested: a real phone.

## 2D trial · waiting for Azlan's verdict (0.15.0)

Azlan, 29 December 2026: the walking world still feels empty and is not what he wants; look for an easier 2D way. He agreed to a small trial beside the game: a map, pictures, choices and party fights, no walking.

- `cuba.html` (title screen, *Cuba versi 2D*). Code in `src/cuba`: `data.js` (places, scenes, foes), `game.js` (rules, no screen), `stage.js` (pictures), `main.js` (screens). Its save is its own (`takhta.cuba`); the main game and its saves are untouched.
- 8 places, 30 scenes and daily jobs, a story from the first bell to the first tent, two companions, turn fights in which foes show their next blow, different endings.
- Only pictures the game already had. If the trial is accepted, painted scenes are worth asking ChatGPT for. Malay only for now.
- Checked: `tests/cuba.test.js` (60 random lives reach the end), one browser check by touch, three random plays through the real screens at 390x844, 844x390 and 1366x768. Untested: a real phone.
- 0.15.1: Azlan saw only an empty green screen. The page showed nothing while pictures loaded, and one refused picture stopped it for good. Now there is a loading screen, a refused picture falls back, and any failure before the title is shown with a retry button. Tried with refused decoding, no WebGL, no storage, no pictures and a missing file.
- Reference looked at: King of Dragon Pass and A Dark Room, by description only; the idea of illustrated scenes with lasting choices. No code or art taken.

## Chapter 1 and a fuller world · complete (0.14.0)

Azlan, 29 December 2026: the map is big but empty, the town feels bare, and a newcomer does not know what to do. Agreed: a story for the first hour and things to find first; Batch 09 waits. Next, once he has played: a livelier town, then different regions (needs new art).

| Part | State | Checked by |
|---|---|---|
| **The Bell Under the Ground**: eleven steps from the first walk to one's own village. One goal always on screen, an arrow to it, a page of story and a reward at each step, a journal | Done | `tests/wild.test.js`, by touch |
| Ten kinds of finds: hidden chests, carved stones, shrines, herb gardens, open veins, travellers in need, pedlars, goblin camps, ruins, nests with a rare monster | Done | same |
| Found places on the map and in the journal; rumours mark new ones | Done | by touch |
| Ten old writings that tell what came before | Done | unit tests |

- About 45 finds within 120 tiles of the hamlet; the closest is usually 14 tiles away (three seeds). They use pictures the game already had.
- A step counts as done when the world shows it, so doing things early is never lost and old saves start at the right step.
- Treasure, stones and thanks are given once. Shrines help once a day. Goblin camps come back after six days. Pedlars change goods every three days.
- Travellers exist only while the player is near, so the world stays light. Claimed or tilled land removes a find.
- *Settings, Story guide* turns goal, arrow and story pages off.
- Migration 8 to 9 adds `finds` and `journey`. Real version 8 fixture in `tests/fixtures`.
- Not studied for this: the references in CLAUDE.md. That comparison is still owed at this polish checkpoint.
- 137 unit tests and 72 browser checks passed. Untested: a real phone; the whole chapter played by hand from start to end (its steps are tested one by one).

## Painted interface · complete (0.13.0)

ChatGPT designs the interface and paints it ([art/ui/README.md](art/ui/README.md)); Claude builds it. On 29 December 2026 Azlan asked for all phases in one go.

| Phase | State |
|---|---|
| 1 Loading, title, menu, saves, settings, questions | Done (0.12.0) |
| 2 On the road and fighting: clock, shield and three bars with numbers, round brass buttons, dials that run down, bars over heads | Done |
| 3 Bag with wells and shapes for empty places, one-result work bench, creatures, party, land | Done |
| 4 Map in parchment colours, guild board, shop with one chosen thing, talk | Done |
| 5 Four screen sizes, both languages, touch and keyboard | Done, emulated |

- Look only. Prices, recipes, fights and saves are untouched. At the bench and in the shop one now chooses first and then presses the button.
- The character creator wears the same frame because Azlan asked for the whole interface; its pages and choices are as they were.
- Not in the game although on the boards: sound, music and brightness sliders, a mini-map, amounts in the shop, pictures of saves, filters in the bag.
- Frame, heads, wood and leather are plain CSS. Paintings for some of them are described in [art/ui/ART_REQUESTS.md](art/ui/ART_REQUESTS.md); **on hold, nobody needs to make them now**.
- All game art asked for so far is in: dungeon entrance, fields, goods, four wolves, five buildings, road, banner signs. Looked at one by one and in the game.
- 125 unit tests and 65 browser checks passed, 29 December 2026. Not tested: a real phone.

## Batch 08 · Land and Kingdom Mode · complete

| Criterion | State | Checked by |
|---|---|---|
| Found and name a village; colours and banner | Done | `npm test`; by touch |
| Three ways to land: deed, open ground, asked by a village | Done | Deed also by touch from the plot on; buying it at the desk in `npm test` |
| Chief start | Done | 60 worlds: Embun is dry, ten people with a bed each, a way to every door |
| Build a smithy, appoint the smith, change view, walk in, buy from the same stock | Done | `npm test`; by touch |
| Change view during a journey, reload: no jump, nothing twice | Done | 1,500 ticks with 16 switches and 2 reloads end in the same world as none |
| Cottage, smithy, shop, roads, bridges; tent, hall, keep, palace | Done | Footprint, cost, work and access are checked; refusals cost nothing |
| Zoomed-out controls, one selection for both views | Done | By touch: slide, place, choose, order |
| Steward with standing orders | Done | Eight days far away: reserve kept, work given, cottages built |
| Older saves | Done | A real version 7 save opens and gains Embun |
| Art | Done (0.13.0) | All images in, viewed in the game |

### Decisions

- One settlement per person for now. Royal grant, marriage, party settlement and conquest belong to Batches 10, 11 and 13.
- Embun has existed from the first day in every world, about 90 tiles from the hamlet. It asks for the player at 25 reputation.
- Goods and coins are carried into the store by hand; the store is the ruler's house. People bring wood, stone, ore and food once a morning until Batch 09 brings real logistics. Nobody needs food yet.
- Builders work 8 to 18, near or far. The ruler can take up a hammer too.
- The seat grows on the same doorstep, so its place in the village is kept free up to palace size.
- Royal Authority works now: building is a quarter faster, helping by hand half as strong again, and two people may arrive in a day.
- Creatures' dens inside a claim stay empty for good.
- A creature being fed now waits for the next bite instead of wandering off.
- External references: Autonomous World (its overview only) and Beyond Nations are listed for this batch. They were not opened this time, so nothing is claimed from them; the comparison is the first step of the polish checkpoint.

### Manual route

New world, "Ketua kampung": the crown button is there at once. "Bina", "Bengkel besi", tap a spot, "Bina". Speed 5x until it stands, choose somebody to keep it, "Jalan ke sana", crown again. Otherwise Bag, "Tanah" shows the three ways. Key R changes view.

### Not tested

- Checked with 125 unit tests and 64 browser checks (emulated phone with touch, and desktop), 29 December 2026
- A real phone; costs, building times and deed prices by hand; a village grown to palace by play alone

## Batch 07 · Crafting and familiars · complete

| Criterion | State | Checked by |
|---|---|---|
| Gather ore, craft a usable blade | Done | Rock to iron bar to sword, worn and stronger in a real fight; digging and forging also by touch |
| Interrupt crafting without duplication | Done | Walking off, a blow and a reload in the middle: materials leave and the result arrives in one step, or neither does |
| Gathering, fishing, farming, cooking, smithing, alchemy, enchanting, tools | Done | Every recipe made in `npm test`; fishing by touch |
| Taming, trust, feeding, pasture, breeding, riding | Done | `npm test`; taming and riding by touch |
| Raise a wolf to one exclusive evolution | Done | Four forms, one choice, for good; the same creature after riding, travel and a reload |
| Bestiary through data | Partly | Wolf, slime and bubbleback families can be tamed; only the wolf evolves so far. More are entries in `src/data/craft.js` |
| Older saves | Done | A real version 6 save opens |
| Art | Done (0.13.0) | All images in, viewed in the game |

### Decisions

- Creatures are won with food, not blows. Keepers with the right talent or class need fewer meals. Companions do not strike a creature the player is feeding.
- One creature travels along; the others stay in the pasture. A fallen one goes home and loses some trust, it does not die.
- Any blow ends a ride. Riding needs a saddle and trust.
- The action button prefers what the player's tools can work: a log no longer hides the ore beside it.
- External references: the table in CLAUDE.md names none for this batch, so none was studied. They are due at the polish checkpoint after Batch 08.

### Manual route

Buy a pickaxe at the smithy, dig ore from speckled rocks, use the forge inside. Buy a rod and stand at the stream: pull when the button turns red. Buy jerky, walk up to a wolf and keep feeding it. Bag, "Geng" shows it, with feed, ride and evolve.

### Not tested

- Checked with 113 unit tests and 58 browser checks (emulated phone with touch, and desktop), 29 December 2026
- A real phone; balance of prices, growth times and evolved wolves by hand

## Batch 06 · Party and dungeons · complete

| Criterion | State | Checked by |
|---|---|---|
| Companions: 7 residents, friendship, roles, falling back, parting | Done | `npm test`; two invited by touch |
| Four dungeons, 3 to 5 rooms, guardians, chests | Done | 100 seeds: dry ground, every gate and chest reachable |
| Reload in the middle of a room | Done | Same fallen creatures, same result afterwards; also in the browser |
| Return after a retreat: chests stay empty | Done | After leaving, a reload and a week, when the creatures are back |
| Pressure, two warnings, outbreak | Done | Ignored for days, then contained by the player and three companions with real blows |
| Outbreak nobody answers | Done | Ends after 3 days; goods and reputation are lost, the shop needs repair |
| Sent alone | Done | Comes back with a share, turns back early, or is trapped |
| Rescue and failed expeditions | Done | Help a fallen friend; friends carry the player out; dropped coins wait below; trapped bands are found or limp home |
| Guild work: beat the guardian | Done | `npm test` |
| Art | Done (0.13.0) | All 3 images in |

### Decisions

- Friendship grows by talking (once a day), practice bouts, finishing somebody's story and travelling together. Teo and Nessa come easily; members of the other parties take longer. Kael and Ivy quarrel.
- Creatures return a week after the guardian falls. Treasure does not.
- Only the two nearest dungeons build pressure, and only once the player has joined the guild. A new world is left in peace.
- Chest coins are shared equally with whoever is along.
- Ancient Language now works: 30% more coins from dungeon chests.

- External references: the list in CLAUDE.md arrived after this batch was built, so none was studied for it.

### Manual route

Finish "Lutut Oswin" and "Cincin Mira", talk to Nessa and Teo, "Ajak ikut mengembara". The first dungeon, Lubang Akar, lies about 54 tiles from the hamlet; it appears on the map once found or warned about. Bag, "Geng" shows friends and dungeons.

### Not tested

- Checked with 101 unit tests and 53 browser checks (emulated phone with touch, and desktop), 29 December 2026
- A real phone, and the balance of the three deeper dungeons by hand

## 0.8.0 · Creature art and eight new creatures

- All Batch 04 paintings are in the game. Several came with a pale mist and grid lines behind them; `npm run art` now removes both while importing (`haze` and `pale` in the manifest). The sources are untouched.
- New: bubbleback, sporecap, mossfang, cloudray, ember mite, lantern wisp, thornhorn, ironjaw. Each has its own attack, home, drops, bestiary page and, for six of them, a small guild story. Thornhorn and ironjaw live far out and rank as harder work.
- About half of all dens changed their inhabitants, in old worlds too. Beaten dens and saves are otherwise unaffected.
- Checked: 86 unit tests, 50 browser checks (emulated), and every creature looked at in the game. Not tested: a real phone, and balance of the new creatures by hand.

## Batch 05 · Guild and reputation · complete

| Criterion | State | Checked by |
|---|---|---|
| Guild open: hall, desk, quest board, dormitory, yard | Done | Walk to the board by tap; 150 seeds |
| F to E the ordinary way | Done | Warrior, archer, mage and healer work, fight and pass, with real commands. By touch: the trial itself, with the record set beforehand |
| XP alone cannot promote | Done | Level 50 without work is refused; so is any single missing criterion |
| Trials E to S | Done | By fixture, with a reload in the middle. E was also fought by a script with all 11 classes |
| Two parties, one bounty | Done | Both orders; paid once, no coins made or lost |
| Work from real conditions, expiry, rewards | Done | Dens that hold something, shelves that run short, brambles that are there. Hunts empty the real den, deliveries restock the real shelf |
| A small story behind every job | Done | 11 stories of residents in 17 steps, plus 17 everyday ones; each has a beginning and an end, in both languages. All played to the end in `npm test` |
| Rivals: Silver Wing and Black Kettle | Done | Three weeks simulated. They take work, rise by their own record, live in the hall and can be met |
| Reputation, 6 titles, 3 sponsors, bestiary, ranking | Done | `npm test` and touch |
| Academy, lessons, student start | Done | Own bed, first spell, free lessons |
| Older saves | Done | The academy is built and 6 people move in; belongings and names stay |
| Art | Done (0.9.0) | All 3 images imported, clean, viewed in the game |

### Decisions

- Stories are kept for the player; rivals take only everyday work. Stories are told to the person who asked, everything else is reported at the desk.
- Some stories leave a mark: Borin wears a cloak, Pip joins the guild. Everybody has a new line afterwards.
- A trial is fought alone in the yard against training constructs. Failing costs four game hours.
- Rivals off screen are settled by events; near the player they fight for real.
- Until Batch 09 the guild's till is topped up each morning from the capital.
- Fixed on the way: a called helper whose foe had vanished could stop the game.

### Manual route

Guild (map, "Guild"): tap the board or talk to Liora. Register, take "Lutut Oswin", bring three gels to Nessa. "Rekod" shows what the next rank asks. New world, "Pelajar akademi" for the student.

### Not tested

- Checked with 84 unit tests and 50 browser checks (phone emulation with touch, and desktop), 29 December 2026
- A real phone
- D to S by hand: criteria, pay and trial difficulty are first guesses, to be tuned in the polish after Batch 08

## Batch 04 · Combat and classes · complete

| Criterion | State | Checked by |
|---|---|---|
| Melee, ranged and magic fights by touch | Done | Warrior, archer and mage clear a lair with real touch events |
| Targeting, basic attacks, dodge, warnings | Done | Creatures always wind up for 0.4 s or more on marked ground; two of a pack at most wind up at once |
| Stamina, mana, cooldowns, healing, states | Done | `npm test` |
| Slimes, wolves, goblins and slingers | Done | Lairs from the seed, none within 10 tiles of the hamlet; a beaten lair returns after 1 to 2 days |
| Loot and XP, once | Done | Simultaneous kills, shared kills, repeated blows on one body |
| Defeat recovery | Done | Carried to the inn, half healed, up to 3 coins; belongings and XP stay. `npm test` and touch |
| 11 classes: 4 abilities each over entry, specialisation, mastery | Done | All 44, and Dragonbane, used on a live foe |
| Class prerequisites | Done | Level, wins and practice, all three required |
| Hidden deeds | Partly | 6 of 9 can be done. The 3 for Dragon Slayer wait for dragons and old blades; the path itself is tested by fixture |
| Talent limits | Done | Mana Absorption once a second; Skill Evolution two abilities at most |
| Everybody fights | Done | All 9 residents beat a slime with their own tool and class; practice bouts outdoors |
| Same result after a reload in the middle of a fight | Done | `npm test` |
| Art | Done (0.8.0) | All 6 images imported and viewed in the game |

### Decisions

- An attack keeps going until the player walks off. An ability tapped in the middle of a blow follows it.
- Danger puts time back to 1x.
- Bout, once a day per resident: XP. Nobody is hurt.
- Healer, tamer and summoner kits fight alone for now; companions come in Batch 06, taming in Batch 07.
- Loot sells at Mira's shop. Nothing can be made from it until Batch 07.

### Manual route

Map, "Padang slime", "Jalan ke sana". Tap a slime. Watch for red ground and press the round arrows to dodge. Bag, "Lawan" shows level, path and deeds. Wolves and goblins live further from the hamlet. Keys: J attack, K dodge, Q potion, Z X C V B abilities.

### Not tested

- Checked with 64 unit tests and 44 browser checks (phone emulation with touch, and desktop), 29 December 2026
- A real phone: thumb comfort, and how fast new fighting poses are drawn the first time
- Balance beyond the first levels. Specialisation and mastery abilities work, but nobody has played there by hand

## Batch 03 · Village life · complete

| Criterion | State | Checked by |
|---|---|---|
| River hamlet: 3 homes, inn, shop, smithy, guild exterior | Done | 150 seeds: dry ground, clear lane, open doors, every spot reachable |
| Enterable interiors | Done | 6 rooms. The guild opened in Batch 05 |
| 9 named residents: households, beds, work, opening hours, dialogue | Done | A week in 3 worlds: nobody stuck, keepers at the counter in opening hours |
| Follow the smith from home to work | Done | On foot all the way, out of his door and into his own |
| Local stock, buy and sell | Done | Buy the last pack, sleep, reload: stock and coins persist |
| Lodging | Done | Rent at the inn, sleep until morning; the same result with a reload in the middle |
| Door returns to the right street | Done | `npm test` and touch |
| Paid work | Done | Delivery (Mira), brambles (Oswin), the anvil (Borin); once a day each, paid once |
| Commoner | Done | Own bed in the third cottage, plain clothes, 5 coins, no weapon |
| Older saves | Done | Gain the hamlet once; whoever stands where a wall now is steps aside |
| Art | Done (0.6.1) | All 9 images imported, compared with their guides and viewed in the game |

**Works now:** Charisma and Merchant's Eye change prices; Merchant's Eye also shows true worth. New things: linen shirt, linen dress, leather apron, hammer, parcel.

### Decisions

- Coins only move: purse, till, or set aside for agreed work. The exceptions are a few coins each morning from unseen customers and as wages, until Batch 09 brings a real economy.
- Morning deliveries top shelves up slowly, paid from the till. Bread is free to bake for now.
- Rooms lie in the same coordinates as the land, far away, so walking, saving and dropped things work the same inside.
- Conversation stops time. The bag does not.
- Nobody needs food or sleep yet. Household needs belong to Batch 09.
- Residents are adults. Children come with families in Batch 13.

### Manual route

New world with any seed. Follow the lane down from the start: the shop is right of it, the inn left. Tap a house to go in, tap a person to talk. Smith: leaves home at 06:36, at the anvil from about 07:30.

- Map (0.5.1): the map button or M. It shows streams, bridges, lanes, woods and every building. "Walk there" travels over bridges by itself; an arrow at the edge of the screen shows the way. Newcomers are guided to the hamlet until they have spoken to somebody. Nothing is hidden yet; exploring comes with Batch 14.

### Not tested

- A real phone. In particular, walking through the hamlet while several residents are drawn for the first time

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
