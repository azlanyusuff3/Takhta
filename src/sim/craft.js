// Working with the hands: gathering, fishing, growing, making and marking weapons with runes.
// Work is a pose with an end. Nothing is taken when it begins; everything changes hands in the one step that ends it.
import { TPS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { BITE, CROPS, CRYSTAL, FIELD, FINE, FISH, NODES, PLOTS, RECIPES, RUNES, STATIONS } from '../data/craft.js';
import { ITEMS } from '../data/items.js';
import { FURNITURE } from '../data/village.js';
import { laneDistance, shore } from '../world/gen.js';
import { hamletGround, hamletOf } from '../world/hamlet.js';
import { editsFor } from '../world/land.js';
import { addItem, newId } from '../world/world.js';
import { danger, down } from './battle.js';
import { schedule } from './events.js';
import { finishOrder } from './movement.js';
import { regrowIn } from './nature.js';
import { wornBy } from './person.js';
import { workOn } from '../world/town.js';
import { HELP } from '../data/town.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), REACH = 1.6;
export const own = (w, person, kind) => Object.values(w.items).filter(i => i.at.person === person && !i.at.slot && i.kind === kind);
export const count = (w, person, kind) => own(w, person, kind).reduce((n, i) => n + i.n, 0);
export const hasAll = (w, person, need) => Object.entries(need).every(([k, n]) => count(w, person, k) >= n);
export function spend(w, person, need) { for (const [k, want] of Object.entries(need)) { let n = want; for (const i of own(w, person, k)) { const t = Math.min(n, i.n); i.n -= t; n -= t; if (!i.n) delete w.items[i.id]; if (!n) break; } } }
/** Into the pack if there is room, else at the feet. */
export function hand(w, sim, a, kind, n, more = {}) {
  const max = ITEMS[kind].stack || 1; while (n > 0) { const pile = max > 1 && own(w, a.person, kind).find(i => i.n < max), t = Math.min(n, pile ? max - pile.n : max); if (pile) pile.n += t; else { const s = sim.space(a.person), id = addItem(w, kind, s.used < s.room ? { person: a.person } : { x: a.x, y: a.y }, t); Object.assign(w.items[id], more); } n -= t; } sim.changed(a.person);
}
const skilled = (p, k) => { p.craft ||= {}; p.craft[k] = (p.craft[k] || 0) + 1; };
export function begin(w, sim, a, job, secs, tool) { finishOrder(w, a); delete sim.steer[a.id]; a.moving = false; a.foe = null; a.auto = false; a.pose = { act: 'work', x: a.x, y: a.y, from: w.clock.tick, until: w.clock.tick + Math.round(secs * TPS), job, ...(tool ? { tool } : {}) }; return yes(); }
export const idle = (w, a) => !a || down(a) ? 'busy' : a.pose?.job ? 'busy' : danger(w) ? 'in_fight' : a.riding ? 'riding' : '';
const yieldOf = (w, gives) => gives.flatMap(([k, c, most]) => roll(w, 'gather') < c ? [[k, 1 + Math.floor(roll(w, 'gather') * most)]] : []);

/** Which kind of work can be done at this spot of a room? Returns 'forge', 'hearth', 'lab', 'rune' or null. */
export function stationAt(sim, a) { const h = sim.land.inside(a.x, a.y); if (!h || h.cave) return null; let best = null, bd = 1.35; for (const [k, x, y] of h.kind.furniture) { const at = STATIONS[k]; if (!at || (at === 'lab' || at === 'rune') && h.place.kind !== 'academy') continue; const f = FURNITURE[k], dx = Math.max(x - (a.x - h.ox), 0, a.x - h.ox - x - f.w), dy = Math.max(y - (a.y - h.oy), 0, a.y - h.oy - y - f.d), d = Math.sqrt(dx * dx + dy * dy); if (d < bd) { bd = d; best = at; } } return best; }
export function crystalAt(sim, a) { const h = sim.land.inside(a.x, a.y); if (!h?.cave || sim.world.dungeons[h.key].mined?.[h.n]) return null; const f = h.kind.furniture.find(q => q[0] === 'crystal' && dist(a.x - h.ox, a.y - h.oy, q[1] + .45, q[2] + .45) < REACH); return f ? h : null; }
export const nodeAt = (sim, a) => { /* what your tools can work comes before what they cannot */ let best = null, bd = REACH * 2; for (const p of sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2)) if (NODES[p.kind] && !p.gone) { const t = NODES[p.kind].tool, d = dist(a.x, a.y, p.x, p.y), late = t && !own(sim.world, a.person, t).length ? REACH : 0; if (d < REACH && d + late < bd) { bd = d + late; best = p; } } return best; };
export const atWater = (sim, a) => { if (sim.land.inside(a.x, a.y)) return false; const s = shore(sim.world.seed, a.x, a.y); return s > 0 && s < 1.5; };
export const plotAt = (w, a, r = 1) => Object.values(w.plots).filter(p => dist(a.x, a.y, p.x, p.y) < r).sort((p, q) => dist(a.x, a.y, p.x, p.y) - dist(a.x, a.y, q.x, q.y))[0] || null;
export const ripe = p => !!p.crop && p.grown >= CROPS[p.crop].days;
export const biting = (w, a) => a.pose?.job?.k === 'fish' && w.clock.tick >= a.pose.job.bite && w.clock.tick < a.pose.job.bite + BITE.window * TPS;
/** How likely a piece of gear turns out fine. */
export const fineChance = p => Math.min(.6, FINE.base + Math.min(FINE.most, (p.craft?.forge || 0) * FINE.skill * 5) + (p.talent === 'crafting' ? FINE.talent : 0));

