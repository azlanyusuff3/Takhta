import { ITEMS, SLOTS } from '../data/items.js';
import { ATTRS, TALENTS } from '../data/people.js';
import { attributes, itemsOf, load, wearOf, wornBy } from '../sim/person.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { doll, icon } from './figureview.js';
import { taskOf } from '../sim/village.js';
import { taskText } from './talk.js';
import { btn, h, refill } from './dom.js';
import { petsPart } from './craft.js';
import { bandPage } from './band.js';
import { landPage } from './town.js';
import { questRow } from './guild.js';
import { mine } from '../sim/quests.js';
import { combatPage, stepName } from './combat.js';
import { USABLE } from '../data/combat.js';

const SHAPE = { head: 'hood_leaf', torso: 'tunic_worn', legs: 'trousers_patched', hands: 'gloves_hide', boots: 'boots_worn', back: 'cloak_moss', pack: 'pack_canvas', main: 'sword_rusty', off: 'buckler', jewel: 'ring_brass' };   // what an empty place is for
/** Belongings and character sheet. The world keeps running behind it, so gear can be changed on the move. */
export function openBag(ui, first = 'bag') {
  const g = ui.game; let page = first, chosen = null;
  return ui.open(() => {
    const w = g.sim.world, a = playerActor(w), p = w.people[a.person], top = h('div', { className: 'meta stats' }), rest = h('div', { className: 'bagpage' }), tabs = h('nav', { className: 'tabs' });
    const act = (c, item) => { const r = g.do(c, { actor: a.id, item }); if (r.ok && c === 'drop') chosen = null; show(); };
    const cell = (i, slot) => h('button', { type: 'button', className: 'cell' + (i?.fine ? ' fine' : i?.rune ? ' runed' : ''), title: i ? t('it_' + i.kind) : t('sl_' + slot), 'data-k': slot ? 's' + slot : i.id, disabled: !i, 'aria-pressed': String(!!i && chosen === i.id), 'aria-label': i ? `${slot ? t('sl_' + slot) + ': ' : ''}${t('it_' + i.kind)}${i.n > 1 ? ' ×' + i.n : ''}` : t('sl_' + slot), onclick: () => { chosen = i.id; show(); rest.querySelector('.detail')?.scrollIntoView({ block: 'nearest' }); } }, i ? icon(i.kind, 44) : h('span', { className: 'shape' }, icon(SHAPE[slot], 32)), i && i.n > 1 && h('b', {}, i.n));
    const detail = () => {
      const i = w.items[chosen]; if (!i || i.at.person !== a.person) return h('p', { className: 'meta detail' }, t(itemsOf(w, a.person).length ? 'choose' : 'empty_bag')); const K = ITEMS[i.kind], v = K.worth * i.n;
      return h('div', { className: 'detail' }, h('span', { className: 'wash' }, icon(i.kind, 60)), h('div', {}, h('b', {}, t('it_' + i.kind) + (i.n > 1 ? ` ×${i.n}` : '')), h('span', {}, t(`it_${i.kind}_d`)), (i.fine || i.rune) && h('span', { className: 'fine' }, [i.fine && '★ ' + t('fineMark'), i.rune && t('ru_' + i.rune)].filter(Boolean).join(' · ')), h('small', {}, [K.slot ? t('sl_' + K.slot) : t('keep'), K.two && t('twoHands'), Math.round(K.kg * i.n * 10) / 10 + ' kg', p.talent === 'appraisal' ? t('worth', { n: v }) : t('worthAbout', { a: Math.max(1, Math.floor(v * .6)), b: Math.ceil(v * 1.5) })].filter(Boolean).join(' · '))),
        h('div', { className: 'do' }, i.kind === 'hoe' && h('button', { type: 'button', className: 'main', 'data-k': 'till', onclick: () => { if (g.do('till', { actor: a.id }).ok) ui.back(); } }, t('tillHere')), USABLE[i.kind] && h('button', { type: 'button', className: 'main', 'data-k': 'use', onclick: () => { const r = g.do('use', { actor: a.id, item: i.id }); if (r.ok) ui.toast(t('usedHeal', { n: r.healed })); if (!w.items[chosen]) chosen = null; show(); } }, t(USABLE[i.kind].calm ? 'eat' : 'use')), i.at.slot ? h('button', { type: 'button', className: 'main', 'data-k': 'use', onclick: () => act('unequip', i.id) }, t('takeoff')) : K.slot && h('button', { type: 'button', className: 'main', 'data-k': 'use', onclick: () => act('equip', i.id) }, t(K.hold ? 'hold' : 'wear')), h('button', { type: 'button', 'data-k': 'drop', onclick: () => act('drop', i.id) }, t('drop'))));
    };
    const figure = doll(() => ({ hero: true, ancestry: p.ancestry, look: p.look, wear: wearOf(g.sim.world, a.person) }), () => a.moving, 168);
    const show = () => {
      const l = load(w, a.person), worn = wornBy(w, a.person); refill(top, [h('span', {}, t('rank', { r: p.rank })), h('span', {}, t('gold', { n: p.gold })), h('span', { className: l.over ? 'bad' : '' }, t('weight', { kg: l.kg, max: l.limit })), h('span', {}, t('room', { n: l.used, max: l.room }))]);
      refill(tabs, ['bag', 'fightTab', 'bandTab', 'landTab', 'self'].map(k => h('button', { type: 'button', 'data-k': k, 'aria-current': k === page ? 'page' : undefined, onclick: () => { page = k; show(); } }, t(k))));
      const side = list => h('div', { className: 'slotcol' }, list.map(s => cell(worn[s], s)));
      if (page === 'bag') refill(rest, [h('div', { className: 'paper' }, side(SLOTS.slice(0, 5)), figure, side(SLOTS.slice(5))), l.over && h('p', { className: 'bad' }, t('heavy')), taskOf(w, a.person) && h('p', { className: 'meta task' }, h('b', {}, t('task') + ': '), taskText(w, taskOf(w, a.person))), mine(w, a.person).map(q => questRow(ui, q)), h('div', { className: 'cells' }, itemsOf(w, a.person).filter(i => !i.at.slot).map(i => cell(i))), detail()]);
      else if (page === 'bandTab') refill(rest, [...bandPage(ui, show), ...petsPart(ui, show)]); else if (page === 'landTab') refill(rest, landPage(ui, show)); else if (page === 'fightTab') refill(rest, combatPage(g, show)); else { const v = attributes(p); refill(rest, [h('div', { className: 'paper' }, figure, h('div', { className: 'about' }, h('b', {}, `${t('an_' + p.ancestry)}, ${stepName(p.cls, p.stage)}`), h('span', {}, t('or_' + p.origin)), p.guild?.title && h('span', {}, t('tt_' + p.guild.title)), h('span', {}, `${t('trait')}: ${t('tr_' + p.trait)}`), h('span', {}, `${t('talent')}: ${t('ta_' + p.talent)}`), h('small', {}, TALENTS[p.talent].live ? t(`ta_${p.talent}_d`) : t('works', { n: String(TALENTS[p.talent].batch).padStart(2, '0') })))), h('dl', {}, ATTRS.flatMap(k => [h('dt', {}, t('at_' + k), h('small', {}, t(`at_${k}_d`))), h('dd', {}, v[k])]))]); }
    };
    show(); return [ui.head(p.name), top, tabs, rest];
  }, { kind: 'sheet', live: true });
}
