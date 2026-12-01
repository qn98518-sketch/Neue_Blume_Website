<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in        = get_json_input();
$productId = (int)($in['product_id'] ?? 0);
$qty       = (int)($in['qty'] ?? 0);
if ($productId < 1 || $qty < 1) send_json(['ok' => false, 'error' => 'Invalid quantity.'], 400);

$stmt = $pdo->prepare("SELECT stock FROM products WHERE id = :id");
$stmt->execute([':id' => $productId]);
$product = $stmt->fetch();
if (!$product) send_json(['ok' => false, 'error' => 'Product not found.'], 404);
if ($qty > (int)$product['stock']) {
    send_json(['ok' => false, 'error' => 'Not enough stock. Only ' . $product['stock'] . ' available.'], 400);
}

// "AND user_id = :uid" đảm bảo chỉ sửa giỏ của CHÍNH người này
$stmt = $pdo->prepare("UPDATE cart_items SET quantity = :q WHERE user_id = :uid AND product_id = :pid");
$stmt->execute([':q' => $qty, ':uid' => $userId, ':pid' => $productId]);

send_json(['ok' => true]);

