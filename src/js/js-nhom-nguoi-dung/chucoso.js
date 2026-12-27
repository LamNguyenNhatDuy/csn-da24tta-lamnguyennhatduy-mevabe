let danhSachNhanVien = DuLieuUngDung.taiNhanVien();

let anhDaiDienTamModal = "";
let hinhDichVuTam = "";
let hinhSanPhamTam = "";

const KHOA_HOSO_KHACHHANG = "mevabe_hosokhachhang";

function luuDanhSachNhanVien() {
    if (DuLieuUngDung.luuNhanVien(danhSachNhanVien)) {
        return true;
    }
    GiaoDien.loi({
        tieude: "Không thể lưu dữ liệu",
        noidung: "Không thể cập nhật danh sách nhân viên vào cơ sở dữ liệu."
    });
    return false;
}

// Đồng bộ danh sách nhân viên với bảng tài khoản người dùng
function dongBoNhanVienVoiNguoiDung() {
    danhSachNhanVien = DuLieuUngDung.taiNhanVien();
    const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
    let daThayDoi = false;

    dsNguoiDung.forEach(function (nd) {
        if (!nd || nd.vaitro !== "nhanvien" || !nd.email) return;
        const emailND = nd.email.trim().toLowerCase();
        const sdtND = (nd.sodienthoai || "").trim();

        const viTri = danhSachNhanVien.findIndex(function (nv) {
            if (!nv) return false;
            if (nv.email && nv.email.trim().toLowerCase() === emailND) return true;
            if (sdtND && nv.sodienthoai && nv.sodienthoai.trim() === sdtND) return true;
            return false;
        });

        if (viTri !== -1) {
            const nv = danhSachNhanVien[viTri];
            const banCapNhat = {
                hoten: nd.hoten || nv.hoten || "",
                email: nd.email || nv.email || "",
                sodienthoai: nd.sodienthoai || nv.sodienthoai || "",
                chuyenmon: nd.chuyenmon !== undefined ? nd.chuyenmon : (nv.chuyenmon || ""),
                khuvuc: nd.khuvuc !== undefined ? nd.khuvuc : (nv.khuvuc || ""),
                anhdaidien: nd.anhdaidien !== undefined ? nd.anhdaidien : (nv.anhdaidien || "")
            };
            if (
                banCapNhat.hoten !== nv.hoten ||
                banCapNhat.email !== nv.email ||
                banCapNhat.sodienthoai !== nv.sodienthoai ||
                banCapNhat.chuyenmon !== nv.chuyenmon ||
                banCapNhat.khuvuc !== nv.khuvuc ||
                banCapNhat.anhdaidien !== nv.anhdaidien
            ) {
                danhSachNhanVien[viTri] = banCapNhat;
                daThayDoi = true;
            }
        } else {
            danhSachNhanVien.push({
                hoten: nd.hoten || "Nhân viên",
                email: nd.email,
                sodienthoai: nd.sodienthoai || "",
                chuyenmon: nd.chuyenmon || "",
                khuvuc: nd.khuvuc || "",
                anhdaidien: nd.anhdaidien || ""
            });
            daThayDoi = true;
        }
    });

    if (daThayDoi && (!DuLieuUngDung.laMoiTruongHttp || DuLieuUngDung.ketNoiMayChu)) {
        luuDanhSachNhanVien();
    }
}

function triHoanChuCoSo(ham, treMs) {
    let boDem = null;
    return function () {
        const nguCanh = this;
        const thamSo = arguments;
        clearTimeout(boDem);
        boDem = setTimeout(function () {
            ham.apply(nguCanh, thamSo);
        }, treMs);
    };
}

function layTuKhoaTimKiem(idOInput) {
    const el = document.getElementById(idOInput);
    return el ? el.value.trim().toLowerCase() : "";
}

function capNhatHuyHieuDem(id, giaTri) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(giaTri);
}

/* Quản lý nhân viên */
function hienThiBangNhanVien() {
    const phanThanBang = document.getElementById("staff-table-body");
    if (!phanThanBang) return;

    dongBoNhanVienVoiNguoiDung();
    capNhatHuyHieuDem("side-staff-count", danhSachNhanVien.length);

    const tuKhoa = layTuKhoaTimKiem("staff-table-search");
    const cacDong = [];
    danhSachNhanVien.forEach((nv, chiSo) => {
        if (!nv) return;
        if (tuKhoa) {
            const chuoiTim = `${nv.hoten || ""} ${nv.email || ""} ${nv.sodienthoai || ""} ${nv.chuyenmon || ""} ${nv.khuvuc || ""}`.toLowerCase();
            if (chuoiTim.indexOf(tuKhoa) === -1) return;
        }
        cacDong.push({ nv, chiSo });
    });
    capNhatHuyHieuDem("staff-count-pill", tuKhoa ? `${cacDong.length}/${danhSachNhanVien.length} nhân sự` : `${danhSachNhanVien.length} nhân sự`);

    if (cacDong.length === 0) {
        const tieuDeTrong = danhSachNhanVien.length === 0
            ? "Chưa có nhân viên nào trong hệ thống"
            : "Không có nhân viên khớp từ khóa";
        const moTaTrong = danhSachNhanVien.length === 0
            ? 'Hãy bấm "+ Mở Tài Khoản Nhân Viên" ở góc phải để thêm nhân viên mới.'
            : "Vui lòng thử từ khóa tìm kiếm khác.";
        phanThanBang.innerHTML = `<tr><td colspan="6" style="padding: 16px;">${taoKhoiTrongBaoCao(tieuDeTrong, moTaTrong)}</td></tr>`;
        return;
    }

    phanThanBang.innerHTML = cacDong.map(({ nv, chiSo }) => `
        <tr>
            <td>
                <div class="staff-name-cell">
                    ${GiaoDien.htmlAnhDaiDien(nv.anhdaidien, nv.hoten, 34)}
                    <span>${GiaoDien.locMaHtml(nv.hoten || "Chưa cập nhật")}</span>
                </div>
            </td>
            <td>${GiaoDien.locMaHtml(nv.email || "Chưa cấp TK")}</td>
            <td>${GiaoDien.locMaHtml(nv.sodienthoai || "Chưa cập nhật")}</td>
            <td>${GiaoDien.locMaHtml(nv.chuyenmon || "Chưa cập nhật")}</td>
            <td>${GiaoDien.locMaHtml(nv.khuvuc || "Chưa cập nhật")}</td>
            <td style="text-align: center; white-space: nowrap;">
                <button class="btn-sm" style="background: #e0f2fe; color: #0284c7;" onclick="xemChiTietNhanVien(${chiSo})">Xem dữ liệu</button>
                <button class="btn-sm btn-edit" onclick="suaNhanVien(${chiSo})">Sửa</button>
                <button class="btn-sm btn-delete" onclick="xoaNhanVien(${chiSo})">Xóa</button>
            </td>
        </tr>
    `).join("");
}

function laCaTrucCuaNhanVien(ca, nhanVien) {
    if (!ca || !nhanVien) return false;
    const emailNV = (nhanVien.email || "").trim().toLowerCase();
    const emailCa = (ca.emailnhanvien || "").trim().toLowerCase();
    if (emailNV && emailCa) {
        return emailNV === emailCa;
    }
    const sdtNV = (nhanVien.sodienthoai || "").trim();
    const sdtCa = (ca.sdtnhanvien || "").trim();
    if (sdtNV && sdtCa) {
        return sdtNV === sdtCa;
    }
    const tenNV = (nhanVien.hoten || "").trim().toLowerCase();
    const tenCa = (ca.nhanvien || "").trim().toLowerCase();
    return Boolean(tenNV && tenCa && tenNV === tenCa);
}

window.xemChiTietNhanVien = function(chiSo) {
    const nv = danhSachNhanVien[chiSo];
    if (!nv) return;

    const tatCaCaTruc = DuLieuUngDung.taiCaTruc();
    const caCuaNV = tatCaCaTruc
        .filter(c => laCaTrucCuaNhanVien(c, nv))
        .slice()
        .sort((a, b) => (b.ngay || "").localeCompare(a.ngay || ""));

    const cacDong = caCuaNV.map(c => [
        DuLieuUngDung.dinhDangNgay(c.ngay),
        c.thu || "",
        c.giotruc || "",
        DuLieuUngDung.layTrangThaiCaTruc(c)
    ]);

    GiaoDien.hoSo({
        anhdaidien: nv.anhdaidien || "",
        hoten: nv.hoten || "Chưa cập nhật",
        phude: nv.chuyenmon || "Nhân viên cơ sở",
        chitiet: [
            ["Tài khoản đăng nhập", nv.email || "Chưa cập nhật"],
            ["Số điện thoại", nv.sodienthoai || "Chưa cập nhật"],
            ["Chuyên môn", nv.chuyenmon || "Chưa cập nhật"],
            ["Khu vực", nv.khuvuc || "Chưa cập nhật"]
        ],
        cacphan: [
            {
                tieude: `Lịch ca trực (${cacDong.length})`,
                bang: cacDong.length > 0 ? {
                    tieude: ["Ngày", "Thứ", "Ca", "Trạng thái"],
                    dong: cacDong
                } : null,
                trong: "Nhân viên chưa đăng ký ca trực nào."
            }
        ]
    });
};

function hienThiAnhDaiDienModal(duongDan, ten) {
    const xemTruocEl = document.getElementById("modal-staff-avatar-preview");
    const nutXoa = document.getElementById("btn-remove-modal-avatar");
    if (!xemTruocEl) return;
    xemTruocEl.innerHTML = "";
    xemTruocEl.appendChild(GiaoDien.taoAnhDaiDienDOM(duongDan, ten || "Nhân viên", 88));
    if (nutXoa) {
        if (duongDan) {
            nutXoa.classList.remove("hidden");
        } else {
            nutXoa.classList.add("hidden");
        }
    }
}

window.suaNhanVien = function(chiSo) {
    const nv = danhSachNhanVien[chiSo];
    if (!nv) return;

    document.getElementById("staff-index").value = chiSo;
    document.getElementById("staff-original-email").value = nv.email || "";
    document.getElementById("modal-staff-name").value = nv.hoten || "";
    document.getElementById("modal-staff-phone").value = nv.sodienthoai || "";
    document.getElementById("modal-staff-role").value = nv.chuyenmon || "";
    document.getElementById("modal-staff-area").value = nv.khuvuc || "";
    document.getElementById("modal-staff-email").value = nv.email || "";

    const oMatKhau = document.getElementById("modal-staff-password");
    const goiYMatKhau = document.getElementById("modal-staff-password-hint");
    if (oMatKhau) {
        oMatKhau.value = "";
        oMatKhau.required = false;
        oMatKhau.placeholder = "Để trống nếu giữ nguyên mật khẩu hiện tại";
    }
    if (goiYMatKhau) {
        goiYMatKhau.textContent = "Chỉ nhập nếu muốn đặt lại mật khẩu cho nhân viên.";
    }

    anhDaiDienTamModal = nv.anhdaidien || "";
    hienThiAnhDaiDienModal(anhDaiDienTamModal, nv.hoten || "Nhân viên");
    document.getElementById("staff-modal-title").textContent = "Cập Nhật Tài Khoản Nhân Viên";
    document.getElementById("btn-submit-staff-modal").textContent = "Lưu Cập Nhật";
    document.getElementById("staff-modal").classList.remove("hidden");
};

window.xoaNhanVien = function(chiSo) {
    const nv = danhSachNhanVien[chiSo];
    if (!nv) return;
    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa nhân viên",
        noidung: `Bạn có chắc chắn muốn xóa nhân viên "${nv.hoten || "Chưa rõ"}" và đóng tài khoản đăng nhập của họ không?`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa tài khoản",
        nuthuy: "Hủy",
        khixacnhan: function() {
            const daXoa = danhSachNhanVien.splice(chiSo, 1)[0];
            luuDanhSachNhanVien();

            if (daXoa && (daXoa.email || daXoa.sodienthoai)) {
                const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
                const emailXoa = (daXoa.email || "").trim().toLowerCase();
                const sdtXoa = (daXoa.sodienthoai || "").trim();
                const dsLoc = dsNguoiDung.filter(nd => {
                    if (!nd || nd.vaitro !== "nhanvien") return true;
                    if (emailXoa && nd.email && nd.email.trim().toLowerCase() === emailXoa) return false;
                    if (!emailXoa && sdtXoa && nd.sodienthoai && nd.sodienthoai.trim() === sdtXoa) return false;
                    return true;
                });
                DuLieuUngDung.luuNguoiDung(dsLoc);
            }

            hienThiBangNhanVien();
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa nhân viên",
                noidung: `Nhân viên "${daXoa.hoten || "Chưa rõ"}" và tài khoản đăng nhập đã được xóa khỏi hệ thống.`
            });
        }
    });
};

/* Tiện ích hình ảnh và giá bán danh mục */
function laAnhTaiLenTuyChinh(duongDan) {
    return Boolean(duongDan) && duongDan.indexOf("data:image/svg+xml") !== 0;
}

function dinhDangTienDanhMuc(soTien) {
    return Number(soTien || 0).toLocaleString("vi-VN") + "đ";
}

function chuanHoaGiaDanhMuc(giaTriBan, giaTriGoc, giaTriGiam) {
    const gia = Math.max(0, Math.round(Number(giaTriBan) || 0));
    const chuoiGocTho = String(giaTriGoc == null ? "" : giaTriGoc).trim();
    const giamgia = Math.min(99, Math.max(0, Math.round(Number(giaTriGiam) || 0)));
    let giagoc = chuoiGocTho !== "" ? Math.max(0, Math.round(Number(chuoiGocTho) || 0)) : 0;

    if (giagoc > 0 && giagoc < gia) giagoc = gia;
    if (giagoc === 0 && giamgia > 0 && gia > 0) {
        giagoc = Math.round(gia / (1 - giamgia / 100));
    }
    if (giagoc <= gia && giamgia === 0) giagoc = gia;
    return { gia, giagoc, giamgia };
}

function layMauMinhHoaDichVu(danhMuc) {
    switch (danhMuc) {
        case "Chăm sóc Bé":
            return { maunen: "#eff6ff", maunhan: "#0284c7" };
        case "Y tế & Dinh dưỡng":
            return { maunen: "#ecfdf5", maunhan: "#059669" };
        default:
            return { maunen: "#fff1f6", maunhan: "#ff4d8d" };
    }
}

function layNguonXemTruocDichVu(nguonTuyChinh, thongTinDuPhong) {
    if (nguonTuyChinh) {
        return typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
            ? DuLieuUngDung.chuanHoaDuongDanAnh(nguonTuyChinh)
            : nguonTuyChinh;
    }
    const kieu = layMauMinhHoaDichVu(thongTinDuPhong && thongTinDuPhong.danhmuc);
    return DuLieuUngDung.taoHinhMinhHoaDichVu({
        loaihinhve: (thongTinDuPhong && thongTinDuPhong.loaihinhve) || "mom-spa",
        maunen: (thongTinDuPhong && thongTinDuPhong.maunen) || kieu.maunen,
        maunhan: (thongTinDuPhong && thongTinDuPhong.maunhan) || kieu.maunhan
    });
}

function hienThiXemTruocAnhDanhMuc(idKhung, idNutXoa, nguonAnh, chuThayThe, hamPhanGiai, duPhong) {
    const khungEl = document.getElementById(idKhung);
    const nutXoa = document.getElementById(idNutXoa);
    if (!khungEl) return;

    const tuyChinh = laAnhTaiLenTuyChinh(nguonAnh);
    const nguonHienThi = hamPhanGiai(tuyChinh ? nguonAnh : "", duPhong);

    khungEl.innerHTML = "";
    const anh = document.createElement("img");
    anh.src = nguonHienThi;
    anh.alt = chuThayThe || "Hình ảnh";
    khungEl.appendChild(anh);

    if (nutXoa) {
        nutXoa.classList.toggle("hidden", !tuyChinh);
    }
}

function dongBoPhanTramGiamGia(oGiaBan, oGiaGoc, oGiamGia) {
    if (!oGiaBan || !oGiaGoc || !oGiamGia) return;
    const gia = Number(oGiaBan.value);
    const giaGoc = Number(oGiaGoc.value);
    if (!isNaN(gia) && !isNaN(giaGoc) && giaGoc > gia && giaGoc > 0) {
        const phanTram = Math.min(99, Math.max(0, Math.round(((giaGoc - gia) / giaGoc) * 100)));
        oGiamGia.value = String(phanTram);
    } else if (oGiaGoc.value.trim() !== "") {
        oGiamGia.value = "0";
    }
}

function hienThiXemTruocAnhDichVu(nguon, ten, duPhong) {
    hienThiXemTruocAnhDanhMuc(
        "modal-service-image-preview",
        "btn-remove-service-image",
        nguon,
        ten || "Ảnh dịch vụ",
        layNguonXemTruocDichVu,
        duPhong
    );
}

/* Đồng bộ chỉ số Sidebar theo báo cáo */
function capNhatThongKeTongQuanChuCoSo(duLieu) {
    if (!duLieu) return;
    const soDichVu = DuLieuUngDung.taiDichVu().length;
    const soSanPham = Array.isArray(duLieu.tatCaSanPham) ? duLieu.tatCaSanPham.length : DuLieuUngDung.taiSanPham().length;

    capNhatHuyHieuDem("side-staff-count", duLieu.tongNhanVien);
    capNhatHuyHieuDem("side-service-count", soDichVu);
    capNhatHuyHieuDem("side-product-count", soSanPham);

    const huyHieuCho = document.getElementById("side-pending-badge");
    if (huyHieuCho) {
        huyHieuCho.textContent = String(duLieu.soDonChoXacNhan);
        huyHieuCho.classList.toggle("hidden", !(duLieu.soDonChoXacNhan > 0));
    }
}

