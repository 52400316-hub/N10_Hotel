<?php
require_once __DIR__ . '/auth_lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$user = requireRole($pdo, ['staff', 'receptionist', 'admin']);

function markCleanRoomReady(PDO $pdo, int $roomId, int $actorId): bool
{
    $query = $pdo->prepare('SELECT status FROM rooms WHERE id = ? FOR UPDATE');
    $query->execute([$roomId]);
    $previous = $query->fetchColumn();
    if ($previous !== 'Chờ dọn dẹp') {
        return false;
    }

    $pdo->prepare('UPDATE rooms SET status = ? WHERE id = ?')->execute(['Sẵn sàng', $roomId]);
    $pdo->prepare('INSERT INTO room_status_history(room_id,old_status,new_status,changed_by,reason) VALUES(?,?,?,?,?)')
        ->execute([$roomId, $previous, 'Sẵn sàng', $actorId, 'Hoàn tất vệ sinh phòng']);
    return true;
}

try {
    if ($method === 'GET') {
        $mine = $user['role'] === 'staff' || ($_GET['mine'] ?? '') === '1';
        $sql = "SELECT ht.id, ht.room_id, ht.assigned_to, ht.task_type, ht.status,
                       CASE ht.status WHEN 'Chờ xử lý' THEN 'PENDING' WHEN 'Đang làm' THEN 'IN_PROGRESS'
                           WHEN 'Hoàn tất' THEN 'DONE' WHEN 'Đã hủy' THEN 'CANCELLED' ELSE 'OTHER' END AS status_code,
                       ht.priority, ht.scheduled_at, ht.started_at, ht.completed_at, ht.notes,
                       r.room_number, r.floor_number, u.full_name AS assignee
                FROM housekeeping_tasks ht JOIN rooms r ON r.id = ht.room_id
                LEFT JOIN users u ON u.id = ht.assigned_to";
        $args = [];
        if ($mine) {
            $sql .= ' WHERE (ht.assigned_to = ? OR (ht.assigned_to IS NULL AND ht.status = ?)) AND ht.status IN (?, ?)';
            $args = [$user['id'], 'Chờ xử lý', 'Chờ xử lý', 'Đang làm'];
        }
        $sql .= " ORDER BY CASE ht.status WHEN 'Đang làm' THEN 0 WHEN 'Chờ xử lý' THEN 1 ELSE 2 END,
                           COALESCE(ht.scheduled_at, ht.created_at), ht.id";
        $query = $pdo->prepare($sql);
        $query->execute($args);
        jsonResponse(['data' => $query->fetchAll()]);
    }

    if ($method !== 'POST') {
        jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
    }
    csrfCheck();
    $data = requestData();
    $action = $data['action'] ?? '';
    $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $roomId = filter_var($data['room_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if ($action === 'assign') {
        requireRole($pdo, ['receptionist', 'admin']);
        $staffId = filter_var($data['assigned_to'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $type = $data['task_type'] ?? 'Dọn phòng';
        $priority = $data['priority'] ?? 'Bình thường';
        $scheduled = $data['scheduled_at'] ?? null;
        $notes = $data['notes'] ?? '';
        if (!$roomId || !$staffId || !in_array($type, ['Dọn phòng', 'Vệ sinh sâu', 'Bổ sung vật dụng'], true)
            || !in_array($priority, ['Thấp', 'Bình thường', 'Cao', 'Khẩn cấp'], true)
            || !is_string($notes) || mb_strlen($notes) > 1000
            || ($scheduled !== null && (!is_string($scheduled) || !strtotime($scheduled)))) {
            jsonResponse(['error' => 'Thông tin công việc không hợp lệ.'], 422);
        }
        $query = $pdo->prepare("SELECT 1 FROM users u JOIN roles r ON r.id = u.role_id
                               WHERE u.id = ? AND r.code IN ('staff','receptionist') AND HEX(u.status) IN (HEX(?), HEX('Active'))");
        $query->execute([$staffId, 'Hoạt động']);
        if (!$query->fetchColumn()) {
            jsonResponse(['error' => 'Nhân viên không hợp lệ.'], 422);
        }
        $query = $pdo->prepare('SELECT 1 FROM rooms WHERE id = ?');
        $query->execute([$roomId]);
        if (!$query->fetchColumn()) {
            jsonResponse(['error' => 'Không tìm thấy phòng.'], 404);
        }
        $pdo->beginTransaction();
        $query = $pdo->prepare('INSERT INTO housekeeping_tasks(room_id,assigned_to,task_type,status,priority,scheduled_at,notes) VALUES(?,?,?,?,?,?,?)');
        $query->execute([$roomId, $staffId, $type, 'Chờ xử lý', $priority, $scheduled === null ? null : date('Y-m-d H:i:s', strtotime($scheduled)), trim($notes) ?: null]);
        $id = (int)$pdo->lastInsertId();
        auditEvent($pdo, $user['id'], 'ASSIGN', 'housekeeping_task', $id, 'Phòng #' . $roomId);
        $pdo->commit();
        jsonResponse(['message' => 'Đã giao công việc.', 'id' => $id], 201);
    }

    if ($action === 'claim') {
        if (!$id) {
            jsonResponse(['error' => 'Mã công việc không hợp lệ.'], 422);
        }
        $pdo->beginTransaction();
        $query = $pdo->prepare('UPDATE housekeeping_tasks SET assigned_to = ? WHERE id = ? AND assigned_to IS NULL AND status = ?');
        $query->execute([$user['id'], $id, 'Chờ xử lý']);
        if (!$query->rowCount()) {
            $pdo->rollBack();
            jsonResponse(['error' => 'Công việc đã được nhận hoặc không còn chờ xử lý.'], 409);
        }
        auditEvent($pdo, $user['id'], 'CLAIM', 'housekeeping_task', $id);
        $pdo->commit();
        jsonResponse(['message' => 'Đã nhận công việc.']);
    }

    if ($action === 'room_ready') {
        requireRole($pdo, ['staff', 'admin']);
        if (!$roomId) {
            jsonResponse(['error' => 'Mã phòng không hợp lệ.'], 422);
        }
        if ($user['role'] === 'admin') {
            $pdo->beginTransaction();
            if (!markCleanRoomReady($pdo, $roomId, $user['id'])) {
                $pdo->rollBack();
                jsonResponse(['error' => 'Phòng không ở trạng thái chờ dọn dẹp.'], 409);
            }
            auditEvent($pdo, $user['id'], 'ROOM_READY', 'room', $roomId);
            $pdo->commit();
            jsonResponse(['message' => 'Đã cập nhật phòng sẵn sàng.']);
        }
        $query = $pdo->prepare('SELECT id FROM housekeeping_tasks WHERE room_id = ? AND assigned_to = ?
                                AND status = ? AND task_type IN (?, ?) ORDER BY id DESC LIMIT 1');
        $query->execute([$roomId, $user['id'], 'Đang làm', 'Dọn phòng', 'Vệ sinh sâu']);
        $id = (int)$query->fetchColumn();
        if (!$id) {
            jsonResponse(['error' => 'Bạn chưa có công việc vệ sinh đang làm cho phòng này.'], 409);
        }
        $action = 'status';
        $data['status'] = 'Hoàn tất';
    }

    if ($action === 'status') {
        $status = $data['status'] ?? '';
        $notes = $data['notes'] ?? '';
        if (!$id || !in_array($status, ['Đang làm', 'Hoàn tất', 'Đã hủy'], true)
            || !is_string($notes) || mb_strlen($notes) > 1000) {
            jsonResponse(['error' => 'Thông tin trạng thái không hợp lệ.'], 422);
        }

        $pdo->beginTransaction();
        $query = $pdo->prepare('SELECT room_id, status, assigned_to, task_type FROM housekeeping_tasks WHERE id = ? FOR UPDATE');
        $query->execute([$id]);
        $task = $query->fetch();
        if (!$task || ($user['role'] === 'staff' && (int)$task['assigned_to'] !== (int)$user['id'])) {
            $pdo->rollBack();
            jsonResponse(['error' => 'Không tìm thấy công việc được giao.'], 404);
        }

        $allowed = [
            'Đang làm' => ['Chờ xử lý'],
            'Hoàn tất' => ['Đang làm'],
            'Đã hủy' => ['Chờ xử lý', 'Đang làm'],
        ];
        if (($user['role'] === 'staff' && $status === 'Đã hủy') || !in_array($task['status'], $allowed[$status], true)) {
            $pdo->rollBack();
            jsonResponse(['error' => 'Công việc không thể chuyển sang trạng thái này.'], 409);
        }

        $query = $pdo->prepare('UPDATE housekeeping_tasks SET status = ?,
                                started_at = IF(? = 1, COALESCE(started_at, NOW()), started_at),
                                completed_at = IF(? = 1, NOW(), completed_at),
                                notes = COALESCE(?, notes) WHERE id = ?');
        $query->execute([$status, (int)($status === 'Đang làm'), (int)($status === 'Hoàn tất'), trim($notes) ?: null, $id]);

        $roomReady = $status === 'Hoàn tất'
            && in_array($task['task_type'], ['Dọn phòng', 'Vệ sinh sâu'], true)
            && markCleanRoomReady($pdo, (int)$task['room_id'], $user['id']);
        auditEvent($pdo, $user['id'], 'UPDATE_STATUS', 'housekeeping_task', $id, $status);
        $pdo->commit();
        jsonResponse([
            'message' => $roomReady ? 'Đã xác nhận phòng sẵn sàng.' : 'Đã cập nhật công việc.',
            'room_ready' => $roomReady,
        ]);
    }

    jsonResponse(['error' => 'Thao tác không hợp lệ.'], 400);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('housekeeping.php: ' . $e->getMessage());
    jsonResponse(['error' => 'Không thể xử lý công việc buồng phòng.'], 500);
}
