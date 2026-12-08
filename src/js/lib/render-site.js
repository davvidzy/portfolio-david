import { KIND } from '../../data/site.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Grade de projetos da página /site/projetos (HTML pronto, gerado no build). */
export function renderSiteProjects(list) {
  const items = list
    .map(
      (p, i) =>
        `<li data-reveal><a class="s-pcard" href="/site/projetos/${esc(p.slug)}" data-preview="${esc(p.slug)}"><span class="s-pimg"><img src="${esc(p.cover)}" alt="Site ${esc(p.name ?? p.title)}, criado por David Anchieta" width="1280" height="800" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async"></span><span class="s-pmeta"><b>${esc(p.title)}</b><span>${esc(KIND[p.category] || 'Projeto')} · ${esc(p.year)}</span></span><span class="s-pdesc3">${esc(p.description)}</span><span class="s-pgo" aria-hidden="true">↗</span></a></li>`
    )
    .join('');
  return `<ul class="s-pgrid">${items}</ul>`;
}


const WA = 'https://wa.me/5561996727795?text=';

/** O "i" ao lado da palavra "escopo": um botão que abre uma explicação curta (o JS de site.js só liga e desliga a classe `is-open`; sem JS ela aparece no hover e no foco). */
export const SCOPE_TEXT = 'Escopo é a lista do que será feito no projeto: quantas páginas, quais funções e o que fica de fora. Quanto maior a lista, maior o prazo e o valor.';
export const scopeInfo = (id) =>
  `<span class="s-info"><button type="button" class="s-info-btn" aria-label="O que é escopo?" aria-expanded="false" aria-describedby="${esc(id)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.8v.1"/></svg></button><span class="s-info-tip" id="${esc(id)}" role="tooltip">${esc(SCOPE_TEXT)}</span></span>`;

/**
 * A página /site/servicos: as opções à esquerda (abas), o texto do serviço escolhido e, à direita, um site de exemplo.
 * Serviço sem projeto de exemplo mostra um espaço marcado para adicionar um (`placeholder`).
 * `sites` vem de siteProjects(): os exemplos abrem na janela de pré-visualização.
 */
export function renderSiteServices(services, sites) {
  const tabs = services
    .map(
      (s, i) =>
        `<button type="button" role="tab" class="sv-tab" id="sv-tab-${esc(s.id)}" data-id="${esc(s.id)}" aria-selected="${i === 0}" aria-controls="sv-panel-${esc(s.id)}" tabindex="${i === 0 ? 0 : -1}"><small>0${i + 1}</small><span>${esc(s.title)}</span></button>`
    )
    .join('');
  const panels = services
    .map(
      (s, i) =>
        `<div role="tabpanel" class="sv-panel" id="sv-panel-${esc(s.id)}" aria-labelledby="sv-tab-${esc(s.id)}"${i === 0 ? '' : ' hidden'}>` +
        `<p class="sv-sum">${esc(s.summary)}</p><p class="sv-desc">${esc(s.description)}</p>` +
        `<ul class="s-checks">${s.deliverables.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` +
        `<p class="sv-facts"><span><small>A partir de</small><b>${esc(s.price)}</b></span><span><small>Prazo médio</small><b>${esc(s.time)}</b></span></p>` +
        `<p class="sv-scope">Prazo e valor finais dependem do escopo ${scopeInfo(`scope-${s.id}`)} do projeto.</p>` +
        `<a class="button button--primary" href="${WA}${encodeURIComponent(s.message)}" target="_blank" rel="noopener">Pedir orçamento</a></div>`
    )
    .join('');
  const cards = services
    .map((s, i) => {
      const site = s.project ? sites.find((p) => p.slug === s.project) : null;
      const on = i === 0 ? ' data-active' : '';
      if (!site)
        return `<div class="sv-card sv-card--ph" data-id="${esc(s.id)}"${on}><span class="sv-ph"><b>Exemplo a adicionar</b><span>${esc(s.placeholder ?? 'Adicionar aqui um projeto de exemplo')}</span></span></div>`;
      return (
        `<button type="button" class="sv-card" data-id="${esc(s.id)}" data-preview="${esc(site.slug)}"${on} aria-label="Ver o site ${esc(site.name)}">` +
        `<span class="sv-img"><img src="${esc(site.cover)}" alt="Site ${esc(site.name)}, criado por David Anchieta" width="1280" height="800" loading="lazy" decoding="async"></span>` +
        `<span class="sv-meta"><b>${esc(site.name)}</b></span><span class="sv-go" aria-hidden="true">↗</span></button>`
      );
    })
    .join('');
  return `<div class="wrap sv-grid"><div class="sv-text"><div class="sv-tabs" id="sv-tabs" role="tablist" aria-label="Serviços" aria-orientation="vertical">${tabs}</div><div class="sv-body">${panels}</div></div><div class="sv-stage"><div class="sv-cards" id="sv-cards">${cards}</div></div></div>`;
}

const initials = (name) => String(name).trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** A seção de depoimentos da landing /site, com os mesmos depoimentos do site principal (src/data/testimonials.js). Sem depoimento, sem seção. */
export function renderSiteTestimonials(list) {
  if (!list.length) return '';
  const items = list
    .map((t) => {
      const name = t.href ? `<a href="${esc(t.href)}" target="_blank" rel="noopener">${esc(t.name)}</a>` : esc(t.name);
      const avatar = t.avatar ? `<img src="${esc(t.avatar)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : esc(initials(t.name));
      return `<figure class="s-tt" data-reveal><blockquote><p>“${esc(t.quote)}”</p></blockquote><figcaption><span class="s-tt-av" aria-hidden="true">${avatar}</span><span class="s-tt-who"><b>${name}</b><small>${esc(t.role)}</small></span></figcaption></figure>`;
    })
    .join('');
  return `<section class="s-sec s-tts" id="depoimentos" aria-labelledby="tt-title"><div class="fx" style="--x: 18%; --y: 50%" aria-hidden="true"><i class="g"></i></div><div class="wrap s-tt-grid"><div class="s-head"><h2 class="s-h2" id="tt-title" data-split>Quem já contratou.</h2><p class="s-sub" data-reveal>Quem já tem o site no ar conta como foi trabalhar comigo, do primeiro contato à entrega.</p></div><div class="s-tt-list">${items}</div></div></section>`;
}
