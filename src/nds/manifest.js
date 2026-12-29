// Handheld trial: painted sheets wanted from ChatGPT. source: art/nds/source/<id>.png. Every art pixel is a k by k block of the same colour in the source.
// Until a sheet is in SHEETS_READY (written by npm run nds:art) the game uses its own temporary pictures.
const walk = (who, status) => ({ size: [1024, 1536], k: 8, cell: [32, 48], cols: 4, rows: ['down', 'left', 'right', 'up'], frames: ['idle', 'stepLeft', 'pass', 'stepRight'], feet: [16, 45], who, status });
export const SHEETS = {
  'N01-hero-walk': walk('kau', 'in game'),
  ...Object.fromEntries(['teo', 'liora', 'nessa', 'pip'].map(k => [`N02-${k}-walk`, walk(k, 'requested')])),
  ...Object.fromEntries(['maelis', 'rosa', 'mira', 'oswin', 'hilda', 'borin', 'bront', 'edric'].map(k => [`N03-${k}-walk`, walk(k, 'requested')])),
};
