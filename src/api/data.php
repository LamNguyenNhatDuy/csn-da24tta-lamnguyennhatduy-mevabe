<?php
declare(strict_types=1);

/**
 * API Dữ liệu Nghiệp vụ Tổng hợp cho Website Mẹ & Bé (PDO + Prepared Statements)
 * Kết nối trực tiếp với toàn bộ 16 bảng phân khu (01_ → 05_) của CSDL mevabe_db:
 *   - GET  ?action=bootstrap          : Tải toàn bộ dữ liệu đồng bộ sang frontend
 *   - POST action=save_nguoidung      : Lưu 01_tai_khoan + 01_khach_hang + 01_nhan_vien
 *   - POST action=save_nhanvien       : Lưu 01_nhan_vien
 *   - POST action=save_dichvu         : Lưu 02_dich_vu (+ 02_danh_muc)
 *   - POST action=save_sanpham        : Lưu 02_san_pham (+ 02_danh_muc)
 *   - POST action=save_giohang        : Lưu 05_gio_hang theo email khách hàng
 *   - POST action=save_donhang        : Lưu 03_don_hang + 03_chi_tiet_don_hang
 *   - POST action=save_dangkydichvu   : Lưu 03_dang_ky_dich_vu
 *   - POST action=save_catruc         : Lưu 04_lich_ca_truc (kèm ho_ten_nhan_vien)
 *   - POST action=save_thongtincoso   : Lưu 05_thong_tin_co_so (+ 05_cau_hinh_he_thong)
 */

require_once __DIR__ . '/db.php';

khoiTaoApiJson();
$pdo = ketNoiCSDL();
$phuongThuc = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

/**
 * Chuẩn hóa đường dẫn ảnh tương đối gọn khi lưu vào CSDL.
 */
function rutGonAnhLuu(string $duongDan): string
{
    $tho = trim($duongDan);
    if ($tho === '') {
        return '';
    }
    if (stripos($tho, 'data:') === 0 || stripos($tho, 'blob:') === 0) {
        return $tho;
    }
    $boQuery = preg_replace('/[?#].*$/', '', $tho) ?? $tho;
    if (preg_match('#(?:^|/)(assets/.+)$#i', $boQuery, $m)) {
        return $m[1];
    }
    return $tho;
}

/**
 * Lấy tập hợp giá trị khóa chính hiện có của một bảng (hỗ trợ kiểm tra FK nhanh).
 */
function layTapKhoa(PDO $pdo, string $bang, string $cot): array
{
    $stmt = $pdo->query("SELECT `{$cot}` FROM `{$bang}`");
    $ketQua = [];
    foreach ($stmt->fetchAll(PDO::FETCH_COLUMN) as $val) {
        $ketQua[strtolower((string) $val)] = (string) $val;
    }
    return $ketQua;
}

/**
 * Kiểm tra định dạng ngày YYYY-MM-DD hợp lệ cho cột DATE.
 */
function chuanHoaNgayDate(string $ngay): ?string
{
    $sach = trim($ngay);
    if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $sach)) {
        return $sach;
    }
    return null;
}

/**
 * Đọc toàn bộ dữ liệu chuẩn từ 16 bảng trong mevabe_db để nạp lên giao diện web.
 */
