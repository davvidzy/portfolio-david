import { describe, it, expect } from 'vitest';
import { renderSiteProjects } from '../src/js/lib/render-site.js';
import { siteProjects } from '../src/data/site.js';

const projects = [
  { slug: 'gisele', title: 'Gisele', year: '2026', category: 'websites', description: 'Um <b>site</b>', media: { src: '/a.jpg' } },
  { slug: 'velo', title: 'App', year: '2026', category: 'apps', media: { src: '/v.png' } },
  { slug: 'marginal', title: 'Marginal', year: '2025', category: 'dashboards', media: { src: '/pequena.png' } },
  { slug: 'forge-academy', title: 'Forge Academy', year: '2026', category: 'websites', media: { src: '/f.jpg' } },
  { slug: 'cota-arquitetura', title: 'Cota', year: '2026', category: 'websites' },
];

describe('siteProjects', () => {
  it('fica só com os sites da lista, na ordem dela, e só quando há imagem (o Marginal fica de fora)', () => {
    expect(siteProjects(projects).map((p) => p.slug)).toEqual(['gisele', 'titular', 'mente-em-paz', 'neuraldesk', 'forge-academy', 'imperio-joias']);
  });
  it('traz o nome da vitrine e não diz que o projeto é fictício (isso fica só no FAQ)', () => {
    const list = siteProjects(projects);
    expect(list[0].name).toBe('Gisele Anchieta');
    const forge = list.find((p) => p.slug === 'forge-academy');
    expect(forge.page.client).toBe('Forge Academy');
    expect(JSON.stringify(list)).not.toMatch(/fict[ií]ci/i);
  });
});

describe('SITE_EXTRA', () => {
  it('traz os projetos só do /site com capa, endereço do site e página', () => {
    const p = siteProjects([]).find((x) => x.slug === 'neuraldesk');
    expect(p.cover).toBe('/site/covers/neuraldesk.webp');
    expect(p.url).toBe('https://neuraldesk.framer.ai/');
    expect(p.page.content[0].items[0].src).toBe(p.cover);
  });
});

describe('renderSiteProjects', () => {
  const html = renderSiteProjects(siteProjects(projects));
  it('gera um cartão por projeto, apontando para a página dele', () => {
    expect(html.match(/<li /g)).toHaveLength(6);
    expect(html).toContain('href="/site/projetos/gisele"');
    expect(html).toContain('Site · 2026');
  });
  it('escapa o texto vindo dos dados', () => {
    expect(html).not.toContain('<b>site</b>');
    expect(html).toContain('&lt;b&gt;site&lt;/b&gt;');
  });
});
