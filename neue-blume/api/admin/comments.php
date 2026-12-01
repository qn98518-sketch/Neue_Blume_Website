<?php
require __DIR__ . '/../config.php';
require_admin();

$sql = "SELECT c.id, c.content, c.created_at, u.name AS user_name, po.title AS post_title
        FROM comments c
        JOIN users u  ON c.user_id = u.id
        JOIN posts po ON c.post_id = po.id
        ORDER BY c.id DESC";

$comments = [];
foreach ($pdo->query($sql)->fetchAll() as $r) {
    $comments[] = [
        'id'         => (int)$r['id'],
        'content'    => $r['content'],
        'user_name'  => $r['user_name'],
        'post_title' => $r['post_title'],
        'date'       => date('c', strtotime($r['created_at']))
    ];
}
send_json($comments);