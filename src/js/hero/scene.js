import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshPhysicalMaterial, Group, PMREMGenerator,
  ACESFilmicToneMapping, SRGBColorSpace, PointLight, MathUtils,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { createMonogramGeometry } from './monogram.js';

const BASE_SCALE = 0.7;
const TILT = MathUtils.degToRad(12);
const CAMERA_Z = 7;
const FOV = 35;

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
  renderer.toneMappingExposure = 1.45;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  scene.environment = pmrem.fromScene(env, 0.04).texture;
  env.dispose();
  const rim = new PointLight(0xe8a06b, 40, 25);
  rim.position.set(-3, 2, 3);
  scene.add(rim);

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const geometry = createMonogramGeometry();
  const material = new MeshPhysicalMaterial({
    color: 0xf8eedc, metalness: 1, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1,
    envMapIntensity: 1.9, transparent: true, opacity: 0,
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

  // drag to rotate with inertia, then settle on the nearest full turn
  const cleanups = [];
  if (dragEl) {
    let down = false, lx = 0, ly = 0, vx = 0, vy = 0;
    const onDown = (e) => {
      down = true; lx = e.clientX; ly = e.clientY; vx = vy = 0;
      gsap.killTweensOf(drag.rotation);
      dragEl.setPointerCapture?.(e.pointerId);
    };
    const onDrag = (e) => {
      if (!down) return;
      vx = (e.clientX - lx) * 0.012;
      vy = (e.clientY - ly) * 0.012;
      lx = e.clientX; ly = e.clientY;
      drag.rotation.y += vx;
      drag.rotation.x = MathUtils.clamp(drag.rotation.x + vy, -0.9, 0.9);
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      const turn = Math.PI * 2;
      const target = Math.round((drag.rotation.y + vx * 25) / turn) * turn;
      gsap.to(drag.rotation, { y: target, x: 0, duration: 1.6, ease: 'power3.out' });
    };
    const enter = () => gsap.to(hover, { s: 1.04, duration: 0.5, ease: 'power3.out' });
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
