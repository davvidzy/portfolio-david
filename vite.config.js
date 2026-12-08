import { defineConfig } from 'vite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, dirname, sep } from 'node:path';
import { services } from './src/data/services.js';
import { testimonials } from './src/data/testimonials.js';
import { renderCard } from './src/js/lib/render-card.js';
import { projectDocument, SITE_SCOPE } from './src/js/lib/project-page.js';
import { CATEGORIES } from './src/data/projects.js';
import { createAdminApi } from './scripts/admin-api.mjs';
import { createSizeReader } from './scripts/image-size.mjs';
import { siteProjects } from './src/data/site.js';
import { renderSiteProjects, renderSiteServices, renderSiteTestimonials, scopeInfo } from './src/js/lib/render-site.js';
import { SITE_SERVICES } from './src/data/site-services.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards, renderServicePage, renderTestimonials } from './src/js/lib/render-sections.js';

const DATA = resolve('src/data/projects.json');
const loadProjects = () => JSON.parse(readFileSync(DATA, 'utf8')); // read from disk each time, so edits show up at once
let projects = loadProjects();

/**
 * Public address of the site. `indexable: false` keeps search engines out (noindex + robots.txt
 * Disallow, no sitemap): leave it false while the projects, testimonials and texts are placeholders,
 * and switch it to true when the content is real.
 */
const SITE = { url: 'https://davidanchieta.com', name: 'David', indexable: true };

const partial = (name) => readFileSync(resolve('src/partials', `${name}.html`), 'utf8');

// pages that live in their own folder (<name>/index.html) and open without the trailing slash
const SITE_PAGES = ['/site', '/site/projetos', '/site/servicos', '/site/sobre', '/site/contato', '/site/privacidade']; // landing de anúncio e as páginas internas dela
const CLEAN_PAGES = ['/portfolio', '/servicos', '/sobre', '/contato', '/privacidade', ...SITE_PAGES];
const TEMPLATE = resolve('src/templates/projeto.html');
const TEMPLATE_SITE = resolve('src/templates/projeto-site.html'); // a mesma página de projeto, com o cabeçalho e o rodapé de /site
const pageFile = (p) => resolve(p.slug, 'index.html');
const sitePageFile = (p) => resolve('site/projetos', p.slug, 'index.html');
const readSize = createSizeReader();
/** Size of an image in public/ ("/projetos/x/1.png"), so the pages keep each image's proportions. */
const sizeOf = (src) => (typeof src === 'string' && src.startsWith('/') && !src.includes('..') ? readSize(resolve('public', src.slice(1))) : null);
const pageHtml = (p) => projectDocument(readFileSync(TEMPLATE, 'utf8'), p, projects, sizeOf);
const siteHtml = (p) => projectDocument(readFileSync(TEMPLATE_SITE, 'utf8'), p, siteProjects(projects), sizeOf, SITE_SCOPE);
/** Every virtual project page: file id -> its HTML. The main site has /<slug>, the /site pages have /site/projetos/<slug>. */
const virtualPages = () =>
  new Map([
    ...projects.filter((p) => p.slug).map((p) => [pageFile(p), () => pageHtml(p)]),
    ...siteProjects(projects).map((p) => [sitePageFile(p), () => siteHtml(p)]),
  ]);
const urlOf = (file) => `/${relative(process.cwd(), dirname(file)).replaceAll(sep, '/')}`;

/**
 * Every project gets its page from one template (src/templates/projeto.html) and its fields in
 * src/data/projects.json. The pages (/<slug>) are virtual: no file exists on disk. The dev server
 * answers them from memory and the build takes them as inputs, so they go through the same Vite
 * pipeline (CSS, scripts, markers) as index.html and portfolio/index.html.
 */
