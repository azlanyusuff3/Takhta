// node tools/watak/ke-game.mjs: takes the people of tools/watak/studio.html (recipes, bodies, movement) and writes src/dunia/badan.js, the lighter form the game runs. The Studio stays the one place to change them.
import fs from 'node:fs/promises'; import path from 'node:path'; import { ROOT } from '../serve.mjs';
const src = await fs.readFile(path.join(ROOT, 'tools/watak/studio.html'), 'utf8'), from = (a, b, t = src, k = 0) => { const i = t.indexOf(a, k); if (i < 0) throw new Error('missing ' + a); const j = b ? t.indexOf(b, i) : t.length; if (j < 0) throw new Error('missing ' + b); return t.slice(i, j); };
const people = from('const W = {', '\nlet studio = null;'), all = from('function open_(WHO) {', '// ---------- Cetak untuk game'), poses = from('const SWORD = {', '/** Semua pose pertarungan');
let A = from('const clamp =', 'const renderer =', all), B = from('// ---------- Gerakan ----------', 'function frame(ms)', all);
const sub = (t, ...l) => { for (const [a, b, many] of l) { if (!(a instanceof RegExp ? a.test(t) : t.includes(a))) throw new Error('not found: ' + String(a).slice(0, 90)); t = many ? t.replaceAll(a, b) : t.replace(a, b); } return t; };
A = sub(A, [from('// Bayang berperingkat', 'function group(p', A), 'const inkWidth = { value: 0.5 };\n'], ['const N = 46;', 'const N = n(17);'], ['/ 1.9), 2, 7)', '/ (4.2 / D)), 1, D > 1 ? 4 : 3)'], ['q <= 6; q++', 'q <= 3; q++'], ['(q / 6) * PI * 0.497', '(q / 3) * PI * 0.497'],
  ['new T.SphereGeometry(1, 32, 22)', 'new T.SphereGeometry(1, n(k === "Rambut" ? 7 : 10), n(k === "Rambut" ? 5 : 7))'], ['      32,\n      r,\n      10,', '      n(7),\n      r,\n      n(5),'], ['S = 30,\n    R = 14,', 'S = n(7),\n    R = n(6),'], [/new T\.CatmullRomCurve3\(pts\), 40, 1\.05, 8\)/, 'new T.CatmullRomCurve3(pts), n(14), 1.05, 5)'], ['new T.TubeGeometry(path, 18, 1, 10)', 'new T.TubeGeometry(path, LS, 1, LR)'], ['Math.floor(i / 11) / 18', 'Math.floor(i / (LR + 1)) / LS'], ['let n = 12,\n    m = Math.max(4, Math.round(Math.abs(y1 - y0) / 3))', 'let n = 6,\n    m = Math.max(3, Math.round(Math.abs(y1 - y0) / 7))'], ['new T.SphereGeometry(1, 30, 18)', 'new T.SphereGeometry(1, 16, 9)'], ['new T.TorusGeometry(18.6, 1.6, 10, 40)', 'new T.TorusGeometry(18.6, 1.6, 6, 20)'], ['q < 150; q++', 'q < 84; q++'], ['(q + 0.5) / 150', '(q + 0.5) / 84'], ['2.5 + rnd(), 2.4 + rnd() * 0.8, 2.5 + rnd()', '3.2 + rnd(), 3 + rnd() * 0.8, 3.2 + rnd()']);
// one mesh for all colours and one for the dark line around it
A = A.slice(0, A.indexOf('  for (let [k, b] of Object.entries(bag))')); A = sub(A, [/let b = \(bag\[k\] \?\?= \{[^}]*\}\)/, 'let b = bag.all'], ['bag = {};', 'bag = { all: { pos: [], nor: [], col: [], si: [], sw: [], idx: [] } },\n    hue = {};\n  for (let c in palette) hue[c] = new T.Color(palette[c]);'], ['      b.pos.push(x, y, z);', '      b.pos.push(x, y, z);\n      b.col.push(hue[k].r, hue[k].g, hue[k].b);'],
  [/ink = \/Mata\|Iris\|Putih\|Bibir\|Jahitan\/\.test\(k\)\s*\? null/, 'ink = !INK || /Mata|Iris|Putih|Bibir|Jahitan/.test(k)\n        ? null']);
