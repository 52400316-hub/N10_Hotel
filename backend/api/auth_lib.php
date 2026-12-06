<?php
require_once __DIR__ . '/db.php';
if (session_status() !== PHP_SESSION_ACTIVE) {
    // Auth endpoints are nested under /backend/api, while pages live under
    // /customer and /auth. Scope the session cookie to the whole site.
    session_set_cookie_params(array('lifetime'=>0, 'path'=>'/', 'httponly'=>true, 'samesite'=>'Lax', 'secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'));
    session_start();
}
function authUser($pdo) {
    if (empty($_SESSION['user_id'])) return null;
    // HEX avoids collation conflicts when an existing users table was created
    // with utf8mb4_unicode_ci but the connection/default literals use general_ci.
    $s=$pdo->prepare("SELECT u.id,u.full_name,u.email,u.phone,r.code AS role,CASE WHEN HEX(u.status) IN ('486FE1BAA17420C491E1BB996E67','416374697665') THEN 1 ELSE 0 END AS is_active FROM users u JOIN roles r ON r.id=u.role_id WHERE u.id=?");
    $s->execute(array($_SESSION['user_id'])); $u=$s->fetch();
    if (!$u || (int)$u['is_active'] !== 1) { $_SESSION=array(); return null; }
    return $u;
}
function requireRole($pdo,$roles) { $u=authUser($pdo); if (!$u) jsonResponse(array('error'=>'Vui lòng đăng nhập.'),401); if (!in_array($u['role'],$roles,true)) jsonResponse(array('error'=>'Bạn không có quyền thực hiện thao tác này.'),403); return $u; }
function auditEvent($pdo,$actor,$action,$type,$id=null,$details=null) {
    $s=$pdo->prepare('INSERT INTO audit_logs(actor_user_id,action,entity_type,entity_id,details,ip_address) VALUES(?,?,?,?,?,?)');
    $s->execute(array($actor,$action,$type,$id===null?null:(string)$id,$details,substr(isset($_SERVER['REMOTE_ADDR'])?$_SERVER['REMOTE_ADDR']:'',0,45)));
}
function csrfCheck() {
    $token=isset($_SERVER['HTTP_X_CSRF_TOKEN'])?$_SERVER['HTTP_X_CSRF_TOKEN']:'';
    if (empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'],$token)) jsonResponse(array('error'=>'CSRF token không hợp lệ.'),403);
}
function publicUser($u) { unset($u['status'], $u['is_active']); return $u; }
