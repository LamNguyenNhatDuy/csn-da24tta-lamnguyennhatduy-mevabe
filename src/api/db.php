<?php
declare(strict_types=1);

/**
 * Cấu hình kết nối CSDL MySQL/MariaDB (mevabe_db) bằng PDO
 * và các hàm tiện ích dùng chung cho tầng API PHP của website Mẹ & Bé.
 */

error_reporting(E_ALL);
ini_set('display_errors', '0');

const DB_HOST    = '127.0.0.1';
const DB_PORT    = '3306';
const DB_NAME    = 'mevabe_db';
const DB_USER    = 'root';
const DB_PASS    = '';
const DB_CHARSET = 'utf8mb4';

/**
 * Thiết lập header JSON chuẩn và bắt ngoại lệ toàn cục
 * để đảm bảo API luôn trả về JSON sạch, không lộ warning/HTML.
 */
function khoiTaoApiJson(): void
{
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('X-Content-Type-Options: nosniff');
    }

    set_exception_handler(static function (Throwable $e): void {
        traJson([
            'ok'       => false,
            'thongbao' => 'Lỗi máy chủ khi xử lý dữ liệu: ' . $e->getMessage(),
        ], 500);
    });
}

/**
 * Trả dữ liệu JSON chuẩn UTF-8 và kết thúc request.
 */
