import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { projects } from './src/data/projects.js';
import { services } from './src/data/services.js';
import { testimonials } from './src/data/testimonials.js';
import { renderCard } from './src/js/lib/render-card.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards, renderTestimonials } from './src/js/lib/render-sections.js';

const partial = (name) => readFileSync(resolve('src/partials', `${name}.html`), 'utf8');

/** Fills the <!--MARKERS--> in every page: data-driven sections and the shared partials. */
function sectionsPlugin() {
  const map = {
    '<!--CURTAIN-->': () => partial('curtain'),
    '<!--HEADER-->': () => partial('header'),
    '<!--FOOTER-->': () => partial('footer'),
    '<!--COOKIE-->': () => partial('cookie'),
    '<!--FILTERS-->': () => renderFilters(projects),
    '<!--CARDS-->': () => projects.map((p, i) => renderCard(p, i)).join(''),
    '<!--SERVICE_TABS-->': () => renderServiceTabs(services),
    '<!--SERVICE_PANELS-->': () => renderServicePanels(services),
    '<!--SERVICE_CARDS-->': () => renderServiceCards(services),
    '<!--TESTIMONIALS-->': () => renderTestimonials(testimonials),
  };
  return {
    name: 'sections',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const onHome = /(^|[\\/])index\.html$/.test(ctx.filename) || ctx.path === '/';
        const out = Object.entries(map).reduce((h, [k, fn]) => h.replace(k, fn), html);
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
    rollupOptions: { input: { main: resolve('index.html'), projeto1: resolve('projeto-1.html') } },
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
