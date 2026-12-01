/* =========================================================
   db.js - "BACKEND" GIẢ BẰNG localStorage
   ---------------------------------------------------------
   localStorage là kho lưu dữ liệu nhỏ ngay trong trình duyệt.
   - Chỉ lưu được CHUỖI (string) -> dùng JSON.stringify / JSON.parse để đổi qua lại.
   - Dữ liệu còn nguyên khi tắt trình duyệt, nhưng chỉ nằm trên máy của bạn.
   - Muốn xóa sạch dữ liệu để làm lại: F12 -> Application -> Local Storage -> Clear.
   File này được nạp ở MỌI trang, các trang khác chỉ việc gọi các hàm bên dưới.
   ========================================================= */

/* ---------- 1. HÀM CƠ BẢN ĐỌC / GHI ---------- */

// Đọc dữ liệu theo "key". Nếu chưa có thì trả về giá trị fallback.
function load(key, fallback) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
}

// Ghi dữ liệu (array/object) vào localStorage.
function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Tạo id mới = id lớn nhất hiện có + 1 (giống AUTO_INCREMENT trong MySQL).
function nextId(list) {
    return list.length ? Math.max(...list.map(item => item.id)) + 1 : 1;
}

/* ---------- GỌI API PHP (backend thật) ----------
   fetch() gửi yêu cầu tới file PHP và nhận JSON về.
   async/await: JavaScript chờ server trả lời xong rồi mới chạy dòng tiếp theo. */
async function api(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Request failed (' + response.status + ')');
    return await response.json();
}

/* Gửi dữ liệu LÊN server bằng POST (dùng cho đăng ký, đăng nhập...).
   Cố ý KHÔNG ném lỗi khi server trả 400/401...: ta vẫn đọc JSON để lấy câu báo lỗi
   (ví dụ "Wrong email or password.") rồi hiển thị cho người dùng. */
async function apiPost(url, data) {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data || {})
    });
    return await response.json();
}

/* Gửi FORM có kèm FILE (ví dụ ảnh sản phẩm) lên server.
   Khác apiPost: dùng FormData thay vì JSON, và KHÔNG tự đặt Content-Type
   (trình duyệt tự đặt kiểu multipart/form-data kèm mã phân cách đúng). */
async function apiPostForm(url, formData) {
    const response = await fetch(url, { method: 'POST', body: formData });
    return await response.json();
}

// Danh sách danh mục cố định (không cần bảng riêng cho đơn giản).
const CATEGORIES = ['Cleansers', 'Moisturisers', 'Serums', 'Sun care', 'Makeup'];

/* ---------- 2. DỮ LIỆU MẪU ----------
   Chạy 1 lần duy nhất ở lần mở web đầu tiên để web không bị trống.
   Tài khoản admin: admin@shop.com / admin123
   Tài khoản user : an@gmail.com   / user123
   LƯU Ý: mật khẩu đang lưu dạng chữ thường để dễ hiểu. Web thật phải mã hóa (hash) ở server. */
function seedData() {
    if (localStorage.getItem('nb_seeded')) return;   // đã tạo rồi thì thôi

    save('nb_users', [
        { id: 1, name: 'Admin',         email: 'admin@shop.com', password: 'admin123', role: 'admin', active: true, createdAt: new Date().toISOString() },
        { id: 2, name: 'Nguyen Van An', email: 'an@gmail.com',   password: 'user123',  role: 'user',  active: true, createdAt: new Date().toISOString() }
    ]);

    save('nb_products', [
        { id: 1,  name: 'Gentle Foam Cleanser',   price: 150000, category: 'Cleansers',    stock: 50, image: '', description: 'A soft daily cleanser that lifts away dirt without drying the skin.' },
        { id: 2,  name: 'Rose Cream Cleanser',    price: 190000, category: 'Cleansers',    stock: 40, image: '', description: 'A creamy cleanser with a light rose scent for dry and sensitive skin.' },
        { id: 3,  name: 'Overnight Barrier Cream',price: 320000, category: 'Moisturisers', stock: 30, image: '', description: 'Rich night cream that restores moisture while you sleep.' },
        { id: 4,  name: 'Daily Water Gel',        price: 260000, category: 'Moisturisers', stock: 35, image: '', description: 'Lightweight gel moisturiser for a fresh, hydrated finish.' },
        { id: 5,  name: 'Vitamin C Serum',        price: 450000, category: 'Serums',       stock: 25, image: '', description: 'Brightening serum that helps even out skin tone.' },
        { id: 6,  name: 'Hyaluronic Serum',       price: 420000, category: 'Serums',       stock: 28, image: '', description: 'Deep hydration in a lightweight, fast-absorbing serum.' },
        { id: 7,  name: 'Sunscreen SPF 50',       price: 280000, category: 'Sun care',     stock: 40, image: '', description: 'Broad-spectrum protection with a non-greasy finish.' },
        { id: 8,  name: 'Matte Cherry Lipstick',  price: 200000, category: 'Makeup',       stock: 60, image: '', description: 'A long-wearing matte lip colour in a classic cherry red.' }
    ]);

    save('nb_posts', [
        { id: 1, title: 'Five steps for a calm daily ritual', date: new Date().toISOString(), author: 'Admin',
          content: 'Cleanse, tone, treat, moisturise and protect. Keep each step simple and give your skin time to respond.\n\nConsistency matters more than the number of products you use.' },
        { id: 2, title: 'How to choose a lip colour for your tone', date: new Date().toISOString(), author: 'Admin',
          content: 'Lighter skin tones often suit rose and soft coral shades, while deeper tones carry brick red and berry beautifully.\n\nTry a shade in natural light before you decide.' }
    ]);

    save('nb_comments', [
        { id: 1, postId: 1, userId: 2, userName: 'Nguyen Van An', content: 'Very helpful, thank you!', date: new Date().toISOString() }
    ]);

    save('nb_orders', []);
    localStorage.setItem('nb_seeded', '1');
}
seedData();   // chạy ngay khi file được nạp

