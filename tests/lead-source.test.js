import { test, expect } from 'vitest';
import { parseSource, formatSource } from '../src/js/lib/lead-source.js';

test('lê os parâmetros de campanha e o gclid do endereço', () => {
  expect(parseSource('?utm_source=google&utm_medium=cpc&utm_term=site%20bras%C3%ADlia&gclid=abc&x=1')).toEqual({
    utm_source: 'google',
    utm_medium: 'cpc',
    utm_term: 'site brasília',
    gclid: 'abc',
  });
});

test('sem campanha, usa o site de onde veio, menos o próprio', () => {
  expect(parseSource('', 'https://www.instagram.com/davvidzy', 'davidanchieta.com')).toEqual({ referrer: 'www.instagram.com' });
  expect(parseSource('', 'https://davidanchieta.com/site/', 'davidanchieta.com')).toEqual({});
  expect(parseSource('', 'isso não é um endereço', 'davidanchieta.com')).toEqual({});
});

test('corta valores enormes e ignora vazios', () => {
  expect(parseSource(`?utm_source=${'a'.repeat(500)}&utm_medium=%20`).utm_source).toHaveLength(120);
  expect(parseSource('?utm_medium=%20')).toEqual({});
});

test('formata uma linha para o e-mail', () => {
  expect(formatSource({ utm_source: 'google', gclid: 'abc' })).toBe('utm_source=google | gclid=abc');
  expect(formatSource({})).toBe('direto');
  expect(formatSource(null)).toBe('direto');
});
