<?php
require 'config.php';

$userId = require_login();

// 1) Lấy các đơn hàng của người này
$stmt = $pdo->prepare("SELECT id, total, receiver_name, phone, address, payment_method, status, created_at
                       FROM orders WHERE user_id = :uid ORDER BY id DESC");
$stmt->execute([':uid' => $userId]);
$orders = $stmt->fetchAll();

// 2) Lấy chi tiết sản phẩm của từng đơn
$stmtItems = $pdo->prepare("SELECT p.name, oi.quantity, oi.price
                            FROM order_items oi JOIN products p ON oi.product_id = p.id
                            WHERE oi.order_id = :oid");
$result = [];
foreach ($orders as $o) {
    $stmtItems->execute([':oid' => $o['id']]);
    $items = [];
    foreach ($stmtItems->fetchAll() as $row) {
        $items[] = ['name' => $row['name'], 'qty' => (int)$row['quantity'], 'price' => (float)$row['price']];
    }
    $result[] = [
        'id'      => (int)$o['id'],
        'total'   => (float)$o['total'],
        'name'    => $o['receiver_name'],
        'phone'   => $o['phone'],
        'address' => $o['address'],
        'payment' => $o['payment_method'],      // 'COD' hoặc 'BANK'
        'status'  => $o['status'],
        'date'    => date('c', strtotime($o['created_at'])),
        'items'   => $items
    ];
}

send_json($result);