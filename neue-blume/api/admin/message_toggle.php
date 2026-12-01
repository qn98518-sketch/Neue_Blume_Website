<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
require_admin();

$in = get_json_input();
$id = (int)($in['id'] ?? 0);

// 1 - is_read: đảo 0 thành 1 và 1 thành 0
$stmt = $pdo->prepare("UPDATE contact_messages SET is_read = 1 - is_read WHERE id = :id");
$stmt->execute([':id' => $id]);

$stmt = $pdo->prepare("SELECT is_read FROM contact_messages WHERE id = :id");
$stmt->execute([':id' => $id]);
$row = $stmt->fetch();
if (!$row) send_json(['ok' => false, 'error' => 'Message not found.'], 404);

send_json(['ok' => true, 'is_read' => (bool)$row['is_read']]);