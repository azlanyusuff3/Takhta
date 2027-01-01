// Written by tools/watak/ke-game.mjs from tools/watak/studio.html. Do not edit here.
import * as T from '../vendor/three-dunia.js';
const W = { stance: 11, fem: 1, wide: -0.14, arm: 0.84, leg: 0.88, pinggang: 0.1, scarf: 0, straps: 0 }; // wanita dewasa
const P = { scarf: 0, straps: 0, stance: 14 }; // orang kampung biasa
const K = { ...P, stance: 11, headS: 1.62, arm: 0.92, leg: 0.94, wide: -0.12, pouch: 0, polos: 1 }; // budak
const ORANG = {
  kau: { nama: "Kau (hero)" },
  teo: { nama: "Teo", ...P, h: 1.02, hair: "kusut", ears: "haiwan", tail: "kembang", weapon: "busur", sleeve: "balut", shin: "panjang", straps: 1, mata: "#4f7a3a", wide: -0.06, c: { Tunik: "#3f7f86", Lengan: "#e2d4b4", Seluar: "#6a5440", Kulit: "#dca27a", Rambut: "#a8662f", But: "#6b4630", Trim: "#3d5a4a", Logam: "#cda04e", Balut: "#d9c8a2" }, kain: "#f0d2b4" },
  nessa: { nama: "Nessa", ...W, h: 0.98, hair: "panjang", rambutY: 36, ears: "lancip", dress: -60, sleeve: "panjang", shin: "panjang", weapon: "tongkat", mata: "#7a5aa8", sash: 1, c: { Tunik: "#7d4a78", Lengan: "#a87aa4", Seluar: "#4a3a58", Kulit: "#f2cdb0", Rambut: "#dcdce8", But: "#5a3f4a", Trim: "#54305a", Logam: "#d8c084" }, kain: "#d8c9e0" },
  liora: { nama: "Liora", ...W, h: 0.98, hair: "licin", horns: "lengkung", tail: "nipis", dress: -58, sleeve: "panjang", shin: "panjang", pouch: 0, mata: "#b0483a", book: 1, vest: 1, c: { Tunik: "#5d6f8c", Lengan: "#e6dfd0", Seluar: "#3a3a4c", Kulit: "#ecc3a8", Rambut: "#6d4a8c", But: "#40323c", Trim: "#39445e", Logam: "#d4b066" }, tanduk: "#3c3038", ekor: "#4a2f44" },
  maelis: { nama: "Maelis", ...W, h: 1.06, wide: -0.04, hair: "panjang", rambutY: 44, horns: "naga", tail: "naga", scarf: 1, dress: -34, sleeve: "panjang", shin: "panjang", vest: 1, mata: "#c08a2c", c: { Tunik: "#3b7b78", Lengan: "#3b7b78", Seluar: "#4c4038", Kulit: "#d9a580", Rambut: "#eceaf0", Selendang: "#a83a30", But: "#5a3a2a", Trim: "#6b4630", Logam: "#dcb258" }, tanduk: "#eadfc4", ekor: "#9a4434" },
  rosa: { nama: "Rosa", ...W, h: 0.97, fat: 0.5, arm: 1.02, hair: "ekor", dress: -58, apron: 1, sleeve: "gulung", shin: "panjang", pouch: 0, c: { Tunik: "#2f7f7c", Lengan: "#2f7f7c", Seluar: "#4a4038", Kulit: "#a86f48", Rambut: "#33221e", But: "#5b3d2c", Trim: "#dcd0b0", Logam: "#cfa95c" } },
  mira: { nama: "Mira", ...W, h: 0.97, hair: "rapi", dress: -56, sleeve: "pendek", shin: "panjang", pouch: 1, mata: "#4a6a3c", c: { Tunik: "#b04a38", Lengan: "#f0e2c6", Seluar: "#4a3a34", Kulit: "#edbf98", Rambut: "#6a4026", But: "#5b3d2c", Trim: "#e6d2a4", Logam: "#dcb258" } },
  pip: { nama: "Pip", ...K, h: 0.74, hair: "kusut", ears: "pendek", sleeve: "gulung", shin: "kaki", mata: "#3f76a8", c: { Tunik: "#4a7fb5", Lengan: "#4a7fb5", Seluar: "#8a6a44", Kulit: "#f2c8a2", Rambut: "#e6c05c", But: "#7a5234", Trim: "#335a84" } },
  oswin: { nama: "Oswin", ...P, h: 0.97, stoop: 0.24, hair: "topi", hat: "jerami", beard: "pendek", misai: 1, wide: -0.1, arm: 0.86, leg: 0.86, sleeve: "gulung", shin: "panjang", braces: 1, pouch: 0, polos: 1, c: { Tunik: "#c69a4c", Lengan: "#c69a4c", Seluar: "#574a3c", Kulit: "#c08a60", Rambut: "#eeeae0", But: "#5f4430", Trim: "#6e4a2c" }, topi: "#dcbc72" },
  hilda: { nama: "Hilda", ...W, h: 0.8, headS: 1.5, fat: 0.55, wide: 0.06, arm: 1.1, hair: "tocangtepi", dress: -54, sleeve: "gulung", shin: "panjang", pouch: 1, mata: "#4f7a3a", sash: 1, c: { Tunik: "#4f7d4a", Lengan: "#e8dcc0", Seluar: "#4a4038", Kulit: "#f0bc98", Rambut: "#c9622e", But: "#5b3d2c", Trim: "#d8cda4", Logam: "#cfa95c" }, kain: "#c9d6a8" },
  borin: { nama: "Borin", ...P, h: 0.8, headS: 1.5, wide: 0.32, fat: 0.3, arm: 1.5, leg: 1.25, hair: "rapi", beard: "besar", misai: 2, kening: 0.55, sleeve: "gulung", shin: "panjang", apron: 1, dress: -26, pouch: 0, polos: 1, stance: 18, c: { Tunik: "#e6d8b8", Lengan: "#e6d8b8", Seluar: "#4c4440", Kulit: "#d99a72", Rambut: "#b64a24", But: "#4c382c", Trim: "#8a7a5c" }, kain: "#7d5234" },
  bront: { nama: "Bront", ...P, h: 0.82, headS: 1.48, wide: 0.24, fat: 0.25, arm: 1.3, leg: 1.15, hair: "topi", hat: "besi", beard: "panjang", misai: 1, kening: 0.5, sleeve: "panjang", shin: "panjang", dress: -38, straps: 1, pouch: 1, stance: 17, c: { Tunik: "#4b5468", Lengan: "#4b5468", Seluar: "#3a3836", Kulit: "#c98d66", Rambut: "#3c2a22", But: "#43342c", Trim: "#8a3a30", Logam: "#cfa050" } },
  edric: { nama: "Edric", ...P, h: 1.04, wide: -0.2, arm: 0.76, leg: 0.8, hair: "ekor", ears: "pendek", dress: -52, sleeve: "panjang", shin: "panjang", pouch: 0, book: 2, stance: 11, mata: "#5a6f9a", c: { Tunik: "#64509a", Lengan: "#8577b4", Seluar: "#3c3450", Kulit: "#ecc6a4", Rambut: "#8a96b4", But: "#4a3a34", Trim: "#d6c07a", Logam: "#dcc070" } },
  salma: { nama: "Salma", ...W, h: 0.97, fat: 0.62, arm: 1.08, hair: "topi", hat: "tudung", dress: -56, apron: 1, sleeve: "gulung", shin: "panjang", pouch: 1, c: { Tunik: "#b8623a", Lengan: "#e9d3a4", Seluar: "#5a4438", Kulit: "#99623f", Rambut: "#2c1e1c", But: "#5b3d2c", Trim: "#3f8078", Logam: "#dcb258" }, topi: "#3f8a80", kain: "#eddcae" },
  krik: { nama: "Krik (goblin)", ...P, h: 0.82, headS: 1.55, wide: -0.06, arm: 0.82, leg: 0.8, stoop: 0.2, hair: "botak", hat: "bulu", ears: "goblin", sleeve: "pendek", shin: "kaki", straps: 1, pouch: 1, weapon: "kayu", mata: "#d8a82c", polos: 1, c: { Tunik: "#7a5638", Lengan: "#5f4a34", Seluar: "#5a4c38", Kulit: "#86a850", Rambut: "#4a5a2c", But: "#5a4030", Trim: "#4a3424", Logam: "#b99048" }, topi: "#8a6540" },
  kok: { nama: "Kok (goblin)", ...P, h: 0.72, headS: 1.62, fat: 0.45, arm: 0.95, leg: 1, hair: "botak", hat: "hud", ears: "goblin", bentEar: 1, sleeve: "panjang", shin: "kaki", pouch: 1, weapon: "tiada", mata: "#c8702c", polos: 1, c: { Tunik: "#8a6a44", Lengan: "#8a6a44", Seluar: "#5a4c38", Kulit: "#9cba62", Rambut: "#4a5a2c", But: "#5a4030", Trim: "#5f4630", Logam: "#b99048" }, topi: "#75553a" },
  pengawal: { nama: "Pengawal", ...P, h: 1.1, wide: 0.16, arm: 1.2, leg: 1.08, hair: "topi", hat: "besi", misai: 2, sleeve: "panjang", shin: "panjang", bag: "perisai", straps: 1, stance: 17, c: { Tunik: "#55713f", Lengan: "#6f8a55", Seluar: "#4a4640", Kulit: "#d29a74", Rambut: "#3a2a22", But: "#54392a", Trim: "#394c2c" } },
  budak_lelaki: { nama: "Aman", ...K, h: 0.7, arm: 0.8, leg: 0.8, hair: "kerinting", sleeve: "pendek", shin: "kaki", c: { Tunik: "#d9a63e", Lengan: "#d9a63e", Seluar: "#6a5a48", Kulit: "#8f5d3c", Rambut: "#221a1a", But: "#8a5e3a", Trim: "#9a6a28" } },
  budak_perempuan: { nama: "Cempaka", ...K, fem: 1, h: 0.73, hair: "tocang", dress: -40, sleeve: "pendek", shin: "kaki", trouser: 0, apron: 1, mata: "#4f7a3a", c: { Tunik: "#5f8f58", Lengan: "#f0e4c8", Seluar: "#6a5a48", Kulit: "#f4c6a4", Rambut: "#c4552c", But: "#7a4c30", Trim: "#3f6a40" }, kain: "#f2e8cc" },
  budak_gemuk: { nama: "Tembam", ...K, h: 0.69, fat: 0.8, arm: 1.15, leg: 1.15, hair: "mangkuk", sleeve: "gulung", shin: "kaki", stripe: 1, braces: 1, c: { Tunik: "#c4604a", Lengan: "#c4604a", Seluar: "#5d6a86", Kulit: "#f4caa6", Rambut: "#d8b368", But: "#7a5234", Trim: "#4a3a30" }, kain: "#f2e6cc" },
  budak_kecil: { nama: "Melur", ...K, fem: 1, h: 0.57, headS: 1.85, hair: "sanggul2", dress: -44, sleeve: "gulung", shin: "kaki", trouser: 0, hold: "arnab", c: { Tunik: "#a98cc4", Lengan: "#a98cc4", Seluar: "#6a5a48", Kulit: "#f0c49e", Rambut: "#1f1a20", But: "#c0708a", Trim: "#f0e0ee" }, kain: "#f4ecdc" },
  remaja_lelaki: { nama: "Jebat", ...P, h: 0.95, headS: 1.28, wide: -0.14, arm: 0.76, leg: 0.78, hair: "gimbal", sleeve: "gulung", shin: "panjang", vest: 1, pouch: 1, c: { Tunik: "#e0d2b0", Lengan: "#e0d2b0", Seluar: "#4f5f78", Kulit: "#6d432c", Rambut: "#1e1716", But: "#5f4430", Trim: "#9a5a30" } },
  remaja_perempuan: { nama: "Suri", ...W, h: 0.92, headS: 1.3, wide: -0.04, arm: 1, leg: 1, hair: "mangkuk", sleeve: "gulung", shin: "panjang", bag: "bakul", pouch: 0, straps: 1, c: { Tunik: "#d9803a", Lengan: "#f0e2c6", Seluar: "#5a6a50", Kulit: "#e2ab80", Rambut: "#2a1f1e", But: "#6b4630", Trim: "#8a4a24" }, kain: "#8fae5c" },
  ibu_gemuk: { nama: "Mak Kembang", ...W, h: 0.97, fat: 1.05, wide: 0.02, arm: 1.3, leg: 1.1, hair: "sanggul", bunY: 101, dress: -54, apron: 1, sleeve: "gulung", shin: "panjang", pouch: 0, mata: "#4a7a9a", c: { Tunik: "#c9788a", Lengan: "#e9a8b0", Seluar: "#5a4a48", Kulit: "#f6cdb2", Rambut: "#dcb868", But: "#6b4a3a", Trim: "#f2e2d4" }, kain: "#fbf3e2" },
  bapa_gemuk: { nama: "Pak Tambun", ...P, h: 1.03, fat: 1.1, wide: 0.14, arm: 1.25, leg: 1.15, hair: "botak", beard: "pendek", misai: 2, sleeve: "panjang", shin: "panjang", vest: 1, pouch: 0, stance: 17, c: { Tunik: "#ecdfc2", Lengan: "#ecdfc2", Seluar: "#4a4450", Kulit: "#e6a984", Rambut: "#9a948e", But: "#4c382c", Trim: "#7c2f3c", Logam: "#dcb258" } },
  petani_kurus: { nama: "Lanjung", ...P, h: 1.1, wide: -0.18, arm: 0.72, leg: 0.74, hair: "topi", hat: "jerami", sleeve: "gulung", shin: "panjang", pouch: 0, polos: 1, misai: 1, c: { Tunik: "#7f9ab4", Lengan: "#7f9ab4", Seluar: "#6b5a44", Kulit: "#9a663f", Rambut: "#2a1e1a", But: "#5f4a36", Trim: "#5d7690" }, topi: "#cfae62" },
  penjahit_kurus: { nama: "Cik Renda", ...W, h: 1.03, wide: -0.24, arm: 0.7, leg: 0.76, hair: "sanggul", dress: -62, sleeve: "panjang", shin: "panjang", pouch: 0, sash: 1, c: { Tunik: "#7c9482", Lengan: "#7c9482", Seluar: "#4a4a48", Kulit: "#f0c8a8", Rambut: "#1f1a22", But: "#3c3034", Trim: "#4f6658" }, kain: "#ecc95c" },
  nenek: { nama: "Nek Siah", ...W, h: 0.85, headS: 1.34, stoop: 0.5, fat: 0.25, hair: "sanggul", bunY: 92, dress: -58, scarf: 1, sleeve: "panjang", shin: "panjang", pouch: 0, hold: "tongkat", c: { Tunik: "#7a5a72", Lengan: "#94748c", Seluar: "#4a4048", Kulit: "#dca884", Rambut: "#cfcdd2", But: "#4c3a34", Trim: "#5a4056", Selendang: "#b89a6a" } },
  datuk: { nama: "Tok Jenal", ...P, h: 0.91, headS: 1.28, stoop: 0.38, wide: -0.16, arm: 0.78, leg: 0.8, hair: "ubanTepi", hat: "leper", beard: "panjang", misai: 2, kening: 0.5, dress: -30, sleeve: "panjang", shin: "panjang", pouch: 0, hold: "tongkat", stance: 11, c: { Tunik: "#3f5c4a", Lengan: "#3f5c4a", Seluar: "#5a5048", Kulit: "#dba582", Rambut: "#f4f2ec", But: "#4c382c", Trim: "#2c4234" }, topi: "#77624a" },
  nelayan: { nama: "Pak Deris", ...P, h: 1.05, wide: 0.16, arm: 1.15, hair: "topi", hat: "bulu", beard: "pendek", misai: 1, sleeve: "gulung", shin: "panjang", apron: 1, dress: -12, pouch: 0, polos: 1, stance: 17, c: { Tunik: "#3f5878", Lengan: "#3f5878", Seluar: "#4a4640", Kulit: "#6f452e", Rambut: "#2a2220", But: "#4c4438", Trim: "#c8c0a8" }, topi: "#b0483a", kain: "#c9a64e" },
  ibu_bayi: { nama: "Kak Lan", ...W, h: 0.95, hair: "tocangtepi", dress: -58, sleeve: "panjang", shin: "panjang", pouch: 0, bag: "bayi", c: { Tunik: "#a8482f", Lengan: "#a8482f", Seluar: "#4a3a38", Kulit: "#f2cca4", Rambut: "#1d181c", But: "#4c3630", Trim: "#e2c07a" }, kain: "#8fb0a8" },
  pedagang: { nama: "Tuan Kassim", ...P, h: 0.94, fat: 0.85, wide: 0.06, arm: 1.05, hair: "topi", hat: "serban", beard: "pendek", misai: 2, dress: -52, sleeve: "panjang", shin: "panjang", bag: "galas", pouch: 1, c: { Tunik: "#dcaa3e", Lengan: "#dcaa3e", Seluar: "#6a3f34", Kulit: "#b47a50", Rambut: "#1f1918", But: "#5b3326", Trim: "#8a3f30", Logam: "#f0cc68" }, topi: "#3f6f9e" },
  pemuzik: { nama: "Seri Dewi", ...W, h: 1, hair: "kusut", hat: "bulujaya", sleeve: "panjang", shin: "panjang", dress: -18, bag: "lut", scarf: 1, pouch: 0, mata: "#3f7a6a", c: { Tunik: "#70436f", Lengan: "#d9c79a", Seluar: "#4a4058", Kulit: "#e9b791", Rambut: "#8a3f24", But: "#5b3326", Trim: "#dcb258", Selendang: "#3f8a80" }, topi: "#563659", kain: "#f0eada" },
};

