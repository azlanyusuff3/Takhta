// Dungeons, companions and what goes wrong with both. Text lives in src/i18n/dungeon.*.js.
/** far: tiles from the hamlet. rate: how much pressure a day without anybody going in; 0 never breaks out. folk: who lives there. */
export const DUNGEONS = [
  { key: 'dg0', far: 54, lv: 2, rooms: 3, rate: 11, folk: ['slime', 'sporecap', 'wolf'], boss: 'mossfang' }, { key: 'dg1', far: 104, lv: 7, rooms: 4, rate: 6, folk: ['ember_mite', 'goblin', 'slinger'], boss: 'ironjaw' },
  { key: 'dg2', far: 205, lv: 14, rooms: 5, rate: 0, folk: ['lantern_wisp', 'cloudray', 'mossfang'], boss: 'golem' }, { key: 'dg3', far: 330, lv: 24, rooms: 5, rate: 0, folk: ['ironjaw', 'lantern_wisp', 'ember_mite'], boss: 'thornhorn' },
];
export const WARN = [55, 80], REST_DAYS = 7, BREAK_DAYS = 3, REPAIR = 10;
export const LOOT = ['potion_red', 'gloves_hide', 'hood_leaf', 'buckler', 'boots_travel', 'cloak_teal', 'ring_brass', 'pack_canvas', 'potion_red'];
/** Who may come along. bond: how well they must know you first. stern: members of another party, harder to win over. */
export const COMPANIONS = { teo: { bond: 10, role: 'hunt' }, nessa: { bond: 10, role: 'aid' }, pip: { bond: 15, role: 'guard', member: true }, suri: { bond: 30, role: 'hunt' }, bront: { bond: 30, role: 'guard' }, kael: { bond: 35, role: 'hunt' }, ivy: { bond: 35, role: 'hunt' } };
export const ROLES = ['hunt', 'guard', 'aid'], RULES = [0, 25, 50], MOST = 3, LEAVE = 6;
export const BOND = { talk: 2, spar: 3, tale: 12, room: 1, boss: 6, help: 6, rescue: 12, fell: -5, lost: -10, quarrel: -4 };
