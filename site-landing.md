# Página /site (anúncio Google)

Landing para tráfego pago: vender criação de sites para empresas. Referência de layout e animação: marsdesigner.com.br/portifolio, com a marca própria (Geist, tema claro, papel `#F2F0EA`, tinta `#0A0D14`, laranja `#FF7A2F`).

**Estado:** no ar em `main` (merge em 08-09/12/2026). Segue `noindex,nofollow` de propósito: a página é só para anúncio. Por isso o SEO do Lighthouse fica em ~69 (o único item reprovado é "blocked from indexing"); o anúncio não depende disso.

## Páginas

| URL | Arquivo |
| --- | --- |
| `/site` | `site/index.html` (a landing) |
| `/site/projetos` | `site/projetos/index.html` (grade gerada no build por `<!--SITE_PROJECTS-->`) |
| `/site/servicos` | `site/servicos/index.html` |
| `/site/contato` | `site/contato/index.html` (WhatsApp grande + formulário Web3Forms) |
| `/site/sobre` | `site/sobre/index.html` (texto e foto da página Sobre do site principal) |
| `/site/privacidade` | `site/privacidade/index.html` (política de privacidade, mesma do site principal) |
| `/site/projetos/<slug>` | gerado no build a partir de `src/templates/projeto-site.html` |

Todas usam `src/site.js` e `src/styles/pages/site.css`, o cabeçalho `src/partials/site-header.html` (igual ao do site, mas sem os ícones sociais dentro do menu aberto) e o rodapé `src/partials/site-footer.html` (igual ao do site, com o botão "Chamar no WhatsApp"). Abre no tema claro, a menos que o visitante já tenha escolhido o escuro; só português (`<body data-no-i18n>`).

## Arquivos

| Caminho | O que é |
| --- | --- |
| `src/site.js` | Hero, notebook 3D, conceito, ecossistema, FAQ, pausa de animações fora da tela |
| `src/styles/pages/site.css` | Estilos de todas as páginas /site |
| `src/js/lib/laptop3d.js` | Cena three.js do notebook: modelo, tela em canvas, sombra, luz no chão |
| `src/js/lib/laptop-math.js` | Contas puras do notebook (testadas em `tests/laptop-math.test.js`) |
| `public/site/macbook.glb` | Modelo otimizado (525 KB, ~12 mil triângulos; o original tinha 8,5 MB e 143 mil) |
| `scripts/optimize-macbook.mjs` | Gera o `.glb` acima a partir do original: `node scripts/optimize-macbook.mjs <macbook.glb>` |
| `src/data/site.js` | Quais projetos entram, capa, nome, etiqueta e endereço do site (`url`) |
| `src/data/site-services.js` | Os 3 serviços de `/site/servicos` (landing page, site institucional, loja online): texto, preço, prazo e projeto de exemplo |
| `src/js/lib/browser-preview.js` + `preview-math.js` | Janela de pré-visualização do site (dialog + iframe) e as contas de escala (testadas) |
| `src/js/lib/render-site.js` | HTML da grade de `/site/projetos`, da página de serviços e dos depoimentos |
| `src/js/lib/ink-ridges.js` | Fundo da hero (WebGL2, MIT). Ganhou `fps`, `maxPixels` e `startOnVisible` |
| `vite.config.js` | `SITE_PAGES`, marcadores `SITE_HEADER/SITE_FOOTER/SITE_PROJECTS`, entradas do rollup. Sitemap não alterado |

## Ordem das seções (landing)

Hero → Conceito → Sites reais → O que eu faço → Do contato ao site no ar → Planos e manutenção → Ecossistema → Responsivo → Perguntas frequentes → Contato/Footer.

## Decisões