export { ORANG };
const INK = true;
export const TALL = 205;
/** One person. skinMat, ink: shared materials; D: how fine (1 in the game, more for the hero). */
export function person(WHO, skinMat, ink, D = 1) {
const n = (v) => Math.max(3, Math.round(v * D)), LS = D > 1 ? 7 : 5, LR = D > 1 ? 6 : 4, meshes = [], want = { go: 0, run: 0, rate: 1 };
let fixed = null, hold = 1, armed = false;
const scene = new T.Group(), V = T.Vector3, PI = Math.PI, { sin, cos } = Math,
  R = { headS: 1.2, h: 1, fat: 0, wide: 0, arm: 1, leg: 1, stance: 19, stoop: 0, hair: "kusut", ears: "bulat", sleeve: "balut", shin: "balut", scarf: 1, straps: 1, pouch: 1, trouser: 1, ...ORANG[WHO] };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const looks = {
  Takhta: { Tunik: "#8a5f3c", Lengan: "#535a80", Seluar: "#57505c", Kulit: "#eab48c", Rambut: "#4a3833", Selendang: "#b5452f", But: "#744a30", Logam: "#d9a957", Trim: "#4e3526", Balut: "#eadcc2" },
  Hijau: { Tunik: "#1d7a66", Lengan: "#17604f", Seluar: "#3b4260", Kulit: "#e0a478", Rambut: "#5e3024", Selendang: "#e0aa4c", But: "#6b3d2c", Logam: "#e9b860", Trim: "#0f4440", Balut: "#d8c6a4" },
  Malam: { Tunik: "#2f3654", Lengan: "#8b2f3d", Seluar: "#2a2b38", Kulit: "#eab48c", Rambut: "#b9bccb", Selendang: "#7a3fa0", But: "#33303f", Logam: "#cfd6e6", Trim: "#1c2036", Balut: "#a7a9bd" },
};
const palette = {
  ...looks.Takhta,
  ...(R.c || {}),
  Permata: "#7fd0d8",
  Topi: R.topi || "#b98f4e",
  Ekor: R.ekor || "#6a3a48",
  Tanduk: R.tanduk || "#4a3a44",
  Kain: R.kain || "#e9dfc8",
  Mata: "#2b1a1c",
  Iris: R.mata || "#7a4a2c",
  Bibir: "#a8574a",
  Putih: "#fffaf0",
  Jahitan: "#b07a48",
  Besi: "#aab4c0",
};
const inkWidth = { value: 0.5 };
function group(p, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
const bones = [];
const inner = new Map();
// Sendi berputar pada (x,y,z); isi dalamnya kekal dalam koordinat badan asal.
function joint(p, ...xyz) {
  let j = group(p, ...xyz);
  return bone(group(j, ...xyz.map((a) => -a)));
}
function bone(o) {
  inner.set(o, bones.length);
  bones.push(o);
  return o;
}
const mix = (a, b, t) => a + (b - a) * t,
  ease = (a, b, x) => ((x = clamp((x - a) / (b - a), 0, 1)), x * x * (3 - 2 * x));
// Semua bentuk dikumpul dahulu, kemudian dicantum satu mesh bagi setiap bahan.
// skin(x,y,z) memulangkan [[tulang, berat], ...] supaya permukaan melentur di sendi.
const parts = [];
function add(p, g, k, skin) {
  let o = new T.Object3D();
  p.add(o);
  parts.push({ o, p, g, k, skin });
  return o;
}
function oval(p, k, x, y, z, w, h, d, tilt = 0) {
  let o = add(p, new T.SphereGeometry(1, n(k === "Rambut" ? 7 : 10), n(k === "Rambut" ? 5 : 7)), k);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.z = tilt;
  return o;
}
// Lengkung monoton: licin melalui setiap titik tanpa terlajak.
function curve(xs, ys) {
  let n = xs.length,
    h = [],
    s = [],
    m = [];
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i];
    s[i] = (ys[i + 1] - ys[i]) / h[i];
  }
  for (let i = 0; i < n; i++)
    m[i] =
      i === 0
        ? s[0]
        : i === n - 1
          ? s[n - 2]
          : s[i - 1] * s[i] <= 0
            ? 0
            : (3 * (h[i - 1] + h[i])) /
              ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]);
  return (x) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    let t = clamp((x - xs[i]) / h[i], 0, 1),
      a = t * t,
      b = a * t;
    return (
      (2 * b - 3 * a + 1) * ys[i] +
      (b - 2 * a + t) * h[i] * m[i] +
      (3 * a - 2 * b) * ys[i + 1] +
      (b - a) * h[i] * m[i + 1]
    );
  };
}
// Setiap baris profil ialah [tinggi, jejari lebar, jejari kedalaman, pusat X, pusat Z].
// dome: 1 = hujung atas bulat, 2 = bawah, 3 = kedua-duanya.
function loft(p, k, rows, fold = 0, skin, dome = 0) {
  const N = n(17);
  rows = rows.map(([y, w, d, x = 0, z = 0]) => [y, w, d, x, z]);
  if (rows[0][0] > rows[rows.length - 1][0]) rows.reverse();
  let fine = [];
  if (rows.length < 3) fine = rows.map((r, i) => [...r, i]);
  else {
    let xs = rows.map((r) => r[0]),
      f = [1, 2, 3, 4].map((c) => curve(xs, rows.map((r) => r[c])));
    for (let i = 0; i < rows.length - 1; i++) {
      let n = clamp(Math.ceil((xs[i + 1] - xs[i]) / (4.2 / D)), 1, D > 1 ? 4 : 3);
      for (let q = 0; q < n; q++) {
        let y = mix(xs[i], xs[i + 1], q / n);
        fine.push([y, ...f.map((c) => c(y)), i + q / n]);
      }
    }
    fine.push([...rows[rows.length - 1], rows.length - 1]);
  }
  let bulge = (r, sign) => {
    let out = [];
    for (let q = 1; q <= 3; q++) {
      let a = (q / 3) * PI * 0.497,
        c = cos(a);
      out.push([r[0] + sign * Math.min(r[1], r[2]) * 0.55 * sin(a), r[1] * c, r[2] * c, r[3], r[4], r[5]]);
    }
    return out;
  };
  if (dome & 1) fine.push(...bulge(fine[fine.length - 1], 1));
  if (dome & 2) fine.unshift(...bulge(fine[0], -1).reverse());
  let a = [],
    idx = [],
    last = rows.length - 1;
  const ring = ([y, w, d, x, z, i]) => {
    for (let j = 0; j < N; j++) {
      let t = (2 * PI * j) / N,
        f =
          1 +
          fold *
            (sin(7 * t + y * 0.17) + 0.52 * cos(11 * t - y * 0.25)) *
            sin((PI * i) / last);
      a.push(x + w * sin(t) * f, y, z + d * cos(t) * f);
    }
  };
  fine.forEach((r, i) => {
    ring(r);
    if (i)
      for (let j = 0; j < N; j++) {
        let u = (i - 1) * N + j,
          v = (i - 1) * N + ((j + 1) % N);
        idx.push(u, v, u + N, v, v + N, u + N);
      }
  });
  // Penutup guna bucu sendiri, jadi bayangnya tidak merosakkan dinding sisi.
  for (let [r, up] of [[fine[0], 0], [fine[fine.length - 1], 1]]) {
    let c = a.length / 3;
    ring(r);
    a.push(r[3], r[0], r[4]);
    for (let j = 0; j < N; j++) {
      let m = c + ((j + 1) % N);
      up ? idx.push(c + j, m, c + N) : idx.push(m, c + j, c + N);
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return add(p, g, k, skin);
}
function line(p, k, r, ...pts) {
  return add(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
      n(7),
      r,
      n(5),
    ),
    k,
  );
}
// Jari: tiub meruncing dengan hujung bulat.
function finger(p, r0, r1, skin, ...pts) {
  return tube(p, "Kulit", (t) => mix(r0, r1, t), skin, ...pts);
}
function tube(p, k, rad, skin, ...pts) {
  let path = new T.CatmullRomCurve3(pts.map((a) => new V(...a))),
    S = n(7),
    R = n(6),
    g = new T.TubeGeometry(path, S, 1, R),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let t = Math.floor(i / (R + 1)) / S,
      o = path.getPointAt(t),
      e = Math.max(0, (t - 0.86) / 0.14),
      w = rad(t) * Math.sqrt(Math.max(0.0004, 1 - e * e)),
      v = new V().fromBufferAttribute(a, i).sub(o).multiplyScalar(w).add(o);
    a.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return add(p, g, k, skin);
}
const root = group(scene),
  pelvis = joint(root, 0, 20, 0),
  skirt = joint(pelvis, 0, 27, 0),
  flaps = [-1, 1].map((s) => joint(skirt, 9 * s, 23, 2)),
  torso = joint(pelvis, 0, 20, 0),
  chest = joint(torso, 0, 44, 0),
  head = joint(chest, 0, 72, 0),
  hair = joint(head, 0, 94, 0),
  limbs = [],
  armOf = {};
bone(root);
// Berat kulit badan: pinggang -> dada -> sedikit ikut bahu.
const back = group(chest);
const body = (x, y) => {
    let c = ease(34, 54, y),
      a = 0.42 * ease(13, 21, Math.abs(x)) * ease(50, 60, y);
    return [
      [torso, (1 - c) * (1 - a)],
      [chest, c * (1 - a)],
      [armOf[x < 0 ? -1 : 1], a],
    ];
  },
  // Hadapan kain terbelah kiri/kanan dan ditolak oleh peha
  cloth = (x, y, z) => {
    let w = ease(24, 9, y) * ease(-9, 7, z),
      r = ease(-9, 9, x);
    return [[skirt, 1 - w], [flaps[0], w * (1 - r)], [flaps[1], w * r]];
  },
  neck = (x, y) => {
    let h = ease(70, 79, y);
    return [[chest, 1 - h], [head, h]];
  };
loft(torso, "Kulit", [
  [66, 7, 8, 0, -3],
  [72, 6, 7, 0, -3],
  [80, 6, 6, 0, -2],
], 0, neck);
loft(
  torso,
  "Tunik",
  [
    [26, 15, 12],
    [34, 16, 13],
    [41, 16, 13],
    [49, 18, 14, 0, -1],
    [55, 20, 15, 0, -2],
    [61, 21, 14, 0, -3],
    [66, 21, 11, 0, -4],
    [69, 16, 9, 0, -4],
    [72, 7, 7, 0, -3],
  ],
  0.026,
  body,
);
if (R.scarf) {
// Selendang: dua lilitan dan dua ekor di belakang
loft(chest, "Selendang", [
  [64.5, 11, 10.5, 0, -1.6],
  [66.5, 13.4, 12.8, 0, -1.4],
  [69.5, 13.6, 13, 0, -1.5],
  [71.5, 11.4, 11.4, 0, -1.8],
], 0.045);
loft(chest, "Selendang", [
  [69.5, 10.4, 10.6, 0, -1.8],
  [71.5, 12, 12.2, 0, -1.4],
  [74.5, 11.6, 11.8, 0, -1.2],
  [76.8, 9, 9.2, 0, -1.6],
], 0.05);
oval(chest, "Selendang", 5.5, 67.5, -13.8, 3.4, 3.6, 2.6, 0.3);
}
if (!R.scarf) {
  // kolar
  loft(chest, "Trim", [[67.5, 10.5, 9.5, 0, -3], [71, 8.4, 8.6, 0, -2.8], [74.5, 7.5, 8, 0, -2.6]]);
  for (let s of [-1, 1]) line(chest, "Trim", 1.1, [s * 6, 71, 4.6], [s * 3.4, 67, 8.2], [0, 60, 12.4]);
}
const tails = [];
for (let [x, len, w] of R.scarf ? [[4, 30, 3.9], [8, 23, 3.3]] : []) {
  let a = joint(chest, x, 67, -14),
    b = joint(a, x, 67 - len * 0.5, -14);
  tails.push({ a, b });
  loft(a, "Selendang", [
    [67, w * 0.55, 1, x, -14.4],
    [60, w * 0.85, 0.9, x, -15],
    [67 - len * 0.6, w, 0.8, x + 0.8, -15.4],
    [67 - len, w * 1.25, 0.6, x + 1.4, -15.2],
  ], 0.05, (X0, y) => {
    let t = ease(67 - len * 0.25, 67 - len * 0.75, y);
    return [[a, 1 - t], [b, t]];
  });
}
const gown = R.dress
  ? [[R.dress, 25.5 + (R.dress + 60) * -0.02, 23, 0, -1], [Math.min(-28, R.dress + 18), 24, 21, 0, -1], [-14, 23, 19.5, 0, -0.6], [6, 21.5, 17.5, 0, -0.4], [20, 18, 14.4], [27, 15.6, 12]]
  : [[4, 23, 16, 0, -1], [9, 22, 16, 0, -1], [20, 18, 14], [27, 15.6, 12]];
// Kain panjang ikut peha dan betis
const long = (x, y, z) => {
  if (!R.dress) return cloth(x, y, z);
  let t = ease(10, -16, y),
    k = ease(-20, -48, y),
    r = ease(-11, 11, x),
    [A, B] = limbs;
  return t < 1
    ? [[skirt, 1 - t], [A.leg, t * (1 - r)], [B.leg, t * r]]
    : [[A.leg, (1 - r) * (1 - k)], [A.knee, (1 - r) * k], [B.leg, r * (1 - k)], [B.knee, r * k]];
};
loft(skirt, "Tunik", gown, R.dress ? 0.045 : 0.035, long);
{
  let [y, w, d, x, z] = gown[0];
  loft(skirt, "Trim", [[y - 0.5, w + 0.9, d + 0.9, 0, z], [y + 2.6, w, d + 0.1, 0, z]], R.dress ? 0 : 0, long);
  if (!R.polos) loft(skirt, "Logam", [[y + 0.4, w + 1, d + 1, 0, z], [y + 1, w + 1, d + 1, 0, z]], 0, long);
}
loft(pelvis, "But", [
  [25, 16.9, 13.5],
  [26, 17, 13.7],
  [32, 16.5, 13.5],
  [33, 16.3, 13],
]);
for (let y of [26, 32])
  loft(pelvis, "Jahitan", [
    [y + 0.35, 17, 13.8],
    [y, 17, 13.8],
  ]);
for (let s of [-1, 1]) {
  line(
    pelvis,
    "Logam",
    0.77,
    [-5, 29, 14],
    [-4, 29 + s * 3.6, 14],
    [4, 29 + s * 3.6, 14],
    [5, 29, 14],
  );
}
line(pelvis, "Logam", 0.45, [-5, 29, 14.6], [1, 29, 14.8]);
// Panel depan (apron, jalur): sekeping kain tebal yang mengikut badan
const trunk = [[26, 15, 12, 0, 0], [34, 16, 13, 0, 0], [41, 16, 13, 0, 0], [49, 18, 14, 0, -1], [55, 20, 15, 0, -2], [61, 21, 14, 0, -3], [66, 21, 11, 0, -4]];
const skinOf = (rows) => {
  let xs = rows.map((r) => r[0]),
    f = [1, 2, 4].map((c) => curve(xs, rows.map((r) => r[c] || 0)));
  return (ang, y, o) => [(f[0](y) + o) * sin(ang), y, f[2](y) + (f[1](y) + o) * cos(ang)];
};
const upper = skinOf(trunk),
  lower = skinOf(gown);
function panel(k, a0, a1, y0, y1, off, skin, p, surf) {
  let n = 6,
    m = Math.max(3, Math.round(Math.abs(y1 - y0) / 7)),
    pos = [],
    idx = [],
    W = 2 * n + 2;
  for (let i = 0; i <= m; i++) {
    let y = mix(y0, y1, i / m),
      w = (a) => mix(a0[0], a0[1], i / m) * (1 - a) + mix(a1[0], a1[1], i / m) * a;
    for (let j = 0; j <= n; j++) pos.push(...surf(w(j / n), y, off + 0.9));
    for (let j = n; j >= 0; j--) pos.push(...surf(w(j / n), y, off - 0.4));
  }
  for (let i = 0; i < m; i++)
    for (let j = 0; j < W; j++) {
      let a = i * W + j,
        b = i * W + ((j + 1) % W);
      idx.push(a, a + W, b, b, a + W, b + W);
    }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return add(p, g, k, skin);
}
if (R.apron) {
  let end = Math.max(gown[0][0] + 7, -46);
  panel("Kain", [-0.62, -0.95], [0.62, 0.95], 60, 34, 0.6, body, torso, upper);
  panel("Kain", [-0.95, -0.85], [0.95, 0.85], 26.5, R.dress ? end : 7, 0.7, long, skirt, lower);
  if (!R.dress)
    for (let L of [0, 1]) {
      // apron kulit panjang di atas seluar
    }
  for (let s of [-1, 1]) line(chest, "Kain", 0.9, [s * 7, 60, 13], [s * 9, 66, 8], [s * 8, 70, 0]);
}
if (R.stripe) for (let q = 0; q < 5; q++) loft(torso, "Kain", [[36 + q * 6.2, ...upper(PI / 2, 36 + q * 6.2, 0.25).slice(0, 1), upper(0, 36 + q * 6.2, 0.25)[2]], [38.4 + q * 6.2, ...upper(PI / 2, 38.4 + q * 6.2, 0.25).slice(0, 1), upper(0, 38.4 + q * 6.2, 0.25)[2]]], 0, body);
if (R.braces) for (let s of [-1, 1]) panel("Trim", [s * 0.5 - 0.1, s * 0.42 - 0.1], [s * 0.5 + 0.1, s * 0.42 + 0.1], 66, 33, 0.5, body, torso, upper);
if (R.sash) panel("Kain", [-0.5, 0.75], [-0.1, 1.15], 66, 34, 0.5, body, torso, upper);
if (R.vest) for (let s of [-1, 1]) { let a = s > 0 ? [[0.34, 0.5], [1.75, 1.75]] : [[-1.75, -1.75], [-0.34, -0.5]]; panel("Trim", a[0], a[1], 65, 33, 0.5, body, torso, upper); }
// Tali kulit bersilang, mengikut lengkung badan
if (R.straps) {
  let R = [[26, 15, 12, 0], [34, 16, 13, 0], [41, 16, 13, 0], [49, 18, 14, -1], [55, 20, 15, -2], [61, 21, 14, -3], [66, 21, 11, -4]],
    xs = R.map((r) => r[0]),
    f = [1, 2, 3].map((c) => curve(xs, R.map((r) => r[c]))),
    at = (ang, y) => new V(f[0](y) * sin(ang) * 1.02, y, f[2](y) + f[1](y) * cos(ang) * 1.02);
  for (let [a0, a1] of [[0.95, -1.0], [PI - 0.95, PI + 1.0], [-0.95, 1.0]]) {
    let pts = [];
    for (let q = 0; q <= 14; q++) pts.push(at(mix(a0, a1, q / 14), mix(65, 34, q / 14)));
    let g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n(14), 1.05, 5);
    add(torso, g, "Trim", body);
  }
  // jahitan tengah ves
  for (let y of [60, 55.5, 51, 38]) oval(chest, "Logam", 0, y, at(0, y).z + 0.5, 0.85, 0.85, 0.6);
}
// Kantung di pinggang
for (let [x, z, w] of !R.pouch ? [] : [[-13, 10.5, 1], [14.5, 6.5, 0.85]]) {
  loft(pelvis, "But", [
    [17.5, 2.6 * w, 1.6, x, z],
    [18.6, 4 * w, 2.8, x, z],
    [22, 4.3 * w, 3.1, x, z],
    [25.5, 4 * w, 2.8, x, z],
    [26.4, 3 * w, 2, x, z],
  ]);
  loft(pelvis, "Trim", [
    [22.4, 4.5 * w, 3.35, x, z],
    [26, 4.25 * w, 3.1, x, z],
    [26.9, 2.8 * w, 2, x, z],
  ]);
  oval(pelvis, "Logam", x * 1.03, 22.6, z + 3.2, 0.75, 0.75, 0.5);
}
// Muka, rahang dan rambut berlapis
const eyes = [];
if (R.beard) {
  let big = { pendek: [[71.5, 2, 2.2, 0, 7.4], [74.4, 5.4, 5.4, 0, 5.8], [78, 7.9, 8, 0, 4], [81.4, 8.7, 8.2, 0, 2.6]], besar: [[54, 2.5, 1.8, 0, 14], [61, 8, 4.2, 0, 11.5], [70, 10.4, 6.6, 0, 8], [77, 9.6, 8.4, 0, 4.6], [81.6, 9, 8.4, 0, 2.7]], panjang: [[42, 1, 0.9, 0, 15.4], [54, 4.6, 2.8, 0, 14], [66, 6.6, 4.8, 0, 10], [76, 7.9, 7.8, 0, 5], [81.4, 8.7, 8.2, 0, 2.7]] }[R.beard];
  loft(head, "Rambut", big, 0.06, (x, y) => { let t = 0.7 * ease(72, 50, y); return [[head, 1 - t], [hair, t]]; });
}
loft(head, "Kulit", [
  [75.1, 1.1, 1.8, 0, 7],
  [75.7, 2.5, 4, 0, 6],
  [77.4, 4.8, 7.5, 0, 3.8],
  [80, 7.1, 9.9, 0, 1.6],
  [84, 8.9, 11.7, 0, -0.4],
  [87, 9, 12.2, 0, -0.5],
  [91, 8.8, 11, 0, -1],
  [94, 6, 7],
  [95, 2, 3],
]);
loft(head, "Kulit", [
  [81.4, 0.6, 0.7, 0, 11.1],
  [82, 1, 1.2, 0, 11.5],
  [82.9, 0.75, 1.15, 0, 11.5],
  [86.5, 0.4, 0.5, 0, 11],
], 0, null, 3);
line(head, "Bibir", 0.17, [-1.7, 79.55, 11.3], [0, 79.25, 11.72], [1.7, 79.55, 11.3]);
for (let s of [-1, 1]) {
  if (R.ears === "bulat") oval(head, "Kulit", s * 8.75, 83, 0, 1.46, 2.72, 1.32, -s * 0.26);
  else if (R.ears === "haiwan") {
    tube(head, "Rambut", (t) => mix(4.2, 0.5, t ** 1.4), null, [s * 5.5, 95, -2], [s * 8, 101, -2.5], [s * 10, 110, -3]);
    tube(head, "Kain", (t) => mix(2.3, 0.3, t), null, [s * 6.2, 97, 0.6], [s * 8.2, 102, 0.2], [s * 9.6, 107.5, -0.8]);
  } else {
    let n = R.ears === "goblin" ? 15 : R.ears === "pendek" ? 5 : 10;
    tube(head, "Kulit", (t) => mix(R.ears === "goblin" ? 3.4 : 2.5, 0.3, t ** 1.2), null, [s * 8, 82.6, 0.5], [s * (9 + n * 0.45), 84.5, -1.6], [s * (9 + n), R.bentEar && s > 0 ? 80 : 87 + n * 0.15, -4]);
  }
  if (R.horns === "lengkung") tube(head, "Tanduk", (t) => mix(2.5, 0.25, t), null, [s * 6.5, 95, 2], [s * 12, 101, 1], [s * 13.5, 108, -2], [s * 10, 113, -3]);
  if (R.horns === "naga") tube(head, "Tanduk", (t) => mix(2.5, 0.25, t), null, [s * 6.5, 95, 0], [s * 9.5, 103, -6], [s * 10.5, 108, -15], [s * 9, 109, -23]);
  if (R.misai) tube(head, "Rambut", (t) => 1.05 * (1 - t * 0.7), null, [0, 80.9, 12], [s * 2.6, 80.6, 11.3], [s * (4.4 + R.misai), 79.4 - R.misai * 0.6, 9.4]);
  let socket = group(head, s * 3.85, 83.9, 10.15);
  socket.rotation.y = s * 0.49;
  let eye = bone(group(socket)),
    gaze = bone(group(eye)),
    brow = bone(group(socket));
  eyes.push({ eye, gaze, brow });
  oval(eye, "Putih", 0, 0, 0, 2.05, 1.42, 0.5, s * 0.06);
  if (R.fem) line(eye, "Mata", 0.22, [1.5 * s, 1.2, 0.2], [2.5 * s, 1.15, -0.1], [3.1 * s, 1.75, -0.4]);
  oval(gaze, "Mata", 0, -0.05, 0.2, 1.17, 1.33, 0.4);
  oval(gaze, "Iris", 0, -0.2, 0.34, 0.95, 1.05, 0.36);
  oval(gaze, "Mata", 0, 0.05, 0.5, 0.52, 0.66, 0.26);
  oval(gaze, "Putih", -0.38, 0.5, 0.68, 0.33, 0.36, 0.12);
  oval(gaze, "Putih", 0.36, -0.55, 0.64, 0.17, 0.18, 0.08);
  line(
    eye,
    "Mata",
    0.3,
    [-1.95 * s, 0.62, 0.15],
    [-0.5 * s, 1.5, 0.36],
    [1.1 * s, 1.42, 0.3],
    [2.35 * s, 0.55, -0.15],
  );
  line(
    brow,
    "Rambut",
    R.kening || (R.fem ? 0.22 : 0.3),
    [-1.9 * s, 2.75, 0.5],
    [0.3 * s, 3.3, 0.42],
    [2.3 * s, 2.85, -0.2],
  );
}
if (R.hair !== "botak")
  loft(
  head,
  "Rambut",
  [
    [77, 6, 5, 0, -7],
    [81, 8.9, 7, 0, -7],
    [86, 10, 9, 0, -6],
    [90, 10.8, 14.5, 0, -1],
    [94, 10.4, 14],
    [97, 8.7, 11.7],
    [99.2, 5.6, 7.7],
    [100.3, 1.8, 2.6],
  ],
  0.035,
);
function lock(points, width) {
  let path = new T.CatmullRomCurve3(points.map((q) => new V(...q))),
    g = new T.TubeGeometry(path, LS, 1, LR),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let t = Math.floor(i / (LR + 1)) / LS,
      o = path.getPointAt(t),
      v = new V()
        .fromBufferAttribute(a, i)
        .sub(o)
        .multiplyScalar(
          width * (0.02 + Math.pow(1 - t, 0.8) * (0.9 + 0.9 * sin(t * PI))),
        );
    v.add(o);
    a.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  add(head, g, "Rambut", (x, y) => {
    let t = 0.9 * ease(98, 84, y);
    return [[head, 1 - t], [hair, t]];
  });
}
{
  let seed = 11 + WHO.length * 7 + WHO.charCodeAt(0);
  const rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647 - 0.5);
  const scalp = (phi, th, k) => [
    10.1 * k * sin(phi) * sin(th),
    88 + 11.6 * k * cos(phi),
    -1.6 + 13 * k * sin(phi) * cos(th),
  ];
  const H = R.hair,
    // [lebar helai, panjang, kusut, jarak dari kulit kepala, had tepi]
    [W0, LEN, MESS, OUT, SIDE] = { kusut: [1, 1, 1, 0.14, 2.3], rapi: [1.05, 0.9, 0.35, 0.06, 1.95], mangkuk: [1.35, 1.3, 0.12, 0.1, 2.0], gimbal: [0.75, 1.5, 0.9, 0.22, 2.75], licin: [1.15, 1.1, 0.25, 0.07, 2.35], topi: [1, 0.9, 0.5, 0.08, 2.15] }[{ sanggul: "licin", sanggul2: "licin", ekor: "licin", panjang: "licin", tocang: "licin", tocang1: "licin", tocangtepi: "licin" }[H] || H] || [0, 0, 0, 0, 0];
  if (W0)
    for (let [phi, n, len, w] of [
      [1.2, 20, 0.85, 1.75],
      [0.9, 19, 0.95, 1.8],
      [0.58, 15, 1.0, 1.8],
      [0.3, 10, 1.0, 1.7],
      [0.08, 6, 0.95, 1.6],
    ]) {
      if (H === "topi" && phi < 1) continue;
      for (let j = 0; j < n; j++) {
        let th = ((j + 0.5 * (phi > 1) + rnd() * 0.5 * MESS) / n) * 2 * PI,
          front = Math.max(0, cos(th));
        if (/besi|tudung|serban|hud/.test(R.hat) && front > 0.25) continue;
        let L = len * LEN * (1 + rnd() * 0.3 * MESS),
          brow = H === "mangkuk" ? 1.6 : 1.47 + 0.34 * rnd() * (0.4 + 0.6 * MESS) + 0.34 * Math.abs(sin(th)) - (R.dahi || 0),
          end = Math.min(phi + L, mix(SIDE + 0.25 * rnd() * MESS, brow, ease(0.15, 0.6, front))),
          sway = rnd() * 0.75 * MESS + (front > 0.5 ? 0.22 * (MESS > 0.3 ? 1 : 0) : 0);
        lock(
          [
            scalp(phi * 0.9, th, 0.9),
            scalp(mix(phi, end, 0.38), th + sway * 0.2, 1.03 + 0.08 * rnd() * MESS),
            scalp(mix(phi, end, 0.74), th + sway * 0.65, 1 + OUT * 0.75 + 0.1 * rnd() * MESS),
            scalp(end, th + sway, 1 + OUT + 0.24 * (rnd() + 0.5) * MESS * (front > 0.5 ? 0.5 : 1)),
          ],
          w * W0 * (1 + 0.25 * rnd() * MESS),
        );
      }
    }
  const swing = (x, y) => {
    let t = 0.9 * ease(88, 62, y);
    return [[head, 1 - t], [hair, t]];
  };
  if (H === "kerinting")
    for (let q = 0; q < 84; q++) {
      let phi = Math.acos(1 - 1.5 * ((q + 0.5) / 84)),
        th = q * 2.39996;
      if (phi > 1.25 && cos(th) > 0.05) continue;
      oval(head, "Rambut", ...scalp(phi, th, 1.06 + 0.07 * rnd()), 3.2 + rnd(), 3 + rnd() * 0.8, 3.2 + rnd());
    }
  if (H === "ubanTepi")
    for (let q = 0; q < 26; q++) {
      let th = 0.95 + (q / 25) * (2 * PI - 1.9);
      oval(head, "Rambut", ...scalp(1.5 + 0.25 * rnd(), th, 1.02), 2.1, 3.1, 2.1);
    }
  if (H === "panjang") loft(head, "Rambut", [[R.rambutY || 50, 4, 2, 0, -13], [58, 9.5, 4, 0, -13], [70, 10.6, 5.4, 0, -11], [80, 11.2, 7.4, 0, -7.6], [90, 11, 10, 0, -4.6], [96, 8, 8, 0, -3]], 0.07, swing);
  if (H === "ekor") {
    loft(head, "Trim", [[89, 3, 3, 0, -16.5], [91.5, 3, 3, 0, -16.2]]);
    tube(head, "Rambut", (t) => 4.4 * (0.55 + sin(PI * Math.min(1, t * 1.15)) * 0.7) * (1 - t * 0.35), swing, [0, 92, -13], [0, 91, -19], [0, 82, -22], [1, 68, -19.5], [1.5, 58, -20]);
  }
  if (H === "sanggul") oval(head, "Rambut", 0, R.bunY || 92, R.bunY > 96 ? -5 : -15.5, 5.6, 5.4, 5.2);
  if (H === "sanggul2") for (let s of [-1, 1]) oval(head, "Rambut", s * 9.6, 98, -3.5, 5, 5, 5);
  const braid = (x0, z0, x1, z1, y1) => {
    for (let q = 0; q < 9; q++) {
      let t = q / 8,
        y = mix(85, y1, t);
      oval(chestBraid, "Rambut", mix(x0, x1, t) + (q % 2 ? 0.7 : -0.7), y, mix(z0, z1, ease(0, 0.6, t)), 2.7 - t * 0.7, 3, 2.5 - t * 0.5);
    }
    oval(chestBraid, "Trim", x1, y1 - 3.4, z1, 1.7, 1.2, 1.7);
    oval(chestBraid, "Rambut", x1, y1 - 6, z1, 1.5, 2.6, 1.5);
  };
  const chestBraid = head;
  if (H === "tocang") for (let s of [-1, 1]) braid(s * 9.5, -2, s * 11.5, 4, 60);
  if (H === "tocang1") braid(0, -14.5, 0, -18, 44);
  if (H === "tocangtepi") braid(9, 0, 11, 7, 58);
}
// ---------- penutup kepala
{
  const scarfy = [[80, 9.6, 7.6, 0, -7], [86, 11.6, 11, 0, -5.4], [91, 12.5, 15, 0, -1.6], [96, 11.6, 14.4, 0, -1.4], [100.5, 7.6, 9.6, 0, -2], [102.2, 2, 3, 0, -2]],
    k = "Topi";
  if (R.hat === "jerami") {
    loft(head, k, [[92.6, 25, 24, 0, -1], [94.4, 24.6, 23.6, 0, -1], [95.8, 14, 16, 0, -1]], 0.012);
    loft(head, k, [[94, 12.8, 15.6, 0, -1], [100, 12, 14.4, 0, -1], [104.5, 9.6, 11.6, 0, -1], [106, 3, 4, 0, -1]]);
    loft(head, "Trim", [[95, 13.3, 16.1, 0, -1], [98, 12.8, 15.5, 0, -1]]);
  }
  if (R.hat === "leper") {
    loft(head, k, [[91.5, 11.8, 15, 0, -1], [95, 14, 17.6, 0, 0.4], [99, 12.6, 15.6, 0, -0.6], [101.6, 4, 6, 0, -1]], 0.012);
    loft(head, "Trim", [[90.6, 11, 7, 0, 10], [91.8, 11.2, 7.4, 0, 10], [93.6, 9, 4, 0, 9]]);
  }
  if (R.hat === "tudung" || R.hat === "hud") {
    loft(head, k, scarfy, 0.02);
    if (R.hat === "tudung") { oval(head, k, 0, 82, -15.5, 3.4, 2.8, 2.4); for (let s of [-1, 1]) tube(head, k, (t) => 1.9 * (1 - t * 0.3), null, [0, 82, -15.5], [s * 2, 77, -17], [s * 3.4, 71, -16.5]); }
    else { loft(head, k, [[70, 12, 10, 0, -5.5], [76, 12.6, 10, 0, -6.4], [84, 12.6, 11, 0, -6], [92, 11, 11, 0, -5]], 0.02); tube(head, k, (t) => mix(6, 0.5, t), null, [0, 97, -9], [0, 97, -18], [0, 91, -24]); }
  }
  if (R.hat === "bulu") loft(head, k, [[90, 11.4, 14.4, 0, -1.4], [94, 12.8, 15.8, 0, -1.2], [99, 11.4, 14, 0, -1.4], [103, 5, 7, 0, -1.6]], 0.03), loft(head, "Trim", [[89.4, 12, 15, 0, -1.4], [92.6, 13, 16.2, 0, -1.3]]);
  if (R.hat === "besi") loft(head, "Besi", [[90.5, 12.2, 15.2, 0, -1.4], [95, 12.3, 15.2, 0, -1.4], [100, 9, 11.4, 0, -1.4], [102.6, 2.5, 3.4, 0, -1.4]]), loft(head, "Logam", [[89.4, 12.6, 15.7, 0, -1.4], [92, 12.7, 15.8, 0, -1.4]]), tube(head, "Logam", () => 1, null, [0, 92, 14.6], [0, 99, 10], [0, 103, -1.4], [0, 99, -13], [0, 92, -17]);
  if (R.hat === "serban") {
    loft(head, k, [[90, 11.6, 14.6, 0, -1.4], [93, 14.4, 17.2, 0, -1.2], [97, 13.6, 16.4, 0, -1.4], [99, 10, 13, 0, -1.6]], 0.02);
    loft(head, k, [[95, 11, 13.4, 0, -1.4], [99, 12.4, 15, 0, -1.6], [103, 9.6, 12, 0, -1.8], [105.4, 3, 4, 0, -2]], 0.03);
    oval(head, "Logam", 0, 95.5, 16.4, 1.7, 2.1, 0.9);
  }
  if (R.hat === "bulujaya") {
    loft(head, k, [[92, 20, 21, 0, -1], [93.6, 20, 21, 0, -1], [95, 13, 15.6, 0, -1]], 0.03);
    loft(head, k, [[93, 12.4, 15.2, 0, -1], [99, 11, 13.6, 0, -1], [102.6, 8, 10, 0, -1], [103.6, 2, 3, 0, -1]]);
    loft(head, "Trim", [[94.4, 13, 15.8, 0, -1], [97, 12.4, 15.1, 0, -1]]);
    tube(head, "Kain", (t) => 2.6 * sin(PI * mix(0.12, 0.95, t)), null, [11, 96, -2], [15, 106, -7], [13, 114, -17], [8, 115, -25]);
  }
}
// ---------- ekor binatang, barang di belakang dan di tangan
const wag = [];
if (R.tail) {
  let pts = R.tail === "kembang" ? [[0, 17, -11], [0, 6, -22], [0, 2, -34], [0, 14, -45]] : R.tail === "naga" ? [[0, 18, -9], [0, -10, -24], [0, -42, -36], [0, -62, -56]] : [[0, 17, -10], [0, 0, -22], [0, -26, -30], [0, -36, -46]],
    a = joint(pelvis, ...pts[0]),
    b = joint(a, ...pts[1]),
    c = joint(b, ...pts[2]),
    z = (i) => pts[i][2];
  wag.push(a, b, c);
  let sk = (x, y, Z) => {
    let p = ease(z(0) - 3, z(1), Z), q = ease(z(1), z(2), Z);
    return [[a, 1 - p], [b, p * (1 - q)], [c, p * q]];
  };
  tube(a, R.tail === "naga" ? "Ekor" : R.tail === "kembang" ? "Rambut" : "Ekor", R.tail === "kembang" ? (t) => 2.4 + 5.6 * sin(PI * Math.min(1, t * 0.95)) : R.tail === "naga" ? (t) => mix(7.4, 0.9, t ** 0.8) : (t) => mix(2, 1.1, t), sk, ...pts);
  if (R.tail === "nipis") tube(c, "Ekor", (t) => 3 * sin(PI * mix(0.25, 1, t)), sk, [0, -34.5, -42], [0, -38, -50], [0, -39, -55]);
}
if (R.bag === "bakul") { loft(back, "But", [[30, 9, 6, 0, -19], [36, 11, 8, 0, -20], [56, 12.5, 9, 0, -21], [60, 13.4, 9.8, 0, -21]], 0.02); loft(back, "Kain", [[58, 11, 7.6, 0, -21], [63, 8, 5, 0, -21], [65, 2, 2, 0, -21]], 0.08); }
if (R.bag === "galas") { loft(back, "But", [[20, 13, 7, 0, -21], [26, 16, 9.5, 0, -22], [48, 16, 10, 0, -22], [60, 12, 8, 0, -20], [64, 5, 4, 0, -19]], 0.02); for (let y of [30, 46]) loft(back, "Trim", [[y, 16.6, 10.4, 0, -22], [y + 2.4, 16.6, 10.5, 0, -22]]); loft(back, "Kain", [[64, 3.6, 3.6, -14, -21], [66, 4, 4, -14, -21]]); tube(back, "Kain", () => 4, null, [-19, 66, -20], [0, 67, -20], [19, 66, -20]); }
if (R.bag === "perisai") { let o = add(back, new T.SphereGeometry(1, 16, 9), "But"); o.position.set(0, 48, -17); o.scale.set(19, 19, 4); o = add(back, new T.TorusGeometry(18.6, 1.6, 6, 20), "Besi"); o.position.set(0, 48, -17); oval(back, "Logam", 0, 48, -21, 4.6, 4.6, 2.4); }
if (R.bag === "bayi") { loft(back, "Kain", [[36, 5, 4, 0, -16], [41, 11, 8.5, 0, -18], [52, 12, 9, 0, -18.5], [58, 9, 7, 0, -17]], 0.05); oval(back, "Kulit", 0, 62.5, -19, 6, 6, 6); oval(back, "Rambut", 0, 64.4, -20.2, 6.1, 5.2, 5.8); panel("Kain", [-1.2, 0.7], [-0.8, 1.1], 65, 36, 0.6, body, torso, upper); }
if (R.bag === "lut") { let p = group(back, 0, 46, -17); p.rotation.z = 0.7; loft(p, "But", [[-22, 3, 2.5], [-16, 9.5, 5], [-7, 11, 5.6], [3, 7, 4.4], [9, 2.6, 2.4]]); tube(p, "Trim", () => 1.5, null, [0, 6, -1], [0, 22, -1], [0, 36, -1]); oval(p, "Logam", 0, 37, -1, 2.6, 2.6, 1.4); }
if (R.book) { let y = 15; loft(pelvis, R.book === 2 ? "Logam" : "Lengan", [[y, 3.4, 4.2, 17.5, 2], [y + 10, 3.4, 4.2, 17, 2]]); loft(pelvis, "Kain", [[y + 0.8, 3.7, 3.4, 17.5, 2], [y + 9.2, 3.7, 3.4, 17, 2]]); }

