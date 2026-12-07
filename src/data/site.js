// Dados compartilhados das páginas /site: quais projetos entram, em que ordem, o nome e a etiqueta de cada um.
// Só sites (o Marginal é um painel B2B e não é o que esse visitante compra). A etiqueta diz se o site é de uma empresa real ou autoral.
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
];

/** Ordem, nome na vitrine e etiqueta. Projeto que não está aqui não entra em /site. Com 6 a fila circular não passa pelo meio da tela: o salto fica fora da vista. */
export const SITE_LIST = [
  { slug: 'gisele', name: 'Gisele Anchieta', tag: 'Empresa real' },
  { slug: 'cota-arquitetura', name: 'Cota Arquitetura', tag: 'Empresa real' }, // [confirmar] se não for, use "Autoral"
  { slug: 'veio-marmoraria', name: 'Veio Marmoraria', tag: 'Empresa real' }, // [confirmar] se não for, use "Autoral"
  { slug: 'neuraldesk', name: 'NeuralDesk', tag: 'Autoral' }, // [confirmar]
  { slug: 'forge-academy', name: 'Forge Academy', tag: 'Autoral' },
  { slug: 'imperio-joias', name: 'Império Joias', tag: 'Empresa real' }, // [confirmar]
];

/** Projetos que aparecem nas páginas /site, na ordem de SITE_LIST, cada um com a capa leve (`cover`, 1280 px em webp, em public/site/covers; as capas originais do portfólio têm até 1 MB), o `name`, a `tag` e o endereço do site (`url`), que a janela de pré-visualização abre. */
export const siteProjects = (projects) =>
  SITE_LIST.flatMap(({ slug, name, tag }) => {
    const p = [...projects, ...SITE_EXTRA].find((x) => x.slug === slug && x.category === 'websites' && x.media?.src);
    return p ? [{ ...p, cover: `/site/covers/${slug}.webp`, name, tag, url: p.page?.link?.href ?? null }] : [];
  });