function traJson(array $duLieu, int $maTrangThai = 200): never
{
    if (!headers_sent()) {
        http_response_code($maTrangThai);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($duLieu, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Đọc body JSON từ request POST/PUT/DELETE.
 */
function docDuLieuJson(): array
{
    $tho = file_get_contents('php://input');
    if ($tho === false || trim($tho) === '') {
        return [];
    }
    $giaiMa = json_decode($tho, true);
    return is_array($giaiMa) ? $giaiMa : [];
}

/**
 * Tạo và tái sử dụng kết nối PDO tới mevabe_db (bật exception & tắt emulate prepares).
 */
function ketNoiCSDL(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        DB_HOST,
        DB_PORT,
        DB_NAME,
        DB_CHARSET
    );

    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    $pdo->exec('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
    return $pdo;
}

/**
 * Khởi động phiên PHP session an toàn (dùng cho src/api/auth.php).
 */
function khoiDongPhien(): void
{
    if (session_status() === PHP_SESSION_NONE && !headers_sent()) {
        session_name('MEVABE_SESSID');
        session_start();
    }
}

/**
 * Chuyển chuỗi tiếng Việt có dấu thành mã slug không dấu an toàn (dùng sinh ma_danh_muc mới).
 */
function taoSlugKhongDau(string $chuoi): string
{
    $bang = [
        'à'=>'a','á'=>'a','ạ'=>'a','ả'=>'a','ã'=>'a','â'=>'a','ầ'=>'a','ấ'=>'a','ậ'=>'a','ẩ'=>'a','ẫ'=>'a','ă'=>'a','ằ'=>'a','ắ'=>'a','ặ'=>'a','ẳ'=>'a','ẵ'=>'a',
        'è'=>'e','é'=>'e','ẹ'=>'e','ẻ'=>'e','ẽ'=>'e','ê'=>'e','ề'=>'e','ế'=>'e','ệ'=>'e','ể'=>'e','ễ'=>'e',
        'ì'=>'i','í'=>'i','ị'=>'i','ỉ'=>'i','ĩ'=>'i',
        'ò'=>'o','ó'=>'o','ọ'=>'o','ỏ'=>'o','õ'=>'o','ô'=>'o','ồ'=>'o','ố'=>'o','ộ'=>'o','ổ'=>'o','ỗ'=>'o','ơ'=>'o','ờ'=>'o','ớ'=>'o','ợ'=>'o','ở'=>'o','ỡ'=>'o',
        'ù'=>'u','ú'=>'u','ụ'=>'u','ủ'=>'u','ũ'=>'u','ư'=>'u','ừ'=>'u','ứ'=>'u','ự'=>'u','ử'=>'u','ữ'=>'u',
        'ỳ'=>'y','ý'=>'y','ỵ'=>'y','ỷ'=>'y','ỹ'=>'y','đ'=>'d',
        'À'=>'a','Á'=>'a','Ạ'=>'a','Ả'=>'a','Ã'=>'a','Â'=>'a','Ầ'=>'a','Ấ'=>'a','Ậ'=>'a','Ẩ'=>'a','Ẫ'=>'a','Ă'=>'a','Ằ'=>'a','Ắ'=>'a','Ặ'=>'a','Ẳ'=>'a','Ẵ'=>'a',
        'È'=>'e','É'=>'e','Ẹ'=>'e','Ẻ'=>'e','Ẽ'=>'e','Ê'=>'e','Ề'=>'e','Ế'=>'e','Ệ'=>'e','Ể'=>'e','Ễ'=>'e',
        'Ì'=>'i','Í'=>'i','Ị'=>'i','Ỉ'=>'i','Ĩ'=>'i',
        'Ò'=>'o','Ó'=>'o','Ọ'=>'o','Ỏ'=>'o','Õ'=>'o','Ô'=>'o','Ồ'=>'o','Ố'=>'o','Ộ'=>'o','Ổ'=>'o','Ỗ'=>'o','Ơ'=>'o','Ờ'=>'o','Ớ'=>'o','Ợ'=>'o','Ở'=>'o','Ỡ'=>'o',
        'Ù'=>'u','Ú'=>'u','Ụ'=>'u','Ủ'=>'u','Ũ'=>'u','Ư'=>'u','Ừ'=>'u','Ứ'=>'u','Ự'=>'u','Ử'=>'u','Ữ'=>'u',
        'Ỳ'=>'y','Ý'=>'y','Ỵ'=>'y','Ỷ'=>'y','Ỹ'=>'y','Đ'=>'d',
    ];
    $sach = strtr(trim($chuoi), $bang);
    $sach = strtolower($sach);
    $sach = preg_replace('/[^a-z0-9]+/', '-', $sach) ?? '';
    return trim($sach, '-');
}

/**
 * Tìm hoặc tự động tạo mã danh mục hợp lệ trong bảng 02_danh_muc.
 */
function damBaoMaDanhMuc(PDO $pdo, string $loai, string $tenDanhMuc): ?string
{
    $ten = trim($tenDanhMuc);
    if ($ten === '') {
        return null;
    }

    $stmt = $pdo->prepare('SELECT `ma_danh_muc` FROM `02_danh_muc` WHERE `loai` = :loai AND LOWER(`ten_danh_muc`) = LOWER(:ten) LIMIT 1');
    $stmt->execute([':loai' => $loai, ':ten' => $ten]);
    $ma = $stmt->fetchColumn();
    if ($ma !== false && $ma !== null) {
        return (string) $ma;
    }

    $tienTo = $loai === 'dichvu' ? 'dm-dv-' : 'dm-sp-';
    $slug = taoSlugKhongDau($ten);
    $maMoi = substr($tienTo . ($slug !== '' ? $slug : 'khac'), 0, 64);

    $stmtThuTu = $pdo->prepare('SELECT COALESCE(MAX(`thu_tu`), 0) + 1 FROM `02_danh_muc` WHERE `loai` = :loai');
    $stmtThuTu->execute([':loai' => $loai]);
    $thuTu = (int) $stmtThuTu->fetchColumn();

    $ins = $pdo->prepare('INSERT IGNORE INTO `02_danh_muc` (`ma_danh_muc`, `ten_danh_muc`, `loai`, `mo_ta`, `thu_tu`) VALUES (:ma, :ten, :loai, :mota, :thutu)');
    $ins->execute([
        ':ma'    => $maMoi,
        ':ten'   => $ten,
        ':loai'  => $loai,
        ':mota'  => 'Danh mục ' . $ten,
        ':thutu' => $thuTu,
    ]);

    return $maMoi;
}

/**
 * Tìm ID khách hàng trong 01_khach_hang theo email hoặc số điện thoại.
 */
function timKhachHangId(PDO $pdo, string $email, string $sdt = ''): ?int
{
    $emailSach = trim($email);
    if ($emailSach !== '') {
        $stmt = $pdo->prepare('SELECT `id` FROM `01_khach_hang` WHERE LOWER(`email`) = LOWER(:email) LIMIT 1');
        $stmt->execute([':email' => $emailSach]);
        $id = $stmt->fetchColumn();
        if ($id !== false && $id !== null) {
            return (int) $id;
        }
    }

    $sdtSach = trim($sdt);
    if ($sdtSach !== '') {
        $stmt = $pdo->prepare('SELECT `id` FROM `01_khach_hang` WHERE `so_dien_thoai` = :sdt LIMIT 1');
        $stmt->execute([':sdt' => $sdtSach]);
        $id = $stmt->fetchColumn();
        if ($id !== false && $id !== null) {
            return (int) $id;
        }
    }

    return null;
}

/**
 * Tìm ID nhân viên trong 01_nhan_vien theo email, SĐT hoặc họ tên.
 */
function timNhanVienId(PDO $pdo, string $email, string $sdt = '', string $hoTen = ''): ?int
{
    $emailSach = trim($email);
    if ($emailSach !== '') {
        $stmt = $pdo->prepare('SELECT `id` FROM `01_nhan_vien` WHERE LOWER(`email`) = LOWER(:email) LIMIT 1');
        $stmt->execute([':email' => $emailSach]);
        $id = $stmt->fetchColumn();
        if ($id !== false && $id !== null) {
            return (int) $id;
        }
    }

    $sdtSach = trim($sdt);
    if ($sdtSach !== '') {
        $stmt = $pdo->prepare('SELECT `id` FROM `01_nhan_vien` WHERE `so_dien_thoai` = :sdt LIMIT 1');
        $stmt->execute([':sdt' => $sdtSach]);
        $id = $stmt->fetchColumn();
        if ($id !== false && $id !== null) {
            return (int) $id;
        }
    }

    $tenSach = trim($hoTen);
    if ($tenSach !== '') {
        $stmt = $pdo->prepare('SELECT `id` FROM `01_nhan_vien` WHERE LOWER(`ho_ten`) = LOWER(:ten) LIMIT 1');
        $stmt->execute([':ten' => $tenSach]);
        $id = $stmt->fetchColumn();
        if ($id !== false && $id !== null) {
            return (int) $id;
        }
    }

    return null;
}

/**
 * Kiểm tra trạng thái hợp lệ cho đơn hàng / đăng ký dịch vụ.
 */
function chuanHoaTrangThaiYeuCau(string $trangThai): string
{
    $sach = trim($trangThai);
    return in_array($sach, ['choxacnhan', 'daxacnhan', 'dathuhoi'], true) ? $sach : 'choxacnhan';
}

/**
 * Kiểm tra trạng thái thanh toán hợp lệ.
 */
function chuanHoaTrangThaiThanhToan(string $trangThai): string
{
    $sach = trim($trangThai);
    return in_array($sach, ['', 'chuathanhtoan', 'dathanhtoan'], true) ? $sach : '';
}

/**
 * Nếu người dùng gọi trực tiếp api/db.php trên trình duyệt -> trả về trạng thái kết nối JSON.
 */
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    khoiTaoApiJson();
    $pdo = ketNoiCSDL();
    $soBang = (int) $pdo->query("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '" . DB_NAME . "' AND table_type = 'BASE TABLE'")->fetchColumn();
    traJson([
        'ok'      => true,
        'csdl'    => DB_NAME,
        'so_bang' => $soBang,
        'thongbao'=> 'Kết nối PDO tới cơ sở dữ liệu ' . DB_NAME . ' thành công.',
    ]);
}
