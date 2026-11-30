import { defineConfig } from 'vite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { services } from './src/data/services.js';
import { testimonials } from './src/data/testimonials.js';
import { renderCard } from './src/js/lib/render-card.js';
import { projectDocument } from './src/js/lib/project-page.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards, renderServicePage, renderTestimonials } from './src/js/lib/render-sections.js';

const DATA = resolve('src/data/projects.js');
const loadProjects = async (bust = '') => (await import(`${pathToFileURL(DATA).href}${bust}`)).projects;
let projects = await loadProjects();

const partial = (name) => readFileSync(resolve('src/partials', `${name}.html`), 'utf8');

// pages that live in their own folder (<name>/index.html) and open without the trailing slash
const CLEAN_PAGES = ['/portfolio', '/servicos', '/sobre', '/contato'];
const TEMPLATE = resolve('src/templates/projeto.html');
const pageFile = (p) => resolve(p.slug, 'index.html');
const pageHtml = (p) => projectDocument(readFileSync(TEMPLATE, 'utf8'), p, projects);

/**
 * Every project gets its page from one template (src/templates/projeto.html) and its fields in
 * src/data/projects.js. The pages (/<slug>) are virtual: no file exists on disk. The dev server
 * answers them from memory and the build takes them as inputs, so they go through the same Vite
 * pipeline (CSS, scripts, markers) as index.html and portfolio/index.html.
 */
function projectPagesPlugin() {
  const bySlug = () => new Map(projects.filter((p) => p.slug).map((p) => [pageFile(p), p]));
  return {
    name: 'project-pages',
    enforce: 'pre',
    resolveId: (id) => (bySlug().has(id) ? id : null),
    load: (id) => (bySlug().has(id) ? pageHtml(bySlug().get(id)) : null),
    // /portfolio and /<slug> (no extension, no trailing slash) open the page in the folder of the same name
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query = ''] = (req.url ?? '').split('?');
        if (CLEAN_PAGES.includes(path) || bySlug().has(resolve(path.slice(1), 'index.html'))) req.url = `${path}/${query && `?${query}`}`;
        next();
      });
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query = ''] = (req.url ?? '').split('?');
        if (CLEAN_PAGES.includes(path)) req.url = `${path}/${query && `?${query}`}`;
        next();
      });
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        const page = [...bySlug()].find(([file]) => url.replace(/\/$/, '') === `/${basename(dirname(file))}`)?.[1];
        if (!page) return next();
        try {
          const html = await server.transformIndexHtml(url, pageHtml(page), req.originalUrl);
          res.setHeader('Content-Type', 'text/html');
          res.end(html);
        } catch (err) {
          next(err);
        }
      });
      // editing the project data or the template reloads the browser
      server.watcher.add([DATA, TEMPLATE]);
      server.watcher.on('change', async (f) => {
        if (![DATA, TEMPLATE].includes(resolve(f))) return;
        projects = await loadProjects(`?t=${Date.now()}`);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

/**
 * 404: an address that is not a page answers with 404.html and status 404, in dev and in preview
 * (in production the host does it with dist/404.html).
 */
function notFoundPlugin() {
  const isUnknownPage = (req) => {
    if (req.method !== 'GET' || !String(req.headers.accept ?? '').includes('text/html')) return false;
    const path = (req.url ?? '').split('?')[0].replace(/\/$/, '') || '/';
    if (path === '/' || /\.[a-z0-9]+$/i.test(path) || path.startsWith('/@') || path.startsWith('/__')) return false;
    const known = ['/portfolio', '/servicos', '/sobre', '/contato', ...projects.filter((p) => p.slug).map((p) => `/${p.slug}`)];
    return !known.includes(path);
  };
  const send = (res, html) => {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html');
    res.end(html);
  };
  return {
    name: 'not-found',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!isUnknownPage(req)) return next();
        try {
          send(res, await server.transformIndexHtml('/404.html', readFileSync(resolve('404.html'), 'utf8')));
        } catch (err) {
          next(err);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = resolve(server.config.build.outDir, '404.html');
        if (!isUnknownPage(req) || !existsSync(file)) return next();
        send(res, readFileSync(file, 'utf8'));
      });
    },
  };
}

/** Fills the <!--MARKERS--> in every page: data-driven sections and the shared partials. */
function sectionsPlugin() {
  const map = () => ({
    '<!--HEAD-->': () => partial('head'),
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
    '<!--SERVICE_PAGE-->': () => renderServicePage(services),
    '<!--TESTIMONIALS-->': () => renderTestimonials(testimonials),
  });
  return {
    name: 'sections',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const onHome = resolve(ctx.filename) === resolve('index.html') || ctx.path === '/';
        const out = Object.entries(map()).reduce((h, [k, fn]) => (h.includes(k) ? h.replace(k, fn) : h), html);
        // links to home sections are "#x" on the home page and "/#x" elsewhere
        return out.replaceAll('__ROOT__', onHome ? '' : '/');
      },
    },
  };
}

export default defineConfig({
  plugins: [projectPagesPlugin(), notFoundPlugin(), sectionsPlugin()],
  optimizeDeps: { include: ['gsap', 'gsap/ScrollTrigger', 'gsap/SplitText', 'gsap/Flip', 'lenis', 'three'] }, // pre-bundled up front: no mid-session reload when three.js loads lazily
  build: {
    chunkSizeWarningLimit: 700, // three.js is lazy-loaded in its own chunk
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        portfolio: resolve('portfolio/index.html'),
        servicos: resolve('servicos/index.html'),
        sobre: resolve('sobre/index.html'),
        notfound: resolve('404.html'),
        contato: resolve('contato/index.html'),
        ...Object.fromEntries(projects.filter((p) => p.slug).map((p) => [p.slug, pageFile(p)])),
      },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
