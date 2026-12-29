// The body, hair, clothes and gear of a person as one jointed 3D model.
// Everything hangs on the same joints, so nothing can come apart, in any pose or direction.
// figure.js photographs it; nothing else in the game knows about 3D. One unit is about a leg and a half;
// a person is 1.85 tall and faces +z, with the right hand at -x.
import { dressHero } from './hero.js';
import * as T from '../vendor/three.js';
import { ANCESTRIES, DYES, EYES, HAIRS, SKINS } from '../data/people.js';
import { ITEMS } from '../data/items.js';

const HR = .36, LINEN = 0xe2d6bb, INK = 0x2c1a16, memo = new Map();
/** Shapes and materials are made once and shared by everybody. */
const once = (key, make) => { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; };
const num = hex => typeof hex === 'string' ? parseInt(hex.slice(1), 16) : hex;
const mix = (a, b, k) => new T.Color(num(a)).lerp(new T.Color(num(b)), k).getHex();

/* ---- materials: a few flat steps of light, faint brush marks, a dark contour ---- */
const ramp = () => once('ramp', () => { const t = new T.DataTexture(new Uint8Array([120, 135, 175, 215, 240, 255, 255, 255].flatMap(v => [v, v, v, 255])), 8, 1); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; });
const picture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const brush = () => once('brush', () => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, t = picture(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < .6 ? '70,40,30' : '255,240,200'},${.02 + r() * .035})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 26, 3 + r() * 9, r() * 3, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; });
const paint = (colour, plain, two) => once(`m${num(colour)}${plain ? 'p' : ''}${two ? '2' : ''}`, () => new T.MeshToonMaterial({ color: num(colour), gradientMap: ramp(), map: plain ? null : brush(), side: two ? T.DoubleSide : T.FrontSide }));
const contour = () => once('contour', () => { const m = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .0125 / length(modelMatrix[0].xyz);'); }; return m; });

/* ---- shapes ---- */
const ball = r => once('b' + r, () => new T.SphereGeometry(r, 30, 20));
const tube = (a, b, h) => once(`t${a},${b},${h}`, () => new T.CylinderGeometry(a, b, h, 28));
const ring = (r, t) => once(`r${r},${t}`, () => new T.TorusGeometry(r, t, 10, 40));
/** A round thing from its outline: [radius, height] from either end. */
const turned = pts => once('l' + pts, () => { const p = pts[0][1] > pts.at(-1)[1] ? pts.slice().reverse() : pts; return new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(22), 36); });
const slab = (w, h, d, b = .012) => once(`s${w},${h},${d},${b}`, () => { const s = new T.Shape(), r = Math.min(w, h) * .25, x = w / 2, y = h / 2; s.moveTo(r - x, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, r - y); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(r - x, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, r - y); s.quadraticCurveTo(-x, -y, r - x, -y); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.translate(0, 0, b - d / 2); return g; });
/** A lock of hair, an ear, a horn or a tail: thick near the root, ending in a point. a, b, c: a bend. */
const lock = (a, b, c, r, flat = .55, root = .12) => once(`k${a}|${b}|${c}|${r}|${flat}|${root}`, () => {
  const V = p => new T.Vector3(...p), q = new T.QuadraticBezierCurve3(V(a), V(b), V(c)), n = 12, k = 10, P = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n, o = q.getPoint(t), d = q.getTangent(t), out = o.clone().add(new T.Vector3(0, .05, 0)).normalize(), side = new T.Vector3().crossVectors(d, out).normalize(), up = new T.Vector3().crossVectors(side, d).normalize(), w = r * (1 - t) ** .62 * (root + (1.24 - root) * Math.sin(Math.min(1, t * 1.5 + .02) * Math.PI * .55)) + .0015; for (let j = 0; j < k; j++) { const u = j / k * Math.PI * 2, v = o.clone().addScaledVector(side, Math.cos(u) * w).addScaledVector(up, Math.sin(u) * w * flat); P.push(v.x, v.y, v.z); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const A = i * k + j, B = i * k + (j + 1) % k; I.push(A, A + k, B, B, A + k, B + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
});
const jaw = (g, z = .94) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), w = p.getZ(i); if (y < 0) { const k = -y / HR; x *= 1 - .17 * k * k; w *= 1 - .08 * k * k; if (w > 0) w += .012 * k; } p.setXYZ(i, x * .96, y * .94, w * z); } g.computeVertexNormals(); return g; };

const add = (g, shape, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], line = true) => { const o = new T.Mesh(shape, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); if (line) o.add(new T.Mesh(shape, contour())); return o; };
const joint = (g, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); g.add(o); return o; };

