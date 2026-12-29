// Under the ground and on the road together: rooms, chests, guardians, pressure and outbreaks, companions, expeditions and rescues.
import { DAY_TICKS, TPS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { levelOf } from '../data/combat.js';
import { BOND, BREAK_DAYS, COMPANIONS, LEAVE, LOOT, REPAIR, REST_DAYS, ROLES, RULES, WARN } from '../data/dungeon.js';
import { ITEMS } from '../data/items.js';
import { findWon } from '../world/finds.js';
import { RESIDENT } from '../data/village.js';
import { dungeonsOf } from '../world/dungeons.js';
import { outdoors } from '../world/hamlet.js';
import { ROOM_Y } from '../world/land.js';
import { addItem, newId, playerActor } from '../world/world.js';
import { danger, down, fill, heal, nearestFoe, step } from './battle.js';
import { bandOf, bond, bondOf, unwilling } from './bond.js';
import { skillsOf, vitals } from './body.js';
import { HANDLERS, schedule } from './events.js';
import { finishOrder } from './movement.js';
import { actorOf, cross, near } from './places.js';
import { hallOf } from './quests.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), REACH = 1.6, NEVER = 9e12, FORTH = [[.9, .9], [-.9, .9], [.9, -.9]];
export const caveOf = (sim, a) => { const h = sim.land.inside(a.x, a.y); return h?.cave ? h : null; };
export const isClear = (w, h) => !!w.dungeons[h.key]?.clear[h.n];
const mates = w => { const b = bandOf(w); return b ? b.members.map(m => actorOf(w, m)).filter(Boolean) : []; };
/** Shares coins out between the player and whoever is along. The odd ones are the player's. */
function share(w, n) { const b = bandOf(w), who = b && !b.trip ? b.members : [], each = Math.floor(n / (who.length + 1)); for (const m of who) w.people[m].gold += each; w.people[w.player.person].gold += n - each * who.length; return n - each * who.length; }
const beside = (sim, a, x, y) => { for (const [u, v] of [...FORTH, [0, 1], [1, 0], [-1, 0], [0, -1], [0, 0]]) if (sim.land.free(x + u, y + v)) { a.x = x + u; a.y = y + v; return; } a.x = x; a.y = y; };
/** Brings the companions to where the player is. */
export function gather(w, sim, all = true) { const b = bandOf(w), me = playerActor(w); if (!b || b.trip) return; for (const a of mates(w)) if (!down(a) && (all || dist(a.x, a.y, me.x, me.y) > 14)) { finishOrder(w, a); Object.assign(a, { pose: null, foe: null, move: null, via: null, moving: false }); beside(sim, a, me.x, me.y); } }

/* ---- rooms ---- */
function wake(w, sim, h) {
  const key = h.id, D = h.dungeon; if (isClear(w, h)) return; let L = w.lairs[key]; if (L?.out.length) return; const [W, H] = h.kind.room, x = h.ox + W / 2, y = h.oy + H / 2 - .6; if (!L || L.left < 1) L = w.lairs[key] = { x, y, n: 0, left: h.end ? 4 : 3 + Math.min(2, Math.floor(roll(w, 'dungeon') * 2 + h.n * .5)), back: NEVER, out: [], boss: !!h.end }; L.n = Math.max(L.n, L.left);
  fill(w, sim, key, L, (i) => L.boss && i === 0 ? { beast: D.boss, lv: D.lv + 1, boss: true } : { beast: D.folk[(i + h.n) % D.folk.length], lv: D.lv + (h.n > 1 ? 1 : 0) }, [W / 2 - 1, H / 2 - 1]);
}
/** Called by every fall of a creature that has a den. */
export function onFall(w, sim, b, L) {
  findWon(w, sim, L, b.lair);
  if (b.boss) L.boss = false; const me = w.people[w.player.person], b0 = bandOf(w);
  if (b.lair === 'break') { if (L.left > 0) return; const D = w.dungeons[w.breakout.key], hall = hallOf(w), pay = Math.min(hall.gold, 30); hall.gold -= pay; const n = share(w, pay); D.pressure = 10; D.warned = 0; w.breakout = null; if (me.guild) me.guild.rep += 10; for (const m of b0?.members || []) bond(w, m, BOND.boss); sim.news.push({ key: 'contained', n }); return; }
  const [key, n] = b.lair.split(':'), d = w.dungeons[key]; if (!d || n === undefined) return; if (b.boss) { d.back = w.clock.tick + REST_DAYS * DAY_TICKS; d.pressure = 0; d.warned = 0; for (const q of Object.values(w.quests)) if (q.kind === 'delve' && q.lair === key) { q.over = true; q.hit[me.id] = 1; } for (const m of b0?.members || []) bond(w, m, BOND.boss); sim.news.push({ key: 'boss', dungeon: key }); }
  if (L.left < 1) { d.clear[n] = w.clock.tick; for (const m of b0?.members || []) bond(w, m, BOND.room); if (!b.boss) sim.news.push({ key: 'room' }); }
}
/** What a chest holds is decided when it is opened, and it is opened once. */
function plunder(w, d, D, n) { d.open[n] = w.clock.tick; const me = w.people[w.player.person], coins = Math.round((8 + D.lv * 5 + roll(w, 'loot') * 10) * (n === D.rooms - 1 ? 2 : 1) * (me.talent === 'language' ? 1.3 : 1)), things = [LOOT[Math.floor(roll(w, 'loot') * LOOT.length)]]; if (n === D.rooms - 1) things.push(LOOT[Math.floor(roll(w, 'loot') * LOOT.length)]); return { coins, things }; }
const sealed = (w, D) => { const d = w.dungeons[D.key]; for (let n = 0; n < D.rooms; n++) { const L = w.lairs[`${D.key}:${n}`]; if (L) { for (const id of L.out) delete w.actors[id]; delete w.lairs[`${D.key}:${n}`]; } } d.clear = {}; d.back = 0; };

export const DELVE = {
  delve(sim, { actor, key }) { const w = sim.world, a = w.actors[actor], h = sim.land.caves.find(c => c.key === key && c.n === 0); if (!a || !h) return no('nothing'); if (dist(a.x, a.y, ...h.door) > 1.8) return no('far'); w.dungeons[key].found = true; const b = bandOf(w); if (b?.trip && b.trip.key === key && !b.trip.lost) endTrip(w, sim, b); cross(w, a, h, true); wake(w, sim, h); gather(w, sim); return yes(); },
  deeper(sim, { actor }) { const w = sim.world, a = w.actors[actor], h = a && caveOf(sim, a), to = h && sim.land.caves.find(c => c.key === h.key && c.n === h.n + 1); if (!to) return no('nothing'); if (!isClear(w, h)) return no('gate_shut'); cross(w, a, to, true); wake(w, sim, to); gather(w, sim); return yes(); },
  open(sim, { actor }) {
    const w = sim.world, a = w.actors[actor], h = a && caveOf(sim, a), c = h && chestAt(h); if (!c || dist(a.x, a.y, c.x, c.y) > REACH + .3) return no('far'); const d = w.dungeons[h.key]; if (d.open[h.n]) return no('empty_chest'); if (!isClear(w, h)) return no('in_fight'); const { coins, things } = plunder(w, d, h.dungeon, h.n), gold = share(w, coins);
    things.forEach((k, i) => addItem(w, k, { x: a.x + (i ? .35 : -.35), y: a.y }, 1, k === 'tunic_worn' ? 0 : undefined)); return yes({ gold });
  },
  /** Lifts a companion who has fallen, or finds those who never came back. */
  help(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], b = bandOf(w), c = actorOf(w, who); if (!a || !b?.members.includes(who) || !near(a, c, REACH + .2)) return no('far');
    if (b.trip?.lost) { if (nearestFoe(w, a, 9)) return no('in_fight'); for (const m of b.members) { bond(w, m, BOND.rescue); const q = actorOf(w, m); q.hp = Math.max(q.hp, vitals(w, sim, q).hp * .5); } endTrip(w, sim, b); sim.news.push({ key: 'found' }); return yes(); }
    if (!down(c)) return no('nothing'); c.pose = null; c.hp = Math.ceil(vitals(w, sim, c).hp * .35); bond(w, who, BOND.help); return yes();
  },
  mend(sim, { actor, place }) { const w = sim.world, a = w.actors[actor], h = sim.land.house(place), p = a && w.people[a.person]; if (!p || !h?.place.wreck) return no('nothing'); if (dist(a.x, a.y, ...h.door) > 1.6) return no('far'); if (w.breakout) return no('in_fight'); if (p.gold < REPAIR) return no('poor'); p.gold -= REPAIR; h.place.gold += REPAIR; delete h.place.wreck; if (p.guild) p.guild.rep += 3; if (h.place.keeper) bond(w, h.place.keeper, 6); return yes(); },

  /* ---- the band ---- */
  invite(sim, { actor, who }) {
    const w = sim.world, a = w.actors[actor], c = actorOf(w, who); if (!a || !near(a, c, 1.7)) return no('far'); const why = unwilling(w, who); if (why === null) return no('no_work'); if (why) return no(why); if (c.pose?.act === 'sleep') return no('asleep'); let b = bandOf(w); if (!b) { const id = newId(w, 'f'); b = w.factions[id] = { id, kind: 'band', leader: a.person, members: [], roles: {}, rule: 25, trip: null }; }
    b.members.push(who); b.roles[who] = COMPANIONS[w.people[who].who].role; finishOrder(w, c); c.pose = null; return yes();
  },
  part(sim, { who }) { const w = sim.world, b = bandOf(w); if (!b?.members.includes(who)) return no('nothing'); if (b.trip) return no('on_trip'); leave(w, sim, b, who); return yes(); },
  role(sim, { who, role }) { const b = bandOf(sim.world); if (!b?.members.includes(who) || !ROLES.includes(role)) return no('nothing'); b.roles[who] = role; return yes(); },
  rule(sim, { rule }) { const b = bandOf(sim.world); if (!b || !RULES.includes(rule)) return no('nothing'); b.rule = rule; return yes(); },
  /** The band goes alone. Up to two potions from the player's pack go with them. */
  send(sim, { actor, key }) {
    const w = sim.world, a = w.actors[actor], b = bandOf(w), D = dungeonsOf(w.seed).find(d => d.key === key), d = w.dungeons[key]; if (!b || b.members.length < 2) return no('too_few'); if (b.trip) return no('on_trip'); if (!D || !d.found) return no('nothing'); if (danger(w)) return no('in_fight'); if (caveOf(sim, a)) return no('indoors'); if (mates(w).some(c => down(c) || c.hp < vitals(w, sim, c).hp * .5)) return no('weary'); if (next(D, d) === null) return no('all_clear');
    let potions = 0; for (const i of Object.values(w.items)) while (potions < 2 && w.items[i.id] && i.kind === 'potion_red' && i.at.person === a.person) { potions++; if (--i.n < 1) delete w.items[i.id]; } sim.changed(a.person);
    b.trip = { key, potions, lost: null }; const m = sim.land.mouths.find(q => q.key === key); mates(w).forEach((c, i) => { finishOrder(w, c); Object.assign(c, { pose: null, foe: null, move: null, moving: false, x: m.door[0] + (i - 1) * 1.1, y: m.door[1] + 1, dir: 'NE' }); }); schedule(w, DAY_TICKS * (.35 + .1 * D.rooms), 'tripback', { key }); return yes({ potions });
  },
};
const next = (D, d) => { for (let n = 0; n < D.rooms; n++) if (!d.clear[n]) return n; return null; };
export const chestAt = h => { const f = h.kind.furniture.find(q => q[0] === 'chest'); return f ? { x: h.ox + f[1] + .45, y: h.oy + f[2] + .9 } : null; };
export const chance = (w, b, D, n) => Math.max(.05, Math.min(.97, .85 + (b.members.reduce((s, m) => s + levelOf(w.people[m].xp), 0) / b.members.length + b.members.length * .8 + b.trip.potions * .5 - D.lv - (n === D.rooms - 1 ? 3 : 0)) * .07));
function endTrip(w, sim, b) { b.trip = null; for (const c of mates(w)) if (!down(c)) c.pose = null; gather(w, sim); }
function leave(w, sim, b, who) { b.members = b.members.filter(m => m !== who); delete b.roles[who]; const c = actorOf(w, who); c.foe = null; c.via = null; delete c.weary; if (!b.members.length) delete w.factions[b.id]; }
/** Called when a companion was not helped in time: carried home, and in bed for a day. */
export function lostMate(w, sim, person) { const b = bandOf(w); if (!b?.members.includes(person)) return; leave(w, sim, b, person); w.people[person].hurtUntil = w.clock.tick + DAY_TICKS; bond(w, person, BOND.fell); sim.news.push({ key: 'mate_home', who: person }); }
/** The player is down in the dark. Companions who still stand carry them out; alone, some coins stay behind and wait to be fetched. True if saved. */
export function carriedOut(w, sim, a) {
  const h = caveOf(sim, a); if (!h) return false; const up = mates(w).filter(c => !down(c) && sim.land.inside(c.x, c.y) === h && !bandOf(w).trip); if (up.length) { a.x = h.door[0]; a.y = h.door[1]; a.pose = null; a.hp = Math.ceil(vitals(w, sim, a).hp * .35); a.fx = {}; a.move = null; for (const id in w.actors) if (w.actors[id].foe === a.id) w.actors[id].foe = null; for (const c of up) bond(w, c.person, 2); gather(w, sim); sim.news.push({ key: 'saved', who: up[0].person }); return true; }
  const p = w.people[a.person], n = Math.floor(p.gold * .3); if (n > 0) { p.gold -= n; addItem(w, 'coins', { x: a.x, y: a.y }, n); sim.news.push({ key: 'left_coins', n }); } return false;
}

