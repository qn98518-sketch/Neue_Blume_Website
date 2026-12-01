// /* =========================================================
//    admin.js - Logic của trang quản trị (admin.html)
//    Cần nạp SAU db.js. Quản lý: sản phẩm, người dùng, blog, bình luận, đơn hàng.
//    Mẫu chung cho mỗi mục:  renderXxx() vẽ bảng  ->  bấm nút  ->  sửa dữ liệu  ->  renderXxx() vẽ lại.
//    ========================================================= */

// /* ---------- 0. KIỂM TRA QUYỀN ADMIN ----------
//    Không phải admin thì đá về trang đăng nhập.
//    LƯU Ý: đây chỉ là bảo vệ "cho vui" ở phía trình duyệt. Web thật phải kiểm tra quyền ở server. */
// async function checkAdmin() {
//     const me = await getCurrentUser();

//     if (!me || me.role !== 'admin') {
//         location.href = 'login.html';
//         return;
//     }

//     console.log('Admin authenticated:', me.name);
// }

// checkAdmin();

// // Tạo khung thông báo Bootstrap (trang admin không dùng layout.js nên viết lại hàm nhỏ này)
// function showAlert(boxId, type, message) {
//     document.getElementById(boxId).innerHTML = '<div class="alert alert-' + type + '">' + esc(message) + '</div>';
// }

// /* BOOTSTRAP (modal): tạo đối tượng điều khiển hộp thoại. Gọi .show() để mở, .hide() để đóng. */
// const productModal = new bootstrap.Modal(document.getElementById('productModal'));
// const postModal = new bootstrap.Modal(document.getElementById('postModal'));

// /* ---------- 1. THỐNG KÊ ---------- */
// function renderStats() {
//     const orders = load('nb_orders', []);
//     // Doanh thu = tổng các đơn không bị hủy
//     const revenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0);

//     const stats = [
//         ['Products', load('nb_products', []).length],
//         ['Users', load('nb_users', []).filter(u => u.role === 'user').length],
//         ['Orders', orders.length],
//         ['Revenue', money(revenue)]
//     ];
//     document.getElementById('stats').innerHTML = stats.map(function (s) {
//         return '<div class="col-6 col-md-3"><div class="stat-box"><div class="muted-small">' + s[0] + '</div><div class="num">' + s[1] + '</div></div></div>';
//     }).join('');
// }

// /* ---------- 2. SẢN PHẨM ---------- */
// async function renderProducts() {
//     const products = await api('api/products.php');
//     document.getElementById('product-rows').innerHTML = products.map(function (p) {
//         return '<tr>' +
//             '<td>' + p.id + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.category) + '</td>' +
//             '<td>' + money(p.price) + '</td><td>' + p.stock + '</td>' +
//             '<td class="text-end">' +
//                 '<button class="btn btn-sm btn-outline-dark me-1" data-action="edit-product" data-id="' + p.id + '">Edit</button>' +
//                 '<button class="btn btn-sm btn-outline-dark" data-action="delete-product" data-id="' + p.id + '">Delete</button>' +
//             '</td></tr>';
//     }).join('') || '<tr><td colspan="6" class="text-center py-4">No products yet.</td></tr>';
// }

// // Mở form: có id -> sửa, không có id -> thêm mới
// function openProductForm(id) {
//     document.getElementById('product-msg').innerHTML = '';
//     document.getElementById('p-category').innerHTML = CATEGORIES.map(c => '<option>' + c + '</option>').join('');

//     const p = id ? load('nb_products', []).find(item => item.id === id) : null;
//     document.getElementById('product-modal-title').textContent = p ? 'Edit product' : 'Add product';
//     document.getElementById('p-id').value = p ? p.id : '';
//     document.getElementById('p-name').value = p ? p.name : '';
//     document.getElementById('p-price').value = p ? p.price : '';
//     document.getElementById('p-stock').value = p ? p.stock : '';
//     document.getElementById('p-category').value = p ? p.category : CATEGORIES[0];
//     document.getElementById('p-image').value = p ? p.image : '';
//     document.getElementById('p-desc').value = p ? p.description : '';
//     productModal.show();
// }

