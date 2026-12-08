/** Rules of the contact form (front only for now): returns a message per invalid field. */
export const MESSAGES = {
  nome: 'Informe seu nome.',
  sobrenome: 'Informe seu sobrenome.',
  emailVazio: 'Informe seu e-mail.',
  emailInvalido: 'Esse e-mail não parece válido.',
  telefone: 'Esse número não parece válido. Use DDD e número, ex.: (61) 90000-0000.',
  tipo: 'Escolha o tipo de projeto.',
  mensagem: 'Conte um pouco sobre o projeto (mínimo de 10 caracteres).',
  aceite: 'Marque para eu poder responder.',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * @param {Record<string, string | boolean | undefined>} data  values by field name:
 *   nome, sobrenome, empresa, email, telefone (optional), tipo, investimento (optional), mensagem, aceite
 * @returns {Record<string, string>}  field name -> error message (empty object when everything is valid)
 */
export function validate(data) {
  const text = (k) => String(data[k] ?? '').trim();
  const errors = {};
  if (text('nome').length < 2) errors.nome = MESSAGES.nome;
  if (text('sobrenome').length < 2) errors.sobrenome = MESSAGES.sobrenome;
  if (!text('email')) errors.email = MESSAGES.emailVazio;
  else if (!EMAIL.test(text('email'))) errors.email = MESSAGES.emailInvalido;
  if (text('telefone') && !/^\+?\d{10,13}$/.test(text('telefone').replace(/[\s().-]/g, ''))) errors.telefone = MESSAGES.telefone; // optional
  if (!text('tipo')) errors.tipo = MESSAGES.tipo;
  if (text('mensagem').length < 10) errors.mensagem = MESSAGES.mensagem;
  if (!data.aceite) errors.aceite = MESSAGES.aceite;
  return errors;
}

/** What the visitor reads after trying to send: from the HTTP status (0 = no answer) and whether the server said ok. */
export function outcomeMessage(status, ok) {
  if (ok) return { state: 'ok', text: 'Mensagem enviada. Obrigado! Respondo em breve.' };
  if (status === 429) return { state: 'error', text: 'Muitas mensagens em pouco tempo. Tente de novo mais tarde ou fale comigo pelo WhatsApp.' };
  if (status === 400) return { state: 'error', text: 'Não consegui validar os campos. Confira e tente de novo.' };
  return { state: 'error', text: 'Não consegui enviar agora. Tente de novo em instantes ou fale comigo pelo WhatsApp.' };
}

export const TIPOS = { website: 'Website', app: 'App', dashboard: 'Dashboard', produto: 'Design de produto / UX/UI', outro: 'Outro' };

/** Body sent to Web3Forms (https://docs.web3forms.com): the extra fields show up in the e-mail as they are. */
export function web3formsPayload(data, key) {
  const text = (k) => String(data[k] ?? '').trim();
  const nome = `${text('nome')} ${text('sobrenome')}`;
  const tipo = TIPOS[text('tipo')] ?? text('tipo');
  return {
    access_key: key,
    subject: `Contato pelo site: ${nome} (${tipo})`,
    from_name: 'davidanchieta.com',
    name: nome,
    email: text('email'),
    empresa: text('empresa') || '-',
    telefone: text('telefone') || '-',
    tipo,
    investimento: text('investimento') || '-',
    origem: text('origem') || '-', // de onde veio o visitante (anúncio, busca...), ver lead-source.js
    message: text('mensagem'),
    botcheck: '',
  };
}
