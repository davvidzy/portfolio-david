// Dados compartilhados das páginas /site: quais projetos entram, em que ordem, o nome e a etiqueta de cada um.
// Só sites (o Marginal é um painel B2B e não é o que esse visitante compra).
export const KIND = { websites: 'Site', dashboards: 'Dashboard', apps: 'App' };

/**
 * Projetos que só existem em /site (não estão no portfólio do site principal): o mesmo formato de projects.json, só o que as páginas usam.
 * Capa leve em public/site/covers/<slug>.webp (sem o selo "Made in Framer").
 */
const extra = ({ slug, title, description, type, href, tools, alt }) => {
  const cover = `/site/covers/${slug}.webp`;
  return {
    id: `site-${slug}`,
    slug,
    title,
    year: '2026',
    category: 'websites',
    tags: ['Product Design', 'Web Development'],
    tone: 'teal',
    size: 'wide',
    media: { type: 'image', src: cover },
    description,
    page: {
      content: [{ type: 'media', items: [{ src: cover, ratio: '16:9' }] }],
      layout: 'masonry',
      client: title,
      type,
      link: { href, label: 'Ver projeto' },
      tools,
      cover: { src: cover, alt },
    },
  };
};
export const SITE_EXTRA = [
  extra({ slug: 'imperio-joias', title: 'Império Joias', description: 'Site para quem quer vender ouro e joias: a avaliação é explicada e o contato vai direto para um avaliador.', type: 'Website institucional', href: 'https://imperiojoias.framer.website/', tools: ['Framer'], alt: 'Capa do site Império Joias' }),
  extra({ slug: 'neuraldesk', title: 'NeuralDesk', description: 'Landing page de um produto de IA para equipes, com a oferta, o plano e o teste grátis em destaque.', type: 'Landing page', href: 'https://neuraldesk.framer.ai/', tools: ['Framer'], alt: 'Capa da landing page NeuralDesk' }),
  extra({ slug: 'titular', title: 'Titular', description: 'Loja virtual de camisas de futebol: clubes, seleções e retrô, com medida em centímetros e prazo calculado pelo CEP.', type: 'Loja online', href: 'https://titular-ecommerce.vercel.app/', tools: ['Shopify', 'Liquid'], alt: 'Capa da loja online Titular' }),
  extra({ slug: 'mente-em-paz', title: 'Mente em Paz', description: 'Página de vendas de áudios guiados para desacelerar os pensamentos e relaxar antes de dormir.', type: 'Landing page de vendas', href: 'https://menteempaz.com.br/', tools: ['React', 'TypeScript', 'Tailwind CSS'], alt: 'Capa da página de vendas Mente em Paz' }),
];

/**
 * Ordem e nome na vitrine. Projeto que não está aqui não entra em /site.
 * `description` (opcional) troca o texto do portfólio principal: aqui não se diz que o projeto é fictício, isso fica só no FAQ da landing.
 */
export const SITE_LIST = [
  { slug: 'gisele', name: 'Gisele Anchieta' },
  { slug: 'titular', name: 'Titular' },
  { slug: 'mente-em-paz', name: 'Mente em Paz' },
  { slug: 'veio-marmoraria', name: 'Veio Marmoraria' },
  { slug: 'cota-arquitetura', name: 'Cota Arquitetura', description: 'Site institucional para escritório de arquitetura, com os projetos em destaque e contato direto.' },
  { slug: 'neuraldesk', name: 'NeuralDesk' },
  { slug: 'forge-academy', name: 'Forge Academy', description: 'Landing page para uma escola, feita no Framer.' },
  { slug: 'imperio-joias', name: 'Império Joias' },
];

/** Projetos que aparecem nas páginas /site, na ordem de SITE_LIST, cada um com a capa leve (`cover`, 1280 px em webp, em public/site/covers; as capas originais do portfólio têm até 1 MB), o `name` e o endereço do site (`url`), que a janela de pré-visualização abre. */
export const siteProjects = (projects) =>
  SITE_LIST.flatMap(({ slug, name, description }) => {
    const p = [...projects, ...SITE_EXTRA].find((x) => x.slug === slug && x.category === 'websites' && x.media?.src);
    if (!p) return [];
    const page = { ...p.page, client: name, ...(description && { lead: description }) };
    return [{ ...p, page, description: description ?? p.description, cover: `/site/covers/${slug}.webp`, name, url: p.page?.link?.href ?? null }];
  });
