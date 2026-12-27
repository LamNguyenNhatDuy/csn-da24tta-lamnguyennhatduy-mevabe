(function (global) {
    'use strict';

    const KHOA_CATRUC = 'mevabe_catruc';
    const KHOA_DICHVU = 'mevabe_dichvu';
    const KHOA_SANPHAM = 'mevabe_sanpham';
    const KHOA_GIOHANG = 'mevabe_giohang';
    const KHOA_DONHANG = 'mevabe_donhang';
    const KHOA_NHANVIEN = 'mevabe_nhanvien';
    const KHOA_DANGKYDICHVU = 'mevabe_dangkydichvu';
    const KHOA_NGUOIDUNGHIENTAI = 'mevabe_nguoidunghientai';
    const KHOA_NGUOIDUNG = 'mevabe_nguoidung';
    const KHOA_THONGTINCOSO = 'mevabe_thongtincoso';
    const KHOA_MAUUDAI = 'mevabe_mauudai';

    const duongDanScriptHienTai = (document.currentScript && document.currentScript.src) || '';
    const DUONG_DAN_SRC = duongDanScriptHienTai
        ? duongDanScriptHienTai.replace(/\/js\/app-data\.js(?:\?.*)?$/i, '/')
        : '../../';
    const LA_MOI_TRUONG_HTTP = typeof window !== 'undefined' &&
        window.location &&
        /^https?:$/i.test(window.location.protocol);
    const DUONG_DAN_API = duongDanScriptHienTai
        ? duongDanScriptHienTai.replace(/\/js\/app-data\.js(?:\?.*)?$/i, '/api/')
        : '/mevabe/src/api/';

    const THONG_TIN_CO_SO_MAC_DINH = {
        id: 1,
        ten: 'Trung tâm Chăm sóc Mẹ & Bé - Chi nhánh Trà Vinh',
        diachi: 'Đường D5, Hòa Thuận, Trà Vinh',
        duongdaynong: '0326483623',
        giolamviec: '08:00 - 20:00 (Thứ 2 - CN)',
        chucoso: 'Chủ Cơ Sở',
        taikhoan: 'admin',
        trangthai: 'Đang hoạt động',
        nganHang: 'Agribank',
        chuTaiKhoan: 'LAM NGUYEN NHAT DUY',
        soTaiKhoan: '7404205175793',
        duongDanQR: 'assets/payment/vietqr-agribank.png'
    };

    const MA_UU_DAI_MAC_DINH = {
        MEVABE20K: { ma: 'MEVABE20K', mota: 'Giảm 20.000đ đơn từ 150.000đ', kieu: 'flat', giatri: 20000, toida: 20000, toitieu: 150000 },
        SIEUHOI50K: { ma: 'SIEUHOI50K', mota: 'Giảm 50.000đ đơn từ 450.000đ', kieu: 'flat', giatri: 50000, toida: 50000, toitieu: 450000 },
        CHAMSOC10: { ma: 'CHAMSOC10', mota: 'Giảm 10% (tối đa 80.000đ)', kieu: 'percent', giatri: 10, toida: 80000, toitieu: 100000 }
    };

    let dangKhoiTaoNoiBo = false;
    let dangDongBoTuMayChu = false;
    let daKetNoiMySQL = false;
    let hangDoiGhi = Promise.resolve();
    let sanSangCSDL = Promise.resolve(false);

    function anThongBaoCheDoOffline() {
        if (typeof document === 'undefined') return;
        const cu = document.getElementById('mevabe-offline-notice');
        if (cu) cu.remove();
    }

    function hienThongBaoCheDoOffline(lyDo) {
        if (typeof document === 'undefined') return;
        try {
            if (sessionStorage.getItem('mevabe_an_canhbao_offline') === '1') return;
        } catch (loi) { /* bo qua */ }

        const ganHopThongBao = function () {
            if (!document.body || document.getElementById('mevabe-offline-notice')) return;
            const hop = document.createElement('div');
            hop.id = 'mevabe-offline-notice';
            hop.setAttribute('role', 'status');
            hop.style.cssText =
                'position:fixed;right:16px;bottom:16px;z-index:9999;max-width:390px;' +
                'background:#fff5f8;color:#7f1d45;border:1px solid #f9a8d4;border-radius:14px;' +
                'padding:10px 14px;box-shadow:0 10px 28px rgba(190,24,93,0.14);' +
                'font-family:system-ui,-apple-system,sans-serif;font-size:12.5px;line-height:1.45;' +
                'display:flex;align-items:flex-start;gap:10px;';

            const noiDung = document.createElement('div');
            noiDung.style.flex = '1';
            const tieuDe = document.createElement('div');
            tieuDe.style.fontWeight = '700';
            tieuDe.style.marginBottom = '2px';
            tieuDe.textContent = 'Chế độ ngoại tuyến (LocalStorage)';
            const moTa = document.createElement('div');
            moTa.textContent = lyDo || 'Mở qua http://localhost/mevabe/ cùng XAMPP để đồng bộ trực tiếp MySQL mevabe_db.';
            noiDung.appendChild(tieuDe);
            noiDung.appendChild(moTa);

            const nutDong = document.createElement('button');
            nutDong.type = 'button';
            nutDong.textContent = '×';
            nutDong.setAttribute('aria-label', 'Đóng thông báo');
            nutDong.style.cssText =
                'border:none;background:transparent;color:#9d174d;font-size:18px;line-height:1;' +
                'cursor:pointer;padding:0 2px;font-weight:700;';
            nutDong.addEventListener('click', function () {
                try { sessionStorage.setItem('mevabe_an_canhbao_offline', '1'); } catch (loi) { /* bo qua */ }
                hop.remove();
            });

            hop.appendChild(noiDung);
            hop.appendChild(nutDong);
            document.body.appendChild(hop);
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', ganHopThongBao, { once: true });
        } else {
            ganHopThongBao();
        }
    }

    function guiDuLieuMayChu(action, payload) {
        if (!LA_MOI_TRUONG_HTTP || dangKhoiTaoNoiBo || dangDongBoTuMayChu || typeof fetch !== 'function') {
            return Promise.resolve(false);
        }
        const noiDungGui = JSON.stringify(Object.assign({ action: action }, payload || {}));
        const duocKeepAlive = noiDungGui.length < 60000;

        hangDoiGhi = hangDoiGhi.then(function () {
            return fetch(DUONG_DAN_API + 'data.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
                body: noiDungGui,
                keepalive: duocKeepAlive
            }).then(function (phanHoi) {
                if (!phanHoi.ok) {
                    throw new Error('HTTP ' + phanHoi.status);
                }
                return phanHoi.json();
            }).then(function (ketQua) {
                if (ketQua && ketQua.ok) {
                    daKetNoiMySQL = true;
                    if (global.DuLieuUngDung) global.DuLieuUngDung.ketNoiMayChu = true;
                    anThongBaoCheDoOffline();
                    return ketQua;
                }
                console.warn('[MeVaBe API]', action, ketQua && ketQua.thongbao ? ketQua.thongbao : ketQua);
                return false;
            }).catch(function (loi) {
                console.warn('[MeVaBe API] Không thể ghi dữ liệu (' + action + '):', loi);
                return false;
            });
        });

        return hangDoiGhi;
    }

    function choGhiXong() {
        return hangDoiGhi;
    }

    function laAnhMinhHoaSvg(duongDan) {
        return typeof duongDan === 'string' && duongDan.indexOf('data:image/svg+xml') === 0;
    }

    const PHIEN_BAN_ANH_SANPHAM = '20261205_p2';

    function rutGonDuongDanAnh(duongDan) {
        const tho = String(duongDan || '').trim();
        if (!tho) return '';
        if (/^(?:data:|blob:)/i.test(tho)) return tho;
        const boQuery = tho.replace(/[?#].*$/, '');
        if (DUONG_DAN_SRC && boQuery.indexOf(DUONG_DAN_SRC) === 0) {
            return boQuery.slice(DUONG_DAN_SRC.length);
        }
        const khopAssetsNoiBo = boQuery.match(/(?:^|\/)(assets\/(?:products|services|banners)\/.+)$/i);
        if (khopAssetsNoiBo) return khopAssetsNoiBo[1];
        if (/^(?:https?:|file:)/i.test(tho)) return tho;
        const khopAssets = boQuery.match(/(?:^|\/)(assets\/.+)$/i);
        if (khopAssets) return khopAssets[1];
        return boQuery.replace(/^(?:\.\/src\/|(?:\.\.\/)+)/, '');
    }

    function chuanHoaDuongDanAnh(duongDan) {
        const tho = String(duongDan || '').trim();
        if (!tho) return '';
        if (/^(?:data:|blob:)/i.test(tho)) return tho;
        const sach = rutGonDuongDanAnh(tho);
        if (sach.indexOf('assets/products/') === 0) {
            return DUONG_DAN_SRC + sach + '?v=' + PHIEN_BAN_ANH_SANPHAM;
        }
        if (sach.indexOf('assets/') === 0) {
            return DUONG_DAN_SRC + sach;
        }
        if (/^(?:https?:|\/)/i.test(tho)) return tho;
        return tho;
    }

    const boNhoTam = Object.create(null);
    const khoaDuPhongBoNho = Object.create(null);

    function xoaBoNhoTam() {
        Object.keys(boNhoTam).forEach(function (k) {
            delete boNhoTam[k];
        });
        Object.keys(khoaDuPhongBoNho).forEach(function (k) {
            delete khoaDuPhongBoNho[k];
        });
    }

    function datBoNhoCucBo(khoa, giaTri) {
        boNhoTam[khoa] = giaTri;
        try {
            localStorage.setItem(khoa, JSON.stringify(giaTri));
            delete khoaDuPhongBoNho[khoa];
            return true;
        } catch (loi) {
            khoaDuPhongBoNho[khoa] = true;
            return false;
        }
    }

    function layBoNhoCucBo(khoa) {
        if (khoaDuPhongBoNho[khoa] && Object.prototype.hasOwnProperty.call(boNhoTam, khoa)) {
            return boNhoTam[khoa];
        }
        try {
            const tho = localStorage.getItem(khoa);
            if (tho === null) {
                return Object.prototype.hasOwnProperty.call(boNhoTam, khoa) ? boNhoTam[khoa] : null;
            }
            const daPhanTich = JSON.parse(tho);
            boNhoTam[khoa] = daPhanTich;
            return daPhanTich;
        } catch (loi) {
            return Object.prototype.hasOwnProperty.call(boNhoTam, khoa) ? boNhoTam[khoa] : null;
        }
    }

    if (typeof global.addEventListener === 'function') {
        global.addEventListener('storage', function (e) {
            if (e && e.key) {
                delete khoaDuPhongBoNho[e.key];
                delete boNhoTam[e.key];
            }
        });
    }

    function docMangCucBo(khoa) {
        const daPhanTich = layBoNhoCucBo(khoa);
        return Array.isArray(daPhanTich) ? daPhanTich : [];
    }

    function ghiMangCucBo(khoa, danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        return datBoNhoCucBo(khoa, sach);
    }

    const boNhoSvgUri = Object.create(null);

    function dongGoiSvgDataUri(mauNen, hinhDang) {
        const khoa = String(mauNen) + '|' + String(hinhDang);
        if (boNhoSvgUri[khoa]) return boNhoSvgUri[khoa];
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220">' +
            '<rect width="240" height="220" rx="18" fill="' + mauNen + '"/>' +
            hinhDang +
            '</svg>';
        const uri = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
        boNhoSvgUri[khoa] = uri;
        return uri;
    }

    const BIEU_THUC_MA_LOGIC = /^[A-Z0-9]{2,}(?:_[A-Z0-9]+)*_\d{2,}$/;

    function boDauTiengViet(chuoi) {
        return String(chuoi || '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function taoTienToChuCaiDau(vanBan, doDaiToiDa, macDinh) {
        const khongDau = boDauTiengViet(vanBan);
        const boNgoac = khongDau.replace(/\([^)]*\)/g, ' ').trim();
        const lamSach = (boNgoac || khongDau).replace(/[^A-Za-z0-9\s]/g, ' ').trim();
        if (!lamSach) return macDinh || 'DV';

        const cacTu = lamSach.split(/\s+/).filter(function (tu) {
            if (!tu) return false;
            if (/^\d+(g|kg|ml|l|mg|mcg|m)$/i.test(tu)) return false;
            return /[A-Za-z0-9]/.test(tu);
        });
        const nguon = cacTu.length > 0 ? cacTu : lamSach.split(/\s+/);
        let tienTo = nguon.map(function (tu) {
            return tu.charAt(0).toUpperCase();
        }).join('');
        if (doDaiToiDa && tienTo.length > doDaiToiDa) {
            tienTo = tienTo.slice(0, doDaiToiDa);
        }
        return tienTo || macDinh || 'DV';
    }

    function sinhMaTuanTu(tienTo, cacMaHienCo) {
        const tienToSach = String(tienTo || 'MA').replace(/[^A-Za-z0-9_]/g, '').toUpperCase() || 'MA';
        const bieuThuc = new RegExp('^' + tienToSach.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '_(\\d+)$', 'i');
        let sttLonNhat = 0;
        (Array.isArray(cacMaHienCo) ? cacMaHienCo : []).forEach(function (ma) {
            const khop = String(ma || '').trim().match(bieuThuc);
            if (khop) {
                const so = parseInt(khop[1], 10);
                if (so > sttLonNhat) sttLonNhat = so;
            }
        });
        return tienToSach + '_' + String(sttLonNhat + 1).padStart(2, '0');
    }

    function sinhMaDangKyDichVu(tenDichVu, cacDangKyHienCo) {
        const tienTo = taoTienToChuCaiDau(tenDichVu, 12, 'DV');
        const cacMa = (Array.isArray(cacDangKyHienCo) ? cacDangKyHienCo : []).map(function (dk) {
            return typeof dk === 'string' ? dk : (dk && dk.id ? dk.id : '');
        });
        return sinhMaTuanTu(tienTo, cacMa);
    }

    function sinhMaDonHang(danhSachSanPham, cacDonHangHienCo) {
        const danhSach = Array.isArray(danhSachSanPham) ? danhSachSanPham.filter(Boolean) : [];
        let tienTo = 'DH';
        if (danhSach.length === 1) {
            tienTo = taoTienToChuCaiDau(danhSach[0].ten || danhSach[0].ma || danhSach[0].id, 8, 'DH');
        } else if (danhSach.length === 2) {
            const p1 = taoTienToChuCaiDau(danhSach[0].ten || danhSach[0].ma || danhSach[0].id, 4, 'SP1');
            const p2 = taoTienToChuCaiDau(danhSach[1].ten || danhSach[1].ma || danhSach[1].id, 4, 'SP2');
            tienTo = p1 + '_' + p2;
        } else if (danhSach.length > 2) {
            const p1 = taoTienToChuCaiDau(danhSach[0].ten || danhSach[0].ma || danhSach[0].id, 4, 'SP');
            tienTo = p1 + '_CB' + danhSach.length;
        }
        const cacMa = (Array.isArray(cacDonHangHienCo) ? cacDonHangHienCo : []).map(function (dh) {
            return typeof dh === 'string' ? dh : (dh && dh.madon ? dh.madon : '');
        });
        return sinhMaTuanTu(tienTo, cacMa);
    }

    function chuyenTrangThaiTiengViet(trangThai) {
        if (trangThai === 'confirmed' || trangThai === 'daxacnhan') return 'daxacnhan';
        if (trangThai === 'recalled' || trangThai === 'dathuhoi') return 'dathuhoi';
        return 'choxacnhan';
    }

    function anhXaTruongCu(banGhi, danhSachCap) {
        if (!banGhi || typeof banGhi !== 'object') return banGhi;
        const ketQua = Object.assign({}, banGhi);
        danhSachCap.forEach(function (cap) {
            const cu = cap[0];
            const moi = cap[1];
            if (ketQua[moi] === undefined && banGhi[cu] !== undefined) {
                ketQua[moi] = banGhi[cu];
            }
        });
        return ketQua;
    }

    const ANH_XA_NGUOI_DUNG = [
        ['fullname', 'hoten'], ['password', 'matkhau'], ['role', 'vaitro'],
        ['phone', 'sodienthoai'], ['dob', 'ngaysinh'], ['address', 'diachi'],
        ['avatar', 'anhdaidien'], ['staffRole', 'chuyenmon'], ['area', 'khuvuc']
    ];
    const ANH_XA_NHAN_VIEN = [
        ['name', 'hoten'], ['fullname', 'hoten'], ['phone', 'sodienthoai'],
        ['role', 'chuyenmon'], ['staffRole', 'chuyenmon'], ['area', 'khuvuc'], ['avatar', 'anhdaidien']
    ];
    const ANH_XA_DICH_VU = [
        ['name', 'ten'], ['category', 'danhmuc'], ['target', 'doituong'], ['location', 'diadiem'],
        ['duration', 'thoiluong'], ['price', 'gia'], ['originalPrice', 'giagoc'], ['discount', 'giamgia'],
        ['rating', 'danhgia'], ['specBadge', 'nhanthongso'], ['saleTag', 'nhangiamgia'],
        ['artType', 'loaihinhve'], ['artBg', 'maunen'], ['artAccent', 'maunhan'],
        ['shortDesc', 'motangan'], ['desc', 'mota'], ['benefits', 'quyenloi'], ['image', 'hinhanh']
    ];
    const ANH_XA_SAN_PHAM = [
        ['code', 'ma'], ['name', 'ten'], ['category', 'danhmuc'], ['age', 'dotuoi'],
        ['type', 'phanloai'], ['shipping', 'vanchuyen'], ['freeship', 'mienphiship'],
        ['rating', 'danhgia'], ['price', 'gia'], ['originalPrice', 'giagoc'], ['discount', 'giamgia'],
        ['specBadge', 'nhanthongso'], ['saleTag', 'nhangiamgia'], ['gift', 'quatang'],
        ['artType', 'loaihinhve'], ['artBg', 'maunen'], ['artAccent', 'maunhan'],
        ['desc', 'mota'], ['image', 'hinhanh']
    ];
    const ANH_XA_CA_TRUC = [
        ['date', 'ngay'], ['weekStart', 'tuandautuan'], ['day', 'thu'], ['shiftKey', 'maca'],
        ['time', 'giotruc'], ['staff', 'nhanvien'], ['staffPhone', 'sdtnhanvien'],
        ['staffEmail', 'emailnhanvien'], ['createdAt', 'ngaytao']
    ];
    const ANH_XA_DANG_KY = [
        ['serviceId', 'madichvu'], ['name', 'ten'], ['date', 'ngay'], ['bookedAt', 'thoigiandat'],
        ['status', 'trangthai'], ['confirmedBy', 'nguoixacnhan'], ['confirmedByEmail', 'emailxacnhan'],
        ['confirmedByPhone', 'sdtxacnhan'], ['confirmedAt', 'thoigianxacnhan'],
        ['recalledBy', 'nguoithuhoi'], ['recalledByEmail', 'emailthuhoi'],
        ['recalledByPhone', 'sdtthuhoi'], ['recalledAt', 'thoigianthuhoi'],
        ['recallMessage', 'loinhanthuhoi'], ['recallSeenByCustomer', 'khachdaxemthuhoi'],
        ['customerEmail', 'emailkhachhang'], ['customerName', 'tenkhachhang'], ['customerPhone', 'sdtkhachhang']
    ];
    const ANH_XA_DON_HANG = [
        ['code', 'madon'], ['date', 'ngay'], ['orderedAt', 'thoigiandat'],
        ['customerEmail', 'emailkhachhang'], ['customerName', 'tenkhachhang'],
        ['customerPhone', 'sdtkhachhang'], ['customerAddress', 'diachigiao'],
        ['items', 'danhsachsanpham'], ['status', 'trangthai'],
        ['confirmedBy', 'nguoixacnhan'], ['confirmedByEmail', 'emailxacnhan'],
        ['confirmedByPhone', 'sdtxacnhan'], ['confirmedAt', 'thoigianxacnhan'],
        ['recalledBy', 'nguoithuhoi'], ['recalledByEmail', 'emailthuhoi'],
        ['recalledByPhone', 'sdtthuhoi'], ['recalledAt', 'thoigianthuhoi'],
        ['recallMessage', 'loinhanthuhoi'], ['recallSeenByCustomer', 'khachdaxemthuhoi'],
        ['totalAmount', 'tongtien']
    ];
    const ANH_XA_MAT_HANG = [
        ['code', 'ma'], ['name', 'ten'], ['price', 'gia'], ['qty', 'soluong'], ['image', 'hinhanh']
    ];

    function docVaChuyenDoiKhoaCu(khoaCu, khoaMoi, hamChuyen) {
        try {
            if (localStorage.getItem(khoaMoi) !== null) return false;
            const tho = localStorage.getItem(khoaCu);
            if (tho === null) return false;
            const duLieu = JSON.parse(tho);
            const ketQua = hamChuyen(duLieu);
            if (ketQua === undefined) return false;
            datBoNhoCucBo(khoaMoi, ketQua);
            return true;
        } catch (loi) {
            return false;
        }
    }

    function chuyenDoiDuLieuCuLocalStorage(choPhepDiTruDuLieu) {
        const daDiTru = {};
        try {
            if (typeof localStorage === 'undefined') return daDiTru;

            // Chỉ chuyển phiên đăng nhập cũ đúng một lần để không tự đăng nhập lại sau khi đã đăng xuất
            try {
                if (localStorage.getItem('mevabe_da_di_tru_phien_cu') !== '1') {
                    docVaChuyenDoiKhoaCu('currentUser', KHOA_NGUOIDUNGHIENTAI, function (u) {
                        return u && typeof u === 'object'
                            ? anhXaTruongCu(u, [['fullname', 'hoten'], ['role', 'vaitro']])
                            : u;
                    });
                    localStorage.setItem('mevabe_da_di_tru_phien_cu', '1');
                }
                localStorage.removeItem('currentUser');
            } catch (loiPhien) { /* bo qua */ }
            docVaChuyenDoiKhoaCu('khachHangProfile', 'mevabe_hosokhachhang', function (hs) {
                return hs && typeof hs === 'object'
                    ? anhXaTruongCu(hs, [
                        ['fullname', 'hoten'], ['phone', 'sodienthoai'],
                        ['dob', 'ngaysinh'], ['address', 'diachi'], ['avatar', 'anhdaidien']
                    ])
                    : hs;
            });
            docVaChuyenDoiKhoaCu('nhanVienProfile', 'mevabe_hosonhanvien', function (hs) {
                return hs && typeof hs === 'object' ? anhXaTruongCu(hs, ANH_XA_NHAN_VIEN) : hs;
            });

            if (!choPhepDiTruDuLieu) return daDiTru;

            if (docVaChuyenDoiKhoaCu('users', KHOA_NGUOIDUNG, function (ds) {
                return Array.isArray(ds) ? ds.map(function (u) { return anhXaTruongCu(u, ANH_XA_NGUOI_DUNG); }) : [];
            })) daDiTru.nguoidung = true;

            if (docVaChuyenDoiKhoaCu('facilityStaffList', KHOA_NHANVIEN, function (ds) {
                return Array.isArray(ds) ? ds.map(function (nv) { return anhXaTruongCu(nv, ANH_XA_NHAN_VIEN); }) : [];
            })) daDiTru.nhanvien = true;

            if (docVaChuyenDoiKhoaCu('meVaBeServices_v1', KHOA_DICHVU, function (ds) {
                return Array.isArray(ds) ? ds.map(function (dv) { return anhXaTruongCu(dv, ANH_XA_DICH_VU); }) : [];
            })) daDiTru.dichvu = true;

            if (docVaChuyenDoiKhoaCu('meVaBeProducts_v1', KHOA_SANPHAM, function (ds) {
                return Array.isArray(ds) ? ds.map(function (sp) { return anhXaTruongCu(sp, ANH_XA_SAN_PHAM); }) : [];
            })) daDiTru.sanpham = true;

            if (docVaChuyenDoiKhoaCu('nhanVienShifts_v10', KHOA_CATRUC, function (ds) {
                return Array.isArray(ds) ? ds.map(function (ca) { return anhXaTruongCu(ca, ANH_XA_CA_TRUC); }) : [];
            })) daDiTru.catruc = true;

            if (docVaChuyenDoiKhoaCu('myServices', KHOA_DANGKYDICHVU, function (ds) {
                return Array.isArray(ds) ? ds.map(function (dk) {
                    const m = anhXaTruongCu(dk, ANH_XA_DANG_KY);
                    if (m && typeof m === 'object') m.trangthai = chuyenTrangThaiTiengViet(m.trangthai);
                    return m;
                }) : [];
            })) daDiTru.dangkydichvu = true;

            if (docVaChuyenDoiKhoaCu('meVaBeProductOrders_v1', KHOA_DONHANG, function (ds) {
                return Array.isArray(ds) ? ds.map(function (dh) {
                    const m = anhXaTruongCu(dh, ANH_XA_DON_HANG);
                    if (m && typeof m === 'object') {
                        m.trangthai = chuyenTrangThaiTiengViet(m.trangthai);
                        if (Array.isArray(m.danhsachsanpham)) {
                            m.danhsachsanpham = m.danhsachsanpham.map(function (sp) {
                                return anhXaTruongCu(sp, ANH_XA_MAT_HANG);
                            });
                        }
                    }
                    return m;
                }) : [];
            })) daDiTru.donhang = true;

            const cacKhoaGioCu = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.indexOf('meVaBeCart_v1_') === 0) cacKhoaGioCu.push(k);
            }
            cacKhoaGioCu.forEach(function (khoaCu) {
                const emailSach = khoaCu.slice('meVaBeCart_v1_'.length).trim().toLowerCase() || 'khachvanglai';
                const khoaMoi = layKhoaGioHang(emailSach);
                if (docVaChuyenDoiKhoaCu(khoaCu, khoaMoi, function (ds) {
                    return Array.isArray(ds) ? ds.map(function (sp) { return anhXaTruongCu(sp, ANH_XA_MAT_HANG); }) : [];
                })) {
                    daDiTru.giohang = daDiTru.giohang || [];
                    daDiTru.giohang.push(emailSach);
                }
            });
        } catch (loi) { /* bo qua loi localStorage */ }
        return daDiTru;
    }

    const LOAI_CA = [
        { ma: 'sang', nhan: 'Ca Sáng', batdau: '08:00', ketthuc: '12:00', sogio: 4 },
        { ma: 'chieu', nhan: 'Ca Chiều', batdau: '13:30', ketthuc: '17:30', sogio: 4 },
        { ma: 'toi', nhan: 'Ca Tối', batdau: '18:00', ketthuc: '21:30', sogio: 3.5 }
    ];

    const TEN_THU = [
        'Thứ Hai',
        'Thứ Ba',
        'Thứ Tư',
        'Thứ Năm',
        'Thứ Sáu',
        'Thứ Bảy',
        'Chủ Nhật'
    ];

    const DICH_VU_MAC_DINH = [
        {
            id: 'tam-be',
            ten: 'Tắm & Massage Bé Sơ Sinh',
            danhmuc: 'Chăm sóc Bé',
            doituong: 'Bé sơ sinh',
            diadiem: 'Tại nhà',
            thoiluong: '60 phút',
            gia: 280000,
            giagoc: 350000,
            giamgia: 20,
            danhgia: 5.0,
            nhanthongso: '60p · Tại nhà',
            nhangiamgia: 'GIẢM -20%',
            loaihinhve: 'baby-bath',
            maunen: '#eff6ff',
            maunhan: '#0284c7',
            motangan: 'Giúp bé thư giãn, ngủ ngon, kích thích tiêu hóa và phát triển cơ xương an toàn tại nhà.',
            mota: 'Dịch vụ chăm sóc toàn diện cho bé yêu trong những năm tháng đầu đời ngay tại nhà dưới sự hỗ trợ của điều dưỡng viên.',
            quyenloi: [
                'Kiểm tra sức khỏe tổng quát và vệ sinh rốn, mắt, mũi, tai.',
                'Massage kích thích tiêu hóa, giúp bé ngủ sâu giấc.',
                'Tắm nước ấm pha thảo dược an toàn.'
            ],
            hinhanh: 'assets/services/tam-be.jpg'
        },
        {
            id: 'me-sau-sinh',
            ten: 'Chăm Sóc Phục Hồi Mẹ Sau Sinh',
            danhmuc: 'Chăm sóc Mẹ',
            doituong: 'Mẹ sau sinh',
            diadiem: 'Tại nhà',
            thoiluong: '90 phút',
            gia: 590000,
            giagoc: 720000,
            giamgia: 18,
            danhgia: 4.9,
            nhanthongso: '90p · Chuyên sâu',
            nhangiamgia: 'BÁN CHẠY',
            loaihinhve: 'mom-spa',
            maunen: '#fff1f6',
            maunhan: '#ff4d8d',
            motangan: 'Phục hồi sức khỏe, massage body giảm nhức mỏi, xông hơi và chăm sóc da chuyên sâu.',
            mota: 'Liệu trình chăm sóc sức khỏe và sắc đẹp chuyên sâu giúp mẹ nhanh chóng lấy lại vóc dáng và làm dịu cơn đau nhức.',
            quyenloi: [
                'Massage body giảm đau mỏi lưng, cổ, vai, gáy.',
                'Xông hơi thảo dược giải độc cơ thể.',
                'Hỗ trợ quấn bụng định hình vóc dáng.'
            ],
            hinhanh: 'assets/services/me-sau-sinh.jpg'
        },
        {
            id: 'thong-sua',
            ten: 'Thông Tắc Tia Sữa Chuyên Sâu',
            danhmuc: 'Chăm sóc Mẹ',
            doituong: 'Mẹ sau sinh',
            diadiem: 'Tại nhà',
            thoiluong: '60 phút',
            gia: 450000,
            giagoc: 520000,
            giamgia: 13,
            danhgia: 5.0,
            nhanthongso: 'Siêu âm · Không đau',
            nhangiamgia: 'CẤP TỐC 1H',
            loaihinhve: 'milk-care',
            maunen: '#fdf2f8',
            maunhan: '#db2777',
            motangan: 'Xử lý nhanh chóng, triệt để tình trạng căng tức sữa, tắc tia sữa giúp mẹ cho con bú thuận lợi.',
            mota: 'Giải pháp nhanh chóng và không đau giúp khơi thông nguồn sữa mẹ, phòng ngừa viêm tuyến vú.',
            quyenloi: [
                'Ứng dụng công nghệ sóng siêu âm hiện đại.',
                'Kỹ thuật day ấn huyệt chuyên nghiệp.',
                'Tư vấn dinh dưỡng và cách cho con bú đúng cách.'
            ],
            hinhanh: 'assets/services/thong-sua.jpg'
        },
        {
            id: 'boi-thuy-lieu',
            ten: 'Bơi Thủy Liệu (Hydrotherapy)',
            danhmuc: 'Chăm sóc Bé',
            doituong: 'Bé sơ sinh',
            diadiem: 'Tại cơ sở',
            thoiluong: '45 phút',
            gia: 320000,
            giagoc: 380000,
            giamgia: 16,
            danhgia: 4.9,
            nhanthongso: '45p · Hồ riêng',
            nhangiamgia: 'YÊU THÍCH',
            loaihinhve: 'hydro',
            maunen: '#ecfeff',
            maunhan: '#0891b2',
            motangan: 'Giúp bé vận động từ sớm, phát triển chiều cao, tăng cường hệ miễn dịch và sự cứng cáp.',
            mota: 'Phương pháp vận động dưới nước hiện đại giúp bé phát triển thể chất toàn diện từ giai đoạn sớm.',
            quyenloi: [
                'Tăng cường sự cứng cáp cho hệ cơ xương khớp.',
                'Kích thích tuần hoàn máu và hệ hô hấp.',
                'Giúp bé tự tin, mạnh dạn và ăn ngon miệng hơn.'
            ],
            hinhanh: 'assets/services/boi-thuy-lieu.jpg'
        },
        {
            id: 'massage-bau',
            ten: 'Massage Bầu Thư Giãn',
            danhmuc: 'Chăm sóc Mẹ',
            doituong: 'Mẹ bầu',
            diadiem: 'Tại nhà',
            thoiluong: '75 phút',
            gia: 420000,
            giagoc: 490000,
            giamgia: 14,
            danhgia: 4.9,
            nhanthongso: '75p · Thảo dược',
            nhangiamgia: 'GIẢM -14%',
            loaihinhve: 'prenatal',
            maunen: '#fdf4ff',
            maunhan: '#a21caf',
            motangan: 'Giảm đau lưng, phù nề chân tay, giải tỏa căng thẳng cho mẹ trong suốt thai kỳ.',
            mota: 'Liệu pháp chăm sóc đặc biệt dành riêng cho mẹ bầu nhằm xua tan mệt mỏi và phù nề thai kỳ.',
            quyenloi: [
                'Giảm đau nhức vùng thắt lưng và bắp chân.',
                'Cải thiện chất lượng giấc ngủ cho mẹ bầu.',
                'Tăng cường tuần hoàn máu nuôi dưỡng thai nhi tốt hơn.'
            ],
            hinhanh: 'assets/services/massage-bau.jpg'
        },
        {
            id: 'kham-nhi',
            ten: 'Khám Sức Khỏe Trẻ Sơ Sinh',
            danhmuc: 'Y tế & Dinh dưỡng',
            doituong: 'Bé sơ sinh',
            diadiem: 'Tại nhà',
            thoiluong: '45 phút',
            gia: 390000,
            giagoc: 450000,
            giamgia: 13,
            danhgia: 5.0,
            nhanthongso: 'Bác sĩ nhi',
            nhangiamgia: 'CHUYÊN KHOA',
            loaihinhve: 'pediatric',
            maunen: '#ecfdf5',
            maunhan: '#059669',
            motangan: 'Bác sĩ nhi khoa thăm khám tổng quát tận nhà, theo dõi sát sao biểu đồ phát triển của bé.',
            mota: 'Bác sĩ chuyên khoa nhi trực tiếp thăm khám định kỳ và tư vấn sức khỏe cho bé tại nhà.',
            quyenloi: [
                'Đánh giá biểu đồ tăng trưởng cân nặng và chiều cao.',
                'Tư vấn tiêm chủng và phác đồ chăm sóc khoa học.',
                'Phát hiện sớm các dấu hiệu bệnh lý thông thường.'
            ],
            hinhanh: 'assets/services/kham-nhi.jpg'
        },
        {
            id: 'dinh-duong',
            ten: 'Tư Vấn Dinh Dưỡng Ăn Dặm',
            danhmuc: 'Y tế & Dinh dưỡng',
            doituong: 'Trẻ nhỏ',
            diadiem: 'Tại cơ sở',
            thoiluong: '60 phút',
            gia: 250000,
            giagoc: 300000,
            giamgia: 17,
            danhgia: 4.8,
            nhanthongso: 'Thực đơn 1:1',
            nhangiamgia: 'ĂN DẶM',
            loaihinhve: 'nutrition',
            maunen: '#fefce8',
            maunhan: '#ca8a04',
            motangan: 'Lên thực đơn khoa học, phù hợp theo từng giai đoạn phát triển hệ tiêu hóa của trẻ.',
            mota: 'Xây dựng thực đơn ăn dặm khoa học, phù hợp với hệ tiêu hóa và sự phát triển từng tháng tuổi của bé.',
            quyenloi: [
                'Lên thực đơn chi tiết theo phương pháp hiện đại.',
                'Hướng dẫn chế biến đồ ăn dặm giàu dưỡng chất.',
                'Tư vấn xử lý tình trạng biếng ăn sinh lý ở trẻ.'
            ],
            hinhanh: 'assets/services/dinh-duong.jpg'
        },
        {
            id: 'xong-hoi',
            ten: 'Xông Hơi Phục Hồi Sau Sinh',
            danhmuc: 'Chăm sóc Mẹ',
            doituong: 'Mẹ sau sinh',
            diadiem: 'Tại cơ sở',
            thoiluong: '60 phút',
            gia: 340000,
            giagoc: 400000,
            giamgia: 15,
            danhgia: 4.9,
            nhanthongso: 'Thảo mộc 100%',
            nhangiamgia: 'ƯU ĐÃI',
            loaihinhve: 'herbal',
            maunen: '#fff7ed',
            maunhan: '#ea580c',
            motangan: 'Liệu pháp thảo dược cổ truyền giúp mẹ đào thải độc tố, làm sạch và sáng hồng làn da.',
            mota: 'Liệu pháp xông hơi thảo mộc tự nhiên giúp mẹ thư giãn tinh thần và làm đẹp da.',
            quyenloi: [
                'Đào thải độc tố qua tuyến mồ hôi hiệu quả.',
                'Làm sạch lỗ chân lông và sáng hồng làn da.',
                'Giảm nhanh các triệu chứng cảm mạo sau sinh.'
            ],
            hinhanh: 'assets/services/xong-hoi.jpg'
        },
        {
            id: 'bao-mau',
            ten: 'Thuê Bảo Mẫu Chăm Trẻ',
            danhmuc: 'Chăm sóc Bé',
            doituong: 'Trẻ nhỏ',
            diadiem: 'Tại nhà',
            thoiluong: '4 giờ / ca',
            gia: 480000,
            giagoc: 550000,
            giamgia: 13,
            danhgia: 4.9,
            nhanthongso: 'Theo ca · Uy tín',
            nhangiamgia: 'TẬN TÂM',
            loaihinhve: 'nanny',
            maunen: '#eef2ff',
            maunhan: '#4f46e5',
            motangan: 'Cung cấp nhân sự uy tín, tận tâm hỗ trợ gia đình chăm sóc và trông nom bé theo giờ.',
            mota: 'Dịch vụ cung cấp người chăm trẻ tận tâm, giàu kinh nghiệm giúp bố mẹ thảnh thơi thời gian.',
            quyenloi: [
                'Hỗ trợ trông nom, cho bé ăn và chơi cùng bé an toàn.',
                'Nhân sự được kiểm tra lý lịch và đào tạo bài bản.',
                'Linh hoạt thời gian theo giờ hoặc theo ca.'
            ],
            hinhanh: 'assets/services/bao-mau.jpg'
        }
    ];

    /* Tài khoản & phiên đăng nhập */
    function taiNguoiDung() {
        return docMangCucBo(KHOA_NGUOIDUNG);
    }

    function luuNguoiDung(danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        const ok = ghiMangCucBo(KHOA_NGUOIDUNG, sach);
        guiDuLieuMayChu('save_nguoidung', { items: sach });
        return ok;
    }

    function taiNhanVien() {
        return docMangCucBo(KHOA_NHANVIEN);
    }

    function luuNhanVien(danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        const ok = ghiMangCucBo(KHOA_NHANVIEN, sach);
        guiDuLieuMayChu('save_nhanvien', { items: sach });
        return ok;
    }

    function taiDangKyDichVu() {
        const danhSach = docMangCucBo(KHOA_DANGKYDICHVU);
        if (danhSach.length === 0) return danhSach;

        const cacMaDaDung = [];
        danhSach.forEach(function (dk) {
            if (dk && String(dk.id || '').trim()) {
                cacMaDaDung.push(String(dk.id).trim());
            }
        });

        let daThayDoi = false;
        const chuanHoa = danhSach.map(function (dk) {
            if (!dk || typeof dk !== 'object') return dk;
            const maHienTai = String(dk.id || '').trim();
            if (maHienTai) return dk;
            daThayDoi = true;
            const maMoi = sinhMaDangKyDichVu(dk.ten || dk.madichvu || 'Dịch vụ', cacMaDaDung);
            cacMaDaDung.push(maMoi);
            return Object.assign({}, dk, { id: maMoi });
        });

        if (daThayDoi) {
            ghiMangCucBo(KHOA_DANGKYDICHVU, chuanHoa);
        }
        return chuanHoa;
    }

    function luuDangKyDichVu(danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        const ok = ghiMangCucBo(KHOA_DANGKYDICHVU, sach);
        guiDuLieuMayChu('save_dangkydichvu', { items: sach });
        return ok;
    }

    function damBaoChuCoSoMacDinh() {
        const nguoiDung = taiNguoiDung();
        const coChuCoSo = nguoiDung.some(function (nd) {
            return nd && nd.vaitro === 'chucoso';
        });
        if (!coChuCoSo) {
            nguoiDung.push({
                hoten: 'Chủ cơ sở (Admin)',
                email: 'admin',
                matkhau: 'admin',
                vaitro: 'chucoso'
            });
            ghiMangCucBo(KHOA_NGUOIDUNG, nguoiDung);
        }
    }

    function layNguoiDungHienTai() {
        try {
            return JSON.parse(localStorage.getItem(KHOA_NGUOIDUNGHIENTAI)) || null;
        } catch (loi) {
            return null;
        }
    }

    function datNguoiDungHienTai(nguoiDung) {
        try {
            if (nguoiDung) {
                localStorage.setItem(KHOA_NGUOIDUNGHIENTAI, JSON.stringify({
                    hoten: nguoiDung.hoten || '',
                    email: nguoiDung.email || '',
                    vaitro: nguoiDung.vaitro || ''
                }));
            } else {
                localStorage.removeItem(KHOA_NGUOIDUNGHIENTAI);
                localStorage.removeItem('currentUser');
                localStorage.setItem('mevabe_da_di_tru_phien_cu', '1');
            }
            return true;
        } catch (loi) {
            return false;
        }
    }

    function dangXuat(duongDanDangNhap) {
        try {
            localStorage.removeItem(KHOA_NGUOIDUNGHIENTAI);
            localStorage.removeItem('currentUser');
            localStorage.setItem('mevabe_da_di_tru_phien_cu', '1');
        } catch (loi) { /* bo qua */ }
        if (LA_MOI_TRUONG_HTTP && typeof fetch === 'function') {
            try {
                fetch(DUONG_DAN_API + 'auth.php', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    body: JSON.stringify({ action: 'logout' }),
                    keepalive: true
                }).catch(function () { /* bo qua */ });
            } catch (loi) { /* bo qua */ }
        }
        window.location.href = duongDanDangNhap || '../html-dangki-dangnhap/login.html';
    }

    function yeuCauVaiTro(vaiTroMongMuon, duongDanDangNhap) {
        const nguoiDung = layNguoiDungHienTai();
        if (!nguoiDung || (vaiTroMongMuon && nguoiDung.vaitro !== vaiTroMongMuon)) {
            window.location.href = duongDanDangNhap || '../html-dangki-dangnhap/login.html';
            return null;
        }
        return nguoiDung;
    }

    /* Hình minh họa & chuẩn hóa dịch vụ */
    function taoHinhMinhHoaDichVu(dichVu) {
        const nen = (dichVu && dichVu.maunen) || '#fff1f6';
        const nhan = (dichVu && dichVu.maunhan) || '#ff4d8d';
        const loai = (dichVu && dichVu.loaihinhve) || 'mom-spa';
        let hinh = '';

        if (loai === 'baby-bath' || loai === 'hydro') {
            hinh =
                '<path d="M52 122 C52 158, 188 158, 188 122 L182 114 L58 114 Z" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="46" y="106" width="148" height="14" rx="7" fill="' + nhan + '"/>' +
                '<circle cx="96" cy="84" r="14" fill="#ffffff" stroke="' + nhan + '" stroke-width="3"/>' +
                '<circle cx="132" cy="70" r="10" fill="' + nhan + '" fill-opacity="0.25" stroke="' + nhan + '" stroke-width="2.5"/>' +
                '<circle cx="156" cy="88" r="7" fill="' + nhan + '" fill-opacity="0.45"/>' +
                '<path d="M72 138 Q96 128 120 138 T168 138" fill="none" stroke="' + nhan + '" stroke-width="3" stroke-linecap="round"/>';
        } else if (loai === 'pediatric') {
            hinh =
                '<rect x="66" y="54" width="108" height="120" rx="16" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="108" y="84" width="24" height="60" rx="5" fill="' + nhan + '"/>' +
                '<rect x="90" y="102" width="60" height="24" rx="5" fill="' + nhan + '"/>' +
                '<circle cx="164" cy="64" r="18" fill="' + nhan + '" fill-opacity="0.18" stroke="' + nhan + '" stroke-width="3"/>';
        } else if (loai === 'nutrition') {
            hinh =
                '<path d="M56 116 C56 164, 184 164, 184 116 Z" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="50" y="104" width="140" height="14" rx="7" fill="' + nhan + '"/>' +
                '<circle cx="100" cy="84" r="14" fill="' + nhan + '" fill-opacity="0.75"/>' +
                '<circle cx="132" cy="86" r="12" fill="#10b981" fill-opacity="0.75"/>' +
                '<path d="M150 62 L176 92" stroke="' + nhan + '" stroke-width="5" stroke-linecap="round"/>';
        } else if (loai === 'herbal') {
            hinh =
                '<ellipse cx="120" cy="144" rx="56" ry="26" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<path d="M120 120 C120 82, 160 66, 160 98 C160 120, 128 124, 120 120 Z" fill="' + nhan + '" fill-opacity="0.85"/>' +
                '<path d="M116 122 C116 86, 78 72, 78 102 C78 122, 108 126, 116 122 Z" fill="#10b981" fill-opacity="0.75"/>' +
                '<path d="M104 62 Q112 46 104 36" fill="none" stroke="' + nhan + '" stroke-width="3" stroke-linecap="round"/>' +
                '<path d="M134 58 Q142 42 134 32" fill="none" stroke="' + nhan + '" stroke-width="3" stroke-linecap="round"/>';
        } else if (loai === 'milk-care') {
            hinh =
                '<path d="M120 50 C148 86, 162 110, 162 132 A42 42 0 1 1 78 132 C78 110, 92 86, 120 50 Z" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<path d="M120 82 C136 106, 144 120, 144 134 A24 24 0 1 1 96 134 C96 120, 104 106, 120 82 Z" fill="' + nhan + '" fill-opacity="0.22"/>' +
                '<rect x="114" y="114" width="12" height="32" rx="4" fill="' + nhan + '"/>' +
                '<rect x="104" y="124" width="32" height="12" rx="4" fill="' + nhan + '"/>';
        } else if (loai === 'nanny') {
            hinh =
                '<circle cx="96" cy="84" r="22" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<circle cx="148" cy="100" r="16" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<path d="M64 162 C64 126, 128 126, 128 162 Z" fill="' + nhan + '" fill-opacity="0.88"/>' +
                '<path d="M124 162 C124 136, 172 136, 172 162 Z" fill="' + nhan + '" fill-opacity="0.55"/>';
        } else {
            hinh =
                '<path d="M120 166 C120 166, 62 126, 62 88 C62 66, 80 52, 98 52 C110 52, 117 59, 120 66 C123 59, 130 52, 142 52 C160 52, 178 66, 178 88 C178 126, 120 166, 120 166 Z" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<path d="M120 144 C120 144, 82 118, 82 92 C82 78, 92 70, 104 70 C112 70, 118 75, 120 80 C122 75, 128 70, 136 70 C148 70, 158 78, 158 92 C158 118, 120 144, 120 144 Z" fill="' + nhan + '" fill-opacity="0.24"/>';
        }

        return dongGoiSvgDataUri(nen, hinh);
    }

    function chuanHoaBanGhiDichVu(banGhiTho) {
        const banDoMacDinh = {};
        DICH_VU_MAC_DINH.forEach(function (dv) {
            banDoMacDinh[dv.id] = dv;
        });
        const macDinh = banGhiTho && banGhiTho.id && banDoMacDinh[banGhiTho.id] ? banDoMacDinh[banGhiTho.id] : {};
        const hopNhat = Object.assign({
            danhmuc: 'Chăm sóc Mẹ',
            doituong: 'Mẹ sau sinh',
            diadiem: 'Tại nhà',
            thoiluong: '60 phút',
            gia: 0,
            giagoc: 0,
            giamgia: 0,
            danhgia: 5.0,
            nhanthongso: '',
            nhangiamgia: '',
            loaihinhve: 'mom-spa',
            maunen: '#fff1f6',
            maunhan: '#ff4d8d',
            quyenloi: []
        }, macDinh, banGhiTho || {});

        if (!hopNhat.hinhanh && hopNhat.image) {
            hopNhat.hinhanh = hopNhat.image;
        }
        if ((!hopNhat.hinhanh || laAnhMinhHoaSvg(hopNhat.hinhanh)) && macDinh && macDinh.hinhanh) {
            hopNhat.hinhanh = macDinh.hinhanh;
        } else if (hopNhat.hinhanh) {
            hopNhat.hinhanh = rutGonDuongDanAnh(hopNhat.hinhanh);
        }
        if (!hopNhat.hinhanh) {
            hopNhat.hinhanh = taoHinhMinhHoaDichVu(hopNhat);
        }
        return hopNhat;
    }

    function taiDichVu() {
        const daPhanTich = layBoNhoCucBo(KHOA_DICHVU);
        if (daPhanTich === null) {
            const saoChep = DICH_VU_MAC_DINH.map(function (dv) {
                return chuanHoaBanGhiDichVu(Object.assign({}, dv, {
                    quyenloi: dv.quyenloi.slice()
                }));
            });
            datBoNhoCucBo(KHOA_DICHVU, saoChep);
            return saoChep;
        }
        if (!Array.isArray(daPhanTich)) return [];
        let daThayDoi = false;
        const ketQua = daPhanTich.map(function (dv) {
            const truoc = dv && dv.hinhanh;
            const chuan = chuanHoaBanGhiDichVu(dv);
            if (chuan && chuan.hinhanh !== truoc) {
                daThayDoi = true;
            }
            return chuan;
        });
        if (daThayDoi) {
            datBoNhoCucBo(KHOA_DICHVU, ketQua);
        }
        return ketQua;
    }

    function luuDichVu(danhSach) {
        const chuanHoa = (Array.isArray(danhSach) ? danhSach : []).map(function (dv) {
            const banSao = Object.assign({}, dv);
            banSao.hinhanh = rutGonDuongDanAnh(banSao.hinhanh);
            if (!banSao.hinhanh) {
                banSao.hinhanh = taoHinhMinhHoaDichVu(banSao);
            }
            return banSao;
        });
        const ok = datBoNhoCucBo(KHOA_DICHVU, chuanHoa);
        guiDuLieuMayChu('save_dichvu', { items: chuanHoa });
        return ok;
    }

    /* Tiện ích ngày tháng & ca trực */
    function buHaiChuSo(n) {
        return String(n).padStart(2, '0');
    }

    function chuyenNgayISO(d) {
        const ngay = d instanceof Date ? d : phanTichNgayISO(d);
        if (!ngay || isNaN(ngay.getTime())) return '';
        return ngay.getFullYear() + '-' + buHaiChuSo(ngay.getMonth() + 1) + '-' + buHaiChuSo(ngay.getDate());
    }

    function phanTichNgayISO(s) {
        if (s instanceof Date) {
            return new Date(s.getFullYear(), s.getMonth(), s.getDate());
        }
        if (typeof s !== 'string') return null;
        const khop = s.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!khop) return null;
        const nam = parseInt(khop[1], 10);
        const thang = parseInt(khop[2], 10);
        const ngay = parseInt(khop[3], 10);
        const ketQua = new Date(nam, thang - 1, ngay);
        if (ketQua.getFullYear() !== nam || ketQua.getMonth() !== thang - 1 || ketQua.getDate() !== ngay) {
            return null;
        }
        return ketQua;
    }

    function dinhDangNgay(d) {
        const ngay = d instanceof Date ? d : phanTichNgayISO(d);
        if (!ngay || isNaN(ngay.getTime())) return '';
        return buHaiChuSo(ngay.getDate()) + '/' + buHaiChuSo(ngay.getMonth() + 1) + '/' + ngay.getFullYear();
    }

    function layThuHai(d) {
        const goc = d instanceof Date
            ? new Date(d.getFullYear(), d.getMonth(), d.getDate())
            : (phanTichNgayISO(d) || new Date());
        const sach = new Date(goc.getFullYear(), goc.getMonth(), goc.getDate());
        const thu = sach.getDay();
        const chenh = thu === 0 ? -6 : 1 - thu;
        sach.setDate(sach.getDate() + chenh);
        return sach;
    }

    function congNgay(d, soNgay) {
        const goc = d instanceof Date
            ? new Date(d.getFullYear(), d.getMonth(), d.getDate())
            : phanTichNgayISO(d);
        if (!goc) return null;
        const ketQua = new Date(goc.getFullYear(), goc.getMonth(), goc.getDate());
        ketQua.setDate(ketQua.getDate() + soNgay);
        return ketQua;
    }

    function timLoaiCa(maCa) {
        return LOAI_CA.find(function (ca) { return ca.ma === maCa; }) || null;
    }

    function nhanCaTruc(maCa) {
        const loai = timLoaiCa(maCa);
        return loai ? (loai.nhan + ' (' + loai.batdau + ' - ' + loai.ketthuc + ')') : '';
    }

    function gioCaTruc(maCa) {
        const loai = timLoaiCa(maCa);
        return loai ? loai.sogio : 0;
    }

    function taoMocThoiGian(ngayISO, gioPhut) {
        const ngay = phanTichNgayISO(ngayISO);
        if (!ngay || typeof gioPhut !== 'string') return null;
        const phan = gioPhut.split(':');
        if (phan.length !== 2) return null;
        return new Date(
            ngay.getFullYear(),
            ngay.getMonth(),
            ngay.getDate(),
            parseInt(phan[0], 10),
            parseInt(phan[1], 10),
            0,
            0
        );
    }

    function layTrangThaiCaTruc(ca, bayGio) {
        const hienTai = bayGio instanceof Date ? bayGio : new Date();
        if (!ca) return 'Sắp tới';
        let loai = timLoaiCa(ca.maca);
        if (!loai && ca.giotruc) {
            loai = LOAI_CA.find(function (t) {
                return ca.giotruc.indexOf(t.nhan) !== -1;
            }) || null;
        }
        if (!loai || !ca.ngay) return 'Sắp tới';

        const batDau = taoMocThoiGian(ca.ngay, loai.batdau);
        const ketThuc = taoMocThoiGian(ca.ngay, loai.ketthuc);
        if (!batDau || !ketThuc) return 'Sắp tới';

        if (hienTai < batDau) return 'Sắp tới';
        if (hienTai <= ketThuc) return 'Đang trực';
        return 'Đã hoàn thành';
    }

    function caTrucDaBatDau(ngayISO, maCa, bayGio) {
        const hienTai = bayGio instanceof Date ? bayGio : new Date();
        const loai = timLoaiCa(maCa);
        if (!loai) return false;
        const batDau = taoMocThoiGian(ngayISO, loai.batdau);
        if (!batDau) return false;
        return hienTai >= batDau;
    }

    function taoBanGhiCaTruc(ngayISO, maCa, tenNhanVien, sdtNhanVien, emailNhanVien) {
        const ngayObj = phanTichNgayISO(ngayISO);
        if (!ngayObj) return null;
        const thuHai = layThuHai(ngayObj);
        const chiSoThu = (ngayObj.getDay() + 6) % 7;
        return {
            id: 'ca_' + ngayISO + '_' + maCa + '_' + Math.random().toString(36).slice(2, 8),
            ngay: ngayISO,
            tuandautuan: chuyenNgayISO(thuHai),
            thu: TEN_THU[chiSoThu],
            maca: maCa,
            giotruc: nhanCaTruc(maCa),
            nhanvien: tenNhanVien || 'Chưa cập nhật',
            sdtnhanvien: sdtNhanVien || '',
            emailnhanvien: emailNhanVien || '',
            ngaytao: new Date().toISOString()
        };
    }

    function dinhDangMaSanPham(giaTri) {
        const sach = String(giaTri === null || giaTri === undefined ? '' : giaTri).trim();
        if (!sach) return '';
        if (/^\d+$/.test(sach)) {
            const so = parseInt(sach, 10);
            return String(so).padStart(3, '0');
        }
        return sach;
    }

    function layMaSanPhamTiepTheo(danhSachSanPham) {
        const danhSach = Array.isArray(danhSachSanPham) ? danhSachSanPham : [];
        let soLonNhat = 0;
        danhSach.forEach(function (sp) {
            if (!sp) return;
            const maTho = String(sp.ma || sp.id || '').trim();
            if (/^\d+$/.test(maTho)) {
                const so = parseInt(maTho, 10);
                if (so > soLonNhat) soLonNhat = so;
            }
        });
        return String(soLonNhat + 1).padStart(3, '0');
    }

    const SAN_PHAM_MAC_DINH = [
        {
            id: '001',
            ma: '001',
            ten: 'Sữa bột Aptamil Profutura KID Cesarbiotik 800g',
            danhmuc: 'Sữa & Dinh dưỡng',
            dotuoi: '1 - 3 tuổi',
            phanloai: 'Hộp / Lon',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.9,
            gia: 695000,
            giagoc: 820000,
            giamgia: 15,
            nhanthongso: '800g · Từ 2 tuổi',
            nhangiamgia: 'GIÁ TỐT',
            quatang: 'Tặng bình nước bé',
            loaihinhve: 'milk-can',
            maunen: '#eff6ff',
            maunhan: '#0284c7',
            mota: 'Sữa công thức giàu dưỡng chất hỗ trợ hệ miễn dịch và tiêu hóa khỏe mạnh cho trẻ từ 1 đến 3 tuổi.',
            hinhanh: 'assets/products/sp-001.jpg'
        },
        {
            id: '002',
            ma: '002',
            ten: 'Thùng Sữa pha sẵn GrowPLUS+ Đỏ 180ml (48 hộp)',
            danhmuc: 'Sữa & Dinh dưỡng',
            dotuoi: '1 - 3 tuổi',
            phanloai: 'Combo / Thùng',
            vanchuyen: 'Giao nhanh trong ngày',
            mienphiship: true,
            danhgia: 4.8,
            gia: 589000,
            giagoc: 690000,
            giamgia: 15,
            nhanthongso: '180ml · 48 hộp',
            nhangiamgia: 'SALE -15%',
            quatang: 'Tặng balo mầm non',
            loaihinhve: 'milk-pack',
            maunen: '#fef2f2',
            maunhan: '#dc2626',
            mota: 'Sữa dinh dưỡng pha sẵn tiện lợi giúp bé tăng cân khỏe mạnh, hỗ trợ phát triển chiều cao và trí não.',
            hinhanh: 'assets/products/sp-002.jpg'
        },
        {
            id: '003',
            ma: '003',
            ten: 'Combo 2 lốc Sữa dinh dưỡng pha sẵn cho bé 110ml',
            danhmuc: 'Sữa & Dinh dưỡng',
            dotuoi: '1 - 3 tuổi',
            phanloai: 'Combo / Thùng',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.8,
            gia: 96000,
            giagoc: 120000,
            giamgia: 20,
            nhanthongso: '110ml · 8 hộp',
            nhangiamgia: 'GIẢM SỐC',
            quatang: '',
            loaihinhve: 'milk-pack',
            maunen: '#f0fdf4',
            maunhan: '#16a34a',
            mota: 'Hương vị thơm ngon dễ uống, bổ sung vitamin D3, Canxi và DHA cần thiết mỗi ngày cho trẻ nhỏ.',
            hinhanh: 'assets/products/sp-003.jpg'
        },
        {
            id: '004',
            ma: '004',
            ten: 'Tã dán sơ sinh Huggies Skin Perfect NB 70 miếng',
            danhmuc: 'Tã & Bỉm',
            dotuoi: '0 - 6 tháng',
            phanloai: 'Gói / Bịch',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.9,
            gia: 265000,
            giagoc: 315000,
            giamgia: 16,
            nhanthongso: 'NB · 70 miếng',
            nhangiamgia: 'BÁN CHẠY',
            quatang: '',
            loaihinhve: 'diaper',
            maunen: '#fdf2f8',
            maunhan: '#db2777',
            mota: 'Bề mặt mềm mịn chuẩn da bé sơ sinh, thấm hút vượt trội và thoáng khí giúp hạn chế hăm tã tối đa.',
            hinhanh: 'assets/products/sp-004.jpg'
        },
        {
            id: '005',
            ma: '005',
            ten: 'Combo 2 bịch Tã quần Bobby Extra Soft-Dry size L',
            danhmuc: 'Tã & Bỉm',
            dotuoi: '6 - 12 tháng',
            phanloai: 'Combo / Thùng',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.7,
            gia: 478000,
            giagoc: 590000,
            giamgia: 19,
            nhanthongso: 'Size L · 108M',
            nhangiamgia: 'COMBO',
            quatang: 'Tặng khăn ướt 80 tờ',
            loaihinhve: 'diaper',
            maunen: '#ecfeff',
            maunhan: '#0891b2',
            mota: 'Lõi nén siêu mỏng 3mm thoáng mát, đai chun co giãn êm ái giúp bé thoải mái vận động cả ngày dài.',
            hinhanh: 'assets/products/sp-005.jpg'
        },
        {
            id: '006',
            ma: '006',
            ten: 'Bình sữa Pigeon PP Plus cổ rộng 240ml (Kèm núm ty)',
            danhmuc: 'Bình sữa & Ăn dặm',
            dotuoi: '0 - 6 tháng',
            phanloai: 'Dụng cụ',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: false,
            danhgia: 4.9,
            gia: 249000,
            giagoc: 295000,
            giamgia: 16,
            nhanthongso: '240ml · BPA Free',
            nhangiamgia: 'CHÍNH HÃNG',
            quatang: '',
            loaihinhve: 'bottle',
            maunen: '#fffbeb',
            maunhan: '#d97706',
            mota: 'Chất liệu nhựa PP an toàn không chứa BPA, núm ty silicone siêu mềm mô phỏng bầu ngực mẹ.',
            hinhanh: 'assets/products/sp-006.jpg'
        },
        {
            id: '007',
            ma: '007',
            ten: 'Máy hâm sữa & tiệt trùng đa năng Moaz BéBé',
            danhmuc: 'Bình sữa & Ăn dặm',
            dotuoi: '0 - 6 tháng',
            phanloai: 'Dụng cụ',
            vanchuyen: 'Giao nhanh trong ngày',
            mienphiship: true,
            danhgia: 4.8,
            gia: 890000,
            giagoc: 1120000,
            giamgia: 21,
            nhanthongso: 'Đa năng · BH 12T',
            nhangiamgia: 'SALE -21%',
            quatang: 'Tặng cọ rửa bình',
            loaihinhve: 'warmer',
            maunen: '#f5f3ff',
            maunhan: '#7c3aed',
            mota: 'Giữ nhiệt sữa ổn định, rã đông sữa mẹ nhẹ nhàng và tiệt trùng hơi nước nhanh chóng cho bình sữa bé.',
            hinhanh: 'assets/products/sp-007.jpg'
        },
        {
            id: '008',
            ma: '008',
            ten: 'Bột ăn dặm hữu cơ HiPP vị Gạo Sữa Chuối Đào 250g',
            danhmuc: 'Bình sữa & Ăn dặm',
            dotuoi: '6 - 12 tháng',
            phanloai: 'Hộp / Lon',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: false,
            danhgia: 4.8,
            gia: 135000,
            giagoc: 155000,
            giamgia: 13,
            nhanthongso: '250g · Từ 6 tháng',
            nhangiamgia: 'HỮU CƠ',
            quatang: '',
            loaihinhve: 'cereal',
            maunen: '#fefce8',
            maunhan: '#ca8a04',
            mota: 'Nguyên liệu hữu cơ tự nhiên, mịn mượt dễ tiêu hóa giúp bé tập ăn dặm hào hứng trong giai đoạn đầu.',
            hinhanh: 'assets/products/sp-008.jpg'
        },
        {
            id: '009',
            ma: '009',
            ten: 'Sữa tắm gội dịu nhẹ toàn thân Cetaphil Baby 400ml',
            danhmuc: 'Chăm sóc da & Tắm gội',
            dotuoi: '0 - 6 tháng',
            phanloai: 'Chai / Tuýp',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.9,
            gia: 225000,
            giagoc: 270000,
            giamgia: 17,
            nhanthongso: '400ml · Không cay',
            nhangiamgia: 'YÊU THÍCH',
            quatang: '',
            loaihinhve: 'wash',
            maunen: '#eff6ff',
            maunhan: '#2563eb',
            mota: 'Chiết xuất hoa cúc Calendula hữu cơ làm sạch nhẹ nhàng, dưỡng ẩm và bảo vệ làn da nhạy cảm của trẻ sơ sinh.',
            hinhanh: 'assets/products/sp-009.jpg'
        },
        {
            id: '010',
            ma: '010',
            ten: 'Combo 3 gói Khăn ướt em bé Mamamy không mùi (300 tờ)',
            danhmuc: 'Chăm sóc da & Tắm gội',
            dotuoi: '0 - 6 tháng',
            phanloai: 'Combo / Thùng',
            vanchuyen: 'Siêu tốc 1H',
            mienphiship: true,
            danhgia: 4.8,
            gia: 119000,
            giagoc: 148000,
            giamgia: 20,
            nhanthongso: '300 tờ · Tinh khiết',
            nhangiamgia: 'GIẢM 20%',
            quatang: 'Tặng gói nhỏ 20 tờ',
            loaihinhve: 'wipes',
            maunen: '#fdf2f8',
            maunhan: '#e11d48',
            mota: 'Vải không dệt dày mịn không xơ bông, sử dụng nước tinh khiết EDI an toàn lau mặt và da cho trẻ nhỏ.',
            hinhanh: 'assets/products/sp-010.jpg'
        },
        {
            id: '011',
            ma: '011',
            ten: 'Sữa bầu Morinaga Nhật Bản vị Trà Sữa (Hộp 12 gói)',
            danhmuc: 'Mẹ bầu & Sau sinh',
            dotuoi: 'Mẹ bầu & Sau sinh',
            phanloai: 'Hộp / Lon',
            vanchuyen: 'Giao nhanh trong ngày',
            mienphiship: true,
            danhgia: 4.9,
            gia: 245000,
            giagoc: 285000,
            giamgia: 14,
            nhanthongso: '12 gói · Ít đường',
            nhangiamgia: 'MẸ BẦU',
            quatang: '',
            loaihinhve: 'milk-can',
            maunen: '#fff1f2',
            maunhan: '#be185d',
            mota: 'Giàu Axit Folic, Sắt, Canxi và DHA giúp mẹ bầu khỏe khoắn, hạn chế tăng cân quá mức và hỗ trợ thai nhi.',
            hinhanh: 'assets/products/sp-011.jpg'
        },
        {
            id: '012',
            ma: '012',
            ten: 'Máy hút sữa điện đôi rảnh tay êm ái cho mẹ sau sinh',
            danhmuc: 'Mẹ bầu & Sau sinh',
            dotuoi: 'Mẹ bầu & Sau sinh',
            phanloai: 'Dụng cụ',
            vanchuyen: 'Giao nhanh trong ngày',
            mienphiship: true,
            danhgia: 4.9,
            gia: 1290000,
            giagoc: 1650000,
            giamgia: 22,
            nhanthongso: 'Điện đôi · Không dây',
            nhangiamgia: 'SALE -22%',
            quatang: 'Tặng 20 túi trữ sữa',
            loaihinhve: 'breast-pump',
            maunen: '#fdf4ff',
            maunhan: '#a21caf',
            mota: 'Lực hút êm nhẹ mô phỏng nhịp bú tự nhiên của bé, hỗ trợ kích sữa và dự trữ sữa mẹ tiện lợi.',
            hinhanh: 'assets/products/sp-012.jpg'
        }
    ];

    function taoHinhMinhHoaSanPham(sanPham) {
        const nen = sanPham.maunen || '#fff1f6';
        const nhan = sanPham.maunhan || '#ff4d8d';
        const loai = sanPham.loaihinhve || 'milk-can';
        let hinh = '';

        if (loai === 'milk-can') {
            hinh =
                '<rect x="70" y="48" width="100" height="132" rx="14" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="66" y="42" width="108" height="18" rx="7" fill="' + nhan + '"/>' +
                '<rect x="72" y="92" width="96" height="54" fill="' + nhan + '" fill-opacity="0.14"/>' +
                '<circle cx="120" cy="118" r="20" fill="' + nhan + '"/>' +
                '<text x="120" y="124" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#ffffff">SỮA</text>';
        } else if (loai === 'milk-pack') {
            hinh =
                '<rect x="50" y="72" width="140" height="94" rx="10" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<polygon points="50,72 78,50 188,50 190,72" fill="' + nhan + '" fill-opacity="0.22" stroke="' + nhan + '" stroke-width="3"/>' +
                '<rect x="66" y="92" width="32" height="58" rx="5" fill="' + nhan + '"/>' +
                '<rect x="104" y="92" width="32" height="58" rx="5" fill="' + nhan + '" fill-opacity="0.75"/>' +
                '<rect x="142" y="92" width="32" height="58" rx="5" fill="' + nhan + '" fill-opacity="0.5"/>';
        } else if (loai === 'diaper') {
            hinh =
                '<rect x="54" y="54" width="132" height="122" rx="16" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<path d="M84 54 C92 38, 148 38, 156 54" fill="none" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="66" y="80" width="108" height="62" rx="10" fill="' + nhan + '" fill-opacity="0.14"/>' +
                '<path d="M88 106 Q120 132 152 106 L146 130 Q120 144 94 130 Z" fill="' + nhan + '"/>';
        } else if (loai === 'bottle') {
            hinh =
                '<path d="M104 42 C104 30, 136 30, 136 42 L140 58 L100 58 Z" fill="#f59e0b"/>' +
                '<rect x="92" y="58" width="56" height="16" rx="6" fill="' + nhan + '"/>' +
                '<rect x="86" y="74" width="68" height="106" rx="18" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="92" y="122" width="56" height="50" rx="10" fill="#fef3c7"/>' +
                '<line x1="100" y1="94" x2="114" y2="94" stroke="' + nhan + '" stroke-width="3"/>' +
                '<line x1="100" y1="110" x2="118" y2="110" stroke="' + nhan + '" stroke-width="3"/>' +
                '<line x1="100" y1="126" x2="114" y2="126" stroke="' + nhan + '" stroke-width="3"/>';
        } else if (loai === 'warmer') {
            hinh =
                '<rect x="68" y="64" width="104" height="114" rx="18" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="84" y="42" width="72" height="24" rx="10" fill="' + nhan + '" fill-opacity="0.22" stroke="' + nhan + '" stroke-width="3"/>' +
                '<rect x="90" y="102" width="60" height="32" rx="8" fill="#1e293b"/>' +
                '<text x="120" y="123" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#38bdf8">40°C</text>' +
                '<circle cx="120" cy="156" r="9" fill="' + nhan + '"/>';
        } else if (loai === 'cereal') {
            hinh =
                '<rect x="68" y="48" width="104" height="132" rx="12" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="70" y="50" width="100" height="24" rx="8" fill="' + nhan + '"/>' +
                '<path d="M84 134 C84 156, 156 156, 156 134 Z" fill="' + nhan + '" fill-opacity="0.85"/>' +
                '<circle cx="120" cy="116" r="14" fill="#fef08a" stroke="' + nhan + '" stroke-width="3"/>';
        } else if (loai === 'wash') {
            hinh =
                '<path d="M114 34 L144 34 L144 44 L126 44 L126 58 L114 58 Z" fill="' + nhan + '"/>' +
                '<rect x="84" y="58" width="72" height="122" rx="20" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="94" y="92" width="52" height="58" rx="10" fill="' + nhan + '" fill-opacity="0.16"/>' +
                '<circle cx="120" cy="120" r="14" fill="' + nhan + '"/>';
        } else if (loai === 'wipes') {
            hinh =
                '<rect x="50" y="76" width="140" height="84" rx="16" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="90" y="64" width="60" height="24" rx="8" fill="' + nhan + '"/>' +
                '<circle cx="120" cy="126" r="18" fill="' + nhan + '" fill-opacity="0.18"/>' +
                '<path d="M110 126 L120 116 L130 126 L120 136 Z" fill="' + nhan + '"/>';
        } else {
            hinh =
                '<circle cx="90" cy="118" r="32" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<circle cx="150" cy="118" r="32" fill="#ffffff" stroke="' + nhan + '" stroke-width="4"/>' +
                '<rect x="106" y="72" width="28" height="92" rx="12" fill="' + nhan + '"/>' +
                '<circle cx="120" cy="118" r="10" fill="#ffffff"/>';
        }

        return dongGoiSvgDataUri(nen, hinh);
    }

    function layBanDoSanPhamMacDinh() {
        const banDo = {};
        SAN_PHAM_MAC_DINH.forEach(function (sp) {
            if (!sp) return;
            if (sp.id) banDo[sp.id] = sp;
            if (sp.ma) banDo[sp.ma] = sp;
        });
        return banDo;
    }

    function taoDanhSachSanPhamMacDinh() {
        return SAN_PHAM_MAC_DINH.map(function (sp) {
            return Object.assign({}, sp, {
                hinhanh: sp.hinhanh || taoHinhMinhHoaSanPham(sp)
            });
        });
    }

    function taiSanPham() {
        const daPhanTich = layBoNhoCucBo(KHOA_SANPHAM);
        if (daPhanTich === null) {
            const khoiTao = taoDanhSachSanPhamMacDinh();
            datBoNhoCucBo(KHOA_SANPHAM, khoiTao);
            return khoiTao;
        }
        if (!Array.isArray(daPhanTich)) {
            return taoDanhSachSanPhamMacDinh();
        }

        const banDoMacDinh = layBanDoSanPhamMacDinh();
        let daThayDoi = false;
        let stt = 1;
        const ketQua = daPhanTich.map(function (sp) {
            if (!sp) return sp;
            const banSao = Object.assign({}, sp);
            const maChuan = dinhDangMaSanPham(banSao.ma) ||
                (banSao.id && /^\d+$/.test(banSao.id) ? dinhDangMaSanPham(banSao.id) : String(stt).padStart(3, '0'));
            if (!banSao.ma || banSao.ma !== maChuan) {
                banSao.ma = maChuan;
                daThayDoi = true;
            }
            if (!banSao.id) {
                banSao.id = maChuan;
                daThayDoi = true;
            }
            if (/^\d+$/.test(maChuan)) {
                const so = parseInt(maChuan, 10);
                if (so >= stt) stt = so + 1;
            } else {
                stt++;
            }
            if (!banSao.hinhanh && banSao.image) {
                banSao.hinhanh = banSao.image;
                daThayDoi = true;
            }
            const macDinh = banDoMacDinh[banSao.id] || banDoMacDinh[maChuan] || null;
            if ((!banSao.hinhanh || laAnhMinhHoaSvg(banSao.hinhanh)) && macDinh && macDinh.hinhanh) {
                banSao.hinhanh = macDinh.hinhanh;
                daThayDoi = true;
            } else if (banSao.hinhanh) {
                const rutGon = rutGonDuongDanAnh(banSao.hinhanh);
                if (rutGon !== banSao.hinhanh) {
                    banSao.hinhanh = rutGon;
                    daThayDoi = true;
                }
            }
            if (!banSao.hinhanh) {
                banSao.hinhanh = taoHinhMinhHoaSanPham(banSao);
                daThayDoi = true;
            }
            return banSao;
        });

        if (daThayDoi) {
            datBoNhoCucBo(KHOA_SANPHAM, ketQua);
        }
        return ketQua;
    }

    function luuSanPham(danhSach) {
        const chuanHoa = (Array.isArray(danhSach) ? danhSach : []).map(function (sp, chiSo) {
            const banSao = Object.assign({}, sp);
            banSao.ma = dinhDangMaSanPham(banSao.ma) || String(chiSo + 1).padStart(3, '0');
            if (!banSao.id) banSao.id = banSao.ma;
            banSao.hinhanh = rutGonDuongDanAnh(banSao.hinhanh);
            if (!banSao.hinhanh) {
                banSao.hinhanh = taoHinhMinhHoaSanPham(banSao);
            }
            return banSao;
        });
        const ok = datBoNhoCucBo(KHOA_SANPHAM, chuanHoa);
        guiDuLieuMayChu('save_sanpham', { items: chuanHoa });
        return ok;
    }

    function layKhoaGioHang(emailNguoiDung) {
        const sach = (emailNguoiDung || 'khachvanglai').trim().toLowerCase();
        return KHOA_GIOHANG + '_' + sach;
    }

    function buHinhAnhMatHang(sp, danhSachSanPham) {
        if (!sp || typeof sp !== 'object') return sp;
        const banSao = Object.assign({}, sp);
        banSao.ma = dinhDangMaSanPham(banSao.ma) || dinhDangMaSanPham(banSao.id);
        if (!banSao.hinhanh && banSao.image) {
            banSao.hinhanh = banSao.image;
        }
        if ((!banSao.hinhanh || laAnhMinhHoaSvg(banSao.hinhanh)) && Array.isArray(danhSachSanPham)) {
            const spKhop = danhSachSanPham.find(function (m) {
                return m && ((banSao.id && m.id === banSao.id) || (banSao.ma && m.ma === banSao.ma));
            });
            if (spKhop && spKhop.hinhanh && !laAnhMinhHoaSvg(spKhop.hinhanh)) {
                banSao.hinhanh = spKhop.hinhanh;
            }
        }
        if (!banSao.hinhanh || laAnhMinhHoaSvg(banSao.hinhanh)) {
            const banDoMacDinh = layBanDoSanPhamMacDinh();
            const spMacDinh = banDoMacDinh[banSao.id] || banDoMacDinh[banSao.ma];
            if (spMacDinh && spMacDinh.hinhanh) {
                banSao.hinhanh = spMacDinh.hinhanh;
            }
        }
        if (banSao.hinhanh) {
            banSao.hinhanh = rutGonDuongDanAnh(banSao.hinhanh);
        } else {
            banSao.hinhanh = taoHinhMinhHoaSanPham(banSao);
        }
        return banSao;
    }

    function taiGioHang(emailNguoiDung) {
        const daPhanTich = layBoNhoCucBo(layKhoaGioHang(emailNguoiDung));
        if (!Array.isArray(daPhanTich)) return [];
        const danhSachSP = docMangCucBo(KHOA_SANPHAM);
        return daPhanTich.map(function (sp) {
            return buHinhAnhMatHang(sp, danhSachSP);
        });
    }

    function luuGioHang(emailNguoiDung, gioHang) {
        const emailSach = (emailNguoiDung || 'khachvanglai').trim().toLowerCase();
        const sach = Array.isArray(gioHang) ? gioHang : [];
        const ok = ghiMangCucBo(layKhoaGioHang(emailSach), sach);
        guiDuLieuMayChu('save_giohang', { email: emailSach, items: sach });
        return ok;
    }

    function taiDonHang() {
        const daPhanTich = layBoNhoCucBo(KHOA_DONHANG);
        if (!Array.isArray(daPhanTich)) return [];

        const danhSachSP = docMangCucBo(KHOA_SANPHAM);
        const cacMaDaDung = [];
        daPhanTich.forEach(function (dh) {
            if (dh && String(dh.madon || '').trim()) {
                cacMaDaDung.push(String(dh.madon).trim());
            }
        });

        let daSinhMa = false;
        const chuanHoa = daPhanTich.map(function (dh) {
            if (!dh || typeof dh !== 'object') return dh;
            const banSao = Object.assign({}, dh);
            if (Array.isArray(dh.danhsachsanpham)) {
                banSao.danhsachsanpham = dh.danhsachsanpham.map(function (sp) {
                    return buHinhAnhMatHang(sp, danhSachSP);
                });
            }
            return banSao;
        });

        // Chỉ sinh mã cho các bản ghi cũ bị trống mã đơn
        for (let i = chuanHoa.length - 1; i >= 0; i--) {
            const dh = chuanHoa[i];
            if (!dh || typeof dh !== 'object') continue;
            const maHienTai = String(dh.madon || '').trim();
            if (!maHienTai) {
                const maMoi = sinhMaDonHang(dh.danhsachsanpham, cacMaDaDung);
                cacMaDaDung.push(maMoi);
                dh.madon = maMoi;
                daSinhMa = true;
            }
        }

        if (daSinhMa) {
            ghiMangCucBo(KHOA_DONHANG, chuanHoa);
        }
        return chuanHoa;
    }

    function luuDonHang(danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        const ok = ghiMangCucBo(KHOA_DONHANG, sach);
        guiDuLieuMayChu('save_donhang', { items: sach });
        return ok;
    }

    function taiCaTruc() {
        return docMangCucBo(KHOA_CATRUC);
    }

    function luuCaTruc(danhSach) {
        const sach = Array.isArray(danhSach) ? danhSach : [];
        const ok = ghiMangCucBo(KHOA_CATRUC, sach);
        guiDuLieuMayChu('save_catruc', { items: sach });
        return ok;
    }

    function taiThongTinCoSo() {
        const daLuu = layBoNhoCucBo(KHOA_THONGTINCOSO);
        if (daLuu && typeof daLuu === 'object') {
            return Object.assign({}, THONG_TIN_CO_SO_MAC_DINH, daLuu);
        }
        return Object.assign({}, THONG_TIN_CO_SO_MAC_DINH);
    }

    function luuThongTinCoSo(thongTin) {
        const chuan = Object.assign({}, taiThongTinCoSo(), thongTin || {});
        const ok = datBoNhoCucBo(KHOA_THONGTINCOSO, chuan);
        guiDuLieuMayChu('save_thongtincoso', { info: chuan });
        return ok;
    }

    function taiMaUuDai() {
        const daLuu = layBoNhoCucBo(KHOA_MAUUDAI);
        if (daLuu && typeof daLuu === 'object' && Object.keys(daLuu).length > 0) {
            return daLuu;
        }
        return Object.assign({}, MA_UU_DAI_MAC_DINH);
    }

    function dongBoTuMayChu() {
        if (!LA_MOI_TRUONG_HTTP || typeof fetch !== 'function') {
            hienThongBaoCheDoOffline('Bạn đang mở trực tiếp tệp HTML (file://). Hãy mở http://localhost/mevabe/ cùng XAMPP để đồng bộ MySQL mevabe_db.');
            return Promise.resolve(false);
        }

        const p = hangDoiGhi.then(function () {
            return fetch(DUONG_DAN_API + 'data.php?action=bootstrap&t=' + Date.now(), {
                method: 'GET',
                credentials: 'same-origin',
                cache: 'no-store'
            });
        }).then(function (phanHoi) {
            if (!phanHoi.ok) {
                throw new Error('HTTP ' + phanHoi.status);
            }
            return phanHoi.json();
        }).then(function (ketQua) {
            if (!ketQua || !ketQua.ok || !ketQua.dulieu) {
                throw new Error((ketQua && ketQua.thongbao) || 'Phản hồi JSON không hợp lệ');
            }
            const dl = ketQua.dulieu;
            dangDongBoTuMayChu = true;
            try {
                if (Array.isArray(dl.nguoidung)) {
                    ghiMangCucBo(KHOA_NGUOIDUNG, dl.nguoidung);
                    const phien = layNguoiDungHienTai();
                    if (phien && phien.email) {
                        const khop = dl.nguoidung.find(function (u) {
                            return u && String(u.email || '').trim().toLowerCase() === String(phien.email || '').trim().toLowerCase();
                        });
                        if (khop) {
                            datNguoiDungHienTai(khop);
                        }
                    }
                }
                if (Array.isArray(dl.nhanvien)) {
                    ghiMangCucBo(KHOA_NHANVIEN, dl.nhanvien);
                }
                if (Array.isArray(dl.dichvu) && dl.dichvu.length > 0) {
                    datBoNhoCucBo(KHOA_DICHVU, dl.dichvu.map(chuanHoaBanGhiDichVu));
                }
                if (Array.isArray(dl.sanpham) && dl.sanpham.length > 0) {
                    datBoNhoCucBo(KHOA_SANPHAM, dl.sanpham);
                }
                if (Array.isArray(dl.donhang)) {
                    ghiMangCucBo(KHOA_DONHANG, dl.donhang);
                }
                if (Array.isArray(dl.dangkydichvu)) {
                    ghiMangCucBo(KHOA_DANGKYDICHVU, dl.dangkydichvu);
                }
                if (Array.isArray(dl.khungcatruc) && dl.khungcatruc.length > 0) {
                    LOAI_CA.splice(0, LOAI_CA.length);
                    dl.khungcatruc.forEach(function (kc) { LOAI_CA.push(kc); });
                }
                if (Array.isArray(dl.catruc)) {
                    ghiMangCucBo(KHOA_CATRUC, dl.catruc);
                }
                if (dl.thongtincoso && typeof dl.thongtincoso === 'object') {
                    datBoNhoCucBo(KHOA_THONGTINCOSO, Object.assign({}, THONG_TIN_CO_SO_MAC_DINH, dl.thongtincoso));
                }
                if (dl.mauudai && typeof dl.mauudai === 'object' && Object.keys(dl.mauudai).length > 0) {
                    datBoNhoCucBo(KHOA_MAUUDAI, dl.mauudai);
                }
                if (dl.giohang && typeof dl.giohang === 'object') {
                    const daCoEmail = Object.create(null);
                    Object.keys(dl.giohang).forEach(function (em) {
                        const emSach = String(em || '').trim().toLowerCase();
                        if (!emSach) return;
                        daCoEmail[emSach] = true;
                        ghiMangCucBo(layKhoaGioHang(emSach), Array.isArray(dl.giohang[em]) ? dl.giohang[em] : []);
                    });
                    const phienHienTai = layNguoiDungHienTai();
                    if (phienHienTai && phienHienTai.email) {
                        const emHienTai = String(phienHienTai.email).trim().toLowerCase();
                        if (emHienTai && !daCoEmail[emHienTai]) {
                            ghiMangCucBo(layKhoaGioHang(emHienTai), []);
                        }
                    }
                }
            } finally {
                dangDongBoTuMayChu = false;
            }

            daKetNoiMySQL = true;
            if (global.DuLieuUngDung) global.DuLieuUngDung.ketNoiMayChu = true;
            anThongBaoCheDoOffline();

            if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
                global.dispatchEvent(new CustomEvent('mevabe:csdl-dong-bo', {
                    detail: { ok: true, nguon: 'mysql', csdl: ketQua.csdl || 'mevabe_db' }
                }));
            }
            return true;
        }).catch(function (loi) {
            daKetNoiMySQL = false;
            if (global.DuLieuUngDung) global.DuLieuUngDung.ketNoiMayChu = false;
            console.warn('[MeVaBe API] Không kết nối được MySQL, dùng tạm localStorage:', loi);
            hienThongBaoCheDoOffline('Chưa kết nối được XAMPP/MySQL (mevabe_db). Hệ thống tạm dùng dữ liệu trình duyệt (localStorage).');
            if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
                global.dispatchEvent(new CustomEvent('mevabe:csdl-dong-bo', {
                    detail: { ok: false, nguon: 'localStorage' }
                }));
            }
            return false;
        });

        sanSangCSDL = p;
        return p;
    }

    function lamMoiDuLieu() {
        dangKhoiTaoNoiBo = true;
        try {
            xoaBoNhoTam();
            chuyenDoiDuLieuCuLocalStorage(true);
            damBaoChuCoSoMacDinh();
            taiDichVu();
            taiSanPham();
        } finally {
            dangKhoiTaoNoiBo = false;
        }
        return true;
    }

    const LUOC_DO_CSDL = {
        tenCsdl: 'mevabe_db',
        khu01_taikhoan: {
            phanQuyen: '01_phan_quyen',
            taiKhoan: '01_tai_khoan',
            khachHang: '01_khach_hang',
            nhanVien: '01_nhan_vien'
        },
        khu02_danhmuc: {
            danhMuc: '02_danh_muc',
            dichVu: '02_dich_vu',
            sanPham: '02_san_pham'
        },
        khu03_giaodich: {
            donHang: '03_don_hang',
            chiTietDonHang: '03_chi_tiet_don_hang',
            dangKyDichVu: '03_dang_ky_dich_vu'
        },
        khu04_catruc: {
            khungCaTruc: '04_khung_ca_truc',
            lichCaTruc: '04_lich_ca_truc'
        },
        khu05_tienich: {
            thongTinCoSo: '05_thong_tin_co_so',
            maUuDai: '05_ma_uu_dai',
            gioHang: '05_gio_hang',
            cauHinhHeThong: '05_cau_hinh_he_thong'
        }
    };

    lamMoiDuLieu();

    global.DuLieuUngDung = {
        LUOC_DO_CSDL: LUOC_DO_CSDL,
        DUONG_DAN_API: DUONG_DAN_API,
        laMoiTruongHttp: LA_MOI_TRUONG_HTTP,
        ketNoiMayChu: daKetNoiMySQL,
        KHOA_CATRUC: KHOA_CATRUC,
        KHOA_DICHVU: KHOA_DICHVU,
        KHOA_SANPHAM: KHOA_SANPHAM,
        KHOA_GIOHANG: KHOA_GIOHANG,
        KHOA_DONHANG: KHOA_DONHANG,
        KHOA_NHANVIEN: KHOA_NHANVIEN,
        KHOA_DANGKYDICHVU: KHOA_DANGKYDICHVU,
        KHOA_NGUOIDUNGHIENTAI: KHOA_NGUOIDUNGHIENTAI,
        KHOA_NGUOIDUNG: KHOA_NGUOIDUNG,
        KHOA_THONGTINCOSO: KHOA_THONGTINCOSO,
        KHOA_MAUUDAI: KHOA_MAUUDAI,
        LOAI_CA: LOAI_CA,
        TEN_THU: TEN_THU,
        taiNguoiDung: taiNguoiDung,
        luuNguoiDung: luuNguoiDung,
        taiNhanVien: taiNhanVien,
        luuNhanVien: luuNhanVien,
        taiDangKyDichVu: taiDangKyDichVu,
        luuDangKyDichVu: luuDangKyDichVu,
        sinhMaDangKyDichVu: sinhMaDangKyDichVu,
        damBaoChuCoSoMacDinh: damBaoChuCoSoMacDinh,
        layNguoiDungHienTai: layNguoiDungHienTai,
        datNguoiDungHienTai: datNguoiDungHienTai,
        dangXuat: dangXuat,
        yeuCauVaiTro: yeuCauVaiTro,
        taiDichVu: taiDichVu,
        luuDichVu: luuDichVu,
        taoHinhMinhHoaDichVu: taoHinhMinhHoaDichVu,
        taiSanPham: taiSanPham,
        luuSanPham: luuSanPham,
        dinhDangMaSanPham: dinhDangMaSanPham,
        layMaSanPhamTiepTheo: layMaSanPhamTiepTheo,
        taoHinhMinhHoaSanPham: taoHinhMinhHoaSanPham,
        taiGioHang: taiGioHang,
        luuGioHang: luuGioHang,
        taiDonHang: taiDonHang,
        luuDonHang: luuDonHang,
        sinhMaDonHang: sinhMaDonHang,
        chuyenNgayISO: chuyenNgayISO,
        phanTichNgayISO: phanTichNgayISO,
        dinhDangNgay: dinhDangNgay,
        layThuHai: layThuHai,
        congNgay: congNgay,
        nhanCaTruc: nhanCaTruc,
        gioCaTruc: gioCaTruc,
        layTrangThaiCaTruc: layTrangThaiCaTruc,
        caTrucDaBatDau: caTrucDaBatDau,
        taoBanGhiCaTruc: taoBanGhiCaTruc,
        taiCaTruc: taiCaTruc,
        luuCaTruc: luuCaTruc,
        taiThongTinCoSo: taiThongTinCoSo,
        luuThongTinCoSo: luuThongTinCoSo,
        taiMaUuDai: taiMaUuDai,
        chuanHoaDuongDanAnh: chuanHoaDuongDanAnh,
        lamMoiDuLieu: lamMoiDuLieu,
        dongBoTuMayChu: dongBoTuMayChu,
        choGhiXong: choGhiXong,
        layTrangThaiSanSang: function () { return sanSangCSDL; }
    };

    dongBoTuMayChu();
})(window);
