<?php
require 'config.php';

$limit = isset($_GET['limit']) ? max(1, (int)$_GET['limit']) : 100;

// JOIN bảng users để lấy tên tác giả
$sql = "SELECT po.id, po.title, po.content, po.created_at, u.name AS author
        FROM posts po
        JOIN users u ON po.author_id = u.id
        ORDER BY po.id DESC
        LIMIT :limit";

$stmt = $pdo->prepare($sql);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->execute();
$posts = $stmt->fetchAll();

foreach ($posts as &$p) {
    $p['id']   = (int)$p['id'];
    // Đổi ngày sang chuẩn ISO để JavaScript đọc được ở mọi trình duyệt
    $p['date'] = date('c', strtotime($p['created_at']));
    unset($p['created_at']);
}

send_json($posts);