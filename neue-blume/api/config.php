<?php
// ---- SESSION: cách PHP "nhớ" ai đang đăng nhập ----
// httponly = JavaScript không đọc được cookie này (chống đánh cắp khi bị XSS)
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

// ---- Đọc dữ liệu JSON mà JavaScript gửi lên (fetch với method POST) ----
function get_json_input() {
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

$DB_HOST = 'localhost';
$DB_NAME = 'cosmetics_shop';
$DB_USER = 'root';
$DB_PASS = '';

date_default_timezone_set('Asia/Ho_Chi_Minh');

function send_json($data, $status = 200) {//Gui cho js duoi dang json
    http_response_code($status);//Thiet lap trang thai ma http tra ve client
    header('Content-Type: application/json; charset=utf-8');//Thiep lap header, cho bt Dữ liệu Backend trả về có định dạng JSON va sử dụng bảng mã UTF-8 để hỗ trợ tiếng Việt và các ký tự Unicode.
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- Bắt buộc đăng nhập: trả về id người dùng, chưa đăng nhập thì dừng và báo lỗi 401 ----
function require_login() {
    if (empty($_SESSION['user_id'])) {
        send_json(['ok' => false, 'error' => 'Please sign in first.'], 401);   // 401 = chưa đăng nhập
    }
    return (int)$_SESSION['user_id'];
}

// ---- Thư mục chứa ảnh sản phẩm do admin tải lên (nằm ngoài thư mục api) ----
define('UPLOAD_DIR', __DIR__ . '/../uploads/products/');

// ---- Chỉ cho ADMIN: trả về id admin, không phải admin thì dừng và báo lỗi 403 ----
function require_admin() {
    global $pdo;
    $userId = require_login();             // phải đăng nhập trước (chưa đăng nhập -> 401)
    $stmt = $pdo->prepare("SELECT role FROM users WHERE id = :id");
    $stmt->execute([':id' => $userId]);
    $row = $stmt->fetch();
    if (!$row || $row['role'] !== 'admin') {
        send_json(['ok' => false, 'error' => 'Admin only.'], 403);   // 403 = không có quyền
    }
    return $userId;
}

// ---- Xóa file ảnh sản phẩm trên ổ đĩa (chỉ xóa trong uploads/products, an toàn với đường dẫn lạ) ----
function delete_product_image($path) {
    if ($path && strpos($path, 'uploads/products/') === 0) {
        $file = UPLOAD_DIR . basename($path);       // basename: chỉ lấy tên file, chặn kiểu "../../"
        if (is_file($file)) unlink($file);
    }
}

// Kết nối MySQL bằng PDO
try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // lỗi SQL thì báo lỗi
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // mỗi dòng là mảng có tên cột
            PDO::ATTR_EMULATE_PREPARES   => false                   // prepared statement thật
        ]
    );
} catch (PDOException $e) {
    send_json(['error' => 'Cannot connect to the database.'], 500);
}