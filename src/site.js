import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bootPage } from './js/common.js';
import { mm, MQ, $, $$ } from './js/lib/motion.js';
import { createViewCursor } from './js/lib/cursor.js';
import { initInkRidges } from './js/lib/ink-ridges.js';
import { initContactForm } from './js/contact-form.js';
import { wrapDelta } from './js/lib/laptop-math.js';
import { siteProjects } from './data/site.js';
import projects from './data/projects.json';

// Um só script para a landing /site e as páginas internas dela (projetos, serviços, contato):
// cada bloco abaixo só roda se o que ele precisa existir na página.
const sites = siteProjects(projects);
const reduced = () => matchMedia(MQ.reduce).matches;

/** Hero: paisagem em nanquim no fundo, o nome passando atrás e a foto com parallax. */
function initHero(entrance) {
  const hero = $('#hero');
  const vis = $('#s-vis');
  const canvas = $('#s-ink');
  if (!hero || !vis || !canvas) return;
  const phone = matchMedia(MQ.mobile).matches;
  // no celular o texto vem primeiro e a paisagem fica abaixo da dobra: ela só começa a pintar quando aparece
  initInkRidges(vis, canvas, { seed: 7, layers: phone ? 3 : 4, horizon: 0.58, sunColor: '#FF7A2F', sunPosition: [0.82, 0.74], sunSize: 0.075, paintIn: 2600, birds: 0, fps: 30, dprCap: phone ? 1.25 : 1.5, startOnVisible: phone });

  // a abertura tem tempo máximo: se ela já saiu antes de o JS ficar pronto, o visitante já está vendo
  // o hero, e animar a entrada agora faria o texto e a foto sumirem e voltarem
  const late = entrance.revealed();

  mm.add(MQ.motion, () => {
    if (late) return;
    entrance.started.then(() => gsap.from('[data-s-in]', { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: 'power4.out' }));
  });

  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    if (!late)
      entrance.started.then(() => {
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .from('.s-name', { yPercent: 35, opacity: 0, duration: 1.6 })
          .from('.s-photo img', { y: 80, opacity: 0, duration: 1.6 }, 0.1);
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

  // celular: ao rolar, a foto e o nome sobem para a tela, logo abaixo das informações
  mm.add(`${MQ.motion} and ${MQ.mobile}`, () => {
    const st = { trigger: '#s-vis', start: 'top 88%', end: 'top 28%', scrub: true };
    // o estado inicial já vem do CSS (site.css), para nada pular quando o JS chega; a foto não some (é o LCP), só sobe
    gsap.fromTo('.s-photo img', { y: 90 }, { y: 0, ease: 'none', scrollTrigger: st });
    gsap.fromTo('.s-name', { y: 0, yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 0.06, ease: 'none', scrollTrigger: st }); // .06 = opacidade do .s-name em site.css
  });
}

/** Animações em loop só rodam enquanto a seção está na tela (a classe `is-in` liga o CSS delas). */
function initPause() {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-in', e.isIntersecting)), { rootMargin: '80px 0px' });
  $$('.s-sec, .site-footer').forEach((el) => io.observe(el));
}

/** Projetos: o notebook 3D com o site do centro na tela e os outros dos dois lados; setas e troca automática. */
function initWork() {
  const stage = $('#s-stage');
  if (!stage || !sites.length) return;
  const n = sites.length;
  const DUR = 6500;
  const title = $('#s-pname');
  const link = $('#s-open');
  const fallback = $('#s-fallback');
  let i = 0;
  let pos = 0; // posição sem dar a volta, para o notebook escolher o caminho mais curto
  let lap = null;
  let timer;
  let inView = false;
  let userStopped = false;

  // o título troca em blur: some desfocado, muda o texto e volta nítido
  const paintTitle = (cur) => {
    title.textContent = cur.name;
  };
  const setTitle = (cur, first) => {
    if (first || reduced()) {
      paintTitle(cur);
      return;
    }
    gsap.killTweensOf(title);
    gsap
      .timeline()
      .to(title, { filter: 'blur(14px)', opacity: 0, y: -6, duration: 0.35, ease: 'power2.in' })
      .add(() => paintTitle(cur))
      .fromTo(title, { y: 6 }, { filter: 'blur(0px)', opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', clearProps: 'filter,transform' });
  };
  // a imagem de reserva (sem 3D) só é baixada quando o 3D falha: não gasta ~600 KB à toa
  const paintFallback = () => {
    if (!stage.classList.contains('no-3d')) return;
    fallback.src = sites[i].cover;
    fallback.alt = sites[i].name;
  };
  const sync = (first) => {
    const cur = sites[i];
    setTitle(cur, first);
    link.href = `/site/projetos/${cur.slug}`;
    link.dataset.preview = cur.slug; // abre a janela de pré-visualização (initPreview)
    link.setAttribute('aria-label', `Ver o projeto ${cur.name}`);
    paintFallback();
  };
  const loop = () => {
    clearInterval(timer);
    if (!inView || userStopped || reduced()) return;
    timer = setInterval(() => go(i + 1), DUR);
  };
  const go = (k) => {
    const next = ((k % n) + n) % n;
    if (next === i) return;
    pos += wrapDelta(i, next, n);
    i = next;
    if (lap) {
      lap.goTo(pos);
      if (reduced()) lap.renderOnce();
    }
    sync();
  };

  $('#s-prev').addEventListener('click', () => {
    go(i - 1);
    loop();
  });
  $('#s-next').addEventListener('click', () => {
    go(i + 1);
    loop();
  });
  sync(true);

  const sleep = () => {
    inView ? lap?.start() : lap?.stop();
    loop();
  };

  // o modelo (500 KB) e o three.js só descem quando a seção está perto da tela
  let loading = false;
  const load = async () => {
    if (loading) return;
    loading = true;
    try {
      const { createLaptop } = await import('./js/lib/laptop3d.js');
      lap = await createLaptop(stage, $('#s-gl'), { urls: sites.map((p) => p.cover), modelUrl: '/site/macbook.glb', texWidth: innerWidth < 700 ? 896 : 1152, reduced: reduced() });
      stage.classList.add('is-3d');
      bindLaptop();
      sleep();
      if (reduced()) lap.renderOnce();
    } catch (err) {
      console.warn('notebook 3D indisponível, usando a imagem', err);
      stage.classList.add('no-3d');
      paintFallback();
    }
  };

  new IntersectionObserver(
    ([en]) => {
      inView = en.isIntersecting;
      if (inView) load();
      sleep();
    },
    { rootMargin: '300px 0px' }
  ).observe($('.s-work'));

  function bindLaptop() {
    // o botão de abrir fica preso no canto da tela do notebook (as telas que trocam passam por trás dele)
    lap.onView = ({ x, y, width, shown }) => {
      link.style.setProperty('--bx', `${x.toFixed(1)}px`);
      link.style.setProperty('--by', `${y.toFixed(1)}px`);
      link.style.setProperty('--bd', `${Math.min(60, Math.max(36, width * 0.13)).toFixed(1)}px`);
      link.classList.toggle('is-placed', shown);
    };
    lap.emitView();
    stage.addEventListener('pointerenter', () => sites[i].url && import('./js/lib/browser-preview.js').then((m) => m.warm(sites[i].url)), { once: true });

    // o notebook abre e gira enquanto a seção sobe na tela; depois balança de leve com o scroll
    mm.add(MQ.motion, () => {
      lap.state.open = 0;
      const enter = ScrollTrigger.create({ trigger: stage, start: 'top 96%', end: 'top 40%', onUpdate: (self) => (lap.state.open = self.progress) });
      const sway = ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onUpdate: (self) => (lap.state.sway = self.progress * 2 - 1) });
      lap.state.open = enter.progress;
      lap.state.sway = sway.progress * 2 - 1;
      return () => {
        enter.kill();
        sway.kill();
        lap.state.open = 1;
        lap.state.sway = 0;
      };
    });
    mm.add(`${MQ.motion} and (hover: hover)`, () => {
      const move = (e) => {
        lap.state.px = (e.clientX / innerWidth - 0.5) * 2;
        lap.state.py = (e.clientY / innerHeight - 0.5) * 2;
      };
      addEventListener('pointermove', move, { passive: true });
      return () => removeEventListener('pointermove', move);
    });

    // clicar na tela do notebook abre o projeto; clicar numa tela do lado traz ela para o centro
    stage.addEventListener('click', (e) => {
      if (e.target.closest('.s-arrow, .s-open')) return; // as setas já trocam de projeto: sem isso o clique também pegava a tela que está atrás delas e pulava dois
      const hit = lap.hit(e.clientX, e.clientY);
      if (hit?.kind === 'screen') link.click();
      else if (hit?.kind === 'panel') {
        go(hit.g);
        loop();
      }
    });
    mm.add(`${MQ.motion} and (hover: hover)`, () => {
      const cursor = createViewCursor();
      let over = null;
      const onMove = (e) => {
        const kind = lap.hit(e.clientX, e.clientY)?.kind ?? null;
        if (kind !== over) {
          const wasScreen = over === 'screen';
          over = kind;
          stage.classList.toggle('is-hit', !!kind);
          if (kind === 'screen') cursor.show(e);
          else if (wasScreen) cursor.hide();
        }
        cursor.move(e);
      };
      const onLeave = () => {
        over = null;
        stage.classList.remove('is-hit');
        cursor.hide();
      };
      stage.addEventListener('pointermove', onMove);
      stage.addEventListener('pointerleave', onLeave);
      return () => {
        stage.removeEventListener('pointermove', onMove);
        stage.removeEventListener('pointerleave', onLeave);
        cursor.destroy();
      };
    });
  }
}

/** Clicar num projeto (`data-preview="slug"`) abre a janela de pré-visualização do site dele; o código dela só desce nesse clique. */
function initPreview() {
  const bySlug = new Map(sites.map((p) => [p.slug, p]));
  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('[data-preview]');
      if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const site = bySlug.get(el.dataset.preview);
      if (!site?.url) return; // sem endereço de site: vale o link normal
      e.preventDefault(); // na fase de captura, antes da cortina de troca de página
      import('./js/lib/browser-preview.js').then((m) => m.openPreview(site, el));
    },
    true
  );
}

