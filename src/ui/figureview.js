import { figure, FIGURE, STAND, STEPS } from '../render/figure.js';
import { sprite } from '../render/assets.js';
import { t } from '../i18n/i18n.js';
import { h } from './dom.js';

const TAU = Math.PI * 2, STEP = TAU / 36;
/** A living paper doll. Drag sideways (or use the arrow keys) to turn it all the way round; a tap turns it a quarter. Walks if walking() is true. Stops by itself once removed. */
export function doll(spec, walking, height = 220) {
  let angle = -TAU / 8, last = '', from = null; const d = 2, w = Math.round(height), c = h('canvas', { width: w * d, height: height * d }), g = c.getContext('2d'), b = h('button', { type: 'button', className: 'doll', 'aria-label': t('turn') }, c); c.style.cssText = `width:${w}px;height:${height}px`;
  b.addEventListener('pointerdown', e => { delete b.dataset.dragged; from = { x: e.clientX, angle, moved: false }; try { b.setPointerCapture(e.pointerId); } catch { } });
  b.addEventListener('pointermove', e => { if (!from) return; const dx = e.clientX - from.x; if (Math.abs(dx) > 6) from.moved = true; if (from.moved) angle = from.angle + dx / height * TAU * .75; });
  const end = () => { if (from?.moved) b.dataset.dragged = '1'; from = null; }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  b.addEventListener('click', () => { if (b.dataset.dragged) delete b.dataset.dragged; else angle += TAU / 4; }); b.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); angle += s * STEP * 2; } });
  const draw = now => {
    if (!b.isConnected && last) return; const s = spec(), f = walking() ? Math.floor(now / 75) % STEPS : STAND, n = ((Math.round(angle / STEP) % 36) + 36) % 36, key = JSON.stringify(s) + n + ',' + f; b.dataset.turn = n;
    if (key !== last) { last = key; const k = height * d / 126; g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(58,44,34,.2)'; g.beginPath(); g.ellipse(c.width / 2, 114 * k, 26 * k, 9 * k, 0, 0, 7); g.fill(); g.drawImage(figure(s, n * STEP, f, 4), c.width / 2 + FIGURE.x * k, (114 + FIGURE.y) * k, FIGURE.w * k, FIGURE.h * k); }
    requestAnimationFrame(draw);
  }; requestAnimationFrame(draw); return b;
}
/** An item picture, trimmed to its cell. */
export function icon(kind, size = 48) {
  const c = h('canvas', { width: size * 2, height: size * 2, 'aria-hidden': 'true' }), g = c.getContext('2d'), q = sprite('icon/' + kind, 3); c.style.cssText = `width:${size}px;height:${size}px`; g.imageSmoothingQuality = 'high'; g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, 0, 0, c.width, c.height); return c;
}
