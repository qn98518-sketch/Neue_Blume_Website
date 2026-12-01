<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$adminId = require_admin();

$in = get_json_input();
$id = (int)($in['id'] ?? 0);

$stmt = $pdo->prepare("SELECT role FROM users WHERE id = :id");
$stmt->execute([':id' => $id]);
$user = $stmt->fetch();
if (!$user) send_json(['ok' => false, 'error' => 'User not found.'], 404);

if ($user['role'] === 'admin' || $id === $adminId) {
    send_json(['ok' => false, 'error' => 'Admin accounts cannot be deleted.'], 400);
}

try {
    // Giỏ hàng và bình luận của người này tự bị xóa theo (ON DELETE CASCADE trong database)
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = :id");
    $stmt->execute([':id' => $id]);
} catch (PDOException $e) {
    // 23000 = khóa ngoại: người này đã có đơn hàng, xóa sẽ mất lịch sử bán hàng
    if ($e->getCode() === '23000') {
        send_json(['ok' => false, 'error' => 'This user has orders and cannot be deleted. Lock the account instead.'], 409);
    }
    send_json(['ok' => false, 'error' => 'Could not delete the user.'], 500);
}

send_json(['ok' => true]);