import data from './projects.json' with { type: 'json' };

export const CATEGORIES = [
  { id: 'websites', label: 'Websites' },
  { id: 'apps', label: 'Apps' },
  { id: 'dashboards', label: 'Dashboards' },
];

/**
 * The projects live in projects.json (edit them in the local panel: `npm run painel`, or by hand).
 *
 * Fields of the card (home and portfolio):
 *   id, slug (page address: /<slug>), title, year, category (websites | apps | dashboards),
 *   tags[], tone (placeholder colour), size (wide | square | tall), media ({ type, src }),
 *   description, featured (true = shows on the home)
 *
 * Fields of the project page (optional, everything has a provisional value):
 *   page: {
 *     lead, client, link: { label, href },
 *     services[]  (default: tags),
 *     tools[],
 *     cover: { src, alt },
 *     sections: [{ eyebrow, title, text: ['paragraph', ...] }],
 *     gallery: [[img], [img, img], ...]   // 1 image = wide, 2 = side by side
 *   }
 */
export const projects = data;