/** Página /site/servicos: as opções à esquerda, o texto e o exemplo à direita; a âncora (#landing-page) escolhe o serviço. */
function initServicesPage() {
  const box = $('#sv-tabs');
  if (!box) return;
  const tabs = $$('.sv-tab', box);
  const panels = $$('.sv-panel');
  const cards = $$('.sv-card');
  const hashId = () => decodeURIComponent(location.hash.slice(1));
  const select = (id, remember) => {
    const i = Math.max(0, tabs.findIndex((t) => t.dataset.id === id)); // sem âncora (ou uma desconhecida): o primeiro
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    panels.forEach((p, k) => (p.hidden = k !== i));
    cards.forEach((c, k) => {
      c.toggleAttribute('data-active', k === i);
      c.setAttribute('aria-hidden', String(k !== i));
      c.tabIndex = k === i ? 0 : -1;
    });
    if (remember) history.replaceState(null, '', `#${tabs[i].dataset.id}`);
  };
  select(hashId());
  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.id, true)));
  addEventListener('hashchange', () => select(hashId()));
  box.addEventListener('keydown', (e) => {
    const cur = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const next = { ArrowDown: cur + 1, ArrowRight: cur + 1, ArrowUp: cur - 1, ArrowLeft: cur - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const k = (next + tabs.length) % tabs.length;
    select(tabs[k].dataset.id, true);
    tabs[k].focus();
  });
}

