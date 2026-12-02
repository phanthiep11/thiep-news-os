/* Trang KHÁM PHÁ: tìm kiếm + lọc + phân trang */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc, $ = U.$, $$ = U.$$;
  const MOI_TRANG = 5;

  const S = {
    q: U.param('q') || '',
    vung: new Set((U.param('vung') || '').split(',').filter(Boolean)),
    chuDe: new Set((U.param('chu-de') || '').split(',').filter(k => D.chuDe[k])),
    the: new Set(),
    thoiGian: 'all',
    nguon: new Set(),
    chiLuu: U.param('luu') === '1',
    sort: 'moi',
    trang: 1,
    moPanel: false
  };

  const input = $('#q');
  input.value = S.q;

  /* ---------- Thanh lọc ---------- */
  function veThanhLoc() {
    const nPanel = (S.thoiGian !== 'all' ? 1 : 0) + S.nguon.size + (S.chiLuu ? 1 : 0);
    let h = Object.keys(D.vung).map(k =>
      '<button type="button" class="chip' + (S.vung.has(k) ? ' on' : '') + '" data-vung="' + k + '" aria-pressed="' + S.vung.has(k) + '">' + esc(D.vung[k]) + '</button>'
    ).join('');
    h += '<span class="vdiv"></span><span class="filter-label">Chủ đề:</span>';
    h += Object.keys(D.chuDe).map(k => {
      const c = D.chuDe[k];
      const soThe = c.the.filter(t => S.the.has(t)).length;
      const on = S.chuDe.has(k) || soThe > 0;
      return '<div class="dropdown">' +
        '<button type="button" class="chip' + (on ? ' soft-on' : '') + '" data-pop="dd-' + k + '" aria-haspopup="true" aria-expanded="false">' +
        esc(c.ten) + (soThe ? ' · ' + soThe : '') + icon('chevronDown', 16) + '</button>' +
        '<div class="popover" id="dd-' + k + '">' +
        '<label class="check-item"><input type="checkbox" data-chude="' + k + '"' + (S.chuDe.has(k) ? ' checked' : '') + '><b>Tất cả tin ' + esc(c.ten.toLowerCase()) + '</b></label>' +
        '<hr>' +
        c.the.map(t => '<label class="check-item"><input type="checkbox" data-the="' + esc(t) + '"' + (S.the.has(t) ? ' checked' : '') + '>' + esc(t) +
          '<span class="muted" style="margin-left:auto;font-size:12px">' + D.bai.filter(b => b.the.includes(t)).length + '</span></label>').join('') +
        '</div></div>';
    }).join('');
    h += '<span class="vdiv"></span>';
    h += '<button type="button" class="chip' + (S.moPanel || nPanel ? ' soft-on' : '') + '" id="btn-panel" aria-expanded="' + S.moPanel + '">' + icon('sliders', 16) + 'Bộ lọc' + (nPanel ? ' · ' + nPanel : '') + '</button>';
    $('#filter-bar').innerHTML = h;

    const p = $('#filter-panel');
    p.classList.toggle('open', S.moPanel);
    p.innerHTML =
      '<div><h4>Thời gian</h4><div class="radio-row">' +
      [['all', 'Mọi lúc'], ['24', '24 giờ qua'], ['72', '3 ngày qua']].map(([v, t]) =>
        '<button type="button" class="chip' + (S.thoiGian === v ? ' on' : '') + '" data-tg="' + v + '">' + t + '</button>').join('') +
      '</div></div>' +
      '<div><h4>Nguồn</h4>' +
      Object.keys(D.nguon).filter(k => D.bai.some(b => b.nguon === k)).map(k =>
        '<label class="check-item" style="display:inline-flex;width:auto"><input type="checkbox" data-nguon="' + k + '"' + (S.nguon.has(k) ? ' checked' : '') + '>' + esc(D.nguon[k].ten) + '</label>').join('') +
      '</div>' +
      '<div><h4>Khác</h4>' +
      '<label class="check-item"><input type="checkbox" id="chi-luu"' + (S.chiLuu ? ' checked' : '') + '>Chỉ tin đã lưu</label>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="xoa-loc" style="margin-top:10px">' + icon('reset', 16) + 'Xoá toàn bộ bộ lọc</button></div>';
  }

  /* ---------- Lọc dữ liệu ---------- */
  const daLuu = () => new Set(U.store.get('luu', []));
  function haystack(b) {
    return U.boDau([b.tieuDe, b.tomTat, b.the.join(' '), U.nguon(b.nguon).ten, b.nhan, D.vung[b.vung],
      b.chuDe.map(c => D.chuDe[c].ten).join(' ')].join(' '));
  }
  function tuKhoa() { return U.boDau(S.q).split(/\s+/).filter(t => t.length > 0); }

  function locBai() {
    const tk = tuKhoa();
    const luu = daLuu();
    let ds = D.bai.filter(b => {
      if (S.vung.size && !S.vung.has(b.vung)) return false;
      if (S.chuDe.size || S.the.size) {
        const hopCD = b.chuDe.some(c => S.chuDe.has(c));
        const hopThe = b.the.some(t => S.the.has(t));
        if (!hopCD && !hopThe) return false;
      }
      if (S.thoiGian !== 'all' && b.gio > +S.thoiGian) return false;
      if (S.nguon.size && !S.nguon.has(b.nguon)) return false;
      if (S.chiLuu && !luu.has(b.id)) return false;
      if (tk.length) { const h = haystack(b); if (!tk.every(t => h.includes(t))) return false; }
      return true;
    });
    if (S.sort === 'moi') ds.sort((a, b) => a.gio - b.gio);
    if (S.sort === 'cu') ds.sort((a, b) => b.gio - a.gio);
    if (S.sort === 'nguon') ds.sort((a, b) => U.nguon(a.nguon).ten.localeCompare(U.nguon(b.nguon).ten, 'vi') || a.gio - b.gio);
    return ds;
  }

  /* Tô sáng từ khoá trong tiêu đề (so khớp không dấu) */
  function toSang(text) {
    const tk = tuKhoa();
    if (!tk.length) return esc(text);
    const chars = Array.from(text.normalize('NFC'));
    const norm = chars.map(c => U.boDau(c).charAt(0) || ' ').join('');
    const mark = new Array(chars.length).fill(false);
    tk.forEach(t => {
      let i = norm.indexOf(t);
      while (i !== -1) { for (let j = i; j < i + t.length; j++) mark[j] = true; i = norm.indexOf(t, i + 1); }
    });
    let out = '', mo = false;
    chars.forEach((c, i) => {
      if (mark[i] && !mo) { out += '<mark>'; mo = true; }
      if (!mark[i] && mo) { out += '</mark>'; mo = false; }
      out += esc(c);
    });
    return out + (mo ? '</mark>' : '');
  }

  /* ---------- Kết quả ---------- */
  function veKetQua() {
    const ds = locBai();
    const soTrang = Math.max(1, Math.ceil(ds.length / MOI_TRANG));
    if (S.trang > soTrang) S.trang = soTrang;
    $('#kq-n').textContent = ds.length;

    const trang = ds.slice((S.trang - 1) * MOI_TRANG, S.trang * MOI_TRANG);
    $('#results').innerHTML = trang.length ? trang.map(b =>
      '<article class="result-row">' +
      '<div class="media">' + U.anhBai(b) + '</div>' +
      '<div><h3><a href="bai-viet.html?id=' + b.id + '">' + toSang(b.tieuDe) + '</a></h3>' + U.srcHTML(b) + '</div>' +
      '<div class="row-side"><span class="pill">' + esc(b.nhan) + '</span>' + U.saveBtn(b.id) + '</div>' +
      '</article>'
    ).join('') :
      '<div class="empty">' + icon('search', 40) + '<p><b>Không tìm thấy tin phù hợp.</b></p><p style="margin:6px 0 14px">Thử bỏ bớt bộ lọc hoặc đổi từ khoá.</p>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="xoa-het">' + icon('reset', 16) + 'Xoá bộ lọc</button></div>';

    /* Phân trang */
    const pg = $('#pager');
    if (soTrang <= 1) { pg.innerHTML = ''; pg.style.display = 'none'; }
    else {
      pg.style.display = '';
      const nums = [];
      for (let i = 1; i <= soTrang; i++) {
        if (i === 1 || i === soTrang || Math.abs(i - S.trang) <= 1 || (S.trang <= 3 && i <= 3)) nums.push(i);
        else if (nums[nums.length - 1] !== '…') nums.push('…');
      }
      pg.innerHTML = '<button type="button" data-pg="' + (S.trang - 1) + '"' + (S.trang === 1 ? ' disabled' : '') + ' aria-label="Trang trước">' + icon('chevronLeft', 16) + '</button>' +
        nums.map(n => n === '…' ? '<button type="button" disabled>…</button>' :
          '<button type="button" data-pg="' + n + '"' + (n === S.trang ? ' class="cur" aria-current="page"' : '') + '>' + n + '</button>').join('') +
        '<button type="button" data-pg="' + (S.trang + 1) + '"' + (S.trang === soTrang ? ' disabled' : '') + ' aria-label="Trang sau">' + icon('chevronRight', 16) + '</button>';
    }

    /* Bộ lọc đang bật */
    const af = [];
    if (S.q) af.push(['q', '', '“' + S.q + '”']);
    S.vung.forEach(v => af.push(['vung', v, D.vung[v]]));
    S.chuDe.forEach(c => af.push(['chuDe', c, D.chuDe[c].ten]));
    S.the.forEach(t => af.push(['the', t, '#' + t]));
    if (S.thoiGian !== 'all') af.push(['thoiGian', '', S.thoiGian === '24' ? '24 giờ qua' : '3 ngày qua']);
    S.nguon.forEach(n => af.push(['nguon', n, D.nguon[n].ten]));
    if (S.chiLuu) af.push(['chiLuu', '', 'Đã lưu']);
    $('#active-filters').innerHTML = af.map(([k, v, t]) =>
      '<span class="pill lg">' + esc(t) + '<button type="button" data-bo="' + k + '" data-v="' + esc(v) + '" aria-label="Bỏ lọc ' + esc(t) + '">' + icon('x', 14) + '</button></span>'
    ).join('') + (af.length > 1 ? '<button type="button" class="link-more" data-act="xoa-het">Xoá tất cả</button>' : '');
    $('#active-filters').style.paddingBottom = af.length ? '6px' : '0';

    $('#q-clear').classList.toggle('show', !!S.q);
    capNhatURL();
  }

  function capNhatURL() {
    const p = new URLSearchParams();
    if (S.q) p.set('q', S.q);
    if (S.vung.size) p.set('vung', Array.from(S.vung).join(','));
    if (S.chuDe.size) p.set('chu-de', Array.from(S.chuDe).join(','));
    if (S.chiLuu) p.set('luu', '1');
    const s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) { /* bỏ qua */ }
  }

  function xoaHet() {
    S.q = ''; input.value = '';
    S.vung.clear(); S.chuDe.clear(); S.the.clear(); S.nguon.clear();
    S.thoiGian = 'all'; S.chiLuu = false; S.trang = 1;
    veTatCa();
  }
  function veTatCa() { veThanhLoc(); veKetQua(); }

  /* ---------- Sự kiện ---------- */
  let hen;
  input.addEventListener('input', () => {
    clearTimeout(hen);
    hen = setTimeout(() => { S.q = input.value.trim(); S.trang = 1; veKetQua(); }, 140);
  });
  $('#q-clear').addEventListener('click', () => { input.value = ''; S.q = ''; S.trang = 1; veKetQua(); input.focus(); });
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; S.trang = 1; veKetQua(); });

  document.addEventListener('click', e => {
    const t = e.target;
    const vung = t.closest('[data-vung]');
    if (vung) { const k = vung.dataset.vung; S.vung.has(k) ? S.vung.delete(k) : S.vung.add(k); S.trang = 1; return veTatCa(); }
    const tg = t.closest('[data-tg]');
    if (tg) { S.thoiGian = tg.dataset.tg; S.trang = 1; return veTatCa(); }
    if (t.closest('#btn-panel')) { S.moPanel = !S.moPanel; return veThanhLoc(); }
    if (t.closest('#xoa-loc') || t.closest('[data-act="xoa-het"]')) return xoaHet();
    const pg = t.closest('[data-pg]');
    if (pg && !pg.disabled) { S.trang = +pg.dataset.pg; veKetQua(); $('#t-kq').scrollIntoView({ block: 'nearest' }); return; }
    const bo = t.closest('[data-bo]');
    if (bo) {
      const k = bo.dataset.bo, v = bo.dataset.v;
      if (k === 'q') { S.q = ''; input.value = ''; }
      else if (k === 'thoiGian') S.thoiGian = 'all';
      else if (k === 'chiLuu') S.chiLuu = false;
      else S[k].delete(v);
      S.trang = 1; return veTatCa();
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.chude) { t.checked ? S.chuDe.add(t.dataset.chude) : S.chuDe.delete(t.dataset.chude); }
    else if (t.dataset.the) { t.checked ? S.the.add(t.dataset.the) : S.the.delete(t.dataset.the); }
    else if (t.dataset.nguon) { t.checked ? S.nguon.add(t.dataset.nguon) : S.nguon.delete(t.dataset.nguon); }
    else if (t.id === 'chi-luu') { S.chiLuu = t.checked; }
    else return;
    S.trang = 1;
    /* giữ popover đang mở khi vẽ lại */
    const moId = (document.querySelector('.popover.open') || {}).id;
    veTatCa();
    if (moId) { const p = document.getElementById(moId); if (p) p.classList.add('open'); }
  });

  document.addEventListener('tno:luu', () => { if (S.chiLuu) veKetQua(); });

  veTatCa();
  if (location.hash === '#tim') setTimeout(() => input.focus(), 50);
})();