export const CRAFT = {
  gather(sim, { actor }) { const w = sim.world, a = w.actors[actor], why = idle(w, a); if (why) return no(why); const cave = crystalAt(sim, a), p = !cave && nodeAt(sim, a), N = cave ? CRYSTAL : p && NODES[p.kind]; if (!N) return no('nothing'); if (N.tool && !own(w, a.person, N.tool).length) return no('need_' + N.tool); return begin(w, sim, a, cave ? { k: 'mine', key: cave.key, n: cave.n } : { k: 'gather', prop: p.id, x: p.x, y: p.y, kind: p.kind }, N.secs, N.tool); },
  /** Cast, wait, and pull when it bites. The bite is decided when the line goes out. */
  fish(sim, { actor }) { const w = sim.world, a = w.actors[actor], why = idle(w, a); if (why) return no(why); if (!own(w, a.person, 'rod').length) return no('need_rod'); if (!atWater(sim, a)) return no('no_water'); const wait = BITE.from + roll(w, 'fish') * (BITE.to - BITE.from), r = begin(w, sim, a, { k: 'fish', bite: w.clock.tick + Math.round(wait * TPS) }, wait + BITE.window, 'rod'); return r; },
  reel(sim, { actor }) { const w = sim.world, a = w.actors[actor]; if (a?.pose?.job?.k !== 'fish') return no('nothing'); const got = biting(w, a); a.pose = null; if (!got) return no('too_soon'); let r = roll(w, 'fish'), kind = FISH[0][0]; for (const [k, c] of FISH) { kind = k; if ((r -= c) < 0) break; } skilled(w.people[a.person], 'fish'); hand(w, sim, a, kind, 1); return yes({ got: kind }); },
  till(sim, { actor }) {
    const w = sim.world, a = w.actors[actor], why = idle(w, a); if (why) return no(why); if (!own(w, a.person, 'hoe').length) return no('need_hoe'); if (sim.land.inside(a.x, a.y)) return no('indoors'); const x = Math.floor(a.x) + .5, y = Math.floor(a.y) + .5, h = hamletOf(w.seed); if (Object.keys(w.plots).length >= PLOTS) return no('enough_plots'); if (dist(x, y, h.cx, h.cy) > FIELD) return no('far_field');
    if (Object.values(w.plots).some(p => dist(x, y, p.x, p.y) < .9) || !sim.land.free(x, y, .45) || laneDistance(w.seed, x, y) < 1.6 || shore(w.seed, x, y) < 1 || hamletGround(w.seed, x, y) === 'none') return no('bad_soil'); return begin(w, sim, a, { k: 'till', x, y }, 1.6, 'hoe');
  },
  sow(sim, { actor, seed }) { const w = sim.world, a = w.actors[actor], p = a && plotAt(w, a, 1.2), crop = Object.keys(CROPS).find(k => CROPS[k].seed === seed && own(w, a.person, seed).length) || (!seed && Object.keys(CROPS).find(k => own(w, a.person, CROPS[k].seed).length)); if (!p || p.crop) return no('no_plot'); if (!crop) return no('no_seed'); spend(w, a.person, { [CROPS[crop].seed]: 1 }); Object.assign(p, { crop, grown: 0, wet: false }); sim.changed(a.person); return yes({ crop }); },
  water(sim, { actor }) { const w = sim.world, a = w.actors[actor], p = a && plotAt(w, a, 1.2); if (!p?.crop || p.wet) return no('nothing'); p.wet = true; return yes(); },
  harvest(sim, { actor }) { const w = sim.world, a = w.actors[actor], p = a && plotAt(w, a, 1.2); if (!p || !ripe(p)) return no('not_ripe'); const C = CROPS[p.crop], got = p.crop; Object.assign(p, { crop: null, grown: 0, wet: false }); skilled(w.people[a.person], 'farm'); hand(w, sim, a, got, C.n); if (roll(w, 'farm') < .7) hand(w, sim, a, C.seed, 1 + Math.floor(roll(w, 'farm') * 2)); return yes({ got }); },
  craft(sim, { actor, recipe }) { const w = sim.world, a = w.actors[actor], why = idle(w, a), R = Object.hasOwn(RECIPES, recipe) && RECIPES[recipe]; if (why) return no(why); if (!R || stationAt(sim, a) !== R.at) return no('no_station'); if (!hasAll(w, a.person, R.need)) return no('no_goods'); return begin(w, sim, a, { k: 'craft', recipe }, R.secs, R.at === 'forge' ? 'hammer' : undefined); },
  rune(sim, { actor, rune }) { const w = sim.world, a = w.actors[actor], why = idle(w, a), R = Object.hasOwn(RUNES, rune) && RUNES[rune]; if (why) return no(why); if (!R || stationAt(sim, a) !== 'rune') return no('no_station'); if (!wornBy(w, a.person).main) return no('no_weapon'); if (!hasAll(w, a.person, R.need)) return no('no_goods'); return begin(w, sim, a, { k: 'rune', rune, item: wornBy(w, a.person).main.id }, 5); },
};
/** The end of a piece of work. Everything is checked again, because things may have changed meanwhile. */
export function finishJob(w, sim, a, job) {
  const p = w.people[a.person], say = (key, more) => sim.news.push({ key, ...more });
  if (job.k === 'gather') { const q = sim.land.props(job.x - 1, job.y - 1, job.x + 1, job.y + 1).find(q => q.id === job.prop); if (!q || q.gone) return say('job_gone'); editsFor(w, q.x, q.y).gone[q.id] = schedule(w, regrowIn(w), 'regrow', { prop: q.id, x: q.x, y: q.y }); skilled(p, 'gather'); const got = yieldOf(w, NODES[q.kind].gives); for (const [k, n] of got) hand(w, sim, a, k, n); return say('got', { item: got[0][0], n: got[0][1] }); }
  if (job.k === 'mine') { const d = w.dungeons[job.key]; if (d.mined?.[job.n]) return; (d.mined ||= {})[job.n] = w.clock.tick; const [[k, n]] = yieldOf(w, CRYSTAL.gives); hand(w, sim, a, k, n); return say('got', { item: k, n }); }
  if (job.k === 'fish') return say('fish_gone');
  if (job.k === 'till') { if (Object.keys(w.plots).length >= PLOTS || Object.values(w.plots).some(q => dist(job.x, job.y, q.x, q.y) < .9)) return; const id = newId(w, 'g'); w.plots[id] = { id, x: job.x, y: job.y, crop: null, grown: 0, wet: false }; sim.land.survey(); return say('tilled'); }
  if (job.k === 'craft') { const R = RECIPES[job.recipe]; if (!hasAll(w, p.id, R.need)) return say('job_short'); spend(w, p.id, R.need); const fine = ITEMS[R.out].slot && roll(w, 'craft') < fineChance(p); skilled(p, R.at); p.xp += 3; hand(w, sim, a, R.out, R.n, fine ? { fine: true } : {}); return say(fine ? 'made_fine' : 'made', { item: R.out, n: R.n }); }
  if (job.k === 'labour') { workOn(w, sim, job.site, HELP.hours * (p.talent === 'authority' ? 1.5 : 1)); p.xp += 1; return; }
  if (job.k === 'rune') { const R = RUNES[job.rune], i = w.items[job.item]; if (!i || i.at.person !== p.id || !hasAll(w, p.id, R.need)) return say('job_short'); spend(w, p.id, R.need); i.rune = job.rune; skilled(p, 'rune'); sim.changed(p.id); return say('runed', { item: i.kind }); }
}
/** Every morning: crops grow, more if they were watered. */
export function grow(w) { for (const p of Object.values(w.plots)) if (p.crop) { p.grown = Math.min(9, p.grown + (p.wet ? 1 : 1 / 3)); p.wet = false; } }
