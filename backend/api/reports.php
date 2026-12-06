<?php
require_once __DIR__ . '/auth_lib.php';

requireRole($pdo, ['manager', 'admin', 'receptionist']);
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonResponse(['error' => 'Phương thức không được hỗ trợ.'], 405);
}

$today = new DateTimeImmutable('today', new DateTimeZone('Asia/Ho_Chi_Minh'));
$from = $_GET['from'] ?? $today->format('Y-m-01');
$to = $_GET['to'] ?? $today->format('Y-m-d');
$validDate = static function ($value): bool {
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) {
        return false;
    }
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    return $date !== false && $date->format('Y-m-d') === $value && $value >= '1000-01-01' && $value < '9999-12-31';
};
if (!$validDate($from) || !$validDate($to) || $to < $from) {
    jsonResponse(['error' => 'Khoảng ngày không hợp lệ.'], 422);
}
$start = new DateTimeImmutable($from);
$end = (new DateTimeImmutable($to))->modify('+1 day');
$until = $end->format('Y-m-d');

try {
    $query = $pdo->prepare('SELECT COALESCE(SUM(CASE WHEN ii.item_type = ? THEN ii.line_total ELSE 0 END), 0) AS room_revenue,
                                   COALESCE(SUM(CASE WHEN ii.item_type = ? THEN ii.line_total ELSE 0 END), 0) AS service_revenue
                            FROM invoice_items ii JOIN invoices i ON i.id = ii.invoice_id
                            WHERE i.issued_at >= ? AND i.issued_at < ? AND i.status <> ?');
    $query->execute(['Phòng', 'Dịch vụ', $from, $until, 'Đã hủy']);
    $charges = $query->fetch();

    $query = $pdo->prepare('SELECT COALESCE(SUM(total_amount), 0) FROM invoices
                            WHERE issued_at >= ? AND issued_at < ? AND status <> ?');
    $query->execute([$from, $until, 'Đã hủy']);
    $billed = $query->fetchColumn();

    $query = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM payments
                            WHERE paid_at >= ? AND paid_at < ? AND status = ?');
    $query->execute([$from, $until, 'Thành công']);
    $collected = $query->fetchColumn();

    // Count booked room-nights, including completed stays, in the selected period.
    $query = $pdo->prepare('SELECT COUNT(*) FROM rooms WHERE status <> ?');
    $query->execute(['Bảo trì']);
    $inventoryNights = (int)$query->fetchColumn() * $start->diff($end)->days;
    $query = $pdo->prepare('SELECT COALESCE(SUM(DATEDIFF(LEAST(b.check_out_date, ?), GREATEST(b.check_in_date, ?))), 0)
                            FROM booking_rooms br JOIN bookings b ON b.id = br.booking_id JOIN rooms r ON r.id = br.room_id
                            WHERE b.check_in_date < ? AND b.check_out_date > ? AND b.status IN (?, ?, ?) AND r.status <> ?');
    $query->execute([$until, $from, $until, $from, 'Đã xác nhận', 'Đã nhận phòng', 'Đã hoàn tất', 'Bảo trì']);
    $bookedNights = (int)$query->fetchColumn();

    $query = $pdo->prepare('SELECT b.booking_code, u.full_name, u.phone, r.room_number, b.check_in_date,
                                   b.check_out_date, st.checked_in_at
                            FROM stays st JOIN booking_rooms br ON br.id = st.booking_room_id
                            JOIN bookings b ON b.id = br.booking_id JOIN users u ON u.id = b.guest_user_id
                            JOIN rooms r ON r.id = br.room_id
                            WHERE st.status = ? AND st.checked_out_at IS NULL
                            ORDER BY b.check_in_date, r.room_number');
    $query->execute(['Đang lưu trú']);
    $guests = $query->fetchAll();

    $counts = [];
    foreach (['bookings', 'stays', 'service_requests', 'invoices'] as $table) {
        $counts[$table] = (int)$pdo->query('SELECT COUNT(*) FROM ' . $table)->fetchColumn();
    }

    jsonResponse(['data' => [
        'counts' => $counts,
        'period' => ['from' => $from, 'to' => $to],
        'revenue' => (float)$billed,
        'collected_revenue' => (float)$collected,
        'service_revenue' => (float)$charges['service_revenue'],
        'room_revenue' => (float)$charges['room_revenue'],
        'occupancy_percent' => $inventoryNights ? round(100 * $bookedNights / $inventoryNights, 2) : 0,
        'current_guests' => $guests,
    ]]);
} catch (Throwable $e) {
    error_log('reports.php: ' . $e->getMessage());
    jsonResponse(['error' => 'Không thể tổng hợp báo cáo.'], 500);
}