/* ---- faces, in the order of data/people: calm, bright, stern, gentle, sly, weary ---- */
// brow: [inner, outer] height. lid: how far the eye is closed. tall: eye height.
const FACES = [{ brow: [0, 0], lid: 0, tall: 1, mouth: 'smile' }, { brow: [-12, -8], lid: 0, tall: 1.12, mouth: 'open' }, { brow: [20, -10], lid: .14, tall: .94, mouth: 'flat' }, { brow: [-12, 6], lid: .06, tall: 1.04, mouth: 'smile' }, { brow: [10, -16], lid: .28, tall: .95, mouth: 'smirk' }, { brow: [-16, 14], lid: .32, tall: .95, mouth: 'sad' }];
const face = (look, blink) => once(`f${look.face}${look.eyes}${look.body}${+blink}`, () => picture(768, 576, g => {
  const F = FACES[look.face], girl = look.body === 1, colour = EYES[look.eyes], deep = '#' + mix(colour, INK, .55).toString(16).padStart(6, '0'), lite = '#' + mix(colour, 0xffe9b8, .35).toString(16).padStart(6, '0'); g.scale(.75, .75); g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.save(); g.translate(512 + s * 112, 440); g.scale(s * 1.12, 1.2); const top = -62 * F.tall + 124 * F.tall * F.lid;
    if (blink) { g.strokeStyle = '#2c1712'; g.lineWidth = 14; g.beginPath(); g.moveTo(-48, 16); g.quadraticCurveTo(2, 44, 52, 12); g.stroke(); }
    else {
      g.save(); g.beginPath(); g.rect(-80, top, 160, 200); g.clip(); g.fillStyle = '#fffaf2'; g.beginPath(); g.ellipse(0, 6, 50, 62 * F.tall, 0, 0, 7); g.fill(); g.clip(); g.fillStyle = '#2a1713'; g.beginPath(); g.ellipse(-4, 10, 37, 54 * F.tall, 0, 0, 7); g.fill();
      const q = g.createLinearGradient(0, -30, 0, 62); q.addColorStop(0, '#2a1713'); q.addColorStop(.42, deep); q.addColorStop(.62, colour); q.addColorStop(1, lite); g.fillStyle = q; g.beginPath(); g.ellipse(-4, 14, 30, 46 * F.tall, 0, 0, 7); g.fill(); g.fillStyle = '#1c0f0d'; g.beginPath(); g.ellipse(-4, 8, 14, 24, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(80,40,40,.28)'; g.fillRect(-60, top, 120, 26); g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-4 - 14 * s, Math.max(-14, top + 26), 12, 15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-4 + 15 * s, 34, 6, 0, 7); g.fill();
      g.strokeStyle = '#2c1712'; g.lineWidth = girl ? 17 : 15; g.beginPath(); g.moveTo(-50, Math.max(-22, top + 12)); g.quadraticCurveTo(-6, Math.min(top - 14, top + 4 - 18 * (1 - F.lid * 2)), 54, Math.max(-26, top + 10)); if (girl) g.lineTo(76, Math.max(-46, top - 6)); g.stroke();
      g.lineWidth = 6; g.strokeStyle = 'rgba(90,45,35,.75)'; g.beginPath(); g.moveTo(-22, 62 * F.tall + 6); g.quadraticCurveTo(6, 62 * F.tall + 14, 32, 62 * F.tall - 2); g.stroke();
    }
    g.strokeStyle = '#4a2c20'; g.lineWidth = girl ? 11 : 17; const b = girl ? -108 : -98; g.beginPath(); g.moveTo(-50, b + F.brow[0]); g.quadraticCurveTo(0, b - 24 + (F.brow[0] + F.brow[1]) / 2, 56, b - 6 + F.brow[1]); g.stroke(); g.restore();
    const x = 512 + s * 194, q = g.createRadialGradient(x, 540, 2, x, 540, 54); q.addColorStop(0, 'rgba(240,110,80,.4)'); q.addColorStop(1, 'rgba(240,110,80,0)'); g.fillStyle = q; g.fillRect(x - 60, 480, 120, 120);
  }
  g.strokeStyle = 'rgba(150,78,55,.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(506, 528); g.quadraticCurveTo(514, 536, 522, 528); g.stroke(); g.strokeStyle = '#7d3428'; g.lineWidth = 8; g.beginPath();
  if (F.mouth === 'open') { g.fillStyle = '#8c3528'; g.moveTo(476, 582); g.quadraticCurveTo(512, 590, 548, 582); g.quadraticCurveTo(536, 624, 512, 624); g.quadraticCurveTo(488, 624, 476, 582); g.fill(); }
  else { const [y0, c, y1] = { smile: [590, 612, 588], flat: [598, 594, 598], smirk: [600, 612, 582], sad: [604, 588, 604] }[F.mouth]; g.moveTo(480, y0); g.quadraticCurveTo(512, c, 546, y1); } g.stroke();
}));

