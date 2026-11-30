import { CATEGORIES } from '../../data/projects.js';

export function filterProjects(list, categoryId) {
  if (categoryId === 'all') return list.slice();
  return list.filter((p) => p.category === categoryId);
}

export function countByCategory(list) {
  const counts = { all: list.length };
  for (const c of CATEGORIES) counts[c.id] = 0;
  for (const p of list) counts[p.category] = (counts[p.category] ?? 0) + 1;
  return counts;
}