/* Quản lý dịch vụ */
function hienThiBangDichVu() {
    const phanThanBang = document.getElementById("services-table-body");
    if (!phanThanBang) return;

    const dsDichVu = DuLieuUngDung.taiDichVu();
    const tuKhoa = layTuKhoaTimKiem("service-table-search");
    const daLoc = !tuKhoa
        ? dsDichVu
        : dsDichVu.filter(dv => [dv.ten, dv.danhmuc, dv.doituong, dv.diadiem, dv.nhanthongso, dv.nhangiamgia]
            .join(" ").toLowerCase().includes(tuKhoa));

    capNhatHuyHieuDem("side-service-count", dsDichVu.length);
    capNhatHuyHieuDem("service-count-pill", tuKhoa ? `${daLoc.length}/${dsDichVu.length} dịch vụ` : `${dsDichVu.length} dịch vụ`);

    if (dsDichVu.length === 0) {
        phanThanBang.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Chưa có dịch vụ nào. Hãy bấm "+ Thêm Dịch Vụ" để tạo mới.</td></tr>`;
        return;
    }

    if (daLoc.length === 0) {
        phanThanBang.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Không tìm thấy dịch vụ phù hợp với "${GiaoDien.locMaHtml(tuKhoa)}".</td></tr>`;
        return;
    }

    phanThanBang.innerHTML = daLoc.map(dv => {
        const thoAnh = dv.hinhanh || dv.image || DuLieuUngDung.taoHinhMinhHoaDichVu(dv);
        const anhNho = typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
            ? DuLieuUngDung.chuanHoaDuongDanAnh(thoAnh)
            : thoAnh;
        const htmlAnh = `<span class="service-thumb"><img src="${GiaoDien.locMaHtml(anhNho)}" alt="${GiaoDien.locMaHtml(dv.ten)}" loading="lazy" decoding="async"></span>`;
        const soQuyenLoi = Array.isArray(dv.quyenloi) ? dv.quyenloi.length : 0;
        const thongTinPhu = [dv.nhanthongso, dv.nhangiamgia].filter(Boolean).join(" · ");
        const nhanGia = dv.gia > 0 ? dinhDangTienDanhMuc(dv.gia) : "Liên hệ";
        const htmlGiaGoc = dv.giagoc > dv.gia && dv.gia > 0
            ? `<div class="product-price-sub">${dinhDangTienDanhMuc(dv.giagoc)}</div>`
            : "";
        const htmlGiamGia = dv.giamgia > 0
            ? `<span class="product-badge-mini">-${dv.giamgia}%</span>`
            : "";

        return `
            <tr>
                <td>
                    <div class="staff-name-cell">
                        ${htmlAnh}
                        <div>
                            <div style="font-weight: 600; color: var(--primary);">${GiaoDien.locMaHtml(dv.ten)}</div>
                            ${thongTinPhu ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${GiaoDien.locMaHtml(thongTinPhu)}</div>` : ""}
                        </div>
                    </div>
                </td>
                <td>
                    <div style="font-weight: 500; font-size: 0.9rem;">${GiaoDien.locMaHtml(dv.danhmuc || "Chăm sóc Mẹ & Bé")}</div>
                    <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml([dv.doituong, dv.diadiem, dv.thoiluong].filter(Boolean).join(" · "))}</div>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                    <div style="font-weight: 700; color: var(--primary);">${nhanGia}</div>
                    ${htmlGiaGoc}
                    ${htmlGiamGia ? `<div style="margin-top: 2px;">${htmlGiamGia}</div>` : ""}
                </td>
                <td style="text-align: center; white-space: nowrap;">${soQuyenLoi} mục</td>
                <td style="text-align: center; white-space: nowrap;">
                    <button class="btn-sm" style="background: #e0f2fe; color: #0284c7;" onclick="xemChiTietDichVu('${GiaoDien.locMaHtml(dv.id)}')">Xem</button>
                    <button class="btn-sm btn-edit" onclick="suaDichVu('${GiaoDien.locMaHtml(dv.id)}')">Sửa</button>
                    <button class="btn-sm btn-delete" onclick="xoaDichVu('${GiaoDien.locMaHtml(dv.id)}')">Xóa</button>
                </td>
            </tr>
        `;
    }).join("");
}

window.xemChiTietDichVu = function(maDichVu) {
    const dsDichVu = DuLieuUngDung.taiDichVu();
    const dv = dsDichVu.find(s => s.id === maDichVu);
    if (!dv) return;

    const quyenLoi = Array.isArray(dv.quyenloi) ? dv.quyenloi : [];
    const hienThiGia = dv.gia > 0
        ? (dv.giagoc > dv.gia ? `${dinhDangTienDanhMuc(dv.gia)} (Giá gốc ${dinhDangTienDanhMuc(dv.giagoc)}, giảm ${dv.giamgia || 0}%)` : dinhDangTienDanhMuc(dv.gia))
        : "Liên hệ tư vấn";

    const thoAnhDV = dv.hinhanh || dv.image || DuLieuUngDung.taoHinhMinhHoaDichVu(dv);
    GiaoDien.hoSo({
        anhdaidien: typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
            ? DuLieuUngDung.chuanHoaDuongDanAnh(thoAnhDV)
            : thoAnhDV,
        hoten: dv.ten || "Dịch vụ",
        phude: [dv.danhmuc, dv.doituong, dv.diadiem].filter(Boolean).join(" · ") || dv.motangan || "",
        chitiet: [
            ["Mã dịch vụ", dv.id],
            ["Giá gói", hienThiGia],
            ["Thời lượng", dv.thoiluong || "Linh hoạt"],
            ["Nhãn hiển thị", [dv.nhangiamgia, dv.nhanthongso].filter(Boolean).join(" | ") || "Không có"],
            ["Mô tả ngắn", dv.motangan || "Chưa cập nhật"],
            ["Mô tả chi tiết", dv.mota || "Chưa cập nhật"]
        ],
        cacphan: [
            {
                tieude: `Quyền lợi gói dịch vụ (${quyenLoi.length})`,
                bang: quyenLoi.length > 0 ? {
                    tieude: ["STT", "Nội dung quyền lợi"],
                    dong: quyenLoi.map((ql, i) => [String(i + 1), ql])
                } : null,
                trong: "Chưa thiết lập quyền lợi cho dịch vụ này."
            }
        ]
    });
};

window.suaDichVu = function(maDichVu) {
    const dsDichVu = DuLieuUngDung.taiDichVu();
    const dv = dsDichVu.find(s => s.id === maDichVu);
    if (!dv) return;

    document.getElementById("service-edit-id").value = dv.id;
    document.getElementById("modal-service-name").value = dv.ten || "";
    document.getElementById("modal-service-category").value = dv.danhmuc || "Chăm sóc Mẹ";
    document.getElementById("modal-service-target").value = dv.doituong || "Mẹ sau sinh";
    document.getElementById("modal-service-location").value = dv.diadiem || "Tại nhà";
    document.getElementById("modal-service-duration").value = dv.thoiluong || "";
    document.getElementById("modal-service-price").value = dv.gia != null ? dv.gia : 0;
    document.getElementById("modal-service-original-price").value = dv.giagoc > dv.gia ? dv.giagoc : (dv.giagoc || "");
    document.getElementById("modal-service-discount").value = dv.giamgia != null ? dv.giamgia : 0;
    document.getElementById("modal-service-art").value = dv.loaihinhve || "mom-spa";
    document.getElementById("modal-service-spec").value = dv.nhanthongso || "";
    document.getElementById("modal-service-saletag").value = dv.nhangiamgia || "";
    document.getElementById("modal-service-short-desc").value = dv.motangan || "";
    document.getElementById("modal-service-desc").value = dv.mota || "";
    document.getElementById("modal-service-benefits").value = Array.isArray(dv.quyenloi) ? dv.quyenloi.join("\n") : "";

    hinhDichVuTam = laAnhTaiLenTuyChinh(dv.hinhanh) ? dv.hinhanh : "";
    hienThiXemTruocAnhDichVu(hinhDichVuTam, dv.ten, dv);

    document.getElementById("service-modal-title").textContent = "Chỉnh Sửa Dịch Vụ";
    document.getElementById("service-modal").classList.remove("hidden");
};

window.xoaDichVu = function(maDichVu) {
    const dsDichVu = DuLieuUngDung.taiDichVu();
    const viTri = dsDichVu.findIndex(s => s.id === maDichVu);
    if (viTri === -1) return;
    const dv = dsDichVu[viTri];

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa dịch vụ",
        noidung: `Bạn có chắc chắn muốn xóa dịch vụ "${dv.ten}"? Thay đổi sẽ đồng bộ ngay với trang Khách Hàng.`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa dịch vụ",
        nuthuy: "Hủy",
        khixacnhan: function() {
            const moiNhat = DuLieuUngDung.taiDichVu();
            const viTriXoa = moiNhat.findIndex(s => s.id === maDichVu);
            if (viTriXoa !== -1) {
                moiNhat.splice(viTriXoa, 1);
                if (!DuLieuUngDung.luuDichVu(moiNhat)) {
                    GiaoDien.loi({
                        tieude: "Lỗi lưu dữ liệu",
                        noidung: "Không thể cập nhật danh sách dịch vụ."
                    });
                    return;
                }
            }
            hienThiBangDichVu();
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa dịch vụ",
                noidung: `Dịch vụ "${dv.ten}" đã được xóa khỏi hệ thống.`
            });
        }
    });
};

/* Quản lý sản phẩm */
function layMauMinhHoaDanhMucSP(danhMuc) {
    switch (danhMuc) {
        case "Tã & Bỉm":
            return { maunen: "#eff6ff", maunhan: "#2563eb" };
        case "Bình sữa & Ăn dặm":
            return { maunen: "#fefce8", maunhan: "#ca8a04" };
        case "Chăm sóc da & Tắm gội":
            return { maunen: "#ecfdf5", maunhan: "#059669" };
        case "Mẹ bầu & Sau sinh":
            return { maunen: "#fdf4ff", maunhan: "#a21caf" };
        default:
            return { maunen: "#fff1f6", maunhan: "#ff4d8d" };
    }
}

function layNguonXemTruocSanPham(nguonTuyChinh, thongTinDuPhong) {
    if (nguonTuyChinh) {
        return typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
            ? DuLieuUngDung.chuanHoaDuongDanAnh(nguonTuyChinh)
            : nguonTuyChinh;
    }
    const kieu = layMauMinhHoaDanhMucSP(thongTinDuPhong && thongTinDuPhong.danhmuc);
    return DuLieuUngDung.taoHinhMinhHoaSanPham({
        loaihinhve: (thongTinDuPhong && thongTinDuPhong.loaihinhve) || "milk-can",
        maunen: (thongTinDuPhong && thongTinDuPhong.maunen) || kieu.maunen,
        maunhan: (thongTinDuPhong && thongTinDuPhong.maunhan) || kieu.maunhan
    });
}

function hienThiXemTruocAnhSanPham(nguon, ten, duPhong) {
    hienThiXemTruocAnhDanhMuc(
        "modal-product-image-preview",
        "btn-remove-product-image",
        nguon,
        ten || "Ảnh sản phẩm",
        layNguonXemTruocSanPham,
        duPhong
    );
}

function hienThiBangSanPham() {
    const phanThanBang = document.getElementById("products-table-body");
    if (!phanThanBang) return;

    const dsSanPham = DuLieuUngDung.taiSanPham();
    const tuKhoa = layTuKhoaTimKiem("product-table-search");
    const daLoc = !tuKhoa
        ? dsSanPham
        : dsSanPham.filter(sp => {
            const maStr = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id);
            return [maStr, sp.ten, sp.danhmuc, sp.dotuoi, sp.phanloai, sp.nhanthongso, sp.nhangiamgia]
                .join(" ").toLowerCase().includes(tuKhoa);
        });

    capNhatHuyHieuDem("side-product-count", dsSanPham.length);
    capNhatHuyHieuDem("product-count-pill", tuKhoa ? `${daLoc.length}/${dsSanPham.length} sản phẩm` : `${dsSanPham.length} sản phẩm`);

    if (dsSanPham.length === 0) {
        phanThanBang.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Chưa có sản phẩm nào. Hãy bấm "+ Thêm Sản Phẩm" để tạo mới.</td></tr>`;
        return;
    }

    if (daLoc.length === 0) {
        phanThanBang.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 16px;">Không tìm thấy sản phẩm phù hợp với "${GiaoDien.locMaHtml(tuKhoa)}".</td></tr>`;
        return;
    }

    phanThanBang.innerHTML = daLoc.map(sp => {
        const maStr = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id);
        const anhSP = anhSanPhamAnToan(sp);
        const htmlAnh = `<span class="service-thumb"><img src="${GiaoDien.locMaHtml(anhSP)}" alt="${GiaoDien.locMaHtml(sp.ten)}" loading="lazy" decoding="async"></span>`;
        const thongTinPhu = [sp.nhanthongso, sp.nhangiamgia].filter(Boolean).join(" · ");
        const htmlGiaGoc = sp.giagoc > sp.gia
            ? `<div class="product-price-sub">${dinhDangTienDanhMuc(sp.giagoc)}</div>`
            : "";
        const htmlGiamGia = sp.giamgia > 0
            ? `<span class="product-badge-mini">-${sp.giamgia}%</span>`
            : "";
        const htmlFreeship = sp.mienphiship
            ? `<span class="product-badge-mini freeship">Freeship</span>`
            : "";
        const htmlQua = sp.quatang
            ? `<span class="product-badge-mini gift">${GiaoDien.locMaHtml(sp.quatang)}</span>`
            : "";

        return `
            <tr>
                <td>
                    <div class="staff-name-cell">
                        ${htmlAnh}
                        <div>
                            <div style="font-weight: 600; color: var(--primary);">
                                ${maStr ? `<span class="cred-badge" style="margin-right: 4px;">${GiaoDien.locMaHtml(maStr)}</span>` : ""}${GiaoDien.locMaHtml(sp.ten)}
                            </div>
                            ${thongTinPhu ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">${GiaoDien.locMaHtml(thongTinPhu)}</div>` : ""}
                        </div>
                    </div>
                </td>
                <td>
                    <div style="font-weight: 500; font-size: 0.9rem;">${GiaoDien.locMaHtml(sp.danhmuc || "")}</div>
                    <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml([sp.dotuoi, sp.phanloai].filter(Boolean).join(" · "))}</div>
                </td>
                <td style="text-align: right; white-space: nowrap;">
                    <div style="font-weight: 700; color: var(--primary);">${dinhDangTienDanhMuc(sp.gia)}</div>
                    ${htmlGiaGoc}
                    ${htmlGiamGia ? `<div style="margin-top: 2px;">${htmlGiamGia}</div>` : ""}
                </td>
                <td>
                    <span class="product-badge-mini">${GiaoDien.locMaHtml(sp.vanchuyen || "Giao nhanh trong ngày")}</span>
                    ${htmlFreeship}
                    ${htmlQua}
                </td>
                <td style="text-align: center; white-space: nowrap;">
                    <button class="btn-sm" style="background: #e0f2fe; color: #0284c7;" onclick="xemChiTietSanPham('${GiaoDien.locMaHtml(sp.id)}')">Xem</button>
                    <button class="btn-sm btn-edit" onclick="suaSanPham('${GiaoDien.locMaHtml(sp.id)}')">Sửa</button>
                    <button class="btn-sm btn-delete" onclick="xoaSanPham('${GiaoDien.locMaHtml(sp.id)}')">Xóa</button>
                </td>
            </tr>
        `;
    }).join("");
}

function anhSanPhamAnToan(sp) {
    if (!sp) return DuLieuUngDung.taoHinhMinhHoaSanPham({});
    const tho = sp.hinhanh || sp.image || DuLieuUngDung.taoHinhMinhHoaSanPham(sp);
    return typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
        ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
        : tho;
}

window.xemChiTietSanPham = function(maSanPham) {
    const dsSanPham = DuLieuUngDung.taiSanPham();
    const sp = dsSanPham.find(p => p.id === maSanPham);
    if (!sp) return;

    GiaoDien.hoSo({
        anhdaidien: anhSanPhamAnToan(sp),
        hoten: sp.ten || "Sản phẩm",
        phude: [sp.danhmuc, sp.dotuoi, sp.phanloai].filter(Boolean).join(" · "),
        chitiet: [
            ["Mã sản phẩm", DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id)],
            ["Giá bán", dinhDangTienDanhMuc(sp.gia)],
            ["Giá gốc", sp.giagoc > sp.gia ? `${dinhDangTienDanhMuc(sp.giagoc)} (Giảm ${sp.giamgia || 0}%)` : "Không áp dụng"],
            ["Vận chuyển", `${sp.vanchuyen || "Giao nhanh trong ngày"}${sp.mienphiship ? " · Freeship" : ""}`],
            ["Quà tặng kèm", sp.quatang || "Không có"],
            ["Nhãn hiển thị", [sp.nhangiamgia, sp.nhanthongso].filter(Boolean).join(" | ") || "Không có"],
            ["Mô tả chi tiết", sp.mota || "Chưa cập nhật"]
        ]
    });
};

window.suaSanPham = function(maSanPham) {
    const dsSanPham = DuLieuUngDung.taiSanPham();
    const sp = dsSanPham.find(p => p.id === maSanPham);
    if (!sp) return;

    document.getElementById("product-edit-id").value = sp.id;
    document.getElementById("modal-product-code").value = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id);
    document.getElementById("modal-product-name").value = sp.ten || "";
    document.getElementById("modal-product-category").value = sp.danhmuc || "Sữa & Dinh dưỡng";
    document.getElementById("modal-product-age").value = sp.dotuoi || "0 - 6 tháng";
    document.getElementById("modal-product-type").value = sp.phanloai || "Hộp / Lon";
    document.getElementById("modal-product-shipping").value = sp.vanchuyen || "Siêu tốc 1H";
    document.getElementById("modal-product-price").value = sp.gia != null ? sp.gia : "";
    document.getElementById("modal-product-original-price").value = sp.giagoc > sp.gia ? sp.giagoc : (sp.giagoc || "");
    document.getElementById("modal-product-discount").value = sp.giamgia != null ? sp.giamgia : 0;
    document.getElementById("modal-product-art").value = sp.loaihinhve || "milk-can";
    document.getElementById("modal-product-spec").value = sp.nhanthongso || "";
    document.getElementById("modal-product-saletag").value = sp.nhangiamgia || "";
    document.getElementById("modal-product-gift").value = sp.quatang || "";
    document.getElementById("modal-product-freeship").checked = Boolean(sp.mienphiship);
    document.getElementById("modal-product-desc").value = sp.mota || "";

    hinhSanPhamTam = laAnhTaiLenTuyChinh(sp.hinhanh) ? sp.hinhanh : "";
    hienThiXemTruocAnhSanPham(hinhSanPhamTam, sp.ten, sp);

    document.getElementById("product-modal-title").textContent = "Chỉnh Sửa Sản Phẩm";
    document.getElementById("product-modal").classList.remove("hidden");
};

window.xoaSanPham = function(maSanPham) {
    const dsSanPham = DuLieuUngDung.taiSanPham();
    const viTri = dsSanPham.findIndex(p => p.id === maSanPham);
    if (viTri === -1) return;
    const sp = dsSanPham[viTri];

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa sản phẩm",
        noidung: `Bạn có chắc chắn muốn xóa sản phẩm "${sp.ten}"? Thay đổi sẽ đồng bộ ngay với trang Khách Hàng.`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa sản phẩm",
        nuthuy: "Hủy",
        khixacnhan: function() {
            const moiNhat = DuLieuUngDung.taiSanPham();
            const viTriXoa = moiNhat.findIndex(p => p.id === maSanPham);
            if (viTriXoa !== -1) {
                moiNhat.splice(viTriXoa, 1);
                if (!DuLieuUngDung.luuSanPham(moiNhat)) {
                    GiaoDien.loi({
                        tieude: "Lỗi lưu dữ liệu",
                        noidung: "Không thể cập nhật danh sách sản phẩm."
                    });
                    return;
                }
            }
            hienThiBangSanPham();
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa sản phẩm",
                noidung: `Sản phẩm "${sp.ten}" đã được xóa khỏi hệ thống.`
            });
        }
    });
};

/* Báo cáo và thống kê */
function phanTichNgayBanGhi(banGhi, truongISO) {
    if (!banGhi) return null;
    const giaTriISO = banGhi[truongISO];
    if (giaTriISO) {
        const dt = new Date(giaTriISO);
        if (!isNaN(dt.getTime())) {
            return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
        }
    }
    if (typeof banGhi.ngay === "string") {
        const khop = banGhi.ngay.trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (khop) {
            const p1 = parseInt(khop[1], 10);
            const p2 = parseInt(khop[2], 10);
            const nam = parseInt(khop[3], 10);
            const ngay = p2 > 12 ? p2 : p1;
            const thang = p2 > 12 ? p1 : p2;
            if (thang >= 1 && thang <= 12 && ngay >= 1 && ngay <= 31) {
                const ketQua = new Date(nam, thang - 1, ngay);
                if (
                    ketQua.getFullYear() === nam &&
                    ketQua.getMonth() === thang - 1 &&
                    ketQua.getDate() === ngay
                ) {
                    return ketQua;
                }
            }
        }
    }
    return null;
}

function phanTichNgayDangKy(dangKy) {
    return phanTichNgayBanGhi(dangKy, "thoigiandat");
}

function phanTichNgayDonHang(donHang) {
    return phanTichNgayBanGhi(donHang, "thoigiandat");
}

function ngayTrongKyBaoCao(ngayObj, kyBaoCao, bayGio) {
    if (kyBaoCao === "all") return true;
    if (!ngayObj || isNaN(ngayObj.getTime())) return false;

    const nam = ngayObj.getFullYear();
    const thang = ngayObj.getMonth();
    const namHienTai = bayGio.getFullYear();
    const thangHienTai = bayGio.getMonth();

    if (kyBaoCao === "this-month") {
        return nam === namHienTai && thang === thangHienTai;
    }
    if (kyBaoCao === "last-month") {
        const thangTruoc = new Date(namHienTai, thangHienTai - 1, 1);
        return nam === thangTruoc.getFullYear() && thang === thangTruoc.getMonth();
    }
    if (kyBaoCao === "this-year") {
        return nam === namHienTai;
    }
    return true;
}

function dinhDangSoGio(soGio) {
    return Number.isInteger(soGio) ? String(soGio) : soGio.toFixed(1);
}

function tinhDuLieuBaoCao(kyBaoCao) {
    const bayGio = new Date();
    const tatCaCaTruc = DuLieuUngDung.taiCaTruc();
    const tatCaDangKy = DuLieuUngDung.taiDangKyDichVu();

    let hoSoCu = null;
    try {
        hoSoCu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG));
    } catch (loi) {
        hoSoCu = null;
    }

    const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
    const tatCaDonHang = DuLieuUngDung.taiDonHang();
    const tatCaDichVu = DuLieuUngDung.taiDichVu();
    const tatCaSanPham = DuLieuUngDung.taiSanPham();

    const spTheoId = new Map();
    const spTheoMa = new Map();
    const spTheoTen = new Map();
    tatCaSanPham.forEach(sp => {
        if (!sp) return;
        const maChuan = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id || "");
        if (sp.id) spTheoId.set(sp.id, sp);
        if (maChuan) spTheoMa.set(maChuan, sp);
        if (sp.ten) spTheoTen.set(sp.ten.trim().toLowerCase(), sp);
    });

    const dsKhachNguoiDung = dsNguoiDung.filter(nd => nd && nd.vaitro === "khachhang");
    let soKhachHang = dsKhachNguoiDung.length;
    if (soKhachHang === 0 && hoSoCu && (hoSoCu.hoten || hoSoCu.sodienthoai || hoSoCu.diachi)) {
        soKhachHang = 1;
    }

    const mucDangKy = [];
    tatCaDangKy.forEach((dk, chiSoThuc) => {
        if (ngayTrongKyBaoCao(phanTichNgayDangKy(dk), kyBaoCao, bayGio)) {
            mucDangKy.push({ banGhi: dk, chiSoThuc: chiSoThuc });
        }
    });
    const dsDangKyLoc = mucDangKy.map(m => m.banGhi);

    const mucDonHang = [];
    tatCaDonHang.forEach((dh, chiSoThuc) => {
        if (ngayTrongKyBaoCao(phanTichNgayDonHang(dh), kyBaoCao, bayGio)) {
            mucDonHang.push({ banGhi: dh, chiSoThuc: chiSoThuc });
        }
    });
    const dsDonHangLoc = mucDonHang.map(m => m.banGhi);

    let soDonDaXacNhan = 0;
    let soDonChoXacNhan = 0;
    let soDonDaThuHoi = 0;
    let soSanPhamDaBan = 0;
    let doanhThuSanPham = 0;

    const banDoThongKeSP = new Map();
    tatCaSanPham.forEach(sp => {
        if (!sp) return;
        const maStr = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id || "");
        const khoa = sp.id || maStr || (sp.ten || "").trim().toLowerCase();
        if (!khoa) return;
        banDoThongKeSP.set(khoa, {
            khoa,
            id: sp.id || maStr,
            ma: maStr,
            ten: sp.ten || "Sản phẩm",
            danhmuc: sp.danhmuc || "Sản phẩm khác",
            dotuoi: sp.dotuoi || "",
            phanloai: sp.phanloai || "",
            dongia: Number(sp.gia) || 0,
            hinhanh: sp.hinhanh || "",
            trongDanhMuc: true,
            soluong: 0,
            doanhthu: 0,
            cacMaDon: new Set()
        });
    });

    const banDoDanhMucSP = new Map();

    dsDonHangLoc.forEach((dh, stt) => {
        if (!dh) return;
        const daThuHoi = dh.trangthai === "dathuhoi" || Boolean(dh.nguoithuhoi);
        const daXacNhan = !daThuHoi && (dh.trangthai === "daxacnhan" || Boolean(dh.nguoixacnhan));
        if (daThuHoi) {
            soDonDaThuHoi++;
            return;
        }
        if (daXacNhan) soDonDaXacNhan++;
        else soDonChoXacNhan++;

        const tongDon = Number(dh.tongtien) || 0;
        const khoaDon = dh.madon || dh.thoigiandat || `dh_${stt}`;
        const dsSPTrongDon = Array.isArray(dh.danhsachsanpham) ? dh.danhsachsanpham : [];
        let tongDoanhThuDong = 0;

        dsSPTrongDon.forEach(sp => {
            if (!sp) return;
            const maChuan = DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id || "");
            const spKhop = (sp.id && spTheoId.get(sp.id)) ||
                (maChuan && spTheoMa.get(maChuan)) ||
                (sp.ten && spTheoTen.get(String(sp.ten).trim().toLowerCase())) ||
                null;

            const sl = Math.max(1, Number(sp.soluong) || 1);
            const donGia = Number(sp.gia) || (spKhop ? Number(spKhop.gia) || 0 : 0);
            const doanhThuDong = donGia * sl;
            tongDoanhThuDong += doanhThuDong;
            soSanPhamDaBan += sl;

            const maCuoi = DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spKhop && spKhop.ma) || sp.id || "");
            const khoaSP = (spKhop && spKhop.id) || maCuoi || String(sp.ten || "Sản phẩm").trim().toLowerCase();
            const tenSP = (spKhop && spKhop.ten) || sp.ten || "Sản phẩm";
            const danhMucSP = (spKhop && spKhop.danhmuc) || "Sản phẩm khác";

            if (!banDoThongKeSP.has(khoaSP)) {
                banDoThongKeSP.set(khoaSP, {
                    khoa: khoaSP,
                    id: sp.id || maCuoi || khoaSP,
                    ma: maCuoi,
                    ten: tenSP,
                    danhmuc: danhMucSP,
                    dotuoi: (spKhop && spKhop.dotuoi) || "",
                    phanloai: (spKhop && spKhop.phanloai) || "",
                    dongia: donGia,
                    hinhanh: (spKhop && spKhop.hinhanh) || "",
                    trongDanhMuc: Boolean(spKhop),
                    soluong: 0,
                    doanhthu: 0,
                    cacMaDon: new Set()
                });
            }

            const dongTK = banDoThongKeSP.get(khoaSP);
            dongTK.soluong += sl;
            dongTK.doanhthu += doanhThuDong;
            dongTK.cacMaDon.add(khoaDon);

            if (!banDoDanhMucSP.has(danhMucSP)) {
                banDoDanhMucSP.set(danhMucSP, {
                    ten: danhMucSP,
                    soluong: 0,
                    doanhthu: 0,
                    cacMaDon: new Set()
                });
            }
            const dongDM = banDoDanhMucSP.get(danhMucSP);
            dongDM.soluong += sl;
            dongDM.doanhthu += doanhThuDong;
            dongDM.cacMaDon.add(khoaDon);
        });

        doanhThuSanPham += tongDon > 0 ? tongDon : tongDoanhThuDong;
    });

    const thongKeDanhMucSanPham = Array.from(banDoThongKeSP.values())
        .map(row => ({
            id: row.id,
            ma: row.ma,
            ten: row.ten,
            danhmuc: row.danhmuc,
            dotuoi: row.dotuoi,
            phanloai: row.phanloai,
            dongia: row.dongia,
            hinhanh: row.hinhanh,
            trongDanhMuc: row.trongDanhMuc,
            soluong: row.soluong,
            doanhthu: row.doanhthu,
            sodon: row.cacMaDon.size
        }))
        .sort((a, b) => {
            if (b.soluong !== a.soluong) return b.soluong - a.soluong;
            if (b.doanhthu !== a.doanhthu) return b.doanhthu - a.doanhthu;
            return String(a.ma || "").localeCompare(String(b.ma || ""), "vi");
        });

    const thongKeSPDaBan = thongKeDanhMucSanPham.filter(p => p.soluong > 0);
    const thongKeNhomSP = Array.from(banDoDanhMucSP.values())
        .map(cat => ({
            ten: cat.ten,
            soluong: cat.soluong,
            doanhthu: cat.doanhthu,
            sodon: cat.cacMaDon.size
        }))
        .sort((a, b) => b.doanhthu - a.doanhthu || b.soluong - a.soluong);

    const thuTuCa = { sang: 1, chieu: 2, toi: 3 };
    const mucCaTruc = [];
    tatCaCaTruc.forEach((c, chiSoThuc) => {
        if (ngayTrongKyBaoCao(DuLieuUngDung.phanTichNgayISO(c.ngay), kyBaoCao, bayGio)) {
            mucCaTruc.push({ banGhi: c, chiSoThuc: chiSoThuc });
        }
    });
    mucCaTruc.sort((a, b) => {
        if (a.banGhi.ngay !== b.banGhi.ngay) return String(a.banGhi.ngay || "").localeCompare(String(b.banGhi.ngay || ""));
        return (thuTuCa[a.banGhi.maca] || 9) - (thuTuCa[b.banGhi.maca] || 9);
    });
    const dsCaTrucLoc = mucCaTruc.map(m => m.banGhi);

    let tongGioTruc = 0;
    let soCaHoanThanh = 0;
    let soCaSapToi = 0;
    dsCaTrucLoc.forEach(c => {
        tongGioTruc += DuLieuUngDung.gioCaTruc(c.maca);
        const tt = DuLieuUngDung.layTrangThaiCaTruc(c, bayGio);
        if (tt === "Đã hoàn thành") soCaHoanThanh++;
        else if (tt === "Sắp tới") soCaSapToi++;
    });

    const demDichVu = new Map();
    dsDangKyLoc.forEach(dk => {
        const ten = (dk && dk.ten) ? String(dk.ten) : "Dịch vụ khác";
        demDichVu.set(ten, (demDichVu.get(ten) || 0) + 1);
    });
    const thongKeDichVu = Array.from(demDichVu.entries())
        .map(([ten, luot]) => ({ ten, luot }))
        .sort((a, b) => b.luot - a.luot);

    const thongKeLoaiCa = DuLieuUngDung.LOAI_CA.map(t => {
        const soluot = dsCaTrucLoc.filter(c => c.maca === t.ma).length;
        return { ma: t.ma, nhan: `${t.nhan} (${t.batdau} - ${t.ketthuc})`, soluot };
    });

    const thongKeTheoNhanVien = danhSachNhanVien.map(nv => ({
        ten: nv.hoten || "Chưa cập nhật",
        email: nv.email || "",
        sodienthoai: nv.sodienthoai || "",
        anhdaidien: nv.anhdaidien || "",
        soca: 0,
        sogio: 0,
        hoanthanh: 0,
        saptoi: 0
    }));

    dsCaTrucLoc.forEach(ca => {
        const emailCa = (ca.emailnhanvien || "").trim().toLowerCase();
        const tenCa = (ca.nhanvien || "Chưa rõ").trim();
        const sdtCa = (ca.sdtnhanvien || "").trim();

        let mucTieu = thongKeTheoNhanVien.find(nv => {
            if (emailCa && nv.email && emailCa === nv.email.trim().toLowerCase()) return true;
            if (sdtCa && nv.sodienthoai && sdtCa === nv.sodienthoai.trim()) return true;
            return nv.ten.trim().toLowerCase() === tenCa.toLowerCase();
        });

        if (!mucTieu) {
            mucTieu = {
                ten: tenCa,
                email: ca.emailnhanvien || "",
                sodienthoai: sdtCa,
                anhdaidien: "",
                soca: 0,
                sogio: 0,
                hoanthanh: 0,
                saptoi: 0
            };
            thongKeTheoNhanVien.push(mucTieu);
        }

        mucTieu.soca++;
        mucTieu.sogio += DuLieuUngDung.gioCaTruc(ca.maca);
        const tt = DuLieuUngDung.layTrangThaiCaTruc(ca, bayGio);
        if (tt === "Đã hoàn thành") mucTieu.hoanthanh++;
        else if (tt === "Sắp tới") mucTieu.saptoi++;
    });

    thongKeTheoNhanVien.sort((a, b) => {
        if (b.soca !== a.soca) return b.soca - a.soca;
        if (b.sogio !== a.sogio) return b.sogio - a.sogio;
        return a.ten.localeCompare(b.ten, "vi");
    });

    const banDoTaiKhoanNV = new Map();
    dsNguoiDung.forEach(nd => {
        if (nd && nd.vaitro === "nhanvien" && nd.email) {
            banDoTaiKhoanNV.set(nd.email.trim().toLowerCase(), nd);
        }
    });

    const hoSoNhanVienChiTiet = danhSachNhanVien.map((nv, chiSoNV) => {
        const khoa = (nv.email || "").trim().toLowerCase();
        const taiKhoan = banDoTaiKhoanNV.get(khoa) || {};
        const thongKe = thongKeTheoNhanVien.find(s =>
            (khoa && s.email && s.email.trim().toLowerCase() === khoa) ||
            (s.ten && nv.hoten && s.ten.trim().toLowerCase() === nv.hoten.trim().toLowerCase())
        ) || { soca: 0, sogio: 0, hoanthanh: 0, saptoi: 0 };

        return {
            chiSoNV: chiSoNV,
            hoten: nv.hoten || taiKhoan.hoten || "Chưa cập nhật",
            email: nv.email || taiKhoan.email || "",
            matkhau: taiKhoan.matkhau || "",
            sodienthoai: nv.sodienthoai || taiKhoan.sodienthoai || "",
            chuyenmon: nv.chuyenmon || "Nhân viên",
            khuvuc: nv.khuvuc || "Chưa cập nhật",
            anhdaidien: nv.anhdaidien || taiKhoan.anhdaidien || "",
            soCa: thongKe.soca,
            soGio: thongKe.sogio,
            caHoanThanh: thongKe.hoanthanh,
            caSapToi: thongKe.saptoi
        };
    });

    const banDoTaiKhoanKhach = new Map();
    dsKhachNguoiDung.forEach(nd => {
        if (nd && nd.email) {
            banDoTaiKhoanKhach.set(nd.email.trim().toLowerCase(), nd);
        }
    });

    const taoHoSoKhach = (nd, laHoSoCu) => {
        const emailThuong = (nd.email || "").trim().toLowerCase();
        const khopCu = hoSoCu && (!hoSoCu.email || hoSoCu.email.trim().toLowerCase() === emailThuong);
        const dangKyKhach = tatCaDangKy.filter(dk => dk && ((dk.emailkhachhang || "").trim().toLowerCase() === emailThuong || (laHoSoCu && !dk.emailkhachhang)));
        const donKhach = tatCaDonHang.filter(dh => dh && ((dh.emailkhachhang || "").trim().toLowerCase() === emailThuong || (laHoSoCu && !dh.emailkhachhang)));
        const donHopLe = donKhach.filter(dh => dh.trangthai !== "dathuhoi" && !dh.nguoithuhoi);
        const tongChiTieu = donHopLe.reduce((tong, dh) => tong + (Number(dh.tongtien) || 0), 0);

        return {
            hoten: nd.hoten || (khopCu ? hoSoCu.hoten : "") || "Chưa cập nhật",
            email: nd.email || (khopCu ? hoSoCu.email : "") || "",
            matkhau: nd.matkhau || "",
            sodienthoai: nd.sodienthoai || (khopCu ? hoSoCu.sodienthoai : "") || "",
            ngaysinh: nd.ngaysinh || (khopCu ? hoSoCu.ngaysinh : "") || "",
            diachi: nd.diachi || (khopCu ? hoSoCu.diachi : "") || "",
            anhdaidien: nd.anhdaidien || (khopCu ? hoSoCu.anhdaidien : "") || "",
            cacDangKy: dangKyKhach,
            soDonHang: donKhach.length,
            tongChiTieu: tongChiTieu,
            laHoSoCu: Boolean(laHoSoCu)
        };
    };

    const hoSoKhachChiTiet = dsKhachNguoiDung.length > 0
        ? dsKhachNguoiDung.map(nd => taoHoSoKhach(nd, false))
        : (soKhachHang === 1 && hoSoCu ? [taoHoSoKhach(hoSoCu, true)] : []);

    return {
        kyBaoCao,
        bayGio,
        tongNhanVien: danhSachNhanVien.length,
        soKhachHang,
        soDangKy: dsDangKyLoc.length,
        soDonHang: dsDonHangLoc.length,
        soDonDaXacNhan,
        soDonChoXacNhan,
        soDonDaThuHoi,
        soSanPhamDaBan,
        doanhThuSanPham,
        soCaTruc: dsCaTrucLoc.length,
        tongGioTruc,
        soCaHoanThanh,
        soCaSapToi,
        thongKeDichVu,
        thongKeLoaiCa,
        thongKeTheoNhanVien,
        thongKeDanhMucSanPham,
        thongKeSPDaBan,
        thongKeNhomSP,
        dsDangKyLoc,
        mucDangKy,
        dsDonHangLoc,
        mucDonHang,
        dsCaTrucLoc,
        mucCaTruc,
        hoSoNhanVienChiTiet,
        hoSoKhachChiTiet,
        banDoTaiKhoanKhach,
        banDoTaiKhoanNV,
        tatCaDichVu,
        tatCaSanPham,
        spTheoId,
        spTheoMa,
        spTheoTen
    };
}

let khoaKpiDangXem = "customers";

function taoHuyHieuTaiKhoanHtml(taiKhoan, matKhau, nhanChuaCoTK) {
    const tkHtml = taiKhoan
        ? `<code class="cred-badge">${GiaoDien.locMaHtml(taiKhoan)}</code>`
        : `<span style="color: var(--text-muted); font-style: italic;">${GiaoDien.locMaHtml(nhanChuaCoTK || "Chưa có tài khoản")}</span>`;
    const mkHtml = matKhau
        ? `<code class="cred-badge pw">${GiaoDien.locMaHtml(matKhau)}</code>`
        : `<span style="color: var(--text-muted); font-style: italic;">Chưa thiết lập</span>`;
    return `
        <div class="cred-row">
            <div class="cred-line"><span class="cred-key">TK:</span> ${tkHtml}</div>
            <div class="cred-line"><span class="cred-key">MK:</span> ${mkHtml}</div>
        </div>
    `;
}

function taoTrangThaiBanGhiBaoCaoHtml(banGhi) {
    const daThuHoi = banGhi && (banGhi.trangthai === "dathuhoi" || Boolean(banGhi.nguoithuhoi));
    const daXacNhan = !daThuHoi && banGhi && (banGhi.trangthai === "daxacnhan" || Boolean(banGhi.nguoixacnhan));
    const daThanhToan = daXacNhan && banGhi.trangthaithanhtoan === "dathanhtoan";
    const nhanHtml = daThuHoi
        ? `<span class="status-pill recalled" style="margin-top: 4px;">Thu hồi: ${GiaoDien.locMaHtml(banGhi.nguoithuhoi || "Nhân viên")}</span>`
        : (daXacNhan
            ? `<span class="status-pill completed" style="margin-top: 4px;">Xác nhận: ${GiaoDien.locMaHtml(banGhi.nguoixacnhan || "Nhân viên")}</span>`
            : `<span class="status-pill upcoming" style="margin-top: 4px;">Chờ xác nhận</span>`);
    const thanhToanHtml = daXacNhan
        ? (daThanhToan
            ? `<div style="margin-top: 4px;"><span class="status-pill completed">✓ Đã TT: ${GiaoDien.locMaHtml(banGhi.hinhthucthanhtoan || "Hoàn tất")}</span></div>`
            : `<div style="margin-top: 4px;"><span class="status-pill upcoming">Chờ thanh toán</span></div>`)
        : "";
    const loiNhanHtml = daThuHoi && banGhi.loinhanthuhoi
        ? `<div style="font-size: 0.76rem; color: #b91c1c; margin-top: 4px;">Lời nhắn: ${GiaoDien.locMaHtml(banGhi.loinhanthuhoi)}</div>`
        : "";
    return `<div>${nhanHtml}</div>${thanhToanHtml}${loiNhanHtml}`;
}

function layNhanKyBaoCao() {
    const chonKy = document.getElementById("report-period");
    if (!chonKy) return "";
    const tuyChon = chonKy.options[chonKy.selectedIndex];
    return tuyChon ? tuyChon.textContent : "";
}

function hienThiNoiDungChiTietKpi() {
    const hopThoai = document.getElementById("report-detail-modal");
    const tieuDeEl = document.getElementById("report-detail-title");
    const phuDeEl = document.getElementById("report-detail-subtitle");
    const demEl = document.getElementById("report-detail-count");
    const thanEl = document.getElementById("report-detail-body");
    const oTimEl = document.getElementById("report-detail-search");
    const chonKy = document.getElementById("report-period");
    if (!hopThoai || !tieuDeEl || !phuDeEl || !thanEl) return;

    const duLieu = tinhDuLieuBaoCao(chonKy ? chonKy.value : "this-month");
    const nhanKy = layNhanKyBaoCao();
    const tuKhoa = (oTimEl ? oTimEl.value : "").trim().toLowerCase();

    document.querySelectorAll("#report-detail-tabs .report-detail-tab").forEach(nut => {
        nut.classList.toggle("active", nut.getAttribute("data-kpi") === khoaKpiDangXem);
    });

    const dungBang = (tieuDeCot, cacDongHtml, loiNhanTrong) => {
        if (!cacDongHtml) {
            return `<div style="padding: 28px 16px; text-align: center; color: var(--text-muted); font-style: italic;">${GiaoDien.locMaHtml(loiNhanTrong)}</div>`;
        }
        return `
            <table class="data-table">
                <thead><tr>${tieuDeCot.map(h => `<th>${h}</th>`).join("")}</tr></thead>
                <tbody>${cacDongHtml}</tbody>
            </table>
        `;
    };

    if (khoaKpiDangXem === "staff") {
        tieuDeEl.textContent = `Chi Tiết Nhân Viên (${duLieu.tongNhanVien})`;
        phuDeEl.textContent = `Danh sách nhân sự, tài khoản đăng nhập, mật khẩu và ca trực · Kỳ: ${nhanKy}`;

        const cacDong = duLieu.hoSoNhanVienChiTiet.filter(st => {
            if (!tuKhoa) return true;
            const chuoiTim = `${st.hoten} ${st.email} ${st.sodienthoai} ${st.chuyenmon} ${st.khuvuc}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        if (demEl) demEl.textContent = `${cacDong.length} nhân viên`;
        thanEl.innerHTML = dungBang(
            ["STT", "Nhân Viên", "Tài Khoản &amp; Mật Khẩu", "Liên Hệ &amp; Khu Vực", "Ca Trực Trong Kỳ", "Thao Tác"],
            cacDong.map((st, idx) => `
                <tr>
                    <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                    <td>
                        <div class="staff-name-cell">
                            ${GiaoDien.htmlAnhDaiDien(st.anhdaidien, st.hoten, 34)}
                            <div>
                                <div style="font-weight: 600;">${GiaoDien.locMaHtml(st.hoten)}</div>
                                <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml(st.chuyenmon)}</div>
                            </div>
                        </div>
                    </td>
                    <td>${taoHuyHieuTaiKhoanHtml(st.email, st.matkhau, "Chưa mở tài khoản")}</td>
                    <td>
                        <div>${GiaoDien.locMaHtml(st.sodienthoai || "Chưa cập nhật")}</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml(st.khuvuc || "Chưa cập nhật")}</div>
                    </td>
                    <td>
                        <div style="font-weight: 600; color: var(--primary);">${st.soCa} ca (${dinhDangSoGio(st.soGio)} giờ)</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted);">${st.caHoanThanh} hoàn thành · ${st.caSapToi} sắp tới</div>
                    </td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button type="button" class="btn-sm btn-edit" onclick="suaNhanVien(${st.chiSoNV})">Sửa</button>
                        <button type="button" class="btn-sm btn-delete" onclick="xoaNhanVien(${st.chiSoNV})">Xóa</button>
                    </td>
                </tr>
            `).join(""),
            tuKhoa ? "Không tìm thấy nhân viên khớp từ khóa." : "Chưa có nhân viên nào trong danh sách cơ sở."
        );
        return;
    }

    if (khoaKpiDangXem === "customers") {
        tieuDeEl.textContent = `Chi Tiết Khách Hàng (${duLieu.soKhachHang})`;
        phuDeEl.textContent = "Tất cả tài khoản khách hàng, mật khẩu, thông tin liên hệ và lịch sử sử dụng";

        const cacDong = duLieu.hoSoKhachChiTiet.filter(c => {
            if (!tuKhoa) return true;
            const tenDVs = c.cacDangKy.map(b => b.ten || "").join(" ");
            const chuoiTim = `${c.hoten} ${c.email} ${c.sodienthoai} ${c.diachi} ${c.ngaysinh} ${tenDVs}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        if (demEl) demEl.textContent = `${cacDong.length} khách hàng`;
        thanEl.innerHTML = dungBang(
            ["STT", "Khách Hàng", "Tài Khoản &amp; Mật Khẩu", "Thông Tin Cá Nhân", "Dịch Vụ &amp; Đơn Hàng", "Thao Tác"],
            cacDong.map((c, idx) => {
                const dvGanDay = c.cacDangKy.slice(-2).reverse().map(b => b.ten).filter(Boolean).join(", ");
                const emailThamSo = GiaoDien.locMaHtml(JSON.stringify(c.email || ""));
                return `
                    <tr>
                        <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                        <td>
                            <div class="staff-name-cell">
                                ${GiaoDien.htmlAnhDaiDien(c.anhdaidien, c.hoten, 34)}
                                <div>
                                    <div style="font-weight: 600;">${GiaoDien.locMaHtml(c.hoten)}</div>
                                    <div style="font-size: 0.76rem; color: var(--text-muted);">${c.laHoSoCu ? "Hồ sơ lưu cục bộ" : "Tài khoản khách hàng"}</div>
                                </div>
                            </div>
                        </td>
                        <td>${taoHuyHieuTaiKhoanHtml(c.email, c.matkhau, "Hồ sơ chưa gắn tài khoản")}</td>
                        <td>
                            <div><strong>SĐT:</strong> ${GiaoDien.locMaHtml(c.sodienthoai || "Chưa cập nhật")}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);"><strong>NS:</strong> ${GiaoDien.locMaHtml(c.ngaysinh || "Chưa cập nhật")}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);"><strong>ĐC:</strong> ${GiaoDien.locMaHtml(c.diachi || "Chưa cập nhật")}</div>
                        </td>
                        <td>
                            <div><strong>${c.cacDangKy.length}</strong> dịch vụ đã đăng ký</div>
                            ${dvGanDay ? `<div style="font-size: 0.76rem; color: var(--text-muted);">${GiaoDien.locMaHtml(dvGanDay)}</div>` : ""}
                            <div style="margin-top: 4px; font-size: 0.82rem;"><strong>${c.soDonHang}</strong> đơn sản phẩm${c.tongChiTieu > 0 ? ` (${dinhDangTienDanhMuc(c.tongChiTieu)})` : ""}</div>
                        </td>
                        <td style="text-align: center; white-space: nowrap;">
                            <button type="button" class="btn-sm btn-edit" onclick="suaKhachHangBaoCao(${emailThamSo}, ${c.laHoSoCu ? "true" : "false"})">Sửa</button>
                            <button type="button" class="btn-sm btn-delete" onclick="xoaKhachHangBaoCao(${emailThamSo}, ${c.laHoSoCu ? "true" : "false"})">Xóa</button>
                        </td>
                    </tr>
                `;
            }).join(""),
            tuKhoa ? "Không tìm thấy khách hàng khớp từ khóa." : "Chưa có tài khoản khách hàng nào đăng ký."
        );
        return;
    }

    if (khoaKpiDangXem === "bookings") {
        tieuDeEl.textContent = `Chi Tiết Đăng Ký Dịch Vụ (${duLieu.soDangKy})`;
        phuDeEl.textContent = `Toàn bộ lượt đặt dịch vụ trong kỳ: ${nhanKy}`;

        const dvTheoId = new Map();
        const dvTheoTen = new Map();
        duLieu.tatCaDichVu.forEach(s => {
            if (!s) return;
            if (s.id) dvTheoId.set(s.id, s);
            if (s.ten) dvTheoTen.set(s.ten.trim().toLowerCase(), s);
        });

        const cacDong = duLieu.mucDangKy.slice().reverse().filter(entry => {
            const bk = entry.banGhi;
            if (!tuKhoa) return true;
            const chuoiTim = `${bk.id || ""} ${bk.ten || ""} ${bk.tenkhachhang || ""} ${bk.emailkhachhang || ""} ${bk.sdtkhachhang || ""} ${bk.ngay || ""}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        if (demEl) demEl.textContent = `${cacDong.length} lượt đăng ký`;
        thanEl.innerHTML = dungBang(
            ["STT", "Mã &amp; Ngày Đăng Ký", "Dịch Vụ Đăng Ký", "Thông Tin Khách Hàng", "Tài Khoản Khách Hàng", "Thao Tác"],
            cacDong.map((entry, idx) => {
                const bk = entry.banGhi;
                const khoaEmail = (bk.emailkhachhang || "").trim().toLowerCase();
                const khachKhop = (khoaEmail && duLieu.banDoTaiKhoanKhach.get(khoaEmail)) || {};
                const dv = (bk.madichvu && dvTheoId.get(bk.madichvu)) ||
                    (bk.ten && dvTheoTen.get(bk.ten.trim().toLowerCase())) || {};
                const tenHienThi = bk.tenkhachhang || khachKhop.hoten || "Khách hàng";
                const sdtHienThi = bk.sdtkhachhang || khachKhop.sodienthoai || "Chưa cập nhật";
                const giaDichVu = Number(bk.gia > 0 ? bk.gia : (dv.gia || 0));
                const nhanGia = giaDichVu > 0 ? dinhDangTienDanhMuc(giaDichVu) : "Liên hệ";
                const lichHenStr = [bk.ngayhen, bk.khunggio].filter(Boolean).join(" · ");
                const thoiGianInfo = bk.thoigiandat ? new Date(bk.thoigiandat).toLocaleString("vi-VN") : (bk.ngay || "—");

                return `
                    <tr>
                        <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                        <td>
                            <div style="font-weight: 600;">${GiaoDien.locMaHtml(bk.ngay || "—")}</div>
                            <div style="font-size: 0.76rem; color: var(--text-muted);">${GiaoDien.locMaHtml(bk.id || "Chưa có mã")}</div>
                            <div style="font-size: 0.75rem; color: var(--text-muted);">${GiaoDien.locMaHtml(thoiGianInfo)}</div>
                        </td>
                        <td>
                            <div class="staff-name-cell">
                                <span class="service-thumb"><img src="${GiaoDien.locMaHtml(anhDichVuAnToan(dv))}" alt="${GiaoDien.locMaHtml(bk.ten || "Dịch vụ")}" decoding="async"></span>
                                <div>
                                    <div style="font-weight: 600; color: var(--primary);">${GiaoDien.locMaHtml(bk.ten || "Dịch vụ")}</div>
                                    <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml([dv.danhmuc, dv.diadiem, nhanGia].filter(Boolean).join(" · "))}</div>
                                    ${lichHenStr ? `<div style="font-size: 0.76rem; color: #0284c7; font-weight: 600;">Lịch hẹn: ${GiaoDien.locMaHtml(lichHenStr)}</div>` : ""}
                                    ${taoTrangThaiBanGhiBaoCaoHtml(bk)}
                                </div>
                            </div>
                        </td>
                        <td>
                            <div style="font-weight: 600;">${GiaoDien.locMaHtml(tenHienThi)}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">SĐT: ${GiaoDien.locMaHtml(sdtHienThi)}</div>
                        </td>
                        <td>${taoHuyHieuTaiKhoanHtml(bk.emailkhachhang || khachKhop.email || "", khachKhop.matkhau || "", "Không rõ tài khoản")}</td>
                        <td style="text-align: center; white-space: nowrap;">
                            <button type="button" class="btn-sm btn-edit" onclick="suaDangKyBaoCao(${entry.chiSoThuc})">Sửa</button>
                            <button type="button" class="btn-sm btn-delete" onclick="xoaDangKyBaoCao(${entry.chiSoThuc})">Xóa</button>
                        </td>
                    </tr>
                `;
            }).join(""),
            tuKhoa ? "Không tìm thấy lượt đăng ký nào khớp từ khóa." : "Chưa có lượt đăng ký dịch vụ nào trong kỳ đang chọn."
        );
        return;
    }

    if (khoaKpiDangXem === "orders") {
        tieuDeEl.textContent = `Chi Tiết Đơn Hàng Sản Phẩm (${duLieu.soDonHang})`;
        phuDeEl.textContent = `${duLieu.soSanPhamDaBan} sản phẩm hợp lệ · Doanh thu: ${dinhDangTienDanhMuc(duLieu.doanhThuSanPham)} · Kỳ: ${nhanKy}`;

        const cacDong = duLieu.mucDonHang.slice().reverse().filter(entry => {
            const ord = entry.banGhi;
            if (!tuKhoa) return true;
            const chuoiSP = Array.isArray(ord.danhsachsanpham)
                ? ord.danhsachsanpham.map(it => `${it.ma || ""} ${it.ten || ""}`).join(" ")
                : "";
            const chuoiTim = `${ord.madon || ""} ${ord.ngay || ""} ${ord.tenkhachhang || ""} ${ord.emailkhachhang || ""} ${ord.sdtkhachhang || ""} ${ord.diachigiao || ""} ${ord.nguoixacnhan || ""} ${ord.nguoithuhoi || ""} ${chuoiSP}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        if (demEl) demEl.textContent = `${cacDong.length} đơn hàng`;
        thanEl.innerHTML = dungBang(
            ["STT", "Mã &amp; Ngày Đặt", "Sản Phẩm &amp; Giá Trị", "Trạng Thái Xử Lý", "Khách Hàng &amp; Tài Khoản", "Thao Tác"],
            cacDong.map((entry, idx) => {
                const ord = entry.banGhi;
                const khoaEmail = (ord.emailkhachhang || "").trim().toLowerCase();
                const khachKhop = (khoaEmail && duLieu.banDoTaiKhoanKhach.get(khoaEmail)) || {};
                const tenHienThi = ord.tenkhachhang || khachKhop.hoten || "Khách hàng";
                const sdtHienThi = ord.sdtkhachhang || khachKhop.sodienthoai || "Chưa cập nhật";
                const diaChiHienThi = ord.diachigiao || khachKhop.diachi || "";
                const thoiGianInfo = ord.thoigiandat ? new Date(ord.thoigiandat).toLocaleString("vi-VN") : (ord.ngay || "—");
                const dsSP = Array.isArray(ord.danhsachsanpham) ? ord.danhsachsanpham : [];
                const htmlSP = dsSP.map(it => {
                    const maStr = DuLieuUngDung.dinhDangMaSanPham(it.ma || it.id || "");
                    const spKhop = (it.id && duLieu.spTheoId.get(it.id)) || (maStr && duLieu.spTheoMa.get(maStr)) || it;
                    const anhSP = anhSanPhamAnToan(spKhop);
                    return `
                        <div class="owner-order-item-row">
                            <img src="${GiaoDien.locMaHtml(anhSP)}" alt="${GiaoDien.locMaHtml(it.ten || "Sản phẩm")}" class="owner-mini-thumb" decoding="async">
                            <div style="line-height: 1.35;">
                                <div><strong>${GiaoDien.locMaHtml(it.ten || "Sản phẩm")}</strong></div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">${maStr ? `<span class="cred-badge" style="margin-right: 4px;">${GiaoDien.locMaHtml(maStr)}</span>` : ""}SL: ${it.soluong || 1}</div>
                            </div>
                        </div>
                    `;
                }).join("");

                return `
                    <tr>
                        <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                        <td>
                            <div style="font-weight: 700; color: var(--primary);">${GiaoDien.locMaHtml(ord.madon || `DH-${entry.chiSoThuc + 1}`)}</div>
                            <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml(thoiGianInfo)}</div>
                        </td>
                        <td>
                            <div class="owner-order-items">${htmlSP || '<div style="font-size: 0.8rem; color: var(--text-muted);">Không có chi tiết SP</div>'}</div>
                            <div style="margin-top: 6px; font-weight: 700; color: var(--primary);">Tổng: ${dinhDangTienDanhMuc(ord.tongtien)}${ord.magiamgia && Number(ord.tiengiam || 0) > 0 ? ` <small style="color:#059669;">(Mã ${GiaoDien.locMaHtml(ord.magiamgia)} -${dinhDangTienDanhMuc(ord.tiengiam)})</small>` : ""}</div>
                        </td>
                        <td>${taoTrangThaiBanGhiBaoCaoHtml(ord)}</td>
                        <td>
                            <div style="font-weight: 600;">${GiaoDien.locMaHtml(tenHienThi)}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">SĐT: ${GiaoDien.locMaHtml(sdtHienThi)}</div>
                            ${diaChiHienThi ? `<div style="font-size: 0.76rem; color: var(--text-muted);">ĐC: ${GiaoDien.locMaHtml(diaChiHienThi)}</div>` : ""}
                            <div style="margin-top: 4px;">${taoHuyHieuTaiKhoanHtml(ord.emailkhachhang || khachKhop.email || "", khachKhop.matkhau || "", "Không rõ tài khoản")}</div>
                        </td>
                        <td style="text-align: center; white-space: nowrap;">
                            <button type="button" class="btn-sm btn-edit" onclick="suaDonHangBaoCao(${entry.chiSoThuc})">Sửa</button>
                            <button type="button" class="btn-sm btn-delete" onclick="xoaDonHangBaoCao(${entry.chiSoThuc})">Xóa</button>
                        </td>
                    </tr>
                `;
            }).join(""),
            tuKhoa ? "Không tìm thấy đơn hàng nào khớp từ khóa." : "Chưa có đơn hàng sản phẩm nào trong kỳ đang chọn."
        );
        return;
    }

    if (khoaKpiDangXem === "products") {
        tieuDeEl.textContent = `Chi Tiết Thống Kê Sản Phẩm (${duLieu.soSanPhamDaBan} SP đã bán)`;
        phuDeEl.textContent = `Doanh thu: ${dinhDangTienDanhMuc(duLieu.doanhThuSanPham)} · ${duLieu.tatCaSanPham.length} mẫu đang bán · Kỳ: ${nhanKy}`;

        const cacDong = duLieu.thongKeDanhMucSanPham.filter(p => {
            if (!tuKhoa) return true;
            const chuoiTim = `${p.ma} ${p.ten} ${p.danhmuc} ${p.dotuoi} ${p.phanloai}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        if (demEl) demEl.textContent = `${cacDong.length} sản phẩm`;
        thanEl.innerHTML = dungBang(
            ["STT", "Sản Phẩm", "Danh Mục &amp; Phân Loại", "Đơn Giá", "Đã Bán (Trong Kỳ)", "Doanh Thu", "Thao Tác"],
            cacDong.map((p, idx) => {
                const anhHtml = `<span class="service-thumb"><img src="${GiaoDien.locMaHtml(anhSanPhamAnToan(p))}" alt="${GiaoDien.locMaHtml(p.ten)}" loading="lazy" decoding="async"></span>`;
                const idThamSo = GiaoDien.locMaHtml(JSON.stringify(p.id || ""));
                const hanhDongHtml = p.trongDanhMuc
                    ? `
                        <button type="button" class="btn-sm" style="background: #e0f2fe; color: #0284c7;" onclick="xemChiTietSanPham(${idThamSo})">Xem</button>
                        <button type="button" class="btn-sm btn-edit" onclick="suaSanPham(${idThamSo})">Sửa</button>
                    `
                    : `<span style="font-size: 0.78rem; color: var(--text-muted); font-style: italic;">Ngừng bán</span>`;

                return `
                    <tr>
                        <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                        <td>
                            <div class="staff-name-cell">
                                ${anhHtml}
                                <div>
                                    <div style="font-weight: 600; color: var(--primary);">
                                        ${p.ma ? `<span class="cred-badge" style="margin-right: 4px;">${GiaoDien.locMaHtml(p.ma)}</span>` : ""}${GiaoDien.locMaHtml(p.ten)}
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div style="font-weight: 500; font-size: 0.88rem;">${GiaoDien.locMaHtml(p.danhmuc)}</div>
                            <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml([p.dotuoi, p.phanloai].filter(Boolean).join(" · ") || "—")}</div>
                        </td>
                        <td style="white-space: nowrap; font-weight: 600;">${dinhDangTienDanhMuc(p.dongia)}</td>
                        <td style="text-align: center;">
                            <div style="font-weight: 700; color: ${p.soluong > 0 ? "#059669" : "var(--text-muted)"};">${p.soluong} SP</div>
                            <div style="font-size: 0.76rem; color: var(--text-muted);">${p.sodon} đơn</div>
                        </td>
                        <td style="white-space: nowrap; font-weight: 700; color: var(--primary);">${dinhDangTienDanhMuc(p.doanhthu)}</td>
                        <td style="text-align: center; white-space: nowrap;">${hanhDongHtml}</td>
                    </tr>
                `;
            }).join(""),
            tuKhoa ? "Không tìm thấy sản phẩm khớp từ khóa." : "Chưa có dữ liệu sản phẩm trong hệ thống."
        );
        return;
    }

    // Ca trực trong kỳ
    tieuDeEl.textContent = `Chi Tiết Ca Trực Trong Kỳ (${duLieu.soCaTruc})`;
    phuDeEl.textContent = `Tổng ${dinhDangSoGio(duLieu.tongGioTruc)} giờ · ${duLieu.soCaHoanThanh} hoàn thành · ${duLieu.soCaSapToi} sắp tới · Kỳ: ${nhanKy}`;

    const cacDong = duLieu.mucCaTruc.filter(entry => {
        const sh = entry.banGhi;
        if (!tuKhoa) return true;
        const nhanTT = DuLieuUngDung.layTrangThaiCaTruc(sh, duLieu.bayGio);
        const chuoiTim = `${sh.ngay || ""} ${sh.thu || ""} ${DuLieuUngDung.nhanCaTruc(sh.maca)} ${sh.nhanvien || ""} ${sh.emailnhanvien || ""} ${sh.sdtnhanvien || ""} ${nhanTT}`.toLowerCase();
        return chuoiTim.indexOf(tuKhoa) !== -1;
    });

    if (demEl) demEl.textContent = `${cacDong.length} ca trực`;
    thanEl.innerHTML = dungBang(
        ["STT", "Ngày Trực", "Ca Trực &amp; Giờ", "Nhân Viên &amp; Tài Khoản", "Trạng Thái", "Thao Tác"],
        cacDong.map((entry, idx) => {
            const sh = entry.banGhi;
            const tt = DuLieuUngDung.layTrangThaiCaTruc(sh, duLieu.bayGio);
            const lopTT = tt === "Đã hoàn thành" ? "completed" : (tt === "Đang trực" ? "ongoing" : "upcoming");
            const khoaEmail = (sh.emailnhanvien || "").trim().toLowerCase();
            const hoSoNV = danhSachNhanVien.find(s =>
                (khoaEmail && (s.email || "").trim().toLowerCase() === khoaEmail) ||
                (!khoaEmail && sh.nhanvien && s.hoten && s.hoten.trim().toLowerCase() === sh.nhanvien.trim().toLowerCase())
            ) || {};
            const taiKhoanNV = (khoaEmail && duLieu.banDoTaiKhoanNV.get(khoaEmail)) || {};
            const sdt = sh.sdtnhanvien || hoSoNV.sodienthoai || taiKhoanNV.sodienthoai || "Chưa cập nhật";

            return `
                <tr>
                    <td style="text-align: center; font-weight: 600;">${idx + 1}</td>
                    <td>
                        <div style="font-weight: 600;">${GiaoDien.locMaHtml(DuLieuUngDung.dinhDangNgay(sh.ngay))}</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml(sh.thu || "")}</div>
                    </td>
                    <td>
                        <div style="font-weight: 600; color: var(--primary);">${GiaoDien.locMaHtml(DuLieuUngDung.nhanCaTruc(sh.maca))}</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted);">${dinhDangSoGio(DuLieuUngDung.gioCaTruc(sh.maca))} giờ</div>
                    </td>
                    <td>
                        <div style="font-weight: 600;">${GiaoDien.locMaHtml(sh.nhanvien || "Chưa rõ")}</div>
                        <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px;">SĐT: ${GiaoDien.locMaHtml(sdt)}${hoSoNV.khuvuc ? ` · ${GiaoDien.locMaHtml(hoSoNV.khuvuc)}` : ""}</div>
                        ${taoHuyHieuTaiKhoanHtml(sh.emailnhanvien || taiKhoanNV.email || "", taiKhoanNV.matkhau || "", "Không có tài khoản")}
                    </td>
                    <td><span class="status-pill ${lopTT}">${GiaoDien.locMaHtml(tt)}</span></td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button type="button" class="btn-sm btn-edit" onclick="suaCaTrucBaoCao(${entry.chiSoThuc})">Sửa</button>
                        <button type="button" class="btn-sm btn-delete" onclick="xoaCaTrucBaoCao(${entry.chiSoThuc})">Xóa</button>
                    </td>
                </tr>
            `;
        }).join(""),
        tuKhoa ? "Không tìm thấy ca trực nào khớp từ khóa." : "Chưa có ca trực nào trong kỳ đang chọn."
    );
}

window.suaKhachHangBaoCao = function(email, laHoSoCu) {
    const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
    let mucTieu = null;
    if (!laHoSoCu && email) {
        const emailThuong = email.trim().toLowerCase();
        mucTieu = dsNguoiDung.find(u => u && u.vaitro === "khachhang" && (u.email || "").trim().toLowerCase() === emailThuong);
    }
    let hoSoCu = {};
    try {
        hoSoCu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG)) || {};
    } catch (loi) {
        hoSoCu = {};
    }
    if (!mucTieu && !laHoSoCu) return;
    const nguon = mucTieu || hoSoCu;

    document.getElementById("customer-edit-orig-email").value = nguon.email || "";
    document.getElementById("customer-edit-is-legacy").value = laHoSoCu ? "1" : "0";
    document.getElementById("modal-customer-fullname").value = nguon.hoten || hoSoCu.hoten || "";
    document.getElementById("modal-customer-email").value = nguon.email || hoSoCu.email || "";
    document.getElementById("modal-customer-password").value = nguon.matkhau || "";
    document.getElementById("modal-customer-phone").value = nguon.sodienthoai || hoSoCu.sodienthoai || "";
    document.getElementById("modal-customer-dob").value = nguon.ngaysinh || hoSoCu.ngaysinh || "";
    document.getElementById("modal-customer-address").value = nguon.diachi || hoSoCu.diachi || "";

    document.getElementById("customer-admin-modal").classList.remove("hidden");
};

