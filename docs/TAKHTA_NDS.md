# TAKHTA | Handheld JRPG prototype brief

Approved direction, 29 December 2026. Entry point for Claude Code. Work in azlanyusuff3/Takhta on main. This is an independent playable experiment at nds.html. The first milestone ends with Azlan playing it and judging movement, art and UI. Keep Batch 09 and migration on hold.

## Read first and respect scope

Inspect git status and pull fast-forward only if safe. Preserve local work. Read repository instructions, CLAUDE.md, GAME_DESIGN.md, PROGRESS.md, docs/ARCHITECTURE.md, art/PROMPTS.md and ART_REQUESTS.md. Inspect the real chapter triggers, src/cuba, input, saves, build and offline cache before deciding what to share. The existing 3D people and painted isometric rules continue for the original game. For this trial use four-direction pixel sprites and a fixed elevated view. Follow the existing engineering and reporting rules.

- Keep index.html, cuba.html, current gameplay, source art, storage keys and old saves intact. Use nds.html, src/nds/, art/nds/ and dedicated tests. Allow minimal additive build/cache changes required to ship the trial at a direct link. Avoid a second service worker competing for the same scope. Check that existing precache and art scripts don't ship templates or break on new files.
- Use the current browser stack, local assets, offline after first load and no backend. Prefer pure reusable rules. Check for global state and save writes before importing. Keep a separate versioned takhta.nds slot with validated loads, safe fallback and explicit reset. Never migrate original saves in this phase.
- Write player-facing dialogue and UI in natural Malaysian Malay, strings separate from logic. Keep existing proper names. Stable IDs, deterministic clock, data-driven maps, dialogue, encounters and quest flags. No new engine required.
- Reference the readability, route discovery, follower and touch-menu rhythm of handheld JRPGs such as HeartGold. Create original Takhta maps, characters, art, interface, sound and writing. No ripped assets, traced layouts or reproduced music.

## The experience

An ordinary traveller buys a bed and an old blade. Years later the same smith they helped may work in the town they founded. A ruler can walk home with old friends, hand government to a steward and go fishing. No compulsory crown, chosen bloodline or final victory screen. Preserve adventure and kingdom play in one persistent world long term.

Use compact connected places. Give each a visible landmark, a decision, a reason to come back and something off the main path. Show consequences through people and buildings. Keep walks short and let players enter doors themselves. A story hint can guide a newcomer without forcing a corridor.

## M1 only | A playable evening in Kampung Seri

Deliver a polished repeatable 5–10 minute slice. Build this before expanding the world.

1. Spawn the green-hooded traveller near the inn in Kampung Seri. Show an establishing view with a distinctive roofline, well, guild sign, villagers and an obvious road toward Padang Slime. Start playing quickly. A short bell, startled villagers or a written sound cue hints at the mystery. Provide an optional one-line objective.
2. Walk to the guild, enter, speak to a guild clerk with portrait and accept a job about slime in the fields. Allow refusal and later acceptance. Teo volunteers and follows the hero outside. Give Nessa a line foreshadowing the underground bell. Include at least one other walkable interior, such as the inn, with a bed to rest and advance time.
3. Cross the village edge into Padang Slime. Provide a clear return route, a visible moving slime, one optional hidden pickup and a small landmark such as a broken cart. Let early explorers return for the job without a softlock. Show a clue that the slime is fleeing something underground.
4. Contact starts one real turn-based encounter. Hero and Teo face the slime. Show HP, turn order or enemy intent, hit feedback and readable results. Implement attack, a costed skill, defend, potion and escape. Use a simple companion action if needed. Defend must change incoming damage. Invalid actions cannot spend a turn. Escape gives a short safe window. Defeat recovers at the inn. Permit retry.
5. Win, return for a one-time reward and hear the bell again. A villager now reports trouble near Jambatan Batu. Update dialogue and journal, allow continued exploration, save and reload. End M1 here. No fake access to future regions.

### World and controls

