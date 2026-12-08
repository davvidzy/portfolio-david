import { test, expect } from 'vitest';
import { validate, MESSAGES, outcomeMessage, web3formsPayload } from '../src/js/lib/contact-form.js';

const ok = { nome: 'Ana', sobrenome: 'Souza', empresa: '', email: 'ana@exemplo.com', tipo: 'website', mensagem: 'Quero um site novo para a minha marca.', aceite: true };

test('a complete form has no errors, and the company is optional', () => {
  expect(validate(ok)).toEqual({});
});
test('an empty form reports every required field', () => {
  expect(Object.keys(validate({})).sort()).toEqual(['aceite', 'email', 'mensagem', 'nome', 'sobrenome', 'tipo']);
});
test('names need at least two characters, ignoring spaces', () => {
  expect(validate({ ...ok, nome: ' A ' }).nome).toBe(MESSAGES.nome);
});
test('e-mail: empty and malformed get different messages', () => {
  expect(validate({ ...ok, email: '' }).email).toBe(MESSAGES.emailVazio);
  for (const bad of ['ana', 'ana@', 'ana@exemplo', 'a na@exemplo.com']) expect(validate({ ...ok, email: bad }).email).toBe(MESSAGES.emailInvalido);
});
test('message needs 10 characters and the consent box must be checked', () => {
  expect(validate({ ...ok, mensagem: 'curto' }).mensagem).toBe(MESSAGES.mensagem);
  expect(validate({ ...ok, aceite: false }).aceite).toBe(MESSAGES.aceite);
});

test('outcome messages: sent, too many, rejected, and no answer all say what to do next', () => {
  expect(outcomeMessage(200, true)).toEqual({ state: 'ok', text: 'Mensagem enviada. Obrigado! Respondo em breve.' });
  expect(outcomeMessage(429, false).text).toContain('WhatsApp');
  expect(outcomeMessage(400, false).state).toBe('error');
  expect(outcomeMessage(0, false).text).toContain('WhatsApp');
  expect(outcomeMessage(503, false).text).toContain('WhatsApp'); // not configured yet
});

test('web3forms payload: key, readable subject, reply-to e-mail, message and the extra fields', () => {
  const p = web3formsPayload({ nome: ' Ana ', sobrenome: 'Souza', empresa: '', email: 'ana@exemplo.com', tipo: 'produto', mensagem: ' Oi ' }, 'KEY');
  expect(p.access_key).toBe('KEY');
  expect(p.subject).toBe('Contato pelo site: Ana Souza (Design de produto / UX/UI)');
  expect(p.email).toBe('ana@exemplo.com');
  expect(p.empresa).toBe('-');
  expect(p.investimento).toBe('-'); // opcional
  expect(web3formsPayload({ ...ok, investimento: 'De R$ 1.000 a R$ 2.500' }, 'KEY').investimento).toBe('De R$ 1.000 a R$ 2.500');
  expect(p.message).toBe('Oi');
  expect(p.botcheck).toBe('');
  expect(p.origem).toBe('-'); // sem origem guardada
  expect(web3formsPayload({ ...ok, origem: 'utm_source=google' }, 'KEY').origem).toBe('utm_source=google');
});

test('phone is optional, but when given it needs an area code and a plausible length', () => {
  expect(validate({ ...ok, telefone: '' }).telefone).toBeUndefined();
  expect(validate({ ...ok, telefone: '(61) 99672-7795' }).telefone).toBeUndefined();
  expect(validate({ ...ok, telefone: '+55 61 99672-7795' }).telefone).toBeUndefined();
  expect(validate({ ...ok, telefone: '1234' }).telefone).toBe(MESSAGES.telefone);
  expect(validate({ ...ok, telefone: 'abc' }).telefone).toBe(MESSAGES.telefone);
});
