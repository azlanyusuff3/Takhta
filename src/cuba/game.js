// The rules of the 2D trial, without any screen. State is one plain object, so it can be saved as it is.
import { CHORES, FOES, GOALS, HEROES, PLACES, SCENES, SLOTS } from './data.js';

export const START = () => ({ v: 1, seed: Math.floor(Math.random() * 1e9), day: 1, slot: 2, at: 'seri', gold: 12, food: 3, potion: 1, name: 0, sword: 0, party: ['kau'], hp: { kau: HEROES.kau.hp }, flags: {}, seen: {}, scene: 'loceng', night: false, done: false });
export function rnd(s) { s.seed = (s.seed * 1103515245 + 12345) % 2147483648; return s.seed / 2147483648; }
export const flag = (s, f) => f[0] === '!' ? !s.flags[f.slice(1)] : !!s.flags[f];
export const fits = (s, when = []) => when.every(f => flag(s, f));
export const open = (s, place) => !PLACES[place].need || !!s.flags[PLACES[place].need];
export const maxHp = k => HEROES[k].hp;
export const goalOf = s => GOALS.find(([f]) => flag(s, f)) || null;
/** The story waiting at a place; in the village it waits with a person. */
export const waiting = (s, place) => Object.keys(SCENES).filter(k => SCENES[k].at === place && fits(s, SCENES[k].when) && !(k === 'nessa' && s.asked === s.day));
export const sceneOf = id => id.startsWith('chore:') ? CHORES[id.slice(6)] : SCENES[id];
export const arrive = (s, place) => waiting(s, place)[0] || (CHORES[place] ? 'chore:' + place : null);
export function can(s, c) { const n = c.need || {}; return ['gold', 'food', 'potion'].every(k => (n[k] || 0) <= s[k]) && (!n.flag || flag(s, n.flag)); }

/** Puts an effect into the world and says what changed, for the chips on screen. */
export function apply(s, e = {}) {
  const out = []; for (const k of ['gold', 'food', 'potion', 'name']) if (e[k]) { const was = s[k]; s[k] = k === 'name' ? s[k] + e[k] : Math.max(0, s[k] + e[k]); if (s[k] !== was) out.push([k, s[k] - was]); }
  for (const f of [e.flag || []].flat()) s.flags[f] = true;
  if (e.heal) for (const k of s.party) s.hp[k] = Math.min(maxHp(k), s.hp[k] + e.heal); if (e.hurt) s.hp.kau = Math.max(1, s.hp.kau - e.hurt); const hp = (e.heal || 0) - (e.hurt || 0); if (hp) out.push(['hp', hp]);
  if (e.join && !s.party.includes(e.join)) { s.party.push(e.join); s.hp[e.join] = maxHp(e.join); out.push(['join', e.join]); }
  if (e.lost) { const n = Math.floor(s.gold / 3); s.gold -= n; if (n) out.push(['gold', -n]); for (const k of s.party) s.hp[k] = Math.max(s.hp[k], Math.ceil(maxHp(k) / 2)); s.at = 'seri'; }
  if (e.time) s.late = (s.late || 0) + e.time; return out;
}
/** Takes a choice. Returns { say, chips, to, fight }. */
export function choose(s, id, i) {
  const S = sceneOf(id), c = S.choices[i]; if (!c || !can(s, c)) return null; if (id === 'nessa') s.asked = s.day;
  if (c.dice) { const win = rnd(s) < .5; return { say: win ? 'Dadu jatuh pada muka loceng. Mereka menjerit dan tolak syiling ke arah kau.' : 'Dadu goblin ada tujuh muka. Kau baru perasan.', chips: apply(s, { gold: win ? 7 : -4 }) }; }
  if (c.fight) return { say: c.say, chips: [], fight: { ...c.fight, eff: c.eff } };
  s.seen[id] = (s.seen[id] || 0) + 1; return { say: c.say, chips: [...apply(s, c.eff), ...apply(s, c.plus)], to: c.to };
}
/** One part of the day goes by. True when night has fallen. */
export function pass(s) { s.slot += 1 + (s.late || 0); delete s.late; return s.slot > 2; }
/** Which night scene comes, if any. */
export function nightScene(s) { const l = Object.keys(SCENES).filter(k => SCENES[k].night && !s.seen[k] && fits(s, SCENES[k].when)); return l.includes('m_goblin') ? 'm_goblin' : l.length ? l[Math.floor(rnd(s) * l.length)] : null; }
/** Sleep: eat, heal, a new morning. */
export function sleep(s) { const fed = s.food > 0; if (fed) s.food--; for (const k of s.party) s.hp[k] = fed ? Math.min(maxHp(k), s.hp[k] + 12) : Math.max(1, s.hp[k] - 3); s.day++; s.slot = 0; s.at = 'seri'; return fed; }
export const PRICE = { food: 2, potion: 7, sword: [16, 30] };
export function buy(s, k) { const p = k === 'sword' ? PRICE.sword[s.sword] : PRICE[k]; if (p === undefined || s.gold < p) return false; s.gold -= p; s[k]++; return true; }
export const part = s => SLOTS[Math.min(2, s.slot)];

