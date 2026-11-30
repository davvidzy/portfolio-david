import { test, expect } from 'vitest';
import { hrefOf, normalizePage, renderProjectMain, projectDocument } from '../src/js/lib/project-page.js';
import { projects } from '../src/data/projects.js';

const base = { id: 'x', slug: 'x', title: 'X', year: '2026', category: 'websites', tone: 'teal', tags: ['A'], description: 'd' };
const img = (n) => ({ type: 'image', src: `/${n}.jpg` });
const sizes = { '/a.jpg': { w: 1000, h: 500 }, '/b.jpg': { w: 400, h: 800 }, '/c.jpg': { w: 600, h: 600 } };
const sizeOf = (src) => sizes[src] ?? null;

test('every project has a unique slug and its own page address', () => {
  const slugs = projects.map((p) => p.slug);
  expect(new Set(slugs).size).toBe(projects.length);
  projects.forEach((p) => expect(hrefOf(p)).toBe(`/${p.slug}`));
});

test('a project with no page fields still gets a complete provisional page, with no invented text sections', () => {
  const p = { ...base, category: 'apps' };
  const d = normalizePage(p);
  expect(d.content.filter((b) => b.type === 'image').length).toBeGreaterThan(0);
  expect(d.content.some((b) => b.type === 'text')).toBe(false);
  expect(d.layout).toBe('default');
  const html = renderProjectMain(p, [p]);
  expect(html).toContain('<dt>Tipo</dt><dd>Apps</dd>');
  expect(html).toContain('<dt>Ano</dt><dd>2026</dd>');
  expect(html).toContain('data-glass'); // the cover keeps the glass edges
  expect(html).not.toContain('Ferramentas utilizadas'); // no tools given: the block is left out
});

test('default layout: images of a run share one section, stacked with no frame', () => {
  const p = { ...base, page: { content: [img('a'), img('b'), img('c')] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html).toContain('pj-stack');
  expect(html).not.toContain('pj-masonry');
  expect(html.match(/class="pj-img real"/g)).toHaveLength(3);
  expect(html).toContain('width="1000" height="500"'); // size known: no layout shift while it loads
  expect(html.match(/class="pj-gallery"/g)).toHaveLength(1);
});

test('text blocks split the images into runs and are numbered', () => {
  const p = { ...base, page: { content: [img('a'), { type: 'text', eyebrow: 'O desafio', title: 'Linha um\nlinha dois', text: ['a', 'b'] }, img('b'), { type: 'text', eyebrow: 'A solução', text: ['c'] }] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html.match(/class="pj-gallery"/g)).toHaveLength(2);
  expect(html).toContain('01 / O desafio');
  expect(html).toContain('02 / A solução');
  expect(html).toContain('Linha um<br>linha dois');
});

test('masonry layout: each image keeps its own ratio and the glass edges', () => {
  const p = { ...base, page: { layout: 'masonry', content: [img('a'), img('b'), img('zz')] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html).toContain('pj-masonry');
  expect(html).toContain('style="--ar:2"');
  expect(html).toContain('style="--ar:0.5"');
  expect(html).toContain('pj-masonry-plain'); // size unknown: plain image, no crop
});

test('the cover keeps its proportions when the size is known', () => {
  const p = { ...base, page: { cover: { src: '/c.jpg' } } };
  expect(renderProjectMain(p, [p], sizeOf)).toContain('pj-media--fit');
  expect(renderProjectMain(p, [p])).toContain('pj-media--wide');
});

test('tools show as icons with the name as tooltip; unknown ones as text', () => {
  const p = { ...base, page: { tools: ['Figma', 'Next.js', 'Ferramenta X'] } };
  const html = renderProjectMain(p, [p]);
  expect(html).toContain('Ferramentas utilizadas');
  expect(html).toContain('data-tip="Figma"');
  expect(html).toContain('data-tip="Next.js"');
  expect(html).toContain('<span class="tool tool--text">Ferramenta X</span>');
});

test('old pages (sections + gallery rows) still render', () => {
  const p = { ...base, page: { sections: [{ eyebrow: 'O desafio', text: ['a'] }], gallery: [['/a.jpg'], ['/b.jpg', '/c.jpg']] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html).toContain('01 / O desafio');
  expect(html.match(/class="pj-img real"/g)).toHaveLength(3);
});

test('visit link and next project', () => {
  const a = { ...base, page: { link: { label: 'Ver o site', href: 'https://example.com' } } };
  const b = { ...base, id: 'y', slug: 'y', title: 'Y' };
  expect(renderProjectMain(a, [a, b])).toContain('href="https://example.com"');
  expect(renderProjectMain(a, [a, b])).toContain('href="/y"');
  expect(renderProjectMain(b, [a, b])).toContain('href="/portfolio"');
});

test('html in fields is escaped', () => {
  const p = { ...base, title: '<b>y</b>' };
  expect(renderProjectMain(p, [p])).not.toContain('<b>y</b>');
});

test('document: template markers are replaced', () => {
  const t = '<title><!--PJ_TITLE--></title><meta content="<!--PJ_DESC-->"><main><!--PJ_MAIN--></main>';
  const out = projectDocument(t, base, [base]);
  expect(out).toContain('<title>X | David</title>');
  expect(out).not.toContain('<!--PJ_');
});
