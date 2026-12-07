import { getLenis } from '../smooth-scroll.js';
import { DEVICES, fitScale } from './preview-math.js';

/**
 * Janela de pré-visualização: um "navegador" dentro da página, com o nome do projeto, três tamanhos de tela
 * (desktop, tablet, celular) e o X para fechar. Fica leve de propósito:
 *  - este arquivo só é baixado no primeiro clique (import dinâmico em site.js);
 *  - o <dialog> é montado uma vez e o <iframe> só existe enquanto a janela está aberta (ao fechar, vai embora);
 *  - o site do projeto só começa a carregar no clique (o `warm` abre a conexão quando o mouse chega perto).
 * O site é desenhado na largura real do tamanho escolhido (1280, 768 ou 390 px) e reduzido por `scale`
 * quando a janela é mais estreita, para o desktop parecer desktop mesmo num celular.
 */
const ICONS = {
  desktop: '<path d="M3 5h18v11H3zM8 20h8M12 16v4"/>',
  tablet: '<path d="M6 3h12v18H6zM11 18h2"/>',
  mobile: '<path d="M8 3h8v18H8zM11 18h2"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

let dialog = null;
let opener = null;
let current = null;
let device = 'desktop';

const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

function build() {
  const tabs = Object.entries(DEVICES)
    .map(([k, d]) => `<button type="button" class="s-bw-dev" data-dev="${k}" aria-pressed="false">${icon(k)}<span>${d.label}</span></button>`)
    .join('');
  dialog = el(`
    <dialog class="s-bw" aria-label="Pré-visualização do site">
      <div class="s-bw-bar">
        <div class="s-bw-title"><b></b><small></small></div>
        <div class="s-bw-devs" role="group" aria-label="Tamanho da tela">${tabs}</div>
        <div class="s-bw-end">
          <a class="s-bw-ext" target="_blank" rel="noopener" aria-label="Abrir o site em outra aba" title="Abrir em outra aba"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a>
          <button type="button" class="s-bw-x" aria-label="Fechar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
      </div>
      <div class="s-bw-view">
        <div class="s-bw-frame"></div>
        <p class="s-bw-load" role="status"></p>
      </div>
    </dialog>`);
  document.body.append(dialog);

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close(); // clique no fundo escurecido
    const dev = e.target.closest('[data-dev]');
    if (dev) setDevice(dev.dataset.dev);
    if (e.target.closest('.s-bw-x')) close();
  });
  dialog.addEventListener('close', teardown);
  new ResizeObserver(layout).observe(dialog.querySelector('.s-bw-view'));
}

/** Aplica o tamanho escolhido: largura do site, escala e botões. */
function layout() {
  if (!dialog?.open) return;
  const view = dialog.querySelector('.s-bw-view');
  const frame = dialog.querySelector('.s-bw-frame');
  const { width } = DEVICES[device];
  const pad = device === 'desktop' ? 0 : 24;
  const k = fitScale(view.clientWidth - pad * 2, width);
  frame.style.setProperty('--w', width);
  frame.style.setProperty('--k', k);
  frame.dataset.dev = device;
  dialog.querySelectorAll('[data-dev]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dev === device)));
}

function setDevice(next) {
  if (!DEVICES[next] || next === device) return;
  device = next;
  layout();
}

function teardown() {
  dialog.querySelector('.s-bw-frame').replaceChildren(); // o iframe sai da página e para de carregar
  dialog.querySelector('.s-bw-load').textContent = '';
  current = null;
  document.documentElement.classList.remove('s-bw-open');
  getLenis()?.start();
  opener?.focus?.({ preventScroll: true });
  opener = null;
}

export function close() {
  if (dialog?.open) dialog.close();
}

/** Abre a conexão com o site antes do clique (só uma vez por endereço). */
const warmed = new Set();
export function warm(url) {
  try {
    const origin = new URL(url).origin;
    if (warmed.has(origin)) return;
    warmed.add(origin);
    const l = document.createElement('link');
    l.rel = 'preconnect';
    l.href = origin;
    document.head.append(l);
  } catch {}
}

/**
 * Abre a janela com o site `site.url`. Sem endereço, não abre (quem chama usa a página do projeto).
 * @param {{ name: string, tag?: string, url: string }} site
 * @param {Element | null} from  quem abriu, para devolver o foco ao fechar
 */
export function openPreview(site, from = null) {
  if (!site?.url) return false;
  if (!dialog) build();
  opener = from;
  current = site;
  device = matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop';

  dialog.querySelector('.s-bw-title b').textContent = site.name;
  dialog.querySelector('.s-bw-title small').textContent = site.tag ?? '';
  dialog.querySelector('.s-bw-ext').href = site.url;
  const load = dialog.querySelector('.s-bw-load');
  load.textContent = 'Carregando o site…';
  load.hidden = false;

  const frame = dialog.querySelector('.s-bw-frame');
  const iframe = document.createElement('iframe');
  iframe.title = `Site ${site.name}`;
  iframe.referrerPolicy = 'no-referrer';
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
  iframe.addEventListener('load', () => (load.hidden = true), { once: true });
  frame.replaceChildren(iframe);

  document.documentElement.classList.add('s-bw-open');
  getLenis()?.stop();
  dialog.showModal();
  layout();
  iframe.src = site.url; // só agora o site começa a carregar
  // se demorar, avisa que dá para abrir em outra aba (alguns sites não aceitam ser mostrados dentro de outra página)
  setTimeout(() => {
    if (current === site && !load.hidden) load.textContent = 'Demorando? Use o botão ↗ para abrir o site em outra aba.';
  }, 9000);
  return true;
}
