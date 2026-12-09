import gsap from 'gsap';
import { MQ, $ } from './lib/motion.js';
import { askChat, parseReply, isExternal, inSitePages, SESSION_LIMIT } from './lib/chat.js';
import { t } from './lib/i18n.js';

const BOT_SVG = `<svg class="bot-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6V2H8"/><path d="M2 12h2"/><path d="M20 12h2"/><path class="bot-body" d="M20 16a2 2 0 0 1-2 2H8.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 4 20.286V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path class="bot-eye" d="M9 11v2"/><path class="bot-eye" d="M15 11v2"/><circle class="bot-dot" cx="10" cy="18" r=".5"/><circle class="bot-dot" cx="12" cy="18" r=".5"/><circle class="bot-dot" cx="14" cy="18" r=".5"/></svg>`;

// Ready-made questions shown under the greeting until the visitor asks something.
const SITE = inSitePages();
// Nas páginas /site o assistente se chama KAI; no portfólio principal continua sendo o Fofo.
const NAME = SITE ? 'KAI' : 'Fofo';
const tn = (text) => t(SITE ? text.replace('Fofo', NAME).replace('do portfólio', 'do David') : text);
const SUGGESTIONS = (SITE ? ['Quanto custa um site?', 'Em quanto tempo fica pronto?', 'Como funciona o orçamento?'] : ['O que o David faz?', 'Ele está disponível para um projeto?', 'Como ele trabalha com os clientes?']).map(t);

