// What can be found along the way. Parts use pictures the game already has. Text lives in src/i18n/wild.*.js.
/** share: how often, near (under 45 tiles) and further out. r: room it keeps free. guard: who defends it. */
export const FINDS = {
  cache: { near: 3, far: 2, r: 1.6, chest: true }, stone: { near: 2, far: 2, r: 1.8, read: true }, shrine: { near: 1.5, far: 1.2, r: 2.2, pray: true }, grove: { near: 2, far: 1.2, r: 3 }, vein: { near: .8, far: 1.6, r: 2.8 },
  stranger: { near: 2.4, far: 1.8, r: 1.8, folk: true }, pedlar: { near: .9, far: 1.2, r: 2.8, folk: true }, camp: { near: 1.2, far: 2.6, r: 3.4, chest: true, guard: true }, ruin: { near: .4, far: 2.2, r: 3.4, chest: true, read: true }, nest: { near: 0, far: 1.4, r: 3, chest: true, guard: true, boss: true },
};
export const CELL = 23, SHARE = .84, SEE = 8, CAMP_DAYS = 6, NAMES = 10;
/** Where things stand, from the middle. */
export const PARTS = {
  cache: [['chest', 0, 0], ['log', -1.1, .5], ['bramble', .9, -.6]], stone: [['pillar', 0, 0], ['rock_small', -1, .7], ['rock_small', 1.1, -.3]], shrine: [['crystal', 0, 0], ['pillar', -1.5, -.8], ['pillar', 1, -1.5]],
  grove: [['herb', 0, 0], ['herb', 1.2, .5], ['herb', -1.1, .8], ['herb', .3, -1.4], ['herb', -1.6, -.7], ['mushrooms', .8, 1.5], ['mushrooms', -.4, 1.8], ['oak_b', -2.4, -2.2]], vein: [['ore_rock', 0, 0], ['ore_rock', 1.5, .6], ['ore_rock', -1.3, 1], ['rock_large', .2, -1.6], ['ore_rock', -1.7, -.9]],
  stranger: [['log', .9, -.5]], pedlar: [['tent', -.4, -1.4], ['crate', 1.6, -.4], ['crate', 1.8, .6], ['barrel', -2.3, .4]], camp: [['tent', -1.2, -1.8], ['chest', 1.2, -1.3], ['crate', 2.3, -.6], ['barrel', -2.8, .3], ['log', .3, 1.1]],
  ruin: [['pillar', -2.2, -2.2], ['pillar', 2.2, -2.2], ['pillar', -2.2, 1.9], ['chest', .1, -1.9], ['rock_large', 2.3, 1.7], ['crystal', -1.2, -2.6]], nest: [['chest', 0, -1.7], ['rock_large', -1.8, -1.3], ['rock_large', 1.8, -1.1], ['ore_rock', 2.1, .5], ['crystal', -2.1, .3]],
};
/** People on the road and what they need. */
export const PLIGHTS = ['hungry', 'hurt', 'chased', 'bard'], FOODS = ['bread', 'carrot', 'jerky', 'fish_grilled', 'stew', 'feast'];
export const WARES = ['core_fire', 'core_frost', 'core_shadow', 'saddle', 'potion_blue', 'tonic', 'moonfish', 'shard', 'cloak_teal', 'boots_travel', 'bow_long', 'iron_bar'], MARKUP = 1.5;
export const LOOTS = [['potion_red', 'jerky', 'herb_red', 'seed_wheat', 'iron_ore', 'bread'], ['shard', 'iron_bar', 'potion_blue', 'ring_brass', 'hood_leaf', 'gloves_hide', 'fang'], ['dagger_iron', 'shield_iron', 'tonic', 'boots_travel', 'cloak_teal', 'saddle'], ['sword_iron', 'bow_long', 'core_fire', 'core_frost', 'core_shadow']];
export const LORE = 10, LORE_GOLD = 120;
