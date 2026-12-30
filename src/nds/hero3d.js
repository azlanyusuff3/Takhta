// The hero as a 3D character inside the handheld game: photographs him into one small cell that main.js draws in place of the painted one, so depth, grass, night light and hits work as before. Off by default; loads nothing until switched on; any trouble gives the painted hero back.
import { setting, change, fetchGlb } from './store3d.js';

const P = 32, W = 120, H = 104, FX = 60, FY = 78, TALL = 48, TURN = { down: 0, right: 90, up: 180, left: -90 }, OUT = '#2b1d1a';
let stage = null, man = null, gear = null, loading = null, last = 0, drawn = 0, yaw = null, moved = -999, cell = null, shape = null, wore = '';
export const hero = { get on() { return !!man && !stage.lost; }, get wanted() { return setting().on; }, error: '', get info() { return man?.info; }, get state() { return man?.shown; }, get yaw() { return yaw; }, get gear() { return man ? Object.keys(man.gear) : []; }, ms: 0 };
const pic = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function start() {
  return loading ||= (async () => { try {
    const [C, S, G, data] = await Promise.all([import('../c3d/character.js'), import('../c3d/stage.js'), import('../c3d/gear.js'), fetchGlb(setting().use).catch(e => { if (!setting().use) throw e; change({ use: '' }); return fetchGlb(); })]);
    const m = await C.load(data); let st; try { st = new S.Stage(undefined, { keep: true }); } catch (e) { m.dispose(); throw new Error('WebGL tiada: ' + e.message); } if (!setting().on) { m.dispose(); st.dispose(); return false; }
    stage = st; man = m; gear = G; stage.frame(W, H, TALL, FX, FY); stage.show(man); cell = pic(W, H); shape = pic(W, H); yaw = null; drawn = last = 0; wore = ''; stage.onlost = () => { hero.error = 'WebGL terputus'; }; hero.error = ''; return true;
  } catch (e) { hero.error = e.message; console.warn('3D hero:', e); return false; } finally { loading = null; } })();
}
export function stop() { stage?.dispose(); stage = man = null; }
export async function set(on) { change({ on }); if (on) return hero.on || start(); stop(); return true; }

/** What he holds. The handheld game has no equipment yet: as in the painted pictures the sword is out in a fight, brighter once Borin has sharpened it. When slots arrive, only this answer changes. */
const holds = (s, fight) => fight ? { main: s.flags.sharp ? 'sword+' : 'sword' } : {};
function wear(l) { const k = JSON.stringify(l); if (k === wore) return; wore = k; for (const q of Object.keys(man.gear)) if (!l[q]) man.unequip(q); for (const q in l) man.equip(q, l[q].startsWith('sword') ? gear.MAKE.sword(l[q] === 'sword+' ? '#eef6ff' : undefined) : gear.MAKE[l[q]]()); drawn = 0; }

/** At most 30 pictures a second, 15 standing still: more would only be heat. */
function shoot(now, state, to, tempo) {
  const before = man.want, dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; man.play(state); man.tempo(tempo); if (yaw === null) yaw = to; const turn = ((to - yaw) % 360 + 540) % 360 - 180; yaw = Math.abs(turn) < .5 ? to : yaw + turn * Math.min(1, dt * 16); man.update(dt);
  const calm = state === 'Idle' && man.now === 'Idle' && Math.abs(turn) < .5; if (before === state && now - drawn < (calm ? 62 : 29)) return; const t = performance.now(); drawn = now; man.root.rotation.y = yaw * Math.PI / 180; stage.draw();
  const s = shape.getContext('2d'), g = cell.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.drawImage(stage.canvas, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = OUT; s.fillRect(0, 0, W, H); g.clearRect(0, 0, W, H); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(shape, x, y); g.drawImage(stage.canvas, 0, 0); hero.ms = hero.ms * .9 + (performance.now() - t) * .1;
}
const out = () => ({ c: cell, ox: FX, oy: FY });
/** Walking about. b: the walker from main.js. */
export function onMap(b, s, now) { wear(holds(s, false)); if (b.go) moved = now; const go = b.go || now - moved < 90, ms = b.go?.ms || onMap.ms || 212; onMap.ms = ms; shoot(now, go ? ms < 180 ? 'Run' : 'Walk' : 'Idle', TURN[b.dir], go ? { pace: P / TALL / (ms / 1000) } : {}); return out(); }
/** In a fight. frame: the name of the painted picture main.js would show. */
export function inFight(frame, s, now) { wear(holds(s, true)); const k = /^(attack|skill)/.test(frame) ? 'Attack' : { hurt: 'Hurt', guard: 'Block', down: 'Death' }[frame] || 'Idle'; shoot(now, k, 62, k === 'Attack' ? { fit: .5 } : {}); return out(); }
