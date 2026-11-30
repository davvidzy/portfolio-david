# Portfólio David — Vite + GSAP + Three.js Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recriar o portfólio como projeto Vite com animações em GSAP, hero com objeto 3D interativo (Three.js) e informação reorganizada com hierarquia e UX claras.

**Architecture:** Página única estática. Dados (projetos, serviços, contato) vivem em `src/data/`; um plugin Vite gera os cards em build a partir desses dados. CSS reescrito do zero (tokens, escala tipográfica, seções em fluxo normal, sem alturas fixas em px). Cada seção tem um módulo JS próprio; matemática de scroll/filtro fica em funções puras testadas com Vitest. O 3D carrega por import dinâmico.

**Tech Stack:** Vite, gsap (ScrollTrigger, SplitText, Flip), three, lenis, vitest, playwright-core (screenshots com o Chrome do sistema).

**Spec:** `docs/superpowers/specs/2026-11-30-portfolio-vite-gsap-three-design.md`

## Global Constraints

- JS puro (ESM), sem TypeScript, sem React. `"type": "module"` no `package.json`.
- Conteúdo em inglês. Nome "David"; nada do autor original (nome, logo, `c-bandy`/`c-annais`/… , `aeruk`).
- Categorias de projeto: **Websites**, **Apps**, **Dashboards**. Atuação: Product Design, UX/UI Design, Web Development.
- Contato: WhatsApp `https://wa.me/5561996727795`, Instagram `https://instagram.com/davvidzy`, LinkedIn `https://www.linkedin.com/in/davidanchieta`. Cidade, e-mail, projetos e depoimentos reais não existem ainda: nada de `name@example.com` na página.
- Sem badge Awwwards e sem seção "Awards".
- Three.js só por `import()` dinâmico. Um único relógio de animação: `gsap.ticker`.
- Texto nunca invisível sem JS: estados iniciais "escondidos" só valem sob a classe `.js-motion` que o JS adiciona ao `<html>` quando há movimento permitido.
- `prefers-reduced-motion: reduce` → conteúdo legível, sem scrub, sem 3D animado, sem marquee.
- Nenhum commit nem push até David pedir. `reference/` e `dist/` ficam no `.gitignore`.

## Review Focus

- WebGL indisponível ou `webglcontextlost` → imagem estática do monograma, nenhum erro no console.
- Reduced-motion ligado ou JS falhando → nenhuma seção fica com `opacity:0`.
- Resize / rotação do aparelho no meio do scroll → pin do hero, canvas e ScrollTriggers recalculados (`ScrollTrigger.refresh`).
- Filtro de projetos: clicar rápido várias vezes, ou categoria sem itens → nenhum card fica preso oculto; estado vazio mostrado.
- Teclado: abas com setas, botões com foco visível; carrossel desabilita "prev/next" nas pontas e ignora clique duplo rápido.

## File Structure

```
index.html                      shell + marcador <!--CARDS-->
vite.config.js                  plugin cardsPlugin(), vitest
package.json  .gitignore
public/  fonts/*  favicon.svg  ph.svg
reference/original-src/         site original movido (ignorado pelo git)
scripts/shots.mjs               screenshots 1440 e 390 via Chrome do sistema
src/main.js                     ordem de init
src/data/{projects,services,testimonials}.js
src/styles/{tokens,base,components,header,hero,work,services,about,testimonials,footer,cookie}.css
src/js/lib/{contact,filter,render-card,story,motion}.js
src/js/{smooth-scroll,intro,header,cookie}.js
src/js/hero/{story,scene,monogram}.js
src/js/sections/{work,services,about,testimonials,footer}.js
tests/*.test.js
```

## Nova hierarquia da página (resolve o "bagunçado")

