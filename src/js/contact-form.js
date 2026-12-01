import { $, $$ } from './lib/motion.js';
import { validate, outcomeMessage } from './lib/contact-form.js';

const ENDPOINT = '/api/contato.php';

/**
 * Sends the message to public/api/contato.php (Hostinger). The server checks everything again, keeps
 * bots out (hidden field, minimum fill time, limit per visitor) and e-mails it.
 * @returns {Promise<{ ok: boolean, status: number }>}
 */
async function send(data, elapsed) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 15000);
  try {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, elapsed }), signal: abort.signal });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok && body.ok === true, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

export function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  const status = $('.ct-status', form);
  const button = $('button[type=submit]', form);
  const opened = Date.now(); // a person takes a while to fill this in; a bot does not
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
    if (button.disabled) return; // already sending
    button.disabled = true;
    status.textContent = 'Enviando...';
    const { ok, status: code } = await send(read(), Date.now() - opened);
    button.disabled = false;
    const out = outcomeMessage(code, ok);
    status.dataset.state = out.state;
    status.textContent = out.text;
    if (ok) {
      form.reset();
      fields.forEach((f) => delete f.dataset.touched);
    }
  });
}
