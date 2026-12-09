import { test, expect } from 'vitest';
import { toPayload, askChat, parseInline, parseReply, safeHref, linkLabel, MAX_HISTORY, MAX_CHARS } from '../src/js/lib/chat.js';

test('payload keeps only the last messages, trims them and drops empty ones', () => {
  const history = Array.from({ length: 14 }, (_, i) => ({ role: i % 2 ? 'model' : 'user', text: ` m${i} ` }));
  history.push({ role: 'user', text: '   ' });
  const { messages } = toPayload(history);
  expect(messages).toHaveLength(MAX_HISTORY);
  expect(messages.at(-1)).toEqual({ role: 'model', text: 'm13' });
});
test('on /site pages the payload asks the Worker for the site prompt; elsewhere it does not', () => {
  const h = [{ role: 'user', text: 'oi' }];
  expect(toPayload(h, true).mode).toBe('site');
  expect(toPayload(h, false)).not.toHaveProperty('mode');
});
test('unknown roles become user and long texts are cut', () => {
  const { messages } = toPayload([{ role: 'system', text: 'x'.repeat(MAX_CHARS + 50) }]);
  expect(messages[0].role).toBe('user');
  expect(messages[0].text).toHaveLength(MAX_CHARS);
});
test('askChat returns the reply and fails on errors or empty replies', async () => {
  const ok = async () => ({ ok: true, json: async () => ({ reply: ' Oi! ' }) });
  expect(await askChat([{ role: 'user', text: 'oi' }], ok)).toBe('Oi!');
  await expect(askChat([], async () => ({ ok: false, status: 502 }))).rejects.toThrow('502');
  await expect(askChat([], async () => ({ ok: true, json: async () => ({}) }))).rejects.toThrow('empty');
});
test('inline markdown: bold, italic, and stray asterisks are removed', () => {
  expect(parseInline('O **David** faz *sites* e _apps_')).toEqual([
    { text: 'O ' }, { text: 'David', b: true }, { text: ' faz ' }, { text: 'sites', i: true }, { text: ' e ' }, { text: 'apps', i: true },
  ]);
  expect(parseInline('preço * sob consulta **')).toEqual([{ text: 'preço  sob consulta ' }]);
});
test('replies become paragraphs and lists, never HTML', () => {
  const blocks = parseReply('Serviços:\n\n* **Design**\n- Web\n\n1. Conversa\n2. Plano\n## Fim');
  expect(blocks.map((b) => b.type)).toEqual(['p', 'ul', 'ol', 'p']);
  expect(blocks[1].lines).toHaveLength(2);
  expect(blocks[3].lines[0][0]).toEqual({ text: 'Fim', b: true });
  expect(parseReply('<img src=x onerror=alert(1)>')[0].lines[0][0].text).toBe('<img src=x onerror=alert(1)>');
});
test('links: markdown and bare URLs become short labels; unsafe targets stay text', () => {
  expect(parseInline('Fale no [WhatsApp](https://wa.me/5561996727795)!')).toEqual([
    { text: 'Fale no ' }, { text: 'WhatsApp', href: 'https://wa.me/5561996727795' }, { text: '!' },
  ]);
  expect(parseInline('Veja https://www.linkedin.com/in/davidanchieta.')[1]).toEqual({ text: 'LinkedIn', href: 'https://www.linkedin.com/in/davidanchieta' });
  expect(parseInline('[Formulário](/contato)')[0].href).toBe('/contato');
  expect(parseInline('[clique](javascript:alert(1))')[0]).toEqual({ text: 'clique' });
  expect(safeHref('//evil.com')).toBeNull();
  expect(safeHref('/portfolio', true)).toBeNull(); // dentro de /site o chat não leva ao site principal
  expect(safeHref('/site/projetos', true)).toBe('/site/projetos');
  expect(safeHref('/portfolio', false)).toBe('/portfolio');
  expect(safeHref('http://x.com')).toBeNull();
  expect(linkLabel('https://davidanchieta.com/contato')).toBe('Formulário de contato');
});
test('a bold link keeps its link', () => {
  expect(parseInline('**[WhatsApp](https://wa.me/1)**')).toEqual([{ text: 'WhatsApp', href: 'https://wa.me/1', b: true }]);
});
