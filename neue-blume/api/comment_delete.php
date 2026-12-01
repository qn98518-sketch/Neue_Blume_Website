<?php
/* Chỉ CHỦ bình luận hoặc ADMIN mới được xóa. */
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in        = get_json_input();
$commentId = (int)($in['comment_id'] ?? 0);

// Bình luận này của ai?
$stmt = $pdo->prepare("SELECT user_id FROM comments WHERE id = :id");
$stmt->execute([':id' => $commentId]);
$comment = $stmt->fetch();
if (!$comment) {
    send_json(['ok' => false, 'error' => 'Comment not found.'], 404);
}

// Người đang đăng nhập có phải admin không? (hỏi database, không tin trình duyệt)
$stmt = $pdo->prepare("SELECT role FROM users WHERE id = :id");
$stmt->execute([':id' => $userId]);
$me = $stmt->fetch();
$isAdmin = $me && $me['role'] === 'admin';

// Không phải chủ bình luận và cũng không phải admin -> từ chối (403 = không có quyền)
if ((int)$comment['user_id'] !== $userId && !$isAdmin) {
    send_json(['ok' => false, 'error' => 'You cannot delete this comment.'], 403);
}

$stmt = $pdo->prepare("DELETE FROM comments WHERE id = :id");
$stmt->execute([':id' => $commentId]);

send_json(['ok' => true]);