// document.getElementById('product-form').addEventListener('submit', function (e) {
//     e.preventDefault();
//     const name = document.getElementById('p-name').value.trim();
//     const price = Number(document.getElementById('p-price').value);
//     const stock = Number(document.getElementById('p-stock').value);

//     // Kiểm tra dữ liệu
//     if (!name) return showAlert('product-msg', 'danger', 'Name is required.');
//     if (!(price > 0)) return showAlert('product-msg', 'danger', 'Price must be greater than 0.');
//     if (!(stock >= 0) || !Number.isInteger(stock)) return showAlert('product-msg', 'danger', 'Stock must be a whole number (0 or more).');

//     const products = load('nb_products', []);
//     const data = {
//         name: name, price: price, stock: stock,
//         category: document.getElementById('p-category').value,
//         image: document.getElementById('p-image').value.trim(),
//         description: document.getElementById('p-desc').value.trim()
//     };

//     const id = Number(document.getElementById('p-id').value);
//     if (id) {
//         // SỬA: tìm sản phẩm cũ rồi ghi đè các trường
//         Object.assign(products.find(p => p.id === id), data);
//     } else {
//         // THÊM: tạo id mới rồi push vào mảng
//         products.push(Object.assign({ id: nextId(products) }, data));
//     }
//     save('nb_products', products);
//     productModal.hide();
//     renderProducts();
//     renderStats();
// });

// /* ---------- 3. NGƯỜI DÙNG ---------- */
// function renderUsers() {
//     const users = load('nb_users', []);
//     document.getElementById('user-rows').innerHTML = users.map(function (u) {
//         const isAdmin = u.role === 'admin';
//         return '<tr>' +
//             '<td>' + u.id + '</td><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td>' +
//             '<td>' + u.role + '</td>' +
//             '<td><span class="status-pill">' + (u.active ? 'active' : 'locked') + '</span></td>' +
//             '<td class="text-end">' + (isAdmin ? '' :
//                 '<button class="btn btn-sm btn-outline-dark me-1" data-action="toggle-user" data-id="' + u.id + '">' + (u.active ? 'Lock' : 'Unlock') + '</button>' +
//                 '<button class="btn btn-sm btn-outline-dark" data-action="delete-user" data-id="' + u.id + '">Delete</button>') +
//             '</td></tr>';
//     }).join('');
// }

// /* ---------- 4. BÀI VIẾT BLOG ---------- */
// function renderPosts() {
//     const posts = load('nb_posts', []);
//     document.getElementById('post-rows').innerHTML = posts.map(function (p) {
//         return '<tr>' +
//             '<td>' + p.id + '</td><td>' + esc(p.title) + '</td><td>' + formatDate(p.date) + '</td>' +
//             '<td class="text-end">' +
//                 '<button class="btn btn-sm btn-outline-dark me-1" data-action="edit-post" data-id="' + p.id + '">Edit</button>' +
//                 '<button class="btn btn-sm btn-outline-dark" data-action="delete-post" data-id="' + p.id + '">Delete</button>' +
//             '</td></tr>';
//     }).join('') || '<tr><td colspan="4" class="text-center py-4">No posts yet.</td></tr>';
// }

// function openPostForm(id) {
//     document.getElementById('post-msg').innerHTML = '';
//     const p = id ? load('nb_posts', []).find(item => item.id === id) : null;
//     document.getElementById('post-modal-title').textContent = p ? 'Edit post' : 'New post';
//     document.getElementById('b-id').value = p ? p.id : '';
//     document.getElementById('b-title').value = p ? p.title : '';
//     document.getElementById('b-content').value = p ? p.content : '';
//     postModal.show();
// }

