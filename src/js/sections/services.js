import gsap from 'gsap';
import { MQ, $, $$ } from '../lib/motion.js';
import { services } from '../../data/services.js';
import { whatsappUrl } from '../lib/contact.js';

/**
 * Tabs with hover preview: hovering a tab shows exactly what clicking it shows (text panel and the
 * image card, with the tile wipe); clicking pins it, and leaving the list returns to the pinned one.
 */
export function initServices() {
  const tabs = $$('.svc-tab');
  const panels = $$('.svc-panel');
  const cards = $$('.svc-card');
  const cardsBox = $('#svc-cards');
  const kids = (el) => [...el.children];
  let pinned = 0; // chosen by click (aria-selected)
  let target = 0; // what we are showing or moving to
  let shown = 0; // panel currently visible
  let cardShown = 0; // card currently visible
  let tl = null;
  let tiles = null; // running tile overlay
  const cta = $('.svc-cta');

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

  /** Random tile wipe over the card cover: the incoming image appears block by block (reference: blocky image change on tab switch). */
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
    const tone = [...$('.glass-fill', toMedia).classList].find((c) => c.startsWith('tone-')) ?? '';
    overlay.className = `svc-tiles ${tone}`;
    overlay.style.cssText = `width:${w}px;height:${h}px`;
    // each tile shows its own slice of the image that is about to appear (cropped like the card's cover),
    // so the new picture arrives block by block; without an image the tile falls back to the tone
    const img = $('img', toMedia);
    let bg = '';
    let ox = 0;
    let oy = 0;
    if (img && img.complete && img.naturalWidth) {
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const bw = img.naturalWidth * k;
      const bh = img.naturalHeight * k;
      ox = (w - bw) / 2;
      oy = (h - bh) / 2;
      bg = `background:url("${encodeURI(img.currentSrc || img.src)}") no-repeat;background-size:${bw}px ${bh}px;`;
    }
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = document.createElement('i');
        const pos = bg ? `${ox - c * tw}px ${oy - r * th}px` : `${-c * tw}px ${-r * th}px`;
        t.style.cssText = `left:${c * tw}px;top:${r * th}px;width:${tw + 0.5}px;height:${th + 0.5}px;${bg}${bg ? '' : `background-size:${w}px ${h}px;`}background-position:${pos};opacity:0`;
        frag.appendChild(t);
      }
    }
    overlay.appendChild(frag);
    cardsBox.appendChild(overlay);
    tiles = overlay;
    gsap.to(overlay.children, {
      opacity: 1,
      duration: 0.22,
      ease: 'power1.inOut',
      stagger: { amount: 0.9, from: 'random' },
      onComplete: () => {
        onDone();
        overlay.remove();
        tiles = null;
      },
    });
  }

  /** Shows service `i` (panel + card). Used by hover preview, click and keyboard alike. */
  function show(i) {
    if (i === target) return;
    target = i;
    cta.href = whatsappUrl(services[i].message); // the message follows the service shown

    // Settle anything still running so rapid moves never leave a blank panel or a stuck overlay.
    tl?.kill();
    if (tiles) {
      gsap.killTweensOf(tiles.children);
      tiles.remove();
      tiles = null;
    }
    panels.forEach((p, k) => {
      p.hidden = k !== shown;
      gsap.set(kids(p), { clearProps: 'opacity,transform' });
    });

    if (!matchMedia(MQ.motion).matches) {
      showPanel(i);
      showCard(i);
      return;
    }
    if (cardShown !== i) tileWipe(i, () => showCard(i));
    tl = gsap
      .timeline()
      .to(kids(panels[shown]), { opacity: 0, y: -10, duration: 0.3, stagger: 0.04, ease: 'power1.in' })
      .add(() => showPanel(i))
      .fromTo(kids(panels[i]), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out' });
  }

  function pin(i) {
    pinned = i;
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    show(i);
  }

  const canHover = matchMedia('(hover: hover)').matches;
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pin(i));
    if (canHover) t.addEventListener('pointerenter', () => show(i));
  });
  // leaving the list returns to the pinned service
  if (canHover) $('#svc-tabs').addEventListener('pointerleave', () => show(pinned));

  $('#svc-tabs').addEventListener('keydown', (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = null;
    if (e.key in keys) next = (pinned + keys[e.key] + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    pin(next);
    tabs[next].focus();
  });
}
