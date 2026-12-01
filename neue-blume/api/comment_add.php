<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();     // phải đăng nhập mới được bình luận

$in      = get_json_input();
$postId  = (int)($in['post_id'] ?? 0);
$content = trim($in['content'] ?? '');

if ($content === '') {
    send_json(['ok' => false, 'error' => 'Comment cannot be empty.'], 400);
}
if (strlen($content) > 2000) {
    send_json(['ok' => false, 'error' => 'Comment is too long.'], 400);
}

// Bài viết có tồn tại không?
$stmt = $pdo->prepare("SELECT id FROM posts WHERE id = :id");
$stmt->execute([':id' => $postId]);
if (!$stmt->fetch()) {
    send_json(['ok' => false, 'error' => 'Post not found.'], 404);
}

// user_id lấy từ SESSION (server biết), KHÔNG lấy từ trình duyệt -> không ai mạo danh người khác được
$stmt = $pdo->prepare("INSERT INTO comments (post_id, user_id, content) VALUES (:pid, :uid, :content)");
$stmt->execute([':pid' => $postId, ':uid' => $userId, ':content' => $content]);

send_json(['ok' => true]);