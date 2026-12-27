<?php
declare(strict_types=1);

/**
 * API Xác thực & Phân quyền (Khu 01: 01_tai_khoan, 01_khach_hang, 01_nhan_vien, 01_phan_quyen)
 * Hỗ trợ:
 *   - GET  ?action=session  : Kiểm tra phiên đăng nhập hiện tại
 *   - POST action=login     : Đăng nhập cho cả 3 vai trò (khachhang, nhanvien, chucoso)
 *   - POST action=register  : Đăng ký tài khoản khách hàng mới
 *   - POST action=forgot    : Đặt lại mật khẩu khi quên
 *   - POST action=logout    : Đăng xuất và hủy phiên PHP
 */

require_once __DIR__ . '/db.php';

khoiTaoApiJson();
khoiDongPhien();

$pdo = ketNoiCSDL();
$phuongThuc = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

/**
 * Tìm một bản ghi tài khoản đầy đủ theo email/tên đăng nhập hoặc số điện thoại.
 */
function timTaiKhoanDayDu(PDO $pdo, string $dinhDanh): ?array
{
    $sach = trim($dinhDanh);
    if ($sach === '') {
        return null;
    }

    $sql = "
        SELECT
            tk.`id`,
            tk.`ho_ten`,
            tk.`ten_dang_nhap`,
            tk.`mat_khau`,
            tk.`vai_tro`,
            tk.`trang_thai`,
            COALESCE(kh.`so_dien_thoai`, nv.`so_dien_thoai`, '') AS `so_dien_thoai`,
            COALESCE(kh.`ngay_sinh`, '') AS `ngay_sinh`,
            COALESCE(kh.`dia_chi`, '') AS `dia_chi`,
            COALESCE(nv.`chuyen_mon`, '') AS `chuyen_mon`,
            COALESCE(nv.`khu_vuc`, '') AS `khu_vuc`,
            COALESCE(kh.`anh_dai_dien`, nv.`anh_dai_dien`, '') AS `anh_dai_dien`
        FROM `01_tai_khoan` tk
        LEFT JOIN `01_khach_hang` kh ON kh.`tai_khoan_id` = tk.`id` OR LOWER(kh.`email`) = LOWER(tk.`ten_dang_nhap`)
        LEFT JOIN `01_nhan_vien`  nv ON nv.`tai_khoan_id` = tk.`id` OR LOWER(nv.`email`) = LOWER(tk.`ten_dang_nhap`)
        WHERE LOWER(tk.`ten_dang_nhap`) = LOWER(:dinh_danh_1)
           OR (kh.`so_dien_thoai` <> '' AND kh.`so_dien_thoai` = :dinh_danh_2)
           OR (nv.`so_dien_thoai` <> '' AND nv.`so_dien_thoai` = :dinh_danh_3)
        LIMIT 1
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':dinh_danh_1' => $sach,
        ':dinh_danh_2' => $sach,
        ':dinh_danh_3' => $sach,
    ]);
    $row = $stmt->fetch();
    return $row !== false ? $row : null;
}

/**
 * Chuẩn hóa đối tượng người dùng trả về khớp 100% với cấu trúc frontend JS.
 */
function chuanHoaNguoiDungTraVe(array $row): array
{
    return [
        'id'          => (int) $row['id'],
        'hoten'       => (string) ($row['ho_ten'] ?? ''),
        'email'       => (string) ($row['ten_dang_nhap'] ?? ''),
        'vaitro'      => (string) ($row['vai_tro'] ?? 'khachhang'),
        'sodienthoai' => (string) ($row['so_dien_thoai'] ?? ''),
        'ngaysinh'    => (string) ($row['ngay_sinh'] ?? ''),
        'diachi'      => (string) ($row['dia_chi'] ?? ''),
        'chuyenmon'   => (string) ($row['chuyen_mon'] ?? ''),
        'khuvuc'      => (string) ($row['khu_vuc'] ?? ''),
        'anhdaidien'  => (string) ($row['anh_dai_dien'] ?? ''),
    ];
}

if ($phuongThuc === 'GET') {
    $action = (string) ($_GET['action'] ?? 'session');
    if ($action === 'session') {
        $phien = $_SESSION['mevabe_user'] ?? null;
        if (is_array($phien) && !empty($phien['email'])) {
            $moiNhat = timTaiKhoanDayDu($pdo, (string) $phien['email']);
            if ($moiNhat !== null && ($moiNhat['trang_thai'] ?? 'hoatdong') === 'hoatdong') {
                $nd = chuanHoaNguoiDungTraVe($moiNhat);
                $_SESSION['mevabe_user'] = $nd;
                traJson(['ok' => true, 'dangnhap' => true, 'nguoidung' => $nd]);
            }
        }
        traJson(['ok' => true, 'dangnhap' => false, 'nguoidung' => null]);
    }
    traJson(['ok' => false, 'thongbao' => 'Yêu cầu GET không hợp lệ.'], 400);
}

if ($phuongThuc !== 'POST') {
    traJson(['ok' => false, 'thongbao' => 'Phương thức không được hỗ trợ.'], 405);
}

$body = docDuLieuJson();
$action = (string) ($body['action'] ?? $_GET['action'] ?? '');

