# PHONG_CACH.md — Chuẩn Mỹ Thuật & Giao Diện (Khóa chuẩn Chương 8 & 9)

> Tài liệu chuẩn duy nhất cho toàn bộ đồ họa và giao diện của **Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ**. Không trộn lẫn phong cách giữa Map đi lại (Pixel Art) và Trận đấu (Anime HD).

---

## 1. Hai phong cách tách bạch tuyệt đối
| Hạng mục | Phong cách bắt buộc | Quy tắc vàng |
|---|---|---|
| **Map đi lại (6 vùng)** | **Pixel Art Top-Down 3/4** | Ô tile `32×32px`, góc nhìn trên xuống 3/4 (mặt trước quay thẳng Nam, **KHÔNG** dùng Isometric 2:1). Phóng `nearest-neighbor` bội số nguyên (`2×`). Alpha chỉ **`0` hoặc `255`**. |
| **Trận đấu & Cutscene** | **Anime HD 2D** | Viền mềm khử sạch viền hồng, nền nhạt/ít tương phản hơn nhân vật, sàn đấu **7 lớp parallax** có mặt đất phối cảnh thật. |
| **Cấm** | Trộn HD lên map pixel | Không dùng 1 ảnh background dính liền cho trận đấu; không nhuộm màu (`setTint`) để giả đổi trang phục. |

---

## 2. Chuẩn Map Pixel (theo `nb3-pixel-craft-main`, phương án `1A-2A-3A`)
- **Tile mặt đất:** `32×32px`, có bo viền bờ nước/đường tự nhiên, không để mép cỏ trơ.
- **Nhân vật & NPC (`nb3-pixel-character-craft`):** `studio_64/topdown4`, ô `64×64`/frame, cao **`55–60px`** khớp 1:1 với `kiem_khach_sheet.png` (`35×55px`).
  - NPC đi lại/tuần tra: 3 hướng `S, E, N` (tự lật `W`), dùng `f2` của `walk` + nhịp thở Living Motion làm dáng đứng.
  - NPC đứng cố định: hướng `S` + nhịp thở nhẹ.
  - Khi hậu kỳ `extract_nb3_strip.py`: đo đúng lưới thực tế (`prop_tool.py grid`), khử sạch ánh tím viền ngoài (`purple_rim_left = 0`).
- **Nhà & Đạo cụ (`nb3-pixel-prop-craft` nhánh painted-sheet + `prop_tool.py`):**
  - Nhà rộng `150–200px` (native `1×`), cửa cao hơn nhân vật (`> 60px`).
  - Đạo cụ `32×32` đến `110×90px`.
  - Ánh sáng chuẩn: từ **trên trái**.
  - Bóng đổ: elip mềm radial độ đục `~30%`.
  - Tách collider sát chân tường/đế để đi ra sau mái/cây bằng Y-sorting (`depth = y`).
- **Quy ước đặt tên (Mục 9.8):** `vùng_loại_tên_hướng_trạngthái.png` (chữ thường, không dấu, không khoảng trắng; vd: `tl_npc_thontruong_s_walk.png`).

---

## 3. Chuẩn Sàn đấu Anime HD (7 lớp Parallax — Mục 9.4)
| Lớp | Nội dung | Parallax | Cử động |
|---|---|---|---|
| 1 | Trời | `0.00` | Không |
| 2 | Mây | `0.05` | Trôi chậm |
| 3 | Núi / kiến trúc xa | `0.10` | Không |
| 4 | Rừng / công trình giữa | `0.30` | Lay nhẹ |
| 5 | Mặt đất phối cảnh thật | `1.00` | Không (cấm dải màu phẳng) |
| 6 | Cỏ / đá gần | `1.00` | Lay nhẹ |
| 7 | Tiền cảnh 2 góc mép | `1.15` | Lay, lá rơi (không che quái) |

- **Tỉ lệ nhân vật trận:** thường `~120px` trên 720p; Boss `170–260px`.
- **Hướng đứng:** Đội ta bên phải nhìn trái (`dir = -1`), Quái bên trái nhìn phải (`dir = +1`).
- **Hiệu ứng `pixelfx`:** Chỉ dùng trong trận khi hòa hợp tranh Anime HD (`hit-spark`, `crit-hit`, khói tan, aura nhẹ).

---

## 4. Bảng màu khóa cứng 6 vùng
| Vùng | Chủ đạo | Phụ | Nhấn | Âm thanh |
|---|---|---|---|---|
| **Sơn Môn** | Xám đá `#5E6472` | Lam cổ `#3B5B7E` | Vàng đồng `#C9A24B` | Đàn tranh, hạc |
| **Trúc Lâm** | Xanh tre `#4F7D4A` | Đất `#A88A5B` | Vàng đèn `#E8B84B` | Sáo trúc, suối |
| **Tàng Kinh Các** | Gỗ nâu `#6B4228` | Đỏ thảm `#9E3B32` | Đèn ấm `#FFD27A` | Đàn tranh chậm, giấy |
| **Tuyết Sơn** | Trắng tuyết `#E8F1F7` | Xanh băng `#6FB7D6` | Lửa trại `#FF8C42` | Gió, chuông đá |
| **Ma Vực** | Đá đen `#2B2024` | Dung nham `#E2521F` | Tím ma `#7A3FA0` | Trống trầm, lửa |
| **Thiên Giới** | Mây `#F4EFE4` | Vàng kim `#D9A441` | Lam tiên `#5B8FD9` | Dàn nhạc nhẹ, chuông |

---

## 5. Chuẩn Giao diện (`taste-skill` — Chương 8)
- Khung chuẩn `1280×720` co giãn giữ tỉ lệ.
- Chữ nội dung `>= 16px`, nhãn phụ `>= 13px`, font đủ dấu tiếng Việt (`Noto Serif` / `Segoe UI`, **không dùng monospace**).
- Nền khung: mực `#1B1E2B` (90% đục), viền vàng đồng `#C9A24B`, chữ `#F6EFD9`.
- Nút bấm: đủ 4 trạng thái (thường, rê, bấm, khóa), vùng bấm tối thiểu **`40×40px`**.
- Phím `Esc` luôn đóng cửa sổ trên cùng.

---

## 6. Kết quả kiểm duyệt bộ Pilot `pixel_lang_truc/` (M2)
- `lang_truc_nha_1.png`: `154×124px`, `30` màu, `alpha=[0,255]`, `0.0%` viền hồng — **ĐẠT**.
- `lang_truc_nha_2.png`: `161×135px`, `30` màu, `alpha=[0,255]`, `0.0%` viền hồng — **ĐẠT**.
- `lang_truc_gieng.png`: `72×82px`, `28` màu, `alpha=[0,255]`, `0.0%` viền hồng — **ĐẠT**.
- `lang_truc_sap_cho.png`: `95×83px`, `28` màu, `alpha=[0,255]`, `0.0%` viền hồng — **ĐẠT**.
- `thon_truong_sheet.png`: `512×256px` (`64×64`/frame, cao `56–58px`), `purple_rim_left = 0`, `alpha=[0,255]` — **ĐẠT `S/E/W`** (thiếu `N` chờ quota/web, ghi trong `CAN_VE.md`).
- `tieu_thuong_sheet.png`: `512×256px` (`64×64`/frame, cao `55–58px`), `purple_rim_left = 0`, `alpha=[0,255]` — **ĐẠT `S/E/W`** (thiếu `N` chờ quota/web, ghi trong `CAN_VE.md`).
- Quyết định **D2 (tỉ lệ NPC):** Khớp `1:1` chiều cao với Kiếm Khách (`55–60px`).
