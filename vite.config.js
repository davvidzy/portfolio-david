import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { services } from './src/data/services.js';
import { testimonials } from './src/data/testimonials.js';
import { renderCard } from './src/js/lib/render-card.js';
import { projectDocument } from './src/js/lib/project-page.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards, renderTestimonials } from './src/js/lib/render-sections.js';

const DATA = resolve('src/data/projects.js');
const loadProjects = async (bust = '') => (await import(`${pathToFileURL(DATA).href}${bust}`)).projects;
let projects = await loadProjects();

const partial = (name) => readFileSync(resolve('src/partials', `${name}.html`), 'utf8');

/**
 * Every project gets its page from one template (src/templates/projeto.html) and its fields in
 * src/data/projects.js. The files (/<slug>.html) are generated here, before the build or dev server
 * start, and are git-ignored.
 */
function writeProjectPages(list) {
  const template = readFileSync(resolve('src/templates/projeto.html'), 'utf8');
  return list.map((p) => {
    const file = resolve(`${p.slug}.html`);
    writeFileSync(file, projectDocument(template, p, list));
    return [p.slug, file];
  });
}
let pages = writeProjectPages(projects);

/** Fills the <!--MARKERS--> in every page: data-driven sections and the shared partials. */
function sectionsPlugin() {
  const map = () => ({
    '<!--CURTAIN-->': () => partial('curtain'),
    '<!--HEADER-->': () => partial('header'),
    '<!--FOOTER-->': () => partial('footer'),
    '<!--COOKIE-->': () => partial('cookie'),
    '<!--FILTERS-->': () => renderFilters(projects),
    '<!--CARDS-->': () => projects.filter((p) => p.featured).map((p, i) => renderCard(p, i)).join(''), // home: featured only
    '<!--CARDS_ALL-->': () => projects.map((p, i) => renderCard(p, i)).join(''), // portfolio page
    '<!--SERVICE_TABS-->': () => renderServiceTabs(services),
    '<!--SERVICE_PANELS-->': () => renderServicePanels(services),
    '<!--SERVICE_CARDS-->': () => renderServiceCards(services),
    '<!--TESTIMONIALS-->': () => renderTestimonials(testimonials),
  });
  return {
    name: 'sections',
    configureServer(server) {
      // editing the project data regenerates the pages and reloads the browser
      server.watcher.add([DATA, resolve('src/templates/projeto.html')]);
      server.watcher.on('change', async (f) => {
        if (![DATA, resolve('src/templates/projeto.html')].includes(resolve(f))) return;
        projects = await loadProjects(`?t=${Date.now()}`);
        pages = writeProjectPages(projects);
        server.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const onHome = /(^|[\\/])index\.html$/.test(ctx.filename) || ctx.path === '/';
        const out = Object.entries(map()).reduce((h, [k, fn]) => (h.includes(k) ? h.replace(k, fn) : h), html);
        // links to home sections are "#x" on the home page and "/#x" elsewhere
        return out.replaceAll('__ROOT__', onHome ? '' : '/');
      },
    },
  };
}

export default defineConfig({
  plugins: [sectionsPlugin()],
  build: {
    chunkSizeWarningLimit: 700, // three.js is lazy-loaded in its own chunk
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        portfolio: resolve('portfolio.html'),
        ...Object.fromEntries(pages.filter(([, f]) => existsSync(f))),
      },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
