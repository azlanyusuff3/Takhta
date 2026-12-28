// Pictures of people. Each is photographed once from the 3D model (model.js) and kept until something about it changes.
import { DYES, HAIRS, SKINS } from '../data/people.js';
import { build, discard, photograph, pose, studio } from './model.js';
import { oval, shape } from './placeholders.js';

export const FIGURE = { x: -72, y: -142, w: 144, h: 170 };   // around the feet, in logical pixels
export const STEPS = 12, STAND = 12, BLINK = 13, STRIDE = 1.9;   // walking frames, two still ones, and tiles covered by one walk cycle
const UNIT = 58, ROOM = 30e6, MODELS = 16, cache = new Map(), models = new Map();   // ROOM: picture pixels kept, about 120 MB at most
let kept = 0;
const keep = (map, key, make, full, drop) => { let v = map.get(key); if (v) map.delete(key); else if (!(v = make())) return null; map.set(key, v); while (full() && map.size > 1) { const k = map.keys().next().value; drop(map.get(k)); map.delete(k); } return v; };
export const walkFrame = step => Math.floor(step / STRIDE * STEPS) % STEPS;

/** A ready picture, FIGURE.w by FIGURE.h logical pixels. spec: { ancestry, look, wear }. px: screen pixels per logical one. */
export function figure(spec, dir, frame, px) {
  const q = px <= 1 ? 1 : px <= 2 ? 2 : px <= 3 ? 3 : 4, l = spec.look, who = [spec.ancestry, l.body, l.skin, l.face, l.eyes, l.hair, l.tint, JSON.stringify(spec.wear)].join();
  const blank = () => { const c = document.createElement('canvas'); c.width = FIGURE.w * q; c.height = FIGURE.h * q; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
  return keep(cache, [who, dir, frame, q].join(), () => { if (!studio()) return null; const P = keep(models, who, () => build(spec), () => models.size > MODELS, discard), [c, g] = blank(); pose(P, frame < STEPS ? frame / STEPS : 0, frame < STEPS, frame === BLINK); if (!photograph(g, P, dir, FIGURE, UNIT, q)) return null; kept += c.width * c.height; return c; }, () => kept > ROOM, c => { kept -= c.width * c.height; }) || simple(spec, ...blank(), q);
}
/** Without 3D, or while the system has taken it away: a plain shape in the right colours. */
function simple({ look, wear }, c, g, q) {
  g.scale(q, q); g.translate(-FIGURE.x, -FIGURE.y); const skin = SKINS[look.skin]; shape(g, [[-11, -38], [11, -38], [9, -2], [-9, -2]], '#57504f'); shape(g, [[-11, -68], [11, -68], [15, -30], [-15, -30]], DYES[+(wear.torso?.split(':')[1] ?? 0)]); oval(g, 0, -86, 20, 20, skin); oval(g, 0, -96, 21, 13, HAIRS[look.tint]); return c;
}