// 1. ĐĂNG NHẬP
if ($action === 'login') {
    $taiKhoan = trim((string) ($body['taikhoan'] ?? $body['email'] ?? ''));
    $matKhau  = (string) ($body['matkhau'] ?? '');

    if ($taiKhoan === '' || $matKhau === '') {
        traJson(['ok' => false, 'thongbao' => 'Vui lòng nhập đầy đủ tài khoản và mật khẩu!'], 400);
    }

    $row = timTaiKhoanDayDu($pdo, $taiKhoan);
    if ($row === null || (string) $row['mat_khau'] !== $matKhau) {
        traJson(['ok' => false, 'thongbao' => 'Sai thông tin đăng nhập hoặc mật khẩu!'], 401);
    }

    if (($row['trang_thai'] ?? 'hoatdong') !== 'hoatdong') {
        traJson(['ok' => false, 'thongbao' => 'Tài khoản này hiện đang bị tạm khóa!'], 403);
    }

    $nd = chuanHoaNguoiDungTraVe($row);
    $_SESSION['mevabe_user'] = $nd;

    traJson([
        'ok'        => true,
        'thongbao'  => 'Đăng nhập thành công.',
        'nguoidung' => $nd,
    ]);
}

// 2. ĐĂNG KÝ KHÁCH HÀNG MỚI
if ($action === 'register') {
    $hoTen       = trim((string) ($body['hoten'] ?? ''));
    $emailHoacSdt = trim((string) ($body['email'] ?? $body['taikhoan'] ?? ''));
    $matKhau     = (string) ($body['matkhau'] ?? '');

    if ($hoTen === '' || $emailHoacSdt === '' || $matKhau === '') {
        traJson(['ok' => false, 'thongbao' => 'Vui lòng nhập đầy đủ họ tên, email/SĐT và mật khẩu!'], 400);
    }

    if (timTaiKhoanDayDu($pdo, $emailHoacSdt) !== null) {
        traJson(['ok' => false, 'thongbao' => 'Tài khoản, email hoặc số điện thoại này đã tồn tại!'], 409);
    }

    $laSoDienThoai = (bool) preg_match('/^0\d{8,10}$/', $emailHoacSdt);
    $soDienThoai   = $laSoDienThoai ? $emailHoacSdt : trim((string) ($body['sodienthoai'] ?? ''));

    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('
            INSERT INTO `01_tai_khoan` (`ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`, `trang_thai`)
            VALUES (:hoten, :tendangnhap, :matkhau, :vaitro, :trangthai)
        ');
        $stmt->execute([
            ':hoten'       => $hoTen,
            ':tendangnhap' => $emailHoacSdt,
            ':matkhau'     => $matKhau,
            ':vaitro'      => 'khachhang',
            ':trangthai'   => 'hoatdong',
        ]);
        $tkId = (int) $pdo->lastInsertId();

        // Trigger trg_01_tai_khoan_sau_them đã tạo dòng trong 01_khach_hang; đồng bộ thêm SĐT/hồ sơ
        $upsertKH = $pdo->prepare('
            INSERT INTO `01_khach_hang` (`tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `ngay_sinh`, `dia_chi`, `anh_dai_dien`)
            VALUES (:tk_id, :email, :hoten, :sdt, :ngaysinh, :diachi, :anh)
            ON DUPLICATE KEY UPDATE
                `tai_khoan_id`  = VALUES(`tai_khoan_id`),
                `ho_ten`        = VALUES(`ho_ten`),
                `so_dien_thoai` = IF(VALUES(`so_dien_thoai`) <> "", VALUES(`so_dien_thoai`), `so_dien_thoai`)
        ');
        $upsertKH->execute([
            ':tk_id'    => $tkId,
            ':email'    => $emailHoacSdt,
            ':hoten'    => $hoTen,
            ':sdt'      => $soDienThoai,
            ':ngaysinh' => '',
            ':diachi'   => '',
            ':anh'      => '',
        ]);

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    $moiTao = timTaiKhoanDayDu($pdo, $emailHoacSdt);
    traJson([
        'ok'        => true,
        'thongbao'  => 'Đăng ký tài khoản khách hàng thành công.',
        'nguoidung' => $moiTao !== null ? chuanHoaNguoiDungTraVe($moiTao) : [
            'hoten' => $hoTen, 'email' => $emailHoacSdt, 'vaitro' => 'khachhang', 'sodienthoai' => $soDienThoai,
        ],
    ], 201);
}

// 3. QUÊN MẬT KHẨU
if ($action === 'forgot') {
    $taiKhoan   = trim((string) ($body['taikhoan'] ?? $body['email'] ?? ''));
    $matKhauMoi = (string) ($body['matkhaumoi'] ?? $body['matkhau'] ?? '');

    if ($taiKhoan === '' || $matKhauMoi === '') {
        traJson(['ok' => false, 'thongbao' => 'Vui lòng nhập tài khoản và mật khẩu mới!'], 400);
    }

    $row = timTaiKhoanDayDu($pdo, $taiKhoan);
    if ($row === null) {
        traJson(['ok' => false, 'thongbao' => 'Không tìm thấy tài khoản với email hoặc SĐT này!'], 404);
    }

    $upd = $pdo->prepare('UPDATE `01_tai_khoan` SET `mat_khau` = :mk WHERE `id` = :id');
    $upd->execute([
        ':mk' => $matKhauMoi,
        ':id' => (int) $row['id'],
    ]);

    traJson([
        'ok'        => true,
        'thongbao'  => 'Cập nhật mật khẩu thành công.',
        'nguoidung' => chuanHoaNguoiDungTraVe($row),
    ]);
}

// 4. ĐĂNG XUẤT
if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], (bool) $params['secure'], (bool) $params['httponly']);
    }
    session_destroy();
    traJson(['ok' => true, 'thongbao' => 'Đã đăng xuất khỏi hệ thống.']);
}

traJson(['ok' => false, 'thongbao' => 'Hành động không hợp lệ: ' . $action], 400);