Ordem: Hero → **Work** (01) → **Services** (02) → **About** (03) → **Testimonials** (04) → **Contact** (rodapé). Nav: Work · Services · About · Contact.
Todas as seções usam o mesmo bloco: eyebrow numerado → `h2` → `.lead` opcional → ação opcional, com o mesmo espaçamento vertical `--section-y`. Um CTA primário por viewport (WhatsApp, azul); secundários são ghost. Escala tipográfica fluida (`--fs-display` 40→88px, `--fs-h2` 36→60px, `--fs-h3` 20→26px, `--fs-lead` 18px, `--fs-body` 16px, `--fs-eyebrow` 12px). Escala de espaço 4/8/16/24/40/64/96/160. Cards de projeto: mídia, depois linha de meta `Categoria · Ano`, depois título e descrição curta (as tags sobre a imagem somem). Clientes fictícios no hero viram um marquee de disciplinas reais. Banner de cookies com só 2 botões (Reject / Accept).

---

### Task 1: Fundação (Vite, tooling, limpeza do original)

**Files:** Create `package.json`, `vite.config.js`, `.gitignore`, `index.html` (vazio com `<!--CARDS-->`), `public/*`, `reference/original-src/`; Delete `build.js`, `dist/`, `src/` antigo (após mover).

**Interfaces:** Produces `npm run dev|build|preview|test|shots`.

- [ ] **Step 1:** Mover `src/` para `reference/original-src/`; copiar `fonts/`, `ph.svg`, `favicon.svg` para `public/`; apagar `build.js`, `dist/`, `package-lock.json`.
- [ ] **Step 2:** `package.json` com `name: "portfolio-david"`, `"type":"module"`, scripts `dev: vite`, `build: vite build`, `preview: vite preview`, `test: vitest run`, `shots: node scripts/shots.mjs`. `npm i gsap three lenis` e `npm i -D vite vitest playwright-core`.
- [ ] **Step 3:** `.gitignore`: `node_modules`, `dist`, `reference`, `.DS_Store`.
- [ ] **Step 4:** Teste de fumaça `tests/smoke.test.js`: `expect(1+1).toBe(2)`. Rodar `npm test` → PASS. Rodar `npm run build` com `index.html` mínimo → gera `dist/index.html`.

### Task 2: Dados e libs puras (contato, filtro, card)

**Files:** Create `src/data/projects.js`, `src/data/services.js`, `src/js/lib/{contact,filter,render-card}.js`; Test `tests/{contact,filter,render-card}.test.js`.

**Interfaces:**
- `projects.js`: `CATEGORIES: {id:'websites'|'apps'|'dashboards', label:string}[]`; `projects: Project[]` com `Project = {id:string, title:string, year:string, category:CategoryId, description:string, media:{type:'image'|'video', src:string}, size:'wide'|'square'|'tall'}`. 8 placeholders: 3 websites, 3 apps, 2 dashboards, `media.src='/ph.svg'`.
- `services.js`: `services: {id:string, title:string, summary:string, deliverables:string[]}[]` com ids `product-design`, `ux-ui-design`, `web-development`.
- `contact.js`: `whatsappUrl(text?: string): string`, `instagramUrl(): string`, `linkedinUrl(): string`.
- `filter.js`: `filterProjects(list: Project[], categoryId: 'all'|CategoryId): Project[]`; `countByCategory(list): Record<'all'|CategoryId, number>`.
- `render-card.js`: `renderCard(p: Project): string` → `<a class="project-card project-card--{size}" data-category="{category}" href="#">` com mídia, `<p class="project-meta">{label} · {year}</p>`, `<h3>{title}<svg…/></h3>`, `<p class="project-desc">`.