// document.getElementById('post-form').addEventListener('submit', function (e) {
//     e.preventDefault();
//     const title = document.getElementById('b-title').value.trim();
//     const content = document.getElementById('b-content').value.trim();
//     if (!title || !content) return showAlert('post-msg', 'danger', 'Title and content are required.');

//     const posts = load('nb_posts', []);
//     const id = Number(document.getElementById('b-id').value);
//     if (id) {
//         Object.assign(posts.find(p => p.id === id), { title: title, content: content });
//     } else {
//         posts.push({ id: nextId(posts), title: title, content: content, author: me.name, date: new Date().toISOString() });
//     }
//     save('nb_posts', posts);
//     postModal.hide();
//     renderPosts();
// });

// /* ---------- 5. BÌNH LUẬN ---------- */
// function renderComments() {
//     const posts = load('nb_posts', []);
//     const comments = load('nb_comments', []);
//     document.getElementById('comment-rows').innerHTML = comments.map(function (c) {
//         const post = posts.find(p => p.id === c.postId);
//         return '<tr>' +
//             '<td>' + c.id + '</td><td>' + (post ? esc(post.title) : '(deleted post)') + '</td>' +
//             '<td>' + esc(c.userName) + '</td><td>' + esc(c.content) + '</td><td>' + formatDate(c.date) + '</td>' +
//             '<td class="text-end"><button class="btn btn-sm btn-outline-dark" data-action="delete-comment" data-id="' + c.id + '">Delete</button></td>' +
//             '</tr>';
//     }).join('') || '<tr><td colspan="6" class="text-center py-4">No comments yet.</td></tr>';
// }

// /* ---------- 6. ĐƠN HÀNG ---------- */
// const STATUSES = ['pending', 'shipping', 'completed', 'cancelled'];

// function renderOrders() {
//     const orders = load('nb_orders', []).slice().reverse();   // đơn mới nhất lên đầu
//     document.getElementById('order-rows').innerHTML = orders.map(function (o) {
//         const items = o.items.map(i => esc(i.name) + ' × ' + i.qty).join('<br>');
//         // BOOTSTRAP: form-select form-select-sm = ô chọn nhỏ để đổi trạng thái đơn
//         const select = '<select class="form-select form-select-sm order-status" data-id="' + o.id + '">' +
//             STATUSES.map(s => '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>';
//         return '<tr>' +
//             '<td>' + o.id + '</td><td>' + esc(o.userName) + '<div class="muted-small">' + esc(o.phone) + '<br>' + esc(o.address) + '</div></td>' +
//             '<td>' + items + '</td><td>' + money(o.total) + '</td><td>' + formatDate(o.date) + '</td>' +
//             '<td style="min-width:130px">' + select + '</td></tr>';
//     }).join('') || '<tr><td colspan="6" class="text-center py-4">No orders yet.</td></tr>';
// }

// /* ---------- 7. XỬ LÝ CÁC NÚT BẤM ----------
//    Mọi nút có thuộc tính data-action="..." và data-id="...".
//    Ta chỉ cần 1 hàm lắng nghe click ở cả trang, rồi xem nút nào được bấm (event delegation). */
// document.addEventListener('click', function (e) {
//     const btn = e.target.closest('[data-action]');
//     if (!btn) return;
//     const action = btn.dataset.action;
//     const id = Number(btn.dataset.id);

//     if (action === 'add-product') openProductForm();
//     if (action === 'edit-product') openProductForm(id);
//     if (action === 'delete-product' && confirm('Delete this product?')) {
//         save('nb_products', load('nb_products', []).filter(p => p.id !== id));
//         renderProducts(); renderStats();
//     }

