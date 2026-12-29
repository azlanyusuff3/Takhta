// Fighting: aiming, winding up, hitting, states, falling and getting up again. Runs on ticks only; no trigonometry, so every browser agrees.
import { DAY_TICKS, DT, TPS } from '../core/clock.js';
import { clamp, dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { ABILITIES, BEASTS, DEEDS, EVOLVE, HIDDEN, STEPS_UP, USABLE, WEAPONS, levelOf } from '../data/combat.js';
import { ITEMS } from '../data/items.js';
import { findPath } from '../world/path.js';
import { lairsNear } from '../world/lairs.js';
import { densNear } from '../world/finds.js';
import { ROOM_Y } from '../world/land.js';
import { addItem, newId, playerActor } from '../world/world.js';
import { WALK, facing, finishOrder, moveBody } from './movement.js';
import { body, evolved, gripOf, levelOfActor, skillsOf, vitals } from './body.js';
import { wornBy } from './person.js';
import { spotOf, take } from './places.js';
import { onKill } from './quests.js';
import { carriedOut, lostMate, onFall, quarry } from './dungeon.js';
import { RUNES } from '../data/craft.js';
import { petFell, petLearns, ramble } from './pets.js';
import { bond, follows } from './bond.js';
import { BOND } from '../data/dungeon.js';
import { TITLES } from '../data/guild.js';

const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more }), T = s => Math.round(s * TPS), AIM = { SW: [0, 1], SE: [1, 0], NE: [0, -1], NW: [-1, 0] }, UP = 34, GONE = 50, LEASH = 15;
export const down = a => a.pose?.act === 'down';
export const has = (w, a, k) => a.fx[k] !== undefined && a.fx[k].until > w.clock.tick;

const abilityOf = (w, a, k) => k === 'basic' ? WEAPONS[gripOf(w, a)] : ABILITIES[k];

/* ---- sides ---- */
const side = (w, a) => a.beast && !a.owner ? 'wild' : 'folk';
export function hostile(w, a, b) { if (a === b || down(b) || down(a) || w.people[a.person]?.wild || w.people[b.person]?.wild) return false; const d = w.duel; if (d && (a.id === d.a && b.id === d.b || a.id === d.b && b.id === d.a)) return true; if (yard(a) !== yard(b)) { const c = yard(a) ? b : a; return c.id === w.player.actor || c.owner === w.player.person; } return side(w, a) !== side(w, b); }
const yard = a => a.lair === 'trial';   // training constructs fight only the one on trial
const same = (a, b) => (a.y > ROOM_Y - 8) === (b.y > ROOM_Y - 8);
export function nearestFoe(w, a, R) { let best = null, bd = R; for (const id in w.actors) { const b = w.actors[id]; if (Math.abs(b.x - a.x) > R || Math.abs(b.y - a.y) > R || !hostile(w, a, b) || has(w, b, 'hidden') || b.beast && a.id !== w.player.actor && b.liking && has(w, b, 'calm') || b.pose?.act === 'sleep' && a.beast) continue; const d = dist(a.x, a.y, b.x, b.y); if (d < bd) { bd = d; best = b; } } return best; }
const rOf = a => a.beast ? BEASTS[a.beast].r : .28;

/* ---- harm and help ---- */
function power(w, sim, a, A) {
  const v = vitals(w, sim, a); let n; if (a.beast) n = (A.base || 5) * (1 + .14 * (a.lv - 1)) * (a.boss ? 1.2 : 1) * (a.might || 1); else { const W = WEAPONS[gripOf(w, a)], base = A.base ?? 8 + W.base * .15; n = (base + v.at[A.stat] * .8 + v.lv * 1.1) * (A.mul ?? 1) * v.edge; }
  n *= .9 + .2 * roll(w, 'combat'); if (has(w, a, 'might')) n *= 1.3; if (a.move?.plus) n *= EVOLVE.power;
  const sly = has(w, a, 'hidden'), crit = !a.beast && (sly || roll(w, 'combat') < .03 + v.at.agi * .008); return { n: crit ? n * 1.7 : n, crit };
}
const spark = (sim, s) => { sim.sparks.push(s); if (sim.sparks.length > 120) sim.sparks.shift(); };
export function harm(w, sim, b, { n, crit }, from, fx) {
  if (!w.actors[b.id] || down(b)) return 0; if (b.move?.k === 'dodge' && w.clock.tick < b.move.safe) { spark(sim, { t: 'miss', x: b.x, y: b.y }); return 0; }
  const v = vitals(w, sim, b); n *= 100 / (100 + v.guard * 6); if (has(w, b, 'guard')) n *= .45; if (b.beast && TITLES[w.people[from?.person]?.guild?.title]?.beast?.includes(b.beast)) n *= 1.1; n = Math.max(1, Math.round(n)); b.hp = Math.max(0, b.hp - n); b.hurt = w.clock.tick; spark(sim, { t: 'hit', x: b.x, y: b.y, n, crit, me: b.id === w.player.actor });
  if (b.pose) sim.rouse(w, b, sim); if (from) {
    const by = from.owner || from.person; if (b.beast && by) b.tally[by] = (b.tally[by] || 0) + n; if (from.id !== b.id && hostile(w, b, from)) { if (!b.foe || !w.actors[b.foe]) b.foe = from.id; if (b.beast) for (const id of w.lairs[b.lair]?.out || []) { const c = w.actors[id]; if (c && !c.foe && dist(b.x, b.y, c.x, c.y) < 7) c.foe = from.id; } }
    const p = w.people[from.person]; if (p?.talent === 'absorption' && !(from.cd.absorb > w.clock.tick)) { from.mp = Math.min(vitals(w, sim, from).mp, from.mp + 3); from.cd.absorb = w.clock.tick + TPS; } if (b.id === w.player.actor) (w.people[b.person].touched = true);
  }
  if (fx) for (const k in fx) give(w, b, k, fx[k], from);
  const d = w.duel; if (d && (b.id === d.a || b.id === d.b)) { if (b.hp <= v.hp * .2) endDuel(w, sim, b.id); return n; } if (w.trial && b.id === w.player.actor && b.hp < 1) { b.hp = 1; return n; } if (b.hp <= 0) fall(w, sim, b); return n;
}
export function heal(w, sim, a, n) { const v = vitals(w, sim, a), m = Math.min(v.hp - a.hp, Math.round(n)); if (m <= 0) return 0; a.hp += m; spark(sim, { t: 'heal', x: a.x, y: a.y, n: m }); return m; }
function give(w, a, k, s, from) { const until = w.clock.tick + T(s); a.fx[k] = { until: Math.max(until, a.fx[k]?.until || 0) }; if (from) a.fx[k].by = from.id; if (k === 'stun' && a.move && !(w.clock.tick >= a.move.hit)) a.move = null; if (k === 'calm') { a.foe = null; a.move = null; } }

