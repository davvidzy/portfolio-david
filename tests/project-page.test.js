import { test, expect } from 'vitest';
import { hrefOf, normalizePage, renderProjectMain, projectDocument, inline } from '../src/js/lib/project-page.js';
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

test('masonry: one image is a centred section, two are a pair', () => {
  const p = { ...base, page: { layout: 'masonry', content: [
    { type: 'media', items: [{ src: '/a.jpg' }] },
    { type: 'media', items: [{ src: '/b.jpg', ratio: '1:1' }, { src: '/c.jpg', ratio: '9:16' }] },
  ] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html.match(/class="pj-sec"/g)).toHaveLength(2);
  expect(html.match(/class="pj-solo"/g)).toHaveLength(1);
  expect(html.match(/class="pj-duo"/g)).toHaveLength(1);
  expect(html).toContain('style="--ar:2"'); // no ratio chosen: the file's own (1000x500)
  expect(html).toContain('style="--ar:1"');
  expect(html).toContain('style="--ar:0.5625"');
  expect(html).toContain('data-glass');
});

test('masonry: text above or below the media, caption on every section, numbering shared with text sections', () => {
  const p = { ...base, page: { layout: 'masonry', content: [
    { type: 'media', items: [{ src: '/a.jpg' }], text: { position: 'below', eyebrow: 'O desafio', text: ['t1'] }, caption: 'Tela inicial' },
    { type: 'media', items: [{ src: '/b.jpg' }], text: { position: 'above', eyebrow: 'A solução', text: ['t2'] } },
    { type: 'text', eyebrow: 'Resultado', text: ['t3'], caption: 'Nota' },
  ] } };
  const html = renderProjectMain(p, [p], sizeOf);
  const [s1, s2] = html.split('class="pj-sec"').slice(1);
  expect(s1.indexOf('t1')).toBeGreaterThan(s1.indexOf('pj-solo')); // below
  expect(s2.indexOf('t2')).toBeLessThan(s2.indexOf('pj-solo')); // above
  expect(html).toContain('01 / O desafio');
  expect(html).toContain('02 / A solução');
  expect(html).toContain('03 / Resultado');
  expect(html).toContain('<p class="pj-caption">Tela inicial</p>');
  expect(html).toContain('<p class="pj-caption">Nota</p>');
});

test('masonry: loose images become single media sections', () => {
  const p = { ...base, page: { layout: 'masonry', content: [img('a'), img('b')] } };
  expect(renderProjectMain(p, [p], sizeOf).match(/class="pj-solo"/g)).toHaveLength(2);
});

test('default layout flattens media sections into stacked images', () => {
  const p = { ...base, page: { content: [{ type: 'media', items: [{ src: '/a.jpg' }, { src: '/b.jpg' }], text: { position: 'above', eyebrow: 'O desafio', text: ['x'] } }] } };
  const html = renderProjectMain(p, [p], sizeOf);
  expect(html).toContain('pj-stack');
  expect(html).toContain('01 / O desafio');
  expect(html.match(/class="pj-img real"/g)).toHaveLength(2);
});

test('videos: muted loop, poster when known, a pause button, one frame ratio, in both layouts', () => {
  const vs = (src) => (src === '/v.poster.jpg' ? { w: 1920, h: 1080 } : null);
  const stack = { ...base, page: { content: [{ type: 'image', src: '/v.mp4' }] } };
  const plain = renderProjectMain(stack, [stack]); // no poster file: no poster attribute, metadata preload
  expect(plain).toContain('<video class="pj-img real" src="/v.mp4" muted loop playsinline preload="metadata"');
  expect(plain).not.toContain('poster=');
  const withPoster = renderProjectMain(stack, [stack], vs);
  expect(withPoster).toContain('poster="/v.poster.jpg"');
  expect(withPoster).toContain('preload="none"');
  expect(withPoster).toContain('style="aspect-ratio:1920/1080"'); // no layout shift while it loads
  expect(withPoster).toContain('class="vid-btn"');
  const m = { ...base, page: { layout: 'masonry', content: [{ type: 'media', items: [{ src: '/v.mp4', ratio: '9:16' }, { src: '/w.webm' }] }] } };
  const html = renderProjectMain(m, [m], vs);
  expect(html).toContain('style="--ar:0.5625"'); // the chosen frame
  expect(html).toContain('style="--ar:1.7778"'); // no ratio: the poster's own proportions
  expect(html.match(/data-vid/g)).toHaveLength(2);
  expect(html.match(/class="vid-btn"/g)).toHaveLength(2);
});

test('inline links: [word](address) becomes a link, unsafe addresses stay text, html is escaped', () => {
  expect(inline('Veja [o site](https://example.com) e [contato](/contato).')).toBe(
    'Veja <a class="pj-link" href="https://example.com" target="_blank" rel="noopener">o site</a> e <a class="pj-link" href="/contato">contato</a>.'
  );
  expect(inline('[x](javascript:alert(1))')).toBe('[x](javascript:alert(1))');
  expect(inline('<b>a</b> [<i>](https://e.com)')).not.toContain('<b>');
  const p = { ...base, page: { content: [{ type: 'text', eyebrow: 'A', text: ['Leia [aqui](https://e.com).'] }] }, description: 'Resumo [link](https://l.com)' };
  const html = renderProjectMain(p, [p]);
  expect(html).toContain('class="pj-link" href="https://e.com"');
  expect(html).toContain('class="pj-link" href="https://l.com"');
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
  expect(out).toContain('<title>X | David, Product Designer</title>');
  expect(out).not.toContain('<!--PJ_');
});
