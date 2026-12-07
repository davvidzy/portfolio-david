import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bootPage } from './js/common.js';
import { mm, MQ, $, $$ } from './js/lib/motion.js';
import { createViewCursor } from './js/lib/cursor.js';
import { initAscii } from './js/lib/ascii.js';
import projects from './data/projects.json';

const sites = projects.filter((p) => p.category === 'websites' && p.media?.src);

/** Hero: letras ASCII na luz, o nome entra e reage ao scroll e ao mouse. */
function initHero(entrance) {
  const canvas = $('#s-ascii');
  if (canvas) {
    const lobes = [
      { x: 0.14, y: 0.72, rx: 0.34, ry: 0.5, k: 1 },
      { x: 0.84, y: 0.1, rx: 0.3, ry: 0.32, k: 0.7 },
    ];
    mm.add(MQ.motion, () => initAscii(canvas, { lobes }));
    mm.add(MQ.reduce, () => initAscii(canvas, { lobes, reduced: true }));
  }
  mm.add(MQ.motion, () => {
    entrance.started.then(() => {
      gsap
        .timeline({ defaults: { ease: 'power4.out' } })
        .from('.s-name', { yPercent: 35, opacity: 0, duration: 1.6 })
        .from('.s-photo img', { y: 80, opacity: 0, duration: 1.6 }, 0.1)
        .from('[data-s-in]', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.5);
    });
    const st = { trigger: '.s-hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.s-name', { yPercent: 22, ease: 'none', scrollTrigger: st });
    gsap.to('.s-photo img', { yPercent: -5, scale: 1.06, ease: 'none', scrollTrigger: st });
    gsap.to('.s-hero-in', { opacity: 0, y: -30, ease: 'none', scrollTrigger: { ...st, start: '8% top', end: '55% top' } });
    const x = gsap.quickTo('.s-photo', 'x', { duration: 1.2, ease: 'power3' });
    const move = (e) => x((e.clientX / innerWidth - 0.5) * -24);
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  });
}

