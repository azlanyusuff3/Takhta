import { newId } from '../world/world.js';

/** Work that is due later: remote villages, crops, caravans, warnings. An event
 *  leaves the queue in the same tick that applies it, and the queue is in the
 *  save, so every consequence happens once: not again after a reload, not again
 *  in another view, and without its chunk being loaded. */
export function schedule(w, inTicks, type, data = {}) {
  const e = { id: newId(w, 'e'), at: w.clock.tick + Math.max(1, Math.round(inTicks)), type, data };
  let i = w.events.length; while (i && w.events[i - 1].at > e.at) i--;
  w.events.splice(i, 0, e); return e.id;
}
export function cancel(w, id) { const i = w.events.findIndex(e => e.id === id); if (i >= 0) w.events.splice(i, 1); }
/** Handlers by event type. Each batch registers its own. */
export const HANDLERS = {};
export function runDue(w, ctx) {
  while (w.events.length && w.events[0].at <= w.clock.tick) {
    const e = w.events.shift(), f = HANDLERS[e.type];
    if (f) f(w, e.data, ctx); else throw new Error('Unknown event ' + e.type);
  }
}
