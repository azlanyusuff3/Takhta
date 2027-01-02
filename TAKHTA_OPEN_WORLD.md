# Takhta | Open-world isekai life RPG

Approved gameplay direction for main, replacing mandatory chapter progression and any earlier proposal to restyle the game. This is a roadmap. Only Phase 1 is ready for implementation in the accompanying prompt.

## Preserve the game Azlan already likes

Use the live root index.html on latest main as the visual baseline. Capture matching desktop and phone scenes before editing. Preserve the painted graphics, character proportions, buildings, environments, lighting, animation, perspective, camera angle, framing, zoom, controls, typography and interface style. No NDS or Pokémon makeover, pixel conversion, archived build swap, new renderer, asset regeneration or map redesign. The names src/nds, nds.css and tests/nds.test.js identify existing files only. Use existing panels and art for new interactions. Future content must match this baseline.

The player arrives as an ordinary stranger and chooses how to live. A voluntary contract, a friendship, a discovery or a changing market can give a day purpose. A player can spend thirty days fishing, become a merchant, raise a family or found an empire while still Rank F. Every session should offer a small gain even when promotion is far away. Adventure and Kingdom share one character, world, inventory and clock. No compulsory finale.

## Phase 1 — Freedom after arrival and slower guild progression

### First session

1. Keep the playable Kampung Seri start, current starting resources and characters. Convey arrival from the forest in a short local exchange. Teach movement, interaction, bag, recovery and basic combat through existing controls and a safe optional practice. Reuse existing locations.
2. Offer directions to the guild. Registration gives a Rank F card and explains the board, starter supplies and how to return. Grant any missing starter entitlement once. Allow experienced players to skip lessons and register directly. Walking away leaves registration available. No forced fight or first contract.
3. End guided objectives at registration. Show a dismissible invitation to browse work, explore or talk to locals. With no tracked task, leave the HUD and map free of mission directions. The journal can reopen hints. Never pin another quest automatically after reporting, sleeping, changing maps or loading.
4. Within ten minutes a new player should be able to choose an existing route, visit a shop or inn, find something and return, or take guild work. No mandatory chapter, rank or boss gate on ordinary travel. Keep genuine collision, encounter rules and optional quest-specific state.

### Adapt the existing game

Inspect the current entry point, build inputs, src/nds/rules.js (START, goalOf, placeOf, party, rest, pass, problem), maps.js, text.js, interaction handlers, persistence and browser tests. Trace every consumer before changing flags. The observed baseline uses flags such as job, won, done, ch2, guard and end2. Treat them as local history. Replace the always-present goal chain with tutorial guidance or an explicitly tracked task and handle no goal in every caller.

Keep the slime job, Teo, Nessa, bridge, hungry goblins, guardian and bronze fragment as optional adventures. Preserve peaceful choices, rewards, recruited companions and discoveries. Offer follow-ups through conversation or the board. Sleeping cannot start a chapter. Ensure visitors can cross ordinary routes without accepting the chain and can return to play it later. Keep party recruitment reachable without a compulsory story marathon. Test solo safety and retreat where fights previously assumed a full party. Remove automatic E claims from dialogue, log_end2, reports, card, journal and any other display. Keep the fragment as a lead.

### Guild loop

Use persistent contract instances with stable IDs, type, issuer, location, target, quantity, reward, progress and state. Board → accept → optionally track → meet objective → report → paid. Allow untracking without cancellation and abandoning without payment. Prevent double turn-in, reused delivery items, reload rerolls and duplicate credit after a double tap. Check stock before consuming it. Never consume unique story items. Keep accepted work across refreshes. Allow repeatable jobs with fresh IDs. Keep authored adventures one-time.

Provide at least three genuinely different repeatable types on day one, including two non-combat options. For example, deliver a message between existing NPCs, inspect a safe landmark and report, or clear a local threat. Vary targets and destinations. Guarantee enough reachable repeatable work to earn E without waiting through empty days, exhausting finite pickups or finishing either story. Offer a non-combat third type such as checking on a villager with a return message or sourcing renewable supplies. Show requirements, destination, pay and reputation before acceptance. Keep the board readable on a phone. Use natural Malaysian Malay.

Future pool as mechanics arrive — missing cat, ten herbs, farm slimes, inter-village mail, smith's firewood, inn fish order, night watch, strange well noises, lost property and safe escort. Do not advertise unavailable systems.

### Promotion rules

Track guild standing separately from character power, mastery, money, fame and story flags. Suggested initial tuning is 20 reputation per standard F job, with transparent adjustments for difficulty. Fifteen standard reports yield 300. Tutorial, practice, kills outside contracts and ordinary sales grant no completed jobs. A paid story contract counts once. Keep tuning in one place.

