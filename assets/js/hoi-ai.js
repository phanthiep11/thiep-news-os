/* Trang HỎI AI — trợ lý tra cứu: hiểu ý định câu hỏi, trả lời từ kho tin Tổng Biên Tập đã đăng, có dẫn nguồn */
(function () {
  const U = window.TNOUI, D = U.D, icon = U.icon, esc = U.esc, $ = U.$, $$ = U.$$;

  /* ================= BỘ MÁY TRẢ LỜI ================= */
  const TU_KHOA_CO_HOI = {
    o1: ['video'],
    o2: ['gia su', 'tutor'],
    o3: ['viet trung', 'viet – trung', 'thuong mai viet', 'nhap hang', 'nhap khau', 'xuong'],
    o4: ['chatbot', 'cham soc khach'],
    o5: ['khoa hoc ai', 'khoa ngan', 'ky nang ai', 'dao tao', 'nguoi di lam'],
    o6: ['ton kho', 'du bao']
  };
  const TU_DUNG = new Set(('va voi cua cho la co khong nao gi the thi ma nhu nhung cac mot nay do dang duoc de tu ve trong tren duoi ' +
    'toi ban minh hay hoi giup xem can biet muon nen lam sao bao nhieu ra vao rat qua nua roi chua tin moi hom').split(' '));
  /* Viết thường chữ cái đầu, giữ nguyên tên riêng phía sau ("Thương mại Việt – Trung" → "thương mại Việt – Trung") */
  const thuong = s => s.charAt(0).toLowerCase() + s.slice(1);

  const coHoiKhop = n => D.coHoi.filter(o => (TU_KHOA_CO_HOI[o.id] || []).some(k => n.includes(k)));
  const linkBai = b => '<a href="bai-viet.html?id=' + b.id + '">' + esc(b.tieuDe) + '</a>';
  const nguonNgan = b => esc(U.nguon(b.nguon).ten) + ' · ' + U.truoc(b.gio);
  const rutGon = (s, n) => s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  const ckList = items => '<ul class="ai-check">' + items.map(([dau, than], i) =>
    '<li><span class="tick">' + icon('check', 13) + '</span><span><b>' + (i + 1) + '. ' + esc(dau) + ':</b> ' + esc(than) + '</span></li>').join('') + '</ul>';

  function timBai(n, gioiHan) {
    const tk = n.split(/[^a-z0-9]+/).filter(t => t.length >= 2 && !TU_DUNG.has(t));
    if (!tk.length) return [];
    return D.bai.map(b => {
      const tieuDe = U.boDau(b.tieuDe);
      const than = U.boDau([b.tomTat, b.the.join(' '), D.vung[b.vung], b.chuDe.map(c => D.chuDe[c].ten).join(' ')].join(' '));
      let diem = 0, khop = 0;
      tk.forEach(t => {
        if (tieuDe.includes(t)) { diem += 2; khop++; } else if (than.includes(t)) { diem += 1; khop++; }
      });
      return { b, diem, khop };
    })
      /* phải khớp phần lớn từ khoá — tránh "giá vàng" khớp nhầm "gia sư" chỉ vì chữ "gia" */
      .filter(x => x.khop >= Math.ceil(tk.length * 0.6) && x.diem >= Math.min(2, tk.length))
      .sort((a, b) => b.diem - a.diem || a.b.gio - b.b.gio)
      .slice(0, gioiHan || 3).map(x => x.b);
  }

  function traLoi(cauHoi, ctx) {
    const n = U.boDau(cauHoi);
    const co = (...ws) => ws.some(w => n.includes(w));
    const oc = coHoiKhop(n);

    /* 1. Hỏi về bài đang đọc */
    if (ctx && co('bai nay', 'bai viet nay', 'tin nay')) {
      const o = ctx.coHoi ? U.coHoiTheoId(ctx.coHoi) : null;
      return {
        html: '<p><b>Tóm tắt:</b> ' + esc(ctx.bc || ctx.tomTat) + '</p>' +
          '<p><b>Dữ kiện chính</b></p><ul class="ai-list">' + (ctx.dk || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
          (o ? '<p><b>Nên làm gì tiếp theo</b> (theo cơ hội <a href="co-hoi.html#' + o.id + '">' + esc(o.ten) + '</a>):</p>' + ckList(o.buoc.slice(0, 3))
            : '<p><b>Nhận định:</b> ' + esc((ctx.nd || [])[0] || '') + '</p>'),
        nguon: [ctx.id].concat(ctx.lq || [])
      };
    }

    /* 2. So sánh */
    if (co('so sanh', 'khac nhau', 'nen chon')) {
      let hai = oc.slice(0, 2);
      if (hai.length < 2) hai = hai.concat(D.coHoi.filter(o => !hai.includes(o)).slice(0, 2 - hai.length));
      const hang = [['Trạng thái', o => esc(o.trangThai)], ['Bằng chứng', o => esc(o.bangChung)], ['Hành động thử', o => esc(o.hanhDong)], ['Tin liên quan', o => o.bai.length + ' tin']];
      const uuTien = hai.slice().sort((a, b) => ['Đang lên', 'Có tiềm năng', 'Theo dõi'].indexOf(a.trangThai) - ['Đang lên', 'Có tiềm năng', 'Theo dõi'].indexOf(b.trangThai))[0];
      return {
        html: '<p>So sánh nhanh <b>' + esc(hai[0].ten) + '</b> và <b>' + esc(hai[1].ten) + '</b>:</p>' +
          '<table class="ai-table"><thead><tr><th></th><th>' + esc(hai[0].ten) + '</th><th>' + esc(hai[1].ten) + '</th></tr></thead><tbody>' +
          hang.map(([ten, f]) => '<tr><th>' + ten + '</th><td>' + f(hai[0]) + '</td><td>' + f(hai[1]) + '</td></tr>').join('') + '</tbody></table>' +
          '<p><b>Gợi ý:</b> nếu cần kết quả sớm với chi phí thấp, ưu tiên thử <a href="co-hoi.html#' + uuTien.id + '">' + esc(uuTien.ten) + '</a> trước; cơ hội còn lại để theo dõi thêm.</p>',
        nguon: hai[0].bai.slice(0, 2).concat(hai[1].bai.slice(0, 2))
      };
    }

    /* 3. Có nên…? */
    if (oc.length && co('co nen', 'nen dung', 'co tot', 'loi ich', 'luu y')) {
      const o = oc[0];
      const tin = o.bai.map(U.baiTheoId).filter(Boolean);
      return {
        html: '<p>Theo các tin trong kho về <b>' + esc(o.ten) + '</b>:</p><ul class="ai-list">' +
          tin.slice(0, 3).map(b => '<li>' + esc((b.nd || [b.tomTat])[0]) + ' <span class="muted">(' + nguonNgan(b) + ')</span></li>').join('') + '</ul>' +
          '<p><b>Nếu muốn thử, bắt đầu nhỏ:</b></p>' + ckList(o.buoc.slice(0, 2)),
        nguon: o.bai.slice(0, 3)
      };
    }

    /* 4. Bắt đầu từ đâu / làm thế nào */
    if (oc.length && co('bat dau', 'tu dau', 'lam sao', 'the nao', 'cach ', 'thu ', 'quy trinh', 'cac buoc')) {
      const o = oc[0];
      return {
        html: '<p>Bạn có thể bắt đầu thử <b>' + esc(thuong(o.ten)) + '</b> theo checklist ngắn sau:</p>' + ckList(o.buoc) +
          '<p class="muted">Mẹo: ' + esc(o.hanhDong) + '</p>',
        nguon: o.bai.slice(0, 3)
      };
    }

    /* 5. Cơ hội nên thử */
    if (co('co hoi', 'nen lam', 'dang thu', 'hanh dong', 'y tuong kinh doanh')) {
      const thuTu = ['Đang lên', 'Có tiềm năng', 'Theo dõi'];
      const ds = D.coHoi.slice().sort((a, b) => thuTu.indexOf(a.trangThai) - thuTu.indexOf(b.trangThai)).slice(0, 4);
      return {
        html: '<p>Các cơ hội đáng thử, xếp theo mức độ “nóng”:</p><ul class="ai-list">' +
          ds.map(o => '<li><a href="co-hoi.html#' + o.id + '">' + esc(o.ten) + '</a> — <i>' + esc(o.trangThai) + '</i>. ' + esc(o.hanhDong) + '</li>').join('') + '</ul>' +
          '<p>Nếu chỉ chọn một việc cho tuần này: <b>' + esc(ds[0].hanhDong) + '</b></p>',
        nguon: ds.map(o => o.bai[0])
      };
    }

    /* 6. Tóm tắt tin hôm nay */
    if (co('tom tat', 'noi bat', 'hom nay', 'diem tin', 'ban tin', 'co gi moi')) {
      const ds = D.bai.slice().sort((a, b) => a.gio - b.gio).slice(0, 5);
      return {
        html: '<p>5 tin nổi bật gần nhất:</p><ol class="ai-list">' +
          ds.map(b => '<li>' + linkBai(b) + ' <span class="muted">(' + nguonNgan(b) + ')</span><br>' + esc(b.tomTat) + '</li>').join('') + '</ol>' +
          '<p><b>Điểm chung:</b> AI đang đi vào khâu bán hàng, học tập và thương mại — phần lớn ở dạng công cụ rẻ, dễ thử cho doanh nghiệp nhỏ.</p>',
        nguon: ds.map(b => b.id)
      };
    }

    /* 7. Tìm tin theo từ khoá */
    const kq = timBai(n, 3);
    if (kq.length) {
      return {
        html: '<p>Tôi tìm thấy <b>' + kq.length + ' tin</b> liên quan trong kho:</p><ul class="ai-list">' +
          kq.map(b => '<li>' + linkBai(b) + ' <span class="muted">(' + nguonNgan(b) + ')</span><br>' + esc((b.dk || [b.tomTat])[0]) + '</li>').join('') + '</ul>' +
          (kq[0].nd ? '<p><b>Nhận định:</b> ' + esc(kq[0].nd[0]) + '</p>' : '') +
          (oc.length ? '<p>Cơ hội liên quan: <a href="co-hoi.html#' + oc[0].id + '">' + esc(oc[0].ten) + '</a>.</p>' : ''),
        nguon: kq.map(b => b.id)
      };
    }

    /* 8. Không có dữ liệu */
    return {
      html: '<p>Kho tin 7 ngày gần nhất <b>chưa có dữ liệu</b> về “' + esc(cauHoi) + '”, nên tôi không đoán bừa.</p>' +
        '<p>Bạn thử hỏi theo các chủ đề đang có: <i>video AI, gia sư AI, nhập khẩu từ Trung Quốc, chatbot chăm sóc khách, tồn kho</i> — hoặc chọn một câu bên dưới.</p>',
      nguon: []
    };
  }

  /* ================= GIAO DIỆN CHAT ================= */
  const chat = $('#chat');
  const input = $('#ask');
  let lichSu = U.store.get('chat', null);
  const MAC_DINH = (D.bai.find(b => b.loai === 'tong-hop') || D.bai[0] || {}).id;
  let ctxId = U.param('bai') || (lichSu && lichSu.length ? lichSu[lichSu.length - 1].bai : null) || MAC_DINH;
  if (!U.baiTheoId(ctxId)) ctxId = MAC_DINH;

  function msgUser(q) {
    return '<div class="msg user"><div class="bubble">' + esc(q) + '</div><span class="who">' + icon('user', 18) + '</span></div>';
  }
  function msgAI(kq, idx) {
    const nguon = Array.from(new Set(kq.nguon)).map(U.baiTheoId).filter(Boolean).slice(0, 4);
    return '<div class="msg ai" data-idx="' + idx + '"><span class="who">' + icon('sparkles', 18) + '</span><div class="bubble">' +
      '<div class="ai-body">' + kq.html + '</div>' +
      (nguon.length ? '<div class="ai-src">Nguồn:' + nguon.map(b => '<a href="bai-viet.html?id=' + b.id + '">' + esc(U.nguon(b.nguon).ten) + ' · ' + esc(rutGon(b.tieuDeNgan || b.tieuDe, 42)) + '</a>').join('') + '</div>' : '') +
      '<div class="ai-actions">' +
      '<button type="button" data-fb="up" title="Hữu ích">' + icon('thumbsUp', 17) + '</button>' +
      '<button type="button" data-fb="down" title="Chưa ổn">' + icon('thumbsDown', 17) + '</button>' +
      '<button type="button" data-fb="copy" title="Sao chép">' + icon('copy', 17) + '</button>' +
      '<button type="button" data-fb="share" title="Chia sẻ">' + icon('forward', 17) + '</button>' +
      '</div></div></div>';
  }

  function veChat() {
    chat.innerHTML = lichSu.map((m, i) => msgUser(m.q) + msgAI(traLoi(m.q, U.baiTheoId(m.bai)), i)).join('');
    chat.scrollTop = chat.scrollHeight;
  }

  function hoi(q) {
    q = (q || '').trim();
    if (!q) return;
    veView('chat');
    const ctx = U.baiTheoId(ctxId);
    const m = { q, t: Date.now(), bai: ctxId };
    lichSu.push(m);
    U.store.set('chat', lichSu.slice(-60));
    chat.insertAdjacentHTML('beforeend', msgUser(q) + '<div class="msg ai" id="typing"><span class="who">' + icon('sparkles', 18) + '</span><div class="bubble"><span class="typing"><span></span><span></span><span></span></span></div></div>');
    chat.scrollTop = chat.scrollHeight;
    input.value = '';
    setTimeout(() => {
      const t = $('#typing'); if (t) t.remove();
      chat.insertAdjacentHTML('beforeend', msgAI(traLoi(q, ctx), lichSu.length - 1));
      chat.scrollTop = chat.scrollHeight;
      veLichSu();
    }, 550 + Math.random() * 450);
  }

  function veDangDoc() {
    const b = U.baiTheoId(ctxId) || D.bai[0];
    $('#reading').innerHTML =
      '<h3>' + icon('book', 22) + 'Bài đang đọc</h3>' +
      '<div class="hl">' + esc(b.tieuDe) + '</div>' +
      '<p>' + esc(b.bc || b.tomTat) + '</p>' +
      '<div style="display:grid;gap:8px">' +
      '<a class="btn btn-ghost" href="bai-viet.html?id=' + b.id + '">' + icon('external', 17) + 'Đọc bài đầy đủ</a>' +
      '<button type="button" class="btn btn-ghost" data-hoi="Tóm tắt bài này và gợi ý việc nên làm">' + icon('sparkles', 17) + 'Hỏi về bài này</button></div>';
  }

  $('#quick').innerHTML = D.cauHoiGoiY.slice(0, 4).map(c => '<button type="button" data-hoi="' + esc(c.q) + '">' + esc(c.q) + '</button>').join('');

  /* ================= CÁC MỤC KHÁC ================= */
  const VIEWS = {
    chat: ['Hỏi AI', 'Đặt câu hỏi về đề tài, dữ liệu, cách làm nội dung hay quy trình xuất bản.'],
    'goi-y': ['Gợi ý câu hỏi', 'Chọn một câu để hỏi ngay — trợ lý sẽ trả lời kèm nguồn.'],
    'lich-su': ['Lịch sử hỏi đáp', 'Các câu bạn đã hỏi, lưu trên trình duyệt này.'],
    kho: ['Kho kiến thức', 'Toàn bộ tin và cơ hội mà trợ lý dùng để trả lời.']
  };
  function veView(v) {
    if (!VIEWS[v]) v = 'chat';
    $$('.side-nav button').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
    $('#v-title').textContent = VIEWS[v][0];
    $('#v-sub').textContent = VIEWS[v][1];
    if (v === 'chat') setTimeout(() => { chat.scrollTop = chat.scrollHeight; }, 0);
  }

  $('#q-grid').innerHTML = D.cauHoiGoiY.map(c =>
    '<button type="button" class="q-card" data-hoi="' + esc(c.q) + '"><small>' + esc(c.nhom) + '</small><b>' + esc(c.q) + '</b></button>').join('');

  function veLichSu() {
    $('#hist-n').textContent = lichSu.length + ' câu hỏi';
    $('#hist').innerHTML = lichSu.length ? lichSu.slice().reverse().map(m => {
      const d = new Date(m.t);
      const tg = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' · ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
      const b = U.baiTheoId(m.bai);
      return '<button type="button" class="hist-item" data-hoi="' + esc(m.q) + '"><span class="ic-wrap">' + icon('message', 17) + '</span>' +
        '<span><b>' + esc(m.q) + '</b><small>' + tg + (b ? ' · khi đọc: ' + esc(b.tieuDeNgan || b.tieuDe) : '') + '</small></span>' + icon('arrowRight', 17) + '</button>';
    }).join('') : '<div class="empty">' + icon('clock', 40) + '<p>Chưa có câu hỏi nào.</p></div>';
  }

  function veKho() {
    const q = U.boDau($('#kb-q').value.trim());
    const ds = D.bai.filter(b => !q || U.boDau(b.tieuDe + ' ' + b.the.join(' ') + ' ' + b.tomTat).includes(q));
    $('#kb-n').textContent = ds.length + ' tin · ' + D.coHoi.length + ' cơ hội';
    $('#kb').innerHTML = ds.length ? ds.map(b =>
      '<div class="kb-row"><span class="media">' + U.anhBai(b) + '</span>' +
      '<span><b>' + esc(b.tieuDe) + '</b><span class="muted" style="font-size:13px">' + nguonNgan(b) + ' · ' + esc(b.nhan) + '</span></span>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-ctx="' + b.id + '">' + icon('sparkles', 15) + 'Hỏi về tin này</button></div>'
    ).join('') : '<div class="empty">Không có tin khớp từ khoá.</div>';
  }

  /* ================= SỰ KIỆN ================= */
  $('#composer').addEventListener('submit', e => { e.preventDefault(); hoi(input.value); });
  $('#attach').addEventListener('click', () => U.toast('Đính kèm tệp sẽ mở khi kết nối AI thật', 'paperclip'));
  $('#hist-clear').addEventListener('click', () => {
    if (!lichSu.length || !confirm('Xoá toàn bộ lịch sử hỏi đáp trên trình duyệt này?')) return;
    lichSu = []; U.store.set('chat', lichSu); veChat(); veLichSu(); U.toast('Đã xoá lịch sử');
  });
  $('#kb-q').addEventListener('input', veKho);

  document.addEventListener('click', async e => {
    const v = e.target.closest('[data-view]');
    if (v) { veView(v.dataset.view); try { history.replaceState(null, '', '#' + v.dataset.view); } catch (err) { /* bỏ qua */ } return; }
    const h = e.target.closest('[data-hoi]');
    if (h) { hoi(h.dataset.hoi); return; }
    const c = e.target.closest('[data-ctx]');
    if (c) { ctxId = c.dataset.ctx; veDangDoc(); hoi('Tóm tắt bài này và gợi ý việc nên làm'); return; }
    const fb = e.target.closest('[data-fb]');
    if (fb) {
      const msg = fb.closest('.msg');
      const loai = fb.dataset.fb;
      if (loai === 'up' || loai === 'down') {
        $$('[data-fb="up"],[data-fb="down"]', msg).forEach(x => x.classList.toggle('on', x === fb && !fb.classList.contains('on')));
        U.toast(loai === 'up' ? 'Cảm ơn — đã ghi nhận câu trả lời hữu ích' : 'Đã ghi nhận — câu trả lời sẽ được cải thiện', 'message');
      } else {
        const text = $('.ai-body', msg).innerText;
        try {
          if (loai === 'share' && navigator.share) { await navigator.share({ title: 'Thiệp News OS — Hỏi AI', text }); return; }
          await navigator.clipboard.writeText(text);
          U.toast('Đã sao chép câu trả lời', 'copy');
        } catch (err) { if (!err || err.name !== 'AbortError') U.toast('Trình duyệt chặn sao chép — hãy bôi đen để copy', 'info'); }
      }
    }
  });

  /* ================= KHỞI ĐỘNG ================= */
  if (!lichSu) { lichSu = []; U.store.set('chat', lichSu); }
  veChat(); veDangDoc(); veLichSu(); veKho();
  const hash = location.hash.slice(1);
  if (VIEWS[hash]) veView(hash);
  const hoiNgay = U.param('hoi');
  if (hoiNgay) {
    try { history.replaceState(null, '', location.pathname + (U.param('bai') ? '?bai=' + U.param('bai') : '')); } catch (err) { /* bỏ qua */ }
    setTimeout(() => hoi(hoiNgay), 250);
  }
})();
