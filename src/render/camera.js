import { isoX, isoY, tileOf } from './iso.js';
import { clamp } from '../core/math.js';

/** Looks at a point in tiles. Knows nothing about the simulation. */
export class Camera {
  constructor() { Object.assign(this, { x: 0, y: 0, zoom: 1, want: 1, follow: true, limits: [.35, 1.8], W: 1, H: 1 }); }
  size(W, H) { this.W = W; this.H = H; }
  bookmark() { return { x: this.x, y: this.y, zoom: this.want, follow: this.follow }; }
  restore(b, limits = this.limits) { this.limits = limits; this.x = b.x; this.y = b.y; this.zoom = this.want = clamp(b.zoom || 1, ...limits); this.follow = b.follow; }
  /** Moves towards the target; returns true while still moving. */
  step(dt, target) {
    const f = 1 - Math.exp(-dt * 7); let busy = false;
    if (this.follow && target) { const dx = target.x - this.x, dy = target.y - this.y; if (Math.abs(dx) + Math.abs(dy) > .004) { this.x += dx * f; this.y += dy * f; busy = true; } }
    if (Math.abs(this.want - this.zoom) > .001) { this.zoom += (this.want - this.zoom) * (1 - Math.exp(-dt * 14)); busy = true; } else this.zoom = this.want;
    return busy;
  }
  toWorld(px, py) { return tileOf((px - this.W / 2) / this.zoom + isoX(this.x, this.y), (py - this.H / 2) / this.zoom + isoY(this.x, this.y)); }
  toScreen(x, y) { return [(isoX(x, y) - isoX(this.x, this.y)) * this.zoom + this.W / 2, (isoY(x, y) - isoY(this.x, this.y)) * this.zoom + this.H / 2]; }
  pan(dx, dy) { this.follow = false; [this.x, this.y] = tileOf(isoX(this.x, this.y) - dx / this.zoom, isoY(this.x, this.y) - dy / this.zoom); }
  /** Keeps the ground under (px, py) still, unless the camera is following someone. */
  zoomBy(k, px = this.W / 2, py = this.H / 2, now = false) {
    const z = clamp(this.want * k, ...this.limits);
    if (this.follow) { this.want = z; if (now) this.zoom = z; return; }
    const a = this.toWorld(px, py); this.zoom = this.want = z; const b = this.toWorld(px, py); this.x += a[0] - b[0]; this.y += a[1] - b[1];
  }
}