| Rank | Cumulative paid contracts | Target active guild play |
| --- | ---: | --- |
| F | 0 | Registration |
| E | 15 | 2–4 hours |
| D | 45 | 8–12 hours |
| C | 100 | 20–30 hours |
| B | 200 | 45–65 hours |
| A | 350 | 80–120 hours |
| S | 500+ | 150+ hours |
| SS | Exceptional world achievement | Late game |
| SSS | Legendary impact | Open ended |

For E require all of 15 paid contracts, 300 guild reputation and three distinct completed types. Show progress for each on the card. Eligibility triggers one invitation. Remain F until the player chooses a practical assessment, passes and receives Guild Master confirmation. Suggested exam uses a safe route, a correct handoff and a report using familiar mechanics. Allow deferral and free retries without lost standing. Persist eligibility, exam progress, pass and confirmation. Never count the exam as a paid job. No automatic promotion at any rank. Reserve D and above for later contracts and distinct assessments. Preserve surplus progress. Times are playtest targets, never real-time locks. Measure actual time and repetition before revising rewards or routes.

### Save compatibility and acceptance

Migrate old valid saves before strict validation. Preserve location, time, gold, items, party, options, log, discoveries and earned rewards. Retain already-awarded E for legacy saves with reliable evidence such as the old completed end2 report. Distinguish old saves from new completions by schema. Do not invent 15 reports or grant rewards again. Keep unfinished old jobs resumable and optional. Test repeated migrations and malformed saves. Never silently wipe a slot.

- Fresh, skipped and returning players can all register once. Explore, shop, sleep and reload without a forced objective. Verify optional tracking and map routing from each area.
- One report and the optional guardian ending both leave a new player F. Test 14 jobs with enough reputation, 15 with 299, and 15 with only two types. None qualifies. Test exactly 15/300/3, deferral, retry, pass, confirmation and reload. Pay only once.
- Play from fresh registration through E using only repeatables. Check travel, NPC schedules, peaceful resolution, combat, defeat recovery and no stranded quests. Record job mix and measured pacing separately from simulated tests.
- Compare same-scene captures on phone and desktop. Exercise touch, keyboard, offline reload and legacy saves. Update outdated forced-story assertions while retaining coverage. Build using npm run build, run npm test and npm run test:browser. Report anything unverified.

## Phase 2 — Gathering, fishing and exploration

Start with a borrowed rod near safe water. Choose bait, cast, read a bite cue and reel with forgiving touch timing. Let players cancel safely. River, lake and sea pools vary by time, weather and season as those systems arrive. Record species, best weight and rare catches. Offer selling, keeping and later cooking. Provide a free fallback for lost gear.

Add renewable herbs, timber, ore and hunting grounds with tool requirements, readable depletion and local regrowth. Track skill by activity, unlocking better techniques and tools. Separate stackable resources, equipment and protected quest items. Preview capacity and enable storage before costly trips. Discover caves, ruins and hidden settlements through landmarks and clues.

**Exit test.** Spend a week outside the guild. Catch, sell, upgrade a tool, revisit a replenished site and recover a full bag without losing a rare catch. Save the collection and skill gains independently of rank.

## Phase 3 — Production, farming and trade

Rent or buy a plot. Prepare soil, plant, water, harvest and reserve seed. Give crops seasonal windows and clear warnings before planting. Connect fish and crops to cooking, herbs to alchemy and potions, wood and ore to tools, weapons, repair and smithing. Preview materials, result and value before crafting. Discover recipes through practice, teachers and trade.

Give towns finite stock, regional demand, transport costs and gradual recovery. Buy low and sell elsewhere. Supply inns, run a stall and eventually hire a shopkeeper. Protect starter food and seed availability. Prevent unlimited instant resale loops. Add animal care, taming and mounts with food, shelter and travel benefits.

**Exit test.** Fund a home through crops, meals or regional trade at F. Verify stock, growing plots, orders and animal care after sleep and reload.

## Phase 4 — Homes, daily life and relationships

Progress from inn rental to owned homes and furnished rooms. Support storage, beds, furniture placement, visits and multiple properties. Protect exits and paths. Give residents morning work, meals, shopping, evening rest and exceptions for festivals. Provide alternate handoffs if an issuer is away.

Track trust, memories and household ties separately per person. Let conversation, gifts, shared work and kept promises change future greetings and help. Allow friendship, mutual courtship, marriage and family life. Residents may move, open shops or marry independently. Keep family and business paths optional.

**Exit test.** Furnish a house, leave for a week, meet a familiar resident elsewhere and see a remembered interaction. Verify paths and quest access after schedule changes.

## Phase 5 — A world that moves independently

Generate contracts from actual needs. Every event has a cause, affected places, warning, response window, possible NPC action, outcome and recovery. Avoid stacking disasters on a starting village. Record important outcomes in a local news or journal view. The player may intervene, delegate, profit, leave or ignore the situation.

