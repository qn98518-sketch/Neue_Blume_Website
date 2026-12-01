/* =========================================================
   layout.js - Phần GIAO DIỆN DÙNG CHUNG cho mọi trang
   ---------------------------------------------------------
   - Tạo header (menu) và footer bằng JavaScript, nên chỉ cần sửa 1 chỗ
     là tất cả trang đều thay đổi.
   - Có sẵn các hàm tạo HTML cho thẻ sản phẩm, thẻ bài viết, khung "trống".
   Cần nạp SAU db.js (vì dùng getCurrentUser, getCart...).
   ========================================================= */

/* ---------- 1. HEADER ---------- */
async function renderHeader() {
    const box = document.getElementById('site-header');
    if (!box) return;

    const page = document.body.dataset.page;     // tên trang, lấy từ <body data-page="...">
    // const user = getCurrentUser();
    // Hỏi server "ai đang đăng nhập?". Nếu server lỗi thì coi như chưa đăng nhập để menu vẫn hiện.
    let user = null;
    try { user = await getCurrentUser(); } catch (error) { console.error(error); }

    // Hàm nhỏ: tạo 1 link menu, trang đang mở thì thêm class "active"
    const link = (href, text, key) =>
        `<a class="nav-link ${page === key ? 'active' : ''}" href="${href}">${text}</a>`;

    // Phần tài khoản: đã đăng nhập thì hiện tên + Sign out, chưa thì hiện Sign in
    let account;
    if (user) {
        account = `
            <a href="profile.html"><i class="bi bi-person"></i>${esc(user.name.split(' ').pop())}</a>
            ${user.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
            <a href="#" id="logout-btn">Sign out</a>`;
    } else {
        account = `<a href="login.html"><i class="bi bi-person"></i>Sign in</a>`;
    }

    /* BOOTSTRAP (navbar): navbar + navbar-expand-lg = thanh menu, tự thu gọn thành nút ☰ trên điện thoại.
       container-xxl = khung giữ nội dung ở giữa trang.
       navbar-toggler + data-bs-toggle="collapse" = nút ☰ bật/tắt menu (Bootstrap JS tự xử lý, không cần viết code).
       collapse navbar-collapse = vùng menu được ẩn/hiện. */
    box.innerHTML = `
        <div class="announcement">A fresh perspective on your daily ritual</div>
        <header class="site-header">
            <nav class="navbar navbar-expand-lg container-xxl">
                <a class="navbar-brand" href="index.html"><img src="images/logo.svg" alt="Neue Blume Skincare"></a>

                <div class="collapse navbar-collapse justify-content-center" id="mainNav">
                    <div class="navbar-nav">
                        ${link('products.html', 'Shop all', 'products')}
                        ${link('index.html#categories', 'Categories', '')}
                        ${link('blog.html', 'The journal', 'blog')}
                        ${link('index.html#our-story', 'Our story', '')}
                        ${link('contact.html', 'Contact', 'contact')}
                    </div>
                </div>

                <div class="header-actions">
                    ${account}
                    <a href="cart.html"><i class="bi bi-bag"></i>Bag<span class="cart-count" id="cart-count" hidden></span></a>
                </div>

                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-label="Menu">
                    <i class="bi bi-list fs-3"></i>
                </button>
            </nav>
        </header>`;

    // Bấm "Sign out" -> đăng xuất rồi về trang chủ
    const logout = document.getElementById('logout-btn');
    if (logout) {
        logout.addEventListener('click', async function (e) {
            e.preventDefault();          // chặn link "#" nhảy lên đầu trang
            await logoutUser();
            location.href = 'index.html';
        });
    }
    updateCartCount();
}

// Cập nhật số trên biểu tượng giỏ hàng (gọi lại mỗi khi giỏ thay đổi)
// function updateCartCount() {
//     const badge = document.getElementById('cart-count');
//     if (!badge) return;
//     const total = getCart().reduce((sum, i) => sum + i.qty, 0);
//     badge.textContent = total;
//     badge.hidden = total === 0;          // giỏ trống thì ẩn số
// }

// Cập nhật số trên biểu tượng giỏ hàng (gọi lại mỗi khi giỏ thay đổi). Số này lấy từ server.
async function updateCartCount() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    try {
        const cart = await getCart();
        badge.textContent = cart.count;
        badge.hidden = cart.count === 0;     // giỏ trống (hoặc chưa đăng nhập) thì ẩn số
    } catch (error) {
        badge.hidden = true;
    }
}

