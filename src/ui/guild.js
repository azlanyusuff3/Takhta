// The guild's book: notices with their stories, your record and trials, the ranking, and the bestiary. Time stands still while it is open.
import { DAY_TICKS } from '../core/clock.js';
import { BEASTS, levelOf } from '../data/combat.js';
import { FOES, KNOW, RANKS, REP, SPONSORS, SPONSOR_DAYS, TRIALS } from '../data/guild.js';
import { RESIDENT } from '../data/village.js';
import { art } from '../render/fight.js';
import { isArt, sprite } from '../render/assets.js';
import { canReport } from '../sim/guild.js';
import { byKey, earned, ix, mine, partyOf, progress, promotion, ranking, ready, spoiled } from '../sim/quests.js';
import { wearOf, wornBy } from '../sim/person.js';
import { playerActor } from '../world/world.js';
import { t } from '../i18n/i18n.js';
import { icon } from './figureview.js';
import { btn, h, refill } from './dom.js';
import { bust } from './talk.js';

const thing = q => q.kind === 'gather' ? t('it_' + q.what) : q.what ? t('be_' + q.what) : '';
export const questTitle = q => q.tale ? t('tl_' + q.tale) : t('qt_' + q.kind, { i: thing(q), n: q.n });
const task = q => t('qt_' + q.kind, { i: thing(q), n: q.n });
/** The words that go with a notice: 'a' when it is asked, 'e' when it has ended. */
export const story = (w, q, part) => t(q.tale ? `qs_${q.tale}${q.step}_${part}` : `qg_${q.far ? 'hunt_far' : ['scout', 'clear', 'delve'].includes(q.kind) ? q.kind : q.kind + '_' + q.what}_${w.people[q.giver].who}_${part}`, { i: thing(q).toLowerCase() });
export const rewardText = r => t('questEarned', { n: r.pay, r: r.rep, x: r.xp }) + (r.gift ? ' ' + t('questGift') : '');
const badge = r => h('span', { className: 'rankmark', role: 'img', 'aria-label': t('rank', { r }) }, icon('badge_' + r.toLowerCase(), 44), isArt('icon/badge_f') && h('b', { className: 'on' + r, 'aria-hidden': 'true' }, r));
const state = (w, q, me) => spoiled(q, me) ? t('questSpoiled') : ready(w, q, me) ? q.tale ? t('questDoneTale', { i: w.people[q.giver].name }) : t('questDone') : t('questProgress', { a: progress(w, q, me)[0], b: progress(w, q, me)[1] });
/** Shows the way to a den, on the map's own guide. */
const lead = (ui, q) => btn(t('questShow'), () => { ui.game.guide = { key: 'quest', x: q.x, y: q.y, near: 7 }; while (ui.stack.length && ui.back()); });
/** One line for the bag. */
export function questRow(ui, q) { const w = ui.game.sim.world, me = w.player.person; return h('div', { className: 'task questline' }, h('div', {}, h('b', {}, questTitle(q)), h('small', {}, `${q.tale ? task(q) + ' · ' : ''}${state(w, q, me)}`)), q.x !== undefined && !ready(w, q, me) && lead(ui, q)); }

