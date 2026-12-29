// Every kind of thing. wear: the parts it adds to a figure. icon: its cell in the icon sheets.
export const SLOTS = ['head', 'torso', 'legs', 'hands', 'boots', 'back', 'pack', 'main', 'off', 'jewel'];
export const ITEMS = {
  sword_rusty: { slot: 'main', kg: 1.6, worth: 6, hold: 'sword' }, dagger: { slot: 'main', kg: .5, worth: 5, hold: 'dagger' },
  staff_ash: { slot: 'main', two: true, kg: 1.8, worth: 7, hold: 'staff' }, bow_short: { slot: 'main', two: true, kg: 1.1, worth: 9, hold: 'bow' },
  buckler: { slot: 'off', kg: 2.4, worth: 8, hold: 'buckler', guard: 4 },
  tunic_worn: { slot: 'torso', kg: 1.4, worth: 4, wear: 'tunic', guard: 1 }, trousers_patched: { slot: 'legs', kg: .8, worth: 3, wear: 'trousers' },
  shirt_linen: { slot: 'torso', kg: .6, worth: 5, wear: 'shirt' }, dress_linen: { slot: 'torso', kg: .9, worth: 7, wear: 'dress' }, apron_leather: { slot: 'torso', kg: 1.5, worth: 9, wear: 'apron', guard: 3 },
  hammer: { slot: 'main', kg: 1.4, worth: 6, hold: 'hammer' }, parcel: { kg: 1, worth: 0 },
  boots_worn: { slot: 'boots', kg: 1.2, worth: 3, wear: 'boots_worn' }, boots_travel: { slot: 'boots', kg: 1.5, worth: 11, wear: 'boots_travel', guard: 1 },
  cloak_moss: { slot: 'back', kg: 1.3, worth: 10, wear: 'cloak_moss' }, cloak_teal: { slot: 'back', kg: 1.2, worth: 14, wear: 'cloak_teal' },
  hood_leaf: { slot: 'head', kg: .3, worth: 5, wear: 'hood', guard: 1 }, gloves_hide: { slot: 'hands', kg: .3, worth: 4, wear: 'gloves', guard: 1 },
  pack_canvas: { slot: 'pack', kg: 1, worth: 9, room: 8, wear: 'pack' }, ring_brass: { slot: 'jewel', kg: 0, worth: 6 },
  gel: { kg: .2, worth: 2, stack: 20 }, pelt: { kg: .9, worth: 6, stack: 10 }, fang: { kg: .1, worth: 4, stack: 20 }, charm_bone: { kg: .1, worth: 5, stack: 20 },
  // tools live in the pack and are taken out when needed. power: how much harder a weapon hits.
  pick: { kg: 2, worth: 9, hold: 'pick' }, hatchet: { kg: 1.4, worth: 8, hold: 'hatchet' }, rod: { kg: .8, worth: 7, hold: 'rod' }, hoe: { kg: 1.5, worth: 7, hold: 'hoe' }, saddle: { kg: 3, worth: 26 },
  iron_ore: { kg: 1, worth: 3, stack: 20 }, iron_bar: { kg: 1, worth: 8, stack: 20 }, stone: { kg: 1, worth: 1, stack: 20 }, wood: { kg: .8, worth: 2, stack: 20 }, shard: { kg: .1, worth: 9, stack: 20 }, herb_red: { kg: .1, worth: 2, stack: 20 },
  seed_carrot: { kg: 0, worth: 1, stack: 30 }, seed_wheat: { kg: 0, worth: 1, stack: 30 }, carrot: { kg: .2, worth: 2, stack: 20 }, wheat: { kg: .1, worth: 1, stack: 30 }, carp: { kg: .5, worth: 3, stack: 10 }, trout: { kg: .5, worth: 5, stack: 10 }, moonfish: { kg: .4, worth: 18, stack: 10 },
  jerky: { kg: .1, worth: 3, stack: 20 }, fish_grilled: { kg: .4, worth: 5, stack: 10 }, stew: { kg: .5, worth: 10, stack: 10 }, feast: { kg: .6, worth: 24, stack: 10 }, potion_blue: { kg: .4, worth: 14, stack: 10 }, tonic: { kg: .4, worth: 24, stack: 10 }, core_fire: { kg: .3, worth: 34, stack: 5 }, core_frost: { kg: .3, worth: 34, stack: 5 }, core_shadow: { kg: .3, worth: 34, stack: 5 },
  sword_iron: { slot: 'main', kg: 1.8, worth: 32, hold: 'sword', power: 1.28 }, dagger_iron: { slot: 'main', kg: .6, worth: 16, hold: 'dagger', power: 1.25 }, bow_long: { slot: 'main', two: true, kg: 1.3, worth: 24, hold: 'bow', power: 1.25 }, shield_iron: { slot: 'off', kg: 3, worth: 26, hold: 'buckler', guard: 7 },
  potion_red: { kg: .4, worth: 12, stack: 10 }, bread: { kg: .3, worth: 1, stack: 10 }, coins: { kg: 0, worth: 1, stack: 1e9 },
};
/** Lying on the ground, not with a person or in a shop. */
export const onGround = i => i.at.x !== undefined;
export const ROOM = 12;   // spaces before a pack or talent
