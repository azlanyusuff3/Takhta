import { DAY_TICKS } from '../core/clock.js';
import { roll } from '../core/rng.js';
import { dist } from '../core/math.js';
import { editsAt, tidyEdits } from '../world/land.js';
import { HANDLERS, schedule } from './events.js';

export const regrowIn = w => DAY_TICKS * (3 + 2 * roll(w, 'nature'));

/** A cut bramble grows back, near or far, but never on top of somebody. */
HANDLERS.regrow = (w, { prop, x, y }) => {
  const e = editsAt(w, x, y); if (!e || !e.gone[prop]) return;
  if (Object.values(w.actors).some(a => dist(a.x, a.y, x, y) < .8)) { e.gone[prop] = schedule(w, DAY_TICKS / 24, 'regrow', { prop, x, y }); return; }
  delete e.gone[prop]; tidyEdits(w, x, y);
};
