// Reads the world and paints it. Never writes to it.
import { TH, TW, isoX, isoY, tileBounds } from './iso.js';
import { BRIDGE, CHUNK, PROPS, bandsIn, bridgeAt, chunkOf, streamAt } from '../world/gen.js';
import { SPRITES } from '../data/manifest.js';
import { readClock } from '../core/clock.js';
import { clamp, lerp } from '../core/math.js';
import { Ground } from './ground.js';
import { art, bar, beast, shots, sparks, targetRing, warnings } from './fight.js';
import { ABILITIES, WEAPONS } from '../data/combat.js';
import { gripOf } from '../sim/body.js';
import { CLASSES } from '../data/people.js';
import { DOWN, FIGHT, figure, ready, FIGURE, BLINK, SIT, SLEEP, STAND, STROKES, WORK, walkFrame } from './figure.js';
import { BUILDINGS, FURNITURE, RESIDENT } from '../data/village.js';
import { onGround } from '../data/items.js';
import { ROOM_Y } from '../world/land.js';
import { biting, ripe } from '../sim/craft.js';
import { formOf } from '../sim/pets.js';
import { wearOf } from '../sim/person.js';
import { crest } from './arms.js';
import { JOBS } from '../data/town.js';
import { isArt, shadow, sprite, texture, trunk } from './assets.js';