/* ---- falling ---- */
function fall(w, sim, b) {
  b.move = b.next = null; b.foe = null; b.auto = false; b.via = null; b.fx = {}; finishOrder(w, b); delete sim.steer[b.id];
  if (!b.beast) { b.hp = 0; b.moving = false; b.pose = { act: 'down', x: b.x, y: b.y, until: w.clock.tick + T(follows(w, b.person) ? 18 : 3) }; if (b.id === w.player.actor) sim.news.push({ key: 'down' }); return; }
  spark(sim, { t: 'fall', x: b.x, y: b.y, beast: b.beast, dir: b.dir }); delete w.actors[b.id]; delete sim.vital[b.id]; if (b.owner) { petFell(w, sim, b); return; }
  const L = w.lairs[b.lair]; if (L) { L.out = L.out.filter(i => i !== b.id); L.left--; L.back = w.clock.tick + Math.round(DAY_TICKS * (1 + roll(w, 'lairs'))); if (yard(b)) return; onKill(w, b, L); onFall(w, sim, b, L); }
  const K = BEASTS[b.beast], xp = Math.round((K.xp || 40) * (b.boss ? 3 : 1) * (1 + .3 * (b.lv - 1))); if (b.tally[w.player.person]) petLearns(w, sim, xp); for (const id in b.tally) if (w.people[id]) reward(w, sim, w.people[id], xp, b, L);
  K.drops.forEach(([kind, chance, most], i) => { if (roll(w, 'loot') < chance) { const n = 1 + Math.floor(roll(w, 'loot') * most), [ox, oy] = [[0, 0], [.4, 0], [0, .4]][i], ok = sim.land.free(b.x + ox, b.y + oy, .1); addItem(w, kind, { x: b.x + (ok ? ox : 0), y: b.y + (ok ? oy : 0) }, ITEMS[kind].stack ? n : 1); } });
}
function reward(w, sim, p, xp, b, L) {
  const was = levelOf(p.xp), a = w.actors[p.actor]; p.xp += xp; p.wins = (p.wins || 0) + 1; const now = levelOf(p.xp), mine = p.id === w.player.person; if (now > was) { sim.changed(p.id); if (a && !down(a)) a.hp = vitals(w, sim, a).hp; if (mine) sim.news.push({ key: 'level', n: now }); } if (!mine) return;
  p.beaten[b.beast] = (p.beaten[b.beast] || 0) + 1; deed(w, sim, 'first_blood'); if (a && a.hp > 0 && a.hp < vitals(w, sim, a).hp * .1) deed(w, sim, 'close_call'); if ((p.beaten.wolf || 0) + (p.beaten.goblin || 0) + (p.beaten.slinger || 0) >= 25) deed(w, sim, 'forest_guard');
  if (b.beast === 'wolf') { p.pack = [...(p.pack || []), w.clock.tick].filter(t => t > w.clock.tick - T(10)); if (p.pack.length > 2) deed(w, sim, 'pack_breaker'); } if (L && L.left < 1) { if (!p.touched) deed(w, sim, 'untouched'); p.touched = false; }
}
export function deed(w, sim, k) { const p = w.people[w.player.person]; if (!DEEDS.includes(k) || p.deeds[k]) return; p.deeds[k] = w.clock.tick; sim.changed(p.id); sim.news.push({ key: 'deed', deed: k }); }
/** After lying down for a moment: the player is carried to the inn, a resident goes home. Nothing is lost except a few coins for the bed. */
export function carry(w, sim, a) {
  if (a.id === w.player.actor) { if (carriedOut(w, sim, a)) return; } else lostMate(w, sim, a.person);
  const me = a.id === w.player.actor, p = w.people[a.person], h = sim.land.houses.find(q => me ? q.place.kind === 'inn' : q.id === p.home), v = vitals(w, sim, a); a.hp = Math.ceil(v.hp * .5); a.sp = v.sp; a.fx = {}; a.move = null; if (!h) { a.pose = null; return; }
  for (const id in w.actors) { const o = w.actors[id]; if (o.foe === a.id) o.foe = null; if (o.owner === a.person && !o.pet) delete w.actors[id]; }
  const s = spotOf(sim.land, h, 'bed' + (me ? h.kind.bed : p.bed)); a.x = s.x; a.y = s.y; take(a, s, { until: w.clock.tick + Math.round(DAY_TICKS / 12) }); if (me) { const fee = Math.min(3, p.gold); p.gold -= fee; h.place.gold += fee; p.touched = false; sim.news.push({ key: 'carried', n: fee }); }
}

