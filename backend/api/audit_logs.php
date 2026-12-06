<?php
require_once __DIR__ . '/auth_lib.php';

requireRole($pdo, ['admin']);
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
}

$email = $_GET['email'] ?? '';
$action = $_GET['action'] ?? '';
$from = $_GET['from'] ?? '';
$to = $_GET['to'] ?? '';
$validDate = static function ($value): bool {
    if ($value === '') {
        return true;
    }
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) {
        return false;
    }
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    return $date !== false && $date->format('Y-m-d') === $value && $value >= '1000-01-01' && $value < '9999-12-31';
};
if (!is_string($email) || mb_strlen($email) > 255 || !is_string($action) || mb_strlen($action) > 100
    || !$validDate($from) || !$validDate($to) || ($from !== '' && $to !== '' && $to < $from)) {
    jsonResponse(['error' => 'Bộ lọc nhật ký không hợp lệ.'], 422);
}

$where = [];
$args = [];
if (trim($email) !== '') {
    $where[] = "u.email LIKE ? ESCAPE '!'";
    $args[] = '%' . strtr(trim($email), ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
}
if (trim($action) !== '') {
    $where[] = 'l.action = ?';
    $args[] = trim($action);
}
if ($from !== '') {
    $where[] = 'l.created_at >= ?';
    $args[] = $from;
}
if ($to !== '') {
    $where[] = 'l.created_at < ?';
    $args[] = (new DateTimeImmutable($to))->modify('+1 day')->format('Y-m-d');
}
$limit = max(1, min(500, (int)($_GET['limit'] ?? 200)));
$page = max(1, min(100000, (int)($_GET['page'] ?? 1)));
$offset = ($page - 1) * $limit;

try {
    $query = $pdo->prepare('SELECT l.id, l.action, l.entity_type, l.entity_id, l.details, l.ip_address, l.created_at, u.email, u.full_name
                            FROM audit_logs l LEFT JOIN users u ON u.id = l.actor_user_id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
        . ' ORDER BY l.created_at DESC, l.id DESC LIMIT ' . ($limit + 1) . ' OFFSET ' . $offset);
    $query->execute($args);
    $rows = $query->fetchAll();
    $hasMore = count($rows) > $limit;
    if ($hasMore) {
        array_pop($rows);
    }
    $actions = $pdo->query('SELECT DISTINCT action FROM audit_logs ORDER BY action')->fetchAll(PDO::FETCH_COLUMN);
    jsonResponse(['logs' => $rows, 'actions' => $actions, 'page' => $page, 'has_more' => $hasMore]);
} catch (PDOException $e) {
    error_log('audit_logs.php: ' . $e->getMessage());
    jsonResponse(['error' => 'Không thể tải nhật ký thao tác.'], 500);
}
