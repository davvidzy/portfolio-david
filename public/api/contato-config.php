<?php
// Configuração do formulário de contato (usada por contato.php).
// Enquanto CONTACT_TO estiver vazio, o formulário responde "indisponível" e o site mostra o aviso com o WhatsApp.

// E-mail que RECEBE as mensagens do formulário.
const CONTACT_TO = '';

// Remetente das mensagens. Use uma caixa de e-mail do próprio domínio (crie no painel da Hostinger,
// por exemplo contato@daviddesignerweb.com): e-mail enviado de fora do domínio costuma cair no spam.
const CONTACT_FROM = 'contato@daviddesignerweb.com';

// Sites que podem usar o formulário.
const CONTACT_ORIGINS = ['https://daviddesignerweb.com', 'https://www.daviddesignerweb.com'];

// Limite por visitante (IP): no máximo MAX_PER_WINDOW mensagens a cada WINDOW_SECONDS.
const MAX_PER_WINDOW = 3;
const WINDOW_SECONDS = 3600;
