import { test, expect } from 'vitest';
import { projects } from '../src/data/projects.js';
import { filterProjects, countByCategory } from '../src/js/lib/filter.js';

test('all returns every project', () => {
  expect(filterProjects(projects, 'all')).toHaveLength(8);
});
test('apps returns only apps', () => {
  const r = filterProjects(projects, 'apps');
  expect(r.length).toBeGreaterThan(0);
  expect(r.every((p) => p.category === 'apps')).toBe(true);
});
test('unknown category returns empty', () => {
  expect(filterProjects(projects, 'nope')).toEqual([]);
});
test('countByCategory', () => {
  expect(countByCategory(projects)).toEqual({ all: 8, websites: 3, apps: 3, dashboards: 2 });
});