- Fixed, slightly elevated top-down 2.5D perspective. Crisp pixel characters, layered terrain, tall roofs, foreground occlusion, foot-based depth sort, believable door thresholds and contact shadows. No rotating camera. Use a consistent pixel scale and nearest-neighbour sampling. Avoid subpixel shimmer during scrolling. Camera follows smoothly and clamps to map edges.
- Four cardinal directions with smoothly interpolated steps, idle and alternating feet. Support held movement, fast turns, wall sliding where appropriate, predictable collision at feet and facing-based interaction. Teo follows a short history of successful steps, cannot block doors, resets safely across transitions and rejoins after combat. Never cut through walls.
- Touch D-pad or directional drag plus action and cancel, keyboard arrows/WASD, E/Enter and Esc. Handle pointer cancellation, focus loss and held keys across scene changes. No movement while menus or dialogue own input. Prevent page scroll during play.
- Give villagers short schedules with distinct day and night positions. Keep quest essentials reachable. Animate water, grass or smoke. Use warm windows at dusk and cool night light with readable paths. Inn rest makes the change easy to test. Rain and seasonal changes can follow later.

### Screen composition

- Portrait phone first. Start around 65% world, 5% location/time/objective strip and 30% contextual controls. Adjust for safe areas, small heights and dynamic browser bars. Aim for 44 CSS px touch targets. Keep hero and doors visible. Landscape and desktop move controls to a side panel.
- Lower panel switches between travel, dialogue with portrait and choices, battle commands and menu. Keep text readable, allow tap to finish a line and a separate tap to advance. Restore previous focus on close. Use an original Takhta palette of moss green, parchment and muted brass.
- Menu plan: Watak, Beg, Pasukan, Peta, Misi, Makhluk, Kerajaan, Jurnal, Tetapan. For M1 expose functional information for party, items, current goal, journal and save/settings. Hide unfinished features or clearly explain unlock conditions. Avoid dead buttons.
- Battle view uses the current region as background with party and enemies clearly separated. No real-time overworld attacks during combat. Later add magic, taming, status, formation and up to four active allies including beasts.

## Claude and ChatGPT handoff

Claude owns repo inspection, implementation, map layout, dialogue, balancing, interaction, tests, tooling, guides, asset processing, integration, build, commits and bug fixes. Do all work you can independently. Keep the trial playable with suitable existing local assets or clearly identified temporary sprites while art is pending. Never pass off placeholders as final. Do not wait for art to implement mechanics.

ChatGPT owns original visual design and requested source illustrations, including trial pixel character sheets, equipment layers, portraits, tiles, buildings, scenery, monsters and UI art as needed. Azlan decides visual approval and expansion. Claude determines actual technical dimensions first. Do not assume a fixed sprite size until the camera and device scale have been tested.

1. Claude creates art/nds/REQUESTS.md, art/nds/templates/ and a runtime manifest. Keep these separate from legacy batches. Start with the smallest style test, normally one green-hooded hero walk sheet. Prioritise village tiles/buildings, Teo, slime, villagers, portraits and battle art after style approval. Request only missing assets.
2. For each request give a unique ID, status, exact target PNG path under art/nds/source/, exact sheet and cell dimensions, row directions, frame order, feet baseline, pivot, scale, padding, palette, alpha rules, lighting, collision footprint, door anchors, layer order, guide path, approved references and acceptance checks. Make guides viewable PNGs. Include an in-game screenshot for scale when available. No guide marks in output.
3. For the hero, specify idle, left step, passing and right step per direction or an equivalent tested loop. Keep hood silhouette readable, consistent hands, planted feet and no frame bleed. Plan aligned body, hair, clothes, armour, weapon, cape and accessory layers later. A single complete outfit is sufficient for M1.
4. Claude commits guides before requesting images. Return a ready-to-paste prompt for Azlan to send ChatGPT naming repo, branch, request IDs, guide and reference paths, exact scope, approval point and allowed files. ChatGPT reads current requests, produces only assigned source art, verifies dimensions, transparency and readability, then follows the stated review/commit steps. If a guide cannot be opened, report that specific blocker. No automatic agent-to-agent messaging assumed.
5. Claude pulls approved assets, validates PNGs, imports and integrates them, checks animation in motion, updates request status and reports any precise correction needed. Never overwrite approved originals. Keep source and generated runtime art separate.