/* ---------- 2. FOOTER ---------- */
function renderFooter() {
    const box = document.getElementById('site-footer');
    if (!box) return;

    /* BOOTSTRAP (grid): row + col-* chia cột. col-lg-5 = chiếm 5/12 chiều rộng trên màn hình lớn,
       col-6 = chiếm nửa chiều rộng trên điện thoại. */
    box.innerHTML = `
        <footer class="site-footer">
            <div class="container-xxl">
                <div class="row g-4">
                    <div class="col-lg-5">
                        <img class="footer-brand" src="images/logo.svg" alt="Neue Blume">
                        <p>Neue Blume means a new flower. An invitation to slow down and make your daily skincare ritual your own.</p>
                    </div>
                    <div class="col-6 col-lg-2 offset-lg-1">
                        <div class="footer-title">Shop</div>
                        <ul class="footer-links">
                            <li><a href="products.html">All products</a></li>
                            <li><a href="cart.html">Shopping bag</a></li>
                        </ul>
                    </div>
                    <div class="col-6 col-lg-2">
                        <div class="footer-title">Discover</div>
                        <ul class="footer-links">
                            <li><a href="blog.html">The journal</a></li>
                            <li><a href="index.html#our-story">Our story</a></li>
                            <li><a href="contact.html">Contact</a></li>
                        </ul>
                    </div>
                    <div class="col-6 col-lg-2">
                        <div class="footer-title">Account</div>
                        <ul class="footer-links">
                            <li><a href="login.html">Sign in</a></li>
                            <li><a href="profile.html">My profile</a></li>
                            <li><a href="orders.html">My orders</a></li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">© 2026 Neue Blume. Student project.</div>
            </div>
        </footer>`;
}

/* ---------- 3. CÁC HÀM TẠO HTML DÙNG LẠI ---------- */

// Ảnh sản phẩm: có link ảnh thì hiện ảnh, không thì hiện biểu tượng hoa làm ảnh tạm
function productImageHTML(p) {
    return p.image
        ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">`
        : `<img class="placeholder" src="images/mark.svg" alt="">`;
}

/* Thẻ sản phẩm.
   BOOTSTRAP: col-6 col-lg-3 = điện thoại 2 thẻ/hàng, màn hình lớn 4 thẻ/hàng. */
function productCardHTML(p) {
    return `
        <div class="col-6 col-lg-3">
            <article class="product-card">
                <a href="product.html?id=${p.id}">
                    <div class="product-image">${productImageHTML(p)}</div>
                    <h3>${esc(p.name)}</h3>
                </a>
                <div class="category">${esc(p.category)}</div>
                <p class="mt-2 mb-0">${money(p.price)}${p.stock === 0 ? ' · <span class="muted-small">Sold out</span>' : ''}</p>
            </article>
        </div>`;
}

// Thẻ bài viết blog (có đoạn trích 110 ký tự đầu)
function postCardHTML(post) {
    const excerpt = post.content.length > 110 ? post.content.slice(0, 110) + '…' : post.content;
    return `
        <div class="col-md-6 col-lg-4">
            <article class="blog-card">
                <div class="muted-small">${formatDate(post.date)}</div>
                <h3><a href="article.html?id=${post.id}">${esc(post.title)}</a></h3>
                <p>${esc(excerpt)}</p>
                <a class="text-link" href="article.html?id=${post.id}">Read more →</a>
            </article>
        </div>`;
}

// Khung báo "chưa có gì" (giỏ trống, chưa có đơn hàng...)
function emptyHTML(title, text, btnText, btnHref) {
    return `
        <div class="empty-state">
            <h3>${title}</h3>
            <p class="mb-0">${text}</p>
            ${btnText ? `<a class="btn btn-dark mt-4" href="${btnHref}">${btnText}</a>` : ''}
        </div>`;
}

/* BOOTSTRAP (alert): alert alert-success / alert-danger = khung thông báo màu xanh / đỏ.
   type: 'success', 'danger', 'warning'... */
function alertHTML(type, message) {
    return `<div class="alert alert-${type}" role="alert">${esc(message)}</div>`;
}

/* ---------- 4. CHẠY KHI TRANG TẢI XONG ---------- */
renderHeader();
renderFooter();
