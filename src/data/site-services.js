// Serviços da página /site/servicos, na ordem em que aparecem. `id` é a âncora (/site/servicos#landing-page).
//   project: slug de um projeto de projects.json que serve de exemplo, ou null enquanto não há um:
//            aí a página mostra um espaço marcado "exemplo a adicionar" com a dica em `placeholder`.
export const SITE_SERVICES = [
  {
    id: 'landing-page',
    title: 'Landing page',
    summary: 'Página curta, feita para uma oferta só.',
    description: 'Uma página focada em uma única oferta, pensada para receber anúncios e levar a pessoa a uma ação: pedir orçamento, chamar no WhatsApp ou comprar.',
    deliverables: ['Adaptada ao celular', 'Estrutura para converter', 'WhatsApp e formulário', 'Publicação e domínio'],
    message: 'Oi, David! Quero um orçamento de landing page.',
    project: null,
    placeholder: 'Adicionar aqui uma landing page de exemplo',
  },
  {
    id: 'site-institucional',
    title: 'Site institucional',
    summary: 'Várias páginas que apresentam a sua empresa.',
    description: 'A presença completa da sua empresa na internet: quem é, o que faz, os trabalhos que já entregou e como contratar.',
    deliverables: ['4 páginas principais', 'Adaptado ao celular', 'SEO básico para o Google', 'Publicação e domínio'],
    message: 'Oi, David! Quero um orçamento de site institucional.',
    project: 'veio-marmoraria',
  },
  {
    id: 'pagina-de-vendas',
    title: 'Página de vendas',
    summary: 'Página longa que explica, prova e vende.',
    description: 'Estrutura longa de persuasão para vender um produto ou serviço específico: a oferta, as provas, as dúvidas respondidas e o botão de compra.',
    deliverables: ['Texto e estrutura de venda', 'Oferta, provas e dúvidas', 'Compra ou WhatsApp', 'Pronta para tráfego pago'],
    message: 'Oi, David! Quero um orçamento de página de vendas.',
    project: 'forge-academy',
  },
  {
    id: 'e-commerce',
    title: 'E-commerce',
    summary: 'Loja virtual para vender seus produtos online.',
    description: 'Loja virtual para vender seus produtos online, com catálogo, carrinho e pagamento, e um painel para você cuidar dos pedidos.',
    deliverables: ['Catálogo de produtos', 'Carrinho e pagamento', 'Painel para cuidar dos pedidos', 'Publicação e domínio'],
    message: 'Oi, David! Quero um orçamento de e-commerce.',
    project: null,
    placeholder: 'Adicionar aqui uma loja virtual de exemplo',
  },
  {
    id: 'trafego-pago',
    title: 'Tráfego pago',
    summary: 'Anúncios no Google que levam visitas ao site.',
    description: 'Anúncios no Google para o seu site receber visitas de quem já procura o que você vende, com acompanhamento do que vira contato.',
    deliverables: ['Campanhas no Google', 'Acompanhamento de cliques e contatos', 'Ajustes com base nos números', 'Funciona com landing page ou site'],
    message: 'Oi, David! Quero um orçamento de tráfego pago.',
    project: null,
    placeholder: 'Adicionar aqui um resultado de campanha (print do painel do Google Ads)',
  },
];
