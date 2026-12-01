<?php
require 'config.php';

$postId = isset($_GET['post_id']) ? (int)$_GET['post_id'] : 0;

// JOIN bảng users để lấy tên người bình luận
$sql = "SELECT c.id, c.user_id, c.content, c.created_at, u.name AS user_name
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = :pid
        ORDER BY c.id ASC";
$stmt = $pdo->prepare($sql);
$stmt->execute([':pid' => $postId]);

$comments = [];
foreach ($stmt->fetchAll() as $row) {
    $comments[] = [
        'id'        => (int)$row['id'],
        'user_id'   => (int)$row['user_id'],
        'user_name' => $row['user_name'],
        'content'   => $row['content'],
        'date'      => date('c', strtotime($row['created_at']))
    ];
}

send_json($comments);