<?php
require_once __DIR__ . '/auth_lib.php';

$admin = requireRole($pdo, ['admin']);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$staffRoles = ['receptionist', 'staff', 'manager'];

try {
    if ($method === 'GET') {
        $query = $pdo->query("SELECT u.id, u.full_name, u.email, u.phone, u.status,
                                     HEX(u.status) IN ('486FE1BAA17420C491E1BB996E67', '416374697665') AS is_active,
                                     u.created_at, r.code AS role, r.name AS role_name
                              FROM users u JOIN roles r ON r.id = u.role_id
                              WHERE r.code IN ('receptionist','staff','manager')
                              ORDER BY u.created_at DESC, u.id DESC");
        jsonResponse(['accounts' => $query->fetchAll()]);
    }

    if (!in_array($method, ['POST', 'PUT'], true)) {
        jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
    }
    csrfCheck();
    $data = requestData();

    if ($method === 'POST' && ($data['action'] ?? '') !== 'status') {
        $name = $data['full_name'] ?? '';
        $email = $data['email'] ?? '';
        $phone = $data['phone'] ?? '';
        $role = $data['role'] ?? '';
        $code = $data['employee_code'] ?? '';
        $password = $data['password'] ?? '';
        if (!is_string($name) || trim($name) === '' || mb_strlen(trim($name)) > 150
            || !is_string($email) || strlen(trim($email)) > 255 || !filter_var(trim($email), FILTER_VALIDATE_EMAIL)
            || !is_string($phone) || mb_strlen(trim($phone)) > 30 || !is_string($code) || mb_strlen(trim($code)) > 30
            || !is_string($password) || mb_strlen($password) < 8 || strlen($password) > 72 || str_contains($password, "\0")
            || !in_array($role, $staffRoles, true)) {
            jsonResponse(['error' => 'Kiểm tra họ tên, email, vai trò và mật khẩu (ít nhất 8 ký tự, tối đa 72 byte).'], 422);
        }
        $query = $pdo->prepare('SELECT id FROM roles WHERE code = ?');
        $query->execute([$role]);
        $roleId = $query->fetchColumn();
        if (!$roleId) {
            jsonResponse(['error' => 'Vai trò chưa được khai báo.'], 422);
        }

        $pdo->beginTransaction();
        $query = $pdo->prepare('INSERT INTO users(role_id,full_name,email,phone,password_hash) VALUES(?,?,?,?,?)');
        $query->execute([$roleId, trim($name), strtolower(trim($email)), trim($phone) ?: null, password_hash($password, PASSWORD_DEFAULT)]);
        $id = (int)$pdo->lastInsertId();
        if ($role !== 'manager') {
            $department = $role === 'receptionist' ? 'Lễ tân' : 'Dịch vụ';
            $title = $role === 'receptionist' ? 'Lễ tân' : 'Nhân viên';
            $query = $pdo->prepare('INSERT INTO staff_profiles(user_id,employee_code,department,job_title) VALUES(?,?,?,?)');
            $query->execute([$id, trim($code) ?: 'NV' . str_pad((string)$id, 4, '0', STR_PAD_LEFT), $department, $title]);
        }
        auditEvent($pdo, $admin['id'], 'CREATE_ACCOUNT', 'user', $id, 'Tạo tài khoản vai trò ' . $role);
        $pdo->commit();
        jsonResponse(['id' => $id, 'message' => 'Đã tạo tài khoản nhân viên.'], 201);
    }

    $id = filter_var($data['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $status = $data['status'] ?? '';
    $name = $data['full_name'] ?? '';
    $phone = $data['phone'] ?? '';
    if (!$id || ($method === 'POST' && !in_array($status, ['Hoạt động', 'Khóa'], true))
        || ($method === 'PUT' && (!is_string($name) || trim($name) === '' || mb_strlen(trim($name)) > 150
            || !is_string($phone) || mb_strlen(trim($phone)) > 30))) {
        jsonResponse(['error' => 'Thông tin cập nhật tài khoản không hợp lệ.'], 422);
    }

    $pdo->beginTransaction();
    $query = $pdo->prepare("SELECT u.status FROM users u JOIN roles r ON r.id = u.role_id
                           WHERE u.id = ? AND r.code IN ('receptionist','staff','manager') FOR UPDATE");
    $query->execute([$id]);
    $previous = $query->fetchColumn();
    if ($previous === false) {
        $pdo->rollBack();
        jsonResponse(['error' => 'Không tìm thấy tài khoản nhân viên.'], 404);
    }

    if ($method === 'POST' && $previous !== $status) {
        $pdo->prepare('UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?')->execute([$status, $id]);
        auditEvent($pdo, $admin['id'], $status === 'Khóa' ? 'LOCK_ACCOUNT' : 'UNLOCK_ACCOUNT', 'user', $id, $status);
    } elseif ($method === 'PUT') {
        $pdo->prepare('UPDATE users SET full_name = ?, phone = ?, updated_at = NOW() WHERE id = ?')
            ->execute([trim($name), trim($phone) ?: null, $id]);
        auditEvent($pdo, $admin['id'], 'UPDATE_ACCOUNT', 'user', $id, 'Cập nhật hồ sơ nhân viên');
    }
    $pdo->commit();
    jsonResponse(['message' => 'Đã cập nhật tài khoản.']);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($e instanceof PDOException && sqlErrorCode($e) === 1062) {
        jsonResponse(['error' => 'Email hoặc mã nhân viên đã tồn tại.'], 409);
    }
    error_log('admin_accounts.php: ' . $e->getMessage());
    jsonResponse(['error' => 'Không thể xử lý tài khoản nhân viên.'], 500);
}