export function openGuild(ui) {
  const g = ui.game, w = g.sim.world, a = playerActor(w), p = w.people[a.person]; let page = 'board', open = null, note = '';
  return ui.open(() => {
    const box = h('div', { className: 'bagpage' }), tabs = h('nav', { className: 'tabs' }), top = h('div', { className: 'meta stats' }), go = (c, more) => { const r = g.do(c, { actor: a.id, ...more }); show(); return r; };
    const left = q => { const n = Math.floor((q.until - w.clock.tick) / DAY_TICKS); return n < 1 ? t('questLast') : t('questDays', { n }); };
    const card = q => {
      const by = w.people[q.giver], have = !!q.taken[p.id], low = ix(q.rank) > ix(p.rank) + 1, rivals = Object.values(w.factions).filter(f => q.taken[f.id]).map(f => t('pa_' + f.key)).join(', '), on = open === q.id, done = ready(w, q, p.id);
      return h('li', { className: 'notice' + (q.tale ? ' tale' : '') + (on ? ' open' : '') }, h('button', { type: 'button', className: 'noticehead', 'data-k': 'q' + q.id, 'aria-expanded': String(on), onclick: () => { open = on ? null : q.id; show(); } }, badge(q.rank), h('span', {}, h('b', {}, questTitle(q)), h('small', {}, [q.tale ? t('storyOf', { i: by.name }) : t('questBy', { i: by.name }), have ? state(w, q, p.id) : t('questPay', { n: q.pay, r: Math.max(1, REP[ix(q.rank)] >> Math.max(0, ix(p.rank) - ix(q.rank))) })].join(' · ')))),
        on && h('div', { className: 'noticebody' }, h('p', { className: 'words' }, story(w, q, 'a')), h('p', { className: 'meta' }, [task(q), t('questPay', { n: q.pay, r: Math.max(1, REP[ix(q.rank)] >> Math.max(0, ix(p.rank) - ix(q.rank))) }), left(q)].join(' · ')), rivals && h('p', { className: 'bad' }, t('questRivals', { i: rivals })), low && h('p', { className: 'bad' }, t('questNeedsRank', { r: RANKS[ix(q.rank) - 1] })),
          have ? h('div', { className: 'two' }, done && canReport(g.sim, a, q) ? h('button', { type: 'button', className: 'main', 'data-k': 'report', onclick: () => { const r = go('report', { quest: q.id }); if (r.ok) { note = `${by.name}: ${story(w, r.quest, 'e')}`; open = null; ui.toast(rewardText(r)); show(); } } }, t('questReport')) : q.x !== undefined && !done && lead(ui, q), h('button', { type: 'button', 'data-k': 'drop', onclick: () => { open = null; go('dropquest', { quest: q.id }); } }, t('questDrop')))
            : p.guild && !low && h('button', { type: 'button', className: 'main', 'data-k': 'take', onclick: () => go('takequest', { quest: q.id }) }, t('questTake'))));
    };
    const pages = {
      board: () => {
        const own = mine(w, p.id), rest = Object.values(w.quests).filter(q => !q.taken[p.id] && !spoiled(q, p.id)).sort((x, y) => ix(x.rank) - ix(y.rank) || !!y.tale - !!x.tale || (x.id < y.id ? -1 : 1));
        return [!p.guild && h('div', { className: 'step2' }, h('p', { className: 'ask' }, t('joinAsk')), btn(t('join'), () => { if (go('register').ok) { note = t('joined', { r: p.rank }); show(); } }, 'main')), note && h('p', { className: 'words', 'aria-live': 'polite' }, note), own.length && h('h3', {}, t('questYours')), own.length && h('ul', { className: 'notices journal' }, own.map(card)), h('h3', {}, t('questOpen')), rest.length ? h('ul', { className: 'notices pinned' }, rest.map(card)) : h('p', { className: 'meta' }, t('questNone'))];
      },
      mine: () => {
        if (!p.guild) return [h('p', { className: 'ask' }, t('joinAsk')), btn(t('join'), () => go('register'), 'main')]; const up = promotion(p), G = p.guild, T = up && TRIALS[up.to], got = earned(w, p), rest = G.retry > w.clock.tick;
        return [h('div', { className: 'level' }, badge(p.rank), h('b', {}, t('rank', { r: p.rank })), h('small', {}, `${t('rep', { n: G.rep })} · ${t('jobsDone', { n: G.jobs })}`)),
          up ? h('div', { className: 'step2' }, h('b', {}, t('nextRank', { r: up.to })), h('ul', {}, Object.keys(up.need).filter(k => up.need[k]).map(k => h('li', { className: up.now[k] >= up.need[k] ? 'ok' : '' }, t('nd_' + k, { a: up.now[k], b: up.need[k] })))), h('p', { className: 'meta' }, t('trialHow', { n: T.waves.length, s: T.secs })), rest && h('p', { className: 'bad' }, t('trialWait')), h('button', { type: 'button', className: up.ok && !rest ? 'main' : '', disabled: !up.ok || rest, 'data-k': 'trial', onclick: () => { if (g.do('trial', { actor: a.id }).ok) while (ui.stack.length && ui.back()); } }, t('trialGo', { r: up.to }))) : h('p', { className: 'meta' }, t('topRank')),
          h('h3', {}, t('titles')), got.length ? [h('p', { className: 'meta' }, t('titleAll')), h('div', { className: 'grid2' }, got.map(k => h('button', { type: 'button', className: 'pick', 'data-k': 't' + k, 'aria-pressed': String(G.title === k), onclick: () => go('title', { title: G.title === k ? null : k }) }, h('b', {}, t('tt_' + k)), h('small', {}, t(`tt_${k}_d`)))))].flat() : h('p', { className: 'meta' }, t('noTitles')),
          h('h3', {}, t('sponsors')), h('p', { className: 'meta' }, G.sponsor ? t('sponsorNow', { i: byKey(w, G.sponsor).name }) : t('sponsorHelp', { n: SPONSOR_DAYS })), h('ul', { className: 'goods' }, Object.entries(SPONSORS).filter(([k]) => !G.sponsor || G.sponsor === k).map(([k, S]) => h('li', { className: 'sponsor' }, h('div', {}, h('b', {}, byKey(w, k).name), h('small', {}, t('sp_' + k) + (G.rep < S.rep ? ` (${t('sponsorNeed', { n: S.rep })})` : ''))), !G.sponsor && h('button', { type: 'button', 'data-k': 'sp' + k, disabled: G.rep < S.rep, onclick: () => go('sponsor', { who: k }) }, t('sponsorAsk'))))), p.lessons > 0 && h('p', { className: 'meta' }, t('lessons', { n: p.lessons }))].flat();
      },
      rank: () => [h('ul', { className: 'notices' }, ranking(w).map((q, i) => {
        const f = partyOf(w, q.id), on = open === q.id, R = RESIDENT[q.who], me = q.id === p.id; return h('li', { className: 'notice' + (me ? ' tale' : '') }, h('button', { type: 'button', className: 'noticehead', 'data-k': 'h' + q.id, 'aria-expanded': String(on), onclick: () => { open = on ? null : q.id; show(); } }, badge(q.rank), h('span', {}, h('b', {}, `${i + 1}. ${q.name}`), h('small', {}, [q.guild.title && t('tt_' + q.guild.title), f ? t('pa_' + f.key) + (f.quest ? ', ' + t('heroOut') : '') : t('alone'), t('rep', { n: q.guild.rep })].filter(Boolean).join(' · ')))),
          on && h('div', { className: 'noticebody' }, h('div', { className: 'say' }, bust({ ancestry: q.ancestry, look: q.look, wear: wearOf(w, q.id) }, 84), h('div', { className: 'about' }, h('span', {}, `${t('an_' + q.ancestry)}, ${t('cl_' + q.cls)}, ${t('lv', { n: levelOf(q.xp) }).toLowerCase()}${R?.age ? ', ' + t('heroAge', { n: R.age }) : ''}`), q.home && h('span', {}, t('heroHome', { i: t('mp_' + w.places[q.home].key) })), R?.tie && h('span', {}, t('heroTie_' + R.tie[1], { i: byKey(w, R.tie[0]).name })), f && h('span', {}, t('heroLoyal', { n: f.loyal })))),
            R && !me && h('p', {}, h('b', {}, t('heroAim') + ': '), t('am_' + q.who)), h('p', { className: 'meta' }, `${t('heroGear')}: ${Object.values(wornBy(w, q.id)).map(i => t('it_' + i.kind)).join(', ')}`), h('b', {}, t('heroDeeds')), q.guild.log.length ? h('ul', { className: 'deeds' }, [...q.guild.log].reverse().slice(0, 5).map(l => h('li', {}, h('small', {}, `${t('dayN', { n: l.d + 1 })} · ${l.r}`), l.k === 'trial' ? t('lg_trial', { r: l.r }) : t('qt_' + l.k, { i: thing({ kind: l.k, what: l.w }), n: '' }).replace(/\s*×$/, '')))) : h('p', { className: 'meta' }, t('heroNone')))); }))],
      beasts: () => [h('ul', { className: 'goods' }, FOES.map(k => { const n = p.beaten[k] || 0, B = BEASTS[k], q = sprite(art(k) + '_f0', 1), c = h('canvas', { width: 120, height: 120, 'aria-hidden': 'true', className: n ? '' : 'dim' }), x = c.getContext('2d'), z = 104 / Math.max(80, q.h * .8); c.style.cssText = 'width:60px;height:60px'; x.imageSmoothingQuality = 'high'; x.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, 60 + q.x * z, 104 + q.y * z, q.w * z, q.h * z);
        return h('li', { className: 'beast' }, c, h('div', {}, h('b', {}, t('be_' + k)), n ? h('small', {}, `${t('beastSeen', { n })}. ${t('beastStats', { h: B.hp, s: B.speed, d: Math.round(B.sees) })}`) : h('small', {}, t('beastUnknown')), n > 0 && h('small', {}, n >= KNOW.ways ? t('bw_' + k) : t('beastLater', { n: KNOW.ways })), n >= KNOW.ways && h('small', {}, n >= KNOW.loot ? `${t('beastDrops')}: ${B.drops.map(([i, c]) => `${t('it_' + i)} ${Math.round(c * 100)}%`).join(', ')}` : t('beastLater', { n: KNOW.loot })))); }))],
    };
    const show = () => { refill(top, [h('span', {}, t('rank', { r: p.rank })), p.guild && h('span', {}, t('rep', { n: p.guild.rep })), h('span', {}, t('yourGold', { n: p.gold }))]); refill(tabs, Object.keys(pages).map(k => h('button', { type: 'button', 'data-k': 'g' + k, 'aria-current': k === page ? 'page' : undefined, onclick: () => { page = k; open = null; note = ''; show(); } }, t('gd_' + k)))); refill(box, pages[page]()); };
    show(); return [ui.head(t('guildName')), top, tabs, box];
  }, { kind: 'sheet broad guild' });
}
