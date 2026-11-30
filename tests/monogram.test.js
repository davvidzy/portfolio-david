import { test, expect } from 'vitest';
import { Vector3 } from 'three';
import { createMonogramGeometry } from '../src/js/hero/monogram.js';

test('monogram geometry has vertices and sensible size', () => {
  const g = createMonogramGeometry();
  expect(g.attributes.position.count).toBeGreaterThan(0);
  g.computeBoundingBox();
  const size = g.boundingBox.getSize(new Vector3());
  expect(size.x).toBeGreaterThan(0);
  expect(size.y).toBeGreaterThan(0);
  expect(size.z).toBeGreaterThanOrEqual(0.3);
  expect(size.z).toBeLessThanOrEqual(0.6);
});
