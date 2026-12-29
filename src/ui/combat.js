// The fighting controls and the combat page of the bag. Buttons act on the first touch, so the other thumb can keep steering.
import { ABILITIES, DEEDS, HIDDEN, PATHS, STEPS_UP, levelOf, xpFor } from '../data/combat.js';
import { evolved, skillsOf, vitals } from '../sim/body.js';
import { nextStep } from '../sim/battle.js';
import { playerActor } from '../world/world.js';
import { TPS } from '../core/clock.js';
import { t } from '../i18n/i18n.js';
import { btn, h } from './dom.js';

const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const PATHS_OF = { strike: 'M4 20L15 9M12 6l6-3-3 6M4 14c0-6 5-10 9-11', dash: 'M3 12h13M11 6l6 6-6 6M3 7h5M3 17h5', nova: 'M12 9a3 3 0 1 0 .1 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2', gift: 'M12 3l7 3v6c0 5-4 8-7 9-3-1-7-4-7-9V6zM12 8v7M8.5 11.5h7', shot: 'M4 20L19 5M13 4h7v7M4 15v5h5', zone: 'M12 3v9M8 8l4 4 4-4M4 17c0-2 4-3 8-3s8 1 8 3-4 4-8 4-8-2-8-4', chain: 'M13 2L6 13h5l-2 9 9-13h-6z', bolt: 'M12 20C4 14 4 8 8 6c2-1 4 1 4 2 0-1 2-3 4-2 4 2 4 8-4 14', blink: 'M5 19c0-9 5-14 14-14M13 5h6v6M5 9v.1M9 13v.1M13 17v.1', call: 'M12 3a4 4 0 1 0 .1 0M5 21c0-5 3-8 7-8s7 3 7 8' };
export const glyph = k => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATHS_OF[ABILITIES[k].type]); s.append(p); return s; };
/** First touch for fingers and mouse, click for the keyboard. */
export function press(e, f) { e.addEventListener('pointerdown', v => { if (v.button) return; v.preventDefault(); f(); }); e.addEventListener('click', v => { if (!v.detail) f(); }); return e; }

export class CombatHud {
  constructor(game) { this.g = game; this.last = {}; this.kit = ''; press($('hit'), () => this.g.attack()); press($('roll'), () => this.g.do('dodge', { actor: this.me })); press($('sip'), () => this.g.drink()); }
  get me() { return this.g.sim.world.player.actor; }
  relabel() { this.kit = ''; this.last = {}; $('hit').setAttribute('aria-label', t('attack')); $('roll').setAttribute('aria-label', t('dodge')); }
  /** on: is there anything to fight here? */
  draw(on) {
    const w = this.g.sim.world, a = playerActor(w), p = w.people[a.person], v = vitals(w, this.g.sim, a), set = (k, x, f) => { if (this.last[k] !== x) { this.last[k] = x; f(x); } }, now = w.clock.tick;
    for (const k of ['hp', 'sp', 'mp']) set(k, Math.round(a[k] / v[k] * 100), n => { $(k).style.transform = `scaleX(${n / 100})`; }); for (const k of ['hp', 'sp', 'mp']) set(k + 't', `${Math.ceil(a[k])}/${v[k]}`, x => $(k + 'n').textContent = x); set('lv', v.lv, n => $('lvn').textContent = n); set('low', a.hp < v.hp * .3, x => $('vitals').classList.toggle('low', x));
    set('on', on, x => { $('pad').hidden = !x; $('hud').classList.toggle('fight', x); }); if (!on) return;
    const list = skillsOf(p), kit = list.join() + document.documentElement.lang; if (kit !== this.kit) { this.kit = kit; $('skills').replaceChildren(...list.map(k => press(h('button', { type: 'button', 'data-skill': k, 'aria-label': `${t('sk_' + k)}. ${t(`sk_${k}_d`)}` }, glyph(k), h('small', {}, t('sk_' + k))), () => this.g.do('cast', { actor: a.id, skill: k })))); for (const k of list) delete this.last['c' + k]; }
    for (const b of $('skills').children) { const k = b.dataset.skill, A = ABILITIES[k], left = Math.max(0, (a.cd[k] || 0) - now) / TPS, off = a.sp < (A.sp || 0) || a.mp < (A.mp || 0); set('c' + k, `${Math.min(100, Math.ceil(left / A.cd * 20) * 5)},${off},${Math.ceil(left)}`, () => { b.style.setProperty('--c', Math.min(100, left / A.cd * 100) + '%'); b.classList.toggle('off', off); b.dataset.left = left > 0 ? Math.ceil(left) : ''; }); }
    const n = Object.values(w.items).reduce((s, i) => s + (i.kind === 'potion_red' && i.at.person === p.id ? i.n : 0), 0); set('pots', n, x => { $('sip').hidden = !x; $('sipn').textContent = x; $('sip').setAttribute('aria-label', t('drinkN', { n: x })); }); set('tired', a.sp < 18, x => $('roll').classList.toggle('off', x));
  }
}