/* ---- every tick ---- */
/** Who a companion turns against, by role. */
export function quarry(w, a) { const b = bandOf(w), me = playerActor(w), role = b.roles[a.person]; if (b.trip || a.weary) return null; if (role === 'hunt') return nearestFoe(w, a, 7); const n = nearestFoe(w, a, 6.5); if (!n) return null; for (const id in w.actors) { const f = w.actors[id]; if (f.beast && (f.foe === me.id || b.members.some(m => w.people[m].actor === f.foe)) && dist(f.x, f.y, a.x, a.y) < 7) return f; } return w.actors[me.foe]?.beast ? w.actors[me.foe] : null; }
export function band(w, sim) {
  const now = w.clock.tick, me = playerActor(w), b = bandOf(w); if (now % 10 === 0) underground(w, sim, me); if (!b) return; if (b.trip) { for (const c of mates(w)) { c.foe = null; c.moving = false; } return; }
  const away = sim.land.inside(me.x, me.y); b.members.forEach((m, i) => {
    const a = actorOf(w, m); if (!a || down(a)) return; const v = vitals(w, sim, a); if (a.hp < v.hp * b.rule / 100) a.weary = true; else if (a.weary && a.hp > v.hp * .6) delete a.weary; if (a.weary) a.foe = null;
    if (sim.land.inside(a.x, a.y) !== away || dist(a.x, a.y, me.x, me.y) > 14) { if (!down(me)) { Object.assign(a, { foe: null, move: null, via: null, pose: null }); beside(sim, a, me.x, me.y); } return; }
    if (b.roles[m] === 'aid' && !a.move && !(a.cd.mend > now) && a.mp >= 12 && skillsOf(w.people[m]).includes('mend')) { const hurt = [me, ...mates(w)].filter(c => !down(c) && dist(c.x, c.y, a.x, a.y) < 6 && c.hp < vitals(w, sim, c).hp * .6).sort((p, q) => p.hp - q.hp)[0]; if (hurt) { a.mp -= 12; a.cd.mend = now + 5 * TPS; heal(w, sim, hurt, 18 + v.at.will * 1.5 + v.lv * 1.5); sim.sparks.push({ t: 'ring', x: hurt.x, y: hurt.y, r: .8, look: 'light' }); } }
    if (a.foe || a.move) return; if (a.pose) a.pose = null; const [u, q] = FORTH[i], X = sim.land.free(me.x + u, me.y + q) ? me.x + u : me.x, Y = X === me.x ? me.y : me.y + q, d = dist(a.x, a.y, X, Y); if (d > (a.moving ? .35 : 1.3)) step(w, sim, a, X, Y, Math.min(5, 2.75 + Math.max(0, d - 2) * .5)); else { a.moving = false; a.step = 0; }
  });
}
function underground(w, sim, me) {
  const h = caveOf(sim, me); if (h) { wake(w, sim, h); return; } if (me.y > ROOM_Y - 8) return;
  for (const m of sim.land.mouths) if (!w.dungeons[m.key].found && dist(me.x, me.y, ...m.door) < 13) { w.dungeons[m.key].found = true; sim.news.push({ key: 'dungeon_found', dungeon: m.key }); }
  const L = w.breakout && w.lairs.break; if (L && !L.out.length && L.left > 0 && dist(L.x, L.y, me.x, me.y) < 34) { const D = dungeonsOf(w.seed).find(q => q.key === w.breakout.key); fill(w, sim, 'break', L, i => L.boss && i === 0 ? { beast: D.boss, lv: D.lv + 1, boss: true } : { beast: D.folk[i % D.folk.length], lv: D.lv + 1 }, [2.5, 2]); }
}

