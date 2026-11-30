# Portfolio David

Portfolio site: Vite + GSAP (ScrollTrigger, SplitText, Flip) + Lenis smooth scroll + Three.js (3D logo in the hero).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Browser checks on the build (Playwright + system Chrome): pin, 3D, filter, tabs, carousel, menu, cookie, reduced motion, no-WebGL. Run `npm run build` first |
| `npm run novo-projeto` | Pergunta os dados de um projeto novo, copia as imagens e cadastra o projeto |
| `npm run shots` | Screenshots at 1440 and 390 px in `reference/shots/` |

## Structure

```
index.html            home shell; markers like <!--CARDS--> are filled at build time (vite.config.js)
portfolio/index.html   all projects with filters
about/index.html       About page (intro video, split photo + dots, content on the right)
src/templates/        projeto.html: the one template every project page is generated from
public/               fonts, favicon, placeholder image
src/data/             projects.js, services.js, testimonials.js  <- edit content here
src/styles/           tokens.css (colors, type scale, spacing) + one file per section;
                      pages/{home,portfolio,project}.css list which files each page loads
src/partials/         head.html (meta, fonts, boot script), curtain, header, footer, cookie
src/js/lib/           pure helpers (filter, card rendering, scroll maths) - covered by tests
src/js/hero/          scroll story (pin + scrub), 3D scene, monogram geometry
src/js/sections/      work (filter), services (tabs), testimonials (carousel), footer
tests/                Vitest
reference/            original site used as a reference (git-ignored)
```

## Editing content

- **Projects:** `src/data/projects.js` (fields documented below in "Portfolio e páginas de projeto"). Counts in the filter update automatically.
- **Services:** `src/data/services.js` (tabs and panels are generated from it).
- **Testimonials:** `src/data/testimonials.js`. The carousel adapts to the number of items.
- **Contact links:** `src/js/lib/contact.js` for the helpers; the links in `index.html` are plain URLs.

## Still placeholder

Project titles, images and descriptions; testimonials; the About text; city and e-mail (not shown yet).

## Motion rules

- Hidden-until-animated states exist only under `html.js-motion`, which an inline script sets when `prefers-reduced-motion: no-preference`. If JS fails, `js-failed` shows everything after 4 s.
- With reduced motion: no pin, no scrub, no marquee, static logo instead of 3D.
- Three.js loads on demand (`dist/assets/scene-*.js`). Without WebGL the hero falls back to a static logo.

## Idioma

O site está em português (`lang="pt-BR"`). Os textos ficam em `index.html`, `portfolio/index.html`, `src/templates/projeto.html`, `src/partials/` (cabeçalho, rodapé, cookies) e `src/data/`.

## Portfolio e páginas de projeto

- **`/portfolio`** lista todos os projetos, com filtros por categoria. A home mostra só os que têm `featured: true` em `src/data/projects.js`.
- **Toda página de projeto sai do mesmo modelo** (`src/templates/projeto.html` + `src/js/lib/project-page.js`), preenchida pelos campos do projeto. As páginas (`/projeto-N`) são virtuais: nenhum arquivo é criado na raiz. O `vite.config.js` (plugin `project-pages`) responde por elas no dev e as inclui como entradas no `npm run build`. Ao editar `src/data/projects.js` com o dev rodando, o navegador recarrega sozinho.
- **Para adicionar um projeto (jeito simples):** rode `npm run novo-projeto` e responda às perguntas (título, categoria, ano, serviços, resumo, cliente, link, ferramentas, se vai na home). Arraste a capa e as imagens da galeria para a janela do terminal: o script copia para `public/projetos/<slug>/` e cria a entrada em `src/data/projects.js`. O card aparece no portfolio e a página `/<slug>` é criada. O que você pular fica provisório e pode ser editado depois.
- **Jeito manual:** inclua um objeto em `src/data/projects.js` com um `slug` novo (campos abaixo).

Campos de cada projeto em `src/data/projects.js`:

```js
{
  id: 'p9', slug: 'meu-projeto',          // slug = nome da página (/meu-projeto)
  title: 'Nome', year: '2026',
  category: 'websites',                   // websites | apps | dashboards
  tags: ['Design UX/UI'],                 // chips do card
  tone: 'teal',                           // cor do placeholder: teal | orange | ink | sand
  size: 'wide',                           // formato do card: wide | square | tall
  media: { type: 'image', src: '/capa.jpg' },   // capa do card (type: 'video' toca no hover)
  description: 'Uma linha sobre o projeto.',
  featured: true,                         // true = aparece na home
  page: {                                 // tudo opcional
    lead: 'Resumo do projeto.',
    client: 'Nome do cliente',
    type: 'Website institucional',        // padrão: a categoria
    services: ['Design UX/UI'],           // padrão: tags
    tools: ['Figma', 'Vite'],             // vazio = bloco escondido
    link: { label: 'Ver o site', href: 'https://...' },
    cover: { src: '/projeto/capa.jpg', alt: 'Descrição' },
    sections: [{ eyebrow: 'O desafio', title: 'Título
com quebra', text: ['Parágrafo 1', 'Parágrafo 2'] }],
    gallery: [['/projeto/a.jpg'], ['/projeto/b.jpg', '/projeto/c.jpg']],   // 1 imagem = larga, 2 = lado a lado
  },
}
```