/** Cabeçalho: enquanto está sobre uma seção redonda (tema oposto), ele troca para o mesmo tema dela; senão somem o menu e o logo. */
function initHeaderTheme() {
  const header = $('#hdr');
  const rounds = $$('.s-round');
  if (!header || !rounds.length) return;
  let queued = false;
  const probe = () => {
    queued = false;
    const y = header.getBoundingClientRect().height / 2; // a linha do meio do cabeçalho
    const over = rounds.some((r) => {
      const b = r.getBoundingClientRect();
      return b.top <= y && b.bottom >= y;
    });
    header.classList.toggle('is-inverse', over);
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(probe);
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  probe();
}

/** Conceito: cada palavra acende conforme o scroll. */
function initConcept() {
  const p = $('#s-big');
  if (!p) return;
  const words = p.textContent.trim().split(/\s+/);
  p.innerHTML = words.map((w) => `<span class="w">${w} </span>`).join('');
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

/** O "i" ao lado de "escopo": clique ou toque abre e fecha a explicação (no mouse ela também abre ao passar por cima); Esc fecha. */
function initInfo() {
  const shut = (info) => {
    info.classList.toggle('is-open', false);
    $('.s-info-btn', info).setAttribute('aria-expanded', 'false');
  };
  const closeOthers = (keep) => $$('.s-info.is-open').forEach((i) => i !== keep && shut(i));
  // a caixa fica sempre dentro da tela: se passaria da borda, desliza para o lado
  const fit = (info) => {
    const tip = $('.s-info-tip', info);
    tip.style.setProperty('--shift', '0px');
    const r = tip.getBoundingClientRect();
    const m = 12;
    const shift = r.left < m ? m - r.left : r.right > innerWidth - m ? innerWidth - m - r.right : 0;
    tip.style.setProperty('--shift', `${shift}px`);
  };
  document.addEventListener('mouseover', (e) => {
    const info = e.target.closest?.('.s-info');
    if (info) fit(info);
  });
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.s-info-btn');
    const info = btn?.closest('.s-info');
    closeOthers(info);
    if (!info) return;
    const open = !info.classList.contains('is-open');
    info.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) fit(info);
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && closeOthers(null));
}

/** Perguntas frequentes: abre uma por vez; a animação é toda em CSS (altura em grid, ícone, texto). */
function initFaq() {
  const box = $('#s-faq');
  if (!box) return;
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('.s-q-btn');
    if (!btn) return;
    const q = btn.closest('.s-q');
    const open = !q.classList.contains('is-open');
    $$('.s-q.is-open', box).forEach((x) => {
      x.classList.remove('is-open');
      $('.s-q-btn', x).setAttribute('aria-expanded', 'false');
    });
    if (open) {
      q.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
}

bootPage((entrance) => {
  initPause();
  initHero(entrance);
  initPreview();
  initServicesPage();
  initWork();
  initHeaderTheme();
  initConcept();
  initEco();
  initFaq();
  initInfo();
  initContactForm();
});
