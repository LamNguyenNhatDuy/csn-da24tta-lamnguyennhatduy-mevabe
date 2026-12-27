# Xây dựng website quản lý dịch vụ chăm sóc Mẹ và Bé

> **Đồ án Cơ sở ngành Công nghệ Thông tin** – Xây dựng website quản lý dịch vụ chăm sóc Mẹ và Bé (đặt lịch chăm sóc tại nhà/tại cơ sở kết hợp cửa hàng bán sản phẩm thiết yếu đi kèm như sữa, tã bỉm, bình sữa, đồ ăn dặm, đồ dùng sau sinh), hỗ trợ phân quyền 3 vai trò (**Khách hàng – Nhân viên – Chủ cơ sở**).

---

## 1. Thông tin Đồ án & Sinh viên

| Hạng mục | Thông tin |
| :--- | :--- |
| **Tên đề tài** | Xây dựng website quản lý dịch vụ chăm sóc Mẹ và Bé |
| **Sinh viên thực hiện** | Lâm Nguyễn Nhật Duy |
| **Lớp – Trường** | DA24TTA – Trường Đại học Trà Vinh |
| **MSSV** | 110124047 |
| **Giảng viên hướng dẫn** | Dương Ngọc Vân Khanh |
---
## 2. Chức năng chính của hệ thống

### 2.1. Xác thực & Phân quyền
- **Đăng nhập (`login.html`):** Hỗ trợ đăng nhập bằng Email, Số điện thoại hoặc Tên đăng nhập; có nút ẩn/hiện mật khẩu, tùy chọn **Ghi nhớ đăng nhập** và tự động điều hướng đúng phân hệ theo vai trò (`khachhang`, `nhanvien`, `chucoso`).
- **Đăng ký (`register.html`):** Tạo mới tài khoản khách hàng, tự động kiểm tra trùng tài khoản và đồng bộ vào bảng `01_tai_khoan` & `01_khach_hang`.
- **Quên mật khẩu (`forgot-password.html`):** Cho phép đặt lại mật khẩu nhanh theo Email hoặc Số điện thoại đã đăng ký.
- **Bảo vệ truy cập & phiên đăng nhập:** Quản lý phiên bằng PHP Session kết hợp kiểm tra vai trò ở tầng giao diện.

### 2.2. Phân hệ Khách hàng (`index.html`, `khachhang.html`)
- **Trang chủ & Giao diện đồng bộ:** Bố cục đồng nhất giữa chế độ khách vãng lai (`index.html`) và khách đã đăng nhập (`khachhang.html`), có thanh tìm kiếm toàn trang, slider banner tự động và menu danh mục bên trái kèm bảng xem nhanh khi di chuột.
- **Tra cứu & Lọc danh mục:** Xem chi tiết **9 dịch vụ chăm sóc** (lọc theo danh mục, đối tượng, hình thức) và **12 sản phẩm Mẹ & Bé** (lọc theo nhóm hàng, độ tuổi, phân loại, vận chuyển).
- **Giỏ hàng & Mã ưu đãi:** Thêm/tăng giảm/xóa sản phẩm trong giỏ (`05_gio_hang`), áp dụng mã giảm giá (`MEVABE20K`, `SIEUHOI50K`, `CHAMSOC10`) và tự động tính tạm tính – giảm giá – thành tiền.
- **Đặt hàng, Đăng ký dịch vụ & Thanh toán:** Đặt đơn mua sản phẩm, đặt lịch hẹn dịch vụ theo ngày và khung giờ; sau khi nhân viên xác nhận, khách hàng có thể chọn thanh toán **Tiền mặt** hoặc **Chuyển khoản VietQR (Agribank)**.
- **Theo dõi yêu cầu & Hồ sơ cá nhân:** Xem trạng thái đơn hàng/dịch vụ (*Chờ xác nhận / Đã xác nhận / Đã thu hồi*), nhận thông báo kèm lời nhắn khi đơn bị thu hồi, hủy yêu cầu đang chờ và chỉnh sửa hồ sơ + ảnh đại diện.

