<?php
require_once __DIR__ . '/auth_lib.php';
require_once __DIR__ . '/catalog_lib.php';
require_once __DIR__ . '/catalog_image_lib.php';
$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET') { requireRole($pdo, ['manager','admin']); csrfCheck(); }

try {
    $cols = colsOf($pdo, 'room_types');
    $cId = requireCol(pickCol($cols, ['id', 'room_type_id']), 'mã loại phòng', 'room_types');
    $cName = requireCol(pickCol($cols, ['name', 'type_name', 'room_type_name', 'title']), 'tên loại phòng', 'room_types');
    $cCap = pickCol($cols, ['capacity', 'max_guests', 'max_occupancy', 'occupancy', 'max_people', 'guest_capacity']);
    $cPrice = pickCol($cols, ['price_per_night', 'base_price', 'price', 'nightly_rate', 'rate', 'price_per_day']);
    $cAm = pickCol($cols, ['amenities', 'facilities', 'features']);
    $cDesc = pickCol($cols, ['description', 'desc', 'notes', 'note']);
    $cImage = pickCol($cols, ['image_path', 'image_url', 'image']);
    $cAct = pickCol($cols, ['is_active', 'active', 'is_available', 'enabled'], ['bit', 'tinyint']);
    $rType = pickCol(colsOf($pdo, 'rooms'), ['room_type_id', 'type_id']);

    if ($method === 'GET') {
        $management = ($_GET['view'] ?? '') === 'management';
        if ($management) requireRole($pdo, ['manager', 'admin']);
        $sel = 't.' . qid($cId) . ' AS id, t.' . qid($cName) . ' AS name, '
             . ($cCap ? 't.' . qid($cCap) : '0') . ' AS capacity, '
             . ($cPrice ? 't.' . qid($cPrice) : '0') . ' AS price, '
             . ($cAm ? 't.' . qid($cAm) : "''") . ' AS amenities, '
             . ($cDesc ? 't.' . qid($cDesc) : "''") . ' AS description, '
             . ($cImage ? 't.' . qid($cImage) : "CONCAT('assets/images/rooms/', LOWER(t." . qid($cName) . "), '-1.jpg')") . ' AS image_path, '
             . ($rType ? '(SELECT COUNT(*) FROM rooms r WHERE r.' . qid($rType) . ' = t.' . qid($cId) . ')' : '0') . ' AS room_count';
        if ($management) $sel .= ', ' . ($cAct ? 't.' . qid($cAct) : '1') . ' AS is_active';
        $sql = 'SELECT ' . $sel . ' FROM room_types t' . ($cAct && !$management ? ' WHERE t.' . qid($cAct) . ' = 1' : '')
             . ' ORDER BY t.' . qid($cId) . ' DESC';
        $rows = $pdo->query($sql)->fetchAll();
        $uploaded = catalogImagePaths($pdo, 'room_type_id');
        $photoIds = [
            'standard' => ['14917460', '28347477', '5461604', '40756967'],
            'deluxe' => ['32764943', '4890676', '18161059', '36417658'],
            'family' => ['14021931', '27638174', '9696595', '34909685'],
            'suite' => ['19425327', '18801079', '31837901', '8089196'],
        ];
        foreach ($rows as &$row) {
            $gallery = $uploaded[$row['id']] ?? [];
            if ($management) $row['uploaded_images'] = $gallery;
            $row['image_fallbacks'] = [];
            $slug = strtolower((string)$row['name']);
            if (!$gallery && isset($photoIds[$slug])) {
                foreach ($photoIds[$slug] as $i => $photoId) {
                    $gallery[] = 'assets/images/rooms/' . $slug . '-' . ($i + 1) . '.jpg';
                    $row['image_fallbacks'][] = 'https://images.pexels.com/photos/' . $photoId . '/pexels-photo-' . $photoId . '.jpeg?auto=compress&cs=tinysrgb&w=1600';
                }
                if ($management && $row['image_path'] && $row['image_path'] !== $gallery[0]) {
                    array_unshift($gallery, $row['image_path']);
                }
            }
            if (!$gallery && !empty($row['image_path'])) $gallery = [$row['image_path']];
            if (!$gallery && !$management) $gallery = ['assets/images/rooms/standard-1.jpg'];
            $row['image_path'] = $gallery[0] ?? $row['image_path'];
            $row['image_gallery'] = $gallery;
        }
        unset($row);
        jsonResponse(['data' => $rows]);
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id < 1) jsonResponse(['error' => 'Thiếu ID loại phòng.'], 422);
        if (!rowExists($pdo, 'room_types', $cId, $id)) jsonResponse(['error' => 'Không tìm thấy loại phòng.'], 404);
        if ($rType) {
            $query = $pdo->prepare('SELECT COUNT(*) FROM rooms WHERE ' . qid($rType) . ' = ?');
            $query->execute([$id]);
            $count = (int)$query->fetchColumn();
            if ($count > 0) jsonResponse(['error' => 'Còn ' . $count . ' phòng thuộc loại này. Hãy chuyển các phòng sang loại khác trước.'], 409);
        }
        try {
            $pdo->prepare('DELETE FROM room_types WHERE ' . qid($cId) . ' = ?')->execute([$id]);
            jsonResponse(['message' => 'Đã xóa loại phòng.']);
        } catch (PDOException $e) {
            if (sqlErrorCode($e) !== 1451 || !$cAct) throw $e;
            updateRow($pdo, 'room_types', $cId, $id, [$cAct => 0]);
            jsonResponse(['message' => 'Đã ngừng sử dụng loại phòng có lịch sử đặt phòng.', 'soft' => true]);
        }
    }

    if ($method === 'POST' || $method === 'PUT') {
        $d = requestData();
        $name = $d['name'] ?? '';
        $capacity = filter_var($d['capacity'] ?? null, FILTER_VALIDATE_INT);
        $price = $d['price'] ?? null;
        $amenities = $d['amenities'] ?? '';
        $description = $d['description'] ?? '';
        if (!is_string($name) || trim($name) === '' || mb_strlen(trim($name)) > 100
            || $capacity === false || $capacity < 1 || !is_numeric($price) || !is_finite((float)$price)
            || (float)$price < 0 || (float)$price >= 1e16 || !is_string($amenities) || mb_strlen($amenities) > 1000
            || !is_string($description) || mb_strlen($description) > 1000) {
            jsonResponse(['error' => 'Nhập tên, sức chứa và giá phòng hợp lệ.'], 422);
        }
        $fields = [$cName => trim($name)];
        if ($cCap) $fields[$cCap] = $capacity;
        if ($cPrice) $fields[$cPrice] = $price;
        if ($cAm) $fields[$cAm] = trim($amenities);
        if ($cDesc && array_key_exists('description', $d)) $fields[$cDesc] = trim($description);
        $images = readCatalogImages($d, 5);

        if ($method === 'POST') {
            if ($cAct) $fields[$cAct] = 1;
            $pdo->beginTransaction();
            insertRow($pdo, 'room_types', $cols, $fields);
            $id = (int)$pdo->lastInsertId();
            storeCatalogImages($pdo, 'room_type_id', $id, $images);
            $pdo->commit();
            jsonResponse(['message' => 'Đã thêm loại phòng.', 'id' => $id], 201);
        }
        $id = (int)($d['id'] ?? 0);
        if ($id < 1) jsonResponse(['error' => 'Thiếu ID loại phòng.'], 422);
        if (!rowExists($pdo, 'room_types', $cId, $id)) jsonResponse(['error' => 'Không tìm thấy loại phòng.'], 404);
        $pdo->beginTransaction();
        updateRow($pdo, 'room_types', $cId, $id, $fields);
        storeCatalogImages($pdo, 'room_type_id', $id, $images);
        $pdo->commit();
        jsonResponse(['message' => 'Đã cập nhật loại phòng.']);
    }

    jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sqlFail($e, 'loại phòng', 'Tên loại phòng đã tồn tại.');
}