/* ---- sparring ---- */
export function startDuel(w, sim, a, b) { w.duel = { a: a.id, b: b.id, hpa: a.hp, hpb: b.hp, until: w.clock.tick + T(90) }; for (const c of [a, b]) { const v = vitals(w, sim, c); if (c.pose) sim.rouse(w, c, sim); finishOrder(w, c); c.hp = v.hp; c.sp = v.sp; c.mp = v.mp; c.fx = {}; c.move = null; } a.foe = b.id; b.foe = a.id; }
export function endDuel(w, sim, loser) {
  const d = w.duel; w.duel = null; const a = w.actors[d.a], b = w.actors[d.b]; for (const [c, hp] of [[a, d.hpa], [b, d.hpb]]) if (c) { c.hp = Math.max(1, Math.min(hp, vitals(w, sim, c).hp)); c.fx = {}; c.move = null; c.foe = null; c.auto = false; c.via = null; }
  for (const id in w.shots) if ([d.a, d.b].includes(w.shots[id].by)) delete w.shots[id]; for (const id in w.actors) if (w.actors[id].owner) w.actors[id].foe = null; if (!a || !b || !loser) { sim.news.push({ key: 'spar_draw' }); return; }
  const p = w.people[a.person], won = loser === d.b, first = p.spar[b.person] !== Math.floor(w.clock.tick / DAY_TICKS); p.spar[b.person] = Math.floor(w.clock.tick / DAY_TICKS); const xp = first ? (won ? 12 : 6) : 0; if (first) bond(w, b.person, BOND.spar); if (xp) { const was = levelOf(p.xp); p.xp += xp; if (levelOf(p.xp) > was) { sim.changed(p.id); sim.news.push({ key: 'level', n: levelOf(p.xp) }); } } if (won) deed(w, sim, 'sparring'); sim.news.push({ key: won ? 'spar_won' : 'spar_lost', n: xp });
}

