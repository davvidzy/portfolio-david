// Adds a project by answering a few questions: npm run novo-projeto
// It copies the images you drag into the terminal, writes the entry in src/data/projects.js and
// the page (/<slug>) and the card appear on the site.
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { projects, CATEGORIES } from '../src/data/projects.js';
import { uniqueSlug, nextId, parsePaths, splitList, buildEntry, insertEntry } from '../src/js/lib/new-project.js';

const DATA = resolve('src/data/projects.js');
const rl = createInterface({ input: stdin, output: stdout, terminal: stdin.isTTY });
// answers are queued as they arrive, so it also works with piped input (not only when typing)
const queue = [];
const waiting = [];
rl.on('line', (line) => (waiting.length ? waiting.shift()(line) : queue.push(line)));
let closed = false;
rl.on('close', () => {
  closed = true;
  waiting.splice(0).forEach((resolveLine) => resolveLine(''));
});
const next = () => new Promise((resolveLine) => (queue.length ? resolveLine(queue.shift()) : waiting.push(resolveLine)));
const ask = async (label, def = '') => {
  stdout.write(`${label}${def ? ` [${def}]` : ''}: `);
  return ((await next()).trim() || def);
};

console.log('\nNovo projeto. Enter pula o que for opcional. Para imagens, arraste os arquivos para esta janela.\n');

let title = '';
while (!title) {
  title = await ask('Título do projeto');
  if (!title && closed) process.exit(1);
}
console.log('\nCategoria:');
CATEGORIES.forEach((c, i) => console.log(`  ${i + 1}) ${c.label}`));
const catIndex = Math.min(CATEGORIES.length, Math.max(1, Number(await ask('Número da categoria', '1')) || 1)) - 1;
const category = CATEGORIES[catIndex].id;
const year = await ask('Ano', String(new Date().getFullYear()));
const tags = splitList(await ask('Serviços, separados por vírgula', 'Design UX/UI'));
const description = await ask('Resumo em uma frase');
const client = await ask('Cliente (opcional)');
const link = await ask('Link do projeto no ar (opcional)');
const tools = splitList(await ask('Ferramentas, separadas por vírgula (opcional)'));
const featured = /^s/i.test(await ask('Mostrar na home? (s/N)', 'n'));
const coverSrc = parsePaths(await ask('Capa (arraste a imagem aqui, opcional)'))[0];
const gallerySrc = parsePaths(await ask('Imagens da galeria (arraste várias, opcional)'));
rl.close();

const slug = uniqueSlug(title, projects.map((p) => p.slug));
const dir = resolve('public/projetos', slug);
const copy = (from, name) => {
  if (!existsSync(from)) {
    console.warn(`  ! Não achei "${from}", pulei.`);
    return null;
  }
  mkdirSync(dir, { recursive: true });
  const file = `${name}${extname(from).toLowerCase()}`;
  copyFileSync(from, resolve(dir, file));
  return `/projetos/${slug}/${file}`;
};
const cover = coverSrc ? copy(coverSrc, 'capa') : null;
const gallery = gallerySrc.map((f, i) => copy(f, String(i + 1))).filter(Boolean);

const entry = buildEntry({ id: nextId(projects.map((p) => p.id)), slug, title, year, category, tags, description, featured, index: projects.length, client, link, tools, cover, gallery });
writeFileSync(DATA, insertEntry(readFileSync(DATA, 'utf8'), entry));

console.log(`\nPronto: /${slug} (${CATEGORIES[catIndex].label}${featured ? ', na home' : ''}).`);
console.log(`Edite os detalhes em src/data/projects.js (procure por '${slug}'). Imagens em public/projetos/${slug}/.\n`);
