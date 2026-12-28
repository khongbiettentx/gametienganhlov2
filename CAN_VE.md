# CAN_VE.md — Danh sách Asset & Video chờ tạo qua Google Flow / Gemini / Vids

> Do `https://flow.google.com` chuyển hướng về trang đăng nhập `accounts.google.com` (chặn tự động hóa), toàn bộ prompt đã được chuẩn bị sẵn theo đúng quy tắc **Google Flow mới** để bạn mở trình duyệt đăng nhập 1 lần là tạo ngay.

## Quy tắc bắt buộc khi tạo trong Google Flow
1. Mở `https://labs.google/fx/tools/flow` → tạo **1 project riêng cho mỗi vùng** (`Lang_Truc`, `Tang_Kinh_Cac`, `Tuyet_Son`, `Ma_Vuc`, `Thien_Gioi`, `CG_Video`).
2. **Tắt chế độ `Agent`** và tự chọn model:
   - **`Nano Banana 2.1`** (pool lớn hàng ngày): sheet nhà/đạo cụ, tileset, icon vật phẩm, NPC đứng hướng `S`, ảnh nháp phụ.
   - **`Nano Banana 3`**: CHỈ dùng cho `ref1` + `walk` 2×4 của NPC di chuyển, 5 Boss HD, CG Intro/Ending, sàn đấu Anime HD chính.
3. Tải các ảnh mẫu đã duyệt vào **Ingredients** (`pixel_lang_truc/props/final/nha_truc_1.png`, `pixel_lang_truc/npcs/thon_truong/raw/ref1.png`, `pixel_lang_truc/npcs/tieu_thuong/raw/ref1.png`, `kiem_khach_sheet.png`).
4. **KHÔNG bấm `Remove background` / `Extract` cho sprite pixel!** Vẽ trên nền `#FF00FF`, bấm nút **`Download`** (không chụp màn hình), rồi chạy `tools/nb3-pixel-craft-main` (`prop_tool.py` / `clean_npc_strips.py` / `assemble_sheet.py`).
5. Sàn đấu Anime HD: nếu có **`Image Extract`**, tách cảnh trận HD đã chốt (tối đa 6 layer PNG) + thêm lớp trời/hạt trong Phaser.

---

## Đợt 1 — Sơn Môn & Trúc Lâm (Ưu tiên cao nhất)
| File đích (`public/assets/...`) | Model Flow | Tỉ lệ / Nền | Ghi chú / Prompt ngắn |
|---|---|---|---|
| `npc/thon_truong_walk_N_2x4.png` | `Nano Banana 3` | `4:3`, `#FF00FF` | `Image 1=ref1.png`, `Image 2=ref2_walk_N_2x4.png`. **BACK VIEW ONLY — ZERO eyes/face/beard!** |
| `npc/tieu_thuong_walk_N_2x4.png` | `Nano Banana 3` | `4:3`, `#FF00FF` | `Image 1=ref1.png`, `Image 2=ref2_walk_N_2x4.png`. **BACK VIEW ONLY — twin buns & jade bow, ZERO eyes/face!** |
| `maps/areas/tl_sheet_houses_props.png` | `Nano Banana 2.1` | `16:9`, `#FF00FF` | 2 nhà mới (xưởng làm giấy Mộc, chòi câu cá rêu) + rào tre, biển đèn gỗ, chum vại/bao gạo, xe đẩy tre, luống rau, rương đóng, rương mở. Tham chiếu `@ref_nha_truc_1`. |
| `npc/tl_sheet_npcs_stand_S.png` | `Nano Banana 2.1` | `16:9`, `#FF00FF` | Hàng 7 NPC đứng hướng Nam `studio_64` (`55–59px`): Thợ giấy Mộc, Ông câu cá, Bé Na, Bé Tí, Lính gác, Lữ khách, Thợ rèn Sơn Môn. Tham chiếu `@ref_thon_truong @ref_tieu_thuong`. |
| `maps/tilesets/tl_tileset_v2.png` | `Nano Banana 2.1` | `16:9`, `#FF00FF` | Bộ tile `32×32` có bo viền bờ suối/đường đất tự nhiên, cỏ trúc, đá rêu, cầu gỗ khớp bờ. |
| `battle/tl_stage_hd.png` (+ `Image Extract`) | `Nano Banana 3` | `16:9`, HD | Sàn đấu rừng trúc Anime HD 2D có phối cảnh mặt đất thật, sương mờ, ánh nắng xuyên kẽ lá. Tách tối đa 6 layer bằng `Image Extract`. |

## Đợt 2 — 4 vùng còn lại & Video Cutscene
- **Tàng Kinh Các (`Tang_Kinh_Cac`):** 5 NPC (`Thủ thư An`, `Tiểu đồng`, `Lão chép kinh`, `Học giả Vũ`, `Bà quét sân` — `2.1`), 1 sheet nhà/kệ sách (`2.1`), 1 sàn đấu Anime HD (`NB3` + `Image Extract`).
- **Tuyết Sơn (`Tuyet_Son`):** 5 NPC (`Đội trưởng Sơn`, `Y sĩ Tuyết`, `Thợ săn câm`, `Tiều phu`, `Cô bé chăn yak` — `2.1`), 1 sheet lều/cầu treo/đống lửa (`2.1`), 1 sàn đấu Anime HD (`NB3`).
- **Ma Vực (`Ma_Vuc`):** 5 NPC (`Tướng lưu vong Khải`, `Thầy đồng`, `Lái buôn đen`, `Hồn đứa trẻ`, `Thợ rèn què` — `2.1`), 1 sheet lò đảo nghĩa/nhà cháy (`2.1`), 1 sàn đấu Anime HD (`NB3`).
- **Thiên Giới (`Thien_Gioi`):** 4 NPC mới (`Tiên lại Vân`, `Hạc đồng`, `Người giữ vườn`, `Sử quan` — `2.1`), 1 sheet vườn tiên/thư đài (`2.1`), 1 sàn đấu Anime HD (`NB3`).
- **Icon vật phẩm & 8 icon ô trống:** 2 sheet `16:9` (`Nano Banana 2.1`, `#FF00FF`) tổng cộng 30–40 icon.
- **CG Intro/Ending (`NB3` `16:9` Anime HD):** `cg_intro_study.png` (phòng học đêm sách phát sáng), `cg_intro_votu.png` (Vô Tự xóa chữ 5 vùng), `cg_ending_sotroi.png` (Sổ Trời sáng chữ trở lại trên Thiên Giới).
- **Video Google Flow / Vids (`public/assets/video/`, `.webm`/`.mp4` `< 5MB`):**
  - `intro_c1.webm` (8s): Phòng học đêm hiện đại, sách tiếng Anh phát sáng, chữ bay thành vòng xoáy.
  - `intro_c2.webm` (6s): Luồng linh quang trắng vàng, hạt chữ cổ trôi ngược xuyên không.
  - `intro_c3.webm` (10s): Bóng đen Vô Tự lướt qua 5 vùng đất, bảng hiệu hóa trắng.
  - `ending_sotroi.webm` (15s): Cuốn Sổ Trời sáng chữ trở lại trên Thiên Giới.
  *(Trong lúc chưa có file video, game tự chạy **Animated Storyboard Cutscene** trong `src/ui/cutscenes.js` mượt và đủ 5 cảnh + tương tác `sword`!)*
