// Everything seen in a fight apart from people: creatures, warnings on the ground, arrows and spells, blows and numbers. Reads the world, never writes to it.
import { ABILITIES, BEASTS, WEAPONS } from '../data/combat.js';
import { clamp, dist } from '../core/math.js';
import { isoX, isoY } from './iso.js';
import { SPRITES } from '../data/manifest.js';
import { isArt, sprite } from './assets.js';

const GLOW = { spark: '#7fe0dc', fire: '#ff8a3a', light: '#ffe58a', dark: '#8a63c9', ice: '#a8e4ff', earth: '#b98f62', acid: '#a6d24a', arrow: '#f6ead0', stone: '#a39c93' };
export const STATE = { burn: '#ff7a2f', poison: '#8cc63a', chill: '#7fd0f0', root: '#8a6a3a', stun: '#ffd84a', might: '#e2503c', guard: '#5f8fd0', regen: '#5fc070', haste: '#f2f2f2', hidden: '#8a63c9', calm: '#f0b8c8' };
const DARK = '#3a2c22';

export const art = k => k === 'slinger' ? 'goblin' : k.startsWith('wolf_') && !isArt(k + '_f0') ? 'wolf' : k;
const AURA = { wolf_fire: ['rgba(255,130,50,.55)', 'rgba(255,130,50,0)'], wolf_frost: ['rgba(130,215,255,.6)', 'rgba(130,215,255,0)'], wolf_shadow: ['rgba(90,50,140,.6)', 'rgba(90,50,140,0)'] };
const SOFT = ['slime', 'wisp', 'sporecap', 'ember_mite', 'lantern_wisp'], FLOAT = { wisp: 34, cloudray: 26, lantern_wisp: 14 };   // how high above the ground
/** Which of a creature's six pictures, and how to move it: one still picture per pose, squashed, tilted and lifted here. */
export function beast(g, i, px, time) {
  const { a, tick } = i, m = a.move, back = a.dir[0] === 'N', flip = a.dir[1] === 'E', soft = SOFT.includes(a.beast), single = !SPRITES[art(a.beast) + '_f0']; let pose = 0, w = 1, h = 1, up = 0, tilt = 0, side = 0;
  if (m && tick < m.hit) { const k = (tick - m.t0) / Math.max(1, m.hit - m.t0), A = ABILITIES[m.k]; pose = 1; if (A.leap && tick > m.hit - 8) { const q = (m.hit - tick) / 8; up = 90 * q * (1 - q) + 6; w = .92; h = 1.1; } else { w = 1 + .16 * k; h = 1 - (soft ? .3 : .1) * k; tilt = -.1 * k; } } else if (m) { const k = clamp((tick - m.hit) / 6, 0, 1); pose = 2; w = 1 + .12 * (1 - k); h = 1 - .12 * (1 - k); tilt = .14 * (1 - k); }
  else if (a.moving) { const s = Math.abs(Math.sin(a.step * (soft ? 3 : 4.4))); up = s * (soft ? 12 : 5); h = .94 + s * .1; w = 1.05 - s * .08; } else { const s = Math.sin(time * 2.4 + +a.id.slice(1)); h = 1 + s * (soft ? .05 : .018); w = 2 - h; }
  if (FLOAT[a.beast]) up += FLOAT[a.beast] + Math.sin(time * 3 + +a.id.slice(1)) * 5; if (tick - a.hurt < 5 && a.hurt) side = tick % 2 ? 4 : -4;
  const q = sprite(single ? a.beast : `${art(a.beast)}_${back ? 'b' : 'f'}${pose}`, px); g.save(); g.globalAlpha = i.alpha ?? 1; g.translate(i.sx + side, i.sy - up); const z = a.size || (a.boss ? 1.4 : 1); if (AURA[a.beast]) { const [c0, c1] = AURA[a.beast], f = g.createRadialGradient(0, -34 * z, 6, 0, -34 * z, 62 * z); f.addColorStop(0, c0); f.addColorStop(1, c1); g.fillStyle = f; g.beginPath(); g.arc(0, -34 * z, 62 * z, 0, 7); g.fill(); } g.scale((flip ? -1 : 1) * z, z); g.rotate(-tilt); g.scale(w, h); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, q.x, q.y, q.w, q.h); g.restore(); return up;
}
const tall = a => a.beast ? (a.size || (a.boss ? 1.4 : 1)) * ({ wolf_dire: 66, wolf_fire: 66, wolf_frost: 66, wolf_shadow: 66, slime: 46, wolf: 66, goblin: 82, slinger: 82, wisp: 70, golem: 118, automaton: 108, bubbleback: 66, sporecap: 66, mossfang: 98, cloudray: 96, ember_mite: 54, lantern_wisp: 92, thornhorn: 96, ironjaw: 108 }[a.beast]) : 112;
/** Life above the head, with a dot for every state. */
export function bar(g, i, max, chosen, name, z) {
  const { a } = i, W = 46, x = i.sx - W / 2, y = i.sy - tall(a) - 10, wild = a.beast && !a.owner; if (a.hp < max || chosen) { const big = a.boss ? 1 : 0, round = (m, c) => { g.beginPath(); g.roundRect(x - m, y - m, W + m * 2, 6 + m * 2, 3 + m); g.fillStyle = c; g.fill(); }; round(3.2, DARK); round(2, big ? '#f0c766' : '#c38d39'); round(0, '#2b1a14'); const f = W * clamp(a.hp / max, 0, 1); if (f > 1) { g.beginPath(); g.roundRect(x, y, f, 6, 3); g.fillStyle = wild ? '#c4302b' : '#3f9a5a'; g.fill(); g.fillStyle = '#ffffff40'; g.fillRect(x + 2, y + 1, Math.max(0, f - 4), 1.6); } if (big) { g.fillStyle = '#f0c766'; g.beginPath(); g.moveTo(i.sx - 9, y - 4); g.lineTo(i.sx - 11, y - 14); g.lineTo(i.sx - 4, y - 9); g.lineTo(i.sx, y - 16); g.lineTo(i.sx + 4, y - 9); g.lineTo(i.sx + 11, y - 14); g.lineTo(i.sx + 9, y - 4); g.closePath(); g.fill(); g.lineWidth = 1.4; g.strokeStyle = DARK; g.stroke(); } }
  Object.keys(a.fx).filter(k => STATE[k] && a.fx[k].until > i.tick).forEach((k, n) => { g.beginPath(); g.arc(x + 4 + n * 11, y - 8, 4, 0, 7); g.fillStyle = STATE[k]; g.fill(); g.lineWidth = 1.2; g.strokeStyle = DARK; g.stroke(); });
  if (chosen && name) { const s = 13 / Math.max(.6, z); g.font = `700 ${s}px "Alegreya Sans", sans-serif`; g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = '#2b1a14'; g.lineJoin = 'round'; const up = a.boss ? 22 : 16; g.strokeText(name, i.sx, y - up); g.fillStyle = '#fff5dc'; g.fillText(name, i.sx, y - up); }
}
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](isoX(x, y), isoY(x, y))); g.closePath(); };
const round = (g, x, y, r) => { g.beginPath(); g.ellipse(isoX(x, y), isoY(x, y), r * 90.5, r * 45.25, 0, 0, 7); };
/** Red ground: a blow is about to land here. The filled part grows until it does. */
export function warnings(g, w, x0, y0, x1, y1) {
  const now = w.clock.tick, me = w.actors[w.player.actor], near = o => o.x > x0 - 6 && o.x < x1 + 6 && o.y > y0 - 6 && o.y < y1 + 6, paint = (bad, k, draw) => { const [f, s] = bad ? ['214,52,34', 'rgba(160,30,20,.95)'] : ['31,150,150', 'rgba(20,95,100,.85)']; draw(1); g.fillStyle = `rgba(${f},.2)`; g.fill(); g.lineWidth = 2.5; g.strokeStyle = s; g.stroke(); draw(k); g.fillStyle = `rgba(${f},.34)`; g.fill(); };
  for (const id in w.actors) {
    const a = w.actors[id], m = a.move; if (!m || m.k === 'dodge' || now >= m.hit || m.n || !near(a)) continue; const A = m.k === 'basic' ? null : ABILITIES[m.k], bad = a.beast && !a.owner || w.duel && w.duel.b === id; if (!A && !bad || id !== me.id && !bad) continue; const k = clamp((now - m.t0) / Math.max(1, m.hit - m.t0), .05, 1), B = A || { type: 'strike', reach: 1.5, arc: .2 };
    if (B.type === 'nova') { let l = B.leap ? Math.max(0, Math.min(B.leap * clamp((m.hit - now) / 8, 0, 1), m.x === undefined ? 9 : dist(a.x, a.y, m.x, m.y) - .5)) : 0; paint(bad, k, q => round(g, a.x + m.ux * l, a.y + m.uy * l, B.r * q)); }
    else if (B.type === 'strike') { const h = Math.acos(clamp(B.arc, -1, 1)), t = Math.atan2(m.uy, m.ux); paint(bad, k, q => { const p = h > 3 ? [] : [[a.x, a.y]]; for (let i = 0; i <= 14; i++) { const u = t - h + h * 2 * i / 14; p.push([a.x + Math.cos(u) * B.reach * q, a.y + Math.sin(u) * B.reach * q]); } path(g, p); }); }
    else if (B.type === 'dash' || B.type === 'shot') { const l = B.type === 'dash' ? B.range : 3, r = B.type === 'dash' ? .5 : .14; paint(bad, k, q => path(g, [[a.x - m.uy * r, a.y + m.ux * r], [a.x + m.ux * l * q - m.uy * r, a.y + m.uy * l * q + m.ux * r], [a.x + m.ux * l * q + m.uy * r, a.y + m.uy * l * q - m.ux * r], [a.x + m.uy * r, a.y - m.ux * r]])); }
  }
  for (const id in w.shots) { const s = w.shots[id]; if (!s.zone || !near(s)) continue; const by = w.actors[s.by]; paint(by?.beast && !by.owner, clamp((now - s.from) / Math.max(1, s.at - s.from), .05, 1), q => round(g, s.x, s.y, s.r * q)); }
}
export function shots(g, w, alpha) {
  for (const id in w.shots) { const s = w.shots[id]; if (s.zone) { if (s.k === 'meteor' || s.k === 'anvil') { const k = clamp((s.at - w.clock.tick) / 22, 0, 1); orb(g, isoX(s.x, s.y) + 130 * k, isoY(s.x, s.y) - 330 * k - 14, 24, s.k === 'anvil' ? GLOW.stone : GLOW.fire); } continue; }
    const A = s.k === 'basic' ? WEAPONS[s.grip] : ABILITIES[s.k], look = A.look || 'spark', t = alpha - 1, x = isoX(s.x + s.vx * t, s.y + s.vy * t), y = isoY(s.x + s.vx * t, s.y + s.vy * t) - 46, dx = isoX(s.vx, s.vy), dy = isoY(s.vx, s.vy), l = Math.hypot(dx, dy) || 1;
    if (A.pose === 'draw') { const u = dx / l, v = dy / l; g.lineCap = 'round'; for (const [c, q] of [[DARK, 6], [look === 'light' ? GLOW.light : '#d9bd86', 3]]) { g.beginPath(); g.moveTo(x - u * 30, y - v * 30); g.lineTo(x, y); g.lineWidth = q; g.strokeStyle = c; g.stroke(); } if (look === 'light') orb(g, x, y, 11, GLOW.light); } else if (look === 'stone') { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = GLOW.stone; g.fill(); g.lineWidth = 1.6; g.strokeStyle = DARK; g.stroke(); } else orb(g, x, y, s.k === 'fireball' ? 15 : 9, GLOW[look]);
  }
}
function orb(g, x, y, r, col) { const f = g.createRadialGradient(x, y, r * .2, x, y, r * 1.8); f.addColorStop(0, '#fff'); f.addColorStop(.35, col); f.addColorStop(1, col + '00'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * 1.8, 0, 7); g.fill(); }
const LIFE = { hit: .8, heal: .9, miss: .7, arc: .2, ring: .45, bolt: .25, fall: .45 };
/** The things that flash past once. list: [{ ...spark, born }]. Returns the ones still alive. */
export function sparks(g, list, time, px, z, missed) {
  const s = 1 / Math.max(.55, z); return list.filter(e => {
    const k = (time - e.born) / LIFE[e.t]; if (!(k < 1)) return false; const x = isoX(e.x, e.y), y = isoY(e.x, e.y), col = GLOW[e.look] || '#fff3cf'; g.globalAlpha = 1;
    if (e.t === 'hit' || e.t === 'heal' || e.t === 'miss') { g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; const n = e.t === 'miss' ? missed : (e.t === 'heal' ? '+' : '') + e.n; g.font = `700 ${(e.crit ? 27 : 20) * s}px "Alegreya", serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4 * s; g.strokeStyle = DARK; const Y = y - 74 - 34 * (1 - (1 - k) ** 3), X = x + ((e.born * 977) % 26) - 13; g.strokeText(n, X, Y); g.fillStyle = e.t === 'heal' ? '#9be08a' : e.t === 'miss' ? '#dfe8ee' : e.me ? '#ff7a62' : e.crit ? '#ffd24a' : '#fff'; g.fillText(n, X, Y); }
    if (e.t === 'arc') { const h = Math.min(3.1, Math.acos(clamp(e.arc, -1, 1))), t = Math.atan2(e.uy, e.ux), a = t - h + 2 * h * k; g.lineCap = 'round'; for (const [r, w, o] of [[.92, 15, .5], [.8, 7, .95]]) { g.beginPath(); for (let i = 0; i <= 10; i++) { const u = Math.max(t - h, a - .9 * (1 - i / 10)), X = e.x + Math.cos(u) * e.r * r, Y = e.y + Math.sin(u) * e.r * r; g[i ? 'lineTo' : 'moveTo'](isoX(X, Y), isoY(X, Y) - 40); } g.lineWidth = w; g.globalAlpha = o * (1 - k * .5); g.strokeStyle = e.look ? col : '#fffbe8'; g.stroke(); } }
    if (e.t === 'ring') { const r = e.r * (.35 + .65 * (1 - (1 - k) ** 2)); g.globalAlpha = 1 - k; if (isArt('fx/' + e.look)) { const q = sprite('fx/' + e.look, px), W = r * 200, H = W * q.h / q.w; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, x - W / 2, y - H * .75, W, H); } else { round(g, e.x, e.y, r); g.fillStyle = col; g.globalAlpha = (1 - k) * .4; g.fill(); g.globalAlpha = 1 - k; g.lineWidth = 6 * (1 - k) + 1; g.strokeStyle = col; g.stroke(); for (let i = 0; i < 9; i++) { const u = i * .7 + e.born, X = x + Math.cos(u) * r * 80, Y = y + Math.sin(u) * r * 40 - 46 * k; g.beginPath(); g.arc(X, Y, 5 * (1 - k) + 1, 0, 7); g.fillStyle = col; g.fill(); } } }
    if (e.t === 'bolt') { const X = isoX(e.x1, e.y1), Y = isoY(e.x1, e.y1) - 40; for (const [w, c] of [[9, '#7fc8ff88'], [3, '#fff']]) { g.beginPath(); g.moveTo(x, y - 40); for (let i = 1; i < 6; i++) { const j = ((i * 53 + Math.floor(k * 4) * 31) % 25) - 12; g.lineTo(x + (X - x) * i / 6 + j, y - 40 + (Y - y + 40) * i / 6 + j * .7); } g.lineTo(X, Y); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } }
    if (e.t === 'fall') beast(g, { a: { id: 'a0', beast: e.beast, dir: e.dir, move: null, moving: false, hurt: 0 }, tick: 9, alpha: 1 - k, sx: x, sy: y + k * 6 }, px, 0); g.globalAlpha = 1; return true;
  });
}
export const targetRing = (g, i, time) => { const r = (i.a.beast ? BEASTS[i.a.beast].r : .3) + .14 + Math.sin(time * 5) * .02; g.beginPath(); g.ellipse(i.sx, i.sy, r * 90, r * 45, 0, 0, 7); g.lineWidth = 4; g.strokeStyle = 'rgba(255,240,200,.95)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#c23a28'; g.stroke(); };