/* ---------- 3. HÀM TIỆN ÍCH ---------- */

// Định dạng tiền: 150000 -> "150.000 ₫"
function money(n) {
    return Number(n).toLocaleString('vi-VN') + ' ₫';
}

// Định dạng ngày: ISO string -> "19/11/2026"
function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-GB');
}

// Chống XSS: đổi ký tự đặc biệt thành mã HTML trước khi chèn vào trang bằng innerHTML.
// (Nếu không, người dùng có thể gõ <script> vào ô comment để chạy mã độc.)
function esc(text) {
    return String(text)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Lấy tham số trên URL: product.html?id=3 -> getParam('id') trả về "3"
function getParam(name) {
    return new URLSearchParams(location.search).get(name);
}

/* ---------- 4. ĐĂNG KÝ / ĐĂNG NHẬP ----------
   Lưu id người đang đăng nhập ở key 'nb_current'. */

// function getCurrentUser() {
//     const id = load('nb_current', null);
//     return load('nb_users', []).find(u => u.id === id) || null;
// }

// // Trả về { ok: true } hoặc { ok: false, error: '...' }
// function registerUser(name, email, password) {
//     const users = load('nb_users', []);
//     email = email.trim().toLowerCase();
//     if (users.some(u => u.email === email)) {
//         return { ok: false, error: 'This email is already registered.' };
//     }
//     const user = { id: nextId(users), name: name.trim(), email, password, role: 'user', active: true, createdAt: new Date().toISOString() };
//     users.push(user);
//     save('nb_users', users);
//     save('nb_current', user.id);          // đăng ký xong tự đăng nhập luôn
//     return { ok: true };
// }

// function loginUser(email, password) {
//     const user = load('nb_users', []).find(u => u.email === email.trim().toLowerCase());
//     if (!user || user.password !== password) return { ok: false, error: 'Wrong email or password.' };
//     if (!user.active) return { ok: false, error: 'This account has been locked.' };
//     save('nb_current', user.id);
//     return { ok: true, user };
// }

// function logoutUser() {
//     localStorage.removeItem('nb_current');
// }

// // Dùng ở trang cần đăng nhập (checkout, orders). Chưa đăng nhập -> chuyển sang login.
// function requireLogin() {
//     if (getCurrentUser()) return true;
//     location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop());
//     return false;
// }

/* ---------- 4. ĐĂNG KÝ / ĐĂNG NHẬP (qua PHP session) ----------
   Vì phải hỏi server nên TẤT CẢ hàm ở đây là "async": khi gọi phải thêm "await" phía trước. */

// Trả về { id, name, email, role } nếu đã đăng nhập, ngược lại trả về null
async function getCurrentUser() {
    const data = await api('api/me.php');
    return data.user;
}

// Trả về { ok: true, user } hoặc { ok: false, error: '...' }
async function registerUser(name, email, password) {
    return await apiPost('api/register.php', { name: name, email: email, password: password });
}

async function loginUser(email, password) {
    return await apiPost('api/login.php', { email: email, password: password });
}

async function logoutUser() {
    await apiPost('api/logout.php');
}

// Dùng ở trang cần đăng nhập. Chưa đăng nhập -> chuyển sang trang login.
async function requireLogin() {
    if (await getCurrentUser()) return true;
    location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop());
    return false;
}

/* ---------- 5. GIỎ HÀNG ----------
   Giỏ lưu dạng mảng: [{ productId: 1, qty: 2 }, ...] ở key 'nb_cart'. */

// function getCart() { return load('nb_cart', []); }

// function addToCart(productId, qty) {
//     const cart = getCart();
//     const item = cart.find(i => i.productId === productId);
//     if (item) item.qty += qty;                 // đã có -> cộng thêm
//     else cart.push({ productId, qty });        // chưa có -> thêm dòng mới
//     save('nb_cart', cart);
// }

