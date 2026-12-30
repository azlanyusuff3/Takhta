// Things a 3D character can wear or hold. Slot names are those of the first game's items (src/data/items.js), so its inventory data fits as it is.
import * as T from '../vendor/three-c3d.js';

/** Where each slot hangs. bones: names tried in turn. at: 'joint', 'hand' (found from the mesh, see handOf) or 'mid' (halfway to the hand). All offsets are in body heights, turns in degrees, both in the rest pose: x to the character's left, y up, z forward. */
export const SOCKETS = {
  head: { bones: ['Head'], at: 'joint', move: [0, .06, 0], turn: [0, 0, 0] },
  hair: { bones: ['Head'], at: 'joint', move: [0, .06, 0], turn: [0, 0, 0] },
  torso: { bones: ['Chest', 'Spine', 'Root'], at: 'joint', move: [0, 0, 0], turn: [0, 0, 0] },
  hands: { bones: ['Hand.R', 'Forearm.R'], at: 'hand', move: [0, 0, 0], turn: [0, 0, 0] },
  boots: { bones: ['Foot.R'], at: 'joint', move: [0, 0, 0], turn: [0, 0, 0] },
  main: { bones: ['Hand.R', 'Forearm.R'], at: 'hand', move: [0, 0, .012], turn: [72, 0, 0] },
  off: { bones: ['Forearm.L'], at: 'mid', move: [.045, 0, .012], turn: [0, 78, 0] },
  pack: { bones: ['Chest', 'Spine', 'Root'], at: 'joint', move: [0, .08, -.1], turn: [0, 0, 0] },
  back: { bones: ['Chest', 'Spine', 'Root'], at: 'joint', move: [0, .15, -.07], turn: [0, 0, 0] },
};

const paint = (geo, colour) => { const g = geo.index ? geo.toNonIndexed() : geo, c = new T.Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const box = (w, h, d, x, y, z, c) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); return paint(g, c); };
/** One mesh and one material each, so a piece of gear costs one draw call. */
const whole = parts => new T.Mesh(T.mergeGeometries(parts), new T.MeshLambertMaterial({ vertexColors: true }));

/** Temporary shapes, only to test the sockets. Origin: where the hand holds it. Size in body heights. */
export const MAKE = {
  sword(steel = '#c9d2da') { const tip = new T.CylinderGeometry(0, .021, .05, 4); tip.rotateY(Math.PI / 4); tip.scale(.35, 1, 1.25); tip.translate(0, .435, 0); return whole([box(.016, .1, .018, 0, 0, 0, '#5a3524'), box(.024, .022, .026, 0, -.058, 0, '#c99a3c'), box(.024, .018, .12, 0, .056, 0, '#c99a3c'), box(.012, .35, .036, 0, .238, 0, steel), box(.014, .33, .008, 0, .23, 0, '#8d99a6'), paint(tip, steel)]); },
  shield() { const disc = (r, d, z, c) => { const g = new T.CylinderGeometry(r, r, d, 20); g.rotateX(Math.PI / 2); g.translate(0, 0, z); return paint(g, c); }; return whole([disc(.125, .018, 0, '#8a6a3a'), disc(.108, .02, .004, '#2f6b4a'), disc(.034, .03, .014, '#d8b25a'), box(.02, .2, .008, 0, 0, .014, '#d8b25a')]); },
};
