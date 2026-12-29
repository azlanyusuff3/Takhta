// Handheld trial: the places. Each map is drawn with a few brushes on a grid of letters, so nobody counts columns by hand.
/* . grass  , flowers  " tall grass  # tree  p path  q cobbles  ~ water  = planks  f fence  r rock  b bush  v field  s sign  l lamp  o barrel  c crate  h hay
   n bench  i roots  e earth crack   indoors: W wall  _ floor  R rug  T table  t stool  B bed  K counter  S shelf  H hearth  P plant  M way out  N notice board */
export const SOLID = new Set('#~frbsloch nieWTtBKSHPN'.replace(' ', ''));
const brush = (w, h, c) => { const g = Array.from({ length: h }, () => Array(w).fill(c)), M = { g, w, h, set: (x, y, c) => { if (g[y]?.[x] !== undefined) g[y][x] = c; return M; }, box: (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) M.set(i, j, c); return M; }, disc: (cx, cy, r, c, k = 1) => { for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (Math.hypot((i + .5 - cx) / k, j + .5 - cy) < r) M.set(i, j, c); return M; }, put: (c, ...l) => { for (const [x, y] of l) M.set(x, y, c); return M; }, rows: () => g.map(r => r.join('')) }; return M; };
/** Trees around the edge, thicker in places. */
const wood = (M, seed, keep = () => false) => { for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const d = Math.min(x, y, M.w - 1 - x, M.h - 1 - y), n = Math.abs(Math.sin(x * 12.9 + y * 78.2 + seed) * 43758.5) % 1; if (!keep(x, y) && (d < 2 || d === 2 && n < .42)) M.set(x, y, '#'); } return M; };

