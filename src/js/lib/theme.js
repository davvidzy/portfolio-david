import { $$ } from './motion.js';

const KEY = 'theme';
const META = { dark: '#0A0D14', light: '#F2F0EA' };

/** Current theme: the head script has already put it on <html data-theme> before the first paint. */
export const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function apply(theme) {
  const root = document.documentElement;
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', META[theme]);
  $$('[data-theme-switch]').forEach((b) => b.setAttribute('aria-checked', String(theme === 'light')));
}

/** Wires every [data-theme-switch]: a click flips light/dark, remembers it and fades the colours. */
export function initThemeSwitch() {
  apply(getTheme());
  $$('[data-theme-switch]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = getTheme() === 'light' ? 'dark' : 'light';
      const root = document.documentElement;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('theme-fade');
        setTimeout(() => root.classList.remove('theme-fade'), 450);
      }
      apply(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      dispatchEvent(new Event('themechange'));
    })
  );
}
