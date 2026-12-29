// What a settlement of one's own is made of, and what it costs. Hours are builder-hours. Text lives in src/i18n/town.*.js.
export const SEATS = ['camp', 'hall', 'keep', 'palace'];
/** folk: how many people must live here first. gold: paid to masters from outside. */
export const WORKS = {
  cottage: { need: { wood: 8, stone: 4 }, hours: 16 }, smith: { need: { wood: 10, stone: 8, iron_bar: 2 }, hours: 26 }, shop: { need: { wood: 10, stone: 5 }, hours: 22 },
  hall: { need: { wood: 20, stone: 12 }, gold: 20, hours: 40, folk: 4 }, keep: { need: { wood: 30, stone: 40, iron_bar: 6 }, gold: 80, hours: 90, folk: 9 }, palace: { need: { wood: 60, stone: 70, iron_bar: 12 }, gold: 250, hours: 180, folk: 14 },
  span: { need: { wood: 8, stone: 2 }, hours: 12 },
};
export const PLACED = ['cottage', 'smith', 'shop'], ROAD = { tiles: 4, pace: 1.18, most: 40 };   // one stone lays four tiles
export const CLAIM = 18, SEAT_ROOM = [7, 6], STORE = 80;
/** Work people can be given. gives: what reaches the store each morning. keeps: the building it belongs to. */
export const JOBS = { idle: {}, builder: { tool: 'hammer' }, wood: { tool: 'hatchet', gives: { wood: 3 } }, stone: { tool: 'pick', gives: { stone: 3, iron_ore: 1 } }, farmer: { tool: 'hoe', gives: { wheat: 2, carrot: 1 } }, watch: {}, steward: {}, smith: { keeps: 'smith', tool: 'hammer' }, shop: { keeps: 'shop' } };
export const SMELT = 2;   // bars a smith makes from the store's ore each day
export const HELP = { secs: 2.4, hours: 2 }, TILL = 20, RULE_KEEP = [0, 10, 20, 40];
/** Ways to come by land. */
export const CLAIM_COST = { wood: 6 }, ASK_REP = 25, DEEDS = [{ key: 'deed_brook', far: 46, price: 70 }, { key: 'deed_meadow', far: 58, price: 55 }, { key: 'deed_wood', far: 74, price: 40 }], EMBUN = { key: 'embun', name: 'Embun', far: 92 };
/** A banner: two colours, how they divide it, and a sign. */
export const TINTS = ['#1f6f73', '#a5341f', '#2f3157', '#5b7d3a', '#d09428', '#6d4d78', '#f3e7cb', '#3a2c22'], DIVISIONS = 6, SIGNS = ['star', 'tree', 'tower', 'moon', 'sword', 'sun', 'wave', 'paw'];
export const NAMES = [['Arlo', 'Bram', 'Corin', 'Dain', 'Emeric', 'Finn', 'Garrick', 'Hale', 'Jory', 'Lorcan', 'Osric', 'Perrin', 'Roald', 'Tamsin', 'Wendel'], ['Alda', 'Brisa', 'Celia', 'Darla', 'Elspeth', 'Fenna', 'Greta', 'Imara', 'Junia', 'Lena', 'Odette', 'Petra', 'Runa', 'Sabra', 'Wynn']];