function projectPagesPlugin() {
  return {
    name: 'project-pages',
    enforce: 'pre',
    resolveId: (id) => (virtualPages().has(id) ? id : null),
    load: (id) => virtualPages().get(id)?.() ?? null,
    // /portfolio and /<slug> (no extension, no trailing slash) open the page in the folder of the same name
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query = ''] = (req.url ?? '').split('?');
        if (CLEAN_PAGES.includes(path) || virtualPages().has(resolve(path.slice(1), 'index.html'))) req.url = `${path}/${query && `?${query}`}`;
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
        const render = [...virtualPages()].find(([file]) => url.replace(/\/$/, '') === urlOf(file))?.[1];
        if (!render) return next();
        try {
          const html = await server.transformIndexHtml(url, render(), req.originalUrl);
          res.setHeader('Content-Type', 'text/html');
          res.end(html);
        } catch (err) {
          next(err);
        }
      });
      // editing the project data or the templates reloads the browser
      server.watcher.add([DATA, TEMPLATE, TEMPLATE_SITE]);
      server.watcher.on('change', async (f) => {
        if (![DATA, TEMPLATE, TEMPLATE_SITE].includes(resolve(f))) return;
        projects = loadProjects();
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
  const isUnknownPage = (req, extra = []) => {
    if (req.method !== 'GET' || !String(req.headers.accept ?? '').includes('text/html')) return false;
    const path = (req.url ?? '').split('?')[0].replace(/\/$/, '') || '/';
    if (path === '/' || /\.[a-z0-9]+$/i.test(path) || path.startsWith('/@') || path.startsWith('/__')) return false;
    const known = [...CLEAN_PAGES, ...extra, ...projects.filter((p) => p.slug).map((p) => `/${p.slug}`), ...siteProjects(projects).map((p) => `/site/projetos/${p.slug}`)];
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
        if (!isUnknownPage(req, ['/admin'])) return next(); // /admin is the local panel (adminPlugin)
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

/**
 * Local projects panel: /admin in the dev server only (`npm run painel`). Edits src/data/projects.jsonon
 * and uploads images to public/projetos/. It does not exist in the build (apply: 'serve').
 */
function adminPlugin() {
  return {
    name: 'admin-panel',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__admin', createAdminApi({ dataFile: DATA, uploadRoot: resolve('public/projetos'), categories: CATEGORIES }));
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        if (path !== '/admin' && path !== '/admin/') return next();
        try {
          res.setHeader('Content-Type', 'text/html');
          res.end(await server.transformIndexHtml('/admin/', readFileSync(resolve('admin/index.html'), 'utf8')));
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

/** Canonical and social tags in every page, plus robots.txt and sitemap.xml in the build. */
function seoPlugin() {
  const attr = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const pages = () => ['/', '/portfolio', '/servicos', '/sobre', '/contato', '/privacidade', ...projects.filter((p) => p.slug).map((p) => `/${p.slug}`)];
  return {
    name: 'seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const path = (ctx.path ?? '/').split('?')[0].replace(/index\.html$/, '').replace(/\/$/, '') || '/';
        if (path === '/404.html' || path === '/admin') return html; // the 404 page already says noindex; the panel is local
        const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? SITE.name;
        const desc = /<meta\s+name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? ''; // o HTML formatado quebra a tag em linhas
        const url = SITE.url + (path === '/' ? '/' : `${path}/`); // o servidor redireciona /x para /x/: o endereço final é o canônico
        const tags = [
          `<link rel="canonical" href="${attr(url)}">`,
          '<meta property="og:type" content="website">',
          '<meta property="og:locale" content="pt_BR">',
          `<meta property="og:site_name" content="${attr(SITE.name)}">`,
          `<meta property="og:title" content="${title}">`,
          `<meta property="og:description" content="${desc}">`,
          `<meta property="og:url" content="${attr(url)}">`,
          `<meta property="og:image" content="${SITE.url}/og.jpg">`,
          '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
          `<meta property="og:image:alt" content="${attr(SITE.name)}: product designer, UX/UI e desenvolvedor web">`,
          '<meta name="twitter:card" content="summary_large_image">',
          `<meta name="twitter:image" content="${SITE.url}/og.jpg">`,
          ...(SITE.indexable ? [] : ['<meta name="robots" content="noindex,nofollow">']),
        ];
        return html.replace('</head>', `${tags.join('\n')}\n</head>`);
      },
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: SITE.indexable ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
      });
      if (!SITE.indexable) return;
      const urls = pages().map((p) => `  <url><loc>${SITE.url}${p === '/' ? '/' : `${p}/`}</loc></url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
    },
  };
}

/** Fills the <!--MARKERS--> in every page: data-driven sections and the shared partials. */
function sectionsPlugin() {
  const map = () => ({
    '<!--HEAD-->': () => partial('head'),
    '<!--CURTAIN-->': () => partial('curtain'),
    '<!--HEADER-->': () => partial('header'),
    '<!--SITE_HEADER-->': () => partial('site-header'),
    '<!--SITE_FOOTER-->': () => partial('site-footer'),
    '<!--SITE_PROJECTS-->': () => renderSiteProjects(siteProjects(projects)),
    '<!--SITE_SERVICES-->': () => renderSiteServices(SITE_SERVICES, siteProjects(projects)),
    '<!--SITE_TESTIMONIALS-->': () => renderSiteTestimonials(testimonials),
    '<!--FOOTER-->': () => partial('footer').replace('05 / Contato', `${testimonials.length ? '05' : '04'} / Contato`), // the numbering follows the sections that exist
    '<!--COOKIE-->': () => partial('cookie'),
    '<!--SITE_COOKIE-->': () => partial('site-cookie'),
    '<!--FILTERS-->': () => renderFilters(projects),
    '<!--CARDS-->': () => projects.filter((p) => p.featured).map((p, i) => renderCard(p, i)).join(''), // home: featured only
    '<!--CARDS_ALL-->': () => projects.map((p, i) => renderCard(p, i)).join(''), // portfolio page
    '<!--SERVICE_TABS-->': () => renderServiceTabs(services),
    '<!--SERVICE_PANELS-->': () => renderServicePanels(services),
    '<!--SERVICE_CARDS-->': () => renderServiceCards(services, projects),
    '<!--SERVICE_PAGE-->': () => renderServicePage(services),
    '<!--TESTIMONIALS-->': () => renderTestimonials(testimonials, projects),
  });
  return {
    name: 'sections',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const onHome = resolve(ctx.filename) === resolve('index.html') || ctx.path === '/';
        let out = Object.entries(map()).reduce((h, [k, fn]) => (h.includes(k) ? h.replace(k, fn) : h), html);
        out = out.replace(/<!--SCOPE:([\w-]+)-->/g, (_, id) => scopeInfo(id)); // o "i" que explica a palavra escopo
        // no testimonials yet: the whole section is left out instead of showing placeholders
        if (!testimonials.length) out = out.replace(/<section class="section testimonials".*?<\/section>\s*/s, '');
        // links to home sections are "#x" on the home page and "/#x" elsewhere
        const onSite = resolve(ctx.filename) === resolve('site/index.html') || ctx.path === '/site' || ctx.path === '/site/';
        return out.replaceAll('__ROOT__', onHome ? '' : '/').replaceAll('__SITE__', onSite ? '' : '/site');
      },
    },
  };
}

export default defineConfig({
  plugins: [projectPagesPlugin(), adminPlugin(), notFoundPlugin(), sectionsPlugin(), seoPlugin()],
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
        privacidade: resolve('privacidade/index.html'),
        site: resolve('site/index.html'),
        siteProjetos: resolve('site/projetos/index.html'),
        siteServicos: resolve('site/servicos/index.html'),
        siteSobre: resolve('site/sobre/index.html'),
        siteContato: resolve('site/contato/index.html'),
        sitePrivacidade: resolve('site/privacidade/index.html'),
        ...Object.fromEntries(projects.filter((p) => p.slug).map((p) => [p.slug, pageFile(p)])),
        ...Object.fromEntries(siteProjects(projects).map((p) => [`site-${p.slug}`, sitePageFile(p)])),
      },
    },
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
