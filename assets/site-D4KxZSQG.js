const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/laptop3d-B6sQGeus.js","assets/three.module-AnCft1T2.js","assets/browser-preview-B6TvegvW.js","assets/common-BcJDryuA.js"])))=>i.map(i=>d[i]);
import{a as e,c as t,d as n,f as r,n as i,o as a,s as o,t as s}from"./common-BcJDryuA.js";import{n as c,t as l}from"./cursor-CVJxZ5lf.js";import{t as u}from"./contact-form-BZE4Iuhq.js";var d=5,f=e=>Math.min(1,Math.max(0,e)),p=(e,t,n)=>e+(t-e)*n;function m(e,t,n){let r=t<=1?1:e/(t-1),i=Math.min(.82,Math.max(.3,n));return{base:t<=1?i:i-(i-.2)*r,amp:.07+.06*r,freq:1.3+1.9*r,ink:.22+.5*r,depth:r}}function h(e,t,n){if(n<=1)return f(e);let r=Math.min(.18,.6/(n-1)),i=1-r*(n-1);return f((e-t*r)/i)}function g(e){let t=.2126*e[0]+.7152*e[1]+.0722*e[2];return t<.35?.62+t/.35*.38:1}function _(e){return 1-(1-f((e-.55)/.4))**3}function v(e,t){return e===`auto`?.2126*t[0]+.7152*t[1]+.0722*t[2]<.35:e}function y(e,t,n){return f(e/Math.max(1,t))*Math.max(0,n)}function b(e,t){let n=(Math.imul(e,1664525)^Math.imul(t,22695477)+12345)>>>0;return n=(n^n>>>15)>>>0,n=Math.imul(n,0x85ebca77)>>>0,n=(n^n>>>13)>>>0,n=Math.imul(n,0xc2b2ae3d)>>>0,n=(n^n>>>16)>>>0,n}function x(e,t){return b(Math.floor(e)+32768,Math.floor(t)+32768)/0xffffffff}function S(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a);return p(p(x(n,r),x(n+1,r),o),p(x(n,r+1),x(n+1,r+1),o),s)}function C(e,t){let n=0,r=.5;for(let i=0;i<5;i++){n+=r*S(e,t);let i=(.8*e-.6*t)*2.03+11.7,a=(.6*e+.8*t)*2.03+11.7;e=i,t=a,r*=.5}return n}function w(e,t,n){let r=m(e,n.n,n.horizon),i=.25+r.depth,a=(t+n.shift[0]*i)*n.aspect,o=C(a*r.freq+n.seed*1.37+e*7.31,e*3.7+n.seed*.71),s=1-Math.abs(2*S(a*r.freq*2.3+e*5.1+n.seed,e+n.seed*.3)-1);return r.base+r.amp*((o-.5)*2+(s-.5)*.35)-n.shift[1]*i-(n.drop??0)*(1-r.depth)}function T(e,t,n){let r=f(t/e.duration),i=e.dir>0?-.12+1.3*r:1.12-1.3*r,a=f(Math.min(r/.08,(1-r)/.08,1)),o=m(e.layer,n.n,n.horizon),s=o.base+o.amp,c=[];for(let r=0;r<e.count;r++){let a=Math.ceil(r/2),o=r===0?0:r%2?1:-1,l=x(r*3.1+e.seed*7.7,e.seed*1.3+r),u=i-e.dir*a*(.028+.008*l),d=w(e.layer,u,n),f=.005*Math.sin(t*1.6+r*1.9),p=Math.max(d+.07,.5*(s+d)+.08)+o*a*.018+f,m=(.15+.4*(.5+.5*Math.sin(t*.8+r*2.3)))*Math.sin(t*(8+2*l)+r*1.3);c.push({x:u,y:p,size:.011+.004*l,flap:m})}return{alpha:a,birds:c}}function E(e,t,n,r){return t+(e-t)*Math.exp(-n*r)}function D(e,t,n,r){let i=t=>3*(1-t)*(1-t)*t*e+3*(1-t)*t*t*n+t*t*t,a=e=>3*(1-e)*(1-e)*e*t+3*(1-e)*e*e*r+e*e*e;return e=>{if(e<=0)return 0;if(e>=1)return 1;let t=0,n=1,r=e;for(let a=0;a<40;a++)r=(t+n)/2,i(r)<e?t=r:n=r;return a(r)}}var O=D(.7,0,.2,1);function k(e){let t=e.trim(),n=t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(n){let e=n[1].length===3?n[1].split(``).map(e=>e+e).join(``):n[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)}return/^transparent$/i.test(t)?null:(n=t.match(/^rgba?\(\s*([\d.]+)\s*,?\s*([\d.]+)\s*,?\s*([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)/i),n?n[4]!==void 0&&Number(n[4])===0?null:[n[1]/255,n[2]/255,n[3]/255]:null)}function A(e){let t=k(e);if(t)return t;if(/^transparent$/i.test(e.trim())||/^rgba?\([^)]*[,/]\s*0\s*\)$/i.test(e.trim()))return null;try{let t=document.createElement(`canvas`);t.width=t.height=1;let n=t.getContext(`2d`);if(!n)return null;n.fillStyle=`#000`,n.fillStyle=e,n.fillRect(0,0,1,1);let r=n.getImageData(0,0,1,1).data;return r[3]===0?null:[r[0]/255,r[1]/255,r[2]/255]}catch{return null}}function j(e,t){for(let n=e;n;n=n.parentElement){let e=A(getComputedStyle(n)[t]);if(e)return e;if(t===`color`)break}return t===`color`?[.1,.1,.1]:[1,1,1]}var M=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,N=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform float uMist;
uniform float uDrift;
uniform float uGrain;
uniform int uLayers;
uniform vec4 uLayer[5];
uniform float uPaint[5];
uniform float uPaintAll;
uniform vec2 uShift;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uSunColor;
uniform vec4 uSun;
uniform float uInkScale;
uniform float uClouds;
uniform float uGlow;
uniform float uHorizonY;
uniform int uBirdCount;
uniform vec4 uBird[8];
uniform float uBirdAlpha;
uniform float uBirdDir;
uniform int uBirdLayer;
uniform float uMoon;
uniform float uSunGrow;
uniform float uDrop;

uint hashU(uvec2 p) {
  uint n = p.x * 1664525u ^ (p.y * 22695477u + 12345u);
  n ^= n >> 15u; n *= 2246822519u;
  n ^= n >> 13u; n *= 3266489917u;
  n ^= n >> 16u;
  return n;
}
float hash2(vec2 p) {
  ivec2 ip = ivec2(floor(p)) + 32768;
  return float(hashU(uvec2(ip))) / 4294967295.0;
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v / 0.875 * 0.96875;
}

float birdInk(vec2 uv, float aspect) {
  float ink = 0.0;
  for (int b = 0; b < 8; b++) {
    if (b >= uBirdCount) break;
    vec4 B = uBird[b];
    vec2 q = (uv - B.xy) * vec2(aspect, 1.0) / B.z;
    if (abs(q.x) > 1.25 || abs(q.y) > 1.25) continue;
    q.x *= uBirdDir;
    float ax = abs(q.x);
    float wingY = B.w * ax - 0.28 * ax * ax + 0.06;
    float thick = 0.11 * (1.0 - ax) + 0.03;
    float wing = (1.0 - smoothstep(thick, thick + 0.05, abs(q.y - wingY))) * (1.0 - smoothstep(0.95, 1.05, ax));
    float body = 1.0 - smoothstep(0.08, 0.13, length(vec2(q.x * 0.8 - 0.05, q.y * 1.4)));
    ink = max(ink, max(wing, body));
  }
  return ink * uBirdAlpha;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;
  vec3 col = uPaper;

  col = mix(col, uInk, 0.05 * smoothstep(0.45, 1.0, uv.y) * uInkScale);
  vec2 sc = uSun.xy + uShift * 0.1 - vec2(0.0, uDrop * 2.2);
  float bloom = smoothstep(0.0, 0.2, uSunGrow);
  if (uSun.w > 0.5 && uGlow > 0.0) {
    float ds = length((uv - sc) * vec2(aspect, 1.0));
    float halo = exp(-pow(ds / (uSun.z * 3.2), 2.0));
    float haze = exp(-pow((uv.y + uDrop - uHorizonY) / 0.12, 2.0));
    col = mix(col, uSunColor, uGlow * (mix(0.22, 0.12, uMoon) * halo + mix(0.06, 0.02, uMoon) * haze) * bloom);
  }
  vec3 skyBack = col;
  if (uSun.w > 0.5) {
    vec2 dv = (uv - sc) * vec2(aspect, 1.0);
    float d = length(dv);
    float R = uSun.z * mix(0.15, 1.0, uSunGrow);
    if (d < R * 1.2) {
      vec2 dir = dv / max(d, 1e-5);
      float wob = (fbm3(dir * 1.6 + uSeed * 0.37) - 0.5) * mix(0.07, 0.025, uMoon) + (vnoise(dir * 11.0 + uSeed) - 0.5) * mix(0.03, 0.01, uMoon);
      float r = R * (1.0 + wob);
      float disc = 1.0 - smoothstep(r - R * 0.03, r + R * 0.02, d);
      vec2 lq = dv / R;
      float gran = fbm3(lq * 7.0 + uSeed * 1.3) - 0.5;
      float pool = smoothstep(0.6, 1.0, d / r);
      float wash = clamp(dot(lq, vec2(-0.6, 0.8)) * 0.5 + 0.5, 0.0, 1.0);
      float dens = 0.78 + 0.16 * pool - 0.12 * wash + 0.16 * gran;
      vec3 pig = uSunColor * (1.0 - 0.14 * pool * pool);
      if (uMoon > 0.5) {
        dens = 0.86 - 0.16 * smoothstep(0.45, 0.72, fbm3(lq * 1.9 + 3.0 + uSeed * 0.2)) + 0.06 * gran;
        pig = uSunColor;
      }
      col = mix(col, pig, clamp(disc * dens, 0.0, 1.0) * bloom);
    }
    if (uClouds > 0.0 && d < uSun.z * 3.2) {
      vec2 mq = dv / uSun.z;
      float streak = fbm3(vec2(mq.x * 0.55 + uTime * uDrift * 0.6 + uSeed * 0.7, mq.y * 2.6 + uSeed));
      float strip = exp(-pow((mq.y + 0.42) / 0.32, 2.0));
      float wisp = smoothstep(0.42, 0.72, streak) * strip * smoothstep(3.2, 1.4, length(mq)) * smoothstep(0.0, 0.5, uClouds);
      col = mix(col, uPaper, wisp * 0.8 * bloom);
    }
  }
  if (uClouds > 0.0) {
    vec2 cq = vec2(uv.x * aspect * 0.8 + uTime * uDrift * 0.15 + uSeed * 0.53, (uv.y + uDrop) * 11.0);
    float streak = smoothstep(0.5, 0.8, fbm3(cq));
    float inSky = smoothstep(uHorizonY - 0.02, uHorizonY + 0.2, uv.y + uDrop) * (1.0 - smoothstep(0.92, 1.0, uv.y));
    col = mix(col, uInk, uClouds * 0.26 * streak * inSky * uInkScale * smoothstep(0.0, 0.4, uPaintAll));
  }

  for (int i = 0; i < 5; i++) {
    if (i >= uLayers) break;
    vec4 L = uLayer[i];
    float fi = float(i);
    float depth = uLayers > 1 ? fi / float(uLayers - 1) : 1.0;
    vec2 p = uv + uShift * (0.25 + depth) + vec2(0.0, uDrop * (1.0 - depth));
    float x = p.x * aspect;
    float n = fbm(vec2(x * L.z + uSeed * 1.37 + fi * 7.31, fi * 3.7 + uSeed * 0.71));
    float ridged = 1.0 - abs(2.0 * vnoise(vec2(x * L.z * 2.3 + fi * 5.1 + uSeed, fi + uSeed * 0.3)) - 1.0);
    float h = L.x + L.y * ((n - 0.5) * 2.0 + (ridged - 0.5) * 0.35);

    float bleed = 0.0025 + 0.004 * vnoise(vec2(x * 40.0, fi * 9.0));
    float below = smoothstep(h + bleed, h - bleed, p.y);
    if (below > 0.0) {
    if (i == 0) col = mix(col, skyBack, below);
    float fall = clamp((h - p.y) / (0.12 + 0.08 * depth), 0.0, 1.0);
    float tex = fbm3(vec2(x * 18.0, p.y * 22.0) + fi * 4.0 + uSeed);
    float dens = L.w * uInkScale * (1.0 - uMist * 0.95 * fall) * (0.82 + 0.36 * tex);
    float fog = smoothstep(0.42, 0.78, fbm3(vec2(x * 1.6 + uTime * uDrift * (0.4 + depth), p.y * 5.0 + fi * 2.0)));
    dens *= 1.0 - uMist * fog * fall * 0.9;

    float under = h - p.y;
    if (under < 0.03) {
      float crest = 1.0 - smoothstep(0.0, 0.004 + 0.01 * depth, under);
      float press = smoothstep(0.25, 0.7, vnoise(vec2(x * 9.0 + fi * 13.0, fi * 2.0 + uSeed)));
      dens += crest * crest * press * 0.45 * L.w * uInkScale;
    }

    float edge = mix(-0.2, 1.2, uPaint[i]) + (fbm3(vec2(p.y * 14.0, fi * 3.0 + uSeed)) - 0.5) * 0.18;
    float painted = 1.0 - smoothstep(edge - 0.035, edge + 0.035, uv.x);
    col = mix(col, uInk, clamp(below * dens * painted, 0.0, 1.0));
    }
    if (i == uBirdLayer && uBirdCount > 0) col = mix(col, uInk, birdInk(uv, aspect) * 0.8 * uInkScale);
  }

  col += (hash2(uv * uResolution * 0.5) - 0.5) * uGrain * 0.1;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,P=`uResolution.uTime.uSeed.uMist.uDrift.uGrain.uLayers.uLayer.uPaint.uPaintAll.uShift.uPaper.uInk.uSunColor.uSun.uInkScale.uClouds.uGlow.uHorizonY.uBirdCount.uBird.uBirdAlpha.uBirdDir.uBirdLayer.uMoon.uSunGrow.uDrop`.split(`.`);function F(e){try{let t=e.getExtension(`WEBGL_debug_renderer_info`),n=String(t&&e.getParameter(t.UNMASKED_RENDERER_WEBGL)||``);return/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)}catch{return!1}}var I=class{constructor(e,t){this.canvas=e,this.onRestore=t,this.gl=null,this.program=null,this.loc=new Map,this.lost=!1,this.soft=!1,this.handleLost=e=>{e.preventDefault(),this.lost=!0,this.ok=!1},this.handleRestored=()=>{this.lost=!1,this.ok=this.init(),this.ok&&this.onRestore()},e.addEventListener(`webglcontextlost`,this.handleLost),e.addEventListener(`webglcontextrestored`,this.handleRestored),this.ok=this.init()}init(){let e=this.canvas.getContext(`webgl2`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!e||e.isContextLost())return!1;this.soft=F(e);let t=(t,n)=>{let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(console.error(`[ink-ridges] shader`,e.getShaderInfoLog(r)),null)},n=t(e.VERTEX_SHADER,M),r=t(e.FRAGMENT_SHADER,N);if(!n||!r)return!1;let i=e.createProgram();if(e.attachShader(i,n),e.attachShader(i,r),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return console.error(`[ink-ridges] link`,e.getProgramInfoLog(i)),!1;e.useProgram(i),e.bindVertexArray(e.createVertexArray()),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let a=e.getAttribLocation(i,`aPos`);e.enableVertexAttribArray(a),e.vertexAttribPointer(a,2,e.FLOAT,!1,0,0),this.loc.clear();for(let t of P)this.loc.set(t,e.getUniformLocation(i,t));return this.gl=e,this.program=i,!0}resize(e,t){(this.canvas.width!==e||this.canvas.height!==t)&&(this.canvas.width=e,this.canvas.height=t)}draw(e){let t=this.gl;if(!t||!this.program||!this.ok||this.lost)return;let n=this.canvas.width,r=this.canvas.height;t.viewport(0,0,n,r);let i=e=>this.loc.get(e);t.uniform2f(i(`uResolution`),n,r),t.uniform1f(i(`uTime`),e.time),t.uniform1f(i(`uSeed`),e.seed),t.uniform1f(i(`uMist`),e.mist),t.uniform1f(i(`uDrift`),e.drift),t.uniform1f(i(`uGrain`),e.grain),t.uniform1i(i(`uLayers`),e.layers.length);let a=new Float32Array(20),o=new Float32Array(d);e.layers.forEach((t,n)=>{a.set([t.base,t.amp,t.freq,t.ink],n*4),o[n]=e.paint[n]??1}),t.uniform4fv(i(`uLayer`),a),t.uniform1fv(i(`uPaint`),o),t.uniform1f(i(`uPaintAll`),e.paintAll),t.uniform2f(i(`uShift`),e.shift[0],e.shift[1]),t.uniform3f(i(`uPaper`),...e.paper),t.uniform3f(i(`uInk`),...e.ink),t.uniform3f(i(`uSunColor`),...e.sunColor),t.uniform4f(i(`uSun`),...e.sun),t.uniform1f(i(`uInkScale`),e.inkScale),t.uniform1f(i(`uClouds`),e.clouds),t.uniform1f(i(`uGlow`),e.glow),t.uniform1f(i(`uHorizonY`),e.horizonY);let s=new Float32Array(32);e.birds.slice(0,8).forEach((e,t)=>s.set([e.x,e.y,e.size,e.flap],t*4)),t.uniform1i(i(`uBirdCount`),Math.min(8,e.birds.length)),t.uniform4fv(i(`uBird`),s),t.uniform1f(i(`uBirdAlpha`),e.birdAlpha),t.uniform1f(i(`uBirdDir`),e.birdDir),t.uniform1i(i(`uBirdLayer`),e.birdLayer),t.uniform1f(i(`uMoon`),+!!e.moon),t.uniform1f(i(`uSunGrow`),e.sunGrow),t.uniform1f(i(`uDrop`),e.drop),t.drawArrays(t.TRIANGLE_STRIP,0,4)}dispose(){this.canvas.removeEventListener(`webglcontextlost`,this.handleLost),this.canvas.removeEventListener(`webglcontextrestored`,this.handleRestored),this.gl&&this.program&&!this.lost&&this.gl.deleteProgram(this.program),this.gl=null,this.program=null}},L=`(prefers-reduced-motion: reduce)`,R={layers:4,seed:7,horizon:.62,mist:.6,drift:.05,parallax:.03,paintIn:2400,sun:!0,sunPosition:[.78,.74],sunSize:.07,sunColor:`#b5402a`,moon:`auto`,scrollDepth:.35,inkColor:void 0,grain:.3,clouds:.35,glow:.45,birds:5,birdsEvery:14,dprCap:1.5,fps:60,maxPixels:24e5,startOnVisible:!1};function z(e,t,n={}){let r={...R,...n},i=matchMedia(L),a=0,o=0,s=0,c=!r.startOnVisible,l=!r.startOnVisible,u=performance.now(),p={x:0,y:0,tx:0,ty:0},b=null,x=1/0,S,C=(e,t)=>{if(r.birds<=0||i.matches){x=1/0;return}let n=Math.max(1,r.birdsEvery)*1e3;x=e+(t?Math.min(n,Math.max(0,r.paintIn)+1500):n*(.6+.8*Math.random()))};C(u,!0);let w=[1,1,1],D=[.1,.1,.1],k=[.1,.1,.1],M=!1,N=()=>{w=j(e,`backgroundColor`),D=r.inkColor&&A(r.inkColor)||j(e,`color`),M=v(r.moon,w),k=!M&&r.sunColor&&A(r.sunColor)||D},P=()=>{a||=requestAnimationFrame(z)},F=new I(t,P);if(!F.ok)return F.dispose(),{ok:!1,destroy(){}};F.soft&&Object.assign(r,{paintIn:0,drift:0,scrollDepth:0,parallax:0,birds:0,maxPixels:Math.min(r.maxPixels,12e4)}),N();function z(n){a=0;let l=i.matches;if(r.fps<60&&o&&n-o<1e3/r.fps-2&&n-u>r.paintIn){a=requestAnimationFrame(z);return}let v=o?Math.min(.05,(n-o)/1e3):0;o=n;let A=l||r.paintIn<=0?1:f((n-u)/r.paintIn);l?p.x=p.y=p.tx=p.ty=0:(s+=v,p.x=E(p.x,p.tx,6,v),p.y=E(p.y,p.ty,6,v));let j=Math.max(1,Math.min(d,Math.round(r.layers))),N=Array.from({length:j},(e,t)=>m(t,j,r.horizon)),I=t.width/Math.max(1,t.height),L=l||r.scrollDepth<=0?0:y(-e.getBoundingClientRect().top,e.clientHeight,r.scrollDepth),R={n:j,horizon:r.horizon,seed:r.seed,aspect:I,shift:[p.x,p.y],drop:L};!b&&!l&&c&&A>=1&&r.birds>0&&n>=x&&(b={start:n,duration:9+Math.random()*3,dir:Math.random()<.5?1:-1,count:Math.min(8,Math.round(r.birds)),layer:+(j>=3),seed:Math.floor(Math.random()*1e3)});let B={alpha:0,birds:[]};if(b){let e=(n-b.start)/1e3;e>=b.duration||l||r.birds<=0?(b=null,C(n,!1)):B=T(b,e,R)}F.draw({time:s,seed:r.seed,mist:f(r.mist),drift:l?0:Math.max(0,r.drift),grain:r.grain,layers:N,paint:N.map((e,t)=>O(h(A,t,j))),paintAll:A,shift:[p.x,p.y],paper:w,ink:D,sunColor:k,sun:[r.sunPosition[0],r.sunPosition[1],r.sunSize,+!!r.sun],inkScale:g(w),clouds:f(r.clouds),glow:f(r.glow),horizonY:m(0,j,r.horizon).base,birds:B.birds,birdAlpha:B.alpha,birdDir:b?.dir??1,birdLayer:b?b.layer:-1,moon:M,sunGrow:_(A),drop:L});let V=Math.abs(p.x-p.tx)>1e-4||Math.abs(p.y-p.ty)>1e-4,H=A<1||r.drift>0||V||!!b;clearTimeout(S),!l&&c&&!document.hidden&&H?a=requestAnimationFrame(z):(o=0,!l&&c&&!document.hidden&&Number.isFinite(x)&&(S=setTimeout(P,Math.max(0,x-performance.now())+16)))}let B=new ResizeObserver(([e])=>{let t=e?.contentRect;if(!t)return;let n=Math.min(window.devicePixelRatio||1,r.dprCap,Math.sqrt(r.maxPixels/Math.max(1,t.width*t.height)));F.resize(Math.max(1,Math.round(t.width*n)),Math.max(1,Math.round(t.height*n))),P()});B.observe(e);let V=new IntersectionObserver(([e])=>{c=!!e?.isIntersecting,c&&!l&&(l=!0,u=performance.now(),C(u,!0)),c&&P()});V.observe(e);let H=t=>{if(i.matches||r.parallax<=0||t.pointerType===`touch`)return;let n=e.getBoundingClientRect();p.tx=((t.clientX-n.left)/n.width-.5)*r.parallax,p.ty=-((t.clientY-n.top)/n.height-.5)*r.parallax,P()},U=()=>{p.tx=0,p.ty=0,P()};e.addEventListener(`pointermove`,H),e.addEventListener(`pointerleave`,U);let W=()=>{c&&r.scrollDepth>0&&!i.matches&&P()};addEventListener(`scroll`,W,{passive:!0});let G=()=>P();document.addEventListener(`visibilitychange`,G),i.addEventListener(`change`,G);let K=new MutationObserver(()=>{N(),P()});return K.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`,`data-theme`,`style`]}),P(),{ok:!0,destroy(){a&&cancelAnimationFrame(a),a=0,clearTimeout(S),B.disconnect(),V.disconnect(),K.disconnect(),e.removeEventListener(`pointermove`,H),e.removeEventListener(`pointerleave`,U),removeEventListener(`scroll`,W),document.removeEventListener(`visibilitychange`,G),i.removeEventListener(`change`,G),F.dispose()}}}var B=e=>Math.min(1,Math.max(0,e)),V=(e,t,n)=>e+(t-e)*n,H=e=>1-(1-B(e))**3,U=(e,t,n)=>{let r=B((n-e)/(t-e));return r*r*(3-2*r)};function W(e,t,n){let r=((t-e)%n+n)%n;return r>n/2&&(r-=n),r}function G(e,t,n){return((e-t+n/2)%n+n)%n-n/2}var K=.74;function ee(e){let t=Math.abs(e),n=e<0?-1:1,r=Math.min(t,1),i=Math.max(0,t-1);return{x:n*(r*27+i*24),scale:V(1,K,U(0,1,r))-.04*i,opacity:(1-U(2.05,2.45,t))*V(1,.6,B(i))}}var te=e=>Math.abs(e)<.004;function ne(e,t,n,r){let i=Math.tan(t*Math.PI/360);return Math.max(r/i,n/(i*Math.max(.1,e)))}function q(e,t=-.3){return V(Math.PI/2-.015,t,U(.12,.95,e))}var J=(e,t,n,r)=>t+(e-t)*Math.exp(-n*r),Y=({slug:e,title:t,description:n,type:r,href:i,tools:a,alt:o})=>{let s=`/site/covers/${e}.webp`;return{id:`site-${e}`,slug:e,title:t,year:`2026`,category:`websites`,tags:[`Product Design`,`Web Development`],tone:`teal`,size:`wide`,media:{type:`image`,src:s},description:n,page:{content:[{type:`media`,items:[{src:s,ratio:`16:9`}]}],layout:`masonry`,client:t,type:r,link:{href:i,label:`Ver projeto`},tools:a,cover:{src:s,alt:o}}}},X=[Y({slug:`imperio-joias`,title:`Império Joias`,description:`Site para quem quer vender ouro e joias: a avaliação é explicada e o contato vai direto para um avaliador.`,type:`Website institucional`,href:`https://imperiojoias.framer.website/`,tools:[`Framer`],alt:`Capa do site Império Joias`}),Y({slug:`neuraldesk`,title:`NeuralDesk`,description:`Landing page de um produto de IA para equipes, com a oferta, o plano e o teste grátis em destaque.`,type:`Landing page`,href:`https://neuraldesk.framer.ai/`,tools:[`Framer`],alt:`Capa da landing page NeuralDesk`}),Y({slug:`titular`,title:`Titular`,description:`Loja virtual de camisas de futebol: clubes, seleções e retrô, com medida em centímetros e prazo calculado pelo CEP.`,type:`Loja online`,href:`https://titular-ecommerce.vercel.app/`,tools:[`Shopify`,`Liquid`],alt:`Capa da loja online Titular`}),Y({slug:`mente-em-paz`,title:`Mente em Paz`,description:`Página de vendas de áudios guiados para desacelerar os pensamentos e relaxar antes de dormir.`,type:`Landing page de vendas`,href:`https://menteempaz.com.br/`,tools:[`React`,`TypeScript`,`Tailwind CSS`],alt:`Capa da página de vendas Mente em Paz`})],re=[{slug:`gisele`,name:`Gisele Anchieta`},{slug:`titular`,name:`Titular`},{slug:`mente-em-paz`,name:`Mente em Paz`},{slug:`veio-marmoraria`,name:`Veio Marmoraria`},{slug:`cota-arquitetura`,name:`Cota Arquitetura`,description:`Site institucional para escritório de arquitetura, com os projetos em destaque e contato direto.`},{slug:`neuraldesk`,name:`NeuralDesk`},{slug:`forge-academy`,name:`Forge Academy`,description:`Landing page para uma escola, feita no Framer.`},{slug:`imperio-joias`,name:`Império Joias`}],Z=(e=>re.flatMap(({slug:t,name:n,description:r})=>{let i=[...e,...X].find(e=>e.slug===t&&e.category===`websites`&&e.media?.src);if(!i)return[];let a={...i.page,client:n,...r&&{lead:r}};return[{...i,page:a,description:r??i.description,cover:`/site/covers/${t}.webp`,name:n,url:i.page?.link?.href??null}]}))(c),Q=()=>matchMedia(o.reduce).matches;function ie(n){let i=e(`#hero`),a=e(`#s-vis`),s=e(`#s-ink`);if(!i||!a||!s)return;let c=matchMedia(o.mobile).matches;z(a,s,{seed:7,layers:c?3:4,horizon:.58,sunColor:`#FF7A2F`,sunPosition:[.82,.74],sunSize:.075,paintIn:2600,birds:0,fps:30,dprCap:c?1.25:1.5,startOnVisible:c});let l=n.revealed();t.add(o.motion,()=>{l||n.started.then(()=>r.from(`[data-s-in]`,{y:24,opacity:0,duration:1,stagger:.1,ease:`power4.out`}))}),t.add(`${o.motion} and ${o.desktop}`,()=>{l||n.started.then(()=>{r.timeline({defaults:{ease:`power4.out`}}).from(`.s-name`,{yPercent:35,opacity:0,duration:1.6}).from(`.s-photo img`,{y:80,opacity:0,duration:1.6},.1)});let e={trigger:`.s-hero`,start:`top top`,end:`bottom top`,scrub:!0};r.to(`.s-name`,{yPercent:22,ease:`none`,scrollTrigger:e}),r.to(`.s-photo img`,{yPercent:-5,scale:1.06,ease:`none`,scrollTrigger:e}),r.to(`.s-hero-in`,{opacity:0,y:-30,ease:`none`,scrollTrigger:{...e,start:`8% top`,end:`55% top`}});let t=r.quickTo(`.s-photo`,`x`,{duration:1.2,ease:`power3`}),i=e=>t((e.clientX/innerWidth-.5)*-24);return addEventListener(`pointermove`,i,{passive:!0}),()=>removeEventListener(`pointermove`,i)}),t.add(`${o.motion} and ${o.mobile}`,()=>{let e={trigger:`#s-vis`,start:`top 88%`,end:`top 28%`,scrub:!0};r.fromTo(`.s-photo img`,{y:90},{y:0,ease:`none`,scrollTrigger:e}),r.fromTo(`.s-name`,{y:0,yPercent:30,opacity:0},{yPercent:0,opacity:.06,ease:`none`,scrollTrigger:e})})}function ae(){let e=new IntersectionObserver(e=>e.forEach(e=>e.target.classList.toggle(`is-in`,e.isIntersecting)),{rootMargin:`80px 0px`});a(`.s-sec, .site-footer`).forEach(t=>e.observe(t))}function oe(){let a=e(`#s-stage`);if(!a||!Z.length)return;let s=Z.length,c=e(`#s-pname`),u=e(`#s-open`),d=e(`#s-fallback`),f=0,p=0,m=null,h,g=!1,_=e=>{c.textContent=e.name},v=(e,t)=>{t||Q()?_(e):(r.killTweensOf(c),r.timeline().to(c,{filter:`blur(14px)`,opacity:0,y:-6,duration:.35,ease:`power2.in`}).add(()=>_(e)).fromTo(c,{y:6},{filter:`blur(0px)`,opacity:1,y:0,duration:.7,ease:`power2.out`,clearProps:`filter,transform`}))},y=()=>{a.classList.contains(`no-3d`)&&(d.src=Z[f].cover,d.alt=Z[f].name)},b=e=>{let t=Z[f];v(t,e),u.href=`/site/projetos/${t.slug}`,u.dataset.preview=t.slug,u.setAttribute(`aria-label`,`Ver o projeto ${t.name}`),y()},x=()=>{clearInterval(h),g&&!Q()&&(h=setInterval(()=>S(f+1),6500))},S=e=>{let t=(e%s+s)%s;t!==f&&(p+=W(f,t,s),f=t,m&&(m.goTo(p),Q()&&m.renderOnce()),b())};e(`#s-prev`).addEventListener(`click`,()=>{S(f-1),x()}),e(`#s-next`).addEventListener(`click`,()=>{S(f+1),x()}),b(!0);let C=()=>{g?m?.start():m?.stop(),x()},w=!1,T=async()=>{if(!w){w=!0;try{let{createLaptop:t}=await i(async()=>{let{createLaptop:e}=await import(`./laptop3d-B6sQGeus.js`);return{createLaptop:e}},__vite__mapDeps([0,1]));m=await t(a,e(`#s-gl`),{urls:Z.map(e=>e.cover),modelUrl:`/site/macbook.glb`,texWidth:innerWidth<700?896:1152,reduced:Q()}),a.classList.add(`is-3d`),E(),C(),Q()&&m.renderOnce()}catch(e){console.warn(`notebook 3D indisponível, usando a imagem`,e),a.classList.add(`no-3d`),y()}}};new IntersectionObserver(([e])=>{g=e.isIntersecting,g&&T(),C()},{rootMargin:`300px 0px`}).observe(e(`.s-work`));function E(){m.onView=({x:e,y:t,width:n,shown:r})=>{u.style.setProperty(`--bx`,`${e.toFixed(1)}px`),u.style.setProperty(`--by`,`${t.toFixed(1)}px`),u.style.setProperty(`--bd`,`${Math.min(60,Math.max(36,n*.13)).toFixed(1)}px`),u.classList.toggle(`is-placed`,r)},m.emitView(),a.addEventListener(`pointerenter`,()=>Z[f].url&&i(()=>import(`./browser-preview-B6TvegvW.js`).then(e=>e.warm(Z[f].url)),__vite__mapDeps([2,3])),{once:!0}),t.add(o.motion,()=>{m.state.open=0;let e=n.create({trigger:a,start:`top 96%`,end:`top 40%`,onUpdate:e=>m.state.open=e.progress}),t=n.create({trigger:a,start:`top bottom`,end:`bottom top`,onUpdate:e=>m.state.sway=e.progress*2-1});return m.state.open=e.progress,m.state.sway=t.progress*2-1,()=>{e.kill(),t.kill(),m.state.open=1,m.state.sway=0}}),t.add(`${o.motion} and (hover: hover)`,()=>{let e=e=>{m.state.px=(e.clientX/innerWidth-.5)*2,m.state.py=(e.clientY/innerHeight-.5)*2};return addEventListener(`pointermove`,e,{passive:!0}),()=>removeEventListener(`pointermove`,e)}),a.addEventListener(`click`,e=>{if(e.target.closest(`.s-arrow, .s-open`))return;let t=m.hit(e.clientX,e.clientY);t?.kind===`screen`?u.click():t?.kind===`panel`&&(S(t.g),x())}),t.add(`${o.motion} and (hover: hover)`,()=>{let e=l(),t=null,n=n=>{let r=m.hit(n.clientX,n.clientY)?.kind??null;if(r!==t){let i=t===`screen`;t=r,a.classList.toggle(`is-hit`,!!r),r===`screen`?e.show(n):i&&e.hide()}e.move(n)},r=()=>{t=null,a.classList.remove(`is-hit`),e.hide()};return a.addEventListener(`pointermove`,n),a.addEventListener(`pointerleave`,r),()=>{a.removeEventListener(`pointermove`,n),a.removeEventListener(`pointerleave`,r),e.destroy()}})}}function se(){let e=new Map(Z.map(e=>[e.slug,e]));document.addEventListener(`click`,t=>{let n=t.target.closest(`[data-preview]`);if(!n||t.metaKey||t.ctrlKey||t.shiftKey||t.button)return;let r=e.get(n.dataset.preview);r?.url&&(t.preventDefault(),i(()=>import(`./browser-preview-B6TvegvW.js`).then(e=>e.openPreview(r,n)),__vite__mapDeps([2,3])))},!0)}function ce(){let t=e(`#sv-tabs`);if(!t)return;let n=a(`.sv-tab`,t),r=a(`.sv-panel`),i=a(`.sv-card`),o=()=>decodeURIComponent(location.hash.slice(1)),s=(e,t)=>{let a=Math.max(0,n.findIndex(t=>t.dataset.id===e));n.forEach((e,t)=>{e.setAttribute(`aria-selected`,String(t===a)),e.tabIndex=t===a?0:-1}),r.forEach((e,t)=>e.hidden=t!==a),i.forEach((e,t)=>{e.toggleAttribute(`data-active`,t===a),e.setAttribute(`aria-hidden`,String(t!==a)),e.tabIndex=t===a?0:-1}),t&&history.replaceState(null,``,`#${n[a].dataset.id}`)};s(o()),n.forEach(e=>e.addEventListener(`click`,()=>s(e.dataset.id,!0))),addEventListener(`hashchange`,()=>s(o())),t.addEventListener(`keydown`,e=>{let t=n.findIndex(e=>e.getAttribute(`aria-selected`)===`true`),r={ArrowDown:t+1,ArrowRight:t+1,ArrowUp:t-1,ArrowLeft:t-1,Home:0,End:n.length-1}[e.key];if(r===void 0)return;e.preventDefault();let i=(r+n.length)%n.length;s(n[i].dataset.id,!0),n[i].focus()})}function $(){let t=e(`#hdr`),n=a(`.s-round`);if(!t||!n.length)return;let r=!1,i=()=>{r=!1;let e=t.getBoundingClientRect().height/2,i=n.some(t=>{let n=t.getBoundingClientRect();return n.top<=e&&n.bottom>=e});t.classList.toggle(`is-inverse`,i)},o=()=>{r||(r=!0,requestAnimationFrame(i))};addEventListener(`scroll`,o,{passive:!0}),addEventListener(`resize`,o),i()}function le(){let n=e(`#s-big`);n&&(n.innerHTML=n.textContent.trim().split(/\s+/).map(e=>`<span class="w">${e} </span>`).join(``),t.add(o.motion,()=>{let e=r.fromTo(a(`.w`,n),{opacity:.16},{opacity:1,ease:`none`,stagger:.12,scrollTrigger:{trigger:n,start:`top 82%`,end:`bottom 48%`,scrub:!0}});return()=>{e.scrollTrigger?.kill(),e.kill(),r.set(a(`.w`,n),{clearProps:`opacity`})}}))}function ue(){let i=e(`#s-eco-steps`);if(!i)return;let s=a(`.s-step`,i);t.add(o.motion,()=>{i.classList.add(`s-armed`);let e=r.fromTo(`#s-fill`,{scaleY:0},{scaleY:1,ease:`none`,scrollTrigger:{trigger:i,start:`top 60%`,end:`bottom-=120 60%`,scrub:!0}}),t=s.map(e=>n.create({trigger:e,start:`top 62%`,toggleClass:{targets:e,className:`is-on`}}));return()=>{i.classList.remove(`s-armed`),e.scrollTrigger?.kill(),e.kill(),t.forEach(e=>e.kill()),s.forEach(e=>e.classList.remove(`is-on`)),r.set(`#s-fill`,{clearProps:`transform`})}})}function de(){let t=t=>{t.classList.toggle(`is-open`,!1),e(`.s-info-btn`,t).setAttribute(`aria-expanded`,`false`)},n=e=>a(`.s-info.is-open`).forEach(n=>n!==e&&t(n)),r=t=>{let n=e(`.s-info-tip`,t);n.style.setProperty(`--shift`,`0px`);let r=n.getBoundingClientRect(),i=r.left<12?12-r.left:r.right>innerWidth-12?innerWidth-12-r.right:0;n.style.setProperty(`--shift`,`${i}px`)};document.addEventListener(`mouseover`,e=>{let t=e.target.closest?.(`.s-info`);t&&r(t)}),document.addEventListener(`click`,e=>{let t=e.target.closest(`.s-info-btn`),i=t?.closest(`.s-info`);if(n(i),!i)return;let a=!i.classList.contains(`is-open`);i.classList.toggle(`is-open`,a),t.setAttribute(`aria-expanded`,String(a)),a&&r(i)}),document.addEventListener(`keydown`,e=>e.key===`Escape`&&n(null))}function fe(){let t=e(`#s-faq`);t&&t.addEventListener(`click`,n=>{let r=n.target.closest(`.s-q-btn`);if(!r)return;let i=r.closest(`.s-q`),o=!i.classList.contains(`is-open`);a(`.s-q.is-open`,t).forEach(t=>{t.classList.remove(`is-open`),e(`.s-q-btn`,t).setAttribute(`aria-expanded`,`false`)}),o&&(i.classList.add(`is-open`),r.setAttribute(`aria-expanded`,`true`))})}s(e=>{ae(),ie(e),se(),ce(),oe(),$(),le(),ue(),fe(),de(),u()});export{ne as a,te as c,H as i,ee as l,B as n,V as o,J as r,q as s,G as t,U as u};