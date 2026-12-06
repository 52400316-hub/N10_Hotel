-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 06, 2026 lúc 02:09 PM
-- Phiên bản máy phục vụ: 10.11.16-MariaDB
-- Phiên bản PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `hotelup`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) NOT NULL,
  `actor_user_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `entity_type` varchar(100) NOT NULL,
  `entity_id` varchar(100) DEFAULT NULL,
  `details` varchar(2000) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `created_at`) VALUES
(2, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 09:55:49'),
(3, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 09:56:25'),
(4, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 09:56:49'),
(5, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 09:59:58'),
(6, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:04:26'),
(7, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:06:50'),
(8, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:09:12'),
(9, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:09:15'),
(10, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:10:15'),
(11, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:10:19'),
(12, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:13:17'),
(13, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:13:21'),
(14, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:13:23'),
(15, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:13:28'),
(16, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:13:47'),
(17, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:14:00'),
(18, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:16:54'),
(19, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:16:57'),
(20, 3, 'LOGIN', 'user', '3', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:17:13'),
(21, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:17:33'),
(22, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:32:16'),
(23, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:32:20'),
(24, 4, 'CREATE', 'booking', '3', 'BK-20261206-1B4559', '::1', '2026-12-06 10:39:01'),
(25, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 10:42:35'),
(26, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 10:42:38'),
(27, 4, 'CREATE', 'booking', '4', 'BK-20261206-844F3E', '::1', '2026-12-06 10:47:08'),
(28, 4, 'CREATE', 'booking', '5', 'BK-20261206-7D4499', '::1', '2026-12-06 10:57:23'),
(29, 4, 'CREATE', 'booking', '6', 'BK-20261206-D27A58', '::1', '2026-12-06 11:04:53'),
(30, 4, 'CREATE', 'booking', '7', 'BK-20261206-5B9A96', '::1', '2026-12-06 11:48:42'),
(31, 4, 'CANCEL', 'booking', '7', 'Cancelled by customer', '::1', '2026-12-06 11:49:28'),
(32, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 12:04:30'),
(33, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 12:04:35'),
(35, 4, 'CANCEL', 'booking', '6', 'Booking cancelled before check-in', '::1', '2026-12-06 12:08:33'),
(37, 4, 'PRECHECKIN', 'booking', '5', 'Pre-check-in submitted for BK-20261206-7D4499', '::1', '2026-12-06 12:22:27'),
(38, 4, 'CREATE', 'service_request', '19', 'SR-20261206-F28EB3', '::1', '2026-12-06 12:45:24'),
(39, 4, 'CREATE', 'service_request', '20', 'SR-20261206-F8188D', '::1', '2026-12-06 12:45:33'),
(40, 4, 'CREATE', 'service_request', '21', 'SR-20261206-C31B19', '::1', '2026-12-06 12:45:38'),
(41, 4, 'CREATE', 'service_request', '22', 'SR-20261206-A49DF7', '::1', '2026-12-06 12:45:45'),
(42, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 12:52:33'),
(43, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '::1', '2026-12-06 12:52:37'),
(44, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:03:56'),
(45, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:05:48'),
(46, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:05:58'),
(47, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:06:24'),
(48, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 13:17:20'),
(49, NULL, 'REGISTER', 'user', '5', 'ÄÄƒng kÃ½ khÃ¡ch hÃ ng', '::1', '2026-12-06 13:18:35'),
(50, 5, 'LOGIN', 'user', '5', 'ÄÄƒng nháº­p', '::1', '2026-12-06 13:18:49'),
(51, 5, 'CREATE', 'booking', '8', 'BK-20261206-D0748A', '::1', '2026-12-06 13:19:14'),
(52, 5, 'LOGOUT', 'user', '5', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 13:19:46'),
(53, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 13:19:49'),
(54, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '::1', '2026-12-06 13:20:19'),
(57, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:54:10'),
(58, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:55:10'),
(59, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:55:10'),
(60, 2, 'CHECKIN', 'stay', '10', 'Check-in', '127.0.0.1', '2026-12-06 13:55:10'),
(61, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:57:49'),
(62, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:57:50'),
(63, 2, 'CHECKIN', 'stay', '11', 'Check-in', '127.0.0.1', '2026-12-06 13:57:50'),
(64, 4, 'CREATE', 'service_request', '23', 'SR-20261206-81752B', '127.0.0.1', '2026-12-06 13:57:50'),
(65, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:59:12'),
(66, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 13:59:12'),
(67, 2, 'CHECKIN', 'stay', '12', 'Check-in', '127.0.0.1', '2026-12-06 13:59:12'),
(68, 4, 'CREATE', 'service_request', '24', 'SR-20261206-C9C9AD', '127.0.0.1', '2026-12-06 13:59:12'),
(69, 2, 'ASSIGN', 'service_request', '24', 'assigned_to=3', '127.0.0.1', '2026-12-06 13:59:12'),
(70, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 14:00:34'),
(71, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 14:00:35'),
(72, 2, 'CHECKIN', 'stay', '13', 'Check-in', '127.0.0.1', '2026-12-06 14:00:35'),
(73, 4, 'CREATE', 'service_request', '25', 'SR-20261206-33C54E', '127.0.0.1', '2026-12-06 14:00:35'),
(74, 2, 'ASSIGN', 'service_request', '25', 'assigned_to=3', '127.0.0.1', '2026-12-06 14:00:35'),
(75, 2, 'UPDATE_STATUS', 'service_request', '25', 'Đang xử lý', '127.0.0.1', '2026-12-06 14:00:35'),
(76, 2, 'UPDATE_STATUS', 'service_request', '25', 'Hoàn tất', '127.0.0.1', '2026-12-06 14:00:35'),
(77, 2, 'ISSUE', 'invoice', '2', 'INV-20261206-FF7368', '127.0.0.1', '2026-12-06 14:00:35'),
(78, 2, 'CHECKOUT', 'stay', '13', 'Check-out', '127.0.0.1', '2026-12-06 14:00:35'),
(79, 2, 'PAYMENT', 'invoice', '2', 'PAY-20261206080035-E059', '127.0.0.1', '2026-12-06 14:00:35'),
(80, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 14:03:15'),
(81, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '127.0.0.1', '2026-12-06 14:03:16'),
(82, 2, 'CHECKIN', 'stay', '14', 'Check-in', '127.0.0.1', '2026-12-06 14:03:16'),
(83, 4, 'CREATE', 'service_request', '26', 'SR-20261206-78605D', '127.0.0.1', '2026-12-06 14:03:16'),
(84, 2, 'ASSIGN', 'service_request', '26', 'assigned_to=3', '127.0.0.1', '2026-12-06 14:03:16'),
(85, 2, 'UPDATE_STATUS', 'service_request', '26', 'Đang xử lý', '127.0.0.1', '2026-12-06 14:03:16'),
(86, 2, 'UPDATE_STATUS', 'service_request', '26', 'Hoàn tất', '127.0.0.1', '2026-12-06 14:03:16'),
(87, 2, 'ISSUE', 'invoice', '3', 'INV-20261206-C078F9', '127.0.0.1', '2026-12-06 14:03:16'),
(88, 2, 'CHECKOUT', 'stay', '14', 'Check-out', '127.0.0.1', '2026-12-06 14:03:16'),
(89, 2, 'PAYMENT', 'invoice', '3', 'PAY-20261206080316-E5AE', '127.0.0.1', '2026-12-06 14:03:16'),
(90, 2, 'CHECKIN', 'stay', '4', 'Check-in', '::1', '2026-12-06 15:11:21'),
(91, 2, 'CHECKIN', 'stay', '3', 'Check-in', '::1', '2026-12-06 15:11:24'),
(92, 2, 'CHECKIN', 'stay', '5', 'Check-in', '::1', '2026-12-06 15:11:26'),
(93, 5, 'LOGIN', 'user', '5', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:13:54'),
(94, 5, 'PRECHECKIN', 'booking', '8', 'Pre-check-in submitted for BK-20261206-D0748A', '::1', '2026-12-06 15:16:31'),
(95, 2, 'CHECKIN', 'stay', '8', 'Check-in', '::1', '2026-12-06 15:16:48'),
(96, 2, 'ISSUE', 'invoice', '4', 'INV-20261206-644FAD', '::1', '2026-12-06 15:17:56'),
(97, 2, 'CHECKOUT', 'stay', '3', 'Check-out', '::1', '2026-12-06 15:17:56'),
(98, 2, 'ISSUE', 'invoice', '5', 'INV-20261206-1CF664', '::1', '2026-12-06 15:17:59'),
(99, 2, 'CHECKOUT', 'stay', '4', 'Check-out', '::1', '2026-12-06 15:17:59'),
(100, 2, 'ISSUE', 'invoice', '6', 'INV-20261206-89C943', '::1', '2026-12-06 15:18:00'),
(101, 2, 'CHECKOUT', 'stay', '5', 'Check-out', '::1', '2026-12-06 15:18:00'),
(102, 2, 'ISSUE', 'invoice', '7', 'INV-20261206-3C480F', '::1', '2026-12-06 15:18:01'),
(103, 2, 'CHECKOUT', 'stay', '8', 'Check-out', '::1', '2026-12-06 15:18:01'),
(104, 2, 'PAYMENT', 'invoice', '7', 'PAY-20261206091830-98A5', '::1', '2026-12-06 15:18:30'),
(105, 2, 'PAYMENT', 'invoice', '6', 'PAY-20261206091833-5B7F', '::1', '2026-12-06 15:18:34'),
(106, 2, 'PAYMENT', 'invoice', '5', 'PAY-20261206091835-2EB0', '::1', '2026-12-06 15:18:35'),
(107, 2, 'PAYMENT', 'invoice', '4', 'PAY-20261206091837-8111', '::1', '2026-12-06 15:18:37'),
(108, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:25:58'),
(109, 3, 'LOGIN', 'user', '3', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:29:52'),
(110, 1, 'LOGIN', 'user', '1', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:29:58'),
(111, 1, 'LOGIN', 'user', '1', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:30:09'),
(112, 3, 'LOGIN', 'user', '3', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:30:14'),
(113, 1, 'LOGIN', 'user', '1', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:30:29'),
(114, 2, 'CREATE', 'booking', '15', 'BK-20261206-85E751', '::1', '2026-12-06 15:31:55'),
(115, 1, 'LOGOUT', 'user', '1', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 15:32:30'),
(116, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:32:36'),
(117, 2, 'CHECKIN', 'stay', '15', 'Check-in', '::1', '2026-12-06 15:37:35'),
(118, 2, 'ISSUE', 'invoice', '8', 'INV-20261206-E204D6', '::1', '2026-12-06 15:37:39'),
(119, 2, 'CHECKOUT', 'stay', '15', 'Check-out', '::1', '2026-12-06 15:37:39'),
(120, 2, 'LOGOUT', 'user', '2', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 15:43:24'),
(121, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '::1', '2026-12-06 15:43:28'),
(122, 2, 'CREATE', 'booking', '16', 'BK-20261206-6E96B6', '::1', '2026-12-06 15:53:42'),
(123, 2, 'CANCEL', 'booking', '16', 'Booking cancelled before check-in', '::1', '2026-12-06 15:53:46'),
(124, 2, 'ASSIGN', 'service_request', '22', 'assigned_to=6', '::1', '2026-12-06 15:53:57'),
(125, 2, 'ASSIGN', 'service_request', '21', 'assigned_to=7', '::1', '2026-12-06 15:54:04'),
(126, 2, 'ASSIGN', 'service_request', '20', 'assigned_to=3', '::1', '2026-12-06 15:54:06'),
(127, 2, 'ASSIGN', 'service_request', '19', 'assigned_to=8', '::1', '2026-12-06 15:54:09'),
(128, 2, 'PAYMENT', 'invoice', '8', 'PAY-20261206095749-7B2C', '::1', '2026-12-06 15:57:49'),
(129, 2, 'UPDATE_PROFILE', 'user', '2', 'Cập nhật hồ sơ cá nhân', '::1', '2026-12-06 16:03:12'),
(130, 2, 'CREATE', 'booking', '17', 'BK-20261206-3BD9E3', '::1', '2026-12-06 16:08:53'),
(131, 2, 'CHECKIN', 'stay', '17', 'Check-in', '::1', '2026-12-06 16:09:00'),
(132, 2, 'LOGOUT', 'user', '2', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 16:30:47'),
(133, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 16:30:51'),
(134, 4, 'LOGOUT', 'user', '4', 'ÄÄƒng xuáº¥t', '::1', '2026-12-06 16:30:54'),
(135, 2, 'LOGIN', 'user', '2', 'ÄÄƒng nháº­p', '::1', '2026-12-06 16:30:57'),
(136, 2, 'ISSUE', 'invoice', '9', 'INV-20261206-56EB1F', '::1', '2026-12-06 16:31:04'),
(137, 2, 'CHECKOUT', 'stay', '17', 'Check-out', '::1', '2026-12-06 16:31:04'),
(138, 4, 'LOGIN', 'user', '4', 'ÄÄƒng nháº­p', '::1', '2026-12-06 16:31:23'),
(139, 4, 'CREATE', 'service_request', '27', 'SR-20261206-82EF8D', '::1', '2026-12-06 16:52:00'),
(140, 2, 'ASSIGN', 'service_request', '27', 'assigned_to=6', '::1', '2026-12-06 16:52:28'),
(141, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:53:25'),
(142, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:54:03'),
(143, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:54:54'),
(144, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:54:54'),
(145, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:55:15'),
(146, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:55:15'),
(147, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 16:55:38'),
(148, 4, 'CREATE', 'booking', '19', 'BK-20261206-F8F9D3', '::1', '2026-12-06 16:58:14'),
(149, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:00:57'),
(150, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:13:20'),
(151, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:13:20'),
(152, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:13:21'),
(153, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:13:21'),
(154, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:14:08'),
(155, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:14:15'),
(156, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:23:41'),
(157, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:24:03'),
(158, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:24:04'),
(159, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:27:10'),
(170, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:27:13'),
(172, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:27:13'),
(173, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:27:13'),
(186, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:16'),
(197, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:18'),
(199, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:19'),
(200, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:19'),
(213, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:20'),
(214, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:20'),
(221, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:23'),
(225, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:28:24'),
(226, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 17:29:41'),
(227, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:41'),
(238, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:44'),
(240, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:44'),
(241, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:44'),
(254, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:45'),
(255, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:46'),
(262, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:48'),
(266, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '127.0.0.1', '2026-12-06 17:29:50'),
(330, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 17:44:19'),
(331, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 17:44:28'),
(332, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 17:44:45'),
(333, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 17:44:48'),
(334, 2, 'CHECKIN', 'stay', '19', 'Check-in', '::1', '2026-12-06 17:44:54'),
(335, 2, 'ISSUE', 'invoice', '16', 'INV-20261206-06B45E', '::1', '2026-12-06 17:45:00'),
(336, 2, 'CHECKOUT', 'stay', '19', 'Check-out', '::1', '2026-12-06 17:45:00'),
(337, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 17:45:32'),
(338, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 17:45:38'),
(339, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 17:45:50'),
(340, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 17:45:52'),
(341, 3, 'CLAIM', 'housekeeping_task', '4', NULL, '::1', '2026-12-06 17:46:01'),
(342, 3, 'UPDATE_STATUS', 'housekeeping_task', '4', 'Đang làm', '::1', '2026-12-06 17:46:03'),
(343, 3, 'UPDATE_STATUS', 'housekeeping_task', '4', 'Hoàn tất', '::1', '2026-12-06 17:46:03'),
(344, 3, 'CLAIM', 'housekeeping_task', '5', NULL, '::1', '2026-12-06 17:46:06'),
(345, 3, 'UPDATE_STATUS', 'housekeeping_task', '5', 'Đang làm', '::1', '2026-12-06 17:46:06'),
(346, 3, 'UPDATE_STATUS', 'housekeeping_task', '5', 'Hoàn tất', '::1', '2026-12-06 17:46:07'),
(347, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 17:46:18'),
(348, 23, 'LOGIN', 'user', '23', 'Đăng nhập', '::1', '2026-12-06 17:46:21'),
(349, 23, 'LOGOUT', 'user', '23', 'Đăng xuất', '::1', '2026-12-06 17:46:41'),
(350, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '::1', '2026-12-06 17:46:45'),
(351, 1, 'LOGOUT', 'user', '1', 'Đăng xuất', '::1', '2026-12-06 17:46:51'),
(352, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 17:46:53'),
(353, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 17:46:57'),
(370, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 18:51:52'),
(371, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 18:52:09'),
(372, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 18:52:11'),
(373, 2, 'PAYMENT', 'invoice', '16', 'PAY-20261206125327-9AEB', '::1', '2026-12-06 18:53:27'),
(374, 2, 'PAYMENT', 'invoice', '9', 'PAY-20261206125333-AFA4', '::1', '2026-12-06 18:53:33'),
(375, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 18:53:58'),
(376, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 18:54:01'),
(377, 3, 'UPDATE_STATUS', 'service_request', '20', 'Đang xử lý', '::1', '2026-12-06 18:54:04'),
(378, 3, 'UPDATE_STATUS', 'service_request', '20', 'Hoàn tất', '::1', '2026-12-06 18:54:07'),
(379, 3, 'CLAIM', 'housekeeping_task', '6', NULL, '::1', '2026-12-06 18:54:13'),
(380, 3, 'UPDATE_STATUS', 'housekeeping_task', '6', 'Đang làm', '::1', '2026-12-06 18:54:14'),
(381, 3, 'UPDATE_STATUS', 'housekeeping_task', '6', 'Hoàn tất', '::1', '2026-12-06 18:54:15'),
(382, 3, 'CLAIM', 'housekeeping_task', '7', NULL, '::1', '2026-12-06 18:54:16'),
(383, 3, 'UPDATE_STATUS', 'housekeeping_task', '7', 'Đang làm', '::1', '2026-12-06 18:54:16'),
(384, 3, 'UPDATE_STATUS', 'housekeeping_task', '7', 'Hoàn tất', '::1', '2026-12-06 18:54:17'),
(385, 3, 'CLAIM', 'housekeeping_task', '8', NULL, '::1', '2026-12-06 18:54:17'),
(386, 3, 'UPDATE_STATUS', 'housekeeping_task', '8', 'Đang làm', '::1', '2026-12-06 18:54:17'),
(387, 3, 'UPDATE_STATUS', 'housekeeping_task', '8', 'Hoàn tất', '::1', '2026-12-06 18:54:18'),
(388, 3, 'CLAIM', 'housekeeping_task', '9', NULL, '::1', '2026-12-06 18:54:18'),
(389, 3, 'UPDATE_STATUS', 'housekeeping_task', '9', 'Đang làm', '::1', '2026-12-06 18:54:18'),
(390, 3, 'UPDATE_STATUS', 'housekeeping_task', '9', 'Hoàn tất', '::1', '2026-12-06 18:54:18'),
(391, 3, 'CLAIM', 'housekeeping_task', '17', NULL, '::1', '2026-12-06 18:54:19'),
(392, 3, 'UPDATE_STATUS', 'housekeeping_task', '17', 'Đang làm', '::1', '2026-12-06 18:54:19'),
(393, 3, 'UPDATE_STATUS', 'housekeeping_task', '17', 'Hoàn tất', '::1', '2026-12-06 18:54:19'),
(394, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 18:54:38'),
(395, 23, 'LOGIN', 'user', '23', 'Đăng nhập', '::1', '2026-12-06 18:54:40'),
(396, 23, 'LOGOUT', 'user', '23', 'Đăng xuất', '::1', '2026-12-06 18:55:22'),
(397, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '::1', '2026-12-06 18:55:25'),
(398, 1, 'LOGOUT', 'user', '1', 'Đăng xuất', '::1', '2026-12-06 18:55:48'),
(399, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 19:01:42'),
(400, 4, 'CREATE', 'booking', '34', 'BK-20261206-35D71D', '::1', '2026-12-06 19:02:05'),
(401, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 19:02:09'),
(402, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:02:12'),
(403, 2, 'CHECKIN', 'stay', '36', 'Check-in', '::1', '2026-12-06 19:02:18'),
(404, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:02:32'),
(405, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 19:02:34'),
(406, 4, 'CREATE', 'service_request', '37', 'SR-20261206-691D00', '::1', '2026-12-06 19:02:39'),
(407, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 19:02:42'),
(408, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:02:45'),
(409, 2, 'ASSIGN', 'service_request', '37', 'assigned_to=6', '::1', '2026-12-06 19:02:48'),
(410, 2, 'CHECKOUT', 'stay', '36', 'Check-out', '::1', '2026-12-06 19:03:02'),
(411, 2, 'ISSUE', 'invoice', '21', 'INV-20261206-4D424A', '::1', '2026-12-06 19:03:02'),
(412, 2, 'PAYMENT', 'invoice', '21', 'PAY-20261206130317-F83A', '::1', '2026-12-06 19:03:17'),
(413, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:03:20'),
(414, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 19:03:23'),
(415, 3, 'CLAIM', 'housekeeping_task', '24', NULL, '::1', '2026-12-06 19:03:27'),
(416, 3, 'UPDATE_STATUS', 'housekeeping_task', '24', 'Đang làm', '::1', '2026-12-06 19:03:30'),
(417, 3, 'UPDATE_STATUS', 'housekeeping_task', '24', 'Hoàn tất', '::1', '2026-12-06 19:03:31'),
(418, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 19:03:33'),
(419, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 19:03:35'),
(420, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 19:03:40'),
(421, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:03:42'),
(422, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:03:54'),
(423, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '::1', '2026-12-06 19:04:02'),
(424, 1, 'LOGOUT', 'user', '1', 'Đăng xuất', '::1', '2026-12-06 19:04:07'),
(425, 6, 'LOGIN', 'user', '6', 'Đăng nhập', '::1', '2026-12-06 19:04:14'),
(426, 6, 'UPDATE_STATUS', 'service_request', '37', 'Đang xử lý', '::1', '2026-12-06 19:04:16'),
(427, 6, 'UPDATE_STATUS', 'service_request', '37', 'Hoàn tất', '::1', '2026-12-06 19:04:17'),
(428, 6, 'UPDATE_STATUS', 'service_request', '27', 'Đang xử lý', '::1', '2026-12-06 19:04:18'),
(429, 6, 'UPDATE_STATUS', 'service_request', '27', 'Hoàn tất', '::1', '2026-12-06 19:04:18'),
(430, 6, 'UPDATE_STATUS', 'service_request', '22', 'Đang xử lý', '::1', '2026-12-06 19:04:19'),
(431, 6, 'UPDATE_STATUS', 'service_request', '22', 'Hoàn tất', '::1', '2026-12-06 19:04:20'),
(432, 6, 'LOGOUT', 'user', '6', 'Đăng xuất', '::1', '2026-12-06 19:04:23'),
(433, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:04:26'),
(434, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:04:36'),
(435, 7, 'LOGIN', 'user', '7', 'Đăng nhập', '::1', '2026-12-06 19:05:00'),
(436, 7, 'UPDATE_STATUS', 'service_request', '21', 'Đang xử lý', '::1', '2026-12-06 19:05:02'),
(437, 7, 'UPDATE_STATUS', 'service_request', '21', 'Hoàn tất', '::1', '2026-12-06 19:05:03'),
(438, 7, 'LOGOUT', 'user', '7', 'Đăng xuất', '::1', '2026-12-06 19:05:05'),
(439, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 19:05:21'),
(440, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 19:05:24'),
(441, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:05:26'),
(442, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:05:29'),
(443, 1, 'LOGIN', 'user', '1', 'Đăng nhập', '::1', '2026-12-06 19:05:31'),
(444, 1, 'LOGOUT', 'user', '1', 'Đăng xuất', '::1', '2026-12-06 19:05:38'),
(445, 8, 'LOGIN', 'user', '8', 'Đăng nhập', '::1', '2026-12-06 19:05:42'),
(446, 8, 'UPDATE_STATUS', 'service_request', '19', 'Đang xử lý', '::1', '2026-12-06 19:05:44'),
(447, 8, 'UPDATE_STATUS', 'service_request', '19', 'Hoàn tất', '::1', '2026-12-06 19:05:45'),
(448, 8, 'LOGOUT', 'user', '8', 'Đăng xuất', '::1', '2026-12-06 19:05:46'),
(449, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 19:05:50'),
(450, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 19:05:54'),
(451, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:05:59'),
(452, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:06:00'),
(453, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:06:03'),
(454, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:06:06'),
(455, 2, 'LOGIN', 'user', '2', 'Đăng nhập', '::1', '2026-12-06 19:06:10'),
(456, 2, 'LOGOUT', 'user', '2', 'Đăng xuất', '::1', '2026-12-06 19:06:14'),
(457, 3, 'LOGIN', 'user', '3', 'Đăng nhập', '::1', '2026-12-06 19:06:17'),
(458, 3, 'LOGOUT', 'user', '3', 'Đăng xuất', '::1', '2026-12-06 19:06:23'),
(589, 4, 'LOGIN', 'user', '4', 'Đăng nhập', '::1', '2026-12-06 19:48:59'),
(590, 4, 'LOGOUT', 'user', '4', 'Đăng xuất', '::1', '2026-12-06 19:49:10');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bookings`
--

