import { pickPlaying } from './lib/video-pick.js';
import { t } from './lib/i18n.js';

/**
 * Project videos (muted, looping, with a poster). Calm by design:
 *  - only one plays at a time: the one nearest the middle of the screen; the rest show their poster;
 *  - a video loads only when it is about to play (preload="none" while it has a poster);
 *  - everything stops when the tab is hidden;
 *  - click or the round button pauses / plays; a video the visitor paused stays paused;
 *  - with reduced motion or data saver there is no autoplay, the button starts it.
 */
export function initVideos() {
  const hosts = [...document.querySelectorAll('[data-vid]')].map((el, id) => ({ id, el, video: el.querySelector('video'), btn: el.querySelector('.vid-btn'), paused: false }));
  if (!hosts.length) return;
  const auto = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  let current = null;
  let pinned = null;
  let raf = 0;

  const show = (h, playing) => {
    h.el.dataset.state = playing ? 'playing' : 'paused';
    h.btn?.setAttribute('aria-label', playing ? t('Pausar vídeo') : t('Reproduzir vídeo'));
  };

  const update = () => {
    raf = 0;
    const vh = innerHeight;
    const items = hosts.map((h) => {
      const r = h.el.getBoundingClientRect();
      const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      return { id: h.id, vis: r.height > 0 ? Math.max(0, seen) / Math.min(r.height, vh) : 0, dist: Math.abs(r.top + r.height / 2 - vh / 2), paused: h.paused };
    });
    if (pinned !== null && !(items[pinned].vis >= 0.4)) pinned = null; // the pinned one left the screen: back to automatic
    const play = document.hidden ? new Set() : pickPlaying(items, { current, pinned, auto });
    current = [...play][0] ?? null;
    hosts.forEach((h) => {
      const on = play.has(h.id);
      if (on && h.video.paused) h.video.play().catch(() => {});
      else if (!on && !h.video.paused) h.video.pause();
      show(h, on);
    });
  };
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  hosts.forEach((h) => {
    if (!auto) h.el.dataset.manual = '';
    h.el.addEventListener('click', () => {
      const playing = !h.video.paused;
      h.paused = playing; // paused by the visitor stays paused; started by the visitor plays alone
      pinned = playing ? null : h.id;
      update();
    });
  });
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  document.addEventListener('visibilitychange', queue);
  update();
}