//     if (action === 'toggle-user') {
//         const users = load('nb_users', []);
//         const u = users.find(x => x.id === id);
//         u.active = !u.active;                      // đảo trạng thái khóa / mở khóa
//         save('nb_users', users);
//         renderUsers();
//     }
//     if (action === 'delete-user' && confirm('Delete this user and their comments?')) {
//         save('nb_users', load('nb_users', []).filter(u => u.id !== id));
//         save('nb_comments', load('nb_comments', []).filter(c => c.userId !== id));   // xóa luôn bình luận của họ
//         renderUsers(); renderComments(); renderStats();
//     }

//     if (action === 'add-post') openPostForm();
//     if (action === 'edit-post') openPostForm(id);
//     if (action === 'delete-post' && confirm('Delete this post and its comments?')) {
//         save('nb_posts', load('nb_posts', []).filter(p => p.id !== id));
//         save('nb_comments', load('nb_comments', []).filter(c => c.postId !== id));
//         renderPosts(); renderComments();
//     }

//     if (action === 'delete-comment' && confirm('Delete this comment?')) {
//         save('nb_comments', load('nb_comments', []).filter(c => c.id !== id));
//         renderComments();
//     }
// });

// // Đổi trạng thái đơn hàng khi chọn ở ô <select>
// document.addEventListener('change', function (e) {
//     if (e.target.classList.contains('order-status')) {
//         const orders = load('nb_orders', []);
//         orders.find(o => o.id === Number(e.target.dataset.id)).status = e.target.value;
//         save('nb_orders', orders);
//         renderStats();    // doanh thu có thể đổi (đơn bị hủy không tính)
//     }
// });

// // Nút đăng xuất
// document.getElementById('logout-btn').addEventListener('click', function (e) {
//     e.preventDefault();
//     logoutUser();
//     location.href = 'index.html';
// });

// /* ---------- 8. CHẠY KHI MỞ TRANG ---------- */
// //document.getElementById('admin-name').textContent = me ? me.name : '';
// renderStats();
// renderProducts();
// renderUsers();
// renderPosts();
// renderComments();
// renderOrders();

/* admin.js - Logic của trang quản trị (admin.html), dữ liệu từ MySQL.
   Bước này làm: kiểm tra quyền, thống kê, quản lý SẢN PHẨM (kèm tải ảnh).
   Các mục Users / Blog / Comments / Orders sẽ được thêm ở các bước sau.
   Mẫu chung: renderXxx() lấy dữ liệu từ API rồi vẽ bảng
              -> bấm nút -> gọi API (PHP kiểm tra quyền admin) -> renderXxx() vẽ lại. */

// Tạo khung thông báo Bootstrap (trang admin không dùng layout.js nên viết lại hàm nhỏ này)
function showAlert(boxId, type, message) {
    document.getElementById(boxId).innerHTML = '<div class="alert alert-' + type + '">' + esc(message) + '</div>';
}

/* BOOTSTRAP (modal): tạo đối tượng điều khiển hộp thoại. Gọi .show() để mở, .hide() để đóng. */
const productModal = new bootstrap.Modal(document.getElementById('productModal'));

/* ---------- 1. THỐNG KÊ ---------- */
async function renderStats() {
    try {
        const s = await api('api/admin/stats.php');
        const stats = [['Products', s.products], ['Users', s.users], ['Orders', s.orders], ['Revenue', money(s.revenue)]];
        document.getElementById('stats').innerHTML = stats.map(function (item) {
            return '<div class="col-6 col-md-3"><div class="stat-box"><div class="muted-small">' + item[0] + '</div><div class="num">' + item[1] + '</div></div></div>';
        }).join('');
    } catch (error) {
        console.error(error);
    }
}

/* ---------- 2. SẢN PHẨM ---------- */
let adminProducts = [];   // lưu danh sách sản phẩm để khi bấm Edit không phải hỏi server lại
let categoryNames = [];   // tên các danh mục (đổ vào ô chọn danh mục)

