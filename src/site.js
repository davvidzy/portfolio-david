import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bootPage } from './js/common.js';
import { mm, MQ, $, $$ } from './js/lib/motion.js';
import projects from './data/projects.json';

const TAG = { websites: 'Site' };
const sites = projects.filter((p) => p.category === 'websites' && p.media?.src);

/** Hero: o nome entra e depois reage ao scroll e ao mouse. */
function initHero(entrance) {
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

/** Projetos: notebook com o site ativo, vizinhos nas laterais, miniaturas logo abaixo. */
function initWork() {
  if (!sites.length) return;
  const DUR = 5000;
  const thumbs = $('#s-thumbs');
  const imgs = { l: $('#s-img-l'), c: $('#s-img-c'), r: $('#s-img-r') };
  let i = 0;
  let timer;
  let paused = false;

  thumbs.style.setProperty('--dur', `${DUR}ms`);
  thumbs.innerHTML = sites
    .map(
      (p, k) =>
        `<button type="button" class="s-thumb" role="tab" aria-selected="${k === 0}" aria-label="${p.title}" data-k="${k}"><img src="${p.media.src}" alt="" loading="lazy" decoding="async"><span class="s-bar"></span></button>`
    )
    .join('');

  const at = (k) => sites[(k + sites.length) % sites.length];
  const show = (k) => {
    i = (k + sites.length) % sites.length;
    const cur = at(i);
    imgs.c.src = cur.media.src;
    imgs.c.alt = cur.title;
    imgs.l.src = at(i - 1).media.src;
    imgs.r.src = at(i + 1).media.src;
    $('#s-pname').textContent = cur.title;
    $('#s-ptag').textContent = `${TAG[cur.category] ?? 'Site'} · ${cur.year}`;
    $$('.s-thumb', thumbs).forEach((b, n) => {
      const on = n === i;
      b.setAttribute('aria-selected', String(on));
      if (on) {
        // reinicia a barra de progresso
        const bar = $('.s-bar', b);
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
      }
    });
  };
  const loop = () => {
    clearInterval(timer);
    if (paused || matchMedia(MQ.reduce).matches) return;
    timer = setInterval(() => show(i + 1), DUR);
  };
  thumbs.addEventListener('click', (e) => {
    const b = e.target.closest('.s-thumb');
    if (!b) return;
    show(Number(b.dataset.k));
    loop();
  });
  show(0);

  // só roda sozinho enquanto a seção está na tela
  const stage = $('.s-work');
  new IntersectionObserver(([en]) => {
    paused = !en.isIntersecting;
    stage.classList.toggle('s-paused', paused);
    loop();
  }).observe(stage);

  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    const tween = gsap.fromTo(
      '#s-tilt',
      { rotationY: -70, rotationX: -22, z: -500, scale: 0.7, opacity: 0.3 },
      { rotationY: 0, rotationX: 0, z: 0, scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: '#s-stage', start: 'top 92%', end: 'top 35%', scrub: 0.9 } }
    );
    const ry = gsap.quickTo('#s-lap', 'rotationY', { duration: 1.1, ease: 'power3' });
    const rx = gsap.quickTo('#s-lap', 'rotationX', { duration: 1.1, ease: 'power3' });
    const move = (e) => {
      ry((e.clientX / innerWidth - 0.5) * 8);
      rx((e.clientY / innerHeight - 0.5) * -4);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(['#s-tilt', '#s-lap'], { clearProps: 'all' });
    };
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
    const tween = gsap.fromTo($$('.w', p), { opacity: 0.2 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true } });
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

/** Responsivo: desktop, tablet e celular se alternam sozinhos. */
function initResponsive() {
  const devs = $$('.s-dev');
  const chips = $$('#s-chips button');
  if (!devs.length) return;
  let d = 0;
  let timer;
  const set = (k) => {
    d = k;
    devs.forEach((el, n) => el.classList.toggle('is-on', n === d));
    chips.forEach((b, n) => b.setAttribute('aria-selected', String(n === d)));
  };
  const loop = (on = true) => {
    clearInterval(timer);
    if (on && !matchMedia(MQ.reduce).matches) timer = setInterval(() => set((d + 1) % devs.length), 3200);
  };
  chips.forEach((b) =>
    b.addEventListener('click', () => {
      set(Number(b.dataset.dev));
      loop();
    })
  );
  new IntersectionObserver(([en]) => loop(en.isIntersecting)).observe($('.s-resp'));
}

bootPage((entrance) => {
  initHero(entrance);
  initWork();
  initConcept();
  initEco();
  initResponsive();
});