/* ---- acting ---- */
/** Begins an attack or ability. Costs are paid here, the effect comes after the wind-up. */
export function begin(w, sim, a, k, foe) {
  const now = w.clock.tick, A = abilityOf(w, a, k); if (a.move || down(a)) return no('busy'); if (has(w, a, 'stun')) return no('stunned'); if (a.cd[k] > now) return no('cooling'); if (a.sp < (A.sp || 0)) return no('tired'); if (a.mp < (A.mp || 0)) return no('no_mana');
  const far = A.range || A.reach; if (['shot', 'zone', 'chain', 'blink', 'bolt'].includes(A.type) && !(foe && dist(a.x, a.y, foe.x, foe.y) <= far + 1)) return no('no_foe'); if (A.beasts && !foe.beast) return no('not_beast'); if (A.pose === 'draw' && !a.beast && gripOf(w, a) !== 'bow') return no('need_bow');
  let [ux, uy] = AIM[a.dir]; if (foe) { const d = dist(a.x, a.y, foe.x, foe.y); if (d > .01) { ux = (foe.x - a.x) / d; uy = (foe.y - a.y) / d; a.dir = facing(ux, uy, a.dir); } }
  a.riding = null; if (a.pose) sim.rouse(w, a, sim); finishOrder(w, a); a.moving = false; const p = w.people[a.person], plus = !!p && evolved(p).includes(k); a.sp -= A.sp || 0; a.mp -= A.mp || 0; if (A.sp) a.cd.tired = now + T(.8); if (A.cd) a.cd[k] = now + T(A.cd * (plus ? EVOLVE.haste : 1));
  if (p && k !== 'basic') p.uses[k] = (p.uses[k] || 0) + 1; const wind = T(A.wind); a.move = { k, t0: now, hit: now + wind, end: now + wind + T(A.rest) + (A.hits ? (A.hits - 1) * 3 : 0) + T(A.run || 0), ux, uy, n: 0, seen: [] }; if (foe) Object.assign(a.move, { foe: foe.id, x: foe.x, y: foe.y }); if (plus) a.move.plus = true; return yes();
}
export function dodge(w, sim, a, x, y) {
  const now = w.clock.tick; if (down(a) || has(w, a, 'stun') || has(w, a, 'root')) return no('stunned'); if (a.move && (a.move.k === 'dodge' || now >= a.move.hit && now < a.move.hit + 2)) return no('busy'); if (a.cd.dodge > now) return no('cooling'); if (a.sp < 18) return no('tired');
  const l = Math.sqrt(x * x + y * y); let ux, uy; if (l > .01) { ux = x / l; uy = y / l; } else { const f = w.actors[a.foe], d = f ? dist(a.x, a.y, f.x, f.y) : 0; if (d > .01) { ux = (a.x - f.x) / d; uy = (a.y - f.y) / d; } else { const v = AIM[a.dir]; ux = -v[0]; uy = -v[1]; } }
  if (a.pose) sim.rouse(w, a, sim); finishOrder(w, a); a.sp -= 18; a.cd.tired = now + T(.8); a.cd.dodge = now + T(.7); a.move = { k: 'dodge', t0: now, hit: now + 99, end: now + 7, safe: now + 7, ux, uy, n: 0, seen: [] }; if (l > .01) a.dir = facing(ux, uy, a.dir); return yes();
}
/** The mark on the weapon in hand works with every plain blow. */
const runeOf = (w, a) => a.person ? RUNES[wornBy(w, a.person).main?.rune]?.fx : undefined;
const foes = (w, a) => Object.values(w.actors).filter(b => hostile(w, a, b) && same(a, b)), friends = (w, a, r) => Object.values(w.actors).filter(b => (b === a || side(w, a) === side(w, b) && !hostile(w, a, b) && same(a, b) && dist(a.x, a.y, b.x, b.y) <= r) && !down(b));
function resolve(w, sim, a, m, A) {
  const hit = (b, k = 1) => { const q = power(w, sim, a, A); q.n *= k; const n = harm(w, sim, b, q, a, m.k === 'basic' ? runeOf(w, a) : A.fx); if (n && A.push && w.actors[b.id]) { const d = dist(a.x, a.y, b.x, b.y) || 1; for (let i = 0; i < 4; i++) moveBodyKeep(sim, b, (b.x - a.x) / d * A.push / 4, (b.y - a.y) / d * A.push / 4); } return n; };
  switch (A.type) {
    case 'strike': spark(sim, { t: 'arc', x: a.x, y: a.y, ux: m.ux, uy: m.uy, r: A.reach, arc: A.arc, look: A.look }); for (const b of foes(w, a)) { const d = dist(a.x, a.y, b.x, b.y); if (d <= A.reach + rOf(b) && (d < .35 || ((b.x - a.x) * m.ux + (b.y - a.y) * m.uy) / d >= A.arc)) hit(b); } if (++m.n < (A.hits || 1)) m.hit += 3; break;
    case 'nova': spark(sim, { t: 'ring', x: a.x, y: a.y, r: A.r, look: A.look }); for (const b of foes(w, a)) if (dist(a.x, a.y, b.x, b.y) <= A.r + rOf(b)) hit(b); if (A.heal) for (const b of friends(w, a, A.r)) heal(w, sim, b, gift(w, sim, a, A.heal)); if (A.self) for (const k in A.self) give(w, a, k, A.self[k]); break;
    case 'gift': for (const b of friends(w, a, A.r)) { if (A.cleanse) for (const k of ['burn', 'poison', 'chill', 'root', 'stun']) delete b.fx[k]; if (A.heal) heal(w, sim, b, gift(w, sim, a, A.heal)); if (A.spirit) b.sp = Math.min(vitals(w, sim, b).sp, b.sp + A.spirit); for (const k in A.fx || {}) give(w, b, k, A.fx[k]); spark(sim, { t: 'ring', x: b.x, y: b.y, r: .8, look: 'light' }); } if (A.fx?.hidden) for (const b of Object.values(w.actors)) if (b.foe === a.id && b.beast) b.foe = null; break;
    case 'shot': { const f = m.foe && w.actors[m.foe]; if (f && !down(f)) { const d = dist(a.x, a.y, f.x, f.y); if (d > .01) { m.ux = (f.x - a.x) / d; m.uy = (f.y - a.y) / d; } } const n = A.n || 1, q = power(w, sim, a, A); for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * .22, c = 1 - s * s / 2, id = newId(w, 's'); w.shots[id] = { id, x: a.x + m.ux * .3, y: a.y + m.uy * .3, vx: (m.ux * c - m.uy * s) * A.speed * DT, vy: (m.ux * s + m.uy * c) * A.speed * DT, by: a.id, k: m.k, grip: m.k === 'basic' ? gripOf(w, a) : '', n: q.n, crit: q.crit, until: w.clock.tick + T(A.range * 1.15 / A.speed), seen: [] }; } break; }
    case 'zone': { const f = m.foe && w.actors[m.foe], id = newId(w, 's'), q = power(w, sim, a, A); w.shots[id] = { id, zone: true, x: f ? f.x : m.x, y: f ? f.y : m.y, r: A.r, by: a.id, k: m.k, grip: '', n: q.n, crit: q.crit, at: w.clock.tick + T(A.delay), from: w.clock.tick, left: A.ticks || 1 }; break; }
    case 'chain': { let from = a, f = w.actors[m.foe]; const seen = []; for (let i = 0; i < A.jumps && f; i++) { spark(sim, { t: 'bolt', x: from.x, y: from.y, x1: f.x, y1: f.y }); seen.push(f.id); from = { x: f.x, y: f.y }; hit(f, 1 - i * .18); f = foes(w, a).filter(b => !seen.includes(b.id) && dist(from.x, from.y, b.x, b.y) < 4).sort((p, q) => dist(from.x, from.y, p.x, p.y) - dist(from.x, from.y, q.x, q.y))[0]; } break; }
    case 'bolt': { const f = w.actors[m.foe]; if (f) { spark(sim, { t: 'ring', x: f.x, y: f.y, r: .9, look: 'light' }); for (const k in A.fx) give(w, f, k, A.fx[k]); } break; }
    case 'blink': { const f = w.actors[m.foe]; if (!f) break; spark(sim, { t: 'ring', x: a.x, y: a.y, r: .7, look: 'dark' }); for (const k of [1, .8, -.9]) { const x = f.x + m.ux * k, y = f.y + m.uy * k; if (sim.land.free(x, y)) { a.x = x; a.y = y; break; } } a.dir = facing(f.x - a.x, f.y - a.y, a.dir); hit(f); break; }
    case 'call': for (let i = 0; i < A.n; i++) { const [ox, oy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i], ok = sim.land.free(a.x + ox, a.y + oy), id = newId(w, 'a'), b = w.actors[id] = body(a.x + (ok ? ox : 0), a.y + (ok ? oy : 0), { id, beast: A.kind, lv: levelOfActor(w, a), owner: a.person, until: w.clock.tick + T(A.lasts), tally: {} }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; b.foe = a.foe; spark(sim, { t: 'ring', x: b.x, y: b.y, r: .8, look: 'light' }); } break;
  }
}
const gift = (w, sim, a, n) => { const v = vitals(w, sim, a); return n + (v.at ? v.at.will * 1.5 : 0) + v.lv * 1.5; };
function moveBodyKeep(sim, b, dx, dy) { const d = b.dir; moveBody(sim.land, b, dx, dy); b.dir = d; }