/* ---- hair, in the order of data/people: tousled, cropped, swept, ponytail, long, braid, bob, curly ---- */
function hairdo(h, style, m, m2, hood, hero) {
  const L = (a, b, c, r, mat = m, flat) => add(h, lock(a, b, c, r, flat), mat), sides = f => { f(-1); f(1); };
  const fringe = (drop = 0, lean = 0) => { for (const [x, z, X, Y, r] of [[-.24, .2, -.34, -.02, .075], [-.14, .29, -.22, .02, .09], [-.02, .32, -.1, 0, .095], [.1, .31, .05, .03, .09], [.2, .25, .2, 0, .085], [.28, .14, .33, -.04, .075]]) { const e = Math.max(-.35, Math.min(.35, X + lean)); L([x * .7, .33, z * .45], [x * 1.15, .27, z * 1.32], [e, Y + .05 - drop, Math.sqrt(Math.max(.02, .155 - e * e))], r); } };
  add(h, once('cap', () => { const g = new T.SphereGeometry(HR * 1.07, 36, 22, 0, Math.PI * 2, 0, Math.PI * .56); g.rotateX(-.42); return g; }), m, [0, .012, -.012]);
  if (hood) { if (!hero) fringe(style === 1 ? -.06 : 0); if (style === 4 || style === 6) sides(s => L([s * .27, .18, .12], [s * .4, -.05, .18], [s * .3, -.34, .22], .06)); return; }
  add(h, ball(HR * 1.06), m, [0, .03, -.085], [0, 0, 0], [1, .95, .96]);
  /** Locks lying around the back of the head. */
  const mantle = (n, wide, r, mid, tip, gap = .36) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, a = Math.PI + k * gap; L([Math.sin(a) * .25, .2, Math.cos(a) * .25], [Math.sin(a) * wide, mid, Math.cos(a) * wide * .96], [Math.sin(a) * (wide - .1), tip + .02 * Math.abs(k), Math.cos(a) * (wide - .12)], r, i % 3 === 1 ? m2 : m, .6); } };
  const spikes = (deep, r) => { let q = 5; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 22; i++) { const a = i * 2.399, t = .25 + 1.35 * Math.sqrt((i + .5) / 22), d = [Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)], e = .43 + deep * (.04 + rnd() * .05); if (d[2] > .45 || t < .72) continue; L(d.map(v => v * .31), d.map((v, j) => v * (.43 + deep * .04) + (j === 1 ? .05 : 0)), d.map((v, j) => v * e - (j === 1 ? deep * (.1 + .12 * (1 - d[1])) : 0)), r + rnd() * .02, i % 4 ? m : m2, .6); } };
  const crown = k => { for (const [x, z, a, b] of [[.02, -.05, .2, -.36], [-.06, -.05, -.26, -.3], [.05, 0, .38, -.06], [-.05, .02, -.38, 0], [0, -.04, -.03, -.42]]) L([x, .39, z], [a * .75, .43 + .04 * k, b * .75], [a * 1.12, .24, b * 1.12], .1, m2, .5); };
  switch (style) {
    case 0: fringe(); spikes(1, .095); crown(1); sides(s => L([s * .3, .12, .08], [s * .4, 0, .1], [s * .335, -.13, .1], .055)); break;
    case 1: fringe(-.075); spikes(.35, .1); sides(s => L([s * .31, .1, .06], [s * .37, .02, .08], [s * .335, -.08, .07], .05)); break;
    case 2: for (const [x, y, z, X, Y, Z, r] of [[-.2, .3, .16, .2, .34, .36, .12], [-.2, .28, .2, .12, .14, .4, .1], [-.16, .34, .08, .42, .12, .22, .13], [-.22, .26, .2, -.36, .02, .2, .07]]) L([x, y, z], [(x + X) / 2, Math.max(y, Y) + .13, (z + Z) / 2 + .1], [X, Y - .06, Z - .04], r, r > .11 ? m2 : m); spikes(.6, .1); break;
    case 3: fringe(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * .37; L([Math.sin(a) * .33, -.13 + .05 * Math.abs(i - 4), Math.cos(a) * .33], [Math.sin(a) * .43, .1, Math.cos(a) * .42], [Math.sin(a) * .05, .2, -.41], .1, i % 3 === 1 ? m2 : m, .4); } add(h, ball(.07), m2, [0, .19, -.38]); add(h, ring(.06, .022), paint(0xb9503c), [0, .17, -.42], [.5, 0, 0]); L([0, .19, -.4], [0, .34, -.74], [.03, -.46, -.56], .14, m, .7); L([.04, .17, -.4], [.12, .22, -.64], [.13, -.28, -.52], .08, m2); sides(s => L([s * .29, .14, .1], [s * .4, -.04, .13], [s * .335, -.24, .14], .05)); break;
    case 4: fringe(); mantle(9, .47, .125, -.12, -.62, .34); mantle(5, .43, .13, -.16, -.7, .4); sides(s => { L([s * .27, .18, .12], [s * .43, -.05, .16], [s * .32, -.4, .22], .065); }); crown(0); break;
    case 5: fringe(.01, .02); spikes(.4, .1); for (let i = 0; i < 6; i++) add(h, ball(.066), i % 2 ? m2 : m, [.29 + Math.sin(i * .5) * .03, -.17 - i * .092, .12 + i * .024], [0, 0, i % 2 ? .5 : -.5], [1 - i * .06, .95, .85 - i * .05]); add(h, ring(.036, .018), paint(0xb9503c), [.3, -.69, .245], [Math.PI / 2, 0, 0]); L([.3, -.68, .245], [.31, -.74, .26], [.3, -.83, .24], .045); L([-.29, .14, .1], [-.4, -.02, .12], [-.335, -.2, .12], .05); break;
    case 6: fringe(.02); mantle(11, .46, .125, -.06, -.34, .31); sides(s => { L([s * .27, .2, .1], [s * .46, -.04, .12], [s * .27, -.3, .2], .085); }); crown(0); break;
    default: for (let i = 0; i < 46; i++) { const a = i * 2.399, t = 2.15 * Math.sqrt((i + .5) / 46), d = [Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)]; if (d[2] > .25 && d[1] < .52) continue; add(h, ball(.115), i % 5 ? m : m2, d.map((v, j) => v * .385 + (j === 1 ? .03 : j === 2 ? -.02 : 0)), [0, 0, 0], [1, 1, 1]); }
  }
}

