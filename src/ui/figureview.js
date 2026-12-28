import { figure, FIGURE, STAND, STEPS } from '../render/figure.js';
import { sprite } from '../render/assets.js';
import { t } from '../i18n/i18n.js';
import { h } from './dom.js';

const TURN = ['SW', 'SE', 'NE', 'NW'];
/** A living paper doll. It walks if walking() is true, and turns when pressed. Stops by itself once removed. */
export function doll(spec, walking, height = 220) {
  let turn = 0, last = ''; const d = 2, w = Math.round(height), c = h('canvas', { width: w * d, height: height * d }), g = c.getContext('2d'), b = h('button', { type: 'button', className: 'doll', 'aria-label': t('turn'), onclick: () => { turn = (turn + 1) % 4; } }, c); c.style.cssText = `width:${w}px;height:${height}px`;
  const draw = now => {
    if (!b.isConnected && last) return; const s = spec(), f = walking() ? Math.floor(now / 75) % STEPS : STAND, key = JSON.stringify(s) + turn + f;
    if (key !== last) { last = key; const k = height * d / 126; g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(58,44,34,.2)'; g.beginPath(); g.ellipse(c.width / 2, 114 * k, 26 * k, 9 * k, 0, 0, 7); g.fill(); g.drawImage(figure(s, TURN[turn], f, 4), c.width / 2 + FIGURE.x * k, (114 + FIGURE.y) * k, FIGURE.w * k, FIGURE.h * k); }
    requestAnimationFrame(draw);
  }; requestAnimationFrame(draw); return b;
}
/** An item picture, trimmed to its cell. */
export function icon(kind, size = 48) {
  const c = h('canvas', { width: size * 2, height: size * 2, 'aria-hidden': 'true' }), g = c.getContext('2d'), q = sprite('icon/' + kind, 3); c.style.cssText = `width:${size}px;height:${size}px`; g.imageSmoothingQuality = 'high'; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, 0, 0, c.width, c.height); return c;
}
