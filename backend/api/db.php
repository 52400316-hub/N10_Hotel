<?php
/* HotelUP PDO connection for MariaDB/MySQL on XAMPP. */
ini_set('display_errors', '0');
error_reporting(E_ALL);
date_default_timezone_set('Asia/Ho_Chi_Minh');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    http_response_code(204); exit;
}
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
function requestData() {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : array();
}
$pdo = null;
try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=hotelup;charset=utf8mb4', 'root', '', array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ));
} catch (PDOException $e) {
    jsonResponse(array('error' => 'PHP chưa kết nối được MariaDB/MySQL. Kiểm tra dịch vụ MySQL, database hotelup và extension pdo_mysql.', 'pdo_mysql' => extension_loaded('pdo_mysql')), 500);
}
function sqlErrorCode($e) {
    if (!empty($e->errorInfo[1])) return (int)$e->errorInfo[1];
    return 0;
}
function sqlFail($e, $label, $duplicateMessage) {
    $code = sqlErrorCode($e);
    if ($code === 1062) jsonResponse(array('error' => $duplicateMessage), 409);
    if ($code === 1451 || $code === 1452 || $code === 3819) jsonResponse(array('error' => 'Không thể thực hiện: ' . $label . ' đang được sử dụng ở bảng khác hoặc dữ liệu vi phạm ràng buộc.'), 409);
    if (in_array($code, array(1054, 1146, 1364, 1048), true)) jsonResponse(array('error' => 'Cấu trúc bảng ' . $label . ' không khớp database/hotelup_mysql.sql. Kiểm tra schema MySQL.'), 500);
    jsonResponse(array('error' => 'Lỗi SQL khi xử lý ' . $label . '.'), 500);
}
