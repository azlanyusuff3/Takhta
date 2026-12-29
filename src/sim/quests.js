// The guild's board: which work exists, who has taken it, and the one place where work is paid.
// Everything here follows from the world: dens that are really there, shelves that are really short, paths that are really overgrown.
import { DAY_TICKS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { roll } from '../core/rng.js';
import { BEASTS, STEPS_UP, levelOf } from '../data/combat.js';
import { ASKS, DAYS, JOB_XP, KINDS, MAKES, NEED, PARTIES, PAY, RANKS, RANK_UP, REP, TALE, TALES, TITLES } from '../data/guild.js';
import { hamletOf, outdoors } from '../world/hamlet.js';
import { firstLair, lairsNear } from '../world/lairs.js';
import { ROOM_Y, Land } from '../world/land.js';
import { stockUp } from '../world/settle.js';
import { addItem, newId, playerActor } from '../world/world.js';
import { dungeonsOf } from '../world/dungeons.js';
import { bond, follows } from './bond.js';
import { BOND } from '../data/dungeon.js';
import { schedule } from './events.js';
import { finishOrder } from './movement.js';

export const ix = r => RANKS.indexOf(r), dayOf = w => Math.floor(w.clock.tick / DAY_TICKS);
export const hallOf = w => Object.values(w.places).find(p => p.kind === 'guild');
export const byKey = (w, who) => Object.values(w.people).find(p => p.who === who);
export const partyOf = (w, person) => Object.values(w.factions).find(f => f.kind === 'party' && f.members.includes(person)) || null;
export const enrol = (p, w) => { p.guild = { since: dayOf(w), rep: 0, jobs: 0, kinds: {}, retry: 0, title: null, sponsor: null, last: dayOf(w), log: [], tales: {} }; };
export const mine = (w, person) => Object.values(w.quests).filter(q => q.taken[person]);

/** Opens the guild once: its parties, its staff, the first notices. */
export function openGuild(w) {
  if (Object.values(w.factions).some(f => f.kind === 'party')) return;
  for (const P of PARTIES) { const id = newId(w, 'f'), members = P.members.map(k => byKey(w, k).id); w.factions[id] = { id, kind: 'party', key: P.key, leader: members[0], members, quest: null, loyal: P.loyal }; for (const m of members) { const p = w.people[m]; enrol(p, w); p.rank = P.rank; const last = RANK_UP[P.rank]; Object.assign(p.guild, { rep: last.rep + 5 + p.bed, jobs: last.jobs, kinds: { hunt: last.jobs } }); } }
  post(w, new Land(w)); schedule(w, until(w, 7), 'board', {}); schedule(w, until(w, 10), 'rivals', {});
}
export function openDungeons(w) { for (const D of dungeonsOf(w.seed)) w.dungeons[D.key] ||= { found: false, pressure: 0, warned: 0, clear: {}, open: {}, back: 0 }; if (!w.events.some(e => e.type === 'pressure')) schedule(w, until(w, 6.5), 'pressure', {}); }
/** Ticks until this hour comes next. */
export const until = (w, h) => ((h / 24 - w.clock.tick % DAY_TICKS / DAY_TICKS + 1) % 1 || 1) * DAY_TICKS;

/* ---- what there is to do ---- */
export const lairRank = l => Math.min(6, Math.max(0, bandOf(l.lv) + (BEASTS[l.kind].tier ?? 1) - 1));
const bandOf = lv => lv < 4 ? 1 : lv < 9 ? 2 : lv < 15 ? 3 : lv < 21 ? 4 : lv < 27 ? 5 : 6, LV = [1, 1, 5, 11, 17, 23, 29];
const empty = (w, k) => { const L = w.lairs[k]; return !!L && L.left < 1 && L.back > w.clock.tick; };
/** Dens of a rank that still hold something and that nobody is asked about yet, nearest first. */
function dens(w, rank, what) {
  const h = hamletOf(w.seed), used = new Set(Object.values(w.quests).map(q => q.lair)), at = []; if (rank < 2) at.push([h.cx, h.cy, 110]); else { const d = 34 + 32 * (LV[rank] - 1); for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) at.push([h.cx + x * d, h.cy + y * d, 34]); }
  const all = at.flatMap(([x, y, R]) => lairsNear(w.seed, x, y, R)).filter(l => !Object.values(w.land).some(q => dist(l.x, l.y, q.x, q.y) < q.r + 2)); if (rank < 1 && !all.some(l => l.key === 'first')) all.push(firstLair(w.seed));
  return all.filter(l => (!what || l.kind === what) && lairRank(l) === rank && !empty(w, l.key) && !used.has(l.key)).sort((a, b) => dist(a.x, a.y, h.cx, h.cy) - dist(b.x, b.y, h.cx, h.cy) || (a.key < b.key ? -1 : 1));
}
const thickets = (w, land) => { const h = hamletOf(w.seed); return land.props(h.x0 - 14, h.y0 - 6, h.x1 + 14, h.y1 + 12).filter(p => p.kind === 'bramble' && !p.gone).length; };
const short = (w, [key, kind]) => { const h = Object.values(w.places).find(p => p.key === key); return !Object.values(w.items).some(i => i.at.place === h.id && i.kind === kind && i.n > 1); };