/** spec: { ancestry, look, wear: { slot: 'kind' or 'kind:dye' } } */
export function build(spec) {
  const { look, wear, hero } = spec, A = ANCESTRIES[spec.ancestry], girl = look.body === 1, w = girl ? .9 : 1, worn = s => wear[s]?.split(':')[0], part = s => worn(s) && ITEMS[worn(s)].wear;
  const top = part('torso'), legs = part('legs'), boots = part('boots'), tall = boots === 'boots_travel', cape = part('back'), hood = part('head') === 'hood', glove = part('hands');
  const skin = paint(SKINS[look.skin], 1), hc = HAIRS[look.tint], hair = paint(hc, 1), hair2 = paint(new T.Color(num(hc)).multiplyScalar(1.45).lerp(new T.Color(0xffe2b8), .015).getHex(), 1), tunic = paint(top ? DYES[+(wear.torso.split(':')[1] ?? 0)] : LINEN, !top), pants = paint(legs ? 0x5a4d55 : LINEN, !legs), leather = paint(0x7a4a2b), hide = paint(0x9c7146), gold = paint(0xdfa648, 1), wrap = paint(0xe6d3b0), dark = paint(0x3a241c, 1), shoe = paint(tall ? 0x5a3827 : 0x8d5430);
  const root = new T.Group(), hip = joint(root, 0, .66), body = joint(hip), P = { root, hip, body, legs: [], arms: [], upright: [], stride: top === 'dress' ? .4 : .66 }, half = Math.PI / 2; root.scale.set(A.size * (girl ? .97 : 1) * (A.beard ? 1.14 : 1), A.size * (girl ? .97 : 1), A.size * (A.beard ? 1.14 : 1));

  for (const s of [-1, 1]) {
    const thigh = joint(hip, s * .105 * (girl ? .95 : 1)), shin = joint(thigh, 0, -.27), foot = joint(shin, 0, -.27); P.legs.push([thigh, shin, foot]);
    add(thigh, turned([[.001, .05], [.105, .03], [.122, -.09], [.125, -.2], [.105, -.27], [.001, -.29]]), pants, undefined, undefined, [1, 1, 1.05]); add(shin, turned([[.001, .07], [.1, .05], [.108, -.03], [.085, -.09], [.001, -.1]]), pants);
    if (top && legs && s > 0) add(thigh, slab(.1, .1, .02, .006), paint(0xc98a4e), [.03, -.13, .13], [0, .15, .1]);
    if (tall) { add(shin, turned([[.001, -.07], [.106, -.075], [.1, -.17], [.092, -.27], [.06, -.31], [.001, -.32]]), shoe); add(shin, ring(.103, .02), gold, [0, -.085, 0], [half, 0, 0]); }
    else { add(shin, tube(.075, .068, .12), legs ? wrap : skin, [0, -.13, 0]); if (legs) for (const y of [-.1, -.135]) add(shin, ring(.074, .006), paint(0xb99b72, 1), [0, y, 0], [half + .12, 0, 0], undefined, false); if (!boots) add(shin, turned([[.001, -.1], [.066, -.12], [.055, -.24], [.05, -.29], [.001, -.31]]), skin); }
    if (boots && !hero) { add(foot, turned(tall ? [[.001, .09], [.085, .07], [.096, .02], [.09, -.05], [.001, -.07]] : [[.001, .11], [.092, .1], [.092, .03], [.09, -.05], [.001, -.07]]), shoe); add(foot, ball(.1), shoe, [0, -.03, .065], undefined, [.98, .72, 1.5]); add(foot, tube(.1, .1, .035), dark, [0, -.09, .05], undefined, [.98, 1, 1.4]); if (!tall) for (const y of [0, .035, .07]) add(foot, slab(.09, .014, .016, .004), wrap, [0, y + .005, .11 - y * .35], [-.5, 0, 0], undefined, false); }
    else if (!boots) add(foot, ball(.08), skin, [0, -.055, .045], undefined, [.9, .62, 1.6]);
  }

  const wide = pts => pts.map(q => [+(q[0] * w).toFixed(4), q[1]]);
  add(body, turned(wide([[.255, -.13], [.232, -.05], [.19, .06], [.196, .2], [.2, .33], [.15, .43], [.075, .475], [.001, .48]])), tunic, undefined, undefined, [1.02, 1, .82]); add(body, tube(.06, .07, .14), skin, [0, .47, 0]);
  if (top && top !== 'tunic') {
    add(body, ring(.105, .024), paint(0xf2e6cb), [0, .455, .005], [half + .12, 0, 0], [1.1, 1, .9]); if (top !== 'dress') add(body, tube(.214 * w, .222 * w, .05), leather, [0, .04, 0], undefined, [1.02, 1, .86]);
    if (top === 'dress') { add(body, turned([[.188, .09], [.215, .02], [.275, -.14], [.345, -.36], [.352, -.4], [.3, -.385], [.001, -.3]]), tunic, undefined, undefined, [1.02, 1, .96]); add(body, ring(.342, .016), paint(0xf2e6cb), [0, -.375, 0], [half, 0, 0], [1.02, .96, 1], false); add(body, tube(.2 * w, .206 * w, .05), paint(0xf2e6cb), [0, .075, 0], undefined, [1.02, 1, .88]); }
    if (top === 'apron') { const front = (key, pts, wide) => once(key, () => new T.LatheGeometry(new T.SplineCurve(pts.map(q => new T.Vector2(...q))).getPoints(14), 20, -wide, wide * 2)), hideA = paint(0x7d5233, 0, 1); add(body, front('bib', [[.262, -.2], [.248, -.06], [.216, .06], [.214, .2], [.218, .34]], .95), hideA, undefined, undefined, [1.04, 1, .9]); add(hip, front('skirt', [[.29, -.34], [.268, -.18], [.255, -.08]], 1.15), hideA, undefined, undefined, [1.04, 1, .95]); for (const s of [-1, 1]) add(body, slab(.03, .2, .02, .006), leather, [s * .1, .4, .13], [-.5, 0, s * -.2]); add(body, slab(.1, .07, .02, .008), paint(0x6a4329), [.02, .17, .2], [-.05, 0, 0]); }
  }
  if (top === 'tunic') {
    add(body, ring(.25 * w, .013), gold, [0, -.118, 0], [half, 0, 0], [1.02, .82, 1], false); if (!hero) add(body, turned(wide([[.247, -.075], [.228, -.01], [.202, .06], [.207, .2], [.212, .32], [.165, .42], [.001, .44]])), paint(0x86552f), undefined, undefined, [1.02, 1, .84]);
    add(body, tube(.212 * w, .217 * w, .055), leather, [0, .055, 0], undefined, [1.02, 1, .86]); add(body, slab(.085, .07, .03, .01), gold, [0, .055, .18 * w + .004]); add(body, slab(.045, .034, .034, .006), leather, [0, .055, .184 * w + .004], undefined, undefined, false); add(body, slab(.012, .3, .02, .004), dark, [0, .25, .176 * w], [-.04, 0, 0], undefined, false);
    add(body, slab(.12, .11, .08, .02), leather, [.19 * w, -.02, .1], [0, .9, 0]); add(body, slab(.125, .055, .09, .02), hide, [.192 * w, .02, .102], [0, .9, 0]); add(body, ball(.012), gold, [.232 * w, 0, .13], undefined, undefined, false);
    const strap = add(body, ring(.255, .018), leather, [0, .2, 0]); strap.rotation.set(half, .72, 0); strap.scale.set(1.02 * w, .76, 1.4);
    const red = paint(0xc8402e); add(body, ring(.125, .058), red, [0, .445, .01], [half + .12, 0, 0], [1.1, 1, .9]); add(body, ring(.105, .05), red, [0, .5, 0], [half - .1, .1, 0], [1.1, 1, .9]);
    if (!cape && !part('pack')) { P.tail = joint(body, -.09, .43, -.14); add(P.tail, lock([0, .02, 0], [-.05, -.1, -.12], [-.02, -.3, -.13], .055, .35), red); add(P.tail, lock([.05, .02, 0], [.06, -.06, -.12], [.09, -.2, -.16], .045, .35), red); }
  }

  for (const s of [-1, 1]) {
    const upper = joint(body, s * .2 * w, .36), fore = joint(upper, s * .03, -.25), hand = joint(fore, 0, -.18), m = glove ? hide : skin; P.arms.push([upper, fore, hand]);
    add(upper, turned([[.001, .075], [.075, .055], [.096, -.03], [.102, -.13], [.108, -.17], [.09, -.165], [.001, -.1]]), tunic, undefined, [0, 0, s * .12]); if (top) add(upper, ring(.105, .012), gold, [s * .02, -.158, 0], [half, s * .12, 0], undefined, false);
    add(upper, once('upperarm', () => new T.CapsuleGeometry(.05, .12, 6, 18)), skin, [s * .022, -.17, 0]); add(fore, turned([[.001, .05], [.052, .03], [.05, -.06], [.042, -.13], [.001, -.15]]), skin); if (glove) add(fore, turned([[.001, -.02], [.063, -.03], [.052, -.14], [.001, -.15]]), hide);
    add(hand, ball(.056), m, undefined, undefined, [.85, 1.05, 1]); add(hand, ball(.022), m, [-s * .035, .015, .035], undefined, [1, 1.5, 1]);
  }
  holding(P, worn('main') && ITEMS[worn('main')].hold, worn('off') && ITEMS[worn('off')].hold, ITEMS[worn('main')]?.power > 1, worn('off') === 'shield_iron');
  if (cape) cloak(P, body, cape === 'cloak_teal' ? 0x1f8488 : 0x64823c, gold);
  if (!hero && part('pack')) { const z = cape ? -.42 : -.29, canvas = paint(0xa98758); add(body, slab(.34, .33, .2, .04), canvas, [0, .2, z]); add(body, slab(.24, .13, .06, .02), hide, [0, .13, z - .1]); add(body, once('roll', () => { const g = new T.CapsuleGeometry(.075, .3, 6, 18); g.rotateZ(half); return g; }), paint(0xd8c39a), [0, .42, z]); for (const s of [-1, 1]) { add(body, slab(.035, .3, .025, .008), leather, [s * .125 * w, .26, .178], [-.08, 0, s * .06]); add(body, ring(.078, .012), leather, [s * .12, .42, z], [0, half, 0], undefined, false); } }

  // head: tipped back a little, because the camera looks down on it
  const h = P.head = joint(body, 0, .79, .01); add(h, once('skull', () => jaw(new T.SphereGeometry(HR, 32, 24))), skin);
  const f = new T.Mesh(once('mask', () => jaw(new T.SphereGeometry(HR * 1.004, 44, 28, 0, Math.PI, Math.PI * .28, Math.PI * .5), .945)), null); P.face = f; h.add(f); f.renderOrder = 2; P.setFace = blink => { f.material = once(`F${look.face}${look.eyes}${look.body}${+blink}`, () => new T.MeshBasicMaterial({ map: face(look, blink), transparent: true, alphaTest: .02 })); };
  for (const s of [-1, 1]) {
    if (A.ears === 'beast') { add(h, lock([s * .19, .24, -.02], [s * .29, .42, -.02], [s * .25, .64, -.04], .12, .45, .7), hair); add(h, lock([s * .2, .3, .02], [s * .275, .42, .025], [s * .25, .56, 0], .06, .45, .7), paint(0xe0a28a, 1), undefined, undefined, undefined, false); }
    else if (!(hood && A.ears === 'human')) { if (A.ears !== 'human') { const e = A.ears === 'elf' ? [.72, .1] : [.53, .06]; add(h, lock([s * .31, -.05, 0], [s * .46, .01, -.03], [s * e[0], e[1], -.1], A.ears === 'elf' ? .068 : .062, .45, .7), skin); } else { add(h, ball(.07), skin, [s * HR * .93, -.045, -.01], [0, s * .3, 0], [.5, 1, .8]); add(h, ball(.035), paint(mix(SKINS[look.skin], 0x8a3a24, .3), 1), [s * HR * 1.01, -.045, .015], undefined, [.4, 1, .8], false); } }
    if (A.horns === 'demon') add(h, lock([s * .16, .27, .12], [s * .33, .52, .16], [s * .17, .68, .03], .062, .85, .9), paint(0x4a3a48, 1)); if (A.horns === 'dragon') add(h, lock([s * .25, .2, .02], [s * .47, .27, -.12], [s * .5, .56, -.28], .066, .85, .9), paint(0xe0d0a6, 1));
  }
  hairdo(h, look.hair, hair, hair2, hood, hero);
  if (A.beard && !girl) { add(h, ball(.17), hair, [0, -.335, .15], undefined, [1.3, .78, .84]); for (const [x, y, r] of [[-.13, -.56, .075], [.13, -.56, .075], [0, -.66, .1]]) add(h, lock([x, -.33, .2], [x * 1.1, -.46, .33], [x * .6, y, .25], r, .7, .8), x ? hair : hair2); for (const s of [-1, 1]) add(h, lock([0, -.13, .34], [s * .08, -.125, .37], [s * .17, -.19, .32], .026, .7, .6), hair2); }
  if (hood) { const m = paint(0x64823c, 0, 1); add(h, once('hood', () => { const g = new T.SphereGeometry(.448, 40, 26, 0, Math.PI * 2, Math.PI * .3, Math.PI * .7); g.rotateX(half); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i), k = Math.max(0, -z / .455); p.setXYZ(i, p.getX(i) * (y < 0 ? 1 - .28 * (y / .455) ** 2 : 1), y + .1 * k * k * Math.max(0, y / .455 + .4), z * (1 + .24 * k)); } g.computeVertexNormals(); return g; }), m, [0, .015, -.03]); add(h, ring(.363, .022), paint(0x7f9c4e), [0, .015, .235], undefined, [1, 1.0, 1]); add(body, turned([[.1, .52], [.17, .46], [.235, .37], [.24, .345], [.001, .36]]), m, undefined, undefined, [1.05 * w, 1, .92]); }
  if (A.tail) { P.wag = joint(hip, 0, .02, -.17); add(P.wag, ...(A.tail === 'beast' ? [lock([0, 0, 0], [.02, -.1, -.52], [.1, .34, -.6], .12, .9, .4), hair] : A.tail === 'demon' ? [lock([0, 0, 0], [.02, -.42, -.42], [.14, .02, -.7], .04, 1, 1), paint(0x6a3b48, 1)] : [lock([0, .02, 0], [.02, -.5, -.3], [.18, -.42, -.82], .13, .9, 1), paint(0x9a5a42)])); if (A.tail === 'demon') add(P.wag, new T.ConeGeometry(.055, .12, 4), paint(0x6a3b48, 1), [.145, .06, -.71], [-.7, 0, 0], [1, 1, .4]); if (A.tail === 'beast') add(P.wag, ball(.05), hair2, [.1, .3, -.61], undefined, [.8, 1.3, .8]); }
  P.hero = hero;
  if (hero) dressHero(P, wear, { add, paint, hc, w, tall, cape, lock, hair, hair2 });
  return P;
}

