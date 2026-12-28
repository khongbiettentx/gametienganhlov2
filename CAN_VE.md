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

## Đợt 1 — Sơn Môn & Trúc Lâm (HOÀN TẤT PHẦN CHÍNH qua Google Flow)
| File đích (`public/assets/...`) | Trạng thái | Nguồn / Ghi chú |
|---|---|---|
| `maps/areas/sm_prop_{lo_ren,gia_kiem,bia_hoc_vien,lu_huong}.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 2.1`, hậu kỳ alpha `0/255` (`slice_flow_sheets.py dot1`) |
| `npc/sm_npc_thoren_s.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 2.1`, `64×64` neo `foot_y=60` |
| `maps/areas/tl_prop_{xuong_giay,choi_cau,rao_tre,bien_den,chum_vai,xe_day,ruong_rau,ruong_dong,ruong_mo,bia_vo,lau_say,dieu}.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 2.1`, hậu kỳ alpha `0/255` |
| `maps/areas/tl_critter_{ga,buom}.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 2.1`, sinh vật động trong Làng Trúc |
| `npc/tl_npc_{thogiay,ongcauca,bena,beti,linhgac,lukhach}_s.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 2.1`, đủ 8/8 NPC Làng Trúc không trùng sprite |
| `maps/arenas/tl_stage_hd.png` | ✅ ĐÃ TẠO & LẮP | `Nano Banana 3` (`1280×720` Anime HD, chạy dưới nắng/lá rơi động trong `BattleStageLayers`) |
| `maps/tilesets/tl_tileset_v2.png` (raw ở `pixel_flow_raw/dot1/`) | 🟡 Đã tải raw | Chưa cắt thành dải tile strip chuẩn `32×32` (hiện vẫn dùng `truc_lam_tiles.png` chạy ổn) |
| `npc/thon_truong_walk_N_2x4.png` | ⏳ Chờ kéo-thả | Upload file bị sandbox chặn trên `flow.google.com` — user kéo thả `ref1.png` + `ref2_walk_N_2x4.png` (`NB3`, back view ONLY, ZERO eyes/face/beard) |
| `npc/tieu_thuong_walk_N_2x4.png` | ⏳ Chờ kéo-thả | Upload file bị sandbox chặn trên `flow.google.com` — user kéo thả `ref1.png` + `ref2_walk_N_2x4.png` (`NB3`, twin buns & jade bow, ZERO eyes/face) |

## Đợt 2 — Tàng Kinh Các & Tuyết Sơn (HOÀN TẤT qua Google Flow)
- **Tàng Kinh Các (`TangKinhCacScene`):** ✅ Đã tạo & lắp đủ **5 NPC riêng** (`tk_npc_{thuthu,tieudong,laochep,hocgia,baquet}_s.png`, `2.1`), **9 đạo cụ & rương vàng** (`tk_prop_{ke_sach,ke_xoay,ban_doc,ho_sen,den_go,lu_huong,chong_sach,thang,ruong_vang}.png`, `2.1`), **sàn đấu Anime HD** (`tk_stage_hd.png` `1280×720`, `NB3`).
- **Tuyết Sơn (`TuyetSonScene`):** ✅ Đã tạo & lắp đủ **5 NPC riêng** (`ts_npc_{doitruong,ysi,thosan,tieuphu,cobeyak}_s.png`, `2.1`), **9 đạo cụ, đàn yak & rương băng** (`ts_prop_{leu_trai,lua_trai,tinh_the,cay_thong,cui_kho,den_da,coc_cau,ruong_bang,yak}.png`, `2.1`), **sàn đấu Anime HD** (`ts_stage_hd.png` `1280×720`, `NB3`).

## Đợt 3 — Ma Vực & Thiên Giới (HOÀN TẤT qua Google Flow)
- **Ma Vực (`MaVucScene`):** ✅ Đã tạo & lắp đủ **5 NPC riêng** (`mv_npc_{khai,thaydong,laibuon,hontre,thoren}_s.png`, `2.1`), **7 đạo cụ & rương ma** (`mv_prop_{nha_chay,lo_dao_nghia,cot_vo,lo_lua,bia_ma,co_rach,ruong_ma}.png`, `2.1`), **sàn đấu Anime HD** (`mv_stage_hd.png` `1280×720`, `NB3`).
- **Thiên Giới (`ThienGioiScene`):** ✅ Đã tạo & lắp đủ **4 NPC mới** (`tg_npc_{van,hacdong,giuvuon,suquan}_s.png`, `2.1`, + dùng lại Huyền Chân Sơn Môn), **7 đạo cụ & rương tiên** (`tg_prop_{thu_dai,sen_vang,cot_ngoc,cay_dao,den_cung,lu_ngoc,ruong_tien}.png`, `2.1`), **sàn đấu Anime HD** (`tg_stage_hd.png` `1280×720`, `NB3`).

## Đợt 4 — Icon, Trang bị & CG/Video Cutscene (Đang thực thi qua Google Flow)
- **Icon vật phẩm & 8 icon ô trống:** 2 sheet `16:9` (`Nano Banana 2.1`, `#FF00FF`) tổng cộng 30–40 icon.
- **CG Intro/Ending (`NB3` `16:9` Anime HD):** `cg_intro_study.png` (phòng học đêm sách phát sáng), `cg_intro_votu.png` (Vô Tự xóa chữ 5 vùng), `cg_ending_sotroi.png` (Sổ Trời sáng chữ trở lại trên Thiên Giới).
- **Video Google Flow / Vids (`public/assets/video/`, `.webm`/`.mp4` `< 5MB`):**
  - `intro_c1.webm` (8s): Phòng học đêm hiện đại, sách tiếng Anh phát sáng, chữ bay thành vòng xoáy.
  - `intro_c2.webm` (6s): Luồng linh quang trắng vàng, hạt chữ cổ trôi ngược xuyên không.
  - `intro_c3.webm` (10s): Bóng đen Vô Tự lướt qua 5 vùng đất, bảng hiệu hóa trắng.
  - `ending_sotroi.webm` (15s): Cuốn Sổ Trời sáng chữ trở lại trên Thiên Giới.
  *(Trong lúc chưa có file video, game tự chạy **Animated Storyboard Cutscene** trong `src/ui/cutscenes.js` mượt và đủ 5 cảnh + tương tác `sword`!)*
