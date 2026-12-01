import { test, expect } from 'vitest';
import { pickPlaying } from '../src/js/lib/video-pick.js';

const v = (id, vis, dist, paused = false) => ({ id, vis, dist, paused });

test('only the video nearest the middle of the screen plays', () => {
  expect([...pickPlaying([v(0, 1, 300), v(1, 1, 100), v(2, 0.2, 10)])]).toEqual([1]);
});
test('a video that is mostly off screen does not play', () => {
  expect(pickPlaying([v(0, 0.3, 50)]).size).toBe(0);
});
test('the current one keeps playing until another is clearly closer', () => {
  expect([...pickPlaying([v(0, 1, 200), v(1, 1, 120)], { current: 0 })]).toEqual([0]);
  expect([...pickPlaying([v(0, 1, 500), v(1, 1, 120)], { current: 0 })]).toEqual([1]);
});
test('a video paused by the visitor stays paused', () => {
  expect([...pickPlaying([v(0, 1, 10, true), v(1, 1, 400)])]).toEqual([1]);
});
test('a video started by the visitor plays alone; without autoplay nothing else does', () => {
  expect([...pickPlaying([v(0, 1, 10), v(1, 1, 400)], { pinned: 1 })]).toEqual([1]);
  expect(pickPlaying([v(0, 1, 10)], { auto: false }).size).toBe(0);
  expect([...pickPlaying([v(0, 1, 10), v(1, 1, 400)], { pinned: 1, auto: false })]).toEqual([1]);
});
