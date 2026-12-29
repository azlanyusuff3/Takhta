// Weapons, abilities, creatures, class paths and deeds. Times in seconds, distances in tiles. Text lives in src/i18n/combat.*.js.
/** What a bare attack does with each kind of grip. stat: the attribute behind it. */
export const WEAPONS = {
  fist: { type: 'strike', stat: 'agi', base: 4, reach: 1.15, arc: .3, sp: 4, wind: .15, rest: .25, pose: 'punch' }, sword: { type: 'strike', stat: 'str', base: 9, reach: 1.5, arc: .1, sp: 8, wind: .25, rest: .4, pose: 'swing' }, dagger: { type: 'strike', stat: 'agi', base: 6, reach: 1.25, arc: .4, sp: 5, wind: .15, rest: .2, pose: 'stab' },
  hammer: { type: 'strike', stat: 'str', base: 12, reach: 1.4, arc: .2, sp: 12, wind: .4, rest: .55, pose: 'swing' }, pole: { type: 'strike', stat: 'agi', base: 8, reach: 1.75, arc: 0, sp: 7, wind: .2, rest: .3, pose: 'swing' },
  staff: { type: 'shot', stat: 'mind', base: 7, range: 6.5, speed: 11, sp: 5, wind: .35, rest: .4, look: 'spark', pose: 'cast' }, bow: { type: 'shot', stat: 'agi', base: 9, range: 8, speed: 15, sp: 7, wind: .4, rest: .4, look: 'arrow', pose: 'draw' },
};
/** arc: lowest cosine still hit (1 straight ahead, -1 all round). fx: { state: seconds }, put on whoever is hit, or on friends for buffs. */
const S = (stat, mul, o) => ({ type: 'strike', stat, mul, reach: 1.6, arc: 0, wind: .25, rest: .4, pose: 'swing', ...o }), B = (stat, mul, o) => ({ type: 'shot', stat, mul, range: 7.5, speed: 12, wind: .35, rest: .35, pose: 'cast', look: 'spark', ...o }), Z = (stat, mul, o) => ({ type: 'zone', stat, mul, range: 6.5, r: 1.6, delay: .5, wind: .4, rest: .3, pose: 'cast', ...o }), N = (stat, mul, o) => ({ type: 'nova', stat, mul, r: 2.4, wind: .4, rest: .4, pose: 'cast', ...o }), G = o => ({ type: 'gift', r: 0, wind: .3, rest: .2, pose: 'cast', ...o }), C = (kind, n, o) => ({ type: 'call', kind, n, lasts: 20, wind: .6, rest: .3, pose: 'cast', ...o });
export const ABILITIES = {
  cleave: S('str', 1.35, { arc: -.3, reach: 1.8, sp: 18, cd: 4 }), rally: G({ sp: 20, cd: 18, r: 5, fx: { might: 8 } }), charge: { type: 'dash', stat: 'str', mul: 1.6, range: 5.5, sp: 24, cd: 8, wind: .2, rest: .25, run: .35, fx: { stun: 1 }, pose: 'swing' }, sevenfold: S('str', .62, { hits: 7, reach: 2.4, arc: -1, sp: 40, cd: 20 }),
  bash: S('str', 1, { fx: { stun: 1.3 }, sp: 16, cd: 6, pose: 'stab' }), wall: G({ sp: 18, cd: 14, fx: { guard: 5 } }), aegis: G({ mp: 18, cd: 18, r: 5, heal: 14, fx: { guard: 5 } }), sanctuary: N('vit', 1.8, { mp: 30, cd: 28, r: 3.4, heal: 26, look: 'light' }),
  volley: B('agi', .75, { n: 3, look: 'arrow', pose: 'draw', sp: 18, cd: 5 }), pin: B('agi', 1, { look: 'arrow', pose: 'draw', sp: 15, cd: 9, fx: { root: 2.5 } }), rain: Z('agi', .5, { ticks: 6, r: 2, sp: 26, cd: 14, pose: 'draw', look: 'arrow' }), spirit_arrow: B('agi', 2.8, { look: 'light', pose: 'draw', pierce: true, range: 11, speed: 18, sp: 20, mp: 14, cd: 14 }),
  fireball: B('mind', 1.5, { look: 'fire', blast: 1.4, fx: { burn: 3 }, mp: 12, cd: 4 }), frost: N('mind', .9, { mp: 14, cd: 9, look: 'ice', fx: { chill: 4 } }), chain: { type: 'chain', stat: 'mind', mul: 1.4, range: 7, jumps: 4, mp: 20, cd: 9, wind: .35, rest: .3, pose: 'cast' }, meteor: Z('mind', 3.4, { r: 2.8, delay: 1.1, mp: 38, cd: 24, look: 'fire', fx: { burn: 4 } }),
  mend: G({ mp: 12, cd: 5, heal: 26 }), light: B('will', 1.5, { look: 'light', mp: 9, cd: 4 }), barrier: G({ mp: 20, cd: 18, r: 5, fx: { guard: 6, regen: 8 } }), miracle: G({ mp: 40, cd: 45, r: 6, heal: 90, cleanse: true, fx: { regen: 8 } }),
  flurry: S('agi', .65, { hits: 3, reach: 1.4, sp: 16, cd: 4, pose: 'stab' }), vanish: G({ sp: 22, cd: 16, fx: { hidden: 5 } }), shadowstep: { type: 'blink', stat: 'agi', mul: 2.1, range: 6.5, sp: 26, cd: 9, wind: .15, rest: .3, pose: 'stab' }, shadows: N('agi', 1.5, { r: 3, sp: 34, cd: 20, look: 'dark', fx: { poison: 5 }, self: { hidden: 3 } }),
  calm: { type: 'bolt', range: 7, mp: 10, cd: 10, wind: .3, rest: .2, fx: { calm: 6 }, beasts: true, stat: 'will', mul: 0, pose: 'cast' }, howl: G({ mp: 14, cd: 18, r: 6, fx: { might: 8, haste: 8 } }), call_wolf: C('wolf', 1, { mp: 20, cd: 22, lasts: 30 }), breath: S('will', 2.2, { reach: 4.2, arc: .72, mp: 28, cd: 16, look: 'fire', fx: { burn: 5 }, pose: 'cast' }),
  wisp: C('wisp', 1, { mp: 14, cd: 14 }), siphon: B('mind', 1.1, { look: 'dark', mp: 4, cd: 6, drain: 10 }), warden: C('golem', 1, { mp: 26, cd: 28, lasts: 30 }), host: C('wisp', 3, { mp: 40, cd: 40, lasts: 24 }),
  acid: Z('mind', .8, { mp: 10, cd: 6, look: 'acid', fx: { poison: 5 } }), tonic: G({ mp: 10, cd: 12, heal: 12, fx: { regen: 7 } }), bomb: Z('mind', 2, { mp: 20, cd: 12, look: 'fire', fx: { stun: 1.2 } }), elixir: G({ mp: 32, cd: 40, r: 5, fx: { might: 10, haste: 10, guard: 5, regen: 10 } }),
  palm: S('agi', 1.4, { reach: 1.4, arc: .3, push: 1.6, sp: 14, cd: 4, pose: 'punch' }), focus: G({ sp: 0, cd: 14, spirit: 40, fx: { regen: 5 } }), hundred: S('agi', .5, { hits: 6, reach: 1.5, arc: .2, sp: 28, cd: 10, pose: 'punch' }), quake: N('str', 1.9, { r: 3.4, sp: 38, cd: 22, look: 'earth', fx: { stun: 1.6 }, pose: 'punch' }),
  hammerfall: Z('str', 1.4, { range: 2, r: 1.5, delay: .15, sp: 20, cd: 7, look: 'earth', fx: { stun: 1 }, pose: 'swing' }), temper: G({ sp: 20, cd: 18, fx: { might: 8, guard: 4 } }), anvil: Z('str', 2.6, { r: 2, delay: .7, sp: 32, cd: 16, look: 'earth', pose: 'swing' }), automaton: C('automaton', 1, { sp: 34, cd: 34, lasts: 30 }),
  dart: B('mind', 1, { mp: 6, cd: 3 }), ward: G({ mp: 10, cd: 16, fx: { guard: 4 } }),   // taught at the academy
  dragonbane: S('str', 3.2, { reach: 2.6, arc: .1, sp: 40, cd: 18, look: 'fire' }),
  // creatures
  hop: { type: 'nova', base: 5, r: 1.05, wind: .75, rest: .7, leap: 1.6, cd: 1.6, range: 1.7, pose: 'strike' }, lunge: { type: 'dash', base: 8, range: 2.8, wind: .6, rest: .6, run: .25, cd: 2.2, pose: 'strike' }, bite: { type: 'strike', base: 6, reach: 1.25, arc: .3, range: 1.1, wind: .4, rest: .45, cd: .9, pose: 'strike' },
  club: { type: 'strike', base: 9, reach: 1.7, arc: .3, range: 1.4, wind: .65, rest: .5, cd: 1.4, pose: 'swing' }, stone: { type: 'shot', base: 6, range: 6, speed: 8, wind: .7, rest: .5, cd: 2.4, look: 'stone', pose: 'punch' }, zap: { type: 'shot', base: 6, range: 5.5, speed: 11, wind: .35, rest: .5, cd: .8, look: 'spark', pose: 'strike' }, pound: { type: 'nova', base: 11, r: 1.6, wind: .6, rest: .6, cd: 2, range: 1.4, look: 'earth', pose: 'strike' },
};
/** sees: when it attacks on its own. drops: [kind, chance, most]. */
export const BEASTS = {
  slime: { hp: 24, speed: 1.35, r: .34, sees: 3.2, xp: 7, does: ['hop'], drops: [['gel', .6, 1], ['coins', .3, 2]] }, wolf: { hp: 34, speed: 3.1, r: .36, sees: 7, xp: 15, does: ['lunge', 'bite'], drops: [['pelt', .55, 1], ['fang', .35, 1]] },
  goblin: { hp: 42, speed: 2.25, r: .3, sees: 6, xp: 13, does: ['club'], drops: [['coins', .8, 5], ['charm_bone', .3, 1]] }, slinger: { hp: 28, speed: 2.2, r: .3, sees: 7, xp: 12, does: ['stone'], drops: [['coins', .8, 4], ['bread', .25, 1]] },
  wisp: { hp: 24, speed: 2.8, r: .2, sees: 7, xp: 0, does: ['zap'], drops: [] }, golem: { hp: 95, speed: 1.7, r: .42, sees: 6, xp: 0, does: ['pound'], drops: [] }, automaton: { hp: 80, speed: 2, r: .4, sees: 6, xp: 0, does: ['pound'], drops: [] },
};
/** Each class: entry, specialisation, mastery. Abilities open at the level given, or with the step. */
export const PATHS = {
  warrior: [[['cleave', 1], ['rally', 3]], 'charge', 'sevenfold'], guardian: [[['bash', 1], ['wall', 3]], 'aegis', 'sanctuary'], archer: [[['volley', 1], ['pin', 3]], 'rain', 'spirit_arrow'], mage: [[['fireball', 1], ['frost', 3]], 'chain', 'meteor'], healer: [[['mend', 1], ['light', 3]], 'barrier', 'miracle'], rogue: [[['flurry', 1], ['vanish', 3]], 'shadowstep', 'shadows'],
  tamer: [[['calm', 1], ['howl', 3]], 'call_wolf', 'breath'], summoner: [[['wisp', 1], ['siphon', 3]], 'warden', 'host'], alchemist: [[['acid', 1], ['tonic', 3]], 'bomb', 'elixir'], monk: [[['palm', 1], ['focus', 3]], 'hundred', 'quake'], blacksmith: [[['hammerfall', 1], ['temper', 3]], 'anvil', 'automaton'],
};
/** What each step asks: level, foes beaten and own abilities used. */
export const STEPS_UP = [null, { lv: 10, wins: 40, uses: 60 }, { lv: 25, wins: 200, uses: 400 }];
/** Deeds stay hidden until done. The last three belong to dragons and old blades; nothing in the world grants them yet. */
export const DEEDS = ['first_blood', 'close_call', 'untouched', 'pack_breaker', 'forest_guard', 'sparring', 'dragon_met', 'ancient_blade', 'blade_lore'];
export const HIDDEN = { dragonslayer: { deeds: ['dragon_met', 'ancient_blade', 'blade_lore'], ability: 'dragonbane' } };
export const EVOLVE = { uses: 40, most: 2, power: 1.25, haste: .8 };
export const USABLE = { potion_red: { heal: 45, cd: 8 }, bread: { heal: 8, cd: 2, calm: true } };
export const MAX_LEVEL = 50;
export const levelOf = xp => { let l = 1; while (l < MAX_LEVEL && xp >= 15 * l * (l + 1)) l++; return l; };
export const xpFor = l => 15 * l * (l - 1);