### 2.3. Phân hệ Nhân viên (`nhanvien.html`)
- **Tổng quan nhanh:** 5 thẻ KPI gọn gàng theo thời gian thực (Khách hàng, Chờ xác nhận, Đã xác nhận, Đã thu hồi, Giá trị đơn sản phẩm) cùng thanh tìm kiếm và bộ lọc theo loại/trạng thái.
- **Xử lý Đơn hàng & Lịch dịch vụ:** Tiếp nhận yêu cầu mới từ khách hàng, thực hiện **Xác nhận** hoặc **Thu hồi kèm lời nhắn** gửi trực tiếp về giao diện khách hàng.
- **Tra cứu hồ sơ khách hàng:** Xem danh sách và lịch sử đơn hàng, dịch vụ đã đăng ký của từng khách hàng.
- **Lịch ca trực tuần:** Bảng lịch trực theo tuần (dùng `rowspan` gộp theo ngày), hỗ trợ đăng ký/hủy **Ca Sáng (`08:00–12:00`)**, **Ca Chiều (`13:30–17:30`)**, **Ca Tối (`18:00–21:30`)** với cơ chế tự động kiểm tra trùng ca, khóa các ca đã qua giờ và lưu đầy đủ họ tên nhân viên vào `04_lich_ca_truc`.
- **Hồ sơ nhân viên:** Cập nhật họ tên, số điện thoại, chuyên môn, khu vực phụ trách và ảnh đại diện.

### 2.4. Phân hệ Chủ cơ sở – Quản trị (`chucoso.html`)
- **Dashboard & Báo cáo theo kỳ:** 6 thẻ KPI tổng quan và biểu đồ phân tích theo kỳ (*Tháng này, Tháng trước, Năm nay, Tất cả*), hỗ trợ **Xuất báo cáo CSV**, **In báo cáo** và bấm trực tiếp vào từng thẻ KPI để xem/sửa/xóa chi tiết.
- **Quản lý Nhân sự:** Thêm mới tài khoản nhân viên (tự đồng bộ `01_tai_khoan` và `01_nhan_vien`), chỉnh sửa thông tin chuyên môn hoặc xóa nhân sự.
- **Quản lý Dịch vụ & Sản phẩm:** Thêm, chỉnh sửa, tải ảnh và xóa dịch vụ (`02_dich_vu`) hoặc sản phẩm (`02_san_pham`); thay đổi đồng bộ ngay sang trang Khách hàng.
- **Quản lý Đơn hàng, Lịch dịch vụ, Ca trực & Thông tin cơ sở:** Theo dõi/chỉnh sửa toàn bộ giao dịch, ca trực nhân viên và cập nhật trực tiếp thông tin cơ sở + tài khoản VietQR (`05_thong_tin_co_so`).

---

## 3. Công nghệ sử dụng & Cấu trúc thư mục

### 3.1. Công nghệ sử dụng
- **Frontend:** HTML5, CSS3 (bảng màu hồng pastel – kem đào – xanh mint pastel, Flexbox/CSS Grid), JavaScript (ES6+, `fetch()` API bất đồng bộ kèm fallback `localStorage`), **Lucide Icons** (SVG nét mảnh).
- **Backend:** **PHP 8+ (PDO)** sử dụng Prepared Statements chống SQL Injection, giao dịch `beginTransaction/commit/rollBack`, trả JSON chuẩn UTF-8 và quản lý phiên qua PHP Session.
- **Cơ sở dữ liệu & Máy chủ cục bộ:** **MySQL / MariaDB** trên **XAMPP** (Apache + phpMyAdmin), bộ mã ký tự `utf8mb4_unicode_ci`.

### 3.2. Cấu trúc thư mục dự án

