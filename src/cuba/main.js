// The 2D trial on screen: map, village, scenes and fights. The rules are in game.js, the pictures in stage.js.
import { loadArt, ready } from '../render/assets.js';
import { FIGHT, STAND } from '../render/figure.js';
import { STAGES } from '../render/model.js';
import { btn, h } from '../ui/dom.js';
import { icon } from '../ui/figureview.js';
import { FOES, HEROES, PLACES, SCENES } from './data.js';
import * as G from './game.js';
import { HOUSES, back, foe, paintMap, paintVillage, painting, person, prop, specOf, spotOf } from './stage.js';

const $ = id => document.getElementById(id), KEY = 'takhta.cuba', cv = $('stage'), g = cv.getContext('2d'), nap = ms => new Promise(r => setTimeout(r, ms));
let s = null, W = 0, H = 0, view = { k: 'title' }, still = null, F = null, busy = false, fly = [], token = null;
const NAME = { gold: ['coin', 'syiling'], food: ['bread', 'bekal'], potion: ['potion_red', 'ubat'], name: ['seal', 'nama baik'], hp: ['herb_red', 'nyawa'] };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on without saving */ } };
const saved = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o?.v === 1 && Array.isArray(o.party) && PLACES[o.at] && (!o.scene || G.sceneOf(o.scene)) ? o : null; } catch { return null; } };
const coin = () => h('img', { src: 'assets/ui/coin.webp', alt: '', width: 22, height: 22 }), pic = (k, n) => k === 'gold' ? coin() : icon(NAME[k][0], n);
const pick = (label, small, f, main, off) => h('button', { type: 'button', className: 'pick' + (main ? ' main' : ''), disabled: !!off, onclick: f }, h('span', {}, label), small && h('small', {}, small));
const panel = (cls, ...kids) => { $('panel').className = cls; $('panel').replaceChildren(...kids.filter(Boolean)); const b = $('panel').querySelector('.book'); if (b) b.scrollTop = 0; };
const wide = () => W > H * 1.15;

