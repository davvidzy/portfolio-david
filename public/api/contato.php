<?php
// Formulário de contato: recebe o JSON do site, confere tudo de novo e manda por e-mail.
// Contra robôs: campo escondido (honeypot), tempo mínimo de preenchimento, limite por visitante,
// só aceita pedidos vindos do próprio site. Configuração em contato-config.php.
declare(strict_types=1);

require __DIR__ . '/contato-config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false, 'error' => 'method']);
}
if (CONTACT_TO === '') {
    reply(503, ['ok' => false, 'error' => 'not_configured']);
}

// only the site itself may post here
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin === '') {
    $ref = $_SERVER['HTTP_REFERER'] ?? '';
    $parts = parse_url($ref);
    $origin = isset($parts['scheme'], $parts['host']) ? $parts['scheme'] . '://' . $parts['host'] : '';
}
if (!in_array($origin, CONTACT_ORIGINS, true)) {
    reply(403, ['ok' => false, 'error' => 'origin']);
}

$raw = file_get_contents('php://input', false, null, 0, 20001);
if ($raw === false || strlen($raw) > 20000) {
    reply(400, ['ok' => false, 'error' => 'size']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    reply(400, ['ok' => false, 'error' => 'json']);
}

// bots: the hidden field is filled, or the form was sent too fast. Answer "ok" so they learn nothing.
$elapsed = isset($data['elapsed']) ? (int) $data['elapsed'] : 0;
if (trim((string) ($data['website'] ?? '')) !== '' || $elapsed < 3000) {
    reply(200, ['ok' => true]);
}

// limit per visitor
$dir = sys_get_temp_dir() . '/contato-limite';
if (!is_dir($dir)) {
    @mkdir($dir, 0700, true);
}
$file = $dir . '/' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|contato');
$now = time();
$stamps = [];
if (is_file($file)) {
    $stamps = array_filter(array_map('intval', explode(',', (string) @file_get_contents($file))), fn ($t) => $t > $now - WINDOW_SECONDS);
}
if (count($stamps) >= MAX_PER_WINDOW) {
    reply(429, ['ok' => false, 'error' => 'rate']);
}

// the same rules as the page (src/js/lib/contact-form.js)
function field(array $d, string $k, int $max): string
{
    $v = trim((string) ($d[$k] ?? ''));
    return mb_substr($v, 0, $max);
}
function oneLine(string $s): string
{
    return trim(preg_replace('/[\r\n\t]+/', ' ', $s) ?? '');
}

$nome = oneLine(field($data, 'nome', 60));
$sobrenome = oneLine(field($data, 'sobrenome', 80));
$empresa = oneLine(field($data, 'empresa', 120));
$email = oneLine(field($data, 'email', 120));
$tipo = field($data, 'tipo', 20);
$mensagem = field($data, 'mensagem', 4000);

$tipos = ['website' => 'Website', 'app' => 'App', 'dashboard' => 'Dashboard', 'produto' => 'Design de produto / UX/UI', 'outro' => 'Outro'];
if (mb_strlen($nome) < 2 || mb_strlen($sobrenome) < 2
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || !isset($tipos[$tipo])
    || mb_strlen($mensagem) < 10
    || empty($data['aceite'])) {
    reply(400, ['ok' => false, 'error' => 'invalid']);
}
// a message stuffed with links is spam
if (preg_match_all('~https?://~i', $mensagem) > 3) {
    reply(200, ['ok' => true]);
}

$subject = '=?UTF-8?B?' . base64_encode('Contato pelo site: ' . $nome . ' ' . $sobrenome . ' (' . $tipos[$tipo] . ')') . '?=';
$body = "Nome: $nome $sobrenome\n"
    . "E-mail: $email\n"
    . 'Empresa / projeto: ' . ($empresa !== '' ? $empresa : '-') . "\n"
    . 'Tipo de projeto: ' . $tipos[$tipo] . "\n\n"
    . "Mensagem:\n$mensagem\n\n"
    . '--' . "\n"
    . 'Enviado em ' . date('d/m/Y H:i') . ' pelo formulário de daviddesignerweb.com';
$headers = [
    'From: ' . CONTACT_FROM,
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: contato.php',
];

// the 5th argument sets the envelope sender: without it many hosts accept the message and then never deliver it
if (!mail(CONTACT_TO, $subject, $body, implode("\r\n", $headers), '-f' . CONTACT_FROM)) {
    reply(500, ['ok' => false, 'error' => 'send']);
}

$stamps[] = $now;
@file_put_contents($file, implode(',', $stamps), LOCK_EX);
reply(200, ['ok' => true]);
