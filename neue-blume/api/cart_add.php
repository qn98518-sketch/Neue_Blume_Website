<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in        = get_json_input();
$productId = (int)($in['product_id'] ?? 0);
$qty       = (int)($in['qty'] ?? 0);
if ($productId < 1 || $qty < 1) send_json(['ok' => false, 'error' => 'Invalid product or quantity.'], 400);

// Sản phẩm có tồn tại không? Còn bao nhiêu hàng?
$stmt = $pdo->prepare("SELECT stock FROM products WHERE id = :id");
$stmt->execute([':id' => $productId]);
$product = $stmt->fetch();
if (!$product) send_json(['ok' => false, 'error' => 'Product not found.'], 404);

// Trong giỏ đã có sản phẩm này chưa?
$stmt = $pdo->prepare("SELECT quantity FROM cart_items WHERE user_id = :uid AND product_id = :pid");
$stmt->execute([':uid' => $userId, ':pid' => $productId]);
$existing = $stmt->fetch();

$newQty = $qty + ($existing ? (int)$existing['quantity'] : 0);
if ($newQty > (int)$product['stock']) {
    send_json(['ok' => false, 'error' => 'Not enough stock. Only ' . $product['stock'] . ' available.'], 400);
}

if ($existing) {
    // Đã có -> cập nhật số lượng
    $stmt = $pdo->prepare("UPDATE cart_items SET quantity = :q WHERE user_id = :uid AND product_id = :pid");
} else {
    // Chưa có -> thêm dòng mới
    $stmt = $pdo->prepare("INSERT INTO cart_items (quantity, user_id, product_id) VALUES (:q, :uid, :pid)");
}
$stmt->execute([':q' => $newQty, ':uid' => $userId, ':pid' => $productId]);

send_json(['ok' => true]);