function holding(P, main, off, good, plate) {
  const [right, left] = P.arms.map(a => a[2]), leather = paint(0x6b4630), gold = paint(0xb98a45, 1), iron = paint(good ? 0xdfe8ee : 0xc6c3b8, 1); P.hold = [main && main !== 'bow', off || main === 'bow'];
  if (main === 'sword' || main === 'dagger') { const l = main === 'sword' ? .62 : .3, g = joint(right, 0, 0, .01); g.rotation.set(1.95, 0, -.18); add(g, tube(.018, .02, .17), good ? paint(0x2f5a63) : leather); add(g, ball(good ? .038 : .03), gold, [0, -.1, 0]); add(g, slab((main === 'sword' ? .2 : .13) * (good ? 1.25 : 1), .035, .04, .012), gold, [0, .09, 0]); add(g, once('blade' + l, () => { const b = new T.Shape(); b.moveTo(-.036, 0); b.lineTo(-.03, l - .1); b.lineTo(0, l); b.lineTo(.03, l - .1); b.lineTo(.036, 0); const q = new T.ExtrudeGeometry(b, { depth: .006, bevelSize: .006, bevelThickness: .01, bevelSegments: 2 }); q.translate(0, 0, -.003); return q; }), iron, [0, .105, 0]); add(g, slab(.012, l - .18, .03, .004), paint(0x9a9489, 1), [0, .105 + l * .4, 0], undefined, undefined, false); if (main === 'sword' && !good) for (const [x, y] of [[.018, .3], [-.016, .5]]) add(g, ball(.014), paint(0xa8643a, 1), [x, y, .01], undefined, [1, 1.6, .5], false); }
  if (main === 'hammer') { const g = joint(right, 0, 0, .01); g.rotation.set(1.95, 0, -.1); add(g, tube(.018, .02, .42), paint(0x9a7048), [0, .1, 0]); add(g, slab(.09, .09, .2, .016), paint(0x8d8f92, 1), [0, .32, 0]); }
  // tools: a shaft and a head, swung like a hammer
  if (['pick', 'hatchet', 'hoe'].includes(main)) { const g = joint(right, 0, 0, .01), steel = paint(0x8d8f92, 1); g.rotation.set(1.95, 0, -.1); add(g, tube(.018, .022, .62), paint(0x9a7048), [0, .2, 0]); if (main === 'pick') { add(g, lock([0, .48, -.02], [0, .54, .16], [0, .4, .34], .05, .8, .9), steel); add(g, lock([0, .48, .02], [0, .54, -.16], [0, .4, -.34], .05, .8, .9), steel); } else if (main === 'hatchet') add(g, slab(.05, .17, .2, .012), steel, [0, .43, .1]); else add(g, slab(.17, .03, .2, .01), steel, [0, .47, .11], [.35, 0, 0]); }
  if (main === 'rod') { const g = joint(right, 0, 0, .01); g.rotation.set(1.1, 0, -.1); add(g, tube(.007, .02, 1.5), paint(0x8a6244), [0, .6, 0]); add(g, ball(.035), gold, [.03, .02, 0]); }
  if (main === 'staff') { const g = joint(right, 0, 0, .02); P.upright.push([g, 0]); add(g, tube(.022, .026, 1.5), paint(0xa57d52), [0, .22, 0]); add(g, ring(.055, .016), gold, [0, .95, 0], [Math.PI / 2, 0, 0]); add(g, ball(.075), paint(0x5fc4c0, 1), [0, 1.03, 0], undefined, [.85, 1.2, .85]); }
  if (main === 'bow') { const g = joint(left, 0, 0, .02); P.upright.push([g, 1]); add(g, once('bow', () => { const q = new T.TorusGeometry(.52, .02, 8, 36, 2); q.rotateZ(-1); q.translate(-.52, 0, 0); q.rotateY(-Math.PI / 2); return q; }), paint(good ? 0x5b3524 : 0x8a5a34)); if (good) for (const y of [-.2, .2]) add(g, tube(.026, .026, .06), gold, [0, y, -.04]); add(g, tube(.004, .004, .87), paint(0xf0e6cc, 1), [0, 0, -.24], undefined, undefined, false); add(g, tube(.028, .028, .14), leather); P.arrow = joint(g, 0, .02, 0); add(P.arrow, tube(.008, .008, .66), paint(0xd9bd86), [0, 0, -.12], [Math.PI / 2, 0, 0]); add(P.arrow, new T.ConeGeometry(.025, .07, 6), iron, [0, 0, .24], [Math.PI / 2, 0, 0]); add(P.arrow, slab(.05, .012, .09, .004), paint(0xc8503c), [0, 0, -.42]); }
  if (off === 'buckler') { const g = joint(P.arms[1][1], .075, -.07); g.rotation.y = Math.PI / 2; add(g, turned([[.001, .06], [.1, .05], [.19, .02], [.2, -.01], [.001, -.012]]), plate ? paint(0xb4bcc2, 1) : paint(0x95603a), undefined, [Math.PI / 2, 0, 0]); add(g, ring(.195, plate ? .028 : .02), plate ? paint(0x6f7a83, 1) : iron); add(g, ball(.055), gold, [0, 0, .05]); }
}

