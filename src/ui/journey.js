// The story on screen: the goal of the moment, its cards, the journal, and the people met on the road. The rules are in src/sim/journey.js and finds.js.
import { STEPS } from '../data/journey.js';
import { LORE, LORE_GOLD } from '../data/wild.js';
import { SPRITES } from '../data/manifest.js';
import { sprite } from '../render/assets.js';
import { foundOnes, stepCount, stepNow } from '../sim/journey.js';
import { nextFind, wares } from '../sim/finds.js';
import { byKey } from '../sim/quests.js';
import { wearOf } from '../sim/person.js';
import { findOf } from '../world/finds.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { icon } from './figureview.js';
import { onMap, sights } from './map.js';
import { btn, h, refill } from './dom.js';
import { bust } from './talk.js';

export const findName = f => t('fd_' + f.kind, { a: t('fa_' + f.name) });
export const findSight = f => ({ key: 'find:' + f.id, name: findName(f), x: f.x, y: f.y, near: 3, wild: f });
const PICTURE = { prologue: 'pillar', arrive: 'inn', mira: 'shop', fight: 'icon/sword_worn', guild: 'guild', job: 'icon/badge_f', roam: 'crystal', friend: 'icon/stew', cave: 'cave_mouth', bell: 'chest_open', rank: 'icon/badge_e', land: 'camp' };
/** A picture the game already has, whole, inside a square. */
function picture(name, size) { const c = h('canvas', { width: size * 2, height: size * 2, 'aria-hidden': 'true' }), g = c.getContext('2d'), q = sprite(name, 2), k = Math.min(size * 2 / q.w, size * 2 / q.h); c.style.cssText = `width:${size}px;height:${size}px`; g.imageSmoothingQuality = 'high'; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, size - q.w * k / 2, size - q.h * k / 2, q.w * k, q.h * k); return c; }
/** Where to go for the step of the moment. Null when there is no one place. */
export function goalSight(sim) {
  const w = sim.world, s = stepNow(w); if (!s) return null; const all = sights(sim), at = onMap(sim), key = k => all.find(q => q.key === k);
  const person = who => { const p = byKey(w, who), a = p && w.actors[p.actor]; if (!a) return null; const r = sim.land.inside(a.x, a.y); return { key: 'person:' + who, name: p.name, x: r ? r.door[0] : a.x, y: r ? r.door[1] : a.y, near: 1.5, house: r || undefined }; };
  if (s.to === 'shop') return person('mira'); if (s.to === 'friend') return person('teo'); if (s.to === 'find') { const f = nextFind(w, at.x, at.y); return f && findSight(f); } if (s.to === 'job') { const q = Object.values(w.quests).find(q => q.taken[w.player.person] && q.x !== undefined && !q.over); return q ? { key: 'quest', x: q.x, y: q.y, near: 7 } : key('guild'); }
  if (s.to === 'cave') { const m = sim.land.mouths.find(m => m.key === 'dg0'); return m && { key: 'dg0', x: m.door[0], y: m.door[1], near: 1.5, cave: true }; } if (s.to === 'land') return all.find(q => q.key.startsWith('deed_')) || key('guild'); return key(s.to);
}
export function goalText(w) { const s = stepNow(w), c = s && stepCount(w); return s ? t('st_' + s.key) + (c ? ` (${c[0]}/${c[1]})` : '') : ''; }
const things = l => l.map(([k, n]) => t('it_' + k) + (n > 1 ? ' ×' + n : '')).join(', ');
export const lootText = r => t('gotThings', { k: [r.gold && t('coinsN', { n: r.gold }), r.things?.length && things(r.things)].filter(Boolean).join(', ') });
const words = text => text.split('\n').map(p => h('p', { className: 'tell' }, p));

/** A page of the story: what just happened, what it brought, and what comes next. */
export function openStory(ui, key) {
  const s = STEPS.find(q => q.key === key), w = ui.game.sim.world, next = stepNow(w), got = s && [s.gold && t('coinsN', { n: s.gold }), s.gives && things(Object.entries(s.gives))].filter(Boolean).join(', ');
  return ui.open(() => [ui.head(t(key === 'land' ? 'chapterEnd' : 'st_' + key)), h('div', { className: 'tale1' }, h('span', { className: 'wash' }, picture(SPRITES[PICTURE[key]] || PICTURE[key].startsWith('icon/') ? PICTURE[key] : 'pillar', 96)), h('div', {}, words(t(`st_${key}_e`)))),
    got && h('p', { className: 'gain' }, t('gains', { k: got })), h('section', { className: 'notice noticebody goalbox' }, h('small', {}, t('nextGoal')), h('b', {}, next ? t('st_' + next.key) : t('freeGoal')), next && h('span', {}, t(`st_${next.key}_d`))), h('div', { className: 'bagpage' }, btn(t('walkOn'), () => ui.back(), 'main'))], { kind: 'sheet story' });
}
export function openLore(ui, n, all) { return ui.open(() => [ui.head(t('loreTitle')), h('div', { className: 'tale1' }, h('span', { className: 'wash' }, picture('pillar', 96)), h('div', {}, words(t('lore_' + n)), h('small', { className: 'meta' }, `${n + 1}/${LORE}`))), all && h('p', { className: 'gain' }, t('loreAll', { n: LORE_GOLD })), h('div', { className: 'bagpage' }, btn(t('walkOn'), () => ui.back(), 'main'))], { kind: 'sheet story' }); }

