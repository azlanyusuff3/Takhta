// The map: the same directions as on screen, drawn from the land itself. Time stands still while it is open.
import { isoX, isoY, tileOf } from '../render/iso.js';
import { sprite } from '../render/assets.js';
import { clamp, dist } from '../core/math.js';
import { hash, noise2 } from '../core/rng.js';
import { bandsIn, bridgeAt, laneDistance, laneX, shore, streamAt } from '../world/gen.js';
import { hamletGround, hamletOf } from '../world/hamlet.js';
import { firstLair } from '../world/lairs.js';
import { pastureOf } from '../sim/pets.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { btn, h, refill } from './dom.js';
import { grounds } from '../world/town.js';

/** Where the player is on the land, also while indoors. */
export function onMap(sim) { const a = playerActor(sim.world), r = sim.land.inside(a.x, a.y); return r ? { x: r.door[0], y: r.door[1] } : { x: a.x, y: a.y }; }
/** Everything with a name. near: how close counts as having arrived. */
export function sights(sim) { const { cx, cy } = hamletOf(sim.world.seed); return [{ key: 'town', x: cx, y: cy, near: 9 }, ...towns(sim), ...sim.land.houses.filter(q => !q.place.town).map(q => ({ key: q.place.key, x: q.door[0], y: q.door[1], near: 1.5, house: q })), { key: 'field', ...pos(firstLair(sim.world.seed)), near: 4 }, { key: 'pasture', ...pos({ x: pastureOf(sim.world, sim.land)[0], y: pastureOf(sim.world, sim.land)[1] }), near: 3 }, ...sim.land.mouths.filter(m => sim.world.dungeons[m.key].found).map(m => ({ key: m.key, x: m.door[0], y: m.door[1], near: 1.5, cave: true }))]; }
/** Settlements, one's own buildings with a name, and the ground a deed speaks of. */
function towns(sim) { const w = sim.world, me = w.player.person, out = []; for (const L of Object.values(w.land)) { const seat = sim.land.house(L.seat); out.push({ key: 'town:' + L.id, name: L.name, x: seat.door[0], y: seat.door[1], near: 1.5, house: seat }); if (L.owner === me) for (const q of sim.land.houses) if (q.place.town === L.id && !q.place.site && ['smith', 'shop'].includes(q.place.kind)) out.push({ key: q.id, name: `${t('mb_' + q.place.kind)}, ${L.name}`, x: q.door[0], y: q.door[1], near: 1.5, house: q }); } const d = grounds(w.seed).deeds.find(q => q.key === w.people[me].deed); if (d) out.unshift({ key: d.key, name: t(d.key), x: d.x, y: d.y, near: 4 }); return out; }
const pos = ({ x, y }) => ({ x, y });
export const sightName = s => s.name || t(s.key === 'point' ? 'mp_point' : 'mp_' + s.key);

