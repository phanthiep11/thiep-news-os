# Thiệp News OS

Website tổng hợp **tin nổi bật, phân tích ngắn và cơ hội đáng chú ý** cho doanh nghiệp Việt — dựng theo bộ giao diện Thiệp News OS (6 màn hình).

> **Tin thật, cập nhật 3 lần/ngày (07h · 14h · 21h)** bởi agent **Tổng Biên Tập** — xem `projects/tong-bien-tap/README.md`. Tổng Biên Tập đọc bản tin của hai agent *Bản tin tài chính* và *Bản tin AI Trung Quốc*, viết lại thành bài phân tích rồi sinh `assets/js/data.js`. Dữ liệu mẫu cũ được giữ ở `projects/tong-bien-tap/_data-mau-goc.js`.

🌐 **Trên mạng:** https://phanthiep11.github.io/thiep-news-os/ (GitHub Pages, repo `phanthiep11/thiep-news-os`, cập nhật tự động sau mỗi lần Tổng Biên Tập xuất bản).

## Các trang

| Trang | File | Làm được gì |
|---|---|---|
| **Hôm nay** | `index.html` | Bản tổng hợp 5 câu hỏi của phiên mới nhất + các bài nổi bật, cơ hội mới, nhịp tin 24 giờ, 6 chuyên mục |
| **Khám phá** | `kham-pha.html` | Tìm kiếm **gõ không dấu vẫn ra** (có tô sáng), lọc theo vùng (Việt Nam / Trung Quốc / Quốc tế), chủ đề + thẻ con, thời gian, nguồn, tin đã lưu; sắp xếp; phân trang |
| **Chi tiết & phân tích** | `bai-viet.html?id=<id>` | Theo loại bài: 6 câu hỏi + chuỗi tác động · báo cáo nghiên cứu có điểm cơ hội · tổng hợp 5 câu hỏi; liên hệ chéo, link bài gốc, chỉ số, góc nhìn Tổng Biên Tập |
| **Cơ hội & xu hướng** | `co-hoi.html` | Thẻ cơ hội (bằng chứng + hành động thử), tab Đã lưu, xu hướng nổi bật, checklist gợi ý |
| **Hỏi AI** | `hoi-ai.html` | Trợ lý tra cứu trên kho tin 7 ngày: tóm tắt tin, so sánh cơ hội, checklist "bắt đầu từ đâu", tìm tin — **luôn dẫn nguồn**, không có dữ liệu thì nói thẳng. Có gợi ý câu hỏi, lịch sử, kho kiến thức |
| **Bàn biên tập** | `ban-bien-tap.html` | Các bài Tổng Biên Tập đã xuất bản (3 phiên gần nhất), 3 trạng thái (Bản nháp → Chờ duyệt → Đã xuất bản), duyệt từng bài hoặc hàng loạt, tạo/sửa bài (lấy ý từ một tin), thống kê, phân công nhóm |

Tin đã lưu, lịch sử hỏi đáp và bản nháp được lưu **trên trình duyệt của người xem** (localStorage). Menu tài khoản (avatar **TD**) có nút *Xoá dữ liệu trên trình duyệt*.

Giao diện đáp ứng: trên điện thoại, menu chính chuyển thành thanh điều hướng dưới đáy màn hình.

## Chạy trên máy

Không cần cài gì — site tĩnh thuần HTML/CSS/JS.

```bash
python3 -m http.server 4620
```

Rồi mở http://127.0.0.1:4620. (Mở thẳng file `index.html` cũng chạy được.)

## Cấu trúc

```
index.html, kham-pha.html, bai-viet.html, co-hoi.html, hoi-ai.html, ban-bien-tap.html
assets/
  css/style.css        # Toàn bộ giao diện (màu xanh rêu + xanh chanh, Noto Serif + Be Vietnam Pro)
  js/data.js           # ← DỮ LIỆU do xuat_ban.py sinh — không sửa tay
  js/core.js           # Header, thông báo, lưu tin, tiện ích dùng chung
  js/icons.js          # Bộ icon nét mảnh
  js/<trang>.js        # Mỗi trang một file
  img/                 # Ảnh minh họa
```

## Dữ liệu đến từ đâu

`assets/js/data.js` **do script sinh, không sửa tay**:

```
projects/tong-bien-tap/so-bai/<ngày>-<khung>.json   ← Tổng Biên Tập ghi mỗi lần chạy
        │  python3 .claude/skills/tong-bien-tap/scripts/xuat_ban.py   (gộp 7 ngày gần nhất)
        ▼
assets/js/data.js   (window.TNO = { meta, nguon, vung, chuDe, bai, coHoi, xuHuong, goiY, cauHoiGoiY, banThao, thongBao })
```

Mỗi bài có `loai`: `tong-hop` (5 câu hỏi) · `phan-tich` (dữ kiện + 6 câu hỏi + chuỗi tác động) · `nghien-cuu` (báo cáo 01–06 + 4 thanh điểm). Khuôn đầy đủ: `.claude/skills/tong-bien-tap/references/khuon-bai.md`. Trang `bai-viet.js` vẽ đúng khuôn theo `loai`; trang Hôm nay lấy bài tổng hợp mới nhất làm tin chính.

---
© Phan Duy Thiệp · Thiệp News OS
