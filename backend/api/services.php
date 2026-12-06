<?php
require_once __DIR__ . '/auth_lib.php';
require_once __DIR__ . '/catalog_lib.php';
require_once __DIR__ . '/catalog_image_lib.php';
$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET') { requireRole($pdo, ['manager','admin']); csrfCheck(); }
const SVC_ON = 'Đang cung cấp';
const SVC_OFF = 'Tạm ngừng';

try {
    $cols = colsOf($pdo, 'services');
    $cId = requireCol(pickCol($cols, ['id', 'service_id']), 'mã dịch vụ', 'services');
    $cName = requireCol(pickCol($cols, ['name', 'service_name', 'title']), 'tên dịch vụ', 'services');
    $cDesc = pickCol($cols, ['description', 'desc', 'notes', 'note']);
    $cPrice = pickCol($cols, ['price', 'unit_price', 'amount', 'fee', 'cost']);
    $cImage = pickCol($cols, ['image_path', 'image_url', 'photo']);
    $cStat = pickCol($cols, ['status', 'state'], ['varchar', 'char', 'text', 'tinytext', 'mediumtext', 'longtext']);
    $cAct = $cStat ? null : pickCol($cols, ['is_active', 'active', 'is_available', 'enabled'], 'bit');
    $stateExpr = $cStat ? 's.' . qid($cStat) : ($cAct ? "CASE WHEN s." . qid($cAct) . " = 1 THEN '" . SVC_ON . "' ELSE '" . SVC_OFF . "' END" : "'" . SVC_ON . "'");
    $stateField = function ($status) use ($cStat, $cAct) {
        if ($cStat) return [$cStat => $status];
        if ($cAct) return [$cAct => $status === SVC_ON ? 1 : 0];
        return [];
    };

    if ($method === 'GET') {
        $management = ($_GET['view'] ?? '') === 'management';
        if ($management) requireRole($pdo, ['manager', 'admin']);
        $sql = 'SELECT s.' . qid($cId) . ' AS id, s.' . qid($cName) . ' AS name, ' . ($cDesc ? 's.' . qid($cDesc) : "''") . ' AS description, '
             . ($cPrice ? 's.' . qid($cPrice) : '0') . ' AS price, ' . ($cImage ? 's.' . qid($cImage) : "''") . ' AS image_path, '
             . $stateExpr . " AS status, CASE WHEN " . $stateExpr . " = '" . SVC_ON . "' THEN 'ACTIVE' ELSE 'INACTIVE' END AS status_code FROM services s ORDER BY s." . qid($cId) . ' ASC';
        $rows = $pdo->query($sql)->fetchAll();
        $uploaded = catalogImagePaths($pdo, 'service_id');
        foreach ($rows as &$row) {
            $images = $uploaded[$row['id']] ?? [];
            $row['image_path'] = $images[0] ?? $row['image_path'];
            if ($management) $row['uploaded_images'] = $images;
        }
        unset($row);
        jsonResponse(['data' => $rows]);
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id < 1) jsonResponse(['error' => 'Thiếu ID dịch vụ.'], 422);
        if (!rowExists($pdo, 'services', $cId, $id)) jsonResponse(['error' => 'Không tìm thấy dịch vụ.'], 404);
        try {
            $pdo->prepare('DELETE FROM services WHERE ' . qid($cId) . ' = ?')->execute([$id]);
            jsonResponse(['message' => 'Đã xóa dịch vụ.']);
        } catch (PDOException $e) {
            $off = $stateField(SVC_OFF);
            if (sqlErrorCode($e) !== 1451 || !$off) throw $e;
            updateRow($pdo, 'services', $cId, $id, $off);
            jsonResponse(['message' => 'Đã tạm ngừng dịch vụ có trong lịch sử đặt phòng.', 'soft' => true]);
        }
    }

    if ($method === 'POST' || $method === 'PUT') {
        $d = requestData();
        $name = $d['name'] ?? '';
        $description = $d['description'] ?? '';
        $price = $d['price'] ?? null;
        $status = $d['status'] ?? SVC_ON;
        if (!is_string($name) || trim($name) === '' || mb_strlen(trim($name)) > 150
            || !is_string($description) || mb_strlen($description) > 1000 || !is_numeric($price)
            || !is_finite((float)$price) || (float)$price < 0 || (float)$price >= 1e16 || !in_array($status, [SVC_ON, SVC_OFF], true)) {
            jsonResponse(['error' => 'Nhập tên dịch vụ, giá và trạng thái hợp lệ.'], 422);
        }
        $fields = [$cName => trim($name)] + $stateField($status);
        if ($cDesc) $fields[$cDesc] = trim($description);
        if ($cPrice) $fields[$cPrice] = $price;
        $images = readCatalogImages($d, 1);

        if ($method === 'POST') {
            $pdo->beginTransaction();
            insertRow($pdo, 'services', $cols, $fields);
            $id = (int)$pdo->lastInsertId();
            storeCatalogImages($pdo, 'service_id', $id, $images);
            $pdo->commit();
            jsonResponse(['message' => 'Đã thêm dịch vụ.', 'id' => $id], 201);
        }
        $id = (int)($d['id'] ?? 0);
        if ($id < 1) jsonResponse(['error' => 'Thiếu ID dịch vụ.'], 422);
        if (!rowExists($pdo, 'services', $cId, $id)) jsonResponse(['error' => 'Không tìm thấy dịch vụ.'], 404);
        $pdo->beginTransaction();
        updateRow($pdo, 'services', $cId, $id, $fields);
        storeCatalogImages($pdo, 'service_id', $id, $images);
        $pdo->commit();
        jsonResponse(['message' => 'Đã cập nhật dịch vụ.']);
    }

    jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    sqlFail($e, 'dịch vụ', 'Tên dịch vụ đã tồn tại.');
}
