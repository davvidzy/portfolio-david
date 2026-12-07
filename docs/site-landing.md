# Página /site (anúncio Google)

Landing para tráfego pago: vender criação de sites para empresas. Referência de layout e animação: marsdesigner.com.br/portifolio, com a marca própria (Geist, tema claro, papel `#F2F0EA`, tinta `#0A0D14`, laranja `#FF7A2F`).

**Estado:** commitada localmente (`c5dfde6`), **sem push**. Segue `noindex,nofollow` e fora do menu até os valores serem reais.

## Arquivos

| Caminho | O que é |
| --- | --- |
| `site/index.html` | Markup da página |
| `src/site.js` | Animações e carrossel |
| `src/styles/pages/site.css` | Estilos (glow `.fx`, notebook, mini ícones `.mi`, aparelho `.rd`) |
| `src/js/lib/ink-ridges.js` | Fundo da hero: porte para JS puro do componente `ink-ridges` (WebGL2, MIT) |
| `public/site/david.webp` | Foto da hero, recortada do PNG transparente |
| `vite.config.js` | `/site` em `CLEAN_PAGES`, na lista `known` do 404 e no `input` do rollup. O sitemap não foi alterado |

## Ordem das seções

Hero → Conceito → Sites reais → O que eu faço → Entrega de ponta a ponta → Planos → Ecossistema → Responsivo → Footer.

O Conceito precisa ficar logo abaixo da hero. Tecnologia e Números foram removidos.

## Decisões

- Todo título de seção tem uma linha de descrição (`.s-head` + `.s-sub`). Sem rótulos acima dos títulos, sem rail social, sem grade de fundo.
- Seções de informação com largura máxima de 1440px e padding vertical `clamp(120px, 14vw, 220px)`.
- Fundo das seções: luz escura (`.fx`) que revela listras só por dentro dela.
- Notebook: a tela recorta (`overflow:hidden` em `.s-strip`) e os sites trocam por dentro dela. Quem dá a volta na fila usa `.is-jump` para não cruzar a tela. Setas ao lado, thumbs, autoplay de 4,8s e cursor "Ver".
- Cinco projetos: os 4 `websites` mais o Marginal (`COVER` em `src/site.js`, `frame-126.jpg`).
- Responsivo é só CSS: um aparelho que muda sozinho de desktop para tablet e celular em 12s (`rd-size`, `rd-scroll`, container queries).
- Nome "DAVID" no fundo: sempre na cor do texto, `user-select:none`, `pointer-events:none`.

## Erros que apareceram e como foram resolvidos

- O fetch do Mars devolvia só o título: baixei HTML, CSS e JS com `curl`.
- Wireframe v1 errado, feito a partir do CSS de subpágina: refeito com screenshots reais.
- Playwright sem chromium-1255: usar `executablePath` do Chrome do sistema. Para WebGL no headless: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- `npm run dev -- --port` falhou com lock do Vite: já havia um dev server em `:5173`, reutilizar.
- O glow cortava seco na borda da seção: máscara vertical em `.fx`.
- `<ol>` mostrava "1.": `list-style:none`.
- Conflito de transform GSAP/CSS: tirei o centralizar por `translate` e usei flex.
- Eu tinha reordenado e o Conceito saiu de baixo da hero: voltou a ser a 2ª seção.
- Cards vizinhos passavam por cima da tela do notebook: strip com `overflow:hidden` e vizinhos fora do quadro.
- Imagem 16:9 deixava faixa preta no card: `min-height:100%` e `object-fit:cover`.
- No celular o h1 ficava ilegível sobre a camiseta preta: foto menor (`60svh`) e fade maior abaixo de 1000px.
- Python no Windows imprimia erro de encoding: `PYTHONIOENCODING=utf-8`.

## Pendências

- Trocar os valores fictícios dos planos (R$ 1.000 / 2.000 / 3.000) e remover a nota "Valores de exemplo".
- Remover o `noindex` e incluir `/site` no sitemap quando for publicar.
- Traduzir as novas strings para o inglês (botão de idioma).
- Otimizar as imagens dos projetos (algumas têm mais de 2000px).
- Conferir Ecossistema e Responsivo no celular.
- Wireframe do artefato (`Site.dc.html`) continua na versão antiga, com o Conceito fora de lugar.
- Dar push quando liberado.

## Chatbot e domínio

Se o domínio mudar, atualizar o Worker `chat-proxy` conforme o `CLAUDE.md`. Sem isso o chat responde `Forbidden`.
