import { test, expect } from 'vitest';
import { pushFor } from '../src/js/lib/push.js';

test('the side under the pointer sinks: pointer right leans right, pointer top leans the top away', () => {
  const v = pushFor(1, -1);
  expect(v.ry).toBeGreaterThan(0);
  expect(v.rx).toBeGreaterThan(0);
  expect(pushFor(-1, 1).ry).toBeLessThan(0);
});
test('centre of the card stays flat', () => {
  const v = pushFor(0, 0);
  expect(v.rx).toBeCloseTo(0);
  expect(v.ry).toBeCloseTo(0);
});
test('slides with the pointer, capped', () => {
  expect(pushFor(0, 0, 10, -6).x).toBeCloseTo(1);
  expect(pushFor(0, 0, 500, 0).x).toBe(3);
  expect(pushFor(5, -9).ry).toBeCloseTo(pushFor(1, -1).ry);
});
