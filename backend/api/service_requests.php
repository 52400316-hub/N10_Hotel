<?php
require_once __DIR__ . '/auth_lib.php';
$m=$_SERVER['REQUEST_METHOD']??'GET';$d=requestData();
function serviceRows(PDO $pdo,string $where,array $args){$sql="SELECT sr.id,sr.request_code,sr.booking_id,sr.room_id,sr.requested_by,sr.assigned_to,assignee.full_name assigned_to_name,sr.status,CASE HEX(sr.status) WHEN '4DE1BB9B69' THEN 'NEW' WHEN 'C490C3A3207068C3A26E2063C3B46E67' THEN 'ASSIGNED' WHEN 'C490616E672078E1BBAD206CC3BD' THEN 'IN_PROGRESS' WHEN '486FC3A06E2074E1BAA574' THEN 'DONE' WHEN 'C490C3A32068E1BBA779' THEN 'CANCELLED' ELSE 'OTHER' END status_code,sr.requested_at,sr.completed_at,sr.notes,sr.result_notes,b.booking_code,u.full_name guest_name,r.room_number,(SELECT GROUP_CONCAT(CONCAT(sri.service_name,' - ',sri.quantity) SEPARATOR ', ') FROM service_request_items sri WHERE sri.service_request_id=sr.id) services FROM service_requests sr JOIN bookings b ON b.id=sr.booking_id JOIN users u ON u.id=sr.requested_by LEFT JOIN rooms r ON r.id=sr.room_id LEFT JOIN users assignee ON assignee.id=sr.assigned_to $where ORDER BY sr.requested_at DESC";$q=$pdo->prepare($sql);$q->execute($args);return $q->fetchAll();}
try{
 if($m==='GET'){$u=requireRole($pdo,['customer','receptionist','staff','admin']);if($u['role']==='customer')$rows=serviceRows($pdo,'WHERE sr.requested_by=?',[$u['id']]);elseif($u['role']==='staff'||($_GET['mine']??'')==='1')$rows=serviceRows($pdo,'WHERE sr.assigned_to=?',[$u['id']]);else $rows=serviceRows($pdo,'WHERE 1=1',[]);if(isset($_GET['id']))$rows=array_values(array_filter($rows,fn($r)=>(int)$r['id']===(int)$_GET['id']));$services=[];$staff=[];if($u['role']==='customer'){foreach($rows as &$row)unset($row['result_notes']);unset($row);$q=$pdo->query("SELECT id,name,price FROM services WHERE HEX(status)='C490616E672063756E672063E1BAA570' ORDER BY name");$services=$q->fetchAll();}if(in_array($u['role'],['receptionist','admin'],true)){$q=$pdo->prepare("SELECT u.id,u.full_name FROM users u JOIN roles r ON r.id=u.role_id WHERE r.code='staff' AND HEX(u.status)=? ORDER BY u.full_name");$q->execute(['486FE1BAA17420C491E1BB996E67']);$staff=$q->fetchAll();}$bookings=[];jsonResponse(['data'=>$rows,'bookings'=>$bookings,'services'=>$services,'staff'=>$staff]);}
 if($m!=='POST')jsonResponse(['error'=>'Phương thức không được hỗ trợ.'],405);csrfCheck();$u=requireRole($pdo,['customer','staff','receptionist','admin']);$action=$d['action']??'create';
 if($action==='create'){$u=requireRole($pdo,['customer']);$booking=(int)($d['booking_id']??0);$service=(int)($d['service_id']??0);$qty=max(1,min(50,(int)($d['quantity']??1)));$time=trim((string)($d['preferred_time']??''));$notes=substr(trim((string)($d['note']??$d['notes']??'')),0,1000);if(!$booking||!$service)jsonResponse(['error'=>'Chọn đơn đặt phòng và dịch vụ.'],422);if($time!==''&&!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/',$time))jsonResponse(['error'=>'Thời gian không hợp lệ.'],422);$pdo->beginTransaction();$q=$pdo->prepare('SELECT id,HEX(status) status_hex FROM bookings WHERE id=? AND guest_user_id=? FOR UPDATE');$q->execute([$booking,$u['id']]);$b=$q->fetch();if(!$b||!in_array($b['status_hex'],['C490C3A32078C3A163206E68E1BAAD6E','C490C3A3206E68E1BAAD6E207068C3B26E67'],true)){$pdo->rollBack();jsonResponse(['error'=>'Đơn không đủ điều kiện yêu cầu dịch vụ.'],409);}$q=$pdo->prepare('SELECT room_id FROM booking_rooms WHERE booking_id=? ORDER BY id LIMIT 1');$q->execute([$booking]);$room=$q->fetchColumn();$q=$pdo->prepare('SELECT id,name,price FROM services WHERE id=? AND HEX(status)=?');$q->execute([$service,'C490616E672063756E672063E1BAA570']);$sv=$q->fetch();if(!$room||!$sv){$pdo->rollBack();jsonResponse(['error'=>'Phòng hoặc dịch vụ hiện không khả dụng.'],422);}$code='SR-'.date('Ymd').'-'.strtoupper(bin2hex(random_bytes(3)));$q=$pdo->prepare("INSERT INTO service_requests(request_code,booking_id,room_id,requested_by,status,preferred_time,notes) VALUES(?,?,?,?,CONVERT(0x4DE1BB9B69 USING utf8mb4),?,?)");$q->execute([$code,$booking,$room,$u['id'],$time?:null,$notes?:null]);$id=(int)$pdo->lastInsertId();$pdo->prepare('INSERT INTO service_request_items(service_request_id,service_id,service_name,quantity,unit_price) VALUES(?,?,?,?,?)')->execute([$id,$sv['id'],$sv['name'],$qty,$sv['price']]);auditEvent($pdo,$u['id'],'CREATE','service_request',$id,$code);$pdo->commit();jsonResponse(['message'=>'Đã gửi yêu cầu dịch vụ.','data'=>['id'=>$id,'request_code'=>$code]],201);}
 if($action==='assign'){$u=requireRole($pdo,['receptionist','admin']);$id=(int)($d['id']??0);$staff=(int)($d['assigned_to']??0);if(!$id||!$staff)jsonResponse(['error'=>'Thiếu yêu cầu hoặc nhân viên.'],422);$pdo->beginTransaction();$q=$pdo->prepare("SELECT u.id FROM users u JOIN roles r ON r.id=u.role_id WHERE u.id=? AND r.code='staff' AND HEX(u.status)=?");$q->execute([$staff,'486FE1BAA17420C491E1BB996E67']);if(!$q->fetchColumn()){$pdo->rollBack();jsonResponse(['error'=>'Nhân viên được chọn không hợp lệ.'],422);}$q=$pdo->prepare('SELECT id FROM service_requests WHERE id=? AND HEX(status)=? FOR UPDATE');$q->execute([$id,'4DE1BB9B69']);if(!$q->fetchColumn()){$pdo->rollBack();jsonResponse(['error'=>'Yêu cầu không tồn tại hoặc đã được phân công.'],409);}$q=$pdo->prepare('UPDATE service_requests SET assigned_to=?,status=CONVERT(0xC490C3A3207068C3A26E2063C3B46E67 USING utf8mb4) WHERE id=?');$q->execute([$staff,$id]);auditEvent($pdo,$u['id'],'ASSIGN','service_request',$id,'assigned_to='.$staff);$pdo->commit();jsonResponse(['message'=>'Đã phân công yêu cầu.']);}
 if ($action === 'status') {
     // result_notes is staff-visible; notes from the original request stay intact.
     $u = requireRole($pdo, ['staff', 'receptionist', 'admin']);
     $id = filter_var($d['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
     $status = $d['status'] ?? '';
     $notes = $d['result_notes'] ?? $d['notes'] ?? null;
     if (!$id || !in_array($status, ['Đang xử lý', 'Hoàn tất', 'Đã hủy'], true)
         || ($notes !== null && (!is_string($notes) || mb_strlen($notes) > 1000))) {
         jsonResponse(['error' => 'Mã yêu cầu, trạng thái hoặc ghi nhận kết quả không hợp lệ.'], 422);
     }

     $staff = $u['role'] === 'staff';
     $allowed = [
         'Đang xử lý' => $staff ? ['Đã phân công'] : ['Đã phân công', 'Đang xử lý'],
         'Hoàn tất' => $staff ? ['Đang xử lý'] : ['Đã phân công', 'Đang xử lý'],
         'Đã hủy' => ['Mới'],
     ];
     $pdo->beginTransaction();
     $query = $pdo->prepare('SELECT assigned_to, status FROM service_requests WHERE id = ? FOR UPDATE');
     $query->execute([$id]);
     $request = $query->fetch();
     if (!$request || ($staff && (int)$request['assigned_to'] !== (int)$u['id'])) {
         $pdo->rollBack();
         jsonResponse(['error' => 'Không tìm thấy yêu cầu được giao.'], 404);
     }
     if (($staff && $status === 'Đã hủy') || !in_array($request['status'], $allowed[$status], true)) {
         $pdo->rollBack();
         jsonResponse(['error' => 'Yêu cầu không thể chuyển sang trạng thái này.'], 409);
     }

     $query = $pdo->prepare('UPDATE service_requests SET status = ?, result_notes = COALESCE(?, result_notes),
                             completed_at = IF(? = 1, NOW(), completed_at) WHERE id = ?');
     $query->execute([$status, $notes === null ? null : trim($notes), (int)($status === 'Hoàn tất'), $id]);
     auditEvent($pdo, $u['id'], 'UPDATE_STATUS', 'service_request', $id, $status);
     $pdo->commit();
     jsonResponse(['message' => 'Đã cập nhật yêu cầu dịch vụ.']);
 }
 jsonResponse(['error'=>'Action không hợp lệ.'],400);
}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();error_log('service_requests.php: '.$e->getMessage());jsonResponse(['error'=>'Không thể xử lý yêu cầu dịch vụ.'],500);}