```text
csn-da24tta-lamnguyennhatduy-mevabe/
├── index.html                           # Trang chủ (chế độ khách vãng lai đồng bộ giao diện Khách hàng)
├── README.md                            # Tài liệu giới thiệu & hướng dẫn chạy dự án
├── src/
│   ├── api/                             # Tầng Backend PHP (PDO) kết nối MySQL mevabe_db
│   │   ├── db.php                       # Cấu hình PDO, chuẩn hóa JSON & hàm tiện ích CSDL
│   │   ├── auth.php                     # API Đăng nhập, Đăng ký, Quên mật khẩu, Đăng xuất, Kiểm tra phiên
│   │   └── data.php                     # API GET bootstrap & POST lưu dữ liệu cho đủ 16 bảng mevabe_db
│   ├── assets/                          # Tài nguyên hình ảnh thực tế của website
│   │   ├── banners/                     # 12 ảnh banner chính & banner phụ
│   │   ├── payment/                     # Mã VietQR thanh toán (vietqr-agribank.png)
│   │   ├── products/                    # 12 ảnh sản phẩm (sp-001.jpg → sp-012.jpg)
│   │   └── services/                    # 9 ảnh dịch vụ chăm sóc (tam-be.jpg, me-sau-sinh.jpg, ...)
│   ├── css/
│   │   ├── app-ui.css                   # Kiểu hộp thoại thông báo & thành phần dùng chung
│   │   ├── common.css                   # Biến màu pastel & style nền dùng chung
│   │   ├── css-dangki-dangnhap/
│   │   │   └── auth.css                 # Giao diện bộ 3 trang Đăng nhập / Đăng ký / Quên mật khẩu
│   │   └── css-nhom-nguoi-dung/
│   │       ├── khachhang.css            # Giao diện Trang chủ & Khách hàng
│   │       ├── nhanvien.css             # Giao diện Nhân viên & Lịch ca trực tuần
│   │       └── chucoso.css              # Giao diện Chủ cơ sở & Dashboard báo cáo
│   ├── database/
│   │   ├── mevabe_db.sql                # Script SQL đầy đủ (16 bảng, 3 View, 1 Trigger, 1 Procedure + dữ liệu mẫu)
│   │   └── taikhoan_phanquyen.sql       # Script riêng Khu 01 (tài khoản & phân quyền)
│   ├── html/
│   │   ├── html-dangki-dangnhap/
│   │   │   ├── login.html               # Trang Đăng nhập
│   │   │   ├── register.html            # Trang Đăng ký khách hàng
│   │   │   └── forgot-password.html     # Trang Quên mật khẩu
│   │   └── html-nhom-nguoi-dung/
│   │       ├── khachhang.html           # Phân hệ Khách hàng (sau đăng nhập)
│   │       ├── nhanvien.html            # Phân hệ Nhân viên
│   │       └── chucoso.html             # Phân hệ Chủ cơ sở (Quản trị)
│   └── js/
│       ├── app-data.js                  # Tầng đồng bộ dữ liệu Frontend ↔ PHP API/MySQL (có fallback localStorage)
│       ├── app-ui.js                    # Thư viện modal thông báo, xác nhận & xử lý ảnh tải lên
│       ├── common.js                    # Tiện ích dùng chung
│       ├── js-dangki-dangnhap/
│       │   └── auth.js                  # Xử lý biểu mẫu đăng nhập, đăng ký, quên mật khẩu qua src/api/auth.php
│       └── js-nhom-nguoi-dung/
│           ├── khachhang.js             # Logic dịch vụ, sản phẩm, giỏ hàng, thanh toán, hồ sơ khách hàng
│           ├── nhanvien.js              # Logic xác nhận/thu hồi đơn, hồ sơ khách & lịch ca trực tuần
│           └── chucoso.js               # Logic KPI báo cáo, xuất CSV, quản lý nhân sự/SP/DV/cơ sở
├── progress-report/                     # Báo cáo tiến độ hàng tuần (Tuần 2 → Tuần 9)
├── setup/                               # Ghi chú cài đặt
└── thesis/                              # Thư mục tài liệu báo cáo đồ án (abs, doc, pdf, refs)
```

---

## 4. Cấu trúc cơ sở dữ liệu (`mevabe_db`)

Cơ sở dữ liệu `mevabe_db` được thiết kế chuẩn hóa trong file [`src/database/mevabe_db.sql`](src/database/mevabe_db.sql) gồm **16 bảng** gom thành **5 khu nghiệp vụ** có tiền tố số (`01_` → `05_`) để hiển thị thẳng hàng, dễ đọc trong phpMyAdmin, đi kèm **3 View**, **1 Trigger** và **1 Stored Procedure**:

