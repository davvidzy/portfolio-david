import { $, $$ } from './lib/motion.js';
import { validate, outcomeMessage, web3formsPayload } from './lib/contact-form.js';
import { WEB3FORMS_KEY } from '../data/contact.js';
import { t } from './lib/i18n.js';
import { leadSource } from './lib/lead-source.js';

const ENDPOINT = 'https://api.web3forms.com/submit';

/**
 * Sends the message through Web3Forms, which e-mails it to the address registered with the key
 * (src/data/contact.js). Bots are stopped here (hidden field, minimum fill time) and by Web3Forms itself.
 * @returns {Promise<{ ok: boolean, status: number }>}
 */
async function send(data, elapsed) {
  // a filled hidden field or a form "filled" in under 3 s is a bot: say ok and send nothing
  if (String(data.website ?? '').trim() !== '' || elapsed < 3000) return { ok: true, status: 200 };
  if (!WEB3FORMS_KEY) return { ok: false, status: 503 }; // not connected yet
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 15000);
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(web3formsPayload({ ...data, origem: leadSource() }, WEB3FORMS_KEY)),
      signal: abort.signal,
    });
    const body = await res.json().catch(() => ({}));
    return { ok: body.success === true, status: res.status };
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
    err.textContent = t(message ?? '');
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
      status.textContent = t('Confira os campos marcados.');
      status.dataset.state = 'error';
      return;
    }
    if (button.disabled) return; // already sending
    button.disabled = true;
    status.textContent = t('Enviando...');
    const { ok, status: code } = await send(read(), Date.now() - opened);
    button.disabled = false;
    const out = outcomeMessage(code, ok);
    status.dataset.state = out.state;
    status.textContent = t(out.text);
    if (ok) {
      window.dispatchEvent(new CustomEvent('contact:sent', { detail: { tipo: read().tipo } })); // o /site conta como conversão
      form.reset();
      fields.forEach((f) => delete f.dataset.touched);
    }
  });
}
