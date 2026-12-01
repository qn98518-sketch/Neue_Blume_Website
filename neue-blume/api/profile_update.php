<?php
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in   = get_json_input();
$name = trim($in['name'] ?? '');

if ($name === '')          send_json(['ok' => false, 'error' => 'Name is required.'], 400);
if (strlen($name) > 100)   send_json(['ok' => false, 'error' => 'Name is too long.'], 400);

// WHERE id = :id với id lấy từ SESSION -> chỉ sửa được tài khoản của CHÍNH mình
$stmt = $pdo->prepare("UPDATE users SET name = :name WHERE id = :id");
$stmt->execute([':name' => $name, ':id' => $userId]);

send_json(['ok' => true, 'name' => $name]);

