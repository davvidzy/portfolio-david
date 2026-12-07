import { EN, PATTERNS } from './i18n-en.js';

/**
 * Portuguese / English. The pages are written in Portuguese. In English mode the text is swapped for the
 * dictionary's translation (i18n-en.js) before any animation starts, and the language button saves the
 * choice and reloads the page, so scripts such as the split headings and the rolling buttons always begin
 * from the right text.
 */
const KEY = 'lang';

export const getLang = () => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'pt';
  } catch {
    return 'pt';
  }
};

const squash = (s) => s.replace(/\s+/g, ' ').trim();

/** English for a Portuguese text; the text itself when the language is Portuguese or there is no translation. */
export function translate(text, lang = getLang()) {
  if (lang !== 'en' || typeof text !== 'string') return text;
  const key = squash(text);
  if (!key) return text;
  let out = EN[key];
  if (out === undefined) {
    for (const [re, to] of PATTERNS) {
      if (re.test(key)) {
        out = key.replace(re, to);
        break;
      }
    }
  }
  if (out === undefined) return text;
  return text.slice(0, text.length - text.trimStart().length) + out + text.slice(text.trimEnd().length);
}

/** Shorthand used by the scripts that write text themselves (chat, form, menu). */
export const t = (text) => translate(text);

const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);
const ATTRS = ['aria-label', 'aria-roledescription', 'alt', 'title', 'placeholder'];

/** Translates the text, the labels and the title of the page in place. Does nothing in Portuguese. */
export function translateDOM(root = document.body) {
  const html = document.documentElement;
  if (getLang() !== 'en') return;
  html.lang = 'en';
  document.title = t(document.title);
  document.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"]').forEach((m) => m.setAttribute('content', t(m.content)));

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (SKIP.has(n.parentNode.nodeName) || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) n.nodeValue = t(n.nodeValue);

  const sel = ATTRS.map((a) => `[${a}]`).join(',');
  for (const el of [root, ...root.querySelectorAll(sel)]) {
    if (el.nodeType !== 1) continue;
    for (const a of ATTRS) if (el.hasAttribute(a)) el.setAttribute(a, t(el.getAttribute(a)));
  }
  html.classList.remove('i18n-wait');
}

const LANGS = { pt: 'Português', en: 'English' };

/**
 * Wires every [data-lang-select]: the button opens a list of languages (Português, English). Picking the other
 * one saves the choice and reloads. Arrow keys move, Enter picks, Escape closes.
 */
export function initLangSelect() {
  const current = getLang();
  const selects = [...document.querySelectorAll('[data-lang-select]')];
  const closeAll = () =>
    selects.forEach((s) => {
      s.querySelector('.lang-menu').hidden = true;
      s.querySelector('.lang-btn').setAttribute('aria-expanded', 'false');
    });
  const pick = (lang) => {
    if (lang === current) return closeAll();
    try {
      localStorage.setItem(KEY, lang);
    } catch {}
    location.reload();
  };
  for (const sel of selects) {
    const btn = sel.querySelector('.lang-btn');
    const menu = sel.querySelector('.lang-menu');
    const items = [...menu.querySelectorAll('[role=option]')];
    btn.setAttribute('aria-label', `Idioma / Language: ${LANGS[current]}`);
    items.forEach((li) => li.setAttribute('aria-selected', String(li.dataset.lang === current)));
    const open = () => {
      closeAll();
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      (items.find((li) => li.dataset.lang === current) ?? items[0]).focus();
    };
    btn.addEventListener('click', () => (menu.hidden ? open() : closeAll()));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') (e.preventDefault(), open());
    });
    items.forEach((li, i) => {
      li.addEventListener('click', () => pick(li.dataset.lang));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') (e.preventDefault(), pick(li.dataset.lang));
        else if (e.key === 'ArrowDown') (e.preventDefault(), items[(i + 1) % items.length].focus());
        else if (e.key === 'ArrowUp') (e.preventDefault(), items[(i - 1 + items.length) % items.length].focus());
        else if (e.key === 'Escape') (e.stopPropagation(), closeAll(), btn.focus());
        else if (e.key === 'Tab') closeAll();
      });
    });
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('[data-lang-select]')) closeAll();
  });
}