CREATE TABLE `bookings` (
  `id` int(11) NOT NULL,
  `booking_code` varchar(30) NOT NULL,
  `guest_user_id` int(11) NOT NULL,
  `booked_by_user_id` int(11) DEFAULT NULL,
  `check_in_date` date NOT NULL,
  `check_out_date` date NOT NULL,
  `guest_count` int(11) NOT NULL DEFAULT 1,
  `status` varchar(25) NOT NULL DEFAULT 'Chờ xác nhận',
  `special_requests` varchar(1000) DEFAULT NULL,
  `precheckin_status` varchar(20) NOT NULL DEFAULT 'Chưa khai báo',
  `expected_arrival_time` time DEFAULT NULL,
  `precheckin_notes` varchar(1000) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `bookings`
--

INSERT INTO `bookings` (`id`, `booking_code`, `guest_user_id`, `booked_by_user_id`, `check_in_date`, `check_out_date`, `guest_count`, `status`, `special_requests`, `precheckin_status`, `expected_arrival_time`, `precheckin_notes`, `created_at`, `updated_at`) VALUES
(3, 'BK-20261206-1B4559', 4, 4, '2026-12-07', '2026-12-09', 1, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 10:39:01', '2026-12-06 15:18:37'),
(4, 'BK-20261206-844F3E', 4, 4, '2026-12-07', '2026-12-09', 5, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 10:47:08', '2026-12-06 15:18:35'),
(5, 'BK-20261206-7D4499', 4, 4, '2026-12-07', '2026-12-09', 1, 'Đã hoàn tất', NULL, 'Đã khai báo', '16:22:00', NULL, '2026-12-06 10:57:23', '2026-12-06 15:18:34'),
(6, 'BK-20261206-D27A58', 4, 4, '2026-12-07', '2026-12-09', 2, 'Đã hủy', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 11:04:53', '2026-12-06 12:08:33'),
(7, 'BK-20261206-5B9A96', 4, 4, '2026-12-07', '2026-12-09', 1, 'Đã hủy', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 11:48:42', '2026-12-06 11:49:28'),
(8, 'BK-20261206-D0748A', 5, 5, '2026-12-07', '2026-12-09', 1, 'Đã hoàn tất', NULL, 'Đã khai báo', '18:16:00', NULL, '2026-12-06 13:19:14', '2026-12-06 15:18:30'),
(15, 'BK-20261206-85E751', 4, 2, '2026-12-07', '2026-12-09', 2, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 15:31:55', '2026-12-06 15:57:49'),
(16, 'BK-20261206-6E96B6', 4, 2, '2026-12-08', '2026-12-10', 1, 'Đã hủy', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 15:53:42', '2026-12-06 15:53:46'),
(17, 'BK-20261206-3BD9E3', 4, 2, '2026-12-08', '2026-12-10', 3, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 16:08:53', '2026-12-06 18:53:33'),
(19, 'BK-20261206-F8F9D3', 4, 4, '2026-12-07', '2026-12-09', 1, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 16:58:14', '2026-12-06 18:53:27'),
(34, 'BK-20261206-35D71D', 4, 4, '2026-12-07', '2026-12-09', 1, 'Đã hoàn tất', NULL, 'Chưa khai báo', NULL, NULL, '2026-12-06 19:02:05', '2026-12-06 19:03:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `booking_rooms`
--

CREATE TABLE `booking_rooms` (
  `id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `room_id` int(11) NOT NULL,
  `price_per_night` decimal(18,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `booking_rooms`
--

INSERT INTO `booking_rooms` (`id`, `booking_id`, `room_id`, `price_per_night`, `created_at`) VALUES
(3, 3, 3, 2500000.00, '2026-12-06 10:39:01'),
(4, 4, 4, 1800000.00, '2026-12-06 10:47:08'),
(5, 5, 1, 850000.00, '2026-12-06 10:57:23'),
(6, 6, 2, 1200000.00, '2026-12-06 11:04:53'),
(7, 7, 16, 1800000.00, '2026-12-06 11:48:42'),
(8, 8, 16, 1800000.00, '2026-12-06 13:19:14'),
(15, 15, 2, 1200000.00, '2026-12-06 15:31:55'),
(16, 16, 12, 1200000.00, '2026-12-06 15:53:42'),
(17, 17, 19, 2500000.00, '2026-12-06 16:08:53'),
(19, 19, 20, 2500000.00, '2026-12-06 16:58:14'),
(36, 34, 3, 2500000.00, '2026-12-06 19:02:05');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `catalog_images`
--

CREATE TABLE `catalog_images` (
  `id` int(11) NOT NULL,
  `room_type_id` int(11) DEFAULT NULL,
  `service_id` int(11) DEFAULT NULL,
  `position` tinyint(3) UNSIGNED NOT NULL,
  `mime_type` varchar(30) NOT NULL,
  `image_data` mediumblob NOT NULL
) ;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `guest_profiles`
--

CREATE TABLE `guest_profiles` (
  `user_id` int(11) NOT NULL,
  `date_of_birth` date DEFAULT NULL,
  `nationality` varchar(100) NOT NULL DEFAULT 'Việt Nam',
  `gender` varchar(20) DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `identity_type` varchar(30) DEFAULT NULL,
  `identity_number` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `guest_profiles`
--

INSERT INTO `guest_profiles` (`user_id`, `date_of_birth`, `nationality`, `gender`, `address`, `identity_type`, `identity_number`, `created_at`) VALUES
(4, '1995-05-20', 'Việt Nam', 'Nữ', 'Quận 1, TP. Hồ Chí Minh', 'CCCD', '079095000001', '2026-12-06 09:53:54'),
(5, '2009-12-16', 'Việt Nam', NULL, NULL, 'CCCD', '079095000011', '2026-12-06 13:18:35');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `housekeeping_tasks`
--

CREATE TABLE `housekeeping_tasks` (
  `id` int(11) NOT NULL,
  `room_id` int(11) NOT NULL,
  `assigned_to` int(11) DEFAULT NULL,
  `task_type` varchar(30) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Chờ xử lý',
  `priority` varchar(15) NOT NULL DEFAULT 'Bình thường',
  `scheduled_at` datetime DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `notes` varchar(1000) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `housekeeping_tasks`
--

INSERT INTO `housekeeping_tasks` (`id`, `room_id`, `assigned_to`, `task_type`, `status`, `priority`, `scheduled_at`, `started_at`, `completed_at`, `notes`, `created_at`) VALUES
(4, 3, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 15:17:56', '2026-12-06 17:46:03', '2026-12-06 17:46:03', 'Tự tạo khi khách check-out', '2026-12-06 15:17:56'),
(5, 4, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 15:17:59', '2026-12-06 17:46:06', '2026-12-06 17:46:07', 'Tự tạo khi khách check-out', '2026-12-06 15:17:59'),
(6, 1, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 15:18:00', '2026-12-06 18:54:14', '2026-12-06 18:54:15', 'Tự tạo khi khách check-out', '2026-12-06 15:18:00'),
(7, 16, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 15:18:01', '2026-12-06 18:54:16', '2026-12-06 18:54:17', 'Tự tạo khi khách check-out', '2026-12-06 15:18:01'),
(8, 2, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 15:37:39', '2026-12-06 18:54:17', '2026-12-06 18:54:18', 'Tự tạo khi khách check-out', '2026-12-06 15:37:39'),
(9, 19, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 16:31:04', '2026-12-06 18:54:18', '2026-12-06 18:54:18', 'Tự tạo khi khách check-out', '2026-12-06 16:31:04'),
(17, 20, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 17:45:00', '2026-12-06 18:54:19', '2026-12-06 18:54:19', 'Tự tạo khi khách check-out', '2026-12-06 17:45:00'),
(24, 3, 3, 'Dọn phòng', 'Hoàn tất', 'Cao', '2026-12-06 19:03:02', '2026-12-06 19:03:30', '2026-12-06 19:03:31', 'Tự tạo khi khách check-out', '2026-12-06 19:03:02');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `invoices`
--

CREATE TABLE `invoices` (
  `id` int(11) NOT NULL,
  `invoice_number` varchar(30) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `guest_user_id` int(11) NOT NULL,
  `issued_by` int(11) DEFAULT NULL,
  `issued_at` datetime NOT NULL DEFAULT current_timestamp(),
  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(18,2) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Chưa thanh toán'
) ;

--
-- Đang đổ dữ liệu cho bảng `invoices`
--

INSERT INTO `invoices` (`id`, `invoice_number`, `booking_id`, `guest_user_id`, `issued_by`, `issued_at`, `subtotal`, `discount_amount`, `tax_amount`, `total_amount`, `status`) VALUES
(4, 'INV-20261206-644FAD', 3, 4, 2, '2026-12-06 15:17:56', 5000000.00, 0.00, 0.00, 5000000.00, 'Đã thanh toán'),
(5, 'INV-20261206-1CF664', 4, 4, 2, '2026-12-06 15:17:59', 3600000.00, 0.00, 0.00, 3600000.00, 'Đã thanh toán'),
(6, 'INV-20261206-89C943', 5, 4, 2, '2026-12-06 15:18:00', 1700000.00, 0.00, 0.00, 1700000.00, 'Đã thanh toán'),
(7, 'INV-20261206-3C480F', 8, 5, 2, '2026-12-06 15:18:01', 3600000.00, 0.00, 0.00, 3600000.00, 'Đã thanh toán'),
(8, 'INV-20261206-E204D6', 15, 4, 2, '2026-12-06 15:37:39', 2400000.00, 0.00, 0.00, 2400000.00, 'Đã thanh toán'),
(9, 'INV-20261206-56EB1F', 17, 4, 2, '2026-12-06 16:31:04', 5000000.00, 0.00, 0.00, 5000000.00, 'Đã thanh toán'),
(16, 'INV-20261206-06B45E', 19, 4, 2, '2026-12-06 17:45:00', 5000000.00, 0.00, 0.00, 5000000.00, 'Đã thanh toán'),
(21, 'INV-20261206-4D424A', 34, 4, 2, '2026-12-06 19:03:02', 5000000.00, 0.00, 0.00, 5000000.00, 'Đã thanh toán');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` int(11) NOT NULL,
  `invoice_id` int(11) NOT NULL,
  `item_type` varchar(20) NOT NULL,
  `description` varchar(300) NOT NULL,
  `quantity` decimal(18,2) NOT NULL,
  `unit_price` decimal(18,2) NOT NULL,
  `line_total` decimal(18,2) NOT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `invoice_items`
--

INSERT INTO `invoice_items` (`id`, `invoice_id`, `item_type`, `description`, `quantity`, `unit_price`, `line_total`) VALUES
(6, 4, 'Phòng', 'Phòng 312 · Suite · 2 đêm', 2.00, 2500000.00, 5000000.00),
(7, 5, 'Phòng', 'Phòng 407 · Family · 2 đêm', 2.00, 1800000.00, 3600000.00),
(8, 6, 'Phòng', 'Phòng 301 · Standard · 2 đêm', 2.00, 850000.00, 1700000.00),
(9, 7, 'Phòng', 'Phòng 302 · Family · 2 đêm', 2.00, 1800000.00, 3600000.00),
(10, 8, 'Phòng', 'Phòng 305 · Deluxe · 2 đêm', 2.00, 1200000.00, 2400000.00),
(11, 9, 'Phòng', 'Phòng 401 · Suite · 2 đêm', 2.00, 2500000.00, 5000000.00),
(23, 16, 'Phòng', 'Phòng 402 · Suite · 2 đêm', 2.00, 2500000.00, 5000000.00),
(32, 21, 'Phòng', 'Phòng 312 · Suite', 2.00, 2500000.00, 5000000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `message` varchar(1000) NOT NULL,
  `notification_type` varchar(30) NOT NULL DEFAULT 'Hệ thống',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `read_at` datetime DEFAULT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `notification_type`, `is_read`, `created_at`, `read_at`) VALUES
(5, 1, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-F28EB3.', 'Dịch vụ', 0, '2026-12-06 12:45:24', NULL),
(6, 2, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-F28EB3.', 'Dịch vụ', 1, '2026-12-06 12:45:24', '2026-12-06 16:23:53'),
(8, 1, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-F8188D.', 'Dịch vụ', 0, '2026-12-06 12:45:33', NULL),
(9, 2, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-F8188D.', 'Dịch vụ', 1, '2026-12-06 12:45:33', '2026-12-06 16:23:51'),
(11, 1, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-C31B19.', 'Dịch vụ', 0, '2026-12-06 12:45:38', NULL),
(12, 2, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-C31B19.', 'Dịch vụ', 1, '2026-12-06 12:45:38', '2026-12-06 16:23:50'),
(14, 1, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-A49DF7.', 'Dịch vụ', 0, '2026-12-06 12:45:45', NULL),
(15, 2, 'Yêu cầu dịch vụ mới', 'Khách vừa gửi yêu cầu SR-20261206-A49DF7.', 'Dịch vụ', 1, '2026-12-06 12:45:45', '2026-12-06 16:23:49');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `invoice_id` int(11) NOT NULL,
  `payment_reference` varchar(50) DEFAULT NULL,
  `amount` decimal(18,2) NOT NULL,
  `payment_method` varchar(25) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Thành công',
  `paid_at` datetime NOT NULL DEFAULT current_timestamp(),
  `received_by` int(11) DEFAULT NULL,
  `notes` varchar(500) DEFAULT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `payments`
--

INSERT INTO `payments` (`id`, `invoice_id`, `payment_reference`, `amount`, `payment_method`, `status`, `paid_at`, `received_by`, `notes`) VALUES
(3, 7, 'PAY-20261206091830-98A5', 3600000.00, 'Tiền mặt', 'Thành công', '2026-12-06 15:18:30', 2, NULL),
(4, 6, 'PAY-20261206091833-5B7F', 1700000.00, 'Tiền mặt', 'Thành công', '2026-12-06 15:18:34', 2, NULL),
(5, 5, 'PAY-20261206091835-2EB0', 3600000.00, 'Tiền mặt', 'Thành công', '2026-12-06 15:18:35', 2, NULL),
(6, 4, 'PAY-20261206091837-8111', 5000000.00, 'Tiền mặt', 'Thành công', '2026-12-06 15:18:37', 2, NULL),
(7, 8, 'PAY-20261206095749-7B2C', 2400000.00, 'Tiền mặt', 'Thành công', '2026-12-06 15:57:49', 2, NULL),
(14, 16, 'PAY-20261206125327-9AEB', 5000000.00, 'Tiền mặt', 'Thành công', '2026-12-06 18:53:27', 2, NULL),
(15, 9, 'PAY-20261206125333-AFA4', 5000000.00, 'Tiền mặt', 'Thành công', '2026-12-06 18:53:33', 2, NULL),
(16, 21, 'PAY-20261206130317-F83A', 5000000.00, 'Chuyển khoản', 'Thành công', '2026-12-06 19:03:17', 2, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `code` varchar(30) NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `roles`
--

INSERT INTO `roles` (`id`, `code`, `name`, `created_at`) VALUES
(1, 'admin', 'Quản trị viên', '2026-12-06 09:53:54'),
(2, 'receptionist', 'Lễ tân', '2026-12-06 09:53:54'),
(3, 'staff', 'Nhân viên', '2026-12-06 09:53:54'),
(4, 'customer', 'Khách hàng', '2026-12-06 09:53:54'),
(5, 'manager', 'Quản lý', '2026-12-06 13:59:18');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `rooms`
--

CREATE TABLE `rooms` (
  `id` int(11) NOT NULL,
  `room_number` varchar(20) NOT NULL,
  `floor_number` int(11) NOT NULL,
  `room_type_id` int(11) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'Sẵn sàng',
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `rooms`
--

INSERT INTO `rooms` (`id`, `room_number`, `floor_number`, `room_type_id`, `status`, `created_at`) VALUES
(1, '301', 3, 1, 'Sẵn sàng', '2026-12-06 09:53:54'),
(2, '305', 3, 2, 'Sẵn sàng', '2026-12-06 09:53:54'),
(3, '312', 3, 4, 'Sẵn sàng', '2026-12-06 09:53:54'),
(4, '407', 4, 3, 'Sẵn sàng', '2026-12-06 09:53:54'),
(8, '101', 1, 1, 'Sẵn sàng', '2026-12-06 11:13:17'),
(9, '102', 1, 1, 'Sẵn sàng', '2026-12-06 11:13:17'),
(10, '103', 1, 1, 'Sẵn sàng', '2026-12-06 11:13:17'),
(11, '104', 1, 1, 'Sẵn sàng', '2026-12-06 11:13:17'),
(12, '201', 2, 2, 'Sẵn sàng', '2026-12-06 11:13:17'),
(13, '202', 2, 2, 'Sẵn sàng', '2026-12-06 11:13:17'),
(14, '203', 2, 2, 'Sẵn sàng', '2026-12-06 11:13:17'),
(15, '204', 2, 2, 'Sẵn sàng', '2026-12-06 11:13:17'),
(16, '302', 3, 3, 'Sẵn sàng', '2026-12-06 11:13:17'),
(17, '303', 3, 3, 'Sẵn sàng', '2026-12-06 11:13:17'),
(18, '304', 3, 3, 'Sẵn sàng', '2026-12-06 11:13:17'),
(19, '401', 4, 4, 'Sẵn sàng', '2026-12-06 11:13:17'),
(20, '402', 4, 4, 'Sẵn sàng', '2026-12-06 11:13:17'),
(21, '403', 4, 4, 'Sẵn sàng', '2026-12-06 11:13:17'),
(22, '404', 4, 4, 'Sẵn sàng', '2026-12-06 11:13:17');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `room_status_history`
--

CREATE TABLE `room_status_history` (
  `id` bigint(20) NOT NULL,
  `room_id` int(11) NOT NULL,
  `old_status` varchar(30) DEFAULT NULL,
  `new_status` varchar(30) NOT NULL,
  `changed_by` int(11) DEFAULT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `changed_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `room_status_history`
--

INSERT INTO `room_status_history` (`id`, `room_id`, `old_status`, `new_status`, `changed_by`, `reason`, `changed_at`) VALUES
(17, 4, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 15:11:21'),
(18, 3, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 15:11:24'),
(19, 1, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 15:11:26'),
(20, 16, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 15:16:48'),
(21, 3, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 15:17:56'),
(22, 4, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 15:17:59'),
(23, 1, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 15:18:00'),
(24, 16, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 15:18:01'),
(25, 2, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 15:37:35'),
(26, 2, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 15:37:39'),
(27, 19, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 16:09:00'),
(28, 19, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 16:31:04'),
(46, 20, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 17:44:54'),
(47, 20, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 17:45:00'),
(48, 3, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 17:46:03'),
(49, 4, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 17:46:07'),
(58, 1, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 18:54:15'),
(59, 16, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 18:54:17'),
(60, 2, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 18:54:18'),
(61, 19, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 18:54:18'),
(62, 20, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 18:54:19'),
(63, 3, 'Sẵn sàng', 'Đang có khách', 2, 'Check-in', '2026-12-06 19:02:18'),
(64, 3, 'Đang có khách', 'Chờ dọn dẹp', 2, 'Check-out', '2026-12-06 19:03:02'),
(65, 3, 'Chờ dọn dẹp', 'Sẵn sàng', 3, 'Hoàn tất vệ sinh phòng', '2026-12-06 19:03:31');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `room_types`
--

CREATE TABLE `room_types` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `capacity` int(11) NOT NULL,
  `price_per_night` decimal(18,2) NOT NULL,
  `amenities` varchar(1000) DEFAULT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `image_path` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `room_types`
--

INSERT INTO `room_types` (`id`, `name`, `capacity`, `price_per_night`, `amenities`, `description`, `image_path`, `is_active`, `created_at`) VALUES
(1, 'Standard', 2, 850000.00, 'Wi-Fi, minibar', 'Phòng tiêu chuẩn tiện nghi', 'assets/images/rooms/standard-1.jpg', 1, '2026-12-06 09:53:54'),
(2, 'Deluxe', 2, 1200000.00, 'Wi-Fi, minibar, bồn tắm', 'Phòng Deluxe rộng rãi', 'assets/images/rooms/deluxe-1.jpg', 1, '2026-12-06 09:53:54'),
(3, 'Family', 4, 1800000.00, 'Wi-Fi, phòng gia đình', 'Phòng phù hợp gia đình', 'assets/images/rooms/family-1.jpg', 1, '2026-12-06 09:53:54'),
(4, 'Suite', 3, 2500000.00, 'Wi-Fi, phòng khách riêng', 'Phòng Suite cao cấp', 'assets/images/rooms/suite-1.jpg', 1, '2026-12-06 09:53:54');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `price` decimal(18,2) NOT NULL DEFAULT 0.00,
  `status` varchar(30) NOT NULL DEFAULT 'Đang cung cấp',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `image_path` varchar(500) DEFAULT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `services`
--

INSERT INTO `services` (`id`, `name`, `description`, `price`, `status`, `created_at`, `image_path`) VALUES
(1, 'Dọn phòng', 'Dọn phòng theo yêu cầu', 0.00, 'Đang cung cấp', '2026-12-06 09:53:54', 'assets/images/services/housekeeping.jpg'),
(2, 'Giặt ủi', 'Nhận và trả trong ngày', 80000.00, 'Đang cung cấp', '2026-12-06 09:53:54', 'assets/images/services/laundry.jpg'),
(3, 'Ăn uống tại phòng', 'Thực đơn nhà hàng', 0.00, 'Đang cung cấp', '2026-12-06 09:53:54', 'assets/images/services/room-service.jpg'),
(4, 'Xe đưa đón', 'Sân bay / trung tâm', 350000.00, 'Đang cung cấp', '2026-12-06 09:53:54', 'assets/images/services/shuttle.jpg');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `service_requests`
--

CREATE TABLE `service_requests` (
  `id` int(11) NOT NULL,
  `request_code` varchar(30) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `room_id` int(11) DEFAULT NULL,
  `requested_by` int(11) NOT NULL,
  `assigned_to` int(11) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Mới',
  `requested_at` datetime NOT NULL DEFAULT current_timestamp(),
  `completed_at` datetime DEFAULT NULL,
  `preferred_time` time DEFAULT NULL,
  `notes` varchar(1000) DEFAULT NULL,
  `result_notes` varchar(1000) DEFAULT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `service_requests`
--

INSERT INTO `service_requests` (`id`, `request_code`, `booking_id`, `room_id`, `requested_by`, `assigned_to`, `status`, `requested_at`, `completed_at`, `preferred_time`, `notes`, `result_notes`) VALUES
(19, 'SR-20261206-F28EB3', 5, 1, 4, 8, 'Hoàn tất', '2026-12-06 12:45:24', '2026-12-06 19:05:45', '16:00:00', NULL, NULL),
(20, 'SR-20261206-F8188D', 5, 1, 4, 3, 'Hoàn tất', '2026-12-06 12:45:33', '2026-12-06 18:54:07', '16:00:00', NULL, NULL),
(21, 'SR-20261206-C31B19', 5, 1, 4, 7, 'Hoàn tất', '2026-12-06 12:45:38', '2026-12-06 19:05:03', '16:00:00', NULL, NULL),
(22, 'SR-20261206-A49DF7', 5, 1, 4, 6, 'Hoàn tất', '2026-12-06 12:45:45', '2026-12-06 19:04:20', '16:00:00', NULL, NULL),
(27, 'SR-20261206-82EF8D', 17, 19, 4, 6, 'Hoàn tất', '2026-12-06 16:52:00', '2026-12-06 19:04:18', '16:00:00', NULL, NULL),
(37, 'SR-20261206-691D00', 34, 3, 4, 6, 'Hoàn tất', '2026-12-06 19:02:39', '2026-12-06 19:04:17', '16:00:00', NULL, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `service_request_items`
--

CREATE TABLE `service_request_items` (
  `id` int(11) NOT NULL,
  `service_request_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL,
  `service_name` varchar(150) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(18,2) NOT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `service_request_items`
--

INSERT INTO `service_request_items` (`id`, `service_request_id`, `service_id`, `service_name`, `quantity`, `unit_price`) VALUES
(19, 19, 1, 'Dọn phòng', 1, 0.00),
(20, 20, 2, 'Giặt ủi', 1, 80000.00),
(21, 21, 3, 'Ăn uống tại phòng', 1, 0.00),
(22, 22, 4, 'Xe đưa đón', 1, 350000.00),
(27, 27, 1, 'Dọn phòng', 1, 0.00),
(37, 37, 1, 'Dọn phòng', 1, 0.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `staff_profiles`
--

CREATE TABLE `staff_profiles` (
  `user_id` int(11) NOT NULL,
  `employee_code` varchar(30) NOT NULL,
  `department` varchar(100) NOT NULL,
  `job_title` varchar(100) NOT NULL,
  `hired_on` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `staff_profiles`
--

INSERT INTO `staff_profiles` (`user_id`, `employee_code`, `department`, `job_title`, `hired_on`, `created_at`) VALUES
(2, 'NV001', 'Lễ tân', 'Lễ tân', '2024-01-15', '2026-12-06 09:53:54'),
(3, 'NV002', 'Buồng phòng', 'Nhân viên buồng phòng', '2024-02-01', '2026-12-06 09:53:54'),
(6, 'NV003', 'Dịch vụ', 'Nhân viên dịch vụ', '2026-12-06', '2026-12-06 15:44:50'),
(7, 'NV004', 'Dịch vụ', 'Nhân viên dịch vụ', '2026-12-06', '2026-12-06 15:44:51'),
(8, 'NV005', 'Dịch vụ', 'Nhân viên dịch vụ', '2026-12-06', '2026-12-06 15:44:51');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `stays`
--

CREATE TABLE `stays` (
  `id` int(11) NOT NULL,
  `booking_room_id` int(11) NOT NULL,
  `checked_in_at` datetime DEFAULT NULL,
  `checked_in_by` int(11) DEFAULT NULL,
  `checked_out_at` datetime DEFAULT NULL,
  `checked_out_by` int(11) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Chưa nhận phòng',
  `notes` varchar(1000) DEFAULT NULL
) ;

--
-- Đang đổ dữ liệu cho bảng `stays`
--

INSERT INTO `stays` (`id`, `booking_room_id`, `checked_in_at`, `checked_in_by`, `checked_out_at`, `checked_out_by`, `status`, `notes`) VALUES
(11, 4, '2026-12-06 15:11:21', 2, '2026-12-06 15:17:59', 2, 'Đã trả phòng', NULL),
(12, 3, '2026-12-06 15:11:24', 2, '2026-12-06 15:17:56', 2, 'Đã trả phòng', NULL),
(13, 5, '2026-12-06 15:11:26', 2, '2026-12-06 15:18:00', 2, 'Đã trả phòng', NULL),
(14, 8, '2026-12-06 15:16:48', 2, '2026-12-06 15:18:01', 2, 'Đã trả phòng', NULL),
(15, 15, '2026-12-06 15:37:35', 2, '2026-12-06 15:37:39', 2, 'Đã trả phòng', NULL),
(16, 17, '2026-12-06 16:09:00', 2, '2026-12-06 16:31:04', 2, 'Đã trả phòng', NULL),
(22, 19, '2026-12-06 17:44:54', 2, '2026-12-06 17:45:00', 2, 'Đã trả phòng', NULL),
(31, 36, '2026-12-06 19:02:18', 2, '2026-12-06 19:03:02', 2, 'Đã trả phòng', NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Hoạt động',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `role_id`, `full_name`, `email`, `phone`, `password_hash`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 'Quản trị HotelUP', 'admin@hotelup.vn', '0900000001', '$2y$12$Se3Sz8Ji5QqvwLZiFTrnVezM74tdHzv.t3pbi072h/6VPmz0zaCPK', 'Hoạt động', '2026-12-06 09:53:54', '2026-12-06 15:29:58'),
(2, 2, 'Nguyễn Minh Anh', 'le.tan@hotelup.vn', '0900000002', '$2y$12$1MuPrlsqApY1Ho/X7u7lMuURHtsgqOE1O44sDR2/qaNcxKqc6mCHm', 'Hoạt động', '2026-12-06 09:53:54', '2026-12-06 16:03:12'),
(3, 3, 'Trần Quốc Bảo', 'nhan.vien@hotelup.vn', '0900000003', '$2y$12$UcvCLqytUBC0.eQ879.oZOiFqi5JzWk/0coPNvHuQttQkkAGHb9Y2', 'Hoạt động', '2026-12-06 09:53:54', '2026-12-06 10:17:13'),
(4, 4, 'Lê Thu Hà', 'khach@hotelup.vn', '0900000004', '$2y$12$kb/ZLYsUU/2CDE3kAQ/zb.iyjXYGJc.5dp1GZi5SN2/a2Johx4ja6', 'Hoạt động', '2026-12-06 09:53:54', '2026-12-06 09:55:49'),
(5, 4, 'Nguyễn Qúy Vũ', 'ngquyvu@gmail.com', '0355671123', '$2y$12$Nzm/P0Ktum4EaL98EYeUIOEFvG1tT0P3.Sy.gHw5RTQIMCjMxWdtG', 'Hoạt động', '2026-12-06 13:18:35', '2026-12-06 13:18:35'),
(6, 3, 'Lê Minh Tuấn', 'nhan.vien02@hotelup.vn', NULL, '$2y$12$aiHeY9OemH.tpvEPb7ITcONOPnljKRaNVefoAxFJlxUEkLsGrXwMO', 'Hoạt động', '2026-12-06 15:44:50', '2026-12-06 15:44:50'),
(7, 3, 'Phạm Thu Trang', 'nhan.vien03@hotelup.vn', NULL, '$2y$12$y5m4twKrC5cWfkdne3Uwiuj2F/AgX.ZwhA.WwAvZ9VOfGpl7NX.2e', 'Hoạt động', '2026-12-06 15:44:51', '2026-12-06 15:44:51'),
(8, 3, 'Võ Hoàng Nam', 'nhan.vien04@hotelup.vn', NULL, '$2y$12$N.rPw6oyoFNHiTeaoBOf/.tq3lBTS3ibN6Z7erDxLrTzLMKnBdwaW', 'Hoạt động', '2026-12-06 15:44:51', '2026-12-06 15:44:51'),
(23, 5, 'Quản lý HotelUP', 'manager@hotelup.vn', NULL, '$2y$12$vkFUkXk3SQNCGtw.fswhNe1COAvk04QdZh5yDmM2rVBNtGP6mSVAW', 'Hoạt động', '2026-12-06 17:39:38', '2026-12-06 17:40:50');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_audit_logs_actor` (`actor_user_id`),
  ADD KEY `IX_audit_logs_entity` (`entity_type`,`entity_id`,`created_at`),
  ADD KEY `IX_audit_logs_created` (`created_at`,`id`),
  ADD KEY `IX_audit_logs_action_created` (`action`,`created_at`,`id`);

--
-- Chỉ mục cho bảng `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `booking_code` (`booking_code`),
  ADD KEY `FK_bookings_booked_by` (`booked_by_user_id`),
  ADD KEY `IX_bookings_guest_dates` (`guest_user_id`,`check_in_date`,`check_out_date`),
  ADD KEY `IX_bookings_status_dates` (`status`,`check_in_date`,`check_out_date`);

--
-- Chỉ mục cho bảng `booking_rooms`
--
ALTER TABLE `booking_rooms`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UQ_booking_rooms` (`booking_id`,`room_id`),
  ADD KEY `IX_booking_rooms_room` (`room_id`,`booking_id`);

--
-- Chỉ mục cho bảng `catalog_images`
--
ALTER TABLE `catalog_images`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UQ_catalog_image_room_position` (`room_type_id`,`position`),
  ADD UNIQUE KEY `UQ_catalog_image_service_position` (`service_id`,`position`);

--
-- Chỉ mục cho bảng `guest_profiles`
--
ALTER TABLE `guest_profiles`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `identity_number` (`identity_number`);

--
-- Chỉ mục cho bảng `housekeeping_tasks`
--
ALTER TABLE `housekeeping_tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_housekeeping_tasks_room` (`room_id`),
  ADD KEY `FK_housekeeping_tasks_staff` (`assigned_to`),
  ADD KEY `IX_housekeeping_tasks_queue` (`status`,`assigned_to`,`scheduled_at`);

--
-- Chỉ mục cho bảng `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoice_number` (`invoice_number`),
  ADD KEY `FK_invoices_booking` (`booking_id`),
  ADD KEY `FK_invoices_issuer` (`issued_by`),
  ADD KEY `IX_invoices_guest_status` (`guest_user_id`,`status`,`issued_at`),
  ADD KEY `IX_invoices_issued` (`issued_at`,`status`);

--
-- Chỉ mục cho bảng `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_invoice_items_invoice` (`invoice_id`);

--
-- Chỉ mục cho bảng `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `IX_notifications_user_unread` (`user_id`,`is_read`,`created_at`);

--
-- Chỉ mục cho bảng `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `payment_reference` (`payment_reference`),
  ADD KEY `FK_payments_receiver` (`received_by`),
  ADD KEY `IX_payments_invoice` (`invoice_id`,`paid_at`),
  ADD KEY `IX_payments_paid` (`paid_at`,`status`);

--
-- Chỉ mục cho bảng `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Chỉ mục cho bảng `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `room_number` (`room_number`),
  ADD KEY `FK_rooms_room_types` (`room_type_id`);

--
-- Chỉ mục cho bảng `room_status_history`
--
ALTER TABLE `room_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_room_status_history_room` (`room_id`),
  ADD KEY `FK_room_status_history_user` (`changed_by`);

--
-- Chỉ mục cho bảng `room_types`
--
ALTER TABLE `room_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Chỉ mục cho bảng `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Chỉ mục cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `request_code` (`request_code`),
  ADD KEY `FK_service_requests_booking` (`booking_id`),
  ADD KEY `FK_service_requests_room` (`room_id`),
  ADD KEY `FK_service_requests_requester` (`requested_by`),
  ADD KEY `FK_service_requests_assignee` (`assigned_to`),
  ADD KEY `IX_service_requests_queue` (`status`,`assigned_to`,`requested_at`);

--
-- Chỉ mục cho bảng `service_request_items`
--
ALTER TABLE `service_request_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_service_request_items_request` (`service_request_id`),
  ADD KEY `FK_service_request_items_service` (`service_id`);

--
-- Chỉ mục cho bảng `staff_profiles`
--
ALTER TABLE `staff_profiles`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `employee_code` (`employee_code`);

--
-- Chỉ mục cho bảng `stays`
--
ALTER TABLE `stays`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `booking_room_id` (`booking_room_id`),
  ADD KEY `FK_stays_checked_in_by` (`checked_in_by`),
  ADD KEY `FK_stays_checked_out_by` (`checked_out_by`),
  ADD KEY `IX_stays_status` (`status`,`checked_in_at`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `FK_users_roles` (`role_id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=591;

--
-- AUTO_INCREMENT cho bảng `bookings`
--
ALTER TABLE `bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `booking_rooms`
--
ALTER TABLE `booking_rooms`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `catalog_images`
--
ALTER TABLE `catalog_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `housekeeping_tasks`
--
ALTER TABLE `housekeeping_tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `rooms`
--
ALTER TABLE `rooms`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `room_status_history`
--
ALTER TABLE `room_status_history`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `room_types`
--
ALTER TABLE `room_types`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `service_request_items`
--
ALTER TABLE `service_request_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `stays`
--
ALTER TABLE `stays`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD CONSTRAINT `FK_audit_logs_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `bookings`
--
ALTER TABLE `bookings`
  ADD CONSTRAINT `FK_bookings_booked_by` FOREIGN KEY (`booked_by_user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK_bookings_guest` FOREIGN KEY (`guest_user_id`) REFERENCES `guest_profiles` (`user_id`);

--
-- Ràng buộc cho bảng `booking_rooms`
--
ALTER TABLE `booking_rooms`
  ADD CONSTRAINT `FK_booking_rooms_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  ADD CONSTRAINT `FK_booking_rooms_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`);

--
-- Ràng buộc cho bảng `catalog_images`
--
ALTER TABLE `catalog_images`
  ADD CONSTRAINT `FK_catalog_image_room_type` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_catalog_image_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE;

--
-- Ràng buộc cho bảng `guest_profiles`
--
ALTER TABLE `guest_profiles`
  ADD CONSTRAINT `FK_guest_profiles_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `housekeeping_tasks`
--
ALTER TABLE `housekeeping_tasks`
  ADD CONSTRAINT `FK_housekeeping_tasks_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
  ADD CONSTRAINT `FK_housekeeping_tasks_staff` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `FK_invoices_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  ADD CONSTRAINT `FK_invoices_guest` FOREIGN KEY (`guest_user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK_invoices_issuer` FOREIGN KEY (`issued_by`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `FK_invoice_items_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`);

--
-- Ràng buộc cho bảng `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `FK_notifications_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `FK_payments_invoice` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`),
  ADD CONSTRAINT `FK_payments_receiver` FOREIGN KEY (`received_by`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `rooms`
--
ALTER TABLE `rooms`
  ADD CONSTRAINT `FK_rooms_room_types` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`id`);

--
-- Ràng buộc cho bảng `room_status_history`
--
ALTER TABLE `room_status_history`
  ADD CONSTRAINT `FK_room_status_history_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
  ADD CONSTRAINT `FK_room_status_history_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `service_requests`
--
ALTER TABLE `service_requests`
  ADD CONSTRAINT `FK_service_requests_assignee` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK_service_requests_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`),
  ADD CONSTRAINT `FK_service_requests_requester` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK_service_requests_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`);

--
-- Ràng buộc cho bảng `service_request_items`
--
ALTER TABLE `service_request_items`
  ADD CONSTRAINT `FK_service_request_items_request` FOREIGN KEY (`service_request_id`) REFERENCES `service_requests` (`id`),
  ADD CONSTRAINT `FK_service_request_items_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`);

--
-- Ràng buộc cho bảng `staff_profiles`
--
ALTER TABLE `staff_profiles`
  ADD CONSTRAINT `FK_staff_profiles_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `stays`
--
ALTER TABLE `stays`
  ADD CONSTRAINT `FK_stays_booking_rooms` FOREIGN KEY (`booking_room_id`) REFERENCES `booking_rooms` (`id`),
  ADD CONSTRAINT `FK_stays_checked_in_by` FOREIGN KEY (`checked_in_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `FK_stays_checked_out_by` FOREIGN KEY (`checked_out_by`) REFERENCES `users` (`id`);

--
-- Ràng buộc cho bảng `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `FK_users_roles` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
