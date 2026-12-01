<?php
require 'config.php';

// Chỉ nhận phương thức POST (dữ liệu gửi trong body, không hiện trên URL)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['ok' => false, 'error' => 'POST only.'], 405);
}

$in       = get_json_input();
$name     = trim($in['name'] ?? '');
$email    = strtolower(trim($in['email'] ?? ''));
$password = $in['password'] ?? '';

// Kiểm tra dữ liệu Ở SERVER (kiểm tra ở trình duyệt ai cũng bỏ qua được)
if ($name === '' || $email === '' || $password === '') {
    send_json(['ok' => false, 'error' => 'Please fill in all fields.'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(['ok' => false, 'error' => 'Email is not valid.'], 400);
}
if (strlen($password) < 6) {
    send_json(['ok' => false, 'error' => 'Password must be at least 6 characters.'], 400);
}

// Email đã tồn tại chưa?
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = :email");
$stmt->execute([':email' => $email]);
if ($stmt->fetch()) {
    send_json(['ok' => false, 'error' => 'This email is already registered.'], 409);
}

// Mã hóa mật khẩu rồi mới lưu. KHÔNG BAO GIỜ lưu mật khẩu chữ thường
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO users (name, email, password) VALUES (:name, :email, :password)");
$stmt->execute([':name' => $name, ':email' => $email, ':password' => $hash]);
$id = (int)$pdo->lastInsertId();      // id của dòng vừa thêm

// Đăng ký xong tự đăng nhập: ghi id vào session
session_regenerate_id(true);          // đổi mã phiên mới để chống "session fixation"
$_SESSION['user_id'] = $id;

send_json(['ok' => true, 'user' => ['id' => $id, 'name' => $name, 'email' => $email, 'role' => 'user']]);