window.xoaKhachHangBaoCao = function(email, laHoSoCu) {
    const emailThuong = (email || "").trim().toLowerCase();
    const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
    const daKhop = !laHoSoCu ? dsNguoiDung.find(u => u && u.vaitro === "khachhang" && (u.email || "").trim().toLowerCase() === emailThuong) : null;
    const tenHienThi = (daKhop && daKhop.hoten) || email || "Khách hàng";

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa khách hàng",
        noidung: `Bạn có chắc chắn muốn xóa tài khoản khách hàng "${tenHienThi}" không?`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa khách hàng",
        nuthuy: "Hủy",
        khixacnhan: function () {
            if (!laHoSoCu && emailThuong) {
                const dsConLai = DuLieuUngDung.taiNguoiDung().filter(u => !(u && u.vaitro === "khachhang" && (u.email || "").trim().toLowerCase() === emailThuong));
                DuLieuUngDung.luuNguoiDung(dsConLai);
            }
            try {
                const hoSoCu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG));
                if (laHoSoCu || (hoSoCu && (hoSoCu.email || "").trim().toLowerCase() === emailThuong)) {
                    localStorage.removeItem(KHOA_HOSO_KHACHHANG);
                }
            } catch (loi) { /* bo qua */ }
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa khách hàng",
                noidung: `Thông tin khách hàng "${tenHienThi}" đã được xóa khỏi hệ thống.`
            });
        }
    });
};