- Foco do modelo: campanhas de **Brasília/DF** (o Brasil todo seria outro modelo de site). Palavras-chave: "criação de site profissional em Brasília", "site para empresa", "Google Ads". Entram no título da aba, na descrição, na etiqueta e no h1 da hero, num parágrafo curto, no FAQ (custo, Google Ads, Instagram x site, empresas de fora de Brasília), nos alts das imagens e no ld+json (`areaServed`: Brasília e DF). Sem texto escondido nem janela de palavras-chave: isso é keyword stuffing e derruba a nota de qualidade do anúncio.
- SEO (auditoria em `.seo-audit/`): `og:description` vazio era a regex de `vite.config.js` não aceitar a tag quebrada em linhas (corrigida); canonical e sitemap agora usam o endereço final com barra (`/site/`), porque o servidor redireciona `/x` para `/x/`; hero com `srcset` (`david-800.webp`, 70 KB, para o celular). Falta fora do código: HSTS no hPanel/.htaccess e rodar o PageSpeed com chave. `noindex` continua de propósito (só anúncio).
- Notebook: as setas ficam dentro do palco e o clique nelas também atingia a tela que está atrás (pulava dois projetos): o clique do palco ignora `.s-arrow` e `.s-open`. As telas avulsas formam uma fila reta no plano da tela do notebook (`rowPose` em `laptop-math.js`): sem girar, só andam na horizontal, um pouco à frente dela (`ROW_LIFT`), e fazem zoom (0,74 -> 1) ao encaixar; por isso nada atravessa a tela. A troca é lenta (`damp` 3,2).
- Botões: só duas variantes (`button--primary` laranja = WhatsApp, `button--ghost` contorno = navegação), mesmo tamanho em toda a página (`.page-site .button`: 52 px, mín. 184 px; o do cabeçalho fica menor). Copy fixa: "Pedir orçamento" (primária) e "Ver projetos" / "Ver serviços" / "Ver planos" (secundária). Sem setas nem `button--soft`.
- Fundo das seções: só a luz (`.fx .g`); as listras verticais (`.fx .s`) foram removidas.
- Celular: a foto aparece inteira (largura da tela, até 560 px, proporção 1198x1392), sem corte nas laterais; sobra céu acima da cabeça para o sol e o nome.
- Sem ícones animados (`.mi`): saíram dos serviços, das etapas e do ecossistema.
- Seções redondas (`.s-round`: "Do contato ao site no ar" e "Um site sozinho não traz clientes"): bloco com o tema oposto ao da página (escuro no claro, claro no escuro) por redefinição dos tokens em `html[data-theme] .s-round`.
- Notebook: a tela avulsa do lado se encaixa na tela do notebook (e sai dela) em vez de sumir/entrar por fora. `panelPose` + `dock`/`dockDepth` em `laptop-math.js`; em `laptop3d.js` a pose de cada tela é a mistura da pose real da tela do notebook (matriz do nó `Screen`) com a pose de vizinho; o canvas da tela só mostra o site mais perto do centro. Botão redondo laranja com seta (`.s-open`) no canto inferior direito do palco abre o projeto (indica que é clicável no celular).
- /site não linka o site principal: o menu usa `/site#projetos`, `/site#servicos`, `/site/sobre`, `/site/contato`; há `/site/sobre`, `/site/privacidade` e `/site/projetos/<slug>` (mesmo gerador do site principal, `src/templates/projeto-site.html` + `SITE_SCOPE`), o cookie usa `site-cookie.html` e o chat não renderiza links fora de `/site` (`safeHref`). O marcador `__SITE__` vira `` na landing e `/site` nas outras páginas.
- Vitrine: a ordem e os nomes saem de `SITE_LIST` (`src/data/site.js`); Titular e Mente em Paz foram adicionados em `SITE_EXTRA`, só no /site (capas leves sem o selo do Framer em `public/site/covers/`). Menu: Projetos, Serviços, Planos, Contato (`/site/sobre` existe, sem link no menu). Marginal e Velo ficam fora (não são sites).
- Botão de abrir o projeto: é o `<a id="s-open">` (DOM), posicionado por `--bx/--by/--bd` no canto inferior direito da tela do notebook. `laptop3d.js` projeta esse canto da tela 3D (`emitView` -> `onView`) e o botão nunca troca: ao passar de projeto só as telas avulsas se movem (encaixam na tela do notebook por trás do botão). Fica escondido até o notebook abrir (`is-placed`).
- Sem etiqueta embaixo do título nem na janela. Pré-visualização: clicar num projeto (ou no botão) abre um `<dialog>` com o site dentro de um iframe, título, Desktop/Tablet/Celular (telas de 1280x1000, 768x1024 e 390x844, reduzidas por `previewSize` se a janela for menor; a altura é a do aparelho para o 100vh dos sites funcionar até no celular), ↗ para abrir em outra aba e X. Leve de propósito: o módulo só baixa no 1º clique (import dinâmico), o iframe só existe com a janela aberta, o mouse sobre o palco abre a conexão (`preconnect`). Os 4 sites foram conferidos: nenhum bloqueia iframe. Se algum passar a bloquear, o aviso após 9 s manda usar o ↗. Projeto sem endereço cai na página do projeto.
- `/site/servicos`: opções à esquerda (abas), descrição, preço, prazo e exemplo à direita. `#id` na URL escolhe o serviço (`landing-page`, `site-institucional`, `e-commerce`); sem hash abre o primeiro. Todos os serviços têm projeto de exemplo (`project` em `site-services.js`).
- Contato: formulário com tipo (Landing page, Site institucional, Loja online, Outro) e "Investimento previsto" (até R$ 2.000; R$ 2.000 a 4.000; R$ 4.000 a 8.000; acima de R$ 8.000; ainda não sei). Sem tráfego pago nas opções.
- Cabeçalho: sobre uma seção redonda ele ganha `.is-inverse` (`initHeaderTheme` em `site.js`) e troca para o tema dela.
- Todo título de seção tem uma linha de descrição (`.s-head` + `.s-sub`). Sem rótulos acima dos títulos, sem rail social, sem grade de fundo.
- Hero: texto, números (+20 projetos, 3 dias por landing page, 1 pessoa do início ao fim) e botões vêm primeiro. No celular a foto, o nome e a paisagem ficam abaixo e a paisagem só começa a pintar quando entra na tela.
- Hero: sem pássaros; o fim da hero tem um gradiente forte para se misturar com a seção de texto. No celular a foto sobe logo abaixo dos botões.
- Nome no fundo: "DAVID ANCHIETA", cor do texto com `opacity:.06`, `user-select:none`, `pointer-events:none`.
- Sites reais: o título do projeto fica acima do notebook e troca em blur; sem descrição, tag nem miniaturas. O notebook 3D mostra o site do centro na tela e os outros em telas soltas dos dois lados (`panelPose`); as setas (ou clicar numa tela do lado) fazem as telas entrarem. Imagens com recorte centralizado, sem pan. Troca automática a cada 6,5 s. "Ver todos os projetos" fica embaixo, à direita.
- Notebook: a tampa é um nó separado (`Lid`) que gira na dobradiça e a tela (`Screen`) recebe um canvas 2D. Abre e gira com o scroll, balança de leve com o scroll e o mouse, tem sombra de contato e luz laranja fraca no chão. Só redesenha quando algo muda. Cursor "Ver" e clique na tela abrem o projeto. Sem WebGL aparece a capa do projeto numa moldura (`.no-3d`).
- "Entrega de ponta a ponta" foi trocada por "Do primeiro contato ao site no ar": quatro cartões que se empilham ao rolar (`position: sticky`, só CSS), cada um com "Você recebe ...".
- FAQ com 9 perguntas (prazo, preço, edição, domínio, Google Ads, pagamento, site x Instagram, atendimento fora de Brasília, projetos reais), uma aberta por vez; altura animada por `grid-template-rows`, ícone que gira, texto que entra.
- Desempenho: sem GPU real (PageSpeed, Chrome sem aceleração, WebGL por software) o hero desenha um quadro único e pequeno em vez de animar (`isSoftwareGL` em `ink-ridges.js`). Animações em loop só rodam com a seção na tela (classe `is-in`, `animation-play-state`); hero a 30 fps depois da pintura; canvas do hero limitado a 2,4 M de pixels; three.js e o modelo só descem quando a seção chega perto; `.s-sec` usa `overflow:clip`.
- Abertura leve (13/12): nas páginas `/site` (`body.page-site`) a abertura é só a cor da página e o logo, sem os quadrados. Sai num fade de 0,35 s quando o JS termina ou, no máximo, 1 s depois do primeiro quadro (animação `ct-out` em `curtain.css`, que roda na GPU mesmo com o JS ocupado). Se ela sair antes do JS, a entrada animada do hero é pulada (`entrance.revealed()`), para o texto não sumir e voltar. No celular, a foto já começa deslocada pelo CSS e só sobe ao rolar, sem fade, porque ela é o LCP. Medido no celular fraco simulado (CPU 6x, 1,6 Mbps, 400 ms): conteúdo de ~8,8 s para ~4,5 s.

