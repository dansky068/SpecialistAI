<?php
declare(strict_types=1);
// Configure storage outside the public document root before enabling accounts.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function reply(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, ['error'=>'Method not allowed.']);
if (empty($_SERVER['HTTPS']) || strtolower((string)$_SERVER['HTTPS']) === 'off')
    reply(403, ['error'=>'HTTPS is required.']);
$configFile = dirname((string)($_SERVER['DOCUMENT_ROOT'] ?? __DIR__)) . '/wayfarer-config.php';
$config = is_file($configFile) ? require $configFile : [];
$directory = $config['data_dir'] ?? getenv('WAYFARER_PRIVATE_DIR');
$invite = $config['invite_token'] ?? getenv('WAYFARER_SETUP_TOKEN');
if (!$directory || !is_dir($directory) || !is_writable($directory))
    reply(503, ['error'=>'Online storage has not been configured.']);
$private = realpath($directory);
$public = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? __DIR__));
if (!$private || !$public || $private === $public || str_starts_with($private, $public . DIRECTORY_SEPARATOR))
    reply(503, ['error'=>'Private storage must be outside the document root.']);
try {
    $db = new PDO('sqlite:' . $private . DIRECTORY_SEPARATOR . 'wayfarer.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->exec('PRAGMA busy_timeout=5000');
    $db->exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, diary TEXT, revision INTEGER NOT NULL DEFAULT 0)');
    $db->exec('CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)');
    session_name('wayfarer_session');
    session_set_cookie_params(['secure'=>true,'httponly'=>true,'samesite'=>'Strict','path'=>rtrim(str_replace('\\','/',dirname($_SERVER['SCRIPT_NAME'])), '/.') . '/']);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    $length = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > 32*1024*1024) reply(413, ['error'=>'Diary is too large.']);
    $raw = file_get_contents('php://input', false, null, 0, 32*1024*1024+1);
    if ($raw === false || strlen($raw) > 32*1024*1024) reply(413, ['error'=>'Request is too large.']);
    $body = json_decode($raw, true);
    if (!is_array($body)) reply(400, ['error'=>'Invalid request.']);
    $action = $body['action'] ?? '';
    $user = null;
    if (!empty($_SESSION['user_id'])) {
        $q = $db->prepare('SELECT id,email,revision FROM users WHERE id=?');
        $q->execute([$_SESSION['user_id']]); $user = $q->fetch(PDO::FETCH_ASSOC) ?: null;
    }
    if ($action === 'status') reply(200, ['csrf'=>$_SESSION['csrf'],'email'=>$user['email'] ?? null,'revision'=>$user['revision'] ?? 0]);
    $csrf = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!hash_equals($_SESSION['csrf'], $csrf)) reply(403, ['error'=>'Invalid session token.']);
    if ($action === 'login' || $action === 'register') {
        $key = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? '') . '|wayfarer');
        $q = $db->prepare('SELECT count,expires FROM attempts WHERE key=?'); $q->execute([$key]); $attempt = $q->fetch(PDO::FETCH_ASSOC);
        if ($attempt && $attempt['expires'] > time() && $attempt['count'] >= 10)
            reply(429, ['error'=>'Too many attempts. Try again later.']);
        $q = $db->prepare('INSERT INTO attempts(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires < ? THEN 1 ELSE count+1 END, expires=CASE WHEN expires < ? THEN excluded.expires ELSE expires END');
        $q->execute([$key,time()+900,time(),time()]);
        $email = strtolower(trim((string)($body['email'] ?? '')));
        $password = (string)($body['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>254 || strlen($password)<12 || strlen($password)>72)
            reply(400, ['error'=>'Enter a valid email and a password of 12–72 bytes.']);
        if ($action === 'register') {
            if (!$invite || !hash_equals((string)$invite, (string)($body['invite'] ?? '')))
                reply(403, ['error'=>'Invalid invitation token.']);
            try {
                $q=$db->prepare('INSERT INTO users(email,password) VALUES(?,?)');
                $q->execute([$email,password_hash($password,PASSWORD_DEFAULT)]);
            } catch (PDOException $e) { reply(400, ['error'=>'Account could not be created.']); }
        }
        $q=$db->prepare('SELECT id,email,password,revision FROM users WHERE email=?');$q->execute([$email]);$account=$q->fetch(PDO::FETCH_ASSOC);
        if (!$account || !password_verify($password,$account['password'])) reply(401, ['error'=>'Invalid email or password.']);
        $q=$db->prepare('DELETE FROM attempts WHERE key=?');$q->execute([$key]);
        session_regenerate_id(true);
        $_SESSION['user_id']=$account['id'];$_SESSION['csrf']=bin2hex(random_bytes(32));
        reply(200, ['email'=>$account['email'],'revision'=>$account['revision'],'csrf'=>$_SESSION['csrf']]);
    }
    if (!$user) reply(401, ['error'=>'Sign in first.']);
    if ($action === 'logout') {
        $_SESSION=[];session_destroy();reply(200, ['ok'=>true]);
    }
    if ($action === 'load') {
        $q=$db->prepare('SELECT diary,revision FROM users WHERE id=?');$q->execute([$user['id']]);$record=$q->fetch(PDO::FETCH_ASSOC);
        reply(200, ['diary'=>$record['diary'] ? json_decode($record['diary'],true) : null,'revision'=>$record['revision']]);
    }
    if ($action === 'save') {
        $diary=$body['diary'] ?? null;
        if (!is_array($diary) || ($diary['version'] ?? 0)!==1 || !is_array($diary['visits'] ?? null) || !is_array($diary['visited'] ?? null) || !is_array($diary['groups'] ?? null))
            reply(400, ['error'=>'Invalid diary.']);
        $revision=(int)($body['revision'] ?? -1);
        $q=$db->prepare('UPDATE users SET diary=?,revision=revision+1 WHERE id=? AND revision=?');
        $q->execute([json_encode($diary,JSON_THROW_ON_ERROR),$user['id'],$revision]);
        if ($q->rowCount()!==1) reply(409, ['error'=>'The online copy changed. Restore it before saving again.']);
        reply(200, ['revision'=>$revision+1]);
    }
    reply(400, ['error'=>'Unknown action.']);
} catch (Throwable $e) {
    reply(503, ['error'=>'Online storage is unavailable. Check PHP SQLite and private storage configuration.']);
}
