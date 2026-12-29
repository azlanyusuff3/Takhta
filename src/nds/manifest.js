// Handheld trial: painted sheets wanted from ChatGPT. source: art/nds/source/<id>.png. Every art pixel is a k by k block of the same colour in the source.
// Until a sheet is in SHEETS_READY (written by npm run nds:art) the game uses its own temporary pictures.
const walk = (who, status) => ({ size: [1024, 1536], k: 8, cell: [32, 48], cols: 4, rows: ['down', 'left', 'right', 'up'], frames: ['idle', 'stepLeft', 'pass', 'stepRight'], feet: [16, 45], who, status });
/** A sheet of 4 by 4 pictures. cells: what each one shows, row by row. In the game the unit itself is moved, so everybody stands on the feet line in every cell, also in the air. */
const acts = (who, kind, side, k, feet, cells) => ({ size: [1024, 1024], k, cell: [side, side], cols: 4, rows: Object.keys(cells), frames: [0, 1, 2, 3], cells, feet, who, kind, status: 'requested' });
const BLOB = { rest: ['idle1', 'idle2', 'hurt', 'calm'], leap: ['crouch', 'stretch', 'air', 'land'], shiver: ['shiver1', 'shiver2', 'lookBack', 'sink'] };
const MAN = { rest: ['idle1', 'idle2', 'guard', 'hurt'], attack: ['attack1', 'attack2', 'attack3', 'attack4'], skill: ['skill1', 'skill2', 'skill3', 'skill4'], end: ['weak', 'down', 'win1', 'win2'] };
export const SHEETS = {
  'N01-hero-walk': walk('kau', 'in game'),
  ...Object.fromEntries(['teo', 'liora', 'nessa', 'pip'].map(k => [`N02-${k}-walk`, walk(k, 'in game')])),
  ...Object.fromEntries(['maelis', 'rosa', 'mira', 'oswin', 'hilda', 'borin', 'bront', 'edric'].map(k => [`N03-${k}-walk`, walk(k, 'in game')])),
  'N04-hero-battle': acts('kau', 'battle', 64, 4, [24, 60], MAN),
  'N04-teo-battle': acts('teo', 'battle', 64, 4, [24, 60], MAN),
  'N05-slime-battle': acts('slime', 'battle', 64, 4, [32, 60], { ...BLOB, crush: ['rise', 'high', 'slam', 'recover'] }),
  'N05-anak-battle': acts('anak', 'battle', 32, 8, [16, 29], { ...BLOB, spit: ['inhale', 'puff', 'spit', 'settle'] }),
  'N05-slime-map': acts('slime', 'map', 32, 8, [16, 29], Object.fromEntries(['down', 'left', 'right', 'up'].map(d => [d, ['idle1', 'idle2', 'air', 'land']]))),
};
