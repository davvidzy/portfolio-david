import { test, expect } from 'vitest';
import { slugify, uniqueSlug, nextId, splitList, galleryRows, flattenGallery, cleanProject, validateProjects } from '../src/js/lib/project-data.js';
import { projects, CATEGORIES } from '../src/data/projects.js';

test('slugify removes accents and symbols', () => {
  expect(slugify('Redesenho do Site: Ação & Café!')).toBe('redesenho-do-site-acao-cafe');
});
test('uniqueSlug avoids slugs already used and the names of site pages', () => {
  expect(uniqueSlug('Meu Projeto', ['meu-projeto', 'meu-projeto-2'])).toBe('meu-projeto-3');
  expect(uniqueSlug('Contato', [])).toBe('contato-2');
  expect(uniqueSlug('???', [])).toBe('projeto');
});
test('nextId follows the highest id', () => {
  expect(nextId(['p1', 'p8', 'p3'])).toBe('p9');
  expect(nextId([])).toBe('p1');
});
test('splitList trims and drops empty items', () => {
  expect(splitList(' Figma, Vite ;; ')).toEqual(['Figma', 'Vite']);
});
test('galleryRows: first image wide, then pairs, and back to a flat list', () => {
  expect(galleryRows(['a', 'b', 'c', 'd'])).toEqual([['a'], ['b', 'c'], ['d']]);
  expect(galleryRows([])).toEqual([]);
  expect(flattenGallery([['a'], [{ src: 'b' }, 'c']])).toEqual(['a', 'b', 'c']);
});

const ok = { id: 'p1', slug: 'meu-projeto', title: 'Meu projeto', year: '2026', category: 'apps', tags: [], tone: 'teal', size: 'wide', media: { type: 'image', src: '/ph.svg' } };

test('cleanProject drops empty optional fields and keeps the filled ones', () => {
  const c = cleanProject({ ...ok, featured: false, page: { lead: '', client: 'X', tools: [], link: { label: 'Ver', href: '' }, sections: [{ eyebrow: 'a', title: '', text: [] }], gallery: [] } });
  expect(c).toEqual({ ...ok, page: { client: 'X' } });
  expect(cleanProject({ ...ok, page: { lead: '' } }).page).toBeUndefined();
});
test('validateProjects accepts good data and the real project file', () => {
  expect(validateProjects([ok], CATEGORIES)).toEqual([]);
  expect(validateProjects(projects, CATEGORIES)).toEqual([]);
});
test('validateProjects reports what would break the site', () => {
  const bad = (patch) => validateProjects([{ ...ok, ...patch }], CATEGORIES).join(' ');
  expect(bad({ title: ' ' })).toContain('título');
  expect(bad({ slug: 'Meu Projeto' })).toContain('slug');
  expect(bad({ slug: 'contato' })).toContain('página do site');
  expect(bad({ category: 'x' })).toContain('categoria');
  expect(bad({ media: { src: 'ph.svg' } })).toContain('capa');
  expect(validateProjects([ok, { ...ok, id: 'p2' }], CATEGORIES).join(' ')).toContain('repetido');
});