// Setiap lengan dan kaki satu permukaan bersambung yang melentur di sendi
for (let s of [-1, 1]) {
  const DX = (R.wide * 21 + R.fat * 5) * s,
    arm = joint(group(chest, DX), 21 * s, 63, -4),
    elbow = joint(arm, 32 * s, 36, -4),
    hand = joint(elbow, 45.5 * s, 8, 3.6),
    knuckle = joint(hand, 47.5 * s, -4, 5),
    tip = joint(knuckle, 47.5 * s, -9, 5),
    thumb = joint(hand, 46 * s, 2, 9),
    leg = joint(group(root, s * R.fat * 3), 11 * s, 6, 0),
    knee = joint(leg, 15 * s, -31, 0),
    foot = joint(knee, 19 * s, -82, -5);
  armOf[s] = arm;
  arm.userData.dx = DX;
  limbs.push({ s, arm, elbow, hand, knuckle, tip, thumb, leg, knee, foot });
  const two = (a, b, y0, y1) => (x, y) => {
    let w = ease(y0, y1, y);
    return [[a, 1 - w], [b, w]];
  };
  const sleeve = (x, y) => {
      let w = 0.55 * ease(20, 11, (x - DX) * s) * ease(56, 66, y);
      return [[arm, 1 - w], [chest, w]];
    },
    flesh = (x, y) => {
      let e = ease(45, 27, y),
        h = ease(11, 5, y);
      return [[arm, 1 - e], [elbow, e * (1 - h)], [hand, e * h]];
    },
    trouser = (x, y) => {
      let r = ease(-4, 10, y),
        k = ease(-20, -43, y);
      return [[root, r], [leg, (1 - r) * (1 - k)], [knee, (1 - r) * k]];
    },
    boot = two(knee, foot, -77, -89);
  function shape(p, k, rows, f, skin, dome) {
    loft(
      p,
      k,
      rows.map(([y, w, d, x, z]) => {
        let n = (p === arm || p === elbow ? 0.87 * R.arm : 1) * (p === leg ? 0.94 * R.leg : p === knee ? mix(1, R.leg, 0.6) : 1);
        return [y, w * n, d * n, x * s, z];
      }),
      f,
      skin,
      dome,
    );
  }
  shape(arm, "Kulit", [
    [56, 7, 7, 24, -4],
    [46, 7.3, 7.2, 27, -4],
    [39, 6.5, 6.4, 30.6, -4],
    [34.5, 6.4, 6.1, 33, -3.9],
    [29, 7, 6.3, 35.3, -2.8],
    [23, 6.2, 6.1, 38.6, -0.8],
    [14, 3.9, 4.3, 43.6, 2.2],
    [9, 3.5, 4.1, 45.4, 3.4],
    [5, 3.5, 4.9, 46.3, 4.4],
    [0, 3.3, 5.9, 47.1, 5],
    [-4, 2.7, 5.9, 47.6, 5.1],
    [-6, 1.9, 5.2, 47.6, 5.1],
  ], 0, flesh, 2);
  shape(
    arm,
    "Lengan",
    [
      [49, 9.4, 10, 26, -4],
      [54, 9, 10.1, 24.4, -4],
      [60, 8.5, 10, 21.8, -4],
      [64.3, 7, 8.8, 19.6, -4],
      [67, 4.7, 6.6, 17.6, -4],
      [68.3, 1.5, 2.5, 16.2, -4],
    ],
    0.03,
    sleeve,
  );
  if (R.sleeve === "balut" || R.sleeve === "pendek") {
  shape(arm, "Trim", [
    [48, 9.4, 10, 26, -4],
    [51, 9.5, 10.4, 26, -4],
  ]);
  shape(arm, "Logam", [
    [48, 9.6, 10.2, 26, -4],
    [48.65, 9.6, 10.2, 26, -4],
  ]);
  }
  if (R.sleeve === "balut") {
  shape(elbow, "But", [
    [11, 4.35, 5.3, 45, 3],
    [17, 5.55, 6.3, 42, 1],
    [23, 6.9, 6.9, 38.5, -1],
  ]);
  for (let [y, w, x, z] of [
    [11, 4.65, 45, 3],
    [21.8, 7.1, 39, -1],
  ])
    shape(elbow, "Logam", [
      [y, w, w + 0.5, x, z],
      [y + 1.2, w, w + 0.5, x - 0.45, z],
    ]);
  // Balutan lengan
  shape(arm, "Balut", [
    [45, 7.6, 7.5, 27.3, -4],
    [43.5, 8.5, 8.4, 28, -4],
    [41.2, 7.6, 7.5, 29.3, -4],
    [39.4, 8.3, 8.2, 30.3, -4],
    [37.2, 7.3, 7.2, 31.5, -4],
    [35.2, 8.1, 7.8, 32.6, -3.9],
    [33, 7.3, 7, 33.6, -3.6],
    [31, 7.9, 7.4, 34.5, -3.1],
    [29.3, 6.8, 6.2, 35.2, -2.8],
  ], 0.012, flesh);
  }
  if (R.sleeve === "panjang" || R.sleeve === "gulung") {
    let full = [[13.5, 5.4, 6, 43.9, 2.2], [20, 6.5, 6.7, 40.4, 0.2], [28, 7.7, 7.2, 35.8, -2.5], [34, 7.8, 7.5, 33.2, -3.8], [42, 8.4, 8.4, 29, -4], [50, 9.6, 10, 25.8, -4]];
    shape(arm, "Lengan", R.sleeve === "panjang" ? full : full.slice(3), 0.03, flesh);
    shape(arm, R.sleeve === "panjang" ? "Trim" : "Lengan", R.sleeve === "panjang" ? [[12.4, 6, 6.6, 44.3, 2.5], [15.4, 6.2, 6.8, 42.9, 1.7]] : [[33, 8.7, 8.3, 33.6, -3.7], [35, 9.2, 8.8, 32.7, -3.9], [37.4, 8.8, 8.6, 31.6, -4]], 0, flesh);
  }
  const bend = (x, y) => {
    let a = ease(-2, -6, y),
      b = ease(-7.2, -10.8, y);
    return [[hand, 1 - a], [knuckle, a * (1 - b)], [tip, a * b]];
  };
  for (let j = 0; j < 4; j++) {
    let z = 0.9 + 2.75 * j,
      y = -14.5 - [0, 1.8, 2.2, 1.2][j];
    finger(
      hand,
      1.55,
      1.12,
      bend,
      [47.5 * s, 0, z],
      [47.9 * s, -5, z],
      [47.5 * s, -9.5, z + 0.2],
      [46.6 * s, y, z + 0.3],
    );
  }
  finger(
    hand,
    1.9,
    1.25,
    (x, y) => {
      let w = ease(4, -1, y);
      return [[hand, 1 - w], [thumb, w]];
    },
    [46 * s, 4.5, 6.8],
    [45.4 * s, 0.5, 10],
    [44.8 * s, -3.5, 11.6],
    [44.4 * s, -7.5, 12],
  );
  if (R.trouser)
  shape(
    leg,
    "Seluar",
    [
      [9, 8.7, 10, 10, -1],
      [0, 11.1, 13, 11.4, 0],
      [-13, 10.7, 12.5, 13, 0],
      [-25, 9.5, 11.2, 14.2, 0],
      [-33, 9, 10.2, 15, -0.5],
      [-41, 8.8, 10.3, 16, -2.6],
      [-49, 9.1, 10.3, 17, -4.6],
      [-54, 10, 10.7, 18, -5],
      [-58, 9.4, 9.8, 18.3, -5],
      [-61, 7.4, 8, 18.5, -5],
    ].filter((q) => !(R.dress < -20) || q[0] < R.dress + 16),
    0.03,
    trouser,
  );
  if (R.shin === "balut") {
  // Balutan betis, but rendah
  shape(knee, "Balut", [
    [-57, 7.2, 7.6, 18.4, -5],
    ...Array.from({ length: 11 }, (_, i) => {
      let y = -58.5 - i * 2.1,
        r = mix(8, 6, ease(-60, -78, y)) + (i % 2 ? -0.35 : 0.4);
      return [y, r, r + 0.5, 18.5 + 0.06 * i, -5];
    }),
  ], 0.012);
  } else shape(knee, R.shin === "kaki" ? "Kulit" : "Seluar", [[-50, 7.6, 8.4, 17, -4.8], [-58, 7.5, 8.3, 18.4, -5], [-66, 7, 7.6, 18.8, -5], [-80, 5.6, 6.2, 19, -4.8]], R.shin === "kaki" ? 0 : 0.03);
  if (!R.trouser) shape(leg, "Kulit", [[4, 8, 9, 10.6, 0], [-14, 8.6, 9.6, 13, 0], [-31, 7.4, 8, 15, -0.5], [-44, 7, 8, 16.6, -3.5], [-54, 7.2, 8, 17.6, -4.8]], 0, trouser);
  shape(knee, "But", [
    [-75, 6.3, 7, 19, -5],
    [-78, 6.9, 7.7, 19.1, -4.8],
    [-83, 6.6, 7.8, 19.4, -4],
    [-87, 7.1, 10.6, 20.2, -1],
    [-91, 7.7, 14.9, 21.3, 3],
    [-94, 8.1, 16, 22, 4],
    [-96, 8.2, 16.1, 22, 4],
  ], 0, boot);
  shape(knee, "Trim", [
    [-74.3, 6.6, 7.3, 19, -5],
    [-75.4, 7.6, 8.4, 19, -5],
    [-77.4, 7.5, 8.3, 19.1, -4.9],
    [-78.4, 6.8, 7.6, 19.1, -4.8],
  ], 0, boot);
  for (let q = 0; q < 3; q++)
    line(foot, "Balut", 0.5,
      [(20.4 + q * 0.3 - 3.2) * s, -85.2 - q * 1.9, 8 + q * 2.6],
      [(20.4 + q * 0.3) * s, -84 - q * 1.9, 8.9 + q * 2.6],
      [(20.4 + q * 0.3 + 3.2) * s, -85.2 - q * 1.9, 8 + q * 2.6]);
  shape(foot, "Mata", [
    [-95, 8.4, 16.4, 22, 4],
    [-97.9, 8.4, 16.4, 22, 4],
  ]);
}
// Pedang: muncul di tangan kanan semasa menyerang
const swordGrip = joint(limbs[0].hand, -46.5, -7, 6);
if (!R.weapon || R.weapon === "pedang") {
  let blade = group(swordGrip, -46.5, -7, 6),
    flat = (k, rows) => loft(blade, k, rows);
  blade.rotation.x = PI / 2;
  flat("But", [[-9, 1.3, 1.3], [5, 1.3, 1.3]]);
  flat("Logam", [[-12, 1, 1], [-11, 2, 2], [-9.4, 1.2, 1.2]]);
  flat("Logam", [[5, 1.6, 6.6], [6, 2, 7.4], [7.2, 1.5, 6.4]]);
  flat("Besi", [[7, 0.85, 3], [40, 0.75, 2.7], [56, 0.6, 2.3], [63, 0.3, 1], [66, 0.06, 0.12]]);
}
if (R.weapon === "tongkat") {
  tube(swordGrip, "But", () => 1.5, null, [-47, 72, 6], [-47, 0, 7], [-47, -86, 6]);
  tube(swordGrip, "Logam", () => 1, null, [-47, 70, 6], [-52, 76, 6], [-52, 84, 6], [-46, 87, 6], [-42, 82, 6]);
  oval(swordGrip, "Permata", -47, 79.5, 6, 4.4, 4.8, 4.4);
}
if (R.weapon === "kayu") tube(swordGrip, "But", (t) => mix(1.4, 5, t ** 1.6), null, [-46.5, -7, -2], [-46.5, -7, 16], [-46.5, -7, 42]);
const bowGrip = joint(limbs[1].hand, 46.5, -7, 6);
if (R.weapon === "busur") {
  tube(bowGrip, "But", (t) => mix(0.5, 1.7, sin(PI * t)), null, [46.5, 8, 48], [46.5, -5, 30], [46.5, -9, 6], [46.5, -5, -18], [46.5, 8, -36]);
  line(bowGrip, "Kain", 0.25, [46.5, 8, 48], [46.5, 8 + (R.pull || 0), 6], [46.5, 8, -36]);
}
// Tongkat jalan dan barang yang sentiasa dipegang
if (R.hold === "tongkat") {
  let p = limbs[0].elbow;
  tube(p, "But", () => 1.25, null, [-46, 6, 12], [-47, -40, 13], [-47, -95, 12]);
  tube(p, "But", () => 1.7, null, [-46, 4, 4], [-46, 9, 9], [-46, 6, 14]);
}
if (R.hold === "arnab") { let p = limbs[1].hand; oval(p, "Kain", 46, -12, 8, 4, 5, 3.4); oval(p, "Kain", 46, -5.5, 9, 3.2, 3.2, 3); for (let q of [-1, 1]) oval(p, "Kain", 46 + q * 1.7, 0, 8.6, 1, 4, 0.9); }
if (R.hold === "bakul") { let p = limbs[1].elbow; loft(p, "But", [[-22, 8, 7, 49, 4], [-12, 10.5, 9, 49, 4], [-10, 10.9, 9.4, 49, 4]], 0.02); for (let q = 0; q < 6; q++) oval(p, "Selendang", 49 + 5 * cos(q), -9.5, 4 + 4.4 * sin(q), 2.9, 2.6, 2.9); line(p, "But", 0.9, [40, -11, 4], [44, 3, 4], [54, 3, 4], [58, -11, 4]); }
const TIP = new V(-46.5, -7, 6 + 65),
  MID = new V(-46.5, -7, 6 + 24);