async function renderProducts() {
    const tbody = document.getElementById('product-rows');
    try {
        adminProducts = await api('api/products.php');       // dùng lại API công khai (đọc thì ai cũng xem được)
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4">Could not load products.</td></tr>';
        return;
    }

    tbody.innerHTML = adminProducts.map(function (p) {
        // Ảnh thu nhỏ (chưa có ảnh thì hiện dấu gạch)
        const thumb = p.image
            ? '<img src="' + esc(p.image) + '" alt="" style="width:40px;height:40px;object-fit:cover">'
            : '<span class="muted-small">—</span>';
        return '<tr>' +
            '<td>' + p.id + '</td><td>' + thumb + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.category) + '</td>' +
            '<td>' + money(p.price) + '</td><td>' + p.stock + '</td>' +
            '<td class="text-end">' +
                '<button class="btn btn-sm btn-outline-dark me-1" data-action="edit-product" data-id="' + p.id + '">Edit</button>' +
                '<button class="btn btn-sm btn-outline-dark" data-action="delete-product" data-id="' + p.id + '">Delete</button>' +
            '</td></tr>';
    }).join('') || '<tr><td colspan="7" class="text-center py-4">No products yet.</td></tr>';
}

// Mở form: có id -> sửa, không có id -> thêm mới
function openProductForm(id) {
    document.getElementById('product-msg').innerHTML = '';
    document.getElementById('p-category').innerHTML = categoryNames.map(function (c) {
        return '<option>' + esc(c) + '</option>';
    }).join('');

    const p = id ? adminProducts.find(function (item) { return item.id === id; }) : null;
    document.getElementById('product-modal-title').textContent = p ? 'Edit product' : 'Add product';
    document.getElementById('p-id').value = p ? p.id : '';
    document.getElementById('p-name').value = p ? p.name : '';
    document.getElementById('p-price').value = p ? p.price : '';
    document.getElementById('p-stock').value = p ? p.stock : '';
    document.getElementById('p-category').value = p ? p.category : (categoryNames[0] || '');
    document.getElementById('p-desc').value = p ? p.description : '';
    document.getElementById('p-image').value = '';            // xóa file đã chọn lần trước

    // Cho biết ảnh hiện tại. Không chọn ảnh mới thì giữ nguyên ảnh cũ.
    document.getElementById('p-image-current').innerHTML = (p && p.image)
        ? 'Current image: <img src="' + esc(p.image) + '" alt="" style="height:40px"> (leave empty to keep it)'
        : 'No image yet.';
    productModal.show();
}

// Bấm "Save" trong form sản phẩm
document.getElementById('product-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const name = document.getElementById('p-name').value.trim();
    const price = Number(document.getElementById('p-price').value);
    const stock = Number(document.getElementById('p-stock').value);
    const file = document.getElementById('p-image').files[0];     // file ảnh người dùng chọn (có thể không có)

    // Kiểm tra sơ bộ cho người dùng đỡ chờ (server vẫn kiểm tra lại)
    if (!name) return showAlert('product-msg', 'danger', 'Name is required.');
    if (!(price > 0)) return showAlert('product-msg', 'danger', 'Price must be greater than 0.');
    if (!(stock >= 0) || !Number.isInteger(stock)) return showAlert('product-msg', 'danger', 'Stock must be a whole number (0 or more).');
    if (file && file.size > 2 * 1024 * 1024) return showAlert('product-msg', 'danger', 'Image must be 2MB or smaller.');

    /* FormData: đóng gói các ô của form (cả file) để gửi lên server dạng multipart/form-data.
       (JSON không gửi được file nên chỗ này không dùng apiPost.) */
    const formData = new FormData();
    formData.append('id', document.getElementById('p-id').value);     // trống = thêm mới
    formData.append('name', name);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('category', document.getElementById('p-category').value);
    formData.append('description', document.getElementById('p-desc').value.trim());
    if (file) formData.append('image', file);

    const result = await apiPostForm('api/admin/product_save.php', formData);
    if (!result.ok) return showAlert('product-msg', 'danger', result.error);

    productModal.hide();
    renderProducts();
    renderStats();
});

