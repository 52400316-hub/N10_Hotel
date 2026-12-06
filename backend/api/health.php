<?php
require_once __DIR__ . '/db.php';
try {
    $row = $pdo->query('SELECT DATABASE() AS database_name, VERSION() AS server_version')->fetch();
    jsonResponse(array('ok' => true, 'message' => 'Đã kết nối MariaDB/MySQL.', 'database' => $row['database_name'], 'server' => $row['server_version']));
} catch (PDOException $e) { jsonResponse(array('error' => 'Không truy vấn được MariaDB/MySQL.'), 500); }
