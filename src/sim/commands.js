// Every change a player, a steward or an AI wants to make goes through here,
// from any view. A command checks its own rules and returns { ok, why }.
import { SPEEDS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { newId } from '../world/world.js';
import { findPath } from '../world/path.js';
import { PROPS } from '../world/gen.js';
import { editsAt, editsFor, tidyEdits } from '../world/land.js';
import { schedule } from './events.js';
import { finishOrder } from './movement.js';
import { regrowIn } from './nature.js';
import { ITEMS, onGround } from '../data/items.js';
import { VILLAGE, TALK, countCleared, offers } from './village.js';
import { bedFor, onSill, shut, spotOf } from './places.js';
import { load, wornBy } from './person.js';
import { COMBAT, down } from './battle.js';
import { DELVE, chestAt, isClear } from './dungeon.js';
import { bandOf, follows } from './bond.js';
import { CRAFT, atWater, biting, crystalAt, nodeAt, own as ownKind, plotAt, ripe, stationAt } from './craft.js';
import { PETS_DO, familyOf, treatFor, withMe } from './pets.js';
import { CROPS, NODES } from '../data/craft.js';
import { GUILD } from './guild.js';
import { WILD, findAct } from './finds.js';
import { TOWN, siteAt } from './town.js';
import { grounds, townOf } from '../world/town.js';

export const REACH = 1.5;
const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more });

