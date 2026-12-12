(function (global) {
    'use strict';

    let hopThoaiDangMo = null;

    function locMaHtml(chuoi) {
        if (chuoi === null || chuoi === undefined) return '';
        return String(chuoi)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function layChuCaiDau(hoTen) {
        if (!hoTen || typeof hoTen !== 'string') return '?';
        const daCat = hoTen.trim();
        if (!daCat) return '?';
        const cacTu = daCat.split(/\s+/);
        const tuCuoi = cacTu[cacTu.length - 1] || '';
        const khopTuCuoi = tuCuoi.match(/[0-9A-Za-zÀ-ỹ]/);
        if (khopTuCuoi) return khopTuCuoi[0].toUpperCase();
        const khopToanChuoi = daCat.match(/[0-9A-Za-zÀ-ỹ]/);
        return khopToanChuoi ? khopToanChuoi[0].toUpperCase() : '?';
    }

    function taoAnhDaiDienDOM(duongDan, hoTen, kichThuoc) {
        const px = typeof kichThuoc === 'number' && kichThuoc > 0 ? kichThuoc : 40;
        const the = document.createElement('span');
        the.className = 'app-avatar';
        the.style.width = px + 'px';
        the.style.height = px + 'px';
        the.style.fontSize = Math.max(12, Math.round(px * 0.42)) + 'px';

        if (duongDan && typeof duongDan === 'string' && duongDan.trim()) {
            const hinh = document.createElement('img');
            hinh.src = duongDan;
            hinh.alt = hoTen ? String(hoTen) : 'Ảnh đại diện';
            hinh.addEventListener('error', function () {
                the.textContent = layChuCaiDau(hoTen);
            });
            the.appendChild(hinh);
        } else {
            the.textContent = layChuCaiDau(hoTen);
        }

        return the;
    }

    function htmlAnhDaiDien(duongDan, hoTen, kichThuoc) {
        const px = typeof kichThuoc === 'number' && kichThuoc > 0 ? kichThuoc : 40;
        const coChu = Math.max(12, Math.round(px * 0.42));
        const noiDung = (duongDan && typeof duongDan === 'string' && duongDan.trim())
            ? '<img src="' + locMaHtml(duongDan) + '" alt="' + locMaHtml(hoTen || 'Ảnh đại diện') + '">'
            : locMaHtml(layChuCaiDau(hoTen));
        return '<span class="app-avatar" style="width:' + px + 'px;height:' + px + 'px;font-size:' + coChu + 'px;">' + noiDung + '</span>';
    }

    function docTepAnh(tep, kichThuocToiDa) {
        const gioiHan = typeof kichThuocToiDa === 'number' && kichThuocToiDa > 0 ? kichThuocToiDa : 256;
        return new Promise(function (resolve, reject) {
            if (!tep) {
                reject(new Error('Không tìm thấy tệp hình ảnh.'));
                return;
            }
            if (!tep.type || tep.type.indexOf('image/') !== 0) {
                reject(new Error('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WebP...).'));
                return;
            }
            if (tep.size > 5 * 1024 * 1024) {
                reject(new Error('Dung lượng ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.'));
                return;
            }

            const trinhDoc = new FileReader();
            trinhDoc.onload = function (suKien) {
                const anh = new Image();
                anh.onload = function () {
                    let rong = anh.width;
                    let cao = anh.height;
                    if (rong > gioiHan || cao > gioiHan) {
                        if (rong >= cao) {
                            cao = Math.round((cao * gioiHan) / rong);
                            rong = gioiHan;
                        } else {
                            rong = Math.round((rong * gioiHan) / cao);
                            cao = gioiHan;
                        }
                    }

                    const khungVe = document.createElement('canvas');
                    khungVe.width = Math.max(1, rong);
                    khungVe.height = Math.max(1, cao);
                    const nguCanh = khungVe.getContext('2d');
                    nguCanh.fillStyle = '#ffffff';
                    nguCanh.fillRect(0, 0, khungVe.width, khungVe.height);
                    nguCanh.drawImage(anh, 0, 0, khungVe.width, khungVe.height);

                    try {
                        const duLieuAnh = khungVe.toDataURL('image/jpeg', 0.85);
                        resolve(duLieuAnh);
                    } catch (loi) {
                        reject(new Error('Không thể xử lý hình ảnh này.'));
                    }
                };
                anh.onerror = function () {
                    reject(new Error('Tệp ảnh không hợp lệ hoặc bị hỏng.'));
                };
                anh.src = suKien.target.result;
            };
            trinhDoc.onerror = function () {
                reject(new Error('Không thể đọc tệp ảnh từ thiết bị.'));
            };
            trinhDoc.readAsDataURL(tep);
        });
    }

    function dongHopThoaiHienTai(kichHoatThoat) {
        if (!hopThoaiDangMo) return;
        const hienTai = hopThoaiDangMo;
        hopThoaiDangMo = null;

        document.removeEventListener('keydown', hienTai.xuLyPhim);
        if (hienTai.lopPhu.parentNode) {
            hienTai.lopPhu.parentNode.removeChild(hienTai.lopPhu);
        }
        document.body.style.overflow = hienTai.cuonTruocDo;

        if (kichHoatThoat && typeof hienTai.khiDong === 'function') {
            hienTai.khiDong();
        }
    }

    function taoKhoiChiTiet(danhSachChiTiet) {
        if (!Array.isArray(danhSachChiTiet) || danhSachChiTiet.length === 0) return null;
        const hop = document.createElement('div');
        hop.className = 'app-modal-details';

        danhSachChiTiet.forEach(function (capGiaTri) {
            if (!Array.isArray(capGiaTri) || capGiaTri.length < 2) return;
            const dong = document.createElement('div');
            dong.className = 'app-modal-detail-row';

            const nhan = document.createElement('span');
            nhan.className = 'app-modal-detail-label';
            nhan.textContent = String(capGiaTri[0]);

            const giaTri = document.createElement('span');
            giaTri.className = 'app-modal-detail-value';
            giaTri.textContent = capGiaTri[1] !== null && capGiaTri[1] !== undefined && capGiaTri[1] !== ''
                ? String(capGiaTri[1])
                : 'Chưa cập nhật';

            dong.appendChild(nhan);
            dong.appendChild(giaTri);
            hop.appendChild(dong);
        });

        return hop;
    }

    function taoKhoiBang(duLieuBang) {
        if (!duLieuBang || !Array.isArray(duLieuBang.dong) || duLieuBang.dong.length === 0) return null;

        const khung = document.createElement('div');
        khung.className = 'app-modal-table-wrap';

        const bang = document.createElement('table');
        bang.className = 'app-modal-table';

        if (Array.isArray(duLieuBang.tieude) && duLieuBang.tieude.length > 0) {
            const phanDau = document.createElement('thead');
            const dongTieuDe = document.createElement('tr');
            duLieuBang.tieude.forEach(function (cot) {
                const th = document.createElement('th');
                th.textContent = String(cot);
                dongTieuDe.appendChild(th);
            });
            phanDau.appendChild(dongTieuDe);
            bang.appendChild(phanDau);
        }

        const phanThan = document.createElement('tbody');
        duLieuBang.dong.forEach(function (duLieuDong) {
            const tr = document.createElement('tr');
            (Array.isArray(duLieuDong) ? duLieuDong : []).forEach(function (o) {
                const td = document.createElement('td');
                td.textContent = o !== null && o !== undefined ? String(o) : '';
                tr.appendChild(td);
            });
            phanThan.appendChild(tr);
        });
        bang.appendChild(phanThan);
        khung.appendChild(bang);

        return khung;
    }

    function moHopThoai(hopThoai, khiDong) {
        dongHopThoaiHienTai(false);

        const lopPhu = document.createElement('div');
        lopPhu.className = 'app-modal-overlay';
        hopThoai.setAttribute('role', 'dialog');
        hopThoai.setAttribute('aria-modal', 'true');
        lopPhu.appendChild(hopThoai);

        const cuonTruocDo = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        function xuLyPhim(e) {
            if (e.key === 'Escape') {
                dongHopThoaiHienTai(true);
            }
        }

        lopPhu.addEventListener('click', function (e) {
            if (e.target === lopPhu) {
                dongHopThoaiHienTai(true);
            }
        });

        document.addEventListener('keydown', xuLyPhim);
        document.body.appendChild(lopPhu);

        hopThoaiDangMo = {
            lopPhu: lopPhu,
            cuonTruocDo: cuonTruocDo,
            xuLyPhim: xuLyPhim,
            khiDong: khiDong
        };
    }

    function taoNut(lopCss, nhanNut, khiNhan) {
        const nut = document.createElement('button');
        nut.type = 'button';
        nut.className = 'app-btn ' + lopCss;
        nut.textContent = nhanNut;
        nut.addEventListener('click', khiNhan);
        return nut;
    }

    function taoBieuTuongTrangThai(loai) {
        if (loai === 'success') {
            return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        }
        if (loai === 'error') {
            return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        }
        return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="8" x2="12" y2="13"></line><circle cx="12" cy="17" r="1"></circle></svg>';
    }

    function taoThanHopThoai(loai, tieuDeMacDinh, tuyChon) {
        const cauHinh = tuyChon || {};
        const hop = document.createElement('div');
        hop.className = 'app-modal';

        const phanDau = document.createElement('div');
        phanDau.className = 'app-modal-header';

        const khungBieuTuong = document.createElement('div');
        khungBieuTuong.className = 'app-modal-icon ' + loai;
        khungBieuTuong.innerHTML = taoBieuTuongTrangThai(loai);

        const tieuDe = document.createElement('div');
        tieuDe.className = 'app-modal-title';
        tieuDe.textContent = cauHinh.tieude || tieuDeMacDinh;

        phanDau.appendChild(khungBieuTuong);
        phanDau.appendChild(tieuDe);
        hop.appendChild(phanDau);

        if (cauHinh.noidung) {
            const loiNhan = document.createElement('div');
            loiNhan.className = 'app-modal-message';
            loiNhan.textContent = cauHinh.noidung;
            hop.appendChild(loiNhan);
        }

        const khoiChiTiet = taoKhoiChiTiet(cauHinh.chitiet);
        if (khoiChiTiet) hop.appendChild(khoiChiTiet);

        const khoiBang = taoKhoiBang(cauHinh.bang);
        if (khoiBang) hop.appendChild(khoiBang);

        return hop;
    }

    function hienThongBao(loai, tieuDeMacDinh, tuyChon) {
        const cauHinh = typeof tuyChon === 'string' ? { noidung: tuyChon } : (tuyChon || {});
        const hop = taoThanHopThoai(loai, tieuDeMacDinh, cauHinh);

        const hangNut = document.createElement('div');
        hangNut.className = 'app-modal-actions centered';
        hangNut.appendChild(taoNut('app-btn-primary', cauHinh.nutdong || 'Đóng', function () {
            dongHopThoaiHienTai(false);
            if (typeof cauHinh.khidong === 'function') cauHinh.khidong();
        }));
        hop.appendChild(hangNut);

        moHopThoai(hop, cauHinh.khidong);
    }

    function hopThoaiXacNhan(tuyChon) {
        const cauHinh = tuyChon || {};
        const hop = taoThanHopThoai(cauHinh.loai || 'warning', 'Xác nhận thao tác', cauHinh);

        const hangNut = document.createElement('div');
        hangNut.className = 'app-modal-actions centered';
        hangNut.appendChild(taoNut('app-btn-secondary', cauHinh.nuthuy || 'Hủy', function () {
            dongHopThoaiHienTai(false);
            if (typeof cauHinh.khihuy === 'function') cauHinh.khihuy();
        }));
        hangNut.appendChild(taoNut(cauHinh.loainutxacnhan || 'app-btn-primary', cauHinh.nutxacnhan || 'Xác nhận', function () {
            dongHopThoaiHienTai(false);
            if (typeof cauHinh.khixacnhan === 'function') cauHinh.khixacnhan();
        }));
        hop.appendChild(hangNut);

        moHopThoai(hop, cauHinh.khihuy);
    }

    function hopThoaiHoSo(tuyChon) {
        const cauHinh = tuyChon || {};
        const hop = document.createElement('div');
        hop.className = 'app-modal app-modal-profile';

        const phanDau = document.createElement('div');
        phanDau.className = 'app-profile-header';

        const anh = taoAnhDaiDienDOM(cauHinh.anhdaidien, cauHinh.hoten, 68);
        phanDau.appendChild(anh);

        const thongTin = document.createElement('div');
        thongTin.className = 'app-profile-meta';

        const tieuDe = document.createElement('div');
        tieuDe.className = 'app-profile-name';
        tieuDe.textContent = cauHinh.hoten || cauHinh.tieude || 'Thông tin tài khoản';
        thongTin.appendChild(tieuDe);

        const phuDeText = cauHinh.phude || cauHinh.vaitro || '';
        if (phuDeText) {
            const phuDe = document.createElement('div');
            phuDe.className = 'app-profile-subtitle';
            phuDe.textContent = phuDeText;
            thongTin.appendChild(phuDe);
        }

        phanDau.appendChild(thongTin);
        hop.appendChild(phanDau);

        const khoiChiTiet = taoKhoiChiTiet(cauHinh.chitiet);
        if (khoiChiTiet) hop.appendChild(khoiChiTiet);

        const khoiBang = taoKhoiBang(cauHinh.bang);
        if (khoiBang) hop.appendChild(khoiBang);

        if (Array.isArray(cauHinh.cacphan)) {
            cauHinh.cacphan.forEach(function (phan) {
                if (!phan) return;
                const muc = document.createElement('div');
                muc.className = 'app-profile-section';

                if (phan.tieude) {
                    const tieuDeMuc = document.createElement('div');
                    tieuDeMuc.className = 'app-profile-section-title';
                    tieuDeMuc.textContent = String(phan.tieude);
                    muc.appendChild(tieuDeMuc);
                }

                const bangMuc = taoKhoiBang(phan.bang);
                if (bangMuc) {
                    muc.appendChild(bangMuc);
                } else if (phan.trong) {
                    const dongTrong = document.createElement('div');
                    dongTrong.className = 'app-profile-empty';
                    dongTrong.textContent = String(phan.trong);
                    muc.appendChild(dongTrong);
                }

                hop.appendChild(muc);
            });
        }

        const hangNut = document.createElement('div');
        hangNut.className = 'app-modal-actions';
        hangNut.appendChild(taoNut('app-btn-primary', cauHinh.nutdong || 'Đóng', function () {
            dongHopThoaiHienTai(false);
            if (typeof cauHinh.khidong === 'function') cauHinh.khidong();
        }));
        hop.appendChild(hangNut);

        moHopThoai(hop, cauHinh.khidong);
    }

    global.GiaoDien = {
        locMaHtml: locMaHtml,
        taoAnhDaiDienDOM: taoAnhDaiDienDOM,
        htmlAnhDaiDien: htmlAnhDaiDien,
        docTepAnh: docTepAnh,
        thanhCong: function (tuyChon) { hienThongBao('success', 'Thành công', tuyChon); },
        loi: function (tuyChon) { hienThongBao('error', 'Có lỗi xảy ra', tuyChon); },
        canhBao: function (tuyChon) { hienThongBao('warning', 'Lưu ý', tuyChon); },
        xacNhan: hopThoaiXacNhan,
        hoSo: hopThoaiHoSo
    };
})(window);
