// Handheld trial: painted sheets wanted from ChatGPT. source: art/nds/source/<id>.png. Every art pixel is a k by k block of the same colour in the source.
// Until a sheet is in SHEETS_READY (written by npm run nds:art) the game uses its own temporary pictures.
const walk = (who, status) => ({ size: [1024, 1536], k: 8, cell: [32, 48], cols: 4, rows: ['down', 'left', 'right', 'up'], frames: ['idle', 'stepLeft', 'pass', 'stepRight'], feet: [16, 45], who, status });
/** A sheet of 4 by 4 pictures. cells: what each one shows, row by row. In the game the unit itself is moved, so everybody stands on the feet line in every cell, also in the air. */
const acts = (who, kind, side, k, feet, cells) => ({ size: [1024, 1024], k, cell: [side, side], cols: 4, rows: Object.keys(cells), frames: [0, 1, 2, 3], cells, feet, who, kind, status: 'in game' });
const BLOB = { rest: ['idle1', 'idle2', 'hurt', 'calm'], leap: ['crouch', 'stretch', 'air', 'land'], shiver: ['shiver1', 'shiver2', 'lookBack', 'sink'] };
const MAN = { rest: ['idle1', 'idle2', 'guard', 'hurt'], attack: ['attack1', 'attack2', 'attack3', 'attack4'], skill: ['skill1', 'skill2', 'skill3', 'skill4'], end: ['weak', 'down', 'win1', 'win2'] };
/** One house, alone in the middle of its sheet, its lowest row on the feet line. box: width and height in art pixels; the picture must stay inside. */
const home = (who, ...box) => ({ size: [1536, 1024], k: 4, cell: [384, 256], cols: 1, rows: ['house'], frames: [who], feet: [192, 239], who, kind: 'house', box, colours: 90, status: 'requested' });
/** The colours that mean window glass: by day as they are, at night the game lights them. */
export const GLASS = { '#8ec7cc': '#ffd76e', '#d4eeea': '#fff3bd' };
export const SHEETS = {
  'N01-hero-walk': walk('kau', 'in game'),
  ...Object.fromEntries(['teo', 'liora', 'nessa', 'pip'].map(k => [`N02-${k}-walk`, walk(k, 'in game')])),
  ...Object.fromEntries(['maelis', 'rosa', 'mira', 'oswin', 'hilda', 'borin', 'bront', 'edric'].map(k => [`N03-${k}-walk`, walk(k, 'in game')])),
  'N04-hero-battle': acts('kau', 'battle', 64, 4, [24, 60], MAN),
  'N04-teo-battle': acts('teo', 'battle', 64, 4, [24, 60], MAN),
  'N05-slime-battle': acts('slime', 'battle', 64, 4, [32, 60], { ...BLOB, crush: ['rise', 'high', 'slam', 'recover'] }),
  'N05-anak-battle': acts('anak', 'battle', 32, 8, [16, 29], { ...BLOB, spit: ['inhale', 'puff', 'spit', 'settle'] }),
  'N05-slime-map': acts('slime', 'map', 32, 8, [16, 29], Object.fromEntries(['down', 'left', 'right', 'up'].map(d => [d, ['idle1', 'idle2', 'air', 'land']]))),
  'N06-house-inn': home('inn', 240, 168), 'N06-house-guild': home('guild', 272, 172), 'N06-house-shop': home('shop', 176, 146), 'N06-house-smith': home('smith', 208, 150), 'N06-house-cottage': home('cottage', 176, 144),
  'N06-big': { size: [1536, 1024], k: 4, cell: [128, 128], cols: 3, rows: ['one', 'two'], frames: [0, 1, 2], cells: { one: ['oak1', 'oak2', 'oak3'], two: ['oak4', 'well', 'cart'] }, feet: [64, 119], who: 'big', kind: 'things', min: 1500, colours: 90, status: 'requested' },
  'N06-props': { ...acts('props', 'things', 64, 4, [32, 60], { one: ['barrel', 'crate', 'sign', 'lamp'], two: ['bench', 'hay', 'rock1', 'rock2'], three: ['bush1', 'bush2', 'log', 'chest'], four: ['chestOpen', 'sacks', 'pot', 'bucket'] }), min: 120, colours: 110, status: 'requested' },
};
/** Pictures of the first game that are still in use here. Only these are loaded and kept for offline play. */
export const BORROWED = ['oak_a', 'oak_b', 'bramble', 'rock_large', 'rock_small', 'barrel', 'crate', 'log', 'chest', 'chest_open', 'icon/potion_red', 'icon/bread', 'icon/gel'];
