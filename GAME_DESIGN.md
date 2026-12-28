# TAKHTA | Game design

An endless single-player fantasy life, adventure and kingdom simulation for Android and desktop. Play offline after installation. The name is TAKHTA. The realm belongs to the player, who names it, chooses its colours and designs its banner. All places, histories and peoples are fictional. There is no historical nation selector, age ladder or final victory screen.

Read [Claude's implementation batches](CLAUDE.md) and [ChatGPT's art brief](art/PROMPTS.md). This is the target experience. Numbers, names and tuning examples are provisional.

## The promise

You spend your first coins on a bed and an old blade. Years later, the smith you once escorted sells you a sword in the shop you commissioned. Leave the capital with your original companions. When you return, the steward has paid the guard, the river has flooded and a neighbouring guild wants your help. You can stay on the road forever.

### One world, two ways to play

* Adventure follows a single avatar and party. Walk, ride, enter homes and workshops, talk, trade, fish, farm, craft, tame creatures and fight in real time. Meet the people behind every report.
* Kingdom opens after gaining land. Zoom out to place buildings, roads, bridges and walls, set policies and budgets, appoint staff, negotiate and direct armies. A chief starts with this access. A landless player can inspect the map.
* Switching preserves the clock, camera bookmarks, party position, orders, stock and combat. It never teleports the avatar. The shop door opens the same shop with the same smith, inventory and prices in both views. A steward can run routine affairs under player-set food reserves, tax limits, emergency spending and defence orders. Urgent news offers pause, delegate or return by travel.
* Pause and 1x, 2x, 5x, 10x speeds. Start testing at two real minutes per game day. Slow down on imminent danger. Freeze when closed or backgrounded. Autosave every three active minutes and before major transitions. Multiple manual slots, backup, export, import and version migration.

## People and progression

Choose a name, gender presentation, face, eyes, skin, hair, clothing, ancestry, class, trait and talent. Ancestry gives a starting affinity. Every profession remains open.

| Ancestry | Affinity |
|---|---|
| Human | Adaptability and learning |
| Elf | Long life, magic and archery |
| Dwarf | Smithing and defence |
| Beastkin | Speed and tracking |
| Demonkin | Shadow magic and offence |
| Dragonkin | Mana and endurance |
| Half-Elf | Versatile magic and diplomacy |

Start as an F adventurer (default, worn blade and a few coins), commoner (work and lodging), village chief (small settlement), merchant (cart and goods), academy student (basic spell), soldier (garrison duty) or exiled heir (a lost claim). Each needs a playable first day. An adventurer can acquire land by buying a deed, settling unclaimed ground, earning a royal grant, winning a village vote, founding a party settlement, marrying into a ruling house, liberating a town or negotiating control after conquest. Respect existing claims.

| Entry | Specialisation | Mastery |
|---|---|---|
| Warrior | Knight | Sword Saint |
| Guardian | Paladin | Divine Guardian |
| Archer | Ranger | Spirit Archer |
| Mage | Elementalist | Archmage |
| Healer | Priest | Saint |
| Rogue | Assassin | Shadow Lord |
| Tamer | Beast Master | Dragon Tamer |
| Summoner | Spirit Caller | Grand Summoner |
| Alchemist | Potion Master | Grand Alchemist |
| Monk | Martial Master | Heavenly Fist |
| Blacksmith | Master Smith | Legendary Artificer |

Hidden paths come from deeds. Survive a dragon encounter, recover an ancient blade and learn its history to unlock Dragon Slayer. Talents include Appraisal, Spatial Storage, Monster Whisperer, Mana Absorption, Divine Crafting, Merchant's Eye, Royal Authority, Beast Fusion, Ancient Language and Skill Evolution. Give each a cost, limit or situational use. Titles such as Guardian of the Forest, Merchant King or Dungeon Conqueror change dialogue and access.

### Guild life

The guild houses registration, quest board, party desk, equipment counter, training yard, tavern, bestiary, records and guild master. Residents and foreigners can join. Independent parties compete in a living Hall of Fame. Every listed hero can be encountered. Track home, family, age, ambition, loyalty, relationships, equipment and past deeds. Sponsors can provide supplies and mentorship.

| Rank | Typical responsibility |
|---|---|
| F | Herbs, slimes and local errands |
| E | Wolves and goblin patrols |
| D | Caravan escort and bandit camps |
| C | Dungeon parties and trolls |
| B | Wyverns and regional invasions |
| A | Ancient ruins and dragons |
| S | Extraordinary feats protecting whole realms |

Experience raises level. Rank requires varied successful work, mastery, reputation and a promotion trial. Publish criteria and allow retries. S should be rare. Parties choose a leader, name, crest, roles and tactics. Friends can rescue each other, quarrel, leave, marry, retire or found a guild. Preserve their stories. Offer manual control of one character with companion tactics, or delegate expeditions with supplies and retreat thresholds.

### The wilderness

Meadows have slimes and giant rabbits, woods have goblins and dire wolves, peaks have trolls and wyverns, marshes have serpents and spiders, deserts have sand worms and scorpions. Seas hide krakens, ruins hold golems and undead, volcanic ranges shelter dragons and deep forests harbour spirits and demons. Hostility follows behaviour and faction.

Generate caves, abandoned mines, temples, labyrinths, floating ruins, dragon nests and legendary dungeons. Persist discovery, cleared rooms, loot, guardian and recovery. Ignored threats build visible pressure, warnings and eventually a Dungeon Break. Evacuate, contain or fight. Allow rebuilding.