// ---------- the painting behind everything
function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; still = null; if (view.k !== 'title' && s) redo(); draw(); }
const redo = () => view.k === 'map' ? map() : view.k === 'village' ? village() : view.k === 'fight' ? aims() : 0;
/** Upright, the picture ends where the paper begins. */
const edge = () => { const b = $('panel').firstElementChild?.getBoundingClientRect(); return Math.round(b ? Math.min(H, Math.max(H * .3, H - b.height - 2)) : H * .58); };
/** The part of the screen that belongs to the picture. */
const frame = () => wide() ? [0, 0, view.k === 'fight' ? W : W * .56, H] : [0, 0, W, edge()];
function draw(now = performance.now()) {
  const d = cv.width / W, time = now / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high';
  if (view.k === 'title') { if (!painting.naturalWidth) return; const k = Math.max(cv.width / 1536, cv.height / 1024), w = 1536 * k, hh = 1024 * k; g.drawImage(painting, (cv.width - w) * (wide() ? .6 : .93), 0, w, hh); const f = g.createLinearGradient(0, 0, 0, cv.height); f.addColorStop(.3, '#0a2f3300'); f.addColorStop(.75, '#0a2f33e0'); g.fillStyle = f; g.fillRect(0, 0, cv.width, cv.height); return; }
  if (view.k === 'map' || view.k === 'village') {
    const full = view.k === 'map'; if (!still) still = full ? paintMap(cv.width, cv.height, k => G.open(s, k), s.flags.takhta) : paintVillage(cv.width, cv.height); g.drawImage(still, 0, 0); g.scale(d, d);
    if (full && token) { const u = Math.min(W, H) / 390; person(g, specOf('kau', s), token[0], token[1], .5 * u, { dir: token[2] || 'SE', frame: token[3] ?? STAND }); } if (!full) for (const p of view.folk) person(g, specOf(p.k, s), p.x, p.y, p.u, { dir: p.dir });
    dusk(); return;
  }
  const [x, y, w, hh] = frame(), b = back(view.back, Math.round(w * d), Math.round(hh * d)); g.fillStyle = '#0a2f33'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(b, x * d, y * d); g.scale(d, d); const u = Math.min(hh / 420, w / 400);
  if (view.k === 'fight') { for (const a of [...view.stand].sort((p, q) => p.y - q.y)) if (a.hero) { if (a.q.hp > 0) person(g, specOf(a.q.k, s), a.x, a.y, a.u, { dir: 'SE', frame: a.frame, dx: a.dx, flash: a.flash > now }); } else if (a.fade > 0) foe(g, a.q.k, a.x, a.y, a.u, time, { pose: a.pose, dx: a.dx, flash: a.flash > now, alpha: a.fade }); }
  else {
    const S = view.scene, cast = S.cast || [], foes = S.foes || [], n = cast.length, base = hh * (wide() ? .84 : .93), z = 1.75 * u; (S.props || []).forEach((k, i) => prop(g, k, w * (.72 + i * .13), base - 16 * u - i * 22 * u, 1.5 * u)); if (S.glow) { const f = g.createRadialGradient(w * .5, hh * .5, 0, w * .5, hh * .5, hh * .5); f.addColorStop(0, `rgba(255,214,110,${.4 + Math.sin(time * 1.6) * .12})`); f.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = f; g.fillRect(0, 0, w, hh); }
    foes.forEach((k, i) => foe(g, k, w * (foes.length > 1 ? .66 + i * .2 : .74), base - 26 * u + i * 20 * u, z * .95, time)); cast.forEach((k, i) => person(g, specOf(k, s), w * (n === 1 ? (foes.length || S.props ? .27 : .5) : n === 2 ? (foes.length ? .16 + i * .2 : .33 + i * .34) : .22 + i * .28), base - (i % 2) * 5 * u, z, { dir: n > 1 && i === n - 1 && !foes.length ? 'SW' : 'SE' }));
  }
  if (wide() && view.k !== 'fight') { const f = g.createLinearGradient(w - 60, 0, w, 0); f.addColorStop(0, '#0a2f3300'); f.addColorStop(1, '#0a2f33'); g.fillStyle = f; g.fillRect(w - 60, 0, 61, H); } else if (!wide()) { const f = g.createLinearGradient(0, hh - 50, 0, hh); f.addColorStop(0, '#0a2f3300'); f.addColorStop(1, '#0a2f33'); g.fillStyle = f; g.fillRect(0, hh - 50, W, 51); }
  fly = fly.filter(p => now < p.t + 900); for (const p of fly) { const k = (now - p.t) / 900; if (k < 0) continue; g.globalAlpha = Math.min(1, 2.4 - k * 2.4); g.font = `700 ${p.big ? 30 : 24}px "Alegreya",serif`; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2b1a14'; g.strokeText(p.text, p.x, p.y - k * 42); g.fillStyle = p.col; g.fillText(p.text, p.x, p.y - k * 42); g.globalAlpha = 1; }
}
const dusk = () => { const c = [null, '#ff9a3c1c', '#3a2a6a55'][Math.min(2, s.slot)]; if (c) { g.fillStyle = c; g.fillRect(0, 0, W, H); } };
let last = 0; const loop = now => { requestAnimationFrame(loop); if (document.hidden || view.k === 'title' || (view.k === 'map' || view.k === 'village') && !token?.[4] || now - last < 30) return; last = now; draw(now); };

// ---------- head line
function top() {
  $('top').hidden = false; $('top').replaceChildren(h('div', { className: 'when' }, h('b', {}, `Hari ${s.day}`), h('small', {}, G.part(s))), h('div', { className: 'purse' }, ['gold', 'food', 'potion', 'name'].map(k => h('span', { role: 'img', 'aria-label': `${s[k]} ${NAME[k][1]}` }, pic(k, 24), h('i', {}, s[k])))), h('button', { type: 'button', className: 'round', 'aria-label': 'Geng dan menu', onclick: crew }, '☰'));
}
const sheet = (...kids) => { $('sheet').hidden = false; $('sheet').replaceChildren(h('section', { className: 'book', role: 'dialog', 'aria-modal': 'true' }, kids)); $('sheet').querySelector('button')?.focus({ preventScroll: true }); }, shut = () => { $('sheet').hidden = true; $('sheet').replaceChildren(); };
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) shut(); }); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
const heading = t => h('div', { className: 'row' }, h('h1', {}, t), h('button', { type: 'button', className: 'x', 'aria-label': 'Tutup', onclick: shut }, '×'));
const life = (q, max) => h('div', { className: 'bar' }, h('i', { style: `transform:scaleX(${q / max})` }), h('span', {}, `${q}/${max}`));
function crew() { sheet(heading('Geng kau'), h('div', { className: 'team' }, s.party.map(k => h('div', { className: 'mate' }, HEROES[k].name, life(s.hp[k], G.maxHp(k))))), h('p', { className: 'soft', style: 'margin-top:12px' }, `Bekal ${s.food}: satu dimakan setiap malam. Ubat ${s.potion}. Pedang tahap ${s.sword + 1}. Nama baik ${s.name}: ${G.rankOf(s)}.`), h('div', { className: 'picks' }, pick('Ke skrin utama', '', () => { shut(); title(); }), pick('Buka TAKHTA versi biasa', '', () => { location.href = 'arkib/'; }))); }

