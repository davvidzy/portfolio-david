import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { mm, MQ, $, $$ } from '../lib/motion.js';
import { projects } from '../../data/projects.js';
import { filterProjects } from '../lib/filter.js';
import { attachMosaic } from '../lib/mosaic.js';
import { createViewCursor } from '../lib/cursor.js';

export function initWork() {
  const cards = $$('.project-card');
  const filters = $$('.filter');
  const empty = $('#empty');
  let current = 'all';
  let flip = null;

  // Entrance: cards rise in staggered batches.
  mm.add(MQ.motion, () => {
    gsap.set(cards, { opacity: 0, y: 60 });
    ScrollTrigger.batch(cards, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out', overwrite: true }),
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
      const enter = (e) => {
        cursor.show(e);
        video?.play().catch(() => {});
      };
      const leave = () => {
        cursor.hide();
        video?.pause();
      };
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointermove', cursor.move);
      card.addEventListener('pointerleave', leave);
      return () => {
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointermove', cursor.move);
        card.removeEventListener('pointerleave', leave);
        detach();
      };
    });
    return () => {
      undo.forEach((fn) => fn());
      cursor.destroy();
    };
  });

  // Scroll velocity bends the covers slightly (reference: curved card edges while scrolling).
  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    const medias = $$('.project-media');
    const setSkew = gsap.quickSetter(medias, 'skewY', 'deg');
    let target = 0;
    let cur = 0;
    const st = ScrollTrigger.create({
      trigger: '#work',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => (target = gsap.utils.clamp(-2.5, 2.5, self.getVelocity() / -450)),
    });
    const tick = () => {
      target *= 0.9; // velocity decays when scrolling stops
      cur += (target - cur) * 0.12;
      setSkew(Math.abs(cur) < 0.01 ? 0 : cur);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      gsap.set(medias, { clearProps: 'transform' });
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
    empty.hidden = keep.size > 0;

    if (!matchMedia(MQ.motion).matches) {
      ScrollTrigger.refresh();
      return;
    }
    flip = Flip.from(state, {
      duration: 0.7,
      ease: 'power3.inOut',
      stagger: 0.04,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.35 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }

  filters.forEach((f) => f.addEventListener('click', () => applyFilter(f.dataset.filter)));
}
