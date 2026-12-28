# CREDITS.md — Nguồn gốc Thư viện, Công cụ & Tài nguyên

## 1. Engine & Thư viện mã nguồn mở
- **Phaser 3** (`MIT License`) — Game engine HTML5 2D cho map và trận đấu.
- **Vite** (`MIT License`) — Công cụ đóng gói & dev server.
- **Howler.js** (`MIT License`) — Quản lý phát nhạc nền & âm lượng.

## 2. Bộ kỹ năng & Quy trình phát triển (thư mục `tools/`, không đóng gói vào `dist/`)
- **`nb3-pixel-craft-main`** (`nb3-pixel-character-craft`, `nb3-pixel-prop-craft`, `nb3-pixel-scene-craft`, `nb3-pixel-paperdoll-craft`) — Quy trình chuẩn hóa sprite pixel & cắt sheet trên nền `#FF00FF`.
- **`patch-gg/pixelfx`** — Xem giấy phép kèm theo trong `game/public/vfx/LICENSE` & `game/public/vfx/NOTICE.md`.
- **`taste-skill`** — Hướng dẫn thẩm mỹ UI/UX, độ tương phản và bố cục.
- **`superpowers-main` (`systematic-debugging`)** — Quy trình tìm nguyên nhân gốc trước khi sửa lỗi.

## 3. Đồ họa & Âm thanh
- **Hiệu ứng âm thanh (SFX) & Nhạc nền dự phòng:** Tổng hợp bằng Web Audio API trong `game/src/audio.js` (không vướng bản quyền bên thứ ba).
- **Giọng đọc tiếng Anh:** Trình duyệt Web Speech API (`en-US`).
- **Tài nguyên đồ họa:** Ảnh gốc của dự án `game/public/assets/` và bộ Pilot Làng Trúc `pixel_lang_truc/` (xem thêm `CAN_VE.md` & `PHONG_CACH.md`).
- **Phông chữ:** `"Noto Serif"`, `Georgia`, `"Segoe UI"`, `serif`/`sans-serif` hệ thống (hỗ trợ đầy đủ dấu tiếng Việt).
