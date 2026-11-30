import gsap from 'gsap';

const ARROW =
  '<svg width="14" height="14" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 19L19 6M8 6h11v11"/></svg>';

/** Square arrow + "View" label that trails the pointer over project cards. */
export function createViewCursor(label = 'Ver') {
  const el = document.createElement('div');
  el.className = 'view-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span class="vc-box">${ARROW}</span><span class="vc-label">${label}</span>`;
  document.body.appendChild(el);
  gsap.set(el, { scale: 0, opacity: 0 });
  const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
  let shown = false;
  return {
    move(e) {
      if (!shown) gsap.set(el, { x: e.clientX + 14, y: e.clientY + 14 });
      xTo(e.clientX + 14);
      yTo(e.clientY + 14);
    },
    show(e) {
      if (e) gsap.set(el, { x: e.clientX + 14, y: e.clientY + 14 });
      shown = true;
      gsap.to(el, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(1.6)', overwrite: 'auto' });
    },
    hide() {
      shown = false;
      gsap.to(el, { scale: 0, opacity: 0, duration: 0.4, ease: 'power2.inOut', overwrite: 'auto' });
    },
    destroy() {
      gsap.killTweensOf(el);
      el.remove();
    },
  };
}