As imagens ficam em `public/` (ex.: `public/projeto/capa.jpg` vira `/projeto/capa.jpg`). A página mostra, nesta ordem: título, resumo e ficha, capa, ferramentas, seção 1, galeria 1, seção 2, galeria 2, e o link para o próximo projeto.

## Página Sobre (`/about`)

- **Entrada:** ao clicar em "Sobre", o vídeo `public/about/intro.mp4` aparece com fade sobre a página atual (sem o curtain de quadrados), toca até o fim e a página `/about` abre já no último frame (`public/about/frame.jpg`). Sem movimento reduzido e com o vídeo carregado; senão, vale o curtain normal. O vídeo começa a carregar quando o mouse passa no link ou depois de 3,5 s parado (`src/js/about-intro.js`).
- **Palco fixo** (`src/js/about/`): o frame vira a metade esquerda do rosto, e a metade direita se desfaz em pontos (gerados pelo brilho da foto, `src/js/lib/dots.js`) que fogem do mouse e voltam (`dots-canvas.js`). O conteúdo rola só na coluna da direita. No celular o rosto de pontos fica de fundo da página toda e a foto aparece no fluxo, abaixo do texto.
- **Trocar a foto/vídeo:** substitua `public/about/frame.jpg` (último frame do vídeo, mesmo enquadramento) e `public/about/intro.mp4`.
- **Textos:** estão em `about/index.html` (nome, resumo, botão do LinkedIn e as seções "a preencher").

## Transições

- Preloader e troca de página: `src/js/curtain.js` (grade de quadrados que avança da esquerda para a direita, rápido no começo e desacelerando perto de preencher a tela, com o logo pulsando entre a entrada e a saída). Links internos para outra página passam por ele; links `#` não.
- Efeito "vidro" nas imagens (`data-glass` + `.glass-fill`): `src/js/glass-edges.js`. Só aparece enquanto a página rola, e a distorção cresce com a velocidade do scroll (parado, as imagens são retângulos normais). As laterais abrem em curva perto do topo e do rodapé da tela.
- Botão em linha (títulos dos cards e "Ver todos os projetos"): `data-line-link`, animação em `src/js/line-links.js`.
- "Scroll para baixo" no hero: `src/js/hero/hint.js`. Aparece 1 s depois de a página carregar e some no primeiro scroll.
- Menu mobile: tela cheia, fundo sólido `#0A0D14`, links, redes sociais e botão de contato (`src/styles/header.css`, bloco `@media(max-width:1000px)`).
- **CSS:** cada página carrega seu CSS por `<link rel="stylesheet">` no `<head>` (não por `import` no JS), para o preloader ficar preto desde o primeiro paint, também no dev.

## Marca, cores e iluminação

- **Logo "D":** azul `#4D8DFF` no header (com ponto laranja), gradiente azul metálico no preloader, favicon e rodapé. O caminho do SVG está em `src/partials/header.html` (sprite `#dmark`, gradiente `#metal`) e em `public/favicon.svg`. A versão 3D usa o mesmo desenho em `src/js/hero/monogram.js`. Header: o D + "avid." na fonte Sora (`public/fonts/sora700.woff2`).
- **Metal azul:** o gradiente `#metal` gira sozinho e segue o mouse (`src/js/metal.js`), no header, no preloader e no rodapé. No hero, o 3D usa um material metálico azul (`src/js/hero/scene.js`). Ele gira sozinho no próprio eixo e pode ser arrastado em qualquer direção; depois do arraste volta devagar para a posição reta. Durante as transições o logo do curtain inclina com o mouse e o 3D dá um giro rápido (evento `dmark:burst`).
- **Paleta 60/30/10** (`src/styles/tokens.css`): fundo `#0A0D14` (60%), superfícies e brilho no azul `#4D8DFF` (30%), destaque `#FF7A2F` (10%, botões, links e detalhes).
- **Fundo:** colunas verticais finas (`body::before` em `base.css`) e brilhos por seção (`.glow`, `::before` de cada seção). No hero, o brilho lateral sai e um brilho atrás do 3D entra conforme o logo ganha foco (`src/js/hero/index.js`).
- Títulos sem itálico. Cada serviço tem uma linha só (`src/data/services.js`).
