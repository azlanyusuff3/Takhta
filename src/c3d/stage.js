// The renderer around a character: one small see-through canvas. The same class serves the game (tiny, pixel for pixel) and the test page (large).
import * as T from '../vendor/three-c3d.js';
export class Stage {
  constructor(canvas = document.createElement('canvas'), { ratio = 1, keep = false } = {}) {
    this.canvas = canvas; this.r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: keep, powerPreference: 'low-power' }); this.r.setPixelRatio(ratio); this.r.setClearColor(0, 0); this.r.outputColorSpace = T.SRGBColorSpace; this.r.toneMapping = T.NoToneMapping; this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, -20, 20); const sun = new T.DirectionalLight('#fff4e0', 1.9); sun.position.set(-.5, 1, 1); this.scene.add(new T.HemisphereLight('#ffffff', '#8a8496', 1.7), sun); this.pitch = 18; this.lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; this.onlost?.(); });
  }
  /** tall: how many pixels one body height takes; x, y: the pixel where the feet stand. */
  frame(w, h, tall, x, y) { if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.r.setSize(w, h, false); } this.aim(w, h, tall, x, y); }
  aim(w, h, tall, x, y) { const c = this.cam, a = this.pitch * Math.PI / 180; c.left = -x / tall; c.right = (w - x) / tall; c.top = y / tall; c.bottom = -(h - y) / tall; c.position.set(0, Math.sin(a), Math.cos(a)); c.lookAt(0, 0, 0); c.updateProjectionMatrix(); }
  /** A second, small picture in a corner of the same canvas, handed over before the big one is drawn. */
  peek(w, h, tall, x, y, pitch, take) { const p = this.pitch, r = this.r.getPixelRatio(); this.pitch = pitch; this.aim(w, h, tall, x, y); this.r.setViewport(0, 0, w / r, h / r); this.draw(); take(0, this.canvas.height - h, w, h); this.r.setViewport(0, 0, this.w, this.h); this.pitch = p; }
  show(o) { if (this.now) this.scene.remove(this.now.root); this.now = o; if (o) this.scene.add(o.root); }
  draw() { if (!this.lost) this.r.render(this.scene, this.cam); }
  dispose() { this.now?.dispose(); this.now = null; this.r.dispose(); this.r.forceContextLoss(); }
}