/** Puts one notice up. The pay leaves the guild's till now, so it is there when the work is done. */
function pin(w, o) {
  const r = ix(o.rank), hall = hallOf(w), pay = o.pay ?? PAY[r]; if (hall.gold < pay) return null; hall.gold -= pay;
  const id = newId(w, 'q'), q = w.quests[id] = { id, n: 1, taken: {}, hit: {}, over: false, ...o, pay, until: w.clock.tick + DAYS[r] * DAY_TICKS }; schedule(w, DAYS[r] * DAY_TICKS, 'questend', { quest: id }); return q;
}
const spot = l => ({ lair: l.key, x: l.x, y: l.y, lv: l.lv, what: l.kind });
export function post(w, land) {
  const hero = w.people[w.player.person], own = ix(hero.rank), quests = () => Object.values(w.quests);
  for (const q of quests()) if (q.lair && q.kind === 'scout' ? empty(w, q.lair) && !Object.keys(q.taken).length : q.over && !Object.keys(q.taken).length && !q.hit[hero.id]) drop(w, q);   // no longer needed
  const day = dayOf(w), order = TALES.map((_, i) => TALES[(i + day) % TALES.length]).sort((a, b) => far(hero, a, own) - far(hero, b, own));
  for (const T of order) {
    if (quests().filter(q => q.tale).length >= 4) break; const step = hero.guild?.tales[T.id] || 0, S = T.steps[step]; if (!S || ix(S.rank) > own + 1 || quests().some(q => q.tale === T.id)) continue;
    const l = S.kind === 'hunt' || S.kind === 'scout' ? dens(w, ix(S.rank), S.what)[0] || S.kind === 'scout' && dens(w, ix(S.rank) + 1, S.what)[0] : null; if (l === undefined || l === false) continue; pin(w, { ...S, giver: byKey(w, T.giver).id, tale: T.id, step, ...(l ? spot(l) : {}) });
  }
  const plain = () => quests().filter(q => !q.tale), about = (kind, what) => plain().some(q => q.kind === kind && q.what === what), ask = key => byKey(w, ASKS[key][Math.floor(roll(w, 'guild') * ASKS[key].length)]).id;
  for (const D of dungeonsOf(w.seed)) { const r = Math.min(6, bandOf(D.lv)), d = w.dungeons?.[D.key]; if (d && r <= own + 1 && !d.back && (d.pressure >= 35 || !D.rate) && !about('delve')) pin(w, { kind: 'delve', lair: D.key, x: D.x, y: D.y + 1.5, lv: D.lv, what: D.boss, rank: RANKS[r], giver: byKey(w, 'maelis').id }); }
  if (plain().length < 6 && !about('clear') && thickets(w, land) >= 4) pin(w, { kind: 'clear', n: 3, rank: 'F', giver: ask('clear') });
  for (const what in MAKES) if (plain().length < 6 && !about('gather', what) && short(w, MAKES[what])) pin(w, { kind: 'gather', what, n: 2, rank: what === 'gel' ? 'F' : 'E', giver: ask('gather_' + what) });
  for (const r of [own, own + 1, own, Math.max(0, own - 1), own]) { if (plain().length >= 6 || r > 6) continue; const list = dens(w, r); if (!list.length) continue; const l = list[Math.floor(roll(w, 'guild') * Math.min(4, list.length))], kind = roll(w, 'guild') < .7 ? 'hunt' : 'scout'; pin(w, { kind, ...spot(l), rank: RANKS[r], giver: ask(kind === 'scout' ? 'scout' : r > 1 ? 'hunt_far' : 'hunt_' + l.kind), ...(r > 1 && kind === 'hunt' ? { far: true } : {}) }); }
}
const far = (hero, T, own) => { const S = T.steps[hero.guild?.tales[T.id] || 0]; return S ? Math.max(0, ix(S.rank) - own) : 9; };
/** Takes a notice down unpaid: the money goes back to the till. */
export function drop(w, q) { hallOf(w).gold += q.pay; delete w.quests[q.id]; for (const f of Object.values(w.factions)) if (f.quest === q.id) f.quest = null; }

