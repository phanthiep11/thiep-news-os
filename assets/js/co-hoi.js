/* Trang CƠ HỘI & XU HƯỚNG */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc, $ = U.$;
  let tab = U.param('tab') === 'luu' ? 'luu' : 'all';

  function veTabs() {
    const nLuu = D.coHoi.filter(o => U.isSaved(o.id)).length;
    $('#tabs').innerHTML =
      '<button type="button" role="tab" class="tab' + (tab === 'all' ? ' on' : '') + '" data-tab="all" aria-selected="' + (tab === 'all') + '">Tất cả <span class="n">' + D.coHoi.length + '</span></button>' +
      '<button type="button" role="tab" class="tab' + (tab === 'luu' ? ' on' : '') + '" data-tab="luu" aria-selected="' + (tab === 'luu') + '">Đã lưu <span class="n">' + nLuu + '</span></button>';
  }

  const lopTrangThai = t => t === 'Đang lên' ? 'strong' : t === 'Có tiềm năng' ? 'mid' : 'gray';

  function veDanhSach() {
    const ds = tab === 'luu' ? D.coHoi.filter(o => U.isSaved(o.id)) : D.coHoi;
    $('#opp-list').innerHTML = ds.length ? ds.map(o => {
      const tin = o.bai.map(U.baiTheoId).filter(Boolean);
      return '<article class="card opp-card" id="' + o.id + '">' +
        '<a class="media" href="bai-viet.html?id=' + (tin[0] ? tin[0].id : '') + '">' + U.anhCoHoi(o) + '</a>' +
        '<div>' +
        '<div class="head"><h2>' + esc(o.ten) + '</h2>' + U.saveBtn(o.id) + '</div>' +
        '<div class="tags"><span class="pill lg strong">' + icon('target', 15) + 'Cơ hội</span>' +
        '<span class="pill lg ' + lopTrangThai(o.trangThai) + '">' + esc(o.trangThai) + '</span>' +
        o.the.map(t => '<span class="pill lg outline">' + esc(t) + '</span>').join('') + '</div>' +
        '<div class="opp-line">' + icon('bars', 18) + '<span><b>Bằng chứng:</b> ' + esc(o.bangChung) + '</span></div>' +
        '<div class="opp-line">' + icon('flask', 18) + '<span><b>Hành động thử:</b> ' + esc(o.hanhDong) + '</span></div>' +
        '<div class="opp-foot">' +
        '<a class="btn btn-sm btn-primary" href="hoi-ai.html?hoi=' + encodeURIComponent('Bắt đầu ' + o.ten.charAt(0).toLowerCase() + o.ten.slice(1) + ' từ đâu?') + '">' + icon('sparkles', 16) + 'Hỏi AI cách bắt đầu</a>' +
        '<a class="btn btn-sm btn-ghost" href="kham-pha.html?q=' + encodeURIComponent(o.the[0]) + '">' + icon('fileText', 16) + tin.length + ' tin liên quan</a>' +
        '</div></div></article>';
    }).join('') :
      '<div class="card empty">' + icon('bookmark', 40) + '<p><b>Chưa lưu cơ hội nào.</b></p><p style="margin-top:6px">Bấm biểu tượng dấu trang trên mỗi cơ hội để lưu lại theo dõi.</p></div>';
  }

  function veBen() {
    $('#trends').innerHTML = D.xuHuong.map((x, i) =>
      '<a class="trend-item" href="kham-pha.html?q=' + encodeURIComponent(x.q) + '"><span class="rank">' + (i + 1) + '</span>' +
      '<span class="t-body"><b>' + esc(x.ten) + '</b><span class="t-muc">' + icon(x.muc === 'Ổn định' ? 'arrowRight' : 'arrowUpRight', 14) + esc(x.muc) + '</span></span></a>'
    ).join('');
    const xong = new Set(U.store.get('goiY', []));
    $('#suggest').innerHTML = D.goiY.map(g =>
      '<label class="suggest-item' + (xong.has(g.id) ? ' done' : '') + '"><input type="checkbox" data-gy="' + g.id + '"' + (xong.has(g.id) ? ' checked' : '') + '>' +
      '<span class="box-ic">' + icon('check', 14) + '</span><span>' + esc(g.text) + '</span></label>'
    ).join('');
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tab]');
    if (!t) return;
    tab = t.dataset.tab;
    try { history.replaceState(null, '', location.pathname + (tab === 'luu' ? '?tab=luu' : '')); } catch (err) { /* bỏ qua */ }
    veTabs(); veDanhSach();
  });
  document.addEventListener('change', e => {
    const id = e.target.dataset && e.target.dataset.gy;
    if (!id) return;
    const s = new Set(U.store.get('goiY', []));
    e.target.checked ? s.add(id) : s.delete(id);
    U.store.set('goiY', Array.from(s));
    e.target.closest('.suggest-item').classList.toggle('done', e.target.checked);
  });
  document.addEventListener('tno:luu', () => { veTabs(); if (tab === 'luu') veDanhSach(); });

  veTabs(); veDanhSach(); veBen();

  /* Nhảy tới cơ hội theo #o1… và nháy sáng */
  if (location.hash) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); }, 120);
  }
})();
