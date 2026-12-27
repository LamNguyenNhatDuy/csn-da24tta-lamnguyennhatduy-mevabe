-- ============================================================================
-- CƠ SỞ DỮ LIỆU HỆ THỐNG CHĂM SÓC & MUA SẮM MẸ VÀ BÉ (TRÀ VINH)
-- Tên CSDL   : mevabe_db
-- Tương thích: MySQL 8.x / MariaDB 10.x (XAMPP / phpMyAdmin)
-- Quy ước    : Tên bảng tiếng Việt không dấu, gắn tiền tố số thứ tự theo khu
--              (01_, 02_, 03_, 04_, 05_) để phpMyAdmin tự gom nhóm thẳng hàng.
--
-- CẤU TRÚC 5 KHU NGHIỆP VỤ (16 BẢNG + 3 VIEW XEM NHANH):
--   KHU 01 - TÀI KHOẢN & PHÂN QUYỀN  : 01_phan_quyen, 01_tai_khoan,
--                                      01_khach_hang, 01_nhan_vien
--   KHU 02 - DANH MỤC, SP & DỊCH VỤ  : 02_danh_muc, 02_dich_vu, 02_san_pham
--   KHU 03 - ĐƠN HÀNG & ĐĂNG KÝ DV   : 03_don_hang, 03_chi_tiet_don_hang,
--                                      03_dang_ky_dich_vu
--   KHU 04 - LỊCH CA TRỰC NHÂN VIÊN  : 04_khung_ca_truc, 04_lich_ca_truc
--   KHU 05 - TIỆN ÍCH & THÔNG TIN CS : 05_thong_tin_co_so, 05_ma_uu_dai,
--                                      05_gio_hang, 05_cau_hinh_he_thong
--   VIEW HỖ TRỢ XEM NHANH            : 99_view_don_hang_tong_hop,
--                                      99_view_lich_hen_dich_vu,
--                                      99_view_lich_ca_truc_tuan
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `mevabe_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mevabe_db`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- DỌN DẸP VIEW, TRIGGER, PROCEDURE & CÁC BẢNG CŨ ĐỂ CÀI MỚI SẠCH SẼ
-- ----------------------------------------------------------------------------
DROP VIEW IF EXISTS `99_view_don_hang_tong_hop`;
DROP VIEW IF EXISTS `99_view_lich_hen_dich_vu`;
DROP VIEW IF EXISTS `99_view_lich_ca_truc_tuan`;
DROP VIEW IF EXISTS `v_donhang_chitiet`;
DROP VIEW IF EXISTS `v_lichhen_dichvu`;

DROP TRIGGER IF EXISTS `trg_01_tai_khoan_sau_them`;
DROP TRIGGER IF EXISTS `trg_nguoidung_sau_them`;
DROP PROCEDURE IF EXISTS `sp_chucoso_tao_nhanvien`;

-- Xóa các bảng cấu trúc cũ không có tiền tố (nếu còn tồn tại trong mevabe_db)
DROP TABLE IF EXISTS `product_order_items`;
DROP TABLE IF EXISTS `product_orders`;
DROP TABLE IF EXISTS `service_bookings`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `shifts`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `services`;
DROP TABLE IF EXISTS `customers`;
DROP TABLE IF EXISTS `staff`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `app_meta`;
DROP TABLE IF EXISTS `chitietdonhang`;
DROP TABLE IF EXISTS `donhang`;
DROP TABLE IF EXISTS `dangkydichvu`;
DROP TABLE IF EXISTS `giohang`;
DROP TABLE IF EXISTS `catruc`;
DROP TABLE IF EXISTS `mauudai`;
DROP TABLE IF EXISTS `sanpham`;
DROP TABLE IF EXISTS `dichvu`;
DROP TABLE IF EXISTS `khachhang`;
DROP TABLE IF EXISTS `nhanvien`;
DROP TABLE IF EXISTS `nguoidung`;
DROP TABLE IF EXISTS `phanquyen`;
DROP TABLE IF EXISTS `cauhinh`;

-- Xóa các bảng phân khu 01..05 (khi nạp lại file SQL)
DROP TABLE IF EXISTS `05_cau_hinh_he_thong`;
DROP TABLE IF EXISTS `05_gio_hang`;
DROP TABLE IF EXISTS `05_ma_uu_dai`;
DROP TABLE IF EXISTS `05_thong_tin_co_so`;
DROP TABLE IF EXISTS `04_lich_ca_truc`;
DROP TABLE IF EXISTS `04_khung_ca_truc`;
DROP TABLE IF EXISTS `03_dang_ky_dich_vu`;
DROP TABLE IF EXISTS `03_chi_tiet_don_hang`;
DROP TABLE IF EXISTS `03_don_hang`;
DROP TABLE IF EXISTS `02_san_pham`;
DROP TABLE IF EXISTS `02_dich_vu`;
DROP TABLE IF EXISTS `02_danh_muc`;
DROP TABLE IF EXISTS `01_nhan_vien`;
DROP TABLE IF EXISTS `01_khach_hang`;
DROP TABLE IF EXISTS `01_tai_khoan`;
DROP TABLE IF EXISTS `01_phan_quyen`;

-- ============================================================================
-- === KHU 01: TÀI KHOẢN & PHÂN QUYỀN (3 VAI TRÒ: KHÁCH HÀNG, NHÂN VIÊN, CHỦ CƠ SỞ) ===
-- ============================================================================

