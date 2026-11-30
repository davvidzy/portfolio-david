import { test, expect } from 'vitest';
import { slugify, uniqueSlug, nextId, parsePaths, splitList, galleryRows, buildEntry, insertEntry } from '../src/js/lib/new-project.js';

test('slugify removes accents and symbols', () => {
  expect(slugify('Redesenho do Site: Ação & Café!')).toBe('redesenho-do-site-acao-cafe');
});
test('uniqueSlug avoids slugs already used', () => {
  expect(uniqueSlug('Meu Projeto', ['meu-projeto', 'meu-projeto-2'])).toBe('meu-projeto-3');
  expect(uniqueSlug('???', [])).toBe('projeto');
});
test('nextId follows the highest id', () => {
  expect(nextId(['p1', 'p8', 'p3'])).toBe('p9');
  expect(nextId([])).toBe('p1');
});
test('parsePaths reads dragged paths with spaces and quotes', () => {
  expect(parsePaths('"C:\\Meus Docs\\a.png" \'b c.jpg\' d.png')).toEqual(['C:\\Meus Docs\\a.png', 'b c.jpg', 'd.png']);
  expect(parsePaths('')).toEqual([]);
});
test('splitList trims and drops empty items', () => {
  expect(splitList(' Figma, Vite ;; ')).toEqual(['Figma', 'Vite']);
});
test('galleryRows: first image wide, then pairs', () => {
  expect(galleryRows(['a', 'b', 'c', 'd'])).toEqual([['a'], ['b', 'c'], ['d']]);
  expect(galleryRows([])).toEqual([]);
});

const base = { id: 'p9', slug: 'x', title: "Dona's Café", year: '2026', category: 'apps', tags: ['Design UX/UI'], description: 'Resumo.', featured: true, index: 0, tools: [], gallery: [] };
const evalEntry = (entry) => new Function('img', `return [${entry}][0]`)({ type: 'image', src: '/ph.svg' });

test('buildEntry writes a valid JS object', () => {
  const obj = evalEntry(buildEntry({ ...base, cover: '/projetos/x/capa.jpg', gallery: ['/projetos/x/1.jpg', '/projetos/x/2.jpg'], tools: ['Figma'] }));
  expect(obj).toMatchObject({ id: 'p9', slug: 'x', featured: true, title: "Dona's Café", category: 'apps', media: { src: '/projetos/x/capa.jpg' } });
  expect(obj.page.gallery).toEqual([['/projetos/x/1.jpg'], ['/projetos/x/2.jpg']]);
  expect(obj.page.tools).toEqual(['Figma']);
});
test('buildEntry without images keeps the placeholder', () => {
  expect(evalEntry(buildEntry(base)).media.src).toBe('/ph.svg');
});
test('insertEntry appends before the closing bracket and keeps line endings', () => {
  const src = "export const projects = [\r\n  { id: 'p1' },\r\n];\r\n";
  const out = insertEntry(src, "  { id: 'p2' },");
  expect(out).toBe("export const projects = [\r\n  { id: 'p1' },\r\n  { id: 'p2' },\r\n];\r\n");
  expect(() => insertEntry('nothing here', 'x')).toThrow();
});
