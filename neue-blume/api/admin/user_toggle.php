<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$adminId = require_admin();

$in = get_json_input();
$id = (int)($in['id'] ?? 0);

$stmt = $pdo->prepare("SELECT role, is_active FROM users WHERE id = :id");
$stmt->execute([':id' => $id]);
$user = $stmt->fetch();
if (!$user) send_json(['ok' => false, 'error' => 'User not found.'], 404);

// Không khóa được admin (kể cả chính mình) để khỏi tự khóa mình ra khỏi hệ thống
if ($user['role'] === 'admin' || $id === $adminId) {
    send_json(['ok' => false, 'error' => 'Admin accounts cannot be locked.'], 400);
}

$newState = $user['is_active'] ? 0 : 1;               // đảo trạng thái
$stmt = $pdo->prepare("UPDATE users SET is_active = :s WHERE id = :id");
$stmt->execute([':s' => $newState, ':id' => $id]);

send_json(['ok' => true, 'is_active' => (bool)$newState]);