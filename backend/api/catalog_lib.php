<?php
/* Ham dung chung cho room_types.php, rooms.php, services.php.
   Doc cau truc that cua bang trong MySQL (information_schema) de API tu khop voi database
   cua nhom (vd. cot hotel_id bat buoc, ten cot khac script mau), thay vi gia dinh co dinh. */

function qid($name) { return '`' . str_replace('`', '``', (string)$name) . '`'; }

/* Tra ve mang: ten_cot_viet_thuong => ['name','nullable','ident','computed','type','has_default'] */
function colsOf($pdo, $table) {
    static $cache = array();
    if (isset($cache[$table])) return $cache[$table];
    if (isset($GLOBALS['__schema_stub'][$table])) return $cache[$table] = $GLOBALS['__schema_stub'][$table];
    $st = $pdo->prepare("SELECT COLUMN_NAME AS name, (IS_NULLABLE='YES') AS nullable, (EXTRA LIKE '%auto_increment%') AS ident, (EXTRA LIKE '%generated%') AS computed, DATA_TYPE AS type, (COLUMN_DEFAULT IS NOT NULL) AS has_default FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? ORDER BY ORDINAL_POSITION");
    $st->execute(array($table));
    $out = array();
    foreach ($st->fetchAll() as $r) {
        $out[strtolower($r['name'])] = array('name' => $r['name'], 'nullable' => (int)$r['nullable'], 'ident' => (int)$r['ident'],
            'computed' => (int)$r['computed'], 'type' => strtolower($r['type']), 'has_default' => (int)$r['has_default']);
    }
    if (!$out) jsonResponse(array('error' => 'Khong tim thay bang ' . $table . ' trong database HotelUP.'), 500);
    return $cache[$table] = $out;
}
/* Chon cot dau tien ton tai trong danh sach ten du kien; null neu khong co. */
function pickCol($cols, $cands, $onlyType = null) {
    foreach ($cands as $c) {
        $k = strtolower($c);
        if (isset($cols[$k]) && ($onlyType === null || in_array($cols[$k]['type'], (array)$onlyType, true))) return $cols[$k]['name'];
    }
    return null;
}
/* Bang/cot ma $table.$col tham chieu (khoa ngoai); null neu khong co. */
function fkTarget($pdo, $table, $col) {
    if (isset($GLOBALS['__fk_stub'])) return isset($GLOBALS['__fk_stub'][$table . '.' . $col]) ? $GLOBALS['__fk_stub'][$table . '.' . $col] : null; // chi dung khi kiem thu
    $st = $pdo->prepare("SELECT REFERENCED_TABLE_NAME AS rt, REFERENCED_COLUMN_NAME AS rc FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=? AND REFERENCED_TABLE_NAME IS NOT NULL LIMIT 1");
    $st->execute(array($table, $col));
    $r = $st->fetch();
    return $r ? array($r['rt'], $r['rc']) : null;
}
/* Cac cot NOT NULL khong co gia tri mac dinh ma API khong gui (vd. hotel_id): tu dien gia tri hop ly. */
function fillRequired($pdo, $table, $cols, &$fields) {
    $have = array();
    foreach ($fields as $k => $_) $have[strtolower($k)] = true;
    foreach ($cols as $lk => $c) {
        if (isset($have[$lk]) || $c['nullable'] || $c['ident'] || $c['computed'] || $c['has_default']) continue;
        if (in_array($c['type'], array('timestamp', 'rowversion'), true)) continue;
        $v = null;
        $fk = fkTarget($pdo, $table, $c['name']);
        if ($fk) {
            // uu tien gia tri dang dung o chinh bang nay (cung khach san), neu chua co thi lay dong dau cua bang cha
            $v = $pdo->query('SELECT ' . qid($c['name']) . ' FROM ' . qid($table) . ' WHERE ' . qid($c['name']) . ' IS NOT NULL')->fetchColumn();
            if ($v === false || $v === null) $v = $pdo->query('SELECT ' . qid($fk[1]) . ' FROM ' . qid($fk[0]) . ' ORDER BY ' . qid($fk[1]))->fetchColumn();
            if ($v === false || $v === null)
                jsonResponse(array('error' => 'Bang ' . $table . ' bat buoc cot ' . $c['name'] . ' (khoa ngoai toi ' . $fk[0] . ') nhung bang ' . $fk[0] . ' chua co du lieu. Hay them du lieu cho bang do truoc.'), 409);
        } elseif (in_array($c['type'], array('bit', 'tinyint'), true)) $v = (stripos($c['name'], 'active') !== false || stripos($c['name'], 'enable') !== false) ? 1 : 0;
        elseif (in_array($c['type'], array('int', 'bigint', 'smallint', 'tinyint', 'decimal', 'numeric', 'float', 'double', 'real', 'mediumint'), true)) $v = 0;
        elseif (in_array($c['type'], array('date', 'datetime', 'timestamp'), true)) $v = date('Y-m-d H:i:s');
        elseif (in_array($c['type'], array('uniqueidentifier'), true)) $v = sprintf('%04x%04x-%04x-4%03x-%04x-%04x%04x%04x', mt_rand(0, 65535), mt_rand(0, 65535), mt_rand(0, 65535), mt_rand(0, 4095), mt_rand(32768, 49151), mt_rand(0, 65535), mt_rand(0, 65535), mt_rand(0, 65535));
        else $v = '';
        $fields[$c['name']] = $v;
    }
}
function insertRow($pdo, $table, $cols, $fields) {
    fillRequired($pdo, $table, $cols, $fields);
    $names = array_keys($fields);
    $sql = 'INSERT INTO ' . qid($table) . '(' . implode(',', array_map('qid', $names)) . ') VALUES(' . implode(',', array_fill(0, count($names), '?')) . ')';
    $st = $pdo->prepare($sql);
    $st->execute(array_values($fields));
    return $st;
}
function updateRow($pdo, $table, $idCol, $id, $fields) {
    $sets = array();
    foreach (array_keys($fields) as $n) $sets[] = qid($n) . '=?';
    $st = $pdo->prepare('UPDATE ' . qid($table) . ' SET ' . implode(',', $sets) . ' WHERE ' . qid($idCol) . '=?');
    $vals = array_values($fields); $vals[] = $id;
    $st->execute($vals);
    return $st;
}
function rowExists($pdo, $table, $idCol, $id) {
    $st = $pdo->prepare('SELECT 1 FROM ' . qid($table) . ' WHERE ' . qid($idCol) . '=?');
    $st->execute(array($id));
    return (bool)$st->fetchColumn();
}
function requireCol($col, $what, $table) {
    if ($col === null) jsonResponse(array('error' => 'Bang ' . $table . ' khong co cot cho "' . $what . '". Mo backend/api/schema.php de xem cac cot hien co.'), 500);
    return $col;
}

