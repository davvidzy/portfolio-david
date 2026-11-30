# Portfólio David — migração para Vite + GSAP + Three.js

Data: 2026-11-30 · Status: aguardando aprovação

## Intenção e porquê

David quer um portfólio pessoal cuja base visual e de movimento seja a de um site
nominee do Awwwards (hoje em `src/`, com todo o conteúdo já anonimizado como placeholder).
O foco do projeto é **animação**: o site deve ter sensação de peça premiada, não de
template. A stack atual (HTML/CSS/JS soltos + `build.js`) não sustenta isso, então o
projeto é recriado sobre **Vite + GSAP**, e o objeto 3D do hero deixa de ser um cubo de
CSS e vira um **objeto 3D real e interativo (Three.js)**.

## Metas

1. Projeto Vite (JS puro) com módulos por seção, HMR e build de produção.
2. Todas as animações reescritas em GSAP (ScrollTrigger, SplitText), com scroll suave (Lenis) sincronizado ao ticker do GSAP.
3. Hero: palco fixado por ScrollTrigger com uma timeline "scrubbed" que controla capítulos de texto e o objeto 3D.
4. Objeto 3D interativo: reage ao scroll, ao ponteiro (inclinação) e ao arrasto (rotação com inércia).
5. Conteúdo pessoal trocado: nome "David", logo/monograma próprio, sem nada do autor original.
6. Respeitar `prefers-reduced-motion` e manter a acessibilidade atual (skip link, aria, foco).

## Não-metas

- CMS, rotas/multi-página, TypeScript, React ou outro framework.
- Conteúdo real de projetos, vídeos e depoimentos (continuam placeholder até David fornecer).
- Integração real de Google Analytics (o banner de cookies segue visual, apenas guarda a escolha em `localStorage`).
- Redesenhar o layout. O visual atual é mantido; muda o movimento.

## Anti-metas (seria falha mesmo "funcionando")

- Scroll travado, saltos de layout ou animação que só roda a 30 fps em notebook mediano.
- Three.js bloqueando a primeira pintura (deve carregar por import dinâmico).
- Texto invisível se o JS ou o WebGL falhar.
- Qualquer resquício de identidade do autor original (nome, logo, nomes de cliente nas classes).

## Restrições

- Repositório git já iniciado (branch `main`) com `origin` = https://github.com/davvidzy/portfolip-david.git (remoto vazio). Commits e push só quando David pedir.
- O conteúdo do site continua em inglês.
- Dependências: `vite`, `gsap` (inclui ScrollTrigger e SplitText, gratuitos), `three`, `lenis`.

## Abordagens consideradas

| # | Abordagem | Trade-off |
|---|-----------|-----------|
| 1 | **Vite + JS puro + GSAP + Three.js, módulos por seção** | Mais leve, perto do código atual, controle total do ScrollTrigger e do canvas. Mais código manual de ciclo de vida. |
| 2 | Vite + React + `useGSAP` + react-three-fiber | Mais estrutura, mas reescreve todo o HTML e complica pin/scrub e o ciclo de vida; peso extra sem ganho para uma página única. |
| 3 | Manter `build.js` e só adicionar GSAP | Rápida, mas sem HMR/módulos e sem Vite. |

**Escolhida: 1.** David delegou a escolha ("a que for melhor pra suportar boas animações"); a decisão é minha, pelo motivo acima.

## Design

### Estrutura

```
index.html                 página única, marcador <!--CARDS-->
vite.config.js             plugin pequeno que injeta src/partials/cards.html no index
public/                    fonts/, ph.svg, favicon.svg
src/
  main.js                  ordem de inicialização
  styles/style.css         CSS atual, ajustado (hero sem altura fixa de 4500px)
  partials/cards.html
  js/
    smooth-scroll.js       Lenis + gsap.ticker + ScrollTrigger.update
    intro.js               timeline de entrada da página
    header.js              burger, menu mobile, hover "roll"
    cookie.js              banner fixo, entrada animada, escolha em localStorage
    hero/story.js          ScrollTrigger pin + timeline dos capítulos
    hero/scene.js          Three.js (import dinâmico), objeto, luz, loop
    sections/projects.js, about.js, approach.js, testimonials.js, footer.js
```

### Objeto 3D (hero)

- Monograma **"D" extrudado**, material metálico "chrome", iluminado por ambiente procedural (`RoomEnvironment`), sem arquivos HDR. Troca por um glTF fica possível depois sem mexer na animação.
- Canvas transparente por cima do palco; `aria-hidden`; o botão `#orbit` existente continua como alvo do arrasto.
- Três camadas de movimento que se somam: (1) scroll, vindo da timeline do ScrollTrigger (posição em S, rotação, escala, como hoje); (2) ponteiro, com inclinação suave via `gsap.quickTo`; (3) arrasto, com rotação e inércia que volta ao estado do scroll.
- Loop de render no `gsap.ticker` (um único relógio); pausa fora da viewport; DPR limitado a 2 (menos no mobile).
- Fallback: sem WebGL, ou com reduced-motion, mostra uma imagem estática do monograma e os capítulos aparecem sem scrub.

