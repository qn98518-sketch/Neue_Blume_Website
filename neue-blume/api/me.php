<?php
require 'config.php';

$user = null;

if (isset($_SESSION['user_id'])) {
    // Hỏi lại database để chắc tài khoản vẫn còn và chưa bị khóa
    $stmt = $pdo->prepare("SELECT id, name, email, role FROM users WHERE id = :id AND is_active = 1");
    $stmt->execute([':id' => $_SESSION['user_id']]);
    $user = $stmt->fetch() ?: null;

    if ($user) {
        $user['id'] = (int)$user['id'];
    } else {
        $_SESSION = [];    // tài khoản đã bị xóa/khóa -> coi như đăng xuất
    }
}

send_json(['user' => $user]);