/* ---- days ---- */
/** Dungeons near people fill up when nobody goes in: two warnings, then they come out. */
HANDLERS.pressure = (w, _, sim) => {
  schedule(w, DAY_TICKS, 'pressure', {}); const me = playerActor(w), hero = w.people[w.player.person], b = bandOf(w);
  for (const D of dungeonsOf(w.seed)) {
    const d = w.dungeons[D.key], inHere = sim.land.inside(me.x, me.y)?.key === D.key || b?.trip?.key === D.key; if (d.back && d.back <= w.clock.tick && !inHere) sealed(w, D); if (!D.rate || !hero.guild || d.back || w.breakout) continue; d.pressure = Math.min(100, d.pressure + D.rate);
    const stage = WARN.filter(n => d.pressure >= n).length; if (stage > d.warned) { d.warned = stage; d.found = true; sim.news.push({ key: 'warn' + stage, dungeon: D.key }); }
    if (d.pressure >= 100) { const [x, y] = outdoors(w.seed, 'trail'); w.breakout = { key: D.key, since: w.clock.tick }; w.lairs.break = { x, y, n: 7, left: 7, back: NEVER, out: [], boss: true }; const shop = Object.values(w.places).find(p => p.kind === 'shop'); shop.wreck = w.clock.tick + 6 * DAY_TICKS; sim.news.push({ key: 'break', dungeon: D.key }); }
  }
  for (const p of Object.values(w.places)) if (p.wreck && p.wreck <= w.clock.tick) delete p.wreck;
  if (w.breakout) { const shop = Object.values(w.places).find(p => p.kind === 'shop'); if (w.clock.tick > w.breakout.since) for (const i of Object.values(w.items).filter(i => i.at.place === shop.id).slice(0, 2)) delete w.items[i.id]; if (w.clock.tick - w.breakout.since >= BREAK_DAYS * DAY_TICKS && !w.lairs.break.out.length) { delete w.lairs.break; const d = w.dungeons[w.breakout.key]; d.pressure = 30; d.warned = 0; w.breakout = null; if (hero.guild) hero.guild.rep = Math.max(0, hero.guild.rep - 5); sim.news.push({ key: 'driven_off' }); } }
  if (b && !b.trip) for (const m of [...b.members]) { const tie = RESIDENT[w.people[m].who].tie; if (tie?.[1] === 'rival' && b.members.some(o => w.people[o].who === tie[0])) { bond(w, m, BOND.quarrel); sim.news.push({ key: 'quarrel', who: m }); } if (bondOf(w.people[m]) < LEAVE) { leave(w, sim, b, m); sim.news.push({ key: 'walked', who: m }); } }
};
/** The band has been away long enough: room by room, what became of them. */
HANDLERS.tripback = (w, { key }, sim) => {
  const b = bandOf(w); if (!b?.trip || b.trip.key !== key || b.trip.lost !== null) return; const D = dungeonsOf(w.seed).find(q => q.key === key), d = w.dungeons[key], p = w.people[w.player.person]; let coins = 0, rooms = 0, n; const things = [];
  while ((n = next(D, d)) !== null) {
    if (roll(w, 'trip') < chance(w, b, D, n)) { rooms++; const L = w.lairs[`${key}:${n}`]; if (L) { for (const id of L.out) delete w.actors[id]; delete w.lairs[`${key}:${n}`]; } d.clear[n] = w.clock.tick; for (const m of b.members) { w.people[m].xp += D.lv * 12; sim.changed(m); bond(w, m, BOND.room); } if (sim.land.caves.find(c => c.key === key && c.n === n).chest && !d.open[n]) { const c = plunder(w, d, D, n); coins += c.coins; things.push(...c.things); } if (n === D.rooms - 1) { d.back = w.clock.tick + REST_DAYS * DAY_TICKS; d.pressure = 0; d.warned = 0; } continue; }
    for (const m of b.members) { const a = actorOf(w, m); a.hp = Math.max(1, a.hp * .5); } if (roll(w, 'trip') < .3 + b.rule / 100) break;   // the careful ones turn back in time
    b.trip.lost = n; const h = sim.land.caves.find(c => c.key === key && c.n === n), L = w.lairs[h.id]; if (L) { for (const id of L.out) delete w.actors[id]; L.out = []; } mates(w).forEach((a, i) => { a.x = h.ox + h.kind.room[0] / 2 + (i - 1) * .9; a.y = h.oy + .75; if (!sim.land.free(a.x, a.y)) beside(sim, a, h.ox + h.kind.room[0] / 2, h.oy + 1.4); a.dir = 'SW'; a.pose = { act: 'sit', x: a.x, y: a.y }; }); schedule(w, 3 * DAY_TICKS, 'limp', { key }); break;
  }
  const room = () => { const s = sim.space(p.id); return s.used < s.room; }; for (const k of things) if (room()) addItem(w, k, { person: p.id }); else coins += ITEMS[k].worth; sim.changed(p.id);
  if (b.trip.lost !== null) { const n = Math.floor(coins / 2); p.gold += n; sim.news.push({ key: 'trip_lost', dungeon: key }); return; } b.trip = null; const mineNow = share(w, coins); gather(w, sim); sim.news.push({ key: rooms ? 'trip_back' : 'trip_empty', n: mineNow, k: rooms });
};
/** Nobody came for them. They make it home by themselves, and remember it. */
HANDLERS.limp = (w, { key }, sim) => { const b = bandOf(w); if (!b?.trip || b.trip.key !== key || b.trip.lost === null) return; b.trip = null; for (const m of [...b.members]) { bond(w, m, BOND.lost); w.people[m].hurtUntil = w.clock.tick + DAY_TICKS; const a = actorOf(w, m), h = sim.land.houses.find(q => q.id === w.people[m].home); leave(w, sim, b, m); a.pose = null; if (h) cross(w, a, h, true); } sim.news.push({ key: 'limped' }); };
