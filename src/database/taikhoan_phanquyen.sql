-- Cơ sở dữ liệu đơn giản quản lý Tài khoản, Mật khẩu và 3 Phân quyền
-- Phân quyền: Khách hàng (khachhang), Nhân viên (nhanvien), Chủ cơ sở (chucoso)
-- Tương thích MySQL 8.x / MariaDB 10.x (XAMPP / phpMyAdmin)

CREATE DATABASE IF NOT EXISTS mevabe_taikhoan
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE mevabe_taikhoan;

-- 1. Bảng Phân quyền (3 nhóm quyền chính)
CREATE TABLE IF NOT EXISTS phanquyen (
    ma_quyen VARCHAR(20) PRIMARY KEY,
    ten_quyen VARCHAR(80) NOT NULL,
    mota VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO phanquyen (ma_quyen, ten_quyen, mota) VALUES
('khachhang', 'Khách hàng', 'Xem sản phẩm/dịch vụ, đặt mua hàng và đặt lịch chăm sóc'),
('nhanvien',  'Nhân viên',  'Xác nhận đơn hàng, lịch hẹn dịch vụ và đăng ký ca trực'),
('chucoso',   'Chủ cơ sở',  'Quản trị toàn hệ thống, quản lý nhân sự, dịch vụ, sản phẩm và báo cáo');

-- 2. Bảng Tài khoản & Mật khẩu (lưu chung cho cả 3 phân quyền)
-- Lưu ý: Dữ liệu mẫu bên dưới dùng mật khẩu văn bản thuần để minh họa học tập; khi triển khai thực tế cần lưu chuỗi mã hóa (hash).
CREATE TABLE IF NOT EXISTS taikhoan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hoten VARCHAR(150) NOT NULL,
    tendangnhap VARCHAR(150) NOT NULL UNIQUE COMMENT 'Email, SĐT hoặc tên đăng nhập',
    matkhau VARCHAR(255) NOT NULL,
    vaitro VARCHAR(20) NOT NULL DEFAULT 'khachhang',
    nguoitao_id INT NULL COMMENT 'ID Chủ cơ sở tạo tài khoản (nếu có)',
    trangthai TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1: Hoạt động, 0: Khóa',
    ngaytao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_taikhoan_phanquyen
        FOREIGN KEY (vaitro) REFERENCES phanquyen(ma_quyen)
        ON UPDATE CASCADE,
    CONSTRAINT fk_taikhoan_nguoitao
        FOREIGN KEY (nguoitao_id) REFERENCES taikhoan(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng Nhân viên (lưu hồ sơ nhân viên do Chủ cơ sở quản lý)
CREATE TABLE IF NOT EXISTS nhanvien (
    id INT AUTO_INCREMENT PRIMARY KEY,
    taikhoan_id INT NOT NULL UNIQUE,
    hoten VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    sodienthoai VARCHAR(30) NOT NULL DEFAULT '',
    chuyenmon VARCHAR(150) NOT NULL DEFAULT '',
    khuvuc VARCHAR(255) NOT NULL DEFAULT '',
    ngaytao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_nhanvien_taikhoan
        FOREIGN KEY (taikhoan_id) REFERENCES taikhoan(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Trigger: Khi thêm tài khoản có vai trò 'nhanvien' vào bảng taikhoan -> tự động lưu vào bảng nhanvien
DROP TRIGGER IF EXISTS trg_tu_dong_luu_nhan_vien;
DROP PROCEDURE IF EXISTS sp_chucoso_tao_nhanvien;

DELIMITER //

CREATE TRIGGER trg_tu_dong_luu_nhan_vien
AFTER INSERT ON taikhoan
FOR EACH ROW
BEGIN
    IF NEW.vaitro = 'nhanvien' THEN
        INSERT INTO nhanvien (taikhoan_id, hoten, email)
        VALUES (NEW.id, NEW.hoten, NEW.tendangnhap)
        ON DUPLICATE KEY UPDATE
            hoten = VALUES(hoten),
            email = VALUES(email);
    END IF;
END //

-- 5. Thủ tục chuẩn để Chủ cơ sở tạo tài khoản cho Nhân viên (tự kiểm tra quyền 'chucoso' và lưu cả taikhoan + nhanvien)
CREATE PROCEDURE sp_chucoso_tao_nhanvien(
    IN p_chucoso_id INT,
    IN p_hoten VARCHAR(150),
    IN p_email VARCHAR(150),
    IN p_matkhau VARCHAR(255),
    IN p_sodienthoai VARCHAR(30),
    IN p_chuyenmon VARCHAR(150),
    IN p_khuvuc VARCHAR(255)
)
BEGIN
    DECLARE v_quyen_nguoitao VARCHAR(20);
    DECLARE v_taikhoan_id INT;

    SELECT vaitro INTO v_quyen_nguoitao
    FROM taikhoan
    WHERE id = p_chucoso_id
    LIMIT 1;

    IF v_quyen_nguoitao IS NULL OR v_quyen_nguoitao <> 'chucoso' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Chỉ tài khoản Chủ cơ sở (chucoso) mới được phép tạo tài khoản nhân viên.';
    END IF;

    IF EXISTS (SELECT 1 FROM taikhoan WHERE LOWER(tendangnhap) = LOWER(TRIM(p_email))) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Email hoặc tên đăng nhập nhân viên đã tồn tại.';
    END IF;

    START TRANSACTION;

    INSERT INTO taikhoan (hoten, tendangnhap, matkhau, vaitro, nguoitao_id)
    VALUES (TRIM(p_hoten), LOWER(TRIM(p_email)), p_matkhau, 'nhanvien', p_chucoso_id);

    SET v_taikhoan_id = LAST_INSERT_ID();

    -- Trigger trg_tu_dong_luu_nhan_vien đã tạo dòng trong nhanvien; cập nhật bổ sung thông tin chuyên môn
    UPDATE nhanvien
    SET sodienthoai = COALESCE(p_sodienthoai, ''),
        chuyenmon = COALESCE(p_chuyenmon, ''),
        khuvuc = COALESCE(p_khuvuc, '')
    WHERE taikhoan_id = v_taikhoan_id;

    COMMIT;
END //

DELIMITER ;

-- 6. Dữ liệu mẫu cho cả 3 phân quyền (Chủ cơ sở -> Nhân viên tự lưu vào bảng nhanvien)
INSERT IGNORE INTO taikhoan (hoten, tendangnhap, matkhau, vaitro) VALUES
('Chủ cơ sở (Admin)', 'admin', 'admin', 'chucoso'),
('Nguyễn Minh Anh', 'khachhang@mevabe.vn', '123456', 'khachhang');

-- Chủ cơ sở tạo tài khoản nhân viên (tự động kích hoạt trigger lưu vào bảng nhanvien)
INSERT IGNORE INTO taikhoan (hoten, tendangnhap, matkhau, vaitro, nguoitao_id)
SELECT 'Trần Thu Thảo', 'nv.thao@mevabe.vn', '123456', 'nhanvien', id
FROM taikhoan
WHERE tendangnhap = 'admin'
LIMIT 1;

UPDATE nhanvien
SET sodienthoai = '0901234567',
    chuyenmon = 'Điều dưỡng tắm bé & Thông tia sữa',
    khuvuc = 'TP. Trà Vinh'
WHERE email = 'nv.thao@mevabe.vn' AND sodienthoai = '';

-- Ví dụ sử dụng thủ tục khi Chủ cơ sở (id = 1) tạo thêm nhân viên mới:
-- CALL sp_chucoso_tao_nhanvien(1, 'Lê Ngọc Hân', 'nv.han@mevabe.vn', '123456', '0912345678', 'Chăm sóc mẹ sau sinh', 'Trà Vinh');

-- Truy vấn kiểm tra dữ liệu:
-- SELECT tk.id, tk.hoten, tk.tendangnhap, tk.vaitro, pq.ten_quyen FROM taikhoan tk JOIN phanquyen pq ON tk.vaitro = pq.ma_quyen;
-- SELECT * FROM nhanvien;
