import { test, expect } from 'vitest';
import { renderCard } from '../src/js/lib/render-card.js';

const base = {
  id: 'x', title: 'My App', year: '2026', category: 'apps',
  description: 'Desc', media: { type: 'image', src: '/ph.svg' }, size: 'wide',
};

test('renders category chip, title, year and hidden arrow', () => {
  const html = renderCard(base, 3);
  expect(html).toContain('data-category="apps"');
  expect(html).toContain('data-slot="3"');
  expect(html).toContain('<li>Apps</li>');
  expect(html).toContain('My App');
  expect(html).toContain('<time class="project-year">2026</time>');
  expect(html).toContain('aria-hidden="true"');
});
test('slot cycles every 8 cards and defaults to 0', () => {
  expect(renderCard(base)).toContain('data-slot="0"');
  expect(renderCard(base, 9)).toContain('data-slot="1"');
});
test('extra tags become chips and tone class is applied', () => {
  const html = renderCard({ ...base, tags: ['UX/UI design'], tone: 'teal' });
  expect(html).toContain('<li>UX/UI design</li>');
  expect(html).toContain('tone-teal');
});
test('escapes html in title', () => {
  expect(renderCard({ ...base, title: '<b>x</b>' })).toContain('&lt;b&gt;x&lt;/b&gt;');
});