// ---------- map
function map() {
  view = { k: 'map' }; still = null; s.scene = null; save(); top(); const here = spotOf(s.at, W, H), u = Math.min(W, H) / 390; token = [here[0] - 26 * u, here[1] + 30 * u];
  $('spots').replaceChildren(...Object.keys(PLACES).filter(k => G.open(s, k)).map(k => { const [x, y] = spotOf(k, W, H), hot = G.waiting(s, k).length > 0; return h('button', { type: 'button', className: 'spot' + (k === s.at ? ' here' : ''), style: `left:${x}px;top:${y}px`, 'aria-label': PLACES[k].name + (hot ? ', ada kejadian' : ''), onclick: () => ask(k) }, hot && h('em', { 'aria-hidden': 'true' }, '!'), h('span', {}, PLACES[k].name)); }));
  const goal = G.goalOf(s); panel('', h('button', { type: 'button', className: 'goal', onclick: () => ask(goal ? goal[2] : 'seri') }, h('img', { src: 'assets/ui/map.webp', alt: '', width: 34, height: 30, style: 'object-fit:contain' }), h('span', {}, h('small', {}, goal ? 'Seterusnya' : 'Cubaan tamat'), h('b', {}, goal ? goal[1] : 'Kau dah ada kampung sendiri')))); draw();
}
function ask(k) {
  if (busy) return; const P = PLACES[k], hot = G.waiting(s, k).length; if (k === 'seri' && s.at === 'seri') return village();
  sheet(heading(P.name), h('p', {}, P.about), h('p', { className: 'soft' }, hot ? 'Ada sesuatu sedang berlaku di sini.' : 'Tak ada kejadian besar, tapi sentiasa ada kerja.'), h('div', { className: 'picks' }, pick(k === s.at ? 'Tengok keliling' : k === 'seri' ? 'Balik ke Seri' : 'Pergi', k === 'seri' ? 'Percuma' : 'Guna satu bahagian hari', () => { shut(); go(k); }, true)));
}
async function go(k) {
  busy = true; const from = spotOf(s.at, W, H), to = spotOf(k, W, H), u = Math.min(W, H) / 390, t0 = performance.now(), far = k === s.at ? 0 : 900, dir = to[0] >= from[0] ? to[1] >= from[1] ? 'SE' : 'NE' : to[1] >= from[1] ? 'SW' : 'NW'; for (let n = 0; n < 1 && far; n = (performance.now() - t0) / far) { const q = n * n * (3 - 2 * n); token = [from[0] + (to[0] - from[0]) * q - 26 * u, from[1] + (to[1] - from[1]) * q + 30 * u, dir, Math.floor((performance.now() - t0) / 60) % 12, true]; await nap(16); }
  busy = false; token = null; s.at = k; if (k === 'seri') return village(); scene(G.arrive(s, k));
}

