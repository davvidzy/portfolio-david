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
| `npm run painel` | Painel local para criar, editar, ordenar e excluir projetos e enviar imagens (abre em `/admin`, só no seu computador) |
| `npm run shots` | Screenshots at 1440 and 390 px in `reference/shots/` |

## Structure

```
index.html            home shell; markers like <!--CARDS--> are filled at build time (vite.config.js)
portfolio/index.html   all projects with filters
servicos/index.html    Services page (blocks come from src/data/services.js)
sobre/index.html       About page ("Sobre")
contato/index.html     Contact page (form sends through Web3Forms)
404.html               Not found page (header + message, one screen, no footer)
src/templates/        projeto.html: the one template every project page is generated from
public/               fonts, favicon, placeholder image
src/data/             projects.json (edited by the local panel), services.js, testimonials.js  <- edit content here
admin/                local projects panel (dev server only, never in the build)
src/styles/           tokens.css (colors, type scale, spacing) + one file per section;
                      pages/{home,portfolio,project}.css list which files each page loads
src/partials/         head.html (meta, fonts, boot script), curtain, header, footer, cookie
src/js/lib/           pure helpers (filter, card rendering, scroll maths) - covered by tests
src/js/hero/          scroll story (pin + scrub), 3D scene, monogram geometry
src/js/sections/      work (filter), services (tabs), testimonials (carousel), footer
tests/                Vitest
reference/            original site used as a reference (git-ignored)
```

## Página /site (anúncios)

Landing em `/site` e subpáginas (`/site/projetos`, `/servicos`, `/contato`, `/sobre`, `/privacidade`) para vender criação de sites via Google Ads. Tem GA4 com consentimento (`src/js/lib/analytics.js`), origem do lead no formulário e um chat próprio (KAI). Decisões, preços, deploy e pendências: `site-landing.md`.

## Editing content

- **Projects:** use the local panel (`npm run painel`) or edit `src/data/projects.json` by hand (fields documented below in "Portfolio e páginas de projeto"). Counts in the filter update automatically.
- **Services:** `src/data/services.js` (tabs and panels are generated from it). Each service shows a real project in its card (`project.slug`, from `projects.json`) and the card opens that project's page.
- **Testimonials:** `src/data/testimonials.js`. While the list is empty the whole section is left out of the home (and the numbering adjusts); add items to turn it on. The carousel adapts to the number of items.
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

- **`/portfolio`** lista todos os projetos, com filtros por categoria. A home mostra só os que têm `"featured": true` em `src/data/projects.json`.
- **Toda página de projeto sai do mesmo modelo** (`src/templates/projeto.html` + `src/js/lib/project-page.js`), preenchida pelos campos do projeto. As páginas (`/projeto-N`) são virtuais: nenhum arquivo é criado na raiz. O `vite.config.js` (plugin `project-pages`) responde por elas no dev e as inclui como entradas no `npm run build`. Ao editar `src/data/projects.js` com o dev rodando, o navegador recarrega sozinho.
- **Para adicionar ou editar projetos (jeito simples):** rode `npm run painel`. Abre o painel em `http://localhost:5173/admin`: lista de projetos à esquerda (as setas mudam a ordem do site), formulário à direita (título, endereço, categoria, serviços, resumo, "mostrar na home", capa, página do projeto, modelo da página, ferramentas com ícone, imagens e textos na ordem que você quiser). Arraste as imagens para as áreas tracejadas: elas vão para `public/projetos/<endereço>/`. Clique em "Salvar alterações" e o site de teste recarrega. O painel só existe no servidor local: não vai para o build nem para o site publicado, e só aceita conexões de `localhost`.
- **Para publicar:** o painel só altera arquivos locais (`src/data/projects.json` e `public/projetos/`). Faça commit e push na `main`: o GitHub Actions gera o site e a Hostinger atualiza.
- **Jeito manual:** edite `src/data/projects.json` (uma lista de objetos, um por projeto, com um `slug` novo).