const CX = 26, CY = 14;
function cloak(P, body, colour, gold) {
  const m = paint(colour, 0, 1), at = [], uv = [], I = []; for (let j = 0; j <= CY; j++) for (let i = 0; i <= CX; i++) { const u = i / CX, v = j / CY, a = Math.PI + (u - .5) * (2.9 - .35 * v), r = .19 + .15 * v ** .8 + Math.sin(u * Math.PI * 9) * .034 * v; at.push(Math.sin(a) * r * 1.1, .45 - .84 * v + .03 * v * Math.cos(u * Math.PI * 9), Math.cos(a) * r * .92 - .05 * v); uv.push(u, v); }
  for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { const a = j * (CX + 1) + i; I.push(a, a + CX + 1, a + 1, a + 1, a + CX + 1, a + CX + 2); }
  const make = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(I); return g; };
  const rim = []; for (let j = 0; j <= CY; j++) rim.push([j * (CX + 1), j * (CX + 1) + 1]); for (let i = 1; i <= CX; i++) rim.push([CY * (CX + 1) + i, (CY - 1) * (CX + 1) + i]); for (let j = CY - 1; j >= 0; j--) rim.push([j * (CX + 1) + CX, j * (CX + 1) + CX - 1]);
  const hem = new T.BufferGeometry(), hi = []; hem.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(rim.length * 6), 3)); for (let i = 0; i < rim.length - 1; i++) hi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); hem.setIndex(hi);
  P.cloth = { base: at, sheet: make(), rim, hem }; add(body, P.cloth.sheet, m, undefined, undefined, undefined, false); body.add(new T.Mesh(hem, once('hem', () => new T.MeshBasicMaterial({ color: INK, side: T.DoubleSide }))));
  add(body, turned([[.105, .5], [.17, .45], [.245, .36], [.262, .29], [.25, .285], [.001, .34]]), m, undefined, undefined, [1.04, 1, .92]); add(body, ball(.034), gold, [0, .375, .222]);
}
function drape(C, b, walk) {
  const p = C.sheet.attributes.position, h = C.hem.attributes.position, A = new T.Vector3(), B = new T.Vector3();
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [0, 1, 2].map(k => C.base[i * 3 + k]), v = (.45 - y) / .84; p.setXYZ(i, x + (walk ? .025 * v * Math.sin(b + v * 2) : 0), y, z - (walk ? .13 * v * v + .04 * v * Math.sin(b * 2 - v * 3) : 0)); }
  C.rim.forEach(([o, n], i) => { A.fromBufferAttribute(p, o); B.fromBufferAttribute(p, n).sub(A).normalize(); h.setXYZ(i * 2, A.x + B.x * .006, A.y + B.y * .006, A.z + B.z * .006); h.setXYZ(i * 2 + 1, A.x - B.x * .014, A.y - B.y * .014, A.z - B.z * .014); });
  p.needsUpdate = h.needsUpdate = true; C.sheet.computeVertexNormals(); C.sheet.computeBoundingSphere(); C.hem.computeBoundingSphere();
}
// Fighting, one row per picture: right arm (forward and up is negative, out to the side is negative), right elbow, left arm, left elbow, body turn and lean, step.
const BLOWS = {
  ready: [[-.55, -.3, -1.1, -.7, .25, -1.2, -.25, .1, .3]],
  swing: [[-1.4, -.6, -.95, -.8, .3, -.9, -.35, 0, .3], [-2.3, -.6, -.35, -.9, .35, -.7, -.6, -.1, .35], [-1.35, 0, -.15, -.2, .5, -.8, .35, .25, .55], [-.6, .3, -.3, .2, .5, -.7, .65, .32, .6]],
  stab: [[.45, -.35, -1.75, -.9, .2, -.8, -.6, .02, .3], [-1.45, .05, -.08, .1, .45, -1.1, .6, .22, .62], [-1.1, 0, -.6, -.3, .3, -1, .2, .12, .45]],
  punch: [[.3, -.3, -2.1, -1.1, .1, -1.3, -.55, .02, .3], [-1.5, .1, -.05, -.4, .2, -2, .7, .2, .6], [-.5, -.1, -1.9, -1.5, -.1, -.1, -.6, .2, .55]],
  cast: [[-1, -.35, -.9, -.9, .35, -.8, -.1, .08, .25], [-2.5, -.35, -.35, -1.5, .25, -.3, 0, -.12, .25], [-1.5, -.1, -.1, -1.45, .1, -.1, .15, .2, .5]],
  draw: [[-1.1, .1, -.7, -1.35, .1, -.3, -.5, .02, .35], [-1.45, -.75, -2.1, -1.55, -.15, -.05, -.95, 0, .4], [-1.3, -.9, -1.2, -1.5, -.1, -.05, -.85, 0, .4]],
  hurt: [[-.9, -.7, -1, -.8, .7, -1.1, .2, -.35, .25]], dodge: [[-.9, -.4, -1.5, -.6, .5, -1.4, .3, .6, .9]],
};
export const STAGES = Object.fromEntries(Object.entries(BLOWS).map(([k, v]) => [k, v.length]));
function fight(P, k) {
  const [ux, uz, fx, lx, lz, gx, turn, lean, step] = k, [[ur, fr], [ul, fl]] = P.arms, [[tr, sr, or], [tl, sl, ol]] = P.legs; ur.rotation.set(ux, 0, uz); fr.rotation.x = fx; ul.rotation.set(lx, 0, lz); fl.rotation.x = gx;
  tl.rotation.set(-step * .95, 0, .08); sl.rotation.x = step * .85; ol.rotation.x = step * .1; tr.rotation.set(step * .55, 0, -.1); sr.rotation.x = step * .35; or.rotation.x = -step * .55; P.hip.position.y = .66 - step * step * .16 - .015; P.lean = [lean, turn];
}
/** act: 'walk', 'stand', 'sit', 'sleep', 'work', 'down' or one of BLOWS, whose t counts pictures. t: 0 to 1 through two steps, or one stroke of work. */
export function pose(P, act, t = 0, blink = false) {
  const walk = act === 'walk', b = t * Math.PI * 2, sin = Math.sin; P.setFace(blink || act === 'sleep' || act === 'down' || act === 'hurt'); P.hip.rotation.set(0, 0, 0); P.hip.position.z = 0; P.hip.position.y = .66 + (walk ? Math.abs(Math.cos(b)) * .03 - .02 : 0);
  P.legs.forEach(([thigh, shin, foot], i) => { const q = b + (i ? Math.PI : 0), k = walk ? Math.max(0, Math.cos(q)) * .95 + .08 : .02; thigh.rotation.set(walk ? -sin(q) * P.stride : 0, 0, (i ? 1 : -1) * .03); shin.rotation.x = k; foot.rotation.x = walk ? -thigh.rotation.x - k + (sin(q) > 0 ? -.25 : -.55) * sin(q) : 0; });
  P.arms.forEach(([upper, fore], i) => { const q = b + (i ? 0 : Math.PI), held = P.hold[i], k = held ? .35 : 1; upper.rotation.set((walk ? -sin(q) * .7 * k : 0) - (held ? .15 : 0), 0, (i ? 1 : -1) * (P.cloth ? .25 : .17)); fore.rotation.x = -(walk ? .35 + .25 * Math.max(0, sin(q)) * k : .18) - (held ? .25 : 0); });
  if (P.hero && act === 'stand') {
    P.legs.forEach(([leg],i) => { leg.rotation.z = i ? .14 : -.14; });
    P.arms.forEach(([arm],i) => { arm.rotation.z = i ? .32 : -.32; });
  }
  if (act === 'sit') { P.hip.position.y = .5; for (const [thigh, shin, foot] of P.legs) { thigh.rotation.x = -1.45; shin.rotation.x = 1.4; foot.rotation.x = .05; } P.arms.forEach(([upper, fore], i) => { upper.rotation.x = -.75; fore.rotation.x = -.8; }); }
  if (act === 'sleep') { P.hip.rotation.x = -Math.PI / 2; P.hip.position.y = .3; P.hip.position.z = .1; P.arms.forEach(([upper, fore], i) => { upper.rotation.set(-.35, 0, (i ? 1 : -1) * .12); fore.rotation.set(-1.1, 0, 0); }); }
  if (act === 'work') { const up = t < .6 ? Math.sin(t / .6 * Math.PI / 2) : 1 - ((t - .6) / .4) ** 2, [[ur, fr], [ul, fl]] = P.arms; ur.rotation.set(-.55 - 1.9 * up, 0, -.4); fr.rotation.x = -.55 - .5 * up; ul.rotation.set(-.7, 0, .12); fl.rotation.x = -.7; }
  if (act === 'down') { P.hip.rotation.x = -Math.PI / 2; P.hip.position.y = .17; P.hip.position.z = .3; P.arms.forEach(([upper, fore], i) => { upper.rotation.set(-.1, 0, (i ? 1 : -1) * (i ? 1.1 : 1.5)); fore.rotation.set(-.4, 0, 0); }); P.legs[0][0].rotation.x = -.35; P.legs[0][1].rotation.x = .6; }
  const blow = BLOWS[act]?.[t]; if (blow) fight(P, blow); if (P.arrow) P.arrow.visible = act === 'draw' && t < 2;
  for (const [g, i] of P.upright) g.rotation.set(-P.arms[i][0].rotation.x - P.arms[i][1].rotation.x + (act === 'swing' ? [-.35, -.5, .6, 1][t] : 0), 0, -P.arms[i][0].rotation.z);
  P.body.rotation.set(walk ? .06 : act === 'work' ? .22 - .2 * Math.sin(Math.min(1, t / .6) * Math.PI) : 0, walk ? sin(b) * .1 : 0, 0); if (blow) P.body.rotation.set(...P.lean, 0); P.head.rotation.set(act === 'sleep' ? -.05 : -.15, walk ? -sin(b) * .07 : 0, walk ? sin(b) * .02 : 0); if (blow) P.head.rotation.set(-.1 - P.lean[0] * .7, -P.lean[1] * .85, 0); if (P.tail) P.tail.rotation.x = walk ? .5 + sin(b * 2) * .12 : 0; if (P.wag) P.wag.rotation.y = walk ? sin(b) * .25 : .12; if (P.cloth) drape(P.cloth, b, walk);
}
/** Only the cloth is made for one person; everything else is shared. */
export const discard = P => { P.cloth?.sheet.dispose(); P.cloth?.hem.dispose(); };

