// The party page of the bag: who walks with you, how they fight, and the dungeons you know.
import { RULES, ROLES } from '../data/dungeon.js';
import { levelOf } from '../data/combat.js';
import { bandOf, bondOf } from '../sim/bond.js';
import { chance } from '../sim/dungeon.js';
import { vitals } from '../sim/body.js';
import { wearOf } from '../sim/person.js';
import { dungeonsOf } from '../world/dungeons.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { bust } from './talk.js';
import { btn, h } from './dom.js';

export function bandPage(ui, show) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), b = bandOf(w), go = (c, more) => { const r = g.do(c, { actor: a.id, ...more }); show(); return r; }, name = k => t('pl_' + k), T = b?.trip;
  const pick = (k, on, label, f) => h('button', { type: 'button', 'data-k': k, 'aria-pressed': String(on), onclick: f }, label);
  const card = m => { const p = w.people[m], c = w.actors[p.actor], v = vitals(w, g.sim, c); return h('li', { className: 'notice mate' }, bust({ ancestry: p.ancestry, look: p.look, wear: wearOf(w, m) }, 64), h('div', {}, h('b', {}, `${p.name} · ${t('lv', { n: levelOf(p.xp) })}`), h('div', { className: 'life', role: 'img', 'aria-label': `${t('hp')} ${Math.ceil(c.hp)}/${v.hp}` }, h('i', { style: `width:${c.hp / v.hp * 100}%` })), h('small', {}, t('bondOf', { n: bondOf(p) }))), h('nav', { className: 'chips' }, ROLES.map(r => pick(r + m, b.roles[m] === r, t('role_' + r), () => go('role', { who: m, role: r }))), !T && btn(t('part'), () => go('part', { who: m })))); };
  const place = D => { const d = w.dungeons[D.key], done = Object.keys(d.clear).length, next = Array.from({ length: D.rooms }, (_, n) => n).find(n => !d.clear[n]); return h('li', { className: 'notice noticebody' }, h('b', {}, name(D.key)), h('small', {}, `${t('dgInfo', { l: D.lv, a: done, b: D.rooms })}${D.rate ? ' · ' + (d.pressure ? t('dgPressure', { n: d.pressure }) : t('dgCalm')) : ''}`), D.rate > 0 && h('div', { className: 'life press' + (d.warned ? ' hot' : '') }, h('i', { style: `width:${d.pressure}%` })),
    b && !T && b.members.length > 1 && next !== undefined && h('small', {}, t('sendHelp', { n: Math.round(chance(w, { ...b, trip: { potions: 0 } }, D, next) * 100) })), h('div', { className: 'two' }, btn(t('dgWay'), () => { g.guide = { key: D.key, x: D.x, y: D.y + 1.6, near: 2 }; while (ui.stack.length && ui.back()); }), b && !T && b.members.length > 1 && next !== undefined && h('button', { type: 'button', 'data-k': 'send' + D.key, onclick: () => go('send', { key: D.key }) }, t('send')))); };
  const known = dungeonsOf(w.seed).filter(D => w.dungeons[D.key].found);
  return [w.breakout && h('p', { className: 'bad' }, t('breakNow')), T && h('p', { className: T.lost !== null ? 'bad' : 'meta task' }, t(T.lost !== null ? 'tripLost' : 'tripNow', { i: name(T.key) })), h('h3', {}, t('bandWho')), b ? h('ul', { className: 'notices' }, b.members.map(card)) : h('p', { className: 'meta' }, t('bandNone')),
    b && h('div', {}, h('p', { className: 'meta' }, t('rule')), h('nav', { className: 'chips' }, RULES.map(r => pick('rule' + r, b.rule === r, r ? r + '%' : t('rule0'), () => go('rule', { rule: r }))))), h('h3', {}, t('dungeons')), known.length ? h('ul', { className: 'notices' }, known.map(place)) : h('p', { className: 'meta' }, t('dungeonsNone'))];
}
