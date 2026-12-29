// Creatures won over with food. A pet is a record that never changes its identity; its body comes and goes: on the road, at the pasture, or under a saddle.
import { DAY_TICKS, TPS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { levelOf } from '../data/combat.js';
import { FAMILIES, PETS } from '../data/craft.js';
import { outdoors } from '../world/hamlet.js';
import { ROOM_Y } from '../world/land.js';
import { newId, playerActor } from '../world/world.js';
import { danger, down, step } from './battle.js';
import { body, vitals } from './body.js';
import { count, spend } from './craft.js';
import { onFall } from './dungeon.js';
import { HANDLERS, schedule } from './events.js';
import { finishOrder } from './movement.js';
import { near } from './places.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), today = w => Math.floor(w.clock.tick / DAY_TICKS);
export const formOf = p => FAMILIES[p.family].forms[p.form];
export const familyOf = beast => Object.keys(FAMILIES).find(k => FAMILIES[k].forms[FAMILIES[k].first].beast === beast) || null;
export const withMe = w => Object.values(w.pets).find(p => p.place === 'with') || null;
export const pastureOf = (w, land) => { const [x, y] = outdoors(w.seed, 'pasture'); for (let r = 0; r < 8; r += .5) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [.7, .7]]) if (land.free(x + u * r, y + v * r, .4)) return [x + u * r, y + v * r]; return [x, y]; };
/** The food in the pack that this family likes best. */
export const treatFor = (w, person, family) => Object.entries(FAMILIES[family].foods).sort((a, b) => b[1] - a[1]).map(([k]) => k).find(k => count(w, person, k) > 0) || null;
/** The published way to the next form: [{ to, need, now, ok }]. */
export function growth(w, p) { const F = formOf(p), days = Math.floor((w.clock.tick - p.born) / DAY_TICKS), now = { days, trust: p.trust, wins: p.wins }; return (F.next || []).map(to => { const core = FAMILIES[p.family].forms[to].core, need = F.need; return { to, need, now, core, ok: Object.keys(need).every(k => now[k] >= need[k]) && (!core || count(w, w.player.person, core) > 0) }; }); }
const make = (w, family, form, more = {}) => { const id = newId(w, 'b'); return w.pets[id] = { id, family, form, name: '', trust: 30, wins: 0, xp: 0, born: w.clock.tick, fed: 0, place: 'pasture', actor: null, restUntil: 0, litterDay: 0, parents: [], ...more }; };
const petNear = (w, a, id) => { const p = Object.hasOwn(w.pets, id) && w.pets[id]; return p ? p : null; };
const atHand = (w, a, p) => a.riding === p.id || near(a, w.actors[p.actor], 2.6);
const bodyless = (w, sim, p) => { if (p.actor) { delete w.actors[p.actor]; delete sim.vital[p.actor]; } p.actor = null; };

