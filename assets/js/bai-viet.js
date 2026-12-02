/* Trang CHI TIẾT & PHÂN TÍCH — ba khuôn bài của Tổng Biên Tập:
 *  tong-hop   → 5 câu hỏi
 *  phan-tich  → dữ kiện + 6 câu hỏi + chuỗi tác động
 *  nghien-cuu → báo cáo nghiên cứu 01–06 + điểm đánh giá cơ hội
 */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc, $ = U.$;

  const macDinh = (D.bai.find(b => b.loai === 'tong-hop') || D.bai[0] || {}).id;
  const id = U.param('id') || macDinh;
  const b = U.baiTheoId(id);
  const root = $('#article');

  if (!b) {
    root.innerHTML = '<div class="not-found">' + icon('fileText', 44) +
      '<h2 style="margin:12px 0 6px">Không tìm thấy bài viết</h2><p class="muted">Bài có thể đã quá 7 ngày nên rời trang, hoặc đường dẫn chưa đúng.</p>' +
      '<p style="margin-top:16px"><a class="btn btn-primary" href="kham-pha.html">Về Khám phá</a></p></div>';
    return;
  }

  document.title = (b.tieuDeNgan || b.tieuDe) + ' · Thiệp News OS';
  if (document.referrer && document.referrer.indexOf(location.host) !== -1 && location.host) {
    $('#back').addEventListener('click', e => { e.preventDefault(); history.back(); });
  }

  const SUY_LUAN = '<span class="infer-tag" title="Phần này là phân tích của Tổng Biên Tập AI dựa trên dữ kiện, không phải tin từ báo">suy luận</span>';
  const list = arr => '<ul>' + (arr || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
  const linkBai = (bid, chu) => { const x = U.baiTheoId(bid); return x ? '<a class="inline-link" href="bai-viet.html?id=' + x.id + '">' + (chu || 'Đọc bài') + icon('arrowRight', 14) + '</a>' : ''; };

  /* ---------- Khối dùng chung ---------- */
  const khoiDuKien = b.dk && b.dk.length ?
    '<section class="box box-facts"><h3>' + icon('bars', 22) + 'Dữ kiện</h3>' + list(b.dk) + '</section>' : '';
  const khoiNhanDinh = b.nd && b.nd.length ?
    '<section class="box box-insight"><h3>' + icon('lightbulb', 22) + 'Nhận định</h3>' + list(b.nd) + '</section>' : '';

  /* ---------- 6 câu hỏi + chuỗi tác động ---------- */
  function sauCauHoi(q) {
    const hang = (so, cau, noiDung, suyLuan) =>
      '<li class="q-row"><span class="q-num">' + so + '</span><div><h4>' + esc(cau) + (suyLuan ? SUY_LUAN : '') + '</h4>' + noiDung + '</div></li>';
    const p = s => '<p>' + esc(s || '—') + '</p>';
    return '<section class="box box-q"><h3>' + icon('listOrdered', 22) + 'Đọc tin qua 6 câu hỏi</h3><ol class="q-list">' +
      hang(1, 'Chuyện gì đang xảy ra?', p(q.xayRa)) +
      hang(2, 'Tại sao sự việc này xảy ra?', p(q.taiSao)) +
      hang(3, 'Nó ảnh hưởng đến nền kinh tế như thế nào?', p(q.kinhTe), true) +
      hang(4, 'Ngành nghề nào được hưởng lợi, ngành nghề nào gặp bất lợi?',
        '<div class="gain-loss"><div class="gain"><b>' + icon('arrowUp', 15) + 'Hưởng lợi</b>' + list(q.huongLoi) + '</div>' +
        '<div class="loss"><b>' + icon('arrowDown', 15) + 'Bất lợi</b>' + list(q.batLoi) + '</div></div>', true) +
      hang(5, 'Dòng tiền có khả năng dịch chuyển về đâu?', p(q.dongTien), true) +
      hang(6, 'Anh có thể tận dụng cơ hội nào từ sự thay đổi này?', p(q.coHoi), true) +
      '</ol></section>';
  }
  function chuoiTacDong(c) {
    return '<section class="box box-chain"><h3>' + icon('layers', 22) + 'Chuỗi tác động' + SUY_LUAN + '</h3>' +
      '<div class="chain">' + c.map((s, i) => (i ? '<span class="chain-arrow" aria-hidden="true">' + icon('arrowDown', 16) + '</span>' : '') +
        '<div class="chain-step' + (i === 0 ? ' first' : '') + '">' + esc(s) + '</div>').join('') + '</div>' +
      '<p class="chain-note">Chuỗi tác động minh họa, không phải kết quả tất yếu.</p></section>';
  }

  /* ---------- Báo cáo nghiên cứu ---------- */
  function baoCao(r) {
    const muc = (so, ten, noiDung, suyLuan) => '<div class="rp-sec"><h4>' + so + '. ' + esc(ten) + (suyLuan ? SUY_LUAN : '') + '</h4>' + noiDung + '</div>';
    return '<section class="report">' +
      '<div class="rp-eyebrow">Báo cáo nghiên cứu</div>' +
      '<h2 class="rp-title">' + esc(b.tieuDeNgan || b.tieuDe) + '</h2>' +
      '<div class="rp-meta">' + U.vungCo(b.vung) + ' · ' + esc(D.chuDe[b.chuDe[0]].ten) + ' · Tổng Biên Tập đánh giá</div>' +
      muc('01', 'Tóm tắt thông tin', '<p>' + esc(r.tomTat) + '</p>') +
      muc('02', 'Tại sao xu hướng này đáng quan tâm?', '<p>' + esc(r.dangQuanTam) + '</p>', true) +
      muc('03', 'Mô hình kiếm tiền', '<div class="rp-models">' + (r.moHinh || []).map(m => '<span>' + esc(m) + '</span>').join('') + '</div>') +
      muc('04', 'Khả năng ứng dụng tại Việt Nam', '<p>' + esc(r.vietNam) + '</p>', true) +
      muc('05', 'Rủi ro và hạn chế', '<p>' + esc(r.ruiRo) + '</p>', true) +
      muc('06', 'Điểm đánh giá cơ hội', '<div class="scores">' + (r.diem || []).map(d =>
        '<div class="score"><div class="score-top"><span>' + esc(d.ten) + '</span><b>' + (+d.gt) + '/100</b></div>' +
        '<div class="score-bar"><i style="width:' + Math.max(0, Math.min(100, +d.gt)) + '%"></i></div>' +
        (d.ly ? '<small>' + esc(d.ly) + '</small>' : '') + '</div>').join('') + '</div>', true) +
      '</section>';
  }

  /* ---------- Tổng hợp: 5 câu hỏi ---------- */
  function namCauHoi(ds) {
    return '<section class="box box-q five"><h3>' + icon('sparkles', 22) + '5 câu hỏi Tổng Biên Tập trả lời</h3><ol class="q-list">' +
      ds.map((c, i) => '<li class="q-row"><span class="q-num">' + (i + 1) + '</span><div><h4>' + esc(c.q) + (i >= 2 ? SUY_LUAN : '') + '</h4><ul class="five-y">' +
        (c.y || []).map(y => '<li>' + esc(y.t) + (y.id ? ' ' + linkBai(y.id) : '') + '</li>').join('') + '</ul></div></li>').join('') +
      '</ol></section>';
  }
  function baiTrongPhien() {
    const ds = D.bai.filter(x => x.phien === b.phien && x.id !== b.id);
    if (!ds.length) return '';
    return '<section class="box"><h3>' + icon('fileText', 22) + 'Các bài trong bản tin này (' + ds.length + ')</h3>' +
      Object.keys(D.chuDe).map(k => {
        const nhom = ds.filter(x => x.chuDe[0] === k);
        return nhom.length ? '<div class="run-group"><h4>' + icon(D.chuDe[k].icon, 17) + esc(D.chuDe[k].ten) + '</h4>' +
          nhom.map(x => '<a class="run-item" href="bai-viet.html?id=' + x.id + '"><span>' + esc(x.tieuDe) + '</span>' +
            (x.loai === 'nghien-cuu' ? '<span class="pill mid">Báo cáo</span>' : '') + '</a>').join('') + '</div>' : '';
      }).join('') + '</section>';
  }

  /* ---------- Liên hệ & nguồn ---------- */
  const lienHe = (b.lienHe || []).map(x => Object.assign({ bai: U.baiTheoId(x.id) }, x)).filter(x => x.bai);
  const khoiLienHe = lienHe.length ?
    '<section class="box"><h3>' + icon('share', 22) + 'Liên hệ với tin khác</h3>' +
    lienHe.map(x => '<a class="rel-item" href="bai-viet.html?id=' + x.bai.id + '"><span class="media">' + U.anhBai(x.bai) + '</span>' +
      '<span><b>' + esc(x.bai.tieuDeNgan || x.bai.tieuDe) + '</b><small>' + esc(x.ly || '') + '</small></span></a>').join('') +
    '</section>' : '';
  const tk = (b.tk || []).filter(t => t.url);
  const khoiNguon = tk.length ?
    '<section class="box"><h3>' + icon('layers', 22) + 'Nguồn bài gốc</h3>' +
    tk.map(t => '<a class="ref-item" href="' + esc(t.url) + '" target="_blank" rel="noopener"><span><b>' + esc(U.nguon(t.nguon).ten) + '</b> — ' + esc(t.tieuDe || '') + '</span>' + icon('external', 17) + '</a>').join('') +
    '</section>' : '';

  const hoiURL = 'hoi-ai.html?bai=' + b.id + '&hoi=' + encodeURIComponent('Tóm tắt bài này và gợi ý việc nên làm');
  const loaiNhan = { 'tong-hop': 'Tổng hợp', 'phan-tich': 'Phân tích', 'nghien-cuu': 'Báo cáo nghiên cứu' }[b.loai] || 'Tin';

  let than = '';
  if (b.loai === 'tong-hop') {
    than = namCauHoi(b.namCauHoi || []) + baiTrongPhien();
  } else if (b.loai === 'nghien-cuu') {
    than = (b.baoCao ? baoCao(b.baoCao) : '') + khoiDuKien + khoiNhanDinh +
      '<div class="two-col">' + khoiLienHe + khoiNguon + '</div>';
  } else {
    than = khoiDuKien + (b.cauHoi ? sauCauHoi(b.cauHoi) : '') + (b.chuoi && b.chuoi.length ? chuoiTacDong(b.chuoi) : '') + khoiNhanDinh +
      '<div class="two-col">' + khoiLienHe + khoiNguon + '</div>';
  }

  const main =
    '<article class="article-main">' +
    '<div class="article-meta">' +
    '<span class="pill lg">' + esc(b.nhan) + '</span>' + (b.loai !== 'tong-hop' && b.nhan !== loaiNhan ? '<span class="pill outline">' + loaiNhan + '</span>' : '') +
    '<span>•</span><span>' + U.vungCo(b.vung) + '</span><span>•</span><span>' + U.mocGio(b.gio) + '</span>' +
    '<span class="spacer"></span>' + U.saveBtn(b.id, true) +
    '<button type="button" class="text-btn" id="share">' + icon('share', 18) + '<span>Chia sẻ</span></button>' +
    '</div>' +
    '<h1>' + esc(b.tieuDeNgan || b.tieuDe) + '</h1>' +
    '<p class="lede">' + esc(b.phuDe || b.tomTat) + '</p>' +
    (b.loai === 'nghien-cuu' ? '' : '<div class="media hero">' + U.anhBai(b, true) + '</div>') +
    than +
    '<a class="btn btn-primary btn-block btn-xl" href="' + hoiURL + '"><span style="color:var(--lime-300);display:inline-flex">' + icon('sparkles', 24) + '</span>Hỏi AI về bài này<span style="margin-left:auto;display:inline-flex">' + icon('arrowRight', 22) + '</span></a>' +
    '</article>';

  const coHoi = b.coHoi ? U.coHoiTheoId(b.coHoi) : null;
  const tuBanTin = { 'tai-chinh': 'Bản tin tài chính', 'ai-tq': 'Bản tin AI Trung Quốc', 'ca-hai': 'Bản tin tài chính + Bản tin AI Trung Quốc' }[b.tuBanTin] || 'Tổng Biên Tập AI';
  const aside =
    '<aside class="article-aside">' +
    (b.bc ? '<section class="aside-sec"><h3>' + icon('layers', 22) + 'Bối cảnh</h3><div class="aside-box">' + esc(b.bc) + '</div></section>' : '') +
    (b.the && b.the.length ? '<section class="aside-sec"><h3>' + icon('tag', 22) + 'Chủ đề</h3><div class="chips">' +
      b.the.map(t => '<a href="kham-pha.html?q=' + encodeURIComponent(t) + '">' + esc(t) + '</a>').join('') + '</div></section>' : '') +
    (b.cs && b.cs.length ?
      '<section class="aside-sec"><h3>' + icon('bars', 22) + 'Chỉ số đáng chú ý</h3><div class="metric-table">' +
      b.cs.map(m => '<div class="metric-row"><span>' + esc(m.ten) + '</span><span class="metric-val' + (m.huong === 'giam' ? ' down' : '') + '">' +
        (m.huong === 'ngang' ? '' : icon(m.huong === 'giam' ? 'arrowDown' : 'arrowUp', 16)) + esc(m.gt) + '</span></div>').join('') +
      '</div><p class="muted" style="font-size:12.5px;margin-top:8px">Số liệu theo bản tin nguồn, mở "Nguồn bài gốc" để đối chiếu.</p></section>' : '') +
    (b.gn ? '<section class="aside-sec"><h3>' + icon('pen', 22) + 'Góc nhìn Tổng Biên Tập</h3><div class="aside-box">' + esc(b.gn) + '</div></section>' : '') +
    (coHoi ?
      '<section class="aside-sec"><h3>' + icon('target', 22) + 'Cơ hội liên quan</h3>' +
      '<a class="opp-mini" href="co-hoi.html#' + coHoi.id + '" style="padding-top:0"><span class="tile">' + icon(coHoi.icon, 21) + '</span>' +
      '<div><h4>' + esc(coHoi.ten) + '</h4><p>' + esc(coHoi.hanhDong) + '</p></div></a></section>' : '') +
    '<section class="aside-sec"><h3>' + icon('info', 22) + 'Về bài này</h3><div class="aside-box about-box">' +
    'Tổng Biên Tập AI viết lại từ <b>' + esc(tuBanTin) + '</b>' + (b.phien ? ' · phiên ' + esc(b.phien) : '') + '. ' +
    'Dữ kiện có nguồn báo gốc; phần gắn nhãn <i>suy luận</i> là phân tích của Tổng Biên Tập. ' +
    '<b>Không phải khuyến nghị đầu tư.</b></div></section>' +
    '</aside>';

  root.innerHTML = '<div class="article-grid">' + main + aside + '</div>';

  /* Chia sẻ: dùng bảng chia sẻ của máy nếu có, không thì sao chép liên kết */
  $('#share').addEventListener('click', async () => {
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: b.tieuDe, url }); return; }
      await navigator.clipboard.writeText(url);
      U.toast('Đã sao chép liên kết bài viết', 'copy');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      U.toast('Không sao chép được — hãy copy từ thanh địa chỉ', 'info');
    }
  });
})();