const speedOf = (w, a) => (has(w, a, 'stun') || has(w, a, 'root') ? 0 : 1) * (has(w, a, 'chill') ? .55 : 1) * (has(w, a, 'haste') ? 1.3 : 1);
export const slowed = speedOf;
export { step };
/** Steps towards a point, around obstacles. Returns the distance covered. */
function step(w, sim, a, x, y, v) {
  v *= DT * speedOf(w, a); if (v <= 0) { a.moving = false; return 0; } if ((w.clock.tick + +a.id.slice(1)) % 10 === 0) { a.via = null; if (!sim.land.lineFree(a.x, a.y, x, y, .2)) { const p = findPath(sim.land, a.x, a.y, x, y, 700); if (p.length) a.via = p[0]; } }
  let [tx, ty] = a.via || [x, y]; if (a.via && dist(a.x, a.y, tx, ty) < .15) { a.via = null; tx = x; ty = y; } const d = dist(a.x, a.y, tx, ty); if (d < .02) return 0; const g = moveBody(sim.land, a, (tx - a.x) / d * Math.min(v, d), (ty - a.y) / d * Math.min(v, d)); a.moving = g > .004; a.step = a.moving ? a.step + g : 0; return g;
}
/** Fights whoever a.foe is: closes in, then uses what is ready. */
function fight(w, sim, a, list, v, basic) {
  const f = w.actors[a.foe], d = dist(a.x, a.y, f.x, f.y), crowd = a.beast && Object.values(w.actors).filter(b => b !== a && b.beast && b.foe === a.foe && b.move && w.clock.tick < b.move.hit).length > 1;   // two may wind up at once, so a pack stays readable
  if (!crowd) for (const k of list) { const A = abilityOf(w, a, k); if (a.cd[k] > w.clock.tick) continue; if (A.type === 'gift') { if (A.heal && a.hp > vitals(w, sim, a).hp * .6) continue; } else if (d > (A.range || A.reach) + rOf(f) * .8) continue; const r = begin(w, sim, a, k, f); if (r.ok) return; }
  const A = basic && WEAPONS[gripOf(w, a)], want = A ? (A.range ? A.range * .85 : A.reach * .85 + rOf(f) * .5) : Math.max(...list.map(k => ABILITIES[k].range || ABILITIES[k].reach)) * .8; if (A && d <= (A.range || A.reach) + rOf(f) * .8) { if (begin(w, sim, a, 'basic', f).ok) return; } if (d > want) step(w, sim, a, f.x, f.y, v); else { a.moving = false; a.step = 0; a.dir = facing(f.x - a.x, f.y - a.y, a.dir); }
}
function wild(w, sim, a) {
  const B = BEASTS[a.beast], L = w.lairs[a.lair], home = a.owner ? w.actors[w.people[a.owner]?.actor] : L && { x: L.x, y: L.y }; if (a.pet) { if (ramble(w, sim, a, B.speed)) return; if (!home || !same(home, a) || down(home)) { a.foe = null; a.moving = false; return; } } else if (a.owner && (!home || a.until <= w.clock.tick || down(home) || !same(home, a))) { spark(sim, { t: 'ring', x: a.x, y: a.y, r: .7, look: 'light' }); delete w.actors[a.id]; return; }
  const f = w.actors[a.foe]; if (a.foe && (!f || !hostile(w, a, f) || has(w, f, 'hidden') || !same(a, f))) a.foe = null; const off = home ? dist(a.x, a.y, home.x, home.y) : 0; if (!a.owner && a.foe && off > LEASH) { a.foe = null; a.back = true; }
  if (a.back) { step(w, sim, a, home.x, home.y, B.speed * 1.3); a.hp = Math.min(vitals(w, sim, a).hp, a.hp + 1); if (off < 3) { a.back = false; a.tally = {}; } return; }
  if (!a.foe && !has(w, a, 'calm') && w.clock.tick % 5 === 0) { const n = a.owner ? w.actors[home.foe] && hostile(w, a, w.actors[home.foe]) ? w.actors[home.foe] : nearestFoe(w, a, B.sees) : nearestFoe(w, a, B.sees); if (n) a.foe = n.id; }
  if (a.liking && !a.owner && has(w, a, 'calm')) { a.moving = false; return; }   // it stays for the next bite
  if (a.foe && !has(w, a, 'calm')) return fight(w, sim, a, B.does, B.speed, false);
  if (a.owner) { if (off > 1.8) step(w, sim, a, home.x, home.y, Math.max(B.speed, 2.7)); else a.moving = false; return; }
  // idle: a few steps now and then, never far from home
  const t = Math.floor(w.clock.tick / 60) * 13 + +a.id.slice(1) * 7, go = t % 5; if (go > 1) { a.moving = false; a.step = 0; return; } const [ux, uy] = [[1, 0], [0, 1], [-1, 0], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]][t % 8]; if (off > 3) step(w, sim, a, home.x, home.y, B.speed * .4); else { const g = moveBody(sim.land, a, ux * B.speed * .4 * DT, uy * B.speed * .4 * DT); a.moving = g > .004; a.step += g; }
}
/** Puts the creatures of a den that are still alive around its middle. who(i): { beast, lv }. */
export function fill(w, sim, key, L, who, [rx, ry]) {
  const me = playerActor(w); for (let i = 0; i < L.left; i++) { let x = L.x, y = L.y; for (let t = 0; t < 16; t++) { const u = L.x + (roll(w, 'lairs') - .5) * 2 * rx, q = L.y + (roll(w, 'lairs') - .5) * 2 * ry; if (sim.land.free(u, q, .45) && dist(u, q, me.x, me.y) > 3) { x = u; y = q; break; } } const id = newId(w, 'a'), b = w.actors[id] = body(x, y, { id, ...who(i), lair: key, tally: {} }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; L.out.push(id); }
}
function lairs(w, sim) {
  const me = playerActor(w); if (me.y > ROOM_Y - 8) return;
  for (const l of [...lairsNear(w.seed, me.x, me.y, UP), ...densNear(w, me.x, me.y, UP)]) { if (Object.values(w.land).some(q => dist(l.x, l.y, q.x, q.y) < q.r + 2)) continue; let L = w.lairs[l.key]; if (L && (L.out.length || L.left < 1 && L.back > w.clock.tick)) continue; if (!L || L.left < 1) L = w.lairs[l.key] = { x: l.x, y: l.y, n: l.n, left: l.n, back: 0, out: [], ...(l.boss ? { boss: true } : {}) };
    for (let i = 0; i < L.left; i++) { let x = l.x, y = l.y; for (let t = 0; t < 12; t++) { const u = l.x + (roll(w, 'lairs') - .5) * 5, q = l.y + (roll(w, 'lairs') - .5) * 5; if (sim.land.free(u, q, .4) && dist(u, q, me.x, me.y) > 5) { x = u; y = q; break; } } if (!sim.land.free(x, y, .3)) continue; const id = newId(w, 'a'), b = w.actors[id] = body(x, y, { id, beast: l.kind === 'goblin' && i % 3 === 2 ? 'slinger' : l.kind, lv: l.lv, lair: l.key, tally: {}, ...(l.boss ? { boss: true } : {}) }); b.hp = vitals(w, sim, b).hp; b.sp = b.mp = 100; L.out.push(id); } }
  for (const k in w.lairs) { const L = w.lairs[k]; if (L.out.length && dist(L.x, L.y, me.x, me.y) > GONE) { for (const id of L.out) { delete w.actors[id]; delete sim.vital[id]; } L.out = []; } if (!L.out.length && L.back <= w.clock.tick && dist(L.x, L.y, me.x, me.y) > UP) delete w.lairs[k]; }
}
function shots(w, sim) {
  const now = w.clock.tick; for (const id in w.shots) {
    const s = w.shots[id], by = w.actors[s.by], A = s.k === 'basic' ? WEAPONS[s.grip] : ABILITIES[s.k]; if (!by) { delete w.shots[id]; continue; }
    if (s.zone) { if (now < s.at) continue; spark(sim, { t: 'ring', x: s.x, y: s.y, r: s.r, look: A.look || 'earth' }); for (const b of foes(w, by)) if (dist(s.x, s.y, b.x, b.y) <= s.r + rOf(b)) harm(w, sim, b, { n: s.n, crit: s.crit }, by, A.fx); if (--s.left < 1) delete w.shots[id]; else s.at = now + T(.5); continue; }
    s.x += s.vx; s.y += s.vy; let gone = now >= s.until || sim.land.houses.some(h => s.x > h.x0 && s.x < h.x1 && s.y > h.y0 && s.y < h.y1);
    if (!gone) for (const b of foes(w, by)) if (!s.seen.includes(b.id) && dist(s.x, s.y, b.x, b.y) < .3 + rOf(b)) {
      if (b.move?.k === 'dodge' && now < b.move.safe) { s.seen.push(b.id); harm(w, sim, b, { n: 0 }, by); continue; }
      if (A.blast) { spark(sim, { t: 'ring', x: s.x, y: s.y, r: A.blast, look: A.look }); for (const c of foes(w, by)) if (dist(s.x, s.y, c.x, c.y) <= A.blast + rOf(c)) harm(w, sim, c, { n: s.n * (c === b ? 1 : .7), crit: s.crit }, by, A.fx); } else harm(w, sim, b, { n: s.n, crit: s.crit }, by, s.k === 'basic' ? runeOf(w, by) : A.fx); if (A.drain) by.mp = Math.min(vitals(w, sim, by).mp, by.mp + A.drain); s.seen.push(b.id); if (!A.pierce) { gone = true; break; }
    } if (gone) delete w.shots[id];
  }
}
/** Is somebody after the player, or the player after somebody? */
export function danger(w) { const me = playerActor(w); if (w.duel || w.trial) return true; const f = w.actors[me.foe]; if (f && hostile(w, me, f) && dist(f.x, f.y, me.x, me.y) < 12) return true; for (const id in w.actors) if (w.actors[id].foe === me.id && w.actors[id].beast) return true; return false; }

export function battle(w, sim) {
  const now = w.clock.tick; if (now % 20 === 0) lairs(w, sim); if (w.duel && (now >= w.duel.until || !w.actors[w.duel.a] || !w.actors[w.duel.b] || dist(w.actors[w.duel.a].x, w.actors[w.duel.a].y, w.actors[w.duel.b].x, w.actors[w.duel.b].y) > 14)) endDuel(w, sim, null);
  for (const id of Object.keys(w.actors)) {
    const a = w.actors[id]; if (!a || down(a)) continue; const me = id === w.player.actor;
    if (now % 10 === 0) { const v = vitals(w, sim, a); if (!(a.cd.tired > now)) a.sp = Math.min(v.sp, a.sp + 8); a.mp = Math.min(v.mp, a.mp + (v.at ? .4 + v.at.will * .05 : 1)); if (has(w, a, 'regen')) heal(w, sim, a, 2 + v.lv * .3); else if (!a.beast && now - a.hurt > T(6) && !(w.duel && [w.duel.a, w.duel.b].includes(id))) a.hp = Math.min(v.hp, a.hp + (a.pose?.act === 'sleep' ? v.hp * .03 : .35)); for (const k of ['burn', 'poison']) if (has(w, a, k) && w.actors[id] && !down(a)) harm(w, sim, a, { n: k === 'burn' ? 2.5 + v.lv * .3 : 1.8 + v.lv * .3 }, w.actors[a.fx[k].by]); if (w.actors[id] !== a || down(a)) continue; for (const k in a.fx) if (a.fx[k].until <= now) delete a.fx[k]; for (const k in a.cd) if (a.cd[k] <= now) delete a.cd[k]; }
    const m = a.move; if (m) {
      const A = m.k === 'dodge' ? null : abilityOf(w, a, m.k); if (!A) { const g = moveBody(sim.land, a, m.ux * .42, m.uy * .42); a.step += g; if (m.foe === undefined) { const f = w.actors[a.foe]; if (f) a.dir = facing(f.x - a.x, f.y - a.y, a.dir); } }
      else if (A.leap && now < m.hit && now > m.hit - 8) { if (m.x === undefined || dist(a.x, a.y, m.x, m.y) > .5) moveBody(sim.land, a, m.ux * A.leap / 8, m.uy * A.leap / 8); }
      if (A?.type === 'dash') { if (now >= m.hit && now < m.hit + T(A.run)) { moveBody(sim.land, a, m.ux * A.range / T(A.run), m.uy * A.range / T(A.run)); for (const b of foes(w, a)) if (!m.seen.includes(b.id) && dist(a.x, a.y, b.x, b.y) < .55 + rOf(b)) { m.seen.push(b.id); harm(w, sim, b, power(w, sim, a, A), a, A.fx); } } } else if (A && now === m.hit) { resolve(w, sim, a, m, A); if (!a.beast && m.k !== 'vanish' && A.type !== 'gift' && A.type !== 'call') delete a.fx.hidden; if (A.self) for (const k in A.self) give(w, a, k, A.self[k]); }
      if (w.actors[id] === a && a.move === m && now >= m.end) a.move = null; continue;
    }
    if (has(w, a, 'stun')) { a.moving = false; continue; } if (a.beast) { wild(w, sim, a); continue; }
    if (a.next) { const n = a.next; a.next = null; if (n.until > now && COMBAT.cast(sim, { actor: id, skill: n.k }).ok) continue; }
    const f = w.actors[a.foe]; if (a.foe && (!f || !hostile(w, a, f) || dist(a.x, a.y, f.x, f.y) > 13 || !same(a, f))) { const was = a.auto; a.foe = null; a.auto = false; a.via = null; if (me && !f) { const n = nearestFoe(w, a, 5); if (n && n.foe === a.id) { a.foe = n.id; a.auto = was; } } continue; }
    if (me) { if (sim.steer[id] || a.order) { a.auto = false; a.via = null; } if (a.foe && a.auto) fight(w, sim, a, [], WALK * (sim.pace[a.person] || 1), true); continue; }
    if (!a.foe && a.pose?.act !== 'sleep' && now % 10 === 0) { const n = follows(w, a.person) ? quarry(w, a) : nearestFoe(w, a, 5.5); if (n) a.foe = n.id; } if (a.foe) { if (a.pose) a.pose = null; finishOrder(w, a); fight(w, sim, a, skillsOf(w.people[a.person]), WALK, true); }
  }
  shots(w, sim);
}

/* ---- commands ---- */
export const COMBAT = {
  /** Strikes at foe, or at whoever is nearest, and keeps at it until the player walks off. */
  attack(sim, { actor, foe }) { const w = sim.world, a = w.actors[actor]; if (!a || down(a)) return no('busy'); const f = foe ? w.actors[foe] : a.foe && w.actors[a.foe] && hostile(w, a, w.actors[a.foe]) && dist(a.x, a.y, w.actors[a.foe].x, w.actors[a.foe].y) < 9 ? w.actors[a.foe] : nearestFoe(w, a, 9); if (!f || !hostile(w, a, f)) return no('no_foe'); if (a.pose) sim.rouse(w, a, sim); a.foe = f.id; finishOrder(w, a); a.auto = !sim.steer[actor]; const W = WEAPONS[gripOf(w, a)]; if (dist(a.x, a.y, f.x, f.y) <= (W.range || W.reach) + rOf(f) * .8 + (a.auto ? 0 : .4)) begin(w, sim, a, 'basic', f); return yes({ foe: f.id }); },
  cast(sim, { actor, skill }) { const w = sim.world, a = w.actors[actor]; if (!a || !skillsOf(w.people[a.person]).includes(skill)) return no('unknown_skill'); const A = ABILITIES[skill]; if (a.move) { if (a.cd[skill] > w.clock.tick) return no('cooling'); if (a.sp < (A.sp || 0)) return no('tired'); if (a.mp < (A.mp || 0)) return no('no_mana'); a.next = { k: skill, until: w.clock.tick + T(1.2) }; return yes({ queued: true }); } let f = w.actors[a.foe]; if (!f || !hostile(w, a, f)) f = nearestFoe(w, a, (A.range || A.reach || 6) + 1); const r = begin(w, sim, a, skill, f); if (r.ok && f && A.type !== 'gift' && A.type !== 'bolt') a.foe = f.id; return r; },
  dodge(sim, { actor }) { const w = sim.world, a = w.actors[actor], s = sim.steer[actor]; if (!a) return no('no_actor'); return dodge(w, sim, a, s?.x || 0, s?.y || 0); },
  use(sim, { actor, item }) { const w = sim.world, a = w.actors[actor], i = a && Object.hasOwn(w.items, item) && w.items[item]; if (!i || i.at.person !== a.person) return no('not_yours'); const U = USABLE[i.kind]; if (!U) return no('nothing'); if (down(a)) return no('busy'); if (a.cd.use > w.clock.tick) return no('cooling'); if (U.calm && danger(w)) return no('in_fight'); const v = vitals(w, sim, a); if (U.calm || !U.mp && !U.fx ? a.hp >= v.hp && !U.fx : U.mp && a.mp >= v.mp) return no('healthy'); if (U.mp) a.mp = Math.min(v.mp, a.mp + U.mp); for (const k in U.fx || {}) give(w, a, k, U.fx[k]); a.cd.use = w.clock.tick + T(U.cd); const n = heal(w, sim, a, U.heal); if (--i.n < 1) delete w.items[i.id]; sim.changed(a.person); return yes({ healed: n }); },
  spar(sim, { actor, who }) { const w = sim.world, a = w.actors[actor], b = w.actors[w.people[who]?.actor]; if (!a || !b || a === b || dist(a.x, a.y, b.x, b.y) > 1.8) return no('far'); if (w.duel || w.trial || danger(w)) return no('in_fight'); if (b.pose?.act === 'sleep' || down(b)) return no('asleep'); if (sim.land.inside(a.x, a.y)) return no('outside'); startDuel(w, sim, a, b); return yes(); },
  advance(sim, { actor }) { const w = sim.world, a = w.actors[actor], p = a && w.people[a.person]; if (!p) return no('no_actor'); const n = nextStep(p); if (!n) return no('mastered'); if (!n.ok) return no('not_ready'); p.stage++; sim.changed(p.id); sim.news.push({ key: 'advanced' }); return yes({ stage: p.stage }); },
  secret(sim, { actor, path }) { const w = sim.world, a = w.actors[actor], p = a && w.people[a.person], H = Object.hasOwn(HIDDEN, path) && HIDDEN[path]; if (!p || !H || p.secret) return no('not_ready'); if (!H.deeds.every(k => p.deeds[k])) return no('not_ready'); p.secret = path; return yes(); },
};
/** Published criteria for the next class step, or null at the top. */
export function nextStep(p) { const s = STEPS_UP[p.stage + 1]; if (!s) return null; const own = Object.values(p.uses).reduce((a, b) => a + b, 0), now = { lv: levelOf(p.xp), wins: p.wins || 0, uses: own }; return { need: s, now, ok: now.lv >= s.lv && now.wins >= s.wins && now.uses >= s.uses }; }