- [ ] **Step 1: Testes que falham.**
  - `contact.test.js`: `whatsappUrl()` é `https://wa.me/5561996727795`; `whatsappUrl('Hi David')` termina em `?text=Hi%20David`; `instagramUrl()` é `https://instagram.com/davvidzy`; `linkedinUrl()` é `https://www.linkedin.com/in/davidanchieta`.
  - `filter.test.js`: `filterProjects(projects,'all')` tem 8; `'apps'` retorna só `category==='apps'`; categoria desconhecida retorna `[]`; `countByCategory(projects)` → `{all:8, websites:3, apps:3, dashboards:2}`.
  - `render-card.test.js`: saída contém `data-category="apps"` para um projeto de apps, o título, `Apps · 2026`, e `aria-hidden` no svg da seta; título com `<` é escapado (`&lt;`).
- [ ] **Step 2:** `npm test` → FAIL (módulos inexistentes).
- [ ] **Step 3:** Implementar os módulos acima. `renderCard` escapa HTML em todos os campos de texto.
- [ ] **Step 4:** `npm test` → PASS.

### Task 3: Plugin de cards + página estática (HTML + CSS novos)

**Files:** Create `vite.config.js` (plugin `cardsPlugin()`), `index.html`, `src/main.js` (importa CSS), `src/styles/*.css`, `public/favicon.svg`; Modify nada mais.

**Interfaces:** Consumes `projects`, `renderCard`, `services`, `contact`. Produces o DOM com estes ids/classes usados pelas tasks seguintes: `html.js-motion`, `#hdr`, `#nav`, `#burger`, `#hero`, `#stage`, `#orbit`, `#scene-canvas`, `.chapter` (×4, `data-i`), `#marquee`, `#work`, `#filters` (botões `[data-filter]`), `#grid` (cards), `#empty`, `#services`, `#svc-tabs` (`[role=tab]`), `#svc-panel`, `#about`, `#testimonials`, `#tt-track`, `#tt-prev`, `#tt-next`, `#tt-count`, `#contact`, `#cookie`.

- [ ] **Step 1:** `cardsPlugin()` usa `transformIndexHtml` para trocar `<!--CARDS-->` pelos `renderCard(p)` de todos os projetos (ordem de `projects`). Em `vite.config.js` configurar também `test: { environment: 'node' }`.
- [ ] **Step 2:** `index.html` semântico seguindo a hierarquia acima. Hero: H1 "Hi, I’m <i>David.</i>", subtítulo "Product designer, UX/UI designer and web developer. I design and build websites, apps and dashboards.", CTA primário "Start a project" (WhatsApp) + secundário "See my work" (`#work`). 4 capítulos com copy dos serviços. Rail social: Instagram, LinkedIn, WhatsApp. Work: eyebrow "01 / SELECTED WORK", `h2` "Selected <i>work</i>", filtros All/Websites/Apps/Dashboards com contagem, grade. Services: eyebrow "02 / SERVICES", abas dos 3 serviços + painel com summary e lista de deliverables. About: eyebrow "03 / ABOUT", texto curto placeholder e links LinkedIn/Instagram. Testimonials: eyebrow "04 / TESTIMONIALS", 2 depoimentos marcados `data-placeholder`. Footer: "Have a project <i>in mind?</i>", CTA WhatsApp, links Instagram/LinkedIn, texto gigante "DAVID", copyright "© 2026 David". Sem e-mail fictício, sem links "Legal/Cookies".
- [ ] **Step 3:** CSS em arquivos separados. `tokens.css` com paleta atual (`--bg:#000 --fg:#f5f5f2 --ac:#17c1fe …`), escala tipográfica e de espaço da seção "Nova hierarquia"; `base.css` reset + tipografia + `.section`, `.section-head`, `.eyebrow`, `.lead`, `.button(--primary|--ghost)`; um arquivo por seção. Layout em CSS Grid/flex, **sem `height` fixo em px** em seções, mobile-first com breakpoints 600/1000. Hero: palco `min-height:100svh` (o pin vem na Task 5). Fontes `@font-face` apontando para `/fonts/`.
- [ ] **Step 4:** `npm run build` → sem erros; `dist/index.html` contém 8 `class="project-card`.
- [ ] **Step 5:** Criar `scripts/shots.mjs`: sobe `vite preview`, abre `chromium.launch({channel:'chrome'})`, tira full-page de `/` em 1440×900 e 390×844 em `reference/shots/`. Rodar `npm run shots`; conferir visualmente a hierarquia (títulos, espaçamento, CTA único por seção, nada sobreposto).