/* ---- doing it ---- */
/** A creature of a den was felled by these people. */
export function onKill(w, b, L) { for (const q of Object.values(w.quests)) if (q.kind === 'hunt' && q.lair === b.lair && !q.over) { for (const id in b.tally) if (w.people[id]) q.hit[id] = (q.hit[id] || 0) + 1; if (L.left < 1) q.over = true; } }
export function onCleared(w, person) { for (const q of mine(w, person)) if (q.kind === 'clear' && q.taken[person].n < q.n) { q.taken[person].n++; return; } }
const carried = (w, person, kind) => Object.values(w.items).filter(i => i.at.person === person && !i.at.slot && i.kind === kind);
/** How far somebody is: [done, needed]. */
export function progress(w, q, who) { const T = q.taken[who]; if (!T) return [0, q.n]; return q.kind === 'hunt' || q.kind === 'delve' ? [q.over && q.hit[who] ? 1 : 0, 1] : q.kind === 'gather' ? [Math.min(q.n, carried(w, who, q.what).reduce((n, i) => n + i.n, 0)), q.n] : [T.n, q.n]; }
export const ready = (w, q, who) => { const [a, b] = progress(w, q, who); return !!q.taken[who] && a >= b; };
/** Too late: somebody else has emptied the den. */
export const spoiled = (q, who) => q.kind === 'hunt' && q.over && !q.hit[who];

/** The only place where work is paid. The notice comes down in the same step, so nobody can be paid for it twice. */
export function settleQuest(w, sim, id, people) {
  const q = Object.hasOwn(w.quests, id) && w.quests[id]; if (!q) return null; delete w.quests[id]; for (const f of Object.values(w.factions)) if (f.quest === id) f.quest = null;
  const r = ix(q.rank), share = Math.floor(q.pay / people.length); hallOf(w).gold += q.pay - share * people.length;
  if (q.kind === 'gather') { const left = { n: q.n }; for (const person of people) for (const i of carried(w, person, q.what)) { const k = Math.min(left.n, i.n); left.n -= k; i.n -= k; if (!i.n) delete w.items[i.id]; } const M = MAKES[q.what]; if (M && !q.tale) stockUp(w, Object.values(w.places).find(p => p.key === M[0]), M[1], 1); }
  let xp = 0, rep = 0; for (const person of people) {
    const p = w.people[person], g = p.guild; rep = Math.max(1, REP[r] >> Math.max(0, ix(p.rank) - r)); xp = Math.round(JOB_XP[r] * (g.sponsor === 'edric' ? 1.25 : 1)); p.gold += share; p.xp += xp; g.rep += rep; g.jobs++; g.kinds[q.kind] = (g.kinds[q.kind] || 0) + 1; g.last = dayOf(w);
    g.log.push({ d: dayOf(w), k: q.kind, w: q.what || '', r: q.rank }); if (g.log.length > 8) g.log.shift(); if (q.tale) { g.tales[q.tale] = q.step + 1; bond(w, q.giver, BOND.tale); } sim.changed(person);
  }
  return { pay: share, xp, rep, quest: q };
}
/** What a story leaves behind in the village. */
export function consequence(w, q) {
  const T = TALE[q.tale]; if (!T || q.step + 1 < T.steps.length) return; const p = byKey(w, T.giver);
  if (T.gives === 'join' && !p.guild) enrol(p, w); if (T.gives === 'cloak') { const b = byKey(w, 'borin').id; if (!Object.values(w.items).some(i => i.at.person === b && i.at.slot === 'back')) addItem(w, 'cloak_moss', { person: b, slot: 'back' }); }
}

/* ---- standing ---- */
/** The published list for the next rank, or null at the top. */
export function promotion(p) { const to = RANKS[ix(p.rank) + 1], need = RANK_UP[to], g = p.guild; if (!need || !g) return null; const now = { rep: g.rep, jobs: g.jobs, kinds: KINDS.filter(k => g.kinds[k]).length, lv: levelOf(p.xp), stage: p.stage }; return { to, need, now, ok: Object.keys(need).every(k => now[k] >= need[k]) }; }
export const ranking = w => Object.values(w.people).filter(p => p.guild).sort((a, b) => ix(b.rank) - ix(a.rank) || b.guild.rep - a.guild.rep || (a.id < b.id ? -1 : 1));
export function earned(w, p) {
  const b = k => p.beaten[k] || 0, full = TALES.filter(T => (p.guild?.tales[T.id] || 0) >= T.steps.length).length, now = { friend: full, sweeper: b('slime'), wolfward: b('wolf'), goblinbane: b('goblin') + b('slinger'), scholar: p.lessons || 0, delver: p.guild?.kinds.delve || 0 };
  return Object.keys(TITLES).filter(k => k === 'first' ? p.guild && ranking(w)[0].id === p.id : now[k] >= NEED[k]);
}

