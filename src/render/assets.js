import { ART, SPRITES } from '../data/manifest.js';
import { READY } from '../data/art-ready.js';
import { drawPlaceholder } from './placeholders.js';

const images = {}, cache = new Map();
/** Some phones refuse decode() although the picture is fine, and a stuck download must not stop the game. */
export const ready = i => Promise.race([i.decode().catch(() => new Promise((ok, no) => { const see = () => i.naturalWidth ? ok() : no(new Error('broken picture')); if (i.complete) see(); else { i.onload = see; i.onerror = see; } })), new Promise((ok, no) => setTimeout(() => i.complete && i.naturalWidth ? ok() : no(new Error('too slow')), 25000))]);
/** A missing or broken file is not an error: that art keeps its placeholder. */
export async function loadArt(step = () => { }, want = () => true) {
  let n = 0; const list = ART.filter(a => READY[a.id] && want(a.id));
  await Promise.all(list.map(async a => {
    const i = new Image(); i.src = new URL(`../../assets/art/${a.id}.webp`, import.meta.url).href;
    try { await ready(i); images[a.id] = i; } catch { console.warn('Art not loaded, using placeholder:', a.id); } step(++n / list.length);
  }));
}
export const image = id => images[id];
export const isArt = name => !!images[SPRITES[name]?.art];
export const texture = id => images[id] && { image: images[id], scale: ART.find(a => a.id === id).scale / READY[id].k };

/** The trunk alone, melting away above the fade line, for trees the player stands behind. */
export function trunk(name, px) {
  const q = sprite(name, px), key = 'trunk' + name + q.sw; let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil(q.sw); c.height = Math.ceil(q.sh); const g = c.getContext('2d'), k = c.height / q.h, line = (-SPRITES[name].fade - q.y) * k, f = g.createLinearGradient(0, line - 34 * k, 0, line + 22 * k);
    g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, 0, 0, c.width, c.height); f.addColorStop(0, 'transparent'); f.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, c.width, c.height); cache.set(key, c);
  }
  return c;
}
let blob; /** One soft round shadow, stretched to fit whatever casts it. */
export function shadow() { if (!blob) { blob = document.createElement('canvas'); blob.width = blob.height = 128; const g = blob.getContext('2d'), f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, 'rgba(46,44,84,.42)'); f.addColorStop(.55, 'rgba(46,44,84,.27)'); f.addColorStop(1, 'rgba(46,44,84,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); } return blob; }

/** {image, sx, sy, sw, sh} in image pixels; {x, y, w, h} around the anchor in logical pixels. */
export function sprite(name, px) {
  const s = SPRITES[name], im = images[s.art];
  const box = { x: -s.anchor[0] * s.scale, y: -s.anchor[1] * s.scale, w: s.rect[2] * s.scale, h: s.rect[3] * s.scale };
  if (im) { const k = READY[s.art].k; return { image: im, sx: s.rect[0] * k, sy: s.rect[1] * k, sw: s.rect[2] * k, sh: s.rect[3] * k, ...box }; }
  const q = px <= .5 ? .5 : px <= 1 ? 1 : px <= 2 ? 2 : 3, key = name + q; let c = cache.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(box.w * q); c.height = Math.ceil(box.h * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(-box.x, -box.y); drawPlaceholder(g, name); cache.set(key, c); }
  return { image: c, sx: 0, sy: 0, sw: c.width, sh: c.height, ...box };
}
