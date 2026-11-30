import { MQ, $ } from '../lib/motion.js';
import { initHeroStory, initMarquee } from './story.js';

export async function initHero() {
  const stage = $('#stage');
  const canvas = $('#scene-canvas');
  let scene = null;
  let lastPose = null;

  initMarquee();
  const orbit = $('#orbit');
  initHeroStory((pose) => {
    lastPose = pose;
    scene?.setPose(pose);
    // the grab target follows the object so the hand cursor only shows over it
    orbit.style.transform = `translate(${pose.x}px, ${pose.y}px) scale(${pose.scale})`;
    orbit.style.pointerEvents = pose.opacity > 0.6 ? 'auto' : 'none';
  });

  const no3d = () => stage.classList.add('no-3d');
  if (!matchMedia(MQ.motion).matches) return no3d();

  // three.js loads after the first paint so it never blocks the page
  await new Promise((r) => setTimeout(r, 0));
  try {
    const { createScene } = await import('./scene.js');
    scene = await createScene(canvas, { dragEl: $('#orbit'), onLost: no3d });
  } catch (err) {
    console.warn('3D scene unavailable', err);
  }
  if (!scene) return no3d();

  if (lastPose) scene.setPose(lastPose);
  new IntersectionObserver(([entry]) => scene?.setActive(entry.isIntersecting)).observe(stage);
}
