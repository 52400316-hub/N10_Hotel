<?php
/* Cong cu chan doan (chi dung khi phat trien): liet ke cot thuc te cua 3 bang. Xoa file nay khi nop bai. */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/catalog_lib.php';
try {
    $out = array();
    foreach (array('room_types', 'rooms', 'services') as $t) {
        $cols = colsOf($pdo, $t);
        $out[$t] = array_map(function ($c) { return $c['name'] . ' ' . $c['type'] . ($c['nullable'] ? ' NULL' : ' NOT NULL') . ($c['has_default'] ? ' DEFAULT' : '') . ($c['ident'] ? ' AUTO_INCREMENT' : ''); }, array_values($cols));
    }
    jsonResponse($out);
} catch (PDOException $e) { jsonResponse(array('error' => 'Khong doc duoc cau truc bang.'), 500); }
