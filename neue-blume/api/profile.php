<?php
require 'config.php';

$userId = require_login();

$stmt = $pdo->prepare("SELECT id, name, email, role, created_at FROM users WHERE id = :id");
$stmt->execute([':id' => $userId]);
$user = $stmt->fetch();

if (!$user) {
    $_SESSION = [];     // tài khoản không còn tồn tại -> đăng xuất
    send_json(['ok' => false, 'error' => 'Please sign in first.'], 401);
}

send_json([
    'id'    => (int)$user['id'],
    'name'  => $user['name'],
    'email' => $user['email'],
    'role'  => $user['role'],
    'date'  => date('c', strtotime($user['created_at']))     // ngày tham gia
]);