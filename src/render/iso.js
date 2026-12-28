export const TW = 128, TH = 64;                 // terrain diamond in logical pixels
export const isoX = (x, y) => (x - y) * TW / 2;
export const isoY = (x, y) => (x + y) * TH / 2;
export const tileOf = (sx, sy) => [(sx / (TW / 2) + sy / (TH / 2)) / 2, (sy / (TH / 2) - sx / (TW / 2)) / 2];
/** Tile rectangle that covers a rectangle of logical pixels. */
export function tileBounds(x0, y0, x1, y1) { return [tileOf(x0, y0)[0], tileOf(x1, y0)[1], tileOf(x1, y1)[0], tileOf(x0, y1)[1]]; }
