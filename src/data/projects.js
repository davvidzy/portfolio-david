export const CATEGORIES = [
  { id: 'websites', label: 'Websites' },
  { id: 'apps', label: 'Apps' },
  { id: 'dashboards', label: 'Dashboards' },
];

const img = { type: 'image', src: '/ph.svg' };

// Placeholder projects: replace with real work.
export const projects = [
  { id: 'p1', tone: 'teal', tags: ['Web development'], title: 'Project One', year: '2026', category: 'websites', size: 'wide', media: img,
    description: 'Placeholder: marketing website, from structure to launch.' },
  { id: 'p2', tone: 'orange', tags: ['Product design'], title: 'Project Two', year: '2026', category: 'apps', size: 'tall', media: img,
    description: 'Placeholder: mobile app, from research to interface.' },
  { id: 'p3', tone: 'ink', tags: ['UX/UI design'], title: 'Project Three', year: '2025', category: 'dashboards', size: 'wide', media: img,
    description: 'Placeholder: analytics dashboard for a product team.' },
  { id: 'p4', tone: 'sand', tags: ['UX/UI design'], title: 'Project Four', year: '2025', category: 'websites', size: 'square', media: img,
    description: 'Placeholder: portfolio website with a custom CMS.' },
  { id: 'p5', tone: 'teal', tags: ['Product design','UX/UI design'], title: 'Project Five', year: '2025', category: 'apps', size: 'wide', media: img,
    description: 'Placeholder: web app for managing daily operations.' },
  { id: 'p6', tone: 'orange', tags: ['Web development'], title: 'Project Six', year: '2024', category: 'dashboards', size: 'square', media: img,
    description: 'Placeholder: admin dashboard with reporting tools.' },
  { id: 'p7', tone: 'ink', tags: ['UX/UI design'], title: 'Project Seven', year: '2024', category: 'websites', size: 'wide', media: img,
    description: 'Placeholder: e-commerce website redesign.' },
  { id: 'p8', tone: 'sand', tags: ['Product design'], title: 'Project Eight', year: '2023', category: 'apps', size: 'tall', media: img,
    description: 'Placeholder: onboarding flow for a fintech app.' },
];
