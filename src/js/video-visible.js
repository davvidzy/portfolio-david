/** Project videos (muted, looping) play only while they are on screen. */
export function initVideos() {
  const videos = [...document.querySelectorAll('video[data-autoplay]')];
  if (!videos.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // stays paused: no autoplay for these users
  const io = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { rootMargin: '100px 0px' });
  videos.forEach((v) => io.observe(v));
}