// ---------- village
const SHOPS = { shop: 'Kedai Mira', guild: 'Guild', inn: 'Rumah Rosa', smith: 'Bengkel Borin' };
function village() {
  const u = Math.min(W, H * .72) / 390; s.at = 's' && 'seri'; s.scene = null; save(); const w = G.waiting(s, 'seri'), seat = [[.43, .55], [.6, .6]], folk = w.map((id, i) => ({ id, k: SCENES[id].who, x: seat[i][0] * W, y: seat[i][1] * H, u: .95 * u, dir: i ? 'SW' : 'SE' })), more = ['oswin', 'pip'].map((k, i) => ({ k, x: [.51, .5][i] * W, y: [.36, .8][i] * H, u: .8 * u, dir: i ? 'NE' : 'SW' }));
  view = { k: 'village', folk: [...more, ...folk].sort((a, b) => a.y - b.y) }; still = null; token = null; top();
  $('spots').replaceChildren(...Object.keys(HOUSES).map(k => { const [, x, y] = HOUSES[k]; return h('button', { type: 'button', className: 'spot', style: `left:${x * W}px;top:${y * H - 22 * u}px;width:${120 * u}px;height:${110 * u}px`, onclick: () => house(k) }, h('span', {}, SHOPS[k])); }), ...folk.map(p => h('button', { type: 'button', className: 'spot who', style: `left:${p.x}px;top:${p.y - 48 * u}px`, 'aria-label': 'Cakap dengan ' + person1(p.k), onclick: () => scene(p.id) }, h('em', { 'aria-hidden': 'true' }, '!'), h('span', {}, person1(p.k)))));
  panel('', h('div', { style: 'width:100%;max-width:420px' }, pick('Keluar ke peta', s.slot > 2 ? '' : `${G.part(s)}, hari ${s.day}`, map, true))); draw();
}
const person1 = k => k === 'rosa2' ? 'Junia' : k[0].toUpperCase() + k.slice(1);
function house(k) {
  const again = () => { save(); top(); house(k); }, buy = (what, label, p) => pick(label, `${p} syiling`, () => { if (G.buy(s, what)) again(); }, false, s.gold < p);
  if (k === 'shop') return sheet(heading(SHOPS.shop), h('p', {}, '"Pegang boleh. Jatuh, bayar."'), h('p', { className: 'soft' }, `Syiling kau: ${s.gold}`), h('div', { className: 'picks' }, buy('food', 'Bekal sehari', G.PRICE.food), buy('potion', 'Ubat merah', G.PRICE.potion)));
  if (k === 'smith') { const p = G.PRICE.sword[s.sword]; return sheet(heading(SHOPS.smith), h('p', {}, p ? '"Pedang tu? Itu pemotong roti. Bagi aku tengok."' : '"Itu kerja terbaik aku. Jangan minta lagi baik."'), h('p', { className: 'soft' }, `Syiling kau: ${s.gold}. Pedang tahap ${s.sword + 1}.`), h('div', { className: 'picks' }, p && buy('sword', 'Kuatkan pedang (+2)', p))); }
  if (k === 'inn') return sheet(heading(SHOPS.inn), h('p', {}, '"Katil kosong. Sup panas. Soalan esok pagi."'), h('p', { className: 'soft' }, 'Tidur memulihkan geng dan guna 1 bekal.'), h('div', { className: 'picks' }, pick('Tidur sampai pagi', s.food ? '' : 'Tak ada bekal: kau akan lapar', () => { shut(); night(); }, true)));
  const goal = G.goalOf(s); sheet(heading(SHOPS.guild), h('p', {}, goal ? `Maelis pandang kau atas cermin mata. "${goal[1]}."` : '"Jadi, kau ketua sekarang," kata Maelis. "Bayar yuran lewat pun boleh."'), h('p', { className: 'soft' }, `Nama baik ${s.name}: ${G.rankOf(s)}. Upah kerja biasa: bersihkan Padang Slime, 9 syiling.`), h('div', { className: 'picks' }, pick('Pergi ke Padang Slime', 'Guna satu bahagian hari', () => { shut(); map(); go('padang'); }, true)));
}