window.suaDangKyBaoCao = function(chiSoThuc) {
    const dsDangKy = DuLieuUngDung.taiDangKyDichVu();
    const bk = dsDangKy[chiSoThuc];
    if (!bk) return;

    const oChonDV = document.getElementById("modal-booking-service");
    const dsDichVu = DuLieuUngDung.taiDichVu();
    if (oChonDV) {
        oChonDV.innerHTML = dsDichVu.map(s =>
            `<option value="${GiaoDien.locMaHtml(s.id)}">${GiaoDien.locMaHtml(s.ten)}</option>`
        ).join("");
        let daKhop = dsDichVu.find(s => (bk.madichvu && s.id === bk.madichvu) || (bk.ten && s.ten === bk.ten));
        if (!daKhop && bk.ten) {
            const tuyChon = document.createElement("option");
            tuyChon.value = bk.madichvu || "";
            tuyChon.textContent = bk.ten;
            oChonDV.appendChild(tuyChon);
            oChonDV.value = tuyChon.value;
        } else if (daKhop) {
            oChonDV.value = daKhop.id;
        }
    }

    const ngayParsed = phanTichNgayDangKy(bk);
    const ngayISO = ngayParsed ? DuLieuUngDung.chuyenNgayISO(ngayParsed) : DuLieuUngDung.chuyenNgayISO(new Date());

    document.getElementById("booking-edit-real-index").value = String(chiSoThuc);
    document.getElementById("modal-booking-date").value = ngayISO;
    document.getElementById("modal-booking-customer-name").value = bk.tenkhachhang || "";
    document.getElementById("modal-booking-customer-email").value = bk.emailkhachhang || "";
    document.getElementById("modal-booking-customer-phone").value = bk.sdtkhachhang || "";

    document.getElementById("booking-admin-modal").classList.remove("hidden");
};

