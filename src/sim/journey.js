// Which step of the story the player has reached. Whether a step is done follows from the world itself, so nothing can be missed by doing it early.
import { STEPS } from '../data/journey.js';
import { dungeonsOf } from '../world/dungeons.js';
import { hamletOf } from '../world/hamlet.js';
import { townOf } from '../world/town.js';
import { playerActor } from '../world/world.js';
import { dist } from '../core/math.js';
import { bandOf } from './bond.js';

const known = (w, who) => { const m = w.people[w.player.person], p = Object.values(w.people).find(q => q.who === who); return !!m.known[p?.id]; };
const DONE = {
  arrive: w => { const a = playerActor(w), h = hamletOf(w.seed); return Object.keys(w.people[w.player.person].known).length > 0 || a.x > h.x0 - 1 && a.x < h.x1 + 1 && a.y > h.y0 - 1 && a.y < h.y1 + 1; }, mira: w => known(w, 'mira'), fight: (w, p) => p.wins >= 3, guild: (w, p) => !!p.guild, job: (w, p) => (p.guild?.jobs || 0) > 0,
  roam: w => foundOnes(w) >= 3, friend: w => !!bandOf(w), cave: w => Object.keys(w.dungeons.dg0?.clear || {}).length > 0, bell: w => { const D = dungeonsOf(w.seed).find(d => d.key === 'dg0'); return !D || !!w.dungeons.dg0.clear[D.rooms - 1]; }, rank: (w, p) => p.rank !== 'F', land: (w, p) => !!townOf(w, p.id),
};
export const foundOnes = w => Object.values(w.finds).filter(f => f.seen !== undefined).length;
export const stepNow = w => STEPS[w.journey.n] || null;
export const stepDone = (w, s = stepNow(w)) => !!s && DONE[s.key](w, w.people[w.player.person]);
/** For old saves and special beginnings: what is behind them needs no telling. */
export function catchUp(w) { while (stepDone(w)) w.journey.n++; }
/** How far along, where that can be counted. */
export function stepCount(w) { const s = stepNow(w), p = w.people[w.player.person]; return s?.key === 'fight' ? [Math.min(3, p.wins), 3] : s?.key === 'roam' ? [Math.min(3, foundOnes(w)), 3] : null; }
