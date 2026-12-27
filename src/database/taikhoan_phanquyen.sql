-- ============================================================================
-- KHU 01: TÀI KHOẢN, MẬT KHẨU & 3 PHÂN QUYỀN HỆ THỐNG MẸ & BÉ
-- Đồng bộ 100% tên bảng & cột với mevabe_db.sql (01_phan_quyen, 01_tai_khoan,
-- 01_khach_hang, 01_nhan_vien) — Tương thích MySQL 8.x / MariaDB 10.x (XAMPP)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `mevabe_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mevabe_db`;
SET NAMES utf8mb4;

-- === KHU 01: TÀI KHOẢN & PHÂN QUYỀN ===

CREATE TABLE IF NOT EXISTS `01_phan_quyen` (
  `ma_quyen` VARCHAR(30) NOT NULL,
  `ten_quyen` VARCHAR(100) NOT NULL,
  `mo_ta` VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`ma_quyen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `01_phan_quyen` (`ma_quyen`, `ten_quyen`, `mo_ta`) VALUES
('khachhang', 'Khách hàng', 'Xem dịch vụ/sản phẩm, đặt lịch chăm sóc, đặt mua giỏ hàng, áp mã ưu đãi và thanh toán Tiền mặt/VietQR.'),
('nhanvien',  'Nhân viên',  'Xác nhận hoặc thu hồi đơn hàng/dịch vụ, xem hồ sơ khách hàng, đăng ký lịch ca trực tuần và cập nhật hồ sơ cá nhân.'),
('chucoso',   'Chủ cơ sở',  'Quản trị toàn bộ tài khoản, nhân sự, dịch vụ, sản phẩm, ca trực, báo cáo thống kê và thông tin cơ sở.');

CREATE TABLE IF NOT EXISTS `01_tai_khoan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ho_ten` VARCHAR(150) NOT NULL,
  `ten_dang_nhap` VARCHAR(150) NOT NULL,
  `mat_khau` VARCHAR(255) NOT NULL,
  `vai_tro` VARCHAR(30) NOT NULL DEFAULT 'khachhang',
  `nguoi_tao_id` INT UNSIGNED NULL,
  `trang_thai` ENUM('hoatdong', 'tamkhoa') NOT NULL DEFAULT 'hoatdong',
  `ngay_tao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_taikhoan_tendangnhap` (`ten_dang_nhap`),
  KEY `idx_01_taikhoan_vaitro` (`vai_tro`),
  CONSTRAINT `fk_01_taikhoan_phanquyen` FOREIGN KEY (`vai_tro`) REFERENCES `01_phan_quyen` (`ma_quyen`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_01_taikhoan_nguoitao` FOREIGN KEY (`nguoi_tao_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `01_khach_hang` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tai_khoan_id` INT UNSIGNED NULL,
  `email` VARCHAR(150) NOT NULL,
  `ho_ten` VARCHAR(150) NOT NULL DEFAULT '',
  `so_dien_thoai` VARCHAR(30) NOT NULL DEFAULT '',
  `ngay_sinh` VARCHAR(20) NOT NULL DEFAULT '',
  `dia_chi` VARCHAR(255) NOT NULL DEFAULT '',
  `anh_dai_dien` LONGTEXT NULL,
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_khachhang_email` (`email`),
  UNIQUE KEY `uq_01_khachhang_taikhoan` (`tai_khoan_id`),
  CONSTRAINT `fk_01_khachhang_taikhoan` FOREIGN KEY (`tai_khoan_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `01_nhan_vien` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tai_khoan_id` INT UNSIGNED NULL,
  `email` VARCHAR(150) NOT NULL,
  `ho_ten` VARCHAR(150) NOT NULL DEFAULT '',
  `so_dien_thoai` VARCHAR(30) NOT NULL DEFAULT '',
  `chuyen_mon` VARCHAR(150) NOT NULL DEFAULT 'Chăm sóc Mẹ & Bé',
  `khu_vuc` VARCHAR(200) NOT NULL DEFAULT 'Đường D5, Hòa Thuận, Trà Vinh',
  `anh_dai_dien` LONGTEXT NULL,
  `ngay_tao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_01_nhanvien_email` (`email`),
  UNIQUE KEY `uq_01_nhanvien_taikhoan` (`tai_khoan_id`),
  CONSTRAINT `fk_01_nhanvien_taikhoan` FOREIGN KEY (`tai_khoan_id`) REFERENCES `01_tai_khoan` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TRIGGER IF EXISTS `trg_01_tai_khoan_sau_them`;
DROP PROCEDURE IF EXISTS `sp_chucoso_tao_nhanvien`;

DELIMITER //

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

-- Dữ liệu mẫu cơ bản cho 3 phân quyền (trùng lặp sẽ tự bỏ qua nhờ INSERT IGNORE)
INSERT IGNORE INTO `01_tai_khoan` (`ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`) VALUES
('Chủ Cơ Sở',           'admin',                        'admin',     'chucoso'),
('Lâm Nguyễn Nhật Duy', 'lamnguyennhatduy27@gmail.com', '123123123', 'khachhang'),
('Nguyễn Minh Anh',     'khachhang@mevabe.vn',          '123456',    'khachhang');

INSERT IGNORE INTO `01_tai_khoan` (`ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`, `nguoi_tao_id`)
SELECT 'Trần Thu Thảo', 'nv.thao@mevabe.vn', '123456', 'nhanvien', `id`
FROM `01_tai_khoan`
WHERE `ten_dang_nhap` = 'admin'
LIMIT 1;

-- Truy vấn kiểm tra nhanh:
-- SELECT tk.id, tk.ho_ten, tk.ten_dang_nhap, tk.vai_tro, pq.ten_quyen
-- FROM `01_tai_khoan` tk
-- JOIN `01_phan_quyen` pq ON tk.vai_tro = pq.ma_quyen;