// Các nút Add / Edit / Delete của mục sản phẩm (event delegation: 1 hàm lắng nghe cả trang)
document.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = Number(btn.dataset.id);

    if (action === 'add-product') openProductForm();
    if (action === 'edit-product') openProductForm(id);
    if (action === 'delete-product' && confirm('Delete this product?')) {
        const result = await apiPost('api/admin/product_delete.php', { id: id });
        if (!result.ok) alert(result.error);      // ví dụ: sản phẩm đã có trong đơn hàng nên không xóa được
        renderProducts();
        renderStats();
    }
});

/* ---------- 3. CÁC MỤC SẼ LÀM Ở BƯỚC SAU ---------- */
// (Users, Blog posts, Comments, Orders)
// function showComingSoon() {
//     ['user-rows', 'post-rows', 'comment-rows', 'order-rows'].forEach(function (id) {
//         document.getElementById(id).innerHTML = '<tr><td colspan="7" class="text-center py-4 muted-small">Coming in the next step.</td></tr>';
//     });
// }

/* ---------- 3a. NGƯỜI DÙNG ---------- */
async function renderUsers() {
    const tbody = document.getElementById('user-rows');
    try {
        const users = await api('api/admin/users.php');
        tbody.innerHTML = users.map(function (u) {
            const isAdmin = u.role === 'admin';
            return '<tr>' +
                '<td>' + u.id + '</td><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td>' +
                '<td>' + u.role + '</td>' +
                '<td><span class="status-pill">' + (u.is_active ? 'active' : 'locked') + '</span></td>' +
                '<td class="text-end">' + (isAdmin ? '' :     // không có nút cho tài khoản admin
                    '<button class="btn btn-sm btn-outline-dark me-1" data-action="toggle-user" data-id="' + u.id + '">' + (u.is_active ? 'Lock' : 'Unlock') + '</button>' +
                    '<button class="btn btn-sm btn-outline-dark" data-action="delete-user" data-id="' + u.id + '">Delete</button>') +
                '</td></tr>';
        }).join('');
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Could not load users.</td></tr>';
    }
}

document.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'toggle-user') {
        const result = await apiPost('api/admin/user_toggle.php', { id: id });
        if (!result.ok) alert(result.error);
        renderUsers();
    }
    if (btn.dataset.action === 'delete-user' && confirm('Delete this user and their comments?')) {
        const result = await apiPost('api/admin/user_delete.php', { id: id });
        if (!result.ok) alert(result.error);              // ví dụ: người này đã có đơn hàng
        renderUsers();
        renderComments();
        renderStats();
    }
});

/* ---------- 3b. BÀI VIẾT BLOG ---------- */
const postModal = new bootstrap.Modal(document.getElementById('postModal'));
let adminPosts = [];

async function renderPosts() {
    const tbody = document.getElementById('post-rows');
    try {
        adminPosts = await api('api/posts.php');           // dùng lại API công khai (có cả nội dung bài)
        tbody.innerHTML = adminPosts.map(function (p) {
            return '<tr>' +
                '<td>' + p.id + '</td><td>' + esc(p.title) + '</td><td>' + formatDate(p.date) + '</td>' +
                '<td class="text-end">' +
                    '<button class="btn btn-sm btn-outline-dark me-1" data-action="edit-post" data-id="' + p.id + '">Edit</button>' +
                    '<button class="btn btn-sm btn-outline-dark" data-action="delete-post" data-id="' + p.id + '">Delete</button>' +
                '</td></tr>';
        }).join('') || '<tr><td colspan="4" class="text-center py-4">No posts yet.</td></tr>';
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4">Could not load posts.</td></tr>';
    }
}

