document.addEventListener('DOMContentLoaded', function() {
    const DUONG_DAN_GOC = document.body.getAttribute('data-base-path') || '../../';
    const CHO_PHEP_XEM_THU = document.body.getAttribute('data-guest-preview') === 'true';
    const URL_DANG_NHAP = `${DUONG_DAN_GOC}html/html-dangki-dangnhap/login.html`;
    const URL_DANG_KY = `${DUONG_DAN_GOC}html/html-dangki-dangnhap/register.html`;
    const KHOA_HOSO_KHACHHANG = 'mevabe_hosokhachhang';

    const nguoiDungPhien = DuLieuUngDung.layNguoiDungHienTai();
    if (!CHO_PHEP_XEM_THU) {
        if (!DuLieuUngDung.yeuCauVaiTro('khachhang', URL_DANG_NHAP)) return;
    }

    const daDangNhapKhach = Boolean(nguoiDungPhien && nguoiDungPhien.vaitro === 'khachhang');
    const nguoiDungHienTai = daDangNhapKhach ? nguoiDungPhien : null;

    /* Điều hướng theo trạng thái đăng nhập */
    const hopKhachChuaDangNhap = document.getElementById('guest-auth-actions');
    const lienKetNguoiDung = document.querySelector('.header-user');
    const thanhChaoMungKhach = document.getElementById('guest-welcome-bar');
    const nutDangXuat = document.getElementById('btn-logout');

    function yeuCauDangNhap(moTaHanhDong) {
        GiaoDien.xacNhan({
            tieude: 'Đăng nhập để tiếp tục',
            noidung: `Vui lòng đăng nhập tài khoản Khách hàng để ${moTaHanhDong}. Quý khách vẫn có thể xem toàn bộ sản phẩm, dịch vụ và ưu đãi trước khi đăng nhập.`,
            nutxacnhan: 'Đăng nhập ngay',
            nuthuy: 'Xem tiếp',
            khixacnhan: function() {
                window.location.href = URL_DANG_NHAP;
            }
        });
    }

    (function dongBoGiaoDienTaiKhoan() {
        if (thanhChaoMungKhach) {
            thanhChaoMungKhach.classList.toggle('hidden', daDangNhapKhach);
        }
        document.querySelectorAll('.kh-sidebar-member-only').forEach(muc => {
            muc.classList.toggle('hidden', !daDangNhapKhach);
        });
        if (daDangNhapKhach) {
            if (hopKhachChuaDangNhap) hopKhachChuaDangNhap.classList.add('hidden');
            if (lienKetNguoiDung) lienKetNguoiDung.classList.remove('hidden');
            if (nutDangXuat) nutDangXuat.classList.remove('hidden');
            return;
        }

        if (lienKetNguoiDung) lienKetNguoiDung.classList.add('hidden');
        if (hopKhachChuaDangNhap) {
            hopKhachChuaDangNhap.classList.remove('hidden');
            if (nguoiDungPhien && (nguoiDungPhien.vaitro === 'nhanvien' || nguoiDungPhien.vaitro === 'chucoso')) {
                const duongDanCong = nguoiDungPhien.vaitro === 'chucoso'
                    ? `${DUONG_DAN_GOC}html/html-nhom-nguoi-dung/chucoso.html`
                    : `${DUONG_DAN_GOC}html/html-nhom-nguoi-dung/nhanvien.html`;
                const nhanCong = nguoiDungPhien.vaitro === 'chucoso' ? 'Trang Chủ Cơ Sở' : 'Trang Nhân Viên';
                hopKhachChuaDangNhap.innerHTML = `<a href="${duongDanCong}" class="btn-guest-login">${nhanCong}</a>`;
                if (nutDangXuat) nutDangXuat.classList.remove('hidden');
            } else {
                hopKhachChuaDangNhap.innerHTML = `
                    <a href="${URL_DANG_NHAP}" class="btn-guest-login">Đăng nhập</a>
                    <a href="${URL_DANG_KY}" class="btn-guest-register">Đăng ký</a>
                `;
                if (nutDangXuat) nutDangXuat.classList.add('hidden');
            }
        } else if (nutDangXuat) {
            nutDangXuat.classList.add('hidden');
        }
    })();

    if (nutDangXuat) {
        nutDangXuat.addEventListener('click', function() {
            const dichDen = CHO_PHEP_XEM_THU ? window.location.href.split('#')[0] : URL_DANG_NHAP;
            GiaoDien.xacNhan({
                tieude: 'Xác nhận đăng xuất',
                noidung: 'Bạn có chắc chắn muốn đăng xuất khỏi tài khoản hiện tại?',
                nutxacnhan: 'Đăng xuất',
                nuthuy: 'Ở lại',
                khixacnhan: function() {
                    DuLieuUngDung.dangXuat(dichDen);
                }
            });
        });
    }

    function triHoan(ham, treMs) {
        let boDem = null;
        return function() {
            const nguCanh = this;
            const thamSo = arguments;
            clearTimeout(boDem);
            boDem = setTimeout(function() {
                ham.apply(nguCanh, thamSo);
            }, treMs);
        };
    }

    /* Thông báo nổi nhanh */
    const theThongBao = document.getElementById('kh-toast');
    let henGioThongBao = null;
    function hienThongBaoNho(loiNhan) {
        if (!theThongBao) return;
        theThongBao.textContent = loiNhan;
        theThongBao.classList.remove('hidden');
        if (henGioThongBao) clearTimeout(henGioThongBao);
        henGioThongBao = setTimeout(function() {
            theThongBao.classList.add('hidden');
        }, 2400);
    }

    /* Điều hướng tab tài khoản và đơn hàng */
    const cacTabThongTin = document.querySelectorAll('#thong-tin [data-kh-tab]');
    const cacKhungThongTin = document.querySelectorAll('#thong-tin [data-kh-pane]');

    function chuyenTabThongTin(khoaTab) {
        const khoa = khoaTab || 'profile';
        cacTabThongTin.forEach(nut => {
            const dangChon = nut.getAttribute('data-kh-tab') === khoa;
            nut.classList.toggle('active', dangChon);
            nut.setAttribute('aria-selected', dangChon ? 'true' : 'false');
        });
        cacKhungThongTin.forEach(khung => {
            khung.classList.toggle('active', khung.getAttribute('data-kh-pane') === khoa);
        });
    }

    cacTabThongTin.forEach(nut => {
        nut.addEventListener('click', function() {
            chuyenTabThongTin(this.getAttribute('data-kh-tab'));
        });
    });

    document.querySelectorAll('[data-switch-tab]').forEach(el => {
        el.addEventListener('click', function() {
            chuyenTabThongTin(this.getAttribute('data-switch-tab'));
        });
    });

    const cacNutDieuHuongHeader = document.querySelectorAll('.header-nav-btn[data-header-nav]');
    function dongBoNutDieuHuongHeader(loai) {
        cacNutDieuHuongHeader.forEach(nut => {
            nut.classList.toggle('active', nut.getAttribute('data-header-nav') === loai);
        });
    }

    cacNutDieuHuongHeader.forEach(nut => {
        nut.addEventListener('click', function(e) {
            const loai = this.getAttribute('data-header-nav');
            dongBoNutDieuHuongHeader(loai);
            const mucTieu = loai === 'sanpham'
                ? document.getElementById('san-pham')
                : document.getElementById('dich-vu');
            if (mucTieu) {
                e.preventDefault();
                mucTieu.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    document.querySelectorAll('[data-jump-tab]').forEach(el => {
        el.addEventListener('click', function(e) {
            const tab = this.getAttribute('data-jump-tab');
            if (!daDangNhapKhach && tab !== 'offers') {
                e.preventDefault();
                const moTa = tab === 'services'
                    ? 'xem danh sách dịch vụ đã đăng ký'
                    : (tab === 'orders' ? 'xem đơn hàng của bạn' : 'xem và cập nhật thông tin cá nhân');
                yeuCauDangNhap(moTa);
                return;
            }
            chuyenTabThongTin(tab);
            const khuThongTin = document.getElementById('thong-tin');
            if (khuThongTin) {
                e.preventDefault();
                requestAnimationFrame(() => khuThongTin.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            }
        });
    });

    const nutMoUuDai = document.getElementById('btn-open-offers');
    if (nutMoUuDai) {
        nutMoUuDai.addEventListener('click', function() {
            chuyenTabThongTin('offers');
            const khuThongTin = document.getElementById('thong-tin');
            if (khuThongTin) khuThongTin.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    /* Bộ điều khiển banner tự động chạy mượt */
    const danhSachBannerTuDong = [];
    document.addEventListener('visibilitychange', function() {
        danhSachBannerTuDong.forEach(dieuKhien => dieuKhien.dongBoHienThi());
    });

    function ganBannerTuDong(cauHinh) {
        const {
            khungChua,
            danhSachSlide,
            chuKyMs,
            treKhoiDauMs,
            taoNoiDungSlide,
            lopCacCham,
            lopCham,
            khiNhanSlide
        } = cauHinh;
        if (!khungChua || !Array.isArray(danhSachSlide) || danhSachSlide.length === 0) return null;

        khungChua.innerHTML = '';
        const duongRay = document.createElement('div');
        duongRay.className = 'kh-slider-track';

        danhSachSlide.forEach((slide, chiSo) => {
            const theSlide = document.createElement('div');
            theSlide.className = 'kh-slider-slide';
            theSlide.innerHTML = taoNoiDungSlide(slide, chiSo);
            if (typeof khiNhanSlide === 'function') {
                theSlide.addEventListener('click', function() {
                    khiNhanSlide(slide, chiSo);
                });
            }
            duongRay.appendChild(theSlide);
        });
        khungChua.appendChild(duongRay);

        let chiSoHienTai = 0;
        let boDem = null;
        let tamDung = false;
        const cacCham = [];

        function chuyenDen(chiSoMoi) {
            chiSoHienTai = (chiSoMoi + danhSachSlide.length) % danhSachSlide.length;
            duongRay.style.transform = `translate3d(-${chiSoHienTai * 100}%, 0, 0)`;
            cacCham.forEach((c, i) => c.classList.toggle('active', i === chiSoHienTai));
        }

        if (danhSachSlide.length > 1) {
            const nutTruoc = document.createElement('button');
            nutTruoc.type = 'button';
            nutTruoc.className = 'kh-slider-arrow prev';
            nutTruoc.setAttribute('aria-label', 'Banner trước');
            nutTruoc.innerHTML = '&lsaquo;';
            nutTruoc.addEventListener('click', function(e) {
                e.stopPropagation();
                chuyenDen(chiSoHienTai - 1);
            });

            const nutSau = document.createElement('button');
            nutSau.type = 'button';
            nutSau.className = 'kh-slider-arrow next';
            nutSau.setAttribute('aria-label', 'Banner sau');
            nutSau.innerHTML = '&rsaquo;';
            nutSau.addEventListener('click', function(e) {
                e.stopPropagation();
                chuyenDen(chiSoHienTai + 1);
            });

            const bocCham = document.createElement('div');
            bocCham.className = lopCacCham || 'kh-slider-dots';
            danhSachSlide.forEach((_, idx) => {
                const cham = document.createElement('button');
                cham.type = 'button';
                cham.className = (lopCham || 'kh-slider-dot') + (idx === 0 ? ' active' : '');
                cham.setAttribute('aria-label', `Slide ${idx + 1}`);
                cham.addEventListener('click', function(e) {
                    e.stopPropagation();
                    chuyenDen(idx);
                });
                cacCham.push(cham);
                bocCham.appendChild(cham);
            });

            khungChua.appendChild(nutTruoc);
            khungChua.appendChild(nutSau);
            khungChua.appendChild(bocCham);

            function batDauHenGio() {
                if (boDem || document.hidden || tamDung) return;
                boDem = setInterval(function() {
                    if (!document.hidden && !tamDung) {
                        chuyenDen(chiSoHienTai + 1);
                    }
                }, chuKyMs || 4800);
            }

            function dungHenGio() {
                if (boDem) {
                    clearInterval(boDem);
                    boDem = null;
                }
            }

            khungChua.addEventListener('mouseenter', function() {
                tamDung = true;
                dungHenGio();
            });
            khungChua.addEventListener('mouseleave', function() {
                tamDung = false;
                batDauHenGio();
            });

            const dieuKhien = {
                dongBoHienThi: function() {
                    if (document.hidden) dungHenGio();
                    else batDauHenGio();
                }
            };
            danhSachBannerTuDong.push(dieuKhien);

            if (treKhoiDauMs > 0) {
                setTimeout(batDauHenGio, treKhoiDauMs);
            } else {
                batDauHenGio();
            }
        }

        return khungChua;
    }

    /* Hồ sơ, dịch vụ và đơn hàng */
    const khungHienThiHoSo = document.getElementById('profile-display');
    const bieuMauHoSo = document.getElementById('profile-form');
    const nutSuaHoSo = document.getElementById('btn-edit');
    const nutHuySuaHoSo = document.getElementById('btn-cancel');

    const hienThiHoTen = document.getElementById('disp-fullname');
    const hienThiSdt = document.getElementById('disp-phone');
    const hienThiNgaySinh = document.getElementById('disp-dob');
    const hienThiDiaChi = document.getElementById('disp-address');

    const nhapHoTen = document.getElementById('fullname');
    const nhapSdt = document.getElementById('phone');
    const nhapNgaySinh = document.getElementById('dob');
    const nhapDiaChi = document.getElementById('address');

    const anhDaiDienHeader = document.getElementById('header-avatar');
    const tenNguoiDungHeader = document.getElementById('header-username');
    const anhDaiDienHoSo = document.getElementById('profile-avatar-display');
    const tenHoSoHienThi = document.getElementById('profile-avatar-name');

    const xemTruocAnh = document.getElementById('avatar-preview');
    const chonTepAnh = document.getElementById('avatar-input');
    const nutChonAnh = document.getElementById('btn-choose-avatar');
    const nutXoaAnh = document.getElementById('btn-remove-avatar');

    let anhDaiDienTam = '';

    const MA_UU_DAI_MUA_SAM = {
        MEVABE20K: { ma: 'MEVABE20K', mota: 'Giảm 20.000đ đơn từ 150.000đ', kieu: 'flat', giatri: 20000, toitieu: 150000 },
        SIEUHOI50K: { ma: 'SIEUHOI50K', mota: 'Giảm 50.000đ đơn từ 450.000đ', kieu: 'flat', giatri: 50000, toitieu: 450000 },
        CHAMSOC10: { ma: 'CHAMSOC10', mota: 'Giảm 10% (tối đa 80.000đ)', kieu: 'percent', giatri: 10, toida: 80000, toitieu: 100000 }
    };

    const NGAN_HANG_VIETQR = {
        nganHang: 'Agribank',
        chuTaiKhoan: 'LAM NGUYEN NHAT DUY',
        soTaiKhoan: '7404205175793',
        duongDanQR: `${DUONG_DAN_GOC}assets/payment/vietqr-agribank.png`
    };

    function dongBoCauHinhTuCSDL() {
        if (typeof DuLieuUngDung.taiMaUuDai === 'function') {
            const tuCSDL = DuLieuUngDung.taiMaUuDai();
            if (tuCSDL && typeof tuCSDL === 'object' && Object.keys(tuCSDL).length > 0) {
                Object.keys(MA_UU_DAI_MUA_SAM).forEach(k => { delete MA_UU_DAI_MUA_SAM[k]; });
                Object.assign(MA_UU_DAI_MUA_SAM, tuCSDL);
            }
        }
        if (typeof DuLieuUngDung.taiThongTinCoSo === 'function') {
            const coSo = DuLieuUngDung.taiThongTinCoSo();
            if (coSo && typeof coSo === 'object') {
                if (coSo.nganHang) NGAN_HANG_VIETQR.nganHang = coSo.nganHang;
                if (coSo.chuTaiKhoan) NGAN_HANG_VIETQR.chuTaiKhoan = coSo.chuTaiKhoan;
                if (coSo.soTaiKhoan) NGAN_HANG_VIETQR.soTaiKhoan = coSo.soTaiKhoan;
                if (coSo.duongDanQR) {
                    NGAN_HANG_VIETQR.duongDanQR = typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
                        ? DuLieuUngDung.chuanHoaDuongDanAnh(coSo.duongDanQR)
                        : `${DUONG_DAN_GOC}${coSo.duongDanQR}`;
                }
            }
        }
    }
    dongBoCauHinhTuCSDL();

    function tinhGiamGiaMaUuDai(maNhap, tamTinh) {
        const maChuan = String(maNhap || '').trim().toUpperCase();
        const cauHinh = MA_UU_DAI_MUA_SAM[maChuan];
        const tong = Math.max(0, Number(tamTinh || 0));
        if (!cauHinh || tong <= 0) {
            return { hopLe: false, ma: maChuan, giam: 0, thongBao: maChuan ? 'Mã ưu đãi chưa hợp lệ hoặc chưa đạt giá trị tối thiểu.' : '' };
        }
        if (tong < cauHinh.toitieu) {
            return {
                hopLe: false,
                ma: maChuan,
                giam: 0,
                thongBao: `Mã ${maChuan} áp dụng cho đơn từ ${dinhDangTienTe(cauHinh.toitieu)}.`
            };
        }
        let soTienGiam = cauHinh.kieu === 'percent'
            ? Math.round((tong * cauHinh.giatri) / 100)
            : cauHinh.giatri;
        if (cauHinh.toida) soTienGiam = Math.min(soTienGiam, cauHinh.toida);
        soTienGiam = Math.min(soTienGiam, tong);
        return { hopLe: true, ma: maChuan, giam: soTienGiam, mota: cauHinh.mota, thongBao: `Đã áp dụng ${maChuan} (-${dinhDangTienTe(soTienGiam)})` };
    }

    function saoChepVanBan(noiDung, nhanThongBao) {
        if (!noiDung) return;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(noiDung).then(function() {
                hienThongBaoNho(nhanThongBao || 'Đã sao chép thông tin.');
            }).catch(function() {
                hienThongBaoNho(nhanThongBao || 'Đã sao chép thông tin.');
            });
            return;
        }
        const tam = document.createElement('textarea');
        tam.value = noiDung;
        document.body.appendChild(tam);
        tam.select();
        try {
            document.execCommand('copy');
        } catch (err) {
            // Bỏ qua nếu trình duyệt chặn execCommand
        }
        document.body.removeChild(tam);
        hienThongBaoNho(nhanThongBao || 'Đã sao chép thông tin.');
    }

    function dinhDangTienTe(soTien) {
        return Number(soTien || 0).toLocaleString('vi-VN') + 'đ';
    }

    function layHoSoDaLuu() {
        if (!nguoiDungHienTai) {
            return { email: '', hoten: '', sodienthoai: '', ngaysinh: '', diachi: '', anhdaidien: '' };
        }
        const danhSachND = DuLieuUngDung.taiNguoiDung();
        const banGhiND = danhSachND.find(nd =>
            nd && nd.vaitro === 'khachhang' &&
            (nd.email || '').toLowerCase() === (nguoiDungHienTai.email || '').toLowerCase()
        );

        let duPhong = {};
        try {
            const cu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG));
            if (cu && (!cu.email || cu.email.toLowerCase() === (nguoiDungHienTai.email || '').toLowerCase())) {
                duPhong = cu;
            }
        } catch (loi) {
            duPhong = {};
        }

        const dinhDanhLaSdt = /^0\d{8,10}$/.test(nguoiDungHienTai.email || '');
        const nguon = banGhiND || {};
        return {
            email: nguoiDungHienTai.email || '',
            hoten: nguon.hoten || duPhong.hoten || nguoiDungHienTai.hoten || '',
            sodienthoai: nguon.sodienthoai || duPhong.sodienthoai || (dinhDanhLaSdt ? nguoiDungHienTai.email : ''),
            ngaysinh: nguon.ngaysinh || duPhong.ngaysinh || '',
            diachi: nguon.diachi || duPhong.diachi || '',
            anhdaidien: nguon.anhdaidien !== undefined ? nguon.anhdaidien : (duPhong.anhdaidien || '')
        };
    }

    function luuHoSoKhachHang(duLieuHoSo) {
        if (!nguoiDungHienTai) return false;
        const danhSachND = DuLieuUngDung.taiNguoiDung();
        const viTri = danhSachND.findIndex(nd =>
            nd && nd.vaitro === 'khachhang' &&
            (nd.email || '').toLowerCase() === (nguoiDungHienTai.email || '').toLowerCase()
        );

        if (viTri !== -1) {
            danhSachND[viTri].hoten = duLieuHoSo.hoten;
            danhSachND[viTri].sodienthoai = duLieuHoSo.sodienthoai;
            danhSachND[viTri].ngaysinh = duLieuHoSo.ngaysinh;
            danhSachND[viTri].diachi = duLieuHoSo.diachi;
            danhSachND[viTri].anhdaidien = duLieuHoSo.anhdaidien;
            if (!DuLieuUngDung.luuNguoiDung(danhSachND)) {
                return false;
            }
        }

        try {
            localStorage.setItem(KHOA_HOSO_KHACHHANG, JSON.stringify(duLieuHoSo));
        } catch (loi) {
            return false;
        }

        DuLieuUngDung.datNguoiDungHienTai({
            hoten: duLieuHoSo.hoten,
            email: nguoiDungHienTai.email,
            vaitro: nguoiDungHienTai.vaitro
        });
        nguoiDungHienTai.hoten = duLieuHoSo.hoten;
        return true;
    }

    function hienThiXemTruocAnh(duongDan, ten) {
        if (!xemTruocAnh) return;
        xemTruocAnh.innerHTML = '';
        xemTruocAnh.appendChild(GiaoDien.taoAnhDaiDienDOM(duongDan, ten || 'Khách hàng', 88));
        if (nutXoaAnh) {
            nutXoaAnh.classList.toggle('hidden', !duongDan);
        }
    }

    function laBanGhiCuaKhachHienTai(banGhi) {
        if (!banGhi || !nguoiDungHienTai) return false;
        if (!banGhi.emailkhachhang) return true;
        return banGhi.emailkhachhang.toLowerCase() === (nguoiDungHienTai.email || '').toLowerCase();
    }

    function taoTheTrangThaiTrong(loai, loiNhan, nhanNut, idDich) {
        const svg = loai === 'orders'
            ? `<svg viewBox="0 0 120 100" width="96" height="80" fill="none" aria-hidden="true">
                <circle cx="60" cy="50" r="42" fill="#fff1f6"/>
                <rect x="30" y="34" width="60" height="40" rx="8" fill="#ffffff" stroke="#ff4d8d" stroke-width="2.5"/>
                <path d="M44 34v-6a16 16 0 0 1 32 0v6" stroke="#ff4d8d" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M46 54h28M52 63h16" stroke="#fbcfe8" stroke-width="3" stroke-linecap="round"/>
               </svg>`
            : `<svg viewBox="0 0 120 100" width="96" height="80" fill="none" aria-hidden="true">
                <circle cx="60" cy="50" r="42" fill="#eff6ff"/>
                <rect x="34" y="28" width="52" height="54" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
                <rect x="55" y="42" width="10" height="26" rx="3" fill="#ff4d8d"/>
                <rect x="47" y="50" width="26" height="10" rx="3" fill="#ff4d8d"/>
               </svg>`;
        const li = document.createElement('li');
        li.className = 'kh-empty-state';
        li.innerHTML = `
            ${svg}
            <p>${GiaoDien.locMaHtml(loiNhan)}</p>
            <button type="button" class="btn-primary kh-empty-cta">${GiaoDien.locMaHtml(nhanNut)}</button>
        `;
        const nut = li.querySelector('.kh-empty-cta');
        if (nut) {
            nut.addEventListener('click', function() {
                const dich = document.getElementById(idDich);
                if (dich) dich.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
        return li;
    }

    function taoThongTinTrangThaiYeuCau(banGhi, danhTuThuong, nhanHuy, nhanKhoa) {
        const daThuHoi = banGhi.trangthai === 'dathuhoi' || Boolean(banGhi.nguoithuhoi);
        const daXacNhan = !daThuHoi && (banGhi.trangthai === 'daxacnhan' || Boolean(banGhi.nguoixacnhan));
        const thoiGianXacNhan = banGhi.thoigianxacnhan ? new Date(banGhi.thoigianxacnhan).toLocaleString('vi-VN') : '';
        const tenNguoiXacNhan = banGhi.nguoixacnhan || 'Nhân viên';
        const thoiGianThuHoi = banGhi.thoigianthuhoi ? new Date(banGhi.thoigianthuhoi).toLocaleString('vi-VN') : '';
        const tenNguoiThuHoi = banGhi.nguoithuhoi || 'Nhân viên';
        const loiNhanThuHoi = (banGhi.loinhanthuhoi || '').trim();
        const daThanhToan = daXacNhan && banGhi.trangthaithanhtoan === 'dathanhtoan';
        const hinhThucThanhToan = (banGhi.hinhthucthanhtoan || '').trim();
        const thoiGianThanhToan = banGhi.thoigianthanhtoan ? new Date(banGhi.thoigianthanhtoan).toLocaleString('vi-VN') : '';

        const htmlNhanTrangThai = daThuHoi
            ? `<span class="booked-status-pill recalled">Đã thu hồi</span>`
            : (daXacNhan
                ? `<span class="booked-status-pill confirmed">Đã xác nhận</span>`
                : `<span class="booked-status-pill pending">Chờ nhân viên xác nhận</span>`);

        const htmlNhanThanhToan = (daXacNhan && !daThuHoi)
            ? (daThanhToan
                ? `<span class="booked-pay-pill is-paid">✓ Đã thanh toán · ${GiaoDien.locMaHtml(hinhThucThanhToan || 'Hoàn tất')}</span>`
                : `<span class="booked-pay-pill is-unpaid">Chờ thanh toán</span>`)
            : '';

        const ghiChuThanhToan = daThanhToan
            ? ` · Đã thanh toán (${GiaoDien.locMaHtml(hinhThucThanhToan || 'Hoàn tất')}${thoiGianThanhToan ? ` · ${GiaoDien.locMaHtml(thoiGianThanhToan)}` : ''})`
            : '';

        const htmlGhiChu = daThuHoi
            ? `<div class="booked-recalled-note"><div><strong>${danhTuThuong === 'đơn hàng' ? 'Đơn hàng' : 'Dịch vụ'} đã bị thu hồi bởi nhân viên:</strong> ${GiaoDien.locMaHtml(tenNguoiThuHoi)}${thoiGianThuHoi ? ` (${GiaoDien.locMaHtml(thoiGianThuHoi)})` : ''}</div>${loiNhanThuHoi ? `<div style="margin-top:4px;"><strong>Lời nhắn:</strong> ${GiaoDien.locMaHtml(loiNhanThuHoi)}</div>` : ''}</div>`
            : (daXacNhan
                ? `<div class="booked-confirmed-note">Đã xác nhận bởi nhân viên: ${GiaoDien.locMaHtml(tenNguoiXacNhan)}${thoiGianXacNhan ? ` (${GiaoDien.locMaHtml(thoiGianXacNhan)})` : ''} · Không thể ${nhanKhoa}${ghiChuThanhToan}</div>`
                : '');

        const htmlNutHuy = daThuHoi
            ? `<button type="button" class="booked-btn-locked" disabled title="${danhTuThuong === 'đơn hàng' ? 'Đơn hàng' : 'Dịch vụ'} đã bị nhân viên thu hồi">Đã thu hồi</button>`
            : (daXacNhan
                ? `<button type="button" class="booked-btn-locked" disabled title="Nhân viên đã xác nhận ${danhTuongThuong(danhTuThuong)}, không thể ${nhanKhoa}">Không thể ${nhanKhoa}</button>`
                : `<button type="button" class="booked-btn-cancel"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg><span>${nhanHuy}</span></button>`);

        const htmlNutThanhToan = (daXacNhan && !daThuHoi && !daThanhToan)
            ? `<button type="button" class="booked-btn-pay"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg><span>Thanh toán</span></button>`
            : '';

        const moTaTrangThaiChiTiet = daThuHoi
            ? `Đã thu hồi bởi ${tenNguoiThuHoi}`
            : (daXacNhan
                ? (daThanhToan ? `Đã xác nhận (${tenNguoiXacNhan}) · Đã thanh toán (${hinhThucThanhToan || 'Hoàn tất'})` : `Đã xác nhận (${tenNguoiXacNhan}) · Chờ thanh toán`)
                : 'Chờ nhân viên xác nhận');

        return {
            daThuHoi,
            daXacNhan,
            daThanhToan,
            hinhThucThanhToan,
            thoiGianThanhToan,
            thoiGianXacNhan,
            thoiGianThuHoi,
            loiNhanThuHoi,
            htmlNhanTrangThai,
            htmlNhanThanhToan,
            htmlGhiChu,
            htmlNutHuy,
            htmlNutThanhToan,
            moTaTrangThaiChiTiet
        };
    }

    function danhTuongThuong(loai) {
        return loai || 'yêu cầu';
    }

    function chenDongTrangThaiChiTiet(cacDong, thongTin) {
        if (thongTin.daThuHoi) {
            if (thongTin.loiNhanThuHoi) cacDong.splice(2, 0, ['Lời nhắn thu hồi', thongTin.loiNhanThuHoi]);
            if (thongTin.thoiGianThuHoi) cacDong.splice(2, 0, ['Thời gian thu hồi', thongTin.thoiGianThuHoi]);
        } else if (thongTin.daXacNhan) {
            const moTaTT = thongTin.daThanhToan
                ? `Đã thanh toán (${thongTin.hinhThucThanhToan || 'Hoàn tất'}${thongTin.thoiGianThanhToan ? ` · ${thongTin.thoiGianThanhToan}` : ''})`
                : 'Chờ khách hàng thanh toán';
            cacDong.splice(2, 0, ['Thanh toán', moTaTT]);
            if (thongTin.thoiGianXacNhan) {
                cacDong.splice(2, 0, ['Thời gian xác nhận', thongTin.thoiGianXacNhan]);
            }
        }
    }

    function kiemTraChanHuy(mucTieu, danhTuHoa, danhTuThuong, hamTaiLai) {
        if (!mucTieu) return false;
        if (mucTieu.trangthai === 'dathuhoi' || mucTieu.nguoithuhoi) {
            hamTaiLai();
            GiaoDien.canhBao({
                tieude: `${danhTuHoa} đã bị thu hồi`,
                noidung: `${danhTuHoa} này đã được nhân viên "${mucTieu.nguoithuhoi || 'Nhân viên'}" thu hồi.${mucTieu.loinhanthuhoi ? ` Lời nhắn: ${mucTieu.loinhanthuhoi}` : ''}`
            });
            return true;
        }
        if (mucTieu.trangthai === 'daxacnhan' || mucTieu.nguoixacnhan) {
            hamTaiLai();
            GiaoDien.canhBao({
                tieude: `Không thể ${danhTuThuong === 'đơn hàng' ? 'hủy đơn hàng' : 'thu hồi dịch vụ'}`,
                noidung: `${danhTuHoa} này đã được nhân viên "${mucTieu.nguoixacnhan || 'Nhân viên'}" xác nhận nên không thể ${danhTuThuong === 'đơn hàng' ? 'hủy' : 'thu hồi'}.`
            });
            return true;
        }
        return false;
    }

    function capNhatSoLuongDonHang(soLuong) {
        ['hub-order-count', 'stat-order-count'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(soLuong);
        });
    }

    function capNhatSoLuongDichVu(soLuong) {
        ['inline-service-count', 'hub-service-count', 'stat-service-count'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(soLuong);
        });
    }

    function taoTheKhachVangLai(loai, loiNhan, nhanNutXem, idDichXem) {
        const svg = loai === 'orders'
            ? `<svg viewBox="0 0 120 100" width="96" height="80" fill="none" aria-hidden="true"><circle cx="60" cy="50" r="42" fill="#fff1f6"/><rect x="30" y="34" width="60" height="40" rx="8" fill="#ffffff" stroke="#ff4d8d" stroke-width="2.5"/><path d="M44 34v-6a16 16 0 0 1 32 0v6" stroke="#ff4d8d" stroke-width="2.5" stroke-linecap="round"/><path d="M46 54h28M52 63h16" stroke="#fbcfe8" stroke-width="3" stroke-linecap="round"/></svg>`
            : `<svg viewBox="0 0 120 100" width="96" height="80" fill="none" aria-hidden="true"><circle cx="60" cy="50" r="42" fill="#eff6ff"/><rect x="34" y="28" width="52" height="54" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/><rect x="55" y="42" width="10" height="26" rx="3" fill="#ff4d8d"/><rect x="47" y="50" width="26" height="10" rx="3" fill="#ff4d8d"/></svg>`;
        const li = document.createElement('li');
        li.className = 'kh-empty-state';
        li.innerHTML = `
            ${svg}
            <p>${GiaoDien.locMaHtml(loiNhan)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
                <a href="${URL_DANG_NHAP}" class="btn-primary kh-empty-cta" style="text-decoration:none;">Đăng nhập ngay</a>
                <button type="button" class="btn-secondary guest-browse-btn">${GiaoDien.locMaHtml(nhanNutXem)}</button>
            </div>
        `;
        const nutXem = li.querySelector('.guest-browse-btn');
        if (nutXem) {
            nutXem.addEventListener('click', function() {
                const dich = document.getElementById(idDichXem);
                if (dich) dich.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
        return li;
    }

    function hienThiDonHangCuaToi() {
        const danhSachEl = document.getElementById('my-product-orders-list');
        if (!danhSachEl) return;

        if (!daDangNhapKhach) {
            capNhatSoLuongDonHang(0);
            danhSachEl.innerHTML = '';
            danhSachEl.appendChild(
                taoTheKhachVangLai('orders', 'Đăng nhập tài khoản để đặt mua sản phẩm và theo dõi trạng thái đơn hàng.', 'Xem sản phẩm ngay', 'san-pham')
            );
            return;
        }

        const tatCaDon = DuLieuUngDung.taiDonHang();
        const donCuaToi = [];
        tatCaDon.forEach((donHang, chiSoThuc) => {
            if (laBanGhiCuaKhachHienTai(donHang)) {
                donCuaToi.push({ donHang: donHang, chiSoThuc: chiSoThuc });
            }
        });

        capNhatSoLuongDonHang(donCuaToi.length);
        danhSachEl.innerHTML = '';
        if (donCuaToi.length === 0) {
            danhSachEl.appendChild(
                taoTheTrangThaiTrong('orders', 'Hiện ba mẹ chưa có thông tin đơn hàng sản phẩm nào', 'Mua sắm sản phẩm ngay', 'san-pham')
            );
            return;
        }

        const banDoSanPham = new Map();
        DuLieuUngDung.taiSanPham().forEach(sp => {
            if (sp && sp.id) banDoSanPham.set(sp.id, sp);
        });

        donCuaToi.forEach(muc => {
            const dh = muc.donHang;
            const dsSanPham = Array.isArray(dh.danhsachsanpham) ? dh.danhsachsanpham : [];
            const tongSoLuong = dsSanPham.reduce((tong, sp) => tong + (sp.soluong || 1), 0);
            const thoiGianDat = dh.thoigiandat ? new Date(dh.thoigiandat).toLocaleString('vi-VN') : (dh.ngay || '');
            const thongTinTT = taoThongTinTrangThaiYeuCau(dh, 'đơn hàng', 'Hủy đơn', 'hủy đơn');
            const lopTrangThai = thongTinTT.daThuHoi ? ' is-recalled' : (thongTinTT.daXacNhan ? ' is-confirmed' : ' is-pending');

            const li = document.createElement('li');
            li.className = 'booked-detail-card' + lopTrangThai;

            const htmlCacDongSP = dsSanPham.map(sp => {
                const spKhop = sp.id ? banDoSanPham.get(sp.id) : null;
                const anhSP = layAnhSanPham(spKhop || sp);
                const maStr = DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spKhop && spKhop.ma) || sp.id || '');
                const donGia = Number(sp.gia || 0);
                const soLuong = Number(sp.soluong || 1);
                return `
                    <div class="booked-order-item-row">
                        <div class="booked-order-item-left">
                            <img src="${GiaoDien.locMaHtml(anhSP)}" alt="${GiaoDien.locMaHtml(sp.ten || 'Sản phẩm')}" class="booked-order-thumb" decoding="async">
                            <div class="booked-order-item-info">
                                <div class="booked-order-item-name">${GiaoDien.locMaHtml(sp.ten || 'Sản phẩm')}</div>
                                <div class="booked-order-item-sub">
                                    ${maStr ? `<span class="product-code-chip">Mã ${GiaoDien.locMaHtml(maStr)}</span>` : ''}
                                    <span>${dinhDangTienTe(donGia)} × ${soLuong}</span>
                                </div>
                            </div>
                        </div>
                        <span class="booked-order-line-total">${dinhDangTienTe(donGia * soLuong)}</span>
                    </div>
                `;
            }).join('');

            li.innerHTML = `
                <div class="booked-detail-top">
                    <div class="booked-top-left">
                        <span class="booked-icon-badge" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <path d="M16 10a4 4 0 0 1-8 0"></path>
                            </svg>
                        </span>
                        <span class="booked-code-pill">Đơn ${GiaoDien.locMaHtml(dh.madon || '—')}</span>
                        <span class="booked-date-label">${GiaoDien.locMaHtml(thoiGianDat)} · ${tongSoLuong} sản phẩm</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                        ${thongTinTT.htmlNhanTrangThai}
                        ${thongTinTT.htmlNhanThanhToan}
                    </div>
                </div>
                ${thongTinTT.htmlGhiChu}
                <div class="booked-order-items">${htmlCacDongSP || '<div style="color: var(--text-muted); padding: 6px 4px;">Không có chi tiết sản phẩm</div>'}</div>
                <div class="booked-meta-grid">
                    <div class="booked-meta-card">
                        <span class="booked-meta-k">Người nhận</span>
                        <span class="booked-meta-v">${GiaoDien.locMaHtml(dh.tenkhachhang || 'Chưa cập nhật')}</span>
                    </div>
                    <div class="booked-meta-card">
                        <span class="booked-meta-k">Số điện thoại</span>
                        <span class="booked-meta-v">${GiaoDien.locMaHtml(dh.sdtkhachhang || 'Chưa cập nhật')}</span>
                    </div>
                    <div class="booked-meta-card">
                        <span class="booked-meta-k">Giao đến địa chỉ</span>
                        <span class="booked-meta-v">${GiaoDien.locMaHtml(dh.diachigiao || 'Chưa cập nhật')}</span>
                    </div>
                </div>
                <div class="booked-actions-row">
                    <div class="booked-total-wrap">
                        <span class="booked-total-label">Tổng thanh toán</span>
                        <span class="booked-total-price">${dinhDangTienTe(dh.tongtien)}</span>
                        ${dh.magiamgia && Number(dh.tiengiam || 0) > 0 ? `<small class="booked-benefit-count">(Mã ${GiaoDien.locMaHtml(dh.magiamgia)} -${dinhDangTienTe(dh.tiengiam)})</small>` : ''}
                    </div>
                    <div class="booked-btn-group">
                        ${thongTinTT.htmlNutThanhToan}
                        <button type="button" class="booked-btn-detail">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            <span>Chi tiết</span>
                        </button>
                        ${thongTinTT.htmlNutHuy}
                    </div>
                </div>
            `;

            const nutThanhToanDon = li.querySelector('.booked-btn-pay');
            const nutChiTiet = li.querySelector('.booked-btn-detail');
            const nutHuyDon = li.querySelector('.booked-btn-cancel');

            if (nutThanhToanDon) {
                nutThanhToanDon.addEventListener('click', function() {
                    moHopThoaiThanhToan('donhang', dh, muc.chiSoThuc);
                });
            }

            nutChiTiet.addEventListener('click', function() {
                const dongChiTiet = [
                    ['Mã đơn hàng', dh.madon || '—'],
                    ['Trạng thái', thongTinTT.moTaTrangThaiChiTiet],
                    ['Thời gian đặt', thoiGianDat || '—'],
                    ['Người nhận', `${dh.tenkhachhang || 'Chưa cập nhật'} (${dh.sdtkhachhang || 'Chưa có SĐT'})`],
                    ['Địa chỉ giao hàng', dh.diachigiao || 'Chưa cập nhật'],
                    ['Tổng thanh toán', dinhDangTienTe(dh.tongtien)]
                ];
                if (dh.magiamgia && Number(dh.tiengiam || 0) > 0) {
                    dongChiTiet.splice(5, 0, ['Mã ưu đãi', `${dh.magiamgia} (-${dinhDangTienTe(dh.tiengiam)})`]);
                }
                chenDongTrangThaiChiTiet(dongChiTiet, thongTinTT);

                GiaoDien.thanhCong({
                    tieude: `Chi tiết đơn hàng ${dh.madon || ''}`,
                    noidung: 'Thông tin đầy đủ về sản phẩm và địa chỉ giao hàng của đơn đã đặt:',
                    chitiet: dongChiTiet,
                    bang: {
                        tieude: ['Mã SP', 'Sản phẩm', 'Đơn giá', 'SL', 'Thành tiền'],
                        dong: dsSanPham.map(sp => {
                            const spKhop = sp.id ? banDoSanPham.get(sp.id) : null;
                            const maStr = DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spKhop && spKhop.ma) || sp.id || '');
                            const donGia = Number(sp.gia || 0);
                            const soLuong = Number(sp.soluong || 1);
                            return [
                                maStr || '—',
                                sp.ten || '',
                                dinhDangTienTe(donGia),
                                String(soLuong),
                                dinhDangTienTe(donGia * soLuong)
                            ];
                        })
                    }
                });
            });

            if (nutHuyDon) {
                nutHuyDon.addEventListener('click', function() {
                    GiaoDien.xacNhan({
                        tieude: 'Xác nhận hủy đơn hàng',
                        noidung: `Bạn có chắc chắn muốn hủy đơn hàng ${dh.madon || ''} (${dinhDangTienTe(dh.tongtien)}) không?`,
                        loainutxacnhan: 'app-btn-danger',
                        nutxacnhan: 'Hủy đơn',
                        nuthuy: 'Giữ lại',
                        khixacnhan: function() {
                            const moiNhat = DuLieuUngDung.taiDonHang();
                            if (kiemTraChanHuy(moiNhat[muc.chiSoThuc], 'Đơn hàng', 'đơn hàng', hienThiDonHangCuaToi)) return;
                            if (muc.chiSoThuc >= 0 && muc.chiSoThuc < moiNhat.length) {
                                moiNhat.splice(muc.chiSoThuc, 1);
                                DuLieuUngDung.luuDonHang(moiNhat);
                            }
                            hienThiDonHangCuaToi();
                            hienThiLuoiSanPham();
                            GiaoDien.thanhCong({
                                tieude: 'Đã hủy đơn hàng',
                                noidung: `Đơn hàng ${dh.madon || ''} đã được hủy.`
                            });
                        }
                    });
                });
            }

            danhSachEl.appendChild(li);
        });
    }

    function taiDuLieuHoSo() {
        const loiNhacKhach = document.getElementById('guest-profile-prompt');
        const danhSachDichVuDaDat = document.getElementById('my-booked-services-list');

        if (!daDangNhapKhach) {
            if (khungHienThiHoSo) khungHienThiHoSo.classList.add('hidden');
            if (bieuMauHoSo) bieuMauHoSo.classList.add('hidden');
            if (loiNhacKhach) loiNhacKhach.classList.remove('hidden');

            [
                ['guest-bar-login-btn', URL_DANG_NHAP],
                ['guest-hub-login-btn', URL_DANG_NHAP],
                ['guest-hub-register-btn', URL_DANG_KY]
            ].forEach(([id, href]) => {
                const el = document.getElementById(id);
                if (el) el.setAttribute('href', href);
            });

            capNhatSoLuongDichVu(0);
            if (danhSachDichVuDaDat) {
                danhSachDichVuDaDat.innerHTML = '';
                danhSachDichVuDaDat.appendChild(
                    taoTheKhachVangLai('services', 'Đăng nhập tài khoản để đăng ký gói chăm sóc Mẹ & Bé và theo dõi lịch hẹn.', 'Xem các dịch vụ', 'dich-vu')
                );
            }
            hienThiDonHangCuaToi();
            return;
        }

        if (loiNhacKhach) loiNhacKhach.classList.add('hidden');
        if (khungHienThiHoSo && (!bieuMauHoSo || bieuMauHoSo.classList.contains('hidden'))) {
            khungHienThiHoSo.classList.remove('hidden');
        }

        const duLieu = layHoSoDaLuu();
        hienThiHoTen.textContent = duLieu.hoten || 'Chưa cập nhật';
        hienThiSdt.textContent = duLieu.sodienthoai || 'Chưa cập nhật';
        hienThiNgaySinh.textContent = duLieu.ngaysinh || 'Chưa cập nhật';
        hienThiDiaChi.textContent = duLieu.diachi || 'Chưa cập nhật';

        const tenHienThi = duLieu.hoten || nguoiDungHienTai.email || 'Khách hàng';
        if (anhDaiDienHeader) {
            anhDaiDienHeader.innerHTML = '';
            anhDaiDienHeader.appendChild(GiaoDien.taoAnhDaiDienDOM(duLieu.anhdaidien, tenHienThi, 28));
        }
        if (tenNguoiDungHeader) {
            tenNguoiDungHeader.textContent = tenHienThi;
        }
        if (anhDaiDienHoSo) {
            anhDaiDienHoSo.innerHTML = '';
            anhDaiDienHoSo.appendChild(GiaoDien.taoAnhDaiDienDOM(duLieu.anhdaidien, tenHienThi, 88));
        }
        if (tenHoSoHienThi) {
            tenHoSoHienThi.textContent = tenHienThi;
        }

        const tatCaDangKy = DuLieuUngDung.taiDangKyDichVu();

        const mucCuaToi = [];
        tatCaDangKy.forEach((banGhi, chiSoThuc) => {
            if (laBanGhiCuaKhachHienTai(banGhi)) {
                mucCuaToi.push({ banGhi: banGhi, chiSoThuc: chiSoThuc });
            }
        });

        capNhatSoLuongDichVu(mucCuaToi.length);

        danhSachDichVuDaDat.innerHTML = '';
        if (mucCuaToi.length === 0) {
            danhSachDichVuDaDat.appendChild(
                taoTheTrangThaiTrong('services', 'Hiện ba mẹ chưa đăng ký gói dịch vụ chăm sóc nào', 'Xem các gói dịch vụ', 'dich-vu')
            );
        } else {
            const dsDichVu = DuLieuUngDung.taiDichVu();
            const dvTheoId = new Map();
            const dvTheoTen = new Map();
            dsDichVu.forEach(dv => {
                if (!dv) return;
                if (dv.id) dvTheoId.set(dv.id, dv);
                if (dv.ten) dvTheoTen.set(dv.ten.trim().toLowerCase(), dv);
            });

            mucCuaToi.forEach(muc => {
                const banGhi = muc.banGhi;
                const dvKhop = (banGhi.madichvu && dvTheoId.get(banGhi.madichvu)) ||
                    (banGhi.ten && dvTheoTen.get(banGhi.ten.trim().toLowerCase())) || {};
                const nguonAnh = layAnhDichVu(dvKhop);
                const quyenLoi = Array.isArray(dvKhop.quyenloi) ? dvKhop.quyenloi : [];
                const giaThucTeDV = Number(banGhi.gia > 0 ? banGhi.gia : (dvKhop.gia || 0));
                const nhanGia = giaThucTeDV > 0 ? dinhDangTienTe(giaThucTeDV) : 'Liên hệ tư vấn';
                const thoiGianDat = banGhi.thoigiandat ? new Date(banGhi.thoigiandat).toLocaleString('vi-VN') : (banGhi.ngay || '');
                const maDangKy = banGhi.id || 'DV_01';
                const thongTinTT = taoThongTinTrangThaiYeuCau(banGhi, 'dịch vụ', 'Thu hồi', 'thu hồi');
                const lopTrangThai = thongTinTT.daThuHoi ? ' is-recalled' : (thongTinTT.daXacNhan ? ' is-confirmed' : ' is-pending');
                const lichHenStr = [banGhi.ngayhen, banGhi.khunggio].filter(Boolean).join(' · ');
                const danhSachChip = [
                    lichHenStr ? `Lịch hẹn: ${lichHenStr}` : '',
                    dvKhop.danhmuc,
                    dvKhop.doituong,
                    dvKhop.diadiem,
                    dvKhop.thoiluong
                ].filter(Boolean);

                const li = document.createElement('li');
                li.className = 'booked-detail-card' + lopTrangThai;

                li.innerHTML = `
                    <div class="booked-detail-top">
                        <div class="booked-top-left">
                            <span class="booked-icon-badge is-service" aria-hidden="true">
                                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                </svg>
                            </span>
                            <span class="booked-code-pill">Mã ${GiaoDien.locMaHtml(maDangKy)}</span>
                            <span class="booked-date-label">Đăng ký: ${GiaoDien.locMaHtml(thoiGianDat)}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                            ${thongTinTT.htmlNhanTrangThai}
                            ${thongTinTT.htmlNhanThanhToan}
                        </div>
                    </div>
                    ${thongTinTT.htmlGhiChu}
                    <div class="booked-detail-main">
                        <div class="booked-service-left">
                            <img src="${GiaoDien.locMaHtml(nguonAnh)}" alt="${GiaoDien.locMaHtml(banGhi.ten)}" class="booked-thumb" decoding="async">
                            <div>
                                <div class="booked-item-title">${GiaoDien.locMaHtml(banGhi.ten || 'Dịch vụ chăm sóc')}</div>
                                <div class="booked-meta-chips">
                                    ${(danhSachChip.length > 0 ? danhSachChip : ['Dịch vụ chăm sóc Mẹ & Bé']).map(c => `<span class="booked-meta-chip">${GiaoDien.locMaHtml(c)}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="booked-meta-grid${banGhi.diachi ? '' : ' two-cols'}">
                        <div class="booked-meta-card">
                            <span class="booked-meta-k">Khách hàng</span>
                            <span class="booked-meta-v">${GiaoDien.locMaHtml(banGhi.tenkhachhang || duLieu.hoten || 'Chưa cập nhật')}</span>
                        </div>
                        <div class="booked-meta-card">
                            <span class="booked-meta-k">Số điện thoại</span>
                            <span class="booked-meta-v">${GiaoDien.locMaHtml(banGhi.sdtkhachhang || duLieu.sodienthoai || 'Chưa cập nhật')}</span>
                        </div>
                        ${banGhi.diachi ? `
                            <div class="booked-meta-card">
                                <span class="booked-meta-k">Địa chỉ chăm sóc</span>
                                <span class="booked-meta-v">${GiaoDien.locMaHtml(banGhi.diachi)}</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="booked-actions-row">
                        <div class="booked-total-wrap">
                            <span class="booked-total-label">Giá gói dịch vụ</span>
                            <span class="booked-total-price">${nhanGia}${quyenLoi.length > 0 ? ` <small class="booked-benefit-count">(${quyenLoi.length} quyền lợi)</small>` : ''}</span>
                            ${banGhi.magiamgia && Number(banGhi.tiengiam || 0) > 0 ? `<small class="booked-benefit-count">· Mã ${GiaoDien.locMaHtml(banGhi.magiamgia)} (-${dinhDangTienTe(banGhi.tiengiam)})</small>` : ''}
                        </div>
                        <div class="booked-btn-group">
                            ${thongTinTT.htmlNutThanhToan}
                            <button type="button" class="booked-btn-detail">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                <span>Chi tiết</span>
                            </button>
                            ${thongTinTT.htmlNutHuy}
                        </div>
                    </div>
                `;

                const nutThanhToanDV = li.querySelector('.booked-btn-pay');
                const nutChiTietDV = li.querySelector('.booked-btn-detail');
                const nutThuHoiDV = li.querySelector('.booked-btn-cancel');

                if (nutThanhToanDV) {
                    nutThanhToanDV.addEventListener('click', function() {
                        moHopThoaiThanhToan('dichvu', banGhi, muc.chiSoThuc, giaThucTeDV);
                    });
                }

                nutChiTietDV.addEventListener('click', function() {
                    const danhSachChiTiet = [
                        ['Mã đăng ký', maDangKy],
                        ['Trạng thái', thongTinTT.moTaTrangThaiChiTiet],
                        ['Ngày giờ đăng ký', thoiGianDat || '—'],
                        ['Giá gói', nhanGia],
                        ['Thời lượng', dvKhop.thoiluong || 'Linh hoạt'],
                        ['Khách hàng', `${banGhi.tenkhachhang || duLieu.hoten || 'Chưa cập nhật'} (${banGhi.sdtkhachhang || duLieu.sodienthoai || 'Chưa có SĐT'})`],
                        ['Mô tả', dvKhop.mota || dvKhop.motangan || 'Đang cập nhật']
                    ];
                    if (lichHenStr) danhSachChiTiet.splice(3, 0, ['Lịch hẹn dự kiến', lichHenStr]);
                    if (banGhi.diachi) danhSachChiTiet.splice(danhSachChiTiet.length - 1, 0, ['Địa chỉ chăm sóc', banGhi.diachi]);
                    chenDongTrangThaiChiTiet(danhSachChiTiet, thongTinTT);

                    GiaoDien.hoSo({
                        anhdaidien: nguonAnh,
                        hoten: banGhi.ten || 'Dịch vụ chăm sóc',
                        phude: [dvKhop.danhmuc, dvKhop.doituong, dvKhop.diadiem].filter(Boolean).join(' · ') || 'Thông tin dịch vụ đã đăng ký',
                        chitiet: danhSachChiTiet,
                        cacphan: [
                            {
                                tieude: `Quyền lợi đi kèm (${quyenLoi.length})`,
                                bang: quyenLoi.length > 0 ? {
                                    tieude: ['STT', 'Nội dung quyền lợi'],
                                    dong: quyenLoi.map((ql, i) => [String(i + 1), ql])
                                } : null,
                                trong: 'Đang cập nhật quyền lợi chi tiết.'
                            }
                        ]
                    });
                });

                if (nutThuHoiDV) {
                    nutThuHoiDV.addEventListener('click', function() {
                        GiaoDien.xacNhan({
                            tieude: 'Xác nhận thu hồi dịch vụ',
                            noidung: `Bạn có chắc chắn muốn thu hồi dịch vụ "${banGhi.ten}" (${maDangKy}) không?`,
                            loainutxacnhan: 'app-btn-danger',
                            nutxacnhan: 'Thu hồi',
                            nuthuy: 'Hủy',
                            khixacnhan: function() {
                                const moiNhat = DuLieuUngDung.taiDangKyDichVu();
                                if (kiemTraChanHuy(moiNhat[muc.chiSoThuc], 'Dịch vụ', 'dịch vụ', taiDuLieuHoSo)) return;
                                if (muc.chiSoThuc >= 0 && muc.chiSoThuc < moiNhat.length) {
                                    moiNhat.splice(muc.chiSoThuc, 1);
                                }
                                if (!DuLieuUngDung.luuDangKyDichVu(moiNhat)) {
                                    GiaoDien.loi({
                                        tieude: 'Lỗi lưu dữ liệu',
                                        noidung: 'Không thể cập nhật danh sách dịch vụ.'
                                    });
                                    return;
                                }
                                taiDuLieuHoSo();
                                if (typeof hienThiLuoiDichVu === 'function') {
                                    hienThiLuoiDichVu();
                                }
                                GiaoDien.thanhCong({
                                    tieude: 'Đã thu hồi dịch vụ',
                                    noidung: `Dịch vụ "${banGhi.ten}" (${maDangKy}) đã được thu hồi khỏi danh sách.`
                                });
                            }
                        });
                    });
                }

                danhSachDichVuDaDat.appendChild(li);
            });
        }

        hienThiDonHangCuaToi();
    }

    let dangHienHopThuHoi = false;

    function taoKhoaThongBaoThuHoi(loai, banGhi) {
        if (!banGhi) return '';
        if (loai === 'dichvu') {
            return `dichvu|${banGhi.id || ''}|${banGhi.thoigianthuhoi || ''}|${banGhi.ten || ''}`;
        }
        return `donhang|${banGhi.madon || ''}|${banGhi.thoigianthuhoi || ''}`;
    }

    function kiemTraThongBaoThuHoiChuaXem() {
        if (!daDangNhapKhach || dangHienHopThuHoi || document.querySelector('.app-modal-overlay')) return;

        const danhSachDV = DuLieuUngDung.taiDangKyDichVu();
        const danhSachDon = DuLieuUngDung.taiDonHang();
        const khoaDichVuDaHien = new Set();
        const khoaDonDaHien = new Set();
        const cacDong = [];

        danhSachDV.forEach(dk => {
            if (!dk || !laBanGhiCuaKhachHienTai(dk)) return;
            const daThuHoi = dk.trangthai === 'dathuhoi' || Boolean(dk.nguoithuhoi);
            if (!daThuHoi || dk.khachdaxemthuhoi !== false) return;
            khoaDichVuDaHien.add(taoKhoaThongBaoThuHoi('dichvu', dk));
            cacDong.push([
                'Dịch vụ',
                `${dk.id ? `[${dk.id}] ` : ''}${dk.ten || 'Dịch vụ'}`,
                dk.nguoithuhoi || 'Nhân viên',
                (dk.loinhanthuhoi || '').trim() || 'Không có lời nhắn',
                dk.thoigianthuhoi ? new Date(dk.thoigianthuhoi).toLocaleString('vi-VN') : (dk.ngay || '—')
            ]);
        });

        danhSachDon.forEach(dh => {
            if (!dh || !laBanGhiCuaKhachHienTai(dh)) return;
            const daThuHoi = dh.trangthai === 'dathuhoi' || Boolean(dh.nguoithuhoi);
            if (!daThuHoi || dh.khachdaxemthuhoi !== false) return;
            khoaDonDaHien.add(taoKhoaThongBaoThuHoi('donhang', dh));
            const tomTatSP = Array.isArray(dh.danhsachsanpham) && dh.danhsachsanpham.length
                ? dh.danhsachsanpham.map(sp => `${sp.ten || 'Sản phẩm'} ×${sp.soluong || 1}`).join(', ')
                : 'Đơn sản phẩm';
            cacDong.push([
                'Đơn hàng SP',
                `${dh.madon ? `[${dh.madon}] ` : ''}${tomTatSP}`,
                dh.nguoithuhoi || 'Nhân viên',
                (dh.loinhanthuhoi || '').trim() || 'Không có lời nhắn',
                dh.thoigianthuhoi ? new Date(dh.thoigianthuhoi).toLocaleString('vi-VN') : (dh.ngay || '—')
            ]);
        });

        if (!cacDong.length) return;

        dangHienHopThuHoi = true;
        GiaoDien.canhBao({
            tieude: 'Thông báo thu hồi đơn hàng / dịch vụ',
            noidung: `Nhân viên vừa thu hồi ${cacDong.length} mục đã xác nhận trước đó của bạn. Vui lòng xem chi tiết và lời nhắn bên dưới:`,
            bang: {
                tieude: ['Loại', 'Mục bị thu hồi', 'Nhân viên', 'Lời nhắn', 'Thời gian'],
                dong: cacDong
            },
            nutdong: 'Tôi đã hiểu',
            khidong: function() {
                dangHienHopThuHoi = false;
                const danhDauDaXem = (tapKhoa, hamTai, hamLuu, loai) => {
                    if (tapKhoa.size === 0) return;
                    const moiNhat = hamTai();
                    let daSua = false;
                    moiNhat.forEach(rec => {
                        if (!rec || !laBanGhiCuaKhachHienTai(rec)) return;
                        const daThuHoi = rec.trangthai === 'dathuhoi' || Boolean(rec.nguoithuhoi);
                        if (daThuHoi && rec.khachdaxemthuhoi === false && tapKhoa.has(taoKhoaThongBaoThuHoi(loai, rec))) {
                            rec.khachdaxemthuhoi = true;
                            daSua = true;
                        }
                    });
                    if (daSua) hamLuu(moiNhat);
                };
                danhDauDaXem(khoaDichVuDaHien, DuLieuUngDung.taiDangKyDichVu, DuLieuUngDung.luuDangKyDichVu, 'dichvu');
                danhDauDaXem(khoaDonDaHien, DuLieuUngDung.taiDonHang, DuLieuUngDung.luuDonHang, 'donhang');
            }
        });
    }

    taiDuLieuHoSo();
    if (!daDangNhapKhach) {
        chuyenTabThongTin('offers');
    } else {
        kiemTraThongBaoThuHoiChuaXem();
    }

    if (nutSuaHoSo) {
        nutSuaHoSo.addEventListener('click', function() {
            if (!daDangNhapKhach) {
                yeuCauDangNhap('chỉnh sửa thông tin cá nhân');
                return;
            }
            const daLuu = layHoSoDaLuu();
            nhapHoTen.value = hienThiHoTen.textContent !== 'Chưa cập nhật' ? hienThiHoTen.textContent : '';
            nhapSdt.value = hienThiSdt.textContent !== 'Chưa cập nhật' ? hienThiSdt.textContent : '';
            nhapNgaySinh.value = hienThiNgaySinh.textContent !== 'Chưa cập nhật' ? hienThiNgaySinh.textContent : '';
            nhapDiaChi.value = hienThiDiaChi.textContent !== 'Chưa cập nhật' ? hienThiDiaChi.textContent : '';

            anhDaiDienTam = daLuu.anhdaidien || '';
            hienThiXemTruocAnh(anhDaiDienTam, nhapHoTen.value || 'Khách hàng');

            khungHienThiHoSo.classList.add('hidden');
            bieuMauHoSo.classList.remove('hidden');
        });
    }

    nutHuySuaHoSo.addEventListener('click', function() {
        anhDaiDienTam = '';
        bieuMauHoSo.classList.add('hidden');
        khungHienThiHoSo.classList.remove('hidden');
    });

    if (nutChonAnh && chonTepAnh) {
        nutChonAnh.addEventListener('click', function() {
            chonTepAnh.click();
        });

        chonTepAnh.addEventListener('change', function() {
            const tep = chonTepAnh.files && chonTepAnh.files[0];
            if (!tep) return;

            GiaoDien.docTepAnh(tep, 256)
                .then(function(duLieuAnh) {
                    anhDaiDienTam = duLieuAnh;
                    hienThiXemTruocAnh(anhDaiDienTam, nhapHoTen.value || 'Khách hàng');
                })
                .catch(function(loi) {
                    GiaoDien.loi({
                        tieude: 'Không thể tải ảnh đại diện',
                        noidung: loi && loi.message ? loi.message : 'Vui lòng chọn tệp ảnh hợp lệ.'
                    });
                })
                .finally(function() {
                    chonTepAnh.value = '';
                });
        });
    }

    if (nutXoaAnh) {
        nutXoaAnh.addEventListener('click', function() {
            anhDaiDienTam = '';
            hienThiXemTruocAnh('', nhapHoTen.value || 'Khách hàng');
        });
    }

    if (nhapHoTen) {
        nhapHoTen.addEventListener('input', function() {
            if (!anhDaiDienTam) {
                hienThiXemTruocAnh('', nhapHoTen.value || 'Khách hàng');
            }
        });
    }

    bieuMauHoSo.addEventListener('submit', function(e) {
        e.preventDefault();

        const duLieuMoi = {
            email: nguoiDungHienTai.email || '',
            hoten: nhapHoTen.value.trim(),
            sodienthoai: nhapSdt.value.trim(),
            ngaysinh: nhapNgaySinh.value,
            diachi: nhapDiaChi.value.trim(),
            anhdaidien: anhDaiDienTam || ''
        };

        if (!luuHoSoKhachHang(duLieuMoi)) {
            GiaoDien.loi({
                tieude: 'Không thể lưu thông tin',
                noidung: 'Bộ nhớ trình duyệt đã đầy hoặc bị chặn. Vui lòng thử ảnh nhỏ hơn hoặc xóa bớt dữ liệu cũ.'
            });
            return;
        }

        taiDuLieuHoSo();
        bieuMauHoSo.classList.add('hidden');
        khungHienThiHoSo.classList.remove('hidden');

        GiaoDien.thanhCong({
            tieude: 'Cập nhật thông tin thành công',
            noidung: 'Thông tin hồ sơ khách hàng của bạn đã được lưu lại.',
            chitiet: [
                ['Họ và tên', duLieuMoi.hoten || 'Chưa cập nhật'],
                ['Số điện thoại', duLieuMoi.sodienthoai || 'Chưa cập nhật'],
                ['Ngày sinh', duLieuMoi.ngaysinh || 'Chưa cập nhật'],
                ['Địa chỉ', duLieuMoi.diachi || 'Chưa cập nhật']
            ]
        });
    });

    /* Tiện ích bộ lọc và lưới hiển thị dùng chung */
    const ANH_XA_KHOA_LOC = {
        category: 'danhmuc',
        age: 'dotuoi',
        type: 'phanloai',
        shipping: 'vanchuyen',
        target: 'doituong',
        location: 'diadiem'
    };

    function chuanHoaAnhBanner(duongDan) {
        if (!duongDan) return '';
        return typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
            ? DuLieuUngDung.chuanHoaDuongDanAnh(duongDan)
            : (DUONG_DAN_GOC + duongDan);
    }

    function taoBannerQuangCaoLuoi(danhSachSlide, lopPhu, khiNhanBanner, chuKyMs, treKhoiDauMs) {
        const banner = document.createElement('div');
        banner.className = lopPhu ? `product-promo-banner ${lopPhu}` : 'product-promo-banner';
        ganBannerTuDong({
            khungChua: banner,
            danhSachSlide: danhSachSlide,
            chuKyMs: chuKyMs || 4800,
            treKhoiDauMs: treKhoiDauMs || 0,
            lopCacCham: 'promo-dots',
            lopCham: 'promo-dot',
            taoNoiDungSlide: slide => {
                const anhChinh = chuanHoaAnhBanner(slide.hinhChinh || slide.hinhanh || '');
                const anhPhu = chuanHoaAnhBanner(slide.hinhPhu || '');
                const styleNen = slide.maunen ? ` style="background: ${slide.maunen};"` : '';
                return `
                    <div class="promo-slide-item"${styleNen}>
                        <div class="promo-slide-row">
                            <div class="promo-slide-body">
                                <div class="promo-slide-badge-row">
                                    <span class="promo-slide-badge">${GiaoDien.locMaHtml(slide.nhan)}</span>
                                    ${slide.diemnhan ? `<span class="promo-slide-metric">${GiaoDien.locMaHtml(slide.diemnhan)}</span>` : ''}
                                </div>
                                <div class="promo-slide-heading">${GiaoDien.locMaHtml(slide.tieude)}</div>
                                <p class="promo-slide-sub">${GiaoDien.locMaHtml(slide.mota)}</p>
                                <span class="promo-slide-cta">${GiaoDien.locMaHtml(slide.nut || 'Xem ngay')} &rarr;</span>
                            </div>
                            ${anhChinh ? `
                                <div class="promo-collage">
                                    ${anhPhu ? `<div class="promo-collage-back"><img src="${GiaoDien.locMaHtml(anhPhu)}" alt="Ưu đãi kèm theo" loading="eager"></div>` : ''}
                                    <div class="promo-collage-front"><img src="${GiaoDien.locMaHtml(anhChinh)}" alt="${GiaoDien.locMaHtml(slide.tieude)}" loading="eager"></div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="promo-caption-bar">${GiaoDien.locMaHtml(slide.chuthich)}</div>
                    </div>
                `;
            },
            khiNhanSlide: khiNhanBanner
        });
        return banner;
    }

    function dongBoNutLocGiaoDien(khuVucEl, trangThai) {
        if (!khuVucEl) return;
        khuVucEl.querySelectorAll('.filter-pill').forEach(nut => {
            const loai = nut.getAttribute('data-filter');
            const khoa = ANH_XA_KHOA_LOC[loai] || loai;
            const giaTri = nut.getAttribute('data-value');
            const dangBat = (loai === 'category' && trangThai.danhmuc === giaTri) ||
                (loai !== 'category' && trangThai[khoa] === giaTri);
            nut.classList.toggle('active', dangBat);
        });

        khuVucEl.querySelectorAll('.quick-pill').forEach(nut => {
            const q = nut.getAttribute('data-quick');
            nut.classList.toggle('active', Boolean(trangThai.locnhanh && trangThai.locnhanh[q]));
        });
    }

    function ganSuKienBoLocKhuVuc(cauHinh) {
        const { khuVucEl, trangThai, oTimKiemEl, oSapXepEl, nutDatLai, khiThayDoi, khiDatLai } = cauHinh;
        if (!khuVucEl) return;

        khuVucEl.querySelectorAll('.filter-pill').forEach(nut => {
            nut.addEventListener('click', function() {
                const loai = this.getAttribute('data-filter');
                const khoa = ANH_XA_KHOA_LOC[loai] || loai;
                const giaTri = this.getAttribute('data-value');
                if (loai === 'category') {
                    trangThai.danhmuc = giaTri;
                } else {
                    trangThai[khoa] = (trangThai[khoa] === giaTri) ? '' : giaTri;
                }
                dongBoNutLocGiaoDien(khuVucEl, trangThai);
                khiThayDoi();
            });
        });

        khuVucEl.querySelectorAll('.quick-pill').forEach(nut => {
            nut.addEventListener('click', function() {
                const q = this.getAttribute('data-quick');
                trangThai.locnhanh[q] = !trangThai.locnhanh[q];
                dongBoNutLocGiaoDien(khuVucEl, trangThai);
                khiThayDoi();
            });
        });

        if (nutDatLai) {
            nutDatLai.addEventListener('click', khiDatLai);
        }

        if (oTimKiemEl) {
            oTimKiemEl.addEventListener('input', triHoan(function() {
                trangThai.timkiem = oTimKiemEl.value;
                khiThayDoi();
            }, 120));
        }

        if (oSapXepEl) {
            oSapXepEl.addEventListener('change', function() {
                trangThai.sapxep = this.value;
                khiThayDoi();
            });
        }
    }

    function hienThiLuoiCuaHang(cauHinh) {
        const {
            luoiEl, demEl, danhSachMuc, nhanSoLuong, loiNhanTrong, idNutDatLaiTrong,
            nhanNutTrong, khiDatLai, taoTheMuc, bannerEl
        } = cauHinh;
        if (!luoiEl) return;

        if (demEl) demEl.textContent = nhanSoLuong;
        luoiEl.innerHTML = '';

        if (danhSachMuc.length === 0) {
            luoiEl.innerHTML = `
                <div class="products-empty">
                    <p style="margin-bottom: 10px;">${GiaoDien.locMaHtml(loiNhanTrong)}</p>
                    <button type="button" id="${idNutDatLaiTrong}" class="btn-primary">${GiaoDien.locMaHtml(nhanNutTrong)}</button>
                </div>
            `;
            const nutDatLai = document.getElementById(idNutDatLaiTrong);
            if (nutDatLai) nutDatLai.addEventListener('click', khiDatLai);
            return;
        }

        const hienBanner = Boolean(bannerEl) && danhSachMuc.length >= 2;
        danhSachMuc.forEach((muc, idx) => {
            const theEl = taoTheMuc(muc);
            if (theEl) {
                theEl.style.setProperty('--stagger-idx', String(Math.min(idx, 10)));
                luoiEl.appendChild(theEl);
            }
            if (hienBanner && idx === 1) {
                luoiEl.appendChild(bannerEl);
            }
        });
    }

    function datLaiTrangThaiBoLoc(cauHinh) {
        const { khuVucEl, trangThai, khoaTuyChon, oTimKiemEl, oSapXepEl, khiHienThiLai } = cauHinh;
        trangThai.danhmuc = 'all';
        (khoaTuyChon || []).forEach(khoa => { trangThai[khoa] = ''; });
        if (trangThai.locnhanh) {
            Object.keys(trangThai.locnhanh).forEach(q => { trangThai.locnhanh[q] = false; });
        }
        trangThai.timkiem = '';
        trangThai.sapxep = 'popular';
        if (oTimKiemEl) oTimKiemEl.value = '';
        if (oSapXepEl) oSapXepEl.value = 'popular';
        dongBoNutLocGiaoDien(khuVucEl, trangThai);
        khiHienThiLai();
    }

    function dongBoHopChiTietDangMo(hopThoaiEl, tenThuocTinh, danhMuc, hamMo) {
        if (!hopThoaiEl || hopThoaiEl.classList.contains('hidden')) return;
        const idDangMo = hopThoaiEl.getAttribute(tenThuocTinh);
        if (!idDangMo) return;
        if (danhMuc.some(muc => muc && muc.id === idDangMo)) {
            hamMo(idDangMo);
        } else {
            hopThoaiEl.classList.add('hidden');
        }
    }

    /* Sản phẩm và giỏ hàng */
    const khuVucSanPham = document.getElementById('san-pham');
    const luoiSanPham = document.getElementById('products-grid');
    const oTimSanPham = document.getElementById('product-search');
    const oSapXepSanPham = document.getElementById('product-sort');
    const demKetQuaSanPham = document.getElementById('product-result-count');
    const nutDatLaiBoLocSP = document.getElementById('btn-reset-filters');

    const huyHieuGioHeader = document.getElementById('header-cart-count');
    const huyHieuGioTrongTrang = document.getElementById('inline-cart-count');
    const nutMoGioHeader = document.getElementById('btn-open-cart');
    const nutMoGioTrongTrang = document.getElementById('btn-open-cart-inline');

    const hopChiTietSanPham = document.getElementById('product-detail-modal');
    const thanHopChiTietSP = document.getElementById('product-detail-body');
    const hopGioHang = document.getElementById('cart-modal');
    const thanHopGioHang = document.getElementById('cart-modal-body');
    const nutDongGioHang = document.getElementById('btn-close-cart');
    const hopDatDichVu = document.getElementById('service-booking-modal');
    const thanHopDatDV = document.getElementById('service-booking-body');
    const nutDongDatDV = document.getElementById('btn-close-service-booking');
    const hopThanhToan = document.getElementById('payment-modal');
    const thanHopThanhToan = document.getElementById('payment-modal-body');
    const nutDongThanhToan = document.getElementById('btn-close-payment');

    const trangThaiLocSanPham = {
        danhmuc: 'all',
        dotuoi: '',
        phanloai: '',
        vanchuyen: '',
        locnhanh: {
            freeship: false,
            rating4: false,
            gift: false,
            discount: false
        },
        timkiem: '',
        sapxep: 'popular'
    };

    const SLIDE_QUANG_CAO_SP = [
        {
            nhan: 'SIÊU HỘI SỮA THÙNG',
            diemnhan: 'ĐẾN -30%',
            tieude: 'Sữa Dinh Dưỡng & Tã Bỉm Chính Hãng',
            mota: 'Aptamil KID, GrowPLUS+, Enfagrow ưu đãi hấp dẫn kèm quà tặng xinh cho bé yêu.',
            nut: 'Săn deal ngay',
            chuthich: 'Freeship 1H nội ô · Aptamil, GrowPLUS+, Huggies & Bobby giảm đến 30%',
            maunen: 'linear-gradient(135deg, #ffe7f1 0%, #fff2e8 55%, #fff8f2 100%)',
            danhmuc: 'Sữa & Dinh dưỡng',
            hinhChinh: 'assets/products/sp-002.jpg',
            hinhPhu: 'assets/products/sp-001.jpg'
        },
        {
            nhan: 'CHĂM SÓC BÉ YÊU',
            diemnhan: 'GIẢM 20%',
            tieude: 'Tã Bỉm Thoáng Mát – Chống Hăm Tối Đa',
            mota: 'Huggies Skin Perfect, Bobby Organic chính hãng giao nhanh 1H để mẹ luôn sẵn tã.',
            nut: 'Chọn bỉm ngay',
            chuthich: 'Combo Tã dán & Tã quần chính hãng tặng thêm khăn ướt Mamamy',
            maunen: 'linear-gradient(135deg, #ffeaf3 0%, #f5ecff 55%, #fff4f8 100%)',
            danhmuc: 'Tã & Bỉm',
            hinhChinh: 'assets/products/sp-004.jpg',
            hinhPhu: 'assets/products/sp-005.jpg'
        },
        {
            nhan: 'BÉ TẬP ĂN DẶM',
            diemnhan: 'BẢO HÀNH 12T',
            tieude: 'Bình Sữa Avent & Máy Hâm Tiệt Trùng',
            mota: 'Bộ đôi bình sữa mô phỏng tự nhiên, máy hâm 2in1 và bột ăn dặm hữu cơ HiPP.',
            nut: 'Khám phá ngay',
            chuthich: 'Chính hãng 100% · Tặng cọ rửa bình & Freeship tận nhà',
            maunen: 'linear-gradient(135deg, #fff1e4 0%, #fff7ed 55%, #e8f8f2 100%)',
            danhmuc: 'Bình sữa & Ăn dặm',
            hinhChinh: 'assets/products/sp-007.jpg',
            hinhPhu: 'assets/products/sp-008.jpg'
        },
        {
            nhan: 'DÀNH CHO MẸ BẦU',
            diemnhan: 'TẶNG 305K',
            tieude: 'Sữa Bầu Morinaga & Máy Hút Sữa Rảnh Tay',
            mota: 'Bổ sung dưỡng chất thai kỳ nhẹ bụng cùng máy hút sữa điện đôi êm ái không dây.',
            nut: 'Chọn mua',
            chuthich: 'Tặng 20 túi trữ sữa trị giá 305K khi mua Máy hút sữa rảnh tay',
            maunen: 'linear-gradient(135deg, #f3ebff 0%, #ffeaf3 55%, #fff3e8 100%)',
            danhmuc: 'Mẹ bầu & Sau sinh',
            hinhChinh: 'assets/products/sp-012.jpg',
            hinhPhu: 'assets/products/sp-011.jpg'
        }
    ];

    function laySoLuongDaBanThucTe() {
        const cacDon = DuLieuUngDung.taiDonHang();
        const banDo = new Map();
        cacDon.forEach(dh => {
            if (!dh || dh.trangthai === 'dathuhoi' || dh.nguoithuhoi || !Array.isArray(dh.danhsachsanpham)) return;
            dh.danhsachsanpham.forEach(sp => {
                if (!sp) return;
                const sl = sp.soluong || 1;
                if (sp.id) banDo.set(sp.id, (banDo.get(sp.id) || 0) + sl);
                if (sp.ma && sp.ma !== sp.id) {
                    banDo.set(sp.ma, (banDo.get(sp.ma) || 0) + sl);
                }
            });
        });
        return banDo;
    }

    function capNhatHuyHieuGioHang(kichHoatHieuUng) {
        const tongSL = daDangNhapKhach
            ? DuLieuUngDung.taiGioHang(nguoiDungHienTai.email).reduce((tong, sp) => tong + (sp.soluong || 1), 0)
            : 0;
        if (huyHieuGioHeader) {
            huyHieuGioHeader.textContent = String(tongSL);
            if (kichHoatHieuUng) {
                huyHieuGioHeader.classList.remove('is-popping');
                void huyHieuGioHeader.offsetWidth;
                huyHieuGioHeader.classList.add('is-popping');
            }
        }
        if (huyHieuGioTrongTrang) huyHieuGioTrongTrang.textContent = String(tongSL);
    }

    function themVaoGioHang(maSanPhamId, soLuongThem) {
        if (!daDangNhapKhach) {
            yeuCauDangNhap('thêm sản phẩm vào giỏ hàng');
            return false;
        }
        const danhSachSP = DuLieuUngDung.taiSanPham();
        const sanPham = danhSachSP.find(sp => sp.id === maSanPhamId);
        if (!sanPham) return false;

        const maSPChuan = DuLieuUngDung.dinhDangMaSanPham(sanPham.ma || sanPham.id);
        const gioHang = DuLieuUngDung.taiGioHang(nguoiDungHienTai.email);
        const daCo = gioHang.find(muc => muc.id === sanPham.id);
        const sl = soLuongThem || 1;
        if (daCo) {
            daCo.soluong = (daCo.soluong || 1) + sl;
            daCo.ma = maSPChuan;
            daCo.gia = sanPham.gia;
            daCo.giagoc = sanPham.giagoc || sanPham.gia;
            daCo.nhangiamgia = sanPham.nhangiamgia || '';
            daCo.quatang = sanPham.quatang || '';
            if (!daCo.hinhanh) {
                daCo.hinhanh = layAnhSanPham(sanPham);
            }
        } else {
            gioHang.push({
                id: sanPham.id,
                ma: maSPChuan,
                ten: sanPham.ten,
                gia: sanPham.gia,
                giagoc: sanPham.giagoc || sanPham.gia,
                nhangiamgia: sanPham.nhangiamgia || '',
                quatang: sanPham.quatang || '',
                hinhanh: layAnhSanPham(sanPham),
                soluong: sl
            });
        }

        if (!DuLieuUngDung.luuGioHang(nguoiDungHienTai.email, gioHang)) {
            GiaoDien.loi({
                tieude: 'Không thể thêm vào giỏ',
                noidung: 'Bộ nhớ trình duyệt đã đầy hoặc bị chặn.'
            });
            return false;
        }
        capNhatHuyHieuGioHang(true);
        hienThongBaoNho(`Đã thêm "${sanPham.ten}" vào giỏ hàng`);
        return true;
    }

    function layAnhSanPham(sp) {
        if (!sp) return DuLieuUngDung.taoHinhMinhHoaSanPham({});
        const tho = sp.hinhanh || sp.image || DuLieuUngDung.taoHinhMinhHoaSanPham(sp);
        return typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
            ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
            : tho;
    }

    function layAnhDichVu(dv) {
        if (!dv) return DuLieuUngDung.taoHinhMinhHoaDichVu({});
        const tho = dv.hinhanh || dv.image || DuLieuUngDung.taoHinhMinhHoaDichVu(dv);
        return typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
            ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
            : tho;
    }

    function moChiTietSanPham(maSanPhamId) {
        if (!hopChiTietSanPham || !thanHopChiTietSP) return;
        const danhSachSP = DuLieuUngDung.taiSanPham();
        const sp = danhSachSP.find(muc => muc.id === maSanPhamId);
        if (!sp) return;

        const banDoDaBan = laySoLuongDaBanThucTe();
        const daBan = banDoDaBan.get(sp.id) || 0;

        thanHopChiTietSP.innerHTML = `
            <div class="product-modal-grid">
                <div class="product-modal-img">
                    <img src="${GiaoDien.locMaHtml(layAnhSanPham(sp))}" alt="${GiaoDien.locMaHtml(sp.ten)}" decoding="async">
                </div>
                <div>
                    <h3 class="product-modal-title">${GiaoDien.locMaHtml(sp.ten)}</h3>
                    <div class="product-modal-price-row">
                        <span class="product-modal-price">${dinhDangTienTe(sp.gia)}</span>
                        ${sp.giagoc > sp.gia ? `<span class="product-modal-old-price">${dinhDangTienTe(sp.giagoc)}</span>` : ''}
                        ${sp.giamgia > 0 ? `<span class="product-discount-pill">-${sp.giamgia}%</span>` : ''}
                    </div>
                    <div class="product-modal-tags">
                        <span class="product-modal-tag">Mã SP: ${GiaoDien.locMaHtml(DuLieuUngDung.dinhDangMaSanPham(sp.ma || sp.id))}</span>
                        <span class="product-modal-tag">${GiaoDien.locMaHtml(sp.danhmuc)}</span>
                        <span class="product-modal-tag">Độ tuổi: ${GiaoDien.locMaHtml(sp.dotuoi)}</span>
                        <span class="product-modal-tag">Phân loại: ${GiaoDien.locMaHtml(sp.phanloai)}</span>
                        <span class="product-modal-tag">${GiaoDien.locMaHtml(sp.vanchuyen)}</span>
                        ${sp.mienphiship ? '<span class="product-modal-tag" style="color:#059669;border-color:#a7f3d0;">Freeship</span>' : ''}
                        ${sp.quatang ? `<span class="product-modal-tag" style="color:#c2410c;border-color:#fed7aa;">Quà tặng: ${GiaoDien.locMaHtml(sp.quatang)}</span>` : ''}
                        <span class="product-modal-tag">★ ${sp.danhgia} · Đã bán ${daBan}</span>
                    </div>
                    <p class="product-modal-desc">${GiaoDien.locMaHtml(sp.mota || '')}</p>
                    <div class="product-modal-actions">
                        <button type="button" id="btn-modal-add-cart" class="btn-primary">Thêm vào giỏ hàng</button>
                        <button type="button" id="btn-modal-buy-now" class="btn-secondary">Mua ngay</button>
                        <button type="button" id="btn-close-product-modal" class="btn-secondary">Đóng</button>
                    </div>
                </div>
            </div>
        `;

        hopChiTietSanPham.setAttribute('data-product-id', maSanPhamId);
        hopChiTietSanPham.classList.remove('hidden');

        document.getElementById('btn-modal-add-cart').addEventListener('click', function() {
            if (!themVaoGioHang(sp.id, 1)) return;
            hopChiTietSanPham.classList.add('hidden');
        });
        document.getElementById('btn-modal-buy-now').addEventListener('click', function() {
            if (!daDangNhapKhach) {
                hopChiTietSanPham.classList.add('hidden');
                moHopThoaiGioHang(sp);
                return;
            }
            if (!themVaoGioHang(sp.id, 1)) return;
            hopChiTietSanPham.classList.add('hidden');
            moHopThoaiGioHang();
        });
        document.getElementById('btn-close-product-modal').addEventListener('click', function() {
            hopChiTietSanPham.classList.add('hidden');
        });
    }

    function timBanGhiThanhToanMoiNhat(loaiYeuCau, banGhiTruyen, chiSoThuc) {
        if (loaiYeuCau === 'donhang') {
            const ds = DuLieuUngDung.taiDonHang();
            let idx = (chiSoThuc >= 0 && chiSoThuc < ds.length && ds[chiSoThuc] && ds[chiSoThuc].madon === banGhiTruyen.madon)
                ? chiSoThuc
                : ds.findIndex(item => item && banGhiTruyen.madon && item.madon === banGhiTruyen.madon);
            return { danhSach: ds, chiSo: idx, banGhi: idx >= 0 ? ds[idx] : null };
        }
        const ds = DuLieuUngDung.taiDangKyDichVu();
        let idx = (chiSoThuc >= 0 && chiSoThuc < ds.length && ds[chiSoThuc] && ds[chiSoThuc].id === banGhiTruyen.id)
            ? chiSoThuc
            : ds.findIndex(item => item && banGhiTruyen.id && item.id === banGhiTruyen.id);
        return { danhSach: ds, chiSo: idx, banGhi: idx >= 0 ? ds[idx] : null };
    }

    function moHopThoaiThanhToan(loaiYeuCau, banGhiTruyen, chiSoThuc, soTienDuPhong) {
        if (!hopThanhToan || !thanHopThanhToan || !banGhiTruyen) return;
        const ketQua = timBanGhiThanhToanMoiNhat(loaiYeuCau, banGhiTruyen, chiSoThuc);
        const banGhi = ketQua.banGhi;
        if (!banGhi) {
            taiDuLieuHoSo();
            GiaoDien.canhBao({ tieude: 'Không tìm thấy yêu cầu', noidung: 'Bản ghi này có thể vừa thay đổi hoặc đã bị hủy.' });
            return;
        }
        const daThuHoi = banGhi.trangthai === 'dathuhoi' || Boolean(banGhi.nguoithuhoi);
        const daXacNhan = !daThuHoi && (banGhi.trangthai === 'daxacnhan' || Boolean(banGhi.nguoixacnhan));
        if (daThuHoi || !daXacNhan) {
            taiDuLieuHoSo();
            GiaoDien.canhBao({
                tieude: daThuHoi ? 'Yêu cầu đã bị thu hồi' : 'Chưa thể thanh toán',
                noidung: daThuHoi
                    ? 'Yêu cầu này đã bị thu hồi bởi nhân viên.'
                    : 'Đơn hàng / dịch vụ cần được nhân viên xác nhận trước khi thực hiện thanh toán.'
            });
            return;
        }
        if (banGhi.trangthaithanhtoan === 'dathanhtoan') {
            taiDuLieuHoSo();
            GiaoDien.thanhCong({
                tieude: 'Đã hoàn tất thanh toán',
                noidung: `Mục này đã được thanh toán qua ${banGhi.hinhthucthanhtoan || 'hệ thống'}.`
            });
            return;
        }

        const maHienThi = loaiYeuCau === 'donhang' ? (banGhi.madon || 'DH') : (banGhi.id || 'DV');
        const tongSanPham = loaiYeuCau === 'donhang'
            ? (banGhi.danhsachsanpham || []).reduce((tong, sp) => tong + Number(sp.soluong || 1), 0)
            : 0;
        const tenTieuDe = loaiYeuCau === 'donhang'
            ? `Đơn hàng ${maHienThi} (${tongSanPham} sản phẩm)`
            : `${banGhi.ten || 'Gói dịch vụ'} (${maHienThi})`;
        const soTienTT = loaiYeuCau === 'donhang'
            ? Number(banGhi.tongtien || soTienDuPhong || 0)
            : Number(banGhi.gia > 0 ? banGhi.gia : (soTienDuPhong || 0));
        const noiDungCK = `TT ${maHienThi}`.replace(/\s+/g, ' ').trim();
        let phuongThucDangChon = 'chuyenkhoan';

        function veNoiDungThanhToan() {
            const chiTietHtml = phuongThucDangChon === 'chuyenkhoan'
                ? `
                    <div class="kh-pay-vietqr-panel">
                        <div class="kh-pay-qr-frame">
                            <img src="${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.duongDanQR)}" alt="Mã VietQR Agribank ${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.chuTaiKhoan)}">
                            <div style="margin-top:6px;font-size:0.74rem;font-weight:700;color:#64748b;">Quét mã bằng ứng dụng Ngân hàng</div>
                        </div>
                        <div class="kh-pay-bank-rows">
                            <div class="kh-pay-bank-row">
                                <span>Ngân hàng</span>
                                <strong>${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.nganHang)} (Napas 24/7)</strong>
                            </div>
                            <div class="kh-pay-bank-row">
                                <span>Chủ tài khoản</span>
                                <strong>${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.chuTaiKhoan)}</strong>
                            </div>
                            <div class="kh-pay-bank-row">
                                <span>Số tài khoản</span>
                                <span style="display:inline-flex;align-items:center;gap:6px;">
                                    <strong style="color:#be185d;">${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.soTaiKhoan)}</strong>
                                    <button type="button" class="kh-btn-copy-mini js-copy-stk">Sao chép</button>
                                </span>
                            </div>
                            <div class="kh-pay-bank-row">
                                <span>Số tiền</span>
                                <strong style="color:#0f172a;">${soTienTT > 0 ? dinhDangTienTe(soTienTT) : 'Theo báo giá tư vấn'}</strong>
                            </div>
                            <div class="kh-pay-bank-row">
                                <span>Nội dung CK</span>
                                <span style="display:inline-flex;align-items:center;gap:6px;">
                                    <strong>${GiaoDien.locMaHtml(noiDungCK)}</strong>
                                    <button type="button" class="kh-btn-copy-mini js-copy-nd">Sao chép</button>
                                </span>
                            </div>
                        </div>
                    </div>
                `
                : `
                    <div class="kh-pay-cash-panel">
                        <strong>Thanh toán tiền mặt trực tiếp:</strong>
                        <p style="margin-top:6px;">
                            Quý khách sẽ thanh toán số tiền <strong>${soTienTT > 0 ? dinhDangTienTe(soTienTT) : 'theo báo giá gói dịch vụ'}</strong> bằng tiền mặt trực tiếp cho ${loaiYeuCau === 'donhang' ? 'nhân viên giao hàng khi nhận đủ sản phẩm' : 'điều dưỡng / nhân viên cơ sở khi hoàn tất buổi chăm sóc'}.
                        </p>
                    </div>
                `;

            thanHopThanhToan.innerHTML = `
                <div class="kh-pay-order-summary">
                    <div>
                        <div style="font-size:0.78rem;color:#64748b;font-weight:600;">${loaiYeuCau === 'donhang' ? 'Thanh toán đơn hàng đã xác nhận' : 'Thanh toán dịch vụ đã xác nhận'}</div>
                        <div style="font-size:0.96rem;font-weight:800;color:#0f172a;margin-top:2px;">${GiaoDien.locMaHtml(tenTieuDe)}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:0.76rem;color:#64748b;">Số tiền cần thanh toán</div>
                        <div style="font-size:1.18rem;font-weight:800;color:var(--primary);">${soTienTT > 0 ? dinhDangTienTe(soTienTT) : 'Liên hệ tư vấn'}</div>
                    </div>
                </div>

                <div class="kh-pay-methods" role="radiogroup" aria-label="Chọn hình thức thanh toán">
                    <button type="button" class="kh-pay-method-card ${phuongThucDangChon === 'tienmat' ? 'active' : ''}" data-pay-method="tienmat">
                        <div class="kh-pay-method-title">💵 Thanh toán Tiền mặt</div>
                        <div class="kh-pay-method-sub">Trả trực tiếp khi nhận hàng hoặc khi điều dưỡng đến chăm sóc</div>
                    </button>
                    <button type="button" class="kh-pay-method-card ${phuongThucDangChon === 'chuyenkhoan' ? 'active' : ''}" data-pay-method="chuyenkhoan">
                        <div class="kh-pay-method-title">🏦 Chuyển khoản VietQR</div>
                        <div class="kh-pay-method-sub">Quét mã QR Agribank · LAM NGUYEN NHAT DUY (7404205175793)</div>
                    </button>
                </div>

                <div id="kh-pay-method-detail">${chiTietHtml}</div>

                <button type="button" id="btn-confirm-payment-submit" class="kh-checkout-cta-btn">
                    ${phuongThucDangChon === 'chuyenkhoan' ? 'TÔI ĐÃ CHUYỂN KHOẢN · XÁC NHẬN THANH TOÁN' : 'XÁC NHẬN THANH TOÁN TIỀN MẶT'}
                </button>
            `;

            thanHopThanhToan.querySelectorAll('[data-pay-method]').forEach(btn => {
                btn.addEventListener('click', function() {
                    phuongThucDangChon = this.getAttribute('data-pay-method') || 'tienmat';
                    veNoiDungThanhToan();
                });
            });

            const nutCopySTK = thanHopThanhToan.querySelector('.js-copy-stk');
            if (nutCopySTK) {
                nutCopySTK.addEventListener('click', function() {
                    saoChepVanBan(NGAN_HANG_VIETQR.soTaiKhoan, `Đã sao chép STK: ${NGAN_HANG_VIETQR.soTaiKhoan}`);
                });
            }
            const nutCopyND = thanHopThanhToan.querySelector('.js-copy-nd');
            if (nutCopyND) {
                nutCopyND.addEventListener('click', function() {
                    saoChepVanBan(noiDungCK, `Đã sao chép nội dung: ${noiDungCK}`);
                });
            }

            const nutXacNhanTT = document.getElementById('btn-confirm-payment-submit');
            if (nutXacNhanTT) {
                nutXacNhanTT.addEventListener('click', function() {
                    const kiemTraLai = timBanGhiThanhToanMoiNhat(loaiYeuCau, banGhiTruyen, chiSoThuc);
                    if (!kiemTraLai.banGhi || kiemTraLai.chiSo < 0) {
                        taiDuLieuHoSo();
                        hopThanhToan.classList.add('hidden');
                        return;
                    }
                    const tenHinhThuc = phuongThucDangChon === 'chuyenkhoan' ? 'Chuyển khoản VietQR' : 'Tiền mặt';
                    const mucLuu = kiemTraLai.danhSach[kiemTraLai.chiSo];
                    mucLuu.trangthaithanhtoan = 'dathanhtoan';
                    mucLuu.hinhthucthanhtoan = tenHinhThuc;
                    mucLuu.sotienthanhtoan = soTienTT;
                    mucLuu.thoigianthanhtoan = new Date().toISOString();
                    mucLuu.noidungthanhtoan = phuongThucDangChon === 'chuyenkhoan' ? noiDungCK : 'Thanh toán tiền mặt';

                    const luuOk = loaiYeuCau === 'donhang'
                        ? DuLieuUngDung.luuDonHang(kiemTraLai.danhSach)
                        : DuLieuUngDung.luuDangKyDichVu(kiemTraLai.danhSach);

                    if (!luuOk) {
                        GiaoDien.loi({ tieude: 'Lỗi lưu thanh toán', noidung: 'Bộ nhớ trình duyệt không thể lưu trạng thái thanh toán.' });
                        return;
                    }

                    hopThanhToan.classList.add('hidden');
                    taiDuLieuHoSo();
                    GiaoDien.thanhCong({
                        tieude: 'Thanh toán thành công!',
                        noidung: `Đã ghi nhận thanh toán cho ${loaiYeuCau === 'donhang' ? 'đơn hàng' : 'dịch vụ'} ${maHienThi}. Nhân viên và chủ cơ sở đã được đồng bộ trạng thái.`,
                        chitiet: [
                            ['Mã yêu cầu', maHienThi],
                            ['Hình thức thanh toán', tenHinhThuc],
                            ['Số tiền', soTienTT > 0 ? dinhDangTienTe(soTienTT) : 'Theo báo giá'],
                            ['Trạng thái', 'Đã thanh toán']
                        ]
                    });
                });
            }
        }

        veNoiDungThanhToan();
        hopThanhToan.classList.remove('hidden');
    }

    function ketXuatKhungMuaDat2Cot(cauHinh) {
        const {
            khungNoiDung,
            loai,
            trangThai,
            layDanhSachMuc,
            tieuDeBang,
            tenCotGiua,
            nhanDiaChi,
            nhanNutDiaChiTrong,
            chuBannerCam,
            chuCtaKhach,
            chuCtaThanhVien,
            khiXacNhan,
            khiXoaTatCa,
            quyenLoiDichVu
        } = cauHinh;

        function veLaiToanBo() {
            const danhSachMuc = layDanhSachMuc();
            const soDaChon = danhSachMuc.filter(m => m.dachon !== false).length;
            const tatCaDuocChon = danhSachMuc.length > 0 && soDaChon === danhSachMuc.length;

            let tongGoc = 0;
            let tamTinhSauSale = 0;
            danhSachMuc.forEach(m => {
                if (m.dachon === false) return;
                const sl = Math.max(1, Number(m.soluong || 1));
                const donGia = Math.max(0, Number(m.gia || 0));
                const giaGoc = Math.max(donGia, Number(m.giagoc || donGia));
                tongGoc += giaGoc * sl;
                tamTinhSauSale += donGia * sl;
            });

            const giamGiaSanPham = Math.max(0, tongGoc - tamTinhSauSale);
            const ketQuaMa = trangThai.maUuDai ? tinhGiamGiaMaUuDai(trangThai.maUuDai, tamTinhSauSale) : { hopLe: false, ma: '', giam: 0, thongBao: '' };
            const tienGiamMa = ketQuaMa.hopLe ? ketQuaMa.giam : 0;
            const tongCuoi = Math.max(0, tamTinhSauSale - tienGiamMa);
            const chuTongTienHienThi = tongCuoi > 0
                ? dinhDangTienTe(tongCuoi)
                : (loai === 'dichvu' && tamTinhSauSale === 0 && soDaChon > 0 ? 'Báo giá' : '0đ');

            const ttNguoiNhan = trangThai.nguoiNhan || { hoten: '', sodienthoai: '', diachi: '' };
            const daDuDiaChi = Boolean(ttNguoiNhan.hoten.trim() && ttNguoiNhan.sodienthoai.trim() && ttNguoiNhan.diachi.trim());

            const khungDiaChiHtml = trangThai.dangMoDiaChi
                ? `
                    <div class="kh-addr-editor">
                        <input type="text" class="js-addr-name" value="${GiaoDien.locMaHtml(ttNguoiNhan.hoten)}" placeholder="Họ tên người nhận / mẹ và bé...">
                        <input type="tel" class="js-addr-phone" value="${GiaoDien.locMaHtml(ttNguoiNhan.sodienthoai)}" placeholder="Số điện thoại liên hệ...">
                        <input type="text" class="js-addr-line" value="${GiaoDien.locMaHtml(ttNguoiNhan.diachi)}" placeholder="Địa chỉ giao hàng / chăm sóc tại Trà Vinh...">
                        <div style="display:flex;justify-content:flex-end;gap:6px;">
                            <button type="button" class="btn-primary js-save-addr" style="padding:6px 12px;font-size:0.78rem;">Lưu địa chỉ</button>
                        </div>
                    </div>
                `
                : (daDuDiaChi
                    ? `
                        <div class="kh-addr-preview-box">
                            <div><strong>${GiaoDien.locMaHtml(ttNguoiNhan.hoten)}</strong> · ${GiaoDien.locMaHtml(ttNguoiNhan.sodienthoai)}</div>
                            <div style="color:#64748b;margin-top:2px;">${GiaoDien.locMaHtml(ttNguoiNhan.diachi)}</div>
                        </div>
                    `
                    : `
                        <button type="button" class="kh-addr-dashed-btn js-open-addr">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                            <span>${GiaoDien.locMaHtml(nhanNutDiaChiTrong)}</span>
                        </button>
                    `);

            const drawerUuDaiHtml = trangThai.dangMoUuDai
                ? `
                    <div class="kh-voucher-drawer">
                        <div class="kh-voucher-chips">
                            ${Object.keys(MA_UU_DAI_MUA_SAM).map(code => {
                                const info = MA_UU_DAI_MUA_SAM[code];
                                const active = ketQuaMa.hopLe && ketQuaMa.ma === code;
                                return `<button type="button" class="kh-voucher-chip ${active ? 'active' : ''}" data-voucher-code="${code}" title="${GiaoDien.locMaHtml(info.mota)}">${code}</button>`;
                            }).join('')}
                        </div>
                        <div class="kh-voucher-input-row">
                            <input type="text" class="js-voucher-input" value="${GiaoDien.locMaHtml(trangThai.maUuDai || '')}" placeholder="Nhập mã VD: MEVABE20K...">
                            <button type="button" class="btn-primary js-apply-voucher" style="padding:7px 12px;font-size:0.78rem;">Áp dụng</button>
                        </div>
                        ${trangThai.thongBaoUuDai ? `<div style="font-size:0.76rem;color:${ketQuaMa.hopLe ? '#059669' : '#dc2626'};font-weight:600;">${GiaoDien.locMaHtml(trangThai.thongBaoUuDai)}</div>` : ''}
                    </div>
                `
                : (ketQuaMa.hopLe
                    ? `<div style="margin-top:8px;font-size:0.78rem;color:#059669;font-weight:700;">✓ Đã áp dụng ${GiaoDien.locMaHtml(ketQuaMa.ma)} (-${dinhDangTienTe(tienGiamMa)})</div>`
                    : '');

            const dongHangHtml = danhSachMuc.map((m, idx) => {
                const donGia = Math.max(0, Number(m.gia || 0));
                const giaGoc = Math.max(donGia, Number(m.giagoc || donGia));
                const sl = Math.max(1, Number(m.soluong || 1));
                const thanhTien = donGia * sl;
                const cotGiuaHtml = loai === 'sanpham'
                    ? `
                        <div class="kh-qty-stepper">
                            <button type="button" class="btn-qty js-row-dec" data-idx="${idx}" aria-label="Giảm số lượng">−</button>
                            <span class="kh-qty-val">${sl}</span>
                            <button type="button" class="btn-qty js-row-inc" data-idx="${idx}" aria-label="Tăng số lượng">+</button>
                        </div>
                    `
                    : `
                        <div class="kh-service-schedule-col">
                            <input type="date" class="js-svc-date" value="${GiaoDien.locMaHtml(trangThai.ngayhen || '')}" min="${new Date().toISOString().split('T')[0]}" aria-label="Chọn ngày chăm sóc">
                            <select class="js-svc-slot" aria-label="Chọn khung giờ">
                                ${['08:00 - 10:00', '10:00 - 12:00', '14:00 - 16:00', '16:00 - 18:00'].map(slot =>
                                    `<option value="${slot}" ${trangThai.khunggio === slot ? 'selected' : ''}>${slot}</option>`
                                ).join('')}
                            </select>
                        </div>
                    `;

                return `
                    <div class="kh-checkout-row ${loai === 'dichvu' ? 'is-service' : ''}">
                        <div class="kh-checkout-item-main">
                            <input type="checkbox" class="kh-check-input js-row-check" data-idx="${idx}" ${m.dachon !== false ? 'checked' : ''} aria-label="Chọn ${GiaoDien.locMaHtml(m.ten)}">
                            <img src="${GiaoDien.locMaHtml(m.hinhanh)}" alt="${GiaoDien.locMaHtml(m.ten)}" class="kh-checkout-thumb" decoding="async">
                            <div class="kh-checkout-item-text">
                                <div class="kh-checkout-item-name">${GiaoDien.locMaHtml(m.ten)}</div>
                                ${m.tagKhuyenMai ? `<span class="kh-checkout-promo-chip">${GiaoDien.locMaHtml(m.tagKhuyenMai)}</span>` : ''}
                            </div>
                        </div>
                        <div class="kh-checkout-price-col">
                            <span class="kh-price-now">${donGia > 0 ? dinhDangTienTe(donGia) : 'Liên hệ'}</span>
                            ${giaGoc > donGia ? `<span class="kh-price-old">${dinhDangTienTe(giaGoc)}</span>` : ''}
                        </div>
                        <div>${cotGiuaHtml}</div>
                        <div class="kh-checkout-subtotal">${donGia > 0 ? dinhDangTienTe(thanhTien) : 'Báo giá'}</div>
                        <div class="kh-checkout-row-actions">
                            <button type="button" class="kh-icon-action-btn js-row-remove" data-idx="${idx}" title="${loai === 'sanpham' ? 'Xóa khỏi giỏ' : 'Đóng'}" aria-label="Xóa">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                                    <path d="M10 11v6M14 11v6"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            const danhSachQuyenLoi = Array.isArray(quyenLoiDichVu) ? quyenLoiDichVu : [];
            const phanQuyenLoiHtml = loai === 'dichvu' && danhSachQuyenLoi.length > 0
                ? `
                    <div class="kh-service-benefits-strip">
                        <div class="kh-service-benefits-title">Quyền lợi bao gồm trong gói (${danhSachQuyenLoi.length})</div>
                        <div class="kh-service-benefits-pills">
                            ${danhSachQuyenLoi.map(ql => `<span class="kh-service-benefit-pill">✓ ${GiaoDien.locMaHtml(ql)}</span>`).join('')}
                        </div>
                    </div>
                `
                : '';

            khungNoiDung.innerHTML = `
                <div class="kh-checkout-grid">
                    <div class="kh-checkout-left">
                        ${!daDangNhapKhach ? `
                            <div class="kh-member-notice">
                                <span style="font-weight:800;color:#64748b;">ⓘ</span>
                                <span>Đăng nhập để hưởng ưu đãi dành riêng cho thành viên <a href="${URL_DANG_NHAP}">(Đăng nhập ngay)</a></span>
                            </div>
                        ` : ''}

                        <div class="kh-checkout-promo-bar">
                            <span>${GiaoDien.locMaHtml(chuBannerCam)}</span>
                            <button type="button" class="kh-promo-bar-link js-open-voucher-shortcut">xem ngay ›</button>
                        </div>

                        <div class="kh-checkout-table-card">
                            <div class="kh-checkout-thead ${loai === 'dichvu' ? 'is-service' : ''}">
                                <div class="kh-checkout-head-check">
                                    <input type="checkbox" class="kh-check-input js-check-all" ${tatCaDuocChon ? 'checked' : ''} aria-label="Chọn tất cả">
                                    <span>${GiaoDien.locMaHtml(tieuDeBang)}</span>
                                </div>
                                <span style="text-align:right;">Đơn giá</span>
                                <span style="text-align:center;">${GiaoDien.locMaHtml(tenCotGiua)}</span>
                                <span style="text-align:right;">Thành tiền</span>
                                <span></span>
                            </div>
                            <div class="kh-checkout-rows">${dongHangHtml}</div>
                            ${phanQuyenLoiHtml}
                        </div>
                    </div>

                    <aside class="kh-checkout-right">
                        <div class="kh-checkout-side-card">
                            <div class="kh-side-card-head">
                                <span class="kh-side-card-title">${GiaoDien.locMaHtml(nhanDiaChi)}</span>
                                <button type="button" class="kh-side-edit-link js-toggle-addr">${trangThai.dangMoDiaChi ? 'Thu gọn' : 'Thay đổi'}</button>
                            </div>
                            ${khungDiaChiHtml}
                        </div>

                        <div class="kh-checkout-side-card">
                            <div class="kh-side-card-head">
                                <span class="kh-side-card-title">Mã Giảm Giá</span>
                                ${ketQuaMa.hopLe ? `<span style="font-size:0.74rem;font-weight:700;color:#059669;">-${dinhDangTienTe(tienGiamMa)}</span>` : ''}
                            </div>
                            <button type="button" class="kh-voucher-trigger js-toggle-voucher">
                                <span>🎟 Bấm vào để Chọn hoặc Nhập Mã ưu đãi</span>
                            </button>
                            ${drawerUuDaiHtml}
                        </div>

                        <div class="kh-checkout-side-card">
                            <div class="kh-summary-lines">
                                <div class="kh-summary-line">
                                    <span>Tạm tính</span>
                                    <strong>${tongGoc > 0 ? dinhDangTienTe(tongGoc) : '0đ'}</strong>
                                </div>
                                <div class="kh-summary-line">
                                    <span>${loai === 'sanpham' ? 'Giảm giá sản phẩm' : 'Giảm giá gói dịch vụ'}</span>
                                    <span class="is-discount">${giamGiaSanPham > 0 ? '-' + dinhDangTienTe(giamGiaSanPham) : '0đ'}</span>
                                </div>
                                ${tienGiamMa > 0 ? `
                                    <div class="kh-summary-line">
                                        <span>Mã giảm giá (${GiaoDien.locMaHtml(ketQuaMa.ma)})</span>
                                        <span class="is-discount">-${dinhDangTienTe(tienGiamMa)}</span>
                                    </div>
                                ` : ''}
                            </div>

                            <div class="kh-summary-total-block">
                                <span class="kh-summary-total-label">Tổng tiền</span>
                                <div class="kh-summary-total-right">
                                    <span class="kh-summary-total-val">${chuTongTienHienThi}</span>
                                    <span class="kh-summary-vat">(Đã bao gồm VAT)</span>
                                </div>
                            </div>

                            <button type="button" class="kh-checkout-cta-btn js-checkout-submit" ${daDangNhapKhach && soDaChon === 0 ? 'disabled' : ''}>
                                ${daDangNhapKhach ? GiaoDien.locMaHtml(chuCtaThanhVien) : GiaoDien.locMaHtml(chuCtaKhach)}
                            </button>

                            <button type="button" class="kh-checkout-transfer-btn js-toggle-transfer ${trangThai.dangMoChuyenKhoan ? 'is-open' : ''}" aria-expanded="${trangThai.dangMoChuyenKhoan ? 'true' : 'false'}">
                                <span class="kh-transfer-btn-left">
                                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <rect x="3" y="3" width="7" height="7"></rect>
                                        <rect x="14" y="3" width="7" height="7"></rect>
                                        <rect x="3" y="14" width="7" height="7"></rect>
                                        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h1M20 14h1"></path>
                                    </svg>
                                    <span>Thanh toán chuyển khoản</span>
                                </span>
                                <span class="kh-transfer-chevron" aria-hidden="true">${trangThai.dangMoChuyenKhoan ? '▴' : '▾'}</span>
                            </button>

                            ${trangThai.dangMoChuyenKhoan ? `
                                <div class="kh-inline-qr-panel">
                                    <div class="kh-inline-qr-price-row">
                                        <span>Số tiền thanh toán</span>
                                        <strong>${chuTongTienHienThi}</strong>
                                    </div>
                                    <div class="kh-inline-qr-img-wrap">
                                        <img src="${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.duongDanQR)}" alt="Mã VietQR Agribank ${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.chuTaiKhoan)}">
                                    </div>
                                    <div class="kh-inline-qr-meta">
                                        <div><strong>${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.nganHang)}</strong> · ${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.chuTaiKhoan)}</div>
                                        <div class="kh-inline-qr-acct-row">
                                            <span>STK: <strong>${GiaoDien.locMaHtml(NGAN_HANG_VIETQR.soTaiKhoan)}</strong></span>
                                            <button type="button" class="kh-btn-copy-mini js-inline-copy-stk">Sao chép</button>
                                        </div>
                                    </div>
                                </div>
                            ` : ''}

                            ${khiXoaTatCa && daDangNhapKhach ? `<button type="button" class="kh-checkout-clear-btn js-checkout-clear">Xóa toàn bộ giỏ hàng</button>` : ''}
                        </div>
                    </aside>
                </div>
            `;

            const nutCheckAll = khungNoiDung.querySelector('.js-check-all');
            if (nutCheckAll) {
                nutCheckAll.addEventListener('change', function() {
                    const trangThaiMoi = this.checked;
                    if (typeof cauHinh.khiChonTatCa === 'function') cauHinh.khiChonTatCa(trangThaiMoi);
                    veLaiToanBo();
                });
            }

            khungNoiDung.querySelectorAll('.js-row-check').forEach(chk => {
                chk.addEventListener('change', function() {
                    const idx = parseInt(this.getAttribute('data-idx'), 10);
                    if (typeof cauHinh.khiChonMuc === 'function') cauHinh.khiChonMuc(idx, this.checked);
                    veLaiToanBo();
                });
            });

            khungNoiDung.querySelectorAll('.js-row-dec').forEach(btn => {
                btn.addEventListener('click', function() {
                    const idx = parseInt(this.getAttribute('data-idx'), 10);
                    if (typeof cauHinh.khiGiamSL === 'function') cauHinh.khiGiamSL(idx);
                    veLaiToanBo();
                });
            });

            khungNoiDung.querySelectorAll('.js-row-inc').forEach(btn => {
                btn.addEventListener('click', function() {
                    const idx = parseInt(this.getAttribute('data-idx'), 10);
                    if (typeof cauHinh.khiTangSL === 'function') cauHinh.khiTangSL(idx);
                    veLaiToanBo();
                });
            });

            khungNoiDung.querySelectorAll('.js-row-remove').forEach(btn => {
                btn.addEventListener('click', function() {
                    const idx = parseInt(this.getAttribute('data-idx'), 10);
                    if (typeof cauHinh.khiXoaMuc === 'function') cauHinh.khiXoaMuc(idx, veLaiToanBo);
                });
            });

            const inputNgay = khungNoiDung.querySelector('.js-svc-date');
            if (inputNgay) {
                inputNgay.addEventListener('change', function() {
                    trangThai.ngayhen = this.value;
                });
            }
            const selectGio = khungNoiDung.querySelector('.js-svc-slot');
            if (selectGio) {
                selectGio.addEventListener('change', function() {
                    trangThai.khunggio = this.value;
                });
            }

            const moDiaChi = function() {
                trangThai.dangMoDiaChi = !trangThai.dangMoDiaChi;
                veLaiToanBo();
            };
            const nutToggleAddr = khungNoiDung.querySelector('.js-toggle-addr');
            if (nutToggleAddr) nutToggleAddr.addEventListener('click', moDiaChi);
            const nutOpenAddr = khungNoiDung.querySelector('.js-open-addr');
            if (nutOpenAddr) nutOpenAddr.addEventListener('click', moDiaChi);

            const oHoTen = khungNoiDung.querySelector('.js-addr-name');
            const oSdt = khungNoiDung.querySelector('.js-addr-phone');
            const oDiaChi = khungNoiDung.querySelector('.js-addr-line');
            if (oHoTen) oHoTen.addEventListener('input', function() { trangThai.nguoiNhan.hoten = this.value; });
            if (oSdt) oSdt.addEventListener('input', function() { trangThai.nguoiNhan.sodienthoai = this.value; });
            if (oDiaChi) oDiaChi.addEventListener('input', function() { trangThai.nguoiNhan.diachi = this.value; });

            const nutSaveAddr = khungNoiDung.querySelector('.js-save-addr');
            if (nutSaveAddr) {
                nutSaveAddr.addEventListener('click', function() {
                    if (!trangThai.nguoiNhan.hoten.trim() || !trangThai.nguoiNhan.sodienthoai.trim() || !trangThai.nguoiNhan.diachi.trim()) {
                        hienThongBaoNho('Vui lòng điền đầy đủ họ tên, SĐT và địa chỉ.');
                        return;
                    }
                    trangThai.dangMoDiaChi = false;
                    veLaiToanBo();
                });
            }

            const toggleVoucher = function() {
                trangThai.dangMoUuDai = !trangThai.dangMoUuDai;
                veLaiToanBo();
            };
            const nutToggleVoucher = khungNoiDung.querySelector('.js-toggle-voucher');
            if (nutToggleVoucher) nutToggleVoucher.addEventListener('click', toggleVoucher);
            const nutShortcutVoucher = khungNoiDung.querySelector('.js-open-voucher-shortcut');
            if (nutShortcutVoucher) {
                nutShortcutVoucher.addEventListener('click', function() {
                    trangThai.dangMoUuDai = true;
                    veLaiToanBo();
                });
            }

            khungNoiDung.querySelectorAll('.kh-voucher-chip').forEach(chip => {
                chip.addEventListener('click', function() {
                    const ma = this.getAttribute('data-voucher-code') || '';
                    if (trangThai.maUuDai === ma) {
                        trangThai.maUuDai = '';
                        trangThai.thongBaoUuDai = '';
                    } else {
                        trangThai.maUuDai = ma;
                        const kq = tinhGiamGiaMaUuDai(ma, tamTinhSauSale);
                        trangThai.thongBaoUuDai = kq.thongBao;
                    }
                    veLaiToanBo();
                });
            });

            const nutApMa = khungNoiDung.querySelector('.js-apply-voucher');
            if (nutApMa) {
                nutApMa.addEventListener('click', function() {
                    const oMa = khungNoiDung.querySelector('.js-voucher-input');
                    const maNhap = (oMa ? oMa.value : '').trim().toUpperCase();
                    if (!maNhap) {
                        trangThai.maUuDai = '';
                        trangThai.thongBaoUuDai = '';
                        veLaiToanBo();
                        return;
                    }
                    const kq = tinhGiamGiaMaUuDai(maNhap, tamTinhSauSale);
                    trangThai.maUuDai = kq.hopLe ? kq.ma : '';
                    trangThai.thongBaoUuDai = kq.thongBao;
                    veLaiToanBo();
                });
            }

            const nutClearAll = khungNoiDung.querySelector('.js-checkout-clear');
            if (nutClearAll && khiXoaTatCa) {
                nutClearAll.addEventListener('click', khiXoaTatCa);
            }

            const nutToggleChuyenKhoan = khungNoiDung.querySelector('.js-toggle-transfer');
            if (nutToggleChuyenKhoan) {
                nutToggleChuyenKhoan.addEventListener('click', function() {
                    trangThai.dangMoChuyenKhoan = !trangThai.dangMoChuyenKhoan;
                    veLaiToanBo();
                    if (trangThai.dangMoChuyenKhoan) {
                        const bangQR = khungNoiDung.querySelector('.kh-inline-qr-panel');
                        if (bangQR) bangQR.scrollIntoView({ behavior: 'auto', block: 'nearest' });
                    }
                });
            }

            const nutSaoChepSTK = khungNoiDung.querySelector('.js-inline-copy-stk');
            if (nutSaoChepSTK) {
                nutSaoChepSTK.addEventListener('click', function() {
                    saoChepVanBan(NGAN_HANG_VIETQR.soTaiKhoan, `Đã sao chép STK: ${NGAN_HANG_VIETQR.soTaiKhoan}`);
                });
            }

            const nutSubmit = khungNoiDung.querySelector('.js-checkout-submit');
            if (nutSubmit) {
                nutSubmit.addEventListener('click', function() {
                    if (!daDangNhapKhach) {
                        window.location.href = URL_DANG_NHAP;
                        return;
                    }
                    if (!trangThai.nguoiNhan.hoten.trim() || !trangThai.nguoiNhan.sodienthoai.trim() || !trangThai.nguoiNhan.diachi.trim()) {
                        trangThai.dangMoDiaChi = true;
                        veLaiToanBo();
                        hienThongBaoNho('Vui lòng nhập đầy đủ thông tin người nhận và địa chỉ.');
                        const oTrong = khungNoiDung.querySelector('.js-addr-name, .js-addr-phone, .js-addr-line');
                        if (oTrong) oTrong.focus();
                        return;
                    }
                    khiXacNhan({
                        tongGoc,
                        tamTinhSauSale,
                        giamGiaSanPham,
                        maUuDai: ketQuaMa.hopLe ? ketQuaMa.ma : '',
                        tienGiamMa,
                        tongCuoi,
                        nguoiNhan: trangThai.nguoiNhan,
                        ngayhen: trangThai.ngayhen,
                        khunggio: trangThai.khunggio
                    });
                });
            }
        }

        veLaiToanBo();
    }

    function moHopThoaiGioHang(sanPhamXemThu) {
        if (!hopGioHang || !thanHopGioHang) return;
        const tatCaSP = DuLieuUngDung.taiSanPham();
        const banDoSP = new Map(tatCaSP.map(sp => [sp.id, sp]));

        const gioHangBanDau = daDangNhapKhach
            ? DuLieuUngDung.taiGioHang(nguoiDungHienTai.email)
            : (sanPhamXemThu ? [{
                id: sanPhamXemThu.id,
                ma: DuLieuUngDung.dinhDangMaSanPham(sanPhamXemThu.ma || sanPhamXemThu.id),
                ten: sanPhamXemThu.ten,
                gia: sanPhamXemThu.gia,
                giagoc: sanPhamXemThu.giagoc || sanPhamXemThu.gia,
                nhangiamgia: sanPhamXemThu.nhangiamgia || '',
                quatang: sanPhamXemThu.quatang || '',
                hinhanh: layAnhSanPham(sanPhamXemThu),
                soluong: 1
            }] : (tatCaSP[0] ? [{
                id: tatCaSP[0].id,
                ma: DuLieuUngDung.dinhDangMaSanPham(tatCaSP[0].ma || tatCaSP[0].id),
                ten: tatCaSP[0].ten,
                gia: tatCaSP[0].gia,
                giagoc: tatCaSP[0].giagoc || tatCaSP[0].gia,
                nhangiamgia: tatCaSP[0].nhangiamgia || '',
                quatang: tatCaSP[0].quatang || '',
                hinhanh: layAnhSanPham(tatCaSP[0]),
                soluong: 1
            }] : []));

        if (daDangNhapKhach && gioHangBanDau.length === 0) {
            thanHopGioHang.innerHTML = `
                <div style="text-align:center; padding: 36px 16px; color: var(--text-muted); background:#ffffff; border-radius:14px;">
                    <p style="margin-bottom: 14px; font-weight:600;">Giỏ hàng của bạn đang trống.</p>
                    <a href="#san-pham" id="btn-go-shop" class="btn-primary" style="text-decoration:none; display:inline-block;">Chọn mua sản phẩm thiết yếu</a>
                </div>
            `;
            const nutMuaSam = document.getElementById('btn-go-shop');
            if (nutMuaSam) {
                nutMuaSam.addEventListener('click', function() {
                    hopGioHang.classList.add('hidden');
                });
            }
            hopGioHang.classList.remove('hidden');
            return;
        }

        const hoSo = layHoSoDaLuu();
        const trangThai = {
            danhSachTamKhach: !daDangNhapKhach ? gioHangBanDau : null,
            banDoChon: new Map(gioHangBanDau.map(sp => [sp.id, true])),
            dangMoDiaChi: false,
            dangMoUuDai: false,
            dangMoChuyenKhoan: false,
            maUuDai: '',
            thongBaoUuDai: '',
            nguoiNhan: {
                hoten: hoSo.hoten || (nguoiDungHienTai && nguoiDungHienTai.hoten) || '',
                sodienthoai: hoSo.sodienthoai || '',
                diachi: hoSo.diachi || ''
            }
        };

        function layNguonGio() {
            return daDangNhapKhach
                ? DuLieuUngDung.taiGioHang(nguoiDungHienTai.email)
                : (trangThai.danhSachTamKhach || []);
        }

        function luuNguonGio(dsMoi) {
            if (daDangNhapKhach) {
                DuLieuUngDung.luuGioHang(nguoiDungHienTai.email, dsMoi);
                capNhatHuyHieuGioHang();
            } else {
                trangThai.danhSachTamKhach = dsMoi;
            }
        }

        ketXuatKhungMuaDat2Cot({
            khungNoiDung: thanHopGioHang,
            loai: 'sanpham',
            trangThai: trangThai,
            tieuDeBang: 'Sản phẩm',
            tenCotGiua: 'Số lượng',
            nhanDiaChi: 'Địa Chỉ Nhận Hàng',
            nhanNutDiaChiTrong: 'Xác định địa chỉ nhận hàng',
            chuBannerCam: 'T12 - Ưu đãi đặc biệt dành cho đơn hàng từ 99.000đ · Giao siêu tốc 2H',
            chuCtaKhach: 'ĐĂNG NHẬP NGAY ĐỂ MUA HÀNG',
            chuCtaThanhVien: 'XÁC NHẬN ĐẶT MUA',
            layDanhSachMuc: function() {
                return layNguonGio().map(sp => {
                    const spGoc = sp.id ? banDoSP.get(sp.id) : null;
                    const donGia = Number((spGoc && spGoc.gia) || sp.gia || 0);
                    const giaGoc = Number((spGoc && spGoc.giagoc) || sp.giagoc || donGia);
                    const quaTang = (spGoc && spGoc.quatang) || sp.quatang || (spGoc && spGoc.nhangiamgia) || sp.nhangiamgia || '';
                    return {
                        id: sp.id,
                        ma: DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spGoc && spGoc.ma) || sp.id),
                        ten: sp.ten,
                        gia: donGia,
                        giagoc: giaGoc,
                        hinhanh: layAnhSanPham(spGoc || sp),
                        soluong: sp.soluong || 1,
                        tagKhuyenMai: quaTang,
                        dachon: trangThai.banDoChon.get(sp.id) !== false
                    };
                });
            },
            khiChonTatCa: function(trangThaiMoi) {
                layNguonGio().forEach(sp => trangThai.banDoChon.set(sp.id, trangThaiMoi));
            },
            khiChonMuc: function(idx, checked) {
                const ds = layNguonGio();
                if (ds[idx]) trangThai.banDoChon.set(ds[idx].id, checked);
            },
            khiGiamSL: function(idx) {
                const ds = layNguonGio();
                if (!ds[idx]) return;
                if ((ds[idx].soluong || 1) > 1) {
                    ds[idx].soluong = (ds[idx].soluong || 1) - 1;
                } else {
                    if (daDangNhapKhach) {
                        ds.splice(idx, 1);
                    }
                }
                luuNguonGio(ds);
                if (daDangNhapKhach && ds.length === 0) moHopThoaiGioHang();
            },
            khiTangSL: function(idx) {
                const ds = layNguonGio();
                if (!ds[idx]) return;
                ds[idx].soluong = (ds[idx].soluong || 1) + 1;
                luuNguonGio(ds);
            },
            khiXoaMuc: function(idx, veLai) {
                const ds = layNguonGio();
                if (!daDangNhapKhach && ds.length <= 1) {
                    hopGioHang.classList.add('hidden');
                    return;
                }
                ds.splice(idx, 1);
                luuNguonGio(ds);
                if (ds.length === 0) {
                    moHopThoaiGioHang();
                    return;
                }
                veLai();
            },
            khiXoaTatCa: function() {
                DuLieuUngDung.luuGioHang(nguoiDungHienTai.email, []);
                capNhatHuyHieuGioHang();
                moHopThoaiGioHang();
            },
            khiXacNhan: function(ketQua) {
                const gioMoiNhat = layNguonGio();
                const cacMucDuocChon = gioMoiNhat.filter(sp => trangThai.banDoChon.get(sp.id) !== false);
                if (cacMucDuocChon.length === 0) {
                    hienThongBaoNho('Vui lòng chọn ít nhất 1 sản phẩm để đặt mua.');
                    return;
                }

                const cacDonHang = DuLieuUngDung.taiDonHang();
                const maDon = DuLieuUngDung.sinhMaDonHang(cacMucDuocChon, cacDonHang);
                const chuoiNgay = new Date().toLocaleDateString('vi-VN');
                const dsSPChot = cacMucDuocChon.map(sp => {
                    const spKhop = sp.id ? banDoSP.get(sp.id) : null;
                    return {
                        id: sp.id,
                        ma: DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spKhop && spKhop.ma) || sp.id),
                        ten: sp.ten,
                        gia: Number((spKhop && spKhop.gia) || sp.gia || 0),
                        soluong: sp.soluong || 1,
                        hinhanh: layAnhSanPham(spKhop || sp)
                    };
                });

                cacDonHang.unshift({
                    madon: maDon,
                    ngay: chuoiNgay,
                    thoigiandat: new Date().toISOString(),
                    emailkhachhang: nguoiDungHienTai.email || '',
                    tenkhachhang: ketQua.nguoiNhan.hoten.trim(),
                    sdtkhachhang: ketQua.nguoiNhan.sodienthoai.trim(),
                    diachigiao: ketQua.nguoiNhan.diachi.trim(),
                    danhsachsanpham: dsSPChot,
                    trangthai: 'choxacnhan',
                    nguoixacnhan: '',
                    emailxacnhan: '',
                    sdtxacnhan: '',
                    thoigianxacnhan: '',
                    nguoithuhoi: '',
                    emailthuhoi: '',
                    sdtthuhoi: '',
                    thoigianthuhoi: '',
                    loinhanthuhoi: '',
                    khachdaxemthuhoi: false,
                    trangthaithanhtoan: '',
                    hinhthucthanhtoan: '',
                    thoigianthanhtoan: '',
                    magiamgia: ketQua.maUuDai || '',
                    tiengiam: Number(ketQua.tienGiamMa || 0),
                    tamtinh: Number(ketQua.tamTinhSauSale || ketQua.tongCuoi || 0),
                    tongtien: Number(ketQua.tongCuoi || 0)
                });

                if (!DuLieuUngDung.luuDonHang(cacDonHang)) {
                    GiaoDien.loi({
                        tieude: 'Không thể đặt hàng',
                        noidung: 'Bộ nhớ trình duyệt đã đầy hoặc bị chặn.'
                    });
                    return;
                }

                const gioConLai = gioMoiNhat.filter(sp => trangThai.banDoChon.get(sp.id) === false);
                DuLieuUngDung.luuGioHang(nguoiDungHienTai.email, gioConLai);
                capNhatHuyHieuGioHang();
                hopGioHang.classList.add('hidden');
                hienThiDonHangCuaToi();
                hienThiLuoiSanPham();

                const chiTietThanhCong = [
                    ['Mã đơn hàng', maDon],
                    ['Người nhận', `${ketQua.nguoiNhan.hoten.trim()} (${ketQua.nguoiNhan.sodienthoai.trim()})`],
                    ['Địa chỉ giao', ketQua.nguoiNhan.diachi.trim()],
                    ['Tổng thanh toán', dinhDangTienTe(ketQua.tongCuoi)]
                ];
                if (ketQua.maUuDai && ketQua.tienGiamMa > 0) {
                    chiTietThanhCong.splice(3, 0, ['Mã ưu đãi', `${ketQua.maUuDai} (-${dinhDangTienTe(ketQua.tienGiamMa)})`]);
                }

                GiaoDien.thanhCong({
                    tieude: 'Đặt hàng thành công!',
                    noidung: `Đơn hàng ${maDon} đang chờ nhân viên xác nhận. Sau khi nhân viên xác nhận, nút Thanh toán sẽ hiển thị trong mục Đơn hàng của tôi.`,
                    chitiet: chiTietThanhCong,
                    bang: {
                        tieude: ['Mã SP', 'Sản phẩm', 'SL', 'Thành tiền'],
                        dong: dsSPChot.map(sp => [
                            sp.ma || '—',
                            sp.ten,
                            String(sp.soluong || 1),
                            dinhDangTienTe((sp.gia || 0) * (sp.soluong || 1))
                        ])
                    }
                });
            }
        });

        hopGioHang.classList.remove('hidden');
    }

    const bannerLuoiSanPhamEl = taoBannerQuangCaoLuoi(
        SLIDE_QUANG_CAO_SP,
        '',
        function(slide) {
            trangThaiLocSanPham.danhmuc = slide.danhmuc;
            dongBoNutLocGiaoDien(khuVucSanPham, trangThaiLocSanPham);
            hienThiLuoiSanPham();
        },
        4800,
        600
    );

    function taoTheSanPham(sanPham, soDaBan) {
        const the = document.createElement('article');
        the.className = 'product-card';
        const maChuoi = DuLieuUngDung.dinhDangMaSanPham(sanPham.ma || sanPham.id);

        the.innerHTML = `
            <div>
                <div class="product-img-wrap">
                    <img src="${GiaoDien.locMaHtml(layAnhSanPham(sanPham))}" alt="${GiaoDien.locMaHtml(sanPham.ten)}" loading="eager">
                    ${sanPham.nhangiamgia ? `<span class="badge-sale-top">${GiaoDien.locMaHtml(sanPham.nhangiamgia)}</span>` : ''}
                    ${sanPham.nhanthongso ? `<span class="badge-spec-right">${GiaoDien.locMaHtml(sanPham.nhanthongso)}</span>` : ''}
                    ${sanPham.mienphiship ? `<span class="badge-freeship-bottom">FREESHIP</span>` : ''}
                    ${sanPham.quatang ? `<span class="badge-gift-bottom">Quà tặng</span>` : ''}
                </div>
                <h3 class="product-title">${maChuoi ? `<span class="product-code-chip">${GiaoDien.locMaHtml(maChuoi)}</span>` : ''}${GiaoDien.locMaHtml(sanPham.ten)}</h3>
            </div>
            <div>
                <div class="product-meta-row">
                    <span class="product-stars">★★★★★</span>
                    <span>Đã bán ${soDaBan}</span>
                </div>
                <div class="product-price-row">
                    <div class="product-price-group">
                        <span class="product-price">${dinhDangTienTe(sanPham.gia)}</span>
                        ${sanPham.giamgia > 0 ? `<span class="product-discount-pill">-${sanPham.giamgia}%</span>` : ''}
                    </div>
                    <button type="button" class="btn-add-cart" title="Thêm vào giỏ hàng" aria-label="Thêm ${GiaoDien.locMaHtml(sanPham.ten)} vào giỏ">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        const nutGio = the.querySelector('.btn-add-cart');
        nutGio.addEventListener('click', function(e) {
            e.stopPropagation();
            themVaoGioHang(sanPham.id, 1);
        });

        the.addEventListener('click', function() {
            moChiTietSanPham(sanPham.id);
        });

        return the;
    }

    function locDanhSachSanPham(banDoDaBan) {
        const danhSachSP = DuLieuUngDung.taiSanPham();
        const tuKhoa = trangThaiLocSanPham.timkiem.trim().toLowerCase();

        const daLoc = danhSachSP.filter(sp => {
            if (trangThaiLocSanPham.danhmuc !== 'all' && sp.danhmuc !== trangThaiLocSanPham.danhmuc) return false;
            if (trangThaiLocSanPham.dotuoi && sp.dotuoi !== trangThaiLocSanPham.dotuoi) return false;
            if (trangThaiLocSanPham.phanloai && sp.phanloai !== trangThaiLocSanPham.phanloai) return false;
            if (trangThaiLocSanPham.vanchuyen && sp.vanchuyen !== trangThaiLocSanPham.vanchuyen) return false;
            if (trangThaiLocSanPham.locnhanh.freeship && !sp.mienphiship) return false;
            if (trangThaiLocSanPham.locnhanh.rating4 && (sp.danhgia || 0) < 4) return false;
            if (trangThaiLocSanPham.locnhanh.gift && !sp.quatang) return false;
            if (trangThaiLocSanPham.locnhanh.discount && (sp.giamgia || 0) <= 0) return false;
            if (tuKhoa) {
                const chuoiTim = `${sp.ma || sp.id || ''} ${sp.ten} ${sp.danhmuc} ${sp.dotuoi} ${sp.phanloai}`.toLowerCase();
                if (chuoiTim.indexOf(tuKhoa) === -1) return false;
            }
            return true;
        });

        if (trangThaiLocSanPham.sapxep === 'price-asc') {
            daLoc.sort((a, b) => a.gia - b.gia);
        } else if (trangThaiLocSanPham.sapxep === 'price-desc') {
            daLoc.sort((a, b) => b.gia - a.gia);
        } else if (trangThaiLocSanPham.sapxep === 'discount-desc') {
            daLoc.sort((a, b) => (b.giamgia || 0) - (a.giamgia || 0));
        } else if (trangThaiLocSanPham.sapxep === 'bestseller') {
            daLoc.sort((a, b) => (banDoDaBan.get(b.id) || 0) - (banDoDaBan.get(a.id) || 0));
        }

        return daLoc;
    }

    function hienThiLuoiSanPham() {
        const banDoDaBan = laySoLuongDaBanThucTe();
        const daLoc = locDanhSachSanPham(banDoDaBan);
        const nhanDanhMuc = trangThaiLocSanPham.danhmuc && trangThaiLocSanPham.danhmuc !== 'all'
            ? ` · ${trangThaiLocSanPham.danhmuc}`
            : '';
        hienThiLuoiCuaHang({
            luoiEl: luoiSanPham,
            demEl: demKetQuaSanPham,
            danhSachMuc: daLoc,
            nhanSoLuong: `Đang hiển thị ${daLoc.length} sản phẩm${nhanDanhMuc}`,
            loiNhanTrong: 'Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.',
            idNutDatLaiTrong: 'btn-empty-reset-filter',
            nhanNutTrong: 'Xem tất cả sản phẩm',
            khiDatLai: datLaiTatCaBoLocSP,
            taoTheMuc: sp => taoTheSanPham(sp, banDoDaBan.get(sp.id) || 0),
            bannerEl: bannerLuoiSanPhamEl
        });
    }

    function datLaiTatCaBoLocSP() {
        const oTimHeader = document.getElementById('header-search-input');
        if (oTimHeader && oTimHeader.value) oTimHeader.value = '';
        const mucTatCaSP = document.querySelector('#kh-sidebar-menu .kh-sidebar-item[data-side-action="product"][data-value="all"]');
        if (mucTatCaSP) {
            document.querySelectorAll('#kh-sidebar-menu .kh-sidebar-item').forEach(m => m.classList.remove('active'));
            mucTatCaSP.classList.add('active');
        }
        datLaiTrangThaiBoLoc({
            khuVucEl: khuVucSanPham,
            trangThai: trangThaiLocSanPham,
            khoaTuyChon: ['dotuoi', 'phanloai', 'vanchuyen'],
            oTimKiemEl: oTimSanPham,
            oSapXepEl: oSapXepSanPham,
            khiHienThiLai: hienThiLuoiSanPham
        });
    }

    ganSuKienBoLocKhuVuc({
        khuVucEl: khuVucSanPham,
        trangThai: trangThaiLocSanPham,
        oTimKiemEl: oTimSanPham,
        oSapXepEl: oSapXepSanPham,
        nutDatLai: nutDatLaiBoLocSP,
        khiThayDoi: hienThiLuoiSanPham,
        khiDatLai: datLaiTatCaBoLocSP
    });

    if (nutMoGioHeader) nutMoGioHeader.addEventListener('click', function() { moHopThoaiGioHang(); });
    if (nutMoGioTrongTrang) nutMoGioTrongTrang.addEventListener('click', function() { moHopThoaiGioHang(); });
    if (nutDongGioHang) {
        nutDongGioHang.addEventListener('click', function() {
            hopGioHang.classList.add('hidden');
        });
    }
    if (nutDongDatDV) {
        nutDongDatDV.addEventListener('click', function() {
            hopDatDichVu.classList.add('hidden');
        });
    }
    if (nutDongThanhToan) {
        nutDongThanhToan.addEventListener('click', function() {
            hopThanhToan.classList.add('hidden');
        });
    }

    [hopChiTietSanPham, hopGioHang, hopDatDichVu, hopThanhToan].forEach(hop => {
        if (!hop) return;
        hop.addEventListener('click', function(e) {
            if (e.target === hop) {
                hop.classList.add('hidden');
            }
        });
    });

    capNhatHuyHieuGioHang();
    hienThiLuoiSanPham();

    /* Dịch vụ chăm sóc */
    const khuVucDichVu = document.getElementById('dich-vu');
    const luoiDichVu = document.getElementById('services-list-view');
    const oTimDichVu = document.getElementById('service-search');
    const oSapXepDichVu = document.getElementById('service-sort');
    const demKetQuaDichVu = document.getElementById('service-result-count');
    const nutDatLaiBoLocDV = document.getElementById('btn-reset-service-filters');
    const hopChiTietDichVu = document.getElementById('service-detail-modal');
    const thanHopChiTietDV = document.getElementById('service-detail-body');

    const trangThaiLocDichVu = {
        danhmuc: 'all',
        doituong: '',
        diadiem: '',
        locnhanh: {
            atHome: false,
            rating4: false,
            richBenefits: false,
            discount: false
        },
        timkiem: '',
        sapxep: 'popular'
    };

    const SLIDE_QUANG_CAO_DV = [
        {
            nhan: 'CHĂM SÓC BÉ TẠI NHÀ',
            diemnhan: 'TỪ 280K',
            tieude: 'Tắm Bé & Bơi Thủy Liệu Chuẩn Điều Dưỡng',
            mota: 'Điều dưỡng tận tâm vệ sinh rốn, massage tiêu hóa giúp bé khỏe mạnh và ngủ sâu giấc.',
            nut: 'Đặt lịch bé',
            chuthich: 'Ưu đãi các gói Chăm sóc Bé sơ sinh tại nhà & hồ thủy liệu vô trùng 37°C',
            maunen: 'linear-gradient(135deg, #e5f7f1 0%, #f1fbf8 55%, #eef7ff 100%)',
            danhmuc: 'Chăm sóc Bé',
            hinhChinh: 'assets/services/tam-be.jpg',
            hinhPhu: 'assets/services/boi-thuy-lieu.jpg'
        },
        {
            nhan: 'PHỤC HỒI SAU SINH',
            diemnhan: 'CÓ MẶT 1H',
            tieude: 'Massage Bầu, Xông Hơi & Thông Tắc Tia Sữa',
            mota: 'Sóng siêu âm không đau & thảo dược thiên nhiên giúp sữa về nhanh, mẹ khỏe đẹp nhẹ nhàng.',
            nut: 'Đặt cho mẹ',
            chuthich: 'Gói Chăm sóc Mẹ bầu & Mẹ sau sinh trọn gói chuyên sâu tại nhà',
            maunen: 'linear-gradient(135deg, #ffe7f1 0%, #fff2ea 55%, #fff8f4 100%)',
            danhmuc: 'Chăm sóc Mẹ',
            hinhChinh: 'assets/services/thong-sua.jpg',
            hinhPhu: 'assets/services/me-sau-sinh.jpg'
        },
        {
            nhan: 'ĐỒNG HÀNH Y KHOA',
            diemnhan: 'BÁC SĨ 1:1',
            tieude: 'Khám Sức Khỏe Nhi & Tư Vấn Ăn Dặm 1:1',
            mota: 'Theo dõi biểu đồ tăng trưởng, lịch tiêm chủng và xây dựng thực đơn chuẩn khoa học.',
            nut: 'Xem gói 1:1',
            chuthich: 'Dịch vụ Y tế & Dinh dưỡng khoa học đồng hành từng giai đoạn của bé',
            maunen: 'linear-gradient(135deg, #e6f8f2 0%, #fff6ec 55%, #f4fbf8 100%)',
            danhmuc: 'Y tế & Dinh dưỡng',
            hinhChinh: 'assets/services/kham-nhi.jpg',
            hinhPhu: 'assets/services/dinh-duong.jpg'
        },
        {
            nhan: 'CHĂM SÓC TOÀN DIỆN',
            diemnhan: 'CHÍNH QUY',
            tieude: 'Đặt Lịch Linh Hoạt – Phục Vụ Tận Tâm Tại Nhà',
            mota: 'Xem rõ quyền lợi từng gói, giá niêm yết công khai và điều dưỡng xác nhận chỉ trong 1 chạm.',
            nut: 'Khám phá hết',
            chuthich: 'Khám phá trọn bộ 9 gói dịch vụ chăm sóc Mẹ & Bé chuẩn y khoa',
            maunen: 'linear-gradient(135deg, #f1edff 0%, #ffeaf3 55%, #e8f8f2 100%)',
            danhmuc: 'all',
            hinhChinh: 'assets/services/bao-mau.jpg',
            hinhPhu: 'assets/services/xong-hoi.jpg'
        }
    ];

    if (hopChiTietDichVu) {
        hopChiTietDichVu.addEventListener('click', function(e) {
            if (e.target === hopChiTietDichVu) {
                hopChiTietDichVu.classList.add('hidden');
            }
        });
    }

    function laySoLuotDatDichVuThucTe() {
        const cacDangKy = DuLieuUngDung.taiDangKyDichVu();
        const banDo = new Map();
        cacDangKy.forEach(dk => {
            if (!dk || dk.trangthai === 'dathuhoi' || dk.nguoithuhoi) return;
            const khoa = dk.madichvu || dk.ten || '';
            if (!khoa) return;
            banDo.set(khoa, (banDo.get(khoa) || 0) + 1);
        });
        return banDo;
    }

    function moHopThoaiDatDichVu(maDichVuId) {
        if (!hopDatDichVu || !thanHopDatDV) return false;
        const dsDichVu = DuLieuUngDung.taiDichVu();
        const duLieuDV = dsDichVu.find(dv => dv.id === maDichVuId);
        if (!duLieuDV) {
            GiaoDien.canhBao({
                tieude: 'Không thể đăng ký',
                noidung: 'Dịch vụ này vừa được thay đổi. Vui lòng chọn lại dịch vụ.'
            });
            hienThiLuoiDichVu();
            return false;
        }

        const hoSo = layHoSoDaLuu();
        const ngayMacDinh = new Date(Date.now() + 86400000).toISOString().split('T')[0];
        const quyenLoi = Array.isArray(duLieuDV.quyenloi) ? duLieuDV.quyenloi : [];
        const trangThai = {
            daChonDichVu: true,
            dangMoDiaChi: false,
            dangMoUuDai: false,
            dangMoChuyenKhoan: false,
            maUuDai: '',
            thongBaoUuDai: '',
            ngayhen: ngayMacDinh,
            khunggio: '08:00 - 10:00',
            nguoiNhan: {
                hoten: hoSo.hoten || (nguoiDungHienTai && nguoiDungHienTai.hoten) || '',
                sodienthoai: hoSo.sodienthoai || '',
                diachi: hoSo.diachi || ''
            }
        };

        ketXuatKhungMuaDat2Cot({
            khungNoiDung: thanHopDatDV,
            loai: 'dichvu',
            trangThai: trangThai,
            tieuDeBang: 'Dịch vụ',
            tenCotGiua: 'Lịch hẹn',
            nhanDiaChi: 'Địa Chỉ Chăm Sóc',
            nhanNutDiaChiTrong: 'Xác định địa chỉ chăm sóc',
            chuBannerCam: 'T12 - Ưu đãi gói chăm sóc tại nhà · Điều dưỡng chuyên khoa Mẹ & Bé 1:1',
            chuCtaKhach: 'ĐĂNG NHẬP NGAY ĐỂ ĐẶT LỊCH',
            chuCtaThanhVien: 'XÁC NHẬN ĐẶT DỊCH VỤ',
            quyenLoiDichVu: quyenLoi,
            layDanhSachMuc: function() {
                const donGia = Math.max(0, Number(duLieuDV.gia || 0));
                const giaGoc = Math.max(donGia, Number(duLieuDV.giagoc || donGia));
                return [{
                    id: duLieuDV.id,
                    ten: duLieuDV.ten,
                    gia: donGia,
                    giagoc: giaGoc,
                    hinhanh: layAnhDichVu(duLieuDV),
                    soluong: 1,
                    tagKhuyenMai: [duLieuDV.diadiem || 'Tại nhà', duLieuDV.thoiluong, duLieuDV.nhangiamgia].filter(Boolean).join(' · '),
                    dachon: trangThai.daChonDichVu
                }];
            },
            khiChonTatCa: function(trangThaiMoi) {
                trangThai.daChonDichVu = trangThaiMoi;
            },
            khiChonMuc: function(_idx, checked) {
                trangThai.daChonDichVu = checked;
            },
            khiXoaMuc: function() {
                hopDatDichVu.classList.add('hidden');
            },
            khiXacNhan: function(ketQua) {
                if (!trangThai.daChonDichVu) {
                    hienThongBaoNho('Vui lòng chọn gói dịch vụ cần đăng ký.');
                    return;
                }
                const chuoiNgay = new Date().toLocaleDateString('vi-VN');
                const ngayHenChot = ketQua.ngayhen || ngayMacDinh;
                const khungGioChot = ketQua.khunggio || '08:00 - 10:00';
                const dsDaDat = DuLieuUngDung.taiDangKyDichVu();
                const maDangKy = DuLieuUngDung.sinhMaDangKyDichVu(duLieuDV.ten || duLieuDV.id, dsDaDat);
                const giaChot = Number(ketQua.tongCuoi || 0);

                dsDaDat.push({
                    id: maDangKy,
                    madichvu: duLieuDV.id,
                    ten: duLieuDV.ten,
                    ngay: chuoiNgay,
                    ngayhen: ngayHenChot,
                    khunggio: khungGioChot,
                    thoigiandat: new Date().toISOString(),
                    trangthai: 'choxacnhan',
                    nguoixacnhan: '',
                    emailxacnhan: '',
                    sdtxacnhan: '',
                    thoigianxacnhan: '',
                    nguoithuhoi: '',
                    emailthuhoi: '',
                    sdtthuhoi: '',
                    thoigianthuhoi: '',
                    loinhanthuhoi: '',
                    khachdaxemthuhoi: false,
                    trangthaithanhtoan: '',
                    hinhthucthanhtoan: '',
                    thoigianthanhtoan: '',
                    emailkhachhang: nguoiDungHienTai.email || '',
                    tenkhachhang: ketQua.nguoiNhan.hoten.trim(),
                    sdtkhachhang: ketQua.nguoiNhan.sodienthoai.trim(),
                    diachi: ketQua.nguoiNhan.diachi.trim(),
                    magiamgia: ketQua.maUuDai || '',
                    tiengiam: Number(ketQua.tienGiamMa || 0),
                    giagoc: Number(duLieuDV.giagoc || duLieuDV.gia || 0),
                    gia: giaChot
                });

                if (!DuLieuUngDung.luuDangKyDichVu(dsDaDat)) {
                    GiaoDien.loi({
                        tieude: 'Không thể đăng ký dịch vụ',
                        noidung: 'Không thể lưu đăng ký dịch vụ vào cơ sở dữ liệu. Vui lòng thử lại sau.'
                    });
                    return;
                }

                hopDatDichVu.classList.add('hidden');
                taiDuLieuHoSo();
                hienThiLuoiDichVu();

                const chiTiet = [
                    ['Mã đăng ký', maDangKy],
                    ['Dịch vụ', duLieuDV.ten],
                    ['Lịch hẹn dự kiến', `${ngayHenChot} (${khungGioChot})`],
                    ['Địa chỉ', ketQua.nguoiNhan.diachi.trim()],
                    ['Khách hàng', `${ketQua.nguoiNhan.hoten.trim()} (${ketQua.nguoiNhan.sodienthoai.trim()})`]
                ];
                if (giaChot > 0) {
                    chiTiet.splice(2, 0, ['Chi phí gói', dinhDangTienTe(giaChot)]);
                }
                if (ketQua.maUuDai && ketQua.tienGiamMa > 0) {
                    chiTiet.splice(3, 0, ['Mã ưu đãi', `${ketQua.maUuDai} (-${dinhDangTienTe(ketQua.tienGiamMa)})`]);
                }

                GiaoDien.thanhCong({
                    tieude: 'Đăng ký dịch vụ thành công!',
                    noidung: `Mã đăng ký ${maDangKy} đang chờ nhân viên xác nhận. Sau khi xác nhận, nút Thanh toán sẽ mở trong mục Dịch vụ đã đăng ký.`,
                    chitiet: chiTiet
                });
            }
        });

        hopDatDichVu.classList.remove('hidden');
        return true;
    }

    function moChiTietDichVu(maDichVuId) {
        const dsDichVu = DuLieuUngDung.taiDichVu();
        const duLieu = dsDichVu.find(dv => dv.id === maDichVuId);
        if (!duLieu) {
            GiaoDien.canhBao({
                tieude: 'Dịch vụ không tồn tại',
                noidung: 'Dịch vụ này có thể vừa được cập nhật hoặc xóa bởi cơ sở.'
            });
            if (hopChiTietDichVu) hopChiTietDichVu.classList.add('hidden');
            hienThiLuoiDichVu();
            return;
        }
        if (!hopChiTietDichVu || !thanHopChiTietDV) return;

        const banDoDaDat = laySoLuotDatDichVuThucTe();
        const soLuotDat = banDoDaDat.get(duLieu.id) || banDoDaDat.get(duLieu.ten) || 0;
        const quyenLoi = Array.isArray(duLieu.quyenloi) ? duLieu.quyenloi : [];
        const htmlGia = duLieu.gia > 0 ? dinhDangTienTe(duLieu.gia) : 'Liên hệ tư vấn';
        const nguonAnh = layAnhDichVu(duLieu);

        thanHopChiTietDV.innerHTML = `
            <div class="product-modal-grid">
                <div class="product-modal-img">
                    <img src="${GiaoDien.locMaHtml(nguonAnh)}" alt="${GiaoDien.locMaHtml(duLieu.ten)}" decoding="async">
                </div>
                <div>
                    <h3 class="product-modal-title">${GiaoDien.locMaHtml(duLieu.ten)}</h3>
                    <div class="product-modal-price-row">
                        <span class="product-modal-price">${htmlGia}</span>
                        ${duLieu.giagoc > duLieu.gia && duLieu.gia > 0 ? `<span class="product-modal-old-price">${dinhDangTienTe(duLieu.giagoc)}</span>` : ''}
                        ${duLieu.giamgia > 0 ? `<span class="product-discount-pill">-${duLieu.giamgia}%</span>` : ''}
                    </div>
                    <div class="product-modal-tags">
                        <span class="product-modal-tag">${GiaoDien.locMaHtml(duLieu.danhmuc || 'Chăm sóc Mẹ & Bé')}</span>
                        <span class="product-modal-tag">Đối tượng: ${GiaoDien.locMaHtml(duLieu.doituong || 'Mẹ & Bé')}</span>
                        <span class="product-modal-tag">${GiaoDien.locMaHtml(duLieu.diadiem || 'Tại nhà')}</span>
                        ${duLieu.thoiluong ? `<span class="product-modal-tag">Thời lượng: ${GiaoDien.locMaHtml(duLieu.thoiluong)}</span>` : ''}
                        <span class="product-modal-tag">★ ${duLieu.danhgia || 5.0} · Đã đặt ${soLuotDat}</span>
                    </div>
                    <p class="product-modal-desc">${GiaoDien.locMaHtml(duLieu.mota || duLieu.motangan || '')}</p>
                    <div class="service-modal-benefits">
                        <div class="service-modal-benefits-title">Quyền lợi gói dịch vụ (${quyenLoi.length})</div>
                        <ul>
                            ${quyenLoi.length > 0 ? quyenLoi.map(ql => `<li>${GiaoDien.locMaHtml(ql)}</li>`).join('') : '<li>Đang cập nhật quyền lợi chi tiết.</li>'}
                        </ul>
                    </div>
                    <div class="product-modal-actions">
                        <button type="button" id="btn-modal-book-service" class="btn-primary">Xác nhận đăng ký dịch vụ này</button>
                        <button type="button" id="btn-close-service-detail" class="btn-secondary">Đóng</button>
                    </div>
                </div>
            </div>
        `;

        hopChiTietDichVu.setAttribute('data-service-id', duLieu.id);
        hopChiTietDichVu.classList.remove('hidden');

        document.getElementById('btn-modal-book-service').addEventListener('click', function() {
            hopChiTietDichVu.classList.add('hidden');
            moHopThoaiDatDichVu(duLieu.id);
        });
        document.getElementById('btn-close-service-detail').addEventListener('click', function() {
            hopChiTietDichVu.classList.add('hidden');
        });
    }

    const bannerLuoiDichVuEl = taoBannerQuangCaoLuoi(
        SLIDE_QUANG_CAO_DV,
        'service-promo-banner',
        function(slide) {
            trangThaiLocDichVu.danhmuc = slide.danhmuc;
            dongBoNutLocGiaoDien(khuVucDichVu, trangThaiLocDichVu);
            hienThiLuoiDichVu();
        },
        5200,
        1400
    );

    function taoTheDichVu(dichVu, soLuotDat) {
        const the = document.createElement('article');
        the.className = 'product-card';

        const nguonAnh = layAnhDichVu(dichVu);
        const soQuyenLoi = Array.isArray(dichVu.quyenloi) ? dichVu.quyenloi.length : 0;
        const nhanGia = dichVu.gia > 0 ? dinhDangTienTe(dichVu.gia) : 'Liên hệ';

        the.innerHTML = `
            <div>
                <div class="product-img-wrap">
                    <img src="${GiaoDien.locMaHtml(nguonAnh)}" alt="${GiaoDien.locMaHtml(dichVu.ten)}" loading="eager">
                    ${dichVu.nhangiamgia ? `<span class="badge-sale-top">${GiaoDien.locMaHtml(dichVu.nhangiamgia)}</span>` : ''}
                    ${dichVu.nhanthongso ? `<span class="badge-spec-right">${GiaoDien.locMaHtml(dichVu.nhanthongso)}</span>` : ''}
                    ${dichVu.diadiem ? `<span class="badge-freeship-bottom">${GiaoDien.locMaHtml(dichVu.diadiem)}</span>` : ''}
                    ${soQuyenLoi > 0 ? `<span class="badge-gift-bottom">${soQuyenLoi} quyền lợi</span>` : ''}
                </div>
                <h3 class="product-title">${GiaoDien.locMaHtml(dichVu.ten)}</h3>
            </div>
            <div>
                <div class="product-meta-row">
                    <span class="product-stars">★★★★★</span>
                    <span>Đã đặt ${soLuotDat}</span>
                </div>
                <div class="product-price-row">
                    <div class="product-price-group">
                        <span class="product-price">${nhanGia}</span>
                        ${dichVu.giamgia > 0 ? `<span class="product-discount-pill">-${dichVu.giamgia}%</span>` : ''}
                    </div>
                    <button type="button" class="btn-add-cart" title="Đăng ký nhanh dịch vụ" aria-label="Đăng ký ${GiaoDien.locMaHtml(dichVu.ten)}">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                            <path d="M9 16l2 2 4-4"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        const nutDatNhanh = the.querySelector('.btn-add-cart');
        nutDatNhanh.addEventListener('click', function(e) {
            e.stopPropagation();
            moHopThoaiDatDichVu(dichVu.id);
        });

        the.addEventListener('click', function() {
            moChiTietDichVu(dichVu.id);
        });

        return the;
    }

    function locDanhSachDichVu(banDoDaDat) {
        const dsDichVu = DuLieuUngDung.taiDichVu();
        const tuKhoa = trangThaiLocDichVu.timkiem.trim().toLowerCase();

        const daLoc = dsDichVu.filter(dv => {
            if (trangThaiLocDichVu.danhmuc !== 'all' && dv.danhmuc !== trangThaiLocDichVu.danhmuc) return false;
            if (trangThaiLocDichVu.doituong && dv.doituong !== trangThaiLocDichVu.doituong) return false;
            if (trangThaiLocDichVu.diadiem && dv.diadiem !== trangThaiLocDichVu.diadiem) return false;
            if (trangThaiLocDichVu.locnhanh.atHome && dv.diadiem !== 'Tại nhà') return false;
            if (trangThaiLocDichVu.locnhanh.rating4 && (dv.danhgia || 5) < 4) return false;
            if (trangThaiLocDichVu.locnhanh.richBenefits && (!Array.isArray(dv.quyenloi) || dv.quyenloi.length < 3)) return false;
            if (trangThaiLocDichVu.locnhanh.discount && (dv.giamgia || 0) <= 0) return false;
            if (tuKhoa) {
                const chuoiTim = `${dv.ten} ${dv.motangan || ''} ${dv.danhmuc || ''} ${dv.doituong || ''} ${dv.diadiem || ''}`.toLowerCase();
                if (chuoiTim.indexOf(tuKhoa) === -1) return false;
            }
            return true;
        });

        if (trangThaiLocDichVu.sapxep === 'price-asc') {
            daLoc.sort((a, b) => (a.gia || 0) - (b.gia || 0));
        } else if (trangThaiLocDichVu.sapxep === 'price-desc') {
            daLoc.sort((a, b) => (b.gia || 0) - (a.gia || 0));
        } else if (trangThaiLocDichVu.sapxep === 'discount-desc') {
            daLoc.sort((a, b) => (b.giamgia || 0) - (a.giamgia || 0));
        } else if (trangThaiLocDichVu.sapxep === 'bestseller') {
            daLoc.sort((a, b) => ((banDoDaDat.get(b.id) || banDoDaDat.get(b.ten) || 0) - (banDoDaDat.get(a.id) || banDoDaDat.get(a.ten) || 0)));
        }

        return daLoc;
    }

    function datLaiTatCaBoLocDV() {
        const oTimHeader = document.getElementById('header-search-input');
        if (oTimHeader && oTimHeader.value) oTimHeader.value = '';
        const mucTatCaDV = document.querySelector('#kh-sidebar-menu .kh-sidebar-item[data-side-action="service"][data-value="all"]');
        if (mucTatCaDV) {
            document.querySelectorAll('#kh-sidebar-menu .kh-sidebar-item').forEach(m => m.classList.remove('active'));
            mucTatCaDV.classList.add('active');
        }
        datLaiTrangThaiBoLoc({
            khuVucEl: khuVucDichVu,
            trangThai: trangThaiLocDichVu,
            khoaTuyChon: ['doituong', 'diadiem'],
            oTimKiemEl: oTimDichVu,
            oSapXepEl: oSapXepDichVu,
            khiHienThiLai: hienThiLuoiDichVu
        });
    }

    function hienThiLuoiDichVu() {
        const banDoDaDat = laySoLuotDatDichVuThucTe();
        const daLoc = locDanhSachDichVu(banDoDaDat);
        const nhanDanhMuc = trangThaiLocDichVu.danhmuc && trangThaiLocDichVu.danhmuc !== 'all'
            ? ` · ${trangThaiLocDichVu.danhmuc}`
            : '';
        hienThiLuoiCuaHang({
            luoiEl: luoiDichVu,
            demEl: demKetQuaDichVu,
            danhSachMuc: daLoc,
            nhanSoLuong: `Đang hiển thị ${daLoc.length} dịch vụ${nhanDanhMuc}`,
            loiNhanTrong: 'Không tìm thấy dịch vụ phù hợp với bộ lọc hiện tại.',
            idNutDatLaiTrong: 'btn-empty-reset-service-filter',
            nhanNutTrong: 'Xem tất cả dịch vụ',
            khiDatLai: datLaiTatCaBoLocDV,
            taoTheMuc: dv => taoTheDichVu(dv, banDoDaDat.get(dv.id) || banDoDaDat.get(dv.ten) || 0),
            bannerEl: bannerLuoiDichVuEl
        });
    }

    ganSuKienBoLocKhuVuc({
        khuVucEl: khuVucDichVu,
        trangThai: trangThaiLocDichVu,
        oTimKiemEl: oTimDichVu,
        oSapXepEl: oSapXepDichVu,
        nutDatLai: nutDatLaiBoLocDV,
        khiThayDoi: hienThiLuoiDichVu,
        khiDatLai: datLaiTatCaBoLocDV
    });

    hienThiLuoiDichVu();

    /* Banner tự động chạy đầu trang, giữa trang và Tab Ưu đãi */
    function chuyenDenDanhMuc(loaiMucTieu, danhMuc, locNhanh) {
        if (loaiMucTieu === 'dichvu') {
            dongBoNutDieuHuongHeader('dichvu');
            trangThaiLocDichVu.danhmuc = danhMuc || 'all';
            if (locNhanh) {
                Object.keys(trangThaiLocDichVu.locnhanh).forEach(k => {
                    trangThaiLocDichVu.locnhanh[k] = (k === locNhanh);
                });
            }
            dongBoNutLocGiaoDien(khuVucDichVu, trangThaiLocDichVu);
            hienThiLuoiDichVu();
            if (khuVucDichVu) khuVucDichVu.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
        }
        dongBoNutDieuHuongHeader('sanpham');
        trangThaiLocSanPham.danhmuc = danhMuc || 'all';
        if (locNhanh) {
            Object.keys(trangThaiLocSanPham.locnhanh).forEach(k => {
                trangThaiLocSanPham.locnhanh[k] = (k === locNhanh);
            });
        }
        dongBoNutLocGiaoDien(khuVucSanPham, trangThaiLocSanPham);
        hienThiLuoiSanPham();
        if (khuVucSanPham) khuVucSanPham.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const SLIDE_HERO_CHINH = [
        {
            nhan: 'SIÊU HỘI SỮA THÙNG',
            tieude: 'Sữa Dinh Dưỡng & Tã Bỉm Chính Hãng',
            tiento: 'GIẢM ĐẾN',
            chiso: '30%',
            tem: 'QUÀ TẶNG XINH',
            phu: 'Aptamil KID, GrowPLUS+, Enfagrow · Giao nhanh siêu tốc 1H',
            thoigian: 'Chính hãng 100% · Freeship 1H',
            conDauGoc: 'FREESHIP 1H',
            nut: 'Xem sản phẩm ngay',
            maunen: 'linear-gradient(135deg, #ffe5ef 0%, #fff2e8 55%, #fff8f2 100%)',
            loai: 'sanpham',
            danhmuc: 'Sữa & Dinh dưỡng',
            hinhChinh: 'assets/products/sp-002.jpg',
            hinhTrai: 'assets/products/sp-001.jpg',
            hinhPhai: 'assets/products/sp-003.jpg'
        },
        {
            nhan: 'CHĂM SÓC MẸ SAU SINH',
            tieude: 'Thông Tia Sữa & Xông Hơi Thảo Dược',
            tiento: 'ƯU ĐÃI',
            chiso: '20%',
            tem: 'CÓ MẶT 1H',
            phu: 'Sóng siêu âm không đau · Tặng lượt kiểm tra nguồn sữa mẹ',
            thoigian: 'Điều dưỡng tận nhà 1:1',
            conDauGoc: 'ĐẶT LỊCH 1H',
            nut: 'Đặt lịch ngay',
            maunen: 'linear-gradient(135deg, #ffe7f3 0%, #fff1f6 52%, #fff4ec 100%)',
            loai: 'dichvu',
            danhmuc: 'Chăm sóc Mẹ',
            hinhChinh: 'assets/services/thong-sua.jpg',
            hinhTrai: 'assets/services/me-sau-sinh.jpg',
            hinhPhai: 'assets/products/sp-012.jpg'
        },
        {
            nhan: 'TẮM BÉ & THỦY LIỆU',
            tieude: 'Tắm Bé Sơ Sinh & Bơi Thủy Liệu 37°C',
            tiento: 'CHỈ TỪ',
            chiso: '280K',
            tem: 'CHUẨN Y KHOA',
            phu: 'Vệ sinh rốn, massage tiêu hóa giúp bé thư giãn ngủ sâu giấc',
            thoigian: 'Tại nhà & Hồ vô trùng riêng',
            conDauGoc: 'VÔ TRÙNG 100%',
            nut: 'Xem dịch vụ bé',
            maunen: 'linear-gradient(135deg, #e4f7f1 0%, #effcf7 54%, #eef7ff 100%)',
            loai: 'dichvu',
            danhmuc: 'Chăm sóc Bé',
            hinhChinh: 'assets/services/tam-be.jpg',
            hinhTrai: 'assets/services/boi-thuy-lieu.jpg',
            hinhPhai: 'assets/products/sp-009.jpg'
        },
        {
            nhan: 'BÌNH SỮA & ĂN DẶM',
            tieude: 'Combo Philips Avent & Bột Ăn Dặm HiPP',
            tiento: 'TIẾT KIỆM',
            chiso: '21%',
            tem: 'CHÍNH HÃNG',
            phu: 'Bình sữa chống sặc, máy hâm tiệt trùng kèm quà cọ rửa bình',
            thoigian: 'Bảo hành 12 tháng · 1 đổi 1',
            conDauGoc: 'TẶNG CỌ BÌNH',
            nut: 'Săn combo ngay',
            maunen: 'linear-gradient(135deg, #fff1e4 0%, #fff7ee 54%, #ffeaf2 100%)',
            loai: 'sanpham',
            danhmuc: 'Bình sữa & Ăn dặm',
            hinhChinh: 'assets/products/sp-007.jpg',
            hinhTrai: 'assets/products/sp-006.jpg',
            hinhPhai: 'assets/products/sp-008.jpg'
        },
        {
            nhan: 'MẸ BẦU & DINH DƯỠNG',
            tieude: 'Máy Hút Sữa Rảnh Tay & Sữa Bầu Morinaga',
            tiento: 'GIẢM ĐẾN',
            chiso: '22%',
            tem: 'QUÀ 305K',
            phu: 'Tặng ngay 20 túi trữ sữa mẹ cao cấp đồng hành giai đoạn thai kỳ',
            thoigian: 'Hút sữa êm ái · Nhẹ bụng',
            conDauGoc: 'QUÀ TẶNG 305K',
            nut: 'Khám phá ngay',
            maunen: 'linear-gradient(135deg, #f3ebff 0%, #ffe9f3 55%, #fff4ec 100%)',
            loai: 'sanpham',
            danhmuc: 'Mẹ bầu & Sau sinh',
            hinhChinh: 'assets/products/sp-012.jpg',
            hinhTrai: 'assets/products/sp-011.jpg',
            hinhPhai: 'assets/services/massage-bau.jpg'
        }
    ];

    ganBannerTuDong({
        khungChua: document.getElementById('hero-main-slider'),
        danhSachSlide: SLIDE_HERO_CHINH,
        chuKyMs: 4600,
        taoNoiDungSlide: slide => {
            if (slide.fullPoster) {
                return `
                    <div class="hero-poster-slide" title="${GiaoDien.locMaHtml(slide.tieude)}">
                        <img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(slide.posterSrc))}" alt="${GiaoDien.locMaHtml(slide.tieude)}" loading="eager">
                    </div>
                `;
            }
            const anhChinh = chuanHoaAnhBanner(slide.hinhChinh);
            const anhTrai = chuanHoaAnhBanner(slide.hinhTrai);
            const anhPhai = chuanHoaAnhBanner(slide.hinhPhai);
            return `
                <div class="hero-slide-card is-vivid" style="background: ${slide.maunen};">
                    ${slide.conDauGoc ? `<span class="hero-corner-stamp">${GiaoDien.locMaHtml(slide.conDauGoc)}</span>` : ''}
                    <div class="hero-promo-spotlight">
                        <span class="hero-slide-tag">${GiaoDien.locMaHtml(slide.nhan)}</span>
                        <h2 class="hero-promo-kicker">${GiaoDien.locMaHtml(slide.tieude)}</h2>
                        <div class="hero-promo-metric-row">
                            <span class="hero-promo-prefix">${GiaoDien.locMaHtml(slide.tiento)}</span>
                            <span class="hero-promo-big">${GiaoDien.locMaHtml(slide.chiso)}</span>
                            ${slide.tem ? `<span class="hero-promo-sticker">${GiaoDien.locMaHtml(slide.tem)}</span>` : ''}
                        </div>
                        <p class="hero-promo-sub">${GiaoDien.locMaHtml(slide.phu)}</p>
                        <div class="hero-promo-foot-row">
                            <button type="button" class="hero-slide-cta">${GiaoDien.locMaHtml(slide.nut)} &rarr;</button>
                            ${slide.thoigian ? `<span class="hero-promo-period">${GiaoDien.locMaHtml(slide.thoigian)}</span>` : ''}
                        </div>
                    </div>
                    <div class="hero-collage">
                        ${anhTrai ? `<div class="hero-collage-item back-left"><img src="${GiaoDien.locMaHtml(anhTrai)}" alt="Sản phẩm Mẹ &amp; Bé" loading="eager"></div>` : ''}
                        ${anhPhai ? `<div class="hero-collage-item back-right"><img src="${GiaoDien.locMaHtml(anhPhai)}" alt="Dịch vụ Mẹ &amp; Bé" loading="eager"></div>` : ''}
                        <div class="hero-collage-item front-main"><img src="${GiaoDien.locMaHtml(anhChinh)}" alt="${GiaoDien.locMaHtml(slide.tieude)}" loading="eager"></div>
                    </div>
                </div>
            `;
        },
        khiNhanSlide: slide => chuyenDenDanhMuc(slide.loai, slide.danhmuc)
    });

    const SLIDE_PHU_TREN = [
        { nhan: 'FREESHIP 1H', diemnhan: 'SIÊU TỐC', tieude: 'Freeship Mọi Đơn Sữa & Bỉm', mota: 'Giao tận tay trong 60 phút', maunen: 'linear-gradient(135deg, #ffe6f0 0%, #fff2ea 100%)', loai: 'sanpham', danhmuc: 'all', locnhanh: 'freeship', hinhChinh: 'assets/products/sp-002.jpg', hinhPhu: 'assets/products/sp-003.jpg' },
        { nhan: 'TẶNG QUÀ XINH', diemnhan: 'TRỊ GIÁ 305K', tieude: 'Tặng 20 Túi Trữ Sữa', mota: 'Khi mua Máy hút sữa rảnh tay', maunen: 'linear-gradient(135deg, #f4ebff 0%, #ffe9f3 100%)', loai: 'sanpham', danhmuc: 'Mẹ bầu & Sau sinh', locnhanh: '', hinhChinh: 'assets/products/sp-012.jpg', hinhPhu: 'assets/products/sp-011.jpg' },
        { nhan: 'COMBO TIẾT KIỆM', diemnhan: 'GIẢM -20%', tieude: 'Tã Bobby & Huggies -20%', mota: 'Mua combo 2 bịch tặng khăn ướt', maunen: 'linear-gradient(135deg, #fff1e4 0%, #ffe9f0 100%)', loai: 'sanpham', danhmuc: 'Tã & Bỉm', locnhanh: 'discount', hinhChinh: 'assets/products/sp-004.jpg', hinhPhu: 'assets/products/sp-005.jpg' }
    ];

    ganBannerTuDong({
        khungChua: document.getElementById('hero-side-slider-top'),
        danhSachSlide: SLIDE_PHU_TREN,
        chuKyMs: 4200,
        treKhoiDauMs: 900,
        taoNoiDungSlide: slide => `
            <div class="mini-slide-card" style="background: ${slide.maunen};">
                <div>
                    <div class="mini-slide-tag-row">
                        <span class="mini-slide-tag">${GiaoDien.locMaHtml(slide.nhan)}</span>
                        ${slide.diemnhan ? `<span class="mini-slide-highlight">${GiaoDien.locMaHtml(slide.diemnhan)}</span>` : ''}
                    </div>
                    <div class="mini-slide-title">${GiaoDien.locMaHtml(slide.tieude)}</div>
                    <div class="mini-slide-sub">${GiaoDien.locMaHtml(slide.mota)}</div>
                </div>
                <div class="mini-collage">
                    ${slide.hinhPhu ? `<div class="mini-collage-back"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(slide.hinhPhu))}" alt="Ưu đãi kèm theo" loading="eager"></div>` : ''}
                    <div class="mini-collage-front"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(slide.hinhChinh))}" alt="${GiaoDien.locMaHtml(slide.tieude)}" loading="eager"></div>
                </div>
            </div>
        `,
        khiNhanSlide: slide => chuyenDenDanhMuc(slide.loai, slide.danhmuc, slide.locnhanh)
    });

    const SLIDE_PHU_DUOI = [
        { nhan: 'MÃ TTTSCS_01', diemnhan: 'CÓ MẶT 1H', tieude: 'Thông Tắc Tia Sữa Cấp Tốc', mota: 'Sóng siêu âm không đau · Hiệu quả', maunen: 'linear-gradient(135deg, #e5f7f1 0%, #f1fbf8 100%)', loai: 'dichvu', danhmuc: 'Chăm sóc Mẹ', locnhanh: '', hinhChinh: 'assets/services/thong-sua.jpg', hinhPhu: 'assets/services/me-sau-sinh.jpg' },
        { nhan: 'GIẢM -20%', diemnhan: 'CHỈ 280K', tieude: 'Tắm & Massage Bé Sơ Sinh', mota: 'Điều dưỡng chuẩn y khoa tại nhà', maunen: 'linear-gradient(135deg, #e4f8f0 0%, #eefaf6 100%)', loai: 'dichvu', danhmuc: 'Chăm sóc Bé', locnhanh: 'atHome', hinhChinh: 'assets/services/tam-be.jpg', hinhPhu: 'assets/services/boi-thuy-lieu.jpg' },
        { nhan: 'Y TẾ 1:1', diemnhan: 'BÁC SĨ NHI', tieude: 'Khám Sức Khỏe Nhi Tại Nhà', mota: 'Theo dõi biểu đồ tăng trưởng bé', maunen: 'linear-gradient(135deg, #eaf5ff 0%, #e7f8f2 100%)', loai: 'dichvu', danhmuc: 'Y tế & Dinh dưỡng', locnhanh: '', hinhChinh: 'assets/services/kham-nhi.jpg', hinhPhu: 'assets/services/dinh-duong.jpg' }
    ];

    ganBannerTuDong({
        khungChua: document.getElementById('hero-side-slider-bottom'),
        danhSachSlide: SLIDE_PHU_DUOI,
        chuKyMs: 5100,
        treKhoiDauMs: 1700,
        taoNoiDungSlide: slide => `
            <div class="mini-slide-card" style="background: ${slide.maunen};">
                <div>
                    <div class="mini-slide-tag-row">
                        <span class="mini-slide-tag">${GiaoDien.locMaHtml(slide.nhan)}</span>
                        ${slide.diemnhan ? `<span class="mini-slide-highlight">${GiaoDien.locMaHtml(slide.diemnhan)}</span>` : ''}
                    </div>
                    <div class="mini-slide-title">${GiaoDien.locMaHtml(slide.tieude)}</div>
                    <div class="mini-slide-sub">${GiaoDien.locMaHtml(slide.mota)}</div>
                </div>
                <div class="mini-collage">
                    ${slide.hinhPhu ? `<div class="mini-collage-back"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(slide.hinhPhu))}" alt="Ưu đãi kèm theo" loading="eager"></div>` : ''}
                    <div class="mini-collage-front"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(slide.hinhChinh))}" alt="${GiaoDien.locMaHtml(slide.tieude)}" loading="eager"></div>
                </div>
            </div>
        `,
        khiNhanSlide: slide => chuyenDenDanhMuc(slide.loai, slide.danhmuc, slide.locnhanh)
    });

    const CAP_BANNER_GIUA = [
        {
            trai: { nhan: 'SỮA BỘT & PHA SẴN', diemnhan: 'ĐẾN -20%', tieude: 'Tuần Lễ Dinh Dưỡng Cho Bé 1-3 Tuổi', mota: 'Aptamil KID, GrowPLUS+ chính hãng kèm quà tặng xinh', nut: 'Xem Sữa ngay', maunen: 'linear-gradient(135deg, #ffe6f0 0%, #fff2e8 100%)', loai: 'sanpham', danhmuc: 'Sữa & Dinh dưỡng', hinhChinh: 'assets/products/sp-001.jpg', hinhPhu: 'assets/products/sp-003.jpg' },
            phai: { nhan: 'ĐIỀU DƯỠNG TẠI NHÀ', diemnhan: 'SAU SINH', tieude: 'Phục Hồi Sức Khỏe & Xông Hơi Sau Sinh', mota: 'Xông hơi thảo mộc, massage body & thông tia sữa', nut: 'Đặt lịch ngay', maunen: 'linear-gradient(135deg, #e5f7f1 0%, #effcf8 100%)', loai: 'dichvu', danhmuc: 'Chăm sóc Mẹ', hinhChinh: 'assets/services/me-sau-sinh.jpg', hinhPhu: 'assets/services/xong-hoi.jpg' }
        },
        {
            trai: { nhan: 'CHĂM SÓC DA BÉ YÊU', diemnhan: 'FREESHIP 1H', tieude: 'Sữa Tắm Dịu Nhẹ & Khăn Ướt Tinh Khiết', mota: 'Cetaphil Baby, Mamamy Freeship tận nhà trong 1H', nut: 'Mua ngay', maunen: 'linear-gradient(135deg, #fff1e4 0%, #ffeaf2 100%)', loai: 'sanpham', danhmuc: 'Chăm sóc da & Tắm gội', hinhChinh: 'assets/products/sp-009.jpg', hinhPhu: 'assets/products/sp-010.jpg' },
            phai: { nhan: 'BƠI THỦY LIỆU', diemnhan: 'HỒ RIÊNG 37°C', tieude: 'Vận Động Sớm Phát Triển Chiều Cao Cho Bé', mota: 'Hồ bơi riêng vô trùng, điều dưỡng kèm 1:1 cho bé', nut: 'Xem gói bơi', maunen: 'linear-gradient(135deg, #e7f6ff 0%, #e5f7f1 100%)', loai: 'dichvu', danhmuc: 'Chăm sóc Bé', hinhChinh: 'assets/services/boi-thuy-lieu.jpg', hinhPhu: 'assets/services/tam-be.jpg' }
        },
        {
            trai: { nhan: 'MẸ BẦU THÔNG THÁI', diemnhan: 'TẶNG QUÀ', tieude: 'Sữa Bầu Morinaga & Máy Hút Sữa Rảnh Tay', mota: 'Dinh dưỡng thai kỳ đầy đủ, hút sữa nhẹ nhàng êm ái', nut: 'Chọn mua ngay', maunen: 'linear-gradient(135deg, #f3ebff 0%, #ffeaf3 100%)', loai: 'sanpham', danhmuc: 'Mẹ bầu & Sau sinh', hinhChinh: 'assets/products/sp-011.jpg', hinhPhu: 'assets/products/sp-012.jpg' },
            phai: { nhan: 'BẢO MẪU & DINH DƯỠNG', diemnhan: 'TƯ VẤN 1:1', tieude: 'Tư Vấn Ăn Dặm 1:1 & Trông Trẻ Theo Ca', mota: 'Nhân sự đã kiểm tra lý lịch, hỗ trợ mẹ chu đáo', nut: 'Khám phá ngay', maunen: 'linear-gradient(135deg, #e6f8f2 0%, #fff4ea 100%)', loai: 'dichvu', danhmuc: 'Y tế & Dinh dưỡng', hinhChinh: 'assets/services/dinh-duong.jpg', hinhPhu: 'assets/services/bao-mau.jpg' }
        }
    ];

    const bangChuyenGiuaEl = document.getElementById('mid-promo-carousel');
    if (bangChuyenGiuaEl) {
        const taoTheDoiGiua = (duLieuThe, phia) => `
            <div class="mid-dual-card" data-side="${phia}" style="background: ${duLieuThe.maunen};">
                <div>
                    <div class="mid-dual-badge-row">
                        <span class="mid-dual-badge">${GiaoDien.locMaHtml(duLieuThe.nhan)}</span>
                        ${duLieuThe.diemnhan ? `<span class="mid-dual-spark">${GiaoDien.locMaHtml(duLieuThe.diemnhan)}</span>` : ''}
                    </div>
                    <div class="mid-dual-title">${GiaoDien.locMaHtml(duLieuThe.tieude)}</div>
                    <div class="mid-dual-sub">${GiaoDien.locMaHtml(duLieuThe.mota)}</div>
                    <span class="mid-dual-cta">${GiaoDien.locMaHtml(duLieuThe.nut)} &rarr;</span>
                </div>
                <div class="mid-collage">
                    ${duLieuThe.hinhPhu ? `<div class="mid-collage-back"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(duLieuThe.hinhPhu))}" alt="Khuyến mãi Mẹ &amp; Bé" loading="eager"></div>` : ''}
                    <div class="mid-collage-front"><img src="${GiaoDien.locMaHtml(chuanHoaAnhBanner(duLieuThe.hinhChinh))}" alt="${GiaoDien.locMaHtml(duLieuThe.tieude)}" loading="eager"></div>
                </div>
            </div>
        `;
        ganBannerTuDong({
            khungChua: bangChuyenGiuaEl,
            danhSachSlide: CAP_BANNER_GIUA,
            chuKyMs: 5600,
            treKhoiDauMs: 2100,
            taoNoiDungSlide: cap => `
                <div class="mid-dual-grid">
                    ${taoTheDoiGiua(cap.trai, 'left')}
                    ${taoTheDoiGiua(cap.phai, 'right')}
                </div>
            `
        });

        bangChuyenGiuaEl.addEventListener('click', function(e) {
            const the = e.target.closest('.mid-dual-card');
            if (!the) return;
            const chiSoSlide = Array.from(bangChuyenGiuaEl.querySelectorAll('.kh-slider-slide')).indexOf(the.closest('.kh-slider-slide'));
            const cap = CAP_BANNER_GIUA[chiSoSlide];
            if (!cap) return;
            const cauHinh = the.getAttribute('data-side') === 'right' ? cap.phai : cap.trai;
            chuyenDenDanhMuc(cauHinh.loai, cauHinh.danhmuc);
        });
    }

    const CAC_UU_DAI_HOI_VIEN = [
        { tieude: 'Freeship Siêu Tốc 1H Trà Vinh', mota: 'Áp dụng cho sản phẩm gắn nhãn Freeship giao nhanh tận nhà.', nut: 'Lọc Freeship', loai: 'sanpham', danhmuc: 'all', locnhanh: 'freeship' },
        { tieude: 'Ưu Đãi Sữa, Tã & Dụng Cụ -22%', mota: 'Các sản phẩm giảm giá sâu và kèm quà tặng hấp dẫn cho mẹ và bé.', nut: 'Xem giảm giá', loai: 'sanpham', danhmuc: 'all', locnhanh: 'discount' },
        { tieude: 'Dịch Vụ Điều Dưỡng Tận Nhà', mota: 'Tắm bé, massage bầu, thông tia sữa thực hiện ngay tại nhà.', nut: 'Xem dịch vụ', loai: 'dichvu', danhmuc: 'all', locnhanh: 'atHome' },
        { tieude: 'Gói Chăm Sóc Nhiều Quyền Lợi', mota: 'Các gói từ 3 quyền lợi chuyên sâu kèm theo dõi sức khỏe miễn phí.', nut: 'Khám phá', loai: 'dichvu', danhmuc: 'all', locnhanh: 'richBenefits' }
    ];

    const luoiUuDaiEl = document.getElementById('kh-offers-grid');
    if (luoiUuDaiEl) {
        luoiUuDaiEl.innerHTML = CAC_UU_DAI_HOI_VIEN.map((ud, idx) => `
            <div class="kh-offer-card">
                <div>
                    <div class="kh-offer-title">${GiaoDien.locMaHtml(ud.tieude)}</div>
                    <div class="kh-offer-desc">${GiaoDien.locMaHtml(ud.mota)}</div>
                </div>
                <button type="button" class="kh-offer-btn" data-offer-idx="${idx}">${GiaoDien.locMaHtml(ud.nut)}</button>
            </div>
        `).join('');
        luoiUuDaiEl.querySelectorAll('[data-offer-idx]').forEach(nut => {
            nut.addEventListener('click', function() {
                const ud = CAC_UU_DAI_HOI_VIEN[parseInt(this.getAttribute('data-offer-idx'), 10)];
                if (ud) chuyenDenDanhMuc(ud.loai, ud.danhmuc, ud.locnhanh);
            });
        });
    }

    /* Menu danh mục bên trái, bảng nổi xem trước khi rê chuột và tìm kiếm toàn trang */
    const thanhMenuTraiEl = document.querySelector('.kh-sidebar');
    const cacMucMenuTrai = document.querySelectorAll('#kh-sidebar-menu .kh-sidebar-item');
    let bangXemTruocEl = document.getElementById('kh-sidebar-flyout');
    if (thanhMenuTraiEl && !bangXemTruocEl) {
        bangXemTruocEl = document.createElement('div');
        bangXemTruocEl.id = 'kh-sidebar-flyout';
        bangXemTruocEl.className = 'kh-sidebar-flyout';
        bangXemTruocEl.hidden = true;
        bangXemTruocEl.setAttribute('role', 'region');
        bangXemTruocEl.setAttribute('aria-label', 'Xem nhanh nội dung danh mục');
        thanhMenuTraiEl.appendChild(bangXemTruocEl);
    }

    function kichHoatMucSidebar(nutMucTieu) {
        cacMucMenuTrai.forEach(muc => muc.classList.remove('active'));
        if (nutMucTieu) nutMucTieu.classList.add('active');
    }

    function thucThiChonMucSidebar(nut) {
        if (!nut) return;
        const hanhDong = nut.getAttribute('data-side-action');
        const giaTri = nut.getAttribute('data-value') || 'all';
        if (hanhDong === 'tab' && !daDangNhapKhach && giaTri !== 'offers') {
            const moTa = giaTri === 'services'
                ? 'xem danh sách dịch vụ đã đăng ký'
                : (giaTri === 'orders' ? 'xem đơn hàng của bạn' : 'xem và cập nhật thông tin cá nhân');
            yeuCauDangNhap(moTa);
            return;
        }
        kichHoatMucSidebar(nut);
        if (hanhDong === 'product' || hanhDong === 'service') {
            chuyenDenDanhMuc(hanhDong === 'service' ? 'dichvu' : 'sanpham', giaTri);
        } else if (hanhDong === 'tab') {
            chuyenTabThongTin(giaTri);
            const khuThongTin = document.getElementById('thong-tin');
            if (khuThongTin) {
                requestAnimationFrame(() => khuThongTin.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            }
        }
    }

    function taoPhanDauFlyout(tieuDe, nhanDem, nhanNut, mauNhan) {
        return `
            <div class="kh-flyout-head">
                <div class="kh-flyout-head-left">
                    <span class="kh-flyout-dot" style="background-color:${GiaoDien.locMaHtml(mauNhan || '#ff4d8d')};"></span>
                    <h4 class="kh-flyout-heading">${GiaoDien.locMaHtml(tieuDe)}</h4>
                    ${nhanDem ? `<span class="kh-flyout-count">${GiaoDien.locMaHtml(nhanDem)}</span>` : ''}
                </div>
                <button type="button" class="kh-flyout-all-btn" data-flyout-all="1">${GiaoDien.locMaHtml(nhanNut || 'Xem tất cả ›')}</button>
            </div>
        `;
    }

    function taoNoiDungDichVuFlyout(danhMuc, tenMuc, mauNhan) {
        const tatCaDV = DuLieuUngDung.taiDichVu();
        const dsLoc = danhMuc === 'all'
            ? tatCaDV
            : tatCaDV.filter(dv => dv && dv.danhmuc === danhMuc);
        const hienThi = dsLoc.slice(0, 6);
        const cacChipNhom = danhMuc === 'all'
            ? ['Chăm sóc Bé', 'Chăm sóc Mẹ', 'Y tế & Dinh dưỡng']
            : [];
        const moTa = danhMuc === 'all'
            ? 'Tổng hợp các gói điều dưỡng & chăm sóc chuẩn y khoa dành cho mẹ bầu, mẹ sau sinh và bé yêu.'
            : `Các gói thuộc nhóm ${tenMuc.toLowerCase()}, nhấp vào từng gói để xem quyền lợi & đặt lịch.`;

        const htmlGrid = hienThi.length > 0
            ? `<div class="kh-flyout-grid">
                ${hienThi.map(dv => {
                    const anh = layAnhDichVu(dv);
                    const giaText = Number(dv.gia) > 0 ? dinhDangTienTe(dv.gia) : 'Liên hệ tư vấn';
                    const metaText = [dv.thoigian, dv.diadiem].filter(Boolean).join(' · ') || dv.danhmuc || '';
                    return `
                        <button type="button" class="kh-flyout-card" data-flyout-service="${GiaoDien.locMaHtml(dv.id)}">
                            <img src="${GiaoDien.locMaHtml(anh)}" alt="${GiaoDien.locMaHtml(dv.ten)}" class="kh-flyout-thumb" decoding="async">
                            <span class="kh-flyout-info">
                                <span class="kh-flyout-name">${GiaoDien.locMaHtml(dv.ten)}</span>
                                <span class="kh-flyout-meta">${GiaoDien.locMaHtml(metaText)}</span>
                                <span class="kh-flyout-price">${GiaoDien.locMaHtml(giaText)}</span>
                            </span>
                        </button>
                    `;
                }).join('')}
               </div>`
            : `<div class="kh-flyout-empty">Hiện chưa có dịch vụ trong nhóm này.</div>`;

        const htmlChip = cacChipNhom.length > 0
            ? `<div class="kh-flyout-chips">
                ${cacChipNhom.map(nhom => `<button type="button" class="kh-flyout-chip" data-flyout-cat-type="dichvu" data-flyout-cat="${GiaoDien.locMaHtml(nhom)}">${GiaoDien.locMaHtml(nhom)}</button>`).join('')}
               </div>`
            : '';

        return `
            ${taoPhanDauFlyout(tenMuc, `${dsLoc.length} gói`, 'Xem mục này ›', mauNhan)}
            <div class="kh-flyout-body">
                <p class="kh-flyout-sub">${GiaoDien.locMaHtml(moTa)}</p>
                ${htmlChip}
                ${htmlGrid}
            </div>
            <div class="kh-flyout-foot">
                <span>Đang chiếu <strong>${hienThi.length}/${dsLoc.length}</strong> gói dịch vụ hiện có</span>
                <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Xem danh sách đầy đủ &rarr;</button>
            </div>
        `;
    }

    function taoNoiDungSanPhamFlyout(danhMuc, tenMuc, mauNhan) {
        const tatCaSP = DuLieuUngDung.taiSanPham();
        const dsLoc = danhMuc === 'all'
            ? tatCaSP
            : tatCaSP.filter(sp => sp && sp.danhmuc === danhMuc);
        const hienThi = dsLoc.slice(0, 6);
        const cacChipNhom = danhMuc === 'all'
            ? ['Sữa & Dinh dưỡng', 'Tã & Bỉm', 'Bình sữa & Ăn dặm', 'Chăm sóc da & Tắm gội', 'Mẹ bầu & Sau sinh']
            : [];
        const moTa = danhMuc === 'all'
            ? 'Sản phẩm chính hãng giao nhanh tại Trà Vinh. Rê chọn hoặc nhấp vào sản phẩm để xem chi tiết.'
            : `Các sản phẩm nổi bật trong ${tenMuc.toLowerCase()}, nhấp vào từng món để xem mô tả & thêm giỏ hàng.`;

        const htmlGrid = hienThi.length > 0
            ? `<div class="kh-flyout-grid">
                ${hienThi.map(sp => {
                    const anh = layAnhSanPham(sp);
                    const metaText = sp.nhanthongso || sp.phanloai || sp.vanchuyen || '';
                    return `
                        <button type="button" class="kh-flyout-card" data-flyout-product="${GiaoDien.locMaHtml(sp.id)}">
                            <img src="${GiaoDien.locMaHtml(anh)}" alt="${GiaoDien.locMaHtml(sp.ten)}" class="kh-flyout-thumb" decoding="async">
                            <span class="kh-flyout-info">
                                <span class="kh-flyout-name">${GiaoDien.locMaHtml(sp.ten)}</span>
                                <span class="kh-flyout-meta">${GiaoDien.locMaHtml(metaText)}</span>
                                <span class="kh-flyout-price">${GiaoDien.locMaHtml(dinhDangTienTe(sp.gia))}</span>
                            </span>
                        </button>
                    `;
                }).join('')}
               </div>`
            : `<div class="kh-flyout-empty">Hiện chưa có sản phẩm trong danh mục này.</div>`;

        const htmlChip = cacChipNhom.length > 0
            ? `<div class="kh-flyout-chips">
                ${cacChipNhom.map(nhom => `<button type="button" class="kh-flyout-chip" data-flyout-cat-type="sanpham" data-flyout-cat="${GiaoDien.locMaHtml(nhom)}">${GiaoDien.locMaHtml(nhom)}</button>`).join('')}
               </div>`
            : '';

        return `
            ${taoPhanDauFlyout(tenMuc, `${dsLoc.length} sản phẩm`, 'Lọc mục này ›', mauNhan)}
            <div class="kh-flyout-body">
                <p class="kh-flyout-sub">${GiaoDien.locMaHtml(moTa)}</p>
                ${htmlChip}
                ${htmlGrid}
            </div>
            <div class="kh-flyout-foot">
                <span>Đang chiếu <strong>${hienThi.length}/${dsLoc.length}</strong> sản phẩm nổi bật</span>
                <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Xem toàn bộ danh mục &rarr;</button>
            </div>
        `;
    }

    function taoNoiDungTabFlyout(khoaTab, tenMuc, mauNhan) {
        if (khoaTab === 'offers') {
            return `
                ${taoPhanDauFlyout(tenMuc, `${CAC_UU_DAI_HOI_VIEN.length} ưu đãi`, 'Mở tab Ưu đãi ›', mauNhan)}
                <div class="kh-flyout-body">
                    <p class="kh-flyout-sub">Các chương trình ưu đãi đang mở cho thành viên Mẹ &amp; Bé. Nhấp vào thẻ để áp dụng bộ lọc ngay.</p>
                    <div class="kh-flyout-list">
                        ${CAC_UU_DAI_HOI_VIEN.map((ud, idx) => `
                            <button type="button" class="kh-flyout-row-card" data-flyout-offer="${idx}">
                                <span class="kh-flyout-info">
                                    <span class="kh-flyout-row-title">${GiaoDien.locMaHtml(ud.tieude)}</span>
                                    <span class="kh-flyout-row-sub">${GiaoDien.locMaHtml(ud.mota)}</span>
                                </span>
                                <span class="kh-flyout-pill is-confirmed">${GiaoDien.locMaHtml(ud.nut)}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="kh-flyout-foot">
                    <span>Áp dụng trực tiếp khi mua hàng &amp; đặt lịch</span>
                    <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Xem khu vực ưu đãi &rarr;</button>
                </div>
            `;
        }

        if (khoaTab === 'orders') {
            if (!daDangNhapKhach) {
                return `
                    ${taoPhanDauFlyout(tenMuc, 'Xem trước', 'Mở tab Đơn hàng ›', mauNhan)}
                    <div class="kh-flyout-body">
                        <div class="kh-flyout-empty">Quý khách đang ở chế độ xem trước. Đăng nhập tài khoản Khách hàng để theo dõi đơn hàng đã đặt và trạng thái xử lý.</div>
                    </div>
                    <div class="kh-flyout-foot">
                        <span>Đồng bộ trạng thái theo thời gian thực</span>
                        <a href="${URL_DANG_NHAP}" class="kh-flyout-foot-link" style="text-decoration:none;">Đăng nhập ngay &rarr;</a>
                    </div>
                `;
            }
            const donCuaToi = DuLieuUngDung.taiDonHang().filter(laBanGhiCuaKhachHienTai);
            const banDoSP = new Map();
            DuLieuUngDung.taiSanPham().forEach(sp => {
                if (sp && sp.id) banDoSP.set(sp.id, sp);
            });
            const hienThi = donCuaToi.slice(0, 3);
            const htmlList = hienThi.length > 0
                ? `<div class="kh-flyout-list">
                    ${hienThi.map(dh => {
                        const dsSP = Array.isArray(dh.danhsachsanpham) ? dh.danhsachsanpham : [];
                        const spDau = dsSP[0] || {};
                        const spKhop = (spDau.id && banDoSP.get(spDau.id)) || spDau;
                        const anh = layAnhSanPham(spKhop);
                        const tongSL = dsSP.reduce((t, x) => t + (Number(x.soluong) || 1), 0);
                        const daTH = dh.trangthai === 'dathuhoi' || Boolean(dh.nguoithuhoi);
                        const daXN = !daTH && (dh.trangthai === 'daxacnhan' || Boolean(dh.nguoixacnhan));
                        const lopTT = daTH ? 'is-recalled' : (daXN ? 'is-confirmed' : 'is-pending');
                        const nhanTT = daTH ? 'Đã thu hồi' : (daXN ? 'Đã xác nhận' : 'Chờ xác nhận');
                        return `
                            <button type="button" class="kh-flyout-row-card" data-flyout-all="1">
                                <span class="kh-flyout-row-left">
                                    <img src="${GiaoDien.locMaHtml(anh)}" alt="${GiaoDien.locMaHtml(spDau.ten || 'Đơn hàng')}" class="kh-flyout-row-thumb" decoding="async">
                                    <span class="kh-flyout-info">
                                        <span class="kh-flyout-row-title">Đơn ${GiaoDien.locMaHtml(dh.madon || 'Sản phẩm')} (${tongSL} SP)</span>
                                        <span class="kh-flyout-row-sub">${GiaoDien.locMaHtml(dinhDangTienTe(dh.tongtien))}${dh.diachigiao ? ' · ' + GiaoDien.locMaHtml(dh.diachigiao) : ''}</span>
                                    </span>
                                </span>
                                <span class="kh-flyout-pill ${lopTT}">${nhanTT}</span>
                            </button>
                        `;
                    }).join('')}
                   </div>`
                : `<div class="kh-flyout-empty">Ba mẹ chưa có đơn hàng sản phẩm nào. Thêm sản phẩm vào giỏ để đặt đơn nhanh nhé.</div>`;

            return `
                ${taoPhanDauFlyout(tenMuc, `${donCuaToi.length} đơn`, 'Quản lý đơn ›', mauNhan)}
                <div class="kh-flyout-body">
                    <p class="kh-flyout-sub">Chiếu nhanh các đơn hàng gần nhất và trạng thái xác nhận từ nhân viên.</p>
                    ${htmlList}
                </div>
                <div class="kh-flyout-foot">
                    <span>Hiển thị tối đa 3 đơn mới nhất</span>
                    <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Xem tất cả đơn hàng &rarr;</button>
                </div>
            `;
        }

        if (khoaTab === 'services') {
            if (!daDangNhapKhach) {
                return `
                    ${taoPhanDauFlyout(tenMuc, 'Xem trước', 'Mở lịch đã đặt ›', mauNhan)}
                    <div class="kh-flyout-body">
                        <div class="kh-flyout-empty">Đăng nhập tài khoản Khách hàng để xem lịch hẹn điều dưỡng tại nhà và trạng thái xác nhận lịch chăm sóc.</div>
                    </div>
                    <div class="kh-flyout-foot">
                        <span>Hỗ trợ đặt lịch chăm sóc Mẹ &amp; Bé 1:1</span>
                        <a href="${URL_DANG_NHAP}" class="kh-flyout-foot-link" style="text-decoration:none;">Đăng nhập ngay &rarr;</a>
                    </div>
                `;
            }
            const lichCuaToi = DuLieuUngDung.taiDangKyDichVu().filter(laBanGhiCuaKhachHienTai);
            const banDoDV = new Map();
            DuLieuUngDung.taiDichVu().forEach(dv => {
                if (dv && dv.id) banDoDV.set(dv.id, dv);
            });
            const hienThi = lichCuaToi.slice(0, 3);
            const htmlList = hienThi.length > 0
                ? `<div class="kh-flyout-list">
                    ${hienThi.map(dk => {
                        const dvKhop = (dk.madichvu && banDoDV.get(dk.madichvu)) || {};
                        const anh = layAnhDichVu(dvKhop);
                        const daTH = dk.trangthai === 'dathuhoi' || Boolean(dk.nguoithuhoi);
                        const daXN = !daTH && (dk.trangthai === 'daxacnhan' || Boolean(dk.nguoixacnhan));
                        const lopTT = daTH ? 'is-recalled' : (daXN ? 'is-confirmed' : 'is-pending');
                        const nhanTT = daTH ? 'Đã thu hồi' : (daXN ? 'Đã xác nhận' : 'Chờ xác nhận');
                        const subText = [dk.ngayhen, dk.khunggio].filter(Boolean).join(' · ') || dk.tenkhach || 'Gói chăm sóc';
                        return `
                            <button type="button" class="kh-flyout-row-card" data-flyout-all="1">
                                <span class="kh-flyout-row-left">
                                    <img src="${GiaoDien.locMaHtml(anh)}" alt="${GiaoDien.locMaHtml(dk.tendichvu || dk.ten || 'Dịch vụ')}" class="kh-flyout-row-thumb" decoding="async">
                                    <span class="kh-flyout-info">
                                        <span class="kh-flyout-row-title">${GiaoDien.locMaHtml(dk.tendichvu || dk.ten || dvKhop.ten || 'Dịch vụ Mẹ & Bé')}</span>
                                        <span class="kh-flyout-row-sub">${GiaoDien.locMaHtml(subText)}</span>
                                    </span>
                                </span>
                                <span class="kh-flyout-pill ${lopTT}">${nhanTT}</span>
                            </button>
                        `;
                    }).join('')}
                   </div>`
                : `<div class="kh-flyout-empty">Ba mẹ chưa đăng ký gói dịch vụ chăm sóc nào. Khám phá mục Dịch vụ bên trên để đặt lịch ngay.</div>`;

            return `
                ${taoPhanDauFlyout(tenMuc, `${lichCuaToi.length} lịch`, 'Xem lịch hẹn ›', mauNhan)}
                <div class="kh-flyout-body">
                    <p class="kh-flyout-sub">Tổng hợp các gói dịch vụ mẹ bầu, sau sinh và chăm sóc bé ba mẹ đã đăng ký.</p>
                    ${htmlList}
                </div>
                <div class="kh-flyout-foot">
                    <span>Hiển thị tối đa 3 lịch mới nhất</span>
                    <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Xem tất cả dịch vụ đã đặt &rarr;</button>
                </div>
            `;
        }

        // Tab Thông tin cá nhân
        if (!daDangNhapKhach) {
            return `
                ${taoPhanDauFlyout(tenMuc, 'Khách xem trước', 'Xem hồ sơ ›', mauNhan)}
                <div class="kh-flyout-body">
                    <div class="kh-flyout-empty">Đăng nhập tài khoản để lưu địa chỉ nhận hàng tại Trà Vinh, số điện thoại và thông tin liên hệ nhanh.</div>
                </div>
                <div class="kh-flyout-foot">
                    <span>Tài khoản thành viên Mẹ &amp; Bé</span>
                    <a href="${URL_DANG_NHAP}" class="kh-flyout-foot-link" style="text-decoration:none;">Đăng nhập ngay &rarr;</a>
                </div>
            `;
        }
        const hoSo = layHoSoDaLuu();
        const tenHienThi = hoSo.hoten || (nguoiDungHienTai && nguoiDungHienTai.email) || 'Khách hàng';
        const soDon = DuLieuUngDung.taiDonHang().filter(laBanGhiCuaKhachHienTai).length;
        const soDV = DuLieuUngDung.taiDangKyDichVu().filter(laBanGhiCuaKhachHienTai).length;
        return `
            ${taoPhanDauFlyout(tenMuc, 'Thành viên', 'Chỉnh sửa ›', mauNhan)}
            <div class="kh-flyout-body">
                <div class="kh-flyout-profile-box">
                    <span id="kh-flyout-avatar-slot"></span>
                    <div class="kh-flyout-profile-meta">
                        <div class="kh-flyout-profile-name">${GiaoDien.locMaHtml(tenHienThi)}</div>
                        <div class="kh-flyout-profile-sub">${GiaoDien.locMaHtml(hoSo.email || 'Khách hàng thành viên')}</div>
                    </div>
                </div>
                <div class="kh-flyout-stats">
                    <div class="kh-flyout-stat">
                        <div class="kh-flyout-stat-label">Số điện thoại</div>
                        <div class="kh-flyout-stat-val">${GiaoDien.locMaHtml(hoSo.sodienthoai || 'Chưa cập nhật')}</div>
                    </div>
                    <div class="kh-flyout-stat">
                        <div class="kh-flyout-stat-label">Hoạt động</div>
                        <div class="kh-flyout-stat-val">${soDon} đơn · ${soDV} lịch DV</div>
                    </div>
                </div>
                <div class="kh-flyout-stat">
                    <div class="kh-flyout-stat-label">Địa chỉ giao hàng / chăm sóc</div>
                    <div class="kh-flyout-stat-val">${GiaoDien.locMaHtml(hoSo.diachi || 'Chưa cập nhật địa chỉ')}</div>
                </div>
            </div>
            <div class="kh-flyout-foot">
                <span>Thông tin đồng bộ khi đặt đơn &amp; đặt lịch</span>
                <button type="button" class="kh-flyout-foot-link" data-flyout-all="1">Cập nhật hồ sơ &rarr;</button>
            </div>
        `;
    }

    let boDemMoFlyout = null;
    let boDemDongFlyout = null;
    let mucDangMoFlyout = null;

    function dongFlyoutSidebar() {
        clearTimeout(boDemMoFlyout);
        clearTimeout(boDemDongFlyout);
        if (bangXemTruocEl) {
            bangXemTruocEl.hidden = true;
        }
        if (mucDangMoFlyout) {
            mucDangMoFlyout.classList.remove('is-flyout-open');
            mucDangMoFlyout = null;
        }
    }

    function ganSuKienTrongFlyout(nutNguon) {
        if (!bangXemTruocEl) return;
        const avatarSlot = bangXemTruocEl.querySelector('#kh-flyout-avatar-slot');
        if (avatarSlot && daDangNhapKhach) {
            const hoSo = layHoSoDaLuu();
            const tenHT = hoSo.hoten || (nguoiDungHienTai && nguoiDungHienTai.email) || 'Khách hàng';
            avatarSlot.appendChild(GiaoDien.taoAnhDaiDienDOM(hoSo.anhdaidien, tenHT, 46));
        }

        bangXemTruocEl.querySelectorAll('[data-flyout-all]').forEach(btn => {
            btn.addEventListener('click', function() {
                dongFlyoutSidebar();
                thucThiChonMucSidebar(nutNguon);
            });
        });

        bangXemTruocEl.querySelectorAll('[data-flyout-service]').forEach(btn => {
            btn.addEventListener('click', function() {
                const maDV = this.getAttribute('data-flyout-service');
                dongFlyoutSidebar();
                if (maDV) moChiTietDichVu(maDV);
            });
        });

        bangXemTruocEl.querySelectorAll('[data-flyout-product]').forEach(btn => {
            btn.addEventListener('click', function() {
                const maSP = this.getAttribute('data-flyout-product');
                dongFlyoutSidebar();
                if (maSP) moChiTietSanPham(maSP);
            });
        });

        bangXemTruocEl.querySelectorAll('[data-flyout-cat]').forEach(btn => {
            btn.addEventListener('click', function() {
                const loai = this.getAttribute('data-flyout-cat-type') || 'sanpham';
                const nhom = this.getAttribute('data-flyout-cat') || 'all';
                const actionAttr = loai === 'dichvu' ? 'service' : 'product';
                const mucKhop = Array.from(cacMucMenuTrai).find(m =>
                    m.getAttribute('data-side-action') === actionAttr &&
                    m.getAttribute('data-value') === nhom
                );
                kichHoatMucSidebar(mucKhop || nutNguon);
                dongFlyoutSidebar();
                chuyenDenDanhMuc(loai, nhom);
            });
        });

        bangXemTruocEl.querySelectorAll('[data-flyout-offer]').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.getAttribute('data-flyout-offer'), 10);
                const ud = CAC_UU_DAI_HOI_VIEN[idx];
                dongFlyoutSidebar();
                if (ud) chuyenDenDanhMuc(ud.loai, ud.danhmuc, ud.locnhanh);
            });
        });
    }

    function dinhViFlyoutTheoMuc(nut) {
        if (!thanhMenuTraiEl || !bangXemTruocEl || !nut) return;
        const rectSidebar = thanhMenuTraiEl.getBoundingClientRect();
        const caoFlyout = bangXemTruocEl.offsetHeight || 320;
        const topLyTuong = Math.max(0, nut.offsetTop - 10);
        const topToiDaViewport = Math.max(0, window.innerHeight - rectSidebar.top - caoFlyout - 14);
        const topCuoi = Math.max(0, Math.min(topLyTuong, topToiDaViewport));
        bangXemTruocEl.style.top = topCuoi + 'px';
    }

    function moFlyoutChoMuc(nut) {
        if (!bangXemTruocEl || !thanhMenuTraiEl || !nut || window.innerWidth <= 980) return;
        const hanhDong = nut.getAttribute('data-side-action');
        const giaTri = nut.getAttribute('data-value') || 'all';
        const nhanSpan = nut.querySelector('.kh-side-left > span:last-child');
        const tenMuc = nhanSpan ? nhanSpan.textContent.trim() : 'Danh mục';
        const dotEl = nut.querySelector('.kh-side-dot');
        const mauNhan = (dotEl && dotEl.style.backgroundColor) || '#ff4d8d';

        let html = '';
        if (hanhDong === 'service') {
            html = taoNoiDungDichVuFlyout(giaTri, tenMuc, mauNhan);
        } else if (hanhDong === 'product') {
            html = taoNoiDungSanPhamFlyout(giaTri, tenMuc, mauNhan);
        } else if (hanhDong === 'tab') {
            html = taoNoiDungTabFlyout(giaTri, tenMuc, mauNhan);
        }
        if (!html) return;

        if (mucDangMoFlyout && mucDangMoFlyout !== nut) {
            mucDangMoFlyout.classList.remove('is-flyout-open');
        }
        mucDangMoFlyout = nut;
        nut.classList.add('is-flyout-open');

        bangXemTruocEl.style.setProperty('--flyout-accent', mauNhan);
        bangXemTruocEl.innerHTML = html;
        ganSuKienTrongFlyout(nut);
        bangXemTruocEl.hidden = false;
        dinhViFlyoutTheoMuc(nut);
    }

    function lenLichMoFlyout(nut) {
        clearTimeout(boDemDongFlyout);
        clearTimeout(boDemMoFlyout);
        if (window.innerWidth <= 980) return;
        if (bangXemTruocEl && !bangXemTruocEl.hidden) {
            moFlyoutChoMuc(nut);
            return;
        }
        boDemMoFlyout = setTimeout(function() {
            moFlyoutChoMuc(nut);
        }, 55);
    }

    function lenLichDongFlyout() {
        clearTimeout(boDemMoFlyout);
        clearTimeout(boDemDongFlyout);
        boDemDongFlyout = setTimeout(dongFlyoutSidebar, 150);
    }

    if (thanhMenuTraiEl && bangXemTruocEl) {
        thanhMenuTraiEl.addEventListener('mouseleave', lenLichDongFlyout);
        bangXemTruocEl.addEventListener('mouseenter', function() {
            clearTimeout(boDemDongFlyout);
            clearTimeout(boDemMoFlyout);
        });
        bangXemTruocEl.addEventListener('mouseleave', lenLichDongFlyout);
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && bangXemTruocEl && !bangXemTruocEl.hidden) {
                dongFlyoutSidebar();
            }
        });
        document.addEventListener('click', function(e) {
            if (bangXemTruocEl && !bangXemTruocEl.hidden && !thanhMenuTraiEl.contains(e.target)) {
                dongFlyoutSidebar();
            }
        });
    }

    cacMucMenuTrai.forEach(nut => {
        nut.addEventListener('mouseenter', function() {
            lenLichMoFlyout(this);
        });
        nut.addEventListener('focus', function() {
            lenLichMoFlyout(this);
        });
        nut.addEventListener('click', function() {
            dongFlyoutSidebar();
            thucThiChonMucSidebar(this);
        });
    });

    const formTimKiemHeader = document.getElementById('header-search-form');
    const oTimKiemHeader = document.getElementById('header-search-input');

    function apDungTimKiemToanTrang(cuonXuong) {
        if (!oTimKiemHeader) return;
        const tuKhoa = oTimKiemHeader.value.trim();
        trangThaiLocSanPham.timkiem = tuKhoa;
        trangThaiLocDichVu.timkiem = tuKhoa;
        if (oTimSanPham) oTimSanPham.value = tuKhoa;
        if (oTimDichVu) oTimDichVu.value = tuKhoa;

        hienThiLuoiSanPham();
        hienThiLuoiDichVu();

        if (cuonXuong && tuKhoa) {
            const soSPKhop = locDanhSachSanPham(laySoLuongDaBanThucTe()).length;
            const soDVKhop = locDanhSachDichVu(laySoLuotDatDichVuThucTe()).length;
            const mucTieu = (soDVKhop === 0 && soSPKhop > 0) ? khuVucSanPham : khuVucDichVu;
            if (mucTieu) mucTieu.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    if (oTimKiemHeader) {
        oTimKiemHeader.addEventListener('input', triHoan(function() {
            apDungTimKiemToanTrang(false);
        }, 140));
    }

    if (formTimKiemHeader) {
        formTimKiemHeader.addEventListener('submit', function(e) {
            e.preventDefault();
            apDungTimKiemToanTrang(true);
        });
    }

    /* Đồng bộ realtime giữa các tab trình duyệt */
    window.addEventListener('storage', function(e) {
        if (e.key === DuLieuUngDung.KHOA_DICHVU) {
            hienThiLuoiDichVu();
            dongBoHopChiTietDangMo(hopChiTietDichVu, 'data-service-id', DuLieuUngDung.taiDichVu(), moChiTietDichVu);
        } else if (e.key === DuLieuUngDung.KHOA_SANPHAM) {
            hienThiLuoiSanPham();
            dongBoHopChiTietDangMo(hopChiTietSanPham, 'data-product-id', DuLieuUngDung.taiSanPham(), moChiTietSanPham);
        } else if (
            e.key === DuLieuUngDung.KHOA_DANGKYDICHVU ||
            e.key === DuLieuUngDung.KHOA_NGUOIDUNG ||
            e.key === DuLieuUngDung.KHOA_DONHANG
        ) {
            taiDuLieuHoSo();
            hienThiLuoiSanPham();
            hienThiLuoiDichVu();
            if (daDangNhapKhach && (e.key === DuLieuUngDung.KHOA_DANGKYDICHVU || e.key === DuLieuUngDung.KHOA_DONHANG)) {
                kiemTraThongBaoThuHoiChuaXem();
            }
        }
    });

    /* Đồng bộ giao diện ngay sau khi tải dữ liệu mới nhất từ MySQL (src/api/data.php) */
    window.addEventListener('mevabe:csdl-dong-bo', function(e) {
        if (!e || !e.detail || !e.detail.ok) return;
        dongBoCauHinhTuCSDL();
        taiDuLieuHoSo();
        capNhatHuyHieuGioHang(false);
        hienThiLuoiSanPham();
        hienThiLuoiDichVu();
        if (daDangNhapKhach) {
            kiemTraThongBaoThuHoiChuaXem();
        }
    });
});
