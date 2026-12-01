<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in      = get_json_input();
$current = $in['current_password'] ?? '';
$new     = $in['new_password'] ?? '';

// Phải nhập ĐÚNG mật khẩu hiện tại: nếu ai đó mượn máy đang đăng nhập của bạn thì cũng không đổi được
$stmt = $pdo->prepare("SELECT password FROM users WHERE id = :id");
$stmt->execute([':id' => $userId]);
$row = $stmt->fetch();
if (!$row || !password_verify($current, $row['password'])) {
    send_json(['ok' => false, 'error' => 'Current password is incorrect.'], 400);
}

if (strlen($new) < 6)    send_json(['ok' => false, 'error' => 'New password must be at least 6 characters.'], 400);
if ($new === $current)   send_json(['ok' => false, 'error' => 'New password must be different from the current one.'], 400);

// Mã hóa mật khẩu mới rồi lưu
$stmt = $pdo->prepare("UPDATE users SET password = :p WHERE id = :id");
$stmt->execute([':p' => password_hash($new, PASSWORD_DEFAULT), ':id' => $userId]);

session_regenerate_id(true);       // đổi mã phiên mới cho an toàn
send_json(['ok' => true]);