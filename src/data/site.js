// Dados compartilhados das páginas /site: quais projetos entram, em que ordem, o nome e a etiqueta de cada um.
// Só sites (o Marginal é um painel B2B e não é o que esse visitante compra). A etiqueta diz se o site é de uma empresa real ou autoral.
export const KIND = { websites: 'Site', dashboards: 'Dashboard', apps: 'App' };

/** Ordem, nome na vitrine e etiqueta. Projeto que não está aqui não entra em /site. */
export const SITE_LIST = [
  { slug: 'gisele', name: 'Gisele Anchieta', tag: 'Empresa real' },
  { slug: 'cota-arquitetura', name: 'Cota Arquitetura', tag: 'Empresa real' }, // [confirmar] se não for, use "Autoral"
  { slug: 'veio-marmoraria', name: 'Veio Marmoraria', tag: 'Empresa real' }, // [confirmar] se não for, use "Autoral"
  { slug: 'forge-academy', name: 'Forge Academy', tag: 'Autoral' },
];

/** Projetos que aparecem nas páginas /site, na ordem de SITE_LIST, cada um com a capa leve (`cover`, 1280 px em webp, em public/site/covers; as capas originais do portfólio têm até 1 MB), o `name`, a `tag` e o endereço do site (`url`), que a janela de pré-visualização abre. */
export const siteProjects = (projects) =>
  SITE_LIST.flatMap(({ slug, name, tag }) => {
    const p = projects.find((x) => x.slug === slug && x.category === 'websites' && x.media?.src);
    return p ? [{ ...p, cover: `/site/covers/${slug}.webp`, name, tag, url: p.page?.link?.href ?? null }] : [];
  });
