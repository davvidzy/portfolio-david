// Serviços da página /site/servicos, na ordem em que aparecem. `id` é a âncora (/site/servicos#landing-page).
//   project: slug de um projeto de projects.json (ou de SITE_EXTRA) que serve de exemplo, ou null enquanto não há um:
//            aí a página mostra um espaço marcado "exemplo a adicionar" com a dica em `placeholder`.
//   price:   valor "a partir de" (o mesmo da seção de planos da landing)
//   time:    prazo médio, sempre "conforme o escopo" (a página explica o que é escopo ao lado da palavra).
// A página de vendas é uma landing page mais longa, por isso não é um serviço à parte. O tráfego pago (Google Ads) é vendido
// como acompanhamento mensal depois de fechar o site, não como serviço principal.
export const SITE_SERVICES = [
  {
    id: 'landing-page',
    title: 'Landing page',
    summary: 'Página feita para uma oferta só, curta ou de vendas.',
    description: 'Uma página focada em uma única oferta, pensada para receber anúncios e levar a pessoa a uma ação: pedir orçamento, chamar no WhatsApp ou comprar. Pode ser curta ou uma página de vendas completa, com a oferta, as provas e as dúvidas respondidas.',
    deliverables: ['Adaptada ao celular', 'Estrutura para converter', 'WhatsApp e formulário', 'Publicação e domínio'],
    price: 'R$ 1.300',
    time: '2 a 5 dias',
    message: 'Oi, David! Quero um orçamento de landing page.',
    project: 'mente-em-paz',
  },
  {
    id: 'site-institucional',
    title: 'Site institucional',
    summary: 'Várias páginas que apresentam a sua empresa.',
    description: 'A presença completa da sua empresa na internet: quem é, o que faz, os trabalhos que já entregou e como contratar.',
    deliverables: ['4 páginas principais', 'Adaptado ao celular', 'SEO básico para o Google', 'Publicação e domínio'],
    price: 'R$ 2.000',
    time: '5 a 15 dias',
    message: 'Oi, David! Quero um orçamento de site institucional.',
    project: 'veio-marmoraria',
  },
  {
    id: 'e-commerce',
    title: 'Loja online',
    summary: 'Loja virtual (e-commerce) para vender seus produtos.',
    description: 'Loja virtual para vender seus produtos online, com catálogo, carrinho e pagamento, e um painel para você cuidar dos pedidos.',
    deliverables: ['Catálogo de produtos', 'Carrinho e pagamento', 'Painel para cuidar dos pedidos', 'Publicação e domínio'],
    price: 'R$ 3.500',
    time: '20 a 40 dias',
    message: 'Oi, David! Quero um orçamento de loja online.',
    project: 'titular',
  },
];
