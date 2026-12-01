<?php
require 'config.php';

// Lấy ?id= trên URL, ép về số nguyên
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

$sql = "SELECT p.id, p.name, p.price, p.description, p.image, p.stock, c.name AS category
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = :id";
$stmt = $pdo->prepare($sql);
$stmt->execute([':id' => $id]);
$p = $stmt->fetch();                  // fetch() = lấy 1 dòng; không có thì trả về false

if (!$p) {
    send_json(['error' => 'Product not found'], 404);   // 404 = không tìm thấy
}

$p['id']          = (int)$p['id'];
$p['price']       = (float)$p['price'];
$p['stock']       = (int)$p['stock'];
$p['category']    = $p['category'] ?? '';
$p['description'] = $p['description'] ?? '';
$p['image']       = $p['image'] ?? '';

send_json($p);