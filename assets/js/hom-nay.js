/* Trang HÔM NAY — bản tổng hợp mới nhất của Tổng Biên Tập + các bài của phiên đó */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc;
  const M = D.meta || {};

  const ngayVN = M.ngay ? M.ngay.split('-').reverse().join('/') : '';
  U.$('#today').textContent = M.khung ? 'Bản tin ' + M.khung + ' · ' + ngayVN : U.ngayHomNay();

  const theoGio = D.bai.slice().sort((a, b) => a.gio - b.gio);
  const tongHop = theoGio.find(b => b.loai === 'tong-hop');
  const phien = tongHop ? tongHop.phien : M.phien;
  const cungPhien = theoGio.filter(b => b.phien === phien && b !== tongHop);
  const phu = cungPhien.filter(b => b.noiBat).concat(cungPhien.filter(b => !b.noiBat)).slice(0, 6);

  /* Tin chính: bản tổng hợp 5 câu hỏi (rút gọn) */
  if (tongHop) {
    const cau = tongHop.namCauHoi || [];
    U.$('#feature').innerHTML =
      '<article class="feature feature-5q">' +
      U.tagline(['Bản tin Tổng Biên Tập', (M.khung || '') + ' ' + ngayVN]) +
      '<h2><a href="bai-viet.html?id=' + tongHop.id + '">' + esc(tongHop.tieuDe) + '</a></h2>' +
      '<p class="excerpt">' + esc(tongHop.tomTat) + '</p>' +
      '<ol class="mini-5q">' + cau.map((c, i) => '<li><b>' + (i + 1) + '. ' + esc(c.q) + '</b>' +
        ((c.y || [])[0] ? '<span>' + esc(c.y[0].t) + '</span>' : '') + '</li>').join('') + '</ol>' +
      '<div class="feature-actions">' +
      '<a class="text-btn" href="bai-viet.html?id=' + tongHop.id + '">' + icon('listOrdered', 18) + 'Đọc đủ 5 câu trả lời</a>' +
      '<a class="text-btn" href="co-hoi.html">' + icon('leaf', 18) + 'Cơ hội</a>' +
      '<span class="spacer"></span>' + U.saveBtn(tongHop.id, true) +
      '</div></article>';
  } else if (theoGio[0]) {
    const chinh = theoGio[0];
    U.$('#feature').innerHTML = '<article class="feature"><a href="bai-viet.html?id=' + chinh.id + '" class="media" style="display:block">' + U.anhBai(chinh) + '</a>' +
      U.tagline(U.nhanBai(chinh)) + '<h2><a href="bai-viet.html?id=' + chinh.id + '">' + esc(chinh.tieuDe) + '</a></h2>' +
      '<p class="excerpt">' + esc(chinh.tomTat) + '</p></article>';
  }

  /* Danh sách bài của phiên */
  U.$('#news-list').innerHTML = phu.map(b =>
    '<article class="news-row">' +
    '<a class="media" href="bai-viet.html?id=' + b.id + '">' + U.anhBai(b) + '</a>' +
    '<div>' +
    '<div class="meta-top">' + U.tagline(U.nhanBai(b)) + '</div>' +
    '<h3><a href="bai-viet.html?id=' + b.id + '">' + esc(b.tieuDe) + '</a></h3>' +
    '<p>' + esc(b.tomTat) + '</p>' +
    '</div>' +
    '<div class="row-side"><span class="time">' + U.truoc(b.gio) + '</span>' + U.saveBtn(b.id) + '</div>' +
    '</article>'
  ).join('');

  /* Cơ hội mới */
  const lopTrangThai = t => t === 'Đang lên' ? 'strong' : t === 'Có tiềm năng' ? 'mid' : 'gray';
  U.$('#opp-mini').innerHTML = D.coHoi.length ? D.coHoi.slice(0, 3).map(o =>
    '<a class="opp-mini" href="co-hoi.html#' + o.id + '">' +
    '<span class="tile">' + icon(o.icon, 21) + '</span>' +
    '<div><h4>' + esc(o.ten) + ' <span class="pill ' + lopTrangThai(o.trangThai) + '">' + esc(o.trangThai) + '</span></h4>' +
    '<p>' + esc(o.ngan) + '</p></div></a>'
  ).join('') : '<p class="muted">Chưa có cơ hội nào.</p>';

  /* Nhịp tin 24 giờ */
  function veNhip() {
    const trong24 = D.bai.filter(b => b.gio <= 24 && b.loai !== 'tong-hop').length;
    const luu = U.store.get('luu', []).length;
    U.$('#mini-stats').innerHTML =
      '<div><b>' + trong24 + '</b><span>bài trong 24 giờ</span></div>' +
      '<div><b>' + D.coHoi.length + '</b><span>cơ hội</span></div>' +
      '<div><b>' + luu + '</b><span>đã lưu</span></div>';
  }
  veNhip();
  document.addEventListener('tno:luu', veNhip);

  /* Theo chuyên mục */
  U.$('#topics').innerHTML = Object.keys(D.chuDe).map(k => {
    const c = D.chuDe[k];
    const n = D.bai.filter(b => b.chuDe.includes(k) && b.loai !== 'tong-hop').length;
    return '<a class="card topic-card" href="kham-pha.html?chu-de=' + k + '">' +
      '<span class="tile">' + icon(c.icon, 21) + '</span>' +
      '<span><b>' + esc(c.ten) + '</b><span>' + n + ' bài · ' + c.the.slice(0, 2).map(esc).join(', ') + '</span></span></a>';
  }).join('');
})();
