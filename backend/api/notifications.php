<?php
require_once __DIR__ . '/auth_lib.php';$m=$_SERVER['REQUEST_METHOD'];$d=requestData();
try{
 if($m==='GET'){$u=requireRole($pdo,array('customer','staff','receptionist','manager','admin'));$s=$pdo->prepare('SELECT id,title,message,notification_type,is_read,created_at,read_at FROM notifications WHERE user_id=? ORDER BY created_at DESC');$s->execute(array($u['id']));jsonResponse(array('data'=>$s->fetchAll()));}
 if($m==='POST'){csrfCheck();$u=requireRole($pdo,array('customer','staff','receptionist','manager','admin'));$action=$d['action']??'read';if($action==='read_all'){$pdo->prepare('UPDATE notifications SET is_read=1,read_at=NOW() WHERE user_id=? AND is_read=0')->execute(array($u['id']));jsonResponse(array('message'=>'Đã đánh dấu đã đọc.'));}$id=(int)($d['id']??0);if(!$id)jsonResponse(array('error'=>'Thiếu thông báo.'),422);$s=$pdo->prepare('UPDATE notifications SET is_read=1,read_at=NOW() WHERE id=? AND user_id=?');$s->execute(array($id,$u['id']));if(!$s->rowCount())jsonResponse(array('error'=>'Không tìm thấy thông báo.'),404);jsonResponse(array('message'=>'Đã đánh dấu đã đọc.'));}
 jsonResponse(array('error'=>'Phương thức không được hỗ trợ.'),405);
}catch(Throwable $e){jsonResponse(array('error'=>'Không thể tải/cập nhật thông báo.'),500);}