/** Projetos: faixa de sites dentro da tela do notebook (o ativo no centro, os vizinhos nas laterais). */
function initWork() {
  if (!sites.length) return;
  const n = sites.length;
  const DUR = 4800;
  const strip = $('#s-strip');
  const thumbs = $('#s-thumbs');
  let i = 0;
  let timer;
  let inView = false;
  let userStopped = false;

  strip.innerHTML = sites
    .map(
      (p, g) =>
        `<div class="s-card" data-g="${g}"><a href="/${p.slug}" tabindex="${g === 0 ? 0 : -1}" aria-label="Abrir ${p.title}"><img src="${p.media.src}" alt="${g === 0 ? p.title : ''}" decoding="async" draggable="false" style="animation-delay:${-(g % 4) * 2.2}s"></a></div>`
    )
    .join('');
  const cards = $$('.s-card', strip);
  // quanto a imagem passa da altura da tela, para o vai-e-volta lento (pan)
  cards.forEach((c) => {
    const img = $('img', c);
    const dist = () => img.style.setProperty('--dist', `${Math.max(0, img.clientHeight - c.clientHeight)}px`);
    img.complete ? dist() : img.addEventListener('load', dist);
    addEventListener('resize', dist);
  });

  thumbs.style.setProperty('--ms', `${DUR}ms`);
  thumbs.innerHTML = sites
    .map((p, g) => `<button type="button" class="s-thumb" role="tab" aria-selected="${g === 0}" aria-label="${p.title}" data-g="${g}"><img src="${p.media.src}" alt="" loading="lazy" decoding="async" draggable="false"></button>`)
    .join('');
  const tabs = $$('.s-thumb', thumbs);

  const layout = () => {
    cards.forEach((c, g) => {
      const p = ((((g - i + n / 2) % n) + n) % n) - n / 2;
      const a = Math.abs(p);
      c.style.setProperty('--d', p);
      c.style.setProperty('--sc', a === 0 ? 1 : a === 1 ? 0.86 : 0.72);
      c.style.setProperty('--op', a === 0 ? 1 : a === 1 ? 0.6 : a === 2 ? 0.25 : 0);
      c.setAttribute('aria-hidden', String(a > 1));
      $('a', c).tabIndex = a === 0 ? 0 : -1;
    });
  };
  const sync = () => {
    const cur = sites[i];
    $('#s-pname').textContent = cur.title;
    $('#s-ptag').textContent = `Site · ${cur.year}`;
    tabs.forEach((b, g) => {
      b.setAttribute('aria-selected', String(g === i));
      b.classList.toggle('is-run', g === i && inView && !userStopped && !matchMedia(MQ.reduce).matches);
    });
  };
  const loop = () => {
    clearInterval(timer);
    if (!inView || userStopped || matchMedia(MQ.reduce).matches) return;
    timer = setInterval(() => go(i + 1), DUR);
  };
  const go = (k) => {
    i = ((k % n) + n) % n;
    layout();
    sync();
  };

  thumbs.addEventListener('click', (e) => {
    const b = e.target.closest('.s-thumb');
    if (!b) return;
    go(Number(b.dataset.g));
    loop();
  });
  // clicar num vizinho traz ele para o centro; clicar no do centro abre o projeto
  strip.addEventListener('click', (e) => {
    const c = e.target.closest('.s-card');
    if (!c) return;
    const g = Number(c.dataset.g);
    if (g !== i) {
      e.preventDefault();
      go(g);
      loop();
    }
  });

  layout();
  sync();
  new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    sync();
    loop();
  }).observe($('.s-work'));

  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    // entrada: o notebook abre girando, preso ao scroll (valores da referência)
    const tween = gsap.fromTo(
      '#s-rot',
      { rotationY: -135, rotationX: -40, z: -700, scale: 0.7 },
      { rotationY: 0, rotationX: -8, z: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: '#s-stage', start: 'top 92%', end: 'top 30%', scrub: 0.9 } }
    );
    const ry = gsap.quickTo('#s-tilt', 'rotationY', { duration: 1.1, ease: 'power3' });
    const rx = gsap.quickTo('#s-tilt', 'rotationX', { duration: 1.1, ease: 'power3' });
    const move = (e) => {
      ry((e.clientX / innerWidth - 0.5) * 8);
      rx((e.clientY / innerHeight - 0.5) * -4);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(['#s-rot', '#s-tilt'], { clearProps: 'transform' });
    };
  });

  // cursor "Ver" sobre o site do centro
  mm.add(`${MQ.motion} and (hover: hover)`, () => {
    const cursor = createViewCursor();
    const over = (e) => {
      const c = e.target.closest('.s-card');
      c && Number(c.dataset.g) === i ? cursor.show(e) : cursor.hide();
    };
    strip.addEventListener('pointermove', (e) => {
      over(e);
      cursor.move(e);
    });
    strip.addEventListener('pointerleave', () => cursor.hide());
    return () => cursor.destroy();
  });
}

/** Conceito: cada palavra acende conforme o scroll. */
function initConcept() {
  const p = $('#s-big');
  if (!p) return;
  const words = p.textContent.trim().split(/\s+/);
  p.setAttribute('aria-label', words.join(' '));
  p.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w} </span>`).join('');
  mm.add(MQ.motion, () => {
    const tween = gsap.fromTo($$('.w', p), { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true } });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set($$('.w', p), { clearProps: 'opacity' });
    };
  });
}

/** Ecossistema: a linha enche no scroll e as etapas acendem em sequência. */
function initEco() {
  const box = $('#s-eco-steps');
  if (!box) return;
  const steps = $$('.s-step', box);
  mm.add(MQ.motion, () => {
    box.classList.add('s-armed');
    const fill = gsap.fromTo('#s-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: box, start: 'top 60%', end: 'bottom-=120 60%', scrub: true } });
    const triggers = steps.map((s) => ScrollTrigger.create({ trigger: s, start: 'top 62%', toggleClass: { targets: s, className: 'is-on' } }));
    return () => {
      box.classList.remove('s-armed');
      fill.scrollTrigger?.kill();
      fill.kill();
      triggers.forEach((t) => t.kill());
      steps.forEach((s) => s.classList.remove('is-on'));
      gsap.set('#s-fill', { clearProps: 'transform' });
    };
  });
}

bootPage((entrance) => {
  initHero(entrance);
  initWork();
  initConcept();
  initEco();
});
