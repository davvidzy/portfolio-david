import { KIND } from '../../data/site.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Grade de projetos da página /site/projetos (HTML pronto, gerado no build). */
export function renderSiteProjects(list) {
  const items = list
    .map(
      (p, i) =>
        `<li data-reveal><a class="s-pcard" href="/site/projetos/${esc(p.slug)}"><span class="s-pimg"><img src="${esc(p.cover)}" alt="${esc(p.title)}" width="1280" height="800" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></span><span class="s-pmeta"><b>${esc(p.title)}</b><span>${esc(KIND[p.category] || 'Projeto')} · ${esc(p.year)}</span></span><span class="s-pdesc3">${esc(p.description)}</span><span class="s-pgo" aria-hidden="true">↗</span></a></li>`
    )
    .join('');
  return `<ul class="s-pgrid">${items}</ul>`;
}
