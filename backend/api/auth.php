<?php
require_once __DIR__.'/auth_lib.php';
$method=$_SERVER['REQUEST_METHOD']; $data=requestData();
if ($method==='GET') { $u=authUser($pdo); if ($u && $u['role']==='customer') { $s=$pdo->prepare('SELECT date_of_birth,nationality FROM guest_profiles WHERE user_id=?'); $s->execute(array($u['id'])); $profile=$s->fetch(); $u['date_of_birth']=$profile?$profile['date_of_birth']:null; $u['nationality']=$profile?$profile['nationality']:'Việt Nam'; } if (empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32)); jsonResponse(array('user'=>$u?publicUser($u):null,'csrf'=>$_SESSION['csrf'])); }
if ($method==='PUT') { csrfCheck(); $u=requireRole($pdo,array('customer','receptionist','staff','manager','admin')); $name=trim((string)($data['full_name']??'')); $phone=trim((string)($data['phone']??'')); if($name===''||mb_strlen($name)>150||mb_strlen($phone)>30)jsonResponse(array('error'=>'Họ tên hoặc số điện thoại không hợp lệ.'),422); $s=$pdo->prepare('UPDATE users SET full_name=?,phone=?,updated_at=NOW() WHERE id=?');$s->execute(array($name,$phone?:null,$u['id']));auditEvent($pdo,$u['id'],'UPDATE_PROFILE','user',$u['id'],'Cập nhật hồ sơ cá nhân');$s=$pdo->prepare('SELECT u.id,u.full_name,u.email,u.phone,r.code AS role FROM users u JOIN roles r ON r.id=u.role_id WHERE u.id=?');$s->execute(array($u['id']));jsonResponse(array('message'=>'Lưu hồ sơ thành công.','user'=>$s->fetch())); }
if ($method!=='POST') jsonResponse(array('error'=>'Method không được hỗ trợ.'),405);
$action=isset($data['action'])?$data['action']:'';
if ($action==='register') {
  $name=trim(isset($data['full_name'])?$data['full_name']:''); $email=strtolower(trim(isset($data['email'])?$data['email']:'')); $pw=isset($data['password'])?$data['password']:''; $phone=trim(isset($data['phone'])?$data['phone']:'');
  if ($name===''||mb_strlen($name)>150||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($pw)<8) jsonResponse(array('error'=>'Vui lòng nhập họ tên, email hợp lệ và mật khẩu ít nhất 8 ký tự.'),422);
  try { $pdo->beginTransaction(); $role=$pdo->query("SELECT id FROM roles WHERE code='customer'")->fetchColumn(); if (!$role) throw new RuntimeException('Thiếu role customer.');
    $s=$pdo->prepare('INSERT INTO users(role_id,full_name,email,phone,password_hash) VALUES(?,?,?,?,?)'); $s->execute(array($role,$name,$email,$phone?:null,password_hash($pw,PASSWORD_DEFAULT))); $id=(int)$pdo->lastInsertId();
    $s=$pdo->prepare('INSERT INTO guest_profiles(user_id) VALUES(?)'); $s->execute(array($id)); auditEvent($pdo,null,'REGISTER','user',$id,'Đăng ký khách hàng'); $pdo->commit(); jsonResponse(array('message'=>'Đăng ký thành công. Vui lòng đăng nhập.'),201);
  } catch (PDOException $e) { if($pdo->inTransaction())$pdo->rollBack(); if(sqlErrorCode($e)===1062)jsonResponse(array('error'=>'Email đã được sử dụng.'),409); jsonResponse(array('error'=>'Không thể tạo tài khoản.'),500); }
}
if ($action==='login') {
  $email=strtolower(trim(isset($data['email'])?$data['email']:'')); $pw=isset($data['password'])?$data['password']:'';
  // Return an ASCII status flag so PDO_ODBC does not need to compare localized text in PHP.
  $s=$pdo->prepare("SELECT u.id,u.password_hash,CASE WHEN HEX(u.status) IN ('486FE1BAA17420C491E1BB996E67','416374697665') THEN 1 ELSE 0 END AS is_active,r.code AS role FROM users u JOIN roles r ON r.id=u.role_id WHERE u.email=?"); $s->execute(array($email)); $u=$s->fetch();
  if (!$u||(int)$u['is_active']!==1||!password_verify($pw,$u['password_hash'])) jsonResponse(array('error'=>'Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa.'),401);
  session_regenerate_id(true); $_SESSION['user_id']=(int)$u['id']; $_SESSION['csrf']=bin2hex(random_bytes(32));
  if(password_needs_rehash($u['password_hash'],PASSWORD_DEFAULT)){ $s=$pdo->prepare('UPDATE users SET password_hash=?,updated_at=NOW() WHERE id=?');$s->execute(array(password_hash($pw,PASSWORD_DEFAULT),$u['id'])); }
  auditEvent($pdo,$u['id'],'LOGIN','user',$u['id'],'Đăng nhập'); $s=$pdo->prepare('SELECT u.id,u.full_name,u.email,u.phone,r.code AS role FROM users u JOIN roles r ON r.id=u.role_id WHERE u.id=?');$s->execute(array($u['id'])); jsonResponse(array('user'=>$s->fetch(),'csrf'=>$_SESSION['csrf']));
}
if ($action==='logout') { csrfCheck(); $u=authUser($pdo); if($u)auditEvent($pdo,$u['id'],'LOGOUT','user',$u['id'],'Đăng xuất'); $_SESSION=array(); if(ini_get('session.use_cookies')){ $p=session_get_cookie_params();setcookie(session_name(),'',time()-42000,$p['path'],$p['domain'],$p['secure'],$p['httponly']); } session_destroy(); jsonResponse(array('message'=>'Đã đăng xuất.')); }
if ($action==='change_password') { csrfCheck(); $u=requireRole($pdo,array('admin','receptionist','staff','manager','customer')); $old=isset($data['current_password'])?$data['current_password']:''; $pw=isset($data['new_password'])?$data['new_password']:''; if(strlen($pw)<8)jsonResponse(array('error'=>'Mật khẩu mới phải có ít nhất 8 ký tự.'),422);
  $s=$pdo->prepare('SELECT password_hash FROM users WHERE id=?');$s->execute(array($u['id']));$hash=$s->fetchColumn();if(!password_verify($old,$hash))jsonResponse(array('error'=>'Mật khẩu hiện tại không đúng.'),422);
  $s=$pdo->prepare('UPDATE users SET password_hash=?,updated_at=NOW() WHERE id=?');$s->execute(array(password_hash($pw,PASSWORD_DEFAULT),$u['id']));auditEvent($pdo,$u['id'],'CHANGE_PASSWORD','user',$u['id'],'Đổi mật khẩu');jsonResponse(array('message'=>'Đổi mật khẩu thành công.'));
}
jsonResponse(array('error'=>'Action không hợp lệ.'),400);

