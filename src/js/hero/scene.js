import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, Group,
  PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PointLight, DirectionalLight, HemisphereLight, MathUtils, Color, DoubleSide, Quaternion, Vector3,
} from 'three';
import gsap from 'gsap';
import { createMonogramGeometry } from './monogram.js';

const BASE_SCALE = 0.95;
const TILT = MathUtils.degToRad(4); // pointer tilt stays subtle
const AUTO_SPIN = 0.32; // rad/s about its own vertical axis (~18 deg/s, a full turn in ~20s)
const CAMERA_Z = 7;
const FOV = 35;
const DRAG_SPEED = 0.012; // rad per dragged pixel
const RIGHTING = 0.5; // 1/s: how fast the logo settles upright again after a drag
const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);

/**
 * Studio of light panels. Reflected by the polished blue metal, the panels become the bright bands
 * that sweep across the surface as the logo turns. Light comes from the left (as the hero glow) with
 * a thin orange kicker on the right, the accent of the palette.
 */
function createStudio() {
  const studio = new Scene();
  studio.background = new Color(0x0a1d3d); // deep navy room: faces reflect colour instead of going black
  const panel = (w, h, color, power, pos) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  panel(14, 4, 0xe8f1ff, 9, [0, 7, 3]); // top softbox
  panel(4, 12, 0xbcd6ff, 9, [-7.5, 0, 2]); // tall strip, left: the main light
  panel(3, 9, 0xff7a2f, 7, [7.5, 1, 3]); // orange kicker, right
  panel(10, 2.4, 0x4d8dff, 6, [0, -5.5, 4]); // blue glow below (palette Cor 1)
  panel(3, 7, 0xffffff, 10, [3, 3, -7]); // back rim
  panel(8, 6, 0xd3e3ff, 1.3, [0, 0, 8]); // soft front fill so faces facing the camera are never black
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
 * Motion layers: root = scroll pose, drag = free rotation by hand (any axis, with inertia, settles upright), spin = automatic turn on its own axis, tilt = pointer follow.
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
  renderer.toneMappingExposure = 1.2;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const studio = createStudio();
  scene.environment = pmrem.fromScene(studio, 0.02).texture;
  studio.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  const rim = new PointLight(0xff7a2f, 40, 25);
  rim.position.set(4, 1, 3);
  scene.add(rim);
  const key = new DirectionalLight(0xe2eeff, 2.6);
  key.position.set(-4, 4, 5);
  scene.add(key);
  scene.add(new HemisphereLight(0xe2eeff, 0x12306b, 0.7));

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const geometry = createMonogramGeometry();
  const material = new MeshPhysicalMaterial({
    color: 0x3a7bf0, metalness: 1, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.06,
    envMapIntensity: 1.8, transparent: true, opacity: 0,
  });
  const mesh = new Mesh(geometry, material);
  const tilt = new Group();
  const drag = new Group();
  const spin = new Group();
  const root = new Group();
  tilt.add(mesh);
  spin.add(tilt);
  drag.add(spin);
  root.add(drag);
  root.visible = false;
  scene.add(root);

  let target = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, scale: 1, opacity: 0 };
  let pose = { ...target }; // eased toward `target` every frame so scroll steps never look abrupt
  const hover = { s: 1 };
  let unitsPerPx = 0.01;
  let active = true;
  let destroyed = false;
  let dragging = false;
  let spinVel = 0; // extra spin (rad/s) from the page-transition burst
  let vx = 0; // angular velocity (rad/s) left by a drag, about the screen's x and y axes
  let vy = 0;
  const qStep = new Quaternion();
  const qId = new Quaternion();
  const rotateBy = (ax, ay) => {
    if (ay) drag.quaternion.premultiply(qStep.setFromAxisAngle(AXIS_Y, ay));
    if (ax) drag.quaternion.premultiply(qStep.setFromAxisAngle(AXIS_X, ax));
  };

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
    root.visible = pose.opacity > 0.01 || target.opacity > 0.01;
  }

  function render() {
    if (!active || !root.visible) return;
    const dt = Math.min(gsap.ticker.deltaRatio() / 60, 0.05);
    mesh.position.y = Math.sin(gsap.ticker.time * 1.1) * 0.02; // barely-there float
    spin.rotation.y += (AUTO_SPIN + spinVel) * dt; // slow automatic turn on its own axis, never interrupted
    spinVel *= Math.pow(0.12, dt);
    if (!dragging) {
      rotateBy(vx * dt, vy * dt); // throw from a drag
      const damp = Math.pow(0.04, dt);
      vx *= damp;
      vy *= damp;
      drag.quaternion.slerp(qId, 1 - Math.exp(-dt * RIGHTING)); // then it settles upright again
    }
    const k = 1 - Math.exp(-dt * 7);
    for (const key of Object.keys(pose)) pose[key] += (target[key] - pose[key]) * k;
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
  // page transitions: the logo whips around while the curtain moves (curtain.js dispatches this)
  const onBurst = () => { spinVel += 5; };
  addEventListener('dmark:burst', onBurst);

  // drag to spin it by hand; on release the throw fades back into the calm automatic spin
  const cleanups = [];
  if (dragEl) {
    let lx = 0, ly = 0, lt = 0;
    const onDown = (e) => {
      dragging = true; lx = e.clientX; ly = e.clientY; lt = performance.now(); vx = 0; vy = 0;
      dragEl.setPointerCapture?.(e.pointerId);
    };
    const onDrag = (e) => {
      if (!dragging) return;
      const now = performance.now();
      const ay = (e.clientX - lx) * DRAG_SPEED; // horizontal drag turns about the vertical axis
      const ax = (e.clientY - ly) * DRAG_SPEED; // vertical drag turns about the horizontal axis
      rotateBy(ax, ay);
      const s = Math.max((now - lt) / 1000, 0.008);
      vy = MathUtils.clamp(ay / s, -12, 12);
      vx = MathUtils.clamp(ax / s, -12, 12);
      lx = e.clientX; ly = e.clientY; lt = now;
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
    setPose(p, snap = false) {
      target = { ...p };
      if (snap) pose = { ...p };
      applyPose();
    },
    burst(v = 5) { spinVel += v; },
    setPointer(nx, ny) { tiltY(nx * TILT); tiltX(ny * TILT); },
    resize,
    setActive(on) { active = on; },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      gsap.ticker.remove(render);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('dmark:burst', onBurst);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf([tilt.rotation, hover]);
      geometry.dispose();
      material.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
  return api;
}
