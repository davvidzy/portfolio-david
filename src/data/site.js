// Dados compartilhados das páginas /site: capas dos projetos e quais entram.
// O notebook mostra sites; o Marginal entra pelo tema (dashboard web) com uma tela de 16:9.
export const COVER = { marginal: '/projetos/marginal/frame-126.jpg' };
export const KIND = { websites: 'Site', dashboards: 'Dashboard', apps: 'App' };

/** Projetos que aparecem nas páginas /site, cada um com a imagem de capa (`cover`). */
export const siteProjects = (projects) =>
  projects
    .filter((p) => p.slug && (p.category === 'websites' || p.slug === 'marginal') && (COVER[p.slug] || p.media?.src))
    .map((p) => ({ ...p, cover: COVER[p.slug] || p.media.src }));