| Khu nghiệp vụ | Số bảng | Danh sách bảng | Vai trò chính |
| :--- | :---: | :--- | :--- |
| **Khu 01 – Tài khoản & Phân quyền** | 4 | `01_phan_quyen`, `01_tai_khoan`, `01_khach_hang`, `01_nhan_vien` | Lưu vai trò, tài khoản đăng nhập và hồ sơ chi tiết Khách hàng, Nhân viên, Chủ cơ sở |
| **Khu 02 – Danh mục, Dịch vụ & Sản phẩm** | 3 | `02_danh_muc`, `02_dich_vu`, `02_san_pham` | Quản lý danh mục phân loại, 9 dịch vụ chăm sóc và 12 sản phẩm Mẹ & Bé |
| **Khu 03 – Đơn hàng & Đăng ký dịch vụ** | 3 | `03_don_hang`, `03_chi_tiet_don_hang`, `03_dang_ky_dich_vu` | Lưu đơn mua sản phẩm, chi tiết mặt hàng, lịch hẹn dịch vụ, trạng thái xác nhận/thu hồi & thanh toán |
| **Khu 04 – Lịch ca trực nhân viên** | 2 | `04_khung_ca_truc`, `04_lich_ca_truc` | Định nghĩa 3 khung ca (Sáng/Chiều/Tối) và lịch trực tuần kèm trực tiếp cột `ho_ten_nhan_vien` |
| **Khu 05 – Tiện ích & Cấu hình** | 4 | `05_thong_tin_co_so`, `05_ma_uu_dai`, `05_gio_hang`, `05_cau_hinh_he_thong` | Thông tin chi nhánh, tài khoản VietQR, mã giảm giá, giỏ hàng khách và cấu hình hệ thống |

**Thành phần nâng cao trong `mevabe_db.sql`:**
- **3 View xem nhanh (`99_view_*`):**
  - `99_view_don_hang_tong_hop`: Tổng hợp đơn hàng kèm tổng số mặt hàng, số lượng và thông tin thanh toán.
  - `99_view_lich_hen_dich_vu`: Tổng hợp lịch hẹn dịch vụ, thông tin khách hàng và nhân viên phụ trách.
  - `99_view_lich_ca_truc_tuan`: Xem lịch ca trực theo tuần kèm tên ca, khung giờ, số giờ và họ tên nhân viên.
- **1 Trigger (`trg_01_tai_khoan_sau_them`):** Tự động tạo bản ghi hồ sơ tương ứng trong `01_khach_hang` hoặc `01_nhan_vien` ngay khi thêm tài khoản mới vào `01_tai_khoan`.
- **1 Stored Procedure (`sp_chucoso_tao_nhanvien`):** Hỗ trợ Chủ cơ sở tạo tài khoản nhân viên và đồng bộ hồ sơ chi tiết trong một thao tác.

---

## 5. Hướng dẫn cài đặt & chạy thử

### Bước 1: Tải mã nguồn vào thư mục web của XAMPP
Clone repository hoặc giải nén mã nguồn vào thư mục `htdocs` của XAMPP với tên thư mục `mevabe`:
```bash
git clone <đường-dẫn-repository> C:\xampp\htdocs\mevabe
```
*(Đảm bảo file `index.html` nằm trực tiếp tại `C:\xampp\htdocs\mevabe\index.html`.)*

### Bước 2: Khởi động XAMPP
Mở **XAMPP Control Panel** và bấm **Start** cho 2 dịch vụ:
- **Apache** (máy chủ web PHP)
- **MySQL** (hệ quản trị cơ sở dữ liệu MariaDB)

### Bước 3: Tạo cơ sở dữ liệu và Import SQL
1. Truy cập `http://localhost/phpmyadmin`.
2. Tạo mới cơ sở dữ liệu tên **`mevabe_db`** với Collation **`utf8mb4_unicode_ci`** (hoặc import trực tiếp vì script đã có sẵn lệnh `CREATE DATABASE IF NOT EXISTS mevabe_db`).
3. Chọn CSDL `mevabe_db` → tab **Import (Nhập)** → chọn file:
   `C:\xampp\htdocs\mevabe\src\database\mevabe_db.sql`
4. Nhấn **Import / Thực hiện** để tạo đủ 16 bảng, 3 View, Trigger, Stored Procedure và dữ liệu mẫu.

### Bước 4: Kiểm tra cấu hình kết nối DB (`src/api/db.php`)
Mở file [`src/api/db.php`](src/api/db.php) và đảm bảo các hằng số khớp với XAMPP của máy (mặc định XAMPP không cần sửa):
```php
const DB_HOST    = '127.0.0.1';
const DB_PORT    = '3306';
const DB_NAME    = 'mevabe_db';
const DB_USER    = 'root';
const DB_PASS    = '';
const DB_CHARSET = 'utf8mb4';
```
*(Có thể mở nhanh `http://localhost/mevabe/src/api/db.php` trên trình duyệt; nếu trả về JSON `{"ok": true, "csdl": "mevabe_db", ...}` là kết nối thành công.)*