### Task 4: Scroll suave, intro e header

**Files:** Create `src/js/lib/motion.js`, `src/js/{smooth-scroll,intro,header}.js`; Modify `src/main.js`.

**Interfaces:** Produces `lib/motion.js`: `MQ = {motion, reduce, desktop, mobile}` (strings de media query) e `export const mm = gsap.matchMedia()`; `smooth-scroll.js`: `initSmoothScroll(): Lenis | null` (null em reduced-motion; liga `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker.add(t=>lenis.raf(t*1000))`, `lagSmoothing(0)`); `intro.js`: `initIntro(): void`; `header.js`: `initHeader(): void`.

- [ ] **Step 1:** `main.js` registra `ScrollTrigger`, `SplitText`, `Flip`, adiciona `js-motion` ao `<html>` só se `matchMedia(MQ.motion).matches`, aguarda `document.fonts.ready`, chama inits na ordem: smooth-scroll, header, intro, hero, sections, cookie, depois `ScrollTrigger.refresh()`.
- [ ] **Step 2:** `header.js`: burger abre/fecha o menu mobile com uma timeline GSAP reversível (painel + itens em stagger), `aria-expanded`/`aria-label` atualizados, Esc e clique num link fecham, resize >1000px fecha. Âncoras `a[href^="#"]` usam `lenis.scrollTo` (ou `scrollIntoView` se `lenis` for null).
- [ ] **Step 3:** `intro.js`: timeline de entrada (header desce, H1 por linha via SplitText, subtítulo, CTAs). Só roda sob `mm.add(MQ.motion)`.
- [ ] **Step 4:** Verificar: `npm run dev`, menu mobile abre/fecha sem salto; `npm run build` OK; `npm run shots` mostra header sem sobreposição.

### Task 5: Hero — scroll story e marquee (sem 3D ainda)

**Files:** Create `src/js/lib/story.js`, `src/js/hero/story.js`, `tests/story.test.js`.

**Interfaces:**
- `story.js`: `CHAPTER_WINDOWS: [number,number][]` = `[[.14,.32],[.34,.52],[.54,.72],[.74,.92]]`; `objectPose(p: number, vw: number): {x:number,y:number,rx:number,ry:number,rz:number,scale:number,opacity:number}` (mesma curva do original: `x=sin(p·4π)·amp`, `amp=vw>1000?vw·.22:vw·.12`, `ry=p·900`, `rx=sin(p·3π)·25`, `rz=sin(p·2π)·12`, `y=cos(p·2π)·40`, `scale=(vw>1000?1:.6)·(1+.3·sin(pπ))`, `opacity=on?min(.9,(p-.05)·20,(1-p)·20):0` com `on=p>.05&&p<.97`).
- `hero/story.js`: `initHeroStory(onPose: (pose)=>void): ScrollTrigger` — pin de `#stage` por `+=400%` (200% no mobile), timeline escrubada (`scrub:.6`) de duração 1 que anima capítulos nas `CHAPTER_WINDOWS` (fade+slide) e o intro (some até .09); um proxy `{p}` alimenta `onPose(objectPose(p, innerWidth))`.

