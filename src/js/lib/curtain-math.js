/**
 * The curtain front sweeps the screen from left to right. Its position follows an ease-out curve
 * (like a graph that climbs fast and then flattens): it starts quickly and slows down as it
 * nearly fills the screen. Columns therefore flip at the time the curve reaches them:
 * time(x) = 1 - (1 - x)^(1/POWER), the inverse of position(t) = 1 - (1 - t)^POWER.
 * Both modes ('cover' on the way in, 'reveal' on the way out) use the same direction.
 */
const POWER = 2;
const SWEEP = 0.9; // seconds from the first column to the last one
const ROW_JITTER = 0.012; // tiny stagger per row so the edge is not a hard vertical line

/** Delay (s) before tile (c, r) of a cols x rows grid flips. */
export function tileDelay(c, r, cols, rows, mode, sweep = SWEEP) {
  const x = cols > 1 ? c / (cols - 1) : 0;
  const t = 1 - Math.pow(1 - x, 1 / POWER);
  const jitter = mode === 'cover' ? r : rows - 1 - r; // each mode keeps its own row order
  return t * sweep + jitter * ROW_JITTER;
}

/** Largest delay of the grid, i.e. when the last tile starts to flip. */
export function curtainDuration(cols, rows, mode, sweep = SWEEP) {
  return sweep + (rows - 1) * ROW_JITTER;
}
