import { CATEGORIES } from '../../data/projects.js';
import { toolFor } from '../../data/tools.js';
import { LAYOUTS, contentOf } from './project-data.js';

export const PLACEHOLDER = '/ph.svg';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Titles accept "\n" for a line break. */
const title = (s) => esc(s).replaceAll('\n', '<br>');

/** Address of a project's page, or "#" while it has none. */
export const hrefOf = (p) => p.href ?? (p.slug ? `/${p.slug}` : '#');

const image = (v, alt) => (typeof v === 'string' ? { src: v, alt } : { alt, ...v });

/** Provisional content for every field a project page can have; real fields in `p.page` win. */
export function normalizePage(p) {
  const page = p.page ?? {};
  const label = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
  const ph = (alt) => ({ src: PLACEHOLDER, alt: `${alt} (imagem provisória)` });
  const content = contentOf(page).map((b) => (b.type === 'image' ? { ...b, ...image(b, `Imagem do ${p.title}`) } : b));
  return {
    lead: page.lead ?? `${p.description ?? ''}`,
    client: page.client ?? 'Cliente (preencher)',
    link: page.link ?? null,
    type: page.type ?? label,
    services: page.services ?? p.tags ?? [],
    tools: page.tools ?? [],
    cover: image(page.cover ?? ph(`Capa do ${p.title}`), `Capa do ${p.title}`),
    layout: LAYOUTS.some((l) => l.id === page.layout) ? page.layout : 'default',
    // no content yet: three placeholders, so the layout can be seen. Text sections only exist when added.
    content: content.length ? content : [ph('Tela principal'), ph('Detalhe de interface'), ph('Versão mobile')].map((i) => ({ type: 'image', ...i })),
  };
}

/** Width/height of an image as CSS: a ratio when the size is known (the layout reserves the space), or null. */
const ratio = (dims) => (dims?.w > 0 && dims?.h > 0 ? Math.round((dims.w / dims.h) * 10000) / 10000 : null);

/** Image that keeps its own proportions and the glass edges (cover, masonry). */
const fitFigure = (img, tone, dims) =>
  `<figure class="pj-media pj-media--fit tone-${esc(tone)}" style="--ar:${ratio(dims)}" data-glass><span class="glass-fill"><img src="${esc(img.src)}" alt="${esc(img.alt ?? '')}" width="${dims.w}" height="${dims.h}" loading="lazy"${img.src !== PLACEHOLDER ? ' class="real"' : ''}></span></figure>`;

/** Plain image, no crop and no frame (stacked layout, or an image whose size is unknown). */
const plainImage = (img, dims) =>
  `<img class="pj-img${img.src !== PLACEHOLDER ? ' real' : ''}" src="${esc(img.src)}" alt="${esc(img.alt ?? '')}"${dims ? ` width="${dims.w}" height="${dims.h}"` : ''} loading="lazy">`;

/** Legacy fixed-ratio frame, for images whose size is unknown. */
const frame = (img, kind, tone) => {
  const real = img.src !== PLACEHOLDER ? ' class="real"' : '';
  return `<figure class="pj-media pj-media--${kind} tone-${esc(tone)}" data-glass><span class="glass-fill"><img src="${esc(img.src)}" alt="${esc(img.alt ?? '')}" loading="lazy"${real}></span></figure>`;
};

const coverFigure = (img, tone, dims) => (ratio(dims) ? fitFigure(img, tone, dims) : frame(img, 'wide', tone));

const textBlock = (s, n) =>
  `<section class="section pj-text"><div class="wrap pj-text-grid"><p class="eyebrow" data-reveal>${String(n).padStart(2, '0')} / ${esc(s.eyebrow ?? '')}</p><div class="pj-text-col">${s.title ? `<h2 data-split>${title(s.title)}</h2>` : ''}${(s.text ?? []).map((t) => `<p data-reveal>${esc(t)}</p>`).join('')}</div></div></section>`;

