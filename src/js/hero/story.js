import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mm, MQ, $, $$ } from '../lib/motion.js';
import { CHAPTER_WINDOWS, objectPose } from '../lib/story.js';

/**
 * Pins the hero stage and scrubs one timeline (duration 1 = full scroll) that fades the
 * intro, shows each chapter in its window and reports the 3D object pose via `onPose`.
 */
export function initHeroStory(onPose = () => {}) {
  mm.add(MQ.motion, () => {
    const intro = $('.hero-intro');
    const chapters = $$('.chapter');
    const proxy = { p: 0 };
    const phone = innerWidth <= 1000;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: phone ? '+=700%' : '+=400%',
        pin: '#stage',
        scrub: 1.2,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    tl.to(proxy, { p: 1, duration: 1, ease: 'none', onUpdate: () => onPose(objectPose(proxy.p, innerWidth, $('#stage').offsetHeight)) }, 0);
    tl.to(intro, { opacity: 0, y: -30, filter: 'blur(14px)', duration: 0.12, ease: 'sine.inOut' }, 0);
    chapters.forEach((c, i) => {
      const [a, b] = CHAPTER_WINDOWS[i];
      const fade = (b - a) * 0.3;
      // blur + fade + rise, like the reference chapters
      tl.fromTo(c, { opacity: 0, y: 30, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: fade, ease: 'sine.out' }, a);
      tl.to(c, { opacity: 0, y: -30, filter: 'blur(14px)', duration: fade, ease: 'sine.in' }, b - fade);
    });
    tl.set({}, {}, 1); // keep total duration at exactly 1

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set([intro, ...chapters], { clearProps: 'opacity,transform,filter' });
      onPose({ x: 0, y: 0, rx: 0, ry: 0, rz: 0, scale: 1, opacity: 0 });
    };
  });
}

/** Infinite marquee of disciplines; clones the list until it covers the viewport. */
export function initMarquee() {
  mm.add(MQ.motion, () => {
    const track = $('.marquee-track');
    const first = $('.marquee-list', track);
    const w = first.offsetWidth;
    if (!w) return; // hidden on phones
    const clones = [];
    const need = Math.ceil(innerWidth / w) + 1;
    while (track.children.length < need) {
      const c = first.cloneNode(true);
      track.appendChild(c);
      clones.push(c);
    }
    const tween = gsap.to(track, { x: -w, duration: w / 50, ease: 'none', repeat: -1 });
    const slow = () => gsap.to(tween, { timeScale: 0.25, duration: 0.6, overwrite: true });
    const fast = () => gsap.to(tween, { timeScale: 1, duration: 0.6, overwrite: true });
    const el = $('#marquee');
    el.addEventListener('mouseenter', slow);
    el.addEventListener('mouseleave', fast);
    return () => {
      el.removeEventListener('mouseenter', slow);
      el.removeEventListener('mouseleave', fast);
      tween.kill();
      clones.forEach((c) => c.remove());
      gsap.set(track, { clearProps: 'all' });
    };
  });
}