const ARCH = 28, SHADOW = { oak_a: 74, oak_b: 80, bramble: 36, rock_large: 38, rock_small: 21, ore_rock: 38, herb: 12, log: 36, cairn: 18, bank_rock: 29, reeds: 0, cattail: 0, pillar: 26, crystal: 26, chest: 26, chest_open: 26, crate: 26, barrel: 20, tent: 84 };
export class Renderer {
  constructor(canvas, camera) { this.cv = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.cam = camera; this.fades = new Map(); this.last = new Map(); this.flash = []; this.opt = { labels: true, debug: false, dpr: 2 }; this.stats = { ms: 0, items: 0 }; this.resize(); }
  setLand(land) { this.land = land; this.ground = new Ground(land); this.fades.clear(); this.last.clear(); this.flash = []; }
  /** Blows and bursts reported by the simulation: shown once. */
  show(list, time) { for (const s of list) this.flash.push({ ...s, born: time }); if (this.flash.length > 90) this.flash.splice(0, this.flash.length - 90); }
  /** Who and what to draw for a person; worked out again only when it may have changed. */
  spec(w, person, act, tool) {
    const p = w.people[person], wear = wearOf(w, person); if (act === 'fight' && p.who && !wear.main) { const K = CLASSES[p.cls]; wear.main = RESIDENT[p.who].tool || K.main; if (!RESIDENT[p.who].tool && K.off) wear.off = K.off; } if (act === 'work') { wear.main = tool || RESIDENT[p.who]?.tool || 'hammer'; if (tool === 'none') delete wear.main; } if (act === 'sleep') for (const k of ['main', 'off', 'back', 'pack', 'head']) delete wear[k]; if (act === 'sit' || act === 'work') { delete wear.off; if (act === 'sit') delete wear.main; }
    return { hero: w.actors[w.player.actor].person === person, ancestry: p.ancestry, look: p.look, wear };
  }
  /** What to draw for one body at (sx, sy). */
  body(w, a, time, at) {
    const now = w.clock.tick; if (a.beast) return { a, tick: now, beast: a.beast, ...at };
    const act = a.pose?.act, n = +a.id.slice(1), fights = !act && (a.move || a.foe), frame = act === 'down' ? DOWN : a.riding ? SIT : a.pose?.job?.k === 'fish' ? WORK + 2 : a.move ? this.blow(w, a, now) : !act && a.hurt && now - a.hurt < 5 ? FIGHT.hurt : a.foe && !act && !a.moving ? FIGHT.ready : a.moving ? walkFrame(a.step) : act === 'sleep' ? SLEEP : act === 'sit' || a.riding ? SIT : act === 'work' ? WORK + Math.floor(time * 5.5 + n) % (STROKES + 2) % STROKES : (time + n * 1.7) % 4.2 < .14 ? BLINK : STAND;
    return { actor: a.id, name: 'actor', a, tick: now, alpha: a.fx.hidden?.until > now ? .45 : 1, spec: this.spec(w, a.person, fights ? 'fight' : act, a.pose?.job ? a.pose.tool || 'none' : w.people[a.person].town ? JOBS[w.people[a.person].job].tool : undefined), dir: act === 'sleep' ? 'SW' : a.dir, frame, ...at };
  }
  /** The picture for this moment of an attack: gathering, landing, recovering. */
  blow(w, a, now) {
    const m = a.move; if (m.k === 'dodge') return FIGHT.dodge; let k = (m.k === 'basic' ? WEAPONS[gripOf(w, a)] : ABILITIES[m.k]).pose; const f = (now - m.t0) / Math.max(1, m.hit - m.t0), first = FIGHT[k];
    if (k === 'cast' || k === 'draw') return first + (now >= m.hit ? 2 : f > .4 ? 1 : 0); const big = k === 'swing'; if (m.n && now < m.hit) return first + (big ? 2 : 1) + m.n % 2; return first + (now < m.hit ? (big && f > .4 ? 1 : 0) : (now - m.hit < 4 ? 1 : 2) + (big ? 1 : 0));
  }
  /** New pictures of other people are made one per frame; until then their last one stays. */
  person(i, px, me) {
    const g = this.g; let v = [i.spec, i.dir, i.frame, px]; if (i.actor !== me && !ready(...v)) { const l = this.last.get(i.actor); if (this.budget < 1 && l && ready(l[0], l[1], l[2], px)) { v = [l[0], l[1], l[2], px]; this.more = true; } else this.budget--; }
    this.last.set(i.actor, v); g.globalAlpha = i.alpha ?? 1; g.drawImage(figure(...v), i.sx + FIGURE.x, i.sy + FIGURE.y, FIGURE.w, FIGURE.h); g.globalAlpha = 1;
  }
  resize() { const d = this.dpr = Math.min(devicePixelRatio || 1, this.opt.dpr), W = innerWidth, H = innerHeight; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); this.cam.size(W, H); }
  /** Returns true if it needs another frame soon (ground still loading, or a canopy still fading). */
  draw(dt, time, alpha, prev, extra) {
    const t0 = performance.now(), { g, cam, land } = this, w = land.world, z = cam.zoom, px = z * this.dpr, ox = isoX(cam.x, cam.y), oy = isoY(cam.x, cam.y);
    const view = [ox - cam.W / 2 / z, oy - cam.H / 2 / z, ox + cam.W / 2 / z, oy + cam.H / 2 / z];
    this.budget = 1; this.more = false; const hall = land.inside(w.actors[w.player.actor].x, w.actors[w.player.actor].y); if (hall && !extra.realm) return this.room(hall, w, time, alpha, prev, extra, t0);
    const base = () => g.setTransform(px, 0, 0, px, this.cv.width / 2 - ox * px, this.cv.height / 2 - oy * px);
    base(); g.imageSmoothingQuality = 'high'; let more = this.ground.draw(g, view, px, extra.bakeAll ? 999 : 2);
    if (z > .3) this.water(view, time);

    const [x0, y0, x1, y1] = tileBounds(view[0] - 120, view[1] - 40, view[2] + 120, view[3] + 270); if (extra.realm) this.claim(w, extra.realm, z);
    const seen = (sx, sy, r, up) => sx > view[0] - r && sx < view[2] + r && sy > view[1] - 40 && sy < view[3] + up;
    const items = [], me = w.player.actor; let hero = null; const houses = [...land.houses, ...land.mouths].filter(h => h.x1 > x0 && h.x0 < x1 && h.y1 > y0 && h.y0 < y1);
    for (const h of houses) { const L = h.place.town && w.land[h.place.town]; if (L?.seat === h.id) { const X = h.x1 + .2, Y = h.y1 + .35; items.push({ key: X + Y, banner: L.arms, x: X, y: Y, sx: isoX(X, Y), sy: isoY(X, Y) }); } h.depth = (h.x0 + h.x1 + h.y0 + h.y1) / 2; const x = (h.x0 + h.x1) / 2, y = (h.y0 + h.y1) / 2; items.push({ key: h.depth, name: h.place.kind, house: h, id: h.id, x, y, sx: isoX(x, y), sy: isoY(x, y) }); }
    /** A wide building has no single depth either: compare with its nearest corner. */
    const sorted = (key, x, y) => { for (const h of houses) if (x > h.x0 - 3 && x < h.x1 + 3 && y > h.y0 - 3 && y < h.y1 + 3) key = x >= h.x1 || y >= h.y1 ? Math.max(key, h.depth + .001) : Math.min(key, h.depth - .001); return key; };
    for (const p of land.props(x0, y0, x1, y1)) { if (PROPS[p.kind]?.flat || p.gone && p.kind !== 'bramble') continue; const sx = isoX(p.x, p.y), sy = isoY(p.x, p.y); if (seen(sx, sy, 130, 270)) items.push({ key: sorted(p.x + p.y - (p.gone ? .3 : 0), p.x, p.y), name: p.gone ? 'bramble_cut' : p.kind === 'tent' ? 'camp' : p.kind, id: p.id, x: p.x, y: p.y, sx, sy }); }
    // bridges: the deck goes down first, rails are cut into one-tile slices and sorted with everybody else
    const rails = [];
    const add = (b, a = 1) => { const sx = isoX(b.x, b.y), sy = isoY(b.x, b.y); if (!seen(sx, sy, 300, 300)) return; const q = sprite('bridge', px); g.globalAlpha = a; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, sx + q.x, sy + q.y, q.w, q.h); g.globalAlpha = 1; if (a < 1) return; for (let i = 0; i < BRIDGE.l; i++) { const y = b.y0 + i; rails.push({ X: b.x1, y0: y, y1: y + 1, key: b.x1 + y + .5 }); items.push({ key: b.x1 + y + .5, name: 'bridge_02', slice: i, sx, sy, x: b.x1, y: y + .5 }); } };
    for (const s of Object.values(w.spans)) add({ x: s.x, y: s.y, x1: s.x + 1, y0: s.y - BRIDGE.l / 2 }, s.site ? .3 + .3 * s.site.done / s.site.need : 1);
    for (const k of bandsIn(y0, y1)) for (let j = Math.floor(x0 / 40); j <= Math.floor(x1 / 40); j++) {
      const b = bridgeAt(w.seed, k, j), sx = isoX(b.x, b.y), sy = isoY(b.x, b.y); if (!seen(sx, sy, 300, 300)) continue;
      add(b);
    }
    for (const id in w.actors) {
      const a = w.actors[id]; if (a.y > ROOM_Y - 8 || a.x < x0 || a.x > x1 || a.y < y0 || a.y > y1) continue; const p = prev[id] && Math.abs(prev[id].y - a.y) + Math.abs(prev[id].x - a.x) < 4 ? prev[id] : a, x = lerp(p.x, a.x, alpha), y = lerp(p.y, a.y, alpha), b = land.onBridge(x, y); let key = x + y;
      const t = b ? (y - b.y0) / BRIDGE.l : 0, sx = isoX(x, y), sy = isoY(x, y) - (b ? ARCH * 4 * t * (1 - t) : 0);
      // a long thin rail has no single depth: decide by which side of it the body stands on
      for (const r of rails) if (Math.abs(x - r.X) < 1.6 && y > r.y0 - 1.6 && y < r.y1 + 1.6) key = x < r.X ? Math.min(key, r.key - .001) : Math.max(key, r.key + .001);
const mount = a.riding && w.pets[a.riding], up = mount ? 30 * formOf(mount).size : 0, it = this.body(w, a, time, { key: sorted(key, x, y), x, y, sx, sy: sy - up }); if (mount) items.push({ a: { ...a, id: 'a1', person: undefined, move: null, hurt: 0, beast: formOf(mount).beast, size: formOf(mount).size, owner: a.person, fx: {}, hp: 1e9 }, tick: w.clock.tick, beast: formOf(mount).beast, key: it.key - .001, x, y, sx, sy, mount: true }); items.push(it); if (id === me) hero = it;
    }
    for (const p of Object.values(w.plots)) if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) { const sx = isoX(p.x, p.y), sy = isoY(p.x, p.y), q = sprite(p.wet ? 'plot_wet' : 'plot_dry', px); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, sx + q.x, sy + q.y, q.w, q.h); if (p.crop) items.push({ key: p.x + p.y, name: ripe(p) ? p.crop + '_ripe' : p.grown >= 1 ? p.crop + '_young' : 'sprout', id: p.id, x: p.x, y: p.y, sx, sy }); }
    for (const i of Object.values(w.items)) if (onGround(i) && i.at.x > x0 && i.at.x < x1 && i.at.y > y0 && i.at.y < y1) items.push({ key: sorted(i.at.x + i.at.y - .2, i.at.x, i.at.y), name: 'icon/' + i.kind, id: i.id, x: i.at.x, y: i.at.y, sx: isoX(i.at.x, i.at.y), sy: isoY(i.at.x, i.at.y) });
    items.sort((p, q) => p.key - q.key);
    const dark = shadow(); for (const i of items) { const r = i.beast ? 30 : i.actor ? 24 : (SHADOW[i.name] || (i.name?.startsWith('icon/') ? 14 : 0)) * 1.2; if (r) g.drawImage(dark, i.sx - r + (i.a ? 0 : r * .1), i.sy - r * .48, r * 2, r * .96); }
    warnings(g, w, x0, y0, x1, y1); const chosen = w.actors[w.actors[me].foe]; for (const i of items) if (i.a && i.a === chosen) targetRing(g, i, time);
    const seenAll = items.filter(i => i === hero || i.beast);   // nobody dangerous hides behind a crown
    if (extra.target) this.marker(extra.target, time); if (extra.pick) this.picked(w, extra.pick, items, z, time);
    for (const i of items) {
      if (i.beast) { beast(g, i, px, time); continue; }
      if (i.actor) { this.person(i, px, me); continue; }
      if (i.banner) { this.banner(i, px, time); continue; }
      const q = sprite(i.name, px), S = SPRITES[i.name];
      if (i.slice !== undefined) { const u = TW / 2, cut = isoX(0, 0) + (BRIDGE.w / 2 + BRIDGE.l / 2 - i.slice - 1) * u, a = i.slice === BRIDGE.l - 1 ? q.x : cut, b = i.slice === 0 ? q.x + q.w : cut + u, k = q.sw / q.w; g.drawImage(q.image, q.sx + (a - q.x) * k, q.sy, (b - a) * k, q.sh, i.sx + a, i.sy + q.y, b - a, q.h); continue; }
      if (i.house) { const h = i.house, hide = hero && hero.key < i.key && hero.sx > isoX(h.x0, h.y1) - 20 && hero.sx < isoX(h.x1, h.y0) + 20 && hero.sy > i.sy - S.h - 10, was = this.fades.get(i.id) ?? 1, to = hide ? .3 : 1, a = Math.abs(to - was) < .02 ? to : was + (to - was) * (1 - Math.exp(-dt * 10)); if (a !== to) more = true; if (a === 1) this.fades.delete(i.id); else this.fades.set(i.id, a); g.globalAlpha = a; if (h.place.site) this.site(i, h, q, S); else { g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h); if (h.place.up) this.poles(i, h, 150); } g.globalAlpha = 1; continue; }
      if (S.fade) {
        const hide = seenAll.some(o => o.key < i.key && Math.abs(o.sx - i.sx) < 92 && o.sy < i.sy - 4 && o.sy > i.sy - S.h - 4), was = this.fades.get(i.id) ?? 1, to = hide ? .22 : 1, a = Math.abs(to - was) < .02 ? to : was + (to - was) * (1 - Math.exp(-dt * 10));
        if (a !== to) more = true; if (a === 1) this.fades.delete(i.id); else {
          this.fades.set(i.id, a); g.drawImage(trunk(i.name, px), i.sx + q.x, i.sy + q.y, q.w, q.h); g.globalAlpha = a; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h); g.globalAlpha = 1; continue;
        }
      }
      g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h);
    }
    shots(g, w, alpha); this.light(w.clock.tick); base(); if (extra.max) for (const i of items) if (i.a && !i.mount && (i.beast || i.a === chosen || i.a.id !== me && i.a.foe)) bar(g, i, extra.max(i.a), i.a === chosen, extra.foe?.(i.a), z);
    if (extra.realm) { this.plan(w, extra.realm, px, z); this.avatar(w, hero, z); }
    if (hero) this.job(w, hero, time); this.flash = sparks(g, this.flash, time, px, z, extra.missed); if (this.flash.length) more = true;
    if (this.opt.labels && extra.labels && hero) this.labels(items, hero, z);
    if (this.opt.debug) this.debug(x0, y0, x1, y1, z);
    this.stats = { ms: performance.now() - t0, items: items.length, tiles: this.ground.map.size, chunks: land.chunks.map.size }; return more || this.more;
  }
  /* ---- settlements ---- */
  tiles(pts, fill, line, l = 2) { const g = this.g; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](isoX(x, y), isoY(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = l; g.stroke(); } }
  /** The edge of the land one may build on. */
  claim(w, { L }, z) { const g = this.g; g.save(); g.setLineDash([14 / z, 9 / z]); this.tiles(Array.from({ length: 72 }, (_, i) => { const a = i * Math.PI / 36; return [L.x + Math.cos(a) * L.r, L.y + Math.sin(a) * L.r]; }), 'rgba(255,250,235,.1)', 'rgba(255,250,235,.85)', 2.4 / z); g.restore(); }
  /** Timber poles around work in progress. */
  poles(i, h, up) { const g = this.g, X = (h.x1 - h.x0) / 2 + .12, Y = (h.y1 - h.y0) / 2 + .12, at = (x, y, u) => [i.sx + isoX(x, y), i.sy + isoY(x, y) - u], line = (a, b, c, l) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = l; g.stroke(); }; for (const [c, l] of [['#4a3527', 7], ['#c79a66', 4.4]]) { for (const [x, y] of [[-X, Y], [0, Y], [X, Y], [X, 0], [X, -Y]]) line(at(x, y, 0), at(x, y, up), c, l); for (const u of [up * .5, up * .94]) { line(at(-X, Y, u), at(X, Y, u), c, l); line(at(X, Y, u), at(X, -Y, u), c, l); } } }
  /** A building going up: bare earth, then the finished picture from the ground upwards. */
  site(i, h, q, S) { const g = this.g, p = h.place.site, f = p.done / p.need, r = [[h.x0, h.y0], [h.x1, h.y0], [h.x1, h.y1], [h.x0, h.y1]]; this.tiles(r, '#a98658', '#6b4f33', 2.4); const low = i.sy + (h.x1 - h.x0 + h.y1 - h.y0) * 16 + 4, tall = S.h + (h.x1 - h.x0 + h.y1 - h.y0) * 16; if (f > .04) { g.save(); g.beginPath(); g.rect(i.sx + q.x, low - tall * f, q.w, tall * f + 60); g.clip(); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h); g.restore(); } this.poles(i, h, 60 + 80 * f); }
  banner(i, px, time) { const g = this.g, c = crest(i.banner, 96, false), sway = Math.sin(time * 1.7) * 1.6; for (const [k, l] of [['#4a3527', 6], ['#8f6442', 3.6]]) { g.beginPath(); g.moveTo(i.sx, i.sy); g.lineTo(i.sx, i.sy - 150); g.strokeStyle = k; g.lineWidth = l; g.lineCap = 'round'; g.stroke(); } g.save(); g.translate(i.sx + 3, i.sy - 146); g.transform(1, .18 + sway * .02, 0, 1, 0, 0); g.drawImage(c, 0, 0, 46, 57); g.restore(); g.beginPath(); g.arc(i.sx, i.sy - 153, 5, 0, 7); g.fillStyle = '#e0a63c'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#4a3527'; g.stroke(); }
  /** The same thing stays chosen in both views. */
  picked(w, id, items, z, time) { const g = this.g, p = w.places[id] || w.spans[id], col = 'rgba(224,166,60,.95)', l = 3.2 / Math.min(1, z * 1.6); if (p) { const [x, y, X, Y] = p.w ? [p.x, p.y, p.x + p.w, p.y + p.d] : [p.x - 1, p.y - 2.5, p.x + 1, p.y + 2.5], m = .14 + Math.sin(time * 3) * .04; this.tiles([[x - m, y - m], [X + m, y - m], [X + m, Y + m], [x - m, Y + m]], null, col, l); return; } const i = items.find(q => q.a?.person === id && !q.mount); if (i) { g.beginPath(); g.ellipse(i.sx, i.sy, 26, 13, 0, 0, 7); g.strokeStyle = col; g.lineWidth = l; g.stroke(); } }
  /** What is about to be built, and whether it can be. */
  plan(w, { ghost, road, span }, px, z) {
    const g = this.g, ok = 'rgba(70,150,90,.45)', bad = 'rgba(190,60,40,.45)', edge = why => why ? '#a5341f' : '#2c7a48', l = 3 / Math.min(1, z * 1.5);
    if (ghost) { const [W, D] = BUILDINGS[ghost.kind].size, { x, y } = ghost, q = sprite(ghost.kind, px), sx = isoX(x + W / 2, y + D / 2), sy = isoY(x + W / 2, y + D / 2); this.tiles([[x, y], [x + W, y], [x + W, y + D], [x, y + D]], ghost.why ? bad : ok, edge(ghost.why), l); this.tiles([[x + W / 2 - .5, y + D], [x + W / 2 + .5, y + D], [x + W / 2 + .5, y + D + 1], [x + W / 2 - .5, y + D + 1]], 'rgba(224,166,60,.6)', '#8a6a24', l * .6); g.globalAlpha = .62; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, sx + q.x, sy + q.y, q.w, q.h); g.globalAlpha = 1; }
    if (road) for (const [x, y] of road.tiles) this.tiles([[x + .05, y + .05], [x + .95, y + .05], [x + .95, y + .95], [x + .05, y + .95]], road.why ? bad : ok, edge(road.why), l * .5);
    if (span) { const { x, y } = span; this.tiles([[x - 1, y - 2.5], [x + 1, y - 2.5], [x + 1, y + 2.5], [x - 1, y + 2.5]], span.why ? bad : ok, edge(span.why), l); }
  }
  /** Where the ruler is, also under a roof. */
  avatar(w, hero, z) { const g = this.g, a = w.actors[w.player.actor], h = this.land.inside(a.x, a.y), x = hero ? hero.sx : h && isoX(...h.door), y = hero ? hero.sy - 130 : h && isoY(...h.door) - 150; if (!hero && !h) return; const r = 9 / z; g.beginPath(); g.moveTo(x, y + r * 1.9); g.lineTo(x - r, y); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.fillStyle = '#1f6f73'; g.fill(); g.lineWidth = 2.4 / z; g.strokeStyle = '#fffaf0'; g.stroke(); }
  /** A room, seen with its two near walls taken away. Drawn around its own corner, so numbers stay small. */
  room(h, w, time, alpha, prev, extra, t0) {
    const { g, cam } = this, cave = h.cave, open = cave && w.dungeons[h.key].open[h.n], clear = cave && w.dungeons[h.key].clear[h.n], z = cam.zoom, px = z * this.dpr, [W, D] = h.kind.room, cx = cam.x - h.ox, cy = cam.y - h.oy, ox = isoX(cx, cy), oy = isoY(cx, cy), me = w.player.actor, at = (x, y, up = 0) => [isoX(x, y), isoY(x, y) - up], poly = (pts, col) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(...p))); g.closePath(); g.fillStyle = col; g.fill(); }, H = 158;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2b221e'; g.fillRect(0, 0, this.cv.width, this.cv.height); g.setTransform(px, 0, 0, px, this.cv.width / 2 - ox * px, this.cv.height / 2 - oy * px); g.imageSmoothingQuality = 'high'; g.lineJoin = 'round';
    const line = (pts, col, l) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(...p))); g.strokeStyle = col; g.lineWidth = l; g.stroke(); };
    poly([[0, 0], [W, 0], [W, D], [0, D]], cave ? '#6d6672' : '#b98f62'); const f = texture(cave ? 'interiors_06' : 'interiors'); if (f) { const p = g.createPattern(f.image, 'repeat'); p.setTransform(new DOMMatrix().scale(f.scale)); poly([[0, 0], [W, 0], [W, D], [0, D]], p); } else if (cave) for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { if ((x * 7 + y * 5) % 3) poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], (x + y) % 2 ? 'rgba(40,34,50,.12)' : 'rgba(255,250,240,.05)'); line([[x, y + 1], [x, y], [x + 1, y]], 'rgba(40,32,48,.4)', 1.4); } else for (let i = 0; i < W * 2; i++) { if (i % 2) poly([[i / 2, 0], [i / 2 + .5, 0], [i / 2 + .5, D], [i / 2, D]], 'rgba(110,70,40,.13)'); line([[i / 2, 0], [i / 2, D]], 'rgba(74,48,32,.35)', 1.2); }
    poly([[0, 0], [W, 0], [W, 0, H], [0, 0, H]], cave ? '#5d5766' : '#e8dabb'); poly([[0, 0], [0, D], [0, D, H], [0, 0, H]], cave ? '#4d4757' : '#d3c19c'); poly([[0, 0], [W, 0], [W, 0, 20], [0, 0, 20]], cave ? '#4a4452' : '#8f6442'); poly([[0, 0], [0, D], [0, D, 20], [0, 0, 20]], cave ? '#3f3a48' : '#7d5638');
    for (const q of [[[0, 0], [0, 0, H]], [[W, 0], [W, 0, H]], [[0, D], [0, D, H]], [[0, 0, H], [W, 0, H]], [[0, 0, H], [0, D, H]]]) { line(q, cave ? '#2a2430' : '#4a3527', 11); line(q, cave ? '#6f6878' : '#7a5238', 8); }
    if (cave) { for (let n = 1; n < 4; n++) for (let x = (n % 2) * .7; x < W; x += 1.4) line([[x, 0, 20 + n * 34], [Math.min(W, x + 1.3), 0, 20 + n * 34]], 'rgba(30,24,36,.45)', 2); if (h.kind.gate !== null) { const q = h.kind.gate, arch = [[q - .62, 0], [q + .62, 0], [q + .62, 0, 84], [q + .34, 0, 112], [q - .34, 0, 112], [q - .62, 0, 84]]; poly(arch, '#17121b'); line([...arch, arch[0]], clear ? '#e0a63c' : '#8a8494', 5); if (!clear) for (let i = -2; i < 3; i++) line([[q + i * .24, 0], [q + i * .24, 0, 104]], '#9a94a4', 4); else poly([[q - .5, 0], [q + .5, 0], [q + .5, .7], [q - .5, .7]], 'rgba(255,208,110,.25)'); } }
    const hour = readClock(w.clock.tick).t * 24, day = clamp(Math.min((hour - 5.5) / 2, (19.5 - hour) / 2), 0, 1), glass = `rgb(${52 + 150 * day | 0},${62 + 158 * day | 0},${104 + 116 * day | 0})`; if (!cave) for (let y = 1.2; y < D - .8; y += 2.2) { poly([[0, y, 62], [0, y + .8, 62], [0, y + .8, 118], [0, y, 118]], glass); for (const q of [[[0, y, 62], [0, y + .8, 62], [0, y + .8, 118], [0, y, 118], [0, y, 62]], [[0, y + .4, 62], [0, y + .4, 118]]]) line(q, '#6b4630', 4); }
    const d = h.kind.door; poly([[d - .6, D - .7], [d + .6, D - .7], [d + .6, D], [d - .6, D]], '#1f6f73'); line([[d - .5, D - .6], [d + .5, D - .6], [d + .5, D - .08], [d - .5, D - .08], [d - .5, D - .6]], '#e0c58a', 2.5); line([[0, D], [d - .6, D]], '#4a3527', 7); line([[d + .6, D], [W, D], [W, 0]], '#4a3527', 7);
    const items = [], solid = h.kind.furniture.map(([k, x, y]) => ({ k, x0: x, y0: y, x1: x + FURNITURE[k].w, y1: y + FURNITURE[k].d })).map(b => ({ ...b, x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, key: b.x0 / 2 + b.x1 / 2 + b.y0 / 2 + b.y1 / 2 })), free = (key, x, y) => { for (const b of solid) if (x > b.x0 - 1.5 && x < b.x1 + 1.5 && y > b.y0 - 1.5 && y < b.y1 + 1.5) key = x >= b.x1 - .05 || y >= b.y1 - .05 ? Math.max(key, b.key + .001) : x <= b.x0 + .05 || y <= b.y0 + .05 ? Math.min(key, b.key - .001) : Math.max(key, b.key + .001); return key; };
    for (const b of solid) items.push({ key: b.key, name: b.k === 'chest' && open ? 'chest_open' : b.k, sx: isoX(b.x, b.y), sy: isoY(b.x, b.y) });
    for (const id in w.actors) {
      const a = w.actors[id]; if (this.land.inside(a.x, a.y) !== h) continue; const p = prev[id] && Math.abs(prev[id].y - a.y) < 2 && Math.abs(prev[id].x - a.x) < 2 ? prev[id] : a, q = a.pose, x = (q ? q.x : lerp(p.x, a.x, alpha)) - h.ox, y = (q ? q.y : lerp(p.y, a.y, alpha)) - h.oy, up = q?.act === 'sleep' ? 22 : q?.act === 'sit' ? 4 : 0, bed = q?.act === 'sleep' && solid.find(b => b.k === 'bed' && x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1), key = bed ? bed.key + .002 : free(x + y, x, y);
      items.push(this.body(w, a, time, { key, x, y, sx: isoX(x, y), sy: isoY(x, y) - up })); if (bed) items.push({ key: key + .001, name: 'blanket', sx: isoX(bed.x, bed.y), sy: isoY(bed.x, bed.y) });
    }
    for (const i of Object.values(w.items)) if (onGround(i) && this.land.inside(i.at.x, i.at.y) === h) { const x = i.at.x - h.ox, y = i.at.y - h.oy; items.push({ key: free(x + y - .2, x, y), name: 'icon/' + i.kind, sx: isoX(x, y), sy: isoY(x, y) }); }
    items.sort((p, q) => p.key - q.key); const dark = shadow(); for (const i of items) if (i.actor && i.frame !== SLEEP) g.drawImage(dark, i.sx - 24, i.sy - 11.5, 48, 23);
    const near = cave && this.local(w, h); if (near) { warnings(g, near, 0, 0, W, D); const foe = near.actors[near.actors[me]?.foe]; for (const i of items) if (foe && i.a?.id === foe.id) targetRing(g, i, time); }
    if (extra.target) this.marker([extra.target[0] - h.ox, extra.target[1] - h.oy], time);
    for (const i of items) { if (i.beast) { beast(g, i, px, time); continue; } if (i.actor) { this.person(i, px, me); continue; } const q = sprite(i.name, px); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, i.sx + q.x, i.sy + q.y, q.w, q.h); }
    { const it = items.find(i => i.actor === me); if (it) this.job(w, it, time); }
    // evenings are lit by lamps, so rooms never get as dark as the road
    g.setTransform(1, 0, 0, 1, 0, 0); if (day < 1) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(255,196,130,${(1 - day) * (cave ? 0 : .45)})`; g.fillRect(0, 0, this.cv.width, this.cv.height); g.globalCompositeOperation = 'source-over'; }
    if (near) {
      const [lx, ly] = [this.cv.width / 2, this.cv.height * .46], dim = g.createRadialGradient(lx, ly, this.cv.height * .12, lx, ly, this.cv.height * .62); dim.addColorStop(0, 'rgba(255,232,196,1)'); dim.addColorStop(1, 'rgba(158,144,182,1)'); g.globalCompositeOperation = 'multiply'; g.fillStyle = dim; g.fillRect(0, 0, this.cv.width, this.cv.height); g.globalCompositeOperation = 'source-over';
      g.setTransform(px, 0, 0, px, this.cv.width / 2 - ox * px, this.cv.height / 2 - oy * px); shots(g, near, alpha); const chosen = w.actors[me].foe; if (extra.max) for (const i of items) if (i.a && (i.beast || i.a.id === chosen || i.a.id !== me)) bar(g, i, extra.max(i.a), i.a.id === chosen, extra.foe?.(i.a), z);
      const here = this.flash.filter(e => Math.abs(e.y - h.oy) < 40 && e.x > h.ox - 2 && e.x < h.ox + 30), shown = sparks(g, here.map(e => ({ ...e, x: e.x - h.ox, y: e.y - h.oy, x1: e.x1 - h.ox, y1: e.y1 - h.oy, was: e })), time, px, z, extra.missed); this.flash = shown.map(e => e.was); if (shown.length) this.more = true;
    }
    this.stats = { ms: performance.now() - t0, items: items.length, tiles: 0, chunks: 0 }; return this.more;
  }
  /** The fight in this room, counted from its own corner: far from the origin, positions on a canvas lose their precision. */
  local(w, h) { const move = o => ({ ...o, x: o.x - h.ox, y: o.y - h.oy, ...(o.move?.x !== undefined ? { move: { ...o.move, x: o.move.x - h.ox, y: o.move.y - h.oy } } : {}) }), pick = list => Object.fromEntries(Object.entries(list).filter(([, o]) => o.x >= h.ox && o.x < h.ox + 32 && Math.abs(o.y - h.oy) < 30).map(([k, o]) => [k, move(o)])); return { ...w, actors: pick(w.actors), shots: pick(w.shots) }; }
  /** Work in hand: a bar that fills, or the float on the water and the moment to pull. */
  job(w, i, time) {
    const { g } = this, q = i.a.pose, now = w.clock.tick; if (!q?.job) return; const x = i.sx, y = i.sy - 128;
    if (q.job.k === 'fish') { const hot = biting(w, i.a), [u, v] = { SW: [-70, 34], SE: [70, 34], NE: [70, -34], NW: [-70, -34] }[i.a.dir], bx = x + u, by = i.sy + v + Math.sin(time * (hot ? 22 : 3)) * (hot ? 6 : 2); g.beginPath(); g.moveTo(x + u * .3, i.sy - 74); g.quadraticCurveTo(x + u * .8, i.sy - 60, bx, by); g.lineWidth = 1.4; g.strokeStyle = '#fffaf0'; g.stroke(); g.beginPath(); g.arc(bx, by, 5, 0, 7); g.fillStyle = '#d2452f'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#4a3527'; g.stroke(); if (hot) { g.font = '700 44px "Alegreya", serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#4a3527'; g.strokeText('!', x, y + 8); g.fillStyle = '#ffd24a'; g.fillText('!', x, y + 8); } return; }
    if (q.from === undefined) return; const k = clamp((now - q.from) / Math.max(1, q.until - q.from), 0, 1); g.fillStyle = '#3a2c22'; g.fillRect(x - 27, y - 2, 54, 10); g.fillStyle = '#efe3c8'; g.fillRect(x - 25, y, 50, 6); g.fillStyle = '#e0a63c'; g.fillRect(x - 25, y, 50 * k, 6);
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
      const name = i.beast ? art(i.beast) + (SPRITES[i.beast] ? '' : '_f0') : i.name, S = SPRITES[name], n = S && `${S.art} · ${i.beast || i.name}`; if (i.actor || seen.has(n) || isArt(name) || Math.abs(i.x - hero.x) + Math.abs(i.y - hero.y) > 7) continue;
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