/* ---- the other parties ---- */
export const level = (w, f) => f.members.reduce((n, m) => n + levelOf(w.people[m].xp), 0) / f.members.length;
/** Each party without work picks a notice it can handle, sometimes one that somebody else is already after. */
export function choose(w, sim, f) {
  if (f.members.some(m => follows(w, m))) return null; const own = Math.max(...f.members.map(m => ix(w.people[m].rank))), list = Object.values(w.quests).filter(q => !q.tale && !q.over && q.kind !== 'delve' && q.lair !== 'first' && ix(q.rank) <= own && !Object.keys(q.taken).some(k => k !== w.player.person)); if (!list.length) return null;
  const q = list[Math.floor(roll(w, 'rivals') * list.length)]; q.taken[f.id] = { n: 0 }; f.quest = q.id; schedule(w, DAY_TICKS * (.4 + .12 * ix(q.rank) + .25 * roll(w, 'rivals')), 'rivalback', { party: f.id, quest: q.id }); if (q.taken[w.player.person]) sim.news.push({ key: 'rival_on', party: f.key }); return q;
}
/** The party comes home. If the work was still there to be done, it is done and paid; otherwise they come too late. */
export function comeBack(w, sim, f, id) {
  const q = f.quest === id && w.quests[id]; if (!q) { f.loyal = Math.max(0, f.loyal - 2); return null; } const L = w.lairs[q.lair], sent = !!q.taken[w.player.person];
  if (q.kind === 'hunt' && !q.over && L?.out.length) { schedule(w, DAY_TICKS / 24, 'rivalback', { party: f.id, quest: id }); return null; }   // somebody is there right now: it is settled on the spot
  let won = q.kind === 'hunt' && q.over ? f.members.some(m => q.hit[m]) : roll(w, 'rivals') < .92 - Math.max(0, (q.lv || 1) - level(w, f)) * .08;
  if (won && q.kind === 'hunt' && !q.over) { w.lairs[q.lair] = { x: q.x, y: q.y, n: L?.n || 1, left: 0, back: w.clock.tick + Math.round(DAY_TICKS * (1 + roll(w, 'lairs'))), out: [] }; for (const o of Object.values(w.quests)) if (o.lair === q.lair && o.kind === 'hunt') o.over = true; }
  if (!won) { delete q.taken[f.id]; f.quest = null; f.loyal = Math.max(0, f.loyal - 3); return null; }
  const r = settleQuest(w, sim, id, f.members); f.loyal = Math.min(100, f.loyal + 1); if (sent) sim.news.push({ key: 'rival_first', party: f.key });
  for (const m of f.members) { const p = w.people[m], up = promotion(p); if (up?.need && up.now.rep >= up.need.rep && up.now.jobs >= up.need.jobs && up.now.lv >= up.need.lv && up.now.lv >= (up.need.stage ? STEPS_UP[up.need.stage].lv : 0) && roll(w, 'rivals') < .6) { p.rank = up.to; p.stage = Math.max(p.stage, up.need.stage); sim.changed(m); } } return r;
}
/** Where a party member goes instead of the usual day: out along the lane, then to the place itself. true: leave them be. */
export function errand(w, sim, p, a) {
  const f = p.guild && partyOf(w, p.id); if (!f) return null; const me = playerActor(w), q = f.quest && w.quests[f.quest], out = outdoors(w.seed, 'trail'), away = (x, y) => dist(me.x, me.y, x, y) > 26, near = f.members.indexOf(p.id);
  const put = (x, y) => { finishOrder(w, a); a.pose = null; a.moving = false; a.foe = null; for (const [u, v] of [[4 + near, 0], [-4, near], [0, 4 + near], [near, -4], [0, near], [0, 0]]) if (sim.land.free(x + u, y + v)) { a.x = x + u; a.y = y + v; return; } a.x = x; a.y = y; };
  if (q) { if (q.x === undefined) { const h = w.clock.tick % DAY_TICKS / DAY_TICKS * 24; return h < 7 || h > 20 ? null : [0, null, 'trail']; } if (dist(a.x, a.y, q.x, q.y) < 12) return true; if (away(q.x, q.y) && away(a.x, a.y)) { put(q.x, q.y); return true; } return dist(a.x, a.y, ...out) < 60 || a.y > ROOM_Y - 8 ? [0, null, 'trail'] : true; }
  if (a.y < ROOM_Y - 8 && dist(a.x, a.y, ...out) > 32) { if (away(a.x, a.y)) { put(out[0], out[1]); return null; } return true; } return null;
}
