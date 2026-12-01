<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);

$in      = get_json_input();
$name    = trim($in['name'] ?? '');
$email   = trim($in['email'] ?? '');
$subject = trim($in['subject'] ?? '');
$message = trim($in['message'] ?? '');

// ---- Kiểm tra dữ liệu ở server ----
if ($name === '' || $email === '' || $subject === '' || $message === '') {
    send_json(['ok' => false, 'error' => 'Please fill in all fields.'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(['ok' => false, 'error' => 'Email is not valid.'], 400);
}
if (strlen($name) > 100 || strlen($email) > 150 || strlen($subject) > 200) {
    send_json(['ok' => false, 'error' => 'One of the fields is too long.'], 400);
}
if (strlen($message) < 10)   send_json(['ok' => false, 'error' => 'Message is too short (at least 10 characters).'], 400);
if (strlen($message) > 3000) send_json(['ok' => false, 'error' => 'Message is too long.'], 400);

// ---- Chống gửi liên tục (spam): mỗi phiên chỉ gửi 1 tin / 10 giây ----
if (isset($_SESSION['last_contact']) && time() - $_SESSION['last_contact'] < 10) {
    send_json(['ok' => false, 'error' => 'Please wait a few seconds before sending another message.'], 429);   // 429 = gửi quá nhanh
}

// Đang đăng nhập thì ghi user_id (lấy từ session), khách thì để NULL
$userId = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;

$stmt = $pdo->prepare("INSERT INTO contact_messages (user_id, name, email, subject, message)
                       VALUES (:uid, :name, :email, :subject, :message)");
$stmt->execute([':uid' => $userId, ':name' => $name, ':email' => $email, ':subject' => $subject, ':message' => $message]);

$_SESSION['last_contact'] = time();
send_json(['ok' => true]);