### Animações por seção

| Seção | Movimento |
|-------|-----------|
| Intro | Header e hero entram em timeline curta; fontes carregadas antes de calcular SplitText |
| Hero | Pin + scrub; capítulos fazem fade/slide por janela; marquee de clientes via GSAP |
| Projects | Filtro por categoria (All / Websites / Apps / Dashboards) com reflow animado (GSAP Flip); título com reveal por linha; cards entram em stagger; hover: vídeo toca, imagem escala, tags deslizam, seta gira |
| About | Reveal do título e do texto por linha |
| Approach | Troca de aba com timeline (saída/entrada do card, tag e descrição) |
| Testimonials | Slide com ease, arrasto/swipe, contador animado |
| Footer | Título por linha, seta magnética, texto gigante "DAVID" com parallax |
| Header/Cookie | Menu mobile em timeline aberta/fechada; banner de cookies `position: fixed` (hoje acompanha o scroll por JS) |

Tudo dentro de `gsap.matchMedia()` para separar desktop, mobile e reduced-motion. `ScrollTrigger.refresh()` após as fontes carregarem.

### Conteúdo trocado agora

- Nome "David" no hero, rodapé (texto gigante "DAVID"), copyright, `<title>` e meta description.
- Logo do header e favicon: monograma "D" próprio (mesmo desenho do objeto 3D).
- Removidos: badge Awwwards (`.awards-badge`) e a seção "05 / AWARDS".
- Classes dos cards renomeadas para algo neutro (`c-bandy`, `c-annais`, `c-junita`… viram `c-1`…`c-8`); `package.json` sai de `aeruk-placeholder`.
- Dados reais já fornecidos por David:
  - Atuação: Product Design, UX/UI Design e Web Development.
  - Categorias de projeto (tags e filtro da grade): **Websites**, **Apps**, **Dashboards**. Substituem as tags atuais (3D design, art direction, WordPress…). As três abas de "Approach" passam a ser Product design, UX/UI design e Web development.
  - Instagram: https://instagram.com/davvidzy
  - LinkedIn: https://www.linkedin.com/in/davidanchieta
  - WhatsApp: https://wa.me/5561996727795 (vira o canal de contato principal; CTA "Start a project" e botão do footer apontam para ele).
- Continuam placeholder, a preencher por David: cidade, e-mail, projetos, depoimentos.

### Método e ordem de construção

"De trás pra frente" significa **engenharia reversa**: o site pronto (`src/` atual) é o
modelo; primeiro se entende como cada movimento funciona (já mapeado acima), depois se
constrói o site de David reproduzindo as técnicas e o comportamento, com identidade,
texto e assets próprios. Nada de marca, copy ou imagem do autor original é reaproveitado.

Ordem, do que mais arrisca para o que menos arrisca:

0. Fundação: Vite, dependências, `.gitignore` (`node_modules`, `dist`), portar HTML/CSS, trocar identidade, smooth scroll.
1. Hero com o objeto 3D (pin, scrub, Three.js, interação): é o centro do site e o maior risco.
2. Header, menu mobile e intro.
3. Projects → 4. About → 5. Approach → 6. Testimonials → 7. Footer.
8. Cookie e passada final de performance e acessibilidade.

## Verificação

- `npm run build` passa; `npm run preview` abre sem erro de console.
- Conferência visual em 1440px e 390px.
- Com reduced-motion ligado: conteúdo legível, sem scrub nem 3D animado.
- Bloqueando WebGL: fallback estático aparece.
- Hero a ~60 fps no Performance do Chrome em máquina mediana.

## Deixado ao construtor

Durações e easings exatos, parâmetros do material metálico, divisão fina dos arquivos CSS, detalhes de hover dos cards, texto exato do H1 (proposta: "Hi, I’m <i>David.</i>").

## Chamadas minhas (David pode corrigir)

- Lenis para scroll suave.
- Ordem de construção começa pelo hero, não pelo footer (corrigido depois de David explicar que "de trás pra frente" é engenharia reversa).
- Monograma "D" extrudado como objeto 3D, em vez de um modelo glTF (David não forneceu um).
- Seção "Awards" removida junto com o badge.
- Banner de cookies guarda a escolha em `localStorage` e passa a ser `fixed`.
- Plugin próprio de poucas linhas para injetar `cards.html`, em vez de uma dependência extra.
