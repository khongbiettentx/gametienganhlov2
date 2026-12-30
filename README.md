# ⚔️ Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ

Game **RPG Tu Tiên 2D** (Phaser 3 + Vite + Howler) kết hợp học **Tiếng Anh 4 kỹ năng** *(Listening · Speaking · Reading · Writing)* từ **A1 đến B2** qua **7 thế giới liền mạch**.

---

## ✨ Tính năng nổi bật
- **7 Thế giới Scenic V3 (`5800×864`, walkmask đa giác chính xác):** `Làng Khởi Đầu` → `Sơn Môn` → `Trúc Lâm` → `Hồ Nguyệt` → `Tuyết Sơn` → `Ma Vực` → `Thần Giới`.
- **Thế giới sống:** **24 NPC hoạt ảnh V3** (100% có hội thoại song ngữ & lời chào tự động), động vật hoang dã, thuyền/lửa trại/cổng dịch chuyển ngay cạnh khu vực Boss cuối.
- **Chiến đấu theo lượt & Combo tiếng Anh:** **5 anh hùng** (kỹ năng 2/3/5 Linh Khí + Tuyệt Kỹ), **8/8 sàn đấu HD `1280×720`**, **Khiên Cổ Ngữ CEFR**, **chuỗi đúng ×1.0 → ×1.4 sát thương**, Hit-stop & Camera Zoom Tuyệt Kỹ.
- **Học Viện Cổ Ngữ (120 bài tập):** 4 kỹ năng × 3 cấp độ × 10 bài riêng biệt, **Mic thu âm chấm từng từ** (kèm fallback trắc nghiệm), **nghe chậm `0.7x`**, **Leitner 5 hộp**, và **Bảng CEFR & Từ hay sai**.
- **Âm thanh & Cutscene điện ảnh:** Nhạc nền BGM (Howler) + **7 lớp Ambient Web Audio riêng** từng vùng, **11 video Cutscene Veo 3.1 Lite** (4 Intro/Ending + 7 mở đầu vùng đất) kèm nút bật/tắt tiếng & fallback mượt.
- **UX & Nền tảng:** La bàn nhiệm vụ linh khí, Hướng dẫn Tân thủ 4 bước, 10 Thành tựu & Danh hiệu Tu Tiên, Điều khiển cảm ứng Mobile tự hiện khi chạm, **PWA** (cài như ứng dụng) & **Vite Code-Splitting**.

---

## ⌨️ Phím tắt nhanh
| Phím | Chức năng |
| --- | --- |
| `WASD` / `↑↓←→` | Di chuyển trên bản đồ |
| `Shift` | Chạy nhanh |
| `F` | Bật/tắt Ngự Kiếm bay lướt |
| `E` / `Space` / Click | Tương tác NPC, Cổng, Vật phẩm |
| `M` | Bản đồ 7 Thế giới (dịch chuyển nhanh) |
| `I` | Hành trang & Đội hình |
| `K` | Cây Kỹ Năng |
| `C` | Lò Rèn & Đài Đan |
| `H` | Mở **Bảng Phím Tắt** |
| `F2` / `F3` | Chỉnh Walkmask / Ẩn hiện FPS HUD |
| `A / B / C / D` | Chọn đáp án trong trận đấu |
| `1 / 2` | Dùng Đan Hồi Máu / Bùa Miễn Ngã |
| `R` | Nghe lại câu tiếng Anh |
| `Esc` | Đóng bảng hiện tại |

---

## 🚀 Chạy & Kiểm thử cục bộ
```bash
cd game
npm install
npm run dev      # http://127.0.0.1:8000/
npm run build    # Xuất bundle tối ưu vào game/dist/
```

Chạy bộ test tự động (Node test runner):
```bash
node --test game/scripts/test_*.mjs
node game/scripts/verify_scenic_maps.mjs
```

---

## ☁️ Hướng dẫn Deploy (1-click)
- **Vercel:** Import repo, cấu hình đã sẵn sàng trong [`vercel.json`](vercel.json) (tự build `game/dist` và cache dài hạn `/assets/*`).
- **Cloudflare Pages:** Build command `npm --prefix game ci && npm --prefix game run build`, Output directory `game/dist`.
- **GitHub Pages:** Đã có sẵn workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) — bật *Settings → Pages → GitHub Actions* là tự động xuất bản khi push lên `main`.
