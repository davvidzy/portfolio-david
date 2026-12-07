/**
 * Otimiza o macbook.glb da landing /site (de ~8,5 MB e 143 mil triângulos para algo em torno de 1 MB e 20 mil).
 *
 *   node scripts/optimize-macbook.mjs <entrada.glb> [saida.glb]
 *
 * O que faz:
 *  - junta as duas malhas e simplifica com o meshoptimizer (o que o three já traz em examples/jsm/libs);
 *  - separa a tampa do corpo (a tampa vira um nó que gira em volta da dobradiça);
 *  - troca os triângulos da tela por um quadrado limpo com UV 0..1, para o site pôr as telas dos projetos nele;
 *  - mantém só o necessário no material (cor + oclusão/rugosidade/metal), sem tangentes nem normal map.
 * Os nós de saída se chamam Base, Lid (com a dobradiça na origem) e Screen (filho de Lid).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';

const [, , input, output = 'public/site/macbook.glb'] = process.argv;
if (!input) {
  console.error('uso: node scripts/optimize-macbook.mjs <entrada.glb> [saida.glb]');
  process.exit(1);
}

const BASE_TRIS = 9500;
const LID_TRIS = 2800;
const HINGE_Y = 1.0; // acima disso é tampa
// retângulo da tela dentro do atlas de textura (em UV, v de cima para baixo)
const SCREEN_UV = { u0: 8 / 1024, u1: 500 / 1024, v0: 366 / 1024, v1: 684 / 1024 };

/* ------------------------------ leitura do glb ------------------------------ */
const file = readFileSync(input);
const jsonLen = file.readUInt32LE(12);
const gltf = JSON.parse(file.subarray(20, 20 + jsonLen).toString());
const bin = file.subarray(20 + jsonLen + 8);

function read(i) {
  const a = gltf.accessors[i];
  const bv = gltf.bufferViews[a.bufferView];
  const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
  const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType];
  const dv = new DataView(bin.buffer, bin.byteOffset + (bv.byteOffset || 0) + (a.byteOffset || 0));
  const stride = bv.byteStride || n * T.BYTES_PER_ELEMENT;
  const out = new T(a.count * n);
  const get = a.componentType === 5126 ? 'getFloat32' : a.componentType === 5125 ? 'getUint32' : 'getUint16';
  for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = dv[get](k * stride + c * T.BYTES_PER_ELEMENT, true);
  return out;
}
function image(i) {
  const bv = gltf.bufferViews[gltf.images[i].bufferView];
  return Buffer.from(bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength));
}

// junta as malhas (sem os nós de rotação do Sketchfab: eles se cancelam; só a escala 0,01 do nó PROD fica de fora, usamos cm)
const pos = [];
const nrm = [];
const uv = [];
const idx = [];
let vbase = 0;
for (const m of gltf.meshes) {
  const p = m.primitives[0];
  const P = read(p.attributes.POSITION);
  const N = read(p.attributes.NORMAL);
  const U = read(p.attributes.TEXCOORD_0);
  const I = read(p.indices);
  for (const x of P) pos.push(x);
  for (const x of N) nrm.push(x);
  for (const x of U) uv.push(x);
  for (const x of I) idx.push(x + vbase);
  vbase += P.length / 3;
}

/* ------------------------- separa tela, tampa e corpo ------------------------- */
const screenIdx = [];
const lidIdx = [];
const baseIdx = [];
let sMin = [1e9, 1e9, 1e9];
let sMax = [-1e9, -1e9, -1e9];
for (let t = 0; t < idx.length; t += 3) {
  const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
  const cu = (uv[a * 2] + uv[b * 2] + uv[c * 2]) / 3;
  const cv = (uv[a * 2 + 1] + uv[b * 2 + 1] + uv[c * 2 + 1]) / 3;
  const cy = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3;
  const inScreen = cu > SCREEN_UV.u0 && cu < SCREEN_UV.u1 && cv > SCREEN_UV.v0 && cv < SCREEN_UV.v1 && cy > HINGE_Y;
  if (inScreen) {
    screenIdx.push(a, b, c);
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) {
      sMin[k] = Math.min(sMin[k], pos[v * 3 + k]);
      sMax[k] = Math.max(sMax[k], pos[v * 3 + k]);
    }
  } else if (cy > HINGE_Y) lidIdx.push(a, b, c);
  else baseIdx.push(a, b, c);
}
console.log(`triângulos: tela ${screenIdx.length / 3}, tampa ${lidIdx.length / 3}, corpo ${baseIdx.length / 3}`);
console.log('tela (cm):', sMin.map((x) => x.toFixed(2)), sMax.map((x) => x.toFixed(2)));

// dobradiça: no pé da tampa, no meio da espessura
const lidZ = (-11.165 + -10.78) / 2;
const pivot = [0, HINGE_Y, lidZ];

