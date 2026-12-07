import { describe, it, expect } from 'vitest';
import { renderSiteProjects } from '../src/js/lib/render-site.js';
import { siteProjects, COVER } from '../src/data/site.js';

const projects = [
  { slug: 'a', title: 'Site A', year: '2026', category: 'websites', description: 'Um <b>site</b>', media: { src: '/a.jpg' } },
  { slug: 'velo', title: 'App', year: '2026', category: 'apps', media: { src: '/v.png' } },
  { slug: 'marginal', title: 'Marginal', year: '2025', category: 'dashboards', media: { src: '/pequena.png' } },
  { slug: 'sem-imagem', title: 'Sem imagem', year: '2026', category: 'websites' },
];

describe('siteProjects', () => {
  it('fica com os sites e o Marginal, e só quando há imagem', () => {
    expect(siteProjects(projects).map((p) => p.slug)).toEqual(['a', 'marginal']);
  });
  it('usa a capa própria do Marginal', () => {
    expect(siteProjects(projects).find((p) => p.slug === 'marginal').cover).toBe(COVER.marginal);
  });
});

describe('renderSiteProjects', () => {
  const html = renderSiteProjects(siteProjects(projects));
  it('gera um cartão por projeto, apontando para a página dele', () => {
    expect(html.match(/<li /g)).toHaveLength(2);
    expect(html).toContain('href="/site/projetos/a"');
    expect(html).toContain('Site · 2026');
    expect(html).toContain('Dashboard · 2025');
  });
  it('escapa o texto vindo dos dados', () => {
    expect(html).not.toContain('<b>site</b>');
    expect(html).toContain('&lt;b&gt;site&lt;/b&gt;');
  });
});
