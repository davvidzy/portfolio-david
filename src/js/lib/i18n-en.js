/**
 * English version of every Portuguese text on the site. The pages are written in Portuguese; when the visitor
 * picks English, i18n.js swaps each text for the one below (the key is the Portuguese text, with runs of
 * whitespace collapsed to one space; a <br> splits a text in two, so each half has its own entry).
 *
 * A new text on the site needs a new line here, or it stays in Portuguese in English mode.
 * tests/i18n.test.js lists the ones that are missing.
 */
export const EN = {
  // ---- header, menu, social rail
  'Ir para o conteúdo': 'Skip to content',
  'David, início': 'David, home',
  'Principal': 'Main',
  'Portfólio': 'Portfolio',
  'Serviços': 'Services',
  'Sobre': 'About',
  'Contato': 'Contact',
  'Iniciar um projeto': 'Start a project',
  'Abrir menu': 'Open menu',
  'Fechar menu': 'Close menu',
  'Redes sociais': 'Social media',
  'Tema claro': 'Light theme',

  // ---- chat (Fofo)
  'Dúvidas?': 'Questions?',
  'Abrir chat com o Fofo, assistente do portfólio': "Open chat with Fofo, the portfolio's assistant",
  'Chat com o Fofo': 'Chat with Fofo',
  'Fechar chat': 'Close chat',
  'Pergunte algo...': 'Ask something...',
  'Mensagem': 'Message',
  'Enviar': 'Send',
  'Fofo está digitando': 'Fofo is typing',
  'Só mais um momento, estou caprichando na resposta...': 'Just a moment, I am polishing the answer...',
  'Pode fechar o chat, eu te aviso quando responder.': 'You can close the chat, I will let you know when I reply.',
  'O que o David faz?': 'What does David do?',
  'Ele está disponível para um projeto?': 'Is he available for a project?',
  'Como ele trabalha com os clientes?': 'How does he work with clients?',
  'Oi! Eu sou o Fofo, o estagiário digital deste portfólio. Não sei mexer no Figma sem quebrar os grids, mas sei tudo sobre os projetos, processos e como chamar o dono daqui para conversar. Qual é a sua dúvida?':
    "Hi! I'm Fofo, this portfolio's digital intern. I can't touch Figma without breaking the grids, but I know everything about the projects, the process and how to get in touch with the owner. What's your question?",
  'Você chegou ao limite de perguntas desta visita. Para continuar, fale direto com o David no WhatsApp ou pela página de contato.':
    "You've reached the question limit for this visit. To keep going, talk to David directly on WhatsApp or through the contact page.",
  'Muitas mensagens seguidas. Espere um minuto e tente de novo.': 'Too many messages in a row. Wait a minute and try again.',
  'Não consegui responder agora. Tente de novo em instantes.': "I couldn't answer right now. Try again in a moment.",
  'Formulário de contato': 'Contact form',
  'Protótipo no Figma': 'Prototype in Figma',
  'Ver site': 'View site',

  // ---- hero
  'Oi, eu sou David.': "Hi, I'm David.",
  'Product designer, UX/UI e desenvolvedor web. Desenho e programo websites, apps e dashboards.':
    'Product designer, UX/UI and web developer. I design and code websites, apps and dashboards.',
  'Ver portfólio': 'View portfolio',
  'Arraste para girar o logo 3D': 'Drag to spin the 3D logo',
  '01 / Conversa': '01 / Conversation',
  'Tudo começa': 'Everything starts',
  'com perguntas.': 'with questions.',
  'Antes de abrir o Figma, converso sobre quem vai usar e o que precisa mudar.':
    'Before opening Figma, I talk about who will use it and what needs to change.',
  '02 / Direção': '02 / Direction',
  'Um ponto': 'A point',
  'de vista.': 'of view.',
  'Defino o que construir antes de desenhar como vai parecer.': 'I define what to build before designing how it will look.',
  'Feito para': 'Made for',
  'pessoas.': 'people.',
  'Mapeio a jornada, desenho as telas e monto um protótipo clicável.': 'I map the journey, design the screens and build a clickable prototype.',
  '04 / Código e entrega': '04 / Code and delivery',
  'Depois,': 'Then,',
  'o código.': 'the code.',
  'Construo o que desenhei, com o mesmo cuidado. Os projetos estão logo abaixo.':
    'I build what I designed, with the same care. The projects are right below.',
  'Scroll para baixo': 'Scroll down',
  'Design de produto': 'Product design',
  'Design UX/UI': 'UX/UI design',
  'Desenvolvimento web': 'Web development',

  // ---- home sections
  '01 / Portfólio': '01 / Portfolio',
  'Projetos selecionados': 'Selected projects',
  'Ver todos os projetos': 'View all projects',
  '02 / Serviços': '02 / Services',
  'O que eu faço.': 'What I do.',
  'Como eu trabalho.': 'How I work.',
  'Desenho interfaces e produtos e também os construo.': 'I design interfaces and products, and I build them too.',
  '03 / Sobre': '03 / About',
  'Do rascunho': 'From sketch',
  'ao lançamento.': 'to launch.',
  'Sou o David e trabalho com Product Design, UX/UI e Web Development. Pego o projeto no primeiro rascunho e sigo até a última linha de código, então o que foi desenhado é o que vai ao ar. Estudo engenharia de software para entender o que acontece por baixo da interface e propor soluções que dá para construir.':
    "I'm David and I work with Product Design, UX/UI and Web Development. I take the project from the first sketch to the last line of code, so what was designed is what goes live. I study software engineering to understand what happens under the interface and to propose solutions that can actually be built.",
  '04 / Depoimentos': '04 / Testimonials',
  'Nas palavras deles.': 'In their words.',
  'Depoimentos': 'Testimonials',
  'Depoimento anterior': 'Previous testimonial',
  'Próximo depoimento': 'Next testimonial',
  'carrossel': 'carousel',
  'Foi ótimo trabalhar com o David! Ele entregou um excelente portfólio, comunicou-se bem e atendeu a todas as expectativas. Recomendo sim!':
    'It was great working with David! He delivered an excellent portfolio, communicated well and met every expectation. I definitely recommend him!',

  // ---- services (src/data/services.js)
  'Pesquisa, fluxos e direção antes de qualquer tela.': 'Research, flows and direction before any screen.',
  'Antes de qualquer tela, entendo quem vai usar o produto, qual problema precisa ser resolvido e o que vale a pena construir primeiro.':
    'Before any screen, I understand who will use the product, which problem needs solving and what is worth building first.',
  'Pesquisa com usuários': 'User research',
  'Mapa de jornada e fluxos': 'Journey map and flows',
  'Definição de escopo e prioridades': 'Scope and priorities',
  'Direção de produto': 'Product direction',
  'Oi, David! Quero conversar sobre design de produto.': "Hi, David! I'd like to talk about product design.",
  'Interfaces e protótipos clicáveis antes do código.': 'Interfaces and clickable prototypes before the code.',
  'Transformo o que foi definido em telas, componentes e protótipos clicáveis, para testar a ideia antes de programar.':
    'I turn what was defined into screens, components and clickable prototypes, so the idea can be tested before any code.',
  'Wireframes e protótipo clicável': 'Wireframes and clickable prototype',
  'Interfaces responsivas': 'Responsive interfaces',
  'Design system e biblioteca de componentes': 'Design system and component library',
  'Testes de usabilidade': 'Usability tests',
  'Oi, David! Quero conversar sobre um projeto de UX/UI.': "Hi, David! I'd like to talk about a UX/UI project.",
  'Sites e apps rápidos, fiéis ao design.': 'Fast sites and apps, faithful to the design.',
  'Programo o que desenhei, com o mesmo cuidado, para o resultado final ficar fiel ao design: rápido, acessível e fácil de manter.':
    'I code what I designed, with the same care, so the final result stays faithful to the design: fast, accessible and easy to maintain.',
  'Websites e landing pages': 'Websites and landing pages',
  'Web apps e dashboards': 'Web apps and dashboards',
  'Animações e microinterações': 'Animations and microinteractions',
  'Publicação e ajustes depois do lançamento': 'Publishing and adjustments after launch',
  'Oi, David! Quero conversar sobre desenvolvimento web.': "Hi, David! I'd like to talk about web development.",

  // ---- footer, cookie notice
  '04 / Contato': '04 / Contact',
  '05 / Contato': '05 / Contact',
  'Tem um projeto': 'Got a project',
  'em mente?': 'in mind?',
  'Conte o que você precisa. O caminho mais rápido é o WhatsApp.': 'Tell me what you need. The fastest way is WhatsApp.',
  'Chamar no WhatsApp': 'Message on WhatsApp',
  'Privacidade': 'Privacy',
  'Privacidade.': 'Privacy.',
  'Este site não usa cookies de análise nem de publicidade. Só guarda no seu navegador a escolha feita aqui. Se você usar o chat, suas mensagens são enviadas a um serviço de IA para gerar as respostas.':
    'This site uses no analytics or advertising cookies. It only stores the choice made here in your browser. If you use the chat, your messages are sent to an AI service to generate the replies.',
  'Política de privacidade': 'Privacy policy',
  'Entendi': 'Got it',

  // ---- portfolio page
  'Início': 'Home',
  'Todos os projetos: websites, apps e dashboards.': 'All projects: websites, apps and dashboards.',
  'Projetos': 'Projects',
  'Filtrar projetos por categoria': 'Filter projects by category',
  'Todos': 'All',
  'Nenhum projeto nesta categoria ainda.': 'No projects in this category yet.',

  // ---- services page
  'Desenho interfaces e produtos e também os construo. Do primeiro rascunho à última linha de código, para o que foi desenhado chegar ao ar do jeito que foi pensado.':
    'I design interfaces and products, and I build them too. From the first sketch to the last line of code, so what was designed goes live the way it was thought out.',
  'Conversar sobre isso': 'Talk about this',
  'Como eu trabalho': 'How I work',
  'Conversa': 'Conversation',
  'Começamos entendendo o seu negócio, quem vai usar o produto e o que precisa mudar. Sem enrolação e sem jargão.':
    'We start by understanding your business, who will use the product and what needs to change. No fluff and no jargon.',
  'Direção': 'Direction',
  'Defino o que construir primeiro, o caminho e o prazo, para que cada etapa tenha um objetivo claro.':
    'I define what to build first, the path and the timeline, so every stage has a clear goal.',
  'Desenho os fluxos e as telas e monto um protótipo clicável. Você vê e testa antes de qualquer código.':
    'I design the flows and screens and build a clickable prototype. You see it and test it before any code.',
  'Código e entrega': 'Code and delivery',
  'Construo o que foi aprovado, publico e acompanho os ajustes depois do lançamento.':
    'I build what was approved, publish it and follow the adjustments after launch.',
  'Próximo passo': 'Next step',

  // ---- about page
  'Sou product designer, UX/UI designer e desenvolvedor web. Desenho e programo websites, apps e dashboards, da pesquisa ao lançamento, e estudo engenharia de software para entender o que acontece por baixo da interface.':
    'I am a product designer, UX/UI designer and web developer. I design and code websites, apps and dashboards, from research to launch, and I study software engineering to understand what happens under the interface.',
  'Ver meu LinkedIn': 'View my LinkedIn',
  'David Anchieta na formatura, de beca e capelo, segurando o canudo': 'David Anchieta at graduation, in gown and cap, holding the diploma',
  'Em resumo': 'In short',
  'roles em uma pessoa:': 'roles in one person:',
  'Estudante': 'Student',
  'de Engenharia de Software': 'of Software Engineering',
  'O que importa para mim': 'What matters to me',
  'Pessoas antes de telas': 'People before screens',
  'Começo ouvindo quem vai usar o produto. Entender o problema vem antes de escolher cores, fontes ou estilo.':
    'I start by listening to who will use the product. Understanding the problem comes before choosing colors, fonts or style.',
  'Design e código na mesma mão': 'Design and code in the same hands',
  'Desenho e programo, então o que foi pensado no protótipo chega ao navegador do jeito que foi desenhado, com os mesmos componentes, espaçamentos e animações.':
    'I design and I code, so what was imagined in the prototype reaches the browser the way it was drawn, with the same components, spacing and animations.',
  'Clareza e simplicidade': 'Clarity and simplicity',
  'Uma ideia por tela e uma ação principal por página. Texto direto, interface fácil de entender e movimento só onde ajuda a explicar.':
    'One idea per screen and one main action per page. Direct text, an interface that is easy to understand and motion only where it helps explain.',
  'Aprender o tempo todo': 'Always learning',
  'A engenharia de software me mostra o que acontece por baixo da interface. Isso me ajuda a propor soluções que o time consegue construir, manter e fazer crescer.':
    'Software engineering shows me what happens under the interface. That helps me propose solutions the team can build, maintain and grow.',
  'Ver o portfólio': 'View the portfolio',

  // ---- contact page
  'Vamos fazer': "Let's make",
  'algo juntos.': 'something together.',
  'Conte o que você está construindo, o que precisa e o prazo. Um resumo, algumas referências ou só uma ideia inicial já são um bom começo.':
    "Tell me what you're building, what you need and the deadline. A summary, a few references or just an initial idea is already a good start.",
  'Campos marcados com * são obrigatórios.': 'Fields marked with * are required.',
  'Nome *': 'First name *',
  'Sobrenome *': 'Last name *',
  'Empresa / nome do projeto': 'Company / project name',
  'E-mail *': 'Email *',
  'WhatsApp / telefone': 'WhatsApp / phone',
  'Tipo de projeto *': 'Project type *',
  'Selecione uma opção': 'Select an option',
  'Design de produto / UX/UI': 'Product design / UX/UI',
  'Outro': 'Other',
  'Mensagem *': 'Message *',
  'Concordo em ser contatado por e-mail ou WhatsApp sobre esta mensagem. *': 'I agree to be contacted by email or WhatsApp about this message. *',
  'Não preencha este campo': 'Do not fill in this field',
  'Enviar mensagem': 'Send message',
  'Outras formas de contato': 'Other ways to get in touch',
  'Localização': 'Location',
  'Redes': 'Social',
  // form messages (lib/contact-form.js)
  'Informe seu nome.': 'Enter your first name.',
  'Informe seu sobrenome.': 'Enter your last name.',
  'Informe seu e-mail.': 'Enter your email.',
  'Esse e-mail não parece válido.': "That email doesn't look valid.",
  'Esse número não parece válido. Use DDD e número, ex.: (61) 90000-0000.': "That number doesn't look valid. Use area code and number, e.g. (61) 90000-0000.",
  'Escolha o tipo de projeto.': 'Choose the project type.',
  'Conte um pouco sobre o projeto (mínimo de 10 caracteres).': 'Tell me a little about the project (at least 10 characters).',
  'Marque para eu poder responder.': 'Check this so I can reply.',
  'Confira os campos marcados.': 'Check the marked fields.',
  'Enviando...': 'Sending...',
  'Mensagem enviada. Obrigado! Respondo em breve.': 'Message sent. Thank you! I will reply soon.',
  'Muitas mensagens em pouco tempo. Tente de novo mais tarde ou fale comigo pelo WhatsApp.': 'Too many messages in a short time. Try again later or reach me on WhatsApp.',
  'Não consegui validar os campos. Confira e tente de novo.': "I couldn't validate the fields. Check them and try again.",
  'Não consegui enviar agora. Tente de novo em instantes ou fale comigo pelo WhatsApp.': "I couldn't send it right now. Try again in a moment or reach me on WhatsApp.",

  // ---- privacy page
  'Como cuido': 'How I look after',
  'dos seus dados.': 'your data.',
  'Este site é um portfólio. Coleto o mínimo para responder você, e aqui está o que acontece com cada informação.':
    'This site is a portfolio. I collect the minimum needed to reply to you, and here is what happens to each piece of information.',
  '01 / Quem sou': '01 / Who I am',
  'Responsável pelos dados': 'Data controller',
  'O responsável pelos dados deste site é David Anchieta, de Brasília, DF. Para qualquer assunto sobre privacidade, escreva para':
    'The data controller of this site is David Anchieta, from Brasília, DF, Brazil. For anything about privacy, write to',
  '02 / Formulário': '02 / Form',
  'Quando você envia o formulário, uso nome, sobrenome, e-mail, empresa (se você informar), tipo de projeto e mensagem apenas para responder ao seu contato. A mensagem é enviada pelo serviço Web3Forms, que a repassa por e-mail para a minha caixa de entrada. Os dados não são vendidos nem usados para outra finalidade. A base legal é o seu consentimento, marcado no próprio formulário.':
    'When you send the form, I use your first name, last name, email, company (if you provide it), project type and message only to reply to you. The message is sent through the Web3Forms service, which forwards it by email to my inbox. The data is not sold or used for any other purpose. The legal basis is your consent, given in the form itself.',
  'Guardo a conversa enquanto ela for necessária para o projeto ou para cumprir obrigações legais, e apago depois, ou antes, se você pedir.':
    'I keep the conversation for as long as it is needed for the project or to meet legal obligations, and delete it afterwards, or sooner if you ask.',
  'As mensagens que você escreve no chat são enviadas a um servidor intermediário (Cloudflare) e a um serviço de inteligência artificial do Google (Gemini) para gerar as respostas. O Google trata esse conteúdo conforme a política dele.':
    "The messages you write in the chat are sent to an intermediate server (Cloudflare) and to a Google artificial intelligence service (Gemini) to generate the replies. Google handles this content according to its own policy.",
  'Não escreva dados pessoais, senhas ou informações sensíveis no chat. O servidor limita a quantidade de perguntas por visitante, e o site não guarda a conversa no seu navegador depois que você fecha a página.':
    'Do not write personal data, passwords or sensitive information in the chat. The server limits the number of questions per visitor, and the site does not keep the conversation in your browser after you close the page.',
  'Cookies e armazenamento': 'Cookies and storage',
  'Não uso cookies de análise nem de publicidade, e não há ferramenta de métricas no site. As fontes são servidas pelo próprio site.':
    'I use no analytics or advertising cookies, and there is no metrics tool on the site. The fonts are served by the site itself.',
  'Guardo no seu navegador apenas a sua escolha no aviso de privacidade, o tema e o idioma que você escolheu e um sinalizador temporário da animação de transição entre páginas, que some quando você fecha a aba.':
    'I only store in your browser your choice on the privacy notice, your theme and language choices, and a temporary flag for the page transition animation, which disappears when you close the tab.',
  '05 / Terceiros': '05 / Third parties',
  'Hospedagem e links externos': 'Hosting and external links',
  'O site fica na Hostinger, que registra dados técnicos de acesso (como IP e navegador) para segurança e funcionamento. O formulário usa o Web3Forms, que também trata a mensagem enviada e aplica filtros contra spam.':
    'The site is hosted by Hostinger, which records technical access data (such as IP and browser) for security and operation. The form uses Web3Forms, which also handles the message sent and applies spam filters.',
  'Os links para WhatsApp, Instagram, LinkedIn, Figma e para os sites dos projetos levam a serviços de terceiros, cada um com a sua própria política de privacidade.':
    'The links to WhatsApp, Instagram, LinkedIn, Figma and the project websites lead to third-party services, each with its own privacy policy.',
  '06 / Seus direitos': '06 / Your rights',
  'O que você pode pedir': 'What you can ask for',
  'Pela Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode pedir a confirmação de que trato dados seus, o acesso a eles, a correção, a eliminação, a portabilidade, a informação sobre com quem são compartilhados e a revogação do consentimento.':
    'Under the Brazilian General Data Protection Law (Law 13.709/2018), you can ask for confirmation that I process your data, access to it, correction, deletion, portability, information about who it is shared with and the withdrawal of consent.',
  'É só escrever para o e-mail acima. Respondo em até 15 dias.': 'Just write to the email above. I reply within 15 days.',
  '07 / Atualizações': '07 / Updates',
  'Quando isto muda': 'When this changes',
  'Última atualização: 6 de dezembro de 2026. Se algo mudar, a data muda aqui.': 'Last updated: December 6, 2026. If anything changes, the date changes here.',

  // ---- 404
  'Erro 404': 'Error 404',
  'Página não encontrada.': 'Page not found.',
  'O endereço que você tentou abrir não existe ou mudou de lugar. Volte para o início ou veja os projetos.':
    'The address you tried to open does not exist or has moved. Go back to the start or see the projects.',
  'Voltar para a home': 'Back to home',
  'Ver os projetos': 'See the projects',

  // ---- project pages
  'Tipo': 'Type',
  'Cliente': 'Client',
  'Ano': 'Year',
  'Ferramentas utilizadas': 'Tools used',
  'Próximo projeto': 'Next project',
  'Fim': 'End',
  'Voltar ao portfólio': 'Back to the portfolio',
  'Ver o projeto': 'View the project',
  'Ver projeto': 'View project',
  'Reproduzir vídeo': 'Play video',
  'Pausar vídeo': 'Pause video',
  'Website institucional': 'Corporate website',
  'Landing Page': 'Landing page',
  'Cliente (preencher)': 'Client (to fill in)',

  // ---- project data (src/data/projects.json)
  'Um projeto visualmente atrativo, com animações fluidas e diferenciadas.': 'A visually striking project with fluid, distinctive animations.',
  'Projeto conceitual para um escritório fictício, criado como template para escritórios de arquitetura reais.':
    'A concept project for a fictional office, created as a template for real architecture firms.',
  'Cota Arquitetura (fictício)': 'Cota Arquitetura (fictional)',
  'Página Processo | Projetos - Desktop': 'Process | Projects pages - Desktop',
  'Página Escritório - Desktop': 'Office page - Desktop',
  'Home page | Menu - Responsivo': 'Home page | Menu - Responsive',
  'Página Projetos, Escritório - Responsivo': 'Projects and Office pages - Responsive',
  'Website leve que põe o resultado do cliente em primeiro plano.': "A lightweight website that puts the client's results front and center.",
  'Painel ADM - CMS': 'Admin panel - CMS',
  'O processo': 'The process',
  'Antes da implementação, cada pixel é medido.': 'Before implementation, every pixel is measured.',
  'App moderno e intuitivo, do conceito ao protótipo.': 'A modern, intuitive app, from concept to prototype.',
  'Design completo de um app moderno e intuitivo: da definição do produto às telas e a um protótipo navegável no Figma.':
    'Complete design of a modern, intuitive app: from defining the product to the screens and a navigable prototype in Figma.',
  'Portfólio criado para uma profissional UX Designer': 'A portfolio created for a UX Designer',
  'Portfólio website criado para a profissional': 'A portfolio website created for the professional',
  'Dashboard leve, clara e objetiva.': 'A light, clear and objective dashboard.',
  'Tela de login': 'Login screen',
  'Esse projeto foi criado com o objetivo de ser uma dashboard diferente. Priorizei nesse design a leveza, a clareza nas informações e a objetividade.':
    'This project was created to be a different kind of dashboard. In this design I prioritized lightness, clarity of information and objectivity.',
  'Landing page para uma escola fictícia, feita no Framer.': 'A landing page for a fictional school, built in Framer.',
  'Forge Academy (fictício)': 'Forge Academy (fictional)',

  // ---- page titles and descriptions
  'David | Product Designer, UX/UI Designer e Desenvolvedor Web': 'David | Product Designer, UX/UI Designer and Web Developer',
  'David é product designer, UX/UI designer e desenvolvedor web. Websites, apps e dashboards, da pesquisa ao lançamento.':
    'David is a product designer, UX/UI designer and web developer. Websites, apps and dashboards, from research to launch.',
  'Portfólio | David, Product Designer': 'Portfolio | David, Product Designer',
  'Portfólio de David: websites, apps e dashboards de product design, UX/UI e desenvolvimento web.':
    "David's portfolio: websites, apps and dashboards in product design, UX/UI and web development.",
  'Serviços | David, Product Designer': 'Services | David, Product Designer',
  'Serviços de David: design de produto, design UX/UI e desenvolvimento web. Da pesquisa ao lançamento, com design e código na mesma mão.':
    "David's services: product design, UX/UI design and web development. From research to launch, with design and code in the same hands.",
  'Sobre | David, Product Designer': 'About | David, Product Designer',
  'David Anchieta: UX/UI, product design e desenvolvimento web, e estudante de engenharia de software. Conheça quem desenha e programa os projetos.':
    'David Anchieta: UX/UI, product design and web development, and software engineering student. Meet the person who designs and codes the projects.',
  'Contato | David, Product Designer': 'Contact | David, Product Designer',
  'Fale com David: conte o que você está construindo, o que precisa e o prazo. Websites, apps e dashboards.':
    "Talk to David: tell him what you're building, what you need and the deadline. Websites, apps and dashboards.",
  'Privacidade | David, Product Designer': 'Privacy | David, Product Designer',
  'Como este site trata os seus dados: formulário de contato, chat com IA, cookies e os seus direitos pela LGPD.':
    'How this site handles your data: contact form, AI chat, cookies and your rights under the LGPD.',
  'Página não encontrada | David': 'Page not found | David',
};

/** Texts with a number or a name inside: [pattern, replacement] (the replacement may use $1, $2). */
export const PATTERNS = [
  [/^Abrir chat com o Fofo, (\d+) resposta nova$/, 'Open chat with Fofo, $1 new reply'],
  [/^(\d+) de (\d+)$/, '$1 of $2'],
  [/^Ver o projeto (.+)$/, 'View the project $1'],
  [/^Capa do (.+)$/, 'Cover of $1'],
  [/^Imagem do (.+)$/, 'Image of $1'],
  [/^(.+) \(imagem provisória\)$/, '$1 (placeholder image)'],
  [/^Contato pelo site: (.+)$/, 'Contact from the site: $1'],
];
