<?php
// Optional POST/PUT images: replace the stored gallery with a list of image data URLs.
// Omitting the field retains the gallery. An empty list restores the catalog defaults.
function readCatalogImages(array $data, int $limit): ?array
{
    if (!array_key_exists('images', $data)) {
        return null;
    }
    $images = $data['images'];
    if (!is_array($images) || !array_is_list($images) || count($images) > $limit) {
        jsonResponse(['error' => 'Danh sách ảnh không hợp lệ.'], 422);
    }

    $decoded = [];
    foreach ($images as $image) {
        if (!is_string($image) || strlen($image) > 1050000
            || !preg_match('~^data:(image/(?:jpeg|png|webp|gif));base64,~', $image, $match)) {
            jsonResponse(['error' => 'Ảnh phải là JPG, PNG, WEBP hoặc GIF, tối đa 768 KiB sau khi xử lý.'], 422);
        }
        $bytes = base64_decode(substr($image, strlen($match[0])), true);
        $info = $bytes !== false ? @getimagesizefromstring($bytes) : false;
        if (!$info || $info['mime'] !== $match[1] || strlen($bytes) > 786432
            || $info[0] > 4000 || $info[1] > 4000) {
            jsonResponse(['error' => 'Nội dung hoặc kích thước ảnh không hợp lệ.'], 422);
        }
        $decoded[] = [$match[1], $bytes];
    }
    return $decoded;
}

function storeCatalogImages(PDO $pdo, string $targetColumn, int $id, ?array $images): void
{
    if ($images === null) {
        return;
    }
    $column = qid($targetColumn);
    $pdo->prepare("DELETE FROM catalog_images WHERE $column = ?")->execute([$id]);
    $insert = $pdo->prepare("INSERT INTO catalog_images($column,position,mime_type,image_data) VALUES(?,?,?,?)");
    foreach ($images as $position => [$mime, $bytes]) {
        $insert->bindValue(1, $id, PDO::PARAM_INT);
        $insert->bindValue(2, $position, PDO::PARAM_INT);
        $insert->bindValue(3, $mime);
        $insert->bindValue(4, $bytes, PDO::PARAM_LOB);
        $insert->execute();
    }
}

function catalogImagePaths(PDO $pdo, string $targetColumn): array
{
    $column = qid($targetColumn);
    $rows = $pdo->query("SELECT id, $column AS catalog_id FROM catalog_images WHERE $column IS NOT NULL ORDER BY $column, position");
    $paths = [];
    foreach ($rows as $row) {
        $paths[$row['catalog_id']][] = 'backend/api/catalog_image.php?id=' . $row['id'];
    }
    return $paths;
}
