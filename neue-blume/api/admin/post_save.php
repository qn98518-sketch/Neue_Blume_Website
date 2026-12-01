<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$adminId = require_admin();

$in      = get_json_input();
$id      = (int)($in['id'] ?? 0);              // 0 = thêm mới
$title   = trim($in['title'] ?? '');
$content = trim($in['content'] ?? '');

if ($title === '' || $content === '') send_json(['ok' => false, 'error' => 'Title and content are required.'], 400);
if (strlen($title) > 255)              send_json(['ok' => false, 'error' => 'Title is too long.'], 400);

if ($id > 0) {
    // SỬA (giữ nguyên tác giả cũ)
    $stmt = $pdo->prepare("UPDATE posts SET title = :title, content = :content WHERE id = :id");
    $stmt->execute([':title' => $title, ':content' => $content, ':id' => $id]);
    send_json(['ok' => true, 'id' => $id]);
}

// THÊM MỚI: tác giả là admin đang đăng nhập (lấy từ session)
$stmt = $pdo->prepare("INSERT INTO posts (title, content, author_id) VALUES (:title, :content, :author)");
$stmt->execute([':title' => $title, ':content' => $content, ':author' => $adminId]);
send_json(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);