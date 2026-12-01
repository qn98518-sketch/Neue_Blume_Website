<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
require_admin();

$in = get_json_input();
$id = (int)($in['id'] ?? 0);

$stmt = $pdo->prepare("SELECT image FROM products WHERE id = :id");
$stmt->execute([':id' => $id]);
$product = $stmt->fetch();
if (!$product) send_json(['ok' => false, 'error' => 'Product not found.'], 404);

try {
    $stmt = $pdo->prepare("DELETE FROM products WHERE id = :id");
    $stmt->execute([':id' => $id]);
} catch (PDOException $e) {
    // Mã 23000 = vi phạm khóa ngoại: sản phẩm đã nằm trong đơn hàng cũ nên không được xóa
    if ($e->getCode() === '23000') {
        send_json(['ok' => false, 'error' => 'This product is in existing orders and cannot be deleted. Set its stock to 0 instead.'], 409);
    }
    send_json(['ok' => false, 'error' => 'Could not delete the product.'], 500);
}

delete_product_image($product['image']);     // xóa luôn file ảnh
send_json(['ok' => true]);