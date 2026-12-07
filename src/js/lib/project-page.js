import { CATEGORIES } from '../../data/projects.js';
import { toolFor } from '../../data/tools.js';
import { LAYOUTS, contentOf, flattenForDefault, toSections, ratioValue, isVideo, posterOf } from './project-data.js';

export const PLACEHOLDER = '/ph.svg';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Titles accept "\n" for a line break. */
const title = (s) => esc(s).replaceAll('\n', '<br>');

/**
 * Escaped text where [word](https://address) becomes a link (formatted by .pj-link). Only http(s),
 * mailto, tel, "/page" and "#section" addresses are accepted: anything else stays plain text.
 */
export function inline(text) {
  const s = String(text);
  let out = '';
  let last = 0;
  for (const m of s.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const url = m[2];
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) continue;
    out += esc(s.slice(last, m.index));
    out += `<a class="pj-link" href="${esc(url)}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : ''}>${esc(m[1])}</a>`;
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
}

/** Address of a project's page, or "#" while it has none. */
export const hrefOf = (p, base = '') => p.href ?? (p.slug ? `${base}/${p.slug}` : '#');

/** Where a project page lives and where its back links go: the main site by default, the /site pages with `SITE_SCOPE`. */
export const MAIN_SCOPE = { base: '', back: '/portfolio', backLabel: 'Portfolio', end: 'Voltar ao portfólio' };
export const SITE_SCOPE = { base: '/site/projetos', back: '/site/projetos', backLabel: 'Projetos', end: 'Voltar aos projetos' };

const image = (v, alt) => (typeof v === 'string' ? { src: v, alt } : { alt, ...v });