| Trigger | Consequence and possible response |
| --- | --- |
| Goblin activity | More patrol jobs, rival parties can clear the threat |
| Caravan attack | Shortages, higher prices and escort demand |
| Drought | Reduced harvest, water deliveries and relief |
| New mine | Workers migrate and merchants open stalls |
| Dungeon discovery | Visiting parties, maps and supply orders |
| Dragon raid | Damage, displacement and rebuilding |
| Succession or war | Claimants, refugees and changing alliances as Phase 7 arrives |
| Annual festival | Fishing contests, visitors and seasonal sales |

Give other adventurers names, skills, parties, memories and careers. A fellow F recruit may reach D while the player fishes. Simulate distant expeditions in coarse steps. Let dangerous work carry consequences, including loss of NPCs, with successors for essential services and reassigned contracts.

Example encounter — help a stranded trader on a rainy fishing trip and receive an old map. A missing-party notice references the same forest. Investigate alone, recruit help, sell the map, give it to the guild or return to fishing. Preserve outcomes without forcing the clue onto the HUD.

**Exit test.** Compare two runs from one save with intervention and without it. Verify visible consequences, NPC resolution, recovery and continuity after reload.

## Phase 6 — From property to settlement

Acquire land by purchase, grant or negotiation. Build a home, hire workers, supply food and shelter, attract households and establish services. Track wages, materials, safety, morale, vacancies and trade access. Explain why people arrive or leave. Let players assign priorities, appoint a steward and travel while the settlement runs. Warn before shortages and offer recovery through imports or downsizing.

Home → staffed holding → hamlet → village → town → territory. Use housing, reliable surplus, services and local support as milestones. Publish criteria before each expansion. Allow players to remain small indefinitely.

**Exit test.** Establish a stable village at F, appoint a steward, leave on an expedition and review a reconciled ledger on return.

## Phase 7 — Kingdom, diplomacy and war

Earn authority through local trust, wealth, influence, service or negotiated independence. Support neutral villages, noble titles, vassalage, alliances, treaties, tribute, trade agreements and succession. Territory → independent kingdom → empire is an optional path. Keep political legitimacy independent of combat rank.

Share population, treasury, roads and supplies across Adventure and Kingdom views. Recruit from available workers, budget for food and pay, assign commanders, defend borders and negotiate peace. Give war a civilian cost and peaceful alternatives. Support retreat, reconstruction and a return to personal adventure after losing territory.

**Exit test.** Found a kingdom at F through diplomacy, resolve one dispute peacefully and survive a lost campaign without erasing the character or duplicating resources.

## Phase 8 — Oceans, continents and continued play

Offer passage before ship ownership. Buy vessels, hire crew, provision routes, read weather, chart islands and establish distant trade. Give regions distinct resources, cultures, wildlife, dungeons and diplomatic interests. Allow safe recovery after ship loss. Persist visited places and consequences.

Use repeatable expeditions, evolving rivalries, discoveries, festivals and family succession for long-term goals. Design SS and SSS around extraordinary deeds with lasting world effects. Keep all livelihoods playable after coronation or legendary status. No forced reset or credits lock.

**Exit test.** Sail away for a season, trade, return to a changed but coherent home, then resume any earlier livelihood.

## Shared rules across releases

- Track character level, guild rank, weapon mastery, individual life skills, local reputation, relationships, wealth and property, noble title and settlement development independently. For example a level 32 character could be Rank D, fishing 67, cooking 43 and a successful shop owner. Never grant rank from wealth or block civilian life behind rank.
- Target a 40-minute day at normal speed, 30 days per season, four seasons per 120-day year. Support ×1, ×2, ×4 and sleep to a chosen time. Pause in menus, dialogue, background and offline. Introduce the clock changes with Phase 2 and seasonal production with Phase 3. Keep Phase 1 on existing time mechanics. Avoid charging twice for actions and elapsed time. Process skipped events once.
- Use seasonal fish, crops, monsters and festivals. Simulate nearby activity in detail and distant settlements in batches. Profile phone performance and battery use. Avoid continuous off-screen pathfinding.
- Keep offline play, local saves, migration fixtures, reachable objectives and phone controls working each release. Make every new feature earn its place through a playable loop, feedback, persistence and recovery. No inactive buttons for future phases.

## Claude handoff — Phase 1 only

Work on latest main of azlanyusuff3/Takhta. Read this entire file and implement only Phase 1, including migration, optional adventures, repeatable guild work, promotion assessment and tests. Follow the visual preservation section exactly. Use the current live root game. Capture the baseline before edits. Trace actual runtime logic and generated files. Keep existing build conventions. Do not implement later phases or replace the clock. Test the acceptance cases above, compare visuals, commit scoped changes to main and report the commit, changed files, checks, limitations and a short phone playtest route. Stop after Phase 1.
