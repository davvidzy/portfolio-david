import { test, expect } from 'vitest';
import { tileDelay, curtainDuration } from '../src/js/lib/curtain-math.js';

const cols = 14;
const rows = 9;
const mid = (cols - 1) / 2;

test('the front rises from the bottom: higher rows flip later', () => {
  for (let h = 0; h < rows - 1; h++) expect(tileDelay(6, h, cols, rows)).toBeLessThan(tileDelay(6, h + 1, cols, rows));
});
test('it is a pyramid: the centre leads and the sides follow', () => {
  expect(tileDelay(mid - 0.5, 0, cols, rows)).toBeLessThan(tileDelay(0, 0, cols, rows));
  expect(tileDelay(0, 0, cols, rows)).toBeCloseTo(tileDelay(cols - 1, 0, cols, rows), 8);
  // a side tile at the bottom flips after a centre tile a few rows higher
  expect(tileDelay(0, 0, cols, rows)).toBeGreaterThan(tileDelay(6, 2, cols, rows));
});
test('explosive at the start, slowing down a lot at the end (ease-out)', () => {
  const t = (h) => tileDelay(0, h, cols, rows); // a corner column runs all the way to p = 1
  const firstStep = t(1) - t(0);
  const lastStep = t(rows - 1) - t(rows - 2);
  expect(lastStep).toBeGreaterThan(firstStep * 3);
  // more than half of the screen is covered in well under a third of the time
  expect(tileDelay(6, Math.round((rows - 1) / 2), cols, rows)).toBeLessThan(curtainDuration() * 0.35);
});
test('rows under the screen flip with the first row, and nothing is negative', () => {
  expect(tileDelay(6, -3, cols, rows)).toBe(tileDelay(6, 0, cols, rows));
  for (let h = -2; h < rows; h++) for (let c = 0; c < cols; c++) expect(tileDelay(c, h, cols, rows)).toBeGreaterThanOrEqual(0);
});
test('the whole sweep takes the configured time: the last tile is a top corner', () => {
  expect(tileDelay(0, rows - 1, cols, rows)).toBeCloseTo(curtainDuration(), 8);
  let max = 0;
  for (let h = 0; h < rows; h++) for (let c = 0; c < cols; c++) max = Math.max(max, tileDelay(c, h, cols, rows));
  expect(max).toBeCloseTo(curtainDuration(), 8);
});
