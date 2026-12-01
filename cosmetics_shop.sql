-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 01, 2026 lúc 05:27 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `cosmetics_shop`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cart_items`
--

CREATE TABLE `cart_items` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1 CHECK (`quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `cart_items`
--

INSERT INTO `cart_items` (`id`, `user_id`, `product_id`, `quantity`) VALUES
(4, 2, 10, 20),
(5, 2, 2, 3),
(7, 4, 1, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `categories`
--

INSERT INTO `categories` (`id`, `name`) VALUES
(1, 'Cleansers'),
(5, 'Makeup'),
(2, 'Moisturisers'),
(3, 'Serums'),
(4, 'Suncares');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `comments`
--

CREATE TABLE `comments` (
  `id` int(11) NOT NULL,
  `post_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `content` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `comments`
--

INSERT INTO `comments` (`id`, `post_id`, `user_id`, `content`, `created_at`) VALUES
(1, 1, 2, 'This article is very helpful. Thank you!', '2026-11-19 11:08:04'),
(2, 1, 3, 'I have followed these steps and noticed a significant improvement in my skin.', '2026-11-19 11:08:04'),
(3, 2, 2, 'Which lipstick brands would you recommend for deeper skin tones?', '2026-11-19 11:08:04');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `contact_messages`
--

CREATE TABLE `contact_messages` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `contact_messages`
--

INSERT INTO `contact_messages` (`id`, `user_id`, `name`, `email`, `subject`, `message`, `is_read`, `created_at`) VALUES
(1, 2, 'Nguyễn Văn An', 'an@gmail.com', 'hello', 'hello goodbye', 1, '2026-11-25 16:34:01');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `receiver_name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` varchar(255) NOT NULL,
  `payment_method` enum('COD','BANK') NOT NULL DEFAULT 'COD',
  `status` enum('pending','shipping','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total`, `receiver_name`, `phone`, `address`, `payment_method`, `status`, `created_at`) VALUES
(1, 3, 470000.00, 'Emily Johnson', '0901234567', '12 Nguyen Trai Street, Hanoi, Vietnam', 'COD', 'pending', '2026-11-19 11:08:04'),
(2, 2, 1200000.00, 'Nguyễn Văn An', '1234567890', 'Ha Noi, Viet Nam', 'COD', 'cancelled', '2026-11-20 05:44:14'),
(3, 4, 150000.00, 'Minh Quân Nguyễn', '1234567890', 'Ha Noi, Viet Nam', 'COD', 'pending', '2026-11-27 02:15:46');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL CHECK (`quantity` > 0),
  `price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `price`) VALUES
(1, 1, 1, 1, 150000.00),
(2, 1, 2, 1, 320000.00),
(3, 2, 1, 2, 150000.00),
(4, 2, 3, 2, 450000.00),
(5, 3, 1, 1, 150000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `posts`
--

CREATE TABLE `posts` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `author_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `posts`
--

INSERT INTO `posts` (`id`, `title`, `content`, `image`, `author_id`, `created_at`) VALUES
(1, '5 Essential Steps for Your Daily Skincare Routine', 'Cleanser - Toner - Serum - Moisturizer - Sunscreen. Follow these steps consistently every day to achieve healthier and more radiant skin.', '', 1, '2026-11-19 11:08:04'),
(2, 'How to Choose the Right Lipstick for Your Skin Tone', 'Fair skin tones look great with pink and light coral shades, while deeper skin tones suit brick red and earthy brown shades. Always try the lipstick before purchasing to find your perfect match.', '', 1, '2026-11-19 11:08:04');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(200) NOT NULL,
  `price` decimal(10,2) NOT NULL CHECK (`price` >= 0),
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0 CHECK (`stock` >= 0),
  `category_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `products`
--

INSERT INTO `products` (`id`, `name`, `price`, `description`, `image`, `stock`, `category_id`, `created_at`) VALUES
(1, 'Vanicream Gentle Facial Cleanser', 150000.00, 'Deep-cleaning, non-stripping, unscented, and inexpensive.', 'images/uploads/Vanicream Gentle Facial Cleanser.png', 49, 1, '2026-11-19 11:08:04'),
(2, 'CeraVe Moisturizing Cream', 320000.00, 'Moisturizing cream with ceramides and hyaluronic acid to restore and protect the skin barrier.', 'images/uploads/CeraVe Moisturizing Cream.png', 30, 1, '2026-11-19 11:08:04'),
(3, 'The Ordinary Vitamin C Suspension 23% + HA Spheres 2%', 450000.00, 'Vitamin C treatment that helps brighten skin and reduce the appearance of dark spots.', 'images/uploads/The Ordinary Vitamin C.png', 25, 1, '2026-11-19 11:08:04'),
(4, 'La Roche-Posay Anthelios UVMune 400 SPF50+', 280000.00, 'Broad-spectrum SPF50+ sunscreen that protects the skin against UVA and UVB rays.', 'images/uploads/La Roche.png', 40, 1, '2026-11-19 11:08:04'),
(5, 'Maybelline SuperStay Matte Ink - Pioneer', 200000.00, 'Cherry-red matte lipstick with intense color payoff and long-lasting wear.', 'uploads/products/20261120-175033-2d3610d8.avif', 60, 5, '2026-11-19 11:08:04'),
(6, 'Innisfree No-Sebum Mineral Powder', 180000.00, 'Oil-control setting powder that reduces shine and creates a smooth matte finish.', 'uploads/products/20261120-192513-49b15898.webp', 35, 2, '2026-11-19 11:08:04'),
(7, 'Maybelline Lash Sensational Waterproof Mascara', 170000.00, 'Waterproof mascara that lengthens, volumizes, and curls lashes without smudging.', 'uploads/products/20261120-192657-4ad47326.jpg', 45, 2, '2026-11-19 11:08:04'),
(8, 'Head & Shoulders Supreme Moisture Shampoo', 220000.00, 'Cleanses the scalp, helps reduce dandruff, and leaves hair feeling soft and smooth.', 'uploads/products/20261120-192749-23780450.jpg', 55, 3, '2026-11-19 11:08:04'),
(9, 'L’Oréal Paris Elseve Total Repair 5 Conditioner', 210000.00, 'Conditioner that helps repair damaged hair, reduce frizz, and improve softness.', 'uploads/products/20261120-192850-87d12028.webp', 50, 3, '2026-11-19 11:08:04'),
(10, 'Gucci Flora Gorgeous Jasmine Eau de Parfum', 650000.00, 'Elegant floral fragrance with a fresh jasmine scent for a feminine and sophisticated feel.', 'uploads/products/20261120-192928-763f329a.jpg', 20, 4, '2026-11-19 11:08:04');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `is_active`, `created_at`) VALUES
(1, 'Admin', 'admin@shop.com', '$2b$10$bqasIbOIS0XQNezm4ROUnu0ue/01fgK6zr2dpbqiKAh39dtNExEMC', 'admin', 1, '2026-11-19 11:08:02'),
(2, 'Nguyễn Văn An', 'an@gmail.com', '$2y$10$r/njsC0mqofG55CytI526OtMi3k79uXnHl.BUtGWs1fr87xmjkYTm', 'user', 1, '2026-11-19 11:08:02'),
(3, 'Trần Thị Bình', 'binh@gmail.com', '$2b$10$hvEEHIcvJs/D739F2Nzdj.hjiIC3dNjeTHiip8jC8pDQjRzX1PHBy', 'user', 1, '2026-11-19 11:08:02'),
(4, 'Minh Quân Nguyễn', 'qn98518@gmail.com', '$2y$10$k8/ilWYAjU7jPjP3Q0GZ7uW6oB0jKaS/7C2NBJW0VADZOD4j9JZRO', 'user', 1, '2026-11-27 02:14:52'),
(5, 'Minh Quân Nguyễn', 'quan@gmail.com', '$2y$10$R04xOY5lXxEVxXkpd42zr.kwXFQHNDiMVSVWtXw5fyfqnwrGikur6', 'user', 1, '2026-11-30 06:19:42'),
(6, 'Minh Quan', 'quan.test@gmail.com', '$2y$10$ckl6uZB5WlUrXmVUsw5FHu2qk4sfOsoSYwPYeS9QeYmQgtZCD4hVS', 'user', 0, '2026-12-01 09:30:13');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cart` (`user_id`,`product_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Chỉ mục cho bảng `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Chỉ mục cho bảng `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `post_id` (`post_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Chỉ mục cho bảng `contact_messages`
--
ALTER TABLE `contact_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Chỉ mục cho bảng `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Chỉ mục cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Chỉ mục cho bảng `posts`
--
ALTER TABLE `posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `author_id` (`author_id`);

--
-- Chỉ mục cho bảng `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT cho bảng `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `comments`
--
ALTER TABLE `comments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `contact_messages`
--
ALTER TABLE `contact_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `posts`
--
ALTER TABLE `posts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `contact_messages`
--
ALTER TABLE `contact_messages`
  ADD CONSTRAINT `contact_messages_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Các ràng buộc cho bảng `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Các ràng buộc cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

--
-- Các ràng buộc cho bảng `posts`
--
ALTER TABLE `posts`
  ADD CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`);

--
-- Các ràng buộc cho bảng `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
