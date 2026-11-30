import { CATEGORIES } from '../../data/projects.js';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const ARROW =
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 19L19 6M8 6h11v11"/></svg>';

export const chips = (list) => `<ul class="chips">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

/** `index` decides the scattered-grid slot (cycle of 8). */
export function renderCard(p, index = 0) {
  const label = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category;
  const media =
    p.media.type === 'video'
      ? `<video src="${esc(p.media.src)}" muted loop playsinline preload="none" aria-label="${esc(p.title)} preview"></video>`
      : `<img src="${esc(p.media.src)}" alt="${esc(p.title)} preview" loading="lazy">`;
  const href = p.href ?? '#';
  const page = p.href ? ' data-page' : ''; // real page: opens through the page curtain
  return `<a class="project-card project-card--${esc(p.size)}" data-category="${esc(p.category)}" data-id="${esc(p.id)}" data-slot="${index % 8}" href="${esc(href)}"${page}>` +
    `<span class="project-media" data-glass><span class="glass-fill tone-${esc(p.tone ?? 'sand')}">${media}</span>${chips([label, ...(p.tags ?? [])])}</span>` +
    `<span class="project-row"><h3>${esc(p.title)}${ARROW}</h3><time class="project-year">${esc(p.year)}</time></span></a>`;
}
