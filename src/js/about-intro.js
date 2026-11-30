import gsap from 'gsap';
import { getLenis } from './smooth-scroll.js';

/**
 * Entrance of the About page: instead of the tile curtain, the intro video (a close-up that ends on
 * my face) fades in over the page, plays to the end and then the page changes. The About page opens
 * on the last frame of the video, so the swap is not visible.
 */
export const ABOUT_PATH = '/about';
const VIDEO = '/about/intro.mp4';
const FRAME = '/about/frame.jpg';

let video = null;
let ready = false;

/** Starts loading the video (call it when the visitor is likely to open the page). */
export function prepareAboutIntro() {
  if (video) return;
  video = document.createElement('video');
  video.className = 'about-video';
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.setAttribute('aria-hidden', 'true');
  video.addEventListener('canplaythrough', () => (ready = true), { once: true });
  video.src = VIDEO;
  video.load();
  new Image().src = FRAME; // so the About page can paint the last frame at once
}

/** Plays the intro over the current page. Resolves true when it ended, false if it could not play. */
export async function playAboutIntro() {
  prepareAboutIntro();
  const t0 = performance.now();
  while (!ready && video.readyState < 3 && performance.now() - t0 < 1500) await new Promise((r) => setTimeout(r, 50));
  if (!ready && video.readyState < 3) return false;

  getLenis()?.stop();
  document.documentElement.style.overflow = 'hidden';
  gsap.set(video, { opacity: 0 });
  document.body.appendChild(video);
  try {
    await video.play();
  } catch {
    cancelAboutIntro();
    return false;
  }
  gsap.to(video, { opacity: 1, duration: 0.8, ease: 'power2.out' });
  await new Promise((resolve) => {
    video.addEventListener('ended', resolve, { once: true });
    setTimeout(resolve, (video.duration || 4) * 1000 + 1500); // never get stuck on the video
  });
  return true;
}

/** Removes the video and gives the page back (used when the page is restored from the back button). */
export function cancelAboutIntro() {
  if (!video) return;
  video.pause();
  video.currentTime = 0;
  video.remove();
  gsap.set(video, { clearProps: 'opacity' });
  document.documentElement.style.overflow = '';
  getLenis()?.start();
}
