import { defineConfig } from 'vite';
import { projects } from './src/data/projects.js';
import { services } from './src/data/services.js';
import { testimonials } from './src/data/testimonials.js';
import { renderCard } from './src/js/lib/render-card.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards, renderTestimonials } from './src/js/lib/render-sections.js';

function sectionsPlugin() {
  const map = {
    '<!--FILTERS-->': () => renderFilters(projects),
    '<!--CARDS-->': () => projects.map((p, i) => renderCard(p, i)).join(''),
    '<!--SERVICE_TABS-->': () => renderServiceTabs(services),
    '<!--SERVICE_PANELS-->': () => renderServicePanels(services),
    '<!--SERVICE_CARDS-->': () => renderServiceCards(services),
    '<!--TESTIMONIALS-->': () => renderTestimonials(testimonials),
  };
  return {
    name: 'sections',
    transformIndexHtml: (html) => Object.entries(map).reduce((h, [k, fn]) => h.replace(k, fn), html),
  };
}

export default defineConfig({
  plugins: [sectionsPlugin()],
  build: { chunkSizeWarningLimit: 700 }, // three.js is lazy-loaded in its own chunk
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
