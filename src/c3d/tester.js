// uji3d.html: looks at one character by itself. Never touches the game's save.
import * as T from '../vendor/three-c3d.js';
import { load } from './character.js'; import { Stage } from './stage.js'; import { MAKE } from './gear.js';
import { setting, change, names, save, drop, fetchGlb } from '../nds/store3d.js';
import { h } from '../ui/dom.js';
const $ = id => document.getElementById(id), msg = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'bad' : ''; };
const START = { yaw: 25, pitch: 14, zoom: 1, x: 0, y: 0 }, LABEL = { Idle: 'Diam', Walk: 'Jalan', Run: 'Lari', Attack: 'Serang', Block: 'Tahan', Hurt: 'Cedera', Death: 'Tumbang' }, GEAR = { main: ['Pedang', () => MAKE.sword()], off: ['Perisai', () => MAKE.shield()] };
let man = null, name = '', unsaved = null, view = { ...START }, speed = 1, scale = 1, spin = false, state = 'Idle', wear = new Set(), last = 0, count = 0, since = 0, tuned = 'main', busy = 0;
let stage; try { stage = new Stage($('c'), { ratio: Math.min(2, devicePixelRatio || 1), keep: true }); } catch { msg('Pelayar ni tak ada WebGL. Watak 3D tak boleh ditunjuk di sini.', true); throw new Error('no WebGL'); }
stage.onlost = () => msg('WebGL terputus. Buka semula halaman ni.', true);
const floor = new T.Mesh(new T.CircleGeometry(.24, 32), new T.MeshBasicMaterial({ color: '#261e2c', transparent: true, opacity: .34, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = .001; floor.renderOrder = -1; stage.scene.add(floor);

async function use(data, as) { const mine = ++busy; msg('Tengah muatkan…'); try { const m = await load(data); if (mine !== busy) return m.dispose(); stage.now?.dispose(); stage.show(m); man = m; name = as; state = 'Idle'; for (const k of wear) if (!m.equip(k, GEAR[k][1]())) wear.delete(k); size(); msg(''); panel(); return true; } catch (e) { if (mine === busy) { msg('Tak dapat buka: ' + e.message, true); panel(); } return false; } }
const pickOwn = async n => { try { const d = await fetchGlb(n); if (await use(d, n)) { unsaved = null; panel(); } } catch (e) { msg(e.message, true); } };
async function bring(file) { if (!file) return; const d = await file.arrayBuffer().catch(() => null); if (!d) return msg('Fail tak dapat dibaca', true); if (await use(d, file.name)) { unsaved = d; panel(); } }
function act(k) { state = k; man.play(k, .14, true); for (const b of document.querySelectorAll('[data-state]')) b.setAttribute('aria-pressed', String(b.dataset.state === k)); }

const btn = (t, f, o = {}) => { const b = h('button', { type: 'button', onclick: f, className: o.main ? 'main' : '', disabled: !!o.off }, t); if (o.on !== undefined) b.setAttribute('aria-pressed', String(o.on)); return b; };
const range = (t, min, max, step, v, f, show = x => x) => { const o = h('output', {}, show(v)), i = h('input', { type: 'range', min, max, step, value: v, oninput: () => { f(+i.value); o.textContent = show(+i.value); } }); return h('label', { className: 'range' }, t, i, o); };
let drawing = 0;
async function panel() {
  const mine = ++drawing, own = await names(), I = man?.info, inGame = setting(); if (mine !== drawing) return; const top = $('side').scrollTop, x2 = v => v.toFixed(2).replace(/0$/, '') + '×';
  const file = h('input', { type: 'file', accept: '.glb,model/gltf-binary', onchange: e => bring(e.target.files[0]) }), list = h('select', { 'aria-label': 'Pilih watak', onchange: e => pickOwn(e.target.value) }, h('option', { value: '' }, 'Hero asal (hero.glb)'), own.map(n => h('option', { value: n }, n)), unsaved && h('option', { value: '\0' }, name + ' (belum simpan)')); list.value = unsaved ? '\0' : name;
  const l = [h('h2', {}, 'Watak'), h('div', { className: 'row' }, h('label', { className: 'file main' }, 'Buka fail GLB', file), list), h('div', { className: 'row', style: 'margin-top:7px' }, unsaved && btn('Simpan dalam phone ni', async () => { try { await save(name, unsaved); unsaved = null; msg('Dah simpan'); } catch (e) { msg('Tak dapat simpan: ' + e.message, true); } panel(); }, { main: true }), man && !unsaved && btn(inGame.on && inGame.use === name ? 'Tengah dipakai dalam game' : 'Guna dalam game', () => { change({ on: true, use: name }); msg('Game akan guna watak ni'); panel(); }, { on: inGame.on && inGame.use === name, off: !!I?.bones === false }), inGame.on && btn('Game guna hero 2D', () => { change({ on: false }); msg('Hero 2D asal dah balik'); panel(); }), name && !unsaved && btn('Buang dari phone', async () => { await drop(name); if (setting().use === name) change({ use: '' }); pickOwn(''); }), btn('Balik ke game', () => { location.href = './'; }))];
  if (man) l.push(h('h2', {}, 'Animasi'), h('div', { className: 'row' }, Object.keys(LABEL).map(k => { const b = btn(LABEL[k], () => act(k), { on: k === state }); b.dataset.state = k; return b; })), range('Kelajuan', .1, 2.5, .05, speed, v => { speed = v; }, x2),
    h('h2', {}, 'Peralatan'), h('div', { className: 'row' }, Object.keys(GEAR).map(k => btn(`${wear.has(k) ? 'Tanggal' : 'Pakai'} ${GEAR[k][0].toLowerCase()}`, () => { if (wear.has(k)) { wear.delete(k); man.unequip(k); } else { wear.add(k); man.equip(k, GEAR[k][1]()); } panel(); }, { on: wear.has(k), off: !man.anchors[k] }))),
    h('h2', {}, 'Pandangan'), h('div', { className: 'row' }, btn('⟲ 45°', () => { view.yaw -= 45; }), btn('⟳ 45°', () => { view.yaw += 45; }), btn('Pusing sendiri', e => { spin = !spin; e.currentTarget.setAttribute('aria-pressed', String(spin)); }, { on: spin }), btn('Zum +', () => zoom(1.2)), btn('Zum −', () => zoom(1 / 1.2)), btn('Set semula kamera', () => { view = { ...START }; size(); })), range('Saiz watak', .4, 2, .05, scale, v => { scale = v; }, x2),
    h('h2', {}, 'Maklumat'), I.warn.map(t => h('p', { className: 'warn' }, t)), h('dl', {}, [['Fail', (I.bytes / 1048576).toFixed(1) + ' MB'], ['Segi tiga', I.triangles.toLocaleString('en')], ['Tulang', I.bones], ['Lukisan (draw)', I.draws + wear.size], ['Texture', I.textures.join(', ') || 'tiada'], ['Memori texture', I.textureMB + ' MB'], ['Klip', I.clips.map(c => `${c.name} ${c.seconds}s`).join(', ') || 'tiada']].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, String(b))])),
    I.bones ? h('details', { open: panel.open, ontoggle: e => { panel.open = e.currentTarget.open; } }, h('summary', {}, 'Laras kedudukan peralatan'), h('div', { className: 'row' }, Object.keys(GEAR).map(k => btn(GEAR[k][0], () => { tuned = k; panel(); }, { on: tuned === k }))), ['x', 'y', 'z'].map((a, i) => range('Geser ' + a, -.3, .3, .005, man.offsets[tuned].move[i], v => { man.offsets[tuned].move[i] = v; man.place(tuned); })), ['x', 'y', 'z'].map((a, i) => range('Pusing ' + a, -180, 180, 1, man.offsets[tuned].turn[i], v => { man.offsets[tuned].turn[i] = v; man.place(tuned); }, v => v + '°')), btn('Salin nombor', () => navigator.clipboard.writeText(JSON.stringify({ [tuned]: man.offsets[tuned] })).then(() => msg('Dah salin'), () => msg(JSON.stringify(man.offsets[tuned]))))) : '');
  $('side').replaceChildren(...l.flat().filter(Boolean)); $('side').scrollTop = top;
}

