import { test, expect } from 'vitest';
import { projects } from '../src/data/projects.js';
import { services } from '../src/data/services.js';
import { renderFilters, renderServiceTabs, renderServicePanels, renderServiceCards } from '../src/js/lib/render-sections.js';

test('filters show counts and All is pressed', () => {
  const html = renderFilters(projects);
  const dashboards = projects.filter((p) => p.category === 'dashboards').length;
  expect(html).toContain(`data-filter="all" aria-pressed="true">Todos<sup>${projects.length}</sup>`);
  expect(html).toContain(`data-filter="dashboards" aria-pressed="false">Dashboards<sup>${dashboards}</sup>`);
});
test('one tab and one panel per service, only first visible', () => {
  expect(renderServiceTabs(services).match(/role="tab"/g)).toHaveLength(3);
  const panels = renderServicePanels(services);
  expect(panels.match(/role="tabpanel"/g)).toHaveLength(3);
  expect(panels.match(/ hidden>/g)).toHaveLength(2);
});

test('titles carry no italic markup', () => {
  expect(renderServiceTabs(services)).not.toContain('<i>');
});
test('each service has one short line and no deliverable list', () => {
  const panels = renderServicePanels(services);
  expect(panels).not.toContain('svc-list');
  services.forEach((sv) => expect(sv.summary.length).toBeLessThanOrEqual(60));
});
test('one card per service, only the first active', () => {
  const html = renderServiceCards(services, projects);
  expect(html.match(/class="svc-card/g)).toHaveLength(3);
  expect(html.match(/data-active/g)).toHaveLength(1);
});

test('every service card shows a real project of the portfolio and links to its page', () => {
  const html = renderServiceCards(services, projects);
  services.forEach((sv) => {
    const real = projects.find((p) => p.slug === sv.project.slug);
    expect(real, `${sv.id} points to a project that exists`).toBeTruthy();
    expect(html).toContain(`href="/${real.slug}"`);
    expect(html).toContain(real.title);
  });
  expect(html).not.toContain('Projeto Cinco');
});

test('service card media is a glass-edge image', () => {
  expect(renderServiceCards(services, projects)).toContain('data-glass');
});
test('service card title row has the line-link structure', () => {
  const html = renderServiceCards(services, projects);
  expect(html).toContain('data-line-link');
  expect(html).toContain('<span class="ll-top"></span>');
});

test('services page: one block per service with its deliverables, and only the page uses them', async () => {
  const { renderServicePage } = await import('../src/js/lib/render-sections.js');
  const html = renderServicePage(services);
  expect(html.match(/class="section sb-block sv-block"/g)).toHaveLength(services.length);
  services.forEach((s) => {
    expect(s.deliverables.length).toBeGreaterThanOrEqual(3);
    expect(html).toContain(`id="${s.id}"`);
    expect(html).toContain(encodeURIComponent(s.message));
  });
  // the home keeps one short line per service
  expect(renderServicePanels(services)).not.toContain('sv-list');
});