head.parent.scale.setScalar(R.headS);
// Cantum: satu SkinnedMesh bagi setiap bahan, semuanya berkongsi satu rangka.
{
  scene.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(
      bones,
      bones.map((b) => b.matrixWorld.clone().invert()),
    ),
    bag = { all: { pos: [], nor: [], col: [], si: [], sw: [], idx: [] } },
    hue = {};
  for (let c in palette) hue[c] = new T.Color(palette[c]);
  for (let { o, p, g, k, skin } of parts) {
    while (!inner.has(p)) p = p.parent;
    g.applyMatrix4(o.matrixWorld);
    let b = bag.all,
      base = b.pos.length / 3,
      P = g.attributes.position,
      Nn = g.attributes.normal,
      solid = [[p, 1]],
      girth = [torso, chest, pelvis, skirt, ...flaps].includes(p) && !/Selendang/.test(k) ? 1 : 0,
      ink = !INK || /Mata|Iris|Putih|Bibir|Jahitan/.test(k)
        ? null
        : (bag.Garis ??= { pos: [], nor: [], si: [], sw: [], idx: [] }),
      inkBase = ink && ink.pos.length / 3;
    if (girth && (R.fat || R.wide || R.pinggang)) {
      for (let i = 0; i < P.count; i++) {
        let x = P.getX(i), y = P.getY(i), z = P.getZ(i),
          bump = ease(67, 42, y) * mix(1, ease(-75, 8, y), 0.55),
          w = 1 + R.wide * ease(20, 50, y) + 0.5 * R.wide * ease(50, 20, y) + R.fat * 0.62 * bump - (R.pinggang || 0) * ease(52, 36, y) * ease(16, 30, y),
          d = 1 + 0.5 * R.wide + R.fat * (z > 0 ? 0.95 : 0.4) * bump - 0.6 * (R.pinggang || 0) * ease(52, 36, y) * ease(16, 30, y);
        if (y > 64) w = mix(w, 1, ease(64, 71, y)), d = mix(d, 1, ease(64, 71, y));
        P.setXYZ(i, x * w, y, z * d);
      }
      g.computeVertexNormals();
      Nn = g.attributes.normal;
    }
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        w = skin ? skin(x, y, z) : solid;
      if (ink) {
        ink.pos.push(x, y, z);
        ink.nor.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i));
      }
      b.pos.push(x, y, z);
      b.col.push(hue[k].r, hue[k].g, hue[k].b);
      b.nor.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i));
      for (let q = 0; q < 4; q++) {
        b.si.push(w[q] ? inner.get(w[q][0]) : 0);
        b.sw.push(w[q] ? w[q][1] : 0);
        if (ink) {
          ink.si.push(b.si[b.si.length - 1]);
          ink.sw.push(b.sw[b.sw.length - 1]);
        }
      }
    }
    for (let i of g.index.array) {
      b.idx.push(base + i);
      if (ink) ink.idx.push(inkBase + i);
    }
    o.removeFromParent();
    g.dispose();
  }
  for (let [k, b] of Object.entries(bag)) {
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

// ---------- Gerakan ----------
const SOLE = 15.9, // tinggi buku lali dari lantai
  GROUND = -97.9,
  THIGH = 37,
  SHIN = Math.hypot(51, 5),
  SHIN0 = Math.atan2(-5, 51),
  TAU = 2 * PI;
// Condong tapak sepanjang kitaran: 0-1 memijak, 1-2 menghayun. Positif = tumit naik.
const pitchKey = (rows) => {
  let x = [],
    y = [];
  for (let d of [-2, 0, 2]) for (let [a, b] of rows) x.push(a + d), y.push(b);
  return curve(x, y);
};
const rollWalk = pitchKey([[0, -0.3], [0.2, 0], [0.55, 0.03], [0.8, 0.3], [1, 0.72], [1.18, 0.78], [1.6, 0.05], [1.88, -0.3]]),
  rollRun = pitchKey([[0, -0.1], [0.22, 0], [0.45, 0.06], [0.75, 0.42], [1, 0.92], [1.3, 1.25], [1.72, 0.3], [1.92, -0.08]]);
// Pegas teredam kritikal: permulaan dan perhentian tidak menyentak.
function spring(stiff, x = 0) {
  return {
    x,
    v: 0,
    to(goal, dt) {
      let e = Math.exp(-stiff * dt),
        d = this.x - goal,
        q = (this.v + stiff * d) * dt;
      this.v = (this.v - stiff * q) * e;
      this.x = goal + (d + q) * e;
      return this.x;
    },
  };
}
// ---------- Aksi sekali jalan ----------
const keys = (...rows) => curve(rows.map((r) => r[0]), rows.map((r) => r[1]));
const ACTS = {
  Serang: {
    dur: 0.85,
    env: keys([0, 0], [0.14, 1], [0.66, 1], [1, 0]),
    twist: keys([0, 0], [0.27, -0.62], [0.33, -0.6], [0.5, 0.62], [0.7, 0.55], [1, 0]),
    lean: keys([0, 0], [0.27, -0.1], [0.5, 0.3], [0.7, 0.26], [1, 0]),
    ax: keys([0, 0], [0.25, -2.75], [0.33, -2.7], [0.48, -0.95], [0.6, -0.35], [0.72, -0.3], [1, 0]),
    az: keys([0, 0], [0.25, -0.35], [0.33, -0.3], [0.5, 0.25], [0.72, 0.3], [1, 0]),
    el: keys([0, -0.2], [0.25, -1.25], [0.33, -1.15], [0.47, -0.12], [0.72, -0.25], [1, -0.2]),
    wr: keys([0, 0], [0.25, -0.5], [0.33, -0.5], [0.48, 0.55], [0.72, 0.5], [1, 0]),
    step: keys([0, 0], [0.2, -0.18], [0.3, -0.05], [0.47, 1], [0.72, 1], [1, 0]),
  },
  Lompat: {
    dur: 1.05,
    squat: keys([0, 0], [0.16, 1], [0.27, 0], [0.68, 0], [0.78, 0.85], [1, 0]),
    arms: keys([0, 0], [0.16, 0.75], [0.32, -1.5], [0.6, -1.0], [0.78, 0.25], [1, 0]),
  },
  Kena: {
    dur: 0.62,
    k: keys([0, 0], [0.16, 1], [0.38, 0.8], [1, 0]),
  },
};
let act = null;
let actK = 1;
const play = (name, k = 1, from = 0) => (act = { name, t: ACTS[name].dur * from }, actK = k);
[].concat().forEach((b) => (b.onclick = () => (play(b.textContent), mark(b.textContent))));
const moving = spring(6.5),
  running = spring(6),
  flow = [spring(13), spring(13), spring(11), spring(11)],
  q1 = new T.Quaternion(),
  q2 = new T.Quaternion(),
  X = new V(1, 0, 0),
  tmp = new V(),
  aim = new V(),
  track = new V(0, 86, 0);

let cycle = 0,
  blinkAt = 2.2,
  clock = 0;

function footPath(u, go, run, out) {
  let duty = mix(0.6, 0.33, run),
    S = mix(62, 104, run),
    planted = u < duty,
    t = planted ? u / duty : (u - duty) / (1 - duty),
    z,
    lift = 0;
  if (planted) z = S * (0.5 - t);
  else {
    // Sambungan Hermite: laju kaki sepadan semasa naik dan mendarat.
    let m = (-S * (1 - duty)) / duty,
      a = t * t,
      b = a * t;
    z = -S / 2 * (2 * b - 3 * a + 1) + m * (b - 2 * a + t) + S / 2 * (3 * a - 2 * b) + m * (b - a);
    let e = Math.pow(t, mix(1, 0.86, run));
    lift = mix(4, 27, run) * sin(PI * e) ** 2;
  }
  let k = planted ? t : 1 + t,
    roll = mix(rollWalk(k), rollRun(k), run) * go,
    c = 22.5 * ease(-0.12, 0.12, roll) - 6.5 * ease(0.12, -0.12, roll),
    flat = z * go - 5 + mix(0, 4, run) * go;
  out.roll = roll;
  // Tapak bergolek pada tumit/jari kaki, jadi titik pijakan tidak menggelongsor.
  out.z = flat + c * (1 - cos(roll)) + SOLE * sin(roll);
  out.y =
    GROUND +
    Math.max(SOLE * cos(roll) + 25.2 * sin(roll), SOLE * cos(roll) - 7 * sin(roll), 0) +
    lift * go;
}
const step = {};
function solveLeg(L, go, run, u) {
  let { s, leg, knee, foot } = L,
    hip = leg.parent,
    kn = knee.parent,
    an = foot.parent;
  footPath(u, go, run, step);
  step.z += L.ez || 0;
  step.y += L.ey || 0;
  step.roll += L.er || 0;
  let gx = s * mix(R.stance, Math.min(R.stance, mix(11.5, 14.5, run)), go) + s * (L.ex || 0) - root.position.x - 11 * s,
    gy = step.y - root.position.y - 6,
    gz = step.z - root.position.z,
    far = Math.hypot(gy, gz),
    lim = THIGH + SHIN - 1.2;
  // Had jangkauan lembut supaya lutut tidak 'mengunci' tiba-tiba
  if (far > lim) {
    let k = (lim + 1.1 * (1 - Math.exp((lim - far) / 1.1))) / far;
    gy *= k;
    gz *= k;
  }
  let ty = gy,
    tz = gz,
    side = L.side || 0;
  for (let i = 0; i < 4; i++) {
    let d = clamp(Math.hypot(ty, tz), 20, THIGH + SHIN - 0.02),
      f = Math.atan2(tz, -ty) + Math.acos(clamp((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d), -1, 1)),
      g = Math.atan2(d * sin(Math.atan2(tz, -ty)) - THIGH * sin(f), d * cos(Math.atan2(tz, -ty)) - THIGH * cos(f));
    hip.rotation.set(-f, 0, side);
    kn.rotation.x = f - g + SHIN0;
    tmp.set(4 * s, -51, -5).applyQuaternion(kn.quaternion).add(aim.set(4 * s, -37, 0)).applyQuaternion(hip.quaternion);
    ty += gy - tmp.y;
    tz += gz - tmp.z;
    side += (gx - tmp.x) / 88;
  }
  L.side = side;
  L.miss = Math.hypot(gy - tmp.y, gz - tmp.z);
  q1.copy(hip.quaternion).multiply(kn.quaternion).invert();
  an.quaternion.copy(q1).multiply(q2.setFromAxisAngle(X, step.roll));
}
// Pose tetap untuk gambar pertarungan: lengan [x, z, siku, pergelangan]

function pose1(f, w = 1) {
  for (let L of limbs) {
    let q = L.s < 0 ? f.R : f.L;
    if (!q) continue;
    let a = L.arm.parent.rotation, e = L.elbow.parent.rotation, h = L.hand.parent.rotation;
    a.set(mix(a.x, q[0], w), 0, mix(a.z, q[1], w));
    e.set(mix(e.x, q[2], w), 0, mix(e.z, q[4] || 0, w));
    h.x = mix(h.x, q[3] || 0, w);
    let c = f.open === L.s ? 0.3 : 1.35;
    L.knuckle.parent.rotation.z = -L.s * c;
    L.tip.parent.rotation.z = -L.s * c * 1.2;
  }
  if (f.head) head.parent.rotation.x += f.head * w;
  if (f.shut) for (let q of eyes) q.eye.scale.y = 0.1;
}
function animate(dt) {
  clock += dt;
  let A = null,
    n = 0,
    hurt = 0,
    squat = 0,
    air = 0,
    lunge = 0;
  if (act) {
    act.t += dt * actK;
    A = ACTS[act.name];
    n = act.t / A.dur;
    if (n >= 1) act = A = null;
  }
  let still = 1 - clamp(moving.x, 0, 1);
  if (fixed) squat = (fixed.squat || 0) * (0.3 + 0.7 * still), air = fixed.air || 0, hurt = fixed.hurt || 0;
  
  for (let L of limbs) L.ex = L.ey = L.ez = L.er = 0;
  if (fixed) {
    lunge = (fixed.step || 0) * still;
    for (let L of limbs) {
      L.ez = lunge * (L.s > 0 ? 25 : -15) + air * (L.s > 0 ? 9 : -12);
      L.ey = air * (36 + (L.s > 0 ? 17 : 10));
      L.er = (L.s > 0 ? 0 : 0.3 * lunge) + air * (L.s > 0 ? 0.25 : 0.75);
      if (L.s < 0 && lunge) L.ey += 25.2 * sin(0.3 * lunge) - SOLE * (1 - cos(0.3 * lunge));
    }
  }
  if (A === ACTS.Kena) hurt = A.k(n);
  if (A === ACTS.Lompat) {
    squat = A.squat(n);
    let q = clamp((n - 0.24) / 0.46, 0, 1);
    air = 4 * q * (1 - q);
    for (let L of limbs) {
      L.ey = air * (36 + (L.s > 0 ? 17 : 10));
      L.ez = air * (L.s > 0 ? 9 : -12);
      L.er = air * (L.s > 0 ? 0.25 : 0.75);
    }
  }
  if (A === ACTS.Serang) {
    lunge = A.step(n) * still;
    for (let L of limbs) {
      L.ez = lunge * (L.s > 0 ? 27 : -15);
      L.ey = L.s > 0 ? 7 * still * sin(PI * clamp((n - 0.27) / 0.2, 0, 1)) + 4 * still * sin(PI * clamp((n - 0.74) / 0.26, 0, 1)) : 0;
      L.er = L.s > 0 ? 0 : 0.3 * Math.max(0, lunge);
      if (L.er) L.ey += 25.2 * sin(L.er) - SOLE * (1 - cos(L.er));
    }
  }
  if (hurt)
    for (let L of limbs) {
      L.ez = hurt * still * (L.s > 0 ? 6 : -17);
      L.ex = hurt * 2;
    }
  let go = clamp(moving.to(want.go, dt), 0, 1),
    run = clamp(running.to(want.run, dt), 0, 1),
    rest = 1 - go,
    t = clock;
  cycle = (cycle + dt * want.rate) % 1;
  if (go < 0.002 && !want.go) cycle = 0.31;
  let a = TAU * cycle, // kaki +X mendarat pada 0
    breath = sin(t * 1.75),
    shift = sin(t * 0.62),
    swing = cos(a - 0.12),
    bob = mix(-0.85 * cos(2 * a - 0.5), -4.2 * cos(2 * (a - TAU * 0.185)), run);
  // Pinggul
  root.position.set(
    rest * 1.1 * shift + go * mix(2.1, 0.9, run) * sin(a + 0.25),
    -rest * 0.55 + go * (mix(-4.2, -9.5, run) + bob) - 17 * squat + 36 * air - 9 * Math.max(0, lunge) - 5 * hurt,
    9 * lunge - 9 * hurt,
  );
  const P = pelvis.parent.rotation,
    Tt = torso.parent.rotation,
    C = chest.parent.rotation,
    H = head.parent.rotation;
  P.y = -go * mix(0.1, 0.13, run) * swing;
  P.z = go * mix(0.035, 0.05, run) * sin(a + 0.25) + rest * 0.012 * shift;
  P.x = go * mix(0.015, 0.06, run);
  let lean = go * mix(0.035, 0.19, run) + 0.3 * squat - 0.26 * hurt + (A && A.lean ? A.lean(n) : 0) + R.stoop * 0.5 + (fixed?.lean || 0),
    twist = go * mix(0.15, 0.36, run) * swing + (A && A.twist ? A.twist(n) : 0) + 0.35 * hurt + (fixed?.twist || 0);
  Tt.set(lean + go * 0.015 * cos(2 * a), twist * 0.5 - P.y * 0.6, -P.z * 0.8);
  C.set(R.stoop * 0.5 + lean * 0.55 + rest * 0.011 * breath + go * 0.02 * cos(2 * a + 0.7), twist * 0.6, -P.z * 0.4 - rest * 0.008 * shift);
  let look = rest * (0.13 * sin(t * 0.47) + 0.07 * sin(t * 0.83 + 1));
  H.set(
    -(P.x + Tt.x + C.x) * 0.86 - 0.3 * hurt + rest * 0.014 * sin(t * 1.75 - 0.7),
    -(P.y + Tt.y + C.y) * 0.88 + look,
    rest * 0.018 * sin(t * 0.55 + 2),
  );
  chest.parent.scale.set(1 + rest * 0.004 * breath, 1, 1 + rest * 0.011 * breath);
  // Kain dan rambut mengekor badan dengan sedikit lewat
  let drift = flow[0].to(go * mix(0.025, 0.1, run) * (1 + 0.6 * sin(2 * a + 0.6)), dt),
    yawLag = flow[1].to(-P.y * 0.5 + rest * 0.01 * shift, dt);
  skirt.parent.rotation.set(drift - P.x, yawLag, -P.z * 0.7);
  hair.parent.rotation.set(
    flow[2].to(go * mix(0.02, 0.06, run) * (1 + sin(2 * a - 0.8)) + rest * 0.008 * sin(t * 1.3), dt),
    0,
    flow[3].to(go * 0.035 * sin(a - 0.6) + H.y * 0.06, dt),
  );
  tails.forEach(({ a: p, b: q }, i) => {
    let lift = go * mix(0.22, 0.95, run) + 0.5 * air + rest * 0.06,
      w = mix(1.3, 2 * TAU * 1.36, go * run);
    p.parent.rotation.set(
      lift + 0.09 * (0.3 + go) * sin(t * w + i) - lean,
      0,
      (0.05 + 0.12 * go) * sin(t * w * 0.5 + i * 1.7),
    );
    q.parent.rotation.set(lift * 0.35 + 0.2 * (0.25 + go) * sin(t * w + i - 1.2), 0, 0.12 * go * sin(t * w * 0.5 + i - 0.9));
  });
  wag.forEach((o, i) => o.parent.rotation.set(0.05 * sin(t * 1.3 - i) - go * 0.12 * (i === 0), (0.16 + 0.1 * go) * sin(t * mix(1.5, 6, go) - i * 0.8), 0));
  for (let L of limbs) {
    let { s, arm, elbow, hand, knuckle, tip, thumb, leg } = L,
      u = (cycle + (s < 0 ? 0.5 : 0)) % 1,
      c = (d) => cos(TAU * u - d); // +1 apabila kaki sebelah di depan
    solveLeg(L, go, run, u);
    let push = -leg.parent.rotation.x - 0.32;
    flaps[s < 0 ? 0 : 1].parent.rotation.x = -0.5 * (push + Math.sqrt(push * push + 0.03));
    arm.parent.rotation.set(
      go * (mix(0.36, 0.86, run) * c(0.05) + mix(0.02, 0.18, run)) - rest * (0.05 + 0.012 * breath),
      0,
      -s * (rest * (0.17 + 0.012 * breath) + go * mix(0.2, -0.1, run) - R.fat * 0.16),
    );
    elbow.parent.rotation.set(
      -rest * (0.17 + 0.015 * sin(t * 1.75 - 0.6)) - go * (mix(0.34, 1.52, run) - mix(0.17, 0.26, run) * c(0.45)),
      0,
      go * run * -s * 0.42,
    );
    hand.parent.rotation.set(go * mix(0.1, 0.08, run) * c(0.9), 0, s * 0.1);
    let curl = mix(0.22, mix(0.28, 1.32, run), go) + rest * 0.03 * breath;
    knuckle.parent.rotation.z = -s * curl;
    tip.parent.rotation.z = -s * curl * 1.25;
    thumb.parent.rotation.set(go * run * 0.45, 0, -s * (0.12 + go * run * 0.35));
    const arx = arm.parent.rotation,
      erx = elbow.parent.rotation;
    if (A === ACTS.Lompat) {
      let w = Math.min(1, 6 * n, 6 * (1 - n));
      arx.x = mix(arx.x, A.arms(n), w);
      arx.z = mix(arx.z, s * (0.1 + 0.45 * air), w);
      erx.x = mix(erx.x, -0.55, w);
    }
    if (hurt) {
      arx.x = mix(arx.x, s > 0 ? -0.9 : -0.35, hurt);
      arx.z = mix(arx.z, s * 0.35, hurt);
      erx.x = mix(erx.x, -1.25, hurt);
    }
    if (A === ACTS.Serang) {
      let w = A.env(n);
      if (s < 0) {
        arx.x = mix(arx.x, A.ax(n), w);
        arx.z = mix(arx.z, A.az(n), w);
        erx.x = mix(erx.x, A.el(n), w);
        erx.z *= 1 - w;
        hand.parent.rotation.x = mix(hand.parent.rotation.x, A.wr(n), w);
        knuckle.parent.rotation.z = mix(knuckle.parent.rotation.z, 1.35, w);
        tip.parent.rotation.z = mix(tip.parent.rotation.z, 1.6, w);
      } else {
        arx.x = mix(arx.x, -0.55 + 1.0 * clamp(A.step(n), 0, 1), w);
        arx.z = mix(arx.z, 0.3, w);
        erx.x = mix(erx.x, -0.95, w);
      }
    }
  }
  if (fixed) pose1(fixed, hold);
  let sw = armed ? 1 : A === ACTS.Serang ? ease(0, 0.12, n) * ease(1, 0.9, n) : 0;
  bowGrip.parent.scale.setScalar(armed ? 1 : 0.0001);
  swordGrip.parent.scale.setScalar(Math.max(0.0001, sw));
  // Kelipan dan pandangan
  if (t > blinkAt + 0.17) blinkAt = t + 1.9 + 3.2 * Math.random();
  let shut = t > blinkAt ? sin((PI * (t - blinkAt)) / 0.17) : 0;
  shut = Math.max(shut, hurt);
  if (fixed?.shut) shut = 1;
  for (let { eye, gaze, brow } of eyes) {
    eye.scale.y = Math.max(0.07, 1 - shut);
    eye.position.y = -0.3 * shut;
    brow.position.y = -0.14 * shut;
    gaze.position.x = clamp(look * 1.6, -0.3, 0.3);
  }
}

return { id: WHO, group: scene, tall: R.h, want, animate, play, head, hand: limbs[0].hand, grip: swordGrip, tip: TIP, mid: MID, limbs, root,
  get act() { return act; }, /** How far through its blow, 0 to 1, or -1. */ get beat() { return act ? act.t / ACTS[act.name].dur : -1; }, calm() { act = null; }, arm(v) { armed = v; }, get armed() { return armed; }, pose(p, w = 1) { fixed = p; hold = w; }, dispose() { for (let m of meshes) m.geometry.dispose();  }, meshes,
  /** How far one whole walk (two steps) carries, in the body's own units. */ reach: (run) => mix(62, 104, run) / mix(0.6, 0.33, run) };
}
const SWORD = {
  idle1: { R: [-0.85, -0.12, -0.7, 0.8], L: [0.15, 0.35, -0.8], twist: 0.12, lean: 0.06, step: 0.5, squat: 0.1 },
  guard: { R: [-1.15, 0.45, -1.25, -0.5], L: [-1.0, -0.35, -1.2], twist: 0.1, lean: 0.12, step: 0.6, squat: 0.38 },
  attack1: { act: "Serang", n: 0.29 }, attack2: { act: "Serang", n: 0.42 }, attack3: { act: "Serang", n: 0.5 }, attack4: { act: "Serang", n: 0.66 },
  skill1: { R: [-2.75, 0.15, -0.3, 0.2], L: [-2.5, -0.3, -0.7], twist: 0, lean: -0.08, step: 0.3, squat: 0 },
  skill2: { R: [0.5, -0.5, -0.8, -0.9], L: [-1.0, -0.2, -0.9], twist: -0.85, lean: 0.24, step: 0.9, squat: 0.75 },
  skill3: { act: "Serang", n: 0.52, more: { step: 1.5 } },
  skill4: { R: [-2.0, 0.5, -0.25, 0.3], L: [0.5, 0.4, -0.5], twist: 0.6, lean: 0.1, step: 1.1, squat: 0.15 },
  weak: { R: [-0.35, 0.05, -0.35, 0.9], L: [-0.55, -0.15, -1.3], lean: 0.42, step: 0.45, squat: 0.75, head: 0.18 },
  win1: { R: [-0.15, 0.1, -0.3, 0.5], L: [0.25, 0.55, -1.5], lean: -0.03 },
  win2: { R: [-2.9, -0.1, -0.15, 0], L: [-2.6, 0.3, -0.5], lean: -0.1, air: 0.22 },
};
const BOW = {
  idle1: { R: [-0.25, 0.05, -0.8, 0], L: [-0.75, 0.35, -0.5, 0], twist: -0.4, lean: 0.04, step: 0.45, squat: 0.08 },
  guard: { R: [-0.8, 0.35, -1.5, 0], L: [-1.0, -0.25, -1.15, 0], lean: 0.14, step: 0.5, squat: 0.42 },
  attack1: { R: [-1.2, 0.1, -1.1, 0], L: [-1.1, 0.6, -0.2, 0], twist: -0.6, step: 0.7, squat: 0.12 },
  attack2: { R: [-1.35, -0.75, -2.0, 0], L: [-1.5, 0.75, 0, 0], twist: -0.75, step: 0.8, squat: 0.15 },
  attack3: { R: [-1.3, -1.0, -1.0, 0], L: [-1.5, 0.75, 0, 0], twist: -0.75, step: 0.8, squat: 0.15 },
  skill2: { R: [-1.9, -0.75, -2.0, 0], L: [-2.2, 0.75, 0, 0], twist: -0.75, lean: -0.16, step: 0.8, squat: 0.25 },
  skill3: { R: [-1.7, -1.0, -0.9, 0], L: [-2.2, 0.75, 0, 0], twist: -0.75, lean: -0.16, step: 0.8, squat: 0.2 },
  weak: { R: [-0.5, 0.1, -1.1, 0], L: [-0.4, 0.05, -0.3, 0], lean: 0.42, step: 0.45, squat: 0.75, head: 0.18 },
  win1: { R: [0.25, -0.55, -1.5, 0], L: [-0.4, 0.15, -0.5, 0] },
  win2: { R: [-2.7, -0.3, -0.4, 0], L: [-2.8, 0.15, -0.1, 0], lean: -0.1, air: 0.22 },
};
BOW.skill1 = BOW.attack1; BOW.attack4 = BOW.attack3; BOW.skill4 = BOW.skill3;
const STAFF = {
  idle1: { R: [-0.65, -0.12, -0.55, 1.1], L: [-0.3, 0.1, -0.8], twist: -0.15, step: 0.25, lean: 0.02 },
  guard: { R: [-1.0, 0.45, -0.9, 1.5], L: [-1.0, -0.4, -1.0], lean: 0.08, step: 0.4, squat: 0.3 },
  attack1: { R: [-1.0, -0.2, -1.5, 1.0], L: [-0.6, 0.1, -1.0], twist: -0.5, step: 0.5, squat: 0.12 },
  attack2: { R: [-1.9, 0.0, -0.7, 1.2], L: [-0.5, 0.3, -0.6], twist: -0.1, step: 0.7 },
  attack3: { R: [-1.35, 0.15, -0.1, 0.5], L: [0.3, 0.4, -0.6], twist: 0.45, lean: 0.16, step: 1, squat: 0.15 },
  skill1: { R: [-1.0, 0.25, -1.0, 1.9], L: [-1.0, -0.25, -1.1], head: 0.15, shut: 1 },
  skill2: { R: [-1.3, 0.1, -0.9, 2.1], L: [-1.9, 0.2, -0.5], lean: -0.05, open: 1, shut: 1 },
  skill3: { R: [-2.6, 0, -0.2, 2.7], L: [-2.5, 0.35, -0.3], lean: -0.12, open: 1 },
  weak: { R: [-0.9, 0.05, -0.7, 1.3], L: [-0.5, -0.1, -1.2], lean: 0.36, squat: 0.6, head: 0.18 },
  win1: { R: [-0.65, -0.12, -0.55, 1.1], L: [-1.1, -0.2, -1.5], shut: 1 },
  win2: { R: [-2.3, -0.1, -0.3, 2.5], L: [-2.4, 0.3, -0.5], air: 0.14, lean: -0.05 },
};
STAFF.attack4 = STAFF.attack3; STAFF.skill4 = STAFF.skill3;
const GOB = {
  idle1: { R: [-0.45, -0.05, -0.9, 0], L: [-0.4, 0.1, -1.0], step: 0.5, squat: 0.3, lean: 0.14, twist: -0.2 },
  crouch: { R: [0.4, -0.3, -1.1, -0.5], L: [-0.9, 0, -1.0], squat: 1, lean: 0.35, step: 0.6, twist: -0.6 },
  stretch: { R: [-2.7, -0.2, -0.8, -0.3], L: [-1.2, 0.2, -0.6], step: 0.4, lean: -0.1, twist: -0.4 },
  air: { R: [-2.4, 0, -0.3, 0.1], L: [0.2, 0.5, -0.5], air: 0.5, lean: 0.15, twist: 0.1 },
  land: { R: [-0.7, 0.2, -0.15, 0.5], L: [0.4, 0.5, -0.6], squat: 0.7, step: 1, lean: 0.4, twist: 0.5 },
  lookBack: { R: [-0.6, 0.3, -1.5, 0], L: [-0.6, -0.3, -1.5], squat: 0.55, lean: 0.25, twist: 0.9, bare: 1 },
  sink: { R: [0.2, -0.5, -0.3, 0], L: [0.2, 0.5, -0.3], squat: 1, lean: 0.6, head: 0.3, shut: 1, bare: 1 },
};

export const POSE = { SWORD, BOW, STAFF, GOB };
