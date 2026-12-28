// Reads the world and paints it. Never writes to it.
import { TH, TW, isoX, isoY, tileBounds } from './iso.js';
import { BRIDGE, CHUNK, PROPS, bandsIn, bridgeAt, chunkOf, streamAt } from '../world/gen.js';
import { SPRITES } from '../data/manifest.js';
import { readClock } from '../core/clock.js';
import { clamp, lerp } from '../core/math.js';
import { Ground } from './ground.js';
import { figure, FIGURE, BLINK, STAND, walkFrame } from './figure.js';
import { wearOf } from '../sim/person.js';
import { isArt, shadow, sprite, trunk } from './assets.js';

const ARCH = 28, SHADOW = { oak_a: 74, oak_b: 80, bramble: 36, rock_large: 38, rock_small: 21, log: 36, cairn: 18, bank_rock: 29, reeds: 0, cattail: 0 };
export class Renderer {
  constructor(canvas, camera) { this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.cam = camera; this.fades = new Map(); this.opt = { labels: true, debug: false, dpr: 2 }; this.stats = { ms: 0, items: 0 }; this.resize(); }
  setLand(land) { this.land = land; this.ground = new Ground(land); this.fades.clear(); }
  /** Who and what to draw for a person; worked out again only when it may have changed. */
  spec(w, person) { const p = w.people[person]; return { ancestry: p.ancestry, look: p.look, wear: wearOf(w, person) }; }
  resize() { const d = this.dpr = Math.min(devicePixelRatio || 1, this.opt.dpr), W = innerWidth, H = innerHeight; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); this.cam.size(W, H); }
  /** Returns true if it needs another frame soon (ground still loading, or a canopy still fading). */
  draw(dt, time, alpha, prev, extra) {
    const t0 = performance.now(), { g, cam, land } = this, w = land.world, z = cam.zoom, px = z * this.dpr, ox = isoX(cam.x, cam.y), oy = isoY(cam.x, cam.y);
    const view = [ox - cam.W / 2 / z, oy - cam.H / 2 / z, ox + cam.W / 2 / z, oy + cam.H / 2 / z];
    const base = () => g.setTransform(px, 0, 0, px, this.cv.width / 2 - ox * px, this.cv.height / 2 - oy * px);
    base(); g.imageSmoothingQuality = 'high'; let more = this.ground.draw(g, view, px, extra.bakeAll ? 999 : 2);
    if (z > .3) this.water(view, time);

    const [x0, y0, x1, y1] = tileBounds(view[0] - 120, view[1] - 40, view[2] + 120, view[3] + 270);
    const seen = (sx, sy, r, up) => sx > view[0] - r && sx < view[2] + r && sy > view[1] - 40 && sy < view[3] + up;
    const items = [], me = w.player.actor; let hero = null;
    for (const p of land.props(x0, y0, x1, y1)) { if (PROPS[p.kind]?.flat) continue; const sx = isoX(p.x, p.y), sy = isoY(p.x, p.y); if (seen(sx, sy, 130, 270)) items.push({ key: p.x + p.y - (p.gone ? .3 : 0), name: p.gone ? 'bramble_cut' : p.kind, id: p.id, x: p.x, y: p.y, sx, sy }); }
    // bridges: the deck goes down first, rails are cut into one-tile slices and sorted with everybody else
    const rails = [];
    for (const k of bandsIn(y0, y1)) for (let j = Math.floor(x0 / 40); j <= Math.floor(x1 / 40); j++) {
      const b = bridgeAt(w.seed, k, j), sx = isoX(b.x, b.y), sy = isoY(b.x, b.y); if (!seen(sx, sy, 300, 300)) continue;
      const q = sprite('bridge', px); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, sx + q.x, sy + q.y, q.w, q.h);
      for (let i = 0; i < BRIDGE.l; i++) { const y = b.y0 + i; rails.push({ X: b.x1, y0: y, y1: y + 1, key: b.x1 + y + .5 }); items.push({ key: b.x1 + y + .5, name: 'bridge_02', slice: i, sx, sy, x: b.x1, y: y + .5 }); }
    }
    for (const id in w.actors) {
      const a = w.actors[id], p = prev[id] || a, x = lerp(p.x, a.x, alpha), y = lerp(p.y, a.y, alpha), b = land.onBridge(x, y); let key = x + y;
      const t = b ? (y - b.y0) / BRIDGE.l : 0, sx = isoX(x, y), sy = isoY(x, y) - (b ? ARCH * 4 * t * (1 - t) : 0);
      // a long thin rail has no single depth: decide by which side of it the body stands on
      for (const r of rails) if (Math.abs(x - r.X) < 1.6 && y > r.y0 - 1.6 && y < r.y1 + 1.6) key = x < r.X ? Math.min(key, r.key - .001) : Math.max(key, r.key + .001);
const it = { key, actor: id, name: 'actor', spec: this.spec(w, a.person), dir: a.dir, frame: a.moving ? walkFrame(a.step) : (time + 1.7 * sx) % 4.2 < .14 ? BLINK : STAND, x, y, sx, sy }; items.push(it); if (id === me) hero = it;
    }
    for (const i of Object.values(w.items)) if (i.at.person === undefined && i.at.x > x0 && i.at.x < x1 && i.at.y > y0 && i.at.y < y1) items.push({ key: i.at.x + i.at.y - .2, name: 'icon/' + i.kind, id: i.id, x: i.at.x, y: i.at.y, sx: isoX(i.at.x, i.at.y), sy: isoY(i.at.x, i.at.y) });
    items.sort((p, q) => p.key - q.key);
    const dark = shadow(); for (const i of items) { const r = i.actor ? 24 : (SHADOW[i.name] || (i.name.startsWith('icon/') ? 14 : 0)) * 1.2; if (r) g.drawImage(dark, i.sx - r + (i.actor ? 0 : r * .1), i.sy - r * .48, r * 2, r * .96); }
    if (extra.target) this.marker(extra.target, time);
    for (const i of items) {
      if (i.actor) { g.drawImage(figure(i.spec, i.dir, i.frame, px), i.sx + FIGURE.x, i.sy + FIGURE.y, FIGURE.w, FIGURE.h); continue; }
      const q = sprite(i.name, px), S = SPRITES[i.name];
      if (i.slice !== undefined) { const u = TW / 2, cut = isoX(0, 0) + (BRIDGE.w / 2 + BRIDGE.l / 2 - i.slice - 1) * u, a = i.slice === BRIDGE.l - 1 ? q.x : cut, b = i.slice === 0 ? q.x + q.w : cut + u, k = q.sw / q.w; g.drawImage(q.image, q.sx + (a - q.x) * k, q.sy, (b - a) * k, q.sh, i.sx + a, i.sy + q.y, b - a, q.h); continue; }
      if (S.fade) {
        const hide = hero && hero.key < i.key && Math.abs(hero.sx - i.sx) < 92 && hero.sy < i.sy - 4 && hero.sy > i.sy - S.h - 4, was = this.fades.get(i.id) ?? 1, to = hide ? .22 : 1, a = Math.abs(to - was) < .02 ? to : was + (to - was) * (1 - Math.exp(-dt * 10));
        if (a !== to) more = true; if (a === 1) this.fades.delete(i.id); else {
          this.fades.set(i.id, a); g.drawImage(trunk(i.name, px), i.sx + q.x, i.sy + q.y, q.w, q.h); g.globalAlpha = a; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h); g.globalAlpha = 1; continue;
        }
      }
      g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h);
    }
    this.light(w.clock.tick); base();
    if (this.opt.labels && extra.labels && hero) this.labels(items, hero, z);
    if (this.opt.debug) this.debug(x0, y0, x1, y1, z);
    this.stats = { ms: performance.now() - t0, items: items.length, tiles: this.ground.map.size, chunks: land.chunks.map.size }; return more;
  }
  water(view, time) {
    const g = this.g, seed = this.land.world.seed, [x0, y0, x1, y1] = tileBounds(...view); g.beginPath();
    for (const k of bandsIn(y0, y1)) for (let n = Math.floor(x0 / 1.1) - 1; n < x1 / 1.1 + 1; n++) {
      const u = ((n * .37 + time * .05) % 1 + 1) % 1, x = n * 1.1 + u * 1.1, r = streamAt(seed, k, x), y = r.y + (((n * 7) % 5 + 5) % 5 / 5 - .4) * r.h * 1.25, sx = isoX(x, y), sy = isoY(x, y), l = 15 * Math.sin(u * Math.PI);
      if (sx > view[0] - 30 && sx < view[2] + 30 && sy > view[1] - 9 && sy < view[3] + 9) { g.moveTo(sx - l, sy - l / 2); g.lineTo(sx + l, sy + l / 2); }
    }
    g.strokeStyle = 'rgba(232,252,246,.34)'; g.lineWidth = 1.7; g.lineCap = 'round'; g.stroke();
  }
  /** Look only: time of day changes nothing in the rules until batch 12. */
  light(tick) {
    const h = readClock(tick).t * 24, g = this.g, night = clamp(h < 12 ? (6.8 - h) / 2 : (h - 18) / 2, 0, 1), warm = Math.max(0, 1 - Math.abs(h - 18) / 1.6, 1 - Math.abs(h - 6.6) / 1.2);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(92,98,168,${night * .62})`; g.fillRect(0, 0, this.cv.width, this.cv.height); }
    if (warm) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,150,60,${warm * .45})`; g.fillRect(0, 0, this.cv.width, this.cv.height); }
    g.globalCompositeOperation = 'source-over';
  }
  marker([x, y], time) { const g = this.g, r = 13 + Math.sin(time * 5) * 2, sx = isoX(x, y), sy = isoY(x, y); g.beginPath(); g.ellipse(sx, sy, r, r / 2, 0, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(255,244,205,.95)'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(74,53,39,.7)'; g.stroke(); }
  labels(items, hero, z) {
    const g = this.g, seen = new Set(), used = []; g.font = `600 ${10 / z}px "Alegreya Sans", sans-serif`; g.textAlign = 'center';
    for (const i of [...items].sort((a, b) => Math.abs(a.x - hero.x) + Math.abs(a.y - hero.y) - Math.abs(b.x - hero.x) - Math.abs(b.y - hero.y))) {
      const S = SPRITES[i.name], n = S && `${S.art} · ${i.name}`; if (i.actor || seen.has(n) || isArt(i.name) || Math.abs(i.x - hero.x) + Math.abs(i.y - hero.y) > 7) continue;
      const y = i.sy + 15 / z, w = g.measureText(n).width / 2 + 4 / z; if (used.some(u => Math.abs(u[0] - i.sx) < u[2] + w && Math.abs(u[1] - y) < 14 / z)) continue; seen.add(n); used.push([i.sx, y, w]); g.fillStyle = 'rgba(253,246,228,.82)'; g.fillRect(i.sx - w, y - 10 / z, w * 2, 13 / z); g.fillStyle = '#4a3527'; g.fillText(n, i.sx, y);
    }
  }
  debug(x0, y0, x1, y1, z) {
    const g = this.g; g.lineWidth = 1 / z; g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath();
    const line = (a, b, c, d) => { g.moveTo(isoX(a, b), isoY(a, b)); g.lineTo(isoX(c, d), isoY(c, d)); }; x0 = Math.floor(x0); y0 = Math.floor(y0);
    for (let x = x0; x <= x1; x++) line(x, y0, x, y1); for (let y = y0; y <= y1; y++) line(x0, y, x1, y); g.stroke();
    g.strokeStyle = '#c8412f'; g.lineWidth = 2.5 / z; g.beginPath(); for (let c = chunkOf(x0); c <= chunkOf(x1) + 1; c++) line(c * CHUNK, y0, c * CHUNK, y1); for (let c = chunkOf(y0); c <= chunkOf(y1) + 1; c++) line(x0, c * CHUNK, x1, c * CHUNK); g.stroke();
    for (const p of this.land.props(x0, y0, x1, y1)) { const r = PROPS[p.kind]?.r; if (!r || p.gone) continue; g.beginPath(); g.ellipse(isoX(p.x, p.y), isoY(p.x, p.y), r * TW * .7071, r * TH * .7071, 0, 0, 7); g.stroke(); }
    const a = this.land.world.actors[this.land.world.player.actor], o = this.land.world.orders[a.order]; if (o) { g.strokeStyle = '#3b3f7a'; g.beginPath(); g.moveTo(isoX(a.x, a.y), isoY(a.x, a.y)); for (const [x, y] of o.path.slice(o.i)) g.lineTo(isoX(x, y), isoY(x, y)); g.stroke(); }
  }
}
