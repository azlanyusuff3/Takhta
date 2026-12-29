// Pictures of people. Each is photographed once from the 3D model (model.js) and kept until something about it changes.
import { DYES, HAIRS, SKINS } from '../data/people.js';
import { STAGES, build, discard, photograph, pose, studio } from './model.js';
import { oval, shape } from './placeholders.js';

export const FIGURE = { x: -72, y: -142, w: 144, h: 170 };   // around the feet, in logical pixels
export const STEPS = 12, STAND = 12, BLINK = 13, SLEEP = 14, SIT = 15, WORK = 16, STROKES = 6, STRIDE = 1.9;   // walking frames, still ones, six of a hammer stroke; tiles covered by one walk cycle
/** Fighting pictures follow the others: FIGHT.swing is the first picture of a swing. */
export const FIGHT = {}, DOWN = WORK + STROKES; const LIST = [['down']]; for (const k in STAGES) { FIGHT[k] = WORK + STROKES + LIST.length; for (let i = 0; i < STAGES[k]; i++) LIST.push([k, i]); }
const UNIT = 58, ROOM = 30e6, MODELS = 16, cache = new Map(), models = new Map();   // ROOM: picture pixels kept, about 120 MB at most
let kept = 0;
const keep = (map, key, make, full, drop) => { let v = map.get(key); if (v) map.delete(key); else if (!(v = make())) return null; map.set(key, v); while (full() && map.size > 1) { const k = map.keys().next().value; drop(map.get(k)); map.delete(k); } return v; };
const act = f => f < STEPS ? ['walk', f / STEPS] : f >= DOWN ? LIST[f - DOWN] : f >= WORK ? ['work', (f - WORK) / STROKES] : [['stand'], ['stand', 0, true], ['sleep'], ['sit']][f - STAND];
export const walkFrame = step => Math.floor(step / STRIDE * STEPS) % STEPS;

/** Is this picture ready, or would it have to be made first? */
export const ready = (spec, dir, frame, px) => cache.has([who(spec), dir, frame, sharp(px)].join());
const sharp = px => px <= 1 ? 1 : px <= 2 ? 2 : px <= 3 ? 3 : 4, who = s => { const l = s.look; return [+!!s.hero, s.ancestry, l.body, l.skin, l.face, l.eyes, l.hair, l.tint, JSON.stringify(s.wear)].join(); };
/** A ready picture, FIGURE.w by FIGURE.h logical pixels. spec: { ancestry, look, wear }. px: screen pixels per logical one. */
export function figure(spec, dir, frame, px) {
  const q = sharp(px), me = who(spec);
  const blank = () => { const c = document.createElement('canvas'); c.width = FIGURE.w * q; c.height = FIGURE.h * q; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
  return keep(cache, [me, dir, frame, q].join(), () => { if (!studio()) return null; const P = keep(models, me, () => build(spec), () => models.size > MODELS, discard), [c, g] = blank(); pose(P, ...act(frame)); if (!photograph(g, P, dir, FIGURE, UNIT, q)) return null; kept += c.width * c.height; return c; }, () => kept > ROOM, c => { kept -= c.width * c.height; }) || simple(spec, ...blank(), q);
}
/** Without 3D, or while the system has taken it away: a plain shape in the right colours. */
function simple({ look, wear }, c, g, q) {
  g.scale(q, q); g.translate(-FIGURE.x, -FIGURE.y); const skin = SKINS[look.skin]; shape(g, [[-11, -38], [11, -38], [9, -2], [-9, -2]], '#57504f'); shape(g, [[-11, -68], [11, -68], [15, -30], [-15, -30]], DYES[+(wear.torso?.split(':')[1] ?? 0)]); oval(g, 0, -86, 20, 20, skin); oval(g, 0, -96, 21, 13, HAIRS[look.tint]); return c;
}
