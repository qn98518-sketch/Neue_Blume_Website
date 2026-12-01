<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['ok' => false, 'error' => 'POST only.'], 405);
}

$in       = get_json_input();
$email    = strtolower(trim($in['email'] ?? ''));
$password = $in['password'] ?? '';

$stmt = $pdo->prepare("SELECT id, name, email, password, role, is_active FROM users WHERE email = :email");
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

// password_verify so mật khẩu người dùng gõ với chuỗi đã mã hóa trong database.
// Cố ý báo chung "Wrong email or password" để kẻ xấu không biết email nào có thật
if (!$user || !password_verify($password, $user['password'])) {
    send_json(['ok' => false, 'error' => 'Wrong email or password.'], 401);
}
if (!$user['is_active']) {
    send_json(['ok' => false, 'error' => 'This account has been locked.'], 403);
}

session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];

// Chỉ trả thông tin cần thiết, TUYỆT ĐỐI không trả mật khẩu
send_json(['ok' => true, 'user' => [
    'id' => (int)$user['id'], 'name' => $user['name'], 'email' => $user['email'], 'role' => $user['role']
]]);