window.xoaDangKyBaoCao = function(chiSoThuc) {
    const dsDangKy = DuLieuUngDung.taiDangKyDichVu();
    const bk = dsDangKy[chiSoThuc];
    if (!bk) return;

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa lượt đăng ký",
        noidung: `Bạn có chắc chắn muốn xóa lượt đăng ký "${bk.ten || "Dịch vụ"}" của "${bk.tenkhachhang || bk.emailkhachhang || "Khách hàng"}"?`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa lượt đăng ký",
        nuthuy: "Hủy",
        khixacnhan: function () {
            const moiNhat = DuLieuUngDung.taiDangKyDichVu();
            if (chiSoThuc >= 0 && chiSoThuc < moiNhat.length) {
                moiNhat.splice(chiSoThuc, 1);
                DuLieuUngDung.luuDangKyDichVu(moiNhat);
            }
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa lượt đăng ký",
                noidung: `Lượt đăng ký dịch vụ "${bk.ten || ""}" đã được xóa.`
            });
        }
    });
};

window.suaDonHangBaoCao = function(chiSoThuc) {
    const dsDonHang = DuLieuUngDung.taiDonHang();
    const ord = dsDonHang[chiSoThuc];
    if (!ord) return;

    const ngayParsed = phanTichNgayDonHang(ord);
    const ngayISO = ngayParsed ? DuLieuUngDung.chuyenNgayISO(ngayParsed) : DuLieuUngDung.chuyenNgayISO(new Date());
    const giaTriTT = (ord.trangthai === "dathuhoi" || ord.nguoithuhoi)
        ? "recalled"
        : ((ord.trangthai === "daxacnhan" || ord.nguoixacnhan) ? "confirmed" : "pending");

    document.getElementById("order-edit-real-index").value = String(chiSoThuc);
    document.getElementById("modal-order-code").value = ord.madon || `DH-${chiSoThuc + 1}`;
    document.getElementById("modal-order-status").value = giaTriTT;
    document.getElementById("modal-order-date").value = ngayISO;
    document.getElementById("modal-order-customer-name").value = ord.tenkhachhang || "";
    document.getElementById("modal-order-customer-phone").value = ord.sdtkhachhang || "";
    document.getElementById("modal-order-customer-email").value = ord.emailkhachhang || "";
    document.getElementById("modal-order-customer-address").value = ord.diachigiao || "";
    document.getElementById("modal-order-recall-message").value = ord.loinhanthuhoi || "";

    document.getElementById("order-admin-modal").classList.remove("hidden");
};

window.xoaDonHangBaoCao = function(chiSoThuc) {
    const dsDonHang = DuLieuUngDung.taiDonHang();
    const ord = dsDonHang[chiSoThuc];
    if (!ord) return;

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa đơn hàng",
        noidung: `Bạn có chắc chắn muốn xóa đơn hàng ${ord.madon || ""} (${dinhDangTienDanhMuc(ord.tongtien)}) của "${ord.tenkhachhang || ord.emailkhachhang || "Khách hàng"}"?`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa đơn hàng",
        nuthuy: "Hủy",
        khixacnhan: function () {
            const moiNhat = DuLieuUngDung.taiDonHang();
            if (chiSoThuc >= 0 && chiSoThuc < moiNhat.length) {
                moiNhat.splice(chiSoThuc, 1);
                DuLieuUngDung.luuDonHang(moiNhat);
            }
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa đơn hàng",
                noidung: `Đơn hàng "${ord.madon || ""}" đã được xóa khỏi hệ thống.`
            });
        }
    });
};

window.suaCaTrucBaoCao = function(chiSoThuc) {
    const dsCaTruc = DuLieuUngDung.taiCaTruc();
    const sh = dsCaTruc[chiSoThuc];
    if (!sh) return;

    const oChonNV = document.getElementById("modal-shift-staff");
    if (oChonNV) {
        oChonNV.innerHTML = danhSachNhanVien.map((nv, i) =>
            `<option value="idx:${i}">${GiaoDien.locMaHtml(nv.hoten)}${nv.email ? ` (${GiaoDien.locMaHtml(nv.email)})` : ""}</option>`
        ).join("");
        const emailCa = (sh.emailnhanvien || "").trim().toLowerCase();
        const viTriTim = danhSachNhanVien.findIndex(nv =>
            (emailCa && nv.email && nv.email.trim().toLowerCase() === emailCa) ||
            (sh.nhanvien && nv.hoten && nv.hoten.trim().toLowerCase() === sh.nhanvien.trim().toLowerCase())
        );
        if (viTriTim !== -1) {
            oChonNV.value = `idx:${viTriTim}`;
        } else {
            const tuyChon = document.createElement("option");
            tuyChon.value = "keep";
            tuyChon.textContent = sh.nhanvien + (sh.emailnhanvien ? ` (${sh.emailnhanvien})` : "");
            oChonNV.appendChild(tuyChon);
            oChonNV.value = "keep";
        }
    }

    document.getElementById("shift-edit-id").value = sh.id || "";
    document.getElementById("shift-edit-real-index").value = String(chiSoThuc);
    document.getElementById("modal-shift-date").value = sh.ngay || DuLieuUngDung.chuyenNgayISO(new Date());
    document.getElementById("modal-shift-key").value = sh.maca || "sang";

    document.getElementById("shift-admin-modal").classList.remove("hidden");
};

window.xoaCaTrucBaoCao = function(chiSoThuc) {
    const dsCaTruc = DuLieuUngDung.taiCaTruc();
    const sh = dsCaTruc[chiSoThuc];
    if (!sh) return;

    GiaoDien.xacNhan({
        tieude: "Xác nhận xóa ca trực",
        noidung: `Bạn có chắc chắn muốn xóa ${DuLieuUngDung.nhanCaTruc(sh.maca)} ngày ${DuLieuUngDung.dinhDangNgay(sh.ngay)} của "${sh.nhanvien || "Nhân viên"}"?`,
        loainutxacnhan: "app-btn-danger",
        nutxacnhan: "Xóa ca trực",
        nuthuy: "Hủy",
        khixacnhan: function () {
            const moiNhat = DuLieuUngDung.taiCaTruc();
            if (chiSoThuc >= 0 && chiSoThuc < moiNhat.length) {
                moiNhat.splice(chiSoThuc, 1);
                DuLieuUngDung.luuCaTruc(moiNhat);
            }
            hienThiBangNhanVien();
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã xóa ca trực",
                noidung: `Ca trực của "${sh.nhanvien || "Nhân viên"}" ngày ${DuLieuUngDung.dinhDangNgay(sh.ngay)} đã được xóa.`
            });
        }
    });
};

function moChiTietKpiBaoCao(khoaKpi) {
    const hopThoai = document.getElementById("report-detail-modal");
    const oTim = document.getElementById("report-detail-search");
    if (!hopThoai) return;

    khoaKpiDangXem = khoaKpi || "customers";
    if (oTim) oTim.value = "";
    hienThiNoiDungChiTietKpi();
    hopThoai.classList.remove("hidden");
}

function anhDichVuAnToan(dv) {
    const tho = (dv && (dv.hinhanh || dv.image)) || DuLieuUngDung.taoHinhMinhHoaDichVu(dv || {});
    return typeof DuLieuUngDung.chuanHoaDuongDanAnh === "function"
        ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
        : tho;
}

function taoKhoiTrongBaoCao(tieuDe, moTa) {
    return `
        <div class="report-empty-state">
            <div class="report-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
            </div>
            <div class="report-empty-title">${GiaoDien.locMaHtml(tieuDe)}</div>
            ${moTa ? `<div class="report-empty-sub">${GiaoDien.locMaHtml(moTa)}</div>` : ""}
        </div>
    `;
}