Campos de cada projeto em `src/data/projects.json` (o painel preenche tudo isto):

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
    tools: ['Figma', 'Vite'],             // ícones com o nome no hover; vazio = bloco escondido (lista em src/data/tools.js)
    link: { label: 'Ver o site', href: 'https://...' },
    cover: { src: '/projeto/capa.jpg', alt: 'Descrição' },   // aparece na proporção original
    layout: 'default',                    // modelo da página: default | masonry
    content: [                            // padrão: imagens e textos, na ordem em que aparecem
      { type: 'image', src: '/projeto/a.jpg' },      // imagem ou vídeo (.mp4/.webm)
      { type: 'text', eyebrow: 'O desafio', title: 'Frase
em destaque', text: ['Parágrafo com [um link](https://...)'] },
      // masonry: sections
      { type: 'media', items: [{ src: '/a.jpg', ratio: '16:9' }, { src: '/b.mp4', ratio: '3:4' }],
        text: { position: 'above', eyebrow: 'A solução', text: ['...'] }, caption: 'Legenda' },
      { type: 'text', eyebrow: 'Resultado', text: ['...'], caption: 'Legenda' },
    ],
  },
}
```

**Modelos de página** (`page.layout`):

- **Padrão (`default`):** imagens e vídeos empilhados e colados, sem espaço vertical entre eles, na largura do conteúdo e sem corte. Os textos entram só onde você adicionar, entre as mídias, com títulos prontos (O desafio, A solução, O processo, Pesquisa, Resultado, Aprendizados, Contexto) ou um título seu.
- **Masonry (`masonry`):** a página é uma lista de sections, de dois tipos:
  1. **Imagem/vídeo (`media`):** 1 mídia (centralizada) ou 2 (a da esquerda fica mais alta que a da direita). Cada mídia tem a moldura na proporção `16:9`, `1:1`, `3:4` ou `9:16` (o painel já escolhe a mais próxima do arquivo enviado); a mídia cabe dentro da moldura, nunca é cortada. Pares de mídias altas ficam numa altura moderada. A section pode ter um texto acima ou abaixo (`text.position`).
  2. **Texto (`text`):** só o texto.
  Toda section aceita `caption`: uma legenda pequena e discreta no canto inferior esquerdo.
- Trocar de modelo no painel converte o conteúdo: imagens soltas viram sections de mídia, e sections de mídia viram imagens empilhadas (com o texto no lugar).

**Links nos textos:** em qualquer texto (resumo da página, parágrafos, legenda) escreva `[palavra](https://endereço)`. No painel, selecione a palavra e clique em "Inserir link". Aceita `https://`, `mailto:`, `tel:`, `/pagina` e `#secao`; o link sai em laranja e sublinhado.

A capa ocupa a largura total do conteúdo, com a altura da própria imagem. Fora do masonry as imagens nunca são cortadas: o site lê o tamanho de cada arquivo ao gerar a página (`scripts/image-size.mjs`). Páginas antigas (`sections` + `gallery`) continuam funcionando e o painel as converte para `content` ao salvar.

As imagens ficam em `public/` (ex.: `public/projeto/capa.jpg` vira `/projeto/capa.jpg`). A página mostra, nesta ordem: título, resumo e ficha, capa, ferramentas, o conteúdo e o link para o próximo projeto. Vídeos (mudos, em loop):
- Mostram um **poster** (primeiro quadro, `nome.poster.jpg` ao lado do vídeo) e só carregam quando vão tocar.
- **Só um toca por vez**: o mais próximo do meio da tela; os outros ficam no poster. Tudo pausa com a aba oculta.
- Clique no vídeo ou no botão redondo pausa/toca; o que você pausa não volta sozinho. Com "reduzir movimento" ou economia de dados não há autoplay: o botão inicia.
- O painel cria o poster e otimiza o `.mp4` (início rápido, sem áudio, sem recompressão) ao enviar, se o `ffmpeg` estiver instalado. Para vídeos já existentes: `npm run videos`.

**Hover dos cards** (home e portfolio, só com mouse): cursor "Ver" que segue o ponteiro; se a capa for vídeo, ele toca enquanto o mouse está sobre o card. Sem inclinação nem distorção.

## Página Serviços (`/servicos`)

- Mesmo modelo da página Sobre: título à esquerda, descrição e botão de WhatsApp à direita, um bloco por serviço (título, descrição, botão "Conversar sobre isso" com mensagem do serviço e lista numerada do que entrego) e as 4 etapas de "Como eu trabalho".
- Os blocos saem de `src/data/services.js` (`description` e `deliverables` aparecem só nesta página; a home usa só `summary`). Os textos gerados estão em tom genérico: revise e ajuste. As 4 etapas e a intro ficam em `servicos/index.html`.
- O menu "Serviços" abre esta página; a seção da home continua com as abas.

## Página Sobre (`/sobre`)

- Segue o modelo da página de projeto (`src/styles/project.css` + `src/styles/sobre.css`): nome à esquerda, descrição à direita com o botão em linha (traço no topo e seta) que leva ao LinkedIn, e a foto retangular logo abaixo (hoje um placeholder, `/ph.svg`).
- Abaixo: "Em resumo" (2 células: 3 roles em uma pessoa, estudante de engenharia de software) e "O que importa pra mim" (4 células numeradas).
- Todo o texto está em `sobre/index.html`. A foto é `public/sobre-david.jpg` (16:9, na largura do conteúdo, com o efeito de vidro). Para trocar, substitua o arquivo; se a proporção mudar, ajuste `--ar`, `width` e `height` da imagem em `.pj-cover` (largura ÷ altura).

## Página Contato (`/contato`)

- O formulário valida no navegador (`src/js/lib/contact-form.js`, com testes) e envia pelo **Web3Forms** (web3forms.com), que repassa a mensagem por e-mail para o endereço cadastrado lá. Não há servidor nem PHP.
- **Para ligar:** crie a chave em web3forms.com (informe o e-mail que vai receber, confirme o link que chega nele) e cole em `src/data/contact.js` (`WEB3FORMS_KEY`). A chave é pública por desenho: só permite enviar para esse e-mail. Sem a chave, o site avisa que não foi possível enviar e indica o WhatsApp.
- **Contra robôs:** campo escondido, tempo mínimo de 3 s e os filtros do próprio Web3Forms. Se aparecer spam, ative o captcha no painel do Web3Forms. No painel também dá para limitar o domínio que pode usar a chave.
- **Testar depois de ligar:** envie uma mensagem de verdade pelo site publicado e confira a caixa de entrada e o spam.
- À direita ficam o WhatsApp e as redes. Também aparecem o e-mail (contato@davidanchieta.com) e a localização (Brasília, DF): são blocos `.ct-block` em `contato/index.html`.

## Página 404

- `404.html`: só o header e uma mensagem centralizada com dois botões (home e projetos), com exatamente 100dvh e sem footer. Endereços que não são página respondem com ela e status 404 no dev e no preview; em produção o host usa `dist/404.html` (Netlify, Vercel, GitHub Pages e Cloudflare Pages fazem isso sozinhos).
- O site usa `100dvh` (curtain, hero, 404 e `body`), para o iPhone Safari acompanhar a barra do navegador.

## Margens e ícones laterais

- Os ícones sociais laterais ficam fixos em todas as páginas (a partir de 1001 px). Não há largura máxima: o conteúdo acompanha a tela, com a margem calculada a partir dos ícones (`--pad-x` em `src/styles/tokens.css` = margem + ícone + respiro) e a mesma margem no lado direito.

## Transições

- Preloader e troca de página: `src/js/curtain.js` (grade de quadrados em pirâmide que sobe de baixo para cima, explosiva no começo e desacelerando bem no final, ~0,5 s; o logo aparece assim que a frente passa do meio da tela). A grade tem linhas extras abaixo da tela e o curtain usa `100dvh`, para tampar a área sob a barra do Safari no iPhone. Os tempos estão em `src/js/lib/curtain-math.js` (`SWEEP`, `POWER`). Links internos passam por ele; links `#` não.
- Efeito "vidro" nas imagens (`data-glass` + `.glass-fill`): `src/js/glass-edges.js`. Só aparece enquanto a página rola, e a distorção cresce com a velocidade do scroll (parado, as imagens são retângulos normais). As laterais se curvam para dentro perto do topo e do rodapé da tela; a imagem nunca é ampliada.
- Hover dos botões e dos links do menu do header: o texto sobe letra por letra (`src/js/buttons.js`).
- Botão em linha (títulos dos cards e "Ver todos os projetos"): `data-line-link`, animação em `src/js/line-links.js`.
- "Scroll para baixo" no hero: `src/js/hero/hint.js`. Aparece 1 s depois de a página carregar e some no primeiro scroll.
- Menu mobile: tela cheia, fundo sólido `#0A0D14`, links, redes sociais e botão de contato (`src/styles/header.css`, bloco `@media(max-width:1000px)`).
- **CSS:** cada página carrega seu CSS por `<link rel="stylesheet">` no `<head>` (não por `import` no JS), para o preloader ficar preto desde o primeiro paint, também no dev.

## Publicar (Hostinger + GitHub)

O site é estático: o que vai para o servidor é o conteúdo de `dist/` (`npm run build`), incluindo o `.htaccess` (https, sem www, página 404, cache e compressão). Hospedagem compartilhada não roda `npm`, então o build precisa acontecer antes.

1. **Build automático no GitHub:** já existe em `.github/workflows/deploy.yml`. A cada push na `main` ele roda `npm ci`, `npm test`, `npm run build` e publica `dist/` na branch `deploy` (ação `peaceiris/actions-gh-pages@v4`). Depois do primeiro push, confira em GitHub > Actions que ele passou e que a branch `deploy` foi criada.
2. **Hostinger (hPanel > Avançado > Git):** repositório `https://github.com/davvidzy/portfolip-david.git`, branch `deploy`, pasta de instalação vazia (raiz de `public_html`). Ative a implantação automática (webhook do hPanel em GitHub > Settings > Webhooks). Se o repositório for privado, cadastre a chave SSH que o hPanel mostra como *deploy key*.
3. **Sem GitHub Actions:** rode `npm run build` e envie o conteúdo de `dist/` (com o `.htaccess`, arquivo oculto) para `public_html` pelo Gerenciador de Arquivos ou FTP.
4. **Domínio:** aponte `davidanchieta.com` para a Hostinger e **ative o SSL gratuito antes de publicar**: o `.htaccess` redireciona tudo para https e o site fica fora do ar até o certificado existir.
5. **Buscadores:** `SITE.indexable` em `vite.config.js` está `false` (noindex, `robots.txt` com Disallow, sem sitemap). Troque para `true` quando os projetos, depoimentos e textos forem reais: aí saem o `sitemap.xml` e o robots liberado. O domínio dos links canônicos fica em `SITE.url`.

Antes de divulgar: projetos e depoimentos provisórios (`src/data`), O banner diz que não há cookies de análise: se instalar analytics, atualize o banner (`src/partials/cookie.html`).

## Tipografia (design system)

- Fontes: **Geist** (UI, títulos e texto, pesos 400 a 700) e **Sora** (só a logo). Arquivos em `public/fonts/`.
- Os valores ficam só em `src/styles/tokens.css` (`--text-<estilo>-size / -lh / -ls / -weight`: display, h1, h2, h3, h4, body-lg, body, label, nav, eyebrow, caption, data). **Qual elemento usa qual estilo** está só em `src/styles/typography.css`. Os outros CSS não escrevem font-size, line-height, letter-spacing, font-weight nem text-transform (um teste, `tests/typography.test.js`, falha se escreverem).
- Regras: sem itálico em lugar nenhum (um texto mantém o mesmo estilo do começo ao fim); caixa alta só em nav, eyebrow e botões pequenos; texto corrido até 68ch; títulos com `text-wrap: balance` e parágrafos com `pretty`.
- Exceção: o logotipo ("avid." no header e o "avid" gigante do rodapé, fonte Sora) é arte, não estilo de texto.
- Precisa de um estilo que não existe? Peça antes de criar (a regra do design system).

## Marca, cores e iluminação

- **Logo "D":** azul `#4D8DFF` no header (com ponto laranja), gradiente azul metálico no preloader, favicon e rodapé. O caminho do SVG está em `src/partials/header.html` (sprite `#dmark`, gradiente `#metal`) e em `public/favicon.svg`. A versão 3D usa o mesmo desenho em `src/js/hero/monogram.js`. Header: o D + "avid." na fonte Sora (`public/fonts/sora700.woff2`).
- **Metal azul:** o gradiente `#metal` gira sozinho e segue o mouse (`src/js/metal.js`), no header, no preloader e no rodapé. No hero, o 3D usa um material metálico azul (`src/js/hero/scene.js`). Ele gira sozinho no próprio eixo e pode ser arrastado em qualquer direção; depois do arraste volta devagar para a posição reta. Durante as transições o logo do curtain inclina com o mouse e o 3D dá um giro rápido (evento `dmark:burst`).
- **Paleta 60/30/10** (`src/styles/tokens.css`): fundo `#0A0D14` (60%), superfícies e brilho no azul `#4D8DFF` (30%), destaque `#FF7A2F` (10%, botões, links e detalhes).
- **Fundo:** colunas verticais finas (`body::before` em `base.css`) e brilhos por seção (`.glow`, `::before` de cada seção). No hero, o brilho lateral sai e um brilho atrás do 3D entra conforme o logo ganha foco (`src/js/hero/index.js`).
- Títulos sem itálico. Cada serviço tem uma linha só (`src/data/services.js`).

**Imagem de compartilhamento** (a que aparece quando o link é enviado no WhatsApp, LinkedIn, etc.): `public/og.jpg`, 1200x630, com o fundo do hero e a logo. É gerada de `scripts/og/og.html`; para mudar o texto ou o visual, edite esse arquivo e rode `npm run og`. As tags `og:image` e `twitter:image` entram em todas as páginas pelo `vite.config.js`. Se trocar o domínio, atualize `SITE.url` lá e rode o build.
