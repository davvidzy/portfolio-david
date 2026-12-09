/**
 * Google Analytics 4 só nas páginas /site (o aviso de privacidade delas tem `data-analytics`; o site principal não carrega isto).
 * Modo de consentimento do Google, em dois níveis (`consentFor`):
 * - medição (`analytics_storage`): ligada por padrão, com base em legítimo interesse; "Recusar" no aviso desliga;
 * - anúncios (`ad_storage`, `ad_user_data`, `ad_personalization`): só com "Aceitar".
 * Com algo negado, o Google recebe apenas pings sem cookie para aquilo. O script é baixado depois do carregamento da página.
 *
 * Evento de conversão: `generate_lead`, com `method` = whatsapp | formulario. É ele que se marca como "evento principal" no GA4
 * e se importa no Google Ads.
 *
 * Etapas do funil (para a "Exploração de funil" do GA4), cada uma uma vez por página:
 * `section_view` (`section` = id da seção vista), `form_start`, `chat_open`, `chat_message` (só a primeira pergunta), `generate_lead`.
 * Clique em "Pedir orçamento" de um plano vai no próprio `generate_lead`, com `plan`.
 */
import { captureLeadSource } from './lead-source.js';

export const GA_ID = 'G-C1NJ5J2VQX';
export const CHOICE_KEY = 'cookie-choice';

/** Consentimento para o Google a partir da escolha no aviso: `accept`, `reject` ou nenhuma (null). */
export function consentFor(choice) {
  const ads = choice === 'accept' ? 'granted' : 'denied';
  return {
    analytics_storage: choice === 'reject' ? 'denied' : 'granted',
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
  };
}

const saved = () => {
  try {
    return localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
};

/** Onde na página o clique aconteceu (id da seção mais próxima) para saber qual botão converte mais. */
export const placeOf = (el) => el.closest('[data-ga-place]')?.dataset.gaPlace || el.closest('section[id], footer[id], header[id]')?.id || 'pagina';

/** Nome do plano em que o botão está ("Landing page", "Essencial"...), ou vazio fora de um plano. */
export const planOf = (el) => el.closest('.s-plan')?.querySelector('h3, h4')?.textContent.trim() || '';

/** Devolve uma função que diz `true` só na primeira vez que vê cada chave. */
export function firstTime() {
  const seen = new Set();
  return (key) => !seen.has(key) && !!seen.add(key);
}

export function track(name, params = {}) {
  window.gtag?.('event', name, params);
}

/** Etapas do meio do funil: seções vistas, início do formulário e uso do chat. */
function trackFunnel() {
  const once = firstTime();
  const step = (name, params = {}, key = name) => once(key) && track(name, params);

  const sections = document.querySelectorAll('.s-sec[id]'); // seções do conteúdo; a ilha do chat também é uma <section> e fica de fora
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          step('section_view', { section: e.target.id }, `section:${e.target.id}`);
        }),
      { threshold: 0.35 }
    );
    sections.forEach((s) => io.observe(s));
  }

  document.getElementById('contact-form')?.addEventListener('focusin', () => step('form_start'));
  window.addEventListener('chat:open', () => step('chat_open'));
  window.addEventListener('chat:ask', () => step('chat_message'));
}

export function initAnalytics() {
  captureLeadSource();
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', consentFor(saved()));
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  // a escolha do aviso (aceitar ou recusar) vale na hora
  window.addEventListener('cookie:choice', (e) => window.gtag('consent', 'update', consentFor(e.detail)));

  // clique no WhatsApp
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href*="wa.me/"]');
      if (a) track('generate_lead', { method: 'whatsapp', place: placeOf(a), plan: planOf(a) });
    },
    true
  );
  // mensagem enviada pelo formulário (o contact-form.js avisa)
  window.addEventListener('contact:sent', (e) => track('generate_lead', { method: 'formulario', service: e.detail?.tipo || '' }));
  trackFunnel();

  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
  };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 2000));
  document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });
}