A += `  for (let [k, b] of Object.entries(bag)) {
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(b.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(b.nor, 3));
    if (b.col) g.setAttribute("color", new T.Float32BufferAttribute(b.col, 3));
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(b.si, 4));
    g.setAttribute("skinWeight", new T.Float32BufferAttribute(b.sw, 4));
    g.setIndex(b.idx);
    let m = new T.SkinnedMesh(g, k === "Garis" ? ink : skinMat);
    m.frustumCulled = false;
    m.receiveShadow = k !== "Garis";
    scene.add(m);
    m.bind(skeleton, new T.Matrix4());
    meshes.push(m);
  }
}
`;
B = sub(B, ['Array.from(acts.children)', '[].concat()'], ['act = { name, t: 0 }', 'act = { name, t: ACTS[name].dur * from }, actK = k'], ['const play = (name) =>', 'let actK = 1;\nconst play = (name, k = 1, from = 0) =>'], ['act.t += dt;', 'act.t += dt * actK;'], [from('// Jejak bilah', 'const moving = spring', B), ''], ['let go = clamp(moving.to(pose ? 1 : 0, dt), 0, 1)', 'let go = clamp(moving.to(want.go, dt), 0, 1)'], ['running.to(pose === 2 ? 1 : 0, dt)', 'running.to(want.run, dt)'], [/cycle = \(cycle \+ dt \* mix\([^)]*\)\) % 1;/, 'cycle = (cycle + dt * want.rate) % 1;'], ['if (go < 0.002 && !pose) cycle = 0.31;', 'if (go < 0.002 && !want.go) cycle = 0.31;'], ['S = mix(47, 76, run)', 'S = mix(62, 104, run)'], ['duty = mix(0.62, 0.35, run)', 'duty = mix(0.6, 0.33, run)'], ['mix(-0.9, -7, run) + bob', 'mix(-4.2, -9.5, run) + bob'],
  [/  drawTrail\(dt[^\n]*\n/, ''], [/  for \(let k of \["Tunik"[^\]]*\]\)\n    M\[k\]\.emissive[^\n]*\n/, ''], ['let sw = A === ACTS.Serang ?', 'let sw = armed ? 1 : A === ACTS.Serang ?'], ['if (fixed && !fixed.bare) sw = 1;\n  bowGrip.parent.scale.setScalar(fixed && !fixed.bare ? 1 : 0.0001);', 'bowGrip.parent.scale.setScalar(armed ? 1 : 0.0001);'], ['if (fixed) pose1(fixed);', 'if (fixed) pose1(fixed, hold);'], ['Object.assign(wide, spring(7));', ''], ['function pose1(f) {', 'function pose1(f, w = 1) {'],
  ['L.arm.parent.rotation.set(q[0], 0, q[1]);\n    L.elbow.parent.rotation.set(q[2], 0, q[4] || 0);\n    L.hand.parent.rotation.x = q[3] || 0;', 'let a = L.arm.parent.rotation, e = L.elbow.parent.rotation, h = L.hand.parent.rotation;\n    a.set(mix(a.x, q[0], w), 0, mix(a.z, q[1], w));\n    e.set(mix(e.x, q[2], w), 0, mix(e.z, q[4] || 0, w));\n    h.x = mix(h.x, q[3] || 0, w);'], ['if (f.head) head.parent.rotation.x += f.head;', 'if (f.head) head.parent.rotation.x += f.head * w;'], ['lunge = fixed.step || 0;', 'lunge = (fixed.step || 0) * still;'], ['let still = 1 - clamp(moving.x, 0, 1);', ''], ['  if (fixed) squat =', '  let still = 1 - clamp(moving.x, 0, 1);\n  if (fixed) squat ='], ['squat = fixed.squat || 0', 'squat = (fixed.squat || 0) * (0.3 + 0.7 * still)']);
const out = `// Written by tools/watak/ke-game.mjs from tools/watak/studio.html. Do not edit here.
import * as T from '../vendor/three-dunia.js';
${people}
export { ORANG };
const INK = true;
export const TALL = 205;
/** One person. skinMat, ink: shared materials; D: how fine (1 in the game, more for the hero). */
export function person(WHO, skinMat, ink, D = 1) {
const n = (v) => Math.max(3, Math.round(v * D)), LS = D > 1 ? 7 : 5, LR = D > 1 ? 6 : 4, meshes = [], want = { go: 0, run: 0, rate: 1 };
let fixed = null, hold = 1, armed = false;
const scene = new T.Group(), V = T.Vector3, PI = Math.PI, { sin, cos } = Math,
  R = ${all.match(/R = (\{ headS[^\n]*\}),/)[1]};
${A}
${sub(B, ['let fixed = null;', ''])}
return { id: WHO, group: scene, tall: R.h, want, animate, play, head, hand: limbs[0].hand, grip: swordGrip, tip: TIP, mid: MID, limbs, root,
  get act() { return act; }, /** How far through its blow, 0 to 1, or -1. */ get beat() { return act ? act.t / ACTS[act.name].dur : -1; }, calm() { act = null; }, arm(v) { armed = v; }, get armed() { return armed; }, pose(p, w = 1) { fixed = p; hold = w; }, dispose() { for (let m of meshes) m.geometry.dispose(); skeletonOf.dispose?.(); }, meshes,
  /** How far one whole walk (two steps) carries, in the body's own units. */ reach: (run) => mix(62, 104, run) / mix(0.6, 0.33, run) };
}
${poses}
export const POSE = { SWORD, BOW, STAFF, GOB };
`.replace('skeletonOf.dispose?.();', '');
await fs.mkdir(path.join(ROOT, 'src/dunia'), { recursive: true }); await fs.writeFile(path.join(ROOT, 'src/dunia/badan.js'), out);
