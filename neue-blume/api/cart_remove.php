<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in        = get_json_input();
$productId = (int)($in['product_id'] ?? 0);

$stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = :uid AND product_id = :pid");
$stmt->execute([':uid' => $userId, ':pid' => $productId]);

send_json(['ok' => true]);