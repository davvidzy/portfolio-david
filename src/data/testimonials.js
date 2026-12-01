// Depoimentos de clientes. Enquanto a lista estiver vazia, a seção "Depoimentos" não aparece no site
// (e a numeração das seções se ajusta). Formato de cada item:
//   quote:   texto do depoimento
//   name:    nome de quem falou
//   href:    (opcional) link do nome, ex.: o LinkedIn
//   avatar:  (opcional) foto, ex.: '/avatares/gisele.jpg' (arquivo em public/avatares/). Sem foto, aparecem as iniciais
//   role:    cargo · empresa
//   project: (opcional) slug do projeto (o endereço dele em projects.json): mostra à esquerda um quadrado
//            com a capa que leva à página do projeto
export const testimonials = [
  {
    quote: 'Foi ótimo trabalhar com o David! Ele entregou um excelente portfólio, comunicou-se bem e atendeu a todas as expectativas. Recomendo sim!',
    name: 'Gisele Souza',
    href: 'https://www.linkedin.com/in/giseleanchieta/',
    role: 'Senior Product Designer · Minsait',
    avatar: '/avatares/gisele.jpg',
    project: 'gisele',
  },
];
