// What a settlement is made of. Sizes are in tiles. Text lives in src/i18n under the same keys.
/** Furniture: footprint, and whether it blocks the way. */
export const FURNITURE = {
  bed: { w: 1, d: 2, solid: true }, table: { w: 1.3, d: .9, solid: true }, stool: { w: .5, d: .5 }, chest: { w: .9, d: .6, solid: true }, hearth: { w: 1.4, d: .7, solid: true },
  pillar: { w: 1, d: 1, solid: true }, crystal: { w: .9, d: .9, solid: true }, chest_open: { w: .9, d: .6, solid: true }, counter: { w: 3, d: .8, solid: true }, shelf: { w: 1.6, d: .6, solid: true }, barrel: { w: .7, d: .7, solid: true }, crate: { w: .8, d: .8, solid: true }, board: { w: 2, d: .4, solid: true }, slate: { w: 1.6, d: .3, solid: true }, anvil: { w: .9, d: .6, solid: true }, forge: { w: 2, d: 1.2, solid: true },
};
const beds = (n, x) => Array.from({ length: n }, (_, i) => ['bed', x + i * 1.2, .15]);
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
  shop: { size: [3, 3], room: [7, 5], door: 3.5, hours: [8, 18], till: 45, buys: 'all', stock: { bread: 6, potion_red: 3, shirt_linen: 2, dress_linen: 1, hood_leaf: 1, gloves_hide: 1, cloak_moss: 1, pack_canvas: 1, rod: 1, hoe: 1, hatchet: 1, seed_carrot: 8, seed_wheat: 8 },
    furniture: [['shelf', .3, .1], ['shelf', 5.1, .1], ['counter', 2, 1.8], ['barrel', .2, 4.1], ['crate', 6, 4]],
    spots: { counter: { at: [3.5, 1.25], dir: 'SW' }, help: { at: [5.8, 2.4], dir: 'SW' } } },
  smith: { size: [4, 3], room: [8, 6], door: 4, hours: [8, 18], till: 45, buys: 'metal', stock: { dagger: 1, buckler: 1, sword_rusty: 1, hammer: 1, apron_leather: 1, pick: 1, hatchet: 1 },
    furniture: [['forge', .3, .1], ['barrel', 2.5, .2], ['shelf', 5.2, .1], ['crate', 7, .2], ['anvil', 3.2, 1.8], ['anvil', 1, 3.8], ['barrel', 7.1, 5.1]],
    spots: { anvil: { at: [3.65, 1.4], dir: 'SW', act: 'work' }, anvil2: { at: [1.45, 4.75], dir: 'NE', act: 'work' } } },
  guild: { size: [5, 4], room: [13, 9], door: 6, hours: [7, 21], till: 150,
    furniture: [['shelf', .3, .1], ['counter', 1, 1.8], ['board', 4.3, .1], ['bed', 7, .15], ['bed', 8.2, .15], ['bed', 9.4, .15], ['bed', 10.6, .15], ['bed', 11.8, .15], ['table', 1.4, 5.4], ['table', 9.4, 5.4], ['stool', .85, 5.6], ['stool', 2.75, 5.6], ['stool', 8.85, 5.6], ['stool', 10.75, 5.6], ['barrel', .2, 8.1], ['crate', 12, 8]],
    spots: { desk: { at: [2.5, 1.25], dir: 'SW' }, hall: { at: [6.6, 3.6], dir: 'SW' }, read: { at: [5.3, 1.15], dir: 'NE' }, lean: { at: [12.2, 7], dir: 'NW' }, t0: seat(1.1, 5.85, 'SE'), t1: seat(3, 5.85, 'NW'), t2: seat(9.1, 5.85, 'SE'), t3: seat(11, 5.85, 'NW') } },
  academy: { size: [4, 3], room: [9, 7], door: 4.5, hours: [7, 20], till: 20,
    furniture: [['shelf', .3, .1], ['shelf', 2, .1], ['slate', 4.2, .1], ['bed', 6.6, .15], ['bed', 7.8, .15], ['table', 1.4, 3.4], ['table', 4.6, 3.4], ['stool', 1.8, 4.4], ['stool', 5, 4.4], ['barrel', .2, 6.1]],
    spots: { teach: { at: [4.6, 1.2], dir: 'SW' }, s0: seat(2.05, 4.65, 'NE'), s1: seat(5.25, 4.65, 'NE') } },
  // The ruler's own house, stage by stage (batch 08). Bed 0 is the ruler's; the numbers of the others stay valid as it grows.
  camp: { size: [3, 3], room: [7, 5], door: 3.5, hours: [6, 22], furniture: [...beds(4, .2), ['hearth', 5.4, .1], ['chest', .2, 3.7], ['barrel', 6.1, 4.1], ['table', 4.7, 2.3], ['stool', 4.15, 2.5]], spots: { desk: { at: [1.6, 3.3], dir: 'SW' }, t0: seat(4.4, 2.75, 'SE') } },
  hall: { size: [5, 4], room: [12, 8], door: 6, hours: [6, 22], furniture: [...beds(4, 6.8), ['hearth', .2, .1], ['counter', 2, 1.8], ['chest', 5.4, .1], ['table', 1.4, 4.9], ['table', 8.4, 4.9], ['stool', .85, 5.1], ['stool', 2.75, 5.1], ['stool', 7.85, 5.1], ['stool', 9.75, 5.1], ['barrel', .2, 7.1]], spots: { desk: { at: [3.5, 1.25], dir: 'SW' }, t0: seat(1.1, 5.35, 'SE'), t1: seat(3, 5.35, 'NW'), t2: seat(8.1, 5.35, 'SE'), t3: seat(10, 5.35, 'NW') } },
  keep: { size: [5, 5], room: [14, 9], door: 7, hours: [6, 22], furniture: [...beds(6, 6.6), ['hearth', .2, .1], ['counter', 2, 1.8], ['chest', 5.3, .1], ['pillar', 3.6, 4], ['pillar', 9.4, 4], ['table', 1.4, 5.9], ['table', 10.4, 5.9], ['stool', .85, 6.1], ['stool', 2.75, 6.1], ['stool', 9.85, 6.1], ['stool', 11.75, 6.1], ['shelf', 12.2, 3]], spots: { desk: { at: [3.5, 1.25], dir: 'SW' }, t0: seat(1.1, 6.35, 'SE'), t1: seat(3, 6.35, 'NW'), t2: seat(10.1, 6.35, 'SE'), t3: seat(12, 6.35, 'NW') } },
  palace: { size: [7, 6], room: [18, 11], door: 9, hours: [6, 22], furniture: [...beds(8, 8), ['hearth', .2, .1], ['counter', 3, 1.8], ['chest', 6.4, .1], ['shelf', 1.8, .1], ...[4.6, 12.4].flatMap(x => [['pillar', x, 4.2], ['pillar', x, 7.4]]), ['table', 1.4, 6.9], ['table', 14.4, 6.9], ['stool', .85, 7.1], ['stool', 2.75, 7.1], ['stool', 13.85, 7.1], ['stool', 15.75, 7.1]], spots: { desk: { at: [4.5, 1.25], dir: 'SW' }, t0: seat(1.1, 7.35, 'SE'), t1: seat(3, 7.35, 'NW'), t2: seat(14.1, 7.35, 'SE'), t3: seat(16, 7.35, 'NW') } },
};
/** Where buildings stand along the lane: row, side (-1 is down-left of the lane) and order. */
export const HAMLET = [['inn', 'inn', 0, -1], ['shop', 'shop', 0, 1], ['cottage_1', 'cottage', 1, -1], ['smith', 'smith', 1, 1], ['guild', 'guild', 2, -1], ['cottage_2', 'cottage', 2, 1], ['cottage_3', 'cottage', 2, 1], ['academy', 'academy', 1, 1]];
/** plan: [from hour, place, spot]. Places without a building: bank, field, garden, front and yard (of the guild), trail (the way out), lane. */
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
  { key: 'liora', level: 8, ancestry: 'demonkin', cls: 'mage', trait: 'curious', look: { body: 1, skin: 2, face: 2, eyes: 4, hair: 6, tint: 9 }, wear: ['shirt_linen', 0], home: 'inn', bed: 2, keeps: 'guild',
    plan: [[0, 'inn', 'bed2'], [6.3, 'inn', 't7'], [7, 'guild', 'desk'], [12.5, 'inn', 't7'], [13.5, 'guild', 'desk'], [18.5, 'inn', 't2'], [22, 'inn', 'bed2']] },
  // The guild and the academy (batch 05). age, tie: who they are close to or at odds with. ambition and the rest in the text files.
  { key: 'maelis', level: 26, age: 61, tie: ['rosa', 'friend'], ancestry: 'dragonkin', cls: 'guardian', trait: 'steady', look: { body: 1, skin: 2, face: 2, eyes: 5, hair: 4, tint: 6 }, wear: ['tunic_worn', 5], home: 'guild', bed: 0,
    plan: [[0, 'guild', 'bed0'], [6.4, 'guild', 'hall'], [12, 'guild', 't0'], [13, 'guild', 'hall'], [21.5, 'guild', 'bed0']] },
  { key: 'edric', level: 14, age: 44, tie: ['nessa', 'friend'], ancestry: 'half_elf', cls: 'mage', trait: 'curious', look: { body: 0, skin: 3, face: 3, eyes: 2, hair: 3, tint: 7 }, wear: ['shirt_linen', 4], home: 'academy', bed: 0, keeps: 'academy',
    plan: [[0, 'academy', 'bed0'], [6.5, 'academy', 'teach'], [19, 'inn', 't7'], [21, 'academy', 'bed0']] },
  { key: 'kael', level: 6, age: 23, tie: ['ivy', 'rival'], ancestry: 'human', cls: 'warrior', trait: 'brawny', look: { body: 0, skin: 4, face: 0, eyes: 0, hair: 4, tint: 0 }, wear: ['tunic_worn', 1], home: 'guild', bed: 1,
    plan: [[0, 'guild', 'bed1'], [7, 'guild', 't1'], [8.7, null, 'yard'], [13, 'guild', 't1'], [15, null, 'yard'], [18.5, 'guild', 't1'], [22, 'guild', 'bed1']] },
  { key: 'suri', level: 7, age: 118, tie: ['kael', 'friend'], ancestry: 'elf', cls: 'archer', trait: 'nimble', look: { body: 1, skin: 5, face: 1, eyes: 2, hair: 5, tint: 1 }, wear: ['shirt_linen', 2], home: 'guild', bed: 2,
    plan: [[0, 'guild', 'bed2'], [7.3, 'guild', 't2'], [9, null, 'trail'], [12.5, 'guild', 't2'], [14.5, null, 'trail'], [18, 'guild', 't2'], [22.3, 'guild', 'bed2']] },
  { key: 'bront', level: 11, age: 74, tie: ['borin', 'friend'], ancestry: 'dwarf', cls: 'guardian', trait: 'hardy', look: { body: 0, skin: 0, face: 5, eyes: 3, hair: 2, tint: 5 }, wear: ['apron_leather', 6], home: 'guild', bed: 3,
    plan: [[0, 'guild', 'bed3'], [6.8, 'guild', 't3'], [9, null, 'front'], [12.5, 'guild', 't3'], [15, null, 'front'], [19, 'guild', 't3'], [22, 'guild', 'bed3']] },
  { key: 'ivy', level: 10, age: 29, tie: ['kael', 'rival'], ancestry: 'beastkin', cls: 'rogue', trait: 'charming', look: { body: 1, skin: 1, face: 4, eyes: 1, hair: 7, tint: 5 }, wear: ['tunic_worn', 4], home: 'guild', bed: 4,
    plan: [[0, 'guild', 'bed4'], [8, 'guild', 'lean'], [11, null, 'lane'], [14, 'guild', 'lean'], [17, null, 'lane'], [20, 'guild', 'lean'], [23, 'guild', 'bed4']] },
];
export const RESIDENT = Object.fromEntries(RESIDENTS.map(r => [r.key, r]));
export const ROOM_PRICE = 3;
/** Paid work, once a day each. */
export const WORK = { deliver: { pay: 4, days: 2 }, clear: { pay: 6, need: 3, days: 3 }, shift: { pay: 5, hours: 3 } };