CREATE TABLE `01_phan_quyen` (
  `ma_quyen` VARCHAR(30) NOT NULL COMMENT 'Mã vai trò: khachhang, nhanvien, chucoso',
  `ten_quyen` VARCHAR(100) NOT NULL COMMENT 'Tên hiển thị vai trò',
  `mo_ta` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Mô tả quyền hạn sử dụng trên web',
  PRIMARY KEY (`ma_quyen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 01] Danh mục 3 nhóm phân quyền hệ thống';

CREATE TABLE `01_tai_khoan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính tài khoản',
  `ho_ten` VARCHAR(150) NOT NULL COMMENT 'Họ và tên người dùng',
  `ten_dang_nhap` VARCHAR(150) NOT NULL COMMENT 'Email, số điện thoại hoặc tên đăng nhập (vd: admin)',
  `mat_khau` VARCHAR(255) NOT NULL COMMENT 'Mật khẩu đăng nhập (học tập lưu thuần, triển khai thực tế cần mã hóa hash)',
  `vai_tro` VARCHAR(30) NOT NULL DEFAULT 'khachhang' COMMENT 'Phân quyền: khachhang, nhanvien, chucoso',
  `nguoi_tao_id` INT UNSIGNED NULL COMMENT 'ID Chủ cơ sở tạo tài khoản nhân viên (NULL nếu tự đăng ký)',
  `trang_thai` ENUM('hoatdong', 'tamkhoa') NOT NULL DEFAULT 'hoatdong' COMMENT 'Trạng thái hoạt động tài khoản',
  `ngay_tao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm tạo tài khoản',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_taikhoan_tendangnhap` (`ten_dang_nhap`),
  KEY `idx_01_taikhoan_vaitro` (`vai_tro`),
  KEY `idx_01_taikhoan_nguoitao` (`nguoi_tao_id`),
  CONSTRAINT `fk_01_taikhoan_phanquyen` FOREIGN KEY (`vai_tro`) REFERENCES `01_phan_quyen` (`ma_quyen`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_01_taikhoan_nguoitao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 01] Tài khoản đăng nhập dùng chung cho cả 3 phân quyền';

CREATE TABLE `01_khach_hang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính hồ sơ khách hàng',
  `tai_khoan_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_tai_khoan',
  `email` VARCHAR(150) NOT NULL COMMENT 'Email / tài khoản khách hàng',
  `ho_ten` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ và tên khách hàng',
  `so_dien_thoai` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại liên hệ',
  `ngay_sinh` VARCHAR(20) NOT NULL DEFAULT '' COMMENT 'Ngày sinh (YYYY-MM-DD)',
  `dia_chi` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ giao hàng và chăm sóc tại nhà',
  `anh_dai_dien` LONGTEXT NULL COMMENT 'Ảnh đại diện khách hàng (URL hoặc Base64)',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật hồ sơ gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_khachhang_email` (`email`),
  UNIQUE KEY `uq_01_khachhang_taikhoan` (`tai_khoan_id`),
  CONSTRAINT `fk_01_khachhang_taikhoan` FOREIGN KEY (`tai_khoan_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 01] Hồ sơ thông tin cá nhân Khách hàng';

CREATE TABLE `01_nhan_vien` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính hồ sơ nhân viên',
  `tai_khoan_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_tai_khoan',
  `email` VARCHAR(150) NOT NULL COMMENT 'Email công việc của nhân viên',
  `ho_ten` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ và tên nhân viên / điều dưỡng viên',
  `so_dien_thoai` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại liên hệ',
  `chuyen_mon` VARCHAR(150) NOT NULL DEFAULT 'Chăm sóc Mẹ & Bé' COMMENT 'Chức vụ / chuyên môn phụ trách',
  `khu_vuc` VARCHAR(200) NOT NULL DEFAULT 'Đường D5, Hòa Thuận, Trà Vinh' COMMENT 'Khu vực làm việc phụ trách',
  `anh_dai_dien` LONGTEXT NULL COMMENT 'Ảnh đại diện nhân viên (URL hoặc Base64)',
  `ngay_tao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày tiếp nhận nhân sự',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật hồ sơ gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_nhanvien_email` (`email`),
  UNIQUE KEY `uq_01_nhanvien_taikhoan` (`tai_khoan_id`),
  CONSTRAINT `fk_01_nhanvien_taikhoan` FOREIGN KEY (`tai_khoan_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 01] Danh sách hồ sơ Nhân viên và Điều dưỡng viên';

-- ============================================================================
-- === KHU 02: DANH MỤC, SẢN PHẨM & DỊCH VỤ ===
-- ============================================================================

CREATE TABLE `02_danh_muc` (
  `ma_danh_muc` VARCHAR(64) NOT NULL COMMENT 'Mã danh mục (vd: dm-dv-be, dm-sp-sua)',
  `ten_danh_muc` VARCHAR(120) NOT NULL COMMENT 'Tên hiển thị trên Sidebar Trang chủ & Khách hàng',
  `loai` ENUM('dichvu', 'sanpham') NOT NULL COMMENT 'Phân loại: dichvu (Dịch vụ) hoặc sanpham (Sản phẩm)',
  `mo_ta` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Mô tả ngắn về nhóm danh mục',
  `thu_tu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị trên giao diện',
  PRIMARY KEY (`ma_danh_muc`),
  UNIQUE KEY `uq_02_danhmuc_loai_ten` (`loai`, `ten_danh_muc`),
  KEY `idx_02_danhmuc_loai_thutu` (`loai`, `thu_tu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 02] Danh mục nhóm Dịch vụ (3 nhóm) và Sản phẩm (5 nhóm)';

CREATE TABLE `02_dich_vu` (
  `id` VARCHAR(64) NOT NULL COMMENT 'Mã định danh dịch vụ (vd: tam-be, me-sau-sinh, thong-sua)',
  `ma_danh_muc` VARCHAR(64) NULL COMMENT 'Liên kết bảng 02_danh_muc',
  `ten_dich_vu` VARCHAR(255) NOT NULL COMMENT 'Tên gói dịch vụ',
  `danh_muc` VARCHAR(100) NOT NULL COMMENT 'Tên nhóm dịch vụ hiển thị nhanh',
  `doi_tuong` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Đối tượng: Bé sơ sinh, Mẹ bầu, Mẹ sau sinh, Trẻ nhỏ',
  `dia_diem` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Hình thức: Tại nhà hoặc Tại cơ sở',
  `thoi_luong` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Thời lượng mỗi buổi chăm sóc',
  `gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá ưu đãi hiện tại (VNĐ)',
  `gia_goc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá niêm yết gốc (VNĐ)',
  `giam_gia` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Phần trăm giảm giá (%)',
  `danh_gia` DECIMAL(3,1) NOT NULL DEFAULT 5.0 COMMENT 'Điểm đánh giá trung bình (thang 5.0)',
  `nhan_thong_so` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn thông số nổi bật trên thẻ',
  `nhan_giam_gia` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn khuyến mãi trên thẻ',
  `loai_hinh_ve` VARCHAR(50) NOT NULL DEFAULT 'baby-bath' COMMENT 'Loại minh họa dự phòng nếu thiếu ảnh',
  `mau_nen` VARCHAR(30) NOT NULL DEFAULT '#fff1f6' COMMENT 'Màu nền minh họa',
  `mau_nhan` VARCHAR(30) NOT NULL DEFAULT '#ec5b8e' COMMENT 'Màu nhấn minh họa',
  `mo_ta_ngan` TEXT NULL COMMENT 'Mô tả ngắn trên thẻ dịch vụ',
  `mo_ta` TEXT NULL COMMENT 'Mô tả chi tiết gói dịch vụ',
  `quyen_loi` LONGTEXT NULL COMMENT 'Danh sách quyền lợi gói dịch vụ dạng JSON array',
  `hinh_anh` LONGTEXT NULL COMMENT 'Đường dẫn ảnh dịch vụ (assets/services/*.jpg)',
  `thu_tu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị trên web',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  KEY `idx_02_dichvu_madanhmuc` (`ma_danh_muc`),
  KEY `idx_02_dichvu_danhmuc` (`danh_muc`),
  KEY `idx_02_dichvu_thutu` (`thu_tu`),
  CONSTRAINT `fk_02_dichvu_danhmuc` FOREIGN KEY (`ma_danh_muc`) REFERENCES `02_danh_muc` (`ma_danh_muc`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 02] Danh mục 9 gói Dịch vụ chăm sóc Mẹ và Bé';

CREATE TABLE `02_san_pham` (
  `id` VARCHAR(64) NOT NULL COMMENT 'Khóa chính sản phẩm (001..012)',
  `ma_san_pham` VARCHAR(32) NOT NULL COMMENT 'Mã sản phẩm chuẩn 3 chữ số (001..012)',
  `ma_danh_muc` VARCHAR(64) NULL COMMENT 'Liên kết bảng 02_danh_muc',
  `ten_san_pham` VARCHAR(255) NOT NULL COMMENT 'Tên đầy đủ sản phẩm',
  `danh_muc` VARCHAR(120) NOT NULL COMMENT 'Tên danh mục hiển thị nhanh',
  `do_tuoi` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Độ tuổi / giai đoạn sử dụng',
  `phan_loai` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Quy cách đóng gói (Hộp / Combo / Dụng cụ...)',
  `van_chuyen` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Hình thức giao hàng (Siêu tốc 1H / Trong ngày)',
  `mien_phi_ship` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Miễn phí vận chuyển (1 = Có, 0 = Không)',
  `danh_gia` DECIMAL(3,1) NOT NULL DEFAULT 4.8 COMMENT 'Điểm đánh giá trung bình',
  `gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá bán hiện tại (VNĐ)',
  `gia_goc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá gốc trước khuyến mãi (VNĐ)',
  `giam_gia` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Phần trăm giảm giá (%)',
  `nhan_thong_so` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn thông số kỹ thuật / quy cách',
  `nhan_giam_gia` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn khuyến mãi nổi bật',
  `qua_tang` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Quà tặng kèm đơn hàng (nếu có)',
  `loai_hinh_ve` VARCHAR(50) NOT NULL DEFAULT 'milk-can' COMMENT 'Loại minh họa dự phòng',
  `mau_nen` VARCHAR(30) NOT NULL DEFAULT '#fff1f6' COMMENT 'Màu nền thẻ minh họa',
  `mau_nhan` VARCHAR(30) NOT NULL DEFAULT '#ec5b8e' COMMENT 'Màu nhấn thẻ minh họa',
  `mo_ta` TEXT NULL COMMENT 'Mô tả chi tiết công dụng sản phẩm',
  `hinh_anh` LONGTEXT NULL COMMENT 'Đường dẫn ảnh sản phẩm (assets/products/sp-*.jpg)',
  `thu_tu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị trên web',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_02_sanpham_ma` (`ma_san_pham`),
  KEY `idx_02_sanpham_madanhmuc` (`ma_danh_muc`),
  KEY `idx_02_sanpham_danhmuc` (`danh_muc`),
  KEY `idx_02_sanpham_thutu` (`thu_tu`),
  CONSTRAINT `fk_02_sanpham_danhmuc` FOREIGN KEY (`ma_danh_muc`) REFERENCES `02_danh_muc` (`ma_danh_muc`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 02] Danh mục 12 Sản phẩm Mẹ và Bé chính hãng';

-- ============================================================================
-- === KHU 05 (TẠO TRƯỚC BẢNG MÃ ƯU ĐÃI ĐỂ KHU 03 THAM CHIẾU KHÓA NGOẠI) ===
-- === KHU 05: TIỆN ÍCH, ƯU ĐÃI, GIỎ HÀNG & THÔNG TIN CƠ SỞ ===
-- ============================================================================

CREATE TABLE `05_thong_tin_co_so` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính cơ sở',
  `ten_co_so` VARCHAR(200) NOT NULL COMMENT 'Tên cơ sở / chi nhánh hiển thị ở trang Chủ cơ sở',
  `dia_chi` VARCHAR(255) NOT NULL COMMENT 'Địa chỉ hoạt động của cơ sở',
  `hotline` VARCHAR(30) NOT NULL COMMENT 'Số điện thoại hotline hỗ trợ khách hàng',
  `gio_lam_viec` VARCHAR(100) NOT NULL DEFAULT '08:00 - 20:00 (Thứ 2 - CN)' COMMENT 'Khung giờ mở cửa',
  `chu_co_so` VARCHAR(150) NOT NULL DEFAULT 'Chủ Cơ Sở' COMMENT 'Tên người đại diện / quản trị cơ sở',
  `tai_khoan_quan_tri` VARCHAR(150) NOT NULL DEFAULT 'admin' COMMENT 'Tài khoản quản trị cơ sở',
  `trang_thai` VARCHAR(60) NOT NULL DEFAULT 'Đang hoạt động' COMMENT 'Tình trạng hoạt động cơ sở',
  `ngan_hang_vietqr` VARCHAR(80) NOT NULL DEFAULT 'Agribank' COMMENT 'Ngân hàng nhận chuyển khoản VietQR',
  `chu_tai_khoan_vietqr` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên chủ tài khoản nhận chuyển khoản',
  `so_tai_khoan_vietqr` VARCHAR(50) NOT NULL DEFAULT '' COMMENT 'Số tài khoản ngân hàng VietQR',
  `anh_vietqr` VARCHAR(255) NOT NULL DEFAULT 'assets/payment/vietqr-agribank.png' COMMENT 'Đường dẫn ảnh mã QR thanh toán',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật cuối',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 05] Thông tin cơ sở, giờ làm việc và tài khoản thanh toán VietQR';

CREATE TABLE `05_ma_uu_dai` (
  `ma_uu_dai` VARCHAR(40) NOT NULL COMMENT 'Mã voucher áp dụng khi thanh toán (vd: MEVABE20K)',
  `mo_ta` VARCHAR(255) NOT NULL COMMENT 'Mô tả điều kiện và mức giảm',
  `kieu_giam` ENUM('tiencodinh', 'phantram') NOT NULL DEFAULT 'tiencodinh' COMMENT 'Giảm tiền trực tiếp hoặc theo %',
  `gia_tri` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền giảm (VNĐ) hoặc phần trăm giảm (%)',
  `giam_toi_da` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Mức giảm tối đa (VNĐ, 0 = không giới hạn)',
  `don_toi_thieu` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá trị đơn hàng tối thiểu để áp dụng (VNĐ)',
  `dang_hoat_dong` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = Đang áp dụng, 0 = Ngừng áp dụng',
  PRIMARY KEY (`ma_uu_dai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 05] Danh sách mã ưu đãi / voucher hội viên';

CREATE TABLE `05_gio_hang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính dòng giỏ hàng',
  `khach_hang_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_khach_hang (nếu có)',
  `email_khach_hang` VARCHAR(150) NOT NULL COMMENT 'Email khách hàng sở hữu giỏ hàng',
  `san_pham_id` VARCHAR(64) NOT NULL COMMENT 'Liên kết bảng 02_san_pham',
  `ten_san_pham` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên sản phẩm tại thời điểm thêm vào giỏ',
  `don_gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Đơn giá sản phẩm (VNĐ)',
  `so_luong` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Số lượng đặt mua',
  `hinh_anh` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Đường dẫn ảnh sản phẩm',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật cuối',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_05_giohang_khach_sp` (`email_khach_hang`, `san_pham_id`),
  KEY `idx_05_giohang_khachhang` (`khach_hang_id`),
  KEY `idx_05_giohang_sanpham` (`san_pham_id`),
  CONSTRAINT `fk_05_giohang_khachhang` FOREIGN KEY (`khach_hang_id`) REFERENCES `01_khach_hang` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_05_giohang_sanpham` FOREIGN KEY (`san_pham_id`) REFERENCES `02_san_pham` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 05] Giỏ hàng mua sắm theo tài khoản khách hàng';

CREATE TABLE `05_cau_hinh_he_thong` (
  `khoa` VARCHAR(80) NOT NULL COMMENT 'Tên khóa cấu hình hệ thống',
  `gia_tri` LONGTEXT NULL COMMENT 'Giá trị cấu hình',
  `mo_ta` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Giải thích ý nghĩa cấu hình',
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`khoa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 05] Thông số cấu hình phiên bản và vận hành hệ thống';

-- ============================================================================
-- === KHU 03: ĐƠN HÀNG & ĐĂNG KÝ DỊCH VỤ ===
-- ============================================================================

CREATE TABLE `03_don_hang` (
  `ma_don` VARCHAR(80) NOT NULL COMMENT 'Mã đơn hàng (vd: DH590080)',
  `ngay_dat` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày đặt đơn hiển thị',
  `thoi_gian_dat` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm đặt chuẩn ISO',
  `khach_hang_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_khach_hang (nếu có)',
  `email_khach_hang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email tài khoản khách đặt đơn',
  `ten_khach_hang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên người nhận hàng',
  `sdt_khach_hang` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại nhận hàng',
  `dia_chi_giao` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ giao hàng',
  `trang_thai` ENUM('choxacnhan', 'daxacnhan', 'dathuhoi') NOT NULL DEFAULT 'choxacnhan' COMMENT 'Trạng thái duyệt bởi nhân viên',
  `nguoi_xac_nhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên nhân viên xác nhận đơn',
  `email_xac_nhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên xác nhận',
  `sdt_xac_nhan` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT nhân viên xác nhận',
  `thoi_gian_xac_nhan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm xác nhận đơn',
  `nguoi_thu_hoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên người thu hồi / hủy đơn',
  `email_thu_hoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email người thu hồi',
  `sdt_thu_hoi` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT người thu hồi',
  `thoi_gian_thu_hoi` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm thu hồi đơn',
  `loi_nhan_thu_hoi` TEXT NULL COMMENT 'Lý do và lời nhắn gửi khách khi thu hồi',
  `khach_da_xem_thu_hoi` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = Khách đã xem thông báo thu hồi, 0 = Chưa xem',
  `trang_thai_thanh_toan` ENUM('', 'chuathanhtoan', 'dathanhtoan') NOT NULL DEFAULT '' COMMENT 'Trạng thái thanh toán sau khi xác nhận',
  `hinh_thuc_thanh_toan` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Hình thức: Tiền mặt hoặc Chuyển khoản VietQR',
  `thoi_gian_thanh_toan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm hoàn tất thanh toán',
  `ma_giam_gia` VARCHAR(40) NULL COMMENT 'Mã ưu đãi đã áp dụng (liên kết 05_ma_uu_dai)',
  `tien_giam` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền được giảm từ mã ưu đãi (VNĐ)',
  `tam_tinh` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tổng tiền hàng trước khi trừ ưu đãi (VNĐ)',
  `tong_tien` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tổng thanh toán cuối cùng (VNĐ)',
  `thu_tu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  PRIMARY KEY (`ma_don`),
  KEY `idx_03_donhang_khachhang` (`khach_hang_id`),
  KEY `idx_03_donhang_emailkhach` (`email_khach_hang`),
  KEY `idx_03_donhang_trangthai` (`trang_thai`),
  KEY `idx_03_donhang_magiamgia` (`ma_giam_gia`),
  CONSTRAINT `fk_03_donhang_khachhang` FOREIGN KEY (`khach_hang_id`) REFERENCES `01_khach_hang` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_03_donhang_mauudai` FOREIGN KEY (`ma_giam_gia`) REFERENCES `05_ma_uu_dai` (`ma_uu_dai`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 03] Đơn đặt mua sản phẩm của khách hàng';

CREATE TABLE `03_chi_tiet_don_hang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính dòng chi tiết đơn hàng',
  `ma_don` VARCHAR(80) NOT NULL COMMENT 'Liên kết bảng 03_don_hang',
  `san_pham_id` VARCHAR(64) NULL COMMENT 'Liên kết bảng 02_san_pham',
  `ma_san_pham` VARCHAR(32) NOT NULL DEFAULT '' COMMENT 'Mã SP 3 chữ số (vd: 001, 002)',
  `ten_san_pham` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên sản phẩm tại thời điểm đặt mua',
  `don_gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Đơn giá lúc mua (VNĐ)',
  `so_luong` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Số lượng mua',
  `thanh_tien` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Thành tiền = don_gia * so_luong (VNĐ)',
  PRIMARY KEY (`id`),
  KEY `idx_03_ctdh_madon` (`ma_don`),
  KEY `idx_03_ctdh_sanpham` (`san_pham_id`),
  CONSTRAINT `fk_03_ctdh_donhang` FOREIGN KEY (`ma_don`) REFERENCES `03_don_hang` (`ma_don`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_03_ctdh_sanpham` FOREIGN KEY (`san_pham_id`) REFERENCES `02_san_pham` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 03] Chi tiết từng sản phẩm thuộc mỗi đơn hàng';

CREATE TABLE `03_dang_ky_dich_vu` (
  `id` VARCHAR(80) NOT NULL COMMENT 'Mã phiếu đăng ký dịch vụ',
  `dich_vu_id` VARCHAR(64) NULL COMMENT 'Liên kết bảng 02_dich_vu',
  `ten_dich_vu` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên gói dịch vụ khách đặt',
  `ngay_dat` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày tạo phiếu đăng ký',
  `ngay_hen` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày hẹn chăm sóc dự kiến',
  `khung_gio` VARCHAR(50) NOT NULL DEFAULT '' COMMENT 'Khung giờ hẹn chăm sóc',
  `thoi_gian_dat` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm đặt chuẩn ISO',
  `khach_hang_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_khach_hang (nếu có)',
  `email_khach_hang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email khách hàng đặt lịch',
  `ten_khach_hang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên khách hàng',
  `sdt_khach_hang` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại khách hàng',
  `dia_chi` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ thực hiện dịch vụ',
  `trang_thai` ENUM('choxacnhan', 'daxacnhan', 'dathuhoi') NOT NULL DEFAULT 'choxacnhan' COMMENT 'Trạng thái duyệt bởi nhân viên',
  `nguoi_xac_nhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên nhân viên xác nhận lịch',
  `email_xac_nhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên xác nhận',
  `sdt_xac_nhan` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT nhân viên xác nhận',
  `thoi_gian_xac_nhan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm xác nhận lịch',
  `nguoi_thu_hoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên người thu hồi / hủy lịch',
  `email_thu_hoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email người thu hồi',
  `sdt_thu_hoi` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT người thu hồi',
  `thoi_gian_thu_hoi` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm thu hồi',
  `loi_nhan_thu_hoi` TEXT NULL COMMENT 'Lý do và lời nhắn gửi khách khi thu hồi',
  `khach_da_xem_thu_hoi` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = Khách đã xem thông báo thu hồi, 0 = Chưa xem',
  `trang_thai_thanh_toan` ENUM('', 'chuathanhtoan', 'dathanhtoan') NOT NULL DEFAULT '' COMMENT 'Trạng thái thanh toán sau xác nhận',
  `hinh_thuc_thanh_toan` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Hình thức: Tiền mặt hoặc Chuyển khoản VietQR',
  `thoi_gian_thanh_toan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm hoàn tất thanh toán',
  `ma_giam_gia` VARCHAR(40) NULL COMMENT 'Mã ưu đãi áp dụng (liên kết 05_ma_uu_dai)',
  `tien_giam` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền giảm theo mã ưu đãi (VNĐ)',
  `gia_goc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá niêm yết gốc gói dịch vụ (VNĐ)',
  `gia_thanh_toan` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền thanh toán thực tế (VNĐ)',
  `thu_tu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  PRIMARY KEY (`id`),
  KEY `idx_03_dkdv_dichvu` (`dich_vu_id`),
  KEY `idx_03_dkdv_khachhang` (`khach_hang_id`),
  KEY `idx_03_dkdv_emailkhach` (`email_khach_hang`),
  KEY `idx_03_dkdv_trangthai` (`trang_thai`),
  KEY `idx_03_dkdv_magiamgia` (`ma_giam_gia`),
  CONSTRAINT `fk_03_dkdv_dichvu` FOREIGN KEY (`dich_vu_id`) REFERENCES `02_dich_vu` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_03_dkdv_khachhang` FOREIGN KEY (`khach_hang_id`) REFERENCES `01_khach_hang` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT `fk_03_dkdv_mauudai` FOREIGN KEY (`ma_giam_gia`) REFERENCES `05_ma_uu_dai` (`ma_uu_dai`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 03] Phiếu đăng ký lịch chăm sóc dịch vụ Mẹ và Bé';

-- ============================================================================
-- === KHU 04: LỊCH CA TRỰC NHÂN VIÊN ===
-- ============================================================================

CREATE TABLE `04_khung_ca_truc` (
  `ma_ca` ENUM('sang', 'chieu', 'toi') NOT NULL COMMENT 'Mã khung ca: sang, chieu, toi',
  `ten_ca` VARCHAR(50) NOT NULL COMMENT 'Tên khung ca: Ca Sáng, Ca Chiều, Ca Tối',
  `gio_bat_dau` VARCHAR(10) NOT NULL COMMENT 'Giờ bắt đầu (HH:MM)',
  `gio_ket_thuc` VARCHAR(10) NOT NULL COMMENT 'Giờ kết thúc (HH:MM)',
  `khung_gio_hien_thi` VARCHAR(60) NOT NULL COMMENT 'Chuỗi hiển thị đầy đủ trên thời khóa biểu',
  `so_gio` DECIMAL(3,1) NOT NULL DEFAULT 4.0 COMMENT 'Số giờ tính công mỗi ca trực',
  PRIMARY KEY (`ma_ca`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 04] Định nghĩa 3 khung ca trực chuẩn của cơ sở';

CREATE TABLE `04_lich_ca_truc` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính ca trực',
  `ma_ban_ghi` VARCHAR(80) NOT NULL COMMENT 'Mã định danh bản ghi đồng bộ với giao diện web',
  `ngay_truc` DATE NOT NULL COMMENT 'Ngày trực (YYYY-MM-DD)',
  `tuan_dau_tuan` DATE NOT NULL COMMENT 'Ngày Thứ Hai đầu tuần của ca trực (YYYY-MM-DD)',
  `thu` VARCHAR(20) NOT NULL COMMENT 'Thứ trong tuần (Thứ Hai .. Chủ Nhật)',
  `ma_ca` ENUM('sang', 'chieu', 'toi') NOT NULL COMMENT 'Mã khung ca (liên kết 04_khung_ca_truc)',
  `gio_truc` VARCHAR(60) NOT NULL DEFAULT '' COMMENT 'Khung giờ hiển thị (vd: Ca Sáng (08:00 - 12:00))',
  `so_gio` DECIMAL(3,1) NOT NULL DEFAULT 4.0 COMMENT 'Số giờ làm việc của ca này',
  `nhan_vien_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng 01_nhan_vien',
  `ho_ten_nhan_vien` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên nhân viên trực (lưu kèm để đọc hiểu ngay trong phpMyAdmin)',
  `sdt_nhan_vien` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại nhân viên trực',
  `email_nhan_vien` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên trực',
  `ngay_tao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm đăng ký / phân công ca trực',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_04_lich_mabanghi` (`ma_ban_ghi`),
  UNIQUE KEY `uq_04_lich_ngay_maca` (`ngay_truc`, `ma_ca`),
  KEY `idx_04_lich_tuandautuan` (`tuan_dau_tuan`),
  KEY `idx_04_lich_nhanvien` (`nhan_vien_id`),
  KEY `idx_04_lich_maca` (`ma_ca`),
  CONSTRAINT `fk_04_lich_khungca` FOREIGN KEY (`ma_ca`) REFERENCES `04_khung_ca_truc` (`ma_ca`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_04_lich_nhanvien` FOREIGN KEY (`nhan_vien_id`) REFERENCES `01_nhan_vien` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='[Khu 04] Lịch ca trực chi tiết từng ca kèm họ tên nhân viên trực';

-- ============================================================================
-- === DỮ LIỆU MẪU CHUẨN HÓA KHỚP 100% GIAO DIỆN WEB HIỆN TẠI ===
-- ============================================================================

-- --- DỮ LIỆU KHU 01: TÀI KHOẢN & PHÂN QUYỀN ---
INSERT INTO `01_phan_quyen` (`ma_quyen`, `ten_quyen`, `mo_ta`) VALUES
('khachhang', 'Khách hàng', 'Xem dịch vụ/sản phẩm, đặt lịch chăm sóc, đặt mua giỏ hàng, áp mã ưu đãi và thanh toán Tiền mặt/VietQR.'),
('nhanvien',  'Nhân viên',  'Xác nhận hoặc thu hồi đơn hàng/dịch vụ, xem hồ sơ khách hàng, đăng ký lịch ca trực tuần và cập nhật hồ sơ cá nhân.'),
('chucoso',   'Chủ cơ sở',  'Quản trị toàn bộ tài khoản, nhân sự, dịch vụ, sản phẩm, ca trực, báo cáo thống kê và thông tin cơ sở.');

INSERT INTO `01_tai_khoan` (`id`, `ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`, `nguoi_tao_id`, `trang_thai`, `ngay_tao`) VALUES
(1, 'Chủ Cơ Sở',             'admin',                         'admin',     'chucoso',   NULL, 'hoatdong', '2026-11-24 04:28:29'),
(2, 'Trần Thu Thảo',         'nv.thao@mevabe.vn',             '123456',    'nhanvien',  1,    'hoatdong', '2026-12-05 08:15:00'),
(3, 'Nguyễn Thị Minh Thư',   'nv.minhthu@mevabe.vn',          '123456',    'nhanvien',  1,    'hoatdong', '2026-12-10 09:00:00'),
(4, 'Lâm Nguyễn Nhật Duy',   'lamnguyennhatduy27@gmail.com',  '123123123', 'khachhang', NULL, 'hoatdong', '2026-11-24 04:31:57'),
(5, 'Nguyễn Minh Anh',       'khachhang@mevabe.vn',           '123456',    'khachhang', NULL, 'hoatdong', '2026-12-12 10:20:00');

INSERT INTO `01_khach_hang` (`id`, `tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `ngay_sinh`, `dia_chi`, `anh_dai_dien`) VALUES
(1, 4, 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', '2006-07-20', 'Đường D5, Hòa Thuận, Trà Vinh', ''),
(2, 5, 'khachhang@mevabe.vn',          'Nguyễn Minh Anh',     '0987654321', '1996-05-15', '28 Nguyễn Đáng, P.7, Trà Vinh', '');

INSERT INTO `01_nhan_vien` (`id`, `tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `chuyen_mon`, `khu_vuc`, `anh_dai_dien`) VALUES
(1, 2, 'nv.thao@mevabe.vn',    'Trần Thu Thảo',       '0901234567', 'Điều dưỡng tắm bé & Thông tia sữa', 'Đường D5, Hòa Thuận, Trà Vinh', ''),
(2, 3, 'nv.minhthu@mevabe.vn', 'Nguyễn Thị Minh Thư', '0912345678', 'Chăm sóc mẹ bầu & Phục hồi sau sinh', 'TP. Trà Vinh', '');

-- --- DỮ LIỆU KHU 02: DANH MỤC, 9 DỊCH VỤ & 12 SẢN PHẨM ---
INSERT INTO `02_danh_muc` (`ma_danh_muc`, `ten_danh_muc`, `loai`, `mo_ta`, `thu_tu`) VALUES
('dm-dv-be',   'Chăm sóc Bé',          'dichvu',  'Dịch vụ tắm bé sơ sinh, bơi thủy liệu và thuê bảo mẫu chăm trẻ', 1),
('dm-dv-me',   'Chăm sóc Mẹ',          'dichvu',  'Dịch vụ chăm sóc mẹ bầu, phục hồi sau sinh, thông tắc tia sữa và xông hơi', 2),
('dm-dv-yte',  'Y tế & Dinh dưỡng',    'dichvu',  'Khám sức khỏe trẻ sơ sinh tại nhà và tư vấn dinh dưỡng ăn dặm 1:1', 3),
('dm-sp-sua',  'Sữa & Dinh dưỡng',     'sanpham', 'Sữa bột công thức và sữa dinh dưỡng pha sẵn chính hãng cho bé', 1),
('dm-sp-ta',   'Tã & Bỉm',             'sanpham', 'Tã dán sơ sinh và combo tã quần thoáng khí thấm hút vượt trội', 2),
('dm-sp-binh', 'Bình sữa & Ăn dặm',    'sanpham', 'Bình sữa cổ rộng, máy hâm tiệt trùng và bột ăn dặm hữu cơ', 3),
('dm-sp-da',   'Chăm sóc da & Tắm gội','sanpham', 'Sữa tắm gội dịu nhẹ và khăn ướt tinh khiết an toàn cho da bé', 4),
('dm-sp-me',   'Mẹ bầu & Sau sinh',    'sanpham', 'Sữa bầu dinh dưỡng và máy hút sữa điện đôi rảnh tay cho mẹ', 5);

INSERT INTO `02_dich_vu` (`id`, `ma_danh_muc`, `ten_dich_vu`, `danh_muc`, `doi_tuong`, `dia_diem`, `thoi_luong`, `gia`, `gia_goc`, `giam_gia`, `danh_gia`, `nhan_thong_so`, `nhan_giam_gia`, `loai_hinh_ve`, `mau_nen`, `mau_nhan`, `mo_ta_ngan`, `mo_ta`, `quyen_loi`, `hinh_anh`, `thu_tu`) VALUES
('tam-be',        'dm-dv-be',  'Tắm & Massage Bé Sơ Sinh',       'Chăm sóc Bé',       'Bé sơ sinh',  'Tại nhà',    '60 phút',    280000, 350000, 20, 5.0, '60p · Tại nhà',      'GIẢM -20%',   'baby-bath', '#eff6ff', '#0284c7', 'Giúp bé thư giãn, ngủ ngon, kích thích tiêu hóa và phát triển cơ xương an toàn tại nhà.', 'Dịch vụ chăm sóc toàn diện cho bé yêu trong những năm tháng đầu đời ngay tại nhà dưới sự hỗ trợ của điều dưỡng viên.', '["Kiểm tra sức khỏe tổng quát và vệ sinh rốn, mắt, mũi, tai.","Massage kích thích tiêu hóa, giúp bé ngủ sâu giấc.","Tắm nước ấm pha thảo dược an toàn."]', 'assets/services/tam-be.jpg', 0),
('me-sau-sinh',   'dm-dv-me',  'Chăm Sóc Phục Hồi Mẹ Sau Sinh',  'Chăm sóc Mẹ',       'Mẹ sau sinh', 'Tại nhà',    '90 phút',    590000, 720000, 18, 4.9, '90p · Chuyên sâu',   'BÁN CHẠY',    'mom-spa',   '#fff1f6', '#ec5b8e', 'Phục hồi sức khỏe, massage body giảm nhức mỏi, xông hơi và chăm sóc da chuyên sâu.', 'Liệu trình chăm sóc sức khỏe và sắc đẹp chuyên sâu giúp mẹ nhanh chóng lấy lại vóc dáng và làm dịu cơn đau nhức.', '["Massage body giảm đau mỏi lưng, cổ, vai, gáy.","Xông hơi thảo dược giải độc cơ thể.","Hỗ trợ quấn bụng định hình vóc dáng."]', 'assets/services/me-sau-sinh.jpg', 1),
('thong-sua',     'dm-dv-me',  'Thông Tắc Tia Sữa Chuyên Sâu',   'Chăm sóc Mẹ',       'Mẹ sau sinh', 'Tại nhà',    '60 phút',    450000, 520000, 13, 5.0, 'Siêu âm · Không đau','CẤP TỐC 1H',  'milk-care', '#fdf2f8', '#db2777', 'Xử lý nhanh chóng, triệt để tình trạng căng tức sữa, tắc tia sữa giúp mẹ cho con bú thuận lợi.', 'Giải pháp nhanh chóng và không đau giúp khơi thông nguồn sữa mẹ, phòng ngừa viêm tuyến vú.', '["Ứng dụng công nghệ sóng siêu âm hiện đại.","Kỹ thuật day ấn huyệt chuyên nghiệp.","Tư vấn dinh dưỡng và cách cho con bú đúng cách."]', 'assets/services/thong-sua.jpg', 2),
('boi-thuy-lieu', 'dm-dv-be',  'Bơi Thủy Liệu (Hydrotherapy)',   'Chăm sóc Bé',       'Bé sơ sinh',  'Tại cơ sở',  '45 phút',    320000, 380000, 16, 4.9, '45p · Hồ riêng',     'YÊU THÍCH',   'hydro',     '#ecfeff', '#0891b2', 'Giúp bé vận động từ sớm, phát triển chiều cao, tăng cường hệ miễn dịch và sự cứng cáp.', 'Phương pháp vận động dưới nước hiện đại giúp bé phát triển thể chất toàn diện từ giai đoạn sớm.', '["Tăng cường sự cứng cáp cho hệ cơ xương khớp.","Kích thích tuần hoàn máu và hệ hô hấp.","Giúp bé tự tin, mạnh dạn và ăn ngon miệng hơn."]', 'assets/services/boi-thuy-lieu.jpg', 3),
('massage-bau',   'dm-dv-me',  'Massage Bầu Thư Giãn',           'Chăm sóc Mẹ',       'Mẹ bầu',      'Tại nhà',    '75 phút',    420000, 490000, 14, 4.9, '75p · Thảo dược',    'GIẢM -14%',   'prenatal',  '#fdf4ff', '#a21caf', 'Giảm đau lưng, phù nề chân tay, giải tỏa căng thẳng cho mẹ trong suốt thai kỳ.', 'Liệu pháp chăm sóc đặc biệt dành riêng cho mẹ bầu nhằm xua tan mệt mỏi và phù nề thai kỳ.', '["Giảm đau nhức vùng thắt lưng và bắp chân.","Cải thiện chất lượng giấc ngủ cho mẹ bầu.","Tăng cường tuần hoàn máu nuôi dưỡng thai nhi tốt hơn."]', 'assets/services/massage-bau.jpg', 4),
('kham-nhi',      'dm-dv-yte', 'Khám Sức Khỏe Trẻ Sơ Sinh',      'Y tế & Dinh dưỡng', 'Bé sơ sinh',  'Tại nhà',    '45 phút',    390000, 450000, 13, 5.0, 'Bác sĩ nhi',         'CHUYÊN KHOA', 'pediatric', '#ecfdf5', '#059669', 'Bác sĩ nhi khoa thăm khám tổng quát tận nhà, theo dõi sát sao biểu đồ phát triển của bé.', 'Bác sĩ chuyên khoa nhi trực tiếp thăm khám định kỳ và tư vấn sức khỏe cho bé tại nhà.', '["Đánh giá biểu đồ tăng trưởng cân nặng và chiều cao.","Tư vấn tiêm chủng và phác đồ chăm sóc khoa học.","Phát hiện sớm các dấu hiệu bệnh lý thông thường."]', 'assets/services/kham-nhi.jpg', 5),
('dinh-duong',    'dm-dv-yte', 'Tư Vấn Dinh Dưỡng Ăn Dặm',       'Y tế & Dinh dưỡng', 'Trẻ nhỏ',     'Tại cơ sở',  '60 phút',    250000, 300000, 17, 4.8, 'Thực đơn 1:1',       'ĂN DẶM',      'nutrition', '#fefce8', '#ca8a04', 'Lên thực đơn khoa học, phù hợp theo từng giai đoạn phát triển hệ tiêu hóa của trẻ.', 'Xây dựng thực đơn ăn dặm khoa học, phù hợp với hệ tiêu hóa và sự phát triển từng tháng tuổi của bé.', '["Lên thực đơn chi tiết theo phương pháp hiện đại.","Hướng dẫn chế biến đồ ăn dặm giàu dưỡng chất.","Tư vấn xử lý tình trạng biếng ăn sinh lý ở trẻ."]', 'assets/services/dinh-duong.jpg', 6),
('xong-hoi',      'dm-dv-me',  'Xông Hơi Phục Hồi Sau Sinh',     'Chăm sóc Mẹ',       'Mẹ sau sinh', 'Tại cơ sở',  '60 phút',    340000, 400000, 15, 4.9, 'Thảo mộc 100%',      'ƯU ĐÃI',      'herbal',    '#fff7ed', '#ea580c', 'Liệu pháp thảo dược cổ truyền giúp mẹ đào thải độc tố, làm sạch và sáng hồng làn da.', 'Liệu pháp xông hơi thảo mộc tự nhiên giúp mẹ thư giãn tinh thần và làm đẹp da.', '["Đào thải độc tố qua tuyến mồ hôi hiệu quả.","Làm sạch lỗ chân lông và sáng hồng làn da.","Giảm nhanh các triệu chứng cảm mạo sau sinh."]', 'assets/services/xong-hoi.jpg', 7),
('bao-mau',       'dm-dv-be',  'Thuê Bảo Mẫu Chăm Trẻ',          'Chăm sóc Bé',       'Trẻ nhỏ',     'Tại nhà',    '4 giờ / ca', 480000, 550000, 13, 4.9, 'Theo ca · Uy tín',   'TẬN TÂM',     'nanny',     '#eef2ff', '#4f46e5', 'Cung cấp nhân sự uy tín, tận tâm hỗ trợ gia đình chăm sóc và trông nom bé theo giờ.', 'Dịch vụ cung cấp người chăm trẻ tận tâm, giàu kinh nghiệm giúp bố mẹ thảnh thơi thời gian.', '["Hỗ trợ trông nom, cho bé ăn và chơi cùng bé an toàn.","Nhân sự được kiểm tra lý lịch và đào tạo bài bản.","Linh hoạt thời gian theo giờ hoặc theo ca."]', 'assets/services/bao-mau.jpg', 8);

INSERT INTO `02_san_pham` (`id`, `ma_san_pham`, `ma_danh_muc`, `ten_san_pham`, `danh_muc`, `do_tuoi`, `phan_loai`, `van_chuyen`, `mien_phi_ship`, `danh_gia`, `gia`, `gia_goc`, `giam_gia`, `nhan_thong_so`, `nhan_giam_gia`, `qua_tang`, `loai_hinh_ve`, `mau_nen`, `mau_nhan`, `mo_ta`, `hinh_anh`, `thu_tu`) VALUES
('001', '001', 'dm-sp-sua',  'Sữa bột Aptamil Profutura KID Cesarbiotik 800g',          'Sữa & Dinh dưỡng',      '1 - 3 tuổi',       'Hộp / Lon',     'Siêu tốc 1H',          1, 4.9,  695000,  820000, 15, '800g · Từ 2 tuổi',   'GIÁ TỐT',    'Tặng bình nước bé',   'milk-can',    '#eff6ff', '#0284c7', 'Sữa công thức giàu dưỡng chất hỗ trợ hệ miễn dịch và tiêu hóa khỏe mạnh cho trẻ từ 1 đến 3 tuổi.', 'assets/products/sp-001.jpg', 0),
('002', '002', 'dm-sp-sua',  'Thùng Sữa pha sẵn GrowPLUS+ Đỏ 180ml (48 hộp)',           'Sữa & Dinh dưỡng',      '1 - 3 tuổi',       'Combo / Thùng', 'Giao nhanh trong ngày',1, 4.8,  589000,  690000, 15, '180ml · 48 hộp',     'SALE -15%',  'Tặng balo mầm non',   'milk-pack',   '#fef2f2', '#dc2626', 'Sữa dinh dưỡng pha sẵn tiện lợi giúp bé tăng cân khỏe mạnh, hỗ trợ phát triển chiều cao và trí não.', 'assets/products/sp-002.jpg', 1),
('003', '003', 'dm-sp-sua',  'Combo 2 lốc Sữa dinh dưỡng pha sẵn cho bé 110ml',         'Sữa & Dinh dưỡng',      '1 - 3 tuổi',       'Combo / Thùng', 'Siêu tốc 1H',          1, 4.8,   96000,  120000, 20, '110ml · 8 hộp',      'GIẢM SỐC',   '',                    'milk-pack',   '#f0fdf4', '#16a34a', 'Hương vị thơm ngon dễ uống, bổ sung vitamin D3, Canxi và DHA cần thiết mỗi ngày cho trẻ nhỏ.', 'assets/products/sp-003.jpg', 2),
('004', '004', 'dm-sp-ta',   'Tã dán sơ sinh Huggies Skin Perfect NB 70 miếng',         'Tã & Bỉm',              '0 - 6 tháng',      'Gói / Bịch',    'Siêu tốc 1H',          1, 4.9,  265000,  315000, 16, 'NB · 70 miếng',      'BÁN CHẠY',   '',                    'diaper',      '#fdf2f8', '#db2777', 'Bề mặt mềm mịn chuẩn da bé sơ sinh, thấm hút vượt trội và thoáng khí giúp hạn chế hăm tã tối đa.', 'assets/products/sp-004.jpg', 3),
('005', '005', 'dm-sp-ta',   'Combo 2 bịch Tã quần Bobby Extra Soft-Dry size L',        'Tã & Bỉm',              '6 - 12 tháng',     'Combo / Thùng', 'Siêu tốc 1H',          1, 4.7,  478000,  590000, 19, 'Size L · 108M',      'COMBO',      'Tặng khăn ướt 80 tờ', 'diaper',      '#ecfeff', '#0891b2', 'Lõi nén siêu mỏng 3mm thoáng mát, đai chun co giãn êm ái giúp bé thoải mái vận động cả ngày dài.', 'assets/products/sp-005.jpg', 4),
('006', '006', 'dm-sp-binh', 'Bình sữa Pigeon PP Plus cổ rộng 240ml (Kèm núm ty)',      'Bình sữa & Ăn dặm',     '0 - 6 tháng',      'Dụng cụ',       'Siêu tốc 1H',          0, 4.9,  249000,  295000, 16, '240ml · BPA Free',   'CHÍNH HÃNG', '',                    'bottle',      '#fffbeb', '#d97706', 'Chất liệu nhựa PP an toàn không chứa BPA, núm ty silicone siêu mềm mô phỏng bầu ngực mẹ.', 'assets/products/sp-006.jpg', 5),
('007', '007', 'dm-sp-binh', 'Máy hâm sữa & tiệt trùng đa năng Moaz BéBé',              'Bình sữa & Ăn dặm',     '0 - 6 tháng',      'Dụng cụ',       'Giao nhanh trong ngày',1, 4.8,  890000, 1120000, 21, 'Đa năng · BH 12T',   'SALE -21%',  'Tặng cọ rửa bình',    'warmer',      '#f5f3ff', '#7c3aed', 'Giữ nhiệt sữa ổn định, rã đông sữa mẹ nhẹ nhàng và tiệt trùng hơi nước nhanh chóng cho bình sữa bé.', 'assets/products/sp-007.jpg', 6),
('008', '008', 'dm-sp-binh', 'Bột ăn dặm hữu cơ HiPP vị Gạo Sữa Chuối Đào 250g',        'Bình sữa & Ăn dặm',     '6 - 12 tháng',     'Hộp / Lon',     'Siêu tốc 1H',          0, 4.8,  135000,  155000, 13, '250g · Từ 6 tháng',  'HỮU CƠ',     '',                    'cereal',      '#fefce8', '#ca8a04', 'Nguyên liệu hữu cơ tự nhiên, mịn mượt dễ tiêu hóa giúp bé tập ăn dặm hào hứng trong giai đoạn đầu.', 'assets/products/sp-008.jpg', 7),
('009', '009', 'dm-sp-da',   'Sữa tắm gội dịu nhẹ toàn thân Cetaphil Baby 400ml',       'Chăm sóc da & Tắm gội', '0 - 6 tháng',      'Chai / Tuýp',   'Siêu tốc 1H',          1, 4.9,  225000,  270000, 17, '400ml · Không cay',  'YÊU THÍCH',  '',                    'wash',        '#eff6ff', '#2563eb', 'Chiết xuất hoa cúc Calendula hữu cơ làm sạch nhẹ nhàng, dưỡng ẩm và bảo vệ làn da nhạy cảm của trẻ sơ sinh.', 'assets/products/sp-009.jpg', 8),
('010', '010', 'dm-sp-da',   'Combo 3 gói Khăn ướt em bé Mamamy không mùi (300 tờ)',    'Chăm sóc da & Tắm gội', '0 - 6 tháng',      'Combo / Thùng', 'Siêu tốc 1H',          1, 4.8,  119000,  148000, 20, '300 tờ · Tinh khiết','GIẢM 20%',   'Tặng gói nhỏ 20 tờ',  'wipes',       '#fdf2f8', '#e11d48', 'Vải không dệt dày mịn không xơ bông, sử dụng nước tinh khiết EDI an toàn lau mặt và da cho trẻ nhỏ.', 'assets/products/sp-010.jpg', 9),
('011', '011', 'dm-sp-me',   'Sữa bầu Morinaga Nhật Bản vị Trà Sữa (Hộp 12 gói)',       'Mẹ bầu & Sau sinh',     'Mẹ bầu & Sau sinh','Hộp / Lon',     'Giao nhanh trong ngày',1, 4.9,  245000,  285000, 14, '12 gói · Ít đường',  'MẸ BẦU',     '',                    'milk-can',    '#fff1f2', '#be185d', 'Giàu Axit Folic, Sắt, Canxi và DHA giúp mẹ bầu khỏe khoắn, hạn chế tăng cân quá mức và hỗ trợ thai nhi.', 'assets/products/sp-011.jpg', 10),
('012', '012', 'dm-sp-me',   'Máy hút sữa điện đôi rảnh tay êm ái cho mẹ sau sinh',     'Mẹ bầu & Sau sinh',     'Mẹ bầu & Sau sinh','Dụng cụ',       'Giao nhanh trong ngày',1, 4.9, 1290000, 1650000, 22, 'Điện đôi · Không dây','SALE -22%', 'Tặng 20 túi trữ sữa', 'breast-pump', '#fdf4ff', '#a21caf', 'Lực hút êm nhẹ mô phỏng nhịp bú tự nhiên của bé, hỗ trợ kích sữa và dự trữ sữa mẹ tiện lợi.', 'assets/products/sp-012.jpg', 11);

-- --- DỮ LIỆU KHU 05: THÔNG TIN CƠ SỞ, MÃ ƯU ĐÃI, GIỎ HÀNG & CẤU HÌNH ---
INSERT INTO `05_thong_tin_co_so` (`id`, `ten_co_so`, `dia_chi`, `hotline`, `gio_lam_viec`, `chu_co_so`, `tai_khoan_quan_tri`, `trang_thai`, `ngan_hang_vietqr`, `chu_tai_khoan_vietqr`, `so_tai_khoan_vietqr`, `anh_vietqr`) VALUES
(1, 'Trung tâm Chăm sóc Mẹ & Bé - Chi nhánh Trà Vinh', 'Đường D5, Hòa Thuận, Trà Vinh', '0326483623', '08:00 - 20:00 (Thứ 2 - CN)', 'Chủ Cơ Sở', 'admin', 'Đang hoạt động', 'Agribank', 'LAM NGUYEN NHAT DUY', '7404205175793', 'assets/payment/vietqr-agribank.png');

INSERT INTO `05_ma_uu_dai` (`ma_uu_dai`, `mo_ta`, `kieu_giam`, `gia_tri`, `giam_toi_da`, `don_toi_thieu`, `dang_hoat_dong`) VALUES
('MEVABE20K',  'Giảm 20.000đ đơn từ 150.000đ', 'tiencodinh', 20000, 20000, 150000, 1),
('SIEUHOI50K', 'Giảm 50.000đ đơn từ 450.000đ', 'tiencodinh', 50000, 50000, 450000, 1),
('CHAMSOC10',  'Giảm 10% (tối đa 80.000đ)',    'phantram',   10,    80000, 100000, 1);

INSERT INTO `05_gio_hang` (`khach_hang_id`, `email_khach_hang`, `san_pham_id`, `ten_san_pham`, `don_gia`, `so_luong`, `hinh_anh`) VALUES
(2, 'khachhang@mevabe.vn', '001', 'Sữa bột Aptamil Profutura KID Cesarbiotik 800g', 695000, 1, 'assets/products/sp-001.jpg'),
(2, 'khachhang@mevabe.vn', '010', 'Combo 3 gói Khăn ướt em bé Mamamy không mùi (300 tờ)', 119000, 2, 'assets/products/sp-010.jpg');

INSERT INTO `05_cau_hinh_he_thong` (`khoa`, `gia_tri`, `mo_ta`) VALUES
('da_khoi_tao',       '1',                  'Đánh dấu CSDL đã nạp đầy đủ dữ liệu mẫu và ảnh chuẩn hóa'),
('phien_ban_csdl',    '2026.12.25-khu-01-05','Phiên bản phân khu 01_..05_ gọn đẹp cho phpMyAdmin'),
('vietqr_nganhang',   'Agribank',           'Ngân hàng nhận chuyển khoản VietQR'),
('vietqr_chutaikhoan','LAM NGUYEN NHAT DUY','Tên chủ tài khoản nhận chuyển khoản'),
('vietqr_sotaikhoan', '7404205175793',      'Số tài khoản Agribank VietQR');

-- --- DỮ LIỆU KHU 03: ĐƠN HÀNG, CHI TIẾT ĐƠN & ĐĂNG KÝ DỊCH VỤ ---
INSERT INTO `03_don_hang` (`ma_don`, `ngay_dat`, `thoi_gian_dat`, `khach_hang_id`, `email_khach_hang`, `ten_khach_hang`, `sdt_khach_hang`, `dia_chi_giao`, `trang_thai`, `nguoi_xac_nhan`, `email_xac_nhan`, `sdt_xac_nhan`, `thoi_gian_xac_nhan`, `nguoi_thu_hoi`, `email_thu_hoi`, `sdt_thu_hoi`, `thoi_gian_thu_hoi`, `loi_nhan_thu_hoi`, `khach_da_xem_thu_hoi`, `trang_thai_thanh_toan`, `hinh_thuc_thanh_toan`, `thoi_gian_thanh_toan`, `ma_giam_gia`, `tien_giam`, `tam_tinh`, `tong_tien`, `thu_tu`) VALUES
('DH590080',     '24/11/2026', '2026-11-24T12:33:10.080Z', 1, 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', 'Đường D5, Hòa Thuận, Trà Vinh', 'choxacnhan', '',              '',                  '',           '',                         '', '', '', '', '', 1, '',            '',                    '',                         NULL,        0,     989000, 989000, 0),
('DH2026122501', '25/12/2026', '2026-12-25T09:30:00.000Z', 2, 'khachhang@mevabe.vn',          'Nguyễn Minh Anh',     '0987654321', '28 Nguyễn Đáng, P.7, Trà Vinh', 'daxacnhan',  'Trần Thu Thảo', 'nv.thao@mevabe.vn', '0901234567', '2026-12-25T09:42:00.000Z', '', '', '', '', '', 1, 'dathanhtoan', 'Chuyển khoản VietQR', '2026-12-25T09:46:00.000Z', 'MEVABE20K', 20000, 944000, 924000, 1);

INSERT INTO `03_chi_tiet_don_hang` (`ma_don`, `san_pham_id`, `ma_san_pham`, `ten_san_pham`, `don_gia`, `so_luong`, `thanh_tien`) VALUES
('DH590080',     '002', '002', 'Thùng Sữa pha sẵn GrowPLUS+ Đỏ 180ml (48 hộp)',      589000, 1, 589000),
('DH590080',     '004', '004', 'Tã dán sơ sinh Huggies Skin Perfect NB 70 miếng',    265000, 1, 265000),
('DH590080',     '008', '008', 'Bột ăn dặm hữu cơ HiPP vị Gạo Sữa Chuối Đào 250g',   135000, 1, 135000),
('DH2026122501', '001', '001', 'Sữa bột Aptamil Profutura KID Cesarbiotik 800g',     695000, 1, 695000),
('DH2026122501', '006', '006', 'Bình sữa Pigeon PP Plus cổ rộng 240ml (Kèm núm ty)', 249000, 1, 249000);

INSERT INTO `03_dang_ky_dich_vu` (`id`, `dich_vu_id`, `ten_dich_vu`, `ngay_dat`, `ngay_hen`, `khung_gio`, `thoi_gian_dat`, `khach_hang_id`, `email_khach_hang`, `ten_khach_hang`, `sdt_khach_hang`, `dia_chi`, `trang_thai`, `nguoi_xac_nhan`, `email_xac_nhan`, `sdt_xac_nhan`, `thoi_gian_xac_nhan`, `nguoi_thu_hoi`, `email_thu_hoi`, `sdt_thu_hoi`, `thoi_gian_thu_hoi`, `loi_nhan_thu_hoi`, `khach_da_xem_thu_hoi`, `trang_thai_thanh_toan`, `hinh_thuc_thanh_toan`, `thoi_gian_thanh_toan`, `ma_giam_gia`, `tien_giam`, `gia_goc`, `gia_thanh_toan`, `thu_tu`) VALUES
('bk_1795523587519_672k', 'thong-sua', 'Thông Tắc Tia Sữa Chuyên Sâu', '24/11/2026', '26/12/2026', '08:30 - 09:30', '2026-11-24T12:33:07.519Z', 1, 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', 'Đường D5, Hòa Thuận, Trà Vinh', 'choxacnhan', '',                    '',                     '',           '',                         '', '', '', '', '', 1, '',            '',         '',                         NULL,        0,     520000, 450000, 0),
('bk_20261225_tambe',     'tam-be',    'Tắm & Massage Bé Sơ Sinh',     '25/12/2026', '26/12/2026', '14:00 - 15:00', '2026-12-25T08:45:00.000Z', 2, 'khachhang@mevabe.vn',          'Nguyễn Minh Anh',     '0987654321', '28 Nguyễn Đáng, P.7, Trà Vinh', 'daxacnhan',  'Nguyễn Thị Minh Thư', 'nv.minhthu@mevabe.vn', '0912345678', '2026-12-25T09:05:00.000Z', '', '', '', '', '', 1, 'dathanhtoan', 'Tiền mặt', '2026-12-25T09:15:00.000Z', 'CHAMSOC10', 28000, 350000, 252000, 1);

-- --- DỮ LIỆU KHU 04: KHUNG CA TRỰC & LỊCH CA TRỰC NHÂN VIÊN ---
INSERT INTO `04_khung_ca_truc` (`ma_ca`, `ten_ca`, `gio_bat_dau`, `gio_ket_thuc`, `khung_gio_hien_thi`, `so_gio`) VALUES
('sang',  'Ca Sáng',  '08:00', '12:00', 'Ca Sáng (08:00 - 12:00)',  4.0),
('chieu', 'Ca Chiều', '13:30', '17:30', 'Ca Chiều (13:30 - 17:30)', 4.0),
('toi',   'Ca Tối',   '18:00', '21:30', 'Ca Tối (18:00 - 21:30)',   3.5);

INSERT INTO `04_lich_ca_truc` (`ma_ban_ghi`, `ngay_truc`, `tuan_dau_tuan`, `thu`, `ma_ca`, `gio_truc`, `so_gio`, `nhan_vien_id`, `ho_ten_nhan_vien`, `sdt_nhan_vien`, `email_nhan_vien`) VALUES
('ca_2026-12-21_sang_01',  '2026-12-21', '2026-12-21', 'Thứ Hai', 'sang',  'Ca Sáng (08:00 - 12:00)',  4.0, 1, 'Trần Thu Thảo',       '0901234567', 'nv.thao@mevabe.vn'),
('ca_2026-12-21_chieu_02', '2026-12-21', '2026-12-21', 'Thứ Hai', 'chieu', 'Ca Chiều (13:30 - 17:30)', 4.0, 2, 'Nguyễn Thị Minh Thư', '0912345678', 'nv.minhthu@mevabe.vn'),
('ca_2026-12-23_sang_03',  '2026-12-23', '2026-12-21', 'Thứ Tư',  'sang',  'Ca Sáng (08:00 - 12:00)',  4.0, 1, 'Trần Thu Thảo',       '0901234567', 'nv.thao@mevabe.vn'),
('ca_2026-12-25_sang_04',  '2026-12-25', '2026-12-21', 'Thứ Sáu', 'sang',  'Ca Sáng (08:00 - 12:00)',  4.0, 1, 'Trần Thu Thảo',       '0901234567', 'nv.thao@mevabe.vn'),
('ca_2026-12-25_chieu_05', '2026-12-25', '2026-12-21', 'Thứ Sáu', 'chieu', 'Ca Chiều (13:30 - 17:30)', 4.0, 2, 'Nguyễn Thị Minh Thư', '0912345678', 'nv.minhthu@mevabe.vn'),
('ca_2026-12-26_sang_06',  '2026-12-26', '2026-12-21', 'Thứ Bảy', 'sang',  'Ca Sáng (08:00 - 12:00)',  4.0, 2, 'Nguyễn Thị Minh Thư', '0912345678', 'nv.minhthu@mevabe.vn'),
('ca_2026-12-26_toi_07',   '2026-12-26', '2026-12-21', 'Thứ Bảy', 'toi',   'Ca Tối (18:00 - 21:30)',   3.5, 1, 'Trần Thu Thảo',       '0901234567', 'nv.thao@mevabe.vn');

-- ============================================================================
-- === VIEW, TRIGGER & THỦ TỤC HỖ TRỢ QUẢN LÝ NHANH TRONG PHPMYADMIN ===
-- ============================================================================

CREATE VIEW `99_view_don_hang_tong_hop` AS
SELECT
  dh.`ma_don`,
  dh.`ngay_dat`,
  dh.`ten_khach_hang`,
  dh.`sdt_khach_hang`,
  dh.`dia_chi_giao`,
  COUNT(ct.`id`) AS `so_loai_san_pham`,
  COALESCE(SUM(ct.`so_luong`), 0) AS `tong_so_luong`,
  dh.`ma_giam_gia`,
  dh.`tien_giam`,
  dh.`tong_tien`,
  dh.`trang_thai`,
  dh.`nguoi_xac_nhan`,
  dh.`trang_thai_thanh_toan`,
  dh.`hinh_thuc_thanh_toan`
FROM `03_don_hang` dh
LEFT JOIN `03_chi_tiet_don_hang` ct ON ct.`ma_don` = dh.`ma_don`
GROUP BY
  dh.`ma_don`, dh.`ngay_dat`, dh.`ten_khach_hang`, dh.`sdt_khach_hang`, dh.`dia_chi_giao`,
  dh.`ma_giam_gia`, dh.`tien_giam`, dh.`tong_tien`, dh.`trang_thai`,
  dh.`nguoi_xac_nhan`, dh.`trang_thai_thanh_toan`, dh.`hinh_thuc_thanh_toan`;

CREATE VIEW `99_view_lich_hen_dich_vu` AS
SELECT
  dk.`id` AS `ma_dang_ky`,
  dk.`dich_vu_id`,
  dk.`ten_dich_vu`,
  dv.`danh_muc`,
  dv.`dia_diem`,
  dk.`ngay_dat`,
  dk.`ngay_hen`,
  dk.`khung_gio`,
  dk.`ten_khach_hang`,
  dk.`sdt_khach_hang`,
  dk.`dia_chi`,
  dk.`ma_giam_gia`,
  dk.`gia_thanh_toan`,
  dk.`trang_thai`,
  dk.`nguoi_xac_nhan`,
  dk.`trang_thai_thanh_toan`,
  dk.`hinh_thuc_thanh_toan`
FROM `03_dang_ky_dich_vu` dk
LEFT JOIN `02_dich_vu` dv ON dv.`id` = dk.`dich_vu_id`;

CREATE VIEW `99_view_lich_ca_truc_tuan` AS
SELECT
  lc.`id`,
  lc.`tuan_dau_tuan`,
  lc.`thu`,
  lc.`ngay_truc`,
  lc.`gio_truc`,
  lc.`so_gio`,
  lc.`ho_ten_nhan_vien`,
  lc.`sdt_nhan_vien`,
  nv.`chuyen_mon`,
  nv.`khu_vuc`
FROM `04_lich_ca_truc` lc
LEFT JOIN `01_nhan_vien` nv ON nv.`id` = lc.`nhan_vien_id`
ORDER BY lc.`ngay_truc` ASC, FIELD(lc.`ma_ca`, 'sang', 'chieu', 'toi');

DELIMITER //

-- Tự động tạo hồ sơ trong 01_nhan_vien hoặc 01_khach_hang khi thêm tài khoản mới vào 01_tai_khoan
CREATE TRIGGER `trg_01_tai_khoan_sau_them`
AFTER INSERT ON `01_tai_khoan`
FOR EACH ROW
BEGIN
  IF NEW.`vai_tro` = 'nhanvien' THEN
    INSERT IGNORE INTO `01_nhan_vien` (`tai_khoan_id`, `email`, `ho_ten`)
    VALUES (NEW.`id`, NEW.`ten_dang_nhap`, NEW.`ho_ten`);
  ELSEIF NEW.`vai_tro` = 'khachhang' THEN
    INSERT IGNORE INTO `01_khach_hang` (`tai_khoan_id`, `email`, `ho_ten`)
    VALUES (NEW.`id`, NEW.`ten_dang_nhap`, NEW.`ho_ten`);
  END IF;
END //

-- Thủ tục chuẩn để Chủ cơ sở tạo tài khoản Nhân viên (kiểm tra quyền chucoso và đồng bộ 01_tai_khoan + 01_nhan_vien)
CREATE PROCEDURE `sp_chucoso_tao_nhanvien`(
  IN p_chucoso_id INT UNSIGNED,
  IN p_ho_ten VARCHAR(150),
  IN p_email VARCHAR(150),
  IN p_mat_khau VARCHAR(255),
  IN p_so_dien_thoai VARCHAR(30),
  IN p_chuyen_mon VARCHAR(150),
  IN p_khu_vuc VARCHAR(200)
)
BEGIN
  DECLARE v_quyen VARCHAR(30);
  DECLARE v_tk_id INT UNSIGNED;

  SELECT `vai_tro` INTO v_quyen
  FROM `01_tai_khoan`
  WHERE `id` = p_chucoso_id
  LIMIT 1;

  IF v_quyen IS NULL OR v_quyen <> 'chucoso' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Chỉ tài khoản Chủ cơ sở (chucoso) mới được phép tạo tài khoản nhân viên.';
  END IF;

  IF EXISTS (SELECT 1 FROM `01_tai_khoan` WHERE LOWER(`ten_dang_nhap`) = LOWER(TRIM(p_email))) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Email hoặc tên đăng nhập nhân viên đã tồn tại.';
  END IF;

  START TRANSACTION;

  INSERT INTO `01_tai_khoan` (`ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`, `nguoi_tao_id`)
  VALUES (TRIM(p_ho_ten), LOWER(TRIM(p_email)), p_mat_khau, 'nhanvien', p_chucoso_id);

  SET v_tk_id = LAST_INSERT_ID();

  UPDATE `01_nhan_vien`
  SET `so_dien_thoai` = COALESCE(p_so_dien_thoai, ''),
      `chuyen_mon`    = COALESCE(p_chuyen_mon, 'Chăm sóc Mẹ & Bé'),
      `khu_vuc`       = COALESCE(p_khu_vuc, 'Đường D5, Hòa Thuận, Trà Vinh')
  WHERE `tai_khoan_id` = v_tk_id;

  COMMIT;
END //

DELIMITER ;

SET FOREIGN_KEY_CHECKS = 1;
