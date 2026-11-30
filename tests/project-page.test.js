import { test, expect } from 'vitest';
import { projects } from '../src/data/projects.js';
import { hrefOf, normalizePage, renderProjectMain, projectDocument } from '../src/js/lib/project-page.js';

test('every project has a unique slug and its own page address', () => {
  const slugs = projects.map((p) => p.slug);
  expect(new Set(slugs).size).toBe(projects.length);
  projects.forEach((p) => expect(hrefOf(p)).toBe(`/${p.slug}.html`));
});

test('a project with no page fields still gets a complete provisional page', () => {
  const p = projects.find((x) => x.id === 'p2');
  const d = normalizePage(p);
  expect(d.sections.length).toBeGreaterThan(0);
  expect(d.gallery.length).toBeGreaterThan(0);
  const html = renderProjectMain(p, projects);
  expect(html).toContain('Projeto Dois');
  expect(html).toContain('<dt>Tipo</dt><dd>Apps</dd>');
  expect(html).toContain('<dt>Ano</dt><dd>2026</dd>');
  expect(html).toContain('data-glass');
  expect(html).not.toContain('Ferramentas utilizadas'); // no tools given: the block is left out
});

test('filled fields show up: tools, sections with line breaks, gallery rows, visit link', () => {
  const p = { id: 'x', slug: 'x', title: 'X', year: '2026', category: 'websites', tone: 'teal', tags: ['A'], description: 'd',
    page: { tools: ['Figma'], link: { label: 'Ver o site', href: 'https://example.com' },
      sections: [{ eyebrow: 'O desafio', title: 'Linha um\nlinha dois', text: ['a', 'b'] }],
      gallery: [['/a.jpg'], ['/b.jpg', '/c.jpg']] } };
  const html = renderProjectMain(p, [p]);
  expect(html).toContain('Ferramentas utilizadas');
  expect(html).toContain('<li>Figma</li>');
  expect(html).toContain('01 / O desafio');
  expect(html).toContain('Linha um<br>linha dois');
  expect(html.match(/<p data-reveal>/g)).toHaveLength(2);
  expect(html).toContain('pj-media--wide');
  expect(html).toContain('pj-pair');
  expect(html).toContain('href="https://example.com"');
  expect(html).toContain('class="real"'); // real images are not dimmed like the placeholder
});

test('next project link follows the list, and the last one goes back to the portfolio', () => {
  expect(renderProjectMain(projects[0], projects)).toContain('href="/projeto-2.html"');
  const last = projects.at(-1);
  expect(renderProjectMain(last, projects)).toContain('href="/portfolio.html"');
});

test('html in fields is escaped', () => {
  const p = { id: 'y', slug: 'y', title: '<b>y</b>', year: '1', category: 'apps', description: '' };
  expect(renderProjectMain(p, [p])).not.toContain('<b>y</b>');
});

test('document: template markers are replaced', () => {
  const t = '<title><!--PJ_TITLE--></title><meta content="<!--PJ_DESC-->"><main><!--PJ_MAIN--></main>';
  const out = projectDocument(t, projects[0], projects);
  expect(out).toContain('<title>Projeto Um | David</title>');
  expect(out).not.toContain('<!--PJ_');
});
