<?php
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
    jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
}
$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if (!$id) {
    jsonResponse(['error' => 'Không tìm thấy ảnh.'], 404);
}

try {
    $query = $pdo->prepare('SELECT mime_type, image_data FROM catalog_images WHERE id = ?');
    $query->execute([$id]);
    $image = $query->fetch();
    if (!$image) {
        jsonResponse(['error' => 'Không tìm thấy ảnh.'], 404);
    }
    header('Content-Type: ' . $image['mime_type']);
    header('Content-Length: ' . strlen($image['image_data']));
    header('Cache-Control: public, max-age=3600');
    if ($method === 'GET') {
        echo $image['image_data'];
    }
} catch (PDOException $e) {
    error_log('catalog_image.php: ' . $e->getMessage());
    jsonResponse(['error' => 'Không thể tải ảnh.'], 500);
}
