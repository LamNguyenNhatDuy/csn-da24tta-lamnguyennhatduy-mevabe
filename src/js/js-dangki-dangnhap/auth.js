document.addEventListener("DOMContentLoaded", function () {
    const KHOA_GHI_NHO_TAI_KHOAN = "mevabe_ghinho_taikhoan";
    const nhanVaiTro = {
        khachhang: "Khách Hàng",
        nhanvien: "Nhân Viên",
        chucoso: "Chủ Cơ Sở"
    };

    if (window.DuLieuUngDung && typeof DuLieuUngDung.damBaoChuCoSoMacDinh === "function") {
        DuLieuUngDung.damBaoChuCoSoMacDinh();
    }

    // Tải danh sách tài khoản từ LocalStorage
    function taiDanhSachNguoiDung() {
        if (window.DuLieuUngDung) return DuLieuUngDung.taiNguoiDung();
        try {
            return JSON.parse(localStorage.getItem("mevabe_nguoidung")) || [];
        } catch (loi) {
            return [];
        }
    }

    // Lưu danh sách tài khoản
    function luuDanhSachNguoiDung(danhSach) {
        if (window.DuLieuUngDung && typeof DuLieuUngDung.luuNguoiDung === "function") {
            return DuLieuUngDung.luuNguoiDung(danhSach);
        }
        localStorage.setItem("mevabe_nguoidung", JSON.stringify(danhSach));
        return true;
    }

    // Tìm tài khoản theo email hoặc số điện thoại
    function timViTriNguoiDung(danhSach, duLieuNhap) {
        const sach = String(duLieuNhap || "").trim();
        const chuThuong = sach.toLowerCase();
        return danhSach.findIndex(function (nd) {
            if (!nd) return false;
            const emailND = (nd.email || "").trim().toLowerCase();
            const sdtND = (nd.sodienthoai || "").trim();
            return emailND === chuThuong || (sdtND && sdtND === sach);
        });
    }

    function hienThiLoiBieuMau(theLoi, thongBao) {
        if (!theLoi) return;
        theLoi.textContent = thongBao;
        theLoi.style.display = "block";
    }

    // Ẩn hoặc hiện mật khẩu
    document.querySelectorAll(".btn-toggle-pw").forEach(function (nut) {
        nut.addEventListener("click", function () {
            const oNhap = document.getElementById(nut.getAttribute("data-target"));
            if (!oNhap) return;
            const dangAn = oNhap.type === "password";
            oNhap.type = dangAn ? "text" : "password";
            nut.setAttribute("aria-label", dangAn ? "Ẩn mật khẩu" : "Hiện mật khẩu");
            nut.setAttribute("title", dangAn ? "Ẩn mật khẩu" : "Hiện mật khẩu");
        });
    });

    // Gọi API PHP xác thực (fallback localStorage nếu mở qua file:// hoặc không kết nối được XAMPP)
    async function goiApiXacThuc(duLieuGui) {
        if (!window.DuLieuUngDung || !DuLieuUngDung.laMoiTruongHttp || typeof fetch !== "function") {
            return { dungDuPhong: true };
        }
        try {
            const phanHoi = await fetch(DuLieuUngDung.DUONG_DAN_API + "auth.php", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json; charset=utf-8" },
                body: JSON.stringify(duLieuGui)
            });
            const duLieu = await phanHoi.json().catch(function () { return null; });
            if (!duLieu || typeof duLieu.ok !== "boolean") {
                return { dungDuPhong: true };
            }
            return { dungDuPhong: false, status: phanHoi.status, duLieu: duLieu };
        } catch (loi) {
            return { dungDuPhong: true };
        }
    }

    // Đăng ký tài khoản khách hàng
    const bieuMauDangKy = document.getElementById("register-form");
    if (bieuMauDangKy) {
        bieuMauDangKy.addEventListener("submit", async function (e) {
            e.preventDefault();
            const hoTen = document.getElementById("reg-fullname").value.trim();
            const emailHoacSdt = document.getElementById("reg-email").value.trim();
            const matKhau = document.getElementById("reg-password").value;
            const xacNhanMatKhau = document.getElementById("reg-confirm-password").value;
            const khungLoi = document.getElementById("register-error");
            khungLoi.style.display = "none";

            if (!hoTen || !emailHoacSdt) {
                hienThiLoiBieuMau(khungLoi, "Vui lòng nhập đầy đủ họ tên và email hoặc số điện thoại!");
                return;
            }
            if (matKhau !== xacNhanMatKhau) {
                hienThiLoiBieuMau(khungLoi, "Mật khẩu xác nhận không khớp!");
                return;
            }

            const ketQuaApi = await goiApiXacThuc({
                action: "register",
                hoten: hoTen,
                email: emailHoacSdt,
                matkhau: matKhau
            });

            if (!ketQuaApi.dungDuPhong) {
                if (!ketQuaApi.duLieu.ok) {
                    hienThiLoiBieuMau(khungLoi, ketQuaApi.duLieu.thongbao || "Không thể đăng ký tài khoản!");
                    return;
                }
                if (window.DuLieuUngDung && typeof DuLieuUngDung.dongBoTuMayChu === "function") {
                    DuLieuUngDung.dongBoTuMayChu();
                }
            } else {
                const danhSach = taiDanhSachNguoiDung();
                if (timViTriNguoiDung(danhSach, emailHoacSdt) !== -1) {
                    hienThiLoiBieuMau(khungLoi, "Tài khoản, email hoặc số điện thoại này đã tồn tại!");
                    return;
                }

                const laSoDienThoai = /^0\d{8,10}$/.test(emailHoacSdt);
                danhSach.push({
                    hoten: hoTen,
                    email: emailHoacSdt,
                    matkhau: matKhau,
                    vaitro: "khachhang",
                    sodienthoai: laSoDienThoai ? emailHoacSdt : "",
                    ngaysinh: "",
                    diachi: "",
                    anhdaidien: ""
                });

                if (!luuDanhSachNguoiDung(danhSach)) {
                    hienThiLoiBieuMau(khungLoi, "Không thể lưu tài khoản vào cơ sở dữ liệu. Vui lòng thử lại!");
                    return;
                }
            }

            if (window.GiaoDien) {
                GiaoDien.thanhCong({
                    tieude: "Đăng ký thành công!",
                    noidung: "Tài khoản khách hàng của bạn đã được tạo trong cơ sở dữ liệu. Bạn có thể đăng nhập ngay bây giờ.",
                    chitiet: [
                        ["Họ và tên", hoTen],
                        ["Tài khoản", emailHoacSdt],
                        ["Vai trò", nhanVaiTro.khachhang]
                    ],
                    nutdong: "Đăng nhập ngay",
                    khidong: function () { window.location.href = "login.html"; }
                });
            } else {
                window.location.href = "login.html";
            }
        });
    }

    // Đăng nhập hệ thống
    const bieuMauDangNhap = document.getElementById("login-form");
    if (bieuMauDangNhap) {
        const oTaiKhoanDangNhap = document.getElementById("login-email");
        const oGhiNho = document.getElementById("remember-login");
        try {
            const taiKhoanDaLuu = localStorage.getItem(KHOA_GHI_NHO_TAI_KHOAN);
            if (taiKhoanDaLuu && oTaiKhoanDangNhap) {
                oTaiKhoanDangNhap.value = taiKhoanDaLuu;
                if (oGhiNho) oGhiNho.checked = true;
            }
        } catch (loi) {
            // Bỏ qua nếu trình duyệt chặn LocalStorage
        }

        bieuMauDangNhap.addEventListener("submit", async function (e) {
            e.preventDefault();
            const taiKhoan = oTaiKhoanDangNhap.value.trim();
            const matKhau = document.getElementById("login-password").value;
            const khungLoi = document.getElementById("login-error");
            khungLoi.style.display = "none";

            let nguoiDungKhop = null;
            const ketQuaApi = await goiApiXacThuc({
                action: "login",
                taikhoan: taiKhoan,
                matkhau: matKhau
            });

            if (!ketQuaApi.dungDuPhong) {
                if (!ketQuaApi.duLieu.ok || !ketQuaApi.duLieu.nguoidung) {
                    hienThiLoiBieuMau(khungLoi, ketQuaApi.duLieu.thongbao || "Sai thông tin đăng nhập hoặc mật khẩu!");
                    return;
                }
                nguoiDungKhop = ketQuaApi.duLieu.nguoidung;
            } else {
                const danhSach = taiDanhSachNguoiDung();
                const viTri = timViTriNguoiDung(danhSach, taiKhoan);
                nguoiDungKhop = viTri !== -1 && danhSach[viTri].matkhau === matKhau ? danhSach[viTri] : null;
                if (!nguoiDungKhop) {
                    hienThiLoiBieuMau(khungLoi, "Sai thông tin đăng nhập hoặc mật khẩu!");
                    return;
                }
            }

            try {
                if (oGhiNho && oGhiNho.checked) {
                    localStorage.setItem(KHOA_GHI_NHO_TAI_KHOAN, taiKhoan);
                } else {
                    localStorage.removeItem(KHOA_GHI_NHO_TAI_KHOAN);
                }
            } catch (loi) {
                // Bỏ qua lỗi lưu ghi nhớ
            }

            if (window.DuLieuUngDung && typeof DuLieuUngDung.datNguoiDungHienTai === "function") {
                DuLieuUngDung.datNguoiDungHienTai(nguoiDungKhop);
            }

            const duongDanTheoVaiTro = {
                khachhang: "../html-nhom-nguoi-dung/khachhang.html",
                nhanvien: "../html-nhom-nguoi-dung/nhanvien.html",
                chucoso: "../html-nhom-nguoi-dung/chucoso.html"
            };
            if (duongDanTheoVaiTro[nguoiDungKhop.vaitro]) {
                window.location.href = duongDanTheoVaiTro[nguoiDungKhop.vaitro];
            }
        });
    }

    // Đặt lại mật khẩu khi quên
    const bieuMauQuenMatKhau = document.getElementById("forgot-form");
    if (bieuMauQuenMatKhau) {
        bieuMauQuenMatKhau.addEventListener("submit", async function (e) {
            e.preventDefault();
            const taiKhoan = document.getElementById("forgot-email").value.trim();
            const matKhauMoi = document.getElementById("new-password").value;
            const xacNhanMatKhauMoi = document.getElementById("confirm-new-password").value;
            const khungLoi = document.getElementById("forgot-error");
            khungLoi.style.display = "none";

            if (matKhauMoi !== xacNhanMatKhauMoi) {
                hienThiLoiBieuMau(khungLoi, "Mật khẩu xác nhận không khớp!");
                return;
            }

            let daCapNhat = null;
            const ketQuaApi = await goiApiXacThuc({
                action: "forgot",
                taikhoan: taiKhoan,
                matkhaumoi: matKhauMoi
            });

            if (!ketQuaApi.dungDuPhong) {
                if (!ketQuaApi.duLieu.ok) {
                    hienThiLoiBieuMau(khungLoi, ketQuaApi.duLieu.thongbao || "Không thể đặt lại mật khẩu!");
                    return;
                }
                daCapNhat = ketQuaApi.duLieu.nguoidung || { hoten: "", email: taiKhoan, vaitro: "khachhang" };
                if (window.DuLieuUngDung && typeof DuLieuUngDung.dongBoTuMayChu === "function") {
                    DuLieuUngDung.dongBoTuMayChu();
                }
            } else {
                const danhSach = taiDanhSachNguoiDung();
                const viTri = timViTriNguoiDung(danhSach, taiKhoan);
                if (viTri === -1) {
                    hienThiLoiBieuMau(khungLoi, "Không tìm thấy tài khoản với email hoặc SĐT này!");
                    return;
                }

                danhSach[viTri].matkhau = matKhauMoi;
                if (!luuDanhSachNguoiDung(danhSach)) {
                    hienThiLoiBieuMau(khungLoi, "Không thể lưu mật khẩu mới vào cơ sở dữ liệu!");
                    return;
                }
                daCapNhat = danhSach[viTri];
            }

            if (window.GiaoDien) {
                GiaoDien.thanhCong({
                    tieude: "Cập nhật mật khẩu thành công!",
                    noidung: "Mật khẩu mới đã được lưu lại. Vui lòng đăng nhập bằng mật khẩu mới.",
                    chitiet: [
                        ["Họ và tên", daCapNhat.hoten || "Chưa cập nhật"],
                        ["Tài khoản", daCapNhat.email],
                        ["Vai trò", nhanVaiTro[daCapNhat.vaitro] || daCapNhat.vaitro]
                    ],
                    nutdong: "Đăng nhập ngay",
                    khidong: function () { window.location.href = "login.html"; }
                });
            } else {
                window.location.href = "login.html";
            }
        });
    }
});
