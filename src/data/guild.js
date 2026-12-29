// The guild: ranks, trials, titles, sponsors, parties and the small stories behind the work. Text lives in src/i18n/guild.*.js.
export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
/** Published criteria for each rank. rep: reputation, jobs: work finished, kinds: different sorts of work, lv: level, stage: class step. Level alone is never enough. */
export const RANK_UP = { E: { rep: 12, jobs: 4, kinds: 2, lv: 3, stage: 0 }, D: { rep: 45, jobs: 12, kinds: 3, lv: 8, stage: 0 }, C: { rep: 120, jobs: 25, kinds: 4, lv: 14, stage: 1 }, B: { rep: 280, jobs: 45, kinds: 4, lv: 22, stage: 1 }, A: { rep: 600, jobs: 70, kinds: 4, lv: 32, stage: 2 }, S: { rep: 1200, jobs: 100, kinds: 4, lv: 45, stage: 2 } };
/** Trials: waves of training constructs as [kind, level, how many]. secs: time for all of it. */
export const TRIALS = {
  E: { secs: 90, waves: [[['wisp', 1, 1]], [['golem', 2, 1]]] }, D: { secs: 100, waves: [[['wisp', 4, 2]], [['golem', 5, 1]]] }, C: { secs: 120, waves: [[['wisp', 9, 2], ['golem', 9, 1]], [['automaton', 11, 1]]] },
  B: { secs: 140, waves: [[['golem', 15, 2]], [['automaton', 17, 1], ['wisp', 16, 2]]] }, A: { secs: 160, waves: [[['wisp', 24, 3]], [['golem', 25, 2]], [['automaton', 28, 1]]] }, S: { secs: 200, waves: [[['wisp', 36, 3], ['golem', 36, 1]], [['automaton', 40, 2]], [['golem', 46, 1], ['automaton', 44, 1]]] },
};
export const REP = [4, 7, 12, 20, 35, 60, 100], PAY = [6, 14, 35, 80, 160, 320, 650], JOB_XP = [15, 35, 80, 160, 300, 500, 800], DAYS = [3, 3, 4, 5, 6, 7, 8];
export const HOLD = 3;   // jobs one person may hold at once
export const KINDS = ['hunt', 'scout', 'gather', 'clear', 'delve'];
/** Titles are earned by what is on record, and each does one small thing while worn. beast: a tenth more harm to these. charm: better prices. */
export const TITLES = { friend: { charm: .1 }, sweeper: { beast: ['slime'] }, wolfward: { beast: ['wolf', 'mossfang'] }, goblinbane: { beast: ['goblin', 'slinger'] }, scholar: { mp: 8 }, delver: { beast: ['ironjaw', 'thornhorn', 'golem'] }, first: {} };
export const NEED = { friend: 3, sweeper: 15, wolfward: 10, goblinbane: 15, scholar: 6, delver: 2 };
/** rep: what they ask before they offer. Whoever finishes nothing for SPONSOR_DAYS days loses them. */
export const SPONSORS = { mira: { rep: 15 }, borin: { rep: 15 }, edric: { rep: 15 } }, SPONSOR_DAYS = 5;
export const LESSON = { pay: 4, hours: 2, xp: 10, dart: 3, ward: 6 };
export const PARTIES = [{ key: 'wing', rank: 'E', members: ['kael', 'suri'], loyal: 70 }, { key: 'kettle', rank: 'D', members: ['bront', 'ivy'], loyal: 55 }];
/** What a delivery turns into: [shop, thing]. */
export const MAKES = { gel: ['shop', 'potion_red'], pelt: ['shop', 'cloak_moss'], fang: ['smith', 'dagger'] };
/** Stories of the residents, told job by job. gives: what changes in the village at the end. */
export const TALES = [
  { id: 'knee', giver: 'nessa', steps: [{ kind: 'gather', what: 'gel', n: 3, rank: 'F' }, { kind: 'clear', n: 4, rank: 'F' }] },
  { id: 'bench', giver: 'oswin', steps: [{ kind: 'clear', n: 4, rank: 'F' }, { kind: 'hunt', what: 'slime', rank: 'F' }] },
  { id: 'ring', giver: 'teo', steps: [{ kind: 'hunt', what: 'slime', rank: 'F' }, { kind: 'gather', what: 'fang', n: 2, rank: 'E' }] },
  { id: 'dream', giver: 'pip', gives: 'join', steps: [{ kind: 'scout', what: 'slime', rank: 'F' }, { kind: 'hunt', what: 'goblin', rank: 'E' }] },
  { id: 'map', giver: 'liora', steps: [{ kind: 'scout', what: 'slime', rank: 'F' }, { kind: 'scout', what: 'wolf', rank: 'E' }] },
  { id: 'class', giver: 'edric', steps: [{ kind: 'gather', what: 'gel', n: 2, rank: 'F' }] },
  { id: 'cloak', giver: 'hilda', gives: 'cloak', steps: [{ kind: 'gather', what: 'pelt', n: 2, rank: 'E' }] },
  { id: 'hammer', giver: 'borin', steps: [{ kind: 'scout', what: 'goblin', rank: 'E' }, { kind: 'hunt', what: 'goblin', rank: 'E' }] },
  { id: 'howl', giver: 'rosa', steps: [{ kind: 'hunt', what: 'wolf', rank: 'E' }] },
  { id: 'beads', giver: 'mira', steps: [{ kind: 'gather', what: 'charm_bone', n: 2, rank: 'E' }] },
  { id: 'oath', giver: 'maelis', steps: [{ kind: 'hunt', what: 'goblin', rank: 'D' }] },
];
export const TALE = Object.fromEntries(TALES.map(t => [t.id, t]));
/** Everyday work, each with who asks and why: one text per giver. */
export const ASKS = { hunt_slime: ['oswin', 'hilda'], hunt_wolf: ['teo', 'rosa'], hunt_goblin: ['mira', 'nessa'], hunt_sporecap: ['nessa'], hunt_bubbleback: ['teo'], hunt_mossfang: ['oswin'], hunt_cloudray: ['hilda'], hunt_ember_mite: ['borin'], hunt_lantern_wisp: ['pip'], scout: ['liora', 'teo'], gather_gel: ['nessa'], gather_pelt: ['hilda'], gather_fang: ['borin'], clear: ['oswin', 'pip'], hunt_far: ['maelis', 'liora'] };
export const FOES = ['slime', 'sporecap', 'bubbleback', 'wolf', 'mossfang', 'goblin', 'slinger', 'cloudray', 'ember_mite', 'lantern_wisp', 'thornhorn', 'ironjaw'], KNOW = { ways: 3, loot: 8 };   // the bestiary opens page by page
