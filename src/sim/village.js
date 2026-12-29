// What people do with one another in a settlement: enter, talk, trade, rent a bed, sleep and work.
// Coins only ever move: from a purse to a till, from a till into a task, from a task to a purse.
import { DAY_TICKS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { ITEMS } from '../data/items.js';
import { RESIDENT, ROOM_PRICE, WORK } from '../data/village.js';
import { addItem, newId } from '../world/world.js';
import { stockUp } from '../world/settle.js';
import { HANDLERS, schedule } from './events.js';
import { actorOf, bedFor, cross, hourOf, near, serving, shut, spotOf, take } from './places.js';
import { buyPrice, sellPrice, wants } from './trade.js';
import { load } from './person.js';
import { carry } from './battle.js';
import { bond } from './bond.js';
import { BOND } from '../data/dungeon.js';
import { learned } from './guild.js';
import { petsMorning } from './pets.js';
import { findsMorning } from './finds.js';
import { finishJob, grow } from './craft.js';
import { onCleared } from './quests.js';

export const TALK = 1.7;
const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), HOUR = DAY_TICKS / 24;
const today = w => Math.floor(w.clock.tick / DAY_TICKS), held = (w, id) => Object.hasOwn(w.items, id) ? w.items[id] : null;
/** Who pays for work given by this person: their shop, or they themselves. */
export const purse = (w, person) => Object.values(w.places).find(p => p.keeper === person) || w.people[person];
export const taskOf = (w, person) => Object.values(w.tasks).find(t => t.by === person) || null;
const close = (w, a, who) => { const b = actorOf(w, who); return b && b !== a && near(a, b, TALK) ? b : null; }, awake = b => b.pose?.act !== 'sleep';
/** The shop this keeper is minding right now. */
export function counterOf(sim, who) { const w = sim.world, h = sim.land.houses.find(q => q.place.keeper === who); if (!h) return null; const t = hourOf(w); return t >= h.kind.hours[0] && t < h.kind.hours[1] && serving(w, h) ? h : null; }
/** What this resident can offer this person now: { trade, rent, work: kind, done: task }. */
export function offers(sim, person, who) {
  const w = sim.world, h = counterOf(sim, who), r = RESIDENT[w.people[who]?.who], t = taskOf(w, person), p = w.people[person], k = r?.gives, out = {};
  if (h) { out.trade = Object.values(w.items).some(i => i.at.place === h.id) || !!h.kind.buys; if (h.kind.bed !== undefined && p.home !== h.id && !(p.lodge?.until > w.clock.tick + 2 * HOUR)) out.rent = ROOM_PRICE; }
  if (t && (t.kind === 'deliver' && t.to === who || t.giver === who && t.kind === 'clear' && t.done >= t.need)) out.done = t.id;
  if (k && !t && p.did[k] !== today(w) && purse(w, who).gold >= WORK[k].pay && (k !== 'shift' || h && hourOf(w) <= h.kind.hours[1] - WORK.shift.hours && hourOf(w) >= h.kind.hours[0])) out.work = k; return out;
}
/** Moves n pieces of an item. Whole piles keep their identity; a part becomes, or joins, another pile. */
export function moveSome(w, i, n, at) {
  const max = ITEMS[i.kind].stack, onto = max && Object.values(w.items).find(o => o !== i && o.kind === i.kind && !o.at.slot && (at.person ? o.at.person === at.person : o.at.place === at.place) && o.n + n <= max);
  if (onto) { onto.n += n; if (n === i.n) delete w.items[i.id]; else i.n -= n; } else if (n === i.n) i.at = at; else { i.n -= n; addItem(w, i.kind, at, n, i.dye); }
}
const fits = (w, person, i) => { const l = load(w, person); return l.used < l.room || ITEMS[i.kind].stack && Object.values(w.items).some(o => o.at.person === person && o.kind === i.kind && o.n < ITEMS[i.kind].stack); };

