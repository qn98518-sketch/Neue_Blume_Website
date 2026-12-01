<?php
/* Thêm HOẶC sửa sản phẩm (kèm tải ảnh lên).
   Nhận dữ liệu dạng FORM (multipart/form-data) vì có thể kèm file ảnh:
     id (có = sửa, trống = thêm), name, price, stock, category (TÊN danh mục), description, image (file) */
require __DIR__ . '/../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send_json(['ok' => false, 'error' => 'POST only.'], 405);
require_admin();

// Dữ liệu dạng form nằm trong $_POST, file nằm trong $_FILES
$id          = (int)($_POST['id'] ?? 0);
$name        = trim($_POST['name'] ?? '');
$price       = (float)($_POST['price'] ?? 0);
$stock       = (string)($_POST['stock'] ?? '');
$category    = trim($_POST['category'] ?? '');
$description = trim($_POST['description'] ?? '');

// ---- Kiểm tra dữ liệu ----
if ($name === '')          send_json(['ok' => false, 'error' => 'Name is required.'], 400);
if ($price <= 0)           send_json(['ok' => false, 'error' => 'Price must be greater than 0.'], 400);
if (!ctype_digit($stock))  send_json(['ok' => false, 'error' => 'Stock must be a whole number (0 or more).'], 400);
$stock = (int)$stock;

// Đổi TÊN danh mục thành category_id
$stmt = $pdo->prepare("SELECT id FROM categories WHERE name = :name");
$stmt->execute([':name' => $category]);
$categoryId = $stmt->fetchColumn();
if (!$categoryId) send_json(['ok' => false, 'error' => 'Category does not exist.'], 400);

// ---- Xử lý ảnh tải lên (không bắt buộc) ----
$newImage = null;      // null = không đổi ảnh
if (isset($_FILES['image']) && $_FILES['image']['error'] !== UPLOAD_ERR_NO_FILE) {
    $f = $_FILES['image'];

    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE) {
        send_json(['ok' => false, 'error' => 'Image is too large.'], 400);
    }
    if ($f['error'] !== UPLOAD_ERR_OK) {
        send_json(['ok' => false, 'error' => 'Image upload failed.'], 400);
    }
    if ($f['size'] > 2 * 1024 * 1024) {
        send_json(['ok' => false, 'error' => 'Image must be 2MB or smaller.'], 400);
    }

    // Kiểm tra NỘI DUNG file có thật là ảnh không (không tin tên file hay loại file do trình duyệt báo)
    $info = @getimagesize($f['tmp_name']);
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/avif' => 'avif'];
    if (!$info || !isset($allowed[$info['mime']])) {
        send_json(['ok' => false, 'error' => 'Only JPG, PNG, WEBP or AVIF images are allowed.'], 400);
    }

    // Tên mới ngẫu nhiên để 2 ảnh trùng tên không ghi đè nhau; đuôi file do SERVER chọn
    if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0755, true);
    $filename = date('Ymd-His') . '-' . bin2hex(random_bytes(4)) . '.' . $allowed[$info['mime']];

    if (!move_uploaded_file($f['tmp_name'], UPLOAD_DIR . $filename)) {
        send_json(['ok' => false, 'error' => 'Could not save the image.'], 500);
    }
    $newImage = 'uploads/products/' . $filename;      // đường dẫn lưu vào database
}

// ---- Lưu vào database ----
if ($id > 0) {
    // SỬA
    $stmt = $pdo->prepare("SELECT image FROM products WHERE id = :id");
    $stmt->execute([':id' => $id]);
    $old = $stmt->fetch();
    if (!$old) {
        if ($newImage) delete_product_image($newImage);
        send_json(['ok' => false, 'error' => 'Product not found.'], 404);
    }

    if ($newImage !== null) {
        $sql = "UPDATE products SET name=:name, price=:price, stock=:stock, category_id=:cat,
                description=:descr, image=:image WHERE id=:id";
    } else {
        $sql = "UPDATE products SET name=:name, price=:price, stock=:stock, category_id=:cat,
                description=:descr WHERE id=:id";
    }
    $params = [':name' => $name, ':price' => $price, ':stock' => $stock, ':cat' => $categoryId,
               ':descr' => $description, ':id' => $id];
    if ($newImage !== null) $params[':image'] = $newImage;
    $pdo->prepare($sql)->execute($params);

    if ($newImage !== null) delete_product_image($old['image']);   // xóa ảnh cũ cho đỡ rác
    send_json(['ok' => true, 'id' => $id]);
}

// THÊM MỚI
$stmt = $pdo->prepare("INSERT INTO products (name, price, description, image, stock, category_id)
                       VALUES (:name, :price, :descr, :image, :stock, :cat)");
$stmt->execute([':name' => $name, ':price' => $price, ':descr' => $description,
                ':image' => $newImage ?? '', ':stock' => $stock, ':cat' => $categoryId]);
send_json(['ok' => true, 'id' => (int)$pdo->lastInsertId()]);