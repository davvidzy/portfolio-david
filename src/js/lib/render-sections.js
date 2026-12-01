import { CATEGORIES } from '../../data/projects.js';
import { countByCategory } from './filter.js';
import { chips, renderRow } from './render-card.js';
import { hrefOf } from './project-page.js';

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function renderFilters(projects) {
  const counts = countByCategory(projects);
  const items = [{ id: 'all', label: 'Todos' }, ...CATEGORIES];
  return items
    .map(
      (c, i) =>
        `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="${i === 0}">${esc(c.label)}<sup>${counts[c.id]}</sup></button>`
    )
    .join('');
}

const ROLL = (t) => `<span class="roll"><span>${esc(t)}</span><span aria-hidden="true">${esc(t)}</span></span>`;

export function renderServiceTabs(services) {
  return services
    .map(
      (s, i) =>
        `<button type="button" role="tab" class="svc-tab" id="svc-tab-${i}" data-i="${i}" aria-selected="${i === 0}" aria-controls="svc-panel-${i}" tabindex="${i === 0 ? 0 : -1}"><small>0${i + 1}</small><span>${ROLL(s.title)}</span></button>`
    )
    .join('');
}

export function renderServicePanels(services) {
  return services
    .map(
      (s, i) =>
        `<div role="tabpanel" class="svc-panel" id="svc-panel-${i}" aria-labelledby="svc-tab-${i}"${i === 0 ? '' : ' hidden'}>` +
        `<p class="svc-summary">${esc(s.summary)}</p></div>`
    )
    .join('');
}

const initials = (name) => String(name).trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const TT_ARROW = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 13L13 5M6 5h7v7"/></svg>';

/**
 * One slide per testimonial. The quote is shown in quotation marks; `name` becomes an underlined link when
 * `href` is given and is preceded by the avatar (`avatar`, or the initials). With `project` (a slug from
 * projects.json) the slide shows, on the left, a square with that project's cover and an arrow, linking to its page.
 */
export function renderTestimonials(list, projects = []) {
  return list
    .map((t, i) => {
      const proj = t.project ? projects.find((p) => p.slug === t.project) : null;
      const cover = proj?.media?.type === 'image' ? `<img src="${esc(proj.media.src)}" alt="" loading="lazy">` : '';
      const card = proj
        ? `<a class="tt-project" href="${esc(hrefOf(proj))}" data-page aria-label="Ver o projeto ${esc(proj.title)}"><span class="tt-cover tone-${esc(proj.tone ?? 'sand')}">${cover}<span class="tt-arrow">${TT_ARROW}</span></span><small>${esc(proj.title)}</small></a>`
        : '';
      const name = t.href ? `<a href="${esc(t.href)}" target="_blank" rel="noopener">${esc(t.name)}</a>` : esc(t.name);
      const avatar = `<span class="tt-avatar" aria-hidden="true">${t.avatar ? `<img src="${esc(t.avatar)}" alt="" loading="lazy">` : esc(initials(t.name))}</span>`;
      return (
        `<figure class="testimonial${proj ? ' has-project' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${list.length}">` +
        card +
        `<div class="tt-body"><blockquote class="tt-q"><p>\u201c${esc(t.quote)}\u201d</p></blockquote>` +
        `<figcaption>${avatar}<span class="tt-who"><b>${name}</b><span>${esc(t.role)}</span></span></figcaption></div></figure>`
      );
    })
    .join('');
}

/**
 * One card per service, showing a real project (`service.project.slug`, from projects.json) with the
 * service as its tag. The card opens that project's page.
 */
export function renderServiceCards(services, projects = []) {
  return services
    .map((s, i) => {
      const real = projects.find((p) => p.slug === s.project.slug);
      const p = { ...s.project, ...(real ?? {}) };
      const href = real ? hrefOf(real) : '#work';
      const img = real?.media?.type === 'image' ? `<img class="real" src="${esc(real.media.src)}" alt="" loading="lazy">` : '';
      return (
        `<a class="svc-card" data-line-link href="${esc(href)}"${real ? ' data-page' : ''}${i === 0 ? ' data-active' : ''} aria-hidden="${i !== 0}" tabindex="${i === 0 ? 0 : -1}">` +
        `<span class="svc-media" data-glass><span class="glass-fill tone-${esc(p.tone ?? 'sand')}">${img}</span>${chips([s.project.tag])}</span>` +
        renderRow(p.title, p.year) + '</a>'
      );
    })
    .join('');
}

const WA = 'https://wa.me/5561996727795';
const ARROW =
  '<svg class="ll-arrow" width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h12m-5-5l5 5-5 5"/></svg>';

/** Line link (top rule, label, arrow) that opens WhatsApp with a message. */
export const whatsappLineLink = (label, message) =>
  `<a class="line-link" href="${WA}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener" data-line-link><span class="ll-top"></span><span class="ll-row"><span class="ll-label"><span>${esc(label)}</span><span aria-hidden="true">${esc(label)}</span></span>${ARROW}</span></a>`;

/** The blocks of the services page: one per service, from src/data/services.js. */
export function renderServicePage(services) {
  return services
    .map(
      (s, i) =>
        `<section class="section sb-block sv-block" id="${esc(s.id)}" aria-labelledby="sv-${esc(s.id)}"><div class="wrap">` +
        `<div class="sb-head" data-reveal><span>${esc(s.title)}</span><span>0${i + 1}</span></div>` +
        `<div class="sv-grid"><div class="sv-main"><h2 id="sv-${esc(s.id)}" data-split>${esc(s.title)}</h2>` +
        `<p class="sv-intro" data-reveal>${esc(s.description ?? s.summary)}</p>` +
        `${whatsappLineLink('Conversar sobre isso', s.message)}</div>` +
        `<ul class="sv-list" data-reveal>${(s.deliverables ?? []).map((d, k) => `<li><span class="sb-num">0${k + 1}</span><span>${esc(d)}</span></li>`).join('')}</ul>` +
        `</div></div></section>`
    )
    .join('');
}