// function setCartQty(productId, qty) {
//     const cart = getCart();
//     const item = cart.find(i => i.productId === productId);
//     if (item) item.qty = qty;
//     save('nb_cart', cart);
// }

// function removeFromCart(productId) {
//     save('nb_cart', getCart().filter(i => i.productId !== productId));
// }

// function clearCart() { localStorage.removeItem('nb_cart'); }

// // Ghép giỏ hàng với thông tin sản phẩm -> [{ product, qty, subtotal }]
// function getCartDetails() {
//     const products = load('nb_products', []);
//     return getCart()
//         .map(i => {
//             const product = products.find(p => p.id === i.productId);
//             return product ? { product, qty: i.qty, subtotal: product.price * i.qty } : null;
//         })
//         .filter(Boolean);                      // bỏ sản phẩm đã bị admin xóa
// }

// function getCartTotal() {
//     return getCartDetails().reduce((sum, i) => sum + i.subtotal, 0);
// }

/* ---------- 5. GIỎ HÀNG (lưu trong MySQL, gắn với tài khoản) ----------
   Mọi hàm đều "async" nên khi gọi nhớ thêm "await".
   Các hàm POST trả về { ok: true } hoặc { ok: false, error: '...' }. */

// Lấy giỏ: { loggedIn, items: [{ product, qty, subtotal }], total, count }
async function getCart() { return await api('api/cart.php'); }

async function addToCart(productId, qty) {
    return await apiPost('api/cart_add.php', { product_id: productId, qty: qty });
}

async function setCartQty(productId, qty) {
    return await apiPost('api/cart_update.php', { product_id: productId, qty: qty });
}

async function removeFromCart(productId) {
    return await apiPost('api/cart_remove.php', { product_id: productId });
}

/* ---------- 6. ĐẶT HÀNG & LỊCH SỬ ĐƠN ----------
   info = { name, phone, address, payment }  (payment là 'COD' hoặc 'BANK')
   Trả về { ok: true, order_id } hoặc { ok: false, error } */
async function createOrder(info) {
    return await apiPost('api/checkout.php', info);
}

// Danh sách đơn hàng của người đang đăng nhập
async function getMyOrders() { return await api('api/orders.php'); }

// Đổi mã thanh toán trong database thành chữ để hiển thị
function paymentLabel(code) {
    return code === 'BANK' ? 'Bank transfer' : 'Cash on delivery';
}

/* ---------- 6. ĐẶT HÀNG ----------
   info = { name, phone, address, payment } */
// function createOrder(info) {
//     const user = getCurrentUser();
//     const items = getCartDetails();
//     if (!user) return { ok: false, error: 'Please sign in first.' };
//     if (items.length === 0) return { ok: false, error: 'Your bag is empty.' };

//     // Kiểm tra tồn kho trước khi đặt
//     for (const i of items) {
//         if (i.qty > i.product.stock) {
//             return { ok: false, error: `Only ${i.product.stock} left of "${i.product.name}".` };
//         }
//     }

//     // Trừ tồn kho
//     const products = load('nb_products', []);
//     items.forEach(i => {
//         products.find(p => p.id === i.product.id).stock -= i.qty;
//     });
//     save('nb_products', products);

//     // Tạo đơn hàng (lưu luôn tên + giá tại thời điểm mua)
//     const orders = load('nb_orders', []);
//     const order = {
//         id: nextId(orders),
//         userId: user.id,
//         userName: user.name,
//         items: items.map(i => ({ productId: i.product.id, name: i.product.name, price: i.product.price, qty: i.qty })),
//         total: getCartTotal(),
//         name: info.name, phone: info.phone, address: info.address, payment: info.payment,
//         status: 'pending',
//         date: new Date().toISOString()
//     };
//     orders.push(order);
//     save('nb_orders', orders);

//     clearCart();
//     return { ok: true, order };
// }

/* ---------- 7. BLOG & BÌNH LUẬN ---------- */

async function getPost(id) { return await api('api/post.php?id=' + id); }

async function getComments(postId) { return await api('api/comments.php?post_id=' + postId); }

// Trả về { ok: true } hoặc { ok: false, error }
async function addComment(postId, content) {
    return await apiPost('api/comment_add.php', { post_id: postId, content: content });
}

async function deleteComment(commentId) {
    return await apiPost('api/comment_delete.php', { comment_id: commentId });
}

/* ---------- 8. TÀI KHOẢN & LIÊN HỆ ---------- */

// Thông tin tài khoản đang đăng nhập: { id, name, email, role, date }
async function getProfile() { return await api('api/profile.php'); }

// Trả về { ok: true, name } hoặc { ok: false, error }
async function updateProfile(name) {
    return await apiPost('api/profile_update.php', { name: name });
}

async function changePassword(currentPassword, newPassword) {
    return await apiPost('api/password_change.php', { current_password: currentPassword, new_password: newPassword });
}

// data = { name, email, subject, message }
async function sendContact(data) {
    return await apiPost('api/contact_send.php', data);
}