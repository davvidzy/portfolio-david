import { test, expect } from 'vitest';
import { CHAPTER_WINDOWS, objectPose } from '../src/js/lib/story.js';

const W = 1440;
const H = 900;
const at = (p, w = W) => objectPose(p, w, H);

test('object hidden at the start, visible once the story begins, stays visible to the end', () => {
  expect(at(0).opacity).toBe(0);
  expect(at(0.14).opacity).toBe(1);
  expect(at(1).opacity).toBe(1);
});
test('object sits opposite the text: centre, left, right, centre', () => {
  expect(Math.abs(at(0.23).x)).toBeLessThan(W * 0.02); // chapter 1: below the centred text
  expect(at(0.44).x).toBeLessThan(-W * 0.15); // chapter 2: text on the right
  expect(at(0.63).x).toBeGreaterThan(W * 0.15); // chapter 3: text on the left
  expect(Math.abs(at(0.83).x)).toBeLessThan(W * 0.02); // chapter 4: centred
});
test('chapter 4 lifts the object above chapter 1', () => {
  expect(at(0.83).y).toBeLessThan(at(0.23).y);
});
test('path is continuous', () => {
  for (let p = 0; p < 0.999; p += 0.001) {
    const a = at(p);
    const b = at(p + 0.001);
    expect(Math.abs(a.x - b.x)).toBeLessThan(25);
    expect(Math.abs(a.y - b.y)).toBeLessThan(25);
  }
});
test('phones: smaller, narrower path, object stays below the text', () => {
  expect(at(0.5, 500).scale).toBeLessThan(at(0.5).scale);
  expect(Math.abs(at(0.44, 500).x)).toBeLessThan(500 * 0.2);
  expect(at(0.83, 500).y).toBeGreaterThan(0);
});
test('scroll only moves the object; spinning is automatic and lives in the scene', () => {
  for (const p of [0, 0.3, 0.6, 1]) {
    const pose = at(p);
    expect([pose.rx, pose.ry, pose.rz]).toEqual([0, 0, 0]);
  }
});
test('chapter windows are ordered and do not overlap', () => {
  expect(CHAPTER_WINDOWS).toHaveLength(4);
  for (let i = 0; i < 3; i++) expect(CHAPTER_WINDOWS[i][1]).toBeLessThanOrEqual(CHAPTER_WINDOWS[i + 1][0]);
});
