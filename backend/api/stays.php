<?php
require_once __DIR__ . '/auth_lib.php';
function hotelHex($value) { return strtoupper(bin2hex($value)); }
// GET ?action=checkout&booking_id=... previews the booking and its invoice lines.
// POST action=checkout confirms the booking; booking_room_id remains supported for single-room callers.
function checkoutDetails(PDO $pdo, int $bookingId, bool $lock = false): ?array {
    $query = $pdo->prepare('SELECT b.id AS booking_id, b.booking_code, b.guest_user_id, u.full_name AS guest_name,
                                   b.check_in_date, b.check_out_date, DATEDIFF(b.check_out_date, b.check_in_date) AS nights
                            FROM bookings b JOIN users u ON u.id = b.guest_user_id WHERE b.id = ?' . ($lock ? ' FOR UPDATE' : ''));
    $query->execute([$bookingId]);
    $booking = $query->fetch();
    if (!$booking) return null;

    $query = $pdo->prepare('SELECT br.id AS booking_room_id, br.room_id, r.room_number, r.status AS room_status,
                                   rt.name AS room_type, br.price_per_night AS unit_price,
                                   CAST(br.price_per_night * CAST(? AS UNSIGNED) AS DECIMAL(18,2)) AS line_total,
                                   st.id AS stay_id, st.status AS stay_status, st.checked_out_at
                            FROM booking_rooms br JOIN rooms r ON r.id = br.room_id JOIN room_types rt ON rt.id = r.room_type_id
                            LEFT JOIN stays st ON st.booking_room_id = br.id WHERE br.booking_id = ? ORDER BY br.id' . ($lock ? ' FOR UPDATE' : ''));
    $query->execute([$booking['nights'], $bookingId]);
    $rooms = $query->fetchAll();
    $booking['active_rooms'] = array_values(array_filter($rooms, static function ($room) {
        return $room['stay_status'] === 'Đang lưu trú' && $room['checked_out_at'] === null;
    }));
    $booking['has_checked_out'] = count(array_filter($rooms, static function ($room) {
        return $room['stay_status'] === 'Đã trả phòng' && $room['checked_out_at'] !== null;
    })) > 0;

    $query = $pdo->prepare('SELECT id, invoice_number, total_amount FROM invoices WHERE booking_id = ? ORDER BY id LIMIT 1');
    $query->execute([$bookingId]);
    $booking['invoice'] = $query->fetch() ?: null;
    if ($booking['invoice']) {
        $query = $pdo->prepare('SELECT item_type, description, quantity, unit_price, line_total FROM invoice_items WHERE invoice_id = ? ORDER BY id');
        $query->execute([$booking['invoice']['id']]);
        $booking['items'] = $query->fetchAll();
        $booking['total_amount'] = $booking['invoice']['total_amount'];
        return $booking;
    }

    $items = [];
    foreach ($rooms as $room) {
        $items[] = ['item_type' => 'Phòng', 'description' => 'Phòng ' . $room['room_number'] . ' · ' . $room['room_type'],
                    'quantity' => $booking['nights'], 'unit_price' => $room['unit_price'], 'line_total' => $room['line_total']];
    }
    $query = $pdo->prepare("SELECT 'Dịch vụ' AS item_type, sri.service_name AS description, SUM(sri.quantity) AS quantity,
                                   sri.unit_price, CAST(SUM(sri.quantity * sri.unit_price) AS DECIMAL(18,2)) AS line_total
                            FROM service_requests sr JOIN service_request_items sri ON sri.service_request_id = sr.id
                            WHERE sr.booking_id = ? AND HEX(sr.status) = ?
                            GROUP BY sri.service_name, sri.unit_price ORDER BY sri.service_name, sri.unit_price");
    $query->execute([$bookingId, hotelHex('Hoàn tất')]);
    $booking['items'] = array_merge($items, $query->fetchAll());
    $cents = 0;
    foreach ($booking['items'] as $item) {
        $cents += (int) str_replace('.', '', $item['line_total']);
    }
    $booking['total_amount'] = sprintf('%d.%02d', intdiv($cents, 100), $cents % 100);
    return $booking;
}

function checkoutVersion(array $booking): string {
    return hash('sha256', serialize([array_column($booking['active_rooms'], 'stay_id'), $booking['items'], $booking['total_amount']]));
}

function checkoutView(array $booking): array {
    $booking['quote_version'] = checkoutVersion($booking);
    $booking['active_rooms'] = array_map(static function ($room) {
        return ['room_number' => $room['room_number'], 'room_type' => $room['room_type']];
    }, $booking['active_rooms']);
    unset($booking['guest_user_id'], $booking['has_checked_out']);
    return $booking;
}

function createCheckoutInvoice(PDO $pdo, array $booking, int $issuerId): array {
    $number = 'INV-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
    $total = $booking['total_amount'];
    $query = $pdo->prepare('INSERT INTO invoices(invoice_number,booking_id,guest_user_id,issued_by,subtotal,total_amount,status) VALUES(?,?,?,?,?,?,?)');
    $query->execute([$number, $booking['booking_id'], $booking['guest_user_id'], $issuerId, $total, $total, 'Chưa thanh toán']);
    $invoiceId = (int) $pdo->lastInsertId();
    $query = $pdo->prepare('INSERT INTO invoice_items(invoice_id,item_type,description,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?)');
    foreach ($booking['items'] as $item) {
        $query->execute([$invoiceId, $item['item_type'], $item['description'], $item['quantity'], $item['unit_price'], $item['line_total']]);
    }
    auditEvent($pdo, $issuerId, 'ISSUE', 'invoice', $invoiceId, $number);
    return ['id' => $invoiceId, 'invoice_number' => $number, 'total_amount' => $total];
}
$m=$_SERVER['REQUEST_METHOD']??'GET';$d=requestData();
try {
 if($m==='GET'){
  $u=requireRole($pdo,['receptionist','admin']);
  if (($_GET['action'] ?? '') === 'checkout') {
      $id = filter_var($_GET['booking_id'] ?? $_GET['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
      if (!$id) jsonResponse(['error' => 'Mã đặt phòng không hợp lệ.'], 422);
      $pdo->beginTransaction();
      $booking = checkoutDetails($pdo, $id);
      $pdo->commit();
      if (!$booking) jsonResponse(['error' => 'Không tìm thấy đơn đặt phòng.'], 404);
      if (!$booking['active_rooms'] && !$booking['has_checked_out']) {
          jsonResponse(['error' => 'Đơn này chưa có lượt đang lưu trú để check-out.'], 409);
      }
      jsonResponse(['data' => checkoutView($booking)]);
  }
  if (isset($_GET['id'])) {
      $bookingId = (int) $_GET['id'];
      $bookingRoomId = (int) ($_GET['booking_room_id'] ?? 0);
      $query = $pdo->prepare("SELECT b.id AS booking_id, b.booking_code, b.check_in_date, b.check_out_date,
                                    u.id AS guest_user_id, u.full_name AS guest_name, gp.identity_number,
                                    br.id AS booking_room_id, br.room_id AS current_room_id, r.room_type_id, rt.name AS room_type
                             FROM bookings b JOIN users u ON u.id = b.guest_user_id
                             LEFT JOIN guest_profiles gp ON gp.user_id = u.id
                             JOIN booking_rooms br ON br.booking_id = b.id
                             JOIN rooms r ON r.id = br.room_id JOIN room_types rt ON rt.id = r.room_type_id
                             WHERE b.id = ? AND (? = 0 OR br.id = ?) AND b.status IN ('Đã xác nhận','Đã nhận phòng')
                               AND NOT EXISTS (SELECT 1 FROM stays st WHERE st.booking_room_id = br.id)
                             ORDER BY br.id LIMIT 1");
      $query->execute([$bookingId, $bookingRoomId, $bookingRoomId]);
      $booking = $query->fetch();
      if (!$booking) jsonResponse(['error' => 'Không tìm thấy phòng chờ check-in trong đơn này.'], 404);

      $query = $pdo->prepare("SELECT r.id, r.room_number FROM rooms r
                             WHERE r.room_type_id = ? AND r.status = 'Sẵn sàng'
                               AND NOT EXISTS (SELECT 1 FROM booking_rooms br JOIN bookings b ON b.id = br.booking_id
                                               WHERE br.room_id = r.id AND br.id <> ?
                                                 AND b.status IN ('Đã xác nhận','Đã nhận phòng')
                                                 AND b.check_in_date < ? AND b.check_out_date > ?)
                             ORDER BY r.room_number");
      $query->execute([$booking['room_type_id'], $booking['booking_room_id'], $booking['check_out_date'], $booking['check_in_date']]);
      $booking['available_rooms'] = $query->fetchAll();
      jsonResponse(['data' => $booking]);
  }
  $q=trim($_GET['q']??'');$like='%'.$q.'%';$sql="SELECT b.id booking_id,b.booking_code,b.check_in_date,b.check_out_date,b.status booking_status,u.full_name guest_name,br.id booking_room_id,r.id room_id,r.room_number,st.id stay_id,st.status stay_status,CASE WHEN HEX(b.status)=? THEN 1 ELSE 0 END booking_state,CASE WHEN HEX(b.status)=? THEN 1 ELSE 0 END inhouse_state,CASE WHEN HEX(r.status)=? THEN 1 ELSE 0 END room_ready,CASE WHEN HEX(st.status)=? AND st.checked_out_at IS NULL THEN 1 ELSE 0 END stay_active FROM bookings b JOIN users u ON u.id=b.guest_user_id JOIN booking_rooms br ON br.booking_id=b.id JOIN rooms r ON r.id=br.room_id LEFT JOIN stays st ON st.booking_room_id=br.id WHERE (?='' OR b.booking_code LIKE ? OR r.room_number LIKE ? OR u.full_name LIKE ?) AND (HEX(b.status) IN(?,?,?) OR (HEX(st.status)=HEX('Đang lưu trú') AND st.checked_out_at IS NULL)) ORDER BY b.check_in_date";$q1=$pdo->prepare($sql);$q1->execute([hotelHex('Đã xác nhận'),hotelHex('Đang lưu trú'),hotelHex('Sẵn sàng'),hotelHex('Đang lưu trú'),$q,$like,$like,$like,hotelHex('Đã xác nhận'),hotelHex('Đã nhận phòng'),hotelHex('Đang lưu trú')]);jsonResponse(['data'=>$q1->fetchAll()]);
 }
 if($m!=='POST')jsonResponse(['error'=>'Phương thức không được hỗ trợ.'],405);csrfCheck();$u=requireRole($pdo,['receptionist','admin']);$action=$d['action']??'';$brId=(int)($d['booking_room_id']??0);$bookingId=(int)($d['booking_id']??0);
 if($action==='checkin'){
  $roomId=(int)($d['room_id']??0);$identity=trim((string)($d['id_number']??$d['identity_number']??''));if(!$brId||!$roomId||$identity===''||mb_strlen($identity)>50)jsonResponse(['error'=>'Chọn phòng và nhập giấy tờ hợp lệ.'],422);
  $pdo->beginTransaction();$q=$pdo->prepare("SELECT br.booking_id,br.room_id old_room_id,b.guest_user_id,b.check_in_date,b.check_out_date,r.room_type_id FROM booking_rooms br JOIN bookings b ON b.id=br.booking_id JOIN rooms r ON r.id=br.room_id WHERE br.id=? AND (?=0 OR b.id=?) AND b.status IN ('Đã xác nhận','Đã nhận phòng') AND NOT EXISTS(SELECT 1 FROM stays st WHERE st.booking_room_id=br.id) FOR UPDATE");$q->execute([$brId,$bookingId,$bookingId]);$b=$q->fetch();if(!$b){$pdo->rollBack();jsonResponse(['error'=>'Phòng không còn đủ điều kiện check-in.'],409);}
  $q=$pdo->prepare('SELECT id,status FROM rooms WHERE id=? AND room_type_id=? FOR UPDATE');$q->execute([$roomId,$b['room_type_id']]);$room=$q->fetch();if(!$room||hotelHex($room['status'])!==hotelHex('Sẵn sàng')){$pdo->rollBack();jsonResponse(['error'=>'Phòng không sẵn sàng hoặc sai hạng phòng.'],409);}
  if($roomId!==(int)$b['old_room_id']){$q=$pdo->prepare('SELECT COUNT(*) FROM booking_rooms br JOIN bookings b ON b.id=br.booking_id WHERE br.room_id=? AND br.id<>? AND HEX(b.status) IN(?,?) AND b.check_in_date<? AND b.check_out_date>?');$q->execute([$roomId,$brId,hotelHex('Đã xác nhận'),hotelHex('Đã nhận phòng'),$b['check_out_date'],$b['check_in_date']]);if((int)$q->fetchColumn()){$pdo->rollBack();jsonResponse(['error'=>'Phòng đã được giữ cho một lượt lưu trú khác.'],409);}$pdo->prepare('UPDATE booking_rooms SET room_id=? WHERE id=?')->execute([$roomId,$brId]);}
  $pdo->prepare('UPDATE guest_profiles SET identity_number=? WHERE user_id=?')->execute([$identity,$b['guest_user_id']]);$pdo->prepare('INSERT INTO stays(booking_room_id,checked_in_at,checked_in_by,status,notes) VALUES(?,NOW(),?,?,?)')->execute([$brId,$u['id'],'Đang lưu trú',substr(trim($d['notes']??''),0,1000)?:null]);$pdo->prepare('UPDATE rooms SET status=? WHERE id=?')->execute(['Đang có khách',$roomId]);$pdo->prepare('INSERT INTO room_status_history(room_id,old_status,new_status,changed_by,reason) VALUES(?,?,?,?,' . "'Check-in')")->execute([$roomId,$room['status'],'Đang có khách',$u['id']]);$pdo->prepare('UPDATE bookings SET status=?,updated_at=NOW() WHERE id=?')->execute(['Đã nhận phòng',$b['booking_id']]);auditEvent($pdo,$u['id'],'CHECKIN','stay',$brId,'Check-in');$pdo->commit();jsonResponse(['message'=>'Check-in thành công.']);
 }
 if ($action === 'checkout') {
     $id = filter_var($d['booking_id'] ?? $d['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
     $roomId = filter_var($d['booking_room_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
     if (!$id && !$roomId) jsonResponse(['error' => 'Chọn đơn đặt phòng để check-out.'], 422);
     if ($roomId) {
         $query = $pdo->prepare('SELECT booking_id FROM booking_rooms WHERE id = ?');
         $query->execute([$roomId]);
         $roomBookingId = (int) $query->fetchColumn();
         if (!$roomBookingId || ($id && $id !== $roomBookingId)) {
             jsonResponse(['error' => 'Phòng không thuộc đơn đặt phòng đã chọn.'], 422);
         }
         $id = $roomBookingId;
     }

     $pdo->beginTransaction();
     $booking = checkoutDetails($pdo, $id, true);
     if (!$booking) {
         $pdo->rollBack();
         jsonResponse(['error' => 'Không tìm thấy đơn đặt phòng.'], 404);
     }
     if (!$roomId && !$booking['active_rooms'] && $booking['has_checked_out'] && $booking['invoice']) {
         $pdo->commit();
         jsonResponse(['message' => 'Đơn đã check-out và đã có hóa đơn.', 'invoice_id' => $booking['invoice']['id'], 'data' => checkoutView($booking)]);
     }
     $rooms = array_values(array_filter($booking['active_rooms'], static function ($room) use ($roomId) {
         return !$roomId || (int) $room['booking_room_id'] === $roomId;
     }));
     if (!$rooms) {
         $pdo->rollBack();
         jsonResponse(['error' => 'Không còn phòng đang lưu trú để check-out.'], 409);
     }
     if (isset($d['quote_version']) && $d['quote_version'] !== checkoutVersion($booking)) {
         $pdo->rollBack();
         jsonResponse(['error' => 'Thông tin lưu trú hoặc hóa đơn đã thay đổi. Vui lòng kiểm tra lại trước khi xác nhận.'], 409);
     }

     $closeStay = $pdo->prepare('UPDATE stays SET checked_out_at = NOW(), checked_out_by = ?, status = ? WHERE id = ?');
     $updateRoom = $pdo->prepare('UPDATE rooms SET status = ? WHERE id = ?');
     $addTask = $pdo->prepare('INSERT INTO housekeeping_tasks(room_id,task_type,status,priority,scheduled_at,notes) VALUES(?,?,?,?,NOW(),?)');
     $addHistory = $pdo->prepare('INSERT INTO room_status_history(room_id,old_status,new_status,changed_by,reason) VALUES(?,?,?,?,?)');
     foreach ($rooms as $room) {
         $closeStay->execute([$u['id'], 'Đã trả phòng', $room['stay_id']]);
         $updateRoom->execute(['Chờ dọn dẹp', $room['room_id']]);
         $addTask->execute([$room['room_id'], 'Dọn phòng', 'Chờ xử lý', 'Cao', 'Tự tạo khi khách check-out']);
         $addHistory->execute([$room['room_id'], $room['room_status'], 'Chờ dọn dẹp', $u['id'], 'Check-out']);
         auditEvent($pdo, $u['id'], 'CHECKOUT', 'stay', $room['booking_room_id'], 'Check-out');
     }
     $booking['invoice'] = $booking['invoice'] ?? createCheckoutInvoice($pdo, $booking, (int) $u['id']);
     $checkedOut = array_column($rooms, 'stay_id');
     $booking['active_rooms'] = array_values(array_filter($booking['active_rooms'], static function ($room) use ($checkedOut) {
         return !in_array($room['stay_id'], $checkedOut, true);
     }));
     $pdo->prepare('UPDATE bookings SET updated_at = NOW() WHERE id = ?')->execute([$id]);
     $pdo->commit();
     jsonResponse(['message' => 'Check-out thành công. Hóa đơn đã sẵn sàng.', 'invoice_id' => $booking['invoice']['id'], 'data' => checkoutView($booking)]);
 }
 jsonResponse(['error'=>'Action không hợp lệ.'],400);
} catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();error_log('stays.php: '.$e->getMessage());jsonResponse(['error'=>'Không thể xử lý lưu trú.'],500);}
