import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  CanvasTexture,
  SRGBColorSpace,
  LinearFilter,
  PMREMGenerator,
  DirectionalLight,
  Raycaster,
  Vector2,
  Vector3,
  Quaternion,
  NoToneMapping,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cardOffset, clamp01, damp, dock, dockDepth, easeOutCubic, fitDistance, lerp, lidAngle, panelDocked, panelPose, smoothstep } from './laptop-math.js';

const SCREEN = 1.5; // proporção da tela do modelo (30 x 20 cm)
const VFOV = 26;
const LOOK = [0, 9.5, 0];
// centro da tela no espaço da tampa (o quadro do modelo vai de x -15,1 a 14,9 e y 0,7 a 20,7), um pouco à frente dela
const SCREEN_CENTER = new Vector3(-0.129, 10.707, 0.45);
const UP = new Vector3(0, 1, 0);
// onde fica o botão de abrir o projeto, no canto inferior direito da tela (espaço da tampa), e os cantos de baixo para medir a largura dela
const BTN_POINT = new Vector3(12.4, 3.5, 0.2);
const EDGE_L = new Vector3(-15.11, 0.71, 0.2);
const EDGE_R = new Vector3(14.86, 0.71, 0.2);

/** Textura de uma mancha radial (sombra de contato ou luz) desenhada uma vez num canvas pequeno. */
function blob(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([at, col]) => r.addColorStop(at, col));
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * Os sites do notebook. Cada imagem é cortada uma vez, centralizada, na proporção da tela; a tela do
 * notebook é um canvas 2D que mostra o site do centro; na troca, as telas avulsas ao lado se encaixam nela
 * (ou saem dela) e o canvas só muda por baixo delas. Nada é redesenhado quando a fila está parada.
 */
export function createDeck(urls, width) {
  const w = Math.round(width);
  const h = Math.round(width / SCREEN);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false });
  const cards = urls.map((src) => ({ src, cv: null }));
  const deck = { canvas, w, h, pos: 0, cards, onCard: null };

  cards.forEach((c, g) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cobre a tela e centraliza o recorte
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      cv.getContext('2d').drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
      c.cv = cv;
      deck.onCard?.(g, cv);
    };
    img.src = c.src;
  });

  /** Desenha a fila na posição `deck.pos` (fracionária durante a troca). */
  deck.draw = () => {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, w, h);
    const n = cards.length;
    const c = cards[(((Math.round(deck.pos) % n) + n) % n)];
    if (c.cv) ctx.drawImage(c.cv, 0, 0);
  };
  deck.draw();
  return deck;
}

/**
 * Notebook 3D da seção de projetos: o modelo (public/site/macbook.glb, veja scripts/optimize-macbook.mjs),
 * a tela com os sites, as outras telas à esquerda e à direita, uma sombra de contato e uma luz discreta no chão.
 * Só desenha quando algo muda e só enquanto a seção está na tela.
 * @returns {Promise<object>} controle: state, goTo(), hit(), start/stop(), destroy()
 */
