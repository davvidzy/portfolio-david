/**
 * Tool icons: the name shows on hover or keyboard focus (CSS). Touch screens have no hover, and Safari
 * does not focus a button on tap, so a tap toggles the name here and a tap anywhere else closes it.
 */
export function initToolTips() {
  const tools = [...document.querySelectorAll('.tool[data-tip]')];
  if (!tools.length) return;
  const close = () => tools.forEach((t) => t.classList.remove('is-tip'));
  tools.forEach((t) =>
    t.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = t.classList.contains('is-tip');
      close();
      t.classList.toggle('is-tip', !open);
    })
  );
  document.addEventListener('click', close);
}
