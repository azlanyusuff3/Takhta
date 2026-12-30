// One animated GLB character: reads the file, plays its clips by game state, keeps its feet on the ground and holds gear. Knows nothing of the game or the page.
import * as T from '../vendor/three-c3d.js';
import { SOCKETS } from './gear.js';

/** Game states, the clip names they accept, and the state shown instead when a file lacks them. */
export const STATES = {
  Idle: { names: ['idle', 'stand'], loop: true }, Walk: { names: ['walk'], loop: true, or: 'Idle' }, Run: { names: ['run', 'sprint', 'jog'], loop: true, or: 'Walk' },
  Attack: { names: ['attack', 'slash', 'swing'], or: 'Idle' }, Block: { names: ['block', 'guard', 'defend'], loop: true, or: 'Idle' }, Hurt: { names: ['hurt', 'hit', 'damage'], or: 'Idle' }, Death: { names: ['death', 'die', 'dead'], stay: true, or: 'Hurt' },
};
export const LIMITS = { triangles: 30000, textureMB: 24, bones: 60, file: 60e6 };
const plain = n => n.toLowerCase().replace(/[^a-z0-9]/g, ''), findBone = (bones, names) => { for (const n of names) { const b = bones.find(b => plain(b.name) === plain(n)) || bones.find(b => plain(b.name).endsWith(plain(n))); if (b) return b; } return null; };
const v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion();

export async function load(buffer) {
  if (buffer.byteLength > LIMITS.file) throw new Error('fail lebih 60 MB'); if (buffer.byteLength < 20 || new DataView(buffer).getUint32(0, true) !== 0x46546c67) throw new Error('bukan fail GLB');
  const gltf = await new T.GLTFLoader().parseAsync(buffer, ''); return new Character(gltf, buffer.byteLength);
}

