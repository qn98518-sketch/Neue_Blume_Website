<?php
require __DIR__ . '/../config.php';
require_admin();

$sql = "SELECT o.id, o.total, o.receiver_name, o.phone, o.address, o.payment_method, o.status, o.created_at,
               u.name AS customer
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.id DESC";
$orders = $pdo->query($sql)->fetchAll();

$stmtItems = $pdo->prepare("SELECT p.name, oi.quantity
                            FROM order_items oi JOIN products p ON oi.product_id = p.id
                            WHERE oi.order_id = :oid");
$result = [];
foreach ($orders as $o) {
    $stmtItems->execute([':oid' => $o['id']]);
    $items = [];
    foreach ($stmtItems->fetchAll() as $row) {
        $items[] = ['name' => $row['name'], 'qty' => (int)$row['quantity']];
    }
    $result[] = [
        'id'       => (int)$o['id'],
        'customer' => $o['customer'],
        'name'     => $o['receiver_name'],
        'phone'    => $o['phone'],
        'address'  => $o['address'],
        'payment'  => $o['payment_method'],
        'total'    => (float)$o['total'],
        'status'   => $o['status'],
        'date'     => date('c', strtotime($o['created_at'])),
        'items'    => $items
    ];
}
send_json($result);