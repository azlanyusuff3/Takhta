// The map: one small picture of each place outdoors, and the marks on it. Where things are comes from maps.js and rules.js.
import { MAPS, houseAt, tile } from './maps.js';
import * as A from './art.js';
const K = 24, kept = new Map();
/** The whole place seen from above, K pixels to a tile. Hidden chests are left out on purpose. */
export function picture(map, soil) {
  const key = map + A.isFine(); if (kept.has(key)) return kept.get(key); const M = MAPS[map], w = M.rows[0].length, hh = M.rows.length, P = A.P, c = document.createElement('canvas'), g = c.getContext('2d'), l = []; c.width = w * K; c.height = hh * K; g.imageSmoothingQuality = 'high'; g.scale(K / P, K / P); g.drawImage(soil || A.soil(map), 0, 0);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const a = !houseAt(map, x, y) && !'~"'.includes(tile(map, x, y)) && A.thing(map, tile(map, x, y), x, y); if (a) l.push([y * P + 29, () => A.draw(g, a[0], x * P + 16 - a[1], y * P + 29 - a[2])]); }
  for (const o of M.houses || []) { const q = A.house(o, false); l.push([(o.y + o.h) * P - 6, () => A.draw(g, q.c, o.x * P - 8, (o.y + o.h) * P - q.H)]); } for (const p of M.props || []) { const q = p.id === 'well' ? A.well() : A.cart(); l.push([(p.y + p.h) * P - 12, () => A.draw(g, q, p.x * P + p.w * 16 - q.width / 2, (p.y + p.h) * P - 2 - q.height)]); }
  l.sort((a, b) => a[0] - b[0]); for (const [, f] of l) f(); kept.set(key, c); return c;
}
const TURN = { up: 0, right: 1, down: 2, left: 3 };
/** Draws the place on v, r pixels being the size of the player's mark. me: [x, y, dir], goal: [x, y], folk: [[x, y], ...]. */
export function paint(v, map, { me, goal, folk = [], r, soil }) {
  const p = picture(map, soil), g = v.getContext('2d'), k = v.width / MAPS[map].rows[0].length, at = ([x, y]) => [(x + .5) * k, (y + .5) * k], keep = (n, max, m) => Math.max(m, Math.min(max - m, n)); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, v.width, v.height); g.drawImage(p, 0, 0, v.width, v.height); g.lineJoin = 'round';
  for (const f of folk) { const [x, y] = at(f); g.beginPath(); g.arc(x, y, r * .42, 0, 7); g.fillStyle = '#fff8e2'; g.fill(); g.lineWidth = r * .22; g.strokeStyle = A.INK; g.stroke(); }
  const mark = (pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.lineWidth = r * .75; g.strokeStyle = A.INK; g.stroke(); g.lineWidth = r * .36; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = fill; g.fill(); };
  if (goal) { let [x, y] = at(goal); x = keep(x, v.width, r * 1.5); y = keep(y, v.height, r * 1.5); mark([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], '#ffc21f'); }
  if (me) { let [x, y] = at(me); x = keep(x, v.width, r * 1.4); y = keep(y, v.height, r * 1.4); const a = TURN[me[2]] * Math.PI / 2, q = (u, w) => [x + (u * Math.cos(a) - w * Math.sin(a)) * r, y + (u * Math.sin(a) + w * Math.cos(a)) * r]; mark([q(0, -1.1), q(.9, .9), q(0, .45), q(-.9, .9)], '#d8321f'); }
}
