# DANH SÁCH ẢNH CẦN VẼ (`CAN_VE.md`)

> Theo quy tắc: **Map đi lại = Pixel art** (alpha chỉ `0` hoặc `255`), **Trận đấu = Tranh anime HD** (giữ viền mềm, khử sạch viền hồng `#FF00FF`). Tạo **từng vật thể / tileset / layer rời**, **KHÔNG vẽ background dính liền**, **KHÔNG ghi đè ảnh cũ**.

## Quy trình chốt phong cách
1. **Đợt 1 — Trúc Lâm (vẽ trước để chốt phong cách):** sau khi duyệt chi phí, vẽ xong sẽ ghép **1 ảnh chụp map Trúc Lâm** và **1 ảnh chụp trận đấu 5 layer Trúc Lâm** gửi bạn duyệt.
2. **Đợt 2 — 5 vùng còn lại + trang bị / icon:** chỉ bắt đầu sau khi bạn duyệt mẫu Trúc Lâm (không cần hỏi thêm).

---

## Bảng tổng hợp số lượng ảnh & chi phí ước tính

> *Đơn giá tham khảo nếu dùng API sinh ảnh ngoài (Nano Banana / Imagen): ~0,03–0,05 USD / ảnh 1K–2K (tùy chất lượng & số lần vẽ lại ~15%). Nếu tự tạo bằng Gem Gemini miễn phí trên tài khoản của bạn thì chi phí API = 0 USD (chỉ tốn lượt tạo).*

| Nhóm / Vùng | Layer sàn đấu HD (5 lớp rời) | Map pixel (tileset + vật thể rời) | Quái 2 bản (pixel map + HD trận) | Tổng số ảnh | Chi phí ước tính (USD) |
|---|---|---|---|---:|---:|
| **Đợt 1: Trúc Lâm** *(mẫu chốt)* | 5 (trời, núi xa, rừng trúc giữa, mặt đất, cành trúc tiền cảnh) | 4 (tileset suối-bờ tự nhiên, khóm trúc, đá rêu, bụi cỏ) | 2 (đã có `04`/`07` + Boss `20` — vẽ mới 2 quái mẫu tinh chỉnh nếu cần) | **11 ảnh** | **~$0.35 – $0.55** |
| **Sơn Môn** | 5 (trời hoàng hôn, núi xa, cổng/hoa đào giữa, sân đá, cành đào tiền cảnh) | 5 (tileset sân đá liền mạch, mái đền, hoa đào, đèn đá, bia cổ) | 0 | **10 ảnh** | **~$0.30 – $0.50** |
| **Tàng Kinh Các** | 5 (trời qua cửa sổ, núi xa mờ, giá sách/đèn giữa, sàn gỗ, rèm/cột tiền cảnh) | 5 (sàn gỗ liền mạch, kệ sách cao, đèn lồng gỗ, bàn đọc, hồ sen) | 4 (2 loài × 2 bản pixel/HD) | **14 ảnh** | **~$0.45 – $0.70** |
| **Tuyết Sơn** | 5 (trời lạnh, đỉnh tuyết xa, rừng tùng/tinh thể giữa, mặt băng, cành tuyết tiền cảnh) | 5 (tileset tuyết-băng, vách băng, cửa hang, tùng tuyết, đài hàn ngọc) | 4 (2 loài × 2 bản pixel/HD) | **14 ảnh** | **~$0.45 – $0.70** |
| **Ma Vực** | 5 (trời đỏ tím, núi lửa xa, trụ đá/đài lửa giữa, đá đen dung nham, sương/đá tiền cảnh) | 5 (tileset dung nham-đá đen, lò lửa ma, trụ gãy, cờ ma, đài boss) | 4 (2 loài × 2 bản pixel/HD) | **14 ảnh** | **~$0.45 – $0.70** |
| **Thiên Giới** | 5 (trời tiên quang, biển mây xa, trụ ngọc/đảo mây giữa, sân bạch ngọc, cành đào/mây tiền cảnh) | 5 (tileset bạch ngọc-mây, cầu ánh sáng, vườn đào tiên, thiên đàn, đài sen vàng) | 4 (2 loài × 2 bản pixel/HD) | **14 ảnh** | **~$0.45 – $0.70** |
| **Vật phẩm & Trang bị 8 ô** | — | — | 16 icon HD mới (6 vật phẩm vùng + 8 ô + 2 trang phục Kiếm Khách mẫu) | **16 ảnh** | **~$0.50 – $0.80** |
| **TỔNG TOÀN BỘ** | **30 layer** | **29 asset pixel** | **34 sprite/icon** | **93 ảnh** | **~$2.95 – $4.65** |

---

## Chi tiết Đợt 1 — Trúc Lâm (11 ảnh rời, nền `#FF00FF`)
### A. 5 Layer sàn đấu anime HD (`game/public/assets/battle_layers/truc_lam/`)
1. `01_sky.png` — Trời xanh ngọc mờ sương buổi sáng (không có núi hay cây).
2. `02_mountain_far.png` — Dãy núi đá vôi xa mờ trong sương (nền `#FF00FF`, viền mềm).
3. `03_mid_bamboo.png` — Hàng trúc cao + đình nghỉ xa (nền `#FF00FF`, tách rời để parallax).
4. `04_ground.png` — Mặt đất sân đá phủ rêu xanh & bờ suối nhỏ góc nhìn 2.5D.
5. `05_fg_branch.png` — Cành trúc lá rủ ở góc trên/hai mép tiền cảnh (nền `#FF00FF`).

### B. Map pixel Trúc Lâm (`game/public/assets/maps/truc_lam_v3/`)
6. `tileset_truc_lam.png` — Tileset `32×32` liền mạch (cỏ, đường đá, bờ cỏ-nước cong tự nhiên, mặt nước).
7. `prop_bamboo_cluster.png` — Khóm trúc dày pixel (nền `#FF00FF`, alpha `0/255`).
8. `prop_moss_rocks.png` — Cụm đá rêu ven suối pixel (nền `#FF00FF`, alpha `0/255`).
9. `prop_bridge_wood.png` — Cầu gỗ cong pixel khớp đúng bề rộng 3 tile suối (nền `#FF00FF`).

### C. Quái mẫu 2 bản đồng bộ (`truc_lam`)
10. `mob_truc_diep_xa_hd.png` — Bản anime HD mới của **Trúc Diệp Xà** (vẽ bám sát pixel `04`).
11. `mob_hoa_an_thit_hd.png` — Bản anime HD mới của **Hoa Ăn Thịt** (vẽ bám sát pixel `07`).

---

## Ghi chú ảnh tạm đang dùng trong code hiện tại
- `tang_kinh_cac_tiles_seamless.png`: **ĐÃ TẠO** từ hậu kỳ mép ảnh cũ (clone cột `x=1/30` vào `x=0/31`), không ghi đè file cũ `tang_kinh_cac_tiles.png`.
- 5 layer sàn đấu ở `BattleStageLayers.js` hiện đang ghép từ các asset rời sẵn có (`sky`, `clouds`, `mountain_far`, `mountain_mid`, `bamboo_back`, `ground`, `foreground_branch` + PNG đạo cụ từng vùng) — sẵn sàng thay bằng bộ layer HD chuyên biệt ngay khi bạn duyệt Đợt 1 trong file này.
- 6 vật phẩm đặc trưng từng vùng mới thêm trong `equipment.js` đang tạm tái sử dụng icon HD sẵn có (`game/public/assets/items/*.png`).
