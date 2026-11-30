import { test, expect } from 'vitest';
import { CHAPTER_WINDOWS, objectPose } from '../src/js/lib/story.js';

test('object hidden at start and end of the scroll', () => {
  expect(objectPose(0, 1440).opacity).toBe(0);
  expect(objectPose(1, 1440).opacity).toBe(0);
});
test('object visible in the middle, capped at .9', () => {
  expect(objectPose(0.5, 1440).opacity).toBeCloseTo(0.9, 5);
});
test('x crosses zero at a quarter of the scroll', () => {
  expect(objectPose(0.25, 1440).x).toBeCloseTo(0, 5);
});
test('scale is smaller on phones', () => {
  expect(objectPose(0.5, 500).scale).toBeLessThan(objectPose(0.5, 1440).scale);
});
test('chapter windows are ordered and do not overlap', () => {
  expect(CHAPTER_WINDOWS).toHaveLength(4);
  for (let i = 0; i < 3; i++) expect(CHAPTER_WINDOWS[i][1]).toBeLessThanOrEqual(CHAPTER_WINDOWS[i + 1][0]);
});