## Erros que apareceram e como foram resolvidos

- O fetch do Mars devolvia só o título: baixei HTML, CSS e JS com `curl`.
- Playwright sem chromium-1255: usar `executablePath` do Chrome do sistema. Para WebGL no headless: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Em software a cena 3D leva ~20 s para aparecer; numa GPU real é imediato.
- `npx` de pacote externo foi negado: o simplificador de malha vem do próprio three (`examples/jsm/libs/meshopt_simplifier.module.js`).
- O `.glb` tem a tampa a 90° e uma só malha/material: separei por altura (y > 1 cm) e a tela pelo retângulo dela no atlas de textura.
- `overflow:hidden` em `.s-sec` quebra `position: sticky`: trocado por `overflow:clip`.
- O brilho do chão (plano) aparecia cortado nas bordas do canvas: plano menor, que chega a 0 antes da borda, e máscara vertical no canvas.
- O glow cortava seco na borda da seção: máscara vertical em `.fx`.
- `<ol>` mostrava "1.": `list-style:none`.
- Python no Windows imprimia erro de encoding: `PYTHONIOENCODING=utf-8`.
- PageSpeed desktop 60 (TBT 7.290 ms) e API com `PAGE_HUNG`: o servidor do PageSpeed não tem GPU, o WebGL roda na CPU e o shader leva ~1 s por quadro. Reproduzido com `--use-angle=swiftshader` (TBT 8-10 s, 12 quadros em 8 s); corrigido com o quadro único (TBT ~400 ms). Para medir sem GPU use esses flags do Chrome.
- JS com cache de 7 dias: a Hostinger serve `.js` como `application/x-javascript`, que o `.htaccess` não cobria. Agora `x-javascript` tem 1 ano e compressão.
- Botões do aviso de cookies estourando no celular: a regra `.page-site .button:not(.header-cta):not(.menu-cta)` (min-width 184 px) tem mais peso; o ajuste repete os `:not`.
- Testar em `localhost` com o GA4 carregado grava visitas na propriedade real; filtre ou ignore as de teste.
- Editar arquivos CRLF com script: normalize `\r\n` antes de trocar texto multilinha, senão a troca não acontece em silêncio.

