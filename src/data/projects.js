export const CATEGORIES = [
  { id: 'websites', label: 'Websites' },
  { id: 'apps', label: 'Apps' },
  { id: 'dashboards', label: 'Dashboards' },
];

const img = { type: 'image', src: '/ph.svg' };

// Projetos provisórios: troque pelos trabalhos reais. `href` é opcional (só o Projeto Um tem página).
export const projects = [
  { id: 'p1', tone: 'teal', tags: ['Desenvolvimento web'], title: 'Projeto Um', year: '2026', category: 'websites', size: 'wide', media: img, href: '/projeto-1.html',
    description: 'Provisório: website institucional, da estrutura ao lançamento.' },
  { id: 'p2', tone: 'orange', tags: ['Design de produto'], title: 'Projeto Dois', year: '2026', category: 'apps', size: 'tall', media: img,
    description: 'Provisório: aplicativo mobile, da pesquisa à interface.' },
  { id: 'p3', tone: 'ink', tags: ['Design UX/UI'], title: 'Projeto Três', year: '2025', category: 'dashboards', size: 'wide', media: img,
    description: 'Provisório: dashboard de análise para uma equipe de produto.' },
  { id: 'p4', tone: 'sand', tags: ['Design UX/UI'], title: 'Projeto Quatro', year: '2025', category: 'websites', size: 'square', media: img,
    description: 'Provisório: website de portfólio com CMS próprio.' },
  { id: 'p5', tone: 'teal', tags: ['Design de produto', 'Design UX/UI'], title: 'Projeto Cinco', year: '2025', category: 'apps', size: 'wide', media: img,
    description: 'Provisório: web app para gerenciar a operação do dia a dia.' },
  { id: 'p6', tone: 'orange', tags: ['Desenvolvimento web'], title: 'Projeto Seis', year: '2024', category: 'dashboards', size: 'square', media: img,
    description: 'Provisório: painel administrativo com relatórios.' },
  { id: 'p7', tone: 'ink', tags: ['Design UX/UI'], title: 'Projeto Sete', year: '2024', category: 'websites', size: 'wide', media: img,
    description: 'Provisório: redesenho de um e-commerce.' },
  { id: 'p8', tone: 'sand', tags: ['Design de produto'], title: 'Projeto Oito', year: '2023', category: 'apps', size: 'tall', media: img,
    description: 'Provisório: fluxo de onboarding para um app financeiro.' },
];
