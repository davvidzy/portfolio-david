import { CATEGORIES } from '../../data/projects.js';
import { countByCategory } from './filter.js';
import { ARROW, chips } from './render-card.js';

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

/** "Product design" -> Product <i>design</i> (last word in the serif italic, like the reference). */
const titleHtml = (title) => {
  const words = title.split(' ');
  const last = words.pop();
  return (words.length ? `${ROLL(words.join(' '))} ` : '') + `<i>${ROLL(last)}</i>`;
};

export function renderServiceTabs(services) {
  return services
    .map(
      (s, i) =>
        `<button type="button" role="tab" class="svc-tab" id="svc-tab-${i}" data-i="${i}" aria-selected="${i === 0}" aria-controls="svc-panel-${i}" tabindex="${i === 0 ? 0 : -1}"><small>0${i + 1}</small><span>${titleHtml(s.title)}</span></button>`
    )
    .join('');
}

export function renderServicePanels(services) {
  return services
    .map(
      (s, i) =>
        `<div role="tabpanel" class="svc-panel" id="svc-panel-${i}" aria-labelledby="svc-tab-${i}"${i === 0 ? '' : ' hidden'}>` +
        `<p class="svc-summary">${esc(s.summary)}</p>` +
        `<ul class="svc-list">${s.deliverables.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`
    )
    .join('');
}

export function renderTestimonials(list) {
  return list
    .map(
      (t, i) =>
        `<figure class="testimonial" data-placeholder role="group" aria-roledescription="slide" aria-label="${i + 1} de ${list.length}">` +
        `<blockquote class="tt-q"><p>${esc(t.quote)}</p></blockquote>` +
        `<figcaption><b>${esc(t.name)}</b><span>${esc(t.role)}</span></figcaption></figure>`
    )
    .join('');
}

export function renderServiceCards(services) {
  return services
    .map(
      (s, i) =>
        `<a class="svc-card" href="#work"${i === 0 ? ' data-active' : ''} aria-hidden="${i !== 0}" tabindex="${i === 0 ? 0 : -1}">` +
        `<span class="svc-media" data-glass><span class="glass-fill tone-${esc(s.project.tone)}"></span>${chips([s.project.tag])}</span>` +
        `<span class="project-row"><h3>${esc(s.project.title)}${ARROW}</h3><time class="project-year">${esc(s.project.year)}</time></span></a>`
    )
    .join('');
}
