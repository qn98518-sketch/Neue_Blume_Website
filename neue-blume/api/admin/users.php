<?php
require __DIR__ . '/../config.php';//Trong PHP, __DIR__ là một hằng số ma thuật (magic constant) trả về đường dẫn tuyệt đối đến thư mục chứa file PHP đang chạy
require_admin();

$rows = $pdo->query("SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id")->fetchAll();

$users = [];
foreach ($rows as $r) {
    $users[] = [
        'id'        => (int)$r['id'],
        'name'      => $r['name'],
        'email'     => $r['email'],
        'role'      => $r['role'],
        'is_active' => (bool)$r['is_active'],
        'date'      => date('c', strtotime($r['created_at']))
    ];
}
send_json($users);