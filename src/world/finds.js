// Camps, ruins, caches, shrines and people by the road: where they are is a pure function of the seed. Only what happened to them is saved.
import { dist } from '../core/math.js';
import { hash } from '../core/rng.js';
import { CELL, FINDS, NAMES, PARTS, PLIGHTS, SHARE } from '../data/wild.js';
import { laneDistance, shore, spawnPoint } from './gen.js';
import { hamletOf } from './hamlet.js';
import { dungeonsOf } from './dungeons.js';
import { grounds } from './grounds.js';
import { firstLair, lairsNear } from './lairs.js';

const cache = new Map(); let of = null;
function inCell(seed, i, j) {
  if (of !== seed) { cache.clear(); of = seed; } const k = i + ',' + j; if (cache.has(k)) return cache.get(k); if (cache.size > 4000) cache.clear(); let r = null; const h = (n, m = 0) => hash(seed, i * 7 + m, j, 900 + n);
  if (h(1) < SHARE) for (let t = 0; t < 7 && !r; t++) {
    const x = Math.round((i + .12 + .76 * h(2, t)) * CELL) + .5, y = Math.round((j + .12 + .76 * h(3, t)) * CELL) + .5, H = hamletOf(seed), far = dist(x, y, H.cx, H.cy), out = Math.max(H.x0 - x, x - H.x1, H.y0 - y, y - H.y1), s = spawnPoint(seed), f = firstLair(seed), G = grounds(seed);
    if (out < 9 || dist(x, y, s.x, s.y) < 11 || dist(x, y, f.x, f.y) < 13) continue; let sum = 0, kind; const all = Object.entries(FINDS), w = F => far < 45 ? F.near : F.far; for (const [, F] of all) sum += w(F); let q = h(4) * sum; for (const [n, F] of all) { kind = n; if ((q -= w(F)) < 0) break; }
    const F = FINDS[kind], R = F.r + 1; if (laneDistance(seed, x, y) < R + .9 || [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].some(([u, v]) => shore(seed, x + u * R, y + v * R) < .9)) continue;
    if (dungeonsOf(seed).some(D => dist(x, y, D.x, D.y) < 13) || [G.embun, ...G.deeds].some(g => dist(x, y, g.x, g.y) < 24) || lairsNear(seed, x, y, 9).length) continue;
    const lv = Math.min(30, 1 + Math.floor(Math.max(0, far - 30) / 32)), plight = kind === 'stranger' ? PLIGHTS[Math.floor(h(6) * PLIGHTS.length)] : null; r = { id: 'w' + k, kind, x, y, lv, far, name: Math.floor(h(5) * NAMES), plight, h: n => h(20 + n), parts: PARTS[kind].map(([p, u, v], n) => ({ id: `f:${k}:${n}`, kind: p, x: x + u, y: y + v, find: 'w' + k })) };
  } cache.set(k, r); return r;
}
export function findsNear(seed, x, y, R) { const out = []; for (let j = Math.floor((y - R) / CELL); j <= Math.floor((y + R) / CELL); j++) for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) { const f = inCell(seed, i, j); if (f && dist(x, y, f.x, f.y) <= R) out.push(f); } return out; }
export const findOf = (seed, id) => { const m = /^w(-?\d+),(-?\d+)$/.exec(id); return m && inCell(seed, +m[1], +m[2]); };
/** Settled land has no room for them. */
export const stands = (w, f) => !Object.values(w.land || {}).some(L => dist(f.x, f.y, L.x, L.y) < L.r + 5) && !Object.values(w.plots || {}).some(p => dist(f.x, f.y, p.x, p.y) < 5);
export const stateOf = (w, f) => Object.hasOwn(w.finds || {}, f.id) ? w.finds[f.id] : null;
export const touch = (w, f) => w.finds[f.id] ||= {};
/** Who defends it, in the form battle.js knows dens. */
export function guardOf(w, f) {
  const F = FINDS[f.kind], s = stateOf(w, f); if (s?.won || !F.guard && f.plight !== 'chased') return null; if (F.boss) return { key: f.id, x: f.x, y: f.y + .6, kind: ['wolf_dire', 'mossfang', 'ironjaw', 'thornhorn', 'cloudray'][Math.floor(f.h(1) * 5)], n: 1, lv: f.lv + 1, boss: true };
  return { key: f.id, x: f.x, y: f.y + .8, kind: f.plight ? 'wolf' : 'goblin', n: f.plight ? 2 : 3 + Math.floor(f.h(1) * 2.2), lv: Math.max(1, f.lv) };
}
export const densNear = (w, x, y, R) => findsNear(w.seed, x, y, R).filter(f => stands(w, f)).map(f => guardOf(w, f)).filter(Boolean);
/** The last defender is gone. */
export function findWon(w, sim, L, key) { if (L.left > 0 || !findOf(w.seed, key)) return; const f = findOf(w.seed, key); touch(w, f).won = w.clock.tick; sim.news.push({ key: f.plight ? 'freed' : 'guardsGone' }); }