export const PETS_DO = {
  /** Offers food to a wild creature. It holds still while it eats; enough good meals and it comes along. */
  tame(sim, { actor, beast }) {
    const w = sim.world, a = w.actors[actor], b = w.actors[beast], me = a && w.people[a.person], family = b?.beast && !b.owner && !b.boss && b.lair !== 'trial' && familyOf(b.beast); if (!family) return no('not_tame'); if (!near(a, b, 2.4)) return no('far'); if (a.cd.offer > w.clock.tick) return no('cooling'); if (Object.keys(w.pets).length >= PETS.most) return no('enough_pets'); const food = treatFor(w, me.id, family); if (!food) return no('no_treat');
    spend(w, me.id, { [food]: 1 }); sim.changed(me.id); a.cd.offer = w.clock.tick + 2 * TPS; b.fx.calm = { until: w.clock.tick + 7 * TPS }; b.foe = null; b.move = null; if (a.foe === b.id) { a.foe = null; a.auto = false; } b.liking = (b.liking || 0) + Math.round(FAMILIES[family].foods[food] * (me.talent === 'whisperer' ? 1.6 : 1) * (me.cls === 'tamer' ? 1.35 : 1) * (.85 + .3 * roll(w, 'tame'))); sim.sparks.push({ t: 'ring', x: b.x, y: b.y, r: .8, look: 'light' }); if (b.liking < 100) return yes({ liking: b.liking });
    const L = w.lairs[b.lair]; if (L) { L.out = L.out.filter(i => i !== b.id); L.left--; if (L.left < 1) L.back = w.clock.tick + DAY_TICKS; for (const q of Object.values(w.quests)) if (q.kind === 'hunt' && q.lair === b.lair) { q.hit[me.id] = (q.hit[me.id] || 0) + 1; if (L.left < 1) q.over = true; } onFall(w, sim, b, L); } delete w.actors[b.id]; delete sim.vital[b.id];
    const old = withMe(w); if (old) { old.place = 'pasture'; bodyless(w, sim, old); if (a.riding === old.id) a.riding = null; } const p = make(w, family, FAMILIES[family].first, { place: 'with', fed: today(w), xp: 15 * b.lv * (b.lv - 1) }); appear(w, sim, p, b.x, b.y); sim.news.push({ key: 'tamed', family }); return yes({ pet: p.id, tamed: true });
  },
  feed(sim, { actor, pet }) { const w = sim.world, a = w.actors[actor], p = a && petNear(w, a, pet); if (!p) return no('nothing'); if (!atHand(w, a, p)) return no('far'); if (p.fed === today(w)) return no('is_full'); const food = treatFor(w, a.person, p.family); if (!food) return no('no_treat'); spend(w, a.person, { [food]: 1 }); sim.changed(a.person); p.fed = today(w); p.trust = Math.min(100, p.trust + PETS.meal + (w.people[a.person].talent === 'whisperer' ? 4 : 0)); return yes({ trust: p.trust }); },
  call(sim, { pet, name }) { const p = petNear(sim.world, null, pet); if (!p) return no('nothing'); p.name = String(name).trim().slice(0, 16); return yes(); },
  /** place: 'with' or 'pasture'. One walks with you; the others wait at Oswin's pasture. */
  stable(sim, { actor, pet, place }) {
    const w = sim.world, a = w.actors[actor], p = a && petNear(w, a, pet); if (!p || !['with', 'pasture'].includes(place)) return no('nothing'); const [x, y] = pastureOf(w, sim.land); if (dist(a.x, a.y, x, y) > 12) return no('far_pasture'); if (p.restUntil > w.clock.tick && place === 'with') return no('pet_rest'); if (p.nursing > w.clock.tick) return no('pet_nursing');
    if (place === 'with') { const old = withMe(w); if (old && old !== p) { old.place = 'pasture'; if (a.riding === old.id) a.riding = null; bodyless(w, sim, old); } } if (a.riding === p.id) a.riding = null; p.place = place; bodyless(w, sim, p); return yes();
  },
  ride(sim, { actor }) { const w = sim.world, a = w.actors[actor], p = withMe(w); if (!a) return no('no_actor'); if (a.riding) { a.riding = null; return yes(); } if (!p || p.restUntil > w.clock.tick || !p.actor) return no('no_mount'); if (!formOf(p).ride) return no('too_small'); if (!count(w, a.person, 'saddle')) return no('need_saddle'); if (p.trust < 50) return no('no_trust'); if (sim.land.inside(a.x, a.y)) return no('outside'); if (danger(w)) return no('in_fight'); if (!near(a, w.actors[p.actor], 3)) return no('far'); a.riding = p.id; a.pose = null; bodyless(w, sim, p); return yes(); },
  /** One step up. The last step is taken once, in one direction, and there is no way back. */
  evolve(sim, { actor, pet, to }) { const w = sim.world, a = w.actors[actor], p = a && petNear(w, a, pet), g = p && growth(w, p).find(q => q.to === to); if (!g) return no('no_growth'); if (!g.ok) return no('not_ready'); if (a.riding !== p.id && !atHand(w, a, p)) return no('far'); if (g.core) { spend(w, a.person, { [g.core]: 1 }); sim.changed(a.person); } p.form = to; const b = w.actors[p.actor]; if (b) { const { x, y } = b; bodyless(w, sim, p); appear(w, sim, p, x, y); } sim.news.push({ key: 'evolved', form: p.family + '_' + to }); return yes({ form: to }); },
  breed(sim, { actor, pets }) {
    const w = sim.world, a = w.actors[actor], [p, q] = (pets || []).map(id => petNear(w, a, id)); if (!p || !q || p === q) return no('nothing'); const [x, y] = pastureOf(w, sim.land); if (dist(a.x, a.y, x, y) > 12) return no('far_pasture'); if (p.family !== q.family) return no('not_kin'); if ([p, q].some(o => o.place !== 'pasture' || o.form === FAMILIES[o.family].young || o.trust < 60)) return no('not_ready'); if ([p, q].some(o => o.nursing > w.clock.tick)) return no('pet_nursing'); if (Object.keys(w.pets).length >= PETS.most) return no('enough_pets');
    for (const o of [p, q]) o.nursing = w.clock.tick + PETS.litter * DAY_TICKS + 1; schedule(w, PETS.litter * DAY_TICKS, 'litter', { a: p.id, b: q.id }); return yes();
  },
  /** Beast Fusion: two of one family become one. The first keeps its name and gains the other's strength; the other is gone for good. */
  fuse(sim, { actor, pets }) { const w = sim.world, a = w.actors[actor], [p, q] = (pets || []).map(id => petNear(w, a, id)); if (w.people[a.person].talent !== 'fusion') return no('unknown_skill'); if (!p || !q || p === q || p.family !== q.family) return no('not_kin'); if ([p, q].some(o => o.place !== 'pasture' || o.trust < 60 || o.nursing > w.clock.tick)) return no('not_ready'); p.xp += q.xp + 60; p.wins += q.wins; p.trust = Math.floor((p.trust + q.trust) / 2); bodyless(w, sim, q); bodyless(w, sim, p); delete w.pets[q.id]; return yes(); },
  release(sim, { pet }) { const w = sim.world, p = petNear(w, null, pet); if (!p) return no('nothing'); if (p.nursing > w.clock.tick) return no('pet_nursing'); const a = playerActor(w); if (a.riding === p.id) a.riding = null; bodyless(w, sim, p); delete w.pets[p.id]; return yes(); },
};
function appear(w, sim, p, x, y) {
  const F = formOf(p); let at = [x, y]; for (const [u, v] of [[0, 0], [1.1, 0], [0, 1.1], [-1.1, 0], [0, -1.1], [1.6, 1.6]]) if (sim.land.free(x + u, y + v, .3)) { at = [x + u, y + v]; break; }
  const id = newId(w, 'a'), b = w.actors[id] = body(at[0], at[1], { id, beast: F.beast, lv: levelOf(p.xp), owner: w.player.person, pet: p.id, size: F.size, might: F.power, tally: {} }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; p.actor = id;
}
/** Keeps every pet's body where the pet is. */
export function pets(w, sim) {
  const now = w.clock.tick, me = playerActor(w); if (me.riding && (sim.land.inside(me.x, me.y) || down(me) || !w.pets[me.riding])) me.riding = null; if (now % 10) return; let i = 0; for (const p of Object.values(w.pets)) {
    const b = w.actors[p.actor]; if (p.actor && !b) p.actor = null; if (p.place === 'with') { if (me.riding === p.id) { if (b) bodyless(w, sim, p); continue; } if (p.restUntil > now) continue; const h = sim.land.inside(me.x, me.y); if (h && !h.cave) continue; if (!p.actor) { appear(w, sim, p, me.x + .8, me.y + .8); continue; } if (Math.abs(b.x - me.x) + Math.abs(b.y - me.y) > 18) { finishOrder(w, b); Object.assign(b, { x: me.x, y: me.y, foe: null, move: null, via: null }); for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (sim.land.free(me.x + u, me.y + v, .3)) { b.x = me.x + u; b.y = me.y + v; break; } } if (now - b.hurt > 6 * TPS) b.hp = Math.min(vitals(w, sim, b).hp, b.hp + 1); }
    else if (!p.actor) { const [x, y] = pastureOf(w, sim.land); appear(w, sim, p, x + (i % 3 - 1) * 1.4, y + Math.floor(i / 3) * 1.4); } i++;
  }
}
/** What a pet does when nobody is to be fought. True if it is taken care of. */
export function ramble(w, sim, a, speed) {
  const p = w.pets[a.pet]; if (!p) return false; if (p.place === 'pasture') { const [x, y] = pastureOf(w, sim.land); a.foe = null; const t = Math.floor(w.clock.tick / 80) * 7 + +a.id.slice(1) * 5; if (dist(a.x, a.y, x, y) > 3.2) step(w, sim, a, x, y, speed * .4); else if (t % 4 === 0) { const [u, v] = [[2, 0], [0, 2], [-2, 0], [0, -2]][t % 16 >> 2]; step(w, sim, a, x + u, y + v, speed * .3); } else { a.moving = false; a.step = 0; } return true; } return false;
}
/** A pet that falls is not lost: it limps home and rests. */
export function petFell(w, sim, a) { const p = w.pets[a.pet]; if (!p) return; p.actor = null; p.restUntil = w.clock.tick + Math.round(PETS.rest * DAY_TICKS); p.trust = Math.max(0, p.trust - 3); sim.news.push({ key: 'pet_down', pet: p.id }); }
/** Shares a victory of the player's side with the pet at their side. */
export function petLearns(w, sim, xp) { const p = withMe(w); if (!p?.actor) return; const was = levelOf(p.xp); p.xp += xp; p.wins++; if (levelOf(p.xp) > was) { const b = w.actors[p.actor]; if (b) { b.lv = levelOf(p.xp); delete sim.vital[b.id]; b.hp = vitals(w, sim, b).hp; } } }
export const petName = (p, t) => p.name || t('pf_' + p.family + '_' + p.form);
HANDLERS.litter = (w, { a, b }, sim) => { const p = w.pets[a], q = w.pets[b]; if (!p || !q || Object.keys(w.pets).length >= PETS.most) return; make(w, p.family, FAMILIES[p.family].young, { parents: [a, b], trust: 45 }); sim.news.push({ key: 'litter', family: p.family }); };
/** Every morning: whoever travels and was not fed trusts a little less. At the pasture Oswin sees to them. */
export function petsMorning(w) { const d = today(w); for (const p of Object.values(w.pets)) { if (p.place === 'pasture') { p.fed = d - 1; continue; } if (p.fed < d - 1) p.trust = Math.max(0, p.trust - PETS.hunger); } }
