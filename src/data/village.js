// What a settlement is made of. Sizes are in tiles. Text lives in src/i18n under the same keys.
/** Furniture: footprint, and whether it blocks the way. */
export const FURNITURE = {
  bed: { w: 1, d: 2, solid: true }, table: { w: 1.3, d: .9, solid: true }, stool: { w: .5, d: .5 }, chest: { w: .9, d: .6, solid: true }, hearth: { w: 1.4, d: .7, solid: true },
  counter: { w: 3, d: .8, solid: true }, shelf: { w: 1.6, d: .6, solid: true }, barrel: { w: .7, d: .7, solid: true }, crate: { w: .8, d: .8, solid: true }, anvil: { w: .9, d: .6, solid: true }, forge: { w: 2, d: 1.2, solid: true },
};
const seat = (x, y, dir) => ({ at: [x, y], dir, act: 'sit' });
/** size: footprint outside. room: inside, with its door in the lower left wall at x = door. spots: where people stand, sit or work.
 *  hours: open to visitors. stock: what is kept for sale, topped up in the morning. beds are counted in order. */
export const BUILDINGS = {
  cottage: { size: [3, 3], room: [6, 5], door: 3, hours: [7, 21], home: true,
    furniture: [['bed', .2, .15], ['bed', 1.45, .15], ['bed', 2.7, .15], ['hearth', 4.3, .1], ['table', 4, 2.9], ['stool', 3.45, 3.1], ['stool', 4.4, 3.9], ['chest', .15, 3.2], ['barrel', .2, 4.1]],
    spots: { table0: seat(3.7, 3.35, 'SE'), table1: seat(4.65, 4.15, 'NE'), hearth: { at: [5, 1.3], dir: 'NE' } } },
  inn: { size: [4, 3], room: [11, 8], door: 4, hours: [6, 23], bed: 3, till: 40, stock: { bread: 8 },
    furniture: [['hearth', .1, .1], ['counter', 1, 1.8], ['bed', 5, .15], ['bed', 6.2, .15], ['bed', 7.4, .15], ['bed', 8.6, .15], ['bed', 9.8, .15], ['table', 1.4, 4.6], ['table', 5.4, 4.6], ['table', 8.4, 4.6], ...[1.1, 3, 5.1, 7, 8.1, 10].map(x => ['stool', x - .25, 4.8]), ['stool', 1.8, 5.6], ['stool', 5.8, 5.6], ['barrel', .15, 3.3], ['barrel', 10.1, 7.1]],
    spots: { bar: { at: [2.5, 1.25], dir: 'SW' }, sweep: { at: [6.5, 6.8], dir: 'NW' }, t0: seat(1.1, 5.05, 'SE'), t1: seat(3, 5.05, 'NW'), t2: seat(5.1, 5.05, 'SE'), t3: seat(7, 5.05, 'NW'), t4: seat(8.1, 5.05, 'SE'), t5: seat(10, 5.05, 'NW'), t6: seat(2.05, 5.85, 'NE'), t7: seat(6.05, 5.85, 'NE') } },
  shop: { size: [3, 3], room: [7, 5], door: 3.5, hours: [8, 18], till: 45, buys: 'all', stock: { bread: 6, potion_red: 3, shirt_linen: 2, dress_linen: 1, hood_leaf: 1, gloves_hide: 1, cloak_moss: 1, pack_canvas: 1 },
    furniture: [['shelf', .3, .1], ['shelf', 5.1, .1], ['counter', 2, 1.8], ['barrel', .2, 4.1], ['crate', 6, 4]],
    spots: { counter: { at: [3.5, 1.25], dir: 'SW' }, help: { at: [5.8, 2.4], dir: 'SW' } } },
  smith: { size: [4, 3], room: [8, 6], door: 4, hours: [8, 18], till: 45, buys: 'metal', stock: { dagger: 1, buckler: 1, sword_rusty: 1, hammer: 1, apron_leather: 1 },
    furniture: [['forge', .3, .1], ['barrel', 2.5, .2], ['shelf', 5.2, .1], ['crate', 7, .2], ['anvil', 3.2, 1.8], ['anvil', 1, 3.8], ['barrel', 7.1, 5.1]],
    spots: { anvil: { at: [3.65, 1.4], dir: 'SW', act: 'work' }, anvil2: { at: [1.45, 4.75], dir: 'NE', act: 'work' } } },
  guild: { size: [5, 4], batch: 5 },
};
/** Where buildings stand along the lane: row, side (-1 is down-left of the lane) and order. */
export const HAMLET = [['inn', 'inn', 0, -1], ['shop', 'shop', 0, 1], ['cottage_1', 'cottage', 1, -1], ['smith', 'smith', 1, 1], ['guild', 'guild', 2, -1], ['cottage_2', 'cottage', 2, 1], ['cottage_3', 'cottage', 2, 1]];
/** plan: [from hour, place, spot]. Places without a building: bank, field, garden, front (of the guild). */
export const RESIDENTS = [
  { key: 'borin', level: 6, ancestry: 'dwarf', cls: 'blacksmith', trait: 'brawny', look: { body: 0, skin: 1, face: 2, eyes: 0, hair: 1, tint: 5 }, wear: ['apron_leather', 7], tool: 'hammer', home: 'cottage_1', bed: 0, keeps: 'smith', gives: 'shift',
    plan: [[0, 'cottage_1', 'bed0'], [5.6, 'cottage_1', 'table0'], [6.6, 'smith', 'anvil'], [12, 'inn', 't0'], [13.2, 'smith', 'anvil'], [18, 'inn', 't0'], [20.5, 'cottage_1', 'table0'], [21.5, 'cottage_1', 'bed0']] },
  { key: 'hilda', level: 3, ancestry: 'dwarf', cls: 'alchemist', trait: 'steady', look: { body: 1, skin: 0, face: 3, eyes: 1, hair: 5, tint: 3 }, wear: ['dress_linen', 2], home: 'cottage_1', bed: 1,
    plan: [[0, 'cottage_1', 'bed1'], [6, 'cottage_1', 'hearth'], [8.5, null, 'garden'], [12, 'cottage_1', 'table1'], [14, 'shop', 'help'], [18, 'inn', 't1'], [20, 'cottage_1', 'table1'], [21.5, 'cottage_1', 'bed1']] },
  { key: 'mira', level: 2, ancestry: 'human', cls: 'rogue', trait: 'charming', look: { body: 1, skin: 3, face: 1, eyes: 2, hair: 6, tint: 1 }, wear: ['dress_linen', 1], home: 'cottage_2', bed: 0, keeps: 'shop', gives: 'deliver',
    plan: [[0, 'cottage_2', 'bed0'], [5, 'cottage_2', 'table0'], [5.7, 'shop', 'counter'], [18, 'cottage_2', 'hearth'], [19, 'inn', 't3'], [20.7, 'cottage_2', 'table0'], [22, 'cottage_2', 'bed0']] },
  { key: 'teo', level: 4, ancestry: 'beastkin', cls: 'archer', trait: 'nimble', look: { body: 0, skin: 2, face: 4, eyes: 5, hair: 2, tint: 2 }, wear: ['shirt_linen', 5], home: 'cottage_2', bed: 1,
    plan: [[0, 'cottage_2', 'bed1'], [5.5, null, 'bank'], [11.5, 'inn', 't4'], [13, null, 'bank'], [17, 'cottage_2', 'table1'], [19, 'inn', 't5'], [21, 'cottage_2', 'bed1']] },
  { key: 'oswin', level: 5, ancestry: 'human', cls: 'tamer', trait: 'hardy', look: { body: 0, skin: 1, face: 5, eyes: 3, hair: 1, tint: 6 }, wear: ['shirt_linen', 3], home: 'cottage_3', bed: 0, gives: 'clear',
    plan: [[0, 'cottage_3', 'bed0'], [6, 'cottage_3', 'table0'], [7, null, 'field'], [12, 'cottage_3', 'table0'], [13.5, null, 'field'], [18, 'inn', 't6'], [20, 'cottage_3', 'bed0']] },
  { key: 'nessa', level: 7, ancestry: 'elf', cls: 'healer', trait: 'curious', look: { body: 1, skin: 0, face: 3, eyes: 4, hair: 4, tint: 7 }, wear: ['dress_linen', 4], home: 'cottage_3', bed: 1,
    plan: [[0, 'cottage_3', 'bed1'], [7, 'cottage_3', 'hearth'], [9, null, 'bank'], [12, 'cottage_3', 'table1'], [14, null, 'garden'], [18, 'cottage_3', 'hearth'], [21, 'cottage_3', 'bed1']] },
  { key: 'rosa', level: 5, ancestry: 'human', cls: 'monk', trait: 'charming', look: { body: 1, skin: 4, face: 1, eyes: 0, hair: 3, tint: 0 }, wear: ['dress_linen', 5], home: 'inn', bed: 0, keeps: 'inn',
    plan: [[0, 'inn', 'bed0'], [5.5, 'inn', 'bar'], [23.2, 'inn', 'bed0']] },
  { key: 'pip', level: 1, ancestry: 'half_elf', cls: 'guardian', trait: 'nimble', look: { body: 0, skin: 0, face: 1, eyes: 1, hair: 0, tint: 4 }, wear: ['shirt_linen', 0], home: 'inn', bed: 1,
    plan: [[0, 'inn', 'bed1'], [6.5, 'inn', 'sweep'], [10, null, 'field'], [11.5, 'inn', 'sweep'], [22.5, 'inn', 'bed1']] },
  { key: 'liora', level: 8, ancestry: 'demonkin', cls: 'mage', trait: 'curious', look: { body: 1, skin: 2, face: 2, eyes: 4, hair: 6, tint: 9 }, wear: ['shirt_linen', 0], home: 'inn', bed: 2,
    plan: [[0, 'inn', 'bed2'], [7, 'inn', 't7'], [8.5, null, 'front'], [12.5, 'inn', 't7'], [13.5, null, 'front'], [18.5, 'inn', 't2'], [22, 'inn', 'bed2']] },
];
export const RESIDENT = Object.fromEntries(RESIDENTS.map(r => [r.key, r]));
export const ROOM_PRICE = 3;
/** Paid work, once a day each. */
export const WORK = { deliver: { pay: 4, days: 2 }, clear: { pay: 6, need: 3, days: 3 }, shift: { pay: 5, hours: 3 } };
