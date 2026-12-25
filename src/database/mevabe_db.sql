-- ============================================================================
-- CƠ SỞ DỮ LIỆU HỆ THỐNG CHĂM SÓC & BÁN HÀNG MẸ VÀ BÉ (TRÀ VINH)
-- Tên CSDL : mevabe_db
-- Chuẩn hóa hoàn toàn tên bảng & tên cột sang tiếng Việt không dấu (dễ nhớ)
-- Đồng bộ với 9 dịch vụ (assets/services/*.jpg), 12 sản phẩm (assets/products/sp-*.jpg),
-- mã ưu đãi (MA_UU_DAI_MUA_SAM) và luồng xác nhận + thanh toán VietQR / Tiền mặt.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `mevabe_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mevabe_db`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Xóa các bảng tiếng Anh cũ (nếu tồn tại) để tránh trùng lặp bảng trong phpMyAdmin
DROP VIEW IF EXISTS `v_donhang_chitiet`;
DROP VIEW IF EXISTS `v_lichhen_dichvu`;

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

-- Xóa các bảng tiếng Việt (khi chạy lại script để cài đặt mới sạch sẽ)
DROP TRIGGER IF EXISTS `trg_nguoidung_sau_them`;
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

-- ============================================================================
-- 1. BẢNG PHÂN QUYỀN (phanquyen)
-- ============================================================================
CREATE TABLE `phanquyen` (
  `ma_quyen` VARCHAR(30) NOT NULL COMMENT 'Mã vai trò: khachhang, nhanvien, chucoso',
  `ten_quyen` VARCHAR(100) NOT NULL COMMENT 'Tên hiển thị vai trò',
  `mota` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Mô tả quyền hạn truy cập',
  PRIMARY KEY (`ma_quyen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Danh mục vai trò và phân quyền hệ thống';

-- ============================================================================
-- 2. BẢNG NGƯỜI DÙNG (nguoidung) - thay cho users
-- ============================================================================
CREATE TABLE `nguoidung` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính tài khoản',
  `hoten` VARCHAR(150) NOT NULL COMMENT 'Họ và tên người dùng',
  `email` VARCHAR(150) NOT NULL COMMENT 'Email hoặc tên đăng nhập (vd: admin)',
  `matkhau` VARCHAR(255) NOT NULL COMMENT 'Mật khẩu đăng nhập',
  `vaitro` VARCHAR(30) NOT NULL DEFAULT 'khachhang' COMMENT 'Vai trò: khachhang, nhanvien, chucoso',
  `trangthai` ENUM('hoatdong', 'tamkhoa') NOT NULL DEFAULT 'hoatdong' COMMENT 'Trạng thái tài khoản',
  `ngaytao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm tạo tài khoản',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_nguoidung_email` (`email`),
  KEY `idx_nguoidung_vaitro` (`vaitro`),
  CONSTRAINT `fk_nguoidung_phanquyen` FOREIGN KEY (`vaitro`) REFERENCES `phanquyen` (`ma_quyen`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tài khoản đăng nhập toàn hệ thống';

-- ============================================================================
-- 3. BẢNG KHÁCH HÀNG (khachhang) - thay cho customers
-- ============================================================================
CREATE TABLE `khachhang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Mã hồ sơ khách hàng',
  `nguoidung_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng nguoidung',
  `email` VARCHAR(150) NOT NULL COMMENT 'Email khách hàng',
  `hoten` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ và tên khách hàng',
  `sodienthoai` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại liên hệ',
  `ngaysinh` VARCHAR(20) NOT NULL DEFAULT '' COMMENT 'Ngày sinh (YYYY-MM-DD)',
  `diachi` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ giao hàng / chăm sóc tại nhà',
  `anhdaidien` LONGTEXT NULL COMMENT 'Ảnh đại diện khách hàng',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Thời gian cập nhật hồ sơ',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_khachhang_email` (`email`),
  KEY `idx_khachhang_nguoidung` (`nguoidung_id`),
  CONSTRAINT `fk_khachhang_nguoidung` FOREIGN KEY (`nguoidung_id`) REFERENCES `nguoidung` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Hồ sơ thông tin chi tiết khách hàng';

-- ============================================================================
-- 4. BẢNG NHÂN VIÊN (nhanvien) - thay cho staff
-- ============================================================================
CREATE TABLE `nhanvien` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Mã hồ sơ nhân viên',
  `nguoidung_id` INT UNSIGNED NULL COMMENT 'Liên kết bảng nguoidung',
  `email` VARCHAR(150) NOT NULL COMMENT 'Email công việc nhân viên',
  `hoten` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ và tên nhân viên',
  `sodienthoai` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại nhân viên',
  `chuyenmon` VARCHAR(150) NOT NULL DEFAULT 'Chăm sóc Mẹ & Bé' COMMENT 'Chuyên môn phụ trách',
  `khuvuc` VARCHAR(150) NOT NULL DEFAULT 'Trà Vinh' COMMENT 'Khu vực làm việc',
  `anhdaidien` LONGTEXT NULL COMMENT 'Ảnh đại diện nhân viên',
  `ngaytao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày tiếp nhận nhân sự',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_nhanvien_email` (`email`),
  KEY `idx_nhanvien_nguoidung` (`nguoidung_id`),
  CONSTRAINT `fk_nhanvien_nguoidung` FOREIGN KEY (`nguoidung_id`) REFERENCES `nguoidung` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Danh sách nhân viên và điều dưỡng viên';

-- ============================================================================
-- 5. BẢNG DỊCH VỤ (dichvu) - thay cho services
-- ============================================================================
CREATE TABLE `dichvu` (
  `id` VARCHAR(64) NOT NULL COMMENT 'Mã định danh dịch vụ (vd: tam-be, thong-sua)',
  `ten` VARCHAR(255) NOT NULL COMMENT 'Tên gói dịch vụ',
  `danhmuc` VARCHAR(100) NOT NULL COMMENT 'Nhóm dịch vụ (Chăm sóc Bé / Mẹ / Y tế)',
  `doituong` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Đối tượng phục vụ',
  `diadiem` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Địa điểm: Tại nhà / Tại cơ sở',
  `thoiluong` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Thời lượng thực hiện',
  `gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá bán ưu đãi (VNĐ)',
  `giagoc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá niêm yết gốc (VNĐ)',
  `giamgia` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Phần trăm giảm (%)',
  `danhgia` DECIMAL(3,1) NOT NULL DEFAULT 5.0 COMMENT 'Điểm đánh giá trung bình',
  `nhanthongso` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn thông số nổi bật',
  `nhangiamgia` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn khuyến mãi trên thẻ',
  `loaihinhve` VARCHAR(50) NOT NULL DEFAULT 'baby-bath' COMMENT 'Loại biểu tượng minh họa dự phòng',
  `maunen` VARCHAR(30) NOT NULL DEFAULT '#fff1f6' COMMENT 'Màu nền minh họa',
  `maunhan` VARCHAR(30) NOT NULL DEFAULT '#ff4d8d' COMMENT 'Màu nhấn minh họa',
  `motangan` TEXT NULL COMMENT 'Mô tả ngắn hiển thị thẻ dịch vụ',
  `mota` TEXT NULL COMMENT 'Mô tả chi tiết gói dịch vụ',
  `quyenloi` LONGTEXT NULL COMMENT 'Danh sách quyền lợi dạng JSON array',
  `hinhanh` LONGTEXT NULL COMMENT 'Đường dẫn ảnh dịch vụ (assets/services/*.jpg)',
  `thutu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  KEY `idx_dichvu_danhmuc` (`danhmuc`),
  KEY `idx_dichvu_thutu` (`thutu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Danh mục 9 gói dịch vụ chăm sóc Mẹ và Bé';

-- ============================================================================
-- 6. BẢNG SẢN PHẨM (sanpham) - thay cho products / item
-- ============================================================================
CREATE TABLE `sanpham` (
  `id` VARCHAR(64) NOT NULL COMMENT 'Khóa chính sản phẩm (001..012)',
  `ma` VARCHAR(32) NOT NULL COMMENT 'Mã sản phẩm 3 chữ số (001..012)',
  `ten` VARCHAR(255) NOT NULL COMMENT 'Tên đầy đủ sản phẩm',
  `danhmuc` VARCHAR(120) NOT NULL COMMENT 'Danh mục sản phẩm',
  `dotuoi` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Độ tuổi / giai đoạn sử dụng',
  `phanloai` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Quy cách đóng gói (Hộp / Combo / Dụng cụ)',
  `vanchuyen` VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Hình thức giao hàng (Siêu tốc 1H / Trong ngày)',
  `mienphiship` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Miễn phí vận chuyển (1 = Có, 0 = Không)',
  `danhgia` DECIMAL(3,1) NOT NULL DEFAULT 4.8 COMMENT 'Điểm đánh giá sản phẩm',
  `gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá bán hiện tại (VNĐ)',
  `giagoc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá gốc trước giảm (VNĐ)',
  `giamgia` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Phần trăm giảm (%)',
  `nhanthongso` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn thông số kỹ thuật / quy cách',
  `nhangiamgia` VARCHAR(120) NOT NULL DEFAULT '' COMMENT 'Nhãn khuyến mãi nổi bật',
  `quatang` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Quà tặng kèm đơn (nếu có)',
  `loaihinhve` VARCHAR(50) NOT NULL DEFAULT 'milk-can' COMMENT 'Loại minh họa dự phòng',
  `maunen` VARCHAR(30) NOT NULL DEFAULT '#fff1f6' COMMENT 'Màu nền thẻ',
  `maunhan` VARCHAR(30) NOT NULL DEFAULT '#ff4d8d' COMMENT 'Màu nhấn thẻ',
  `mota` TEXT NULL COMMENT 'Mô tả chi tiết công dụng sản phẩm',
  `hinhanh` LONGTEXT NULL COMMENT 'Đường dẫn ảnh sản phẩm (assets/products/sp-*.jpg)',
  `thutu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự sắp xếp hiển thị',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật gần nhất',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sanpham_ma` (`ma`),
  KEY `idx_sanpham_danhmuc` (`danhmuc`),
  KEY `idx_sanpham_thutu` (`thutu`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Danh mục 12 sản phẩm Mẹ và Bé chính hãng';

-- ============================================================================
-- 7. BẢNG MÃ ƯU ĐÃI (mauudai) - đồng bộ mã khuyến mãi trang Khách hàng
-- ============================================================================
CREATE TABLE `mauudai` (
  `ma` VARCHAR(40) NOT NULL COMMENT 'Mã voucher (vd: MEVABE20K)',
  `mota` VARCHAR(255) NOT NULL COMMENT 'Mô tả điều kiện ưu đãi',
  `kieugiam` ENUM('tiencodinh', 'phantram') NOT NULL DEFAULT 'tiencodinh' COMMENT 'Kiểu giảm trực tiếp hoặc phần trăm',
  `giatri` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền giảm hoặc % giảm',
  `giamtoida` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Mức giảm tối đa (0 = không giới hạn)',
  `dontoithieu` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá trị đơn hàng tối thiểu để áp dụng',
  `danghoatdong` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Trạng thái kích hoạt (1 = Đang bật)',
  PRIMARY KEY (`ma`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Danh sách mã ưu đãi áp dụng khi thanh toán';

-- ============================================================================
-- 8. BẢNG GIỎ HÀNG (giohang) - thay cho cart_items
-- ============================================================================
CREATE TABLE `giohang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính dòng giỏ hàng',
  `emailkhachhang` VARCHAR(150) NOT NULL COMMENT 'Email khách hàng sở hữu giỏ hàng',
  `masanpham` VARCHAR(64) NOT NULL COMMENT 'Mã sản phẩm (liên kết sanpham.id)',
  `tensanpham` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên sản phẩm tại thời điểm thêm',
  `dongia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Đơn giá sản phẩm (VNĐ)',
  `soluong` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Số lượng đặt mua',
  `hinhanh` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Đường dẫn ảnh thu nhỏ sản phẩm',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật cuối',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_giohang_khach_sanpham` (`emailkhachhang`, `masanpham`),
  KEY `idx_giohang_sanpham` (`masanpham`),
  CONSTRAINT `fk_giohang_sanpham` FOREIGN KEY (`masanpham`) REFERENCES `sanpham` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Giỏ hàng mua sắm trực tuyến của khách hàng';

-- ============================================================================
-- 9. BẢNG ĐĂNG KÝ DỊCH VỤ (dangkydichvu) - thay cho service_bookings
-- ============================================================================
CREATE TABLE `dangkydichvu` (
  `id` VARCHAR(80) NOT NULL COMMENT 'Mã phiếu đăng ký dịch vụ',
  `madichvu` VARCHAR(64) NULL COMMENT 'Mã dịch vụ (liên kết dichvu.id)',
  `tendichvu` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên gói dịch vụ đã đặt',
  `ngay` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày đặt phiếu (dd/mm/yyyy)',
  `ngayhen` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày hẹn chăm sóc dự kiến',
  `khunggio` VARCHAR(50) NOT NULL DEFAULT '' COMMENT 'Khung giờ hẹn chăm sóc',
  `thoigiandat` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm đặt chuẩn ISO',
  `trangthai` ENUM('choxacnhan', 'daxacnhan', 'dathuhoi') NOT NULL DEFAULT 'choxacnhan' COMMENT 'Trạng thái xử lý nhân viên',
  `nguoixacnhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên nhân viên xác nhận',
  `emailxacnhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên xác nhận',
  `sdtxacnhan` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT nhân viên xác nhận',
  `thoigianxacnhan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm xác nhận',
  `nguoithuhoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên người thu hồi / hủy lịch',
  `emailthuhoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email người thu hồi',
  `sdtthuhoi` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT người thu hồi',
  `thoigianthuhoi` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm thu hồi',
  `loinhanthuhoi` TEXT NULL COMMENT 'Lý do / lời nhắn khi thu hồi',
  `khachdaxemthuhoi` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Khách hàng đã xem thông báo thu hồi',
  `trangthaithanhtoan` ENUM('', 'chuathanhtoan', 'dathanhtoan') NOT NULL DEFAULT '' COMMENT 'Trạng thái thanh toán sau khi xác nhận',
  `hinhthucthanhtoan` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Hình thức: Tiền mặt / Chuyển khoản VietQR',
  `thoigianthanhtoan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm khách hoàn tất thanh toán',
  `magiamgia` VARCHAR(40) NOT NULL DEFAULT '' COMMENT 'Mã ưu đãi đã áp dụng',
  `tiengiam` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền được giảm từ mã ưu đãi',
  `giagoc` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Giá niêm yết gốc gói dịch vụ',
  `gia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền thanh toán thực tế',
  `emailkhachhang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email khách hàng đặt lịch',
  `tenkhachhang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên khách hàng',
  `sdtkhachhang` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT khách hàng',
  `diachi` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ thực hiện dịch vụ',
  `thutu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  PRIMARY KEY (`id`),
  KEY `idx_dkdv_madichvu` (`madichvu`),
  KEY `idx_dkdv_emailkhach` (`emailkhachhang`),
  KEY `idx_dkdv_trangthai` (`trangthai`),
  CONSTRAINT `fk_dkdv_dichvu` FOREIGN KEY (`madichvu`) REFERENCES `dichvu` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lịch sử đăng ký và thanh toán dịch vụ của khách hàng';

-- ============================================================================
-- 10. BẢNG ĐƠN HÀNG (donhang) - thay cho product_orders
-- ============================================================================
CREATE TABLE `donhang` (
  `madon` VARCHAR(80) NOT NULL COMMENT 'Mã đơn hàng (vd: DH590080)',
  `ngay` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Ngày đặt đơn (dd/mm/yyyy)',
  `thoigiandat` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm đặt chuẩn ISO',
  `emailkhachhang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email khách hàng đặt đơn',
  `tenkhachhang` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên người nhận hàng',
  `sdtkhachhang` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại người nhận',
  `diachigiao` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Địa chỉ giao hàng',
  `trangthai` ENUM('choxacnhan', 'daxacnhan', 'dathuhoi') NOT NULL DEFAULT 'choxacnhan' COMMENT 'Trạng thái duyệt đơn',
  `nguoixacnhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên nhân viên xác nhận đơn',
  `emailxacnhan` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên xác nhận',
  `sdtxacnhan` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT nhân viên xác nhận',
  `thoigianxacnhan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm xác nhận đơn',
  `nguoithuhoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Tên người thu hồi / hủy đơn',
  `emailthuhoi` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email người thu hồi',
  `sdtthuhoi` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'SĐT người thu hồi',
  `thoigianthuhoi` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm thu hồi đơn',
  `loinhanthuhoi` TEXT NULL COMMENT 'Lý do thu hồi / hủy đơn',
  `khachdaxemthuhoi` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Khách hàng đã xem thông báo thu hồi',
  `trangthaithanhtoan` ENUM('', 'chuathanhtoan', 'dathanhtoan') NOT NULL DEFAULT '' COMMENT 'Trạng thái thanh toán',
  `hinhthucthanhtoan` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Hình thức: Tiền mặt / Chuyển khoản VietQR',
  `thoigianthanhtoan` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm hoàn tất thanh toán',
  `magiamgia` VARCHAR(40) NOT NULL DEFAULT '' COMMENT 'Mã ưu đãi áp dụng',
  `tiengiam` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Số tiền giảm theo mã ưu đãi',
  `tamtinh` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tổng tạm tính trước mã ưu đãi',
  `tongtien` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Tổng tiền khách hàng thanh toán',
  `thutu` INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
  PRIMARY KEY (`madon`),
  KEY `idx_donhang_emailkhach` (`emailkhachhang`),
  KEY `idx_donhang_trangthai` (`trangthai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Đơn đặt mua sản phẩm Mẹ và Bé';

-- ============================================================================
-- 11. BẢNG CHI TIẾT ĐƠN HÀNG (chitietdonhang) - thay cho product_order_items
-- ============================================================================
CREATE TABLE `chitietdonhang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Khóa chính dòng sản phẩm trong đơn',
  `madon` VARCHAR(80) NOT NULL COMMENT 'Mã đơn hàng (liên kết donhang.madon)',
  `masanpham` VARCHAR(64) NULL COMMENT 'Mã sản phẩm (liên kết sanpham.id)',
  `tensanpham` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Tên sản phẩm tại thời điểm đặt',
  `dongia` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Đơn giá tại thời điểm mua (VNĐ)',
  `soluong` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Số lượng mua',
  `thanhtien` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Thành tiền = dongia * soluong (VNĐ)',
  PRIMARY KEY (`id`),
  KEY `idx_ctdh_madon` (`madon`),
  KEY `idx_ctdh_masanpham` (`masanpham`),
  CONSTRAINT `fk_ctdh_donhang` FOREIGN KEY (`madon`) REFERENCES `donhang` (`madon`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_ctdh_sanpham` FOREIGN KEY (`masanpham`) REFERENCES `sanpham` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Chi tiết từng sản phẩm thuộc đơn hàng';

-- ============================================================================
-- 12. BẢNG CA TRỰC NHÂN VIÊN (catruc) - thay cho shifts
-- ============================================================================
CREATE TABLE `catruc` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'Mã phân ca trực',
  `ngay` VARCHAR(20) NOT NULL COMMENT 'Ngày trực (YYYY-MM-DD)',
  `tuandautuan` VARCHAR(20) NOT NULL COMMENT 'Ngày thứ 2 đầu tuần (YYYY-MM-DD)',
  `thu` VARCHAR(20) NOT NULL COMMENT 'Thứ trong tuần (Thứ 2..Chủ nhật)',
  `maca` ENUM('sang', 'chieu', 'toi') NOT NULL COMMENT 'Ca trực: sang, chieu, toi',
  `giotruc` VARCHAR(40) NOT NULL DEFAULT '' COMMENT 'Khung giờ trực',
  `tennhanvien` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Họ tên nhân viên trực',
  `sdtnhanvien` VARCHAR(30) NOT NULL DEFAULT '' COMMENT 'Số điện thoại nhân viên trực',
  `emailnhanvien` VARCHAR(150) NOT NULL DEFAULT '' COMMENT 'Email nhân viên trực',
  `ngaytao` VARCHAR(64) NOT NULL DEFAULT '' COMMENT 'Thời điểm tạo lịch trực',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_catruc_ngay_maca_email` (`ngay`, `maca`, `emailnhanvien`),
  KEY `idx_catruc_tuandautuan` (`tuandautuan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Lịch phân công ca trực của nhân viên';

-- ============================================================================
-- 13. BẢNG CẤU HÌNH HỆ THỐNG (cauhinh) - thay cho app_meta
-- ============================================================================
CREATE TABLE `cauhinh` (
  `khoa` VARCHAR(80) NOT NULL COMMENT 'Tên khóa cấu hình',
  `giatri` LONGTEXT NULL COMMENT 'Giá trị cấu hình',
  `mota` VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Giải thích ý nghĩa cấu hình',
  `ngaycapnhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Lần cập nhật cuối',
  PRIMARY KEY (`khoa`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Thông số cấu hình và tài khoản VietQR hệ thống';

-- ============================================================================
-- DỮ LIỆU KHỞI TẠO & CHUYỂN ĐỔI TỪ HỆ THỐNG CŨ (ĐÃ CHUẨN HÓA ĐỒNG BỘ)
-- ============================================================================

INSERT INTO `phanquyen` (`ma_quyen`, `ten_quyen`, `mota`) VALUES
('khachhang', 'Khách hàng', 'Xem dịch vụ/sản phẩm, đặt lịch chăm sóc, đặt mua giỏ hàng, áp mã ưu đãi và thanh toán VietQR/Tiền mặt.'),
('nhanvien', 'Nhân viên', 'Xem lịch ca trực cá nhân, tiếp nhận/xác nhận hoặc thu hồi yêu cầu đặt dịch vụ và đơn hàng.'),
('chucoso', 'Chủ cơ sở', 'Quản trị toàn bộ tài khoản, nhân sự, ca trực, danh mục dịch vụ, sản phẩm và thống kê doanh thu.');

-- Giữ nguyên tài khoản đã tạo trên CSDL cũ (id=1 admin, id=3 khách hàng Nhật Duy)
INSERT INTO `nguoidung` (`id`, `hoten`, `email`, `matkhau`, `vaitro`, `trangthai`, `ngaytao`, `ngaycapnhat`) VALUES
(1, 'Chủ Cơ Sở', 'admin', 'admin', 'chucoso', 'hoatdong', '2026-11-24 04:28:29', '2026-11-24 04:28:29'),
(3, 'Lâm Nguyễn Nhật Duy', 'lamnguyennhatduy27@gmail.com', '123123123', 'khachhang', 'hoatdong', '2026-11-24 04:31:57', '2026-11-24 04:31:57');

INSERT INTO `khachhang` (`id`, `nguoidung_id`, `email`, `hoten`, `sodienthoai`, `ngaysinh`, `diachi`, `anhdaidien`, `ngaycapnhat`) VALUES
(1, 3, 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', '2006-07-20', 'D5', '', '2026-11-24 04:32:52');

-- Cập nhật đầy đủ 9 dịch vụ với ảnh thật chuẩn hóa (assets/services/*.jpg)
INSERT INTO `dichvu` (`id`, `ten`, `danhmuc`, `doituong`, `diadiem`, `thoiluong`, `gia`, `giagoc`, `giamgia`, `danhgia`, `nhanthongso`, `nhangiamgia`, `loaihinhve`, `maunen`, `maunhan`, `motangan`, `mota`, `quyenloi`, `hinhanh`, `thutu`) VALUES
('tam-be', 'Tắm & Massage Bé Sơ Sinh', 'Chăm sóc Bé', 'Bé sơ sinh', 'Tại nhà', '60 phút', 280000, 350000, 20, 5.0, '60p · Tại nhà', 'GIẢM -20%', 'baby-bath', '#eff6ff', '#0284c7', 'Giúp bé thư giãn, ngủ ngon, kích thích tiêu hóa và phát triển cơ xương an toàn tại nhà.', 'Dịch vụ chăm sóc toàn diện cho bé yêu trong những năm tháng đầu đời ngay tại nhà dưới sự hỗ trợ của điều dưỡng viên.', '["Kiểm tra sức khỏe tổng quát và vệ sinh rốn, mắt, mũi, tai.","Massage kích thích tiêu hóa, giúp bé ngủ sâu giấc.","Tắm nước ấm pha thảo dược an toàn."]', 'assets/services/tam-be.jpg', 0),
('me-sau-sinh', 'Chăm Sóc Phục Hồi Mẹ Sau Sinh', 'Chăm sóc Mẹ', 'Mẹ sau sinh', 'Tại nhà', '90 phút', 590000, 720000, 18, 4.9, '90p · Chuyên sâu', 'BÁN CHẠY', 'mom-spa', '#fff1f6', '#ff4d8d', 'Phục hồi sức khỏe, massage body giảm nhức mỏi, xông hơi và chăm sóc da chuyên sâu.', 'Liệu trình chăm sóc sức khỏe và sắc đẹp chuyên sâu giúp mẹ nhanh chóng lấy lại vóc dáng và làm dịu cơn đau nhức.', '["Massage body giảm đau mỏi lưng, cổ, vai, gáy.","Xông hơi thảo dược giải độc cơ thể.","Hỗ trợ quấn bụng định hình vóc dáng."]', 'assets/services/me-sau-sinh.jpg', 1),
('thong-sua', 'Thông Tắc Tia Sữa Chuyên Sâu', 'Chăm sóc Mẹ', 'Mẹ sau sinh', 'Tại nhà', '60 phút', 450000, 520000, 13, 5.0, 'Siêu âm · Không đau', 'CẤP TỐC 1H', 'milk-care', '#fdf2f8', '#db2777', 'Xử lý nhanh chóng, triệt để tình trạng căng tức sữa, tắc tia sữa giúp mẹ cho con bú thuận lợi.', 'Giải pháp nhanh chóng và không đau giúp khơi thông nguồn sữa mẹ, phòng ngừa viêm tuyến vú.', '["Ứng dụng công nghệ sóng siêu âm hiện đại.","Kỹ thuật day ấn huyệt chuyên nghiệp.","Tư vấn dinh dưỡng và cách cho con bú đúng cách."]', 'assets/services/thong-sua.jpg', 2),
('boi-thuy-lieu', 'Bơi Thủy Liệu (Hydrotherapy)', 'Chăm sóc Bé', 'Bé sơ sinh', 'Tại cơ sở', '45 phút', 320000, 380000, 16, 4.9, '45p · Hồ riêng', 'YÊU THÍCH', 'hydro', '#ecfeff', '#0891b2', 'Giúp bé vận động từ sớm, phát triển chiều cao, tăng cường hệ miễn dịch và sự cứng cáp.', 'Phương pháp vận động dưới nước hiện đại giúp bé phát triển thể chất toàn diện từ giai đoạn sớm.', '["Tăng cường sự cứng cáp cho hệ cơ xương khớp.","Kích thích tuần hoàn máu và hệ hô hấp.","Giúp bé tự tin, mạnh dạn và ăn ngon miệng hơn."]', 'assets/services/boi-thuy-lieu.jpg', 3),
('massage-bau', 'Massage Bầu Thư Giãn', 'Chăm sóc Mẹ', 'Mẹ bầu', 'Tại nhà', '75 phút', 420000, 490000, 14, 4.9, '75p · Thảo dược', 'GIẢM -14%', 'prenatal', '#fdf4ff', '#a21caf', 'Giảm đau lưng, phù nề chân tay, giải tỏa căng thẳng cho mẹ trong suốt thai kỳ.', 'Liệu pháp chăm sóc đặc biệt dành riêng cho mẹ bầu nhằm xua tan mệt mỏi và phù nề thai kỳ.', '["Giảm đau nhức vùng thắt lưng và bắp chân.","Cải thiện chất lượng giấc ngủ cho mẹ bầu.","Tăng cường tuần hoàn máu nuôi dưỡng thai nhi tốt hơn."]', 'assets/services/massage-bau.jpg', 4),
('kham-nhi', 'Khám Sức Khỏe Trẻ Sơ Sinh', 'Y tế & Dinh dưỡng', 'Bé sơ sinh', 'Tại nhà', '45 phút', 390000, 450000, 13, 5.0, 'Bác sĩ nhi', 'CHUYÊN KHOA', 'pediatric', '#ecfdf5', '#059669', 'Bác sĩ nhi khoa thăm khám tổng quát tận nhà, theo dõi sát sao biểu đồ phát triển của bé.', 'Bác sĩ chuyên khoa nhi trực tiếp thăm khám định kỳ và tư vấn sức khỏe cho bé tại nhà.', '["Đánh giá biểu đồ tăng trưởng cân nặng và chiều cao.","Tư vấn tiêm chủng và phác đồ chăm sóc khoa học.","Phát hiện sớm các dấu hiệu bệnh lý thông thường."]', 'assets/services/kham-nhi.jpg', 5),
('dinh-duong', 'Tư Vấn Dinh Dưỡng Ăn Dặm', 'Y tế & Dinh dưỡng', 'Trẻ nhỏ', 'Tại cơ sở', '60 phút', 250000, 300000, 17, 4.8, 'Thực đơn 1:1', 'ĂN DẶM', 'nutrition', '#fefce8', '#ca8a04', 'Lên thực đơn khoa học, phù hợp theo từng giai đoạn phát triển hệ tiêu hóa của trẻ.', 'Xây dựng thực đơn ăn dặm khoa học, phù hợp với hệ tiêu hóa và sự phát triển từng tháng tuổi của bé.', '["Lên thực đơn chi tiết theo phương pháp hiện đại.","Hướng dẫn chế biến đồ ăn dặm giàu dưỡng chất.","Tư vấn xử lý tình trạng biếng ăn sinh lý ở trẻ."]', 'assets/services/dinh-duong.jpg', 6),
('xong-hoi', 'Xông Hơi Phục Hồi Sau Sinh', 'Chăm sóc Mẹ', 'Mẹ sau sinh', 'Tại cơ sở', '60 phút', 340000, 400000, 15, 4.9, 'Thảo mộc 100%', 'ƯU ĐÃI', 'herbal', '#fff7ed', '#ea580c', 'Liệu pháp thảo dược cổ truyền giúp mẹ đào thải độc tố, làm sạch và sáng hồng làn da.', 'Liệu pháp xông hơi thảo mộc tự nhiên giúp mẹ thư giãn tinh thần và làm đẹp da.', '["Đào thải độc tố qua tuyến mồ hôi hiệu quả.","Làm sạch lỗ chân lông và sáng hồng làn da.","Giảm nhanh các triệu chứng cảm mạo sau sinh."]', 'assets/services/xong-hoi.jpg', 7),
('bao-mau', 'Thuê Bảo Mẫu Chăm Trẻ', 'Chăm sóc Bé', 'Trẻ nhỏ', 'Tại nhà', '4 giờ / ca', 480000, 550000, 13, 4.9, 'Theo ca · Uy tín', 'TẬN TÂM', 'nanny', '#eef2ff', '#4f46e5', 'Cung cấp nhân sự uy tín, tận tâm hỗ trợ gia đình chăm sóc và trông nom bé theo giờ.', 'Dịch vụ cung cấp người chăm trẻ tận tâm, giàu kinh nghiệm giúp bố mẹ thảnh thơi thời gian.', '["Hỗ trợ trông nom, cho bé ăn và chơi cùng bé an toàn.","Nhân sự được kiểm tra lý lịch và đào tạo bài bản.","Linh hoạt thời gian theo giờ hoặc theo ca."]', 'assets/services/bao-mau.jpg', 8);

-- Cập nhật đầy đủ 12 sản phẩm với ảnh thật chuẩn hóa (assets/products/sp-001.jpg..sp-012.jpg)
INSERT INTO `sanpham` (`id`, `ma`, `ten`, `danhmuc`, `dotuoi`, `phanloai`, `vanchuyen`, `mienphiship`, `danhgia`, `gia`, `giagoc`, `giamgia`, `nhanthongso`, `nhangiamgia`, `quatang`, `loaihinhve`, `maunen`, `maunhan`, `mota`, `hinhanh`, `thutu`) VALUES
('001', '001', 'Sữa bột Aptamil Profutura KID Cesarbiotik 800g', 'Sữa & Dinh dưỡng', '1 - 3 tuổi', 'Hộp / Lon', 'Siêu tốc 1H', 1, 4.9, 695000, 820000, 15, '800g · Từ 2 tuổi', 'GIÁ TỐT', 'Tặng bình nước bé', 'milk-can', '#eff6ff', '#0284c7', 'Sữa công thức giàu dưỡng chất hỗ trợ hệ miễn dịch và tiêu hóa khỏe mạnh cho trẻ từ 1 đến 3 tuổi.', 'assets/products/sp-001.jpg', 0),
('002', '002', 'Thùng Sữa pha sẵn GrowPLUS+ Đỏ 180ml (48 hộp)', 'Sữa & Dinh dưỡng', '1 - 3 tuổi', 'Combo / Thùng', 'Giao nhanh trong ngày', 1, 4.8, 589000, 690000, 15, '180ml · 48 hộp', 'SALE -15%', 'Tặng balo mầm non', 'milk-pack', '#fef2f2', '#dc2626', 'Sữa dinh dưỡng pha sẵn tiện lợi giúp bé tăng cân khỏe mạnh, hỗ trợ phát triển chiều cao và trí não.', 'assets/products/sp-002.jpg', 1),
('003', '003', 'Combo 2 lốc Sữa dinh dưỡng pha sẵn cho bé 110ml', 'Sữa & Dinh dưỡng', '1 - 3 tuổi', 'Combo / Thùng', 'Siêu tốc 1H', 1, 4.8, 96000, 120000, 20, '110ml · 8 hộp', 'GIẢM SỐC', '', 'milk-pack', '#f0fdf4', '#16a34a', 'Hương vị thơm ngon dễ uống, bổ sung vitamin D3, Canxi và DHA cần thiết mỗi ngày cho trẻ nhỏ.', 'assets/products/sp-003.jpg', 2),
('004', '004', 'Tã dán sơ sinh Huggies Skin Perfect NB 70 miếng', 'Tã & Bỉm', '0 - 6 tháng', 'Gói / Bịch', 'Siêu tốc 1H', 1, 4.9, 265000, 315000, 16, 'NB · 70 miếng', 'BÁN CHẠY', '', 'diaper', '#fdf2f8', '#db2777', 'Bề mặt mềm mịn chuẩn da bé sơ sinh, thấm hút vượt trội và thoáng khí giúp hạn chế hăm tã tối đa.', 'assets/products/sp-004.jpg', 3),
('005', '005', 'Combo 2 bịch Tã quần Bobby Extra Soft-Dry size L', 'Tã & Bỉm', '6 - 12 tháng', 'Combo / Thùng', 'Siêu tốc 1H', 1, 4.7, 478000, 590000, 19, 'Size L · 108M', 'COMBO', 'Tặng khăn ướt 80 tờ', 'diaper', '#ecfeff', '#0891b2', 'Lõi nén siêu mỏng 3mm thoáng mát, đai chun co giãn êm ái giúp bé thoải mái vận động cả ngày dài.', 'assets/products/sp-005.jpg', 4),
('006', '006', 'Bình sữa Pigeon PP Plus cổ rộng 240ml (Kèm núm ty)', 'Bình sữa & Ăn dặm', '0 - 6 tháng', 'Dụng cụ', 'Siêu tốc 1H', 0, 4.9, 249000, 295000, 16, '240ml · BPA Free', 'CHÍNH HÃNG', '', 'bottle', '#fffbeb', '#d97706', 'Chất liệu nhựa PP an toàn không chứa BPA, núm ty silicone siêu mềm mô phỏng bầu ngực mẹ.', 'assets/products/sp-006.jpg', 5),
('007', '007', 'Máy hâm sữa & tiệt trùng đa năng Moaz BéBé', 'Bình sữa & Ăn dặm', '0 - 6 tháng', 'Dụng cụ', 'Giao nhanh trong ngày', 1, 4.8, 890000, 1120000, 21, 'Đa năng · BH 12T', 'SALE -21%', 'Tặng cọ rửa bình', 'warmer', '#f5f3ff', '#7c3aed', 'Giữ nhiệt sữa ổn định, rã đông sữa mẹ nhẹ nhàng và tiệt trùng hơi nước nhanh chóng cho bình sữa bé.', 'assets/products/sp-007.jpg', 6),
('008', '008', 'Bột ăn dặm hữu cơ HiPP vị Gạo Sữa Chuối Đào 250g', 'Bình sữa & Ăn dặm', '6 - 12 tháng', 'Hộp / Lon', 'Siêu tốc 1H', 0, 4.8, 135000, 155000, 13, '250g · Từ 6 tháng', 'HỮU CƠ', '', 'cereal', '#fefce8', '#ca8a04', 'Nguyên liệu hữu cơ tự nhiên, mịn mượt dễ tiêu hóa giúp bé tập ăn dặm hào hứng trong giai đoạn đầu.', 'assets/products/sp-008.jpg', 7),
('009', '009', 'Sữa tắm gội dịu nhẹ toàn thân Cetaphil Baby 400ml', 'Chăm sóc da & Tắm gội', '0 - 6 tháng', 'Chai / Tuýp', 'Siêu tốc 1H', 1, 4.9, 225000, 270000, 17, '400ml · Không cay', 'YÊU THÍCH', '', 'wash', '#eff6ff', '#2563eb', 'Chiết xuất hoa cúc Calendula hữu cơ làm sạch nhẹ nhàng, dưỡng ẩm và bảo vệ làn da nhạy cảm của trẻ sơ sinh.', 'assets/products/sp-009.jpg', 8),
('010', '010', 'Combo 3 gói Khăn ướt em bé Mamamy không mùi (300 tờ)', 'Chăm sóc da & Tắm gội', '0 - 6 tháng', 'Combo / Thùng', 'Siêu tốc 1H', 1, 4.8, 119000, 148000, 20, '300 tờ · Tinh khiết', 'GIẢM 20%', 'Tặng gói nhỏ 20 tờ', 'wipes', '#fdf2f8', '#e11d48', 'Vải không dệt dày mịn không xơ bông, sử dụng nước tinh khiết EDI an toàn lau mặt và da cho trẻ nhỏ.', 'assets/products/sp-010.jpg', 9),
('011', '011', 'Sữa bầu Morinaga Nhật Bản vị Trà Sữa (Hộp 12 gói)', 'Mẹ bầu & Sau sinh', 'Mẹ bầu & Sau sinh', 'Hộp / Lon', 'Giao nhanh trong ngày', 1, 4.9, 245000, 285000, 14, '12 gói · Ít đường', 'MẸ BẦU', '', 'milk-can', '#fff1f2', '#be185d', 'Giàu Axit Folic, Sắt, Canxi và DHA giúp mẹ bầu khỏe khoắn, hạn chế tăng cân quá mức và hỗ trợ thai nhi.', 'assets/products/sp-011.jpg', 10),
('012', '012', 'Máy hút sữa điện đôi rảnh tay êm ái cho mẹ sau sinh', 'Mẹ bầu & Sau sinh', 'Mẹ bầu & Sau sinh', 'Dụng cụ', 'Giao nhanh trong ngày', 1, 4.9, 1290000, 1650000, 22, 'Điện đôi · Không dây', 'SALE -22%', 'Tặng 20 túi trữ sữa', 'breast-pump', '#fdf4ff', '#a21caf', 'Lực hút êm nhẹ mô phỏng nhịp bú tự nhiên của bé, hỗ trợ kích sữa và dự trữ sữa mẹ tiện lợi.', 'assets/products/sp-012.jpg', 11);

-- 3 mã ưu đãi mua sắm đồng bộ với giao diện Khách hàng
INSERT INTO `mauudai` (`ma`, `mota`, `kieugiam`, `giatri`, `giamtoida`, `dontoithieu`, `danghoatdong`) VALUES
('MEVABE20K', 'Giảm 20.000đ đơn từ 150.000đ', 'tiencodinh', 20000, 20000, 150000, 1),
('SIEUHOI50K', 'Giảm 50.000đ đơn từ 450.000đ', 'tiencodinh', 50000, 50000, 450000, 1),
('CHAMSOC10', 'Giảm 10% (tối đa 80.000đ)', 'phantram', 10, 80000, 100000, 1);

-- Chuyển đổi dữ liệu lịch đặt dịch vụ & đơn hàng hiện có từ CSDL cũ
INSERT INTO `dangkydichvu` (`id`, `madichvu`, `tendichvu`, `ngay`, `ngayhen`, `khunggio`, `thoigiandat`, `trangthai`, `nguoixacnhan`, `emailxacnhan`, `sdtxacnhan`, `thoigianxacnhan`, `nguoithuhoi`, `emailthuhoi`, `sdtthuhoi`, `thoigianthuhoi`, `loinhanthuhoi`, `khachdaxemthuhoi`, `trangthaithanhtoan`, `hinhthucthanhtoan`, `thoigianthanhtoan`, `magiamgia`, `tiengiam`, `giagoc`, `gia`, `emailkhachhang`, `tenkhachhang`, `sdtkhachhang`, `diachi`, `thutu`) VALUES
('bk_1795523587519_672k', 'thong-sua', 'Thông Tắc Tia Sữa Chuyên Sâu', '11/24/2026', '', '', '2026-11-24T12:33:07.519Z', 'choxacnhan', '', '', '', '', '', '', '', '', '', 1, '', '', '', '', 0, 520000, 450000, 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', 'D5', 0);

INSERT INTO `donhang` (`madon`, `ngay`, `thoigiandat`, `emailkhachhang`, `tenkhachhang`, `sdtkhachhang`, `diachigiao`, `trangthai`, `nguoixacnhan`, `emailxacnhan`, `sdtxacnhan`, `thoigianxacnhan`, `nguoithuhoi`, `emailthuhoi`, `sdtthuhoi`, `thoigianthuhoi`, `loinhanthuhoi`, `khachdaxemthuhoi`, `trangthaithanhtoan`, `hinhthucthanhtoan`, `thoigianthanhtoan`, `magiamgia`, `tiengiam`, `tamtinh`, `tongtien`, `thutu`) VALUES
('DH590080', '11/24/2026', '2026-11-24T12:33:10.080Z', 'lamnguyennhatduy27@gmail.com', 'Lâm Nguyễn Nhật Duy', '0326483623', 'D5', 'choxacnhan', '', '', '', '', '', '', '', '', '', 1, '', '', '', '', 0, 989000, 989000, 0);

INSERT INTO `chitietdonhang` (`id`, `madon`, `masanpham`, `tensanpham`, `dongia`, `soluong`, `thanhtien`) VALUES
(1, 'DH590080', '002', 'Thùng Sữa pha sẵn GrowPLUS+ Đỏ 180ml (48 hộp)', 589000, 1, 589000),
(2, 'DH590080', '004', 'Tã dán sơ sinh Huggies Skin Perfect NB 70 miếng', 265000, 1, 265000),
(3, 'DH590080', '008', 'Bột ăn dặm hữu cơ HiPP vị Gạo Sữa Chuối Đào 250g', 135000, 1, 135000);

INSERT INTO `cauhinh` (`khoa`, `giatri`, `mota`) VALUES
('da_khoi_tao', '1', 'Đánh dấu cơ sở dữ liệu đã nạp dữ liệu mẫu và ảnh chuẩn hóa'),
('phien_ban_csdl', '2026.12.12-vn', 'Phiên bản chuẩn hóa hoàn toàn sang bảng tiếng Việt'),
('vietqr_nganhang', 'Agribank', 'Ngân hàng nhận chuyển khoản VietQR'),
('vietqr_chutaikhoan', 'LAM NGUYEN NHAT DUY', 'Tên chủ tài khoản nhận chuyển khoản'),
('vietqr_sotaikhoan', '7404205175793', 'Số tài khoản Agribank VietQR');

-- ============================================================================
-- VIEW & TRIGGER HỖ TRỢ QUẢN LÝ NHANH TRONG PHPMYADMIN
-- ============================================================================

CREATE VIEW `v_donhang_chitiet` AS
SELECT
  dh.`madon`,
  dh.`ngay`,
  dh.`tenkhachhang`,
  dh.`sdtkhachhang`,
  dh.`diachigiao`,
  COUNT(ct.`id`) AS `so_loai_sanpham`,
  COALESCE(SUM(ct.`soluong`), 0) AS `tong_so_luong`,
  dh.`magiamgia`,
  dh.`tiengiam`,
  dh.`tongtien`,
  dh.`trangthai`,
  dh.`trangthaithanhtoan`,
  dh.`hinhthucthanhtoan`
FROM `donhang` dh
LEFT JOIN `chitietdonhang` ct ON ct.`madon` = dh.`madon`
GROUP BY
  dh.`madon`, dh.`ngay`, dh.`tenkhachhang`, dh.`sdtkhachhang`, dh.`diachigiao`,
  dh.`magiamgia`, dh.`tiengiam`, dh.`tongtien`, dh.`trangthai`,
  dh.`trangthaithanhtoan`, dh.`hinhthucthanhtoan`;

CREATE VIEW `v_lichhen_dichvu` AS
SELECT
  dk.`id` AS `ma_dang_ky`,
  dk.`madichvu`,
  dk.`tendichvu`,
  dv.`danhmuc`,
  dv.`diadiem`,
  dk.`ngay`,
  dk.`ngayhen`,
  dk.`khunggio`,
  dk.`tenkhachhang`,
  dk.`sdtkhachhang`,
  dk.`diachi`,
  dk.`gia`,
  dk.`trangthai`,
  dk.`nguoixacnhan`,
  dk.`trangthaithanhtoan`,
  dk.`hinhthucthanhtoan`
FROM `dangkydichvu` dk
LEFT JOIN `dichvu` dv ON dv.`id` = dk.`madichvu`;

DELIMITER //
CREATE TRIGGER `trg_nguoidung_sau_them`
AFTER INSERT ON `nguoidung`
FOR EACH ROW
BEGIN
  IF NEW.`vaitro` = 'nhanvien' THEN
    INSERT IGNORE INTO `nhanvien` (`nguoidung_id`, `email`, `hoten`)
    VALUES (NEW.`id`, NEW.`email`, NEW.`hoten`);
  ELSEIF NEW.`vaitro` = 'khachhang' THEN
    INSERT IGNORE INTO `khachhang` (`nguoidung_id`, `email`, `hoten`)
    VALUES (NEW.`id`, NEW.`email`, NEW.`hoten`);
  END IF;
END //
DELIMITER ;

SET FOREIGN_KEY_CHECKS = 1;
