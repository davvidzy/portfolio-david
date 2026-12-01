/** Rules of the contact form (front only for now): returns a message per invalid field. */
export const MESSAGES = {
  nome: 'Informe seu nome.',
  sobrenome: 'Informe seu sobrenome.',
  emailVazio: 'Informe seu e-mail.',
  emailInvalido: 'Esse e-mail não parece válido.',
  tipo: 'Escolha o tipo de projeto.',
  mensagem: 'Conte um pouco sobre o projeto (mínimo de 10 caracteres).',
  aceite: 'Marque para eu poder responder.',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * @param {Record<string, string | boolean | undefined>} data  values by field name:
 *   nome, sobrenome, empresa, email, tipo, mensagem, aceite
 * @returns {Record<string, string>}  field name -> error message (empty object when everything is valid)
 */
export function validate(data) {
  const text = (k) => String(data[k] ?? '').trim();
  const errors = {};
  if (text('nome').length < 2) errors.nome = MESSAGES.nome;
  if (text('sobrenome').length < 2) errors.sobrenome = MESSAGES.sobrenome;
  if (!text('email')) errors.email = MESSAGES.emailVazio;
  else if (!EMAIL.test(text('email'))) errors.email = MESSAGES.emailInvalido;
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