export async function createLaptop(host, canvas, { urls, modelUrl, texWidth = 1152, reduced = false }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.85;
  const sun = new DirectionalLight(0xffffff, 1.1);
  sun.position.set(-22, 40, 30);
  scene.add(sun);

  const camera = new PerspectiveCamera(VFOV, 1.6, 10, 400);

  const gltf = await new GLTFLoader().loadAsync(modelUrl);
  const model = gltf.scene;
  const lid = model.getObjectByName('Lid');
  const screen = model.getObjectByName('Screen');

  const deck = createDeck(urls, texWidth);
  const tex = new CanvasTexture(deck.canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = LinearFilter;
  tex.anisotropy = 4;
  screen.material = new MeshBasicMaterial({ map: tex, toneMapped: false });

  const rig = new Group();
  rig.add(model);
  scene.add(rig);

  let dirty = true;
  let running = false;

  // as outras telas, soltas dos dois lados do notebook
  const panelGeo = new PlaneGeometry(30, 20);
  const frameGeo = new PlaneGeometry(30.9, 20.9);
  const wall = new Group();
  const panels = urls.map(() => {
    const g = new Group();
    const frame = new Mesh(frameGeo, new MeshBasicMaterial({ color: 0x0d0e12, transparent: true, toneMapped: false, depthWrite: false }));
    frame.position.z = -0.05;
    const face = new Mesh(panelGeo, new MeshBasicMaterial({ color: 0x15171d, transparent: true, toneMapped: false, depthWrite: false }));
    g.add(frame, face);
    g.visible = false;
    scene.add(g);
    return { g, face, frame, op: 0 };
  });
  deck.onCard = (k, cv) => {
    const t = new CanvasTexture(cv); // com mipmap: a tela avulsa aparece menor que o canvas
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    panels[k].face.material.map = t;
    panels[k].face.material.color.set(0xffffff);
    panels[k].face.material.needsUpdate = true;
    deck.draw();
    tex.needsUpdate = true;
    dirty = true;
    if (!running && ready) draw(); // com o laço parado (movimento reduzido, fora da tela) a imagem nova ainda precisa aparecer
  };
  let ready = false; // a cena já tem tamanho e câmera
  // as telas que terminaram de carregar antes de o `onCard` existir
  deck.cards.forEach((c, k) => c.cv && deck.onCard(k, c.cv));

  // sombra de contato e uma luz fraca no chão, à frente do notebook
  const shadow = new Mesh(
    new PlaneGeometry(52, 36),
    new MeshBasicMaterial({ map: blob([[0, 'rgba(10,13,20,.42)'], [0.45, 'rgba(10,13,20,.16)'], [1, 'rgba(10,13,20,0)']]), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.04, 1);
  const glow = new Mesh(
    new PlaneGeometry(46, 26),
    new MeshBasicMaterial({ map: blob([[0, 'rgba(255,122,47,.34)'], [0.4, 'rgba(255,122,47,.12)'], [0.8, 'rgba(255,122,47,.02)'], [1, 'rgba(255,122,47,0)']]), transparent: true, depthWrite: false })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(0, -0.06, 5);
  scene.add(glow, shadow);

  // estado que a página altera (scroll, mouse) e a malha segue com suavização
  const state = { open: reduced ? 1 : 0, sway: 0, px: 0, py: 0 };
  const cur = { rotY: 0, rotX: 0, open: state.open, wall: 0 };
  let target = deck.pos;
  const sp = new Vector3();
  const sq = new Quaternion();
  const ss = new Vector3();
  const sc = new Vector3();
  const side = new Vector3();
  const nrm = new Vector3();
  const view = new Vector3();
  const px = new Vector3();
  const py = new Vector3();
  const pt = new Vector3();
  const pl = new Vector3();
  const pr = new Vector3();
  let vw = 1;
  let vh = 1;
  let api = null;
  const sideQ = new Quaternion();
  const ray = new Raycaster();
  const ndc = new Vector2();

  const size = () => {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    vw = w;
    vh = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // quadro largo: cabem as telas dos dois lados; estreito (celular): só o notebook, as telas aparecem nas bordas
    const halfW = lerp(23, 44, clamp01((camera.aspect - 1.25) / 0.7));
    const d = fitDistance(camera.aspect, VFOV, halfW, 15);
    camera.position.set(0, LOOK[1] + 11, d * 0.97);
    camera.lookAt(LOOK[0], LOOK[1], LOOK[2]);
    camera.updateProjectionMatrix();
    dirty = true;
    draw();
  };
  const ro = new ResizeObserver(size);
  ro.observe(host);

  let raf = 0;
  let last = 0;

  /** Põe tudo na pose atual. Devolve se algo se mexeu (senão nem precisa desenhar). */
  function pose(dt) {
    const before = cur.rotY + cur.rotX + cur.open + cur.wall;
    cur.open = damp(cur.open, state.open, 5, dt);
    const e = easeOutCubic(cur.open);
    cur.rotY = damp(cur.rotY, (1 - e) * -1.1 + state.sway * 0.22 + state.px * 0.1, 6, dt);
    cur.rotX = damp(cur.rotX, state.sway * -0.05 + state.py * 0.05, 6, dt);
    cur.wall = damp(cur.wall, state.sway * 0.05 + state.px * 0.04, 6, dt);
    rig.rotation.set(cur.rotX, cur.rotY, 0);
    rig.scale.setScalar(lerp(0.78, 1, e));
    rig.position.y = lerp(-1.5, 0, e);
    lid.rotation.x = lidAngle(cur.open);
    screen.visible = cur.open > 0.2;
    shadow.scale.setScalar(lerp(0.8, 1, e));
    shadow.material.opacity = lerp(0.5, 1, e);
    wall.rotation.y = cur.wall;
    // a tela do notebook no espaço do mundo: as telas avulsas saem dela e voltam para ela
    rig.updateMatrixWorld(true);
    screen.matrixWorld.decompose(sp, sq, ss);
    sc.copy(SCREEN_CENTER).applyMatrix4(screen.matrixWorld);
    const n = panels.length;
    panels.forEach((p, k) => {
      const off = cardOffset(k, deck.pos, n);
      const q = panelPose(off);
      const t = dock(off);
      const td = dockDepth(off);
      p.op = q.opacity * e;
      p.g.visible = p.op > 0.01 && !panelDocked(off);
      side.set(q.x, q.y, q.z).applyQuaternion(wall.quaternion);
      p.g.position.set(lerp(sc.x, side.x, t), lerp(sc.y, side.y, t), lerp(sc.z, side.z, td));
      sideQ.setFromAxisAngle(UP, q.ry).premultiply(wall.quaternion);
      p.g.quaternion.copy(sq).slerp(sideQ, t);
      p.g.scale.setScalar(lerp(ss.x, q.scale, t));
      // enquanto a tela avulsa se afasta da tela do notebook, uma ponta dela passaria para dentro dela (um corte em diagonal).
      // Mede a distância do canto mais fundo da tela avulsa até o plano da tela do notebook e empurra para a frente só o que falta.
      nrm.set(0, 0, 1).applyQuaternion(sq);
      if (nrm.dot(view.subVectors(sc, camera.position)) > 0) nrm.negate(); // aponta para quem olha
      px.set(15.45, 0, 0).applyQuaternion(p.g.quaternion).multiplyScalar(p.g.scale.x);
      py.set(0, 10.45, 0).applyQuaternion(p.g.quaternion).multiplyScalar(p.g.scale.x);
      const deepest = nrm.dot(view.subVectors(p.g.position, sc)) - Math.abs(nrm.dot(px)) - Math.abs(nrm.dot(py));
      p.g.position.addScaledVector(nrm, Math.max(0, 1.4 - deepest) * (1 - td));
    });
    return Math.abs(before - (cur.rotY + cur.rotX + cur.open + cur.wall)) > 1e-5;
  }

  /** Diz à página onde está o canto da tela do notebook (px no quadro) para o botão de abrir ficar preso nele. */
  function emitView() {
    if (!api?.onView) return;
    camera.updateMatrixWorld();
    const m = screen.matrixWorld;
    pt.copy(BTN_POINT).applyMatrix4(m).project(camera);
    pl.copy(EDGE_L).applyMatrix4(m).project(camera);
    pr.copy(EDGE_R).applyMatrix4(m).project(camera);
    api.onView({ x: (pt.x * 0.5 + 0.5) * vw, y: (-pt.y * 0.5 + 0.5) * vh, width: Math.abs(pr.x - pl.x) * 0.5 * vw, shown: cur.open > 0.9 });
  }

  function draw() {
    renderer.render(scene, camera);
    emitView();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const sliding = Math.abs(deck.pos - target) > 0.0005;
    if (sliding) deck.pos = reduced ? target : damp(deck.pos, target, 3.2, dt);
    else deck.pos = target;
    const moved = pose(dt);
    if (sliding || deck.slid) {
      deck.draw();
      tex.needsUpdate = true;
      deck.slid = sliding;
    }
    if (moved || sliding || dirty) {
      dirty = false;
      draw();
    }
  }

  pose(1);
  size();
  ready = true;

  api = {
    state,
    deck,
    onView: null,
    emitView,
    /** Vai para o site na posição `to` da fila (já resolvida em relação à posição atual). */
    goTo(to) {
      target = to;
      deck.slid = true;
      dirty = true;
    },
    /** O ponteiro está sobre a tela do notebook (`{kind:'screen'}`) ou sobre uma tela avulsa (`{kind:'panel', g}`)? */
    hit(clientX, clientY) {
      if (cur.open < 0.9) return null;
      const r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(screen, false).length) return { kind: 'screen' };
      const faces = panels.filter((p) => p.g.visible && p.op > 0.3).map((p) => p.face);
      const hit = ray.intersectObjects(faces, false)[0];
      return hit ? { kind: 'panel', g: panels.findIndex((p) => p.face === hit.object) } : null;
    },
    start() {
      if (running || reduced) return; // com movimento reduzido só se desenha um quadro, quando algo muda
      running = true;
      last = 0;
      dirty = true;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    /** Um quadro só (movimento reduzido ou ao mudar de site sem o laço rodando). */
    renderOnce() {
      deck.pos = target;
      deck.draw();
      tex.needsUpdate = true;
      pose(1);
      draw();
    },
    destroy() {
      this.stop();
      ro.disconnect();
      renderer.dispose();
      env.dispose();
      pmrem.dispose();
      tex.dispose();
    },
  };
  return api;
}