function veBieuDoThanhBaoCao(khungEl, danhSach, layGiaTri, layNhan, layChuSoLieu, loiNhanTrong) {
    if (!khungEl) return;
    const ds = Array.isArray(danhSach) ? danhSach : [];
    const giaTriLonNhat = Math.max.apply(null, ds.map(layGiaTri));
    if (ds.length === 0 || !isFinite(giaTriLonNhat) || giaTriLonNhat <= 0) {
        khungEl.innerHTML = taoKhoiTrongBaoCao(loiNhanTrong);
        return;
    }
    khungEl.innerHTML = `
        <div class="report-bar-list">
            ${ds.map(muc => {
                const phanTram = Math.round((layGiaTri(muc) / giaTriLonNhat) * 100);
                return `
                    <div class="report-bar-item">
                        <div class="report-bar-meta">
                            <span class="report-bar-name">${GiaoDien.locMaHtml(layNhan(muc))}</span>
                            <span class="report-bar-count">${GiaoDien.locMaHtml(layChuSoLieu(muc))}</span>
                        </div>
                        <div class="report-bar-track">
                            <div class="report-bar-fill" style="width: ${phanTram}%;"></div>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

function hienThiBaoCao() {
    const chonKy = document.getElementById("report-period");
    const khungKpi = document.getElementById("report-kpis");
    const bieuDoDichVu = document.getElementById("report-services-chart");
    const bieuDoCaTruc = document.getElementById("report-shift-chart");
    const bieuDoSanPham = document.getElementById("report-products-chart");
    const bieuDoDanhMucSP = document.getElementById("report-product-categories-chart");
    const bangThongKeSP = document.getElementById("report-products-table");
    const bangThongKeNV = document.getElementById("report-staff-table");
    if (!chonKy || !khungKpi || !bieuDoDichVu || !bieuDoCaTruc || !bangThongKeNV) return;

    const duLieu = tinhDuLieuBaoCao(chonKy.value);
    capNhatThongKeTongQuanChuCoSo(duLieu);

    khungKpi.innerHTML = `
        <div class="report-kpi-card kpi-tone-pink" data-kpi="staff" role="button" tabindex="0" title="Bấm để xem chi tiết nhân viên">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Tổng nhân viên</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value">${duLieu.tongNhanVien}</div>
                <div class="report-kpi-sub">Đang có trong danh sách cơ sở</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
        <div class="report-kpi-card kpi-tone-rose" data-kpi="customers" role="button" tabindex="0" title="Bấm để xem chi tiết khách hàng &amp; tài khoản">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Khách hàng</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M2 21a8 8 0 0 1 13.292-6"></path>
                            <circle cx="10" cy="8" r="5"></circle>
                            <path d="m16 19 2 2 4-4"></path>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value">${duLieu.soKhachHang}</div>
                <div class="report-kpi-sub">Tài khoản khách hàng đã đăng ký</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
        <div class="report-kpi-card kpi-tone-violet" data-kpi="bookings" role="button" tabindex="0" title="Bấm để xem chi tiết lượt đăng ký dịch vụ">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Lượt đăng ký dịch vụ</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M8 2v4"></path>
                            <path d="M16 2v4"></path>
                            <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                            <path d="M3 10h18"></path>
                            <path d="m9 16 2 2 4-4"></path>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value">${duLieu.soDangKy}</div>
                <div class="report-kpi-sub">Trong kỳ báo cáo đang chọn</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
        <div class="report-kpi-card kpi-tone-peach" data-kpi="orders" role="button" tabindex="0" title="Bấm để xem chi tiết &amp; xử lý đơn hàng sản phẩm">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Đơn hàng sản phẩm</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                            <path d="M3 6h18"></path>
                            <path d="M16 10a4 4 0 0 1-8 0"></path>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value">${duLieu.soDonHang}</div>
                <div class="report-kpi-sub">${duLieu.soDonDaXacNhan} xác nhận · ${duLieu.soDonChoXacNhan} chờ · ${duLieu.soDonDaThuHoi} thu hồi</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
        <div class="report-kpi-card kpi-tone-mint" data-kpi="products" role="button" tabindex="0" title="Bấm để xem thống kê chi tiết từng sản phẩm">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Doanh thu sản phẩm</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path>
                            <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value" style="color: var(--primary-dark);">${dinhDangTienDanhMuc(duLieu.doanhThuSanPham)}</div>
                <div class="report-kpi-sub">${duLieu.soSanPhamDaBan} sản phẩm đã bán · ${duLieu.tatCaSanPham.length} mẫu SP</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
        <div class="report-kpi-card kpi-tone-teal" data-kpi="shifts" role="button" tabindex="0" title="Bấm để xem chi tiết các ca trực">
            <div>
                <div class="report-kpi-top">
                    <div class="report-kpi-label">Ca trực trong kỳ</div>
                    <span class="report-kpi-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                    </span>
                </div>
                <div class="report-kpi-value">${duLieu.soCaTruc}</div>
                <div class="report-kpi-sub">${dinhDangSoGio(duLieu.tongGioTruc)} giờ · ${duLieu.soCaHoanThanh} hoàn thành · ${duLieu.soCaSapToi} sắp tới</div>
            </div>
            <div class="report-kpi-hint">Xem chi tiết &rarr;</div>
        </div>
    `;

    khungKpi.querySelectorAll(".report-kpi-card").forEach(the => {
        const moChiTiet = function () {
            moChiTietKpiBaoCao(the.getAttribute("data-kpi"));
        };
        the.addEventListener("click", moChiTiet);
        the.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                moChiTiet();
            }
        });
    });

    const hopChiTietBaoCao = document.getElementById("report-detail-modal");
    if (hopChiTietBaoCao && !hopChiTietBaoCao.classList.contains("hidden")) {
        hienThiNoiDungChiTietKpi();
    }

    veBieuDoThanhBaoCao(
        bieuDoDichVu,
        duLieu.thongKeDichVu,
        item => item.luot,
        item => item.ten,
        item => `${item.luot} lượt`,
        "Chưa có lượt đăng ký dịch vụ nào trong kỳ này."
    );

    veBieuDoThanhBaoCao(
        bieuDoCaTruc,
        duLieu.soCaTruc === 0 ? [] : duLieu.thongKeLoaiCa,
        item => item.soluot,
        item => item.nhan,
        item => `${item.soluot} ca`,
        "Chưa có ca trực nào trong kỳ này."
    );

    veBieuDoThanhBaoCao(
        bieuDoSanPham,
        duLieu.thongKeSPDaBan.slice(0, 8),
        item => item.soluong,
        item => `${item.ma ? `[${item.ma}] ` : ""}${item.ten}`,
        item => `${item.soluong} SP · ${dinhDangTienDanhMuc(item.doanhthu)}`,
        "Chưa có sản phẩm nào được bán trong kỳ này."
    );

    veBieuDoThanhBaoCao(
        bieuDoDanhMucSP,
        duLieu.thongKeNhomSP,
        item => item.doanhthu > 0 ? item.doanhthu : item.soluong,
        item => item.ten,
        item => `${dinhDangTienDanhMuc(item.doanhthu)} (${item.soluong} SP)`,
        "Chưa có doanh thu theo danh mục sản phẩm trong kỳ này."
    );

    if (bangThongKeSP) {
        if (duLieu.thongKeDanhMucSanPham.length === 0) {
            bangThongKeSP.innerHTML = taoKhoiTrongBaoCao("Chưa có dữ liệu sản phẩm trong hệ thống.");
        } else {
            const soDonHopLe = Math.max(0, duLieu.soDonHang - duLieu.soDonDaThuHoi);
            bangThongKeSP.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Mã SP</th>
                            <th>Sản phẩm</th>
                            <th>Danh mục</th>
                            <th style="text-align: right;">Đơn giá</th>
                            <th style="text-align: center;">Số lượng bán</th>
                            <th style="text-align: center;">Số đơn hợp lệ</th>
                            <th style="text-align: right;">Doanh thu</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${duLieu.thongKeDanhMucSanPham.map(p => {
                            const htmlAnh = `<span class="service-thumb"><img src="${GiaoDien.locMaHtml(anhSanPhamAnToan(p))}" alt="${GiaoDien.locMaHtml(p.ten)}" loading="lazy" decoding="async"></span>`;
                            return `
                                <tr>
                                    <td><span class="cred-badge">${GiaoDien.locMaHtml(p.ma || "—")}</span></td>
                                    <td>
                                        <div class="staff-name-cell">
                                            ${htmlAnh}
                                            <div>
                                                <div style="font-weight: 600;">${GiaoDien.locMaHtml(p.ten)}</div>
                                                ${!p.trongDanhMuc ? `<div style="font-size: 0.76rem; color: var(--text-muted); font-style: italic;">Đã xóa khỏi danh mục</div>` : ""}
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div>${GiaoDien.locMaHtml(p.danhmuc)}</div>
                                        ${p.dotuoi ? `<div style="font-size: 0.76rem; color: var(--text-muted);">${GiaoDien.locMaHtml(p.dotuoi)}</div>` : ""}
                                    </td>
                                    <td style="text-align: right; white-space: nowrap;">${dinhDangTienDanhMuc(p.dongia)}</td>
                                    <td style="text-align: center; font-weight: 700; color: ${p.soluong > 0 ? "#059669" : "var(--text-muted)"};">${p.soluong}</td>
                                    <td style="text-align: center;">${p.sodon}</td>
                                    <td style="text-align: right; font-weight: 700; color: var(--primary); white-space: nowrap;">${dinhDangTienDanhMuc(p.doanhthu)}</td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                    <tfoot>
                        <tr style="background-color: #fff5f8; font-weight: 700;">
                            <td colspan="4" style="text-align: right;">Tổng cộng trong kỳ (không tính đơn đã thu hồi):</td>
                            <td style="text-align: center; color: #059669;">${duLieu.soSanPhamDaBan} SP</td>
                            <td style="text-align: center;">${soDonHopLe} đơn</td>
                            <td style="text-align: right; color: var(--primary); white-space: nowrap;">${dinhDangTienDanhMuc(duLieu.doanhThuSanPham)}</td>
                        </tr>
                    </tfoot>
                </table>
            `;
        }
    }

    if (duLieu.thongKeTheoNhanVien.length === 0) {
        bangThongKeNV.innerHTML = taoKhoiTrongBaoCao(
            "Chưa có dữ liệu nhân viên hoặc ca trực",
            "Khi nhân viên đăng ký ca trực tuần, thống kê số ca và tổng giờ làm sẽ tự động hiển thị tại đây."
        );
    } else {
        bangThongKeNV.innerHTML = `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Nhân viên</th>
                        <th style="text-align: center;">Số ca</th>
                        <th style="text-align: center;">Tổng giờ</th>
                        <th style="text-align: center;">Đã hoàn thành</th>
                        <th style="text-align: center;">Sắp tới</th>
                    </tr>
                </thead>
                <tbody>
                    ${duLieu.thongKeTheoNhanVien.map(st => `
                        <tr>
                            <td>
                                <div class="staff-name-cell">
                                    ${GiaoDien.htmlAnhDaiDien(st.anhdaidien, st.ten, 32)}
                                    <span>${GiaoDien.locMaHtml(st.ten)}</span>
                                </div>
                            </td>
                            <td style="text-align: center; font-weight: 600;">${st.soca}</td>
                            <td style="text-align: center;">${dinhDangSoGio(st.sogio)} giờ</td>
                            <td style="text-align: center; color: #10b981; font-weight: 600;">${st.hoanthanh}</td>
                            <td style="text-align: center; color: #d97706; font-weight: 600;">${st.saptoi}</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        `;
    }
}

function dinhDangOCsv(giaTri) {
    return `"${String(giaTri === null || giaTri === undefined ? "" : giaTri).replace(/"/g, '""')}"`;
}

function taoDongCsv(cacO) {
    return cacO.map(dinhDangOCsv).join(",");
}

function xuatBaoCaoCsv() {
    const chonKy = document.getElementById("report-period");
    const ky = chonKy ? chonKy.value : "this-month";
    const nhanKy = chonKy && chonKy.options[chonKy.selectedIndex]
        ? chonKy.options[chonKy.selectedIndex].textContent
        : ky;

    const duLieu = tinhDuLieuBaoCao(ky);
    const cacDong = [];

    cacDong.push(taoDongCsv(["BAO CAO & THONG KE CO SO ME & BE"]));
    cacDong.push(taoDongCsv(["Ky bao cao", nhanKy]));
    cacDong.push(taoDongCsv(["Ngay xuat", DuLieuUngDung.dinhDangNgay(new Date())]));
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== TONG QUAN KPI ==="]));
    cacDong.push(taoDongCsv(["Chi so", "Gia tri", "Ghi chu"]));
    cacDong.push(taoDongCsv(["Tong nhan vien", duLieu.tongNhanVien, "Danh sach nhan su co so"]));
    cacDong.push(taoDongCsv(["Khach hang", duLieu.soKhachHang, "Tai khoan khach hang da dang ky"]));
    cacDong.push(taoDongCsv(["Luot dang ky dich vu", duLieu.soDangKy, nhanKy]));
    cacDong.push(taoDongCsv(["Don hang san pham", duLieu.soDonHang, `${duLieu.soDonDaXacNhan} xac nhan, ${duLieu.soDonChoXacNhan} cho, ${duLieu.soDonDaThuHoi} thu hoi`]));
    cacDong.push(taoDongCsv(["Doanh thu san pham (VND)", duLieu.doanhThuSanPham, `${duLieu.soSanPhamDaBan} san pham da ban / ${duLieu.tatCaSanPham.length} mau SP`]));
    cacDong.push(taoDongCsv(["Ca truc trong ky", duLieu.soCaTruc, `${dinhDangSoGio(duLieu.tongGioTruc)} gio (${duLieu.soCaHoanThanh} hoan thanh, ${duLieu.soCaSapToi} sap toi)`]));
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== DICH VU DUOC DANG KY ==="]));
    cacDong.push(taoDongCsv(["Ten dich vu", "So luot"]));
    if (duLieu.thongKeDichVu.length === 0) {
        cacDong.push(taoDongCsv(["Khong co du lieu", 0]));
    } else {
        duLieu.thongKeDichVu.forEach(s => cacDong.push(taoDongCsv([s.ten, s.luot])));
    }
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== THONG KE SAN PHAM TRONG KY ==="]));
    cacDong.push(taoDongCsv(["Ma SP", "Ten san pham", "Danh muc", "Don gia (VND)", "So luong ban", "So don hop le", "Doanh thu (VND)"]));
    if (duLieu.thongKeDanhMucSanPham.length === 0) {
        cacDong.push(taoDongCsv(["", "Khong co du lieu", "", 0, 0, 0, 0]));
    } else {
        duLieu.thongKeDanhMucSanPham.forEach(p => {
            cacDong.push(taoDongCsv([p.ma, p.ten, p.danhmuc, p.dongia, p.soluong, p.sodon, p.doanhthu]));
        });
    }
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== DOANH THU SAN PHAM THEO DANH MUC ==="]));
    cacDong.push(taoDongCsv(["Danh muc", "So luong ban", "So don hop le", "Doanh thu (VND)"]));
    if (duLieu.thongKeNhomSP.length === 0) {
        cacDong.push(taoDongCsv(["Khong co du lieu", 0, 0, 0]));
    } else {
        duLieu.thongKeNhomSP.forEach(c => {
            cacDong.push(taoDongCsv([c.ten, c.soluong, c.sodon, c.doanhthu]));
        });
    }
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== CA TRUC THEO KHUNG GIO ==="]));
    cacDong.push(taoDongCsv(["Khung gio", "So ca"]));
    duLieu.thongKeLoaiCa.forEach(t => cacDong.push(taoDongCsv([t.nhan, t.soluot])));
    cacDong.push("");

    cacDong.push(taoDongCsv(["=== THONG KE CA TRUC THEO NHAN VIEN ==="]));
    cacDong.push(taoDongCsv(["Nhan vien", "So ca", "Tong gio", "Da hoan thanh", "Sap toi"]));
    if (duLieu.thongKeTheoNhanVien.length === 0) {
        cacDong.push(taoDongCsv(["Khong co du lieu", 0, 0, 0, 0]));
    } else {
        duLieu.thongKeTheoNhanVien.forEach(st => {
            cacDong.push(taoDongCsv([st.ten, st.soca, dinhDangSoGio(st.sogio), st.hoanthanh, st.saptoi]));
        });
    }

    const noiDungCsv = "\uFEFF" + cacDong.join("\r\n");
    const tepBlob = new Blob([noiDungCsv], { type: "text/csv;charset=utf-8;" });
    const duongDan = URL.createObjectURL(tepBlob);
    const theTai = document.createElement("a");
    theTai.href = duongDan;
    theTai.download = `bao-cao-me-va-be-${DuLieuUngDung.chuyenNgayISO(new Date())}.csv`;
    document.body.appendChild(theTai);
    theTai.click();
    document.body.removeChild(theTai);
    setTimeout(function () {
        URL.revokeObjectURL(duongDan);
    }, 1000);
}

document.addEventListener("DOMContentLoaded", function () {
    const nguoiDungHienTai = DuLieuUngDung.yeuCauVaiTro("chucoso", "../html-dangki-dangnhap/login.html");
    if (!nguoiDungHienTai) return;

    const anhDaiDienHeader = document.getElementById("header-avatar");
    const tenHeader = document.getElementById("header-username");
    const tenChuCoSo = nguoiDungHienTai.hoten || "Chủ Cơ Sở";
    if (anhDaiDienHeader) {
        anhDaiDienHeader.innerHTML = "";
        anhDaiDienHeader.appendChild(GiaoDien.taoAnhDaiDienDOM("", tenChuCoSo, 32));
    }
    if (tenHeader) {
        tenHeader.textContent = tenChuCoSo;
    }

    const nutDangXuat = document.getElementById("btn-logout");
    if (nutDangXuat) {
        nutDangXuat.addEventListener("click", function () {
            GiaoDien.xacNhan({
                tieude: "Xác nhận đăng xuất",
                noidung: "Bạn có chắc chắn muốn đăng xuất khỏi trang Chủ Cơ Sở?",
                nutxacnhan: "Đăng xuất",
                nuthuy: "Ở lại",
                khixacnhan: function () {
                    DuLieuUngDung.dangXuat("../html-dangki-dangnhap/login.html");
                }
            });
        });
    }

    // Hiển thị & cập nhật thông tin cơ sở (05_thong_tin_co_so)
    const khungThongTinCoSo = document.getElementById("facilityInfoContainer");
    const nutSuaCoSo = document.getElementById("btn-edit-facility-info");
    const bieuMauCoSo = document.getElementById("facility-info-form");
    const nutHuyCoSo = document.getElementById("btn-cancel-facility-info");

    function layThongTinCoSoHienTai() {
        const tuCSDL = typeof DuLieuUngDung.taiThongTinCoSo === "function"
            ? DuLieuUngDung.taiThongTinCoSo()
            : {};
        return Object.assign({
            ten: "Trung tâm Chăm sóc Mẹ & Bé - Chi nhánh Trà Vinh",
            diachi: "Đường D5, Hòa Thuận, Trà Vinh",
            duongdaynong: "0326483623",
            giolamviec: "08:00 - 20:00 (Thứ 2 - CN)",
            chucoso: tenChuCoSo,
            taikhoan: nguoiDungHienTai.email || "admin",
            trangthai: "Đang hoạt động",
            nganHang: "Agribank",
            chuTaiKhoan: "LAM NGUYEN NHAT DUY",
            soTaiKhoan: "7404205175793"
        }, tuCSDL || {});
    }

    function hienThiThongTinCoSo() {
        if (!khungThongTinCoSo) return;
        const thongTinCoSo = layThongTinCoSoHienTai();
        khungThongTinCoSo.innerHTML = `
            <div class="info-item">
                <div class="info-label">Tên Cơ Sở</div>
                <div class="info-value">${GiaoDien.locMaHtml(thongTinCoSo.ten)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Địa Chỉ</div>
                <div class="info-value">${GiaoDien.locMaHtml(thongTinCoSo.diachi)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Số Điện Thoại / Hotline</div>
                <div class="info-value">${GiaoDien.locMaHtml(thongTinCoSo.duongdaynong)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Giờ Làm Việc</div>
                <div class="info-value">${GiaoDien.locMaHtml(thongTinCoSo.giolamviec || "08:00 - 20:00 (Thứ 2 - CN)")}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Thanh Toán VietQR</div>
                <div class="info-value">${GiaoDien.locMaHtml(thongTinCoSo.nganHang || "Agribank")} · ${GiaoDien.locMaHtml(thongTinCoSo.soTaiKhoan || "7404205175793")}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Quản Trị Viên (${GiaoDien.locMaHtml(thongTinCoSo.taikhoan)})</div>
                <div class="info-value" style="color: #10b981;">${GiaoDien.locMaHtml(thongTinCoSo.trangthai)}</div>
            </div>
        `;
    }

    if (nutSuaCoSo && bieuMauCoSo) {
        nutSuaCoSo.addEventListener("click", function () {
            const coSo = layThongTinCoSoHienTai();
            const oTen = document.getElementById("facility-name-input");
            const oDC = document.getElementById("facility-address-input");
            const oSDT = document.getElementById("facility-hotline-input");
            const oGio = document.getElementById("facility-hours-input");
            const oNH = document.getElementById("facility-bank-input");
            const oSTK = document.getElementById("facility-account-input");
            if (oTen) oTen.value = coSo.ten || "";
            if (oDC) oDC.value = coSo.diachi || "";
            if (oSDT) oSDT.value = coSo.duongdaynong || "";
            if (oGio) oGio.value = coSo.giolamviec || "";
            if (oNH) oNH.value = coSo.nganHang || "";
            if (oSTK) oSTK.value = coSo.soTaiKhoan || "";
            bieuMauCoSo.classList.toggle("hidden");
        });
    }

    if (nutHuyCoSo && bieuMauCoSo) {
        nutHuyCoSo.addEventListener("click", function () {
            bieuMauCoSo.classList.add("hidden");
        });
    }

    if (bieuMauCoSo) {
        bieuMauCoSo.addEventListener("submit", function (e) {
            e.preventDefault();
            const coSoCu = layThongTinCoSoHienTai();
            const banCapNhat = Object.assign({}, coSoCu, {
                ten: (document.getElementById("facility-name-input").value || "").trim(),
                diachi: (document.getElementById("facility-address-input").value || "").trim(),
                duongdaynong: (document.getElementById("facility-hotline-input").value || "").trim(),
                giolamviec: (document.getElementById("facility-hours-input").value || "").trim(),
                nganHang: (document.getElementById("facility-bank-input").value || "").trim() || coSoCu.nganHang,
                soTaiKhoan: (document.getElementById("facility-account-input").value || "").trim() || coSoCu.soTaiKhoan
            });
            if (typeof DuLieuUngDung.luuThongTinCoSo === "function") {
                DuLieuUngDung.luuThongTinCoSo(banCapNhat);
            }
            bieuMauCoSo.classList.add("hidden");
            hienThiThongTinCoSo();
            GiaoDien.thanhCong({
                tieude: "Đã cập nhật thông tin cơ sở!",
                noidung: "Thông tin cơ sở và tài khoản VietQR đã được lưu vào bảng 05_thong_tin_co_so."
            });
        });
    }

    hienThiThongTinCoSo();

    hienThiBangNhanVien();
    hienThiBangDichVu();
    hienThiBangSanPham();

    function ganNutTaiAnh(cauHinh) {
        const { nutChon, nutXoa, oChonTep, kichThuocToiDa, tieuDeLoi, khiDatAnh } = cauHinh;
        if (nutChon && oChonTep) {
            nutChon.addEventListener("click", function () {
                oChonTep.click();
            });
            oChonTep.addEventListener("change", function () {
                const tep = oChonTep.files && oChonTep.files[0];
                if (!tep) return;
                GiaoDien.docTepAnh(tep, kichThuocToiDa)
                    .then(function (duLieuAnh) {
                        khiDatAnh(duLieuAnh);
                    })
                    .catch(function (loi) {
                        GiaoDien.loi({
                            tieude: tieuDeLoi,
                            noidung: loi && loi.message ? loi.message : "Vui lòng chọn tệp ảnh hợp lệ."
                        });
                    })
                    .finally(function () {
                        oChonTep.value = "";
                    });
            });
        }
        if (nutXoa) {
            nutXoa.addEventListener("click", function () {
                khiDatAnh("");
            });
        }
    }

    /* Hộp thoại nhân viên */
    const hopNhanVien = document.getElementById("staff-modal");
    const nutMoHopNhanVien = document.getElementById("btn-open-staff-modal");
    const nutDongHopNhanVien = document.getElementById("btn-close-staff-modal");
    const bieuMauHopNhanVien = document.getElementById("staff-modal-form");

    const oChonAnhNV = document.getElementById("modal-staff-avatar-input");
    const nutChonAnhNV = document.getElementById("btn-choose-modal-avatar");
    const nutXoaAnhNV = document.getElementById("btn-remove-modal-avatar");
    const oTenNV = document.getElementById("modal-staff-name");

    const lamMoiXemTruocAnhNV = () =>
        hienThiAnhDaiDienModal(anhDaiDienTamModal, oTenNV ? oTenNV.value : "Nhân viên");

    ganNutTaiAnh({
        nutChon: nutChonAnhNV,
        nutXoa: nutXoaAnhNV,
        oChonTep: oChonAnhNV,
        kichThuocToiDa: 256,
        tieuDeLoi: "Không thể tải ảnh đại diện",
        khiDatAnh: function (duLieuAnh) {
            anhDaiDienTamModal = duLieuAnh;
            lamMoiXemTruocAnhNV();
        }
    });

    if (oTenNV) {
        oTenNV.addEventListener("input", function () {
            if (!anhDaiDienTamModal) lamMoiXemTruocAnhNV();
        });
    }

    if (nutMoHopNhanVien) {
        nutMoHopNhanVien.addEventListener("click", function () {
            document.getElementById("staff-index").value = "-1";
            document.getElementById("staff-original-email").value = "";
            bieuMauHopNhanVien.reset();
            anhDaiDienTamModal = "";
            hienThiAnhDaiDienModal("", "Nhân viên");

            const oMatKhau = document.getElementById("modal-staff-password");
            const goiYMatKhau = document.getElementById("modal-staff-password-hint");
            if (oMatKhau) {
                oMatKhau.required = true;
                oMatKhau.placeholder = "Tạo mật khẩu cho nhân viên...";
            }
            if (goiYMatKhau) {
                goiYMatKhau.textContent = "Nhân viên sẽ dùng tài khoản và mật khẩu này để đăng nhập.";
            }

            document.getElementById("staff-modal-title").textContent = "Mở Tài Khoản Nhân Viên Mới";
            document.getElementById("btn-submit-staff-modal").textContent = "Mở Tài Khoản";
            hopNhanVien.classList.remove("hidden");
        });
    }

    if (nutDongHopNhanVien) {
        nutDongHopNhanVien.addEventListener("click", function () {
            anhDaiDienTamModal = "";
            hopNhanVien.classList.add("hidden");
        });
    }

    if (bieuMauHopNhanVien) {
        bieuMauHopNhanVien.addEventListener("submit", function (e) {
            e.preventDefault();
            const chiSo = parseInt(document.getElementById("staff-index").value, 10);
            const emailGoc = document.getElementById("staff-original-email").value.trim().toLowerCase();
            const hoTen = document.getElementById("modal-staff-name").value.trim();
            const sdt = document.getElementById("modal-staff-phone").value.trim();
            const chuyenMon = document.getElementById("modal-staff-role").value.trim();
            const khuVuc = document.getElementById("modal-staff-area").value.trim();
            const emailDangNhap = document.getElementById("modal-staff-email").value.trim();
            const matKhau = document.getElementById("modal-staff-password").value;
            const laThemMoi = chiSo === -1;

            if (!emailDangNhap) {
                GiaoDien.canhBao({
                    tieude: "Thiếu tài khoản đăng nhập",
                    noidung: "Vui lòng nhập email hoặc tên đăng nhập cho nhân viên."
                });
                return;
            }

            if (laThemMoi && !matKhau) {
                GiaoDien.canhBao({
                    tieude: "Thiếu mật khẩu",
                    noidung: "Vui lòng nhập mật khẩu đăng nhập khi mở tài khoản nhân viên mới."
                });
                return;
            }

            const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
            const emailChuan = emailDangNhap.toLowerCase();

            const taiKhoanTrung = dsNguoiDung.find(u => {
                if (!u || !u.email) return false;
                const emailU = u.email.trim().toLowerCase();
                if (!laThemMoi && emailGoc && emailU === emailGoc) return false;
                return emailU === emailChuan;
            });

            if (taiKhoanTrung) {
                GiaoDien.loi({
                    tieude: "Tài khoản đã tồn tại",
                    noidung: `Tài khoản "${emailDangNhap}" đã được sử dụng trên hệ thống. Vui lòng chọn email hoặc tên đăng nhập khác.`
                });
                return;
            }

            if (laThemMoi) {
                dsNguoiDung.push({
                    hoten: hoTen,
                    email: emailDangNhap,
                    matkhau: matKhau,
                    vaitro: "nhanvien",
                    sodienthoai: sdt,
                    chuyenmon: chuyenMon,
                    khuvuc: khuVuc,
                    anhdaidien: anhDaiDienTamModal || ""
                });
            } else {
                const viTriND = dsNguoiDung.findIndex(u =>
                    u && u.vaitro === "nhanvien" &&
                    ((emailGoc && u.email && u.email.trim().toLowerCase() === emailGoc) ||
                     (u.email && u.email.trim().toLowerCase() === emailChuan))
                );
                if (viTriND !== -1) {
                    dsNguoiDung[viTriND].hoten = hoTen;
                    dsNguoiDung[viTriND].email = emailDangNhap;
                    dsNguoiDung[viTriND].sodienthoai = sdt;
                    dsNguoiDung[viTriND].chuyenmon = chuyenMon;
                    dsNguoiDung[viTriND].khuvuc = khuVuc;
                    dsNguoiDung[viTriND].anhdaidien = anhDaiDienTamModal || "";
                    if (matKhau) {
                        dsNguoiDung[viTriND].matkhau = matKhau;
                    }
                } else {
                    dsNguoiDung.push({
                        hoten: hoTen,
                        email: emailDangNhap,
                        matkhau: matKhau || "123456",
                        vaitro: "nhanvien",
                        sodienthoai: sdt,
                        chuyenmon: chuyenMon,
                        khuvuc: khuVuc,
                        anhdaidien: anhDaiDienTamModal || ""
                    });
                }
            }

            if (!DuLieuUngDung.luuNguoiDung(dsNguoiDung)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu tài khoản",
                    noidung: "Bộ nhớ trình duyệt đã đầy hoặc bị chặn."
                });
                return;
            }

            const banGhiNV = {
                hoten: hoTen,
                email: emailDangNhap,
                sodienthoai: sdt,
                chuyenmon: chuyenMon,
                khuvuc: khuVuc,
                anhdaidien: anhDaiDienTamModal || ""
            };

            if (laThemMoi) {
                danhSachNhanVien.push(banGhiNV);
            } else {
                danhSachNhanVien[chiSo] = banGhiNV;
                const dsCaTruc = DuLieuUngDung.taiCaTruc();
                let daSuaCa = false;
                dsCaTruc.forEach(ca => {
                    if (emailGoc && ca.emailnhanvien && ca.emailnhanvien.trim().toLowerCase() === emailGoc) {
                        ca.emailnhanvien = emailDangNhap;
                        ca.nhanvien = hoTen;
                        ca.sdtnhanvien = sdt;
                        daSuaCa = true;
                    }
                });
                if (daSuaCa) DuLieuUngDung.luuCaTruc(dsCaTruc);
            }

            if (!luuDanhSachNhanVien()) {
                return;
            }

            anhDaiDienTamModal = "";
            hienThiBangNhanVien();
            hienThiBaoCao();
            hopNhanVien.classList.add("hidden");

            const chiTiet = [
                ["Họ và tên", banGhiNV.hoten],
                ["Tài khoản đăng nhập", banGhiNV.email]
            ];
            if (laThemMoi || matKhau) {
                chiTiet.push(["Mật khẩu", matKhau]);
            }
            chiTiet.push(["Số điện thoại", banGhiNV.sodienthoai || "Chưa cập nhật"]);
            chiTiet.push(["Chuyên môn", banGhiNV.chuyenmon || "Chưa cập nhật"]);
            chiTiet.push(["Khu vực", banGhiNV.khuvuc || "Chưa cập nhật"]);

            GiaoDien.thanhCong({
                tieude: laThemMoi ? "Mở tài khoản nhân viên thành công!" : "Đã cập nhật tài khoản nhân viên",
                noidung: laThemMoi
                    ? "Nhân viên có thể dùng tài khoản và mật khẩu dưới đây để đăng nhập ngay."
                    : "Thông tin tài khoản nhân viên đã được lưu lại.",
                chitiet: chiTiet
            });
        });
    }

    /* Hộp thoại dịch vụ */
    const hopDichVu = document.getElementById("service-modal");
    const nutMoHopDichVu = document.getElementById("btn-open-service-modal");
    const nutDongHopDichVu = document.getElementById("btn-close-service-modal");
    const bieuMauHopDichVu = document.getElementById("service-modal-form");

    const oChonAnhDV = document.getElementById("modal-service-image-input");
    const nutChonAnhDV = document.getElementById("btn-choose-service-image");
    const nutXoaAnhDV = document.getElementById("btn-remove-service-image");
    const oTenDV = document.getElementById("modal-service-name");
    const oDanhMucDV = document.getElementById("modal-service-category");
    const oHinhVeDV = document.getElementById("modal-service-art");
    const oGiaDV = document.getElementById("modal-service-price");
    const oGiaGocDV = document.getElementById("modal-service-original-price");
    const oGiamGiaDV = document.getElementById("modal-service-discount");

    function layThongTinHinhVeDichVuHienTai() {
        return {
            danhmuc: oDanhMucDV ? oDanhMucDV.value : "Chăm sóc Mẹ",
            loaihinhve: oHinhVeDV ? oHinhVeDV.value : "mom-spa"
        };
    }

    const lamMoiXemTruocDV = () =>
        hienThiXemTruocAnhDichVu(hinhDichVuTam, oTenDV ? oTenDV.value : "Dịch vụ", layThongTinHinhVeDichVuHienTai());

    if (oGiaDV && oGiaGocDV) {
        const khiNhapGiaDV = () => dongBoPhanTramGiamGia(oGiaDV, oGiaGocDV, oGiamGiaDV);
        oGiaDV.addEventListener("input", khiNhapGiaDV);
        oGiaGocDV.addEventListener("input", khiNhapGiaDV);
    }

    [oDanhMucDV, oHinhVeDV].forEach(el => {
        if (!el) return;
        el.addEventListener("change", function () {
            if (!hinhDichVuTam) lamMoiXemTruocDV();
        });
    });

    ganNutTaiAnh({
        nutChon: nutChonAnhDV,
        nutXoa: nutXoaAnhDV,
        oChonTep: oChonAnhDV,
        kichThuocToiDa: 480,
        tieuDeLoi: "Không thể tải hình ảnh dịch vụ",
        khiDatAnh: function (duLieuAnh) {
            hinhDichVuTam = duLieuAnh;
            lamMoiXemTruocDV();
        }
    });

    if (nutMoHopDichVu) {
        nutMoHopDichVu.addEventListener("click", function () {
            document.getElementById("service-edit-id").value = "";
            bieuMauHopDichVu.reset();
            if (oGiamGiaDV) oGiamGiaDV.value = "0";
            hinhDichVuTam = "";
            hienThiXemTruocAnhDichVu("", "Dịch vụ", layThongTinHinhVeDichVuHienTai());
            document.getElementById("service-modal-title").textContent = "Thêm Dịch Vụ Mới";
            hopDichVu.classList.remove("hidden");
        });
    }

    if (nutDongHopDichVu) {
        nutDongHopDichVu.addEventListener("click", function () {
            hinhDichVuTam = "";
            hopDichVu.classList.add("hidden");
        });
    }

    if (bieuMauHopDichVu) {
        bieuMauHopDichVu.addEventListener("submit", function (e) {
            e.preventDefault();
            const maSuaId = document.getElementById("service-edit-id").value.trim();
            const ten = document.getElementById("modal-service-name").value.trim();
            const danhmuc = document.getElementById("modal-service-category").value;
            const doituong = document.getElementById("modal-service-target").value;
            const diadiem = document.getElementById("modal-service-location").value;
            const thoiluong = document.getElementById("modal-service-duration").value.trim();
            const { gia, giagoc, giamgia } = chuanHoaGiaDanhMuc(
                document.getElementById("modal-service-price").value,
                document.getElementById("modal-service-original-price").value,
                document.getElementById("modal-service-discount").value
            );

            const loaihinhve = document.getElementById("modal-service-art").value || "mom-spa";
            const nhanthongso = document.getElementById("modal-service-spec").value.trim();
            const nhangiamgia = document.getElementById("modal-service-saletag").value.trim();
            const motangan = document.getElementById("modal-service-short-desc").value.trim();
            const mota = document.getElementById("modal-service-desc").value.trim();
            const quyenLoiTho = document.getElementById("modal-service-benefits").value;
            const mauMinhHoa = layMauMinhHoaDichVu(danhmuc);

            const quyenloi = quyenLoiTho
                .split(/\r?\n/)
                .map(dong => dong.trim())
                .filter(Boolean);

            const dsDichVu = DuLieuUngDung.taiDichVu();
            const laThemMoi = !maSuaId;

            if (laThemMoi) {
                const maMoiId = "dv_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5);
                const banGhiMoi = {
                    id: maMoiId,
                    ten: ten,
                    danhmuc: danhmuc,
                    doituong: doituong,
                    diadiem: diadiem,
                    thoiluong: thoiluong,
                    gia: gia,
                    giagoc: giagoc,
                    giamgia: giamgia,
                    danhgia: 5.0,
                    nhanthongso: nhanthongso,
                    nhangiamgia: nhangiamgia,
                    loaihinhve: loaihinhve,
                    maunen: mauMinhHoa.maunen,
                    maunhan: mauMinhHoa.maunhan,
                    motangan: motangan,
                    mota: mota,
                    quyenloi: quyenloi,
                    hinhanh: hinhDichVuTam || ""
                };
                if (!banGhiMoi.hinhanh) {
                    banGhiMoi.hinhanh = DuLieuUngDung.taoHinhMinhHoaDichVu(banGhiMoi);
                }
                dsDichVu.push(banGhiMoi);
            } else {
                const viTri = dsDichVu.findIndex(s => s.id === maSuaId);
                if (viTri === -1) {
                    GiaoDien.loi({
                        tieude: "Không tìm thấy dịch vụ",
                        noidung: "Dịch vụ này không còn tồn tại trong hệ thống."
                    });
                    return;
                }
                const truocDo = dsDichVu[viTri];
                const cungDanhMuc = truocDo.danhmuc === danhmuc;
                const banGhiCapNhat = {
                    id: maSuaId,
                    ten: ten,
                    danhmuc: danhmuc,
                    doituong: doituong,
                    diadiem: diadiem,
                    thoiluong: thoiluong,
                    gia: gia,
                    giagoc: giagoc,
                    giamgia: giamgia,
                    danhgia: truocDo.danhgia || 5.0,
                    nhanthongso: nhanthongso,
                    nhangiamgia: nhangiamgia,
                    loaihinhve: loaihinhve,
                    maunen: cungDanhMuc && truocDo.maunen ? truocDo.maunen : mauMinhHoa.maunen,
                    maunhan: cungDanhMuc && truocDo.maunhan ? truocDo.maunhan : mauMinhHoa.maunhan,
                    motangan: motangan,
                    mota: mota,
                    quyenloi: quyenloi,
                    hinhanh: hinhDichVuTam || ""
                };
                if (!banGhiCapNhat.hinhanh) {
                    banGhiCapNhat.hinhanh = DuLieuUngDung.taoHinhMinhHoaDichVu(banGhiCapNhat);
                }
                dsDichVu[viTri] = banGhiCapNhat;
            }

            if (!DuLieuUngDung.luuDichVu(dsDichVu)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu dịch vụ",
                    noidung: "Bộ nhớ trình duyệt đã đầy hoặc bị chặn. Vui lòng thử ảnh nhỏ hơn."
                });
                return;
            }

            const nhanAnh = laAnhTaiLenTuyChinh(hinhDichVuTam) ? "Ảnh tùy chỉnh đã tải lên" : "Ảnh minh họa mặc định";
            hinhDichVuTam = "";
            hienThiBangDichVu();
            hienThiBaoCao();
            hopDichVu.classList.add("hidden");

            GiaoDien.thanhCong({
                tieude: laThemMoi ? "Đã thêm dịch vụ mới" : "Đã cập nhật dịch vụ",
                noidung: "Thông tin dịch vụ đã được lưu và đồng bộ với trang Khách Hàng.",
                chitiet: [
                    ["Tên dịch vụ", ten],
                    ["Nhóm & Đối tượng", `${danhmuc} · ${doituong}`],
                    ["Giá gói", gia > 0 ? (giamgia > 0 ? `${dinhDangTienDanhMuc(gia)} (Giảm ${giamgia}%)` : dinhDangTienDanhMuc(gia)) : "Liên hệ tư vấn"],
                    ["Số quyền lợi", `${quyenloi.length} mục`],
                    ["Hình ảnh", nhanAnh]
                ]
            });
        });
    }

    /* Hộp thoại sản phẩm */
    const hopSanPham = document.getElementById("product-modal");
    const nutMoHopSanPham = document.getElementById("btn-open-product-modal");
    const nutDongHopSanPham = document.getElementById("btn-close-product-modal");
    const bieuMauHopSanPham = document.getElementById("product-modal-form");

    const oChonAnhSP = document.getElementById("modal-product-image-input");
    const nutChonAnhSP = document.getElementById("btn-choose-product-image");
    const nutXoaAnhSP = document.getElementById("btn-remove-product-image");
    const oTenSP = document.getElementById("modal-product-name");
    const oDanhMucSP = document.getElementById("modal-product-category");
    const oHinhVeSP = document.getElementById("modal-product-art");
    const oGiaSP = document.getElementById("modal-product-price");
    const oGiaGocSP = document.getElementById("modal-product-original-price");
    const oGiamGiaSP = document.getElementById("modal-product-discount");

    function layThongTinHinhVeSanPhamHienTai() {
        return {
            danhmuc: oDanhMucSP ? oDanhMucSP.value : "Sữa & Dinh dưỡng",
            loaihinhve: oHinhVeSP ? oHinhVeSP.value : "milk-can"
        };
    }

    const lamMoiXemTruocSP = () =>
        hienThiXemTruocAnhSanPham(hinhSanPhamTam, oTenSP ? oTenSP.value : "Sản phẩm", layThongTinHinhVeSanPhamHienTai());

    if (oGiaSP && oGiaGocSP) {
        const khiNhapGiaSP = () => dongBoPhanTramGiamGia(oGiaSP, oGiaGocSP, oGiamGiaSP);
        oGiaSP.addEventListener("input", khiNhapGiaSP);
        oGiaGocSP.addEventListener("input", khiNhapGiaSP);
    }

    [oDanhMucSP, oHinhVeSP].forEach(el => {
        if (!el) return;
        el.addEventListener("change", function () {
            if (!hinhSanPhamTam) lamMoiXemTruocSP();
        });
    });

    ganNutTaiAnh({
        nutChon: nutChonAnhSP,
        nutXoa: nutXoaAnhSP,
        oChonTep: oChonAnhSP,
        kichThuocToiDa: 480,
        tieuDeLoi: "Không thể tải hình ảnh sản phẩm",
        khiDatAnh: function (duLieuAnh) {
            hinhSanPhamTam = duLieuAnh;
            lamMoiXemTruocSP();
        }
    });

    if (nutMoHopSanPham) {
        nutMoHopSanPham.addEventListener("click", function () {
            document.getElementById("product-edit-id").value = "";
            bieuMauHopSanPham.reset();
            const dsSanPhamMoiNhat = DuLieuUngDung.taiSanPham();
            document.getElementById("modal-product-code").value = DuLieuUngDung.layMaSanPhamTiepTheo(dsSanPhamMoiNhat);
            document.getElementById("modal-product-freeship").checked = true;
            document.getElementById("modal-product-discount").value = "0";
            hinhSanPhamTam = "";
            hienThiXemTruocAnhSanPham("", "Sản phẩm", layThongTinHinhVeSanPhamHienTai());
            document.getElementById("product-modal-title").textContent = "Thêm Sản Phẩm Mới";
            hopSanPham.classList.remove("hidden");
        });
    }

    if (nutDongHopSanPham) {
        nutDongHopSanPham.addEventListener("click", function () {
            hinhSanPhamTam = "";
            hopSanPham.classList.add("hidden");
        });
    }

    if (bieuMauHopSanPham) {
        bieuMauHopSanPham.addEventListener("submit", function (e) {
            e.preventDefault();
            const maSuaId = document.getElementById("product-edit-id").value.trim();
            const maTho = document.getElementById("modal-product-code").value;
            const ma = DuLieuUngDung.dinhDangMaSanPham(maTho);
            const ten = document.getElementById("modal-product-name").value.trim();
            const danhmuc = document.getElementById("modal-product-category").value;
            const dotuoi = document.getElementById("modal-product-age").value;
            const phanloai = document.getElementById("modal-product-type").value;
            const vanchuyen = document.getElementById("modal-product-shipping").value;
            const { gia, giagoc, giamgia } = chuanHoaGiaDanhMuc(
                document.getElementById("modal-product-price").value,
                document.getElementById("modal-product-original-price").value,
                document.getElementById("modal-product-discount").value
            );

            const loaihinhve = document.getElementById("modal-product-art").value || "milk-can";
            const nhanthongso = document.getElementById("modal-product-spec").value.trim();
            const nhangiamgia = document.getElementById("modal-product-saletag").value.trim();
            const quatang = document.getElementById("modal-product-gift").value.trim();
            const mienphiship = Boolean(document.getElementById("modal-product-freeship").checked);
            const mota = document.getElementById("modal-product-desc").value.trim();
            const mauMinhHoa = layMauMinhHoaDanhMucSP(danhmuc);

            const dsSanPham = DuLieuUngDung.taiSanPham();
            const laThemMoi = !maSuaId;
            const maCuoi = ma || DuLieuUngDung.layMaSanPhamTiepTheo(dsSanPham);

            const trungMa = dsSanPham.some(p =>
                p && p.id !== maSuaId &&
                DuLieuUngDung.dinhDangMaSanPham(p.ma || p.id).toLowerCase() === maCuoi.toLowerCase()
            );
            if (trungMa) {
                GiaoDien.loi({
                    tieude: "Trùng mã sản phẩm",
                    noidung: `Mã sản phẩm "${maCuoi}" đã tồn tại. Vui lòng nhập mã khác (ví dụ: ${DuLieuUngDung.layMaSanPhamTiepTheo(dsSanPham)}).`
                });
                return;
            }

            if (laThemMoi) {
                const maMoiId = dsSanPham.some(p => p && p.id === maCuoi)
                    ? "sp-" + Date.now().toString(36)
                    : maCuoi;
                const banGhiMoi = {
                    id: maMoiId,
                    ma: maCuoi,
                    ten: ten,
                    danhmuc: danhmuc,
                    dotuoi: dotuoi,
                    phanloai: phanloai,
                    vanchuyen: vanchuyen,
                    mienphiship: mienphiship,
                    danhgia: 5.0,
                    gia: gia,
                    giagoc: giagoc,
                    giamgia: giamgia,
                    nhanthongso: nhanthongso,
                    nhangiamgia: nhangiamgia,
                    quatang: quatang,
                    loaihinhve: loaihinhve,
                    maunen: mauMinhHoa.maunen,
                    maunhan: mauMinhHoa.maunhan,
                    mota: mota,
                    hinhanh: hinhSanPhamTam || ""
                };
                if (!banGhiMoi.hinhanh) {
                    banGhiMoi.hinhanh = DuLieuUngDung.taoHinhMinhHoaSanPham(banGhiMoi);
                }
                dsSanPham.unshift(banGhiMoi);
            } else {
                const viTri = dsSanPham.findIndex(p => p.id === maSuaId);
                if (viTri === -1) {
                    GiaoDien.loi({
                        tieude: "Không tìm thấy sản phẩm",
                        noidung: "Sản phẩm này không còn tồn tại trong hệ thống."
                    });
                    return;
                }
                const truocDo = dsSanPham[viTri];
                const cungDanhMuc = truocDo.danhmuc === danhmuc;
                const banGhiCapNhat = {
                    id: maSuaId,
                    ma: maCuoi,
                    ten: ten,
                    danhmuc: danhmuc,
                    dotuoi: dotuoi,
                    phanloai: phanloai,
                    vanchuyen: vanchuyen,
                    mienphiship: mienphiship,
                    danhgia: truocDo.danhgia || 5.0,
                    gia: gia,
                    giagoc: giagoc,
                    giamgia: giamgia,
                    nhanthongso: nhanthongso,
                    nhangiamgia: nhangiamgia,
                    quatang: quatang,
                    loaihinhve: loaihinhve,
                    maunen: cungDanhMuc && truocDo.maunen ? truocDo.maunen : mauMinhHoa.maunen,
                    maunhan: cungDanhMuc && truocDo.maunhan ? truocDo.maunhan : mauMinhHoa.maunhan,
                    mota: mota,
                    hinhanh: hinhSanPhamTam || ""
                };
                if (!banGhiCapNhat.hinhanh) {
                    banGhiCapNhat.hinhanh = DuLieuUngDung.taoHinhMinhHoaSanPham(banGhiCapNhat);
                }
                dsSanPham[viTri] = banGhiCapNhat;
            }

            if (!DuLieuUngDung.luuSanPham(dsSanPham)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu sản phẩm",
                    noidung: "Bộ nhớ trình duyệt đã đầy hoặc bị chặn. Vui lòng thử ảnh nhỏ hơn."
                });
                return;
            }

            const nhanAnh = laAnhTaiLenTuyChinh(hinhSanPhamTam) ? "Ảnh tùy chỉnh đã tải lên" : "Ảnh minh họa mặc định";
            hinhSanPhamTam = "";
            hienThiBangSanPham();
            hienThiBaoCao();
            hopSanPham.classList.add("hidden");

            GiaoDien.thanhCong({
                tieude: laThemMoi ? "Đã thêm sản phẩm mới" : "Đã cập nhật sản phẩm",
                noidung: "Thông tin sản phẩm đã được lưu và đồng bộ trực tiếp sang trang Khách Hàng.",
                chitiet: [
                    ["Mã sản phẩm", maCuoi],
                    ["Tên sản phẩm", ten],
                    ["Danh mục", `${danhmuc} · ${dotuoi}`],
                    ["Giá bán", giamgia > 0 ? `${dinhDangTienDanhMuc(gia)} (Giảm ${giamgia}%)` : dinhDangTienDanhMuc(gia)],
                    ["Hình ảnh", nhanAnh]
                ]
            });
        });
    }

    /* Báo cáo, tìm kiếm và điều hướng nhanh */
    const chonKyBaoCao = document.getElementById("report-period");
    const nutLamMoiHeader = document.getElementById("btn-header-refresh");
    const nutXuatCsvBaoCao = document.getElementById("btn-report-export");
    const nutInBaoCao = document.getElementById("btn-report-print");

    async function lamMoiKhongGianChuCoSo() {
        if (typeof DuLieuUngDung.dongBoTuMayChu === "function" && DuLieuUngDung.laMoiTruongHttp) {
            await DuLieuUngDung.dongBoTuMayChu();
        } else if (typeof DuLieuUngDung.lamMoiDuLieu === "function") {
            DuLieuUngDung.lamMoiDuLieu();
        }
        danhSachNhanVien = DuLieuUngDung.taiNhanVien();
        hienThiBangNhanVien();
        hienThiBangDichVu();
        hienThiBangSanPham();
        hienThiThongTinCoSo();
        hienThiBaoCao();
    }

    if (chonKyBaoCao) {
        chonKyBaoCao.addEventListener("change", hienThiBaoCao);
    }
    if (nutLamMoiHeader) {
        nutLamMoiHeader.addEventListener("click", lamMoiKhongGianChuCoSo);
    }
    if (nutXuatCsvBaoCao) {
        nutXuatCsvBaoCao.addEventListener("click", xuatBaoCaoCsv);
    }
    if (nutInBaoCao) {
        nutInBaoCao.addEventListener("click", function () {
            window.print();
        });
    }

    const capLocBang = [
        ["staff-table-search", hienThiBangNhanVien],
        ["service-table-search", hienThiBangDichVu],
        ["product-table-search", hienThiBangSanPham]
    ];
    capLocBang.forEach(([idOInput, hamHienThi]) => {
        const el = document.getElementById(idOInput);
        if (el) {
            el.addEventListener("input", triHoanChuCoSo(hamHienThi, 120));
        }
    });

    const oTimKiemToanTrang = document.getElementById("owner-global-search");
    const formTimKiemToanTrang = document.getElementById("owner-global-search-form");
    if (oTimKiemToanTrang) {
        oTimKiemToanTrang.addEventListener("input", triHoanChuCoSo(function () {
            const giaTri = oTimKiemToanTrang.value || "";
            capLocBang.forEach(([idOInput]) => {
                const el = document.getElementById(idOInput);
                if (el) el.value = giaTri;
            });
            hienThiBangNhanVien();
            hienThiBangDichVu();
            hienThiBangSanPham();
        }, 140));
    }
    if (formTimKiemToanTrang) {
        formTimKiemToanTrang.addEventListener("submit", function (e) {
            e.preventDefault();
            const q = oTimKiemToanTrang ? oTimKiemToanTrang.value.trim() : "";
            moChiTietKpiBaoCao(khoaKpiDangXem || "orders");
            const oTimModal = document.getElementById("report-detail-search");
            if (oTimModal && q) {
                oTimModal.value = q;
                hienThiNoiDungChiTietKpi();
            }
        });
    }

    const cacMucSidebar = document.querySelectorAll(".owner-sidebar [data-scroll-target]");
    const cacMucCuonChuCoSo = ["baocao", "nhan-su", "dich-vu", "san-pham", "thong-tin"];
    let khoaScrollSpyChuCoSoDen = 0;

    function capNhatSidebarChuCoSoActive(idMuc) {
        if (!idMuc) return;
        cacMucSidebar.forEach(muc => {
            muc.classList.toggle("active", muc.getAttribute("data-scroll-target") === idMuc);
        });
    }

    function dongBoSidebarChuCoSoTheoCuon() {
        if (Date.now() < khoaScrollSpyChuCoSoDen) return;
        if (window.scrollY < 32) {
            capNhatSidebarChuCoSoActive("baocao");
            return;
        }
        const vh = window.innerHeight || document.documentElement.clientHeight || 768;
        const headerBottom = 72;
        if ((vh + window.scrollY) >= (document.documentElement.scrollHeight - 24)) {
            const mucCuoi = document.getElementById("thong-tin");
            if (mucCuoi && mucCuoi.getBoundingClientRect().top < vh - 80) {
                capNhatSidebarChuCoSoActive("thong-tin");
                return;
            }
        }
        let mucTotNhat = "baocao";
        let maxVisible = -1;
        cacMucCuonChuCoSo.forEach(idMuc => {
            const el = document.getElementById(idMuc);
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const vis = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, headerBottom));
            if (vis > maxVisible) {
                maxVisible = vis;
                mucTotNhat = idMuc;
            }
        });
        capNhatSidebarChuCoSoActive(mucTotNhat);
    }

    let choFrameCuonCCS = false;
    window.addEventListener("scroll", function () {
        if (choFrameCuonCCS) return;
        choFrameCuonCCS = true;
        window.requestAnimationFrame(function () {
            choFrameCuonCCS = false;
            dongBoSidebarChuCoSoTheoCuon();
        });
    }, { passive: true });

    document.querySelectorAll("[data-scroll-target]").forEach(nut => {
        nut.addEventListener("click", function (e) {
            const idDich = nut.getAttribute("data-scroll-target");
            const mucDich = idDich ? document.getElementById(idDich) : null;
            if (!mucDich) return;
            e.preventDefault();
            capNhatSidebarChuCoSoActive(idDich);
            khoaScrollSpyChuCoSoDen = Date.now() + 700;
            mucDich.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    document.querySelectorAll("[data-open-kpi]").forEach(nut => {
        nut.addEventListener("click", function () {
            const khoaKpi = nut.getAttribute("data-open-kpi") || "orders";
            moChiTietKpiBaoCao(khoaKpi);
        });
    });

    [
        ["btn-hero-add-staff", "btn-open-staff-modal"],
        ["btn-hero-add-service", "btn-open-service-modal"],
        ["btn-hero-add-product", "btn-open-product-modal"]
    ].forEach(([idKichHoat, idNutDich]) => {
        const nutKichHoat = document.getElementById(idKichHoat);
        if (nutKichHoat) {
            nutKichHoat.addEventListener("click", function () {
                const nutDich = document.getElementById(idNutDich);
                if (nutDich) nutDich.click();
            });
        }
    });

    hienThiBaoCao();
    dongBoSidebarChuCoSoTheoCuon();

    const hopChiTietBaoCao = document.getElementById("report-detail-modal");
    const nutDongChiTietBaoCao = document.getElementById("btn-close-report-detail");
    const nutDongChiTietBaoCaoTren = document.getElementById("btn-close-report-detail-top");
    const oTimChiTietBaoCao = document.getElementById("report-detail-search");

    function dongHopChiTietBaoCao() {
        if (hopChiTietBaoCao) {
            hopChiTietBaoCao.classList.add("hidden");
        }
    }

    if (nutDongChiTietBaoCao) {
        nutDongChiTietBaoCao.addEventListener("click", dongHopChiTietBaoCao);
    }
    if (nutDongChiTietBaoCaoTren) {
        nutDongChiTietBaoCaoTren.addEventListener("click", dongHopChiTietBaoCao);
    }
    if (hopChiTietBaoCao) {
        hopChiTietBaoCao.addEventListener("click", function (e) {
            if (e.target === hopChiTietBaoCao) {
                dongHopChiTietBaoCao();
            }
        });
    }
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (document.querySelector(".app-modal-overlay")) return;
        const danhSachHop = ["customer-admin-modal", "booking-admin-modal", "order-admin-modal", "shift-admin-modal", "service-modal", "product-modal", "staff-modal"];
        for (let i = 0; i < danhSachHop.length; i++) {
            const el = document.getElementById(danhSachHop[i]);
            if (el && !el.classList.contains("hidden")) {
                el.classList.add("hidden");
                return;
            }
        }
        if (hopChiTietBaoCao && !hopChiTietBaoCao.classList.contains("hidden")) {
            dongHopChiTietBaoCao();
        }
    });

    document.querySelectorAll("#report-detail-tabs .report-detail-tab").forEach(tabBtn => {
        tabBtn.addEventListener("click", function () {
            khoaKpiDangXem = tabBtn.getAttribute("data-kpi") || "customers";
            hienThiNoiDungChiTietKpi();
        });
    });

    if (oTimChiTietBaoCao) {
        oTimChiTietBaoCao.addEventListener("input", triHoanChuCoSo(hienThiNoiDungChiTietKpi, 120));
    }

    /* Chỉnh sửa khách hàng */
    const hopSuaKhach = document.getElementById("customer-admin-modal");
    const nutDongSuaKhach = document.getElementById("btn-close-customer-admin-modal");
    const bieuMauSuaKhach = document.getElementById("customer-admin-modal-form");

    if (nutDongSuaKhach) {
        nutDongSuaKhach.addEventListener("click", function () {
            if (hopSuaKhach) hopSuaKhach.classList.add("hidden");
        });
    }

    if (bieuMauSuaKhach) {
        bieuMauSuaKhach.addEventListener("submit", function (e) {
            e.preventDefault();
            const emailGoc = document.getElementById("customer-edit-orig-email").value.trim().toLowerCase();
            const laHoSoCu = document.getElementById("customer-edit-is-legacy").value === "1";
            const hoten = document.getElementById("modal-customer-fullname").value.trim();
            const emailMoi = document.getElementById("modal-customer-email").value.trim();
            const emailMoiThuong = emailMoi.toLowerCase();
            const matkhau = document.getElementById("modal-customer-password").value;
            const sodienthoai = document.getElementById("modal-customer-phone").value.trim();
            const ngaysinh = document.getElementById("modal-customer-dob").value;
            const diachi = document.getElementById("modal-customer-address").value.trim();

            const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
            const biTrung = dsNguoiDung.some(u =>
                u && u.email &&
                u.email.trim().toLowerCase() === emailMoiThuong &&
                u.email.trim().toLowerCase() !== emailGoc
            );
            if (biTrung) {
                GiaoDien.loi({
                    tieude: "Tài khoản đã tồn tại",
                    noidung: `Tài khoản "${emailMoi}" đang được sử dụng bởi người dùng khác.`
                });
                return;
            }

            if (laHoSoCu) {
                dsNguoiDung.push({
                    hoten: hoten,
                    email: emailMoi,
                    matkhau: matkhau,
                    vaitro: "khachhang",
                    sodienthoai: sodienthoai,
                    ngaysinh: ngaysinh,
                    diachi: diachi,
                    anhdaidien: ""
                });
            } else {
                const viTri = dsNguoiDung.findIndex(u => u && u.vaitro === "khachhang" && (u.email || "").trim().toLowerCase() === emailGoc);
                if (viTri === -1) {
                    GiaoDien.loi({
                        tieude: "Không tìm thấy khách hàng",
                        noidung: "Tài khoản khách hàng này không còn tồn tại."
                    });
                    return;
                }
                dsNguoiDung[viTri] = Object.assign({}, dsNguoiDung[viTri], {
                    hoten: hoten,
                    email: emailMoi,
                    matkhau: matkhau,
                    sodienthoai: sodienthoai,
                    ngaysinh: ngaysinh,
                    diachi: diachi
                });
            }

            if (!DuLieuUngDung.luuNguoiDung(dsNguoiDung)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu dữ liệu",
                    noidung: "Bộ nhớ trình duyệt đã đầy hoặc bị chặn."
                });
                return;
            }

            if (emailGoc && emailMoiThuong !== emailGoc) {
                const dsDangKy = DuLieuUngDung.taiDangKyDichVu();
                let daSuaDK = false;
                dsDangKy.forEach(bk => {
                    if (bk && (bk.emailkhachhang || "").trim().toLowerCase() === emailGoc) {
                        bk.emailkhachhang = emailMoi;
                        daSuaDK = true;
                    }
                });
                if (daSuaDK) DuLieuUngDung.luuDangKyDichVu(dsDangKy);

                const dsDonHang = DuLieuUngDung.taiDonHang();
                let daSuaDon = false;
                dsDonHang.forEach(ord => {
                    if (ord && (ord.emailkhachhang || "").trim().toLowerCase() === emailGoc) {
                        ord.emailkhachhang = emailMoi;
                        daSuaDon = true;
                    }
                });
                if (daSuaDon) DuLieuUngDung.luuDonHang(dsDonHang);

                const gioCu = DuLieuUngDung.taiGioHang(emailGoc);
                if (gioCu.length > 0) {
                    DuLieuUngDung.luuGioHang(emailMoiThuong, gioCu);
                    DuLieuUngDung.luuGioHang(emailGoc, []);
                }
            }

            try {
                const hoSoCu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG));
                if (laHoSoCu || (hoSoCu && (hoSoCu.email || "").trim().toLowerCase() === emailGoc)) {
                    localStorage.setItem(KHOA_HOSO_KHACHHANG, JSON.stringify(Object.assign({}, hoSoCu || {}, {
                        email: emailMoi,
                        hoten: hoten,
                        sodienthoai: sodienthoai,
                        ngaysinh: ngaysinh,
                        diachi: diachi
                    })));
                }
            } catch (loi) { /* bo qua */ }

            hopSuaKhach.classList.add("hidden");
            hienThiBaoCao();
            GiaoDien.thanhCong({
                tieude: "Đã cập nhật khách hàng",
                noidung: "Thông tin tài khoản và hồ sơ khách hàng đã được lưu lại.",
                chitiet: [
                    ["Họ và tên", hoten],
                    ["Tài khoản", emailMoi],
                    ["Mật khẩu", matkhau],
                    ["Số điện thoại", sodienthoai || "Chưa cập nhật"]
                ]
            });
        });
    }

    /* Chỉnh sửa đăng ký dịch vụ */
    const hopSuaDangKy = document.getElementById("booking-admin-modal");
    const nutDongSuaDangKy = document.getElementById("btn-close-booking-admin-modal");
    const bieuMauSuaDangKy = document.getElementById("booking-admin-modal-form");

    if (nutDongSuaDangKy) {
        nutDongSuaDangKy.addEventListener("click", function () {
            if (hopSuaDangKy) hopSuaDangKy.classList.add("hidden");
        });
    }

    if (bieuMauSuaDangKy) {
        bieuMauSuaDangKy.addEventListener("submit", function (e) {
            e.preventDefault();
            const chiSoThuc = parseInt(document.getElementById("booking-edit-real-index").value, 10);
            const oChonDV = document.getElementById("modal-booking-service");
            const maDichVuChon = oChonDV ? oChonDV.value : "";
            const tenDichVuChon = oChonDV && oChonDV.selectedIndex >= 0
                ? oChonDV.options[oChonDV.selectedIndex].textContent
                : "";
            const ngayISO = document.getElementById("modal-booking-date").value;
            const tenKhach = document.getElementById("modal-booking-customer-name").value.trim();
            const emailKhach = document.getElementById("modal-booking-customer-email").value.trim();
            const sdtKhach = document.getElementById("modal-booking-customer-phone").value.trim();

            const dsDangKy = DuLieuUngDung.taiDangKyDichVu();
            if (isNaN(chiSoThuc) || chiSoThuc < 0 || chiSoThuc >= dsDangKy.length) {
                GiaoDien.loi({
                    tieude: "Không tìm thấy lượt đăng ký",
                    noidung: "Bản ghi này không còn tồn tại trong hệ thống."
                });
                return;
            }

            const ngayObj = DuLieuUngDung.phanTichNgayISO(ngayISO) || new Date();
            ngayObj.setHours(12, 0, 0, 0);

            dsDangKy[chiSoThuc] = Object.assign({}, dsDangKy[chiSoThuc], {
                madichvu: maDichVuChon || dsDangKy[chiSoThuc].madichvu || "",
                ten: tenDichVuChon || dsDangKy[chiSoThuc].ten || "",
                ngay: DuLieuUngDung.dinhDangNgay(ngayISO),
                thoigiandat: ngayObj.toISOString(),
                tenkhachhang: tenKhach,
                emailkhachhang: emailKhach,
                sdtkhachhang: sdtKhach
            });

            if (!DuLieuUngDung.luuDangKyDichVu(dsDangKy)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu dữ liệu",
                    noidung: "Không thể cập nhật lượt đăng ký dịch vụ vào cơ sở dữ liệu."
                });
                return;
            }
            hopSuaDangKy.classList.add("hidden");
            hienThiBaoCao();

            GiaoDien.thanhCong({
                tieude: "Đã cập nhật lượt đăng ký",
                noidung: "Thông tin đăng ký dịch vụ đã được cập nhật.",
                chitiet: [
                    ["Dịch vụ", tenDichVuChon],
                    ["Ngày đăng ký", DuLieuUngDung.dinhDangNgay(ngayISO)],
                    ["Khách hàng", tenKhach]
                ]
            });
        });
    }

    /* Chỉnh sửa đơn hàng sản phẩm */
    const hopSuaDonHang = document.getElementById("order-admin-modal");
    const nutDongSuaDonHang = document.getElementById("btn-close-order-admin-modal");
    const bieuMauSuaDonHang = document.getElementById("order-admin-modal-form");

    if (nutDongSuaDonHang) {
        nutDongSuaDonHang.addEventListener("click", function () {
            if (hopSuaDonHang) hopSuaDonHang.classList.add("hidden");
        });
    }

    if (bieuMauSuaDonHang) {
        bieuMauSuaDonHang.addEventListener("submit", function (e) {
            e.preventDefault();
            const chiSoThuc = parseInt(document.getElementById("order-edit-real-index").value, 10);
            const giaTriSelect = document.getElementById("modal-order-status").value || "pending";
            const anhXaTrangThai = {
                pending: "choxacnhan",
                confirmed: "daxacnhan",
                recalled: "dathuhoi"
            };
            const trangThaiMoi = anhXaTrangThai[giaTriSelect] || "choxacnhan";
            const ngayISO = document.getElementById("modal-order-date").value;
            const tenKhach = document.getElementById("modal-order-customer-name").value.trim();
            const sdtKhach = document.getElementById("modal-order-customer-phone").value.trim();
            const emailKhach = document.getElementById("modal-order-customer-email").value.trim();
            const diaChiGiao = document.getElementById("modal-order-customer-address").value.trim();
            const loiNhanThuHoi = document.getElementById("modal-order-recall-message").value.trim();

            const dsDonHang = DuLieuUngDung.taiDonHang();
            if (isNaN(chiSoThuc) || chiSoThuc < 0 || chiSoThuc >= dsDonHang.length) {
                GiaoDien.loi({
                    tieude: "Không tìm thấy đơn hàng",
                    noidung: "Đơn hàng này không còn tồn tại trong hệ thống."
                });
                return;
            }

            const truocDo = dsDonHang[chiSoThuc];
            const ngayObj = DuLieuUngDung.phanTichNgayISO(ngayISO) || new Date();
            ngayObj.setHours(12, 0, 0, 0);
            const thoiDiemISO = new Date().toISOString();

            const donMoi = Object.assign({}, truocDo, {
                ngay: DuLieuUngDung.dinhDangNgay(ngayISO),
                thoigiandat: ngayObj.toISOString(),
                tenkhachhang: tenKhach,
                sdtkhachhang: sdtKhach,
                emailkhachhang: emailKhach,
                diachigiao: diaChiGiao,
                trangthai: trangThaiMoi
            });

            if (trangThaiMoi === "choxacnhan") {
                donMoi.nguoixacnhan = "";
                donMoi.emailxacnhan = "";
                donMoi.sdtxacnhan = "";
                donMoi.thoigianxacnhan = "";
                donMoi.nguoithuhoi = "";
                donMoi.emailthuhoi = "";
                donMoi.sdtthuhoi = "";
                donMoi.thoigianthuhoi = "";
                donMoi.loinhanthuhoi = "";
                donMoi.khachdaxemthuhoi = false;
            } else if (trangThaiMoi === "daxacnhan") {
                donMoi.nguoixacnhan = truocDo.nguoixacnhan || tenChuCoSo;
                donMoi.thoigianxacnhan = truocDo.thoigianxacnhan || thoiDiemISO;
                donMoi.nguoithuhoi = "";
                donMoi.emailthuhoi = "";
                donMoi.sdtthuhoi = "";
                donMoi.thoigianthuhoi = "";
                donMoi.loinhanthuhoi = "";
                donMoi.khachdaxemthuhoi = false;
            } else if (trangThaiMoi === "dathuhoi") {
                donMoi.nguoithuhoi = truocDo.nguoithuhoi || tenChuCoSo;
                donMoi.thoigianthuhoi = truocDo.thoigianthuhoi || thoiDiemISO;
                donMoi.loinhanthuhoi = loiNhanThuHoi || truocDo.loinhanthuhoi || "Thu hồi bởi Chủ cơ sở";
                if (truocDo.trangthai !== "dathuhoi") {
                    donMoi.khachdaxemthuhoi = false;
                }
            }

            dsDonHang[chiSoThuc] = donMoi;
            if (!DuLieuUngDung.luuDonHang(dsDonHang)) {
                GiaoDien.loi({
                    tieude: "Không thể lưu đơn hàng",
                    noidung: "Bộ nhớ trình duyệt đã đầy hoặc bị chặn."
                });
                return;
            }

            hopSuaDonHang.classList.add("hidden");
            hienThiBaoCao();

            const nhanTrangThai = {
                choxacnhan: "Chờ xác nhận",
                daxacnhan: "Đã xác nhận",
                dathuhoi: "Đã thu hồi"
            };
            GiaoDien.thanhCong({
                tieude: "Đã cập nhật đơn hàng",
                noidung: "Thông tin đơn hàng sản phẩm đã được cập nhật và đồng bộ.",
                chitiet: [
                    ["Mã đơn hàng", donMoi.madon || "—"],
                    ["Trạng thái", nhanTrangThai[trangThaiMoi] || trangThaiMoi],
                    ["Người nhận", `${tenKhach} (${sdtKhach || "Chưa có SĐT"})`],
                    ["Tổng tiền", dinhDangTienDanhMuc(donMoi.tongtien)]
                ]
            });
        });
    }

    /* Chỉnh sửa ca trực */
    const hopSuaCaTruc = document.getElementById("shift-admin-modal");
    const nutDongSuaCaTruc = document.getElementById("btn-close-shift-admin-modal");
    const bieuMauSuaCaTruc = document.getElementById("shift-admin-modal-form");

    if (nutDongSuaCaTruc) {
        nutDongSuaCaTruc.addEventListener("click", function () {
            if (hopSuaCaTruc) hopSuaCaTruc.classList.add("hidden");
        });
    }

    if (bieuMauSuaCaTruc) {
        bieuMauSuaCaTruc.addEventListener("submit", function (e) {
            e.preventDefault();
            const chiSoThuc = parseInt(document.getElementById("shift-edit-real-index").value, 10);
            const giaTriNVChon = document.getElementById("modal-shift-staff").value;
            const ngayMoi = document.getElementById("modal-shift-date").value;
            const maCaMoi = document.getElementById("modal-shift-key").value;

            const dsCaTruc = DuLieuUngDung.taiCaTruc();
            if (isNaN(chiSoThuc) || chiSoThuc < 0 || chiSoThuc >= dsCaTruc.length) {
                GiaoDien.loi({
                    tieude: "Không tìm thấy ca trực",
                    noidung: "Ca trực này không còn tồn tại trong hệ thống."
                });
                return;
            }

            const caTruoc = dsCaTruc[chiSoThuc];
            let tenNhanVienMoi = caTruoc.nhanvien;
            let emailMoi = caTruoc.emailnhanvien || "";
            let sdtMoi = caTruoc.sdtnhanvien || "";

            if (giaTriNVChon && giaTriNVChon.indexOf("idx:") === 0) {
                const chiSoNV = parseInt(giaTriNVChon.slice(4), 10);
                if (danhSachNhanVien[chiSoNV]) {
                    tenNhanVienMoi = danhSachNhanVien[chiSoNV].hoten || "";
                    emailMoi = danhSachNhanVien[chiSoNV].email || "";
                    sdtMoi = danhSachNhanVien[chiSoNV].sodienthoai || "";
                }
            }

            const emailThuong = emailMoi.trim().toLowerCase();
            const biTrung = dsCaTruc.some((s, idx) => {
                if (idx === chiSoThuc || !s) return false;
                if (s.ngay !== ngayMoi || s.maca !== maCaMoi) return false;
                const emailCa = (s.emailnhanvien || "").trim().toLowerCase();
                if (emailThuong && emailCa) return emailThuong === emailCa;
                return (s.nhanvien || "").trim().toLowerCase() === tenNhanVienMoi.trim().toLowerCase();
            });
            if (biTrung) {
                GiaoDien.canhBao({
                    tieude: "Trùng ca trực",
                    noidung: `Nhân viên "${tenNhanVienMoi}" đã có ${DuLieuUngDung.nhanCaTruc(maCaMoi)} vào ngày ${DuLieuUngDung.dinhDangNgay(ngayMoi)}.`
                });
                return;
            }

            const ngayObj = DuLieuUngDung.phanTichNgayISO(ngayMoi);
            const thuHai = ngayObj ? DuLieuUngDung.layThuHai(ngayObj) : null;
            const chiSoThu = ngayObj ? (ngayObj.getDay() + 6) % 7 : 0;

            dsCaTruc[chiSoThuc] = Object.assign({}, caTruoc, {
                ngay: ngayMoi,
                tuandautuan: thuHai ? DuLieuUngDung.chuyenNgayISO(thuHai) : (caTruoc.tuandautuan || ""),
                thu: ngayObj ? DuLieuUngDung.TEN_THU[chiSoThu] : (caTruoc.thu || ""),
                maca: maCaMoi,
                giotruc: DuLieuUngDung.nhanCaTruc(maCaMoi),
                nhanvien: tenNhanVienMoi,
                emailnhanvien: emailMoi,
                sdtnhanvien: sdtMoi
            });

            DuLieuUngDung.luuCaTruc(dsCaTruc);
            hopSuaCaTruc.classList.add("hidden");
            hienThiBangNhanVien();
            hienThiBaoCao();

            GiaoDien.thanhCong({
                tieude: "Đã cập nhật ca trực",
                noidung: "Lịch ca trực đã được cập nhật và đồng bộ với trang Nhân Viên.",
                chitiet: [
                    ["Nhân viên", tenNhanVienMoi],
                    ["Ngày trực", `${DuLieuUngDung.dinhDangNgay(ngayMoi)} (${dsCaTruc[chiSoThuc].thu})`],
                    ["Ca trực", DuLieuUngDung.nhanCaTruc(maCaMoi)]
                ]
            });
        });
    }

    [hopSuaKhach, hopSuaDangKy, hopSuaDonHang, hopSuaCaTruc].forEach(hop => {
        if (!hop) return;
        hop.addEventListener("click", function (e) {
            if (e.target === hop) {
                hop.classList.add("hidden");
            }
        });
    });

    window.addEventListener("storage", function (e) {
        if (e.key === DuLieuUngDung.KHOA_DICHVU) {
            hienThiBangDichVu();
            hienThiBaoCao();
        }
        if (e.key === DuLieuUngDung.KHOA_SANPHAM) {
            hienThiBangSanPham();
            hienThiBaoCao();
        }
        if (
            e.key === DuLieuUngDung.KHOA_NGUOIDUNG ||
            e.key === DuLieuUngDung.KHOA_NHANVIEN ||
            e.key === DuLieuUngDung.KHOA_CATRUC ||
            e.key === DuLieuUngDung.KHOA_DANGKYDICHVU ||
            e.key === DuLieuUngDung.KHOA_DONHANG ||
            e.key === KHOA_HOSO_KHACHHANG
        ) {
            if (e.key === DuLieuUngDung.KHOA_NHANVIEN) {
                danhSachNhanVien = DuLieuUngDung.taiNhanVien();
            }
            hienThiBangNhanVien();
            hienThiBaoCao();
        }
    });

    window.addEventListener("mevabe:csdl-dong-bo", function (e) {
        if (!e || !e.detail || !e.detail.ok) return;
        danhSachNhanVien = DuLieuUngDung.taiNhanVien();
        hienThiBangNhanVien();
        hienThiBangDichVu();
        hienThiBangSanPham();
        hienThiThongTinCoSo();
        hienThiBaoCao();
    });
});