### Bước 5: Chạy website trên trình duyệt
Truy cập địa chỉ:
- **Trang chủ:** `http://localhost/mevabe/`
- **Trang đăng nhập:** `http://localhost/mevabe/src/html/html-dangki-dangnhap/login.html`

> **Lưu ý:** Nên truy cập qua `http://localhost/mevabe/` (khi XAMPP đang chạy) để mọi thao tác được lưu trực tiếp vào MySQL `mevabe_db`. Nếu mở trực tiếp file HTML qua giao thức `file://`, hệ thống sẽ hiển thị thông báo nhỏ và tự động chạy ở chế độ dự phòng bằng `localStorage`.

---

## 6. Tài khoản đăng nhập mẫu (Demo)

Các tài khoản dưới đây đã được khởi tạo sẵn trong bảng `01_tai_khoan` của file `src/database/mevabe_db.sql` để giảng viên kiểm tra nhanh đầy đủ 3 phân quyền:

| Phân quyền | Họ và tên | Tên đăng nhập / Email | Số điện thoại | Mật khẩu | Trang đích sau đăng nhập |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Chủ cơ sở (Quản trị)** | Chủ Cơ Sở | `admin` | — | `admin` | `chucoso.html` |
| **Nhân viên** | Trần Thu Thảo | `nv.thao@mevabe.vn` | `0901234567` | `123456` | `nhanvien.html` |
| **Nhân viên** | Nguyễn Thị Minh Thư | `nv.minhthu@mevabe.vn` | `0912345678` | `123456` | `nhanvien.html` |
| **Khách hàng** | Nguyễn Minh Anh | `khachhang@mevabe.vn` | `0987654321` | `123456` | `khachhang.html` |
| **Khách hàng** | Lâm Nguyễn Nhật Duy | `lamnguyennhatduy27@gmail.com` | `0326483623` | `123123123` | `khachhang.html` |

**Mã ưu đãi mẫu dùng thử khi đặt đơn hàng / đăng ký dịch vụ (`05_ma_uu_dai`):**
- `CHAMSOC10`: Giảm **10%** (tối đa `80.000đ`) cho đơn từ `100.000đ`.
- `MEVABE20K`: Giảm trực tiếp **`20.000đ`** cho đơn từ `150.000đ`.
- `SIEUHOI50K`: Giảm trực tiếp **`50.000đ`** cho đơn từ `450.000đ`.

---

## 7. Một số giao diện chính (Demo)

> **Hướng dẫn thêm ảnh chụp màn hình:** Tạo thư mục `docs/images/` ở gốc dự án, chụp màn hình các phân hệ tương ứng và lưu đúng tên tệp bên dưới để hình ảnh tự động hiển thị trên GitHub.

### Trang chủ & Phân hệ Khách hàng
![Giao diện Trang chủ Mẹ & Bé](docs/images/trang-chu.png)
*Hình 1: Trang chủ hiển thị banner pastel, thanh tìm kiếm, danh mục dịch vụ – sản phẩm và bảng xem nhanh.*

### Trang Đăng nhập / Đăng ký
![Giao diện Đăng nhập hệ thống](docs/images/dang-nhap.png)
*Hình 2: Giao diện xác thực đồng bộ cho cả 3 vai trò Khách hàng, Nhân viên và Chủ cơ sở.*

### Phân hệ Nhân viên – Quản lý đơn hàng & dịch vụ
![Giao diện Nhân viên xử lý đơn](docs/images/nhan-vien.png)
*Hình 3: Khu vực tiếp nhận, xác nhận/thu hồi đơn hàng sản phẩm, lịch dịch vụ và xem hồ sơ khách hàng.*

### Phân hệ Nhân viên – Lịch ca trực tuần
![Bảng Lịch ca trực tuần](docs/images/lich-ca-truc.png)
*Hình 4: Bảng đăng ký và theo dõi lịch ca trực tuần (Ca Sáng / Ca Chiều / Ca Tối) hiển thị thẳng hàng theo ngày.*

### Phân hệ Chủ cơ sở – Dashboard & Quản trị
![Giao diện Chủ cơ sở](docs/images/chu-co-so.png)
*Hình 5: Bảng điều khiển tổng quan 6 thẻ KPI theo kỳ, biểu đồ thống kê, xuất CSV và quản lý toàn hệ thống.*
