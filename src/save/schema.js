import { SAVE_VERSION, checksum } from '../world/world.js';
import { SPEEDS } from '../core/clock.js';
import { HANDLERS } from '../sim/events.js';
import '../sim/nature.js';
import '../sim/village.js';
import '../sim/guild.js';
import '../sim/town.js';
import { findOf } from '../world/finds.js';
import { catchUp } from '../sim/journey.js';
import { STEPS } from '../data/journey.js';
import { openEmbun, startToil } from '../world/town.js';
import { DEEDS as PLOTS_OF_LAND, DIVISIONS, JOBS, RULE_KEEP, SEATS, SIGNS, TINTS } from '../data/town.js';
import { CAVE_SLOT } from '../world/dungeons.js';
import { openDungeons, openGuild } from '../sim/quests.js';
import { CROPS, FAMILIES, RECIPES, RUNES } from '../data/craft.js';
import { COMPANIONS, DUNGEONS, MOST, ROLES, RULES } from '../data/dungeon.js';
import { KINDS, RANKS, SPONSORS, TALE, TITLES, TRIALS } from '../data/guild.js';
import { BUILDINGS, RESIDENT, WORK } from '../data/village.js';
import { settle, makeRoom } from '../world/settle.js';
import { ITEMS, SLOTS } from '../data/items.js';
import { ANCESTRIES, CLASSES, DYES, LOOK, ORIGINS, TALENTS, TRAITS } from '../data/people.js';
import { ABILITIES, BEASTS, DEEDS, HIDDEN, WEAPONS, xpFor } from '../data/combat.js';
import { body, novice, rested } from '../sim/body.js';
import { addItem, scatter } from '../world/world.js';

/** MIGRATIONS[n] turns a version n world into version n + 1. Never edit an old one. */
export const MIGRATIONS = {
  /** Batch 02: people gain an ancestry, a look and belongings. An old hero becomes the traveller they were drawn as. */
  1(w) {
    w.items = {}; for (const a of Object.values(w.actors)) delete a.look;
    for (const p of Object.values(w.people)) Object.assign(p, { ancestry: 'human', origin: 'adventurer', cls: 'warrior', trait: 'curious', talent: 'appraisal', look: { body: 0, skin: 0, face: 0, eyes: 0, hair: 0, tint: 0, dye: 0 }, rank: 'F', gold: 12 });
    const person = w.player.person; addItem(w, 'tunic_worn', { person, slot: 'torso' }, 1, 0); addItem(w, 'trousers_patched', { person, slot: 'legs' }); addItem(w, 'boots_worn', { person, slot: 'boots' }); addItem(w, 'sword_rusty', { person, slot: 'main' }); addItem(w, 'bread', { person }, 2);
    scatter(w, w.actors[w.player.actor], ['boots_travel', 'cloak_moss', 'pack_canvas', 'buckler', 'hood_leaf', 'gloves_hide']); return w;
  },
  /** Batch 03: the hamlet and its people move in. Whoever stands where a wall now is steps aside. */
  2(w) { w.places = {}; w.tasks = {}; for (const a of Object.values(w.actors)) a.pose = null; Object.assign(w.people[w.player.person], { known: {}, did: {} }); settle(w); makeRoom(w); return w; },
  /** Batch 04: everybody gets life, stamina, mana and an empty record of fights. (Step 2 already does so for the people it adds.) */
  3(w) {
    Object.assign(w, { lairs: {}, shots: {}, duel: null }); for (const p of Object.values(w.people)) if (p.xp === undefined) Object.assign(p, novice(p.who ? { xp: xpFor(RESIDENT[p.who].level) } : {}));
    for (const id in w.actors) if (w.actors[id].hp === undefined) w.actors[id] = rested(w, body(0, 0, w.actors[id])); return w;
  },
  /** Batch 05: the guild opens, the academy is built and new faces move in. */
  4(w) { Object.assign(w, { quests: {}, trial: null }); settle(w); makeRoom(w); openGuild(w); return w; },
  /** Batch 06: dungeons open in the hills. Whoever stands where an entrance now is steps aside. */
  /** Batch 07: ore, herbs, fields and creatures that live with people. The guild's own people keep their beds. */
  6(w) { Object.assign(w, { pets: {}, plots: {} }); return w; },
  /** The first chapter, and things to find along the way. What an old hero has already done needs no telling. */
  8(w) { w.finds = {}; w.journey = { n: 0 }; catchUp(w); makeRoom(w); return w; },
  /** Batch 08: the village of Embun, builders' hours and land of one's own. */
  7(w) { w.spans = {}; w.views.pick = ''; openEmbun(w); startToil(w); return w; },
  5(w) { Object.assign(w, { dungeons: {}, breakout: null }); openDungeons(w); makeRoom(w); return w; },
};
export class SaveError extends Error { constructor(code, detail = '') { super(code + (detail ? ': ' + detail : '')); this.code = code; } }