// ---------- scenes
function scene(id) {
  const S = G.sceneOf(id); $('spots').replaceChildren(); token = null; view = { k: 'scene', scene: S, back: S.back }; s.scene = id; save(); top();
  panel('side', h('section', { className: 'book' }, h('h1', {}, S.title), S.text.map(p => h('p', {}, p)), h('div', { className: 'picks' }, S.choices.map((c, i) => pick(c.t, cost(c), () => took(id, i), false, !G.can(s, c)))))); draw();
}
const cost = c => { const n = c.need || {}, l = ['gold', 'food', 'potion'].filter(k => n[k]).map(k => `${n[k]} ${NAME[k][1]}`); if (n.flag) l.push({ jawab: 'Kau pernah bunyikan loceng', goblin: 'Janji dengan goblin', bungkus: 'Bungkusan Mira', herba: 'Herba dari Rimba Lama' }[n.flag]); return [c.fight && 'Lawan', l.length && 'Perlu: ' + l.join(', ')].filter(Boolean).join(' · '); };
const chip = ([k, n]) => k === 'join' ? h('span', { className: 'chip' }, icon('seal', 24), `${HEROES[n].name} ikut kau!`) : h('span', { className: 'chip' + (n < 0 ? ' bad' : '') }, pic(k, 24), `${n > 0 ? '+' : ''}${n} ${NAME[k][1]}`);
function took(id, i) {
  const r = G.choose(s, id, i); if (!r) return; if (r.fight) return r.say ? tell(id, r, () => war(r.fight)) : war(r.fight); if (r.to === 'akhir') { s.done = true; return end(); }
  save(); top(); if (!r.say) return after(id, r.to); tell(id, r, () => after(id, r.to));
}
function tell(id, r, next) { panel('side', h('section', { className: 'book' }, h('p', {}, r.say), r.chips.length > 0 && h('div', { className: 'chips' }, r.chips.map(chip)), h('div', { className: 'picks' }, pick('Teruskan', '', next, true)))); }
function after(id, to) { if (to) return scene(to); const S = G.sceneOf(id); if (view.night || S.night || id === 'm_halau') return morning(); if (id === 'loceng') { s.slot = 0; s.day = 2; return village(); } if (S.at === 'seri' && S.who) return village(); if (id === 'balik' && s.nightly) return morning(); if (G.pass(s)) return night(); id === 'balik' ? village() : map(); }
function night() { const m = G.nightScene(s); s.slot = 2; delete s.late; s.nightly = true; if (m) { s.seen[m] = 1; return scene(m); } morning(); }
function morning() { s.nightly = false; const fed = G.sleep(s); s.scene = null; save(); view = { k: 'scene', scene: { cast: s.party, back: 'desa' }, back: 'desa' }; $('spots').replaceChildren(); top(); panel('side', h('section', { className: 'book' }, h('h1', {}, `Hari ${s.day}`), h('p', {}, fed ? 'Kamu makan bekal dan tidur. Luka makin baik.' : 'Tak ada bekal. Perut kau berbunyi lebih kuat dari loceng.'), h('div', { className: 'picks' }, pick('Bangun', '', village, true)))); draw(); }
function end() {
  s.scene = null; s.at = 'seri'; save(); top(); view = { k: 'scene', scene: { cast: s.party, back: 'istana', props: ['camp'] }, back: 'istana' };
  panel('side', h('section', { className: 'book' }, h('h1', {}, 'Takhta pertama'), G.ending(s).map(l => h('p', {}, l)), h('p', { className: 'soft' }, `${G.rankOf(s)}. ${s.day} hari. Pilihan lain bawa orang lain ke kampung kau.`), h('div', { className: 'picks' }, pick('Main semula, pilih lain', '', fresh, true), pick('Terus jalan-jalan di peta', '', map)))); draw();
}