const size = () => { const b = $('stage').getBoundingClientRect(), t = b.height * .72 * view.zoom; stage.pitch = view.pitch; stage.frame(Math.max(1, Math.round(b.width)), Math.max(1, Math.round(b.height)), t, b.width / 2 + view.x, b.height * .5 + t * .46 + view.y); }, zoom = f => { view.zoom = Math.max(.4, Math.min(6, view.zoom * f)); size(); };
new ResizeObserver(size).observe($('stage'));
const at = new Map(); let gap = 0; const spread = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
$('c').addEventListener('pointerdown', e => { try { $('c').setPointerCapture(e.pointerId); } catch { } at.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (at.size === 2) gap = spread(); });
$('c').addEventListener('pointermove', e => { const o = at.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y; at.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (at.size === 2) { const n = spread(); if (gap) zoom(n / gap); gap = n; } else { view.yaw += dx * .6; view.pitch = Math.max(-10, Math.min(80, view.pitch + dy * .3)); size(); } });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) $('c').addEventListener(k, e => { at.delete(e.pointerId); gap = 0; });
$('c').addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); bring(e.dataTransfer.files[0]); });

const mini = $('mini').getContext('2d'); let tiny = 0;
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000); last = now; count++; if (now - since > 500) { $('fps').textContent = `FPS ${Math.round(count * 1000 / (now - since))}`; count = 0; since = now; } if (!man) return;
  if (spin) view.yaw += dt * 40; man.speed = speed; man.update(dt); man.root.rotation.y = view.yaw * Math.PI / 180; man.root.scale.setScalar(scale); floor.scale.setScalar(scale);
  // The small picture shows him as the game does, five times a second.
  if (now - tiny > 200) { tiny = now; floor.visible = false; mini.imageSmoothingEnabled = false; mini.clearRect(0, 0, 60, 52); stage.peek(60, 52, 48, 30, 49, 18, (...a) => mini.drawImage(stage.canvas, ...a, 0, 0, 60, 52)); floor.visible = true; size(); }
  stage.draw(); if (man.want !== 'Idle' && man.now === 'Idle' && man.acts[man.want]) act('Idle');
}
requestAnimationFrame(frame); globalThis.uji = { get man() { return man; }, get view() { return view; }, get name() { return name; }, get stage() { return stage; }, load, wear, act, use };
panel(); await pickOwn(setting().use); if (!man) await pickOwn('');
