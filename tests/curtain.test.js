import { test, expect } from 'vitest';
import { tileDelay, curtainDuration } from '../src/js/lib/curtain-math.js';

const cols = 14;
const rows = 9;

test('cover starts at the top centre and spreads down and out (V front)', () => {
  const first = tileDelay(6, 0, cols, rows, 'cover');
  expect(first).toBeLessThan(tileDelay(6, 4, cols, rows, 'cover'));
  expect(first).toBeLessThan(tileDelay(0, 0, cols, rows, 'cover'));
  expect(tileDelay(0, rows - 1, cols, rows, 'cover')).toBeCloseTo(curtainDuration(cols, rows, 'cover'), 5);
});
test('reveal starts at the bottom centre and spreads up and out (pyramid front)', () => {
  const first = tileDelay(6, rows - 1, cols, rows, 'reveal');
  expect(first).toBeLessThan(tileDelay(6, 0, cols, rows, 'reveal'));
  expect(first).toBeLessThan(tileDelay(0, rows - 1, cols, rows, 'reveal'));
});
test('left and right mirror each other', () => {
  expect(tileDelay(2, 3, cols, rows, 'cover')).toBeCloseTo(tileDelay(cols - 1 - 2, 3, cols, rows, 'cover'), 8);
});
test('delays are never negative and duration is the largest delay', () => {
  let max = 0;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const d = tileDelay(c, r, cols, rows, 'reveal');
      expect(d).toBeGreaterThanOrEqual(0);
      max = Math.max(max, d);
    }
  expect(curtainDuration(cols, rows, 'reveal')).toBeCloseTo(max, 8);
});
