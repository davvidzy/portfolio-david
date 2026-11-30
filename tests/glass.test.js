import { test, expect } from 'vitest';
import { glassInsets, glassPolygon } from '../src/js/lib/glass.js';

const opts = { pad: 12, band: 140, samples: 10 };

test('element well inside the viewport keeps the nominal inset everywhere', () => {
  const rows = glassInsets(300, 300, 900, opts);
  expect(rows.every((r) => r.inset === 12)).toBe(true);
});
test('rows touching the viewport edge flare out completely (inset 0)', () => {
  const top = glassInsets(-100, 400, 900, opts); // starts above the top edge
  expect(top[0].inset).toBe(0);
  const bottom = glassInsets(600, 600, 900, opts); // runs past the bottom edge
  expect(bottom[bottom.length - 1].inset).toBe(0);
});
test('inset grows smoothly with the distance from the edge', () => {
  const rows = glassInsets(0, 140, 900, opts); // exactly one band below the top edge
  for (let i = 1; i < rows.length; i++) expect(rows[i].inset).toBeGreaterThanOrEqual(rows[i - 1].inset);
  expect(rows[0].inset).toBe(0);
  expect(rows[rows.length - 1].inset).toBe(12);
});
test('polygon has two points per sample row and is a valid clip-path', () => {
  const poly = glassPolygon(glassInsets(0, 300, 900, opts));
  expect(poly.startsWith('polygon(')).toBe(true);
  expect(poly.match(/px/g).length).toBeGreaterThanOrEqual(2 * 11);
});