const GREETING = SITE
  ? 'Olá! Eu sou o KAI, assistente do David. Posso explicar valores, prazos e como funciona o processo, e ajudar você a escolher o site certo para o seu negócio. Como posso ajudar?'
  : t('Oi! Eu sou o Fofo, o estagiário digital deste portfólio. Não sei mexer no Figma sem quebrar os grids, mas sei tudo sobre os projetos, processos e como chamar o dono daqui para conversar. Qual é a sua dúvida?');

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
  btn.setAttribute('aria-label', tn('Abrir chat com o Fofo, assistente do portfólio'));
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
  island.setAttribute('aria-label', tn('Chat com o Fofo'));
  island.innerHTML = `
    <div class="ai-inner">
      <div class="ai-top">
        <span class="ai-title">${BOT_SVG}<span>${NAME}</span></span>
        <button type="button" class="ai-close" aria-label="${t('Fechar chat')}"><svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
      </div>
      <ol class="ai-log" aria-live="polite"></ol>
      <p class="ai-notify" aria-live="polite"></p>
      <form class="ai-form">
        <input class="ai-input" name="q" type="text" maxlength="1000" autocomplete="off" placeholder="${t('Pergunte algo...')}" aria-label="${t('Mensagem')}" required>
        <button class="ai-send" type="submit" aria-label="${t('Enviar')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
    </div>`;
  document.body.append(island);

  const log = $('.ai-log', island);
  const form = $('.ai-form', island);
  const input = $('.ai-input', island);
  const notify = $('.ai-notify', island);
  // Unread badge on the button: replies that arrive while the chat is closed.
  const badge = document.createElement('span');
  badge.className = 'ai-badge';
  badge.hidden = true;
  btn.append(badge);
  let unread = 0;
  const setUnread = (n) => {
    unread = n;
    badge.textContent = String(n);
    badge.hidden = !n;
    btn.setAttribute('aria-label', tn(n ? `Abrir chat com o Fofo, ${n} resposta nova` : 'Abrir chat com o Fofo, assistente do portfólio'));
  };
  const history = [];
  let open = false;
  let busy = false;
  let asked = 0;

  const add = (role, text, cls = '') => {
    const li = document.createElement('li');
    li.className = `ai-msg ai-msg--${role} ${cls}`.trim();
    if (role === 'model') renderReply(li, text);
    else li.textContent = text;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };

  // "Typing": bouncing dots; after 5s a subtle second counter; after 15s a "just a moment" line.
  const showTyping = () => {
    const li = document.createElement('li');
    li.className = 'ai-msg ai-msg--model is-typing';
    li.setAttribute('aria-label', tn('Fofo está digitando'));
    li.innerHTML = '<span class="ai-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ai-secs" aria-hidden="true"></span><span class="ai-wait"></span>';
    log.append(li);
    log.scrollTop = log.scrollHeight;
    const secs = $('.ai-secs', li);
    const wait = $('.ai-wait', li);
    const t0 = Date.now();
    const timer = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      if (s >= 5) secs.textContent = `${s}s`;
      if (s >= 15 && !wait.textContent) {
        wait.textContent = t('Só mais um momento, estou caprichando na resposta...');
        log.scrollTop = log.scrollHeight;
      }
    }, 250);
    return { remove: () => (clearInterval(timer), li.remove()) };
  };
  add('model', GREETING);

  const chips = document.createElement('li');
  chips.className = 'ai-chips';
  for (const q of SUGGESTIONS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ai-chip';
    b.textContent = q;
    b.addEventListener('click', () => ask(q));
    chips.append(b);
  }
  log.append(chips);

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
      dispatchEvent(new Event('chat:open')); // o analytics do /site conta como etapa do funil
      island.hidden = false;
      const { w, h } = size();
      const left = place(r, w);
      const to = { left, top: r.top, width: w, height: h, borderRadius: 28 };
      if (motion()) {
        gsap.fromTo(island, from, { ...to, duration: 0.6, ease: 'expo.out', overwrite: true });
        gsap.fromTo('.ai-inner', { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.2 });
      } else gsap.set(island, to);
      btn.classList.add('is-hidden');
      setUnread(0);
      // Touch screens: don't pop the keyboard on open, it pushes the island around on iOS.
      if (matchMedia('(hover: hover)').matches) setTimeout(() => input.focus({ preventScroll: true }), 50);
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
  // Fit the island to the visible area: on iOS the keyboard shrinks the visual viewport and scrolls it,
  // so the island follows the visible top and shrinks instead of being pushed off the screen.
  const fit = () => {
    if (!open) return;
    const vv = window.visualViewport;
    const r = btn.getBoundingClientRect();
    const { w, h } = size();
    const visibleH = vv ? vv.height : innerHeight;
    gsap.set(island, {
      width: w,
      left: place(r, w),
      top: (vv ? vv.offsetTop : 0) + r.top,
      height: Math.max(220, Math.min(h, visibleH - r.top - 12)),
    });
    log.scrollTop = log.scrollHeight;
  };
  addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('scroll', fit);

  // Rubber band: dragging the island (or the chat at its scroll edges) stretches it a little, like iOS,
  // and it springs back on release.
  let drag = null;
  island.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || e.target.closest('input,button')) return;
    drag = {
      y: e.clientY,
      atTop: log.scrollTop <= 0,
      atEnd: log.scrollTop + log.clientHeight >= log.scrollHeight - 1,
      inLog: log.contains(e.target),
    };
  });
  island.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const d = e.clientY - drag.y;
    // Inside the message list, only stretch when the list can't scroll further that way.
    if (drag.inLog && !((d > 0 && drag.atTop) || (d < 0 && drag.atEnd))) return;
    const pull = Math.sign(d) * Math.min(60, Math.abs(d) * 0.35);
    gsap.set(island, { y: pull, scaleY: 1 + Math.abs(pull) / 1200, transformOrigin: d > 0 ? '50% 0%' : '50% 100%' });
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    gsap.to(island, { y: 0, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
  };
  island.addEventListener('pointerup', release);
  island.addEventListener('pointercancel', release);
  // Keep wheel/touch scroll inside the chat instead of moving the page (Lenis).
  island.setAttribute('data-lenis-prevent', '');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
  });

  async function ask(raw) {
    const text = raw.trim();
    if (!text || busy) return;
    chips.remove();
    if (asked >= SESSION_LIMIT) {
      add('model', t('Você chegou ao limite de perguntas desta visita. Para continuar, fale direto com o David no WhatsApp ou pela página de contato.'), 'is-error');
      return;
    }
    asked++;
    busy = true;
    input.value = '';
    add('user', text);
    history.push({ role: 'user', text });
    dispatchEvent(new Event('chat:ask'));
    const typing = showTyping();
    const slow = setTimeout(() => (notify.textContent = t('Pode fechar o chat, eu te aviso quando responder.')), 5000);
    try {
      const reply = await askChat(history);
      typing.remove();
      add('model', reply);
      if (!open) setUnread(unread + 1);
      history.push({ role: 'model', text: reply });
    } catch (err) {
      typing.remove();
      history.pop(); // the unanswered question would confuse the next turn
      add('model', t(err.status === 429 ? 'Muitas mensagens seguidas. Espere um minuto e tente de novo.' : 'Não consegui responder agora. Tente de novo em instantes.'), 'is-error');
    } finally {
      clearTimeout(slow);
      notify.textContent = '';
      busy = false;
      if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
    }
  }
}

/** "Dúvidas?" typed, held, erased, in a loop. Static text when motion is reduced. */
function typeLabel(el, word = t('Dúvidas?')) {
  if (!el) return;
  el.style.minWidth = `${word.length}ch`; // the button keeps its width while the word is typed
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

/** Renders a reply's light Markdown with DOM nodes and textContent only (the model's text is untrusted). */
function renderReply(li, text) {
  for (const block of parseReply(text)) {
    const el = document.createElement(block.type);
    for (const [n, parts] of block.lines.entries()) {
      const line = block.type === 'p' ? el : el.appendChild(document.createElement('li'));
      if (block.type === 'p' && n) line.append(document.createElement('br'));
      for (const p of parts) {
        const node = p.href ? document.createElement('a') : p.b ? document.createElement('strong') : p.i ? document.createElement('em') : null;
        if (p.href) {
          node.className = 'ai-link';
          node.href = p.href; // already checked by safeHref: https or a path on this site
          if (isExternal(p.href)) {
            node.target = '_blank';
            node.rel = 'noopener noreferrer';
          }
        }
        if (node) {
          node.textContent = p.href ? t(p.text) : p.text; // link labels ("Portfólio", "WhatsApp"...) are ours; the model's own words stay as they are
          line.append(node);
        } else line.append(p.text);
      }
    }
    li.append(el);
  }
}