Tame through trust, food and training. Ranch, breed, ride or deploy wolves, eagles, slimes, griffins, unicorns, phoenixes, dragons and spirit foxes. A wolf cub can grow into a grey wolf, then a dire wolf, then follow fire, frost or shadow affinities into distinct legendary forms.

## A kingdom built from a home

Camp → hamlet → village → town → city → fortress city → capital → kingdom → empire. The last two represent political reach. Population, prosperity, safety, legitimacy and influence drive recognition. Keep older architecture available. Build the ruler's residence wing by wing. Research improves farming, irrigation, medicine, navigation, engineering, trade, enchantment and metallurgy within the same fantasy world.

A sample chief start has ten people, three cottages, a hall, two of the residents on watch, food and a river. Residents sleep, commute, carry goods, use services and form households. Track food, clean water, shelter, safety, health, work, recreation, fairness and loyalty. Shortages cause illness, migration or unrest with warnings and remedies. Allow manual job assignment and automatic management.

Wood, stone, iron, food, gold and mana crystals travel through finite stores. Show inputs, outputs, wages, upkeep, delivery times and bottlenecks. Ore → smelter → smith → arms and armour. Fodder → stable → trained horse. Combine both with a trained recruit for cavalry. A conscript leaves a civilian job. Local prices respond to stocks, demand, trade and risk. Import missing resources, escort carts or open sea routes. Support fishing, farming, herding, forestry, mining, workshops, markets and ports.

| Magic | Civil use | Field use |
|---|---|---|
| Fire | Furnaces | Fireball |
| Water | Irrigation | Water prison |
| Earth | Masonry | Rampart |
| Wind | Mills and sails | Gust |
| Ice | Cold storage | Freeze |
| Light | Healing | Barrier |
| Nature | Crops | Entangle |
| Lightning | Arcane machinery | Chain lightning |

Magic consumes mana, time and sometimes reagents. Build academies, laboratories, enchanting workshops, mage towers, healing temples, ancient libraries and crystal mines. Keep mundane production viable.

## A world with a memory

Generate geography, borders, waterways, trade cities, pirates, bandits, travelling merchants, neutral settlements and independent courts from a seed. Example realms include mercantile Aetheria, forest Sylvaris, mountain Dungrath, martial Valtheron, hunting Lunareth, arcane Noctharis and ancient Drakoria. Vary rulers, populations, names, motives and locations across saves. AI realms trade, grow, quarrel and make peace with each other.

Neutral fishing, mining, farming, woodland, horse-breeding and artisan villages have leaders, needs, stores and trust. Rescue a village, earn trade access, connect a road, negotiate protection and invite a voluntary union. Exploitation can drive defection. Peaceful expansion must remain viable.

Track trust, grievances, interests and dated memories. Suggested relation bands run from −100 to +100. At −80 or lower war risk is high, −79 to −50 hostile, −49 to −20 tense, −19 to +19 neutral, +20 to +49 trading partners, +50 to +79 friends and +80 upward close allies. Treaties require agreement. War also depends on aims, supply, strength and allies. Show why attitudes changed.

Allow gifts, trade rights, aid, loans, tribute, defensive pacts, alliances, peace, dynastic marriage, espionage, sanctions and claims. During drought a neighbour might ask for grain. Donate, sell, overcharge, decline or negotiate port access. Deduct real stock on shipment. Remember delivery, betrayal and broken promises.

### War and weather

Standing forces draw wages and obey orders. Free adventurers choose contracts or volunteer. Scouts, patrols, reserves, supply carts, medics, engineers and retreat matter. Spears brace against horsemen, cavalry flank archers, archers punish exposed infantry and infantry overwhelm isolated spears. Support shield walls, wedges, loose ranks, ambush and elevation. Forests impede charges. Counter powerful mages through wards, exhaustion and positioning.

Drag palisades or masonry walls. Place gates, towers, parapet archers, moats, drawbridges and traps. Siege equipment includes ladders, rams, towers, catapults and trebuchets. Fire spreads through dry timber until contained. Blockade ports, interrupt supply, negotiate surrender, rescue captives and rebuild. Commanders gain experience and can be injured, captured or rescued. Morale responds to leadership and food.

Regional seasons bring rain, monsoon winds, mud, fog, storms, drought, floods or snow. Daylight affects visibility. Crop pests, outbreaks and fires create emergencies. Forecast danger and provide drainage, dams, granaries, clinics, fire crews, winter fuel and alternate routes. A warning should give the player a meaningful choice.

### Endless history

Births, ageing, succession, marriages and rival heirs create dynasties. Choose an heir, regent or successor. Losing a capital permits exile, refuge and recovery. A broken dynasty can yield a new ruler in the same world. Record founders, reigns, rescues, disasters, wars and fallen friends in a chronicle. New expeditions reveal distant lands. Splinter realms and growing villages create fresh politics. Long projects include canals, royal gardens, sea bridges, island cities, universities, great walls and palace complexes. Preserve hard-earned progress without a forced reset.

## Example connecting the systems

A landslide exposes a nesting ground. Ore deliveries stop and the smith raises prices. The village posts a rescue. Go yourself, hire a party, negotiate imports or secure the pass with soldiers. Rescue opens trade and trust. Delay risks a break and refugees. Resolve each consequence once, even if the player changes view or reloads. This is the design test for future content.
