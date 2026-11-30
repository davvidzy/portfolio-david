// Uma linha por serviço (`summary`): aparece ao lado das abas da home.
// `description` e `deliverables` aparecem só na página /servicos.
export const services = [
  { id: 'product-design', title: 'Design de produto',
    summary: 'Pesquisa, fluxos e direção antes de qualquer tela.',
    description: 'Antes de qualquer tela, entendo quem vai usar o produto, qual problema precisa ser resolvido e o que vale a pena construir primeiro.',
    deliverables: ['Pesquisa com usuários', 'Mapa de jornada e fluxos', 'Definição de escopo e prioridades', 'Direção de produto'],
    message: 'Oi, David! Quero conversar sobre design de produto.',
    project: { title: 'Projeto Cinco', year: '2025', tag: 'Design de produto', tone: 'teal' } },
  { id: 'ux-ui-design', title: 'Design UX/UI',
    summary: 'Interfaces e protótipos clicáveis antes do código.',
    description: 'Transformo o que foi definido em telas, componentes e protótipos clicáveis, para testar a ideia antes de programar.',
    deliverables: ['Wireframes e protótipo clicável', 'Interfaces responsivas', 'Design system e biblioteca de componentes', 'Testes de usabilidade'],
    message: 'Oi, David! Quero conversar sobre um projeto de UX/UI.',
    project: { title: 'Projeto Dois', year: '2026', tag: 'Design UX/UI', tone: 'orange' } },
  { id: 'web-development', title: 'Desenvolvimento web',
    summary: 'Sites e apps rápidos, fiéis ao design.',
    description: 'Programo o que desenhei, com o mesmo cuidado, para o resultado final ficar fiel ao design: rápido, acessível e fácil de manter.',
    deliverables: ['Websites e landing pages', 'Web apps e dashboards', 'Animações e microinterações', 'Publicação e ajustes depois do lançamento'],
    message: 'Oi, David! Quero conversar sobre desenvolvimento web.',
    project: { title: 'Projeto Sete', year: '2024', tag: 'Desenvolvimento web', tone: 'ink' } },
];