const COMMANDS = {
  /** Joystick or keys. x, y is a direction in tiles, length 0 to 1. */
  steer(sim, { actor, x, y }) {
    if (!sim.world.actors[actor]) return no('no_actor');
    const l = Math.sqrt(x * x + y * y);
    if (!(l > .01) || down(sim.world.actors[actor])) delete sim.steer[actor]; else { const k = l > 1 ? 1 / l : 1; sim.steer[actor] = { x: x * k, y: y * k }; }
    return yes();
  },
  move(sim, { actor, x, y, by }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    if (!Number.isFinite(x) || !Number.isFinite(y)) return no('no_path');
    const path = findPath(sim.land, a.x, a.y, x, y); if (!path.length) return no('no_path');
    finishOrder(w, a); const id = newId(w, 'o');
    w.orders[id] = { id, kind: 'move', actor, by: by || a.person, path, i: 0, stuck: 0 }; a.order = id;
    return yes({ order: id, to: path[path.length - 1] });
  },
  stop(sim, { actor }) { const a = sim.world.actors[actor]; if (!a) return no('no_actor'); delete sim.steer[actor]; finishOrder(sim.world, a); return yes(); },
  clear(sim, { actor, prop }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    const p = sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2).find(q => q.id === prop);
    if (!p || p.gone || !PROPS[p.kind]?.clear) return no('nothing'); if (dist(a.x, a.y, p.x, p.y) > REACH) return no('far');
    editsFor(w, p.x, p.y).gone[p.id] = schedule(w, regrowIn(w), 'regrow', { prop: p.id, x: p.x, y: p.y }); countCleared(w, a.person); return yes();
  },
  cairn(sim, { actor }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    if (sim.land.inside(a.x, a.y)) return no('indoors'); if (sim.land.onBridge(a.x, a.y)) return no('bridge');
    const id = newId(w, 'c'); editsFor(w, a.x, a.y).cairns[id] = { id, kind: 'cairn', x: a.x, y: a.y, tick: w.clock.tick }; return yes({ id });
  },
  uncairn(sim, { actor, id }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    const c = sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2).find(q => q.id === id && q.kind === 'cairn');
    if (!c) return no('nothing'); if (dist(a.x, a.y, c.x, c.y) > REACH) return no('far');
    delete editsAt(w, c.x, c.y).cairns[id]; tidyEdits(w, c.x, c.y); return yes();
  },
  /** Puts on something carried. Whatever was there goes back in the pack, all or nothing. */
  equip(sim, { actor, item, slot }) {
    const w = sim.world, a = w.actors[actor], i = own(w, a, item); if (!i) return no('not_yours'); const K = ITEMS[i.kind];
    if (!K.slot || slot !== undefined && slot !== K.slot) return no('wrong_slot'); if (i.at.slot) return yes();
    const worn = wornBy(w, a.person), off = [worn[K.slot]]; if (K.two) off.push(worn.off); if (K.slot === 'off' && worn.main && ITEMS[worn.main.kind].two) off.push(worn.main);
    return change(sim, a.person, () => { for (const o of off) if (o) o.at = { person: a.person }; i.at = { person: a.person, slot: K.slot }; });
  },
  unequip(sim, { actor, item }) { const w = sim.world, a = w.actors[actor], i = own(w, a, item); if (!i || !i.at.slot) return no('not_yours'); return change(sim, a.person, () => { i.at = { person: a.person }; }); },
  drop(sim, { actor, item }) {
    const w = sim.world, a = w.actors[actor], i = own(w, a, item); if (!i) return no('not_yours');
    const n = Object.values(w.items).filter(o => onGround(o) && dist(o.at.x, o.at.y, a.x, a.y) < .7).length, [ox, oy] = [[0, 0], [.4, 0], [0, .4], [-.4, 0], [0, -.4], [.4, .4], [-.4, -.4], [.4, -.4], [-.4, .4]][n % 9], ok = sim.land.free(a.x + ox, a.y + oy);
    return change(sim, a.person, () => { i.at = { x: a.x + (ok ? ox : 0), y: a.y + (ok ? oy : 0) }; });
  },
  pickup(sim, { actor, item }) {
    const w = sim.world, a = w.actors[actor], i = Object.hasOwn(w.items, item) && w.items[item]; if (!a) return no('no_actor'); if (!i || !onGround(i)) return no('gone'); if (dist(a.x, a.y, i.at.x, i.at.y) > REACH) return no('far');
    if (i.kind === 'coins') { w.people[a.person].gold += i.n; delete w.items[item]; return yes({ gold: i.n }); }
    const max = ITEMS[i.kind].stack, onto = max && Object.values(w.items).find(o => o.at.person === a.person && !o.at.slot && o.kind === i.kind && o.n + i.n <= max);
    if (onto) { onto.n += i.n; delete w.items[item]; sim.changed(a.person); return yes(); }
    return change(sim, a.person, () => { i.at = { person: a.person }; });
  },
  ...VILLAGE,
  ...COMBAT,
  ...GUILD,
  ...DELVE,
  ...CRAFT,
  ...PETS_DO,
  ...TOWN,
  ...WILD,
  board() { return yes(); },
  bench() { return yes(); },
  pet() { return yes(); },
  pause(sim, { on }) { sim.world.clock.paused = !!on; return yes(); },
  speed(sim, { x }) { if (!SPEEDS.includes(x)) return no('speed'); Object.assign(sim.world.clock, { speed: x, paused: false }); return yes(); },
};
const own = (w, a, id) => a && Object.hasOwn(w.items, id) && w.items[id].at.person === a.person ? w.items[id] : null;
/** Moves belongings, then undoes everything if they no longer fit. */
function change(sim, person, move) {
  const w = sim.world, was = Object.values(w.items).map(i => [i, i.at]), before = load(w, person); move(); const now = load(w, person);
  if (now.used > now.room && now.used - now.room > before.used - before.room) { for (const [i, at] of was) i.at = at; return no('full'); }
  sim.changed(person); return yes();
}
for (const [i, set] of [VILLAGE, CRAFT, COMBAT, DELVE, GUILD, PETS_DO, TOWN, WILD].entries()) for (const k in set) if (COMMANDS[k] !== set[k]) throw new Error(`Command ${k} (${i}) is defined twice`);
export function command(sim, type, args = {}) { const f = Object.hasOwn(COMMANDS, type) && COMMANDS[type]; if (!f) throw new Error('Unknown command ' + type); const a = sim.world.actors[args.actor]; if (a && down(a) && !['steer', 'stop'].includes(type)) return no('busy'); return f(sim, args); }

