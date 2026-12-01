<?php
require 'config.php';

// Lấy ?limit= trên URL, ép về số nguyên
$limit = isset($_GET['limit']) ? max(1, (int)$_GET['limit']) : 100;

// JOIN để lấy tên danh mục (bảng products chỉ lưu category_id)
$sql = "SELECT p.id, p.name, p.price, p.description, p.image, p.stock, c.name AS category
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        ORDER BY p.id ASC
        LIMIT :limit";

// Prepared statement: dùng :limit thay vì nối chuỗi để chống SQL injection
$stmt = $pdo->prepare($sql);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->execute();
$products = $stmt->fetchAll();

// MySQL trả mọi thứ dạng chuỗi, ép lại kiểu số cho JavaScript
foreach ($products as &$p) {
    $p['id']          = (int)$p['id'];
    $p['price']       = (float)$p['price'];
    $p['stock']       = (int)$p['stock'];
    $p['category']    = $p['category'] ?? '';
    $p['description'] = $p['description'] ?? '';
    $p['image']       = $p['image'] ?? '';
}

send_json($products);