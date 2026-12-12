document.addEventListener("DOMContentLoaded", function () {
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

    // Banner tự động chạy trang xác thực (đồng bộ phong cách sống động như trang Khách hàng)
    (function khoiTaoBannerXacThuc() {
        const khungBanner = document.getElementById("auth-banner-slider");
        if (!khungBanner) return;

        function chuanHoaAnhXacThuc(duongDanTuSrc) {
            if (!duongDanTuSrc) return "";
            if (window.DuLieuUngDung && typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function") {
                return DuLieuUngDung.chuanHoaDuongDanAnh(duongDanTuSrc);
            }
            const hauTo = String(duongDanTuSrc).indexOf("assets/products/") === 0 ? "?v=20261205_p2" : "?v=20261205_bn3";
            return "../../" + String(duongDanTuSrc).replace(/^(?:\.\/|(?:\.\.\/)+)/, "") + hauTo;
        }

        const danhSachSlideGoc = [
            {
                fullPoster: true,
                tieude: "Sữa Thùng Sale Đậm Đến 30% & 100% Quà To",
                posterSrc: "assets/banners/hero-sua-thung-sale.jpg",
                duongdan: "../../../index.html#san-pham"
            },
            {
                nhan: "CHĂM SÓC MẸ SAU SINH",
                tieude: "THÔNG TIA SỮA & XÔNG HƠI",
                tiento: "GIẢM",
                chiso: "20%",
                tem: "SIÊU TỐC 1H",
                phu: "& TẶNG LƯỢT KIỂM TRA SỮA MẸ",
                thoigian: "Tại nhà 1H · Sóng siêu âm",
                conDauGoc: "ĐẶT LỊCH 1H",
                nut: "Đặt lịch ngay",
                duongdan: "../../../index.html#dich-vu",
                maunen: "radial-gradient(circle at 66% 42%, #ff7aa8 0%, #e11d48 54%, #9f1239 100%)",
                hinhChinh: "assets/services/thong-sua.jpg",
                hinhTrai: "assets/services/me-sau-sinh.jpg",
                hinhPhai: "assets/products/sp-012.jpg"
            },
            {
                nhan: "TẮM BÉ & THỦY LIỆU",
                tieude: "TẮM BÉ CHUẨN Y KHOA",
                tiento: "CHỈ TỪ",
                chiso: "280K",
                tem: "ƯU ĐÃI HOT",
                phu: "& VỆ SINH RỐN + MASSAGE NGỦ NGON",
                thoigian: "Tại nhà & Hồ thủy liệu 37°C",
                conDauGoc: "VÔ TRÙNG 100%",
                nut: "Xem dịch vụ bé",
                duongdan: "../../../index.html#dich-vu",
                maunen: "radial-gradient(circle at 66% 42%, #38bdf8 0%, #0284c7 55%, #1e40af 100%)",
                hinhChinh: "assets/services/tam-be.jpg",
                hinhTrai: "assets/services/boi-thuy-lieu.jpg",
                hinhPhai: "assets/products/sp-009.jpg"
            },
            {
                nhan: "BÌNH SỮA & ĂN DẶM",
                tieude: "COMBO PHILIPS AVENT & HIPP",
                tiento: "ĐẾN",
                chiso: "21%",
                tem: "CHÍNH HÃNG",
                phu: "& TẶNG CỌ BÌNH + FREESHIP 1H",
                thoigian: "Bảo hành 12 tháng · 1 đổi 1",
                conDauGoc: "FREE SHIP 1H",
                nut: "Săn combo ngay",
                duongdan: "../../../index.html#san-pham",
                maunen: "radial-gradient(circle at 66% 42%, #fbbf24 0%, #ea580c 55%, #b45309 100%)",
                hinhChinh: "assets/products/sp-007.jpg",
                hinhTrai: "assets/products/sp-006.jpg",
                hinhPhai: "assets/products/sp-008.jpg"
            },
            {
                nhan: "MẸ BẦU & DINH DƯỠNG",
                tieude: "MÁY HÚT SỮA & MORINAGA",
                tiento: "ĐẾN",
                chiso: "22%",
                tem: "QUÀ 305K",
                phu: "& TẶNG 20 TÚI TRỮ SỮA MẸ CAO CẤP",
                thoigian: "Đồng hành thai kỳ & kích sữa",
                conDauGoc: "TẶNG QUÀ XINH",
                nut: "Khám phá ngay",
                duongdan: "../../../index.html#san-pham",
                maunen: "radial-gradient(circle at 66% 42%, #d946ef 0%, #9333ea 54%, #6b21a8 100%)",
                hinhChinh: "assets/products/sp-012.jpg",
                hinhTrai: "assets/products/sp-011.jpg",
                hinhPhai: "assets/services/massage-bau.jpg"
            }
        ];

        const loaiTrang = khungBanner.getAttribute("data-page") || "login";
        const danhSachSlide = loaiTrang === "register"
            ? [danhSachSlideGoc[4], danhSachSlideGoc[0], danhSachSlideGoc[1], danhSachSlideGoc[2], danhSachSlideGoc[3]]
            : (loaiTrang === "forgot"
                ? [danhSachSlideGoc[1], danhSachSlideGoc[0], danhSachSlideGoc[2], danhSachSlideGoc[4], danhSachSlideGoc[3]]
                : danhSachSlideGoc);

        const locHtml = window.GiaoDien && typeof GiaoDien.locMaHtml === "function"
            ? GiaoDien.locMaHtml
            : s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

        khungBanner.innerHTML = `
            <div class="auth-banner-track">
                ${danhSachSlide.map(function (s, idx) {
                    if (s.fullPoster) {
                        return `
                            <div class="auth-banner-slide" data-href="${locHtml(s.duongdan)}" data-slide-idx="${idx}">
                                <a href="${locHtml(s.duongdan)}" class="auth-poster-slide" title="${locHtml(s.tieude)}">
                                    <img src="${locHtml(chuanHoaAnhXacThuc(s.posterSrc))}" alt="${locHtml(s.tieude)}" loading="eager">
                                </a>
                            </div>
                        `;
                    }
                    const anhChinh = chuanHoaAnhXacThuc(s.hinhChinh);
                    const anhTrai = chuanHoaAnhXacThuc(s.hinhTrai);
                    const anhPhai = chuanHoaAnhXacThuc(s.hinhPhai);
                    return `
                        <div class="auth-banner-slide" data-href="${locHtml(s.duongdan)}" data-slide-idx="${idx}">
                            <div class="auth-banner-card is-vivid" style="background: ${s.maunen};">
                                ${s.conDauGoc ? `<span class="auth-corner-stamp">${locHtml(s.conDauGoc)}</span>` : ""}
                                <div class="auth-promo-spotlight">
                                    <span class="auth-banner-tag">${locHtml(s.nhan)}</span>
                                    <div class="auth-promo-kicker">${locHtml(s.tieude)}</div>
                                    <div class="auth-promo-metric-row">
                                        <span class="auth-promo-prefix">${locHtml(s.tiento)}</span>
                                        <span class="auth-promo-big">${locHtml(s.chiso)}</span>
                                        ${s.tem ? `<span class="auth-promo-sticker">${locHtml(s.tem)}</span>` : ""}
                                    </div>
                                    <div class="auth-promo-sub">${locHtml(s.phu)}</div>
                                    <div class="auth-promo-foot-row">
                                        <a href="${locHtml(s.duongdan)}" class="auth-banner-link">${locHtml(s.nut)} &rarr;</a>
                                        ${s.thoigian ? `<span class="auth-promo-period">${locHtml(s.thoigian)}</span>` : ""}
                                    </div>
                                </div>
                                <div class="auth-collage">
                                    ${anhTrai ? `<div class="auth-collage-item back-left"><img src="${locHtml(anhTrai)}" alt="Sản phẩm &amp; Dịch vụ Mẹ và Bé" loading="eager"></div>` : ""}
                                    ${anhPhai ? `<div class="auth-collage-item back-right"><img src="${locHtml(anhPhai)}" alt="Ưu đãi Mẹ và Bé" loading="eager"></div>` : ""}
                                    <div class="auth-collage-item front-main"><img src="${locHtml(anhChinh)}" alt="${locHtml(s.tieude)}" loading="eager"></div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
            <button type="button" class="auth-banner-arrow prev" aria-label="Banner trước">&lsaquo;</button>
            <button type="button" class="auth-banner-arrow next" aria-label="Banner sau">&rsaquo;</button>
            <div class="auth-banner-dots">
                ${danhSachSlide.map((_, i) => `<button type="button" class="auth-banner-dot${i === 0 ? " active" : ""}" data-idx="${i}" aria-label="Banner ${i + 1}"></button>`).join("")}
            </div>
        `;

        khungBanner.querySelectorAll(".auth-banner-card.is-vivid").forEach(function (card) {
            card.addEventListener("click", function (e) {
                if (e.target.closest("a")) return;
                const slide = card.closest(".auth-banner-slide");
                const href = slide ? slide.getAttribute("data-href") : "";
                if (href) window.location.href = href;
            });
        });

        const thanhTruot = khungBanner.querySelector(".auth-banner-track");
        const cacCham = khungBanner.querySelectorAll(".auth-banner-dot");
        const nutTruoc = khungBanner.querySelector(".auth-banner-arrow.prev");
        const nutSau = khungBanner.querySelector(".auth-banner-arrow.next");
        let chiSo = 0;
        let boDem = null;
        let tamDung = false;

        function chuyenDen(chiSoMoi) {
            chiSo = ((chiSoMoi % danhSachSlide.length) + danhSachSlide.length) % danhSachSlide.length;
            thanhTruot.style.transform = `translate3d(-${chiSo * 100}%, 0, 0)`;
            cacCham.forEach((d, i) => d.classList.toggle("active", i === chiSo));
        }

        function batDauChay() {
            clearInterval(boDem);
            if (!tamDung && !document.hidden) {
                boDem = setInterval(function () { chuyenDen(chiSo + 1); }, 4200);
            }
        }

        if (nutTruoc) nutTruoc.addEventListener("click", function () { chuyenDen(chiSo - 1); batDauChay(); });
        if (nutSau) nutSau.addEventListener("click", function () { chuyenDen(chiSo + 1); batDauChay(); });
        cacCham.forEach(cham => cham.addEventListener("click", function () {
            chuyenDen(parseInt(cham.getAttribute("data-idx"), 10) || 0);
            batDauChay();
        }));
        khungBanner.addEventListener("mouseenter", function () { tamDung = true; clearInterval(boDem); });
        khungBanner.addEventListener("mouseleave", function () { tamDung = false; batDauChay(); });
        document.addEventListener("visibilitychange", batDauChay);
        batDauChay();
    })();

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

    // Đăng ký tài khoản khách hàng
    const bieuMauDangKy = document.getElementById("register-form");
    if (bieuMauDangKy) {
        bieuMauDangKy.addEventListener("submit", function (e) {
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

            if (window.GiaoDien) {
                GiaoDien.thanhCong({
                    tieude: "Đăng ký thành công!",
                    noidung: "Tài khoản khách hàng của bạn đã được tạo. Bạn có thể đăng nhập ngay bây giờ.",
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
        bieuMauDangNhap.addEventListener("submit", function (e) {
            e.preventDefault();
            const taiKhoan = document.getElementById("login-email").value.trim();
            const matKhau = document.getElementById("login-password").value;
            const khungLoi = document.getElementById("login-error");
            khungLoi.style.display = "none";

            const danhSach = taiDanhSachNguoiDung();
            const viTri = timViTriNguoiDung(danhSach, taiKhoan);
            const nguoiDungKhop = viTri !== -1 && danhSach[viTri].matkhau === matKhau ? danhSach[viTri] : null;

            if (!nguoiDungKhop) {
                hienThiLoiBieuMau(khungLoi, "Sai thông tin đăng nhập hoặc mật khẩu!");
                return;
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
        bieuMauQuenMatKhau.addEventListener("submit", function (e) {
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

            if (window.GiaoDien) {
                const daCapNhat = danhSach[viTri];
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
