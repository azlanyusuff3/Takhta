// Turns touch, mouse and keyboard into a few gestures. Each view decides what they mean.
// on: { tap(x, y), stick(x, y | null), pan(dx, dy), zoom(k, x, y), key(code) }  screen directions, CSS pixels
const REST = 14, FULL = 46;
export class Input {
  constructor(el, on) {
    this.on = on; this.ptr = new Map(); this.keys = new Set(); this.stick = null; this.enabled = false; this.pinched = false; this.glide = false;   // glide: one finger moves the view instead of steering somebody
    el.addEventListener('pointerdown', e => this.down(e, el)); el.addEventListener('pointermove', e => this.move(e));
    el.addEventListener('pointerup', e => this.up(e, true)); el.addEventListener('pointercancel', e => this.up(e, false)); el.addEventListener('lostpointercapture', e => this.up(e, false));
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { e.preventDefault(); if (this.enabled) on.zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * .0016), e.clientX, e.clientY); }, { passive: false });
    addEventListener('keydown', e => { if (!this.enabled || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (MOVE[e.code]) { e.preventDefault(); this.keys.add(e.code); this.walk(); } else if (!e.repeat && !(e.target.tagName === 'BUTTON' && /Space|Enter/.test(e.code)) && on.key(e.code)) e.preventDefault(); });
    addEventListener('keyup', e => { if (this.keys.delete(e.code)) this.walk(); }); addEventListener('blur', () => this.release());
  }
  /** Lets go of everything: used by menus, tab switches and lost focus. */
  release() { this.ptr.clear(); this.keys.clear(); this.stick = null; this.on.stick(null); }
  down(e, el) {
    if (!this.enabled) return; document.activeElement?.blur?.(); try { el.setPointerCapture(e.pointerId); } catch { }
    const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan: e.pointerType === 'mouse' && e.button !== 0, mouse: e.pointerType === 'mouse' }; this.ptr.set(e.pointerId, p);
    if (this.ptr.size === 1) this.pinched = false; else { this.pinched = true; this.drift = [0, 0]; this.sliding = false; if (this.stick) { this.stick = null; this.on.stick(null); } }
  }
  move(e) {
    const p = this.ptr.get(e.pointerId); if (!p) return; const px = p.x, py = p.y;
    if (this.ptr.size === 2) {
      const o = [...this.ptr].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(px - o.x, py - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y);
      // a pinch only zooms; the view slides once the two fingers clearly travel together
      this.drift[0] += (e.clientX - px) / 2; this.drift[1] += (e.clientY - py) / 2; if (!this.sliding && Math.hypot(...this.drift) > 26) this.sliding = true; if (this.sliding) this.on.pan((e.clientX - px) / 2, (e.clientY - py) / 2); if (d0 > 20 && d1 > 20) this.on.zoom(d1 / d0, (e.clientX + o.x) / 2, (e.clientY + o.y) / 2, true);
    } else if (this.glide && !this.pinched && !p.pan && !p.slid && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > REST) { p.slid = true; this.on.pan(e.clientX - p.x0, e.clientY - p.y0); }
    else if (p.pan || p.slid) this.on.pan(e.clientX - px, e.clientY - py);
    else if (this.glide) return;
    else if (!this.pinched) {
      const dx = e.clientX - p.x0, dy = e.clientY - p.y0, l = Math.hypot(dx, dy);
      if (this.stick || l > REST) { const k = Math.min(1, l / FULL) / (l || 1); this.stick = { x: p.x0, y: p.y0, dx: dx * k, dy: dy * k }; this.on.stick(dx * k, dy * k); }
    }
    p.x = e.clientX; p.y = e.clientY;
  }
  up(e, real) {
    const p = this.ptr.get(e.pointerId); if (!p) return; this.ptr.delete(e.pointerId);
    if (this.stick) { this.stick = null; this.walk(); } else if (real && !this.pinched && !p.pan && !p.slid && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) <= REST) this.on.tap(e.clientX, e.clientY);
  }
  walk() { let x = 0, y = 0; for (const k of this.keys) { x += MOVE[k][0]; y += MOVE[k][1]; } const l = Math.hypot(x, y); l ? this.on.stick(x / l, y / l) : this.on.stick(null); }
}
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
