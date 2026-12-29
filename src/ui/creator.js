import { ANCESTRIES, CLASSES, DEFAULT_HERO, DEFAULT_LOOK, DYES, EYES, HAIRS, LOOK, ORIGINS, SKINS, TALENTS, TRAITS } from '../data/people.js';
import { t } from '../i18n/i18n.js';
import { image } from '../render/assets.js';
import { doll } from './figureview.js';
import { btn, h, refill } from './dom.js';

const TABS = ['ancestry', 'look', 'path', 'gift', 'name'], any = l => l[Math.floor(Math.random() * l.length)], dice = () => Math.random().toString(36).slice(2, 8);
/** The figure as it will stand on its first morning. */
const first = f => ({ ancestry: f.ancestry, look: f.look, wear: { torso: (f.origin === 'commoner' || f.origin === 'student' ? 'shirt_linen:' : 'tunic_worn:') + f.look.dye, legs: 'trousers_patched', boots: 'boots_worn', ...(f.origin === 'commoner' ? {} : { main: CLASSES[f.cls].main, ...(CLASSES[f.cls].off ? { off: CLASSES[f.cls].off } : {}) }) } });

export function openCreator(ui) {
  const f = { ...DEFAULT_HERO, name: '', look: { ...DEFAULT_LOOK }, world: '', seed: dice() }; let tab = 0;
  return ui.open(() => {
    const body = h('div', { className: 'choices' }), tabs = h('nav', { className: 'tabs' }), foot = h('footer', { className: 'two' }), go = i => { tab = i; show(); body.scrollTop = 0; };
    const set = (k, v) => { f[k] = v; show(); }, look = (k, v) => { f.look[k] = v; show(); };
    const pick = (group, k, name, note, more = {}) => h('button', { type: 'button', className: 'pick', 'data-k': group + k, 'aria-pressed': String(f[group] === k), onclick: () => set(group, k), ...more }, h('b', {}, name), note && h('small', {}, note));
    const swatches = (k, colours) => h('fieldset', {}, h('legend', {}, t(k)), h('div', { className: 'swatches' }, colours.map((c, i) => { const b = h('button', { type: 'button', 'data-k': k + i, 'aria-label': t('pickN', { k: t(k), n: i + 1 }), 'aria-pressed': String(f.look[k] === i), onclick: () => look(k, i) }); b.style.background = c; return b; })));
    const step = k => { const n = LOOK[k], move = d => look(k, (f.look[k] + d + n) % n); return h('fieldset', { className: 'step' }, h('legend', {}, t(k)), h('button', { type: 'button', 'data-k': k + '-', 'aria-label': t(k) + ' −', onclick: () => move(-1) }, '‹'), h('b', {}, `${f.look[k] + 1} / ${n}`), h('button', { type: 'button', 'data-k': k + '+', 'aria-label': t(k) + ' +', onclick: () => move(1) }, '›')); };
    const input = (k, label, ph, max, more, help) => h('label', {}, h('span', {}, t(label)), h('div', { className: 'row' }, h('input', { name: k, 'data-k': k, value: f[k], placeholder: ph, maxLength: max, autocomplete: 'off', oninput: e => { f[k] = e.target.value; } }), more), help && h('small', {}, t(help)));
    const pages = {
      ancestry: () => Object.keys(ANCESTRIES).map(k => pick('ancestry', k, t('an_' + k), t(`an_${k}_d`))),
      look: () => [h('fieldset', {}, h('legend', {}, t('body')), h('div', { className: 'two' }, [0, 1].map(i => h('button', { type: 'button', className: 'pick', 'data-k': 'body' + i, 'aria-pressed': String(f.look.body === i), onclick: () => look('body', i) }, t('body_' + i))))), swatches('skin', SKINS), h('div', { className: 'two' }, step('hair'), step('face')), swatches('tint', HAIRS), swatches('eyes', EYES), swatches('dye', DYES.slice(0, LOOK.dye))],
      path: () => [h('h3', {}, t('origin')), ...Object.entries(ORIGINS).map(([k, o]) => pick('origin', k, t('or_' + k), o.ready ? t(`or_${k}_d`) : `${t(`or_${k}_d`)}. ${t('opens', { n: String(o.batch).padStart(2, '0') })}`, { disabled: !o.ready })), h('h3', {}, t('cls')), h('p', { className: 'meta' }, t('clsHelp')), h('div', { className: 'grid2' }, Object.entries(CLASSES).map(([k, c]) => pick('cls', k, t('cl_' + k), [t('it_' + c.main), c.off && t('it_' + c.off)].filter(Boolean).join(' + '))))],
      gift: () => [h('h3', {}, t('trait')), h('div', { className: 'grid2' }, Object.entries(TRAITS).map(([k, a]) => pick('trait', k, t('tr_' + k), '+1 ' + t('at_' + a)))), h('h3', {}, t('talent')), ...Object.entries(TALENTS).map(([k, o]) => pick('talent', k, t('ta_' + k), `${t(`ta_${k}_d`)}. ${o.live ? t('worksNow') : t('works', { n: String(o.batch).padStart(2, '0') })}`))],
      name: () => [input('name', 'playerName', t('defPlayer'), 24), input('world', 'worldName', t('defWorld'), 40), input('seed', 'seed', '', 40, btn(t('dice'), () => set('seed', dice())), 'seedHelp')],
    };
    const start = () => ui.game.create({ name: f.world.trim() || t('defWorld'), seed: f.seed.trim() || dice(), hero: { name: f.name.trim() || t('defPlayer'), ancestry: f.ancestry, origin: f.origin, cls: f.cls, trait: f.trait, talent: f.talent, look: { ...f.look } } });
    const show = () => { refill(tabs, TABS.map((k, i) => h('button', { type: 'button', 'data-k': 'tab' + k, 'aria-current': i === tab ? 'step' : undefined, onclick: () => go(i) }, t('mk_' + k)))); refill(body, pages[TABS[tab]]()); refill(foot, [btn(tab ? t('prev') : t('random'), () => tab ? go(tab - 1) : random()), btn(tab === TABS.length - 1 ? t('begin') : t('next'), () => tab === TABS.length - 1 ? start() : go(tab + 1), 'main')]); };
    const random = () => { f.ancestry = any(Object.keys(ANCESTRIES)); f.cls = any(Object.keys(CLASSES)); f.trait = any(Object.keys(TRAITS)); for (const k in LOOK) f.look[k] = Math.floor(Math.random() * LOOK[k]); show(); };
    show(); const stage = h('div', { className: 'stage' }, doll(() => first(f), () => tab === 2, innerWidth > 700 && innerHeight > 600 ? 330 : innerHeight < 700 ? 150 : 210)), art = image('creator_ui'); if (art) stage.style.backgroundImage = `url(${art.src})`;
    return [ui.head(t('who')), h('div', { className: 'maker' }, stage, tabs, body, foot)];
  }, { kind: 'wide' });
}
