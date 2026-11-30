import { test, expect } from 'vitest';
import { coverMap, density, buildDots } from '../src/js/lib/dots.js';

// deterministic pseudo random numbers
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

test('coverMap fills the box and crops the long side, centred', () => {
  const wide = coverMap(1000, 1000, 1920, 1080); // picture wider than the box: crops left and right
  expect(wide.s).toBeCloseTo(1000 / 1080, 6);
  expect(wide.ox).toBeLessThan(0);
  expect(wide.oy).toBeCloseTo(0, 6);
  const tall = coverMap(500, 1000, 1000, 500); // very wide picture in a tall box
  expect(tall.s).toBeCloseTo(2, 6);
  expect(tall.ox).toBeCloseTo((500 - 2000) / 2, 6);
});
test('density grows with brightness and stays in 0..1', () => {
  expect(density(0)).toBe(0);
  expect(density(1)).toBe(1);
  expect(density(0.7)).toBeGreaterThan(density(0.4));
});

const lw = 20;
const lh = 10;
const half = (leftValue, rightValue) => Float32Array.from({ length: lw * lh }, (_, i) => (i % lw < lw / 2 ? leftValue : rightValue));
const base = { lw, lh, image: { w: 200, h: 100 }, view: { w: 400, h: 200 }, gap: 4 };

test('dots stay inside the region and are returned relative to it', () => {
  const region = { x: 200, y: 0, w: 200, h: 200 };
  const d = buildDots({ ...base, luma: half(1, 1), region, rand: seeded() });
  expect(d.n).toBeGreaterThan(500);
  for (let i = 0; i < d.n; i++) {
    expect(d.hx[i]).toBeGreaterThanOrEqual(0);
    expect(d.hx[i]).toBeLessThan(region.w);
    expect(d.hy[i]).toBeLessThan(region.h);
  }
});
test('bright areas get more dots than dark ones, and black gets none', () => {
  const full = { x: 0, y: 0, w: 400, h: 200 };
  const d = buildDots({ ...base, luma: half(0.9, 0.3), region: full, rand: seeded(7) });
  const left = [...d.hx].filter((x) => x < 200).length;
  const right = d.n - left;
  expect(left).toBeGreaterThan(right * 2);
  expect(buildDots({ ...base, luma: half(0, 0), region: full, rand: seeded(3) }).n).toBe(0);
});