- [ ] **Step 1: Testes que falham** em `tests/story.test.js`: `objectPose(0,1440).opacity===0`; `objectPose(.5,1440).opacity` ≈ `.9`; `objectPose(1,1440).opacity===0`; `objectPose(.25,1440).x` ≈ `0` (sin π); `objectPose(.5,500).scale` < `objectPose(.5,1440).scale`; janelas ordenadas e sem sobreposição (`CHAPTER_WINDOWS[i][1] <= CHAPTER_WINDOWS[i+1][0]`).
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implementar `story.js`. **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Implementar `hero/story.js` dentro de `mm.add(MQ.motion)`. No ramo `reduce`: capítulos empilhados e visíveis, sem pin. Marquee de disciplinas (`#marquee`) animado por `gsap.to` com `xPercent:-50`, `repeat:-1`, `ease:'none'`; pausa no hover.
- [ ] **Step 6:** Verificar no `dev`: pin entra/sai sem salto, capítulos aparecem um por vez, `npm run build` OK.

### Task 6: Hero — objeto 3D interativo

**Files:** Create `src/js/hero/monogram.js`, `src/js/hero/scene.js`, `tests/monogram.test.js`; Modify `src/js/hero/story.js` (liga o `onPose`), `src/styles/hero.css` (canvas + fallback).

**Interfaces:**
- `monogram.js`: `createMonogramGeometry(): THREE.ExtrudeGeometry` — "D" com furo, profundidade 0.35, bisel suave.
- `scene.js`: `createScene(canvas: HTMLCanvasElement): Promise<HeroScene | null>` (null se sem WebGL); `HeroScene = { setPose(p: Pose): void; setPointer(nx: number, ny: number): void; resize(): void; setActive(on: boolean): void; destroy(): void }`. Câmera perspectiva, `RoomEnvironment` + `MeshPhysicalMaterial` metálico (`metalness:1, roughness:.15`), DPR `min(devicePixelRatio, innerWidth<1000?1.5:2)`, render no `gsap.ticker`, `IntersectionObserver` chama `setActive`, `webglcontextlost` → `destroy()` + mostra fallback.
- Interação: ponteiro inclina o objeto (`gsap.quickTo`, ±12°), arrasto no `#orbit` gira em Y/X com inércia e retorna suavemente à pose do scroll; hover escala 1.04.

- [ ] **Step 1: Teste que falha** `tests/monogram.test.js`: `createMonogramGeometry()` tem `attributes.position.count > 0`; após `computeBoundingBox()`, largura > 0, altura > 0 e profundidade entre `0.3` e `0.6`.
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implementar `monogram.js` com `THREE.Shape` (contorno do D + `holes`). **Step 4:** PASS.
- [ ] **Step 5:** Implementar `scene.js`; em `main.js`/`hero/story.js` carregar com `import('./scene.js')` após a primeira pintura; `initHeroStory` passa `onPose` → `scene.setPose`. Sem WebGL, ou em `reduce`: `<img>` estático do monograma (`.scene-fallback`) fica visível e o canvas é removido.
- [ ] **Step 6:** Verificar: objeto aparece centrado, gira e se move com o scroll, inclina ao mover o mouse, arrasta e volta; DevTools Performance ~60 fps; forçar `getContext = () => null` mostra fallback sem erros; `npm run build` gera chunk separado do three (`dist/assets/scene-*.js`).

### Task 7: Work — reveal, filtro com Flip e hover

**Files:** Create `src/js/sections/work.js`; Modify `src/styles/work.css`.

**Interfaces:** Consumes `filterProjects`, `countByCategory`, `projects`. Produces `initWork(): void`.

- [ ] **Step 1:** Contagens nos botões de filtro (`All 8`, `Websites 3` …) a partir de `countByCategory`; `aria-pressed` no filtro ativo.
- [ ] **Step 2:** Clique no filtro: `Flip.getState(cards)` → alternar `hidden`/`data-hidden` nos cards via `filterProjects` → `Flip.from(state,{duration:.6,ease:'power3.inOut',absolute:true,onEnter/onLeave fade})`. Ignorar clique enquanto `flip.isActive()`; categoria sem itens mostra `#empty`. Ao terminar, `ScrollTrigger.refresh()`.
- [ ] **Step 3:** Reveal: título por linha (SplitText) e cards em `ScrollTrigger.batch` com stagger `.1`. Hover: vídeo `.play()`/`.pause()`, imagem `scale 1.05`, seta gira 45°.
- [ ] **Step 4:** Verificar no `dev`: filtrar Apps → só 3 cards, reflow animado; clicar rápido entre filtros não deixa card oculto; `reduce` → sem animação, filtro funciona.

