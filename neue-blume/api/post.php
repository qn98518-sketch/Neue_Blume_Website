<?php
require 'config.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

// JOIN bảng users để lấy tên tác giả
$sql = "SELECT po.id, po.title, po.content, po.created_at, u.name AS author
        FROM posts po
        JOIN users u ON po.author_id = u.id
        WHERE po.id = :id";
$stmt = $pdo->prepare($sql);
$stmt->execute([':id' => $id]);
$post = $stmt->fetch();

if (!$post) {
    send_json(['error' => 'Post not found'], 404);
}

$post['id']   = (int)$post['id'];
$post['date'] = date('c', strtotime($post['created_at']));
unset($post['created_at']);

send_json($post);