<?php
require_once __DIR__ . '/auth_lib.php';
requireRole($pdo, array('manager', 'admin'));
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonResponse(array('error' => 'Phương thức không được hỗ trợ.'), 405);
}

try {
    $sql = "SELECT u.id, u.full_name, u.email, u.phone, gp.date_of_birth, gp.nationality, gp.gender, gp.address,
                   COUNT(DISTINCT b.id) AS booking_count,
                   MAX(b.created_at) AS last_booking_at,
                   GROUP_CONCAT(DISTINCT b.booking_code ORDER BY b.created_at DESC SEPARATOR ', ') AS booking_codes
            FROM users u
            JOIN roles r ON r.id = u.role_id AND r.code = 'customer'
            LEFT JOIN guest_profiles gp ON gp.user_id = u.id
            LEFT JOIN bookings b ON b.guest_user_id = u.id
            GROUP BY u.id, u.full_name, u.email, u.phone, gp.date_of_birth, gp.nationality, gp.gender, gp.address
            ORDER BY last_booking_at DESC, u.full_name ASC";
    jsonResponse(array('data' => $pdo->query($sql)->fetchAll()));
} catch (PDOException $e) {
    jsonResponse(array('error' => 'Không thể tải hồ sơ khách hàng.'), 500);
}
