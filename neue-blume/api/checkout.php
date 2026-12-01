<?php
/* Đặt hàng bằng TRANSACTION: các bước (tạo đơn, ghi chi tiết, trừ kho, xóa giỏ)
   hoặc cùng thành công, hoặc cùng hủy. Không bao giờ có chuyện "đã trừ kho nhưng chưa có đơn". */
require 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
$userId = require_login();

$in      = get_json_input();
$name    = trim($in['name'] ?? '');
$phone   = trim($in['phone'] ?? '');
$address = trim($in['address'] ?? '');
$payment = $in['payment'] ?? '';

// Kiểm tra dữ liệu ở server
if ($name === '' || $address === '') {
    send_json(['ok' => false, 'error' => 'Please enter your name and address.'], 400);
}
if (!preg_match('/^[0-9]{9,11}$/', $phone)) {
    send_json(['ok' => false, 'error' => 'Phone number must have 9-11 digits.'], 400);
}
if (!in_array($payment, ['COD', 'BANK'], true)) {
    send_json(['ok' => false, 'error' => 'Invalid payment method.'], 400);
}

try {
    $pdo->beginTransaction();          // ---- BẮT ĐẦU transaction ----

    // Lấy giỏ hàng + giá + tồn kho TỪ DATABASE (không tin giá do trình duyệt gửi).
    // FOR UPDATE: khóa các dòng sản phẩm, tránh 2 người cùng mua nốt món cuối cùng.
    $sql = "SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.user_id = :uid
            FOR UPDATE";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':uid' => $userId]);
    $items = $stmt->fetchAll();

    if (count($items) === 0) {
        $pdo->rollBack();
        send_json(['ok' => false, 'error' => 'Your bag is empty.'], 400);
    }

    // Kiểm tra tồn kho và tính tổng tiền
    $total = 0;
    foreach ($items as $it) {
        if ((int)$it['quantity'] > (int)$it['stock']) {
            $pdo->rollBack();          // hủy mọi thay đổi
            send_json(['ok' => false, 'error' => 'Only ' . $it['stock'] . ' left of "' . $it['name'] . '".'], 400);
        }
        $total += (float)$it['price'] * (int)$it['quantity'];
    }

    // 1) Tạo đơn hàng
    $stmt = $pdo->prepare("INSERT INTO orders (user_id, total, receiver_name, phone, address, payment_method)
                           VALUES (:uid, :total, :name, :phone, :address, :payment)");
    $stmt->execute([':uid' => $userId, ':total' => $total, ':name' => $name,
                    ':phone' => $phone, ':address' => $address, ':payment' => $payment]);
    $orderId = (int)$pdo->lastInsertId();

    // 2) Ghi chi tiết từng sản phẩm (lưu giá tại thời điểm mua) + 3) trừ tồn kho
    $insertItem = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, price)
                                 VALUES (:oid, :pid, :qty, :price)");
    $updateStock = $pdo->prepare("UPDATE products SET stock = stock - :qty WHERE id = :pid");
    foreach ($items as $it) {
        $insertItem->execute([':oid' => $orderId, ':pid' => $it['product_id'],
                              ':qty' => $it['quantity'], ':price' => $it['price']]);
        $updateStock->execute([':qty' => $it['quantity'], ':pid' => $it['product_id']]);
    }

    // 4) Xóa giỏ hàng
    $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = :uid");
    $stmt->execute([':uid' => $userId]);

    $pdo->commit();                    // ---- XÁC NHẬN: lưu tất cả ----
    send_json(['ok' => true, 'order_id' => $orderId]);

} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();   // có lỗi bất ngờ -> hủy hết
    send_json(['ok' => false, 'error' => 'Could not place the order. Please try again.'], 500);
}