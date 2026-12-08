/**
 * Google Analytics 4 só nas páginas /site (o aviso de privacidade delas tem `data-analytics`; o site principal não carrega isto).
 * Modo de consentimento do Google: tudo começa negado e só vira "granted" quando a pessoa aceita no aviso.
 * Sem aceite, o Google recebe apenas pings sem cookie e sem identificação. O script é baixado depois do carregamento da página.
 *
 * Evento de conversão: `generate_lead`, com `method` = whatsapp | formulario. É ele que se marca como "evento principal" no GA4
 * e se importa no Google Ads.
 */
import { captureLeadSource } from './lead-source.js';

export const GA_ID = 'G-C1NJ5J2VQX';
export const CHOICE_KEY = 'cookie-choice';

const GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
const DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };

const saved = () => {
  try {
    return localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
};

/** Onde na página o clique aconteceu (id da seção mais próxima) para saber qual botão converte mais. */
export const placeOf = (el) => el.closest('[data-ga-place]')?.dataset.gaPlace || el.closest('section[id], footer[id], header[id]')?.id || 'pagina';

export function track(name, params = {}) {
  window.gtag?.('event', name, params);
}

export function initAnalytics() {
  captureLeadSource();
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', saved() === 'accept' ? GRANTED : DENIED);
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  // a escolha do aviso (aceitar ou recusar) vale na hora
  window.addEventListener('cookie:choice', (e) => window.gtag('consent', 'update', e.detail === 'accept' ? GRANTED : DENIED));

  // clique no WhatsApp
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href*="wa.me/"]');
      if (a) track('generate_lead', { method: 'whatsapp', place: placeOf(a) });
    },
    true
  );
  // mensagem enviada pelo formulário (o contact-form.js avisa)
  window.addEventListener('contact:sent', (e) => track('generate_lead', { method: 'formulario', service: e.detail?.tipo || '' }));

  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
  };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 2000));
  document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });
}
