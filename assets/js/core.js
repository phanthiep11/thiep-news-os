/* Phần dùng chung cho mọi trang: header, footer, lưu trữ, tiện ích */
(function () {
  const D = window.TNO;
  const icon = window.TNO_ICON;
  const NOW = Date.now();

  /* ---------- Lưu trữ cục bộ (an toàn khi trình duyệt chặn) ---------- */
  const store = {
    get(key, macDinh) {
      try {
        const v = localStorage.getItem('tno.' + key);
        return v == null ? macDinh : JSON.parse(v);
      } catch (e) { return macDinh; }
    },
    set(key, val) {
      try { localStorage.setItem('tno.' + key, JSON.stringify(val)); } catch (e) { /* bỏ qua */ }
    },
    clearAll() {
      try {
        Object.keys(localStorage).filter(k => k.startsWith('tno.')).forEach(k => localStorage.removeItem(k));
      } catch (e) { /* bỏ qua */ }
    }
  };

  /* ---------- Tiện ích ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const boDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const param = k => new URLSearchParams(location.search).get(k);

  const baiTheoId = id => D.bai.find(b => b.id === id);
  const coHoiTheoId = id => D.coHoi.find(o => o.id === id);
  const nguon = key => D.nguon[key] || { ten: key, viet: '?', mau: '#777', url: '#' };

  /* Thời gian tương đối từ "số giờ trước" */
  function truoc(gio) {
    if (gio < 1) return Math.max(1, Math.round(gio * 60)) + ' phút trước';
    if (gio < 24) return Math.round(gio) + ' giờ trước';
    if (gio < 48) return 'Hôm qua';
    return Math.floor(gio / 24) + ' ngày trước';
  }
  const pad = n => String(n).padStart(2, '0');
  function mocGio(gio) {
    const d = new Date(NOW - gio * 3600e3);
    const homNay = new Date(NOW); homNay.setHours(0, 0, 0, 0);
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    const diff = Math.floor((homNay - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
    if (diff <= 0) return 'Hôm nay, ' + hm;
    if (diff === 1) return 'Hôm qua, ' + hm;
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ', ' + hm;
  }
  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  function ngayHomNay() {
    const d = new Date(NOW);
    return THU[d.getDay()] + ', ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* Ảnh: có ảnh thật thì dùng, không thì sinh bìa theo chủ đề */
  function anh(ten, chuDe, iconTen, alt) {
    if (ten) {
      const src = (window.TNO_IMG && window.TNO_IMG[ten]) || ('assets/img/' + ten + '.jpg');
      return '<img src="' + src + '" alt="' + esc(alt || '') + '" loading="lazy">';
    }
    const cd = chuDe || 'co-hoi';
    const ic = iconTen || (D.chuDe[cd] ? D.chuDe[cd].icon : 'sparkles');
    return '<div class="cover cover--' + cd + '" role="img" aria-label="' + esc(alt || '') + '">' + icon(ic, 48) + '</div>';
  }
  const anhBai = (b, chinh) => anh(chinh ? (b.anhChinh || b.anh) : b.anh, b.chuDe[0], null, b.tieuDe);
  const anhCoHoi = o => anh(o.anh, 'co-hoi', o.icon, o.ten);

  function srcHTML(b) {
    const n = nguon(b.nguon);
    return '<span class="src"><span class="src-logo" style="background:' + n.mau + '">' + esc(n.viet) + '</span>' +
      esc(n.ten) + '<span class="dot-sep"></span>' + truoc(b.gio) + '</span>';
  }
  function tagline(arr) {
    return '<div class="tagline">' + arr.map(esc).join('<span class="sep"></span>') + '</div>';
  }
  const nhanBai = b => [b.nhanPhu, b.nhan].filter(Boolean).concat(
    b.chuDe.map(c => D.chuDe[c].ten).filter(t => t !== b.nhan)
  ).slice(0, 2);

  /* ---------- Lưu (bookmark) ---------- */
  const saved = () => new Set(store.get('luu', []));
  function isSaved(id) { return saved().has(id); }
  function toggleSaved(id) {
    const s = saved();
    const co = s.has(id);
    co ? s.delete(id) : s.add(id);
    store.set('luu', Array.from(s));
    return !co;
  }
  function saveBtn(id, coChu, lop) {
    const on = isSaved(id);
    return '<button type="button" class="' + (coChu ? 'text-btn ' : 'icon-btn ') + 'save-btn ' + (lop || '') + (on ? ' saved' : '') +
      '" data-luu="' + id + '" aria-pressed="' + on + '" title="' + (on ? 'Bỏ lưu' : 'Lưu') + '">' +
      icon('bookmark', coChu ? 18 : 19) + (coChu ? '<span>' + (on ? 'Đã lưu' : 'Lưu') + '</span>' : '') + '</button>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-luu]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.luu;
    const on = toggleSaved(id);
    $$('[data-luu="' + id + '"]').forEach(x => {
      x.classList.toggle('saved', on);
      x.setAttribute('aria-pressed', on);
      x.title = on ? 'Bỏ lưu' : 'Lưu';
      const sp = x.querySelector('span');
      if (sp) sp.textContent = on ? 'Đã lưu' : 'Lưu';
    });
    toast(on ? 'Đã lưu vào danh sách của bạn' : 'Đã bỏ lưu');
    document.dispatchEvent(new CustomEvent('tno:luu', { detail: { id, on } }));
  });

  /* ---------- Toast ---------- */
  function toast(msg, ic) {
    let zone = $('.toast-zone');
    if (!zone) { zone = document.createElement('div'); zone.className = 'toast-zone'; zone.setAttribute('role', 'status'); document.body.appendChild(zone); }
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon(ic || 'checkCircle', 18) + '<span>' + esc(msg) + '</span>';
    zone.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 2200);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- Badge "Tin thật · cập nhật …" ---------- */
  const M = D.meta || {};
  function capNhatChu() {
    if (!M.capNhat) return '';
    const d = new Date(M.capNhat);
    return isNaN(d) ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1);
  }
  function demoBadge(trenNenToi) {
    return '<span class="demo-badge live' + (trenNenToi ? ' on-dark' : '') + '" tabindex="0">' + icon('checkCircle', 15) +
      'Tin thật' + (capNhatChu() ? ' · cập nhật ' + capNhatChu() : '') +
      '<span class="tip"><b>Tổng Biên Tập AI</b> tổng hợp từ hai agent <b>Bản tin tài chính</b> và <b>Bản tin AI Trung Quốc</b>, xuất bản lúc 07h · 14h · 21h. ' +
      'Dữ kiện dẫn nguồn báo gốc; phần gắn nhãn <i>suy luận</i> là phân tích của Tổng Biên Tập, không phải khuyến nghị đầu tư.</span></span>';
  }
  const VUNG_CO = { vn: '🇻🇳 Việt Nam', cn: '🇨🇳 Trung Quốc', qt: '🌐 Quốc tế' };
  const vungCo = v => VUNG_CO[v] || esc(D.vung[v] || '');

  /* ---------- Popover ---------- */
  function closePops(ngoaiTru) { $$('.popover.open').forEach(p => { if (p !== ngoaiTru) p.classList.remove('open'); }); }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pop]');
    if (t) {
      const p = document.getElementById(t.dataset.pop);
      closePops(p);
      if (p) { p.classList.toggle('open'); t.setAttribute('aria-expanded', p.classList.contains('open')); }
      e.stopPropagation();
      return;
    }
    if (!e.target.closest('.popover')) closePops();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePops(); });

  /* ---------- Header / Footer / Bottom nav ---------- */
  const NAV = [
    { key: 'hom-nay', ten: 'Hôm nay', href: 'index.html', ic: 'home' },
    { key: 'kham-pha', ten: 'Khám phá', href: 'kham-pha.html', ic: 'compass' },
    { key: 'co-hoi', ten: 'Cơ hội', href: 'co-hoi.html', ic: 'trending' },
    { key: 'hoi-ai', ten: 'Hỏi AI', href: 'hoi-ai.html', ic: 'sparkles' }
  ];
  const LOGO = '<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true">' +
    '<rect x="9" y="5" width="26" height="30" rx="4" fill="#24683c"/>' +
    '<rect x="5" y="9" width="26" height="27" rx="4" fill="#164426"/>' +
    '<rect x="10" y="14" width="8" height="7" rx="1.5" fill="#c8e685"/>' +
    '<rect x="20" y="14" width="7" height="2.4" rx="1.2" fill="#fff"/>' +
    '<rect x="20" y="18.6" width="7" height="2.4" rx="1.2" fill="#fff" opacity=".8"/>' +
    '<rect x="10" y="24" width="17" height="2.4" rx="1.2" fill="#fff" opacity=".8"/>' +
    '<rect x="10" y="28.6" width="12" height="2.4" rx="1.2" fill="#fff" opacity=".6"/></svg>';

  /* Thay ô giữ chỗ trong HTML tĩnh: <span data-ic="ten"> và <span data-badge> */
  function hydrate(root) {
    $$('[data-ic]', root).forEach(el => {
      el.outerHTML = icon(el.dataset.ic, +(el.dataset.size || 18));
    });
    $$('[data-badge]', root).forEach(el => {
      el.outerHTML = demoBadge(el.dataset.badge === 'dark');
    });
  }

  function renderChrome() {
    const page = document.body.dataset.page;
    hydrate(document);
    const daDoc = store.get('tbDaDoc', false);
    const header = document.createElement('header');
    header.className = 'site-header';
    header.innerHTML =
      '<div class="wrap">' +
      '<a class="logo" href="index.html" aria-label="Thiệp News OS — trang chủ">' + LOGO + '<span class="logo-text">THIỆP NEWS OS</span></a>' +
      '<nav class="main-nav" aria-label="Điều hướng chính">' +
      NAV.map(n => '<a href="' + n.href + '"' + (n.key === page ? ' class="active" aria-current="page"' : '') + '>' + n.ten + '</a>').join('') +
      '</nav>' +
      '<div class="header-tools">' +
      '<a class="icon-btn" href="kham-pha.html#tim" title="Tìm kiếm" id="hdr-search">' + icon('search', 21) + '</a>' +
      '<div class="pop-anchor">' +
      '<button class="icon-btn" data-pop="pop-notif" aria-haspopup="true" aria-expanded="false" title="Thông báo">' + icon('bell', 21) + (daDoc ? '' : '<span class="dot"></span>') + '</button>' +
      '<div class="popover" id="pop-notif" style="min-width:300px">' +
      '<div class="pop-title">Thông báo</div>' +
      D.thongBao.map(n => '<a class="notif-item" href="' + n.link + '"><span class="ni-ic">' + icon(n.icon, 16) + '</span><span>' + esc(n.text) + '<small>' + truoc(n.gio) + '</small></span></a>').join('') +
      '<hr><button class="menu-item" id="mark-read">' + icon('check', 16) + 'Đánh dấu đã đọc tất cả</button>' +
      '</div></div>' +
      '<div class="pop-anchor">' +
      '<button class="avatar-btn" data-pop="pop-user" aria-haspopup="true" aria-expanded="false" title="Tài khoản"><span class="avatar">TD</span>' + icon('chevronDown', 18) + '</button>' +
      '<div class="popover" id="pop-user">' +
      '<div class="pop-title">Phan Duy Thiệp</div>' +
      '<a href="kham-pha.html?luu=1">' + icon('bookmark', 17) + 'Tin đã lưu</a>' +
      '<a href="co-hoi.html?tab=luu">' + icon('target', 17) + 'Cơ hội đã lưu</a>' +
      '<a href="ban-bien-tap.html">' + icon('layers', 17) + 'Bàn biên tập</a>' +
      '<a href="hoi-ai.html#lich-su">' + icon('clock', 17) + 'Lịch sử hỏi đáp</a>' +
      '<hr><button class="menu-item" id="reset-data">' + icon('reset', 17) + 'Xoá dữ liệu trên trình duyệt</button>' +
      '<div class="note">Tin đã lưu, lịch sử hỏi đáp lưu trên trình duyệt này</div>' +
      '</div></div>' +
      '</div></div>';
    document.body.prepend(header);

    const navMobile = document.createElement('nav');
    navMobile.className = 'bottom-nav';
    navMobile.setAttribute('aria-label', 'Điều hướng nhanh');
    navMobile.innerHTML = NAV.concat([{ key: 'ban-bien-tap', ten: 'Biên tập', href: 'ban-bien-tap.html', ic: 'layers' }])
      .map(n => '<a href="' + n.href + '"' + (n.key === page ? ' class="active"' : '') + '>' + icon(n.ic, 20) + '<span>' + n.ten + '</span></a>').join('');
    document.body.appendChild(navMobile);

    if (!document.body.classList.contains('no-footer')) {
      const f = document.createElement('footer');
      f.className = 'site-footer';
      f.innerHTML = '<div class="wrap"><span><b>Thiệp News OS</b> — tin nổi bật, phân tích ngắn và cơ hội đáng chú ý.</span>' +
        '<span>Tổng Biên Tập AI' + (capNhatChu() ? ' · cập nhật ' + capNhatChu() : '') + ' · Không phải khuyến nghị đầu tư · © ' + new Date(NOW).getFullYear() + ' Phan Duy Thiệp</span></div>';
      document.body.appendChild(f);
    }

    $('#mark-read').addEventListener('click', () => {
      store.set('tbDaDoc', true);
      const dot = $('.site-header .dot'); if (dot) dot.remove();
      closePops(); toast('Đã đánh dấu đã đọc');
    });
    $('#reset-data').addEventListener('click', () => {
      if (!confirm('Xoá tin đã lưu, lịch sử hỏi đáp và bản nháp trên trình duyệt này?')) return;
      store.clearAll();
      location.reload();
    });
    if (page === 'kham-pha') {
      $('#hdr-search').addEventListener('click', e => {
        e.preventDefault();
        const i = $('#q'); if (i) { i.focus(); i.select(); }
      });
    }
  }

  window.TNOUI = {
    D, icon, store, $, $$, esc, boDau, param, baiTheoId, coHoiTheoId, nguon,
    truoc, mocGio, ngayHomNay, anh, anhBai, anhCoHoi, srcHTML, tagline, nhanBai,
    isSaved, saveBtn, toast, demoBadge, closePops, vungCo, pad
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderChrome);
  else renderChrome();
})();
