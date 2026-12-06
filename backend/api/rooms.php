<?php
require_once __DIR__ . '/auth_lib.php';
require_once __DIR__ . '/catalog_lib.php';
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
    requireRole($pdo, ['receptionist', 'manager', 'admin']);
} else {
    requireRole($pdo, ['manager', 'admin']);
    csrfCheck();
}
try {
    $cols  = colsOf($pdo, 'rooms');
    $cId   = requireCol(pickCol($cols, array('id', 'room_id')), 'ma phong', 'rooms');
    $cNum  = requireCol(pickCol($cols, array('room_number', 'number', 'room_no', 'code', 'name')), 'so phong', 'rooms');
    $cFloor = pickCol($cols, array('floor_number', 'floor', 'level'));
    $cType = requireCol(pickCol($cols, array('room_type_id', 'type_id')), 'loai phong', 'rooms');
    $cStat = pickCol($cols, array('status', 'room_status', 'state'));
    $tcols = colsOf($pdo, 'room_types');
    $tId   = requireCol(pickCol($tcols, array('id', 'room_type_id')), 'ma loai phong', 'room_types');
    $tName = requireCol(pickCol($tcols, array('name', 'type_name', 'room_type_name', 'title')), 'ten loai phong', 'room_types');

    if ($method === 'GET') {
        $management = ($_GET['view'] ?? '') === 'management';
        $statusExpr = $cStat ? 'r.' . qid($cStat) : 'CONVERT(0x53E1BAB56E2073C3A06E67 USING utf8mb4)';
        $readyHex = strtoupper(bin2hex('Sẵn sàng'));
        $occupiedHex = strtoupper(bin2hex('Đang có khách'));
        $cleaningHex = strtoupper(bin2hex('Chờ dọn dẹp'));
        $maintenanceHex = strtoupper(bin2hex('Bảo trì'));
        $hasStay = "EXISTS (SELECT 1 FROM booking_rooms br JOIN bookings b ON b.id=br.booking_id LEFT JOIN stays st ON st.booking_room_id=br.id WHERE br.room_id=r." . qid($cId) . " AND HEX(b.status) IN ('" . strtoupper(bin2hex('Đã xác nhận')) . "','" . strtoupper(bin2hex('Đã nhận phòng')) . "') AND b.check_in_date<=CURRENT_DATE() AND b.check_out_date>CURRENT_DATE() AND (st.id IS NULL OR HEX(st.status)<>'" . strtoupper(bin2hex('Đã trả phòng')) . "'))";
        $effectiveStatus = "CASE WHEN HEX(" . $statusExpr . ")='" . $maintenanceHex . "' THEN " . $statusExpr . " WHEN HEX(" . $statusExpr . ")='" . $cleaningHex . "' THEN " . $statusExpr . " WHEN " . $hasStay . " THEN CONVERT(0xC490616E672063C3B3206B68C3A16368 USING utf8mb4) ELSE " . $statusExpr . " END";
        if ($management) $effectiveStatus = $statusExpr;
        $sql = 'SELECT r.' . qid($cId) . ' AS id, r.' . qid($cNum) . ' AS room_number, ' . ($cFloor ? 'r.' . qid($cFloor) : '0') . ' AS floor_number, r.' . qid($cType) . ' AS room_type_id, t.' . qid($tName) . ' AS room_type, '
             . $effectiveStatus . " AS status, CASE WHEN HEX(" . $effectiveStatus . ")='" . $readyHex . "' THEN 'READY' WHEN HEX(" . $effectiveStatus . ")='" . $occupiedHex . "' THEN 'OCCUPIED' WHEN HEX(" . $effectiveStatus . ")='" . $cleaningHex . "' THEN 'CLEANING' WHEN HEX(" . $effectiveStatus . ")='" . $maintenanceHex . "' THEN 'MAINTENANCE' ELSE 'OTHER' END AS status_code FROM rooms r INNER JOIN room_types t ON t." . qid($tId) . '=r.' . qid($cType)
             . ' ORDER BY ' . ($cFloor ? 'r.' . qid($cFloor) . ',' : '') . 'r.' . qid($cNum);

        jsonResponse(array('data' => $pdo->query($sql)->fetchAll()));
    }
    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if ($id < 1) jsonResponse(array('error' => 'Thieu ID phong.'), 422);
        if (!rowExists($pdo, 'rooms', $cId, $id)) jsonResponse(array('error' => 'Khong tim thay phong.'), 404);
        try {
            $pdo->prepare('DELETE FROM rooms WHERE ' . qid($cId) . '=?')->execute(array($id));
            jsonResponse(array('message' => 'Da xoa phong.'));
        } catch (PDOException $e) {
            if (sqlErrorCode($e) !== 1451) throw $e;
            jsonResponse(array('error' => 'Khong the xoa phong nay vi da co dat phong/luu tru gan voi phong. Hay doi trang thai sang "Bao tri" de ngung su dung.'), 409);
        }
    }
    if ($method === 'POST' || $method === 'PUT') {
        $d = requestData();
        $number = trim($d['room_number'] ?? '');
        $floor = filter_var($d['floor_number'] ?? null, FILTER_VALIDATE_INT);
        $typeId = (int)($d['room_type_id'] ?? 0);
        $status = $d['status'] ?? 'Sẵn sàng';
        $allowed = array('Sẵn sàng', 'Đang có khách', 'Chờ dọn dẹp', 'Bảo trì');
        if ($number === '' || $floor === false || $floor < 1 || $typeId < 1 || !in_array($status, $allowed, true))
            jsonResponse(array('error' => 'Nhap so phong, tang hop le, loai phong va trang thai.'), 422);
        if (!rowExists($pdo, 'room_types', $tId, $typeId)) jsonResponse(array('error' => 'Loai phong duoc chon khong ton tai.'), 422);
        $fields = array($cNum => $number, $cType => $typeId);
        if ($cFloor) $fields[$cFloor] = $floor;
        if ($cStat) $fields[$cStat] = $status;
        if ($method === 'POST') {
            insertRow($pdo, 'rooms', $cols, $fields);
            jsonResponse(array('message' => 'Da them phong.'), 201);
        }
        $id = (int)($d['id'] ?? 0); if ($id < 1) jsonResponse(array('error' => 'Thieu ID phong.'), 422);
        if (!rowExists($pdo, 'rooms', $cId, $id)) jsonResponse(array('error' => 'Khong tim thay phong.'), 404);
        updateRow($pdo, 'rooms', $cId, $id, $fields);
        jsonResponse(array('message' => 'Da cap nhat phong.'));
    }
    jsonResponse(array('error' => 'Phuong thuc khong duoc ho tro.'), 405);
} catch (PDOException $e) {
    sqlFail($e, 'phong', 'So phong da ton tai.');
}

