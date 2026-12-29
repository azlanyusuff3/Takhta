// Talking to somebody: a few words, then trade, a bed or work. Time stands still while the panel is open.
import { ITEMS } from '../data/items.js';
import { ROOM_PRICE, WORK } from '../data/village.js';
import { readClock } from '../core/clock.js';
import { counterOf, offers, taskOf } from '../sim/village.js';
import { buyPrice, sellPrice, wants } from '../sim/trade.js';
import { wearOf } from '../sim/person.js';
import { figure, FIGURE, STAND } from '../render/figure.js';
import { playerActor } from '../world/world.js';
import { handIns, lessonPrice, staff, teaches } from '../sim/guild.js';
import { mine } from '../sim/quests.js';
import { TALES } from '../data/guild.js';
import { bandOf, bondOf, unwilling } from '../sim/bond.js';
import { COMPANIONS } from '../data/dungeon.js';
import { rewardText, questTitle, story } from './guild.js';
import { t } from '../i18n/i18n.js';
import { folkSays } from './town.js';
import { asked } from '../sim/town.js';
import { icon } from './figureview.js';
import { btn, h, refill } from './dom.js';

/** Head and shoulders. */
export function bust(spec, size = 92) { const c = h('canvas', { width: size * 2, height: size * 2, className: 'bust', 'aria-hidden': 'true' }), g = c.getContext('2d'); c.style.cssText = `width:${size}px;height:${size}px`; g.imageSmoothingQuality = 'high'; g.drawImage(figure(spec, -.55, STAND, 4), (-FIGURE.x - 35) * 4, (-FIGURE.y - 118) * 4, 280, 280, 0, 0, size * 2, size * 2); return c; }
export const taskText = (w, k) => k && t('task_' + k.kind, { i: w.people[k.kind === 'deliver' ? k.to : k.giver].name, a: k.done, b: k.need });