export const VILLAGE = {
  enter(sim, { actor, place }) {
    const w = sim.world, a = w.actors[actor], h = a && sim.land.house(place); if (!h) return no('nothing'); if (dist(a.x, a.y, ...h.door) > 1.5) return no('far');
    const why = shut(w, h, a.person); if (why) return no(why); cross(w, a, h, true); return yes();
  },
  leave(sim, { actor }) { const a = sim.world.actors[actor], h = a && sim.land.inside(a.x, a.y); if (!h) return no('nothing'); cross(sim.world, a, h, false); return yes(); },
  /** The first words with somebody are remembered. */
  talk(sim, { actor, who }) { const w = sim.world, a = w.actors[actor], b = a && close(w, a, who); if (!b) return no('far'); if (!awake(b)) return no('asleep'); const p = w.people[a.person], first = !p.known[who]; p.known[who] = true; if (w.people[who].bondDay !== today(w)) { w.people[who].bondDay = today(w); bond(w, who, BOND.talk); } return yes({ first }); },
  buy(sim, { actor, who, item }) {
    const w = sim.world, a = w.actors[actor], h = a && close(w, a, who) && counterOf(sim, who), i = held(w, item), p = a && w.people[a.person]; if (!h) return no('nobody'); if (!i || i.at.place !== h.id) return no('gone');
    const cost = buyPrice(p, i); if (p.gold < cost) return no('poor'); if (!fits(w, a.person, i)) return no('full'); p.gold -= cost; h.place.gold += cost; moveSome(w, i, 1, { person: a.person }); sim.changed(a.person); return yes({ cost });
  },
  sell(sim, { actor, who, item }) {
    const w = sim.world, a = w.actors[actor], h = a && close(w, a, who) && counterOf(sim, who), i = held(w, item), p = a && w.people[a.person]; if (!h) return no('nobody'); if (!i || i.at.person !== a.person) return no('not_yours'); if (i.at.slot) return no('worn'); if (!wants(h, i)) return no('unwanted');
    const pay = sellPrice(p, i); if (h.place.gold < pay) return no('till'); h.place.gold -= pay; p.gold += pay; moveSome(w, i, 1, { place: h.id }); sim.changed(a.person); return yes({ pay });
  },
  rent(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], h = a && close(w, a, who) && counterOf(sim, who), p = a && w.people[a.person]; if (!h || h.kind.bed === undefined) return no('nobody'); if (p.gold < ROOM_PRICE) return no('poor'); if (p.lodge?.until > w.clock.tick + 2 * HOUR) return no('rented');
    p.gold -= ROOM_PRICE; h.place.gold += ROOM_PRICE; const noon = (today(w) + (hourOf(w) < 5 ? 0 : 1)) * DAY_TICKS + DAY_TICKS / 2; p.lodge = { place: h.id, bed: h.kind.bed, until: noon }; return yes();
  },
  /** To bed until morning, or for a short nap by day. Getting up early is allowed: just walk. */
  sleep(sim, { actor }) {
    const w = sim.world, a = w.actors[actor], h = a && sim.land.inside(a.x, a.y), bed = h ? bedFor(w, h, a.person) : -1; if (bed < 0) return no('no_bed'); const s = spotOf(sim.land, h, 'bed' + bed); if (dist(a.x, a.y, s.x, s.y) > 1.6) return no('far');
    const t = hourOf(w), hours = t >= 17 || t < 5 ? (30 - t) % 24 : 3; delete sim.steer[actor]; if (a.order) { delete w.orders[a.order]; a.order = null; } a.x = s.x; a.y = s.y; a.moving = false; take(a, s, { until: w.clock.tick + Math.max(1, Math.round(hours * HOUR)) }); return yes();
  },
  accept(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], b = a && close(w, a, who), kind = b && awake(b) && offers(sim, a.person, who).work; if (!kind) return no('no_work'); const W = WORK[kind], from = purse(w, who), id = newId(w, 't'), t = { id, kind, giver: who, by: a.person, pay: W.pay };
    if (kind === 'deliver') { if (!fits(w, a.person, { kind: 'parcel' })) return no('full'); const all = Object.values(w.people).filter(p => p.who && p.id !== who && p.home !== w.people[who].home); t.to = all[Math.floor(roll(w, 'work') * all.length)].id; t.item = addItem(w, 'parcel', { person: a.person }); }
    if (kind === 'clear') Object.assign(t, { need: W.need, done: 0 });
    from.gold -= W.pay; w.tasks[id] = t; w.people[a.person].did[kind] = today(w);
    if (kind === 'shift') { const h = counterOf(sim, who), s = spotOf(sim.land, h, 'anvil2'); if (a.order) { delete w.orders[a.order]; a.order = null; } delete sim.steer[actor]; a.x = s.x; a.y = s.y; a.moving = false; take(a, s, { until: w.clock.tick + Math.round(W.hours * HOUR), task: id }); }
    else schedule(w, W.days * DAY_TICKS, 'taskdue', { task: id }); return yes({ task: id });
  },
  finish(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], b = a && close(w, a, who); if (!b || !awake(b)) return no('far'); const id = offers(sim, a.person, who).done, t = id && w.tasks[id]; if (!t) return no('nothing');
    if (t.kind === 'deliver') { if (held(w, t.item)?.at.person !== a.person) return no('no_parcel'); delete w.items[t.item]; sim.changed(a.person); } return yes({ pay: payOut(w, t) });
  },
};
function payOut(w, t) { w.people[t.by].gold += t.pay; delete w.tasks[t.id]; return t.pay; }
/** Work that is given up or runs out of time: the pay goes back, and so does the parcel. */
export function endTask(w, t) { purse(w, t.giver).gold += t.pay; if (t.item) delete w.items[t.item]; delete w.tasks[t.id]; }
/** Called when the player cuts a bramble. */
export function countCleared(w, person) { const t = taskOf(w, person); if (t?.kind === 'clear' && t.done < t.need) t.done++; onCleared(w, person); }