/** What the action button would do here. */
export function nearbyAction(sim, actor) {
  const a = sim.world.actors[actor]; if (!a) return null; let best = null, bd = 1.1;
  for (const i of Object.values(sim.world.items)) if (onGround(i)) { const d = dist(a.x, a.y, i.at.x, i.at.y); if (d < bd) { bd = d; best = { type: 'pickup', item: i.id, kind: i.kind }; } }
  { const w = sim.world; if (a.pose?.job?.k === 'fish') return { type: 'reel', hot: biting(w, a) }; for (const id in w.actors) { const b = w.actors[id]; if (b.beast && !b.owner && !b.boss && !down(b) && dist(a.x, a.y, b.x, b.y) < 2.4) { const f = familyOf(b.beast); if (f && treatFor(w, a.person, f)) return { type: 'tame', beast: id, foe: b.beast }; } } }
  if (best) return best; const w = sim.world, room = sim.land.inside(a.x, a.y); if (a.pose) return null; bd = TALK;
  { const b = bandOf(w); for (const m of b?.members || []) { const o = w.actors[w.people[m].actor]; if ((down(o) || b.trip?.lost !== null && b.trip) && dist(a.x, a.y, o.x, o.y) < TALK) return { type: 'help', who: m }; } }
  if (room?.cave) { const c = room.chest && !w.dungeons[room.key].open[room.n] && isClear(w, room) && chestAt(room); if (c && dist(a.x, a.y, c.x, c.y) < 1.7) return { type: 'open' }; if (crystalAt(sim, a) && ownKind(w, a.person, 'pick').length) return { type: 'gather' }; if (room.kind.gate !== null && isClear(w, room) && dist(a.x, a.y, room.ox + room.kind.gate, room.oy) < 1.5) return { type: 'deeper' }; }
  else if (!room) for (const m of sim.land.mouths) if (dist(a.x, a.y, ...m.door) < 1.5) return { type: 'delve', key: m.key, name: m.key };
  if (room && !room.cave) { const b = bedFor(w, room, a.person); if (b >= 0) { const s = spotOf(sim.land, room, 'bed' + b); if (dist(a.x, a.y, s.x, s.y) < 1) return { type: 'sleep' }; } }
  if (room?.place.kind === 'guild') { const s = spotOf(sim.land, room, 'read'); if (dist(a.x, a.y, s.x, s.y) < 1.1) return { type: 'board' }; }
  for (const o of Object.values(w.actors)) if (o !== a && o.person && !follows(w, o.person) && o.pose?.act !== 'sleep' && !down(o)) { const d = dist(a.x, a.y, o.x, o.y); if (d < bd) { bd = d; best = { type: 'talk', who: o.person }; } } if (room?.cave && best?.type === 'talk' && dist(a.x, a.y, room.ox + room.kind.door, room.oy + room.kind.room[1]) < 1.3) return { type: 'leave' };
  if (!room) { const f = findAct(sim, a); if (f) return f; }
  if (!room) { const s = siteAt(sim, a); if (s) return { type: 'labour', site: s }; }
  if (!room) for (const h of sim.land.houses) { if (h.place.site) continue; const d = dist(a.x, a.y, ...h.door) * 1.2; if (d < Math.min(bd, 1.3)) { bd = d; best = { type: h.place.wreck && !w.breakout ? 'mend' : 'enter', place: h.id, name: h.place.kind }; } }
  if (best) return best; { const L = townOf(w, a.person); if (L && room?.id === L.seat) { const c = room.kind.furniture.find(f => f[0] === 'chest'); if (dist(a.x - room.ox, a.y - room.oy, c[1] + .45, c[2] + .9) < 1.25) return { type: 'store' }; } if (!L && !room && w.people[a.person].deed) { const d = grounds(w.seed).deeds.find(q => q.key === w.people[a.person].deed); if (dist(a.x, a.y, d.x, d.y) < 5) return { type: 'settle' }; } } if (room && dist(a.x, a.y, room.ox + room.kind.door, room.oy + room.kind.room[1]) >= 1.3) { const s = stationAt(sim, a); if (s) return { type: 'bench', station: s }; } if (room) return dist(a.x, a.y, room.ox + room.kind.door, room.oy + room.kind.room[1]) < 1.3 ? { type: 'leave' } : null; bd = REACH;
  { const p = plotAt(w, a), seeds = Object.values(CROPS).some(C => ownKind(w, a.person, C.seed).length); if (p) { if (ripe(p)) return { type: 'harvest' }; if (!p.crop && seeds) return { type: 'sow' }; if (p.crop && !p.wet) return { type: 'water' }; } const q = nodeAt(sim, a); if (q && (!NODES[q.kind].tool || ownKind(w, a.person, NODES[q.kind].tool).length)) return { type: 'gather', node: q.kind }; }
  for (const p of sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2)) {
    const type = p.kind === 'cairn' ? 'uncairn' : PROPS[p.kind].clear && !p.gone ? 'clear' : null, d = dist(a.x, a.y, p.x, p.y);
    if (type && d <= bd) { bd = d; best = type === 'clear' ? { type, prop: p.id } : { type, id: p.id }; }
  }
  if (!best && atWater(sim, a) && ownKind(w, a.person, 'rod').length) return { type: 'fish' }; { const p = withMe(w), b = p && w.actors[p.actor]; if (!best && !a.riding && b && dist(a.x, a.y, b.x, b.y) < 1.2) return { type: 'pet' }; } if (a.riding && !best) return { type: 'ride' }; return best || (sim.land.onBridge(a.x, a.y) ? null : { type: 'cairn' });
}
