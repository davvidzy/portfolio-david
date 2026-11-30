import { CATEGORIES } from '../../data/projects.js';
import { hrefOf, PLACEHOLDER } from './project-page.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const ARROW =
  '<svg class="ll-arrow" aria-hidden="true" width="22" height="22" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 19L19 6M8 6h11v11"/></svg>';

export const chips = (list) => `<ul class="chips">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/**
 * Title row of a project card: a line on top running from the title to the year, then the title
 * (it rolls on hover), the arrow and the year. The hover animation lives in line-links.js.
 */
export function renderRow(title, year) {
  const t = esc(title);
  return `<span class="project-row"><span class="ll-top"></span><span class="ll-row"><h3><span class="ll-label"><span>${t}</span><span aria-hidden="true">${t}</span></span>${ARROW}</h3><time class="project-year">${esc(year)}</time></span></span>`;
}

/** `index` decides the scattered-grid slot (cycle of 8). */
export function renderCard(p, index = 0) {
  const label = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
  const media =
    p.media.type === 'video'
      ? `<video class="real" src="${esc(p.media.src)}" muted loop playsinline preload="none" aria-label="${esc(p.title)} preview"></video>`
      : `<img${p.media.src !== PLACEHOLDER ? ' class="real"' : ''} src="${esc(p.media.src)}" alt="${esc(p.title)} preview" loading="lazy">`;
  const href = hrefOf(p);
  const page = href !== '#' ? ' data-page' : ''; // real page: opens through the page curtain
  return `<a class="project-card project-card--${esc(p.size)}" data-line-link data-category="${esc(p.category)}" data-id="${esc(p.id)}" data-slot="${index % 8}" href="${esc(href)}"${page}>` +
    `<span class="project-media" data-glass><span class="glass-fill tone-${esc(p.tone ?? 'sand')}">${media}</span>${chips([label, ...(p.tags ?? [])])}</span>` +
    renderRow(p.title, p.year) + '</a>';
}