export function openJournal(ui) {
  const g = ui.game, w = g.sim.world, me = w.people[w.player.person], n = w.journey.n, now = stepNow(w), sight = goalSight(g.sim), places = Object.keys(w.finds).filter(id => w.finds[id].seen !== undefined || w.finds[id].heard !== undefined).map(id => findOf(w.seed, id)).filter(Boolean), at = onMap(g.sim); places.sort((p, q) => Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(q.x - at.x, q.y - at.y));
  return ui.open(() => [ui.head(t('journal')), h('div', { className: 'bagpage journal' }, h('h3', {}, t('chapter')),
    h('section', { className: 'notice noticebody goalbox' }, h('small', {}, t(now ? 'nextGoal' : 'chapterEnd')), h('b', {}, now ? goalText(w) : t('freeGoal')), now && h('span', {}, t(`st_${now.key}_d`)), now && sight && h('div', { className: 'two' }, btn(t('walkThere'), () => { ui.back(); g.travel(sight); }, 'main'), btn(t('guideOn'), () => { g.guide = sight; ui.back(); }))),
    h('ol', { className: 'steps' }, STEPS.slice(0, n + 1).map((s, i) => h('li', { className: i < n ? 'done' : 'now' }, i < n ? h('details', {}, h('summary', {}, t('st_' + s.key)), words(t(`st_${s.key}_e`))) : t('st_' + s.key)))),
    h('h3', {}, t('loreTab', { a: me.lore || 0, b: LORE })), me.lore ? h('div', {}, Array.from({ length: me.lore }, (_, i) => h('p', { className: 'words' }, t('lore_' + i)))) : h('p', { className: 'meta' }, t('loreNone')),
    h('h3', {}, t('foundTab', { n: foundOnes(w) })), places.length ? h('ul', { className: 'places' }, places.slice(0, 12).map(f => h('li', {}, btn([h('span', {}, findName(f)), h('small', {}, t('steps', { n: Math.round(Math.hypot(f.x - at.x, f.y - at.y)) }))], () => { g.guide = findSight(f); ui.back(); }, 'opt')))) : h('p', { className: 'meta' }, t('foundNone')),
    btn(t('tellAgain'), () => openStory(ui, 'prologue'), 'quiet'))], { kind: 'sheet' });
}

/** Somebody by the road: what they need, or what they sell. */
export function openRoad(ui, who) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), me = w.people[a.person], p = w.people[who], f = findOf(w.seed, p.wild), what = f.plight || 'pedlar'; let line = t((w.finds[f.id].done !== undefined ? 'ty_' : 'pl_') + what), on = '';
  return ui.open(() => {
    const box = h('div', { className: 'bagpage' + (f.kind === 'pedlar' ? '' : ' words3') }), face = bust({ ancestry: p.ancestry, look: p.look, wear: wearOf(w, who) });
    const show = () => {
      const say = h('div', { className: 'say' }, face, h('p', { 'aria-live': 'polite' }, line)), bye = btn(t('bye'), () => ui.back(), 'quiet');
      if (f.kind !== 'pedlar') return refill(box, [say, w.finds[f.id].done === undefined && btn(t('aid_' + what), () => { const r = g.do('aid', { actor: a.id, who }); if (!r.ok) return; line = t('ty_' + what); const tip = r.tip && findOf(w.seed, r.tip); if (tip) { g.guide = findSight(tip); ui.toast(t('heardOf', { k: findName(tip) })); } else ui.toast(lootText({ gold: r.gold, things: r.item ? [[r.item, 1]] : [] })); show(); }, 'main'), bye]);
      const l = wares(w, f), o = l.find(q => q.kind === on) || l[0]; on = o?.kind;
      refill(box, [say, h('div', { className: 'meta stats' }, h('span', {}, t('yourGold', { n: me.gold }))), o ? h('div', { className: 'duo' }, h('ul', { className: 'wares' }, l.map(q => h('li', {}, h('button', { type: 'button', className: 'ware', 'data-k': 'ware' + q.kind, 'aria-pressed': String(q.kind === on), 'aria-label': `${t('it_' + q.kind)}, ${q.price}`, onclick: () => { on = q.kind; show(); } }, h('i', { className: 'well' }, icon(q.kind, 46)), h('span', { className: 'coin' }, q.price))))),
        h('div', { className: 'result' }, h('div', { className: 'about' }, h('span', { className: 'wash' }, icon(o.kind, 72)), h('div', {}, h('h3', {}, t('it_' + o.kind)), h('p', {}, t(`it_${o.kind}_d`)))), h('button', { type: 'button', className: 'main', 'data-k': 'barter', disabled: me.gold < o.price, 'aria-label': `${t('buy')} ${t('it_' + o.kind)}, ${o.price}`, onclick: () => { g.do('barter', { actor: a.id, who, kind: o.kind }); show(); } }, h('span', { className: 'coin' }, `${t('buy')} ${o.price}`)))) : h('p', { className: 'meta' }, t('waresOut')), bye]);
    }; show(); return [h('header', {}, h('div', {}, h('h2', {}, p.name), h('small', { className: 'meta' }, t(f.kind === 'pedlar' ? 'roadPedlar' : 'roadFolk'))), btn('×', () => ui.back(), 'x')), box];
  }, { kind: 'sheet talk' });
}