export function migrate(world, to = SAVE_VERSION, steps = MIGRATIONS) {
  if (!isObj(world) || !Number.isInteger(world.v)) throw new SaveError('damaged', 'no version');
  if (world.v > to) throw new SaveError('newer', world.v);
  while (world.v < to) { const f = steps[world.v]; if (!f) throw new SaveError('damaged', 'no migration from ' + world.v); const v = world.v; world = f(world); world.v = v + 1; }
  return world;
}

const known = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = n => typeof n === 'number' && Number.isFinite(n);
const pos = o => num(o.x) && num(o.y) && Math.abs(o.x) < 1e7 && Math.abs(o.y) < 1e7, tick = n => Number.isInteger(n) && n >= 0;
/** Returns '' when sound, or the first thing wrong. Also checks that every reference resolves. */
export function problem(w) {
  if (!isObj(w) || w.v !== SAVE_VERSION) return 'version';
  if (typeof w.id !== 'string' || !w.id) return 'id';
  if (!Number.isInteger(w.seed) || w.seed < 0 || typeof w.seedText !== 'string' || typeof w.name !== 'string') return 'seed';
  if (!isObj(w.clock) || !tick(w.clock.tick) || !SPEEDS.includes(w.clock.speed) || typeof w.clock.paused !== 'boolean') return 'clock';
  if (!Number.isInteger(w.nextId) || w.nextId < 1) return 'nextId';
  for (const k of ['rolls', 'people', 'actors', 'items', 'places', 'tasks', 'land', 'spans', 'finds', 'journey', 'factions', 'orders', 'quests', 'dungeons', 'pets', 'plots', 'lairs', 'shots', 'edits', 'player', 'views']) if (!isObj(w[k])) return k;
  if (!Object.values(w.rolls).every(tick)) return 'rolls';
  const ids = new Set(), use = id => { const n = +String(id).slice(1); if (ids.has(id) || !Number.isInteger(n) || n < 1 || n >= w.nextId) return false; ids.add(id); return true; };
  for (const store of ['people', 'actors', 'items', 'places', 'tasks', 'land', 'spans', 'factions', 'orders', 'quests', 'shots', 'pets', 'plots']) for (const id in w[store]) if (!isObj(w[store][id]) || w[store][id].id !== id || !use(id)) return `${store} ${id}`;
  for (const p of Object.values(w.people)) if (typeof p.name !== 'string' || p.actor && !w.actors[p.actor] || !known(ANCESTRIES, p.ancestry) || !known(ORIGINS, p.origin) || !known(CLASSES, p.cls) || !known(TRAITS, p.trait) || !known(TALENTS, p.talent) || !isObj(p.look) || !Object.keys(LOOK).every(k => tick(p.look[k]) && p.look[k] < LOOK[k]) || !tick(p.gold) || !['F', 'E', 'D', 'C', 'B', 'A', 'S'].includes(p.rank)) return `person ${p.id}`;
  for (const a of Object.values(w.actors)) if (!pos(a) || (a.beast === undefined ? !known(w.people, a.person) : !known(BEASTS, a.beast) || a.person !== undefined || !tick(a.lv) || !isObj(a.tally) || (a.owner === undefined ? !w.lairs[a.lair]?.out?.includes(a.id) : !known(w.people, a.owner) || !(tick(a.until) || a.pet && w.pets[a.pet]?.actor === a.id))) || !['SW', 'SE', 'NE', 'NW'].includes(a.dir) || !num(a.step) || a.order && w.orders[a.order]?.actor !== a.id) return `actor ${a.id}`;
  for (const o of Object.values(w.orders)) if (w.actors[o.actor]?.order !== o.id || o.kind !== 'move' || !Array.isArray(o.path) || !o.path.every(p => Array.isArray(p) && p.length === 2 && p.every(num)) || !tick(o.i) || !tick(o.stuck) || o.goal !== undefined && typeof o.goal !== 'string' || o.door !== undefined && !known(w.places, o.door)) return `order ${o.id}`;
  const has = (o, k) => known(o, k), act = ['sit', 'sleep', 'work', 'down'], count = o => isObj(o) && Object.values(o).every(tick);
  for (const p of Object.values(w.people)) if (!tick(p.xp) || !tick(p.stage) || p.stage > 2 || p.secret !== null && !has(HIDDEN, p.secret) || !count(p.uses) || !Object.keys(p.uses).every(k => has(ABILITIES, k)) || !count(p.deeds) || !Object.keys(p.deeds).every(k => DEEDS.includes(k)) || !count(p.beaten) || !Object.keys(p.beaten).every(k => has(BEASTS, k)) || !tick(p.wins) || !count(p.spar)) return `person ${p.id}`;
  for (const a of Object.values(w.actors)) { const m = a.move; if (![a.hp, a.sp, a.mp].every(n => num(n) && n >= 0) || !num(a.hurt) || !count(a.cd) || !isObj(a.fx) || !Object.values(a.fx).every(f => isObj(f) && tick(f.until)) || a.foe !== null && typeof a.foe !== 'string' || a.via !== null && !(Array.isArray(a.via) && a.via.length === 2 && a.via.every(num)) || m !== null && !(isObj(m) && (['basic', 'dodge'].includes(m.k) || has(ABILITIES, m.k)) && [m.t0, m.hit, m.end, m.n].every(tick) && num(m.ux) && num(m.uy) && Array.isArray(m.seen)) || a.next !== null && !(isObj(a.next) && has(ABILITIES, a.next.k) && tick(a.next.until))) return `actor ${a.id}`; }
  for (const k in w.lairs) { const L = w.lairs[k]; if (!isObj(L) || !pos(L) || ![L.n, L.left, L.back].every(tick) || L.left > L.n || !Array.isArray(L.out) || L.out.length > L.left || !L.out.every(id => w.actors[id]?.lair === k)) return `lair ${k}`; }
  for (const s of Object.values(w.shots)) if (!pos(s) || !num(s.n) || !(s.k === 'basic' ? has(WEAPONS, s.grip) : has(ABILITIES, s.k)) || !(s.zone ? tick(s.at) && tick(s.left) && num(s.r) : num(s.vx) && num(s.vy) && tick(s.until) && Array.isArray(s.seen))) return `shot ${s.id}`;
  for (const p of Object.values(w.people)) { const g = p.guild; if (p.lessons !== undefined && !tick(p.lessons) || p.lessonDay !== undefined && !tick(p.lessonDay) || g !== undefined && !(isObj(g) && [g.since, g.rep, g.jobs, g.retry, g.last].every(tick) && count(g.kinds) && Object.keys(g.kinds).every(k => KINDS.includes(k)) && (g.title === null || has(TITLES, g.title)) && (g.sponsor === null || has(SPONSORS, g.sponsor)) && count(g.tales) && Object.keys(g.tales).every(k => has(TALE, k) && g.tales[k] <= TALE[k].steps.length) && Array.isArray(g.log) && g.log.length < 9 && g.log.every(l => isObj(l) && tick(l.d) && (l.k === 'trial' || KINDS.includes(l.k)) && RANKS.includes(l.r) && (!l.w || has(BEASTS, l.w) || has(ITEMS, l.w))))) return `person ${p.id}`; }
  for (const [k, d] of Object.entries(w.dungeons)) if (!DUNGEONS.some(D => D.key === k) || !isObj(d) || typeof d.found !== 'boolean' || !tick(d.pressure) || d.pressure > 100 || !tick(d.warned) || !tick(d.back) || !count(d.clear) || !count(d.open)) return `dungeon ${k}`;
  for (const p of Object.values(w.pets)) { const F = has(FAMILIES, p.family) && FAMILIES[p.family].forms; if (!F || !has(F, p.form) || typeof p.name !== 'string' || ![p.trust, p.wins, p.xp, p.born, p.restUntil].every(tick) || p.trust > 100 || !num(p.fed) || !['with', 'pasture'].includes(p.place) || p.actor !== null && w.actors[p.actor] && w.actors[p.actor].pet !== p.id || !Array.isArray(p.parents)) return `pet ${p.id}`; }
  if (Object.values(w.pets).filter(p => p.place === 'with').length > 1) return 'pets';
  for (const p of Object.values(w.plots)) if (!pos(p) || p.crop !== null && !has(CROPS, p.crop) || !num(p.grown) || p.grown < 0 || typeof p.wet !== 'boolean') return `plot ${p.id}`;
  for (const i of Object.values(w.items)) if (i.rune !== undefined && !has(RUNES, i.rune) || i.fine !== undefined && i.fine !== true) return `item ${i.id}`;
  for (const p of Object.values(w.people)) if (p.craft !== undefined && !count(p.craft)) return `person ${p.id}`;
  for (const a of Object.values(w.actors)) { const j = a.pose?.job; if (a.riding && !has(w.pets, a.riding) || j !== undefined && !(isObj(j) && (j.k === 'craft' ? has(RECIPES, j.recipe) : j.k === 'rune' ? has(RUNES, j.rune) && typeof j.item === 'string' : j.k === 'mine' ? has(w.dungeons, j.key) && tick(j.n) : j.k === 'fish' ? tick(j.bite) : j.k === 'labour' ? typeof j.site === 'string' : ['gather', 'till'].includes(j.k) && pos(j)))) return `actor ${a.id}`; }
  const work = s => s === undefined || isObj(s) && num(s.done) && num(s.need) && s.done >= 0 && s.done < s.need;
  for (const L of Object.values(w.land)) if (L.kind !== 'town' || typeof L.name !== 'string' || !L.name || L.owner !== null && !has(w.people, L.owner) || !pos(L) || !num(L.r) || !tick(L.since) || !isObj(L.arms) || ![[L.arms.a, TINTS.length], [L.arms.b, TINTS.length], [L.arms.div, DIVISIONS], [L.arms.sign, SIGNS.length]].every(([v, n]) => tick(v) && v < n) || w.places[L.seat]?.town !== L.id || !SEATS.includes(w.places[L.seat].kind) || !isObj(L.roads) || !Object.entries(L.roads).every(([k, v]) => /^-?\d+,-?\d+$/.test(k) && v === 1) || !isObj(L.rule) || typeof L.rule.hands !== 'boolean' || typeof L.rule.homes !== 'boolean' || !RULE_KEEP.includes(L.rule.keep) || L.ask !== undefined && !tick(L.ask) || !Array.isArray(L.log) || L.log.length > 8 || !L.log.every(l => isObj(l) && tick(l.d) && typeof l.e === 'string')) return `land ${L.id}`;
  for (const s of Object.values(w.spans)) if (!pos(s) || !has(w.land, s.town) || !work(s.site)) return `span ${s.id}`;
  for (const h of Object.values(w.places)) if (h.slot >= CAVE_SLOT || !work(h.site) || (h.town !== undefined ? !has(w.land, h.town) : h.site || h.up || SEATS.includes(h.kind)) || h.up !== undefined && !(work(h.up) && SEATS.includes(h.up.to) && w.land[h.town].seat === h.id)) return `place ${h.id}`;
  for (const p of Object.values(w.people)) if (p.town !== undefined && !(has(w.land, p.town) && has(JOBS, p.job) && has(w.places, p.home)) || p.deed !== undefined && !PLOTS_OF_LAND.some(d => d.key === p.deed)) return `person ${p.id}`;
  if (!Array.isArray(w.events) || !w.events.some(e => e && e.type === 'toil')) return 'events';
  if (w.breakout !== null && !(isObj(w.breakout) && has(w.dungeons, w.breakout.key) && tick(w.breakout.since) && has(w.lairs, 'break'))) return 'breakout';
  for (const p of Object.values(w.people)) if (['bond', 'bondDay', 'hurtUntil'].some(k => p[k] !== undefined && !tick(p[k]))) return `person ${p.id}`;
  for (const f of Object.values(w.factions)) if (f.kind === 'band') { if (f.leader !== w.player.person || !Array.isArray(f.members) || !f.members.length || f.members.length > MOST || !f.members.every(m => has(w.people, m) && has(COMPANIONS, w.people[m].who) && ROLES.includes(f.roles?.[m])) || !RULES.includes(f.rule) || f.trip !== null && !(isObj(f.trip) && has(w.dungeons, f.trip.key) && tick(f.trip.potions) && (f.trip.lost === null || tick(f.trip.lost)))) return `faction ${f.id}`; } else if (f.kind !== 'party' || typeof f.key !== 'string' || !Array.isArray(f.members) || !f.members.length || !f.members.every(m => has(w.people, m) && w.people[m].guild) || !f.members.includes(f.leader) || !tick(f.loyal) || f.quest !== null && !(has(w.quests, f.quest) && w.quests[f.quest].taken[f.id])) return `faction ${f.id}`;
  for (const q of Object.values(w.quests)) if (!KINDS.includes(q.kind) || !RANKS.includes(q.rank) || !has(w.people, q.giver) || !tick(q.pay) || !tick(q.n) || q.n < 1 || !tick(q.until) || typeof q.over !== 'boolean' || !isObj(q.taken) || !Object.entries(q.taken).every(([k, t]) => (has(w.people, k) || has(w.factions, k)) && isObj(t) && tick(t.n)) || !count(q.hit) || (q.kind === 'hunt' || q.kind === 'scout' || q.kind === 'delve') && !(pos(q) && typeof q.lair === 'string' && has(BEASTS, q.what)) || q.kind === 'gather' && !has(ITEMS, q.what) || q.tale !== undefined && !(has(TALE, q.tale) && tick(q.step) && q.step < TALE[q.tale].steps.length)) return `quest ${q.id}`;
  if (w.trial !== null && !(isObj(w.trial) && has(TRIALS, w.trial.rank) && tick(w.trial.wave) && w.trial.wave < TRIALS[w.trial.rank].waves.length && tick(w.trial.until) && num(w.trial.hp) && pos(w.trial) && has(w.lairs, 'trial')) || w.trial === null && has(w.lairs, 'trial')) return 'trial';
  if (w.duel !== null && !(isObj(w.duel) && has(w.actors, w.duel.a) && has(w.actors, w.duel.b) && [w.duel.hpa, w.duel.hpb].every(num) && tick(w.duel.until))) return 'duel';
  const slots = new Set(); for (const h of Object.values(w.places)) { const K = known(BUILDINGS, h.kind) && BUILDINGS[h.kind]; if (!K || typeof h.key !== 'string' || !pos(h) || !tick(h.slot) || slots.has(h.slot) || h.w !== K.size[0] || h.d !== K.size[1] || !tick(h.gold) || h.keeper !== undefined && !has(w.people, h.keeper)) return `place ${h.id}`; slots.add(h.slot); }
  for (const p of Object.values(w.people)) { const L = p.lodge; if (p.who !== undefined && !has(RESIDENT, p.who) || p.home !== undefined && !(has(w.places, p.home) && tick(p.bed)) || L !== undefined && !(isObj(L) && has(w.places, L.place) && tick(L.bed) && num(L.until))) return `person ${p.id}`; }
  { const p = w.people[w.player.person]; if (!p || !isObj(p.known) || !Object.keys(p.known).every(k => has(w.people, k)) || !isObj(p.did) || !Object.entries(p.did).every(([k, v]) => has(WORK, k) && tick(v))) return 'player'; }
  for (const t of Object.values(w.tasks)) if (!has(WORK, t.kind) || !has(w.people, t.giver) || !has(w.people, t.by) || !tick(t.pay) || t.kind === 'deliver' && !(has(w.people, t.to) && has(w.items, t.item)) || t.kind === 'clear' && !(tick(t.need) && tick(t.done))) return `task ${t.id}`;
  for (const a of Object.values(w.actors)) { const q = a.pose; if (q !== null && !(isObj(q) && act.includes(q.act) && pos(q) && (q.until === undefined || tick(q.until)) && (q.task === undefined || has(w.tasks, q.task)))) return `actor ${a.id}`; }
  const worn = new Set(), two = new Set(), off = new Set();
  for (const i of Object.values(w.items)) {
    const K = known(ITEMS, i.kind) && ITEMS[i.kind], at = i.at; if (!K || !isObj(at) || !Number.isInteger(i.n) || i.n < 1 || i.n > (K.stack || 1) || i.dye !== undefined && !(tick(i.dye) && i.dye < DYES.length)) return `item ${i.id}`;
    if (at.place !== undefined) { if (!known(w.places, at.place) || Object.keys(at).length > 1 || i.kind === 'coins') return `item ${i.id}`; continue; }
    if (at.person === undefined) { if (!pos(at) || at.slot !== undefined) return `item ${i.id}`; continue; }
    if (!known(w.people, at.person) || at.x !== undefined || i.kind === 'coins') return `item ${i.id}`;
    if (at.slot !== undefined) { const key = at.person + at.slot; if (!SLOTS.includes(at.slot) || at.slot !== K.slot || worn.has(key)) return `item ${i.id}`; worn.add(key); if (K.two) two.add(at.person); if (at.slot === 'off') off.add(at.person); }
  }
  for (const p of two) if (off.has(p)) return 'hands';
  if (!w.people[w.player.person] || !w.actors[w.player.actor] || w.people[w.player.person].actor !== w.player.actor) return 'player';
  if (!Array.isArray(w.events)) return 'events'; let at = 0;
  for (const e of w.events) { if (!isObj(e) || !tick(e.at) || e.at < at || e.at <= w.clock.tick || !Object.hasOwn(HANDLERS, e.type) || !isObj(e.data) || !use(e.id)) return `event ${e && e.id}`; at = e.at; }
  const due = new Set(w.events.map(e => e.id));
  for (const k in w.edits) {
    const e = w.edits[k]; if (!/^-?\d+,-?\d+$/.test(k) || !isObj(e) || !isObj(e.gone) || !isObj(e.cairns)) return `edits ${k}`;
    for (const p in e.gone) if (!due.has(e.gone[p])) return `edits ${k}`;
    for (const id in e.cairns) if (!isObj(e.cairns[id]) || e.cairns[id].id !== id || e.cairns[id].kind !== 'cairn' || !pos(e.cairns[id]) || !use(id)) return `cairn ${id}`;
  }
  if (!tick(w.journey.n) || w.journey.n > STEPS.length) return 'journey';
  for (const [id, s] of Object.entries(w.finds)) if (!findOf(w.seed, id) || !isObj(s) || !['seen', 'heard', 'open', 'won', 'read', 'day', 'done'].every(k => s[k] === undefined || tick(s[k])) || s.who !== undefined && w.people[s.who]?.wild !== id || s.sold !== undefined && !(isObj(s.sold) && tick(s.sold.d) && Array.isArray(s.sold.k) && s.sold.k.every(k => has(ITEMS, k)))) return `find ${id}`;
  for (const p of Object.values(w.people)) if (p.wild !== undefined && w.finds[p.wild]?.who !== p.id || p.lore !== undefined && !tick(p.lore)) return `person ${p.id}`;
  if (typeof w.views.pick !== 'string') return 'views';
  const cam = c => isObj(c) && pos(c) && num(c.zoom) && c.zoom >= 0 && typeof c.follow === 'boolean', b = w.views.bookmarks;
  if (!['adventure', 'kingdom'].includes(w.views.mode) || !isObj(b) || !cam(b.adventure) || b.kingdom !== null && !cam(b.kingdom)) return 'views';
  return '';
}

/** Text form used by slots, backups and exported files alike. */
export function pack(world, now = Date.now()) {
  const why = problem(world); if (why) throw new SaveError('damaged', why);
  return JSON.stringify({ app: 'takhta', format: 1, savedAt: now, sum: checksum(world), world });
}
export function unpack(text) {
  let f; try { f = JSON.parse(text); } catch { throw new SaveError('damaged', 'not JSON'); }
  if (!isObj(f) || f.app !== 'takhta' || !isObj(f.world)) throw new SaveError('foreign');
  if (f.format > 1 || f.world.v > SAVE_VERSION) throw new SaveError('newer');
  if (checksum(f.world) !== f.sum) throw new SaveError('damaged', 'checksum');
  const world = migrate(f.world), why = problem(world); if (why) throw new SaveError('damaged', why);
  return { world, savedAt: num(f.savedAt) ? f.savedAt : 0 };
}
