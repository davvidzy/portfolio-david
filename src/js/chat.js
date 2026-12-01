import gsap from 'gsap';
import { MQ, $ } from './lib/motion.js';
import { askChat, SESSION_LIMIT } from './lib/chat.js';

const BOT_SVG = `<svg class="bot-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><line class="bot-eye" x1="15" x2="15" y1="13" y2="15"/><line class="bot-eye" x1="9" x2="9" y1="13" y2="15"/></svg>`;

const GREETING = 'Oi! Sou o assistente do David. Pergunte sobre projetos, serviços ou como trabalhar com ele.';

export function initChat() {
  const brand = $('#hdr .brand');
  if (!brand) return;

  // Left side of the header: logo + bot button.
  const left = document.createElement('div');
  left.className = 'header-left';
  brand.replaceWith(left);
  left.append(brand);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ai-btn';
  btn.setAttribute('aria-label', 'Abrir chat com IA');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'ai-island');
  btn.innerHTML = `${BOT_SVG}<span class="ai-label" aria-hidden="true"></span>`;
  left.append(btn);
  typeLabel($('.ai-label', btn));

  const island = document.createElement('section');
  island.id = 'ai-island';
  island.className = 'ai-island';
  island.hidden = true;
  island.setAttribute('role', 'dialog');
  island.setAttribute('aria-label', 'Chat com IA');
  island.innerHTML = `
    <div class="ai-inner">
      <div class="ai-top">
        <span class="ai-title">${BOT_SVG}<span>Assistente</span></span>
        <button type="button" class="ai-close" aria-label="Fechar chat"><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
      </div>
      <ol class="ai-log" aria-live="polite"></ol>
      <form class="ai-form">
        <input class="ai-input" name="q" type="text" maxlength="1000" autocomplete="off" placeholder="Pergunte algo..." aria-label="Mensagem" required>
        <button class="ai-send" type="submit" aria-label="Enviar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
    </div>`;
  document.body.append(island);

  const log = $('.ai-log', island);
  const form = $('.ai-form', island);
  const input = $('.ai-input', island);
  const history = [];
  let open = false;
  let busy = false;
  let asked = 0;

  const add = (role, text, cls = '') => {
    const li = document.createElement('li');
    li.className = `ai-msg ai-msg--${role} ${cls}`.trim();
    li.textContent = text; // never innerHTML: replies are untrusted text
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };
  add('model', GREETING);

  const motion = () => matchMedia(MQ.motion).matches;
  // Phone/tablet: the button sits in the middle of the header, so the island grows from the center to both sides.
  const place = (r, w) => (matchMedia(MQ.mobile).matches ? (innerWidth - w) / 2 : Math.min(r.left, innerWidth - w - 16));
  const size = () => ({ w: Math.min(380, innerWidth - 32), h: Math.min(480, innerHeight - 32) });

  function setOpen(next) {
    if (next === open) return;
    open = next;
    btn.setAttribute('aria-expanded', String(open));
    const r = btn.getBoundingClientRect();
    const from = { left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: r.height / 2 };
    if (open) {
      island.hidden = false;
      const { w, h } = size();
      const left = place(r, w);
      const to = { left, top: r.top, width: w, height: h, borderRadius: 28 };
      if (motion()) {
        gsap.fromTo(island, from, { ...to, duration: 0.6, ease: 'expo.out', overwrite: true });
        gsap.fromTo('.ai-inner', { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.2 });
      } else gsap.set(island, to);
      btn.classList.add('is-hidden');
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    } else {
      const done = () => {
        island.hidden = true;
        btn.classList.remove('is-hidden');
      };
      if (motion()) {
        gsap.to('.ai-inner', { opacity: 0, duration: 0.15 });
        gsap.to(island, { ...from, duration: 0.45, ease: 'expo.inOut', overwrite: true, onComplete: done });
      } else done();
      btn.focus({ preventScroll: true });
    }
  }

  btn.addEventListener('click', () => setOpen(true));
  $('.ai-close', island).addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && open && setOpen(false));
  document.addEventListener('pointerdown', (e) => {
    if (open && !island.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });
  addEventListener('resize', () => {
    if (!open) return;
    const { w, h } = size();
    gsap.set(island, { width: w, height: h, left: place(btn.getBoundingClientRect(), w) });
  });
  // Keep wheel/touch scroll inside the chat instead of moving the page (Lenis).
  island.setAttribute('data-lenis-prevent', '');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    if (asked >= SESSION_LIMIT) {
      add('model', 'Você chegou ao limite de perguntas desta visita. Para continuar, fale direto com o David no WhatsApp ou pela página de contato.', 'is-error');
      return;
    }
    asked++;
    busy = true;
    input.value = '';
    add('user', text);
    history.push({ role: 'user', text });
    const typing = add('model', 'Digitando...', 'is-typing');
    try {
      const reply = await askChat(history);
      typing.remove();
      add('model', reply);
      history.push({ role: 'model', text: reply });
    } catch (err) {
      typing.remove();
      history.pop(); // the unanswered question would confuse the next turn
      add('model', err.status === 429 ? 'Muitas mensagens seguidas. Espere um minuto e tente de novo.' : 'Não consegui responder agora. Tente de novo em instantes.', 'is-error');
    } finally {
      busy = false;
      input.focus({ preventScroll: true });
    }
  });
}

/** "Ajuda" typed, held, erased, in a loop. Static text when motion is reduced. */
function typeLabel(el, word = 'Ajuda') {
  if (!el) return;
  if (!matchMedia(MQ.motion).matches) {
    el.textContent = word;
    return;
  }
  let i = 0;
  let dir = 1;
  const tick = () => {
    i += dir;
    el.textContent = word.slice(0, i);
    let wait = dir > 0 ? 120 : 60;
    if (i === word.length) (dir = -1), (wait = 2600);
    else if (i === 0) (dir = 1), (wait = 900);
    setTimeout(tick, wait);
  };
  setTimeout(tick, 1200);
}
