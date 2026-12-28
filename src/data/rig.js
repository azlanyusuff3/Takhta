// Shared adult skeleton, five heads tall, in one 256 x 256 walk cell with the
// foot anchor at (128, 224). The templates, the placeholder walker and later
// the wearable layers all use these joints and hand sockets.
const AXIS = { SW: [0, 1], SE: [1, 0], NE: [0, -1], NW: [-1, 0] }, RIGHT = { SW: 'NW', SE: 'SW', NE: 'SE', NW: 'NE' };
/** frame: 0 to 4 in the walk (fractions allowed, it wraps), or 'stand'. The templates use 0, 1, 2, 3 and 'stand'. */
export function pose(dir, frame) {
  const on = ([x, y]) => [(x - y), (x + y) / 2], F = on(AXIS[dir]), R = on(AXIS[RIGHT[dir]]);
  const p = (fwd, side, up) => [128 + F[0] * fwd + R[0] * side, 224 + F[1] * fwd + R[1] * side - up];
  // stride: + means left foot in front. The lifted foot passes the standing one.
  const still = frame === 'stand', q = still ? 0 : frame * Math.PI / 2, up = still ? 0 : Math.sin(q), s = still ? 0 : 22 * Math.cos(q), liftL = 13 * Math.max(0, -up), liftR = 13 * Math.max(0, up), bob = 3 * Math.abs(up);
  const leg = (side, f, lift) => ({ hip: p(0, side, 92 + bob), knee: p(f * .5 + (still ? 1 : 4 + 7 * lift / 13), side, 47 + lift * .8), lift, ankle: p(f - 9 * lift / 13, side, 9 + lift), toe: p(f + 11 - 9 * lift / 13, side, 3 + lift * .6) });
  // broad shoulders, but a flatter line than the ground has, as in the approved paintings
  const arm = (side, f) => { const flat = R[1] * side * .55; return { shoulder: p(0, side, 140 + bob + flat), elbow: p(f * .4 - 2, side * 1.08, 111 + bob + flat), hand: p(f * .9 + 3, side * 1.1, 86 + bob + flat) }; };
  return { neck: p(0, 0, 150 + bob), head: p(2, 0, 171 + bob), headR: 19, pelvis: p(0, 0, 94 + bob), left: { ...leg(-9.5, s, liftL), ...arm(-17.5, -s) }, right: { ...leg(9.5, -s, liftR), ...arm(17.5, s) }, front: F[1] > 0, forward: F, side: R };
}