export function openMap(ui) {
  const g = ui.game, { sim } = g, seed = sim.world.seed, me = onMap(sim), all = sights(sim), home = sim.world.people[playerActor(sim.world).person].home;
  let pick = g.guide || all[0], W = 1, H = 1, s = .12, cx = 0, cy = 0;
  const c = h('canvas', { className: 'chart', role: 'img', 'aria-label': t('mapOf') }), foot = h('div', { className: 'mapfoot' }), dpr = Math.min(2, devicePixelRatio || 1);
  const at = (x, y) => [(isoX(x, y) - cx) * s + W / 2, (isoY(x, y) - cy) * s + H / 2], back = (px, py) => tileOf((px - W / 2) / s + cx, (py - H / 2) / s + cy);
  const fit = () => { const a = all[0], X = [isoX(me.x, me.y), isoX(a.x, a.y)], Y = [isoY(me.x, me.y), isoY(a.x, a.y)]; cx = (X[0] + X[1]) / 2; cy = (Y[0] + Y[1]) / 2; s = clamp(Math.min(W / (Math.abs(X[0] - X[1]) + 1900), H / (Math.abs(Y[0] - Y[1]) + 1300)), .035, .3); };
  const draw = () => {
    if (!c.isConnected) return; const q = c.getContext('2d'), corners = [[0, 0], [W, 0], [0, H], [W, H]].map(p => back(...p)), x0 = Math.min(...corners.map(p => p[0])) - 3, x1 = Math.max(...corners.map(p => p[0])) + 3, y0 = Math.min(...corners.map(p => p[1])) - 3, y1 = Math.max(...corners.map(p => p[1])) + 3, step = s < .07 ? 2 : 1;
    q.setTransform(dpr, 0, 0, dpr, 0, 0); q.fillStyle = '#c3cd86'; q.fillRect(0, 0, W, H); q.lineJoin = q.lineCap = 'round';
    const line = (pts, w, col) => { if (pts.length < 2) return; q.beginPath(); pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...at(...p))); q.lineWidth = w; q.strokeStyle = col; q.stroke(); }, wide = n => Math.max(2.5, n * 90 * s);
    const bands = bandsIn(y0, y1), lanes = []; for (const k of [bands[0] - 1, ...bands]) for (let j = Math.floor(x0 / 40); j <= Math.floor(x1 / 40); j++) { const a = Math.max(y0, bridgeAt(seed, k, j).y), b = Math.min(y1, bridgeAt(seed, k + 1, j).y), pts = []; for (let y = a; y < b; y += step) pts.push([laneX(seed, k, j, y), y]); if (b > a) pts.push([laneX(seed, k, j, b), b]); lanes.push(pts); }
    const town = hamletOf(seed); for (const p of town.paths) lanes.push([[p.x0, p.y], [p.x1, p.y]]); for (const p of lanes) line(p, wide(1.5) + 2.5, '#a98d56'); for (const p of lanes) line(p, wide(1.5), '#e6cf9c');
    for (const k of bands) { const pts = []; for (let x = Math.floor(x0); x <= x1; x += .5 * step) pts.push([x, streamAt(seed, k, x).y]); line(pts, wide(1.9) + 3, '#8a7a4a'); line(pts, wide(1.9), '#5fb3b1'); }
    q.fillStyle = '#d8c7a0'; for (const L of Object.values(sim.world.land)) for (const k in L.roads) { const [x, y] = k.split(',').map(Number); q.beginPath(); for (const p of [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]) q.lineTo(...at(...p)); q.closePath(); q.fill(); }
    for (const b of Object.values(sim.world.spans)) if (!b.site) { const p = [[b.x, b.y - 2.5], [b.x, b.y + 2.5]]; line(p, wide(1.6) + 3, '#4a3020'); line(p, wide(1.6), '#b98452'); }
    for (const k of bands) for (let j = Math.floor(x0 / 40); j <= Math.floor(x1 / 40); j++) { const b = bridgeAt(seed, k, j), p = [[b.x, b.y0], [b.x, b.y1]]; line(p, wide(1.6) + 3, '#4a3020'); line(p, wide(1.6), '#b98452'); }
    const gap = s < .07 ? 4 : 2.6, r = Math.max(2.4, 46 * s); for (let y = Math.floor(y0 / gap) * gap; y < y1; y += gap) for (let x = Math.floor(x0 / gap) * gap; x < x1; x += gap) { const u = x + hash(seed, x * 10, y * 10, 61) * gap, v = y + hash(seed, x * 10, y * 10, 62) * gap; if (noise2(seed, u / 11, v / 11, 5) < .56 || hamletGround(seed, u, v) || shore(seed, u, v) < 1.4 || laneDistance(seed, u, v) < 1.5) continue; const [X, Y] = at(u, v); q.fillStyle = '#5c7a3a'; q.beginPath(); q.arc(X, Y - r * .6, r, 0, 7); q.fill(); q.fillStyle = '#84a34c'; q.beginPath(); q.arc(X - r * .25, Y - r * .85, r * .6, 0, 7); q.fill(); }
    for (const i of sim.land.houses.filter(i => i.x1 > x0 && i.x0 < x1).sort((a, b) => a.x1 + a.y1 - b.x1 - b.y1)) { const o = i, e = sprite(o.place.kind, 1), k = Math.max(s, .085), [X, Y] = at((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2); q.imageSmoothingQuality = 'high'; q.drawImage(e.image, e.sx, e.sy, e.sw, e.sh, X + e.x * k, Y + e.y * k, e.w * k, e.h * k); }
    const tag = (text, X, Y, bg, col, size = 14) => { q.font = `700 ${size}px "Alegreya Sans", sans-serif`; q.textAlign = 'center'; const w = q.measureText(text).width + 14, L = clamp(X - w / 2, 4, W - w - 4); q.fillStyle = bg; q.beginPath(); q.roundRect(L, Y - size, w, size + 8, 7); q.fill(); q.fillStyle = col; q.fillText(text, L + w / 2, Y + 1); };
    if (s > .1) for (const i of all) if (i.house && i !== pick) { const [X, Y] = at((i.house.x0 + i.house.x1) / 2, i.house.y1); if (X > 10 && X < W - 10 && Y > 0 && Y < H) tag(i.name || t('mps_' + i.key), X, Y + 16, '#fbf4e3d9', '#3a2c22', 13); }
    for (const i of all) if (i.cave) { const [X, Y] = at(i.x, i.y); q.fillStyle = '#3a2c36'; q.strokeStyle = '#fbf4e3'; q.lineWidth = 2; q.beginPath(); q.arc(X, Y - 6, 8, Math.PI, 0); q.lineTo(X + 8, Y + 2); q.lineTo(X - 8, Y + 2); q.closePath(); q.fill(); q.stroke(); if (i !== pick) tag(sightName(i), X, Y + 18, '#fbf4e3d9', '#3a2c22', 13); }
    if (s <= .1 && pick.key !== 'town') { const [X, Y] = at(all[0].x, town.y0); tag(sightName(all[0]), X, Y - 34, '#fbf4e3d9', '#3a2c22'); }
    { const [X, Y] = at(pick.x, pick.y); q.fillStyle = '#c8503c'; q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(X, Y); q.bezierCurveTo(X - 18, Y - 20, X - 12, Y - 36, X, Y - 36); q.bezierCurveTo(X + 12, Y - 36, X + 18, Y - 20, X, Y); q.fill(); q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.arc(X, Y - 23, 4.5, 0, 7); q.fill(); tag(sightName(pick), X, Y - 48, '#c8503c', '#fff'); }
    { const [X, Y] = at(me.x, me.y); q.fillStyle = '#1f6f7340'; q.beginPath(); q.arc(X, Y, 17, 0, 7); q.fill(); q.fillStyle = '#1f6f73'; q.strokeStyle = '#fff'; q.lineWidth = 3; q.beginPath(); q.arc(X, Y, 8, 0, 7); q.fill(); q.stroke(); if (X > 0 && X < W) tag(t('you'), X, Y + 28, '#1f6f73', '#fff'); }
    c.dataset.me = at(me.x, me.y).map(Math.round).join(); c.dataset.town = at(all[0].x, all[0].y).map(Math.round).join();
  };
  const choose = (p, look) => { pick = p; if (look) { cx = isoX(p.x, p.y); cy = isoY(p.x, p.y); s = Math.max(s, p.key === 'town' ? .12 : .16); } feet(); draw(); };
  const feet = () => { const n = Math.round(dist(me.x, me.y, pick.x, pick.y)); refill(foot, [h('nav', { className: 'chips' }, all.map(p => h('button', { type: 'button', 'data-k': 'go' + p.key, 'aria-pressed': String(p === pick || p.key === pick.key), onclick: () => choose(p, true) }, sightName(p)))), h('p', { className: 'meta' }, `${sightName(pick)} · ${n <= pick.near ? t('mapHere') : t('steps', { n })}${pick.house && pick.house.id === home ? ' · ' + t('mapHome') : ''}`), h('div', { className: 'two' }, btn(t('walkThere'), () => { ui.back(); g.travel(pick); }, 'main'), g.guide && (g.guide === pick || g.guide.key === pick.key && pick.key !== 'point') ? btn(t('guideOff'), () => { g.guide = null; ui.back(); }) : btn(t('guideOn'), () => { g.guide = pick; ui.back(); }))]); const on = foot.querySelector('[aria-pressed=true]'), row = foot.firstElementChild; if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - 40; };
  const zoom = (k, px = W / 2, py = H / 2) => { const n = clamp(s * k, .035, .45), X = (px - W / 2) / s + cx, Y = (py - H / 2) / s + cy; s = n; cx = X - (px - W / 2) / s; cy = Y - (py - H / 2) / s; draw(); };
  const fingers = new Map(); let moved = 0; const spot = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.addEventListener('pointerdown', e => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, spot(e)); if (fingers.size > 1) moved = 99; try { c.setPointerCapture(e.pointerId); } catch { } });
  c.addEventListener('pointermove', e => {
    const was = fingers.get(e.pointerId); if (!was) return; const now = spot(e), other = [...fingers].find(([id]) => id !== e.pointerId)?.[1]; fingers.set(e.pointerId, now); moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    if (other) zoom(Math.hypot(now[0] - other[0], now[1] - other[1]) / Math.max(20, Math.hypot(was[0] - other[0], was[1] - other[1])), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); else if (moved > 6) { cx -= (now[0] - was[0]) / s; cy -= (now[1] - was[1]) / s; draw(); }
  });
  const up = e => { const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (!p || moved > 6 || e.type === 'pointercancel') return; const near = all.filter(i => i.house).map(i => { const o = i.house, [X, Y] = at((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2); return [Math.hypot(p[0] - X, p[1] - Y + 90 * s), i]; }).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < Math.max(24, 170 * s)) return choose(near[1]); const [x, y] = back(...p); choose({ key: 'point', x, y, near: 1.5 }); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...spot(e)); }, { passive: false });
  let first = true; const size = () => { const b = c.getBoundingClientRect(); if (!b.width) return; W = b.width; H = b.height; c.width = W * dpr; c.height = H * dpr; if (first) { first = false; fit(); } draw(); }, watch = new ResizeObserver(() => c.isConnected ? size() : watch.disconnect());
  feet(); watch.observe(c); return ui.open(() => [ui.head(t('mapOf')), h('div', { className: 'chartbox' }, c, h('div', { className: 'mapzoom' }, h('button', { type: 'button', 'aria-label': t('zoomIn'), onclick: () => zoom(1.4) }, '+'), h('button', { type: 'button', 'aria-label': t('zoomOut'), onclick: () => zoom(1 / 1.4) }, '−'))), foot], { kind: 'atlas' });
}
