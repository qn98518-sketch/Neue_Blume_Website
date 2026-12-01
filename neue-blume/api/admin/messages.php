<?php
require __DIR__ . '/../config.php';
require_admin();

$rows = $pdo->query("SELECT id, name, email, subject, message, is_read, created_at
                     FROM contact_messages ORDER BY id DESC")->fetchAll();

$messages = [];
foreach ($rows as $r) {
    $messages[] = [
        'id'      => (int)$r['id'],
        'name'    => $r['name'],
        'email'   => $r['email'],
        'subject' => $r['subject'],
        'message' => $r['message'],
        'is_read' => (bool)$r['is_read'],
        'date'    => date('c', strtotime($r['created_at']))
    ];
}
send_json($messages);