/* ---- the studio: one small renderer for everybody ---- */
const TURN = { SW: -Math.PI / 4, SE: Math.PI / 4, NE: Math.PI * 3 / 4, NW: -Math.PI * 3 / 4 }, TILT = Math.PI / 6 * .88; let R, scene, cam, size = 0;
export function studio() {
  if (R !== undefined) return !!R; try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { R = null; console.warn('No WebGL: people are drawn as simple shapes.'); return false; }
  R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
  scene = new T.Scene(); const sun = new T.DirectionalLight(0xfff1d6, 2.5), rim = new T.DirectionalLight(0xbfe0ff, .55); sun.position.set(-3, 6, 4.2); sun.target.position.set(0, .9, 0); rim.position.set(4, 3, -3); sun.castShadow = true; sun.shadow.mapSize.set(768, 768); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.8, bottom: -1.8, near: .1, far: 20 }); scene.add(sun, sun.target, rim, new T.HemisphereLight(0xfff3df, 0x8d7a66, 1.75));
  cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 40); cam.position.set(0, Math.sin(TILT) * 12, Math.cos(TILT) * 12); cam.lookAt(0, 0, 0); return true;
}
/** Draws the model into g. dir: a facing, or any angle. box: { x, y, w, h } around the feet in map pixels, unit: map pixels per model unit, q: picture pixels per map pixel. */
export function photograph(g, P, dir, box, unit, q) {
  if (R.getContext().isContextLost()) return false; const k = q > 2 ? q : q * 2, W = Math.round(box.w * k), H = Math.round(box.h * k), S = Math.max(size, W, H); if (S > size) R.setSize(size = S, S, false);
  Object.assign(cam, { left: box.x / unit, right: (box.x + box.w) / unit, top: -box.y / unit, bottom: -(box.y + box.h) / unit }); cam.updateProjectionMatrix(); R.setViewport(0, 0, W, H); P.root.rotation.y = TURN[dir] ?? dir; scene.add(P.root); R.render(scene, cam); scene.remove(P.root); g.drawImage(R.domElement, 0, size - H, W, H, 0, 0, box.w * q, box.h * q); return true;
}
