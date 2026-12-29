// Life and orders in settlements of one's own. Commands come from the player in either view, or from a steward following standing orders.
// Every hour builders add their work; every morning goods arrive, people settle and the steward acts. All of it runs by events, near or far.
import { DAY_TICKS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { BUILDINGS } from '../data/village.js';
import { ASK_REP, CLAIM, CLAIM_COST, DIVISIONS, HELP, JOBS, PLACED, RULE_KEEP, SEATS, SIGNS, SMELT, TILL, TINTS, WORKS } from '../data/town.js';
import { shore } from '../world/gen.js';
import { hamletOf } from '../world/hamlet.js';
import { lairsNear } from '../world/lairs.js';
import { strip } from '../world/route.js';
import { stockUp } from '../world/settle.js';
import { addHouse, affords, claim, folkOf, freeBed, goodSpot, grounds, housesOf, misfit, note, pay, putIn, roadLine, roadPlan, settler, sitesOf, spanPlan, stepAside, stewardOf, stored, takeOut, townOf, workOn, empty } from '../world/town.js';
import { newId, playerActor } from '../world/world.js';
import { begin, hasAll, idle, spend } from './craft.js';
import { HANDLERS, schedule } from './events.js';
import { finishOrder } from './movement.js';
import { bedsOf, hourOf, near, actorOf, spotOf } from './places.js';
import { staff } from './guild.js';
import { attend } from './routine.js';
import { moveSome, TALK } from './village.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), HOUR = DAY_TICKS / 24, own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
/** The land this actor may give orders on. */
const mine = (sim, actor) => { const a = sim.world.actors[actor]; return a ? townOf(sim.world, a.person) : null; };
const goodArms = q => !!q && [[q.a, TINTS.length], [q.b, TINTS.length], [q.div, DIVISIONS], [q.sign, SIGNS.length]].every(([v, n]) => Number.isInteger(v) && v >= 0 && v < n), clean = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
const authority = (w, L) => w.people[L.owner]?.talent === 'authority';

/** Something under way within arm's reach. */
export function siteAt(sim, a) {
  const w = sim.world, L = townOf(w, a.person); if (!L) return null; for (const { at, span } of sitesOf(w, L)) { const [x0, y0, x1, y1] = span ? [at.x - 1, at.y - 2.5, at.x + 1, at.y + 2.5] : [at.x, at.y, at.x + at.w, at.y + at.d], dx = Math.max(x0 - a.x, 0, a.x - x1), dy = Math.max(y0 - a.y, 0, a.y - y1); if (Math.sqrt(dx * dx + dy * dy) < (at.up ? .9 : 1.4)) return at.id; } return null;
}
/** '' if this person could raise a tent right here, on ground nobody has claimed. */
export function claimable(sim, a) {
  const w = sim.world, p = w.people[a.person]; if (townOf(w, a.person)) return 'one_town'; if (p.rank === 'F') return 'need_rank'; if (sim.land.inside(a.x, a.y)) return 'indoors'; const x = Math.floor(a.x) + .5, y = Math.floor(a.y), h = hamletOf(w.seed), g = grounds(w.seed);
  if (dist(x, y, h.cx, h.cy) < 40 || Object.values(w.land).some(L => dist(x, y, L.x, L.y) < L.r + CLAIM) || g.deeds.some(d => dist(x, y, d.x, d.y) < 24)) return 'claimed'; if (sim.land.mouths.some(m => dist(x, y, ...m.door) < CLAIM)) return 'near_dungeon';
  if (lairsNear(w.seed, x, y, 13).some(l => !(w.lairs[l.key]?.left < 1))) return 'den_near'; const why = misfit(w, sim.land, null, 'camp', x - 3.5, y - 7); if (why) return why; return hasAll(w, a.person, CLAIM_COST) ? '' : 'claim_goods';
}
/** Have the people of Embun made up their minds? */
export const asked = w => Object.values(w.land).find(L => !L.owner && L.ask) || null;

export const TOWN = {
  /** A deed is bought at the guild's desk. It names one plot. */
  deed(sim, { actor, key }) { const w = sim.world, a = w.actors[actor], d = a && grounds(w.seed).deeds.find(q => q.key === key), p = a && w.people[a.person]; if (!d) return no('nothing'); if (p.deed || townOf(w, a.person)) return no('one_town'); if (!staff(sim, a)) return no('at_desk'); if (p.gold < d.price) return no('poor'); const desk = sim.land.houses.find(h => h.place.kind === 'guild'); p.gold -= d.price; desk.place.gold += d.price; p.deed = key; return yes(); },
  settle() { return yes(); }, store() { return yes(); },
  /** Raises the first tent and gives the place its name. */
  found(sim, { actor, name, arms }) {
    const w = sim.world, a = w.actors[actor], p = a && w.people[a.person]; if (!p) return no('no_actor'); const N = clean(name); if (!N) return no('no_name'); if (!goodArms(arms)) return no('nothing'); if (townOf(w, a.person)) return no('one_town'); let x, y, by = 'claim';
    if (p.deed) { const d = grounds(w.seed).deeds.find(q => q.key === p.deed); if (dist(a.x, a.y, d.x, d.y) >= 5) return no('far'); x = d.x; y = d.y; by = 'deed'; } else { const why = claimable(sim, a); if (why) return no(why); x = Math.floor(a.x) + .5; y = Math.floor(a.y); spend(w, a.person, CLAIM_COST); sim.changed(a.person); }
    const L = claim(w, { x, y, name: N, owner: p.id, by, arms: { a: arms.a, b: arms.b, div: arms.div, sign: arms.sign } }); delete p.deed; sim.land.survey(); stepAside(w, sim.land); for (let i = 0; i < 3; i++) settler(w, L, i ? 'wood' : 'builder'); note(w, L, 'founded'); w.views.pick = L.seat; return yes({ land: L.id });
  },
  /** Taking up the lead of Embun, asked by its people. */
  lead(sim, { actor, who }) { const w = sim.world, a = w.actors[actor], L = asked(w), b = L && w.people[who]?.town === L.id && actorOf(w, who); if (!b) return no('nothing'); if (!near(a, b, TALK)) return no('far'); if (townOf(w, a.person) || w.people[a.person].deed) return no('one_town'); L.owner = a.person; delete L.ask; note(w, L, 'led'); return yes({ land: L.id }); },
  rename(sim, { actor, name, arms }) { const L = mine(sim, actor), N = clean(name); if (!L) return no('no_land'); if (!N) return no('no_name'); if (!goodArms(arms)) return no('nothing'); L.name = N; L.arms = { a: arms.a, b: arms.b, div: arms.div, sign: arms.sign }; return yes(); },
  build(sim, { actor, kind, x, y }) {
    const w = sim.world, L = mine(sim, actor), W = WORKS[kind]; if (!L) return no('no_land'); if (!PLACED.includes(kind)) return no('nothing'); const why = misfit(w, sim.land, L, kind, x, y); if (why) return no(why); if (!affords(w, L, W)) return no('no_goods'); const h = raiseHouse(sim, L, kind, x, y); return h ? yes({ place: h.id }) : no('too_many');
  },
  /** The next stage of the seat. */
  raise(sim, { actor }) {
    const w = sim.world, L = mine(sim, actor); if (!L) return no('no_land'); const s = w.places[L.seat], to = SEATS[SEATS.indexOf(s.kind) + 1], W = to && WORKS[to]; if (!to) return no('nothing'); if (s.up) return no('under_way'); if (folkOf(w, L).length < W.folk) return no('few_folk'); if (!affords(w, L, W)) return no('no_goods'); pay(w, L, W); s.up = { to, done: 0, need: W.hours }; return yes();
  },
  /** Unfinished work is called off and everything comes back. A finished house is taken down for half. */
  raze(sim, { actor, id }) {
    const w = sim.world, L = mine(sim, actor), span = own(w.spans, id) && w.spans[id], p = span || own(w.places, id) && w.places[id]; if (!L || !p || p.town !== L.id) return no('nothing'); const s = w.places[L.seat], back = (W, k) => { for (const [g, n] of Object.entries(W.need)) putIn(w, L, g, Math.floor(n * k), 999); if (k === 1) s.gold += W.gold || 0; };
    if (p.up) { back(WORKS[p.up.to], 1); delete p.up; return yes(); } if (p === s) return no('seat'); const W = WORKS[span ? 'span' : p.kind], h = !span && sim.land.house(id);
    if (span) { if (!p.site && Object.values(w.actors).some(a => Math.abs(a.x - p.x) < 1.3 && Math.abs(a.y - p.y) < 3)) return no('in_use'); back(W, p.site ? 1 : .5); delete w.spans[id]; sim.land.repaved(); stepAside(w, sim.land); return yes(); }
    if (!p.site) {
      const lodgers = Object.values(w.people).filter(q => q.home === id), free = []; for (const q of lodgers) { q.home = null; } for (const q of lodgers) { const b = bedElsewhere(w, L, id, free); if (b) free.push(b); } if (free.length < lodgers.length) { for (const q of lodgers) q.home = id; return no('lived_in'); } lodgers.forEach((q, i) => Object.assign(q, free[i]));
      empty(w, sim.land, h); for (const q of folkOf(w, L)) if (q.id === p.keeper) q.job = 'idle'; for (const i of Object.values(w.items)) if (i.at.place === id) i.at = { place: L.seat }; s.gold += p.gold;
    }
    for (const a of Object.values(w.actors)) if (w.orders[a.order]?.door === id) finishOrder(w, a); back(W, p.site ? 1 : .5); delete w.places[id]; if (w.views.pick === id) w.views.pick = ''; sim.land.survey(); return yes();
  },
  road(sim, { actor, x0, y0, x1, y1 }) { const w = sim.world, L = mine(sim, actor); if (!L) return no('no_land'); if (![x0, y0, x1, y1].every(Number.isInteger) || Math.abs(x0 - x1) + Math.abs(y0 - y1) > 99) return no('beyond'); const p = roadPlan(w, sim.land, L, roadLine(x0, y0, x1, y1)); if (p.why) return no(p.why); takeOut(w, L, { stone: p.cost }); for (const [x, y] of p.fresh) L.roads[x + ',' + y] = 1; sim.land.repaved(); return yes({ n: p.fresh.length }); },
  unroad(sim, { actor, x0, y0, x1, y1 }) { const L = mine(sim, actor); if (!L) return no('no_land'); if (![x0, y0, x1, y1].every(Number.isInteger) || Math.abs(x0 - x1) + Math.abs(y0 - y1) > 99) return no('beyond'); let n = 0; for (const [x, y] of roadLine(x0, y0, x1, y1)) if (L.roads[x + ',' + y]) { delete L.roads[x + ',' + y]; n++; } if (!n) return no('nothing'); sim.land.repaved(); stepAside(sim.world, sim.land); return yes({ n }); },
  span(sim, { actor, x, y }) { const w = sim.world, L = mine(sim, actor); if (!L) return no('no_land'); if (![x, y].every(Number.isFinite)) return no('no_stream'); const p = spanPlan(w, sim.land, L, x, y); if (p.why) return no(p.why); if (!affords(w, L, WORKS.span)) return no('no_goods'); pay(w, L, WORKS.span); const id = newId(w, 'k'); w.spans[id] = { id, town: L.id, x: p.x, y: p.y, site: { done: 0, need: WORKS.span.hours } }; return yes({ id }); },
  /** Work for somebody who lives here. A smith or shopkeeper needs a finished building without a keeper. */
  appoint(sim, { actor, who, job }) {
    const w = sim.world, L = mine(sim, actor), p = own(w.people, who) && w.people[who]; if (!L || !p || p.town !== L.id || !own(JOBS, job)) return no('nothing'); if (p.job === job) return yes(); const K = JOBS[job].keeps, h = K && housesOf(w, L).find(q => q.kind === K && !q.site && !q.keeper); if (K && !h) return no(housesOf(w, L).some(q => q.kind === K && !q.site) ? 'has_keeper' : 'no_house');
    if (job === 'steward') { const s = stewardOf(w, L); if (s) s.job = 'idle'; } for (const q of housesOf(w, L)) if (q.keeper === who) delete q.keeper; p.job = job; const a = w.actors[p.actor]; finishOrder(w, a); if (a.pose && a.pose.until === undefined) a.pose = null;
    if (h) { h.keeper = who; const s = w.places[L.seat], n = Math.min(TILL - Math.min(TILL, h.gold), s.gold); s.gold -= n; h.gold += n; if (!h.opened) { h.opened = true; for (const [k, m] of Object.entries(BUILDINGS[h.kind].stock)) stockUp(w, h, k, m); } } return yes();
  },
  standing(sim, { actor, hands, homes, keep }) { const L = mine(sim, actor); if (!L) return no('no_land'); if (hands !== undefined) L.rule.hands = !!hands; if (homes !== undefined) L.rule.homes = !!homes; if (RULE_KEEP.includes(keep)) L.rule.keep = keep; return yes(); },
  /** Goods and coins change hands in the seat itself. */
  stow(sim, { actor, item, n }) { const w = sim.world, a = w.actors[actor], L = mine(sim, actor), i = own(w.items, item) && w.items[item]; if (!L || sim.land.inside(a.x, a.y)?.id !== L.seat) return no('at_seat'); if (!i || i.at.person !== a.person) return no('not_yours'); if (i.at.slot) return no('worn'); if (i.kind === 'parcel') return no('unwanted'); moveSome(w, i, Math.max(1, Math.min(i.n, n || i.n)), { place: L.seat }); sim.changed(a.person); return yes(); },
  fetch(sim, { actor, item, n }) { const w = sim.world, a = w.actors[actor], L = mine(sim, actor), i = own(w.items, item) && w.items[item]; if (!L || sim.land.inside(a.x, a.y)?.id !== L.seat) return no('at_seat'); if (!i || i.at.place !== L.seat) return no('gone'); const l = sim.space(a.person); if (l.used >= l.room) return no('full'); moveSome(w, i, Math.max(1, Math.min(i.n, n || i.n)), { person: a.person }); sim.changed(a.person); return yes(); },
  coffer(sim, { actor, n }) { const w = sim.world, a = w.actors[actor], L = mine(sim, actor), s = L && w.places[L.seat], p = a && w.people[a.person]; if (!L || sim.land.inside(a.x, a.y)?.id !== L.seat) return no('at_seat'); if (!Number.isInteger(n) || !n) return no('nothing'); if (n > 0 ? p.gold < n : s.gold < -n) return no('poor'); p.gold -= n; s.gold += n; return yes(); },
  /** The ruler lends a hand. */
  labour(sim, { actor }) { const w = sim.world, a = w.actors[actor], why = idle(w, a); if (why) return no(why); const site = siteAt(sim, a); if (!site) return no('nothing'); return begin(w, sim, a, { k: 'labour', site }, HELP.secs, 'hammer'); },
};
function raiseHouse(sim, L, kind, x, y) { const w = sim.world, h = addHouse(w, L, kind, x, y, WORKS[kind].hours); if (!h) return null; pay(w, L, WORKS[kind]); sim.land.survey(); stepAside(w, sim.land); return h; }
/** A bed in another house, not yet promised to somebody else. */
function bedElsewhere(w, L, not, taken) { for (const h of housesOf(w, L)) { if (h.id === not || h.site) continue; const n = bedsOf({ kind: BUILDINGS[h.kind] }).length; for (let bed = h.id === L.seat ? 1 : 0; bed < n; bed++) if (!taken.some(t => t.home === h.id && t.bed === bed) && !Object.values(w.people).some(p => p.home === h.id && p.bed === bed)) return { home: h.id, bed }; } return null; }

/* ---- the day of the people who live here ---- */
const TURN = [[1, 0], [.71, .71], [0, 1], [-.71, .71], [-1, 0], [-.71, -.71], [0, -1], [.71, -.71]];
/** A free spot about r tiles from a point, on the same side of the water; n spreads people out. */
function around(sim, x, y, r, n) { const seed = sim.world.seed, side = strip(seed, x, y); for (let k = 0; k < 24; k++) { const [u, v] = TURN[(n * 3 + k) % 8], q = r + (n % 3) * .7 + (k >> 3) * 1.1, X = x + u * q, Y = y + v * q; if (sim.land.free(X, Y, .3) && shore(seed, X, Y) > .5 && strip(seed, X, Y) === side) return { x: X, y: Y, dir: ['SW', 'NW', 'NE', 'SE'][(n + k) % 4] }; } return { x, y, dir: 'SW' }; }
export function whereabouts(sim, L, p) {
  const w = sim.world, n = +p.id.slice(1), t = hourOf(w), seat = sim.land.house(L.seat), home = sim.land.house(p.home), [fx, fy] = seat.door, out = (s, act) => ({ h: null, to: { ...s, act } }), room = (h, name) => ({ h, to: spotOf(sim.land, h, name) }), nights = p.job === 'watch' && n % 2, T = nights ? (t + 13) % 24 : t;
  if (T >= 21.5 || T < 6) return home ? room(home, 'bed' + p.bed) : out(around(sim, fx, fy + 3, 2, n)); if (p.job === 'watch' && T >= 7) return out(around(sim, L.x, L.y, 9, Math.floor(t * 1.5) + n)); if (T < 7 || T >= 12 && T < 13 && !JOBS[p.job].keeps || T >= 18) return T >= 18 && n % 4 === 0 && seat.kind.spots['t' + n / 4 % 4] ? room(seat, 't' + n / 4 % 4) : out(around(sim, fx, fy + 3, 1.6, n));
  const K = JOBS[p.job].keeps, shop = K && sim.land.houses.find(h => h.place.keeper === p.id); if (shop) return room(shop, K === 'smith' ? 'anvil' : 'counter'); if (p.job === 'steward') return room(seat, 'desk');
  if (p.job === 'builder') { const s = sitesOf(w, L)[0]; if (s) { const q = s.at, spot = s.span ? around(sim, q.x, q.y + (dist(fx, fy, q.x, q.y + 4) < dist(fx, fy, q.x, q.y - 4) ? 3.4 : -3.4), .4, n) : { x: q.x + .5 + (n % q.w), y: q.y + q.d + .55 + (q.up ? .35 : 0), dir: 'NE' }; if (sim.land.free(spot.x, spot.y)) return out(spot, 'work'); return out(around(sim, spot.x, spot.y, .8, n), 'work'); } return out(around(sim, fx, fy + 3, 2.4, n)); }
  if (JOBS[p.job].gives) return out(around(sim, L.x, L.y, p.job === 'farmer' ? 8 : 12, n), 'work'); return out(around(sim, fx, fy + 3, 2.4, n));
}
export function folk(w, sim) {
  const k = w.clock.tick % 20, me = playerActor(w), r = sim.land.inside(me.x, me.y), at = r ? { x: r.x0 ?? r.door[0], y: r.y0 ?? r.door[1] } : me;
  for (const id in w.people) { const p = w.people[id]; if (!p.town || +id.slice(1) % 20 !== k) continue; const a = w.actors[p.actor]; if (a.foe || a.move || a.pose?.until !== undefined) continue; const L = w.land[p.town], { h, to } = whereabouts(sim, L, p); attend(w, sim.land, a, h, to, `${h ? h.id : ''}/${to.x.toFixed(1)},${to.y.toFixed(1)}`, dist(at.x, at.y, L.x, L.y) > 60); }
}

/* ---- hours and mornings ---- */
HANDLERS.toil = (w, _, sim) => {
  schedule(w, HOUR, 'toil', {}); const h = Math.round(hourOf(w)) % 24; if (h > 7 && h < 19) for (const L of Object.values(w.land)) { const s = L.owner && sitesOf(w, L)[0]; if (!s) continue; const n = folkOf(w, L).filter(p => p.job === 'builder').length; if (n) workOn(w, sim, s.at.id, n * (authority(w, L) ? 1.25 : 1)); }
  if (h === 6) for (const L of Object.values(w.land)) townMorning(w, sim, L);
};
function townMorning(w, sim, L) {
  const all = folkOf(w, L), ours = L.owner === w.player.person; for (const p of all) for (const [k, n] of Object.entries(JOBS[p.job].gives || {})) putIn(w, L, k, n);
  if (all.some(p => p.job === 'smith')) { const n = Math.min(SMELT, Math.floor(stored(w, L, 'iron_ore') / 2)); if (n) { takeOut(w, L, { iron_ore: n * 2 }); putIn(w, L, 'iron_bar', n); } }
  if (!L.owner) { const p = w.people[w.player.person]; if (!L.ask && !townOf(w, p.id) && !p.deed && (p.guild?.rep || 0) >= ASK_REP) { L.ask = w.clock.tick; sim.news.push({ key: 'asked', name: L.name }); } return; }
  const most = authority(w, L) ? 2 : 1; for (let i = 0; i < most && freeBed(w, L) && roll(w, 'settlers') < .75; i++) { const p = settler(w, L); note(w, L, 'came', { n: p.name }); if (ours) sim.news.push({ key: 'came', name: p.name }); }
  // the steward follows standing orders
  if (!stewardOf(w, L)) return; const R = L.rule; if (R.homes && !freeBed(w, L) && !housesOf(w, L).some(h => h.site && h.kind === 'cottage')) { const W = WORKS.cottage; if (Object.entries(W.need).every(([k, n]) => stored(w, L, k) >= n + R.keep)) { const at = goodSpot(w, sim.land, L, 'cottage'); if (at && raiseHouse(sim, L, 'cottage', ...at)) { note(w, L, 'housed'); if (ours) sim.news.push({ key: 'housed' }); } } }
  if (R.hands) for (const p of folkOf(w, L)) if (p.job === 'idle') { const job = sitesOf(w, L).length && folkOf(w, L).filter(q => q.job === 'builder').length < 3 ? 'builder' : stored(w, L, 'wood') <= stored(w, L, 'stone') ? 'wood' : 'stone'; p.job = job; note(w, L, 'set', { n: p.name, j: job }); }
}
