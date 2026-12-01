import { test, expect } from 'vitest';
import { toPayload, askChat, MAX_HISTORY, MAX_CHARS } from '../src/js/lib/chat.js';

test('payload keeps only the last messages, trims them and drops empty ones', () => {
  const history = Array.from({ length: 14 }, (_, i) => ({ role: i % 2 ? 'model' : 'user', text: ` m${i} ` }));
  history.push({ role: 'user', text: '   ' });
  const { messages } = toPayload(history);
  expect(messages).toHaveLength(MAX_HISTORY);
  expect(messages.at(-1)).toEqual({ role: 'model', text: 'm13' });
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
