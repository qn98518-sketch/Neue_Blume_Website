<?php
require __DIR__ . '/../config.php';
require_admin();

$stats = [
    'products' => (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn(),
    'users'    => (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role = 'user'")->fetchColumn(),
    'orders'   => (int)$pdo->query("SELECT COUNT(*) FROM orders")->fetchColumn(),
    // Doanh thu = tổng các đơn không bị hủy (COALESCE: chưa có đơn nào thì trả 0 thay vì NULL)
    'revenue'  => (float)$pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status <> 'cancelled'")->fetchColumn()
];

send_json($stats);