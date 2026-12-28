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

export const REACH = 1.5;
const no = why => ({ ok: false, why }), yes = (more = {}) => ({ ok: true, ...more });

const COMMANDS = {
  /** Joystick or keys. x, y is a direction in tiles, length 0 to 1. */
  steer(sim, { actor, x, y }) {
    if (!sim.world.actors[actor]) return no('no_actor');
    const l = Math.sqrt(x * x + y * y);
    if (!(l > .01)) delete sim.steer[actor]; else { const k = l > 1 ? 1 / l : 1; sim.steer[actor] = { x: x * k, y: y * k }; }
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
    editsFor(w, p.x, p.y).gone[p.id] = schedule(w, regrowIn(w), 'regrow', { prop: p.id, x: p.x, y: p.y }); return yes();
  },
  cairn(sim, { actor }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    if (sim.land.onBridge(a.x, a.y)) return no('bridge');
    const id = newId(w, 'c'); editsFor(w, a.x, a.y).cairns[id] = { id, kind: 'cairn', x: a.x, y: a.y, tick: w.clock.tick }; return yes({ id });
  },
  uncairn(sim, { actor, id }) {
    const w = sim.world, a = w.actors[actor]; if (!a) return no('no_actor');
    const c = sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2).find(q => q.id === id && q.kind === 'cairn');
    if (!c) return no('nothing'); if (dist(a.x, a.y, c.x, c.y) > REACH) return no('far');
    delete editsAt(w, c.x, c.y).cairns[id]; tidyEdits(w, c.x, c.y); return yes();
  },
  pause(sim, { on }) { sim.world.clock.paused = !!on; return yes(); },
  speed(sim, { x }) { if (!SPEEDS.includes(x)) return no('speed'); Object.assign(sim.world.clock, { speed: x, paused: false }); return yes(); },
};
export function command(sim, type, args = {}) { const f = Object.hasOwn(COMMANDS, type) && COMMANDS[type]; if (!f) throw new Error('Unknown command ' + type); return f(sim, args); }

/** What the action button would do here. */
export function nearbyAction(sim, actor) {
  const a = sim.world.actors[actor]; if (!a) return null; let best = null, bd = REACH;
  for (const p of sim.land.props(a.x - 2, a.y - 2, a.x + 2, a.y + 2)) {
    const type = p.kind === 'cairn' ? 'uncairn' : PROPS[p.kind].clear && !p.gone ? 'clear' : null, d = dist(a.x, a.y, p.x, p.y);
    if (type && d <= bd) { bd = d; best = type === 'clear' ? { type, prop: p.id } : { type, id: p.id }; }
  }
  return best || (sim.land.onBridge(a.x, a.y) ? null : { type: 'cairn' });
}