function seri() {
  const M = wood(brush(30, 28, '.'), 3, (x, y) => x > 22 || y > 24 && (x === 14 || x === 15));
  M.box(25, 0, 3, 28, '~').put('~', [24, 0], [24, 1], [24, 2], [24, 8], [24, 9], [24, 19], [24, 20], [24, 21], [28, 5], [28, 6], [28, 22], [28, 23]).box(28, 0, 2, 5, '#').box(28, 7, 2, 5, '#').box(29, 5, 1, 2, '#').box(28, 15, 2, 7, '#').box(29, 22, 1, 2, '#').box(28, 24, 2, 4, '#');
  M.disc(14.5, 12.5, 4.1, 'q').box(14, 16, 2, 12, 'p').box(18, 13, 7, 2, 'p').box(25, 13, 3, 2, '=').box(28, 13, 2, 2, 'p').box(7, 8, 1, 4, 'p').box(7, 11, 5, 2, 'p').box(18, 7, 1, 4, 'p').box(16, 9, 3, 1, 'p').box(6, 17, 1, 2, 'p').box(6, 18, 8, 1, 'p').box(20, 22, 1, 2, 'p').box(16, 23, 5, 1, 'p').box(5, 24, 1, 1, 'p').box(5, 25, 9, 1, 'p');
  M.put('s', [13, 25], [16, 8]).put('l', [10, 9], [19, 9], [10, 16], [19, 16], [13, 21]).put('n', [12, 9], [17, 15]).put('b', [3, 8], [11, 5], [12, 6], [13, 7], [22, 7], [9, 14], [21, 17], [10, 24], [22, 12]).put('o', [3, 7], [11, 7], [10, 17], [16, 21], [23, 22]).put('c', [3, 17], [23, 21], [22, 22]).put('h', [9, 21], [9, 22]);
  M.box(10, 20, 3, 4, 'v').put('f', [9, 19], [10, 19], [11, 19], [12, 19], [13, 19]).put(',', [4, 9], [5, 9], [9, 9], [9, 8], [20, 8], [21, 8], [22, 9], [3, 12], [4, 12], [3, 13], [21, 15], [22, 16], [17, 20], [16, 18], [12, 17], [8, 15], [19, 11], [20, 11], [3, 22], [12, 7]).put('"', [22, 18], [23, 18], [23, 17], [22, 10], [23, 10], [23, 11], [3, 14], [17, 25], [18, 25], [18, 24], [22, 24], [23, 25]).put('r', [23, 15], [23, 12], [23, 5]).put('#', [12, 4], [22, 2], [22, 3], [10, 14]);
  return M.rows();
}
function padang() {
  const M = wood(brush(28, 30, '.'), 9, (x, y) => y < 3 && (x === 13 || x === 14)); M.box(13, 0, 2, 7, 'p').box(10, 6, 5, 2, 'p').box(10, 7, 2, 6, 'p').box(10, 12, 8, 2, 'p').box(16, 13, 2, 7, 'p').box(13, 19, 5, 2, 'p').box(13, 20, 2, 8, 'p');
  M.disc(6, 15.5, 2.9, '~', 1.25).disc(20, 7, 2.8, '"', 1.3).disc(12, 16.5, 2.3, '"', 1.2).disc(21.5, 17, 2.4, '"').disc(8, 22.5, 2.6, '"', 1.4).disc(5, 7, 1.8, '"');
  M.put(',', [11, 4], [16, 4], [17, 4], [8, 8], [7, 9], [14, 10], [15, 10], [19, 11], [20, 12], [9, 18], [10, 19], [18, 21], [19, 22], [12, 24], [16, 24], [22, 13], [23, 12]).put('r', [9, 5], [16, 8], [18, 15], [19, 15], [11, 21], [22, 21], [4, 19], [9, 14]).put('b', [15, 3], [12, 3], [18, 9], [8, 11], [13, 14], [20, 19], [16, 21], [6, 20], [5, 24]).put('#', [17, 7], [8, 4], [7, 5], [23, 9], [14, 17], [22, 23], [3, 11], [4, 11], [5, 10], [9, 25], [10, 25], [16, 26], [17, 26], [11, 26], [12, 26], [19, 25], [4, 22], [3, 23], [3, 24], [6, 23], [6, 24], [6, 25], [5, 26], [4, 26]).put('s', [15, 5], [12, 23]);
  M.box(20, 21, 5, 5, '.').put('e', [22, 24], [23, 24]).put('i', [21, 23], [24, 23], [21, 25], [24, 25]).put('r', [20, 26], [25, 22]).box(13, 26, 2, 2, 'p').put('r', [13, 27], [14, 27]).put('#', [13, 28], [14, 28], [13, 29], [14, 29]); return M.rows();
}
export const MAPS = {
  seri: { name: 'Kampung Seri', back: 'desa', rows: seri(), sky: true,
    houses: [{ id: 'inn', x: 4, y: 4, w: 7, h: 4, door: 3, look: 'inn', to: 'inn' }, { id: 'guild', x: 14, y: 3, w: 8, h: 4, door: 4, look: 'guild', to: 'guild' }, { id: 'kedai', x: 4, y: 13, w: 5, h: 4, door: 2, look: 'shop', to: 'kedai' }, { id: 'bengkel', x: 17, y: 18, w: 6, h: 4, door: 3, look: 'smith', shut: 'shutSmith' }, { id: 'oswin', x: 3, y: 20, w: 5, h: 4, door: 2, look: 'cottage', shut: 'shutHome' }],
    props: [{ id: 'well', x: 14, y: 11, w: 2, h: 2, say: 'well' }], signs: { '13,25': 'signSouth', '16,8': 'signGuild' }, exits: [{ x: 14, y: 27, to: 'padang', tx: 13, ty: 1, dir: 'down' }, { x: 15, y: 27, to: 'padang', tx: 14, ty: 1, dir: 'down' }] },
  padang: { name: 'Padang Slime', back: 'padang', rows: padang(), sky: true, props: [{ id: 'cart', x: 18, y: 18, w: 3, h: 1, say: 'cart' }], signs: { '15,5': 'signField', '12,23': 'signForest' }, items: [{ id: 'hidden', x: 5, y: 25, k: 'ubat', n: 2 }], exits: [{ x: 13, y: 0, to: 'seri', tx: 14, ty: 26, dir: 'up' }, { x: 14, y: 0, to: 'seri', tx: 15, ty: 26, dir: 'up' }] },
  guild: { name: 'Guild Seri', in: 'seri', rows: ['WWWWWWWWWWW', 'WSSNN_SSHHW', 'W_________W', 'WKKKKK__t_W', 'W______tTTW', 'WP__RRR_t_W', 'Wo__RRR___W', 'WWWWWMWWWWW'] },
  inn: { name: 'Rumah Rosa', in: 'seri', rows: ['WWWWWWWWWWW', 'WHH_SSWB_BW', 'W_____W___W', 'WKKKK_____W', 'W_____WWWWW', 'WtTT_tTTt_W', 'W_________W', 'WWWWMWWWWWW'] },
  kedai: { name: 'Kedai Mira', in: 'seri', rows: ['WWWWWWWW', 'WSSSSSoW', 'W______W', 'WKKKK__W', 'W_____cW', 'WP_RR_cW', 'WWWMWWWW'] },
};
/** Where people are in the morning and evening (day) and after dark (night). in: another map. fixed: story needs them there. */
export const PEOPLE = {
  teo: { day: ['seri', 17, 10, 'left'], night: ['seri', 17, 10, 'left'], unless: 'teo' }, liora: { day: ['guild', 3, 2, 'down'], over: true }, maelis: { day: ['guild', 6, 2, 'down'] }, rosa: { day: ['inn', 2, 2, 'down'], over: true },
  nessa: { day: ['seri', 13, 13, 'right'], night: ['inn', 4, 5, 'down'] }, pip: { day: ['seri', 11, 13, 'right'], night: ['inn', 7, 2, 'down'], roam: 2 }, mira: { day: ['kedai', 2, 2, 'down'], over: true }, oswin: { day: ['seri', 13, 22, 'left'], night: ['seri', 6, 24, 'down'] }, hilda: { day: ['seri', 9, 10, 'down'], night: ['guild', 9, 3, 'left'] }, borin: { day: ['seri', 19, 23, 'down'], night: ['inn', 6, 6, 'left'] }, bront: { day: ['seri', 23, 13, 'left'], night: ['seri', 23, 13, 'left'] }, edric: { day: ['seri', 16, 16, 'up'], night: ['guild', 7, 5, 'right'] },
};
export const tile = (map, x, y) => MAPS[map].rows[y]?.[x] ?? '#';
export const houseAt = (map, x, y) => (MAPS[map].houses || []).find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
export const propAt = (map, x, y) => (MAPS[map].props || []).find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h);
export const doorOf = h => [h.x + h.door, h.y + h.h - 1];
/** The way through a tile: a door, a mat or the edge of a map. */
export function exitAt(map, x, y) { const M = MAPS[map], e = M.exits?.find(e => e.x === x && e.y === y); if (e) return e; if (M.in && tile(map, x, y) === 'M') { const h = MAPS[M.in].houses.find(h => h.to === map), [dx, dy] = doorOf(h); return { to: M.in, tx: dx, ty: dy + 1, dir: 'down' }; } const h = houseAt(map, x, y); if (h?.to && doorOf(h).join() === x + ',' + y) { const r = MAPS[h.to].rows, ty = r.length - 1; return { to: h.to, tx: r[ty].indexOf('M'), ty: ty - 1, dir: 'up' }; } return null; }
export const free = (map, x, y) => !!exitAt(map, x, y) || !SOLID.has(tile(map, x, y)) && !houseAt(map, x, y) && !propAt(map, x, y);
/** Shortest way over free ground, as directions. blocked(x, y): anything else in the way. Doors are only walked through at the end. */
export function way(map, from, to, blocked = () => false, near = false) { const K = (x, y) => y * 1000 + x, seen = new Map([[K(...from), null]]), todo = [from]; while (todo.length) { const [x, y] = todo.shift(); if (near ? Math.abs(x - to[0]) + Math.abs(y - to[1]) === 1 : x === to[0] && y === to[1]) { const l = []; for (let p = seen.get(K(x, y)); p; p = seen.get(K(p[0], p[1]))) l.unshift(p[2]); return l; } for (const [d, u, v] of [['down', 0, 1], ['up', 0, -1], ['left', -1, 0], ['right', 1, 0]]) { const a = x + u, b = y + v; if (seen.has(K(a, b)) || !free(map, a, b) || blocked(a, b) || exitAt(map, a, b) && !(a === to[0] && b === to[1])) continue; seen.set(K(a, b), [x, y, d]); todo.push([a, b]); } } return null; }