const costs = (k, plus) => { const A = ABILITIES[k]; return [A.sp && t('cost', { n: A.sp }), A.mp && t('costMp', { n: A.mp }), t('secs', { n: Math.round(A.cd * (plus ? .8 : 1) * 10) / 10 })].filter(Boolean).join(' · '); };
export const stepName = (cls, n) => n ? t(`p_${cls}_${n}`) : t('cl_' + cls);
/** The third page of the bag: level, class path, hidden deeds. */
export function combatPage(g, show) {
  const w = g.sim.world, a = playerActor(w), p = w.people[a.person], v = vitals(w, g.sim, a), lv = levelOf(p.xp), up = nextStep(p), have = new Set(skillsOf(p)), evo = evolved(p), go = (c, more) => { g.do(c, { actor: a.id, ...more }); show(); }, [first, second, third] = PATHS[p.cls];
  const row = (k, note) => h('li', { className: have.has(k) ? '' : 'later' }, glyph(k), h('div', {}, h('b', {}, t('sk_' + k)), h('small', {}, t(`sk_${k}_d`)), h('small', {}, have.has(k) ? costs(k, evo.includes(k)) + (evo.includes(k) ? ' · ' + t('evolvedNow') : '') : note)));
  const secret = Object.entries(HIDDEN).filter(([k, H]) => p.secret === k || H.deeds.every(d => p.deeds[d])), done = DEEDS.filter(k => p.deeds[k]), crit = (ok, text) => h('li', { className: ok ? 'ok' : '' }, text);
  return [h('div', { className: 'level' }, h('b', {}, t('lv', { n: lv })), h('i', {}, h('i', { style: `width:${Math.min(100, (p.xp - xpFor(lv)) / (xpFor(lv + 1) - xpFor(lv)) * 100)}%` })), h('small', {}, t('nextLv', { a: p.xp - xpFor(lv), b: xpFor(lv + 1) - xpFor(lv) }))),
    h('div', { className: 'meta stats' }, ['hp', 'sp', 'mp'].map(k => h('span', {}, `${t(k)} ${Math.ceil(a[k])}/${v[k]}`)), h('span', {}, t('foesBeaten', { n: p.wins }))),
    h('h3', {}, `${stepName(p.cls, p.stage)} · ${t('st_' + p.stage)}`), h('ul', { className: 'skills' }, first.map(([k, n]) => row(k, t('opensLv', { n }))), row(second, t('opensStep', { n: stepName(p.cls, 1) })), row(third, t('opensStep', { n: stepName(p.cls, 2) })), p.secret && row(HIDDEN[p.secret].ability)),
    up ? h('div', { className: 'step2' }, h('ul', {}, crit(up.now.lv >= up.need.lv, t('needLv', { a: up.now.lv, b: up.need.lv })), crit(up.now.wins >= up.need.wins, t('needWins', { a: up.now.wins, b: up.need.wins })), crit(up.now.uses >= up.need.uses, t('needUses', { a: up.now.uses, b: up.need.uses }))), h('button', { type: 'button', className: up.ok ? 'main' : '', disabled: !up.ok, 'data-k': 'advance', onclick: () => go('advance') }, t('advance', { n: stepName(p.cls, p.stage + 1) }))) : h('p', { className: 'meta' }, t('mastered')),
    secret.map(([k]) => h('div', { className: 'step2' }, h('b', {}, t('hiddenPath', { n: t('p_' + k) })), p.secret !== k && btn(t('takePath'), () => go('secret', { path: k }), 'main'))),
    h('h3', {}, t('deeds')), done.length ? h('ul', { className: 'deeds' }, done.map(k => h('li', {}, h('b', {}, t('de_' + k)), h('small', {}, t(`de_${k}_d`))))) : h('p', { className: 'meta' }, t('noDeeds')), done.length && h('p', { className: 'meta' }, t('deedGift'))].flat().filter(Boolean);
}