function openPostForm(id) {
    document.getElementById('post-msg').innerHTML = '';
    const p = id ? adminPosts.find(function (item) { return item.id === id; }) : null;
    document.getElementById('post-modal-title').textContent = p ? 'Edit post' : 'New post';
    document.getElementById('b-id').value = p ? p.id : '';
    document.getElementById('b-title').value = p ? p.title : '';
    document.getElementById('b-content').value = p ? p.content : '';
    postModal.show();
}

document.getElementById('post-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const title = document.getElementById('b-title').value.trim();
    const content = document.getElementById('b-content').value.trim();
    if (!title || !content) return showAlert('post-msg', 'danger', 'Title and content are required.');

    const result = await apiPost('api/admin/post_save.php', {
        id: Number(document.getElementById('b-id').value) || 0,     // 0 = thêm mới
        title: title,
        content: content
    });
    if (!result.ok) return showAlert('post-msg', 'danger', result.error);

    postModal.hide();
    renderPosts();
});

document.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'add-post') openPostForm();
    if (btn.dataset.action === 'edit-post') openPostForm(id);
    if (btn.dataset.action === 'delete-post' && confirm('Delete this post and its comments?')) {
        const result = await apiPost('api/admin/post_delete.php', { id: id });
        if (!result.ok) alert(result.error);
        renderPosts();
        renderComments();          // bình luận của bài này cũng bị xóa theo
    }
});

/* ---------- 3c. BÌNH LUẬN ---------- */
async function renderComments() {
    const tbody = document.getElementById('comment-rows');
    try {
        const comments = await api('api/admin/comments.php');
        tbody.innerHTML = comments.map(function (c) {
            return '<tr>' +
                '<td>' + c.id + '</td><td>' + esc(c.post_title) + '</td><td>' + esc(c.user_name) + '</td>' +
                '<td>' + esc(c.content) + '</td><td>' + formatDate(c.date) + '</td>' +
                '<td class="text-end"><button class="btn btn-sm btn-outline-dark" data-action="delete-comment" data-id="' + c.id + '">Delete</button></td>' +
                '</tr>';
        }).join('') || '<tr><td colspan="6" class="text-center py-4">No comments yet.</td></tr>';
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Could not load comments.</td></tr>';
    }
}

document.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action="delete-comment"]');
    if (!btn || !confirm('Delete this comment?')) return;
    // Dùng lại comment_delete.php của trang blog: admin được phép xóa mọi bình luận
    const result = await apiPost('api/comment_delete.php', { comment_id: Number(btn.dataset.id) });
    if (!result.ok) alert(result.error);
    renderComments();
});

/* ---------- 3d. ĐƠN HÀNG ---------- */
const STATUSES = ['pending', 'shipping', 'completed', 'cancelled'];

