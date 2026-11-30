import { $, $$ } from './lib/motion.js';
import { validate } from './lib/contact-form.js';

/**
 * Contact form, front only: validates, shows the messages next to the fields and stops there.
 * To send the data somewhere, put the code in `send()` (it receives the values by field name).
 */
async function send(/* data */) {
  // TODO: no destination yet. Return true when the message was delivered.
  return false;
}

export function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  const status = $('.ct-status', form);
  const fields = $$('[name]', form).filter((f) => f.type !== 'submit');

  const read = () =>
    Object.fromEntries(fields.map((f) => [f.name, f.type === 'checkbox' ? f.checked : f.value]));

  const show = (name, message) => {
    const field = form.elements[name];
    const err = $(`#e-${name}`, form);
    if (!field || !err) return;
    err.textContent = message ?? '';
    err.hidden = !message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  // after the first try, each field is checked again as you leave it and as you fix it
  const checkOne = (name) => show(name, validate(read())[name]);
  fields.forEach((f) => {
    f.addEventListener('blur', () => f.dataset.touched && checkOne(f.name));
    f.addEventListener('input', () => f.dataset.touched && checkOne(f.name));
    f.addEventListener('change', () => f.dataset.touched && checkOne(f.name));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.dataset.state = '';
    fields.forEach((f) => (f.dataset.touched = '1'));
    const errors = validate(read());
    fields.forEach((f) => show(f.name, errors[f.name]));
    const first = Object.keys(errors)[0];
    if (first) {
      form.elements[first].focus();
      status.textContent = 'Confira os campos marcados.';
      status.dataset.state = 'error';
      return;
    }
    const delivered = await send(read());
    status.dataset.state = delivered ? 'ok' : 'info';
    status.textContent = delivered
      ? 'Mensagem enviada. Obrigado! Respondo em breve.'
      : 'Campos conferidos. O envio ainda não está conectado a nenhum destino (versão de teste).';
  });
}
