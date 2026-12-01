<?php
require 'config.php';

// FETCH_COLUMN: chỉ lấy cột name thành mảng ["Chăm sóc da", ...]
$names = $pdo->query("SELECT name FROM categories ORDER BY id")->fetchAll(PDO::FETCH_COLUMN);

send_json($names);
?>