/* ---------------------------- simplifica e compacta ---------------------------- */
await MeshoptSimplifier.ready;
const P32 = new Float32Array(pos);
function simplified(indices, targetTris) {
  const src = new Uint32Array(indices);
  const [out, err] = MeshoptSimplifier.simplify(src, P32, 3, Math.min(src.length, Math.max(3, targetTris * 3)), 0.2, ['LockBorder']);
  console.log(`  ${src.length / 3} -> ${out.length / 3} triângulos (erro ${err.toFixed(4)})`);
  return out;
}
function compact(indices, offset = [0, 0, 0]) {
  const map = new Map();
  const P = [];
  const N = [];
  const U = [];
  const I = [];
  for (const v of indices) {
    let k = map.get(v);
    if (k === undefined) {
      k = map.size;
      map.set(v, k);
      P.push(pos[v * 3] - offset[0], pos[v * 3 + 1] - offset[1], pos[v * 3 + 2] - offset[2]);
      N.push(nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]);
      U.push(uv[v * 2], uv[v * 2 + 1]);
    }
    I.push(k);
  }
  return { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), I: new Uint16Array(I) };
}
console.log('corpo');
const base = compact(simplified(baseIdx, BASE_TRIS));
console.log('tampa');
const lid = compact(simplified(lidIdx, LID_TRIS), pivot);

// a tela: um quadrado um pouco à frente do vidro (z+), UV 0..1 com v para cima
const zs = sMax[2] + 0.004;
const [x0, x1, y0, y1] = [sMin[0], sMax[0], sMin[1], sMax[1]];
const screen = {
  P: new Float32Array([x0, y0, zs, x1, y0, zs, x1, y1, zs, x0, y1, zs].map((v, i) => v - pivot[i % 3])),
  N: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
  U: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
  I: new Uint16Array([0, 1, 2, 0, 2, 3]),
};

/* ------------------------------- escreve o glb ------------------------------- */
const chunks = [];
const views = [];
const accessors = [];
const push = (buf, target) => {
  const pad = (4 - (buf.byteLength % 4)) % 4;
  views.push({ buffer: 0, byteOffset: chunks.reduce((s, c) => s + c.byteLength, 0), byteLength: buf.byteLength, ...(target ? { target } : {}) });
  chunks.push(Buffer.concat([Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength), Buffer.alloc(pad)]));
  return views.length - 1;
};
const minmax = (arr, n) => {
  const mn = Array(n).fill(Infinity);
  const mx = Array(n).fill(-Infinity);
  for (let i = 0; i < arr.length; i++) {
    mn[i % n] = Math.min(mn[i % n], arr[i]);
    mx[i % n] = Math.max(mx[i % n], arr[i]);
  }
  return { min: mn, max: mx };
};
function mesh(g, material) {
  const acc = (data, type, n, ct, target, withRange) => {
    accessors.push({ bufferView: push(data, target), componentType: ct, count: data.length / n, type, ...(withRange ? minmax(data, n) : {}) });
    return accessors.length - 1;
  };
  return {
    primitives: [
      {
        attributes: { POSITION: acc(g.P, 'VEC3', 3, 5126, 34962, true), NORMAL: acc(g.N, 'VEC3', 3, 5126, 34962), TEXCOORD_0: acc(g.U, 'VEC2', 2, 5126, 34962) },
        indices: acc(g.I, 'SCALAR', 1, 5123, 34963),
        material,
      },
    ],
  };
}
const images = [image(gltf.textures[0].source), image(gltf.textures[1].source)].map((b) => ({ view: push(new Uint8Array(b)), mime: 'image/png' }));

const out = {
  asset: { version: '2.0', generator: 'scripts/optimize-macbook.mjs' },
  scene: 0,
  scenes: [{ nodes: [0, 1] }],
  nodes: [
    { name: 'Base', mesh: 0 },
    { name: 'Lid', mesh: 1, translation: pivot, children: [2] },
    { name: 'Screen', mesh: 2 },
  ],
  meshes: [mesh(base, 0), mesh(lid, 0), mesh(screen, 1)],
  materials: [
    { name: 'Aluminio', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 1 } }, occlusionTexture: { index: 1 } },
    { name: 'Tela', pbrMetallicRoughness: { baseColorFactor: [0, 0, 0, 1], metallicFactor: 0, roughnessFactor: 1 } },
  ],
  textures: [{ source: 0, sampler: 0 }, { source: 1, sampler: 0 }],
  samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
  images: images.map((im) => ({ bufferView: im.view, mimeType: im.mime })),
  accessors,
  bufferViews: views,
  buffers: [{ byteLength: chunks.reduce((s, c) => s + c.byteLength, 0) }],
};
const json = Buffer.from(JSON.stringify(out));
const jpad = Buffer.alloc((4 - (json.length % 4)) % 4, 0x20);
const jsonChunk = Buffer.concat([json, jpad]);
const body = Buffer.concat(chunks);
const header = Buffer.alloc(12);
header.write('glTF', 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + body.length, 8);
const jh = Buffer.alloc(8);
jh.writeUInt32LE(jsonChunk.length, 0);
jh.write('JSON', 4);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(body.length, 0);
bh.write('BIN\0', 4);
writeFileSync(output, Buffer.concat([header, jh, jsonChunk, bh, body]));
console.log(`escrito ${output}: ${((12 + 8 + jsonChunk.length + 8 + body.length) / 1024).toFixed(0)} KB`);