export class Character {
  constructor(gltf, bytes = 0) {
    this.root = new T.Group(); this.lift = new T.Group(); this.fit = new T.Group(); this.model = gltf.scene; this.root.add(this.lift); this.lift.add(this.fit); this.fit.add(this.model); this.size = 1; this.speed = 1; this.gear = {}; this.want = ''; this.now = '';
    this.meshes = []; this.model.traverse(o => { if (o.isMesh) this.meshes.push(o); }); if (!this.meshes.length) throw new Error('tiada model dalam fail');
    for (const m of this.meshes) { m.frustumCulled = false; const l = [m.material].flat().map(flat); m.material = Array.isArray(m.material) ? l : l[0]; }
    this.skin = this.meshes.find(m => m.isSkinnedMesh); this.bones = this.skin?.skeleton.bones || []; this.model.updateMatrixWorld(true); this.skin?.skeleton.pose(); this.model.updateMatrixWorld(true);
    this.probe = probes(this.meshes); this.sockets = {}; this.offsets = structuredClone(SOCKETS); this.anchors = {}; if (this.skin) for (const k in SOCKETS) this.anchors[k] = this.anchor(k);
    this.mixer = new T.AnimationMixer(this.model); this.clips = gltf.animations; this.acts = {}; this.mixer.addEventListener('finished', e => { if (e.action === this.acts[this.now]?.a && !STATES[this.now].stay) this.fade('Idle'); });
    for (const k in STATES) { const c = this.clips.find(c => STATES[k].names.includes(plain(c.name))) || this.clips.find(c => STATES[k].names.some(n => plain(c.name).includes(n))); if (!c) continue; const a = this.mixer.clipAction(c); if (!STATES[k].loop) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } this.acts[k] = { a, c }; }
    this.measure(); this.info = this.report(bytes); this.play('Idle', 0);
  }

  // ---- size and ground
  /** Lowest point at the present pose, in model units. */
  low(l = this.probe) { let y = Infinity; for (const [m, i] of l) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); if (v.y < y) y = v.y; } return y; }
  /** Works out height, middle, floor of every clip and the length of a step. The model still stands at its own size here. */
  measure() {
    const at = (k, t) => { this.mixer.stopAllAction(); if (k) { const a = this.acts[k].a; a.reset().play(); this.mixer.setTime(0); a.time = t; this.mixer.update(0); } this.model.updateMatrixWorld(true); }, b = new T.Box3(); this.fit.scale.setScalar(1); this.fit.position.set(0, 0, 0); this.root.position.set(0, 0, 0);
    at(this.acts.Idle && 'Idle', 0); for (const [m, i] of this.probe) b.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld)); this.tall = Math.max(1e-6, b.max.y - b.min.y); const mid = [(b.max.x + b.min.x) / 2, (b.max.z + b.min.z) / 2], rest = b.min.y;
    const foot = this.probe.filter(([m, i, n]) => /foot|toe/i.test(n)), N = 24;
    for (const k in this.acts) { const A = this.acts[k], z = []; A.floor = []; for (let i = 0; i <= N; i++) { at(k, A.c.duration * Math.min(i / N, .9999)); A.floor.push(this.low()); if (foot.length) { let f = -Infinity, r = Infinity; for (const [m, i] of foot) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); f = Math.max(f, v.z); r = Math.min(r, v.z); } z.push(f - r); } }
      // A runner leaves the ground, everyone else stands on it in every picture.
      if (k === 'Run') A.floor.fill(Math.min(...A.floor)); if (z.length) A.step = (Math.max(...z) - Math.min(...z)) / this.tall; A.travel = A.step ? 2 * A.step / A.c.duration : 0; }
    this.mixer.stopAllAction(); this.floor = rest; const s = 1 / this.tall; this.fit.scale.setScalar(s); this.fit.position.set(-mid[0] * s, 0, -mid[1] * s); this.ground();
  }
  /** Lifts or lowers the body so that its lowest foot touches y = 0, also half way between two clips. */
  ground() { let y = 0, sum = 0; for (const k in this.acts) { const { a, c, floor } = this.acts[k], W = a.isRunning() || a.paused && a.enabled ? a.getEffectiveWeight() : 0; if (W <= 0) continue; const t = Math.min(1, a.time / c.duration) * (floor.length - 1), i = Math.floor(t), f = floor[i] + ((floor[i + 1] ?? floor[i]) - floor[i]) * (t - i); y += f * W; sum += W; } this.lift.position.y = -(sum > .001 ? y / sum : this.floor) / this.tall; }

  // ---- states
  /** Asks for a state. Asking again for the same one changes nothing, so an attack is never restarted by the next picture. */
  play(state, seconds = .14, again = false) { if (state === this.want && !again) return; this.want = state; this.fade(state, seconds); }
  fade(state, seconds = .14) {
    let k = state; while (k && !this.acts[k]) k = STATES[k]?.or; this.shown = k || ''; if (!k) return; const next = this.acts[k].a, old = this.acts[this.now]?.a; if (old === next && STATES[k].loop) return; next.reset(); next.enabled = true; next.setEffectiveWeight(1); next.setEffectiveTimeScale(this.rate || 1); next.play(); if (old && old !== next) { if (seconds > 0) next.crossFadeFrom(old, seconds, false); else old.stop(); } this.now = k;
  }
  /** pace: how fast the ground goes by, in body heights a second; the legs follow within reason. fit: length in seconds a one-off clip must take. */
  tempo({ pace, fit } = {}) { const A = this.acts[this.now]; this.rate = !A ? 1 : pace && A.travel > .05 ? Math.max(.5, Math.min(2.4, pace / A.travel)) : fit ? A.c.duration / fit : 1; A?.a.setEffectiveTimeScale(this.rate); }
  update(dt) { if (this.acts.Idle || this.clips.length) this.mixer.update(dt * this.speed); this.ground(); }
  get done() { const A = this.acts[this.now]; return !A || !A.a.isRunning(); }

  // ---- gear
  /** The place of a socket on its bone in the rest pose. Files without hand bones: the hand is the far end of what the forearm moves. */
  anchor(k) {
    const S = SOCKETS[k], bone = findBone(this.bones, S.bones); if (!bone) return null; bone.getWorldPosition(w); const at = w.clone();
    if (S.at !== 'joint' && !/hand/i.test(bone.name)) { const i = this.bones.indexOf(bone), l = this.probe.filter(p => p[2] === bone.name && p[0].isSkinnedMesh).map(([m, n]) => m.getVertexPosition(n, new T.Vector3()).applyMatrix4(m.matrixWorld)); l.sort((a, b) => b.distanceTo(w) - a.distanceTo(w)); const far = l.slice(0, Math.max(1, l.length >> 2)); if (i >= 0 && far.length) { const c = far.reduce((a, b) => a.add(b), new T.Vector3()).divideScalar(far.length); at.lerp(c, S.at === 'hand' ? .8 : .45); } }
    return { bone, at };
  }
  /** Puts a piece in a slot, taking off what was there. The piece belongs to the character from now on. */
  equip(k, piece) {
    this.unequip(k); const A = this.anchors[k]; if (!A) return false; const s = new T.Group(); s.name = 'socket-' + k; s.add(piece); A.bone.add(s); this.gear[k] = { s, piece }; this.place(k); return true;
  }
  /** Sets a socket from its offsets; call it again after changing this.offsets[k]. */
  place(k) { const A = this.anchors[k], G = this.gear[k]; if (!A || !G || G.skins) return; const O = this.offsets[k], i = this.bones.indexOf(A.bone), inv = this.skin.skeleton.boneInverses[i], bind = this.skin.bindMatrix; const m = new T.Matrix4().compose(v.set(...O.move).multiplyScalar(this.tall).add(A.at), q.setFromEuler(new T.Object3D().rotation.set(...O.turn.map(d => d * Math.PI / 180))), w.setScalar(this.tall)); m.premultiply(new T.Matrix4().copy(this.skin.restWorld).invert()).premultiply(bind).premultiply(inv); m.decompose(G.s.position, G.s.quaternion, G.s.scale); }
  /** Clothes made as their own GLB on the same skeleton: their skin follows this character's bones, matched by name. For the future modular body; returns names that do not match. */
  dress(k, other) {
    this.unequip(k); const missing = new Set(), skins = []; for (const m of other.meshes.filter(m => m.isSkinnedMesh)) { const l = m.skeleton.bones.map(b => { const o = this.bones.find(x => plain(x.name) === plain(b.name)); if (!o) missing.add(b.name); return o; }); if (missing.size) continue; const c = new T.SkinnedMesh(m.geometry, m.material); c.frustumCulled = false; c.bind(new T.Skeleton(l, m.skeleton.boneInverses), m.bindMatrix); skins.push(c); }
    if (missing.size || !skins.length) return missing.size ? [...missing] : ['(tiada kulit)']; for (const c of skins) this.skin.parent.add(c); this.gear[k] = { skins }; return [];
  }
  unequip(k) { const G = this.gear[k]; if (!G) return; for (const o of G.skins || [G.s]) { o.removeFromParent(); free(o); } delete this.gear[k]; }

  // ---- facts and end
  report(bytes) {
    let triangles = 0, vertices = 0, draws = 0, textureMB = 0; const seen = new Set(); for (const m of this.meshes) { const g = m.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; vertices += g.attributes.position.count; draws += g.groups.length || 1; for (const t of [m.material].flat().map(x => x.map)) if (t?.image && !seen.has(t)) { seen.add(t); textureMB += t.image.width * t.image.height * 4 * 1.34 / 1048576; } }
    const r = { bytes, triangles: Math.round(triangles), vertices, draws, bones: this.bones.length, textures: [...seen].map(t => `${t.image.width}×${t.image.height}`), textureMB: +textureMB.toFixed(1), clips: this.clips.map(c => ({ name: c.name, seconds: +c.duration.toFixed(2) })), missing: Object.keys(STATES).filter(k => !this.acts[k]), warn: [] };
    if (r.triangles > LIMITS.triangles) r.warn.push(`${r.triangles.toLocaleString('en')} segi tiga: terlalu berat untuk phone (had ${LIMITS.triangles.toLocaleString('en')}). Guna mode Light.`); if (r.textureMB > LIMITS.textureMB) r.warn.push(`Texture makan ${r.textureMB} MB memori (had ${LIMITS.textureMB} MB). Kecilkan ke 1024.`); if (!r.bones) r.warn.push('Tiada skeleton: watak kaku, pedang dan perisai tak boleh dipasang.'); if (r.bones > LIMITS.bones) r.warn.push(`${r.bones} tulang: lebih dari had ${LIMITS.bones}.`); if (!r.clips.length) r.warn.push('Tiada animasi dalam fail.'); else if (r.missing.length) r.warn.push('Klip tiada, guna ganti: ' + r.missing.map(k => `${k} → ${this.standIn(k) || 'kaku'}`).join(', ')); if (!seen.size) r.warn.push('Tiada texture: ditunjuk dengan cahaya biasa.'); return r;
  }
  standIn(k) { while (k && !this.acts[k]) k = STATES[k].or; return k; }
  dispose() { for (const k in this.gear) this.unequip(k); this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.model); this.root.removeFromParent(); free(this.model); this.skin?.skeleton.dispose(); }
}