## Decisões de 08/12 (preços, serviços e medição)

- Planos: landing page a partir de R$ 1.300, site institucional R$ 2.000, loja online R$ 3.500. A página de vendas virou parte da landing page (um serviço só). Tráfego pago saiu da lista de serviços e do formulário: é vendido pelo David como acompanhamento mensal depois de fechar o site (o FAQ cita isso).
- Prazos médios: landing 2 a 5 dias, institucional 5 a 15, loja online 20 a 40, sempre "conforme o escopo". A palavra "escopo" tem um "i" com explicação (`scopeInfo` em `render-site.js`; no HTML estático use `<!--SCOPE:id-->`). A hero diz "3 dias por landing page".
- Projetos: entram Titular (loja Shopify, e-commerce de exemplo) e Mente em Paz (página de vendas, exemplo da landing page). Cota, Império, NeuralDesk e Forge Academy são fictícios: isso só aparece no FAQ da landing; em `SITE_LIST` há `description` para trocar o texto "fictício" do portfólio principal.
- Atendimento: o mundo todo, com foco em Brasília pelo tráfego (FAQ, JSON-LD com Brasil).
- Medição: GA4 `G-C1NJ5J2VQX` só no /site (`lib/analytics.js`, carregado quando o aviso tem `data-analytics`). Consentimento do Google em dois níveis (`consentFor`): medição (`analytics_storage`) ligada por padrão com base em legítimo interesse e desligada por "Recusar"; anúncios (`ad_*`) só com "Aceitar". A política de privacidade (seções 04 e 06) explica isso. Aviso com Aceitar/Recusar, link "Cookies" no rodapé. Conversão: evento `generate_lead` com `method` whatsapp ou formulario. `lead-source.js` guarda gclid/utm na aba e manda no campo "origem" do e-mail do formulário.
- Funil (GA4): `section_view` (`section` = hero, projetos, servicos, processo, investimento, ecossistema, faq), `form_start`, `chat_open`, `chat_message` (a primeira pergunta) e `generate_lead` (com `plan` quando vem do botão de um plano). Cada etapa conta uma vez por página. O chat avisa com os eventos de janela `chat:open` e `chat:ask`. No GA4: registrar `section`, `plan`, `place`, `method` e `service` como dimensões personalizadas (escopo evento) e montar a análise em Explorar → Exploração de funil.
- Planos de manutenção (depois do site no ar): Essencial R$ 150/mês (R$ 200 com painel) e Evolução R$ 400/mês (painel incluso, 5 rodadas, 1 seção nova/mês, relatório). Painel de edição no site institucional: +R$ 1.200 e exige plano ativo. "Pagamento único" quer dizer que não é mensalidade; o 50/50 é só a forma de pagar. Google Ads é acompanhamento mensal à parte, sem valor fixo publicado (a verba vai direto ao Google).
- Projetos fictícios (Cota, Império, NeuralDesk, Forge, Titular) só são ditos assim no FAQ e pelo KAI se perguntarem. Reais: Gisele, Veio, Mente em Paz.
- Chave do PageSpeed: `.env/.env` (`PAGESPEED_API_KEY`), fora do git.
- No Google Ads (já feito): propriedade GA4 "Portfólio - DAVID" vinculada, `generate_lead` importado como conversão principal, URL final `https://davidanchieta.com/site/` (com a barra). O sufixo fica só no nível da conta, então o campo "Sufixo do URL final" do anúncio fica vazio, assim como modelo de rastreamento e parâmetro personalizado. Remover a conversão antiga "Fale conosco" e desmarcar conversões por chamada.
- No Google Ads (referência): vincular a propriedade GA4, marcar `generate_lead` como evento principal e importar como conversão; usar sufixo de URL final `utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_term={keyword}`.