export function openTalk(ui, who, first) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), me = w.people[a.person], p = w.people[who], c = readClock(w.clock.tick), turn = Math.floor(c.hour / 3) + c.day + +who.slice(1); let page = 'talk', side = 'buy', n = 0, line, on = '';
  // what they say in turn: their own three lines, and one more for every story of theirs that has ended well
  const after = TALES.filter(T => T.giver === p.who && me.guild?.tales[T.id] >= T.steps.length), says = !p.who ? [0, 1, 2, 3].map(i => folkSays(w, p, turn + i)) : [0, 1, 2].map(i => t(`sy_${p.who}_${i}`)).concat(after.map(T => t('af_' + T.id)), me.guild?.title ? [t('hail_' + me.guild.title)] : []), job = mine(w, a.person).find(q => q.tale && q.giver === who);
  line = first && p.who ? t('hi_' + p.who) : job ? story(w, job, 'a') : says[turn % says.length];
  return ui.open(() => {
    const box = h('div', { className: 'bagpage' }), args = { actor: a.id, who }, go = (cmd, more) => { const r = g.do(cmd, { ...args, ...more }); show(); return r; };
    const row = (i, price) => h('li', {}, h('button', { type: 'button', className: 'ware' + (i.fine ? ' fine' : i.rune ? ' runed' : ''), 'data-k': 'ware' + i.id, 'aria-pressed': String(i.id === on), 'aria-label': `${t('it_' + i.kind)}${i.n > 1 ? ' ×' + i.n : ''}, ${price}`, onclick: () => { on = i.id; show(); } }, h('i', { className: 'well' }, icon(i.kind, 46), i.n > 1 && h('b', {}, '×' + i.n)), h('span', { className: 'coin' }, price)));
    const ware = (i, price, label, cmd, off) => h('div', { className: 'result' }, h('div', { className: 'about' }, h('span', { className: 'wash' }, icon(i.kind, 72)), h('div', {}, h('h3', {}, t('it_' + i.kind)), h('p', {}, t(`it_${i.kind}_d`)), h('small', {}, [i.n > 1 && `×${i.n}`, me.talent === 'merchant' && t('trueWorth', { n: ITEMS[i.kind].worth }), i.fine && '★ ' + t('fineMark'), i.rune && t('ru_' + i.rune)].filter(Boolean).join(' · ')))), h('button', { type: 'button', className: 'main', 'data-k': cmd, disabled: off, 'aria-label': `${label} ${t('it_' + i.kind)}, ${price}`, onclick: () => go(cmd, { item: i.id }) }, h('span', { className: 'coin' }, `${label} ${price}`)));
    const trade = () => {
      const shop = counterOf(g.sim, who); if (!shop) { page = 'talk'; return talk(); } const all = Object.values(w.items), list = side === 'buy' ? all.filter(i => i.at.place === shop.id) : all.filter(i => i.at.person === a.person && !i.at.slot && wants(shop, i));
      return [h('div', { className: 'meta stats' }, h('span', {}, t('yourGold', { n: me.gold })), h('span', {}, t('till', { n: shop.place.gold }))), shop.kind.buys && h('nav', { className: 'tabs' }, ['buy', 'sell'].map(k => h('button', { type: 'button', 'data-k': 'tab' + k, 'aria-current': k === side ? 'page' : undefined, onclick: () => { side = k; on = ''; show(); } }, t(k + 'Tab')))),
        list.length ? (() => { const i = list.find(q => q.id === on) || list[0]; on = i.id; return h('div', { className: 'duo' }, h('ul', { className: 'wares' }, list.map(q => row(q, side === 'buy' ? buyPrice(me, q) : sellPrice(me, q)))), side === 'buy' ? ware(i, buyPrice(me, i), t('buy'), 'buy', me.gold < buyPrice(me, i)) : ware(i, sellPrice(me, i), t('sell'), 'sell', shop.place.gold < sellPrice(me, i))); })() : h('p', { className: 'meta' }, t(side === 'buy' ? 'soldOut' : 'nothingToSell')), btn(t('back'), () => { page = 'talk'; show(); })];
    };
    const talk = () => {
      const o = offers(g.sim, a.person, who), job = o.work; const done = o.done && w.tasks[o.done].kind;
      if (page === 'work' && job) return [say(t('ask_' + job, { n: WORK[job].pay })), h('div', { className: 'two' }, btn(t('take'), () => { page = 'talk'; const r = go('accept'); if (r.ok) { if (job === 'shift') { ui.back(); return; } line = taskText(w, taskOf(w, a.person)); show(); } }, 'main'), btn(t('back'), () => { page = 'talk'; show(); }))];
      const due = handIns(g.sim, a, who);
      return [say(line), asked(w)?.id === p.town && p.town && btn(t('takeLead'), () => { if (go('lead').ok) { line = t('ledNow', { i: w.land[p.town].name }); g.guide = null; show(); } }, 'main'), due.map(q => btn(`${t('questReport')}: ${questTitle(q)}`, () => { const r = go('report', { quest: q.id }); if (r.ok) { line = story(w, r.quest, 'e'); ui.toast(rewardText(r)); show(); } }, 'main')), staff(g.sim, a) && ['liora', 'maelis'].includes(p.who) && btn(t('guildDesk'), () => ui.guild(), 'main'), p.who === 'edric' && teaches(g.sim, a) && me.lessonDay !== c.day - 1 && btn(lessonPrice(me) ? t('lesson', { n: lessonPrice(me) }) : t('lessonFree'), () => { if (go('lesson').ok) ui.back(); }), done && btn(t('done_' + done), () => { const r = go('finish'); if (r.ok) { line = t('thanks', { n: r.pay }); show(); } }, 'main'), o.trade && btn(t('trade'), () => { page = 'trade'; show(); }, done ? '' : 'main'), o.rent && btn(t('rent', { n: ROOM_PRICE }), () => { if (go('rent').ok) { line = t('rented'); show(); } }), job && btn(t('work'), () => { page = 'work'; show(); }), unwilling(w, who) === '' && btn(t('invite'), () => { if (go('invite').ok) { line = t('invited'); show(); } }), unwilling(w, who) === 'stranger' && h('p', { className: 'meta' }, t('bondNeed', { a: bondOf(p), b: COMPANIONS[p.who].bond })), bandOf(w)?.members.includes(who) && !bandOf(w).trip && btn(t('part'), () => { go('part'); }), p.who && !g.sim.land.inside(a.x, a.y) && btn(t('spar'), () => { if (go('spar').ok) ui.back(); }), btn(t('chat'), () => { line = says[(turn + ++n) % says.length]; show(); }), btn(t('bye'), () => ui.back(), 'quiet')];
    };
    const say = text => h('div', { className: 'say' }, face, h('p', { 'aria-live': 'polite' }, text)), face = bust({ ancestry: p.ancestry, look: p.look, wear: wearOf(w, who) });
    const show = () => { const kids = page === 'trade' ? trade() : talk(); box.className = page === 'trade' ? 'bagpage' : 'bagpage words3'; document.getElementById('panel').classList.toggle('shopping', page === 'trade'); refill(box, kids); }; show(); return [h('header', {}, h('div', {}, h('h2', {}, p.name), h('small', { className: 'meta' }, p.who ? t('job_' + p.who) : `${t('jb_' + p.job)}, ${w.land[p.town].name}`)), btn('×', () => ui.back(), 'x')), box];
  }, { kind: 'sheet talk' });
}