/** Painted textures are shown exactly as they are; only what has no picture gets light. */
function flat(m) {
  const o = { color: m.color, map: m.map, vertexColors: m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, name: m.name }; if (m.map) { m.map.generateMipmaps = true; m.map.minFilter = T.LinearMipmapLinearFilter; m.map.anisotropy = 4; } const n = m.map ? new T.MeshBasicMaterial(o) : new T.MeshLambertMaterial({ ...o, flatShading: m.flatShading, color: m.color?.getHex() === 0x383838 || (m.color && m.color.r + m.color.g + m.color.b < .9) ? new T.Color('#b9b4aa') : m.color }); m.dispose(); return n;
}
/** A few outermost points of what every bone moves: [mesh, vertex, bone name]. Enough to know height, floor and hands without looking at every vertex each time. */
function probes(meshes) {
  const D = []; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (x || y || z) { const l = Math.hypot(x, y, z); D.push([x / l, y / l, z / l]); } const best = new Map();
  for (const m of meshes) { m.restWorld = m.matrixWorld.clone(); const g = m.geometry, J = m.isSkinnedMesh && g.attributes.skinIndex, W = J && g.attributes.skinWeight; for (let i = 0; i < g.attributes.position.count; i++) { let j = 0; if (J) for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, j)) j = c; const n = J ? m.skeleton.bones[J.getComponent(i, j)].name : ''; m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); let l = best.get(n); if (!l) best.set(n, l = D.map(() => [-Infinity])); for (let d = 0; d < D.length; d++) { const s = v.x * D[d][0] + v.y * D[d][1] + v.z * D[d][2]; if (s > l[d][0]) l[d] = [s, m, i]; } } }
  const out = []; for (const [n, l] of best) { const seen = new Set(); for (const [, m, i] of l) if (!seen.has(m.id + ':' + i)) { seen.add(m.id + ':' + i); out.push([m, i, n]); } } return out;
}
function free(o) { o.traverse(x => { x.geometry?.dispose(); for (const m of [x.material].flat()) if (m) { m.map?.dispose(); m.map?.image?.close?.(); m.dispose(); } }); }
