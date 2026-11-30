import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, Group,
  PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PointLight, DirectionalLight, HemisphereLight, MathUtils, Color, DoubleSide,
} from 'three';
import gsap from 'gsap';
import { createMonogramGeometry } from './monogram.js';

const BASE_SCALE = 0.7;
const TILT = MathUtils.degToRad(4); // pointer tilt stays subtle
const AUTO_SPIN = 0.32; // rad/s about its own vertical axis (~18 deg/s, a full turn in ~20s)
const CAMERA_Z = 7;
const FOV = 35;

/**
 * Dark studio with bright light panels. Reflected by the glossy body, the panels become the
 * white/colour bands that sweep across the surface as the logo turns (as on the reference).
 */
function createStudio() {
  const studio = new Scene();
  studio.background = new Color(0x2c6f6b); // lit petroleum room: faces reflect light instead of going black
  const panel = (w, h, color, power, pos) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  panel(14, 4, 0xf8eedc, 9, [0, 7, 3]); // top softbox, cream
  panel(3, 11, 0xf8eedc, 7, [-7, 0, 2]); // tall strip, left
  panel(4, 9, 0xe8a06b, 6, [7.5, 1, 3]); // warm panel, right (principal tint)
  panel(10, 2.4, 0x7fc4bf, 6, [0, -5.5, 4]); // petroleum glow, below
  panel(3, 7, 0xffffff, 10, [3, 3, -7]); // back rim
  panel(8, 6, 0xf8eedc, 2.5, [0, 0, 8]); // soft front fill so faces facing the camera are never black
  return studio;
}

/** Probe on a throwaway canvas so three.js never logs an error when WebGL is missing. */
function webglAvailable() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * Builds the hero 3D logo. Returns null when WebGL is unavailable.
 * Motion layers: root = scroll pose, drag = user rotation with inertia, tilt = pointer follow.
 * @param {HTMLCanvasElement} canvas
 * @param {{ dragEl?: HTMLElement, onLost?: () => void }} [opts]
 */
export async function createScene(canvas, { dragEl, onLost } = {}) {
  if (!webglAvailable()) return null;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) return null;
  } catch {
    return null;
  }
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const studio = createStudio();
  scene.environment = pmrem.fromScene(studio, 0.02).texture;
  studio.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  const rim = new PointLight(0xe8a06b, 60, 25);
  rim.position.set(-3, 2, 3);
  scene.add(rim);
  const key = new DirectionalLight(0xf8eedc, 2.6);
  key.position.set(3, 4, 5);
  scene.add(key);
  scene.add(new HemisphereLight(0xf8eedc, 0x1f5c5a, 1.4));

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const geometry = createMonogramGeometry();
  const material = new MeshPhysicalMaterial({
    color: 0xf3ede0, metalness: 0.85, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.08,
    envMapIntensity: 1.6, transparent: true, opacity: 0,
  });
  const mesh = new Mesh(geometry, material);
  const tilt = new Group();
  const drag = new Group();
  const root = new Group();
  tilt.add(mesh);
  drag.add(tilt);
  root.add(drag);
  root.visible = false;
  scene.add(root);

  let pose = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, scale: 1, opacity: 0 };
  const hover = { s: 1 };
  let unitsPerPx = 0.01;
  let active = true;
  let destroyed = false;
  let dragging = false;
  let spinVel = 0; // extra angular velocity (rad/s) left by a drag

  const tiltX = gsap.quickTo(tilt.rotation, 'x', { duration: 0.8, ease: 'power3.out' });
  const tiltY = gsap.quickTo(tilt.rotation, 'y', { duration: 0.8, ease: 'power3.out' });

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 1000 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    unitsPerPx = (2 * Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_Z) / h;
    applyPose();
  }

  function applyPose() {
    root.position.set(pose.x * unitsPerPx, -pose.y * unitsPerPx, 0);
    root.rotation.set(MathUtils.degToRad(pose.rx), MathUtils.degToRad(pose.ry), MathUtils.degToRad(pose.rz));
    root.scale.setScalar(pose.scale * BASE_SCALE * hover.s);
    material.opacity = pose.opacity;
    root.visible = pose.opacity > 0.01;
  }

  function render() {
    if (!active || !root.visible) return;
    const dt = Math.min(gsap.ticker.deltaRatio() / 60, 0.05);
    mesh.position.y = Math.sin(gsap.ticker.time * 1.1) * 0.02; // barely-there float
    if (!dragging) {
      drag.rotation.y += (AUTO_SPIN + spinVel) * dt; // slow automatic turn on its own axis
      spinVel *= Math.pow(0.05, dt); // throw from a drag fades back to the calm spin
    }
    applyPose();
    renderer.render(scene, camera);
  }
  gsap.ticker.add(render);

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // pointer tilt (whole window; cheap thanks to quickTo)
  const onMove = (e) => {
    tiltY((e.clientX / innerWidth - 0.5) * 2 * TILT);
    tiltX((e.clientY / innerHeight - 0.5) * 2 * TILT);
  };
  addEventListener('pointermove', onMove, { passive: true });

  // drag to spin it by hand; on release the throw fades back into the calm automatic spin
  const cleanups = [];
  if (dragEl) {
    let lx = 0, lt = 0;
    const onDown = (e) => {
      dragging = true; lx = e.clientX; lt = performance.now(); spinVel = 0;
      gsap.killTweensOf(drag.rotation);
      dragEl.setPointerCapture?.(e.pointerId);
    };
    const onDrag = (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = (e.clientX - lx) * 0.012;
      drag.rotation.y += dx;
      spinVel = MathUtils.clamp(dx / Math.max((now - lt) / 1000, 0.008), -12, 12);
      lx = e.clientX; lt = now;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
    };
    const enter = () => gsap.to(hover, { s: 1.03, duration: 0.5, ease: 'power3.out' });
    const leave = () => gsap.to(hover, { s: 1, duration: 0.5, ease: 'power3.out' });
    dragEl.addEventListener('pointerdown', onDown);
    dragEl.addEventListener('pointermove', onDrag);
    dragEl.addEventListener('pointerup', onUp);
    dragEl.addEventListener('pointercancel', onUp);
    dragEl.addEventListener('pointerenter', enter);
    dragEl.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      dragEl.removeEventListener('pointerdown', onDown);
      dragEl.removeEventListener('pointermove', onDrag);
      dragEl.removeEventListener('pointerup', onUp);
      dragEl.removeEventListener('pointercancel', onUp);
      dragEl.removeEventListener('pointerenter', enter);
      dragEl.removeEventListener('pointerleave', leave);
    });
  }

  const onContextLost = (e) => {
    e.preventDefault();
    api.destroy();
    onLost?.();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  const api = {
    setPose(p) { pose = p; applyPose(); },
    setPointer(nx, ny) { tiltY(nx * TILT); tiltX(ny * TILT); },
    resize,
    setActive(on) { active = on; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      gsap.ticker.remove(render);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf([drag.rotation, tilt.rotation, hover]);
      geometry.dispose();
      material.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  return api;
}
