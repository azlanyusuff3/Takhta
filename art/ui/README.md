# TAKHTA · UI art handoff for Claude

ChatGPT supplies the paintings. Claude integrates them into the existing game. Read this whole page and **open all four boards at full size** before editing. Review latest main, ART_REQUESTS.md, art/PROMPTS.md, index.html, style.css, src/main.js, src/ui and the actual translations first. This is a presentation brief. The current game determines which controls exist and what they do.

## 01 · Title and loading

![Title target](boards/title.webp)

Use the separate [kingdom painting](kit/kingdom.webp) as a cover background behind the title only. Leave the castle visible on the right. Centre the live stack near 22% of landscape width, width clamp(280px, 33vw, 480px), allowing extra room for autosave metadata. Use the supplied logo with accessible name TAKHTA. Keep title, tagline, version, language support and all actions in UI.title(auto). With no autosave omit Continue and promote New World. In portrait anchor the castle near the top and stack controls over a dark teal gradient below. In short landscape shrink the logo first and allow vertical scroll. Loading can reuse the painting and a slim brass track where real progress exists. Never add an artificial delay.

### Production artwork

All files under kit/ are separate WebP assets. Copy only used assets to an appropriate runtime folder and include them in the existing offline build. Keep boards out of precache. Do not use screenshots as clickable backgrounds or bake labels into buttons.

| File under kit/ | Role |
|---|---|
| kingdom.webp | Clean 1536 × 1024 background |
| logo.webp | Transparent gold crown wordmark |
| primary.webp, paper.webp, danger.webp | Blank teal, ivory and destructive button skins. Preserve rounded ends with three-slice scaling, about 90 source px each end. |
| continue.webp, new.webp, load.webp, import.webp, settings.webp | Title icons in order |
| bag.webp, map.webp, coin.webp | HUD and currency |

Use real DOM controls with existing event bindings, accessible names and keyboard navigation. Icons 24–32 CSS px, contain, decorative where labelled. Keep Alegreya headings and Alegreya Sans for compact copy. Ink #3A2C22, parchment #FBF0D5, deep teal #064F50, brass #C38D39, cream #FFF5DC, danger #91282A. Thin brass edges, restrained wheat and diamond motifs. Give hover, press, disabled and visible focus distinct states. Selected items get a gold rim and a marker. Never rely on colour alone.

## 02 · Play and inventory

![Exploration, combat, inventory and crafting](boards/play.webp)

Read each board left to right, top to bottom. All names, quantities, skills, prices, tabs, landscapes and monster poses are illustrative. Keep real values, available commands, translations, visibility conditions and camera. Do not implement extra features shown in the pictures.

1. Exploration. Keep clock, day/night dial, level shield and HP/SP/MP together at top left. Red HP, green stamina, blue mana with distinct symbols. Preserve time text. Group pause, speed and menu top right. Keep map, follow and zoom reachable even when omitted in the image. Preserve drag joystick behaviour. Use satchel and contextual action lower right. Toast with icon and quantity clear of controls. A mini-map is a separate optional proposal only.
2. Combat. Use compact round brass skill frames, radial cooldown and remaining time from existing state. Preserve hit areas, order, targeting, telegraphs and timing. Keep enemy bars readable, distinguish elites and bosses only where flagged. Never obscure the player or danger zones.
3. Bag. Keep current tabs, equipment, item actions and slot count. Leather wells, equipment silhouettes for empty slots, clear stack counts, quality indicators for existing fine/rune attributes. Show item name, description, stats, weight and value when available. At narrow widths put details below grid. Give familiar cards an existing sprite, form and status.
4. Crafting. Recipe list plus selected result, actual ingredient counts and existing action. Stack on phones. Indicate missing materials with text. No new recipes or economy changes.

## 03 · World menus

![Map, guild, shop and dialogue](boards/world.webp)

1. Map. Style the existing procedural map like parchment. Use distinct inn, guild, academy, smith, shop and cave symbols. Preserve projection, discovery, routing, pan and zoom. No static replacement map.
2. Guild and quests. Pinned contracts on wood, selected parchment with objective, rewards and available action. Journal styling for active quests. Keep rank and current quest rules.
3. Shop. Buy/sell tabs, item grid, coin and detail panel. Preserve prices, stock, quantity rules and confirmations.
4. Dialogue. Parchment lower panel, teal speaker plate, readable wrapping and existing choices. Keep the live scene behind it and the original NPCs.

## 04 · System menus

![Pause, save slots, settings and confirmation](boards/system.webp)

Pause uses the shared stack. Save/load uses slot cards with actual world, day, timestamp and existing backup, recovery, import and export paths. Keep empty and corrupt states. Use decorative thumbnails only if available. Settings uses current options only. Sliders in the image demonstrate styling. Preserve update checks. Confirmations use a dim backdrop, ivory Cancel and red destructive action. Restore focus after closing. Carry the same frame into existing new-world forms and secondary panels. Leave character creation untouched.

## Art backlog for ChatGPT

Check src/data/art-ready.js, manifest, renderer and current art requests before requesting anything. Only request missing sheets. Keep approved art intact. These are future art tasks, outside the UI implementation.

- Priority A. Verify cave mouth is imported with correct footprint, lanterns and doorway. Check ore veins, berry herbs, dry/wet soil, sprouts, carrot and wheat stages. Check materials, tools, food, fish, potions and equipment icons against Batch 07.
- Monsters. Check for shared sprites and placeholders. Give slinger a sling, dire wolf scars and heavy mane, fire wolf embers, frost wolf crystals, shadow wolf smoky violet tail, golem rune stones, wisp a distinct spirit silhouette. Use existing boss flags for decoration. Death dust or dissolves must preserve timing.
- Environment. Vary mossy rocks, grass, flowers, fallen leaves, trees, stumps and fruit trees. Consider river ripples, foam, bank stones, worn tracks, barrels, fencing, signs, warm windows and fireflies. Dungeon dressing can use chains, bones, torches, cobwebs and rubble. Preserve collisions, anchors, isometric view, matte gouache and lighting.
- For missing graphics return a short art request for ChatGPT with exact filename, pixel size, transparent margins, anchors, poses, guide and style reference. Use existing icons as interim fallbacks. Do not redraw paintings or add controls to fill gaps.

## Implementation order and acceptance

1. Start with shared styles, title and system panels. Then HUD/combat, inventory/crafting/familiars, map/guild/shop/dialogue. Keep changes reviewable by phase.
2. UI only. No changes to characters, models, outfits, AI, simulation, world generation, combat rules, progression, save format or game balance. Do not replace the live world with art from the boards.
3. Test fresh and resumed games, BM and EN, keyboard and touch, 360×800, 390×844, 844×390 and 1366×768. Respect safe areas, targets at least 44 CSS px, scrolling, long names, focus, contrast at night, no clipping or overlapping HUD. Preserve pinch, joystick and action inputs.
4. Run npm run build when required, npm test and npm run test:browser. Verify offline reload, asset paths and image scaling. Report actual results, screenshots for portrait and landscape, files changed, commit links and outstanding art requests.