## Verification and stopping point

- Test collision, return doors, follower path, job refusal/retry, early field visit, battle win/defeat/escape, no duplicate rewards, rest, save/reload and malformed trial saves. Verify the original game and cuba.html still launch and existing saves remain untouched.
- Run npm test, npm run build, npm run test:browser and targeted trial checks as supported. Verify nds.html in built output and offline reload after visiting it. Test small and large portrait phones, landscape, desktop and touch emulation. Check clipping, scrolling, stuck movement and frame pacing. Distinguish real devices from emulation.
- Commit scoped changes on main in reviewable groups, push and verify remote commits. Report commit links, how to open the prototype, a short play route, screenshots of village/dialogue/battle, tests actually run, limitations and the next ChatGPT art prompt. If push fails, preserve work and explain. Stop for Azlan's playtest after M1. No migration, release switch or Batch 09 yet.

## Approved long-term direction | Design context only

Use existing chapter data as the continuity reference. The following expands it. Names and balance are working choices. Do not build these later milestones in M1.

- Prologue: a carriage driver asks name, origin and purpose. Choose ancestry, gender, appearance, background and starting talent. A monster attack leaves the traveller in Kampung Seri with a room, coins and an old weapon.
- Chapter 1, Loceng di Bawah Tanah: nightly bells, slime on farms, wolves on roads, disrupted supplies and missing adventurers. Recruit Teo and Nessa. Connect Kampung Seri to Padang Slime, Jambatan Batu and Rimba Lama. The bridge leads to Kampung Embun and Kem Goblin. Rimba Lama leads to Lubang Akar. Clues from the goblins help explain the guardian. The bell is an ancient defence device. After the resolution, reach Tanah Kosong from the fields and pitch the first tent.
- Chapter 2, Sebidang Tanah: long grass, trees, rocks, an old well and ruins. Recruit people through deeds. A rescued smith opens a forge. Farmers, carpenters, merchants, healers, guards, scholars and beast tamers unlock food, building, trade, recovery, defence, research and breeding. Walk inside the growing settlement.
- Chapter 3: connected regions with local quest arcs, resources, monsters, equipment and dungeons. Seri grasslands face monster attacks. Eldoria faces a succession crisis. Sylvara's forest is dying. Dunrock hides deep mines. Saharia has water disputes. Frostheim shelters an ancient beast. Aozora has rival clans. Valdrath faces dragons. Noctis holds imperial secrets. Allow varied travel order through skill, reputation and risk.
- Chapter 4: neighbours offer trade, demand tribute or threaten invasion. Choose vassalage, independence, alliances, purchases, conquest or noble marriage. Delegate to a steward while adventuring. Preserve economy, diplomacy and strategic warfare.
- Chapter 5: linked bells reveal a fallen empire. Goblins were fleeing a deeper threat concealed by powerful rulers. Let alliances and prior decisions shape the outcome. Continue living in the world after the story.
- Independent progress: guild F basic hunts, E escort/gathering, D dungeons/taming, C expeditions, B rare hunts/crafting, A royal and military work, S dragons, SS ancient ruins, SSS legendary deeds. Use local guild trials and reputation. Settlement grows from camp to hamlet, village, town, city, kingdom and empire. Neither ladder requires finishing the other.
- Preserve fishing, farming, crafting, friendships, hidden talents, titles, mounts, tameable followers, naming, training, evolution and fusion. Example wolf branches through dire wolf to frost, fire or shadow forms, then Fenrir, Inferno Fang or Phantom Wolf. Add discoveries, rivals, repairs, night bosses and changed NPC routines when revisiting routes.