HANDLERS.taskdue = (w, { task }, sim) => { const t = w.tasks[task]; if (t) { endTask(w, t); sim?.news.push({ key: 'late' }); } };
/** Six in the morning: shelves are topped up out of the till, other customers leave a little money, people get their share. */
HANDLERS.morning = (w, _, sim) => {
  schedule(w, DAY_TICKS, 'morning', {}); const day = today(w);
  for (const h of sim.land.houses) { const p = h.place; if (!h.kind.stock || p.town && (p.site || !p.keeper)) continue; p.gold = Math.max(p.gold, Math.min(60, p.gold + 5)); for (const [kind, want] of Object.entries(h.kind.stock)) { const have = Object.values(w.items).reduce((n, i) => n + (i.at.place === p.id && i.kind === kind ? i.n : 0), 0), daily = kind === 'bread' || kind.startsWith('seed_') ? 8 : kind === 'potion_red' ? 1 : day % 3 === 0 ? 1 : 0, cost = Math.max(1, Math.floor(ITEMS[kind].worth * .5)); let n = 0; while (n < daily && have + n < want && (kind === 'bread' || p.gold >= cost + 12)) { if (kind !== 'bread') p.gold -= cost; n++; } if (n) stockUp(w, p, kind, n); } }
  grow(w); petsMorning(w); findsMorning(w);
  for (const p of Object.values(w.people)) if (p.who && p.gold < 40) p.gold += 3;
};
/** Sleep and shifts end by the clock. */
export function rest(w, sim) {
  for (const id in w.actors) { const a = w.actors[id], p = a.pose; if (!p || p.until === undefined || w.clock.tick < p.until) continue; if (p.act === 'down') { carry(w, sim, a); continue; } a.pose = null; if (id !== w.player.actor) continue; if (p.job) { finishJob(w, sim, a, p.job); continue; } if (p.lesson) { learned(w, sim, w.people[a.person]); continue; } const t = p.task && w.tasks[p.task]; if (t) sim.news.push({ key: 'paid', n: payOut(w, t) }); else sim.news.push({ key: 'woke' }); }
}
/** Walking off ends a rest. A shift broken off is not paid. */
export function getUp(w, a, sim) { const t = a.pose?.task && w.tasks[a.pose.task]; if (t) { endTask(w, t); sim.news.push({ key: 'quit' }); } a.pose = null; }
