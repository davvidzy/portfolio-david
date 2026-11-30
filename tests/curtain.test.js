import { test, expect } from 'vitest';
import { tileDelay, curtainDuration } from '../src/js/lib/curtain-math.js';

const cols = 14;
const rows = 9;

test('the front moves from left to right in both modes', () => {
  for (const mode of ['cover', 'reveal']) {
    expect(tileDelay(0, 4, cols, rows, mode)).toBeLessThan(tileDelay(1, 4, cols, rows, mode));
    expect(tileDelay(cols - 2, 4, cols, rows, mode)).toBeLessThan(tileDelay(cols - 1, 4, cols, rows, mode));
  }
});
test('it starts fast and slows down near the end (ease-out)', () => {
  const t = (c) => tileDelay(c, 0, cols, rows, 'cover');
  const firstStep = t(1) - t(0);
  const lastStep = t(cols - 1) - t(cols - 2);
  expect(lastStep).toBeGreaterThan(firstStep * 2);
  // the front covers more than half of the screen in well under half of the time
  expect(t(Math.round((cols - 1) / 2))).toBeLessThan(t(cols - 1) * 0.5);
});
test('delays are never negative and duration is the largest delay', () => {
  for (const mode of ['cover', 'reveal']) {
    let max = 0;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const d = tileDelay(c, r, cols, rows, mode);
        expect(d).toBeGreaterThanOrEqual(0);
        max = Math.max(max, d);
      }
    expect(curtainDuration(cols, rows, mode)).toBeCloseTo(max, 8);
  }
});
