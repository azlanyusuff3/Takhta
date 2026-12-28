import { ART, SPRITES } from '../data/manifest.js';
import { READY } from '../data/art-ready.js';
import { drawPlaceholder } from './placeholders.js';

const images = {}, cache = new Map();
/** A missing or broken file is not an error: that art keeps its placeholder. */
export async function loadArt() {
  await Promise.all(ART.filter(a => READY[a.id]).map(async a => {
    const i = new Image(); i.src = new URL(`../../assets/art/${a.id}.webp`, import.meta.url).href;
    try { await i.decode(); images[a.id] = i; } catch { console.warn('Art not loaded, using placeholder:', a.id); }
  }));
}
export const isArt = name => !!images[SPRITES[name]?.art];
export const texture = id => images[id] && { image: images[id], scale: ART.find(a => a.id === id).scale / READY[id].k };

/** {image, sx, sy, sw, sh} in image pixels; {x, y, w, h} around the anchor in logical pixels. */
export function sprite(name, px) {
  const s = SPRITES[name], im = images[s.art];
  const box = { x: -s.anchor[0] * s.scale, y: -s.anchor[1] * s.scale, w: s.rect[2] * s.scale, h: s.rect[3] * s.scale };
  if (im) { const k = READY[s.art].k; return { image: im, sx: s.rect[0] * k, sy: s.rect[1] * k, sw: s.rect[2] * k, sh: s.rect[3] * k, ...box }; }
  const q = px <= .5 ? .5 : px <= 1 ? 1 : px <= 2 ? 2 : 3, key = name + q; let c = cache.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(box.w * q); c.height = Math.ceil(box.h * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(-box.x, -box.y); drawPlaceholder(g, name); cache.set(key, c); }
  return { image: c, sx: 0, sy: 0, sw: c.width, sh: c.height, ...box };
}