// ---------- fights
function war(f) {
  $('spots').replaceChildren(); F = G.begin(s, f); view = { k: 'fight', back: view.back, eff: f.eff, stand: [] }; hand(); view.stand = [...F.heroes.map(q => ({ hero: true, q, frame: STAND })), ...F.foes.map(q => ({ q, pose: 0, fade: q.hp > 0 ? 1 : 0 }))]; aims(); draw();
}
function aims() {
  const w = frame()[2], hh = edge(), n = F.foes.length, m = F.heroes.length, u = Math.min(hh / 520, w / 420), big = F.foes.some(e => FOES[e.k].boss); for (const a of view.stand) { const i = a.hero ? F.heroes.indexOf(a.q) : a.q.id; if (a.hero) Object.assign(a, { x: w * (wide() ? .3 : .2) + (i % 2) * 52 * u - (wide() ? 0 : 0), y: hh * (m === 1 ? .74 : .56 + i * (m === 2 ? .24 : .16)), u: 1.25 * u }); else Object.assign(a, { x: w * (wide() ? .66 : .76) - (i % 2) * (big ? -6 : 74) * u, y: hh * (n === 1 ? .7 : n === 2 ? .52 + i * .26 : .46 + i * .2), u: 1.2 * u }); a.dx = 0; }
  if (big) for (const a of view.stand) if (!a.hero) { const boss = FOES[a.q.k].boss, i = F.foes.filter(e => !FOES[e.k].boss).indexOf(a.q); Object.assign(a, boss ? { x: w * (wide() ? .78 : .75), y: hh * .72 } : { x: w * (.56 + i * .02), y: hh * (i ? .95 : .5) }); }
  if (wide()) { const z = hh / 300, small = F.foes.filter(e => !FOES[e.k].boss); for (const a of view.stand) { const i = a.hero ? F.heroes.indexOf(a.q) : small.indexOf(a.q); Object.assign(a, a.hero ? { x: w * (.4 - i * .11), y: hh * (.98 - i % 2 * .1), u: 1.2 * z } : i < 0 ? { x: w * .85, y: hh * .97, u: 1.05 * z } : { x: w * (.57 + i * .135), y: hh * (.98 - i % 2 * .1), u: 1.1 * z }); } }
  $('spots').replaceChildren(...F.foes.filter(e => e.hp > 0).map(e => { const a = view.stand.find(q => q.q === e), t = e.next, z = (FOES[e.k].boss ? 175 : 100) * a.u, stop = e.stun > 0; return h('button', { type: 'button', className: 'aim', style: `left:${a.x}px;top:${a.y + 8}px;width:${100 * a.u}px;height:${z}px`, 'aria-pressed': String(F.aim === e.id), 'aria-label': `${FOES[e.k].name}, ${e.hp} nyawa. ${stop ? 'Pening' : `Serang ${t.all ? 'semua' : HEROES[t.who]?.name} ${t.n}`}`, onclick: () => { F.aim = e.id; aims(); } }, h('span', { className: 'tag' }, h('u', { className: stop ? 'calm' : '' }, stop ? 'Pening' : `${t.name ? t.name + ' ' : ''}${t.n} → ${t.all ? 'semua' : HEROES[t.who]?.name}`), h('b', {}, (F.aim === e.id ? '▸ ' : '') + FOES[e.k].name), life(e.hp, e.max))); }));
}
function hand(line) {
  const q = G.actor(F), K = q && HEROES[q.k]; panel('war', h('div', { className: 'fight' }, h('div', { className: 'turn' }, line || (q ? `Giliran ${K.name.toLowerCase() === 'kau' ? 'kau' : K.name}. Tekan musuh untuk pilih sasaran` : 'Musuh menyerang')), h('div', { className: 'team' }, F.heroes.map(m => h('div', { className: `mate${m === q ? ' on' : m.hp <= 0 ? ' off' : m.acted ? ' done' : ''}` }, HEROES[m.k].name + (m.guard ? ' 🛡' : ''), life(m.hp, m.max)))),
    h('div', { className: 'skills' }, (K || HEROES.kau).skills.map(a => { const cd = q?.cd[a.k] || 0; return h('button', { type: 'button', className: 'skill', disabled: !q || cd > 0 || busy, onclick: () => strike(a) }, icon(a.icon, 38), a.name, h('small', {}, cd > 0 ? `${cd} pusingan` : a.dmg ? `${G.power(s, q?.k, a)}${a.all ? ' semua' : a.stun ? ' + pening' : a.weak ? ' + lemah' : ''}` : a.heal ? `+${a.heal}` : 'separuh sakit')); }), h('button', { type: 'button', className: 'skill', disabled: !q || !s.potion || busy, onclick: () => strike({ k: 'potion' }) }, icon('potion_red', 38), 'Ubat', h('small', {}, `${s.potion} lagi`)))));
}
const at = (k, id) => view.stand.find(a => k ? a.hero && a.q.k === k : !a.hero && a.q.id === id);
const pop = (a, text, col, big) => { a.flash = performance.now() + 130; fly.push({ x: a.x, y: a.y - 80 * a.u, text, col, big, t: performance.now() }); };
async function strike(a) {
  if (busy) return; const q = G.actor(F), me = at(q.k); busy = true; hand('…'); const n = a.pose ? STAGES[a.pose] : 0; for (let i = 0; i < n; i++) { me.frame = FIGHT[a.pose] + i; me.dx = a.pose === 'swing' ? Math.sin((i + 1) / n * 3) * 46 : 0; await nap(75); }
  const hits = G.act(s, F, a.k) || []; for (const t of hits) { const w = at(t.k, t.id); if (t.guard) pop(w, 'Lindung', '#bfe3ff'); else if (t.n < 0 || t.k) pop(w, `+${-t.n}`, '#9be88a'); else pop(w, `${t.n}${t.stun ? ' ✶' : ''}`, '#fff2b0', t.n > 8); } me.frame = STAND; me.dx = 0; top(); aims(); await fade(); await nap(340);
  if (!G.over(F) && !G.actor(F)) { hand('Musuh menyerang'); await nap(250); for (const r of G.answer(s, F)) { const e = at(null, r.id); if (r.stun) { pop(e, 'Pening', '#ddd'); await nap(420); continue; } e.pose = 1; await nap(260); e.pose = 2; e.dx = -34; for (const t of r.hits) pop(at(t.k), `-${t.n}`, '#ff9c8a', t.n > 6); await nap(300); e.pose = 0; e.dx = 0; } aims(); }
  busy = false; if (G.over(F)) return done(); hand();
}
async function fade() { const l = view.stand.filter(a => !a.hero && a.q.hp <= 0 && a.fade > 0); for (let i = 5; i >= 0 && l.length; i--) { for (const a of l) a.fade = i / 5; await nap(40); } }
async function done() { const won = G.over(F) === 'win'; $('spots').replaceChildren(); hand(won ? 'Menang!' : 'Kamu tewas…'); $('panel').querySelectorAll('button').forEach(b => { b.disabled = true; }); await nap(900); const to = G.finish(s, F); if (won) G.apply(s, view.eff); F = null; scene(to); }