/** Provisional content for every field a project page can have; real fields in `p.page` win. */
export function normalizePage(p) {
  const page = p.page ?? {};
  const label = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
  const ph = (alt) => ({ src: PLACEHOLDER, alt: `${alt} (imagem provisória)` });
  const alt = `Imagem do ${p.title}`;
  const content = contentOf(page).map((b) =>
    b.type === 'image' ? { ...b, ...image(b, alt) } : b.type === 'media' ? { ...b, items: b.items.map((i) => ({ ...i, alt: i.alt ?? alt })) } : b
  );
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

/** Width/height as a ratio when the size is known (the layout reserves the space), or null. */
const ratio = (dims) => (dims?.w > 0 && dims?.h > 0 ? Math.round((dims.w / dims.h) * 10000) / 10000 : null);

const ICON_PAUSE = '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
const ICON_PLAY = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
/** Pause / play button of a video (see video-visible.js). Sits outside the clipped glass layer. */
const VIDEO_BUTTON = `<button class="vid-btn" type="button" aria-label="Reproduzir vídeo">${ICON_PAUSE}${ICON_PLAY}</button>`;

/** Size of an image, or of the poster of a video (which tells the video's own proportions). */
const dimsOf = (src, sizeOf) => sizeOf(isVideo(src) ? posterOf(src) : src);

/**
 * <img> or <video>. A video is muted and loops; it shows its poster (first frame, made by the panel
 * or `npm run videos`) until it plays, and loads only when it is about to play (see video-visible.js).
 */
const mediaTag = (item, { dims, cls = '', hasPoster = false } = {}) => {
  const c = [cls, item.src !== PLACEHOLDER ? 'real' : ''].filter(Boolean).join(' ');
  const attr = c ? ` class="${c}"` : '';
  if (!isVideo(item.src)) return `<img${attr} src="${esc(item.src)}" alt="${esc(item.alt ?? '')}"${dims ? ` width="${dims.w}" height="${dims.h}"` : ''} loading="lazy">`;
  const poster = hasPoster ? ` poster="${esc(posterOf(item.src))}"` : '';
  const box = dims ? ` style="aspect-ratio:${dims.w}/${dims.h}"` : '';
  return `<video${attr}${box} src="${esc(item.src)}"${poster} muted loop playsinline preload="${hasPoster ? 'none' : 'metadata'}" data-autoplay aria-label="${esc(item.alt ?? '')}"></video>`;
};

/** Frame with a fixed ratio and the glass edges (cover, masonry). The media fits inside it, never cropped. */
const fitFigure = (item, tone, ar, dims) => {
  const video = isVideo(item.src);
  // a file whose own proportions match the frame fills it edge to edge (so the glass effect bends the picture itself);
  // any other proportion sits whole inside the frame, never cropped
  const match = ratio(dims) && Math.abs(ratio(dims) / ar - 1) < 0.02 ? ' pj-media--match' : '';
  return `<figure class="pj-media pj-media--fit${match} tone-${esc(tone)}" style="--ar:${Math.round(ar * 10000) / 10000}" data-glass${video ? ' data-vid data-state="paused"' : ''}><span class="glass-fill">${mediaTag(item, { dims: video ? null : dims, hasPoster: video && !!dims })}</span>${video ? VIDEO_BUTTON : ''}</figure>`;
};

/** Ratio of a masonry item: the chosen one, else the file's own, else a guess. */
const arOf = (item, dims) => ratioValue(item.ratio) ?? ratio(dims) ?? (isVideo(item.src) ? 16 / 9 : 4 / 3);

/** Legacy fixed-ratio frame, for images whose size is unknown. */
const frame = (img, kind, tone) =>
  `<figure class="pj-media pj-media--${kind} tone-${esc(tone)}" data-glass><span class="glass-fill">${mediaTag(img)}</span></figure>`;

const coverFigure = (img, tone, dims) => (ratio(dims) ? fitFigure(img, tone, ratio(dims), dims) : frame(img, 'wide', tone));

const caption = (c) => (c ? `<p class="pj-caption">${inline(c)}</p>` : '');

/** Eyebrow on the left, title and paragraphs on the right. */
const textGrid = (s, n) =>
  `<div class="pj-text-grid"><p class="eyebrow" data-reveal>${String(n).padStart(2, '0')} / ${esc(s.eyebrow ?? '')}</p><div class="pj-text-col">${s.title ? `<h2 data-split>${title(s.title)}</h2>` : ''}${(s.text ?? []).map((t) => `<p data-reveal>${inline(t)}</p>`).join('')}</div></div>`;

const textBlock = (s, n) => `<section class="section pj-text"><div class="wrap">${textGrid(s, n)}${caption(s.caption)}</div></section>`;

const stackItem = (i, sizeOf) => {
  const d = dimsOf(i.src, sizeOf);
  if (!isVideo(i.src)) return mediaTag(i, { dims: d, cls: 'pj-img' });
  return `<div class="pj-vid" data-vid data-state="paused">${mediaTag(i, { dims: d, cls: 'pj-img', hasPoster: !!d })}${VIDEO_BUTTON}</div>`;
};

/** Default layout: a run of images, stacked with no gap and no frame. */
const imageRun = (imgs, sizeOf) =>
  `<section class="pj-gallery"><div class="wrap pj-stack">${imgs.map((i) => stackItem(i, sizeOf)).join('')}</div></section>`;

/** Masonry layout: one section = 1 media (centred) or 2 (the left one higher), optional text above or below, caption. */
const mediaSection = (b, tone, sizeOf, nextNumber) => {
  const figs = b.items.slice(0, 2).map((i) => {
    const d = dimsOf(i.src, sizeOf);
    return fitFigure(i, tone, arOf(i, d), d);
  });
  const media = figs.length === 2 ? `<div class="pj-duo">${figs.join('')}</div>` : `<div class="pj-solo">${figs[0]}</div>`;
  const text = b.text ? `<div class="pj-sec-text">${textGrid(b.text, nextNumber())}</div>` : '';
  const above = b.text?.position !== 'below';
  return `<section class="pj-sec"><div class="wrap">${above ? text + media : media + text}${caption(b.caption)}</div></section>`;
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
export function renderProjectMain(p, all = [], sizeOf = () => null, scope = MAIN_SCOPE) {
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
  let n = 0;
  const nextNumber = () => ++n;
  if (d.layout === 'masonry') {
    for (const b of toSections(d.content)) blocks.push(b.type === 'media' ? mediaSection(b, tone, sizeOf, nextNumber) : textBlock(b, nextNumber()));
  } else {
    let run = [];
    const flush = () => {
      if (run.length) blocks.push(imageRun(run, sizeOf));
      run = [];
    };
    for (const b of flattenForDefault(d.content)) {
      if (b.type === 'image') run.push(b);
      else {
        flush();
        blocks.push(textBlock(b, nextNumber()));
      }
    }
    flush();
  }

  return `<section class="pj-hero" aria-labelledby="pj-title"><div class="wrap">` +
    `<a class="back-link" href="${scope.back}" data-pj-in><span aria-hidden="true">←</span> ${scope.backLabel}</a>` +
    `<h1 id="pj-title" data-pj-title>${title(p.title)}</h1>` +
    `<div class="pj-meta-grid"><div class="pj-lead-col"><p class="pj-lead" data-pj-in>${inline(d.lead)}</p>` +
    (d.link ? `<a class="button button--primary pj-visit" data-pj-in href="${esc(d.link.href)}" target="_blank" rel="noopener">${esc(d.link.label ?? 'Ver o projeto')}</a>` : '') +
    `</div><dl class="pj-meta" data-pj-in>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div></section>` +
    `<section class="pj-cover"><div class="wrap">${coverFigure(d.cover, tone, dimsOf(d.cover.src, sizeOf))}</div></section>` +
    (d.tools.length
      ? `<section class="section pj-tools"><div class="wrap pj-tools-grid"><p class="eyebrow" data-reveal>Ferramentas utilizadas</p><ul class="tool-icons" data-reveal>${d.tools.map(toolItem).join('')}</ul></div></section>`
      : '') +
    blocks.join('') +
    `<section class="section pj-next"><div class="wrap"><p class="eyebrow" data-reveal>${next ? 'Próximo projeto' : 'Fim'}</p>` +
    (next ? lineLink(hrefOf(next, scope.base), next.title) : lineLink(scope.back, scope.end)) +
    `</div></section>`;
}

/** Full HTML of a project page from the shared template (see src/templates/projeto.html). */
export function projectDocument(template, p, all = [], sizeOf, scope = MAIN_SCOPE) {
  const d = normalizePage(p);
  const desc = `${p.title}: ${d.lead}`.slice(0, 200);
  return template
    .replace('<!--PJ_TITLE-->', `${esc(p.title)} | David, Product Designer`)
    .replace('<!--PJ_DESC-->', esc(desc))
    .replace('<!--PJ_MAIN-->', renderProjectMain(p, all, sizeOf, scope));
}
