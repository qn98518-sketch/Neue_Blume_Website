<?php
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
require_admin();

$in = get_json_input();
$id = (int)($in['id'] ?? 0);

$stmt = $pdo->prepare("DELETE FROM contact_messages WHERE id = :id");
$stmt->execute([':id' => $id]);

if ($stmt->rowCount() === 0) send_json(['ok' => false, 'error' => 'Message not found.'], 404);
send_json(['ok' => true]);