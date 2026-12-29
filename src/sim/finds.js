// What happens at the things found along the way, and the steps of the story. Everything is given once, in the step that marks it.
import { DAY_TICKS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { CAMP_DAYS, FINDS, FOODS, LOOTS, LORE, LORE_GOLD, MARKUP, SEE, WARES } from '../data/wild.js';
import { ANCESTRIES, CLASSES, DEFAULT_LOOK, LOOK, TRAITS } from '../data/people.js';
import { NAMES } from '../data/town.js';
import { ITEMS } from '../data/items.js';
import { levelOf, xpFor } from '../data/combat.js';
import { findOf, findsNear, guardOf, stands, stateOf, touch } from '../world/finds.js';
import { ROOM_Y } from '../world/land.js';
import { addItem, newId, playerActor } from '../world/world.js';
import { body, novice, rested, vitals } from './body.js';
import { count, hand, spend } from './craft.js';
import { finishOrder } from './movement.js';
import { stepDone, stepNow } from './journey.js';
import { near } from './places.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), today = w => Math.floor(w.clock.tick / DAY_TICKS);
function learn(w, sim, p, n) { const was = levelOf(p.xp); p.xp += n; if (levelOf(p.xp) > was) { sim.changed(p.id); sim.news.push({ key: 'level', n: levelOf(p.xp) }); } }
const at = (w, a, r) => a.y > ROOM_Y - 8 ? null : findsNear(w.seed, a.x, a.y, r).filter(f => stands(w, f)).sort((p, q) => dist(a.x, a.y, p.x, p.y) - dist(a.x, a.y, q.x, q.y))[0] || null;
const reach = (a, f, kind, r = 1.8) => f.parts.some(p => p.kind === kind && dist(a.x, a.y, p.x, p.y) < r);
/** What the action button could do at a find right here. */
export function findAct(sim, a) {
  const w = sim.world, f = at(w, a, 5); if (!f) return null; const s = stateOf(w, f) || {}, F = FINDS[f.kind]; if (F.chest && s.open === undefined && reach(a, f, 'chest')) return { type: 'loot' }; if (F.read && s.read === undefined && (w.people[a.person].lore || 0) < LORE && reach(a, f, 'pillar')) return { type: 'readstone' }; if (F.pray && s.day !== today(w) && reach(a, f, 'crystal')) return { type: 'pray' }; return null;
}
/** Treasure for its place: better further out, best where somebody guarded it. */
export function plunderOf(f) { const top = Math.min(3, (f.kind === 'nest' ? 2 : f.kind === 'ruin' ? 1 : 0) + (f.lv > 4 ? 1 : 0)), coins = Math.round((f.kind === 'cache' ? 5 : 9) + f.lv * 4 + f.h(2) * 6), pick = (n, k) => LOOTS[n][Math.floor(f.h(k) * LOOTS[n].length)], out = [[pick(top, 3), 1]]; if (f.kind !== 'cache') out.push([pick(Math.max(0, top - 1), 4), 1]); out.push([LOOTS[0][Math.floor(f.h(5) * LOOTS[0].length)], 2]); return { coins, things: out.map(([k, n]) => [k, ITEMS[k].stack ? n : 1]) }; }
/** Word of a place nobody has shown you yet. */
export function rumour(w, x, y, kinds) { const f = findsNear(w.seed, x, y, 90).filter(q => stands(w, q) && !stateOf(w, q)?.seen && !stateOf(w, q)?.heard && (!kinds || kinds.includes(q.kind))).sort((p, q) => dist(x, y, p.x, p.y) - dist(x, y, q.x, q.y))[0]; if (!f) return null; touch(w, f).heard = w.clock.tick; return f; }
/** The unseen place closest to here, for the story's compass. */
export const nextFind = (w, x, y) => findsNear(w.seed, x, y, 90).filter(q => stands(w, q) && stateOf(w, q)?.seen === undefined && q.kind !== 'nest' && q.lv < 3).sort((p, q) => dist(x, y, p.x, p.y) - dist(x, y, q.x, q.y))[0] || null;
export const wares = (w, f) => { const d = Math.floor(today(w) / 3), s = stateOf(w, f) || {}, out = []; for (let n = 0; out.length < 4 && n < 20; n++) { const k = WARES[Math.floor(f.h(40 + d * 31 % 97 + n) * WARES.length)]; if (!out.includes(k)) out.push(k); } return out.filter(k => !(s.sold?.d === d && s.sold.k.includes(k))).map(k => ({ kind: k, price: Math.ceil(ITEMS[k].worth * MARKUP) })); };
const theirs = (w, a, who) => { const p = Object.hasOwn(w.people, who) && w.people[who], f = p?.wild && findOf(w.seed, p.wild), b = p && w.actors[p.actor]; return f && b && near(a, b, 1.9) ? f : null; };

export const WILD = {
  loot(sim, { actor }) { const w = sim.world, a = w.actors[actor], f = at(w, a, 5); if (!f || !FINDS[f.kind].chest || !reach(a, f, 'chest', 1.8)) return no('nothing'); const s = touch(w, f); if (s.open !== undefined) return no('empty_chest'); if (guardOf(w, f)) return no('guarded'); s.open = w.clock.tick; const { coins, things } = plunderOf(f), p = w.people[a.person]; p.gold += coins; for (const [k, n] of things) hand(w, sim, a, k, n); learn(w, sim, p, 12 + f.lv * 4); return yes({ gold: coins, things }); },
  readstone(sim, { actor }) { const w = sim.world, a = w.actors[actor], f = at(w, a, 5), p = a && w.people[a.person]; if (!f || !FINDS[f.kind].read || !reach(a, f, 'pillar', 1.8)) return no('nothing'); const s = touch(w, f), n = p.lore || 0; if (s.read !== undefined || n >= LORE) return no('nothing'); s.read = w.clock.tick; p.lore = n + 1; learn(w, sim, p, 20); if (p.lore === LORE) p.gold += LORE_GOLD; return yes({ lore: n, all: p.lore === LORE }); },
  pray(sim, { actor }) { const w = sim.world, a = w.actors[actor], f = at(w, a, 5); if (!f || !FINDS[f.kind].pray || !reach(a, f, 'crystal', 1.8)) return no('nothing'); const s = touch(w, f); if (s.day === today(w)) return no('prayed'); s.day = today(w); const v = vitals(w, sim, a); a.hp = v.hp; a.sp = v.sp; a.mp = v.mp; a.fx = {}; sim.sparks.push({ t: 'ring', x: a.x, y: a.y, r: 1.6, look: 'light' }); return yes(); },
  /** Giving somebody on the road what they need. */
  aid(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], f = a && theirs(w, a, who), p = a && w.people[a.person]; if (!f?.plight) return no('nothing'); const s = touch(w, f); if (s.done !== undefined) return no('nothing'); let gold = 0, item = null, tip = null, xp = 15;
    if (f.plight === 'hungry') { const food = FOODS.find(k => count(w, p.id, k)); if (!food) return no('no_food'); spend(w, p.id, { [food]: 1 }); gold = 5; tip = rumour(w, f.x, f.y, ['cache', 'ruin']); } if (f.plight === 'hurt') { if (!count(w, p.id, 'potion_red')) return no('no_potion'); spend(w, p.id, { potion_red: 1 }); gold = 20; xp = 25; } if (f.plight === 'chased') { if (guardOf(w, f)) return no('not_safe'); item = LOOTS[1][Math.floor(f.h(7) * LOOTS[1].length)]; gold = 6; xp = 30; } if (f.plight === 'bard') { tip = rumour(w, f.x, f.y); xp = 8; }
    s.done = w.clock.tick; p.gold += gold; if (item) hand(w, sim, a, item, 1); if (p.guild) p.guild.rep += 1; sim.changed(p.id); learn(w, sim, p, xp); return yes({ gold, item, tip: tip?.id });
  },
  barter(sim, { actor, who, kind }) { const w = sim.world, a = w.actors[actor], f = a && theirs(w, a, who), p = a && w.people[a.person]; if (f?.kind !== 'pedlar') return no('nothing'); const o = wares(w, f).find(q => q.kind === kind); if (!o) return no('gone'); if (p.gold < o.price) return no('poor'); const l = sim.space(p.id); if (l.used >= l.room) return no('full'); p.gold -= o.price; w.people[who].gold += o.price; const s = touch(w, f), d = Math.floor(today(w) / 3); if (s.sold?.d !== d) s.sold = { d, k: [] }; s.sold.k.push(kind); hand(w, sim, a, kind, 1); return yes(); },
};
/** Somebody with a face of their own, standing by the road. */
function stranger(w, f) {
  const r = n => Math.floor(roll(w, 'road') * n), pick = o => Object.keys(o)[r(Object.keys(o).length)], sex = r(2), used = new Set(Object.values(w.people).map(p => p.name)), free = NAMES[sex].filter(n => !used.has(n)), person = newId(w, 'p'), actor = newId(w, 'a'), look = { ...DEFAULT_LOOK }; for (const k in LOOK) look[k] = r(LOOK[k]); look.body = sex; look.skin = Math.min(look.skin, 6); look.tint = Math.min(look.tint, 6);
  w.people[person] = { id: person, wild: f.id, name: free.length ? free[r(free.length)] : NAMES[sex][r(NAMES[sex].length)], actor, ancestry: pick(ANCESTRIES), origin: 'commoner', cls: pick(CLASSES), trait: pick(TRAITS), talent: 'crafting', look, rank: 'F', gold: 0, ...novice({ xp: xpFor(2 + f.lv) }) };
  w.actors[actor] = rested(w, body(f.x, f.y, { id: actor, person, dir: 'SW' })); if (f.plight === 'hungry' || f.plight === 'hurt') w.actors[actor].pose = { act: 'sit', x: f.x, y: f.y }; addItem(w, f.kind === 'pedlar' ? 'tunic_worn' : sex ? 'dress_linen' : 'shirt_linen', { person, slot: 'torso' }, 1, look.dye); addItem(w, 'trousers_patched', { person, slot: 'legs' }); addItem(w, 'boots_worn', { person, slot: 'boots' }); if (f.kind === 'pedlar') addItem(w, 'pack_canvas', { person, slot: 'pack' }); return person;
}
function gone(w, id) { const p = w.people[id], a = w.actors[p.actor]; if (a) finishOrder(w, a); for (const i of Object.values(w.items)) if (i.at.person === id) delete w.items[i.id]; for (const b of Object.values(w.actors)) if (b.foe === a?.id) b.foe = null; delete w.actors[p.actor]; delete w.people[id]; const me = w.people[w.player.person]; delete me.known[id]; delete me.spar?.[id]; }
export function finds(w, sim) {
  if (w.clock.tick % 20 !== 7) return; const me = playerActor(w), p = w.people[me.person];
  if (me.y < ROOM_Y - 8) {
    for (const f of findsNear(w.seed, me.x, me.y, 34)) { if (!stands(w, f)) continue; const s = stateOf(w, f), d = dist(me.x, me.y, f.x, f.y); if (d < SEE && s?.seen === undefined) { touch(w, f).seen = w.clock.tick; learn(w, sim, p, 5); sim.news.push({ key: 'spotted', find: f.id }); } if (FINDS[f.kind].folk && !(s?.done !== undefined && d > 14) && !w.people[s?.who]) touch(w, f).who = stranger(w, f); }
    for (const id in w.people) { const q = w.people[id]; if (!q.wild) continue; const a = w.actors[q.actor], f = findOf(w.seed, q.wild), d = dist(me.x, me.y, a.x, a.y), s = w.finds[q.wild]; if (d > (s?.done !== undefined ? 16 : 55) || !stands(w, f)) { gone(w, id); if (s) delete s.who; } else if (!a.foe && !a.move && !a.pose && !a.order && dist(a.x, a.y, f.x, f.y) > .5 && w.duel?.b !== a.id) { a.x = f.x; a.y = f.y; } }
  }
  const step = stepNow(w); if (step?.key === 'cave' && w.dungeons.dg0 && !w.dungeons.dg0.found) w.dungeons.dg0.found = true;
  if (step && stepDone(w)) { w.journey.n++; if (step.gold) p.gold += step.gold; for (const [k, n] of Object.entries(step.gives || {})) hand(w, sim, me, k, n); learn(w, sim, p, 15 + w.journey.n * 3); sim.news.push({ key: 'step', step: step.key }); }
}
/** A cleared camp is taken again after some days. */
export function findsMorning(w) { for (const [id, s] of Object.entries(w.finds)) { const f = findOf(w.seed, id); if (f?.kind === 'camp' && s.won !== undefined && s.won < w.clock.tick - CAMP_DAYS * DAY_TICKS) { delete s.won; delete s.open; } } }
