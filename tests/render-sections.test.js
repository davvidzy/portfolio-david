import { test, expect } from 'vitest';
import { projects } from '../src/data/projects.js';
import { services } from '../src/data/services.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards } from '../src/js/lib/render-sections.js';

test('filters show counts and All is pressed', () => {
  const html = renderFilters(projects);
  expect(html).toContain('data-filter="all" aria-pressed="true">Todos<sup>8</sup>');
  expect(html).toContain('data-filter="dashboards" aria-pressed="false">Dashboards<sup>2</sup>');
});
test('one tab and one panel per service, only first visible', () => {
  expect(renderServiceTabs(services).match(/role="tab"/g)).toHaveLength(3);
  const panels = renderServicePanels(services);
  expect(panels.match(/role="tabpanel"/g)).toHaveLength(3);
  expect(panels.match(/ hidden>/g)).toHaveLength(2);
});

test('service tab title keeps the last word in italic', () => {
  expect(renderServiceTabs(services)).toContain('<i>');
});
test('one card per service, only the first active', () => {
  const html = renderServiceCards(services);
  expect(html.match(/class="svc-card/g)).toHaveLength(3);
  expect(html.match(/data-active/g)).toHaveLength(1);
});

test('portuguese service tab: last word in italic', () => {
  expect(renderServiceTabs(services)).toContain('<i><span class="roll"><span>produto</span>');
});
test('service card media is a glass-edge image', () => {
  expect(renderServiceCards(services)).toContain('data-glass');
});
