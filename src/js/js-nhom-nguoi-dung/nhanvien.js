document.addEventListener('DOMContentLoaded', function() {
    const nguoiDungHienTai = DuLieuUngDung.yeuCauVaiTro('nhanvien', '../html-dangki-dangnhap/login.html');
    if (!nguoiDungHienTai) return;

    const KHOA_HOSO_NHANVIEN = 'mevabe_hosonhanvien';
    const KHOA_HOSO_KHACHHANG = 'mevabe_hosokhachhang';

    function triHoanNhanVien(ham, treMs) {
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

    function capNhatNhan(id, vanBan) {
        const el = document.getElementById(id);
        if (el) el.textContent = String(vanBan);
    }

    let khoaScrollSpyDen = 0;
    const cacMucDieuHuongNV = ['quan-ly-khach-hang', 'ca-truc', 'thong-tin'];

    function capNhatSidebarActive(idMuc) {
        if (!idMuc) return;
        document.querySelectorAll('.staff-sidebar [data-scroll-target]').forEach(nut => {
            nut.classList.toggle('active', nut.getAttribute('data-scroll-target') === idMuc);
        });
    }

    /* Cuộn tới mục và đồng bộ thanh bên */
    function cuonDenMucNhanVien(idMuc) {
        const dich = idMuc ? document.getElementById(idMuc) : null;
        if (!dich) return;
        capNhatSidebarActive(idMuc);
        khoaScrollSpyDen = Date.now() + 700;
        dich.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function dongBoSidebarTheoViTriCuon() {
        if (Date.now() < khoaScrollSpyDen) return;

        if (window.scrollY < 32) {
            capNhatSidebarActive(cacMucDieuHuongNV[0]);
            return;
        }

        const vh = window.innerHeight || document.documentElement.clientHeight || 768;
        const headerBottom = 72;
        const chamDayTrang = (vh + window.scrollY) >= (document.documentElement.scrollHeight - 24);
        if (chamDayTrang) {
            const mucCuoi = document.getElementById(cacMucDieuHuongNV[cacMucDieuHuongNV.length - 1]);
            if (mucCuoi && mucCuoi.getBoundingClientRect().top < vh - 80) {
                capNhatSidebarActive(cacMucDieuHuongNV[cacMucDieuHuongNV.length - 1]);
                return;
            }
        }

        // Chọn mục chiếm diện tích hiển thị lớn nhất trong khung nhìn dưới Header
        let mucTotNhat = cacMucDieuHuongNV[0];
        let chieuCaoHienThiMax = -1;

        for (let i = 0; i < cacMucDieuHuongNV.length; i++) {
            const idMuc = cacMucDieuHuongNV[i];
            const el = document.getElementById(idMuc);
            if (!el) continue;
            const rect = el.getBoundingClientRect();
            const topHienThi = Math.max(rect.top, headerBottom);
            const bottomHienThi = Math.min(rect.bottom, vh);
            const chieuCaoHienThi = Math.max(0, bottomHienThi - topHienThi);
            if (chieuCaoHienThi > chieuCaoHienThiMax) {
                chieuCaoHienThiMax = chieuCaoHienThi;
                mucTotNhat = idMuc;
            }
        }
        capNhatSidebarActive(mucTotNhat);
    }

    let dangChoFrameCuon = false;
    window.addEventListener('scroll', function() {
        if (dangChoFrameCuon) return;
        dangChoFrameCuon = true;
        window.requestAnimationFrame(function() {
            dangChoFrameCuon = false;
            dongBoSidebarTheoViTriCuon();
        });
    }, { passive: true });

    if ('IntersectionObserver' in window) {
        const boQuanSatMuc = new IntersectionObserver(function() {
            dongBoSidebarTheoViTriCuon();
        }, { threshold: [0, 0.2, 0.45, 0.7] });
        cacMucDieuHuongNV.forEach(idMuc => {
            const el = document.getElementById(idMuc);
            if (el) boQuanSatMuc.observe(el);
        });
    }

    window.addEventListener('hashchange', function() {
        const hashId = (window.location.hash || '').replace(/^#/, '');
        if (cacMucDieuHuongNV.indexOf(hashId) !== -1) {
            capNhatSidebarActive(hashId);
            khoaScrollSpyDen = Date.now() + 700;
        }
    });

    // Chuyển trạng thái active khi người dùng click thao tác trực tiếp vào từng khối
    cacMucDieuHuongNV.forEach(idMuc => {
        const khoi = document.getElementById(idMuc);
        if (!khoi) return;
        khoi.addEventListener('pointerdown', function() {
            capNhatSidebarActive(idMuc);
        }, { passive: true });
    });

    const nutDangXuat = document.getElementById('btn-logout');
    if (nutDangXuat) {
        nutDangXuat.addEventListener('click', function() {
            GiaoDien.xacNhan({
                tieude: 'Xác nhận đăng xuất',
                noidung: 'Bạn có chắc chắn muốn đăng xuất khỏi tài khoản nhân viên?',
                nutxacnhan: 'Đăng xuất',
                nuthuy: 'Ở lại',
                khixacnhan: function() {
                    DuLieuUngDung.dangXuat('../html-dangki-dangnhap/login.html');
                }
            });
        });
    }

    /* Hồ sơ nhân viên */
    const khungHienThiNV = document.getElementById('staff-display');
    const bieuMauNV = document.getElementById('staff-form');
    const nutSuaNV = document.getElementById('btn-edit-staff');
    const nutHuyNV = document.getElementById('btn-cancel-staff');

    const hienThiTen = document.getElementById('disp-staff-name');
    const hienThiSdt = document.getElementById('disp-staff-phone');
    const hienThiChuyenMon = document.getElementById('disp-staff-role');
    const hienThiKhuVuc = document.getElementById('disp-staff-area');

    const nhapTen = document.getElementById('staff-name-input');
    const nhapSdt = document.getElementById('staff-phone-input');
    const nhapChuyenMon = document.getElementById('staff-role-input');
    const nhapKhuVuc = document.getElementById('staff-area-input');

    const anhDaiDienHeader = document.getElementById('header-avatar');
    const tenHeader = document.getElementById('header-username');
    const anhDaiDienHoSo = document.getElementById('staff-avatar-display');
    const tenHoSo = document.getElementById('staff-avatar-name');
    const chuyenMonHoSo = document.getElementById('staff-avatar-role');
    const loiChaoHeader = document.getElementById('hero-staff-greeting');

    const xemTruocAnhNV = document.getElementById('staff-avatar-preview');
    const chonTepAnhNV = document.getElementById('staff-avatar-input');
    const nutChonAnhNV = document.getElementById('btn-choose-staff-avatar');
    const nutXoaAnhNV = document.getElementById('btn-remove-staff-avatar');

    let anhDaiDienTamNV = '';

    function layHoSoNhanVien() {
        const emailThuong = (nguoiDungHienTai.email || '').toLowerCase();
        const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
        const banGhiND = dsNguoiDung.find(nd =>
            nd && nd.vaitro === 'nhanvien' && (nd.email || '').toLowerCase() === emailThuong
        ) || {};

        const dsNhanVien = DuLieuUngDung.taiNhanVien();
        const banGhiNV = dsNhanVien.find(nv =>
            nv && (
                (nv.email && nv.email.toLowerCase() === emailThuong) ||
                (banGhiND.sodienthoai && nv.sodienthoai && nv.sodienthoai.trim() === banGhiND.sodienthoai.trim())
            )
        ) || {};

        return {
            email: nguoiDungHienTai.email || '',
            hoten: banGhiNV.hoten || banGhiND.hoten || nguoiDungHienTai.hoten || '',
            sodienthoai: banGhiNV.sodienthoai || banGhiND.sodienthoai || '',
            chuyenmon: banGhiNV.chuyenmon || banGhiND.chuyenmon || '',
            khuvuc: banGhiNV.khuvuc || banGhiND.khuvuc || '',
            anhdaidien: banGhiNV.anhdaidien !== undefined ? banGhiNV.anhdaidien : (banGhiND.anhdaidien || '')
        };
    }

    function luuHoSoNhanVien(duLieuMoi) {
        const emailThuong = (nguoiDungHienTai.email || '').toLowerCase();

        // Cập nhật trong bảng nguoidung
        const dsNguoiDung = DuLieuUngDung.taiNguoiDung();
        const viTriND = dsNguoiDung.findIndex(nd =>
            nd && nd.vaitro === 'nhanvien' && (nd.email || '').toLowerCase() === emailThuong
        );
        if (viTriND !== -1) {
            dsNguoiDung[viTriND].hoten = duLieuMoi.hoten;
            dsNguoiDung[viTriND].sodienthoai = duLieuMoi.sodienthoai;
            dsNguoiDung[viTriND].chuyenmon = duLieuMoi.chuyenmon;
            dsNguoiDung[viTriND].khuvuc = duLieuMoi.khuvuc;
            dsNguoiDung[viTriND].anhdaidien = duLieuMoi.anhdaidien;
            if (!DuLieuUngDung.luuNguoiDung(dsNguoiDung)) return false;
        }

        // Đồng bộ sang bảng nhanvien
        const dsNhanVien = DuLieuUngDung.taiNhanVien();
        const viTriNV = dsNhanVien.findIndex(nv =>
            nv && (
                (nv.email && nv.email.toLowerCase() === emailThuong) ||
                (duLieuMoi.sodienthoai && nv.sodienthoai && nv.sodienthoai.trim() === duLieuMoi.sodienthoai)
            )
        );
        const banGhiNV = {
            email: nguoiDungHienTai.email || '',
            hoten: duLieuMoi.hoten,
            sodienthoai: duLieuMoi.sodienthoai,
            chuyenmon: duLieuMoi.chuyenmon,
            khuvuc: duLieuMoi.khuvuc,
            anhdaidien: duLieuMoi.anhdaidien
        };
        if (viTriNV !== -1) {
            dsNhanVien[viTriNV] = banGhiNV;
        } else {
            dsNhanVien.push(banGhiNV);
        }

        if (!DuLieuUngDung.luuNhanVien(dsNhanVien)) {
            return false;
        }
        try {
            localStorage.setItem(KHOA_HOSO_NHANVIEN, JSON.stringify(banGhiNV));
        } catch (loi) { /* bo qua */ }

        // Cập nhật tên/SĐT trên các ca trực đã đăng ký
        const dsCaTruc = DuLieuUngDung.taiCaTruc();
        let daSuaCa = false;
        dsCaTruc.forEach(ca => {
            if (ca.emailnhanvien && ca.emailnhanvien.toLowerCase() === emailThuong) {
                if (ca.nhanvien !== duLieuMoi.hoten || ca.sdtnhanvien !== duLieuMoi.sodienthoai) {
                    ca.nhanvien = duLieuMoi.hoten;
                    ca.sdtnhanvien = duLieuMoi.sodienthoai;
                    daSuaCa = true;
                }
            }
        });
        if (daSuaCa) {
            DuLieuUngDung.luuCaTruc(dsCaTruc);
        }

        DuLieuUngDung.datNguoiDungHienTai({
            hoten: duLieuMoi.hoten,
            email: nguoiDungHienTai.email,
            vaitro: nguoiDungHienTai.vaitro
        });
        nguoiDungHienTai.hoten = duLieuMoi.hoten;
        return true;
    }

    function hienThiXemTruocAnhNV(duongDan, ten) {
        if (!xemTruocAnhNV) return;
        xemTruocAnhNV.innerHTML = '';
        xemTruocAnhNV.appendChild(GiaoDien.taoAnhDaiDienDOM(duongDan, ten || 'Nhân viên', 88));
        if (nutXoaAnhNV) {
            if (duongDan) {
                nutXoaAnhNV.classList.remove('hidden');
            } else {
                nutXoaAnhNV.classList.add('hidden');
            }
        }
    }

    function taiHoSoNhanVien() {
        const duLieu = layHoSoNhanVien();
        hienThiTen.textContent = duLieu.hoten || 'Chưa cập nhật';
        hienThiSdt.textContent = duLieu.sodienthoai || 'Chưa cập nhật';
        hienThiChuyenMon.textContent = duLieu.chuyenmon || 'Chưa cập nhật';
        hienThiKhuVuc.textContent = duLieu.khuvuc || 'Chưa cập nhật';

        const tenHienThi = duLieu.hoten || nguoiDungHienTai.email || 'Nhân viên';
        if (anhDaiDienHeader) {
            anhDaiDienHeader.innerHTML = '';
            anhDaiDienHeader.appendChild(GiaoDien.taoAnhDaiDienDOM(duLieu.anhdaidien, tenHienThi, 32));
        }
        if (tenHeader) {
            tenHeader.textContent = tenHienThi;
        }
        if (anhDaiDienHoSo) {
            anhDaiDienHoSo.innerHTML = '';
            anhDaiDienHoSo.appendChild(GiaoDien.taoAnhDaiDienDOM(duLieu.anhdaidien, tenHienThi, 88));
        }
        if (tenHoSo) {
            tenHoSo.textContent = tenHienThi;
        }
        if (chuyenMonHoSo) {
            chuyenMonHoSo.textContent = duLieu.chuyenmon || 'Nhân viên chuyên môn';
        }
        if (loiChaoHeader) {
            loiChaoHeader.textContent = `Xin chào, ${tenHienThi}!`;
        }
    }

    taiHoSoNhanVien();

    nutSuaNV.addEventListener('click', function() {
        const daLuu = layHoSoNhanVien();
        nhapTen.value = hienThiTen.textContent !== 'Chưa cập nhật' ? hienThiTen.textContent : '';
        nhapSdt.value = hienThiSdt.textContent !== 'Chưa cập nhật' ? hienThiSdt.textContent : '';
        nhapChuyenMon.value = hienThiChuyenMon.textContent !== 'Chưa cập nhật' ? hienThiChuyenMon.textContent : '';
        nhapKhuVuc.value = hienThiKhuVuc.textContent !== 'Chưa cập nhật' ? hienThiKhuVuc.textContent : '';

        anhDaiDienTamNV = daLuu.anhdaidien || '';
        hienThiXemTruocAnhNV(anhDaiDienTamNV, nhapTen.value || 'Nhân viên');

        khungHienThiNV.classList.add('hidden');
        bieuMauNV.classList.remove('hidden');
    });

    nutHuyNV.addEventListener('click', function() {
        anhDaiDienTamNV = '';
        bieuMauNV.classList.add('hidden');
        khungHienThiNV.classList.remove('hidden');
    });

    if (nutChonAnhNV && chonTepAnhNV) {
        nutChonAnhNV.addEventListener('click', function() {
            chonTepAnhNV.click();
        });

        chonTepAnhNV.addEventListener('change', function() {
            const tep = chonTepAnhNV.files && chonTepAnhNV.files[0];
            if (!tep) return;

            GiaoDien.docTepAnh(tep, 256)
                .then(function(duLieuAnh) {
                    anhDaiDienTamNV = duLieuAnh;
                    hienThiXemTruocAnhNV(anhDaiDienTamNV, nhapTen.value || 'Nhân viên');
                })
                .catch(function(loi) {
                    GiaoDien.loi({
                        tieude: 'Không thể tải ảnh đại diện',
                        noidung: loi && loi.message ? loi.message : 'Vui lòng chọn tệp ảnh hợp lệ.'
                    });
                })
                .finally(function() {
                    chonTepAnhNV.value = '';
                });
        });
    }

    if (nutXoaAnhNV) {
        nutXoaAnhNV.addEventListener('click', function() {
            anhDaiDienTamNV = '';
            hienThiXemTruocAnhNV('', nhapTen.value || 'Nhân viên');
        });
    }

    if (nhapTen) {
        nhapTen.addEventListener('input', function() {
            if (!anhDaiDienTamNV) {
                hienThiXemTruocAnhNV('', nhapTen.value || 'Nhân viên');
            }
        });
    }

    bieuMauNV.addEventListener('submit', function(e) {
        e.preventDefault();

        const duLieuMoi = {
            hoten: nhapTen.value.trim(),
            sodienthoai: nhapSdt.value.trim(),
            chuyenmon: nhapChuyenMon.value.trim(),
            khuvuc: nhapKhuVuc.value.trim(),
            anhdaidien: anhDaiDienTamNV || ''
        };

        if (!luuHoSoNhanVien(duLieuMoi)) {
            GiaoDien.loi({
                tieude: 'Không thể lưu thông tin',
                noidung: 'Bộ nhớ trình duyệt đã đầy hoặc bị chặn. Vui lòng thử ảnh nhỏ hơn.'
            });
            return;
        }

        taiHoSoNhanVien();
        hienThiThoiKhoaBieu();
        if (!bieuMauCaTruc.classList.contains('hidden')) {
            hienThiBangChonCaTruc();
        }

        bieuMauNV.classList.add('hidden');
        khungHienThiNV.classList.remove('hidden');

        GiaoDien.thanhCong({
            tieude: 'Cập nhật thông tin thành công',
            noidung: 'Hồ sơ nhân viên của bạn đã được lưu lại.',
            chitiet: [
                ['Họ và tên', duLieuMoi.hoten || 'Chưa cập nhật'],
                ['Số điện thoại', duLieuMoi.sodienthoai || 'Chưa cập nhật'],
                ['Chuyên môn', duLieuMoi.chuyenmon || 'Chưa cập nhật'],
                ['Khu vực', duLieuMoi.khuvuc || 'Chưa cập nhật']
            ]
        });
    });

    /* Lịch ca trực */
    const khungThoiKhoaBieu = document.getElementById('weekly-timetable-container');
    const tomTatTuanTruc = document.getElementById('shift-week-summary');
    const locNam = document.getElementById('filter-year');
    const locTuan = document.getElementById('filter-week');
    const nutTuanTruoc = document.getElementById('btn-prev-week');
    const nutTuanNay = document.getElementById('btn-this-week');
    const nutTuanSau = document.getElementById('btn-next-week');

    const nutThemCa = document.getElementById('btn-add-shift');
    const bieuMauCaTruc = document.getElementById('shift-form');
    const nhanTuanBieuMauCa = document.getElementById('shift-form-week-label');
    const bangChonCaTruc = document.getElementById('shift-picker');
    const soCaDaChonEl = document.getElementById('shift-selected-count');
    const nutBoChonCa = document.getElementById('btn-clear-shift-selection');
    const nutXacNhanCa = document.getElementById('btn-confirm-shifts');
    const nutHuyCa = document.getElementById('btn-cancel-shift');

    const cacOCaDaChon = new Map();

    function laCaCuaToi(ca, hoSo) {
        if (!ca || !hoSo) return false;
        const emailHienTai = (nguoiDungHienTai.email || '').trim().toLowerCase();
        const emailCa = (ca.emailnhanvien || '').trim().toLowerCase();
        if (emailHienTai && emailCa) {
            return emailHienTai === emailCa;
        }
        const sdtHoSo = (hoSo.sodienthoai || '').trim();
        const sdtCa = (ca.sdtnhanvien || '').trim();
        if (sdtHoSo && sdtCa) {
            return sdtHoSo === sdtCa;
        }
        const tenHoSo = (hoSo.hoten || '').trim();
        const tenCa = (ca.nhanvien || '').trim();
        if (!tenHoSo || !tenCa) return false;
        return tenHoSo.toLowerCase() === tenCa.toLowerCase();
    }

    function buHaiSo(n) {
        return String(n).padStart(2, '0');
    }

    function napBoLocNam() {
        const namHienTai = new Date().getFullYear();
        locNam.innerHTML = '';
        for (let y = namHienTai - 1; y <= namHienTai + 2; y++) {
            const tuyChon = document.createElement('option');
            tuyChon.value = String(y);
            tuyChon.textContent = String(y);
            if (y === namHienTai) tuyChon.selected = true;
            locNam.appendChild(tuyChon);
        }
    }

    function dinhDangNhanTuan(soTuan, ngayThuHai) {
        const chuNhat = DuLieuUngDung.congNgay(ngayThuHai, 6);
        return `Tuần ${buHaiSo(soTuan)} (${buHaiSo(ngayThuHai.getDate())}/${buHaiSo(ngayThuHai.getMonth() + 1)} – ${DuLieuUngDung.dinhDangNgay(chuNhat)})`;
    }

    function napCacTuanTrongNam(nam, thuHaiUuTienISO) {
        const y = parseInt(nam, 10);
        locTuan.innerHTML = '';

        const thuHaiDauTien = DuLieuUngDung.layThuHai(new Date(y, 0, 1));
        const nhomThang = new Map();
        let soTuan = 1;
        let conTro = thuHaiDauTien;

        while (conTro.getFullYear() <= y) {
            const thuHaiISO = DuLieuUngDung.chuyenNgayISO(conTro);
            const khoaNhom = `${conTro.getFullYear()}-${buHaiSo(conTro.getMonth() + 1)}`;
            const nhanNhom = `Tháng ${conTro.getMonth() + 1}/${conTro.getFullYear()}`;

            if (!nhomThang.has(khoaNhom)) {
                const nhomEl = document.createElement('optgroup');
                nhomEl.label = nhanNhom;
                nhomThang.set(khoaNhom, nhomEl);
                locTuan.appendChild(nhomEl);
            }

            const tuyChon = document.createElement('option');
            tuyChon.value = thuHaiISO;
            tuyChon.textContent = dinhDangNhanTuan(soTuan, conTro);
            nhomThang.get(khoaNhom).appendChild(tuyChon);

            conTro = DuLieuUngDung.congNgay(conTro, 7);
            soTuan++;
        }

        const thuHaiHomNayISO = DuLieuUngDung.chuyenNgayISO(DuLieuUngDung.layThuHai(new Date()));
        const tatCaLuaChon = Array.from(locTuan.options);
        const luaChonUuTien = thuHaiUuTienISO && tatCaLuaChon.find(o => o.value === thuHaiUuTienISO);
        const luaChonTuanNay = tatCaLuaChon.find(o => o.value === thuHaiHomNayISO);

        if (luaChonUuTien) {
            locTuan.value = luaChonUuTien.value;
        } else if (luaChonTuanNay) {
            locTuan.value = luaChonTuanNay.value;
        } else if (tatCaLuaChon.length > 0) {
            locTuan.value = tatCaLuaChon[0].value;
        }

        cacOCaDaChon.clear();
        hienThiThoiKhoaBieu();
        if (!bieuMauCaTruc.classList.contains('hidden')) {
            hienThiBangChonCaTruc();
        }
    }

    function layChuoiTuanDangChon() {
        const tuyChon = locTuan.options[locTuan.selectedIndex];
        return tuyChon ? tuyChon.textContent : '';
    }

    function chuyenTuanTheoSoNgay(lechNgay) {
        const thuHaiHienTai = DuLieuUngDung.phanTichNgayISO(locTuan.value);
        if (!thuHaiHienTai) return;
        const thuHaiDich = DuLieuUngDung.congNgay(thuHaiHienTai, lechNgay);
        const dichISO = DuLieuUngDung.chuyenNgayISO(thuHaiDich);

        const coTrongNamHienTai = Array.from(locTuan.options).some(o => o.value === dichISO);
        if (coTrongNamHienTai) {
            locTuan.value = dichISO;
            cacOCaDaChon.clear();
            hienThiThoiKhoaBieu();
            if (!bieuMauCaTruc.classList.contains('hidden')) {
                hienThiBangChonCaTruc();
            }
            return;
        }

        const chuNhatDich = DuLieuUngDung.congNgay(thuHaiDich, 6);
        const cacNamUngVien = [thuHaiDich.getFullYear(), chuNhatDich.getFullYear()];
        const cacNamKhaDung = Array.from(locNam.options).map(o => parseInt(o.value, 10));

        const namKhop = cacNamUngVien.find(cy => cacNamKhaDung.indexOf(cy) !== -1);
        if (namKhop !== undefined) {
            locNam.value = String(namKhop);
            napCacTuanTrongNam(namKhop, dichISO);
        } else {
            GiaoDien.canhBao({
                tieude: 'Ngoài phạm vi hiển thị',
                noidung: 'Đã chạm giới hạn năm hỗ trợ trên bộ lọc lịch trực.'
            });
        }
    }

    /* Thời khóa biểu ca trực tuần */
    function hienThiThoiKhoaBieu() {
        const dsCaTruc = DuLieuUngDung.taiCaTruc();
        const hoSo = layHoSoNhanVien();
        const ngayDauTuanISO = locTuan.value;
        const ngayThuHai = DuLieuUngDung.phanTichNgayISO(ngayDauTuanISO);
        const homNayISO = DuLieuUngDung.chuyenNgayISO(new Date());
        const bayGio = new Date();

        const caTrongTuan = dsCaTruc.filter(c => c.tuandautuan === ngayDauTuanISO);
        const caCuaToi = caTrongTuan.filter(c => laCaCuaToi(c, hoSo));
        const soGioThuc = caCuaToi.reduce((tong, c) => tong + DuLieuUngDung.gioCaTruc(c.maca), 0);
        const soGioHienThi = Number(soGioThuc.toFixed(1));
        const tenNVHienThi = (hoSo.hoten || '').trim() || nguoiDungHienTai.hoten || nguoiDungHienTai.email || 'Nhân viên';

        if (tomTatTuanTruc) {
            tomTatTuanTruc.innerHTML = `Lịch trực của <strong>${GiaoDien.locMaHtml(tenNVHienThi)}</strong> <span class="shift-summary-dot" aria-hidden="true">•</span> Tuần này đã đăng ký <strong>${caCuaToi.length} ca</strong> (${soGioHienThi} giờ)`;
        }
        capNhatNhan('side-shifts-count', `${caCuaToi.length} ca`);
        capNhatNhan('shift-count-pill', `${caCuaToi.length} ca tuần này`);

        const nhanTuan = layChuoiTuanDangChon();
        const thuTuCa = { sang: 1, chieu: 2, toi: 3 };

        const htmlCacDong = DuLieuUngDung.TEN_THU.map((tenThu, bu) => {
            const ngayObj = ngayThuHai ? DuLieuUngDung.congNgay(ngayThuHai, bu) : null;
            const ngayISO = ngayObj ? DuLieuUngDung.chuyenNgayISO(ngayObj) : '';
            const nhanNgay = ngayObj ? DuLieuUngDung.dinhDangNgay(ngayObj) : '';
            const laHomNay = Boolean(ngayISO && ngayISO === homNayISO);

            const caTrongNgay = caTrongTuan
                .filter(ca => ca.ngay === ngayISO || ca.thu === tenThu)
                .slice()
                .sort((a, b) => (thuTuCa[a.maca] || 9) - (thuTuCa[b.maca] || 9));

            const oThuNgay = `
                <div class="shift-day-name">${tenThu}${laHomNay ? ' <span class="shift-today-badge">Hôm nay</span>' : ''}</div>
                <div class="shift-day-date">${nhanNgay}</div>
            `;

            if (caTrongNgay.length === 0) {
                return `
                    <tr class="shift-day-end${laHomNay ? ' row-today' : ''}">
                        <td class="shift-day-cell">${oThuNgay}</td>
                        <td class="shift-time-cell"><span class="shift-empty-label">Trống (Nghỉ)</span></td>
                        <td class="shift-status-cell"><span class="shift-dash">—</span></td>
                        <td class="shift-action-cell"><span class="shift-dash">—</span></td>
                    </tr>
                `;
            }

            return caTrongNgay.map((c, idx) => {
                const laDongDau = idx === 0;
                const laDongCuoi = idx === caTrongNgay.length - 1;
                const laCuaToi = laCaCuaToi(c, hoSo);
                const trangThai = DuLieuUngDung.layTrangThaiCaTruc(c, bayGio);
                const lopNhan = trangThai === 'Đã hoàn thành'
                    ? 'is-done'
                    : (trangThai === 'Đang trực' ? 'is-active' : 'is-upcoming');

                const tagDongNghiep = (!laCuaToi && c.nhanvien)
                    ? `<span class="shift-colleague-tag">${GiaoDien.locMaHtml(c.nhanvien)}</span>`
                    : '';

                const noiDungHanhDong = (laCuaToi && trangThai === 'Sắp tới')
                    ? `<button type="button" class="btn-delete-shift" data-id="${GiaoDien.locMaHtml(c.id)}">Hủy</button>`
                    : '<span class="shift-dash">—</span>';

                const lopHang = [
                    laHomNay ? 'row-today' : '',
                    laDongCuoi ? 'shift-day-end' : 'shift-day-mid'
                ].filter(Boolean).join(' ');

                const cellThu = laDongDau
                    ? `<td class="shift-day-cell"${caTrongNgay.length > 1 ? ` rowspan="${caTrongNgay.length}"` : ''}>${oThuNgay}</td>`
                    : '';

                return `
                    <tr class="${lopHang}">
                        ${cellThu}
                        <td class="shift-time-cell">
                            <div class="shift-time-row">
                                <span class="shift-time-bullet" aria-hidden="true"></span>
                                <span class="shift-time-text">${GiaoDien.locMaHtml(c.giotruc)}</span>
                                ${tagDongNghiep}
                            </div>
                        </td>
                        <td class="shift-status-cell"><span class="shift-status-pill ${lopNhan}">${trangThai}</span></td>
                        <td class="shift-action-cell">${noiDungHanhDong}</td>
                    </tr>
                `;
            }).join('');
        }).join('');

        khungThoiKhoaBieu.innerHTML = `
            <table class="staff-data-table staff-timetable-table">
                <thead>
                    <tr>
                        <th style="width: 22%;">Thứ / Ngày</th>
                        <th style="width: 44%;">Ca Trực (${GiaoDien.locMaHtml(nhanTuan)})</th>
                        <th style="width: 20%;">Trạng thái</th>
                        <th style="width: 14%; text-align: center;">Hành động</th>
                    </tr>
                </thead>
                <tbody>${htmlCacDong}</tbody>
            </table>
        `;
    }

    if (khungThoiKhoaBieu) {
        khungThoiKhoaBieu.addEventListener('click', function(e) {
            const nut = e.target.closest('.btn-delete-shift');
            if (!nut) return;
            const maCaId = nut.getAttribute('data-id');
            const dsHienTai = DuLieuUngDung.taiCaTruc();
            const mucTieu = dsHienTai.find(item => item.id === maCaId);
            if (!mucTieu) return;

            GiaoDien.xacNhan({
                tieude: 'Xác nhận hủy ca trực',
                noidung: `Bạn có chắc chắn muốn hủy ${mucTieu.giotruc} vào ${mucTieu.thu} (${DuLieuUngDung.dinhDangNgay(mucTieu.ngay)}) không?`,
                loainutxacnhan: 'app-btn-danger',
                nutxacnhan: 'Hủy ca',
                nuthuy: 'Giữ lại',
                khixacnhan: function() {
                    const moiNhat = DuLieuUngDung.taiCaTruc();
                    const viTri = moiNhat.findIndex(item => item.id === maCaId);
                    if (viTri === -1) return;
                    moiNhat.splice(viTri, 1);
                    if (!DuLieuUngDung.luuCaTruc(moiNhat)) {
                        GiaoDien.loi({
                            tieude: 'Lỗi lưu dữ liệu',
                            noidung: 'Không thể cập nhật lịch trực.'
                        });
                        return;
                    }
                    hienThiThoiKhoaBieu();
                    if (!bieuMauCaTruc.classList.contains('hidden')) {
                        hienThiBangChonCaTruc();
                    }
                    GiaoDien.thanhCong({
                        tieude: 'Đã hủy ca trực',
                        noidung: 'Ca trực đã được xóa khỏi thời khóa biểu.',
                        chitiet: [
                            ['Ngày trực', `${mucTieu.thu}, ${DuLieuUngDung.dinhDangNgay(mucTieu.ngay)}`],
                            ['Khung giờ', mucTieu.giotruc]
                        ]
                    });
                }
            });
        });
    }

    function capNhatSoCaDaChon() {
        if (soCaDaChonEl) {
            soCaDaChonEl.textContent = `Đã chọn: ${cacOCaDaChon.size} ca`;
        }
    }

    /* Bảng chọn đăng ký đa ca trực */
    function hienThiBangChonCaTruc() {
        const dsCaTruc = DuLieuUngDung.taiCaTruc();
        const hoSo = layHoSoNhanVien();
        const ngayDauTuanISO = locTuan.value;
        const ngayThuHai = DuLieuUngDung.phanTichNgayISO(ngayDauTuanISO);
        const homNayISO = DuLieuUngDung.chuyenNgayISO(new Date());
        const bayGio = new Date();

        if (nhanTuanBieuMauCa) {
            nhanTuanBieuMauCa.textContent = layChuoiTuanDangChon();
        }

        const ngayTrongTuan = DuLieuUngDung.TEN_THU.map((tenThu, bu) => {
            const ngayObj = ngayThuHai ? DuLieuUngDung.congNgay(ngayThuHai, bu) : null;
            const ngayISO = ngayObj ? DuLieuUngDung.chuyenNgayISO(ngayObj) : '';
            const ngayNgan = ngayObj ? `${buHaiSo(ngayObj.getDate())}/${buHaiSo(ngayObj.getMonth() + 1)}` : '';
            return { tenThu, ngayISO, ngayNgan };
        });

        const htmlCotDau = ngayTrongTuan.map(d => `
            <th class="${d.ngayISO === homNayISO ? 'col-today' : ''}">
                <div>${d.tenThu}</div>
                <div style="font-size: 0.78rem; font-weight: 400;">${d.ngayNgan}</div>
            </th>
        `).join('');

        const htmlCacHang = DuLieuUngDung.LOAI_CA.map(loaiCa => {
            const htmlCacO = ngayTrongTuan.map(ngayInfo => {
                const khoaO = `${ngayInfo.ngayISO}|${loaiCa.ma}`;
                const caDaCo = dsCaTruc.find(c => c.ngay === ngayInfo.ngayISO && c.maca === loaiCa.ma);
                const daBatDau = DuLieuUngDung.caTrucDaBatDau(ngayInfo.ngayISO, loaiCa.ma, bayGio);

                let lop = 'shift-slot ';
                let nhan = '';
                let khoaNut = '';

                if (caDaCo) {
                    lop += laCaCuaToi(caDaCo, hoSo) ? 'slot-mine' : 'slot-taken';
                    nhan = laCaCuaToi(caDaCo, hoSo) ? 'Ca của bạn' : `Đã có: ${caDaCo.nhanvien || 'Nhân viên'}`;
                    khoaNut = 'disabled';
                    cacOCaDaChon.delete(khoaO);
                } else if (daBatDau) {
                    lop += 'slot-past';
                    nhan = 'Đã qua';
                    khoaNut = 'disabled';
                    cacOCaDaChon.delete(khoaO);
                } else {
                    const dangChon = cacOCaDaChon.has(khoaO);
                    lop += dangChon ? 'slot-selected' : 'slot-available';
                    nhan = dangChon ? 'Đã chọn' : '+ Chọn';
                }

                return `
                    <td>
                        <button type="button" class="${lop}" data-date="${GiaoDien.locMaHtml(ngayInfo.ngayISO)}" data-shift="${GiaoDien.locMaHtml(loaiCa.ma)}" ${khoaNut}>${GiaoDien.locMaHtml(nhan)}</button>
                    </td>
                `;
            }).join('');

            return `
                <tr>
                    <td class="shift-picker-row-label">
                        <div>${GiaoDien.locMaHtml(loaiCa.nhan)}</div>
                        <span class="shift-picker-row-time">${GiaoDien.locMaHtml(loaiCa.batdau)} - ${GiaoDien.locMaHtml(loaiCa.ketthuc)}</span>
                    </td>
                    ${htmlCacO}
                </tr>
            `;
        }).join('');

        bangChonCaTruc.innerHTML = `
            <thead>
                <tr>
                    <th>Buổi / Thứ</th>
                    ${htmlCotDau}
                </tr>
            </thead>
            <tbody>${htmlCacHang}</tbody>
        `;
        capNhatSoCaDaChon();
    }

    if (bangChonCaTruc) {
        bangChonCaTruc.addEventListener('click', function(e) {
            const nut = e.target.closest('.shift-slot');
            if (!nut || nut.disabled) return;
            const ngayISO = nut.getAttribute('data-date') || '';
            const maCa = nut.getAttribute('data-shift') || '';
            if (!ngayISO || !maCa) return;

            const khoaO = `${ngayISO}|${maCa}`;
            if (cacOCaDaChon.has(khoaO)) {
                cacOCaDaChon.delete(khoaO);
                nut.classList.remove('slot-selected');
                nut.classList.add('slot-available');
                nut.textContent = '+ Chọn';
            } else {
                cacOCaDaChon.set(khoaO, { ngayISO: ngayISO, maCa: maCa });
                nut.classList.remove('slot-available');
                nut.classList.add('slot-selected');
                nut.textContent = 'Đã chọn';
            }
            capNhatSoCaDaChon();
        });
    }

    napBoLocNam();
    napCacTuanTrongNam(locNam.value);

    locNam.addEventListener('change', function() {
        napCacTuanTrongNam(locNam.value);
    });

    locTuan.addEventListener('change', function() {
        cacOCaDaChon.clear();
        hienThiThoiKhoaBieu();
        if (!bieuMauCaTruc.classList.contains('hidden')) {
            hienThiBangChonCaTruc();
        }
    });

    nutTuanTruoc.addEventListener('click', function() {
        chuyenTuanTheoSoNgay(-7);
    });

    nutTuanSau.addEventListener('click', function() {
        chuyenTuanTheoSoNgay(7);
    });

    nutTuanNay.addEventListener('click', function() {
        const thuHaiTuanNay = DuLieuUngDung.layThuHai(new Date());
        const tuanNayISO = DuLieuUngDung.chuyenNgayISO(thuHaiTuanNay);
        const namHienTai = new Date().getFullYear();
        locNam.value = String(namHienTai);
        napCacTuanTrongNam(namHienTai, tuanNayISO);
    });

    nutThemCa.addEventListener('click', function() {
        const hoSo = layHoSoNhanVien();
        if (!hoSo.hoten || !hoSo.hoten.trim()) {
            GiaoDien.canhBao({
                tieude: 'Chưa có thông tin nhân viên',
                noidung: 'Vui lòng cập nhật họ tên trong mục Thông Tin Nhân Viên trước khi đăng ký ca trực.'
            });
            return;
        }
        cacOCaDaChon.clear();
        bieuMauCaTruc.classList.remove('hidden');
        hienThiBangChonCaTruc();
    });

    nutHuyCa.addEventListener('click', function() {
        cacOCaDaChon.clear();
        bieuMauCaTruc.classList.add('hidden');
    });

    nutBoChonCa.addEventListener('click', function() {
        cacOCaDaChon.clear();
        hienThiBangChonCaTruc();
    });

    nutXacNhanCa.addEventListener('click', function() {
        if (cacOCaDaChon.size === 0) {
            GiaoDien.canhBao({
                tieude: 'Chưa chọn ca trực',
                noidung: 'Vui lòng chọn ít nhất một ô ca trống trong bảng để đăng ký.'
            });
            return;
        }

        const hoSo = layHoSoNhanVien();
        const tenNhanVien = (hoSo.hoten || '').trim() || nguoiDungHienTai.hoten || nguoiDungHienTai.email;
        const sdtNhanVien = (hoSo.sodienthoai || '').trim();
        const dsCaTruc = DuLieuUngDung.taiCaTruc();
        const bayGio = new Date();

        const danhSachDaThem = [];
        let soBiBoQua = 0;

        const thuTuCa = { sang: 1, chieu: 2, toi: 3 };
        const luaChonSapXep = Array.from(cacOCaDaChon.values()).sort((a, b) => {
            if (a.ngayISO !== b.ngayISO) return a.ngayISO.localeCompare(b.ngayISO);
            return (thuTuCa[a.maCa] || 9) - (thuTuCa[b.maCa] || 9);
        });

        luaChonSapXep.forEach(oCa => {
            const daBatDau = DuLieuUngDung.caTrucDaBatDau(oCa.ngayISO, oCa.maCa, bayGio);
            const biTrung = dsCaTruc.some(c => c.ngay === oCa.ngayISO && c.maca === oCa.maCa);
            if (daBatDau || biTrung) {
                soBiBoQua++;
                return;
            }
            const banGhi = DuLieuUngDung.taoBanGhiCaTruc(oCa.ngayISO, oCa.maCa, tenNhanVien, sdtNhanVien, nguoiDungHienTai.email);
            if (banGhi) {
                dsCaTruc.push(banGhi);
                danhSachDaThem.push(banGhi);
            }
        });

        if (danhSachDaThem.length === 0) {
            GiaoDien.loi({
                tieude: 'Không thể đăng ký ca trực',
                noidung: 'Tất cả các ca đã chọn đều đã quá giờ hoặc vừa có nhân viên khác đăng ký.'
            });
            cacOCaDaChon.clear();
            hienThiThoiKhoaBieu();
            hienThiBangChonCaTruc();
            return;
        }

        if (!DuLieuUngDung.luuCaTruc(dsCaTruc)) {
            GiaoDien.loi({
                tieude: 'Lỗi lưu dữ liệu',
                noidung: 'Không thể lưu lịch trực vào cơ sở dữ liệu.'
            });
            return;
        }

        const chuoiTuan = layChuoiTuanDangChon();
        cacOCaDaChon.clear();
        bieuMauCaTruc.classList.add('hidden');
        hienThiThoiKhoaBieu();

        let loiNhanThanhCong = `Bạn đã đăng ký ${danhSachDaThem.length} ca trong ${chuoiTuan}.`;
        if (soBiBoQua > 0) {
            loiNhanThanhCong += ` (${soBiBoQua} ca đã qua giờ hoặc bị trùng nên được bỏ qua.)`;
        }

        GiaoDien.thanhCong({
            tieude: 'Đăng ký ca trực thành công!',
            noidung: loiNhanThanhCong,
            bang: {
                tieude: ['Thứ', 'Ngày', 'Ca'],
                dong: danhSachDaThem.map(r => [r.thu, DuLieuUngDung.dinhDangNgay(r.ngay), r.giotruc])
            }
        });
    });

    /* Quản lý khách hàng và đơn hàng */
    const khungDanhSachKhach = document.getElementById('customer-list-container');
    const khuKpiKhachNV = document.getElementById('staff-cust-kpis');
    const cacTabKhachNV = document.getElementById('staff-cust-tabs');
    const oTimKiemToanTrang = document.getElementById('staff-global-search');
    const formTimKiemToanTrang = document.getElementById('staff-global-search-form');
    const boLocLoaiYeuCau = document.getElementById('staff-request-type-filter');
    const boLocTrangThaiYeuCau = document.getElementById('staff-request-status-filter');
    const khungBoLocYeuCau = document.querySelector('.staff-cust-filters');

    let tabKhachDangChon = 'requests';

    function dinhDangVnd(soTien) {
        return Number(soTien || 0).toLocaleString('vi-VN') + 'đ';
    }

    function layCoTrangThaiYeuCau(muc) {
        const daThuHoi = Boolean(muc && (muc.trangthai === 'dathuhoi' || muc.nguoithuhoi));
        const daXacNhan = Boolean(muc && !daThuHoi && (muc.trangthai === 'daxacnhan' || muc.nguoixacnhan));
        return { daThuHoi: daThuHoi, daXacNhan: daXacNhan, dangCho: !daThuHoi && !daXacNhan };
    }

    function layKhoDuLieuYeuCau(loai) {
        return loai === 'dichvu'
            ? { tai: DuLieuUngDung.taiDangKyDichVu, luu: DuLieuUngDung.luuDangKyDichVu }
            : { tai: DuLieuUngDung.taiDonHang, luu: DuLieuUngDung.luuDonHang };
    }

    function capNhatBanGhiYeuCau(loai, chiSoThuc, hamTaoBanVa, loiNhanLuuLoi) {
        const kho = layKhoDuLieuYeuCau(loai);
        const moiNhat = kho.tai();
        const mucTieu = moiNhat[chiSoThuc];
        if (!mucTieu) return null;
        const banVa = hamTaoBanVa(mucTieu);
        if (!banVa) return { dahuybo: true };
        moiNhat[chiSoThuc] = Object.assign({}, mucTieu, banVa);
        if (!kho.luu(moiNhat)) {
            GiaoDien.loi({ tieude: 'Lỗi lưu dữ liệu', noidung: loiNhanLuuLoi });
            return null;
        }
        return moiNhat[chiSoThuc];
    }

    function layThongTinNhanVienXacNhan() {
        const hoSo = layHoSoNhanVien();
        return {
            ten: (hoSo.hoten || '').trim() || nguoiDungHienTai.hoten || nguoiDungHienTai.email || 'Nhân viên',
            email: nguoiDungHienTai.email || '',
            sodienthoai: (hoSo.sodienthoai || '').trim()
        };
    }

    function taiBanTongHopKhachHang() {
        const dsDangKyDV = DuLieuUngDung.taiDangKyDichVu();
        const dsDonHang = DuLieuUngDung.taiDonHang();
        const danhMucDV = DuLieuUngDung.taiDichVu();
        const danhMucSP = DuLieuUngDung.taiSanPham();
        const dsNguoiDung = DuLieuUngDung.taiNguoiDung();

        let hoSoCu = null;
        try {
            hoSoCu = JSON.parse(localStorage.getItem(KHOA_HOSO_KHACHHANG));
        } catch (loi) {
            hoSoCu = null;
        }

        const dvTheoId = new Map();
        const dvTheoTen = new Map();
        danhMucDV.forEach(dv => {
            if (!dv) return;
            if (dv.id) dvTheoId.set(dv.id, dv);
            if (dv.ten) dvTheoTen.set(dv.ten.trim().toLowerCase(), dv);
        });

        const spTheoId = new Map();
        danhMucSP.forEach(sp => {
            if (sp && sp.id) spTheoId.set(sp.id, sp);
        });

        const layAnhSPAnToan = (sp) => {
            const tho = (sp && (sp.hinhanh || sp.image)) || DuLieuUngDung.taoHinhMinhHoaSanPham(sp || {});
            return typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
                ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
                : tho;
        };

        const layAnhDVAnToan = (dv) => {
            const tho = (dv && (dv.hinhanh || dv.image)) || DuLieuUngDung.taoHinhMinhHoaDichVu(dv || {});
            return typeof DuLieuUngDung.chuanHoaDuongDanAnh === 'function'
                ? DuLieuUngDung.chuanHoaDuongDanAnh(tho)
                : tho;
        };

        const banDoKhach = new Map();
        const damBaoNhomKhach = (khoa, khoiTao) => {
            if (!banDoKhach.has(khoa)) {
                banDoKhach.set(khoa, {
                    khoa: khoa,
                    email: khoiTao.email || '',
                    hoten: khoiTao.hoten || 'Khách hàng',
                    sodienthoai: khoiTao.sodienthoai || 'Chưa cập nhật',
                    ngaysinh: khoiTao.ngaysinh || 'Chưa cập nhật',
                    diachi: khoiTao.diachi || 'Chưa cập nhật',
                    anhdaidien: khoiTao.anhdaidien || '',
                    dichvu: [],
                    donhang: []
                });
            }
            return banDoKhach.get(khoa);
        };

        dsNguoiDung.forEach(nd => {
            if (!nd || nd.vaitro !== 'khachhang') return;
            const khoa = (nd.email || nd.sodienthoai || nd.hoten || '').trim().toLowerCase();
            if (!khoa) return;
            const khopCu = hoSoCu && (!hoSoCu.email || hoSoCu.email.trim().toLowerCase() === khoa);
            damBaoNhomKhach(khoa, {
                email: nd.email || '',
                hoten: nd.hoten || (khopCu ? hoSoCu.hoten : '') || nd.email,
                sodienthoai: nd.sodienthoai || (khopCu ? hoSoCu.sodienthoai : '') || 'Chưa cập nhật',
                ngaysinh: nd.ngaysinh || (khopCu ? hoSoCu.ngaysinh : '') || 'Chưa cập nhật',
                diachi: nd.diachi || (khopCu ? hoSoCu.diachi : '') || 'Chưa cập nhật',
                anhdaidien: nd.anhdaidien || (khopCu ? hoSoCu.anhdaidien : '') || ''
            });
        });

        const danhSachYeuCau = [];

        dsDangKyDV.forEach((dk, chiSoThuc) => {
            if (!dk) return;
            const khoaEmail = (dk.emailkhachhang || '').trim().toLowerCase();
            const khoaNhom = khoaEmail || (dk.sdtkhachhang ? `sdt:${dk.sdtkhachhang.trim()}` : '__cucbo__');
            const duPhong = (khoaNhom === '__cucbo__' && hoSoCu) ? hoSoCu : {};
            const nhom = damBaoNhomKhach(khoaNhom, {
                email: dk.emailkhachhang || duPhong.email || '',
                hoten: dk.tenkhachhang || duPhong.hoten || dk.emailkhachhang || 'Khách hàng',
                sodienthoai: dk.sdtkhachhang || duPhong.sodienthoai || 'Chưa cập nhật',
                ngaysinh: duPhong.ngaysinh || 'Chưa cập nhật',
                diachi: duPhong.diachi || 'Chưa cập nhật',
                anhdaidien: duPhong.anhdaidien || ''
            });
            if (nhom.hoten === 'Khách hàng' && dk.tenkhachhang) nhom.hoten = dk.tenkhachhang;
            if (nhom.sodienthoai === 'Chưa cập nhật' && dk.sdtkhachhang) nhom.sodienthoai = dk.sdtkhachhang;
            nhom.dichvu.push(Object.assign({}, dk, { _chiSoThuc: chiSoThuc }));

            const thongTinDV = (dk.madichvu && dvTheoId.get(dk.madichvu)) ||
                (dk.ten && dvTheoTen.get(dk.ten.trim().toLowerCase())) || {};
            const coTT = layCoTrangThaiYeuCau(dk);
            const mocTG = dk.thoigiandat ? Date.parse(dk.thoigiandat) : 0;

            const lichHenDV = [dk.ngayhen, dk.khunggio].filter(Boolean).join(' · ');
            const cacChipDV = [
                lichHenDV ? `Lịch hẹn: ${lichHenDV}` : '',
                thongTinDV.danhmuc,
                thongTinDV.doituong,
                thongTinDV.diadiem,
                thongTinDV.thoiluong
            ].filter(Boolean);

            danhSachYeuCau.push({
                loai: 'dichvu',
                chiSoThuc: chiSoThuc,
                ma: dk.id || `DV-${chiSoThuc + 1}`,
                tieude: dk.ten || 'Dịch vụ chăm sóc',
                thongtinphu: [thongTinDV.danhmuc, thongTinDV.doituong, thongTinDV.diadiem, thongTinDV.thoiluong].filter(Boolean).join(' · ') || 'Dịch vụ Mẹ & Bé',
                cacChip: cacChipDV,
                hinhanh: layAnhDVAnToan(thongTinDV),
                gia: Number(dk.gia > 0 ? dk.gia : (thongTinDV.gia || 0)),
                ngayhen: dk.ngayhen || '',
                khunggio: dk.khunggio || '',
                magiamgia: dk.magiamgia || '',
                tiengiam: Number(dk.tiengiam || 0),
                nhanngay: dk.thoigiandat ? new Date(dk.thoigiandat).toLocaleString('vi-VN') : (dk.ngay || '—'),
                mocSapXep: isNaN(mocTG) ? 0 : mocTG,
                tenkhachhang: dk.tenkhachhang || nhom.hoten,
                emailkhachhang: nhom.email,
                sdtkhachhang: dk.sdtkhachhang || nhom.sodienthoai,
                diachikhachhang: dk.diachi || nhom.diachi,
                anhkhachhang: nhom.anhdaidien,
                daThuHoi: coTT.daThuHoi,
                daXacNhan: coTT.daXacNhan,
                nguoixacnhan: dk.nguoixacnhan || '',
                thoigianxacnhan: dk.thoigianxacnhan || '',
                nguoithuhoi: dk.nguoithuhoi || '',
                thoigianthuhoi: dk.thoigianthuhoi || '',
                loinhanthuhoi: dk.loinhanthuhoi || '',
                trangthaithanhtoan: dk.trangthaithanhtoan || '',
                hinhthucthanhtoan: dk.hinhthucthanhtoan || '',
                thoigianthanhtoan: dk.thoigianthanhtoan || '',
                dulieugoc: dk,
                thongTinDV: thongTinDV
            });
        });

        dsDonHang.forEach((dh, chiSoThuc) => {
            if (!dh) return;
            const khoaEmail = (dh.emailkhachhang || '').trim().toLowerCase();
            const khoaNhom = khoaEmail || (dh.sdtkhachhang ? `sdt:${dh.sdtkhachhang.trim()}` : '__cucbo__');
            const duPhong = (khoaNhom === '__cucbo__' && hoSoCu) ? hoSoCu : {};
            const nhom = damBaoNhomKhach(khoaNhom, {
                email: dh.emailkhachhang || duPhong.email || '',
                hoten: dh.tenkhachhang || duPhong.hoten || dh.emailkhachhang || 'Khách hàng',
                sodienthoai: dh.sdtkhachhang || duPhong.sodienthoai || 'Chưa cập nhật',
                ngaysinh: duPhong.ngaysinh || 'Chưa cập nhật',
                diachi: dh.diachigiao || duPhong.diachi || 'Chưa cập nhật',
                anhdaidien: duPhong.anhdaidien || ''
            });
            if (nhom.diachi === 'Chưa cập nhật' && dh.diachigiao) nhom.diachi = dh.diachigiao;
            if (nhom.sodienthoai === 'Chưa cập nhật' && dh.sdtkhachhang) nhom.sodienthoai = dh.sdtkhachhang;
            nhom.donhang.push(Object.assign({}, dh, { _chiSoThuc: chiSoThuc }));

            const dsSP = Array.isArray(dh.danhsachsanpham) ? dh.danhsachsanpham.map(sp => {
                const spKhop = sp.id ? spTheoId.get(sp.id) : null;
                return Object.assign({}, sp, {
                    ma: DuLieuUngDung.dinhDangMaSanPham(sp.ma || (spKhop && spKhop.ma) || sp.id || ''),
                    hinhanh: layAnhSPAnToan(spKhop || sp)
                });
            }) : [];
            const tongSoLuong = dsSP.reduce((tong, sp) => tong + (Number(sp.soluong) || 1), 0);
            const coTT = layCoTrangThaiYeuCau(dh);
            const mocTG = dh.thoigiandat ? Date.parse(dh.thoigiandat) : 0;

            danhSachYeuCau.push({
                loai: 'donhang',
                chiSoThuc: chiSoThuc,
                ma: dh.madon || `DH-${chiSoThuc + 1}`,
                tieude: `Đơn hàng ${dh.madon || ''} (${tongSoLuong} sản phẩm)`,
                danhsachsanpham: dsSP,
                gia: Number(dh.tongtien || 0),
                nhanngay: dh.thoigiandat ? new Date(dh.thoigiandat).toLocaleString('vi-VN') : (dh.ngay || '—'),
                mocSapXep: isNaN(mocTG) ? 0 : mocTG,
                tenkhachhang: dh.tenkhachhang || nhom.hoten,
                emailkhachhang: dh.emailkhachhang || nhom.email,
                sdtkhachhang: dh.sdtkhachhang || nhom.sodienthoai,
                diachikhachhang: dh.diachigiao || nhom.diachi,
                anhkhachhang: nhom.anhdaidien,
                daThuHoi: coTT.daThuHoi,
                daXacNhan: coTT.daXacNhan,
                nguoixacnhan: dh.nguoixacnhan || '',
                thoigianxacnhan: dh.thoigianxacnhan || '',
                nguoithuhoi: dh.nguoithuhoi || '',
                thoigianthuhoi: dh.thoigianthuhoi || '',
                loinhanthuhoi: dh.loinhanthuhoi || '',
                trangthaithanhtoan: dh.trangthaithanhtoan || '',
                hinhthucthanhtoan: dh.hinhthucthanhtoan || '',
                thoigianthanhtoan: dh.thoigianthanhtoan || '',
                magiamgia: dh.magiamgia || '',
                tiengiam: Number(dh.tiengiam || 0),
                dulieugoc: dh
            });
        });

        if (banDoKhach.size === 0 && hoSoCu && (hoSoCu.hoten || hoSoCu.sodienthoai || hoSoCu.diachi)) {
            damBaoNhomKhach('__cucbo__', {
                email: hoSoCu.email || '',
                hoten: hoSoCu.hoten || 'Khách hàng',
                sodienthoai: hoSoCu.sodienthoai || 'Chưa cập nhật',
                ngaysinh: hoSoCu.ngaysinh || 'Chưa cập nhật',
                diachi: hoSoCu.diachi || 'Chưa cập nhật',
                anhdaidien: hoSoCu.anhdaidien || ''
            });
        }

        const hangTrangThai = y => (y.daThuHoi ? 2 : (y.daXacNhan ? 1 : 0));
        danhSachYeuCau.sort((a, b) => {
            const ha = hangTrangThai(a);
            const hb = hangTrangThai(b);
            if (ha !== hb) return ha - hb;
            return b.mocSapXep - a.mocSapXep;
        });

        const demCho = ds => ds.filter(x => layCoTrangThaiYeuCau(x).dangCho).length;
        const danhSachKhach = Array.from(banDoKhach.values()).sort((a, b) => {
            const choA = demCho(a.dichvu) + demCho(a.donhang);
            const choB = demCho(b.dichvu) + demCho(b.donhang);
            if (choB !== choA) return choB - choA;
            return (b.dichvu.length + b.donhang.length) - (a.dichvu.length + a.donhang.length);
        });

        return { danhsachyeucau: danhSachYeuCau, danhsachkhach: danhSachKhach };
    }

    function xacNhanYeuCauKhach(loai, chiSoThuc) {
        const laDichVu = loai === 'dichvu';
        const kho = layKhoDuLieuYeuCau(loai);
        const danhSach = kho.tai();
        const muc = danhSach[chiSoThuc];
        if (!muc) return;

        if (layCoTrangThaiYeuCau(muc).daXacNhan) {
            hienThiDanhSachKhach();
            GiaoDien.canhBao({
                tieude: laDichVu ? 'Dịch vụ đã được xác nhận' : 'Đơn hàng đã được xác nhận',
                noidung: `${laDichVu ? 'Dịch vụ' : 'Đơn hàng'} này đã được "${muc.nguoixacnhan || 'Nhân viên'}" xác nhận trước đó.`
            });
            return;
        }

        const thongTinNV = layThongTinNhanVienXacNhan();
        const thoiDiemISO = new Date().toISOString();
        const nhanTieuDe = laDichVu
            ? `dịch vụ "${muc.ten || 'Dịch vụ'}"`
            : `đơn hàng ${muc.madon || ''} (${dinhDangVnd(muc.tongtien)})`;

        GiaoDien.xacNhan({
            tieude: laDichVu ? 'Xác nhận đăng ký dịch vụ' : `Xác nhận đơn hàng ${muc.madon || ''}`,
            noidung: `Xác nhận ${laDichVu ? 'tiếp nhận ' : ''}${nhanTieuDe} của khách hàng "${muc.tenkhachhang || muc.emailkhachhang || 'Khách hàng'}"? Sau khi xác nhận, khách hàng sẽ thấy tên bạn và không thể tự hủy.`,
            nutxacnhan: laDichVu ? 'Xác nhận ngay' : 'Xác nhận đơn hàng',
            nuthuy: 'Hủy',
            khixacnhan: function() {
                const daCapNhat = capNhatBanGhiYeuCau(loai, chiSoThuc, function(mucTieu) {
                    if (layCoTrangThaiYeuCau(mucTieu).daXacNhan) return null;
                    return {
                        trangthai: 'daxacnhan',
                        nguoixacnhan: thongTinNV.ten,
                        emailxacnhan: thongTinNV.email,
                        sdtxacnhan: thongTinNV.sodienthoai,
                        thoigianxacnhan: thoiDiemISO
                    };
                }, 'Không thể cập nhật trạng thái vào cơ sở dữ liệu.');

                hienThiDanhSachKhach();
                if (!daCapNhat || daCapNhat.dahuybo) return;

                GiaoDien.thanhCong({
                    tieude: laDichVu ? 'Đã xác nhận dịch vụ!' : 'Đã xác nhận đơn hàng!',
                    noidung: 'Trạng thái đã xác nhận và tên nhân viên xử lý đã đồng bộ sang trang Khách Hàng.',
                    chitiet: laDichVu
                        ? [
                            ['Dịch vụ', daCapNhat.ten || 'Dịch vụ'],
                            ['Khách hàng', daCapNhat.tenkhachhang || daCapNhat.emailkhachhang || 'Chưa cập nhật'],
                            ['Nhân viên xác nhận', thongTinNV.ten],
                            ['Thời gian xác nhận', new Date(thoiDiemISO).toLocaleString('vi-VN')]
                        ]
                        : [
                            ['Mã đơn hàng', daCapNhat.madon || '—'],
                            ['Khách hàng', `${daCapNhat.tenkhachhang || 'Khách hàng'} (${daCapNhat.sdtkhachhang || 'Chưa có SĐT'})`],
                            ['Tổng thanh toán', dinhDangVnd(daCapNhat.tongtien)],
                            ['Nhân viên xác nhận', thongTinNV.ten],
                            ['Thời gian xác nhận', new Date(thoiDiemISO).toLocaleString('vi-VN')]
                        ]
                });
            }
        });
    }

    function moHopThoaiThuHoi(yeuCau) {
        const hopThuHoi = document.getElementById('recall-modal');
        const tieuDeEl = document.getElementById('recall-modal-title');
        const tomTatEl = document.getElementById('recall-modal-summary');
        const oLoiNhan = document.getElementById('recall-message-input');
        if (!hopThuHoi || !yeuCau) return;

        document.getElementById('recall-kind').value = yeuCau.loai;
        document.getElementById('recall-real-index').value = String(yeuCau.chiSoThuc);
        if (tieuDeEl) {
            tieuDeEl.textContent = yeuCau.loai === 'dichvu' ? 'Thu Hồi Dịch Vụ Đã Xác Nhận' : 'Thu Hồi Đơn Hàng Đã Xác Nhận';
        }
        if (tomTatEl) {
            tomTatEl.innerHTML = `
                <div><strong>${yeuCau.loai === 'dichvu' ? 'Dịch vụ' : 'Đơn hàng'}:</strong> ${GiaoDien.locMaHtml(yeuCau.tieude)} (${GiaoDien.locMaHtml(yeuCau.ma)})</div>
                <div><strong>Khách hàng:</strong> ${GiaoDien.locMaHtml(yeuCau.tenkhachhang)} · <strong>SĐT:</strong> ${GiaoDien.locMaHtml(yeuCau.sdtkhachhang)}</div>
                ${yeuCau.nguoixacnhan ? `<div><strong>Đã xác nhận trước đó bởi:</strong> ${GiaoDien.locMaHtml(yeuCau.nguoixacnhan)}</div>` : ''}
            `;
        }
        if (oLoiNhan) oLoiNhan.value = '';
        hopThuHoi.classList.remove('hidden');
        if (oLoiNhan) oLoiNhan.focus();
    }

    function moChiTietYeuCau(yeuCau) {
        if (!yeuCau) return;
        const thoiGianXacNhan = yeuCau.thoigianxacnhan ? new Date(yeuCau.thoigianxacnhan).toLocaleString('vi-VN') : '';
        const thoiGianThuHoi = yeuCau.thoigianthuhoi ? new Date(yeuCau.thoigianthuhoi).toLocaleString('vi-VN') : '';
        const chuTrangThai = yeuCau.daThuHoi
            ? `Đã thu hồi bởi ${yeuCau.nguoithuhoi}`
            : (yeuCau.daXacNhan ? `Đã xác nhận bởi ${yeuCau.nguoixacnhan}` : 'Chờ nhân viên xác nhận');

        if (yeuCau.loai === 'dichvu') {
            const quyenLoi = Array.isArray(yeuCau.thongTinDV && yeuCau.thongTinDV.quyenloi) ? yeuCau.thongTinDV.quyenloi : [];
            const moTaThanhToan = yeuCau.daXacNhan
                ? (yeuCau.trangthaithanhtoan === 'dathanhtoan'
                    ? `Đã thanh toán (${yeuCau.hinhthucthanhtoan || 'Hoàn tất'}${yeuCau.thoigianthanhtoan ? ` · ${new Date(yeuCau.thoigianthanhtoan).toLocaleString('vi-VN')}` : ''})`
                    : 'Chờ khách hàng thanh toán')
                : 'Mở sau khi nhân viên xác nhận';
            const lichHenStr = [yeuCau.ngayhen, yeuCau.khunggio].filter(Boolean).join(' · ');
            const chiTiet = [
                ['Mã đăng ký', yeuCau.ma],
                ['Trạng thái', chuTrangThai],
                ['Thanh toán', moTaThanhToan],
                ['Thời gian đặt', yeuCau.nhanngay],
                ['Giá gói', yeuCau.gia > 0 ? dinhDangVnd(yeuCau.gia) : 'Liên hệ tư vấn'],
                ['SĐT khách hàng', yeuCau.sdtkhachhang],
                ['Tài khoản', yeuCau.emailkhachhang || 'Hồ sơ cục bộ'],
                ['Địa chỉ', yeuCau.diachikhachhang]
            ];
            if (lichHenStr) chiTiet.splice(4, 0, ['Lịch hẹn dự kiến', lichHenStr]);
            if (yeuCau.magiamgia && yeuCau.tiengiam > 0) {
                chiTiet.splice(chiTiet.length - 3, 0, ['Mã ưu đãi', `${yeuCau.magiamgia} (-${dinhDangVnd(yeuCau.tiengiam)})`]);
            }
            if (yeuCau.daXacNhan && thoiGianXacNhan) {
                chiTiet.splice(2, 0, ['Thời gian xác nhận', thoiGianXacNhan]);
            }
            if (yeuCau.daThuHoi) {
                chiTiet.splice(2, 0, ['Lời nhắn thu hồi', yeuCau.loinhanthuhoi || 'Không có lời nhắn']);
                if (thoiGianThuHoi) chiTiet.splice(2, 0, ['Thời gian thu hồi', thoiGianThuHoi]);
            }
            GiaoDien.hoSo({
                anhdaidien: yeuCau.anhkhachhang,
                hoten: `${yeuCau.tieude} — ${yeuCau.tenkhachhang}`,
                phude: yeuCau.thongtinphu,
                chitiet: chiTiet,
                cacphan: [
                    {
                        tieude: `Quyền lợi gói dịch vụ (${quyenLoi.length})`,
                        bang: quyenLoi.length > 0 ? {
                            tieude: ['STT', 'Nội dung quyền lợi'],
                            dong: quyenLoi.map((ql, i) => [String(i + 1), ql])
                        } : null,
                        trong: 'Không có ghi chú quyền lợi bổ sung.'
                    }
                ]
            });
            return;
        }

        const moTaTTDon = yeuCau.daXacNhan
            ? (yeuCau.trangthaithanhtoan === 'dathanhtoan'
                ? `Đã thanh toán (${yeuCau.hinhthucthanhtoan || 'Hoàn tất'}${yeuCau.thoigianthanhtoan ? ` · ${new Date(yeuCau.thoigianthanhtoan).toLocaleString('vi-VN')}` : ''})`
                : 'Chờ khách hàng thanh toán')
            : 'Mở sau khi nhân viên xác nhận';
        const chiTiet = [
            ['Mã đơn hàng', yeuCau.ma],
            ['Trạng thái', chuTrangThai],
            ['Thanh toán', moTaTTDon],
            ['Thời gian đặt', yeuCau.nhanngay],
            ['Khách hàng', `${yeuCau.tenkhachhang} (${yeuCau.sdtkhachhang})`],
            ['Địa chỉ giao hàng', yeuCau.diachikhachhang],
            ['Tổng thanh toán', dinhDangVnd(yeuCau.gia)]
        ];
        if (yeuCau.magiamgia && yeuCau.tiengiam > 0) {
            chiTiet.splice(chiTiet.length - 1, 0, ['Mã ưu đãi', `${yeuCau.magiamgia} (-${dinhDangVnd(yeuCau.tiengiam)})`]);
        }
        if (yeuCau.daXacNhan && thoiGianXacNhan) {
            chiTiet.splice(2, 0, ['Thời gian xác nhận', thoiGianXacNhan]);
        }
        if (yeuCau.daThuHoi) {
            chiTiet.splice(2, 0, ['Lời nhắn thu hồi', yeuCau.loinhanthuhoi || 'Không có lời nhắn']);
            if (thoiGianThuHoi) chiTiet.splice(2, 0, ['Thời gian thu hồi', thoiGianThuHoi]);
        }

        GiaoDien.thanhCong({
            tieude: `Chi tiết đơn hàng ${yeuCau.ma}`,
            noidung: 'Chi tiết đầy đủ sản phẩm và thông tin giao hàng của khách:',
            chitiet: chiTiet,
            bang: {
                tieude: ['Mã SP', 'Sản phẩm', 'Đơn giá', 'SL', 'Thành tiền'],
                dong: (yeuCau.danhsachsanpham || []).map(sp => [
                    sp.ma || '—',
                    sp.ten || '',
                    dinhDangVnd(sp.gia),
                    String(sp.soluong || 1),
                    dinhDangVnd((sp.gia || 0) * (sp.soluong || 1))
                ])
            }
        });
    }

    function moChiTietKhachHang(khach) {
        if (!khach) return;
        const tongChiTieu = khach.donhang
            .filter(o => !layCoTrangThaiYeuCau(o).daThuHoi)
            .reduce((s, o) => s + (Number(o.tongtien) || 0), 0);
        const nhanTrangThai = r => {
            const co = layCoTrangThaiYeuCau(r);
            return co.daThuHoi ? 'Đã thu hồi' : (co.daXacNhan ? 'Đã xác nhận' : 'Chờ xác nhận');
        };
        const nhanNguoiXuLy = r => (layCoTrangThaiYeuCau(r).daThuHoi ? `Thu hồi: ${r.nguoithuhoi || '—'}` : (r.nguoixacnhan || '—'));

        GiaoDien.hoSo({
            anhdaidien: khach.anhdaidien,
            hoten: khach.hoten,
            phude: khach.email ? `Tài khoản: ${khach.email}` : 'Khách hàng hệ thống',
            chitiet: [
                ['Tài khoản / Email', khach.email || 'Chưa cập nhật'],
                ['Số điện thoại', khach.sodienthoai],
                ['Ngày sinh', khach.ngaysinh],
                ['Địa chỉ', khach.diachi],
                ['Tổng chi tiêu đơn SP', tongChiTieu > 0 ? dinhDangVnd(tongChiTieu) : '0đ']
            ],
            cacphan: [
                {
                    tieude: `Dịch vụ đã đăng ký (${khach.dichvu.length})`,
                    bang: khach.dichvu.length > 0 ? {
                        tieude: ['Mã', 'Dịch vụ', 'Ngày đặt', 'Trạng thái', 'Nhân viên xử lý'],
                        dong: khach.dichvu.map(s => [
                            s.id || '—',
                            s.ten || '',
                            s.ngay || '',
                            nhanTrangThai(s),
                            nhanNguoiXuLy(s)
                        ])
                    } : null,
                    trong: 'Khách hàng chưa đặt dịch vụ nào.'
                },
                {
                    tieude: `Đơn hàng sản phẩm (${khach.donhang.length})`,
                    bang: khach.donhang.length > 0 ? {
                        tieude: ['Mã đơn', 'Sản phẩm', 'Tổng tiền', 'Trạng thái', 'Nhân viên xử lý'],
                        dong: khach.donhang.map(o => [
                            o.madon || '—',
                            Array.isArray(o.danhsachsanpham) ? o.danhsachsanpham.map(sp => `${sp.ma ? `[${sp.ma}] ` : ''}${sp.ten} (×${sp.soluong || 1})`).join(', ') : '',
                            dinhDangVnd(o.tongtien),
                            nhanTrangThai(o),
                            nhanNguoiXuLy(o)
                        ])
                    } : null,
                    trong: 'Khách hàng chưa đặt đơn hàng sản phẩm nào.'
                }
            ]
        });
    }

    let dsYeuCauDangHienThi = [];
    let dsKhachDangLoc = [];

    function taoKhoiTrongNV(tieuDe, moTa) {
        return `
            <div class="staff-empty-state">
                <div class="staff-empty-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path>
                        <rect x="9" y="3" width="6" height="4" rx="1"></rect>
                        <line x1="9" y1="12" x2="15" y2="12"></line>
                        <line x1="9" y1="16" x2="13" y2="16"></line>
                    </svg>
                </div>
                <div class="staff-empty-title">${GiaoDien.locMaHtml(tieuDe)}</div>
                ${moTa ? `<div class="staff-empty-sub">${GiaoDien.locMaHtml(moTa)}</div>` : ''}
            </div>
        `;
    }

    function datTabKhachHang(tenTab) {
        tabKhachDangChon = tenTab || 'requests';
        if (cacTabKhachNV) {
            cacTabKhachNV.querySelectorAll('.staff-cust-tab').forEach(b => {
                b.classList.toggle('active', b.getAttribute('data-tab') === tabKhachDangChon);
            });
        }
    }

    function hienThiDanhSachKhach() {
        const banTongHop = taiBanTongHopKhachHang();
        const soCho = banTongHop.danhsachyeucau.filter(r => !r.daXacNhan && !r.daThuHoi).length;
        const soDaXacNhan = banTongHop.danhsachyeucau.filter(r => r.daXacNhan).length;
        const soDaThuHoi = banTongHop.danhsachyeucau.filter(r => r.daThuHoi).length;
        const doanhThuDonSP = banTongHop.danhsachyeucau
            .filter(r => r.loai === 'donhang' && !r.daThuHoi)
            .reduce((s, r) => s + r.gia, 0);

        capNhatNhan('side-req-pending-count', soCho);
        capNhatNhan('side-req-confirmed-count', soDaXacNhan);
        capNhatNhan('side-req-recalled-count', soDaThuHoi);
        capNhatNhan('side-customers-count', banTongHop.danhsachkhach.length);

        const huyHieuCho = document.getElementById('side-pending-badge');
        if (huyHieuCho) {
            huyHieuCho.textContent = String(soCho);
            huyHieuCho.classList.toggle('hidden', soCho <= 0);
        }

        if (khuKpiKhachNV) {
            const cacKpi = [
                {
                    nhan: 'Khách hàng',
                    giaTri: banTongHop.danhsachkhach.length,
                    mauChu: 'var(--text-main)',
                    lopTone: 'kpi-tone-pink',
                    icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'
                },
                {
                    nhan: 'Chờ xác nhận',
                    giaTri: soCho,
                    mauChu: '#d97706',
                    lopTone: 'kpi-tone-amber',
                    icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>'
                },
                {
                    nhan: 'Đã xác nhận',
                    giaTri: soDaXacNhan,
                    mauChu: '#059669',
                    lopTone: 'kpi-tone-mint',
                    icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>'
                },
                {
                    nhan: 'Đã thu hồi',
                    giaTri: soDaThuHoi,
                    mauChu: '#dc2626',
                    lopTone: 'kpi-tone-red',
                    icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>'
                },
                {
                    nhan: 'Giá trị đơn SP',
                    giaTri: dinhDangVnd(doanhThuDonSP),
                    mauChu: 'var(--primary-dark)',
                    lopTone: 'kpi-tone-sky',
                    icon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"></path><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"></path></svg>'
                }
            ];
            khuKpiKhachNV.innerHTML = cacKpi.map(item => `
                <div class="staff-cust-kpi ${item.lopTone}">
                    <span class="kpi-icon-badge" aria-hidden="true">${item.icon}</span>
                    <div class="kpi-body">
                        <div class="staff-cust-kpi-label">${item.nhan}</div>
                        <div class="staff-cust-kpi-val" style="color: ${item.mauChu};">${item.giaTri}</div>
                    </div>
                </div>
            `).join('');
        }

        const anBoLocYC = tabKhachDangChon !== 'requests';
        if (khungBoLocYeuCau) {
            khungBoLocYeuCau.classList.toggle('hidden', anBoLocYC);
        }
        if (boLocLoaiYeuCau) {
            boLocLoaiYeuCau.classList.toggle('hidden', anBoLocYC);
        }
        if (boLocTrangThaiYeuCau) {
            boLocTrangThaiYeuCau.classList.toggle('hidden', anBoLocYC);
        }

        const tuKhoa = (oTimKiemToanTrang ? oTimKiemToanTrang.value : '').trim().toLowerCase();

        if (tabKhachDangChon === 'requests') {
            const giaTriLoai = boLocLoaiYeuCau ? boLocLoaiYeuCau.value : 'all';
            const giaTriTT = boLocTrangThaiYeuCau ? boLocTrangThaiYeuCau.value : 'all';

            const dsYeuCauLoc = banTongHop.danhsachyeucau.filter(req => {
                if (giaTriLoai === 'service' && req.loai !== 'dichvu') return false;
                if (giaTriLoai === 'order' && req.loai !== 'donhang') return false;
                if (giaTriTT === 'pending' && (req.daXacNhan || req.daThuHoi)) return false;
                if (giaTriTT === 'confirmed' && !req.daXacNhan) return false;
                if (giaTriTT === 'recalled' && !req.daThuHoi) return false;
                if (tuKhoa) {
                    const tenSPs = Array.isArray(req.danhsachsanpham)
                        ? req.danhsachsanpham.map(sp => `${sp.ma || ''} ${sp.ten || ''}`).join(' ')
                        : '';
                    const chuoiTim = `${req.ma} ${req.tieude} ${req.tenkhachhang} ${req.sdtkhachhang} ${req.emailkhachhang} ${req.diachikhachhang} ${req.nguoixacnhan} ${req.nguoithuhoi} ${req.loinhanthuhoi} ${tenSPs}`.toLowerCase();
                    if (chuoiTim.indexOf(tuKhoa) === -1) return false;
                }
                return true;
            });

            dsYeuCauDangHienThi = dsYeuCauLoc;
            const dangLoc = Boolean(tuKhoa || giaTriLoai !== 'all' || giaTriTT !== 'all');
            capNhatNhan('req-count-pill', dangLoc ? `${dsYeuCauLoc.length}/${banTongHop.danhsachyeucau.length} yêu cầu` : `${banTongHop.danhsachyeucau.length} yêu cầu`);

            if (dsYeuCauLoc.length === 0) {
                khungDanhSachKhach.innerHTML = taoKhoiTrongNV(
                    banTongHop.danhsachyeucau.length === 0 ? 'Chưa có đơn hàng hoặc đăng ký dịch vụ nào' : 'Không có bản ghi nào khớp bộ lọc',
                    banTongHop.danhsachyeucau.length === 0 ? 'Khi khách hàng đặt mua sản phẩm hoặc đặt lịch chăm sóc, yêu cầu sẽ xuất hiện tại đây để bạn xác nhận.' : 'Thử thay đổi từ khóa tìm kiếm hoặc chọn trạng thái khác.'
                );
                return;
            }

            khungDanhSachKhach.innerHTML = `<div class="staff-req-list">${dsYeuCauLoc.map((req, idx) => {
                const lopTrangThai = req.daThuHoi ? ' is-recalled' : (req.daXacNhan ? ' is-confirmed' : '');
                const nhanLoai = req.loai === 'dichvu' ? 'Đăng ký dịch vụ' : 'Đơn hàng sản phẩm';
                const lopLoai = req.loai === 'dichvu' ? 'kind-service' : 'kind-order';
                const huyHieuTT = req.daThuHoi
                    ? `<span class="staff-req-status recalled">Đã thu hồi bởi ${GiaoDien.locMaHtml(req.nguoithuhoi)}</span>`
                    : (req.daXacNhan
                        ? `<span class="staff-req-status confirmed">Đã xác nhận bởi ${GiaoDien.locMaHtml(req.nguoixacnhan)}</span>`
                        : `<span class="staff-req-status pending">Chờ xác nhận</span>`);

                const huyHieuThanhToan = req.daXacNhan
                    ? (req.trangthaithanhtoan === 'dathanhtoan'
                        ? `<span class="staff-req-status confirmed">✓ Đã TT: ${GiaoDien.locMaHtml(req.hinhthucthanhtoan || 'Hoàn tất')}</span>`
                        : `<span class="staff-req-status pending">Chờ khách TT</span>`)
                    : '';

                const chuThuHoiLuc = req.thoigianthuhoi ? new Date(req.thoigianthuhoi).toLocaleString('vi-VN') : '';
                const khoiLoiNhanThuHoi = req.daThuHoi
                    ? `<div class="staff-recalled-note"><strong>Đã thu hồi bởi ${GiaoDien.locMaHtml(req.nguoithuhoi)}</strong>${chuThuHoiLuc ? ` (${GiaoDien.locMaHtml(chuThuHoiLuc)})` : ''} · <strong>Lời nhắn gửi khách:</strong> "${GiaoDien.locMaHtml(req.loinhanthuhoi || 'Không có lời nhắn')}"</div>`
                    : '';

                const noiDungHtml = req.loai === 'dichvu'
                    ? `
                        <div class="staff-req-content-box">
                            <div class="staff-box-eyebrow">Gói dịch vụ đăng ký</div>
                            <div class="staff-req-service-row">
                                ${req.hinhanh ? `<img src="${GiaoDien.locMaHtml(req.hinhanh)}" alt="${GiaoDien.locMaHtml(req.tieude)}" class="staff-req-thumb" decoding="async">` : ''}
                                <div>
                                    <div style="font-weight: 700; color: var(--primary); font-size: 0.96rem; margin-bottom: 5px;">${GiaoDien.locMaHtml(req.tieude)}</div>
                                    <div class="staff-req-chips">
                                        ${(Array.isArray(req.cacChip) && req.cacChip.length > 0 ? req.cacChip : [req.thongtinphu]).map(c => `<span class="staff-req-chip">${GiaoDien.locMaHtml(c)}</span>`).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="staff-req-content-box">
                            <div class="staff-box-eyebrow">Chi tiết sản phẩm (${(req.danhsachsanpham || []).reduce((s, sp) => s + (Number(sp.soluong) || 1), 0)} SP)</div>
                            <div class="staff-req-item-list">
                                ${(req.danhsachsanpham || []).map(sp => `
                                    <div class="staff-req-item-row">
                                        <div class="staff-req-item-left">
                                            ${sp.hinhanh ? `<img src="${GiaoDien.locMaHtml(sp.hinhanh)}" alt="${GiaoDien.locMaHtml(sp.ten)}" class="staff-req-item-thumb" decoding="async">` : ''}
                                            <div>
                                                <div class="staff-req-item-name">${GiaoDien.locMaHtml(sp.ten)}</div>
                                                <div class="staff-req-item-sub">${sp.ma ? `<span class="staff-item-code">${GiaoDien.locMaHtml(sp.ma)}</span>` : ''}${dinhDangVnd(sp.gia || 0)} × ${sp.soluong || 1}</div>
                                            </div>
                                        </div>
                                        <span class="staff-req-item-total">${dinhDangVnd((sp.gia || 0) * (sp.soluong || 1))}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;

                const chuXacNhanLuc = req.thoigianxacnhan ? new Date(req.thoigianxacnhan).toLocaleString('vi-VN') : '';
                let nutPhaiHtml = '';
                if (req.daThuHoi) {
                    nutPhaiHtml = `<span class="staff-req-status recalled">Đã thu hồi</span>`;
                } else if (req.daXacNhan) {
                    nutPhaiHtml = `
                        <span class="staff-confirmed-tag">Đã xác nhận bởi: ${GiaoDien.locMaHtml(req.nguoixacnhan)}${chuXacNhanLuc ? ` (${GiaoDien.locMaHtml(chuXacNhanLuc)})` : ''}</span>
                        <button type="button" class="btn-recall-req" data-req-idx="${idx}">Thu hồi</button>
                    `;
                } else {
                    nutPhaiHtml = `<button type="button" class="btn-confirm-req" data-req-idx="${idx}">${req.loai === 'dichvu' ? 'Xác nhận dịch vụ' : 'Xác nhận đơn hàng'}</button>`;
                }

                const tagUuDai = (req.magiamgia && req.tiengiam > 0)
                    ? ` <small style="font-size:0.76rem;color:#059669;font-weight:700;">(Mã ${GiaoDien.locMaHtml(req.magiamgia)} -${dinhDangVnd(req.tiengiam)})</small>`
                    : '';
                const chuGia = req.loai === 'dichvu'
                    ? (req.gia > 0 ? `<span class="staff-amount-label">Giá gói:</span> ${dinhDangVnd(req.gia)}${tagUuDai}` : '<span class="staff-amount-label">Chi phí:</span> Liên hệ tư vấn')
                    : `<span class="staff-amount-label">Tổng thanh toán:</span> ${dinhDangVnd(req.gia)}${tagUuDai}`;

                return `
                    <div class="staff-req-card${lopTrangThai}">
                        <div class="staff-req-top">
                            <div class="staff-req-badges">
                                <span class="staff-req-kind ${lopLoai}">${nhanLoai}</span>
                                <span class="staff-req-code">${GiaoDien.locMaHtml(req.ma)}</span>
                                <span class="staff-req-time">· ${GiaoDien.locMaHtml(req.nhanngay)}</span>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                                ${huyHieuTT}
                                ${huyHieuThanhToan}
                            </div>
                        </div>
                        ${khoiLoiNhanThuHoi}
                        <div class="staff-req-body">
                            <div class="staff-req-customer-box">
                                ${GiaoDien.htmlAnhDaiDien(req.anhkhachhang, req.tenkhachhang, 40)}
                                <div class="staff-req-customer-meta">
                                    <div class="staff-req-customer-name">${GiaoDien.locMaHtml(req.tenkhachhang)}</div>
                                    <div><strong>SĐT:</strong> ${GiaoDien.locMaHtml(req.sdtkhachhang)}</div>
                                    <div><strong>Tài khoản:</strong> ${GiaoDien.locMaHtml(req.emailkhachhang || 'Khách hàng')}</div>
                                    <div><strong>Địa chỉ:</strong> ${GiaoDien.locMaHtml(req.diachikhachhang)}</div>
                                </div>
                            </div>
                            ${noiDungHtml}
                        </div>
                        <div class="staff-req-footer">
                            <span class="staff-req-amount">${chuGia}</span>
                            <div class="staff-req-actions">
                                <button type="button" class="btn-view-req" data-req-idx="${idx}">Xem chi tiết</button>
                                ${nutPhaiHtml}
                            </div>
                        </div>
                    </div>
                `;
            }).join('')}</div>`;
            return;
        }

        const dsKhachLoc = banTongHop.danhsachkhach.filter(khach => {
            if (!tuKhoa) return true;
            const tenDVs = khach.dichvu.map(s => s.ten || '').join(' ');
            const tenDonSPs = khach.donhang.map(o => `${o.madon || ''} ${Array.isArray(o.danhsachsanpham) ? o.danhsachsanpham.map(sp => sp.ten).join(' ') : ''}`).join(' ');
            const chuoiTim = `${khach.hoten} ${khach.email} ${khach.sodienthoai} ${khach.ngaysinh} ${khach.diachi} ${tenDVs} ${tenDonSPs}`.toLowerCase();
            return chuoiTim.indexOf(tuKhoa) !== -1;
        });

        dsKhachDangLoc = dsKhachLoc;
        capNhatNhan('req-count-pill', tuKhoa ? `${dsKhachLoc.length}/${banTongHop.danhsachkhach.length} khách hàng` : `${banTongHop.danhsachkhach.length} khách hàng`);

        if (dsKhachLoc.length === 0) {
            khungDanhSachKhach.innerHTML = taoKhoiTrongNV(
                banTongHop.danhsachkhach.length === 0 ? 'Chưa có dữ liệu khách hàng' : 'Không tìm thấy khách hàng phù hợp',
                banTongHop.danhsachkhach.length === 0 ? 'Hồ sơ khách hàng mới đăng ký sẽ tự động hiển thị tại đây.' : 'Vui lòng thử từ khóa tìm kiếm khác.'
            );
            return;
        }

        khungDanhSachKhach.innerHTML = `
            <div class="table-scroll-wrap">
                <table class="staff-data-table">
                    <thead>
                        <tr>
                            <th>Khách hàng</th>
                            <th>Liên hệ &amp; Địa chỉ</th>
                            <th>Dịch vụ đã đặt</th>
                            <th>Đơn hàng SP</th>
                            <th style="text-align: center;">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dsKhachLoc.map((khach, idx) => {
                            const dvDaXacNhan = khach.dichvu.filter(s => layCoTrangThaiYeuCau(s).daXacNhan).length;
                            const donDaXacNhan = khach.donhang.filter(o => layCoTrangThaiYeuCau(o).daXacNhan).length;
                            const tongTienDon = khach.donhang.filter(o => !layCoTrangThaiYeuCau(o).daThuHoi).reduce((tong, o) => tong + (Number(o.tongtien) || 0), 0);
                            return `
                                <tr>
                                    <td>
                                        <div class="customer-name-cell">
                                            ${GiaoDien.htmlAnhDaiDien(khach.anhdaidien, khach.hoten, 34)}
                                            <div>
                                                <div style="font-weight: 700; color: var(--primary);">${GiaoDien.locMaHtml(khach.hoten)}</div>
                                                <div style="font-size: 0.78rem; color: var(--text-muted);">${GiaoDien.locMaHtml(khach.email || 'Hồ sơ cục bộ')}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style="font-size: 0.85rem;">
                                        <div><strong>SĐT:</strong> ${GiaoDien.locMaHtml(khach.sodienthoai)}</div>
                                        <div><strong>Ngày sinh:</strong> ${GiaoDien.locMaHtml(khach.ngaysinh)}</div>
                                        <div style="color: var(--text-muted);"><strong>ĐC:</strong> ${GiaoDien.locMaHtml(khach.diachi)}</div>
                                    </td>
                                    <td style="font-size: 0.85rem;">
                                        <div><strong>${khach.dichvu.length}</strong> gói dịch vụ</div>
                                        <div style="color: #059669; font-size: 0.78rem;">Đã xác nhận: ${dvDaXacNhan}/${khach.dichvu.length}</div>
                                    </td>
                                    <td style="font-size: 0.85rem;">
                                        <div><strong>${khach.donhang.length}</strong> đơn (${dinhDangVnd(tongTienDon)})</div>
                                        <div style="color: #059669; font-size: 0.78rem;">Đã xác nhận: ${donDaXacNhan}/${khach.donhang.length}</div>
                                    </td>
                                    <td style="text-align: center; white-space: nowrap;">
                                        <button type="button" class="btn-view-customer btn-primary" data-cust-idx="${idx}" style="padding: 5px 12px; font-size: 0.82rem;">Xem chi tiết</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    if (khungDanhSachKhach) {
        khungDanhSachKhach.addEventListener('click', function(e) {
            const nutXemYC = e.target.closest('.btn-view-req');
            if (nutXemYC) {
                const req = dsYeuCauDangHienThi[parseInt(nutXemYC.getAttribute('data-req-idx'), 10)];
                if (req) moChiTietYeuCau(req);
                return;
            }
            const nutXacNhanYC = e.target.closest('.btn-confirm-req');
            if (nutXacNhanYC) {
                const req = dsYeuCauDangHienThi[parseInt(nutXacNhanYC.getAttribute('data-req-idx'), 10)];
                if (req) xacNhanYeuCauKhach(req.loai, req.chiSoThuc);
                return;
            }
            const nutThuHoiYC = e.target.closest('.btn-recall-req');
            if (nutThuHoiYC) {
                const req = dsYeuCauDangHienThi[parseInt(nutThuHoiYC.getAttribute('data-req-idx'), 10)];
                if (req) moHopThoaiThuHoi(req);
                return;
            }
            const nutXemKhach = e.target.closest('.btn-view-customer');
            if (nutXemKhach) {
                const khach = dsKhachDangLoc[parseInt(nutXemKhach.getAttribute('data-cust-idx'), 10)];
                if (khach) moChiTietKhachHang(khach);
            }
        });
    }

    if (cacTabKhachNV) {
        cacTabKhachNV.querySelectorAll('.staff-cust-tab').forEach(tabBtn => {
            tabBtn.addEventListener('click', function() {
                datTabKhachHang(tabBtn.getAttribute('data-tab') || 'requests');
                hienThiDanhSachKhach();
            });
        });
    }

    const hienThiDanhSachKhachTriHoan = triHoanNhanVien(hienThiDanhSachKhach, 120);

    if (oTimKiemToanTrang) {
        oTimKiemToanTrang.addEventListener('input', hienThiDanhSachKhachTriHoan);
    }
    if (formTimKiemToanTrang) {
        formTimKiemToanTrang.addEventListener('submit', function(e) {
            e.preventDefault();
            hienThiDanhSachKhach();
            cuonDenMucNhanVien('quan-ly-khach-hang');
        });
    }
    if (boLocLoaiYeuCau) {
        boLocLoaiYeuCau.addEventListener('change', hienThiDanhSachKhach);
    }
    if (boLocTrangThaiYeuCau) {
        boLocTrangThaiYeuCau.addEventListener('change', hienThiDanhSachKhach);
    }

    document.querySelectorAll('.staff-sidebar [data-scroll-target]').forEach(nut => {
        nut.addEventListener('click', function() {
            const idDich = nut.getAttribute('data-scroll-target');
            if (idDich) cuonDenMucNhanVien(idDich);
        });
    });

    function moLocYeuCauTheoTrangThai(giaTriTT) {
        datTabKhachHang('requests');
        if (boLocTrangThaiYeuCau) {
            boLocTrangThaiYeuCau.value = giaTriTT || 'pending';
        }
        hienThiDanhSachKhach();
        cuonDenMucNhanVien('quan-ly-khach-hang');
    }

    document.querySelectorAll('[data-filter-req]').forEach(nut => {
        nut.addEventListener('click', function() {
            moLocYeuCauTheoTrangThai(nut.getAttribute('data-filter-req') || 'all');
        });
    });

    document.querySelectorAll('[data-open-tab]').forEach(nut => {
        nut.addEventListener('click', function() {
            datTabKhachHang(nut.getAttribute('data-open-tab') || 'profiles');
            hienThiDanhSachKhach();
            cuonDenMucNhanVien('quan-ly-khach-hang');
        });
    });

    const nutLamMoiHeader = document.getElementById('btn-header-refresh');
    if (nutLamMoiHeader) {
        nutLamMoiHeader.addEventListener('click', async function() {
            if (typeof DuLieuUngDung.dongBoTuMayChu === 'function' && DuLieuUngDung.laMoiTruongHttp) {
                await DuLieuUngDung.dongBoTuMayChu();
            } else if (typeof DuLieuUngDung.lamMoiDuLieu === 'function') {
                DuLieuUngDung.lamMoiDuLieu();
            }
            taiHoSoNhanVien();
            hienThiThoiKhoaBieu();
            if (!bieuMauCaTruc.classList.contains('hidden')) {
                hienThiBangChonCaTruc();
            }
            hienThiDanhSachKhach();
        });
    }

    [document.getElementById('btn-hero-add-shift'), document.getElementById('btn-side-add-shift')].forEach(nut => {
        if (!nut) return;
        nut.addEventListener('click', function() {
            cuonDenMucNhanVien('ca-truc');
            if (nutThemCa) nutThemCa.click();
        });
    });

    const nutTuanNaySidebar = document.getElementById('btn-side-this-week');
    if (nutTuanNaySidebar) {
        nutTuanNaySidebar.addEventListener('click', function() {
            cuonDenMucNhanVien('ca-truc');
            if (nutTuanNay) nutTuanNay.click();
        });
    }

    const hopThuHoi = document.getElementById('recall-modal');
    const bieuMauThuHoi = document.getElementById('recall-modal-form');
    const nutDongHopThuHoi = document.getElementById('btn-close-recall-modal');
    const oLoiNhanThuHoi = document.getElementById('recall-message-input');

    document.querySelectorAll('.recall-preset-btn').forEach(nut => {
        nut.addEventListener('click', function() {
            if (!oLoiNhanThuHoi) return;
            oLoiNhanThuHoi.value = nut.getAttribute('data-text') || '';
            oLoiNhanThuHoi.focus();
        });
    });

    if (nutDongHopThuHoi && hopThuHoi) {
        nutDongHopThuHoi.addEventListener('click', function() {
            hopThuHoi.classList.add('hidden');
        });
    }
    if (hopThuHoi) {
        hopThuHoi.addEventListener('click', function(e) {
            if (e.target === hopThuHoi) {
                hopThuHoi.classList.add('hidden');
            }
        });
    }

    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape') return;
        if (document.querySelector('.app-modal-overlay')) return;
        if (hopThuHoi && !hopThuHoi.classList.contains('hidden')) {
            hopThuHoi.classList.add('hidden');
            return;
        }
        if (bieuMauCaTruc && !bieuMauCaTruc.classList.contains('hidden')) {
            cacOCaDaChon.clear();
            bieuMauCaTruc.classList.add('hidden');
        }
    });

    if (bieuMauThuHoi) {
        bieuMauThuHoi.addEventListener('submit', function(e) {
            e.preventDefault();
            const loai = document.getElementById('recall-kind').value;
            const chiSoThuc = parseInt(document.getElementById('recall-real-index').value, 10);
            const loiNhan = (oLoiNhanThuHoi ? oLoiNhanThuHoi.value : '').trim();
            if (!loiNhan) return;

            const laDichVu = loai === 'dichvu';
            const thongTinNV = layThongTinNhanVienXacNhan();
            const thoiDiemISO = new Date().toISOString();

            const daCapNhat = capNhatBanGhiYeuCau(loai, chiSoThuc, function() {
                return {
                    trangthai: 'dathuhoi',
                    nguoithuhoi: thongTinNV.ten,
                    emailthuhoi: thongTinNV.email,
                    sdtthuhoi: thongTinNV.sodienthoai,
                    thoigianthuhoi: thoiDiemISO,
                    loinhanthuhoi: loiNhan,
                    khachdaxemthuhoi: false
                };
            }, `Không thể lưu thông tin thu hồi ${laDichVu ? 'dịch vụ' : 'đơn hàng'} vào cơ sở dữ liệu.`);

            if (!daCapNhat || daCapNhat.dahuybo) return;

            if (hopThuHoi) hopThuHoi.classList.add('hidden');
            hienThiDanhSachKhach();

            GiaoDien.thanhCong({
                tieude: laDichVu ? 'Đã thu hồi dịch vụ thành công!' : 'Đã thu hồi đơn hàng thành công!',
                noidung: 'Thông báo thu hồi kèm lời nhắn của bạn sẽ hiển thị ngay khi khách hàng mở trang.',
                chitiet: laDichVu
                    ? [
                        ['Dịch vụ', daCapNhat.ten || 'Dịch vụ'],
                        ['Khách hàng', daCapNhat.tenkhachhang || daCapNhat.emailkhachhang || 'Khách hàng'],
                        ['Nhân viên thu hồi', thongTinNV.ten],
                        ['Lời nhắn gửi khách', loiNhan]
                    ]
                    : [
                        ['Mã đơn hàng', daCapNhat.madon || '—'],
                        ['Khách hàng', `${daCapNhat.tenkhachhang || 'Khách hàng'} (${daCapNhat.sdtkhachhang || 'Chưa có SĐT'})`],
                        ['Nhân viên thu hồi', thongTinNV.ten],
                        ['Lời nhắn gửi khách', loiNhan]
                    ]
            });
        });
    }

    hienThiDanhSachKhach();

    const hashBanDau = (window.location.hash || '').replace(/^#/, '');
    if (cacMucDieuHuongNV.indexOf(hashBanDau) !== -1) {
        capNhatSidebarActive(hashBanDau);
    } else {
        dongBoSidebarTheoViTriCuon();
    }

    window.addEventListener('storage', function(e) {
        if (
            e.key === DuLieuUngDung.KHOA_DANGKYDICHVU ||
            e.key === DuLieuUngDung.KHOA_DONHANG ||
            e.key === DuLieuUngDung.KHOA_NGUOIDUNG ||
            e.key === KHOA_HOSO_KHACHHANG ||
            e.key === DuLieuUngDung.KHOA_DICHVU ||
            e.key === DuLieuUngDung.KHOA_SANPHAM
        ) {
            hienThiDanhSachKhach();
        }
        if (e.key === DuLieuUngDung.KHOA_CATRUC || e.key === DuLieuUngDung.KHOA_NHANVIEN) {
            taiHoSoNhanVien();
            hienThiThoiKhoaBieu();
            if (!bieuMauCaTruc.classList.contains('hidden')) {
                hienThiBangChonCaTruc();
            }
        }
    });

    window.addEventListener('mevabe:csdl-dong-bo', function(e) {
        if (!e || !e.detail || !e.detail.ok) return;
        taiHoSoNhanVien();
        hienThiThoiKhoaBieu();
        if (bieuMauCaTruc && !bieuMauCaTruc.classList.contains('hidden')) {
            hienThiBangChonCaTruc();
        }
        hienThiDanhSachKhach();
    });
});