function taiToanBoDuLieu(PDO $pdo): array
{
    // Khu 01: Tài khoản & Hồ sơ (gộp thông tin từ 01_tai_khoan + 01_khach_hang + 01_nhan_vien)
    $dsTaiKhoan = $pdo->query("
        SELECT
            tk.`id`,
            tk.`ho_ten`,
            tk.`ten_dang_nhap`,
            tk.`mat_khau`,
            tk.`vai_tro`,
            COALESCE(kh.`so_dien_thoai`, nv.`so_dien_thoai`, '') AS `so_dien_thoai`,
            COALESCE(kh.`ngay_sinh`, '') AS `ngay_sinh`,
            COALESCE(kh.`dia_chi`, '') AS `dia_chi`,
            COALESCE(nv.`chuyen_mon`, '') AS `chuyen_mon`,
            COALESCE(nv.`khu_vuc`, '') AS `khu_vuc`,
            COALESCE(kh.`anh_dai_dien`, nv.`anh_dai_dien`, '') AS `anh_dai_dien`
        FROM `01_tai_khoan` tk
        LEFT JOIN `01_khach_hang` kh ON kh.`tai_khoan_id` = tk.`id` OR LOWER(kh.`email`) = LOWER(tk.`ten_dang_nhap`)
        LEFT JOIN `01_nhan_vien`  nv ON nv.`tai_khoan_id` = tk.`id` OR LOWER(nv.`email`) = LOWER(tk.`ten_dang_nhap`)
        ORDER BY tk.`id` ASC
    ")->fetchAll();

    $nguoiDung = [];
    foreach ($dsTaiKhoan as $row) {
        $nguoiDung[] = [
            'id'          => (int) $row['id'],
            'hoten'       => (string) $row['ho_ten'],
            'email'       => (string) $row['ten_dang_nhap'],
            'matkhau'     => (string) $row['mat_khau'],
            'vaitro'      => (string) $row['vai_tro'],
            'sodienthoai' => (string) $row['so_dien_thoai'],
            'ngaysinh'    => (string) $row['ngay_sinh'],
            'diachi'      => (string) $row['dia_chi'],
            'chuyenmon'   => (string) $row['chuyen_mon'],
            'khuvuc'      => (string) $row['khu_vuc'],
            'anhdaidien'  => (string) $row['anh_dai_dien'],
        ];
    }

    $dsNhanVienRows = $pdo->query("
        SELECT `id`, `email`, `ho_ten`, `so_dien_thoai`, `chuyen_mon`, `khu_vuc`, `anh_dai_dien`
        FROM `01_nhan_vien`
        ORDER BY `id` ASC
    ")->fetchAll();

    $nhanVien = [];
    foreach ($dsNhanVienRows as $row) {
        $nhanVien[] = [
            'id'          => (int) $row['id'],
            'email'       => (string) $row['email'],
            'hoten'       => (string) $row['ho_ten'],
            'sodienthoai' => (string) $row['so_dien_thoai'],
            'chuyenmon'   => (string) $row['chuyen_mon'],
            'khuvuc'      => (string) $row['khu_vuc'],
            'anhdaidien'  => (string) ($row['anh_dai_dien'] ?? ''),
        ];
    }

    // Khu 02: Danh mục, Dịch vụ & Sản phẩm
    $danhMuc = $pdo->query("
        SELECT `ma_danh_muc`, `ten_danh_muc`, `loai`, `mo_ta`, `thu_tu`
        FROM `02_danh_muc`
        ORDER BY `loai` ASC, `thu_tu` ASC
    ")->fetchAll();

    $dsDichVuRows = $pdo->query("
        SELECT * FROM `02_dich_vu`
        ORDER BY `thu_tu` ASC, `id` ASC
    ")->fetchAll();

    $dichVu = [];
    foreach ($dsDichVuRows as $row) {
        $quyenLoi = [];
        if (!empty($row['quyen_loi'])) {
            $giaiMa = json_decode((string) $row['quyen_loi'], true);
            if (is_array($giaiMa)) {
                $quyenLoi = array_values($giaiMa);
            }
        }
        $dichVu[] = [
            'id'          => (string) $row['id'],
            'ten'         => (string) $row['ten_dich_vu'],
            'danhmuc'     => (string) $row['danh_muc'],
            'doituong'    => (string) $row['doi_tuong'],
            'diadiem'     => (string) $row['dia_diem'],
            'thoiluong'   => (string) $row['thoi_luong'],
            'gia'         => (int) $row['gia'],
            'giagoc'      => (int) $row['gia_goc'],
            'giamgia'     => (int) $row['giam_gia'],
            'danhgia'     => (float) $row['danh_gia'],
            'nhanthongso' => (string) $row['nhan_thong_so'],
            'nhangiamgia' => (string) $row['nhan_giam_gia'],
            'loaihinhve'  => (string) $row['loai_hinh_ve'],
            'maunen'      => (string) $row['mau_nen'],
            'maunhan'     => (string) $row['mau_nhan'],
            'motangan'    => (string) ($row['mo_ta_ngan'] ?? ''),
            'mota'        => (string) ($row['mo_ta'] ?? ''),
            'quyenloi'    => $quyenLoi,
            'hinhanh'     => (string) ($row['hinh_anh'] ?? ''),
        ];
    }

    $dsSanPhamRows = $pdo->query("
        SELECT * FROM `02_san_pham`
        ORDER BY `thu_tu` ASC, `id` ASC
    ")->fetchAll();

    $sanPham = [];
    $anhTheoMaSP = [];
    foreach ($dsSanPhamRows as $row) {
        $anh = (string) ($row['hinh_anh'] ?? '');
        $anhTheoMaSP[(string) $row['id']] = $anh;
        $sanPham[] = [
            'id'          => (string) $row['id'],
            'ma'          => (string) $row['ma_san_pham'],
            'ten'         => (string) $row['ten_san_pham'],
            'danhmuc'     => (string) $row['danh_muc'],
            'dotuoi'      => (string) $row['do_tuoi'],
            'phanloai'    => (string) $row['phan_loai'],
            'vanchuyen'   => (string) $row['van_chuyen'],
            'mienphiship' => (bool) $row['mien_phi_ship'],
            'danhgia'     => (float) $row['danh_gia'],
            'gia'         => (int) $row['gia'],
            'giagoc'      => (int) $row['gia_goc'],
            'giamgia'     => (int) $row['giam_gia'],
            'nhanthongso' => (string) $row['nhan_thong_so'],
            'nhangiamgia' => (string) $row['nhan_giam_gia'],
            'quatang'     => (string) $row['qua_tang'],
            'loaihinhve'  => (string) $row['loai_hinh_ve'],
            'maunen'      => (string) $row['mau_nen'],
            'maunhan'     => (string) $row['mau_nhan'],
            'mota'        => (string) ($row['mo_ta'] ?? ''),
            'hinhanh'     => $anh,
        ];
    }

    // Khu 03: Đơn hàng + Chi tiết đơn hàng & Đăng ký dịch vụ
    $ctRows = $pdo->query("
        SELECT `id`, `ma_don`, `san_pham_id`, `ma_san_pham`, `ten_san_pham`, `don_gia`, `so_luong`
        FROM `03_chi_tiet_don_hang`
        ORDER BY `id` ASC
    ")->fetchAll();

    $chiTietTheoDon = [];
    foreach ($ctRows as $ct) {
        $spId = (string) ($ct['san_pham_id'] ?? $ct['ma_san_pham'] ?? '');
        $chiTietTheoDon[(string) $ct['ma_don']][] = [
            'id'      => $spId,
            'ma'      => (string) ($ct['ma_san_pham'] ?: $spId),
            'ten'     => (string) $ct['ten_san_pham'],
            'gia'     => (int) $ct['don_gia'],
            'soluong' => (int) $ct['so_luong'],
            'hinhanh' => $anhTheoMaSP[$spId] ?? '',
        ];
    }

    $donHangRows = $pdo->query("
        SELECT * FROM `03_don_hang`
        ORDER BY `thu_tu` ASC, `thoi_gian_dat` DESC
    ")->fetchAll();

    $donHang = [];
    foreach ($donHangRows as $dh) {
        $maDon = (string) $dh['ma_don'];
        $donHang[] = [
            'madon'              => $maDon,
            'ngay'               => (string) $dh['ngay_dat'],
            'thoigiandat'        => (string) $dh['thoi_gian_dat'],
            'emailkhachhang'     => (string) $dh['email_khach_hang'],
            'tenkhachhang'       => (string) $dh['ten_khach_hang'],
            'sdtkhachhang'       => (string) $dh['sdt_khach_hang'],
            'diachigiao'         => (string) $dh['dia_chi_giao'],
            'danhsachsanpham'    => $chiTietTheoDon[$maDon] ?? [],
            'trangthai'          => (string) $dh['trang_thai'],
            'nguoixacnhan'       => (string) $dh['nguoi_xac_nhan'],
            'emailxacnhan'       => (string) $dh['email_xac_nhan'],
            'sdtxacnhan'         => (string) $dh['sdt_xac_nhan'],
            'thoigianxacnhan'    => (string) $dh['thoi_gian_xac_nhan'],
            'nguoithuhoi'        => (string) $dh['nguoi_thu_hoi'],
            'emailthuhoi'        => (string) $dh['email_thu_hoi'],
            'sdtthuhoi'          => (string) $dh['sdt_thu_hoi'],
            'thoigianthuhoi'     => (string) $dh['thoi_gian_thu_hoi'],
            'loinhanthuhoi'      => (string) ($dh['loi_nhan_thu_hoi'] ?? ''),
            'khachdaxemthuhoi'   => (bool) $dh['khach_da_xem_thu_hoi'],
            'trangthaithanhtoan' => (string) $dh['trang_thai_thanh_toan'],
            'hinhthucthanhtoan'  => (string) $dh['hinh_thuc_thanh_toan'],
            'thoigianthanhtoan'  => (string) $dh['thoi_gian_thanh_toan'],
            'magiamgia'          => (string) ($dh['ma_giam_gia'] ?? ''),
            'tiengiam'           => (int) $dh['tien_giam'],
            'tamtinh'            => (int) $dh['tam_tinh'],
            'tongtien'           => (int) $dh['tong_tien'],
        ];
    }

    $dkRows = $pdo->query("
        SELECT * FROM `03_dang_ky_dich_vu`
        ORDER BY `thu_tu` ASC, `thoi_gian_dat` DESC
    ")->fetchAll();

    $dangKyDichVu = [];
    foreach ($dkRows as $dk) {
        $dangKyDichVu[] = [
            'id'                 => (string) $dk['id'],
            'madichvu'           => (string) ($dk['dich_vu_id'] ?? ''),
            'ten'                => (string) $dk['ten_dich_vu'],
            'ngay'               => (string) $dk['ngay_dat'],
            'ngayhen'            => (string) $dk['ngay_hen'],
            'khunggio'           => (string) $dk['khung_gio'],
            'thoigiandat'        => (string) $dk['thoi_gian_dat'],
            'trangthai'          => (string) $dk['trang_thai'],
            'nguoixacnhan'       => (string) $dk['nguoi_xac_nhan'],
            'emailxacnhan'       => (string) $dk['email_xac_nhan'],
            'sdtxacnhan'         => (string) $dk['sdt_xac_nhan'],
            'thoigianxacnhan'    => (string) $dk['thoi_gian_xac_nhan'],
            'nguoithuhoi'        => (string) $dk['nguoi_thu_hoi'],
            'emailthuhoi'        => (string) $dk['email_thu_hoi'],
            'sdtthuhoi'          => (string) $dk['sdt_thu_hoi'],
            'thoigianthuhoi'     => (string) $dk['thoi_gian_thu_hoi'],
            'loinhanthuhoi'      => (string) ($dk['loi_nhan_thu_hoi'] ?? ''),
            'khachdaxemthuhoi'   => (bool) $dk['khach_da_xem_thu_hoi'],
            'trangthaithanhtoan' => (string) $dk['trang_thai_thanh_toan'],
            'hinhthucthanhtoan'  => (string) $dk['hinh_thuc_thanh_toan'],
            'thoigianthanhtoan'  => (string) $dk['thoi_gian_thanh_toan'],
            'emailkhachhang'     => (string) $dk['email_khach_hang'],
            'tenkhachhang'       => (string) $dk['ten_khach_hang'],
            'sdtkhachhang'       => (string) $dk['sdt_khach_hang'],
            'diachi'             => (string) $dk['dia_chi'],
            'magiamgia'          => (string) ($dk['ma_giam_gia'] ?? ''),
            'tiengiam'           => (int) $dk['tien_giam'],
            'giagoc'             => (int) $dk['gia_goc'],
            'gia'                => (int) $dk['gia_thanh_toan'],
        ];
    }

    // Khu 04: Khung ca trực & Lịch ca trực
    $khungCaRows = $pdo->query("
        SELECT `ma_ca`, `ten_ca`, `gio_bat_dau`, `gio_ket_thuc`, `so_gio`
        FROM `04_khung_ca_truc`
        ORDER BY FIELD(`ma_ca`, 'sang', 'chieu', 'toi')
    ")->fetchAll();

    $khungCaTruc = [];
    foreach ($khungCaRows as $kc) {
        $khungCaTruc[] = [
            'ma'      => (string) $kc['ma_ca'],
            'nhan'    => (string) $kc['ten_ca'],
            'batdau'  => (string) $kc['gio_bat_dau'],
            'ketthuc' => (string) $kc['gio_ket_thuc'],
            'sogio'   => (float) $kc['so_gio'],
        ];
    }

    $caRows = $pdo->query("
        SELECT * FROM `04_lich_ca_truc`
        ORDER BY `ngay_truc` ASC, FIELD(`ma_ca`, 'sang', 'chieu', 'toi')
    ")->fetchAll();

    $caTruc = [];
    foreach ($caRows as $ca) {
        $caTruc[] = [
            'id'            => (string) $ca['ma_ban_ghi'],
            'ngay'          => (string) $ca['ngay_truc'],
            'tuandautuan'   => (string) $ca['tuan_dau_tuan'],
            'thu'           => (string) $ca['thu'],
            'maca'          => (string) $ca['ma_ca'],
            'giotruc'       => (string) $ca['gio_truc'],
            'nhanvien'      => (string) $ca['ho_ten_nhan_vien'],
            'sdtnhanvien'   => (string) $ca['sdt_nhan_vien'],
            'emailnhanvien' => (string) $ca['email_nhan_vien'],
            'ngaytao'       => (string) $ca['ngay_tao'],
        ];
    }

    // Khu 05: Thông tin cơ sở, Mã ưu đãi & Giỏ hàng
    $coSoRow = $pdo->query("SELECT * FROM `05_thong_tin_co_so` ORDER BY `id` ASC LIMIT 1")->fetch();
    $thongTinCoSo = $coSoRow !== false ? [
        'id'           => (int) $coSoRow['id'],
        'ten'          => (string) $coSoRow['ten_co_so'],
        'diachi'       => (string) $coSoRow['dia_chi'],
        'duongdaynong' => (string) $coSoRow['hotline'],
        'giolamviec'   => (string) $coSoRow['gio_lam_viec'],
        'chucoso'      => (string) $coSoRow['chu_co_so'],
        'taikhoan'     => (string) $coSoRow['tai_khoan_quan_tri'],
        'trangthai'    => (string) $coSoRow['trang_thai'],
        'nganHang'     => (string) $coSoRow['ngan_hang_vietqr'],
        'chuTaiKhoan'  => (string) $coSoRow['chu_tai_khoan_vietqr'],
        'soTaiKhoan'   => (string) $coSoRow['so_tai_khoan_vietqr'],
        'duongDanQR'   => (string) $coSoRow['anh_vietqr'],
    ] : null;

    $uuDaiRows = $pdo->query("SELECT * FROM `05_ma_uu_dai` WHERE `dang_hoat_dong` = 1")->fetchAll();
    $maUuDai = [];
    foreach ($uuDaiRows as $ud) {
        $ma = strtoupper((string) $ud['ma_uu_dai']);
        $maUuDai[$ma] = [
            'ma'      => $ma,
            'mota'    => (string) $ud['mo_ta'],
            'kieu'    => $ud['kieu_giam'] === 'phantram' ? 'percent' : 'flat',
            'giatri'  => (int) $ud['gia_tri'],
            'toida'   => (int) $ud['giam_toi_da'],
            'toitieu' => (int) $ud['don_toi_thieu'],
        ];
    }

    $gioRows = $pdo->query("
        SELECT `email_khach_hang`, `san_pham_id`, `ten_san_pham`, `don_gia`, `so_luong`, `hinh_anh`
        FROM `05_gio_hang`
        ORDER BY `id` ASC
    ")->fetchAll();

    $gioHangTheoEmail = [];
    foreach ($gioRows as $gh) {
        $em = strtolower(trim((string) $gh['email_khach_hang']));
        if ($em === '') {
            continue;
        }
        $spId = (string) $gh['san_pham_id'];
        $gioHangTheoEmail[$em][] = [
            'id'      => $spId,
            'ma'      => $spId,
            'ten'     => (string) $gh['ten_san_pham'],
            'gia'     => (int) $gh['don_gia'],
            'soluong' => (int) $gh['so_luong'],
            'hinhanh' => (string) ($gh['hinh_anh'] ?: ($anhTheoMaSP[$spId] ?? '')),
        ];
    }

    return [
        'nguoidung'    => $nguoiDung,
        'nhanvien'     => $nhanVien,
        'danhmuc'      => $danhMuc,
        'dichvu'       => $dichVu,
        'sanpham'      => $sanPham,
        'donhang'      => $donHang,
        'dangkydichvu' => $dangKyDichVu,
        'khungcatruc'  => $khungCaTruc,
        'catruc'       => $caTruc,
        'thongtincoso' => $thongTinCoSo,
        'mauudai'      => $maUuDai,
        'giohang'      => $gioHangTheoEmail,
    ];
}

// ============================================================================
// XỬ LÝ GET: TẢI DỮ LIỆU TỪ MYSQL
// ============================================================================
if ($phuongThuc === 'GET') {
    $action = (string) ($_GET['action'] ?? 'bootstrap');
    if ($action === 'bootstrap') {
        traJson([
            'ok'     => true,
            'nguon'  => 'mysql',
            'csdl'   => DB_NAME,
            'dulieu' => taiToanBoDuLieu($pdo),
        ]);
    }
    traJson(['ok' => false, 'thongbao' => 'Hành động GET không hợp lệ: ' . $action], 400);
}

if ($phuongThuc !== 'POST') {
    traJson(['ok' => false, 'thongbao' => 'Phương thức không được hỗ trợ.'], 405);
}

// ============================================================================
// XỬ LÝ POST: GHI / SỬA / XÓA DỮ LIỆU THẬT VÀO MYSQL (TRANSACTIONAL)
// ============================================================================
$body   = docDuLieuJson();
$action = (string) ($body['action'] ?? $_GET['action'] ?? '');

// 1. LƯU TÀI KHOẢN & HỒ SƠ (01_tai_khoan + 01_khach_hang + 01_nhan_vien)
if ($action === 'save_nguoidung') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $emailGiuLai = [];
        $stmtTimTK = $pdo->prepare('SELECT `id` FROM `01_tai_khoan` WHERE LOWER(`ten_dang_nhap`) = LOWER(:em) LIMIT 1');
        $stmtThemTK = $pdo->prepare('
            INSERT INTO `01_tai_khoan` (`ho_ten`, `ten_dang_nhap`, `mat_khau`, `vai_tro`, `trang_thai`)
            VALUES (:hoten, :em, :mk, :vt, "hoatdong")
        ');
        $stmtSuaTK = $pdo->prepare('
            UPDATE `01_tai_khoan`
            SET `ho_ten` = :hoten, `mat_khau` = :mk, `vai_tro` = :vt
            WHERE `id` = :id
        ');
        $stmtUpsertKH = $pdo->prepare('
            INSERT INTO `01_khach_hang` (`tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `ngay_sinh`, `dia_chi`, `anh_dai_dien`)
            VALUES (:tk_id, :em, :hoten, :sdt, :ngaysinh, :diachi, :anh)
            ON DUPLICATE KEY UPDATE
                `tai_khoan_id`  = VALUES(`tai_khoan_id`),
                `ho_ten`        = VALUES(`ho_ten`),
                `so_dien_thoai` = VALUES(`so_dien_thoai`),
                `ngay_sinh`     = VALUES(`ngay_sinh`),
                `dia_chi`       = VALUES(`dia_chi`),
                `anh_dai_dien`  = VALUES(`anh_dai_dien`)
        ');
        $stmtUpsertNV = $pdo->prepare('
            INSERT INTO `01_nhan_vien` (`tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `chuyen_mon`, `khu_vuc`, `anh_dai_dien`)
            VALUES (:tk_id, :em, :hoten, :sdt, :chuyenmon, :khuvuc, :anh)
            ON DUPLICATE KEY UPDATE
                `tai_khoan_id`  = VALUES(`tai_khoan_id`),
                `ho_ten`        = VALUES(`ho_ten`),
                `so_dien_thoai` = VALUES(`so_dien_thoai`),
                `chuyen_mon`    = IF(VALUES(`chuyen_mon`) <> "", VALUES(`chuyen_mon`), `chuyen_mon`),
                `khu_vuc`       = IF(VALUES(`khu_vuc`) <> "", VALUES(`khu_vuc`), `khu_vuc`),
                `anh_dai_dien`  = VALUES(`anh_dai_dien`)
        ');

        foreach ($danhSach as $nd) {
            if (!is_array($nd)) {
                continue;
            }
            $email = trim((string) ($nd['email'] ?? ''));
            if ($email === '') {
                continue;
            }
            $emailLower = strtolower($email);
            $emailGiuLai[$emailLower] = true;

            $hoTen  = trim((string) ($nd['hoten'] ?? $email));
            $matKhau = (string) ($nd['matkhau'] ?? '');
            $vaiTro = in_array((string) ($nd['vaitro'] ?? ''), ['khachhang', 'nhanvien', 'chucoso'], true)
                ? (string) $nd['vaitro']
                : 'khachhang';

            $stmtTimTK->execute([':em' => $email]);
            $idCu = $stmtTimTK->fetchColumn();
            if ($idCu !== false && $idCu !== null) {
                $tkId = (int) $idCu;
                $stmtSuaTK->execute([
                    ':hoten' => $hoTen,
                    ':mk'    => $matKhau !== '' ? $matKhau : '123456',
                    ':vt'    => $vaiTro,
                    ':id'    => $tkId,
                ]);
            } else {
                $stmtThemTK->execute([
                    ':hoten' => $hoTen,
                    ':em'    => $email,
                    ':mk'    => $matKhau !== '' ? $matKhau : '123456',
                    ':vt'    => $vaiTro,
                ]);
                $tkId = (int) $pdo->lastInsertId();
            }

            if ($vaiTro === 'khachhang') {
                $stmtUpsertKH->execute([
                    ':tk_id'    => $tkId,
                    ':em'       => $email,
                    ':hoten'    => $hoTen,
                    ':sdt'      => trim((string) ($nd['sodienthoai'] ?? '')),
                    ':ngaysinh' => trim((string) ($nd['ngaysinh'] ?? '')),
                    ':diachi'   => trim((string) ($nd['diachi'] ?? '')),
                    ':anh'      => (string) ($nd['anhdaidien'] ?? ''),
                ]);
            } elseif ($vaiTro === 'nhanvien') {
                $stmtUpsertNV->execute([
                    ':tk_id'     => $tkId,
                    ':em'        => $email,
                    ':hoten'     => $hoTen,
                    ':sdt'       => trim((string) ($nd['sodienthoai'] ?? '')),
                    ':chuyenmon' => trim((string) ($nd['chuyenmon'] ?? '')),
                    ':khuvuc'    => trim((string) ($nd['khuvuc'] ?? '')),
                    ':anh'       => (string) ($nd['anhdaidien'] ?? ''),
                ]);
            }
        }

        // Xóa các tài khoản (không phải chucoso) đã bị Chủ cơ sở xóa trên giao diện
        if (count($emailGiuLai) > 0) {
            $tatCaTK = $pdo->query('SELECT `id`, `ten_dang_nhap`, `vai_tro` FROM `01_tai_khoan`')->fetchAll();
            $stmtXoaTK = $pdo->prepare('DELETE FROM `01_tai_khoan` WHERE `id` = :id');
            $stmtXoaKH = $pdo->prepare('DELETE FROM `01_khach_hang` WHERE LOWER(`email`) = LOWER(:em)');
            $stmtXoaNV = $pdo->prepare('DELETE FROM `01_nhan_vien` WHERE LOWER(`email`) = LOWER(:em)');
            foreach ($tatCaTK as $tk) {
                $emL = strtolower(trim((string) $tk['ten_dang_nhap']));
                if (!isset($emailGiuLai[$emL]) && $tk['vai_tro'] !== 'chucoso') {
                    $stmtXoaTK->execute([':id' => (int) $tk['id']]);
                    if ($tk['vai_tro'] === 'khachhang') {
                        $stmtXoaKH->execute([':em' => (string) $tk['ten_dang_nhap']]);
                    } elseif ($tk['vai_tro'] === 'nhanvien') {
                        $stmtXoaNV->execute([':em' => (string) $tk['ten_dang_nhap']]);
                    }
                }
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '01_tai_khoan', 'so_dong' => count($emailGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 2. LƯU DANH SÁCH HỒ SƠ NHÂN VIÊN (01_nhan_vien)
if ($action === 'save_nhanvien') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $emailGiuLai = [];
        $stmtTimTK = $pdo->prepare('SELECT `id` FROM `01_tai_khoan` WHERE LOWER(`ten_dang_nhap`) = LOWER(:em) LIMIT 1');
        $stmtUpsert = $pdo->prepare('
            INSERT INTO `01_nhan_vien` (`tai_khoan_id`, `email`, `ho_ten`, `so_dien_thoai`, `chuyen_mon`, `khu_vuc`, `anh_dai_dien`)
            VALUES (:tk_id, :em, :hoten, :sdt, :chuyenmon, :khuvuc, :anh)
            ON DUPLICATE KEY UPDATE
                `tai_khoan_id`  = COALESCE(VALUES(`tai_khoan_id`), `tai_khoan_id`),
                `ho_ten`        = VALUES(`ho_ten`),
                `so_dien_thoai` = VALUES(`so_dien_thoai`),
                `chuyen_mon`    = VALUES(`chuyen_mon`),
                `khu_vuc`       = VALUES(`khu_vuc`),
                `anh_dai_dien`  = VALUES(`anh_dai_dien`)
        ');
        $stmtDongBoTenTK = $pdo->prepare('UPDATE `01_tai_khoan` SET `ho_ten` = :hoten WHERE `id` = :id');

        foreach ($danhSach as $nv) {
            if (!is_array($nv)) {
                continue;
            }
            $email = trim((string) ($nv['email'] ?? ''));
            if ($email === '') {
                continue;
            }
            $emailGiuLai[strtolower($email)] = true;
            $stmtTimTK->execute([':em' => $email]);
            $tkIdRow = $stmtTimTK->fetchColumn();
            $tkId = ($tkIdRow !== false && $tkIdRow !== null) ? (int) $tkIdRow : null;
            $hoTen = trim((string) ($nv['hoten'] ?? $email));

            $stmtUpsert->execute([
                ':tk_id'     => $tkId,
                ':em'        => $email,
                ':hoten'     => $hoTen,
                ':sdt'       => trim((string) ($nv['sodienthoai'] ?? '')),
                ':chuyenmon' => trim((string) ($nv['chuyenmon'] ?? 'Chăm sóc Mẹ & Bé')),
                ':khuvuc'    => trim((string) ($nv['khuvuc'] ?? 'Đường D5, Hòa Thuận, Trà Vinh')),
                ':anh'       => (string) ($nv['anhdaidien'] ?? ''),
            ]);

            if ($tkId !== null) {
                $stmtDongBoTenTK->execute([':hoten' => $hoTen, ':id' => $tkId]);
            }
        }

        $tatCaNV = $pdo->query('SELECT `id`, `email` FROM `01_nhan_vien`')->fetchAll();
        $stmtXoa = $pdo->prepare('DELETE FROM `01_nhan_vien` WHERE `id` = :id');
        foreach ($tatCaNV as $row) {
            if (!isset($emailGiuLai[strtolower(trim((string) $row['email']))])) {
                $stmtXoa->execute([':id' => (int) $row['id']]);
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '01_nhan_vien', 'so_dong' => count($emailGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 3. LƯU DANH MỤC DỊCH VỤ (02_dich_vu + 02_danh_muc)
if ($action === 'save_dichvu') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $idGiuLai = [];
        $stmtUpsert = $pdo->prepare('
            INSERT INTO `02_dich_vu`
            (`id`, `ma_danh_muc`, `ten_dich_vu`, `danh_muc`, `doi_tuong`, `dia_diem`, `thoi_luong`,
             `gia`, `gia_goc`, `giam_gia`, `danh_gia`, `nhan_thong_so`, `nhan_giam_gia`,
             `loai_hinh_ve`, `mau_nen`, `mau_nhan`, `mo_ta_ngan`, `mo_ta`, `quyen_loi`, `hinh_anh`, `thu_tu`)
            VALUES
            (:id, :madm, :ten, :dm, :doituong, :diadiem, :thoiluong,
             :gia, :giagoc, :giamgia, :danhgia, :nhanthongso, :nhangiamgia,
             :loaihinhve, :maunen, :maunhan, :motangan, :mota, :quyenloi, :hinhanh, :thutu)
            ON DUPLICATE KEY UPDATE
                `ma_danh_muc`   = VALUES(`ma_danh_muc`),
                `ten_dich_vu`   = VALUES(`ten_dich_vu`),
                `danh_muc`      = VALUES(`danh_muc`),
                `doi_tuong`     = VALUES(`doi_tuong`),
                `dia_diem`      = VALUES(`dia_diem`),
                `thoi_luong`    = VALUES(`thoi_luong`),
                `gia`           = VALUES(`gia`),
                `gia_goc`       = VALUES(`gia_goc`),
                `giam_gia`      = VALUES(`giam_gia`),
                `danh_gia`      = VALUES(`danh_gia`),
                `nhan_thong_so` = VALUES(`nhan_thong_so`),
                `nhan_giam_gia` = VALUES(`nhan_giam_gia`),
                `loai_hinh_ve`  = VALUES(`loai_hinh_ve`),
                `mau_nen`       = VALUES(`mau_nen`),
                `mau_nhan`      = VALUES(`mau_nhan`),
                `mo_ta_ngan`    = VALUES(`mo_ta_ngan`),
                `mo_ta`         = VALUES(`mo_ta`),
                `quyen_loi`     = VALUES(`quyen_loi`),
                `hinh_anh`      = VALUES(`hinh_anh`),
                `thu_tu`        = VALUES(`thu_tu`)
        ');

        foreach ($danhSach as $idx => $dv) {
            if (!is_array($dv)) {
                continue;
            }
            $id = trim((string) ($dv['id'] ?? ''));
            if ($id === '') {
                continue;
            }
            $idGiuLai[$id] = true;
            $tenDM = trim((string) ($dv['danhmuc'] ?? 'Chăm sóc Mẹ'));
            $maDM = damBaoMaDanhMuc($pdo, 'dichvu', $tenDM);
            $quyenLoiJson = json_encode(
                is_array($dv['quyenloi'] ?? null) ? array_values($dv['quyenloi']) : [],
                JSON_UNESCAPED_UNICODE
            );

            $stmtUpsert->execute([
                ':id'          => $id,
                ':madm'        => $maDM,
                ':ten'         => trim((string) ($dv['ten'] ?? '')),
                ':dm'          => $tenDM,
                ':doituong'    => trim((string) ($dv['doituong'] ?? '')),
                ':diadiem'     => trim((string) ($dv['diadiem'] ?? '')),
                ':thoiluong'   => trim((string) ($dv['thoiluong'] ?? '')),
                ':gia'         => max(0, (int) ($dv['gia'] ?? 0)),
                ':giagoc'      => max(0, (int) ($dv['giagoc'] ?? 0)),
                ':giamgia'     => min(100, max(0, (int) ($dv['giamgia'] ?? 0))),
                ':danhgia'     => (float) ($dv['danhgia'] ?? 5.0),
                ':nhanthongso' => trim((string) ($dv['nhanthongso'] ?? '')),
                ':nhangiamgia' => trim((string) ($dv['nhangiamgia'] ?? '')),
                ':loaihinhve'  => trim((string) ($dv['loaihinhve'] ?? 'baby-bath')),
                ':maunen'      => trim((string) ($dv['maunen'] ?? '#fff1f6')),
                ':maunhan'     => trim((string) ($dv['maunhan'] ?? '#ec5b8e')),
                ':motangan'    => (string) ($dv['motangan'] ?? ''),
                ':mota'        => (string) ($dv['mota'] ?? ''),
                ':quyenloi'    => $quyenLoiJson,
                ':hinhanh'     => rutGonAnhLuu((string) ($dv['hinhanh'] ?? '')),
                ':thutu'       => (int) $idx,
            ]);
        }

        if (count($idGiuLai) > 0) {
            $tatCa = $pdo->query('SELECT `id` FROM `02_dich_vu`')->fetchAll(PDO::FETCH_COLUMN);
            $stmtXoa = $pdo->prepare('DELETE FROM `02_dich_vu` WHERE `id` = :id');
            foreach ($tatCa as $idCu) {
                if (!isset($idGiuLai[(string) $idCu])) {
                    $stmtXoa->execute([':id' => (string) $idCu]);
                }
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '02_dich_vu', 'so_dong' => count($idGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 4. LƯU DANH MỤC SẢN PHẨM (02_san_pham + 02_danh_muc)
if ($action === 'save_sanpham') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $idGiuLai = [];
        $stmtUpsert = $pdo->prepare('
            INSERT INTO `02_san_pham`
            (`id`, `ma_san_pham`, `ma_danh_muc`, `ten_san_pham`, `danh_muc`, `do_tuoi`, `phan_loai`,
             `van_chuyen`, `mien_phi_ship`, `danh_gia`, `gia`, `gia_goc`, `giam_gia`,
             `nhan_thong_so`, `nhan_giam_gia`, `qua_tang`, `loai_hinh_ve`, `mau_nen`, `mau_nhan`, `mo_ta`, `hinh_anh`, `thu_tu`)
            VALUES
            (:id, :ma, :madm, :ten, :dm, :dotuoi, :phanloai,
             :vanchuyen, :freeship, :danhgia, :gia, :giagoc, :giamgia,
             :nhanthongso, :nhangiamgia, :quatang, :loaihinhve, :maunen, :maunhan, :mota, :hinhanh, :thutu)
            ON DUPLICATE KEY UPDATE
                `ma_san_pham`   = VALUES(`ma_san_pham`),
                `ma_danh_muc`   = VALUES(`ma_danh_muc`),
                `ten_san_pham`  = VALUES(`ten_san_pham`),
                `danh_muc`      = VALUES(`danh_muc`),
                `do_tuoi`       = VALUES(`do_tuoi`),
                `phan_loai`     = VALUES(`phan_loai`),
                `van_chuyen`    = VALUES(`van_chuyen`),
                `mien_phi_ship` = VALUES(`mien_phi_ship`),
                `danh_gia`      = VALUES(`danh_gia`),
                `gia`           = VALUES(`gia`),
                `gia_goc`       = VALUES(`gia_goc`),
                `giam_gia`      = VALUES(`giam_gia`),
                `nhan_thong_so` = VALUES(`nhan_thong_so`),
                `nhan_giam_gia` = VALUES(`nhan_giam_gia`),
                `qua_tang`      = VALUES(`qua_tang`),
                `loai_hinh_ve`  = VALUES(`loai_hinh_ve`),
                `mau_nen`       = VALUES(`mau_nen`),
                `mau_nhan`      = VALUES(`mau_nhan`),
                `mo_ta`         = VALUES(`mo_ta`),
                `hinh_anh`      = VALUES(`hinh_anh`),
                `thu_tu`        = VALUES(`thu_tu`)
        ');

        foreach ($danhSach as $idx => $sp) {
            if (!is_array($sp)) {
                continue;
            }
            $id = trim((string) ($sp['id'] ?? $sp['ma'] ?? ''));
            if ($id === '') {
                continue;
            }
            $ma = trim((string) ($sp['ma'] ?? $id));
            $idGiuLai[$id] = true;
            $tenDM = trim((string) ($sp['danhmuc'] ?? 'Sữa & Dinh dưỡng'));
            $maDM = damBaoMaDanhMuc($pdo, 'sanpham', $tenDM);

            $stmtUpsert->execute([
                ':id'          => $id,
                ':ma'          => $ma,
                ':madm'        => $maDM,
                ':ten'         => trim((string) ($sp['ten'] ?? '')),
                ':dm'          => $tenDM,
                ':dotuoi'      => trim((string) ($sp['dotuoi'] ?? '')),
                ':phanloai'    => trim((string) ($sp['phanloai'] ?? '')),
                ':vanchuyen'   => trim((string) ($sp['vanchuyen'] ?? '')),
                ':freeship'    => !empty($sp['mienphiship']) ? 1 : 0,
                ':danhgia'     => (float) ($sp['danhgia'] ?? 4.8),
                ':gia'         => max(0, (int) ($sp['gia'] ?? 0)),
                ':giagoc'      => max(0, (int) ($sp['giagoc'] ?? 0)),
                ':giamgia'     => min(100, max(0, (int) ($sp['giamgia'] ?? 0))),
                ':nhanthongso' => trim((string) ($sp['nhanthongso'] ?? '')),
                ':nhangiamgia' => trim((string) ($sp['nhangiamgia'] ?? '')),
                ':quatang'     => trim((string) ($sp['quatang'] ?? '')),
                ':loaihinhve'  => trim((string) ($sp['loaihinhve'] ?? 'milk-can')),
                ':maunen'      => trim((string) ($sp['maunen'] ?? '#fff1f6')),
                ':maunhan'     => trim((string) ($sp['maunhan'] ?? '#ec5b8e')),
                ':mota'        => (string) ($sp['mota'] ?? ''),
                ':hinhanh'     => rutGonAnhLuu((string) ($sp['hinhanh'] ?? '')),
                ':thutu'       => (int) $idx,
            ]);
        }

        if (count($idGiuLai) > 0) {
            $tatCa = $pdo->query('SELECT `id` FROM `02_san_pham`')->fetchAll(PDO::FETCH_COLUMN);
            $stmtXoa = $pdo->prepare('DELETE FROM `02_san_pham` WHERE `id` = :id');
            foreach ($tatCa as $idCu) {
                if (!isset($idGiuLai[(string) $idCu])) {
                    $stmtXoa->execute([':id' => (string) $idCu]);
                }
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '02_san_pham', 'so_dong' => count($idGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 5. LƯU GIỎ HÀNG KHÁCH HÀNG (05_gio_hang)
if ($action === 'save_giohang') {
    $email = strtolower(trim((string) ($body['email'] ?? 'khachvanglai')));
    $items = is_array($body['items'] ?? null) ? $body['items'] : [];

    $pdo->beginTransaction();
    try {
        $stmtXoa = $pdo->prepare('DELETE FROM `05_gio_hang` WHERE LOWER(`email_khach_hang`) = LOWER(:em)');
        $stmtXoa->execute([':em' => $email]);

        $tapSP = layTapKhoa($pdo, '02_san_pham', 'id');
        $khId  = timKhachHangId($pdo, $email);
        $stmtThem = $pdo->prepare('
            INSERT INTO `05_gio_hang` (`khach_hang_id`, `email_khach_hang`, `san_pham_id`, `ten_san_pham`, `don_gia`, `so_luong`, `hinh_anh`)
            VALUES (:kh_id, :em, :sp_id, :ten, :gia, :sl, :anh)
            ON DUPLICATE KEY UPDATE
                `so_luong` = VALUES(`so_luong`),
                `don_gia`  = VALUES(`don_gia`),
                `ten_san_pham` = VALUES(`ten_san_pham`),
                `hinh_anh` = VALUES(`hinh_anh`)
        ');

        $daLuu = 0;
        foreach ($items as $item) {
            if (!is_array($item)) {
                continue;
            }
            $spIdRaw = strtolower(trim((string) ($item['id'] ?? $item['ma'] ?? '')));
            if ($spIdRaw === '' || !isset($tapSP[$spIdRaw])) {
                continue;
            }
            $stmtThem->execute([
                ':kh_id' => $khId,
                ':em'    => $email,
                ':sp_id' => $tapSP[$spIdRaw],
                ':ten'   => trim((string) ($item['ten'] ?? '')),
                ':gia'   => max(0, (int) ($item['gia'] ?? 0)),
                ':sl'    => max(1, (int) ($item['soluong'] ?? 1)),
                ':anh'   => rutGonAnhLuu((string) ($item['hinhanh'] ?? '')),
            ]);
            $daLuu++;
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '05_gio_hang', 'so_dong' => $daLuu]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 6. LƯU ĐƠN HÀNG & CHI TIẾT ĐƠN HÀNG (03_don_hang + 03_chi_tiet_don_hang)
if ($action === 'save_donhang') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $tapSP    = layTapKhoa($pdo, '02_san_pham', 'id');
        $tapUuDai = layTapKhoa($pdo, '05_ma_uu_dai', 'ma_uu_dai');

        $maDonGiuLai = [];
        $stmtUpsertDon = $pdo->prepare('
            INSERT INTO `03_don_hang`
            (`ma_don`, `ngay_dat`, `thoi_gian_dat`, `khach_hang_id`, `email_khach_hang`, `ten_khach_hang`,
             `sdt_khach_hang`, `dia_chi_giao`, `trang_thai`, `nguoi_xac_nhan`, `email_xac_nhan`, `sdt_xac_nhan`,
             `thoi_gian_xac_nhan`, `nguoi_thu_hoi`, `email_thu_hoi`, `sdt_thu_hoi`, `thoi_gian_thu_hoi`,
             `loi_nhan_thu_hoi`, `khach_da_xem_thu_hoi`, `trang_thai_thanh_toan`, `hinh_thuc_thanh_toan`,
             `thoi_gian_thanh_toan`, `ma_giam_gia`, `tien_giam`, `tam_tinh`, `tong_tien`, `thu_tu`)
            VALUES
            (:madon, :ngay, :tgdat, :kh_id, :em, :ten,
             :sdt, :dc, :tt, :nguoixn, :emxn, :sdtxn,
             :tgxn, :nguoith, :emth, :sdtth, :tgth,
             :loinhan, :daxem, :tttt, :httt,
             :tgtt, :magiam, :tiengiam, :tamtinh, :tongtien, :thutu)
            ON DUPLICATE KEY UPDATE
                `ngay_dat`              = VALUES(`ngay_dat`),
                `thoi_gian_dat`         = VALUES(`thoi_gian_dat`),
                `khach_hang_id`         = VALUES(`khach_hang_id`),
                `email_khach_hang`      = VALUES(`email_khach_hang`),
                `ten_khach_hang`        = VALUES(`ten_khach_hang`),
                `sdt_khach_hang`        = VALUES(`sdt_khach_hang`),
                `dia_chi_giao`          = VALUES(`dia_chi_giao`),
                `trang_thai`            = VALUES(`trang_thai`),
                `nguoi_xac_nhan`        = VALUES(`nguoi_xac_nhan`),
                `email_xac_nhan`        = VALUES(`email_xac_nhan`),
                `sdt_xac_nhan`          = VALUES(`sdt_xac_nhan`),
                `thoi_gian_xac_nhan`    = VALUES(`thoi_gian_xac_nhan`),
                `nguoi_thu_hoi`         = VALUES(`nguoi_thu_hoi`),
                `email_thu_hoi`         = VALUES(`email_thu_hoi`),
                `sdt_thu_hoi`           = VALUES(`sdt_thu_hoi`),
                `thoi_gian_thu_hoi`     = VALUES(`thoi_gian_thu_hoi`),
                `loi_nhan_thu_hoi`      = VALUES(`loi_nhan_thu_hoi`),
                `khach_da_xem_thu_hoi`  = VALUES(`khach_da_xem_thu_hoi`),
                `trang_thai_thanh_toan` = VALUES(`trang_thai_thanh_toan`),
                `hinh_thuc_thanh_toan`  = VALUES(`hinh_thuc_thanh_toan`),
                `thoi_gian_thanh_toan`  = VALUES(`thoi_gian_thanh_toan`),
                `ma_giam_gia`           = VALUES(`ma_giam_gia`),
                `tien_giam`             = VALUES(`tien_giam`),
                `tam_tinh`              = VALUES(`tam_tinh`),
                `tong_tien`             = VALUES(`tong_tien`),
                `thu_tu`                = VALUES(`thu_tu`)
        ');

        $stmtXoaCT  = $pdo->prepare('DELETE FROM `03_chi_tiet_don_hang` WHERE `ma_don` = :madon');
        $stmtThemCT = $pdo->prepare('
            INSERT INTO `03_chi_tiet_don_hang` (`ma_don`, `san_pham_id`, `ma_san_pham`, `ten_san_pham`, `don_gia`, `so_luong`, `thanh_tien`)
            VALUES (:madon, :sp_id, :masp, :tensp, :dongia, :sl, :thanhtien)
        ');

        foreach ($danhSach as $idx => $dh) {
            if (!is_array($dh)) {
                continue;
            }
            $maDon = trim((string) ($dh['madon'] ?? ''));
            if ($maDon === '') {
                continue;
            }
            $maDonGiuLai[$maDon] = true;

            $emailKH = trim((string) ($dh['emailkhachhang'] ?? ''));
            $sdtKH   = trim((string) ($dh['sdtkhachhang'] ?? ''));
            $khId    = timKhachHangId($pdo, $emailKH, $sdtKH);

            $maGiamRaw = strtolower(trim((string) ($dh['magiamgia'] ?? '')));
            $maGiamHopLe = ($maGiamRaw !== '' && isset($tapUuDai[$maGiamRaw])) ? $tapUuDai[$maGiamRaw] : null;

            $stmtUpsertDon->execute([
                ':madon'    => $maDon,
                ':ngay'     => trim((string) ($dh['ngay'] ?? '')),
                ':tgdat'    => trim((string) ($dh['thoigiandat'] ?? '')),
                ':kh_id'    => $khId,
                ':em'       => $emailKH,
                ':ten'      => trim((string) ($dh['tenkhachhang'] ?? '')),
                ':sdt'      => $sdtKH,
                ':dc'       => trim((string) ($dh['diachigiao'] ?? '')),
                ':tt'       => chuanHoaTrangThaiYeuCau((string) ($dh['trangthai'] ?? 'choxacnhan')),
                ':nguoixn'  => trim((string) ($dh['nguoixacnhan'] ?? '')),
                ':emxn'     => trim((string) ($dh['emailxacnhan'] ?? '')),
                ':sdtxn'    => trim((string) ($dh['sdtxacnhan'] ?? '')),
                ':tgxn'     => trim((string) ($dh['thoigianxacnhan'] ?? '')),
                ':nguoith'  => trim((string) ($dh['nguoithuhoi'] ?? '')),
                ':emth'     => trim((string) ($dh['emailthuhoi'] ?? '')),
                ':sdtth'    => trim((string) ($dh['sdtthuhoi'] ?? '')),
                ':tgth'     => trim((string) ($dh['thoigianthuhoi'] ?? '')),
                ':loinhan'  => (string) ($dh['loinhanthuhoi'] ?? ''),
                ':daxem'    => !empty($dh['khachdaxemthuhoi']) ? 1 : 0,
                ':tttt'     => chuanHoaTrangThaiThanhToan((string) ($dh['trangthaithanhtoan'] ?? '')),
                ':httt'     => trim((string) ($dh['hinhthucthanhtoan'] ?? '')),
                ':tgtt'     => trim((string) ($dh['thoigianthanhtoan'] ?? '')),
                ':magiam'   => $maGiamHopLe,
                ':tiengiam' => max(0, (int) ($dh['tiengiam'] ?? 0)),
                ':tamtinh'  => max(0, (int) ($dh['tamtinh'] ?? $dh['tongtien'] ?? 0)),
                ':tongtien' => max(0, (int) ($dh['tongtien'] ?? 0)),
                ':thutu'    => (int) $idx,
            ]);

            $stmtXoaCT->execute([':madon' => $maDon]);
            $dsSP = is_array($dh['danhsachsanpham'] ?? null) ? $dh['danhsachsanpham'] : [];
            foreach ($dsSP as $sp) {
                if (!is_array($sp)) {
                    continue;
                }
                $spKey = strtolower(trim((string) ($sp['id'] ?? $sp['ma'] ?? '')));
                $spIdFK = ($spKey !== '' && isset($tapSP[$spKey])) ? $tapSP[$spKey] : null;
                $donGia = max(0, (int) ($sp['gia'] ?? 0));
                $soLuong = max(1, (int) ($sp['soluong'] ?? 1));
                $stmtThemCT->execute([
                    ':madon'     => $maDon,
                    ':sp_id'     => $spIdFK,
                    ':masp'      => trim((string) ($sp['ma'] ?? $sp['id'] ?? '')),
                    ':tensp'     => trim((string) ($sp['ten'] ?? '')),
                    ':dongia'    => $donGia,
                    ':sl'        => $soLuong,
                    ':thanhtien' => $donGia * $soLuong,
                ]);
            }
        }

        // Xóa các đơn đã bị hủy/xóa khỏi danh sách
        $tatCaDon = $pdo->query('SELECT `ma_don` FROM `03_don_hang`')->fetchAll(PDO::FETCH_COLUMN);
        $stmtXoaDon = $pdo->prepare('DELETE FROM `03_don_hang` WHERE `ma_don` = :madon');
        foreach ($tatCaDon as $maCu) {
            if (!isset($maDonGiuLai[(string) $maCu])) {
                $stmtXoaDon->execute([':madon' => (string) $maCu]);
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '03_don_hang', 'so_dong' => count($maDonGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 7. LƯU ĐĂNG KÝ DỊCH VỤ (03_dang_ky_dich_vu)
if ($action === 'save_dangkydichvu') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $pdo->beginTransaction();
    try {
        $tapDV    = layTapKhoa($pdo, '02_dich_vu', 'id');
        $tapUuDai = layTapKhoa($pdo, '05_ma_uu_dai', 'ma_uu_dai');

        $idGiuLai = [];
        $stmtUpsert = $pdo->prepare('
            INSERT INTO `03_dang_ky_dich_vu`
            (`id`, `dich_vu_id`, `ten_dich_vu`, `ngay_dat`, `ngay_hen`, `khung_gio`, `thoi_gian_dat`,
             `khach_hang_id`, `email_khach_hang`, `ten_khach_hang`, `sdt_khach_hang`, `dia_chi`,
             `trang_thai`, `nguoi_xac_nhan`, `email_xac_nhan`, `sdt_xac_nhan`, `thoi_gian_xac_nhan`,
             `nguoi_thu_hoi`, `email_thu_hoi`, `sdt_thu_hoi`, `thoi_gian_thu_hoi`, `loi_nhan_thu_hoi`,
             `khach_da_xem_thu_hoi`, `trang_thai_thanh_toan`, `hinh_thuc_thanh_toan`, `thoi_gian_thanh_toan`,
             `ma_giam_gia`, `tien_giam`, `gia_goc`, `gia_thanh_toan`, `thu_tu`)
            VALUES
            (:id, :dv_id, :tendv, :ngay, :ngayhen, :khunggio, :tgdat,
             :kh_id, :em, :ten, :sdt, :dc,
             :tt, :nguoixn, :emxn, :sdtxn, :tgxn,
             :nguoith, :emth, :sdtth, :tgth, :loinhan,
             :daxem, :tttt, :httt, :tgtt,
             :magiam, :tiengiam, :giagoc, :gia, :thutu)
            ON DUPLICATE KEY UPDATE
                `dich_vu_id`            = VALUES(`dich_vu_id`),
                `ten_dich_vu`           = VALUES(`ten_dich_vu`),
                `ngay_dat`              = VALUES(`ngay_dat`),
                `ngay_hen`              = VALUES(`ngay_hen`),
                `khung_gio`             = VALUES(`khung_gio`),
                `thoi_gian_dat`         = VALUES(`thoi_gian_dat`),
                `khach_hang_id`         = VALUES(`khach_hang_id`),
                `email_khach_hang`      = VALUES(`email_khach_hang`),
                `ten_khach_hang`        = VALUES(`ten_khach_hang`),
                `sdt_khach_hang`        = VALUES(`sdt_khach_hang`),
                `dia_chi`               = VALUES(`dia_chi`),
                `trang_thai`            = VALUES(`trang_thai`),
                `nguoi_xac_nhan`        = VALUES(`nguoi_xac_nhan`),
                `email_xac_nhan`        = VALUES(`email_xac_nhan`),
                `sdt_xac_nhan`          = VALUES(`sdt_xac_nhan`),
                `thoi_gian_xac_nhan`    = VALUES(`thoi_gian_xac_nhan`),
                `nguoi_thu_hoi`         = VALUES(`nguoi_thu_hoi`),
                `email_thu_hoi`         = VALUES(`email_thu_hoi`),
                `sdt_thu_hoi`           = VALUES(`sdt_thu_hoi`),
                `thoi_gian_thu_hoi`     = VALUES(`thoi_gian_thu_hoi`),
                `loi_nhan_thu_hoi`      = VALUES(`loi_nhan_thu_hoi`),
                `khach_da_xem_thu_hoi`  = VALUES(`khach_da_xem_thu_hoi`),
                `trang_thai_thanh_toan` = VALUES(`trang_thai_thanh_toan`),
                `hinh_thuc_thanh_toan`  = VALUES(`hinh_thuc_thanh_toan`),
                `thoi_gian_thanh_toan`  = VALUES(`thoi_gian_thanh_toan`),
                `ma_giam_gia`           = VALUES(`ma_giam_gia`),
                `tien_giam`             = VALUES(`tien_giam`),
                `gia_goc`               = VALUES(`gia_goc`),
                `gia_thanh_toan`        = VALUES(`gia_thanh_toan`),
                `thu_tu`                = VALUES(`thu_tu`)
        ');

        foreach ($danhSach as $idx => $dk) {
            if (!is_array($dk)) {
                continue;
            }
            $id = trim((string) ($dk['id'] ?? ''));
            if ($id === '') {
                continue;
            }
            $idGiuLai[$id] = true;

            $dvKey   = strtolower(trim((string) ($dk['madichvu'] ?? '')));
            $dvIdFK  = ($dvKey !== '' && isset($tapDV[$dvKey])) ? $tapDV[$dvKey] : null;
            $emailKH = trim((string) ($dk['emailkhachhang'] ?? ''));
            $sdtKH   = trim((string) ($dk['sdtkhachhang'] ?? ''));
            $khId    = timKhachHangId($pdo, $emailKH, $sdtKH);

            $maGiamRaw   = strtolower(trim((string) ($dk['magiamgia'] ?? '')));
            $maGiamHopLe = ($maGiamRaw !== '' && isset($tapUuDai[$maGiamRaw])) ? $tapUuDai[$maGiamRaw] : null;

            $stmtUpsert->execute([
                ':id'       => $id,
                ':dv_id'    => $dvIdFK,
                ':tendv'    => trim((string) ($dk['ten'] ?? '')),
                ':ngay'     => trim((string) ($dk['ngay'] ?? '')),
                ':ngayhen'  => trim((string) ($dk['ngayhen'] ?? '')),
                ':khunggio' => trim((string) ($dk['khunggio'] ?? '')),
                ':tgdat'    => trim((string) ($dk['thoigiandat'] ?? '')),
                ':kh_id'    => $khId,
                ':em'       => $emailKH,
                ':ten'      => trim((string) ($dk['tenkhachhang'] ?? '')),
                ':sdt'      => $sdtKH,
                ':dc'       => trim((string) ($dk['diachi'] ?? '')),
                ':tt'       => chuanHoaTrangThaiYeuCau((string) ($dk['trangthai'] ?? 'choxacnhan')),
                ':nguoixn'  => trim((string) ($dk['nguoixacnhan'] ?? '')),
                ':emxn'     => trim((string) ($dk['emailxacnhan'] ?? '')),
                ':sdtxn'    => trim((string) ($dk['sdtxacnhan'] ?? '')),
                ':tgxn'     => trim((string) ($dk['thoigianxacnhan'] ?? '')),
                ':nguoith'  => trim((string) ($dk['nguoithuhoi'] ?? '')),
                ':emth'     => trim((string) ($dk['emailthuhoi'] ?? '')),
                ':sdtth'    => trim((string) ($dk['sdtthuhoi'] ?? '')),
                ':tgth'     => trim((string) ($dk['thoigianthuhoi'] ?? '')),
                ':loinhan'  => (string) ($dk['loinhanthuhoi'] ?? ''),
                ':daxem'    => !empty($dk['khachdaxemthuhoi']) ? 1 : 0,
                ':tttt'     => chuanHoaTrangThaiThanhToan((string) ($dk['trangthaithanhtoan'] ?? '')),
                ':httt'     => trim((string) ($dk['hinhthucthanhtoan'] ?? '')),
                ':tgtt'     => trim((string) ($dk['thoigianthanhtoan'] ?? '')),
                ':magiam'   => $maGiamHopLe,
                ':tiengiam' => max(0, (int) ($dk['tiengiam'] ?? 0)),
                ':giagoc'   => max(0, (int) ($dk['giagoc'] ?? $dk['gia'] ?? 0)),
                ':gia'      => max(0, (int) ($dk['gia'] ?? 0)),
                ':thutu'    => (int) $idx,
            ]);
        }

        $tatCaDK = $pdo->query('SELECT `id` FROM `03_dang_ky_dich_vu`')->fetchAll(PDO::FETCH_COLUMN);
        $stmtXoa = $pdo->prepare('DELETE FROM `03_dang_ky_dich_vu` WHERE `id` = :id');
        foreach ($tatCaDK as $idCu) {
            if (!isset($idGiuLai[(string) $idCu])) {
                $stmtXoa->execute([':id' => (string) $idCu]);
            }
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '03_dang_ky_dich_vu', 'so_dong' => count($idGiuLai)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 8. LƯU LỊCH CA TRỰC NHÂN VIÊN (04_lich_ca_truc — lưu đầy đủ ho_ten_nhan_vien)
if ($action === 'save_catruc') {
    $danhSach = is_array($body['items'] ?? null) ? $body['items'] : [];
    $gioTheoCa = ['sang' => 4.0, 'chieu' => 4.0, 'toi' => 3.5];
    $nhanTheoCa = [
        'sang'  => 'Ca Sáng (08:00 - 12:00)',
        'chieu' => 'Ca Chiều (13:30 - 17:30)',
        'toi'   => 'Ca Tối (18:00 - 21:30)',
    ];

    $pdo->beginTransaction();
    try {
        $pdo->exec('DELETE FROM `04_lich_ca_truc`');

        $stmtThem = $pdo->prepare('
            INSERT INTO `04_lich_ca_truc`
            (`ma_ban_ghi`, `ngay_truc`, `tuan_dau_tuan`, `thu`, `ma_ca`, `gio_truc`, `so_gio`,
             `nhan_vien_id`, `ho_ten_nhan_vien`, `sdt_nhan_vien`, `email_nhan_vien`)
            VALUES
            (:mabanghi, :ngay, :tuan, :thu, :maca, :giotruc, :sogio,
             :nv_id, :hoten, :sdt, :em)
            ON DUPLICATE KEY UPDATE
                `ma_ban_ghi`       = VALUES(`ma_ban_ghi`),
                `tuan_dau_tuan`    = VALUES(`tuan_dau_tuan`),
                `thu`              = VALUES(`thu`),
                `gio_truc`         = VALUES(`gio_truc`),
                `so_gio`           = VALUES(`so_gio`),
                `nhan_vien_id`     = VALUES(`nhan_vien_id`),
                `ho_ten_nhan_vien` = VALUES(`ho_ten_nhan_vien`),
                `sdt_nhan_vien`    = VALUES(`sdt_nhan_vien`),
                `email_nhan_vien`  = VALUES(`email_nhan_vien`)
        ');

        $daLuu = 0;
        foreach ($danhSach as $idx => $ca) {
            if (!is_array($ca)) {
                continue;
            }
            $ngay = chuanHoaNgayDate((string) ($ca['ngay'] ?? ''));
            $maCa = (string) ($ca['maca'] ?? '');
            if ($ngay === null || !isset($gioTheoCa[$maCa])) {
                continue;
            }
            $tuan = chuanHoaNgayDate((string) ($ca['tuandautuan'] ?? '')) ?? $ngay;
            $maBanGhi = trim((string) ($ca['id'] ?? ''));
            if ($maBanGhi === '') {
                $maBanGhi = 'ca_' . $ngay . '_' . $maCa . '_' . ($idx + 1);
            }

            $emailNV = trim((string) ($ca['emailnhanvien'] ?? ''));
            $sdtNV   = trim((string) ($ca['sdtnhanvien'] ?? ''));
            $hoTenNV = trim((string) ($ca['nhanvien'] ?? 'Nhân viên'));
            $nvId    = timNhanVienId($pdo, $emailNV, $sdtNV, $hoTenNV);

            $stmtThem->execute([
                ':mabanghi' => $maBanGhi,
                ':ngay'     => $ngay,
                ':tuan'     => $tuan,
                ':thu'      => trim((string) ($ca['thu'] ?? '')),
                ':maca'     => $maCa,
                ':giotruc'  => trim((string) ($ca['giotruc'] ?? $nhanTheoCa[$maCa])),
                ':sogio'    => $gioTheoCa[$maCa],
                ':nv_id'    => $nvId,
                ':hoten'    => $hoTenNV,
                ':sdt'      => $sdtNV,
                ':em'       => $emailNV,
            ]);
            $daLuu++;
        }

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '04_lich_ca_truc', 'so_dong' => $daLuu]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

// 9. LƯU THÔNG TIN CƠ SỞ & VIETQR (05_thong_tin_co_so + 05_cau_hinh_he_thong)
if ($action === 'save_thongtincoso') {
    $info = is_array($body['info'] ?? null) ? $body['info'] : $body;
    $pdo->beginTransaction();
    try {
        $coSan = $pdo->query('SELECT `id` FROM `05_thong_tin_co_so` ORDER BY `id` ASC LIMIT 1')->fetchColumn();
        if ($coSan !== false && $coSan !== null) {
            $stmt = $pdo->prepare('
                UPDATE `05_thong_tin_co_so`
                SET `ten_co_so`            = :ten,
                    `dia_chi`              = :diachi,
                    `hotline`              = :hotline,
                    `gio_lam_viec`         = :giolamviec,
                    `chu_co_so`            = :chucoso,
                    `trang_thai`           = :trangthai,
                    `ngan_hang_vietqr`     = :nganhang,
                    `chu_tai_khoan_vietqr` = :chutk,
                    `so_tai_khoan_vietqr`  = :sotk
                WHERE `id` = :id
            ');
            $stmt->execute([
                ':ten'        => trim((string) ($info['ten'] ?? 'Trung tâm Chăm sóc Mẹ & Bé - Chi nhánh Trà Vinh')),
                ':diachi'     => trim((string) ($info['diachi'] ?? 'Đường D5, Hòa Thuận, Trà Vinh')),
                ':hotline'    => trim((string) ($info['duongdaynong'] ?? '0326483623')),
                ':giolamviec' => trim((string) ($info['giolamviec'] ?? '08:00 - 20:00 (Thứ 2 - CN)')),
                ':chucoso'    => trim((string) ($info['chucoso'] ?? 'Chủ Cơ Sở')),
                ':trangthai'  => trim((string) ($info['trangthai'] ?? 'Đang hoạt động')),
                ':nganhang'   => trim((string) ($info['nganHang'] ?? 'Agribank')),
                ':chutk'      => trim((string) ($info['chuTaiKhoan'] ?? 'LAM NGUYEN NHAT DUY')),
                ':sotk'       => trim((string) ($info['soTaiKhoan'] ?? '7404205175793')),
                ':id'         => (int) $coSan,
            ]);
        } else {
            $stmt = $pdo->prepare('
                INSERT INTO `05_thong_tin_co_so`
                (`ten_co_so`, `dia_chi`, `hotline`, `gio_lam_viec`, `chu_co_so`, `tai_khoan_quan_tri`, `trang_thai`,
                 `ngan_hang_vietqr`, `chu_tai_khoan_vietqr`, `so_tai_khoan_vietqr`, `anh_vietqr`)
                VALUES (:ten, :diachi, :hotline, :giolamviec, :chucoso, "admin", :trangthai, :nganhang, :chutk, :sotk, "assets/payment/vietqr-agribank.png")
            ');
            $stmt->execute([
                ':ten'        => trim((string) ($info['ten'] ?? 'Trung tâm Chăm sóc Mẹ & Bé - Chi nhánh Trà Vinh')),
                ':diachi'     => trim((string) ($info['diachi'] ?? 'Đường D5, Hòa Thuận, Trà Vinh')),
                ':hotline'    => trim((string) ($info['duongdaynong'] ?? '0326483623')),
                ':giolamviec' => trim((string) ($info['giolamviec'] ?? '08:00 - 20:00 (Thứ 2 - CN)')),
                ':chucoso'    => trim((string) ($info['chucoso'] ?? 'Chủ Cơ Sở')),
                ':trangthai'  => trim((string) ($info['trangthai'] ?? 'Đang hoạt động')),
                ':nganhang'   => trim((string) ($info['nganHang'] ?? 'Agribank')),
                ':chutk'      => trim((string) ($info['chuTaiKhoan'] ?? 'LAM NGUYEN NHAT DUY')),
                ':sotk'       => trim((string) ($info['soTaiKhoan'] ?? '7404205175793')),
            ]);
        }

        // Đồng bộ lại thông số VietQR sang 05_cau_hinh_he_thong
        $updCH = $pdo->prepare('INSERT INTO `05_cau_hinh_he_thong` (`khoa`, `gia_tri`) VALUES (:k, :v) ON DUPLICATE KEY UPDATE `gia_tri` = VALUES(`gia_tri`)');
        $updCH->execute([':k' => 'vietqr_nganhang',    ':v' => trim((string) ($info['nganHang'] ?? 'Agribank'))]);
        $updCH->execute([':k' => 'vietqr_chutaikhoan', ':v' => trim((string) ($info['chuTaiKhoan'] ?? 'LAM NGUYEN NHAT DUY'))]);
        $updCH->execute([':k' => 'vietqr_sotaikhoan',  ':v' => trim((string) ($info['soTaiKhoan'] ?? '7404205175793'))]);

        $pdo->commit();
        traJson(['ok' => true, 'bang' => '05_thong_tin_co_so']);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

traJson(['ok' => false, 'thongbao' => 'Hành động POST không hợp lệ: ' . $action], 400);
