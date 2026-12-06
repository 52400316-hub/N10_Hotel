<?php
require_once __DIR__.'/auth_lib.php';
// Chỉ khởi tạo qua CLI hoặc phiên admin đã xác thực, tránh endpoint công khai đổi mật khẩu.
if (PHP_SAPI !== 'cli') {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') jsonResponse(['error' => 'Chỉ chấp nhận POST.'], 405);
    requireRole($pdo, ['admin']);
    csrfCheck();
}
$hash=password_hash('password',PASSWORD_DEFAULT);
$s=$pdo->prepare("UPDATE users SET password_hash=? WHERE password_hash LIKE 'PLACEHOLDER%' OR password_hash='' OR password_hash IS NULL");$s->execute(array($hash));
jsonResponse(array('updated'=>$s->rowCount(),'message'=>'Đã cập nhật các hash placeholder.'));
