import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { mm, MQ, $, $$ } from '../lib/motion.js';
import { projects } from '../../data/projects.js';
import { filterProjects } from '../lib/filter.js';
import { attachMosaic } from '../lib/mosaic.js';
import { pushFor } from '../lib/push.js';
import { createViewCursor } from '../lib/cursor.js';

export function initWork() {
  const cards = $$('.project-card');
  const filters = $$('.filter');
  const empty = $('#empty'); // only on the portfolio page
  let current = 'all';
  let flip = null;

  // Entrance: cards rise in staggered batches.
  mm.add(MQ.motion, () => {
    gsap.set(cards, { opacity: 0, y: 60 });
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.3, stagger: 0.14, ease: 'power3.out', overwrite: true }),
    });
    return () => gsap.set(cards, { clearProps: 'opacity,transform' });
  });

  // Hover (pointer devices): "View" cursor + pixel-tile dissolve over the cover, video preview.
  mm.add(`${MQ.motion} and (hover: hover)`, () => {
    const cursor = createViewCursor();
    const undo = cards.map((card) => {
      const media = $('.project-media', card);
      const video = $('video', media);
      const detach = attachMosaic(media);

      // the card gives way under the pointer: leans away from it and slides with its movement
      gsap.set(media, { transformPerspective: 900 });
      const settle = gsap.delayedCall(0.1, () => gsap.to(media, { x: 0, y: 0, duration: 0.9, ease: 'power3.out', overwrite: 'auto' })); // the slide fades when the pointer stops
      settle.pause();
      const push = (e) => {
        const r = media.getBoundingClientRect();
        const v = pushFor(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1, e.movementX ?? 0, e.movementY ?? 0);
        gsap.to(media, { rotationX: v.rx, rotationY: v.ry, x: v.x, y: v.y, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
        settle.restart(true);
      };
      const enter = (e) => {
        cursor.show(e);
        video?.play().catch(() => {});
        gsap.to(media, { scale: 1.02, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
      };
      const leave = () => {
        cursor.hide();
        video?.pause();
        settle.pause();
        gsap.to(media, { rotationX: 0, rotationY: 0, x: 0, y: 0, scale: 1, duration: 1.3, ease: 'elastic.out(1,0.5)', overwrite: 'auto' });
      };
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointermove', cursor.move);
      card.addEventListener('pointermove', push);
      card.addEventListener('pointerleave', leave);
      return () => {
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointermove', cursor.move);
        card.removeEventListener('pointermove', push);
        card.removeEventListener('pointerleave', leave);
        settle.kill();
        gsap.set(media, { clearProps: 'transform' });
        detach();
      };
    });
    return () => {
      undo.forEach((fn) => fn());
      cursor.destroy();
    };
  });

  function applyFilter(id) {
    if (id === current) return;
    current = id;
    filters.forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.filter === id)));

    flip?.progress(1); // finish a running animation instead of ignoring the click
    const keep = new Set(filterProjects(projects, id).map((p) => p.id));
    const state = Flip.getState(cards);
    cards.forEach((c) => c.toggleAttribute('data-hidden', !keep.has(c.dataset.id)));
    // re-scatter the visible cards: the layout slot follows the visible order
    cards.filter((c) => keep.has(c.dataset.id)).forEach((c, i) => (c.dataset.slot = String(i % 8)));
    if (empty) empty.hidden = keep.size > 0;

    if (!matchMedia(MQ.motion).matches) {
      ScrollTrigger.refresh();
      return;
    }
    flip = Flip.from(state, {
      duration: 1,
      ease: 'power3.inOut',
      stagger: 0.05,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.8, delay: 0.2, ease: 'power2.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.5, ease: 'power2.inOut' }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }

  filters.forEach((f) => f.addEventListener('click', () => applyFilter(f.dataset.filter)));
}