async function renderOrders() {
    const tbody = document.getElementById('order-rows');
    try {
        const orders = await api('api/admin/orders.php');
        tbody.innerHTML = orders.map(function (o) {
            const items = o.items.map(function (i) { return esc(i.name) + ' × ' + i.qty; }).join('<br>');
            // BOOTSTRAP: form-select form-select-sm = ô chọn nhỏ để đổi trạng thái đơn
            const select = '<select class="form-select form-select-sm order-status" data-id="' + o.id + '">' +
                STATUSES.map(function (s) { return '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
                '</select>';
            return '<tr>' +
                '<td>' + o.id + '</td>' +
                '<td>' + esc(o.customer) + '<div class="muted-small">' + esc(o.name) + ' · ' + esc(o.phone) + '<br>' + esc(o.address) + '<br>' + paymentLabel(o.payment) + '</div></td>' +
                '<td>' + items + '</td><td>' + money(o.total) + '</td><td>' + formatDate(o.date) + '</td>' +
                '<td style="min-width:130px">' + select + '</td></tr>';
        }).join('') || '<tr><td colspan="6" class="text-center py-4">No orders yet.</td></tr>';
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Could not load orders.</td></tr>';
    }
}

// Đổi trạng thái đơn khi chọn ở ô <select>
document.addEventListener('change', async function (e) {
    if (!e.target.classList.contains('order-status')) return;
    const result = await apiPost('api/admin/order_status.php', { id: Number(e.target.dataset.id), status: e.target.value });
    if (!result.ok) alert(result.error);       // ví dụ: mở lại đơn đã hủy nhưng không còn đủ hàng
    renderOrders();       // vẽ lại để ô chọn quay về trạng thái thật trong database
    renderStats();        // doanh thu thay đổi (đơn bị hủy không tính)
    renderProducts();     // hủy / mở lại đơn làm tồn kho thay đổi
});

/* ---------- 3e. TIN NHẮN LIÊN HỆ ---------- */
async function renderMessages() {
    const tbody = document.getElementById('message-rows');
    const badge = document.getElementById('msg-badge');
    try {
        const messages = await api('api/admin/messages.php');

        // Số tin chưa đọc hiện trên nhãn của tab
        const unread = messages.filter(function (m) { return !m.is_read; }).length;
        badge.textContent = unread;
        badge.hidden = unread === 0;

        tbody.innerHTML = messages.map(function (m) {
            return '<tr' + (m.is_read ? '' : ' class="fw-semibold"') + '>' +      // tin chưa đọc in đậm
                '<td>' + m.id + '</td>' +
                '<td>' + esc(m.name) + '<div class="muted-small"><a href="mailto:' + esc(m.email) + '">' + esc(m.email) + '</a></div></td>' +
                '<td>' + esc(m.subject) + '<div class="muted-small fw-normal" style="white-space:pre-wrap">' + esc(m.message) + '</div></td>' +
                '<td>' + formatDate(m.date) + '</td>' +
                '<td class="text-end" style="min-width:170px">' +
                    '<button class="btn btn-sm btn-outline-dark me-1" data-action="toggle-message" data-id="' + m.id + '">' + (m.is_read ? 'Mark unread' : 'Mark read') + '</button>' +
                    '<button class="btn btn-sm btn-outline-dark" data-action="delete-message" data-id="' + m.id + '">Delete</button>' +
                '</td></tr>';
        }).join('') || '<tr><td colspan="5" class="text-center py-4">No messages yet.</td></tr>';
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4">Could not load messages.</td></tr>';
    }
}

document.addEventListener('click', async function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);

    if (btn.dataset.action === 'toggle-message') {
        const result = await apiPost('api/admin/message_toggle.php', { id: id });
        if (!result.ok) alert(result.error);
        renderMessages();
    }
    if (btn.dataset.action === 'delete-message' && confirm('Delete this message?')) {
        const result = await apiPost('api/admin/message_delete.php', { id: id });
        if (!result.ok) alert(result.error);
        renderMessages();
    }
});

/* ---------- 4. NÚT ĐĂNG XUẤT ---------- */
document.getElementById('logout-btn').addEventListener('click', async function (e) {
    e.preventDefault();
    await logoutUser();
    location.href = 'index.html';
});

/* ---------- 5. CHẠY KHI MỞ TRANG ---------- */
async function init() {
    // Kiểm tra quyền: không phải admin thì chuyển về trang đăng nhập.
    // (Đây chỉ để tiện cho người dùng. Việc CHẶN thật nằm ở require_admin() trong các file PHP.)
    let user = null;
    try { user = await getCurrentUser(); } catch (error) { console.error(error); }
    if (!user || user.role !== 'admin') {
        location.href = 'login.html';
        return;
    }
    document.getElementById('admin-name').textContent = user.name;

    try { categoryNames = await api('api/categories.php'); } catch (error) { console.error(error); }

    renderStats();
    renderProducts();
    // showComingSoon();
    renderUsers();
    renderPosts();
    renderComments();
    renderOrders();
    renderMessages();
}

init();