## Chat do /site: KAI

- Mesmo Worker `chat-proxy` e mesmo código do chat, com prompt separado: o `/site` manda `mode: 'site'` (`toPayload` em `src/js/lib/chat.js`) e o Worker usa `SITE_PROMPT`; sem `mode` usa o `SYSTEM_PROMPT` do Fofo (portfólio principal). Nomes, saudação e sugestões por página em `src/js/chat.js` (`NAME`, `GREETING`, `SUGGESTIONS`).
- KAI: sério, acolhedor, sem piadas nem emojis. Fala de sites, valores, prazos, planos, Google Ads, as 4 etapas e os 8 projetos do /site, e só linka `/site/...`, WhatsApp e redes. Não inventa preço final, garantia nem resultado; o que não sabe vai para o WhatsApp.
- Ao mudar preços, prazos, planos ou projetos no /site, atualizar também o `SITE_PROMPT` em `chat-proxy/src/index.js` e rodar `npx wrangler deploy` (commit/push lá também).

## Pendências

- Conferir no celular de verdade o desempenho do notebook 3D e do hero, e rodar o PageSpeed desktop de novo (esperado ~90).
- Google Ads: criar a campanha. Opcional: HSTS na Hostinger.
- Só se quiser busca orgânica: remover o `noindex`, incluir `/site` e as subpáginas no sitemap (SEO sobe para ~100, mas a página passa a concorrer com o portfólio principal).
- Confirmar o "+20 projetos entregues" da hero.
- O `npm run check` (scripts/check.mjs) travava com "Target crashed" e não foi investigado.

## Chatbot e domínio

Se o domínio mudar, atualizar o Worker `chat-proxy` conforme o `CLAUDE.md`. Sem isso o chat responde `Forbidden`.
