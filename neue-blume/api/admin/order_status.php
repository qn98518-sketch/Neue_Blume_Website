<?php
/* Hủy đơn  -> trả hàng về kho.
   Mở lại đơn đã hủy -> trừ kho lại (nếu còn đủ hàng).
   Dùng TRANSACTION để trạng thái và tồn kho luôn khớp nhau. */
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
require_admin();

$in     = get_json_input();
$id     = (int)($in['id'] ?? 0);
$status = $in['status'] ?? '';

if (!in_array($status, ['pending', 'shipping', 'completed', 'cancelled'], true)) {
    send_json(['ok' => false, 'error' => 'Invalid status.'], 400);
}

try {
    $pdo->beginTransaction();

    // FOR UPDATE: khóa dòng đơn hàng trong lúc xử lý
    $stmt = $pdo->prepare("SELECT status FROM orders WHERE id = :id FOR UPDATE");
    $stmt->execute([':id' => $id]);
    $order = $stmt->fetch();
    if (!$order) {
        $pdo->rollBack();
        send_json(['ok' => false, 'error' => 'Order not found.'], 404);
    }
    $old = $order['status'];

    if ($old !== $status) {
        $stmt = $pdo->prepare("SELECT product_id, quantity FROM order_items WHERE order_id = :id");
        $stmt->execute([':id' => $id]);
        $items = $stmt->fetchAll();

        if ($status === 'cancelled') {
            // Hủy đơn: cộng hàng trở lại kho
            $up = $pdo->prepare("UPDATE products SET stock = stock + :q WHERE id = :pid");
            foreach ($items as $it) $up->execute([':q' => $it['quantity'], ':pid' => $it['product_id']]);

        } elseif ($old === 'cancelled') {
            // Mở lại đơn đã hủy: phải còn đủ hàng mới trừ kho
            $check = $pdo->prepare("SELECT stock, name FROM products WHERE id = :pid FOR UPDATE");
            $up    = $pdo->prepare("UPDATE products SET stock = stock - :q WHERE id = :pid");
            foreach ($items as $it) {
                $check->execute([':pid' => $it['product_id']]);
                $p = $check->fetch();
                if (!$p || (int)$p['stock'] < (int)$it['quantity']) {
                    $pdo->rollBack();
                    send_json(['ok' => false, 'error' => 'Not enough stock of "' . ($p['name'] ?? '?') . '" to reopen this order.'], 409);
                }
                $up->execute([':q' => $it['quantity'], ':pid' => $it['product_id']]);
            }
        }

        $stmt = $pdo->prepare("UPDATE orders SET status = :s WHERE id = :id");
        $stmt->execute([':s' => $status, ':id' => $id]);
    }

    $pdo->commit();
    send_json(['ok' => true]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    send_json(['ok' => false, 'error' => 'Could not update the order.'], 500);
}