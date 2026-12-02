/* Trang BÀN BIÊN TẬP: danh sách bài, duyệt, tạo bài, thống kê, phân công (lưu trên trình duyệt) */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc, $ = U.$, $$ = U.$$;

  const NHOM = ['Tổng Biên Tập AI', 'Bản tin tài chính', 'Bản tin AI Trung Quốc'];
  const THE_LOAI = ['Tổng hợp', 'Phân tích', 'Báo cáo nghiên cứu', 'Tin nhanh', 'Bình luận'];
  const TT = {
    nhap: { ten: 'Bản nháp', ic: 'pen' },
    cho: { ten: 'Chờ duyệt', ic: 'clock' },
    xb: { ten: 'Đã xuất bản', ic: 'checkCircle' }
  };

  /* Mỗi lần Tổng Biên Tập xuất bản, bàn biên tập nạp lại danh sách mới (khoá theo phiên bản dữ liệu) */
  const KHOA = 'banThao@' + ((D.meta && D.meta.phienBan) || '');
  let bai = U.store.get(KHOA, null) || D.banThao.map(x => Object.assign({ tao: Date.now() }, x));
  const S = { view: 'desk', tab: 'all', q: '', nhom: new Set(), chon: new Set(), xem: bai[0] ? bai[0].id : null, mine: false };

  const luu = () => U.store.set(KHOA, bai);
  const tim = id => bai.find(b => b.id === id);
  const statusHTML = t => '<span class="status ' + t + '">' + icon(TT[t].ic, 14) + TT[t].ten + '</span>';

  function danhSach() {
    const q = U.boDau(S.q);
    return bai.filter(b =>
      (!S.mine || b.tacGia === 'Tôi') &&
      (S.tab === 'all' || b.trangThai === S.tab) &&
      (!S.nhom.size || S.nhom.has(b.nguon)) &&
      (!q || U.boDau(b.tieuDe + ' ' + b.nguon + ' ' + b.theLoai).includes(q)));
  }

  /* ---------- Bảng ---------- */
  function veTabs() {
    const goc = bai.filter(b => !S.mine || b.tacGia === 'Tôi');
    const dem = t => goc.filter(b => t === 'all' || b.trangThai === t).length;
    $('#tabs').innerHTML = [['all', 'Tất cả'], ['nhap', 'Bản nháp'], ['cho', 'Chờ duyệt'], ['xb', 'Đã xuất bản']].map(([k, t]) =>
      '<button type="button" role="tab" class="tab' + (S.tab === k ? ' on' : '') + '" data-tab="' + k + '" aria-selected="' + (S.tab === k) + '">' + t + ' (' + dem(k) + ')</button>').join('');
    $('#pop-nhom').innerHTML = '<div class="pop-title">Lọc theo nhóm</div>' + NHOM.map(n =>
      '<label class="check-item"><input type="checkbox" data-nhom="' + esc(n) + '"' + (S.nhom.has(n) ? ' checked' : '') + '>' + esc(n) + '</label>').join('');
    $('#btn-nhom').classList.toggle('on', S.nhom.size > 0);
  }

  function veBang() {
    const ds = danhSach();
    if (S.xem && !ds.some(b => b.id === S.xem)) S.xem = ds[0] ? ds[0].id : null;
    $('#rows').innerHTML = ds.length ? ds.map(b =>
      '<tr data-row="' + b.id + '"' + (b.id === S.xem ? ' class="sel"' : '') + '>' +
      '<td><input type="checkbox" data-chk="' + b.id + '"' + (S.chon.has(b.id) ? ' checked' : '') + ' aria-label="Chọn bài"></td>' +
      '<td class="t-title">' + esc(b.tieuDe) + '</td>' +
      '<td>' + esc(b.nguon) + '</td>' +
      '<td>' + statusHTML(b.trangThai) + '</td>' +
      '<td><div class="row-menu"><button type="button" class="icon-btn" data-pop="m-' + b.id + '" aria-label="Thao tác">' + icon('more', 20) + '</button>' +
      '<div class="popover" id="m-' + b.id + '">' +
      (b.trangThai !== 'cho' && b.trangThai !== 'xb' ? '<button type="button" class="menu-item" data-act="cho" data-id="' + b.id + '">' + icon('send', 16) + 'Gửi chờ duyệt</button>' : '') +
      (b.trangThai !== 'xb' ? '<button type="button" class="menu-item" data-act="xb" data-id="' + b.id + '">' + icon('checkCircle', 16) + 'Duyệt &amp; xuất bản</button>' : '') +
      (b.trangThai !== 'nhap' ? '<button type="button" class="menu-item" data-act="nhap" data-id="' + b.id + '">' + icon('reset', 16) + 'Về bản nháp</button>' : '') +
      '<button type="button" class="menu-item" data-act="sua" data-id="' + b.id + '">' + icon('pen', 16) + 'Sửa bài</button>' +
      '<hr><button type="button" class="menu-item" data-act="xoa" data-id="' + b.id + '" style="color:var(--red)">' + icon('trash', 16) + 'Xoá bài</button>' +
      '</div></div></td></tr>'
    ).join('') : '<tr><td colspan="5"><div class="empty">' + icon('inbox', 40) + '<p>Không có bài nào ở mục này.</p>' +
      '<p style="margin-top:12px"><button type="button" class="btn btn-primary btn-sm" data-view="new">' + icon('plus', 16) + 'Tạo bài mới</button></p></div></td></tr>';

    const chkAll = $('#chk-all');
    chkAll.checked = ds.length > 0 && ds.every(b => S.chon.has(b.id));
    chkAll.indeterminate = !chkAll.checked && ds.some(b => S.chon.has(b.id));
    veBulk(); veXemTruoc();
  }

  function veBulk() {
    const n = S.chon.size;
    const bar = $('#bulk');
    bar.classList.toggle('show', n > 0);
    bar.innerHTML = n ? '<b>' + n + ' bài đã chọn</b><span class="spacer"></span>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-bulk="cho">' + icon('send', 15) + 'Gửi duyệt</button>' +
      '<button type="button" class="btn btn-sm btn-lime" data-bulk="xb">' + icon('checkCircle', 15) + 'Xuất bản</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-bulk="xoa">' + icon('trash', 15) + 'Xoá</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-bulk="bo">Bỏ chọn</button>' : '';
  }

  function veXemTruoc() {
    const b = tim(S.xem);
    const p = $('#preview');
    if (!b) { p.innerHTML = '<div class="empty">' + icon('eye', 36) + '<p>Chọn một bài để xem trước.</p></div>'; return; }
    let nut = '';
    if (b.trangThai === 'nhap') nut = '<button type="button" class="btn btn-lime btn-block" data-act="xb" data-id="' + b.id + '">' + icon('checkCircle', 19) + 'Duyệt bài</button>' +
      '<button type="button" class="btn btn-ghost btn-block" data-act="cho" data-id="' + b.id + '">' + icon('send', 17) + 'Gửi chờ duyệt</button>';
    if (b.trangThai === 'cho') nut = '<button type="button" class="btn btn-lime btn-block" data-act="xb" data-id="' + b.id + '">' + icon('checkCircle', 19) + 'Duyệt bài</button>' +
      '<button type="button" class="btn btn-ghost btn-block" data-act="nhap" data-id="' + b.id + '">' + icon('reset', 17) + 'Trả về bản nháp</button>';
    if (b.trangThai === 'xb') nut = '<button type="button" class="btn btn-primary btn-block" disabled style="opacity:.85;cursor:default">' + icon('checkCircle', 19) + 'Đã xuất bản</button>' +
      '<button type="button" class="btn btn-ghost btn-block" data-act="nhap" data-id="' + b.id + '">' + icon('reset', 17) + 'Gỡ về bản nháp</button>';
    p.innerHTML =
      '<div class="p-head"><b>' + icon('eye', 19) + 'Xem trước bài viết</b>' + statusHTML(b.trangThai) + '</div>' +
      '<h2>' + esc(b.tieuDe) + '</h2>' +
      '<p>' + esc(b.tomTat || 'Chưa có tóm tắt.') + '</p>' +
      (b.noiDung ? '<p style="white-space:pre-line;border-left:3px solid var(--lime-400);padding-left:12px">' + esc(b.noiDung.slice(0, 400)) + (b.noiDung.length > 400 ? '…' : '') + '</p>' : '') +
      '<div class="p-meta">' + icon('listOrdered', 15) + '<span><b>Nguồn:</b> ' + esc(b.nguon) + '</span><span class="sep"></span><span><b>Thể loại:</b> ' + esc(b.theLoai) + '</span></div>' +
      '<div class="p-actions">' + nut +
      '<button type="button" class="btn btn-ghost btn-block" data-act="sua" data-id="' + b.id + '">' + icon('pen', 17) + 'Sửa bài</button></div>';
  }

  /* ---------- Thao tác ---------- */
  const TB = { cho: 'Đã gửi chờ duyệt', xb: 'Đã duyệt và xuất bản', nhap: 'Đã chuyển về bản nháp' };
  function doiTrangThai(ids, t) {
    ids.forEach(id => { const b = tim(id); if (b) b.trangThai = t; });
    luu(); veTabs(); veBang(); U.toast(TB[t] + (ids.length > 1 ? ' (' + ids.length + ' bài)' : ''));
  }
  function xoa(ids) {
    if (!confirm('Xoá ' + ids.length + ' bài khỏi bàn biên tập? (chỉ xoá trên trình duyệt này)')) return;
    bai = bai.filter(b => !ids.includes(b.id));
    ids.forEach(id => S.chon.delete(id));
    luu(); veTabs(); veBang(); U.toast('Đã xoá ' + ids.length + ' bài', 'trash');
  }

  /* ---------- Form ---------- */
  $('#f-nguon').innerHTML = NHOM.concat(['Cá nhân']).map(n => '<option>' + esc(n) + '</option>').join('');
  $('#f-the-loai').innerHTML = THE_LOAI.map(n => '<option>' + esc(n) + '</option>').join('');
  $('#f-tu-tin').innerHTML += D.bai.map(b => '<option value="' + b.id + '">' + esc(b.tieuDe) + '</option>').join('');
  $('#f-tu-tin').addEventListener('change', e => {
    const b = U.baiTheoId(e.target.value);
    if (!b) return;
    $('#f-tieu-de').value = 'Góc nhìn: ' + (b.tieuDeNgan || b.tieuDe);
    $('#f-tom-tat').value = b.bc || b.tomTat;
    $('#f-noi-dung').value = 'Dữ kiện:\n' + (b.dk || []).map(x => '- ' + x).join('\n') + '\n\nNhận định:\n' + (b.nd || []).map(x => '- ' + x).join('\n') + '\n\nNguồn: ' + U.nguon(b.nguon).ten;
    const map = { 'tai-chinh': 'Bản tin tài chính', 'ai-tq': 'Bản tin AI Trung Quốc', 'ca-hai': 'Tổng Biên Tập AI' };
    $('#f-nguon').value = map[b.tuBanTin] || 'Tổng Biên Tập AI';
    $('#f-the-loai').value = 'Phân tích';
  });

  function moForm(b) {
    $('#form').reset();
    $('#f-id').value = b ? b.id : '';
    if (b) {
      $('#f-tieu-de').value = b.tieuDe; $('#f-nguon').value = b.nguon; $('#f-the-loai').value = b.theLoai;
      $('#f-tom-tat').value = b.tomTat || ''; $('#f-noi-dung').value = b.noiDung || '';
    }
    veView('new', b ? 'Sửa bài' : null);
    setTimeout(() => $('#f-tieu-de').focus(), 30);
  }

  let trangThaiLuu = 'nhap';
  $$('[data-luu-nhap]').forEach(btn => btn.addEventListener('click', () => { trangThaiLuu = btn.dataset.luuNhap; }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const tieuDe = $('#f-tieu-de').value.trim();
    if (!tieuDe) { $('#f-tieu-de').focus(); return; }
    const id = $('#f-id').value;
    const duLieu = {
      tieuDe, nguon: $('#f-nguon').value, theLoai: $('#f-the-loai').value,
      tomTat: $('#f-tom-tat').value.trim(), noiDung: $('#f-noi-dung').value.trim(), trangThai: trangThaiLuu
    };
    if (id && tim(id)) Object.assign(tim(id), duLieu);
    else bai.unshift(Object.assign({ id: 'd' + Date.now(), tacGia: 'Tôi', tao: Date.now() }, duLieu));
    S.xem = id || bai[0].id;
    S.tab = 'all'; S.q = ''; $('#dq').value = '';
    luu(); trangThaiLuu = 'nhap';
    U.toast(duLieu.trangThai === 'cho' ? 'Đã lưu và gửi chờ duyệt' : 'Đã lưu bản nháp');
    veView(S.mine ? 'mine' : 'desk');
  });
  $('#f-huy').addEventListener('click', () => veView(S.mine ? 'mine' : 'desk'));

  /* ---------- Thống kê ---------- */
  function veThongKe() {
    const dem = t => bai.filter(b => b.trangThai === t).length;
    $('#stat-tiles').innerHTML = [['Tổng số bài', bai.length], ['Bản nháp', dem('nhap')], ['Chờ duyệt', dem('cho')], ['Đã xuất bản', dem('xb')]]
      .map(([t, n]) => '<div class="card stat"><span>' + t + '</span><b>' + n + '</b></div>').join('');
    const bar = (nhan, ds) => {
      const max = Math.max(1, ...ds.map(n => bai.filter(b => b[nhan] === n).length));
      return ds.map(n => {
        const c = bai.filter(b => b[nhan] === n).length;
        return '<div class="bar-row"><span>' + esc(n) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (c / max * 100) + '%"></div></div><b>' + c + '</b></div>';
      }).join('');
    };
    $('#chart-nhom').innerHTML = bar('nguon', NHOM.concat(['Cá nhân']));
    $('#chart-loai').innerHTML = bar('theLoai', THE_LOAI);
  }

  /* ---------- Phân công ---------- */
  function vePhanCong() {
    $('#teams').innerHTML = NHOM.concat(['Cá nhân']).map(n => {
      const ds = bai.filter(b => b.nguon === n);
      return '<div class="card team"><h3><span class="ic-wrap">' + icon(n === 'Cá nhân' ? 'user' : 'users', 18) + '</span>' + esc(n) + '</h3>' +
        '<small>' + ds.length + ' bài · ' + ds.filter(b => b.trangThai !== 'xb').length + ' đang xử lý</small>' +
        '<ul>' + (ds.length ? ds.map(b => '<li><b style="font-weight:600">' + esc(b.tieuDe) + '</b>' +
          '<span style="display:flex;align-items:center;justify-content:space-between;gap:8px">' + statusHTML(b.trangThai) +
          '<select data-chuyen="' + b.id + '" aria-label="Chuyển nhóm" style="border:1px solid var(--line-2);border-radius:8px;padding:3px 6px;background:var(--card);font-size:12.5px">' +
          NHOM.concat(['Cá nhân']).map(x => '<option' + (x === n ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></span></li>').join('')
          : '<li class="muted">Chưa có bài.</li>') + '</ul></div>';
    }).join('');
  }

  /* ---------- Điều hướng mục ---------- */
  const VIEWS = {
    desk: ['Bàn biên tập', 'Quản lý toàn bộ nội dung, theo dõi tiến độ và duyệt xuất bản.'],
    new: ['Tạo bài mới', 'Soạn bài từ đầu hoặc lấy ý từ một tin trong kho.'],
    mine: ['Bài của tôi', 'Những bài do bạn tạo trên bàn biên tập này.'],
    stats: ['Thống kê', 'Tiến độ nội dung theo trạng thái, nhóm và thể loại.'],
    assign: ['Phân công', 'Bài đang nằm ở nhóm nào — đổi nhóm phụ trách ngay tại đây.']
  };
  function veView(v, tieuDeRieng) {
    if (!VIEWS[v]) v = 'desk';
    S.view = v;
    if (v === 'desk' || v === 'mine') { S.mine = v === 'mine'; S.chon.clear(); }
    $$('.side-nav button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    const sec = v === 'mine' ? 'desk' : v;
    $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + sec));
    $('#v-title').textContent = tieuDeRieng || VIEWS[v][0];
    $('#v-sub').textContent = VIEWS[v][1];
    if (sec === 'desk') { veTabs(); veBang(); }
    if (v === 'stats') veThongKe();
    if (v === 'assign') vePhanCong();
    if (v === 'new' && !tieuDeRieng) { $('#form').reset(); $('#f-id').value = ''; }
    try { history.replaceState(null, '', v === 'desk' ? location.pathname : '#' + v); } catch (e) { /* bỏ qua */ }
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const v = t.closest('[data-view]');
    if (v) { veView(v.dataset.view); return; }
    const tab = t.closest('[data-tab]');
    if (tab) { S.tab = tab.dataset.tab; S.chon.clear(); veTabs(); veBang(); return; }
    const act = t.closest('[data-act]');
    if (act) {
      U.closePops();
      const id = act.dataset.id;
      if (act.dataset.act === 'xoa') return xoa([id]);
      if (act.dataset.act === 'sua') return moForm(tim(id));
      S.xem = id;
      return doiTrangThai([id], act.dataset.act);
    }
    const bk = t.closest('[data-bulk]');
    if (bk) {
      const ids = Array.from(S.chon);
      if (bk.dataset.bulk === 'bo') { S.chon.clear(); return veBang(); }
      if (bk.dataset.bulk === 'xoa') return xoa(ids);
      S.chon.clear();
      return doiTrangThai(ids, bk.dataset.bulk);
    }
    if (t.closest('[data-chk]') || t.closest('.row-menu')) return;
    const row = t.closest('[data-row]');
    if (row) { S.xem = row.dataset.row; veBang(); if (window.innerWidth < 1080) $('#preview').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.chk) { t.checked ? S.chon.add(t.dataset.chk) : S.chon.delete(t.dataset.chk); return veBang(); }
    if (t.id === 'chk-all') { danhSach().forEach(b => t.checked ? S.chon.add(b.id) : S.chon.delete(b.id)); return veBang(); }
    if (t.dataset.nhom) { t.checked ? S.nhom.add(t.dataset.nhom) : S.nhom.delete(t.dataset.nhom); $('#btn-nhom').classList.toggle('on', S.nhom.size > 0); return veBang(); }
    if (t.dataset.chuyen) { const b = tim(t.dataset.chuyen); if (b) { b.nguon = t.value; luu(); vePhanCong(); U.toast('Đã chuyển sang ' + t.value, 'users'); } }
  });
  $('#dq').addEventListener('input', e => { S.q = e.target.value.trim(); veBang(); });

  const dau = location.hash.slice(1);
  veView(VIEWS[dau] ? dau : 'desk');
})();
