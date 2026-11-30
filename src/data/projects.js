export const CATEGORIES = [
  { id: 'websites', label: 'Websites' },
  { id: 'apps', label: 'Apps' },
  { id: 'dashboards', label: 'Dashboards' },
];

const img = { type: 'image', src: '/ph.svg' };

/**
 * Projetos (provisórios): troque pelos trabalhos reais.
 *
 * Campos do card (home e portfolio):
 *   id, slug (nome da página: /<slug>.html), title, year, category (websites | apps | dashboards),
 *   tags[], tone (cor do placeholder), size (wide | square | tall), media ({ type, src }),
 *   description, featured (true = aparece na home)
 *
 * Campos da página do projeto (opcionais, tudo tem um valor provisório). Veja o README:
 *   page: {
 *     lead, client, link: { label, href },
 *     services[]  (padrão: tags),
 *     tools[],
 *     cover: { src, alt },
 *     sections: [{ eyebrow, title, text: ['parágrafo', ...] }],
 *     gallery: [[img], [img, img], ...]   // 1 imagem = larga, 2 = lado a lado
 *   }
 */
export const projects = [
  { id: 'p1', slug: 'projeto-1', featured: true, tone: 'teal', tags: ['Desenvolvimento web'], title: 'Projeto Um', year: '2026', category: 'websites', size: 'wide', media: img,
    description: 'Provisório: website institucional, da estrutura ao lançamento.',
    page: {
      lead: 'Redesenho do site institucional de uma marca fictícia, do briefing ao lançamento. (Texto provisório.)',
      client: 'Marca fictícia',
      services: ['Design UX/UI', 'Desenvolvimento web'],
      tools: ['Figma', 'Vite', 'GSAP', 'Three.js'],
      sections: [
        { eyebrow: 'O desafio', title: 'Explicar a marca\nem segundos.',
          text: ['O site antigo escondia o que a empresa faz. Reorganizei o conteúdo em torno das perguntas que os clientes mais faziam. (Texto provisório.)',
                 'Cada página tem uma ideia por tela e uma ação principal. O movimento só entra onde ajuda a entender.'] },
        { eyebrow: 'A solução', title: 'Do protótipo\nao código.',
          text: ['Prototipei no Figma, testei o fluxo com a equipe e programei o site com os mesmos componentes do design. (Texto provisório.)'] },
      ],
    } },
  { id: 'p2', slug: 'projeto-2', featured: true, tone: 'orange', tags: ['Design de produto'], title: 'Projeto Dois', year: '2026', category: 'apps', size: 'tall', media: img,
    description: 'Provisório: aplicativo mobile, da pesquisa à interface.' },
  { id: 'p3', slug: 'projeto-3', featured: true, tone: 'ink', tags: ['Design UX/UI'], title: 'Projeto Três', year: '2025', category: 'dashboards', size: 'wide', media: img,
    description: 'Provisório: dashboard de análise para uma equipe de produto.' },
  { id: 'p4', slug: 'projeto-4', featured: true, tone: 'sand', tags: ['Design UX/UI'], title: 'Projeto Quatro', year: '2025', category: 'websites', size: 'square', media: img,
    description: 'Provisório: website de portfólio com CMS próprio.' },
  { id: 'p5', slug: 'projeto-5', tone: 'teal', tags: ['Design de produto', 'Design UX/UI'], title: 'Projeto Cinco', year: '2025', category: 'apps', size: 'wide', media: img,
    description: 'Provisório: web app para gerenciar a operação do dia a dia.' },
  { id: 'p6', slug: 'projeto-6', tone: 'orange', tags: ['Desenvolvimento web'], title: 'Projeto Seis', year: '2024', category: 'dashboards', size: 'square', media: img,
    description: 'Provisório: painel administrativo com relatórios.' },
  { id: 'p7', slug: 'projeto-7', tone: 'ink', tags: ['Design UX/UI'], title: 'Projeto Sete', year: '2024', category: 'websites', size: 'wide', media: img,
    description: 'Provisório: redesenho de um e-commerce.' },
  { id: 'p8', slug: 'projeto-8', tone: 'sand', tags: ['Design de produto'], title: 'Projeto Oito', year: '2023', category: 'apps', size: 'tall', media: img,
    description: 'Provisório: fluxo de onboarding para um app financeiro.' },
];