/** Runs of images become one section: stacked with no gap (default) or masonry. */
const imageRun = (imgs, layout, tone, sizeOf) => {
  if (layout === 'masonry') {
    const items = imgs.map((i) => {
      const d = sizeOf(i.src);
      return ratio(d) ? fitFigure(i, tone, d) : `<div class="pj-masonry-plain">${plainImage(i, null)}</div>`;
    });
    return `<section class="pj-gallery"><div class="wrap pj-masonry">${items.join('')}</div></section>`;
  }
  return `<section class="pj-gallery"><div class="wrap pj-stack">${imgs.map((i) => plainImage(i, sizeOf(i.src))).join('')}</div></section>`;
};

const toolItem = (name) => {
  const t = toolFor(name);
  return t
    ? `<li><button class="tool" type="button" data-tip="${esc(t.label)}" aria-label="${esc(t.label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t.path}"/></svg></button></li>`
    : `<li><span class="tool tool--text">${esc(name)}</span></li>`;
};

const ARROW =
  '<svg class="ll-arrow" width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h12m-5-5l5 5-5 5"/></svg>';

const lineLink = (href, label) =>
  `<a class="line-link line-link--lg" href="${esc(href)}" data-line-link><span class="ll-top"></span><span class="ll-row"><span class="ll-label"><span>${esc(label)}</span><span aria-hidden="true">${esc(label)}</span></span>${ARROW}</span></a>`;

/**
 * The <main> of a project page: always the same structure, filled from the project's fields.
 * `sizeOf(src)` gives { w, h } of an image (the build reads it from the file) so images keep their
 * proportions; without it every image falls back to a fixed frame.
 */
export function renderProjectMain(p, all = [], sizeOf = () => null) {
  const d = normalizePage(p);
  const tone = p.tone ?? 'sand';
  const i = all.findIndex((x) => x.id === p.id);
  const next = i >= 0 ? all[i + 1] : null;
  const meta = [
    ['Tipo', d.type],
    ['Serviços', d.services.join(' · ')],
    ['Cliente', d.client],
    ['Ano', p.year],
  ].filter(([, v]) => v);

  const blocks = [];
  let run = [];
  let n = 0;
  const flush = () => {
    if (run.length) blocks.push(imageRun(run, d.layout, tone, sizeOf));
    run = [];
  };
  for (const b of d.content) {
    if (b.type === 'image') run.push(b);
    else {
      flush();
      blocks.push(textBlock(b, ++n));
    }
  }
  flush();

  return `<section class="pj-hero" aria-labelledby="pj-title"><div class="wrap">` +
    `<a class="back-link" href="/portfolio" data-pj-in><span aria-hidden="true">←</span> Portfolio</a>` +
    `<h1 id="pj-title" data-pj-title>${title(p.title)}</h1>` +
    `<div class="pj-meta-grid"><div class="pj-lead-col"><p class="pj-lead" data-pj-in>${esc(d.lead)}</p>` +
    (d.link ? `<a class="button button--primary pj-visit" data-pj-in href="${esc(d.link.href)}" target="_blank" rel="noopener">${esc(d.link.label ?? 'Ver o projeto')}</a>` : '') +
    `</div><dl class="pj-meta" data-pj-in>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div></section>` +
    `<section class="pj-cover"><div class="wrap">${coverFigure(d.cover, tone, sizeOf(d.cover.src))}</div></section>` +
    (d.tools.length
      ? `<section class="section pj-tools"><div class="wrap pj-tools-grid"><p class="eyebrow" data-reveal>Ferramentas utilizadas</p><ul class="tool-icons" data-reveal>${d.tools.map(toolItem).join('')}</ul></div></section>`
      : '') +
    blocks.join('') +
    `<section class="section pj-next"><div class="wrap"><p class="eyebrow" data-reveal>${next ? 'Próximo projeto' : 'Fim'}</p>` +
    (next ? lineLink(hrefOf(next), next.title) : lineLink('/portfolio', 'Voltar ao portfolio')) +
    `</div></section>`;
}

/** Full HTML of a project page from the shared template (see src/templates/projeto.html). */
export function projectDocument(template, p, all = [], sizeOf) {
  const d = normalizePage(p);
  const desc = `${p.title}: ${d.lead}`.slice(0, 200);
  return template
    .replace('<!--PJ_TITLE-->', `${esc(p.title)} | David`)
    .replace('<!--PJ_DESC-->', esc(desc))
    .replace('<!--PJ_MAIN-->', renderProjectMain(p, all, sizeOf));
}
