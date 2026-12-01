<?php
require 'config.php';

// Khách chưa đăng nhập: trả giỏ rỗng (để menu và trang giỏ không bị lỗi)
if (empty($_SESSION['user_id'])) {
    send_json(['loggedIn' => false, 'items' => [], 'total' => 0, 'count' => 0]);
}
$userId = (int)$_SESSION['user_id'];

// JOIN để lấy thông tin sản phẩm của từng dòng trong giỏ
$sql = "SELECT p.id, p.name, p.price, p.image, p.stock, ci.quantity
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.user_id = :uid
        ORDER BY ci.id";
$stmt = $pdo->prepare($sql);
$stmt->execute([':uid' => $userId]);

$items = [];
$total = 0;
$count = 0;
foreach ($stmt->fetchAll() as $row) {
    $price    = (float)$row['price'];
    $qty      = (int)$row['quantity'];
    $subtotal = $price * $qty;
    $items[] = [
        'product'  => ['id' => (int)$row['id'], 'name' => $row['name'], 'price' => $price,
                       'image' => $row['image'] ?? '', 'stock' => (int)$row['stock']],
        'qty'      => $qty,
        'subtotal' => $subtotal
    ];
    $total += $subtotal;   // tổng tiền
    $count += $qty;        // tổng số món (hiện trên biểu tượng giỏ)
}

send_json(['loggedIn' => true, 'items' => $items, 'total' => $total, 'count' => $count]);