### Task 8: Services e About

**Files:** Create `src/js/sections/services.js`, `src/js/sections/about.js`; Modify `src/styles/services.css`, `about.css`.

**Interfaces:** Produces `initServices(): void`, `initAbout(): void`; `services.js` expõe `selectService(i: number): void`.

- [ ] **Step 1:** `selectService(i)`: timeline curta (saída do painel 0.2s → troca de título/summary/lista → entrada 0.4s), atualiza `aria-selected`/`tabindex`/`aria-labelledby`. Setas ←/→ e Home/End movem o foco entre as abas (padrão WAI-ARIA tabs); trocas rápidas matam a timeline anterior (`tl.kill()`).
- [ ] **Step 2:** `initAbout()`: título e parágrafo por linha com `ScrollTrigger`.
- [ ] **Step 3:** Verificar no `dev`: navegação por teclado nas abas; sem painel vazio ao clicar rápido.

### Task 9: Testimonials e Footer

**Files:** Create `src/data/testimonials.js`, `src/js/sections/testimonials.js`, `src/js/sections/footer.js`; Modify `src/styles/testimonials.css`, `footer.css`.

**Interfaces:** Produces `initTestimonials(): void`, `initFooter(): void`.

- [ ] **Step 1:** Carrossel: `goTo(i)` com `gsap.to(track,{xPercent:-100*i, duration:.8, ease:'power3.out'})`, clamp `0..n-1`, contador `0X / 0N`, prev/next desabilitados nas pontas, `overwrite:true` (clique duplo rápido não quebra), arrasto/swipe por `pointer` events com limiar de 50px.
- [ ] **Step 2:** Footer: título por linha, seta do CTA com efeito magnético (`gsap.quickTo` seguindo o ponteiro num raio de 80px, só `desktop` + `motion`), "DAVID" gigante com parallax (`y` de `20%`→`0` em scrub).
- [ ] **Step 3:** Verificar no `dev`: carrossel nas duas pontas, arrasto no touch (emulação); `npm run shots` mostra rodapé sem sobreposição.

### Task 10: Cookie, passada final e docs

**Files:** Create `src/js/cookie.js`, `src/styles/cookie.css`, `README.MD` (substituir o vazio); Modify `src/main.js`.

**Interfaces:** Produces `initCookie(): void`.

- [ ] **Step 1:** Banner `position:fixed` no canto inferior direito (largura total no mobile), entra após 1.2s com `gsap.from`, botões Reject/Accept guardam `localStorage['cookie-choice']` (`'accepted'|'rejected'`) dentro de try/catch e o escondem; se já existe escolha, não aparece.
- [ ] **Step 2:** Passada de `reduce`: ligar `prefers-reduced-motion` no Chrome e confirmar que nenhuma seção fica invisível, sem pin, sem marquee, sem 3D animado. Desligar JS: página legível.
- [ ] **Step 3:** A11y: foco visível em todos os controles, `aria-hidden` no canvas, skip link, contraste do texto `--mut` sobre fundo ≥ 4.5:1 (ajustar token se falhar).
- [ ] **Step 4:** `README.MD` com comandos (`npm run dev|build|preview|test|shots`), estrutura e como editar projetos/serviços/depoimentos nos arquivos de `src/data/`, mais a lista de placeholders a preencher.
- [ ] **Step 5:** Rodar `npm test` (todos PASS), `npm run build` (sem warnings relevantes), `npm run shots` (conferir 1440 e 390). Reportar tamanho do bundle inicial e do chunk do three.
