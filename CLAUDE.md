# Portfolio David

## Fluxo de trabalho

- A cada mudança feita no projeto, faça commit e push automático para `origin main`, sem pedir confirmação.
- Antes do commit, rode `npm test`. Se falhar, corrija antes de commitar.
- Mensagem de commit curta e objetiva, no formato Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).

## Chatbot (Fofo) e domínio

O chat chama o Worker `chat-proxy` (repo privado `davvidzy/chatbot-portfolio`, pasta local `C:\!Projetos - code\chat-proxy`). Ele só aceita os domínios listados. Ao trocar o domínio do site:

1. Em `chat-proxy/src/index.js`, atualize `ALLOWED_ORIGINS` (com e sem `www`) e o domínio citado no `SYSTEM_PROMPT`.
2. Rode `npx wrangler deploy` na pasta do Worker e faça commit/push lá.

Sem isso o chat responde `Forbidden`. A URL do Worker fica em `src/js/lib/chat.js` (`CHAT_URL`); só muda se o Worker mudar.

## Branch do /site

O trabalho da landing `/site` (e das páginas `/site/*`) fica na branch `site-landing`: commit e push lá, não em `main`. O push em `main` publica o site (workflow de deploy). Só vai para `main` quando o David pedir o merge.