// ---------- beginning
function fresh() { s = G.START(); s.slot = 2; scene('loceng'); }
function title() { const old = saved(); view = { k: 'title' }; $('top').hidden = true; $('spots').replaceChildren(); panel('', h('div', { className: 'titlebox' }, h('img', { className: 'logo', src: 'assets/ui/logo.webp', alt: 'TAKHTA', width: 720, height: 387 }), h('p', {}, 'Cubaan 2D: peta, babak dan pilihan. Tak perlu berjalan.'), old && pick('Sambung', `Hari ${old.day}`, () => { s = old; s.scene ? scene(s.scene) : s.done ? map() : s.at === 'seri' ? village() : map(); }, true), pick('Mula baru', '', fresh, !old))); draw(); }
const step = k => { const b = document.querySelector('#wait b'); if (b) b.style.transform = `scaleX(${k})`; };
await Promise.all([loadArt(step), ready(painting).catch(() => { }), Promise.race([document.fonts.load('700 16px "Alegreya"').catch(() => { }), nap(4000)])]); addEventListener('resize', size); size(); title(); $('wait').remove(); globalThis.started = true; requestAnimationFrame(loop);
globalThis.cuba = { get s() { return s; }, get F() { return F; }, set: o => { Object.assign(s, o); }, map, village, scene, war, get busy() { return busy; } };
