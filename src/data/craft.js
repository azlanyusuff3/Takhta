// Gathering, making, growing and creatures that live with people. Times in seconds unless named otherwise. Text lives in src/i18n/craft.*.js.
/** What the land gives. tool: what must be in the pack. gives: [thing, chance, most]. */
export const NODES = { ore_rock: { tool: 'pick', secs: 3, gives: [['iron_ore', 1, 2], ['stone', .5, 1], ['shard', .06, 1]] }, herb: { secs: 1.4, gives: [['herb_red', 1, 2]] }, log: { tool: 'hatchet', secs: 2.6, gives: [['wood', 1, 3]] } };
export const CRYSTAL = { tool: 'pick', secs: 3, gives: [['shard', 1, 2]] };
export const FISH = [['carp', .62], ['trout', .32], ['moonfish', .06]], BITE = { from: 2, to: 6, window: 1.3 };
/** days: watered days until ripe; a dry day counts a third. */
export const CROPS = { carrot: { seed: 'seed_carrot', days: 2, n: 3 }, wheat: { seed: 'seed_wheat', days: 3, n: 4 } }, PLOTS = 12, FIELD = 46;
export const STATIONS = { forge: 'forge', hearth: 'hearth', shelf: 'lab', slate: 'rune' };
const R = (at, need, out, secs, more = {}) => ({ at, need, out, n: 1, secs, ...more });
export const RECIPES = {
  iron_bar: R('forge', { iron_ore: 2 }, 'iron_bar', 3), sword_iron: R('forge', { iron_bar: 3, wood: 1 }, 'sword_iron', 6), dagger_iron: R('forge', { iron_bar: 1, wood: 1 }, 'dagger_iron', 4), shield_iron: R('forge', { iron_bar: 2, wood: 2 }, 'shield_iron', 5), pick: R('forge', { iron_bar: 1, wood: 1 }, 'pick', 4), hatchet: R('forge', { iron_bar: 1, wood: 1 }, 'hatchet', 4), saddle: R('forge', { pelt: 3, iron_bar: 1 }, 'saddle', 5), bow_long: R('forge', { wood: 4, fang: 1 }, 'bow_long', 5),
  jerky: R('hearth', { pelt: 1, carp: 1 }, 'jerky', 3, { n: 3 }), fish_grilled: R('hearth', { carp: 1 }, 'fish_grilled', 3), stew: R('hearth', { carrot: 2, trout: 1 }, 'stew', 4), bread: R('hearth', { wheat: 2 }, 'bread', 3, { n: 3 }), feast: R('hearth', { moonfish: 1, bread: 1, herb_red: 1 }, 'feast', 5),
  potion_red: R('lab', { herb_red: 2, gel: 1 }, 'potion_red', 4), potion_blue: R('lab', { herb_red: 1, shard: 1 }, 'potion_blue', 4), tonic: R('lab', { herb_red: 2, moonfish: 1 }, 'tonic', 4), core_fire: R('lab', { shard: 3, fang: 1 }, 'core_fire', 6), core_frost: R('lab', { shard: 3, gel: 2 }, 'core_frost', 6), core_shadow: R('lab', { shard: 3, charm_bone: 1 }, 'core_shadow', 6),
};
/** Put on the weapon in hand, at the academy's slate. fx: what a bare attack leaves behind. */
export const RUNES = { ember: { need: { shard: 2, herb_red: 1 }, fx: { burn: 2 } }, rime: { need: { shard: 2, gel: 1 }, fx: { chill: 1.5 } }, venom: { need: { shard: 2, fang: 1 }, fx: { poison: 3 } } };
export const FINE = { base: .05, skill: .002, most: .25, talent: .2, power: 1.12, guard: 1 };

/** Families that can be tamed. foods: what wins them over, and by how much. forms: what each may grow into. Add a family here and it works everywhere. */
export const FAMILIES = {
  wolf: { foods: { jerky: 34, carp: 18, trout: 24 }, first: 'grey', young: 'cub', forms: {
    cub: { beast: 'wolf', size: .62, power: .5, next: ['grey'], need: { days: 3, trust: 40 } }, grey: { beast: 'wolf', size: 1, power: 1, next: ['dire'], need: { trust: 60, wins: 6 } }, dire: { beast: 'wolf_dire', size: 1.32, power: 1.35, ride: true, next: ['fire', 'frost', 'shadow'], need: { trust: 80, wins: 15 } },
    fire: { beast: 'wolf_fire', size: 1.38, power: 1.7, ride: true, core: 'core_fire' }, frost: { beast: 'wolf_frost', size: 1.38, power: 1.7, ride: true, core: 'core_frost' }, shadow: { beast: 'wolf_shadow', size: 1.38, power: 1.7, ride: true, core: 'core_shadow' } } },
  slime: { foods: { bread: 22, carrot: 34 }, first: 'grown', young: 'drop', forms: { drop: { beast: 'slime', size: .6, power: .5, next: ['grown'], need: { days: 2, trust: 30 } }, grown: { beast: 'slime', size: 1, power: 1, next: ['king'], need: { trust: 70, wins: 10 } }, king: { beast: 'slime', size: 1.55, power: 1.6, ride: true } } },
  bubbleback: { foods: { carp: 24, herb_red: 20 }, first: 'grown', young: 'hatchling', forms: { hatchling: { beast: 'bubbleback', size: .55, power: .5, next: ['grown'], need: { days: 3, trust: 30 } }, grown: { beast: 'bubbleback', size: 1, power: 1.1, next: ['elder'], need: { trust: 75, wins: 10 } }, elder: { beast: 'bubbleback', size: 1.5, power: 1.6, ride: true } } },
};
export const PETS = { most: 6, meal: 10, litter: 2, rest: .4, speed: 1.7, hunger: 3 };