// ---- fights: everybody in the party acts once, then the foes do what they announced
const live = l => l.filter(q => q.hp > 0);
export function begin(s, f) {
  const guest = f.ally && !s.party.includes(f.ally) ? f.ally : null; if (guest) { s.party.push(f.ally); s.hp[f.ally] = maxHp(f.ally); }
  const F = { win: f.win, lose: f.lose, guest, turn: 0, heroes: s.party.map(k => ({ k, hp: s.hp[k], max: maxHp(k), cd: {}, acted: false, guard: false })), foes: f.foes.map((k, i) => ({ k, id: i, hp: FOES[k].hp, max: FOES[k].hp, stun: 0, weak: 0, n: i })), aim: 0 };
  if (f.hurt) F.foes[0].hp -= f.hurt; for (const e of F.foes) if (FOES[e.k].boss) e.hp -= s.scar || 0;   // wounds from earlier tries stay
  for (const q of F.heroes) if (q.hp <= 0) q.hp = 1; plan(s, F); return F;
}
/** The foes show what they are about to do. */
function plan(s, F) { for (const e of live(F.foes)) { const H = FOES[e.k].hits, a = H[e.n % H.length], l = live(F.heroes); e.next = { ...a, n: Math.ceil(a.n * (e.weak > 0 ? .5 : 1)), who: a.all ? null : l[Math.floor(rnd(s) * l.length)]?.k }; } }
export const over = F => !live(F.foes).length ? 'win' : !live(F.heroes).length ? 'lose' : null;
export const actor = F => F.heroes.find(q => q.hp > 0 && !q.acted) || null;
export const power = (s, k, a) => a.dmg ? a.dmg + (k === 'kau' ? s.sword * 2 : 0) : 0;
/** The hero whose turn it is uses a skill, or drinks ('potion'). Returns what was seen: [{ id | k, n }]. */
export function act(s, F, skill, target = F.aim) {
  const q = actor(F); if (!q || over(F)) return null; const hits = [], A = HEROES[q.k].skills.find(a => a.k === skill);
  if (skill === 'potion') { if (s.potion < 1) return null; s.potion--; const w = live(F.heroes).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], n = Math.min(15, w.max - w.hp); w.hp += n; hits.push({ k: w.k, n: -n }); }
  else {
    if (!A || q.cd[skill] > 0) return null; if (A.guard) { q.guard = true; hits.push({ k: q.k, guard: true }); }
    if (A.heal) for (const w of live(F.heroes)) { const n = Math.min(w.k === q.k ? Math.ceil(A.heal / 2) : A.heal, w.max - w.hp); w.hp += n; hits.push({ k: w.k, n: -n }); }
    if (A.dmg) { let e = F.foes[target]; if (!e || e.hp <= 0) e = live(F.foes)[0]; for (const t of A.all ? live(F.foes) : [e]) { const n = power(s, q.k, A); t.hp = Math.max(0, t.hp - n); if (A.stun) t.stun = A.stun; if (A.weak) { t.weak = A.weak; t.next.n = Math.ceil(FOES[t.k].hits[t.n % FOES[t.k].hits.length].n / 2); } hits.push({ id: t.id, n, stun: !!A.stun }); } if (F.foes[F.aim]?.hp <= 0) F.aim = Math.max(0, F.foes.findIndex(t => t.hp > 0)); }
    if (A.cd) q.cd[skill] = A.cd + 1;
  }
  q.acted = true; return hits;
}
/** Foes strike one after another. Returns [{ id, hits }] in order. */
export function answer(s, F) {
  const out = []; for (const e of live(F.foes)) { if (!live(F.heroes).length) break; if (e.stun > 0) { e.stun--; out.push({ id: e.id, stun: true, hits: [] }); } else { const l = live(F.heroes), g = l.find(q => q.guard), hits = []; for (const q of e.next.all ? l : [g || l.find(q => q.k === e.next.who) || l[0]]) { const n = Math.ceil(e.next.n * (g ? .5 : 1)); q.hp = Math.max(0, q.hp - n); hits.push({ k: q.k, n }); } out.push({ id: e.id, hits }); e.n++; } if (e.weak > 0) e.weak--; }
  F.turn++; for (const q of F.heroes) { q.acted = false; q.guard = false; for (const k in q.cd) if (q.cd[k] > 0) q.cd[k]--; } if (!over(F)) plan(s, F); return out;
}
export function finish(s, F) { for (const q of F.heroes) s.hp[q.k] = Math.max(1, q.hp); const won = over(F) === 'win'; if (!won && F.foes.some(e => FOES[e.k].boss)) s.scar = Math.min(30, (s.scar || 0) + 8); if (F.guest && !won) { s.party = s.party.filter(k => k !== F.guest); delete s.hp[F.guest]; } return won ? F.win : F.lose; }
/** What became of it all, line by line. */
export function ending(s) {
  const f = s.flags, l = []; l.push(f.balai ? 'Balai siap dulu. Setiap petang ada orang datang, walaupun tak ada urusan.' : f.pagar ? 'Pagar siap dulu. Malam pertama, semua orang tidur nyenyak.' : 'Ladang siap dulu. Tak ada siapa lapar pada musim pertama.');
  l.push(f.panggil ? 'Loceng besar tergantung di tengah kampung. Tujuh kampung tahu bunyinya.' : f.pulang ? 'Loceng balik ke tangan goblin. Setiap senja mereka bunyikan sekali untuk kau.' : 'Loceng dah jadi paku dan periuk. Kadang-kadang periuk tu berdengung.');
  l.push(f.embun_kawan ? 'Junia sampai dengan sebelas orang dan sebuah baldi penuh air. "Kau bagi kami makan dulu."' : 'Orang Embun lalu di tepi jalan. Mereka tengok, tapi tak berhenti.');
  l.push(f.goblin ? 'Tiga goblin pasang khemah di hujung kampung dan minta jadi pengawal. Bayaran mereka: sup.' : f.musuh ? 'Ada kesan kaki kecil keliling pagar setiap pagi.' : f.kem ? 'Goblin jaga jarak. Tapi mereka angguk bila kau lalu.' : 'Di seberang sungai, gendang goblin masih berbunyi. Kau belum pernah tanya kenapa.');
  for (const k of s.party.slice(1)) l.push(k === 'teo' ? 'Teo pilih rumah paling dekat dengan sungai, dan paling jauh dari pokok.' : 'Nessa tanam herba merah depan khemah pertama.'); if (f.pip) l.push('Pip muncul dengan lencana guild terbalik di dada. "Aku ketua pengawal kau."'); return l;
}
export const rankOf = s => s.name >= 10 ? 'Penjaga Loceng' : s.name >= 5 ? 'Ketua yang dipercayai' : s.name >= 1 ? 'Ketua baru' : 'Ketua yang ditakuti';
