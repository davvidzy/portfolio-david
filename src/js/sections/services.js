import gsap from 'gsap';
import { MQ, $, $$ } from '../lib/motion.js';

export function initServices() {
  const tabs = $$('.svc-tab');
  const panels = $$('.svc-panel');
  const cards = $$('.svc-card');
  const cardsBox = $('#svc-cards');
  const kids = (el) => [...el.children];
  let selected = 0; // tab the user chose
  let shown = 0; // panel currently visible
  let cardShown = 0; // card currently visible
  let tl = null;
  let tiles = null; // running tile overlay

  const showPanel = (i) => {
    panels.forEach((p, k) => (p.hidden = k !== i));
    shown = i;
  };
  const showCard = (i) => {
    cards.forEach((c, k) => {
      c.toggleAttribute('data-active', k === i);
      c.setAttribute('aria-hidden', String(k !== i));
      c.tabIndex = k === i ? 0 : -1;
    });
    cardShown = i;
  };

  /** Random tile wipe over the card cover (reference: blocky image change on tab switch). */
  function tileWipe(toIndex, onDone) {
    const fromMedia = $('.svc-media', cards[cardShown]);
    const toMedia = $('.svc-media', cards[toIndex]);
    const w = fromMedia.offsetWidth;
    const h = fromMedia.offsetHeight;
    const cols = 12;
    const rows = Math.max(1, Math.round((cols * h) / w));
    const tw = w / cols;
    const th = h / rows;
    const overlay = document.createElement('div');
    overlay.className = `svc-tiles ${[...toMedia.classList].find((c) => c.startsWith('tone-')) ?? ''}`;
    overlay.style.cssText = `width:${w}px;height:${h}px`;
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = document.createElement('i');
        t.style.cssText = `left:${c * tw}px;top:${r * th}px;width:${tw + 0.5}px;height:${th + 0.5}px;background-size:${w}px ${h}px;background-position:${-c * tw}px ${-r * th}px;opacity:0`;
        frag.appendChild(t);
      }
    }
    overlay.appendChild(frag);
    cardsBox.appendChild(overlay);
    tiles = overlay;
    gsap.to(overlay.children, {
      opacity: 1,
      duration: 0.05,
      stagger: { amount: 0.7, from: 'random' },
      onComplete: () => {
        onDone();
        overlay.remove();
        tiles = null;
      },
    });
  }

  function selectService(i) {
    if (i === selected) return;
    selected = i;
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });

    // Settle anything still running so rapid clicks never leave a blank panel or a stuck overlay.
    tl?.kill();
    if (tiles) {
      gsap.killTweensOf(tiles.children);
      tiles.remove();
      tiles = null;
    }
    const target = selected;
    panels.forEach((p, k) => {
      p.hidden = k !== shown;
      gsap.set(kids(p), { clearProps: 'opacity,transform' });
    });

    if (!matchMedia(MQ.motion).matches) {
      showPanel(target);
      showCard(target);
      return;
    }
    tileWipe(target, () => showCard(target));
    tl = gsap
      .timeline()
      .to(kids(panels[shown]), { opacity: 0, y: -12, duration: 0.2, stagger: 0.03, ease: 'power2.in' })
      .add(() => showPanel(target))
      .fromTo(kids(panels[target]), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' });
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => selectService(i)));
  $('#svc-tabs').addEventListener('keydown', (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (e.key in keys) next = (selected + keys[e.key] + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    selectService(next);
    tabs[next].focus();
  });
}
