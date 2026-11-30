import { CATEGORIES } from '../../data/projects.js';

export const PLACEHOLDER = '/ph.svg';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Titles accept "\n" for a line break. */
const title = (s) => esc(s).replaceAll('\n', '<br>');

/** Address of a project's page, or "#" while it has none. */
export const hrefOf = (p) => p.href ?? (p.slug ? `/${p.slug}.html` : '#');

const image = (v, alt) => (typeof v === 'string' ? { src: v, alt } : { alt, ...v });

/** Provisional content for every field a project page can have; real fields in `p.page` win. */
export function normalizePage(p) {
  const page = p.page ?? {};
  const label = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
  const ph = (alt) => ({ src: PLACEHOLDER, alt: `${alt} (imagem provisória)` });
  return {
    lead: page.lead ?? `${p.description ?? ''}`,
    client: page.client ?? 'Cliente (preencher)',
    link: page.link ?? null,
    type: page.type ?? label,
    services: page.services ?? p.tags ?? [],
    tools: page.tools ?? [],
    cover: image(page.cover ?? ph(`Capa do ${p.title}`), `Capa do ${p.title}`),
    sections: page.sections ?? [
      { eyebrow: 'O desafio', title: 'Qual era\no problema.', text: ['Descreva o contexto e o que precisava mudar. (Texto provisório.)'] },
      { eyebrow: 'A solução', title: 'O que\nfoi feito.', text: ['Conte as decisões de design e de código. (Texto provisório.)'] },
    ],
    gallery: (page.gallery ?? [[ph('Tela principal')], [ph('Detalhe de interface'), ph('Detalhe de interface')], [ph('Versão mobile')]]).map((row) =>
      row.map((v) => image(v, `Imagem do ${p.title}`))
    ),
  };
}

const figure = (img, kind, tone) => {
  const real = img.src !== PLACEHOLDER ? ' class="real"' : '';
  return `<figure class="pj-media pj-media--${kind} tone-${esc(tone)}" data-glass><span class="glass-fill"><img src="${esc(img.src)}" alt="${esc(img.alt ?? '')}" loading="lazy"${real}></span></figure>`;
};

const galleryRow = (row, tone) =>
  row.length === 1
    ? `<section class="pj-gallery"><div class="wrap">${figure(row[0], 'wide', tone)}</div></section>`
    : `<section class="pj-gallery"><div class="wrap pj-pair">${row.map((i) => figure(i, 'square', tone)).join('')}</div></section>`;

const ARROW =
  '<svg class="ll-arrow" width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h12m-5-5l5 5-5 5"/></svg>';

const lineLink = (href, label) =>
  `<a class="line-link line-link--lg" href="${esc(href)}" data-line-link><span class="ll-top"></span><span class="ll-row"><span class="ll-label"><span>${esc(label)}</span><span aria-hidden="true">${esc(label)}</span></span>${ARROW}</span></a>`;

/** The <main> of a project page: always the same structure, filled from the project's fields. */
export function renderProjectMain(p, all = []) {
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
  const rows = Math.max(d.sections.length, d.gallery.length);
  for (let k = 0; k < rows; k++) {
    const s = d.sections[k];
    if (s) {
      blocks.push(
        `<section class="section pj-text"><div class="wrap pj-text-grid"><p class="eyebrow" data-reveal>0${k + 1} / ${esc(s.eyebrow)}</p><div class="pj-text-col"><h2 data-split>${title(s.title)}</h2>${(s.text ?? []).map((t) => `<p data-reveal>${esc(t)}</p>`).join('')}</div></div></section>`
      );
    }
    if (d.gallery[k]) blocks.push(galleryRow(d.gallery[k], tone));
  }

  return `<section class="pj-hero" aria-labelledby="pj-title"><div class="wrap">` +
    `<a class="back-link" href="/portfolio.html" data-pj-in><span aria-hidden="true">←</span> Portfolio</a>` +
    `<h1 id="pj-title" data-pj-title>${title(p.title)}</h1>` +
    `<div class="pj-meta-grid"><div class="pj-lead-col"><p class="pj-lead" data-pj-in>${esc(d.lead)}</p>` +
    (d.link ? `<a class="button button--primary pj-visit" data-pj-in href="${esc(d.link.href)}" target="_blank" rel="noopener">${esc(d.link.label ?? 'Ver o projeto')}</a>` : '') +
    `</div><dl class="pj-meta" data-pj-in>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div></section>` +
    `<section class="pj-cover"><div class="wrap">${figure(d.cover, 'wide', tone)}</div></section>` +
    (d.tools.length
      ? `<section class="section pj-tools"><div class="wrap pj-tools-grid"><p class="eyebrow" data-reveal>Ferramentas utilizadas</p><ul class="tool-list" data-reveal>${d.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div></section>`
      : '') +
    blocks.join('') +
    `<section class="section pj-next"><div class="wrap"><p class="eyebrow" data-reveal>${next ? 'Próximo projeto' : 'Fim'}</p>` +
    (next ? lineLink(hrefOf(next), next.title) : lineLink('/portfolio.html', 'Voltar ao portfolio')) +
    `</div></section>`;
}

/** Full HTML of a project page from the shared template (see src/templates/projeto.html). */
export function projectDocument(template, p, all = []) {
  const d = normalizePage(p);
  const desc = `${p.title}: ${d.lead}`.slice(0, 200);
  return template
    .replace('<!--PJ_TITLE-->', `${esc(p.title)} | David`)
    .replace('<!--PJ_DESC-->', esc(desc))
    .replace('<!--PJ_MAIN-->', renderProjectMain(p, all));
}
