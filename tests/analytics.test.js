import { test, expect } from 'vitest';
import { planOf, firstTime, placeOf, consentFor } from '../src/js/lib/analytics.js';

// elemento falso: `closest` devolve o ancestral que casa com o seletor, como no navegador
const el = (ancestors) => ({ closest: (sel) => ancestors[sel] ?? null });
const plan = (title) => ({ querySelector: () => (title == null ? null : { textContent: `  ${title}\n` }) });

test('planOf lê o nome do plano em que o botão está', () => {
  expect(planOf(el({ '.s-plan': plan('Landing page') }))).toBe('Landing page');
  expect(planOf(el({ '.s-plan': plan(null) }))).toBe('');
  expect(planOf(el({}))).toBe('');
});

test('firstTime só aceita cada chave uma vez', () => {
  const once = firstTime();
  expect(once('section:hero')).toBe(true);
  expect(once('section:hero')).toBe(false);
  expect(once('section:faq')).toBe(true);
  expect(once('form_start')).toBe(true);
  expect(firstTime()('section:hero')).toBe(true); // cada página começa do zero
});

test('placeOf prefere data-ga-place e cai para a seção', () => {
  expect(placeOf(el({ '[data-ga-place]': { dataset: { gaPlace: 'topo' } } }))).toBe('topo');
  expect(placeOf(el({ 'section[id], footer[id], header[id]': { id: 'investimento' } }))).toBe('investimento');
  expect(placeOf(el({}))).toBe('pagina');
});

test('consentFor: medição ligada por padrão, anúncios só com aceite, recusar desliga tudo', () => {
  const ads = (v) => ({ ad_storage: v, ad_user_data: v, ad_personalization: v });
  expect(consentFor(null)).toEqual({ analytics_storage: 'granted', ...ads('denied') });
  expect(consentFor('ok')).toEqual({ analytics_storage: 'granted', ...ads('denied') }); // escolha antiga do site principal
  expect(consentFor('accept')).toEqual({ analytics_storage: 'granted', ...ads('granted') });
  expect(consentFor('reject')).toEqual({ analytics_storage: 'denied', ...ads('denied') });
});
