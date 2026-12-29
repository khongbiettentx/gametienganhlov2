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

## Đợt 4 — Icon, Trang bị & CG/Video Cutscene (HOÀN TẤT ẢNH QUA GOOGLE FLOW)
- **Icon vật phẩm (`items/`):** ✅ **16 icon mới** (`flow_icon_{elixir_red,potion_blue,pill_jade,pill_gold,talisman_yellow,talisman_crimson,scroll_bamboo,book_rune,herb_bamboo,lotus_snow,ore_lava,ingot_star,gem_spirit,jade_pendant,orb_dragon,inkstone}.png`, `2.1`, `64×64` alpha `0/255`).
- **Icon vũ khí & áo (`items/`):** ✅ **8 icon trang bị màu** (`flow_icon_{sword_bamboo,sword_steel,sword_frost,glaive_flame,robe_linen,armor_bamboo,cloak_frost,armor_celestial}.png`, `2.1`, `64×64`).
- **8 icon ô trang bị trống (`ui/`):** ✅ **8 icon nét vàng đồng rỗng** (`slot_{mu,ao,quan,giay,vu_khi,nhan,ngoc_boi,canh}.png`, `2.1`, `64×64`).
- **4 CG Intro/Ending Anime HD (`ui/`):** ✅ **4 CG `1280×720`** (`cg_intro_study.png`, `cg_intro_beam.png`, `cg_intro_votu.png`, `cg_ending_sotroi.png`, `NB3`, gắn vào `src/ui/cutscenes.js`).
- **5 Boss Anime HD (`monsters/`):** ✅ Đã có đủ sẵn 5 file (`boss_truc_yeu_vuong.png`, `boss_tang_kinh_ho_phap.png`, `boss_bang_long.png`, `boss_ma_long.png`, `boss_co_ngu_than_long.png`).
- **Video Google Flow / Vids (`public/assets/video/`, `.webm`/`.mp4` `< 5MB`):**
  - ⏸ *Chưa tạo do tốn tín dụng:* Kiểm tra UI `Tạo ảnh động` trên Flow (`Omni 1.2 Flash`, `720p · 8s`) báo **`24 tín dụng / clip`** (KHÔNG phải `0 tín dụng`). Không tự tiêu tín dụng người dùng! Game đang chạy **Animated Storyboard Cutscene** cực nét dùng 4 CG Anime HD vừa tạo + zoom/pan + hạt chữ cổ.
  - Nếu người dùng muốn tạo video sau (hoặc **Veo 3**): `intro_c1.webm` (8s), `intro_c2.webm` (6s), `intro_c3.webm` (10s), `ending_sotroi.webm` (15s) (ước tính ~96 tín dụng Flow nếu dùng `Omni 1.2 Flash`, và máy chưa cài `ffmpeg` để tách frame).

## Đợt 5 — Spritesheet Động 4 Khung (Thế Giới Mở 6 Vùng — `Nano Banana 2.1`, `0 tín dụng`)
| File đích (`public/assets/maps/anim/` & `npc/anim/`) | Trạng thái | Nguồn / Ghi chú |
|---|---|---|
| `ow_waypoint_pad_anim.png` (`548×112`, 4 khung xoay Bát Quái ngọc) | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `0 tín dụng`, `alpha=[0,255]`, `mag=0`, `half=0` |
| `lm_wf_mossy_anim.png` (`676×172`, 4 khung thác ngọc chảy & bọt sóng) | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `16:9`, `0 tín dụng`, `alpha=[0,255]`, `mag=0`, `half=0` |
| `lm_wf_lava_anim.png` (`560×172`, 4 khung thác dung nham sôi & tia lửa) | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `16:9`, `0 tín dụng`, `alpha=[0,255]`, `mag=0`, `half=0` |
| `portal_grand_jade_anim.png` (`712×196`, 4 khung cổng xoáy cyan) | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `16:9`, `0 tín dụng`, `alpha=[0,255]`, `mag=0`, `half=0` |
| `lm_bonfire_anim.png` (`372×92`, 4 khung lửa trại bập bùng) | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `16:9`, `0 tín dụng`, `alpha=[0,255]`, `mag=0`, `half=0` |
| `sm_prop_lu_huong_anim.png`, `incense_burner_anim.png`, `tk_prop_lu_huong_anim.png` | ✅ **GOOGLE FLOW** | `Nano Banana 2.1`, `16:9`, `0 tín dụng`, khói hương cuộn 4 khung (`alpha=[0,255]`, `mag=0`, `half=0`) |
| 58 NPC sheets (`*_anim.png` `256×64` + `*_walk4.png` `256×256`) & 29 prop sheets còn lại | ✅ Đã lắp bản 4 khung sạch | Biên dịch nguyên pixel (`build_animated_assets.py`, `Image.NEAREST`, `BAD=0`). Có thể thay bằng bản vẽ tay Flow `0 tín dụng` bất cứ lúc nào (giữ nguyên tên file). |

### Prompt Google Flow `Nano Banana 2.1` (`0 tín dụng`, nền `#FF00FF`) tùy chọn nâng cấp thêm
- **Thác băng & Thác ngân hà (2×4):** `Pixel art top-down 3/4 game sprite sheet on solid flat magenta #FF00FF background, STRICTLY 2 rows x 4 equal columns with generous #FF00FF margin. Row 1: 4-frame looping icy crystal waterfall with shimmering mist. Row 2: 4-frame looping celestial golden-cyan waterfall with glowing sparkles. Crisp 1px dark outline, zero text, zero anti-aliasing.`
- **Cổng vàng & Đèn lồng (2×4):** `Pixel art top-down 3/4 game sprite sheet on solid flat magenta #FF00FF background, STRICTLY 2 rows x 4 equal columns. Row 1: 4-frame looping golden dragon portal gate with spinning gold vortex. Row 2: 4-frame looping wooden hanging lantern gently swaying and glowing warm amber. Crisp 1px dark outline, zero text, zero anti-aliasing.`
- **Veo 3 Cutscene (CHỜ USER DUYỆT TÍN DỤNG):** Chưa tự tạo vì Flow báo tốn `24 tín dụng/clip` và máy chưa cài `ffmpeg`.
  - `intro_c1` (8s): *Anime HD 2D Xianxia young scholar studying ancient glowing scrolls at midnight by warm lantern light, dust motes floating, slow camera push-in.*
  - `intro_c2` (6s): *Anime HD 2D golden beam of ancient rune letters erupting from an open scroll, lifting the hero into a swirling cloud vortex.*
  - `ending_sotroi` (15s): *Anime HD 2D celestial sky temple at dawn, ancient golden Book of Heaven opening across the clouds, cherry blossoms drifting, serene triumphant ending.*


---

## Đợt Bổ Sung Làng / Phố Mới (Google Flow Nano Banana 2.1 — `0 tín dụng`, `#FF00FF`, tắt `Agent`)
*(Tự động hóa Flow bị chặn bởi Google reCAPTCHA Enterprise nên ghi sẵn prompt để sinh trực tiếp trên trình duyệt thường và hậu kỳ qua `tools/nb3-pixel-craft-main`)*

1. ~~**Sheet Nhà Làng/Phố 6 Vùng (`2×2`, nền `#FF00FF`, `0 tín dụng`):**~~ ✅ **ĐÃ TẠO & TÍCH HỢP (`vil_sm_teahouse`, `vil_ts_log_cabin`, `vil_tk_reading_pav`, `vil_tl_stilt_house` — `alpha=[0,255], mag=0, half=0`).**
   - `Top-down 3/4 pixel art RPG 2x2 grid of 4 distinct cozy wuxia village buildings on solid flat #FF00FF magenta background: top-left wooden tea house with red lanterns, top-right snowy log cabin with smoking stone chimney, bottom-left ancient library reading pavilion with scrolls, bottom-right bamboo stilt house with woven roof, crisp pixel edges, no ground shadows`
2. ~~**Sheet Dân Làng & Thợ Thủ Công (`2×2`, nền `#FF00FF`, `0 tín dụng Flow` — tạo qua Nano Banana `image-generator`):**~~ ✅ **ĐÃ TẠO & TÍCH HỢP (`vil_npc_peddler_s`, `vil_npc_scholar_s`, `vil_npc_soup_vendor_s`, `vil_npc_peach_maiden_s`, `64×64` neo `foot_y=60`, `alpha=[0,255], mag=0, half=0`).**
3. ~~**Sheet Quầy Chợ & Lò Rèn Ma Vực / Thiên Giới (`2×2`, nền `#FF00FF`, `0 tín dụng Flow` — tạo qua Nano Banana `image-generator`):**~~ ✅ **ĐÃ TẠO & TÍCH HỢP (`vil_mv_forge_stall`, `vil_mv_basalt_house`, `vil_tg_jade_tea`, `vil_tg_crane_pav` — `alpha=[0,255], mag=0, half=0`).**
4. ~~**Sheet Nhà Mở Rộng Khu Đông & 4 Quái Vật Vùng Mới (`2×2` ×2, nền `#FF00FF`, `0 tín dụng Flow` — tạo qua Nano Banana `image-generator`):**~~ ✅ **ĐÃ TẠO & TÍCH HỢP (`vil_sm_inn`, `vil_tl_watermill`, `vil_tk_scroll_shop`, `vil_ts_hotspring_hut` + `ink_slime`, `snow_yeti`, `lava_hound`, `cloud_kirin` & 4 dải đi tuần `quai_v2/<zone>/02/di_chuyen.png`, `TOTAL_BAD=0`).**
5. ~~**Bộ 5 Sheet `2×2` Nâng Cấp Trúc Lâm `Bí Mật Sau Rừng Trúc` (`27 PNG`, nền `#FF00FF`, `0 tín dụng Flow` — tạo qua Nano Banana `image-generator`):**~~ ✅ **ĐÃ TẠO & TÍCH HỢP (`game/scripts/slice_truclam_secret.py`, `TOTAL_BAD=0`, `mag=0`, `half=0`):**
   - **12 công trình/đạo cụ** (`assets/maps/truclam_secret/`): `tl_sec_cave_nameless`, `tl_sec_cave_beast`, `tl_sec_bridge_broken`, `tl_sec_bridge_fixed`, `tl_sec_bush_secret`, `tl_sec_pillar_off`, `tl_sec_pillar_on`, `tl_sec_spirit_tree`, `tl_sec_waterfall_stele`, `tl_sec_glow_bamboo`, `tl_sec_rune_altar`, `tl_sec_ma_ngu_shard`.
   - **4 NPC mới + 4 dải anim 4 khung** (`assets/npc/` & `assets/npc/anim/`): `Lâm Dược Sư`, `Đệ tử Lạc Sơn`, `Người Gác Miếu`, `Thợ Săn Vương`.
   - **3 quái mới + 3 dải đi tuần + Boss** (`assets/monsters/` & `quai_v2/truc_lam/{02,05,08}/di_chuyen.png`): `Sói Trúc`, `Nhện Độc`, `Mộc Linh`, **`Thanh Trúc Xà Vương`**.

## Đợt 6 — Hồ Nguyệt `Cung Điện Dưới Trăng` (CHỜ QUOTA `gemini-nano-banana-3` RESET ~4h38m hoặc tạo thủ công trên Google Flow `Nano Banana 2.1`, `0 tín dụng`, `#FF00FF`)
*(Hiện đã gắn **biến thể sạch sẵn có** trong `assetsManifest.js` & `monsters.js` để gameplay chạy mượt 0 lỗi 404. Khi tạo xong 5 ảnh raw bên dưới, chạy `python game/scripts/slice_ho_nguyet.py --structures <s1> --props-a <s2> --props-b <s3> --npcs <s4> --monsters <s5>` để xuất 27 PNG riêng.)*

1. **Sheet 1 — Công trình Thủy Vực (`hn_pier_ben_nguyet`, `hn_wooden_boat`, `hn_palace_gate`, `hn_water_cave`):**
   - `Top-down 3/4 pixel art RPG 2x2 grid on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left ancient wooden moonlit boat pier Ben Nguyet with hanging cyan lanterns, top-right cozy wooden rowboat with oars and glowing bow lantern, bottom-left majestic submerged Ancient Water Palace gate made of white-jade and aqua stone with glowing runes, bottom-right misty dark flooded water cave entrance behind waterfall. Crisp 1px dark outline, no ground shadows, no text, solid flat #FF00FF background.`
2. **Sheet 2 — Đạo cụ Ánh Trăng (`hn_moon_pillar_day`, `hn_moon_pillar_night`, `hn_glow_lotus`, `hn_moon_stone`):**
   - `Top-down 3/4 pixel art RPG 2x2 grid on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left dormant mossy pale-blue moon stone pillar unlit in daytime, top-right activated moonlit stone pillar glowing bright silver-cyan ancient runes at night, bottom-left cluster of glowing cyan-jade moonlight lotus flowers on lily pads, bottom-right luminous silver-blue Moon Stone relic gem floating slightly. Crisp 1px dark outline, no ground shadows, no text, solid flat #FF00FF background.`
3. **Sheet 3 — Mỏ Khoáng & Bậc Đá (`hn_ore_crystal`, `hn_ore_moonjade`, `hn_stepping_stones`, `hn_heart_altar`):**
   - `Top-down 3/4 pixel art RPG 2x2 grid on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left cluster of translucent blue water crystal ore deposit, top-right glowing pale-jade moon jade mineral ore node, bottom-left carved circular stepping stones rising above water surface, bottom-right ornate moonlit lotus stone altar for Heart of the Lake boss arena. Crisp 1px dark outline, no ground shadows, no text, solid flat #FF00FF background.`
4. **Sheet 4 — 4 NPC Hồ Nguyệt (`hn_npc_ngu_ong`, `hn_npc_thuy_linh_co`, `hn_npc_thuong_nhan`, `hn_npc_hoc_gia`):**
   - `Top-down 3/4 pixel art RPG 2x2 grid of 4 distinct chibi-anime wuxia NPCs standing facing front (south) on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left elderly Fisherman Ngu Ong wearing bamboo conical hat holding fishing rod and basket, top-right graceful Water Spirit Maiden Thuy Linh Co in flowing aqua-white silk water robes with jade ribbons, bottom-left Moon Pier Merchant in rich blue-gold coat holding jade chest, bottom-right Ancient Script Scholar holding open glowing scroll and brush. 64px game sprite proportions, crisp 1px dark outline, no ground shadows, no text, solid flat #FF00FF background.`
5. **Sheet 5 — 3 Quái Thủy Vực + Boss `Nguyệt Giao` (`hn_mob_thuy_linh`, `hn_mob_thuy_xa`, `hn_mob_thuy_quy`, `boss_nguyet_giao`):**
   - `Pixel art anime RPG 2x2 grid of 4 distinct fantasy wuxia water-moon monsters facing right on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left translucent aqua Water Spirit elemental glowing with healing water droplets, top-right sleek emerald-cyan Water Serpent snake monster with silver fins, bottom-left eerie dark-blue Water Wraith ghost rising from dark ripples with glowing cyan eyes, bottom-right colossal Moon Flood Dragon Boss Nguyet Giao coiled in luminous silver-cyan waves with glowing crescent moon aura. Crisp dark pixel outline, vibrant water-moon colors, no ground shadows, no text, solid flat #FF00FF background.`

## Đợt 7 — Nền & Thực Vật Hữu Cơ `Trúc Lâm` (Google Flow bị chặn xác minh khi gửi tự động — đã dựng bộ seamless sạch qua `game/scripts/build_truclam_terrain_art.py`)
1. **Sheet `Truc_Lam_Terrain` (`2×2`, `Nano Banana 2.1`, `0 tín dụng`, `#FF00FF`, tắt `Agent`):**
   - `Top-down 3/4 pixel art RPG 2x2 grid on solid flat #FF00FF magenta background with wide magenta margins between the 4 quadrants: top-left lush hanging foreground bamboo canopy leaves cluster in muted jade-emerald green, top-right organic asymmetric cluster of wild ferns moss rocks and tiny white-yellow forest flowers, bottom-left wild bamboo grove clump with curved stems and fallen golden-green bamboo leaves, bottom-right riverside reed cattails and mossy river pebbles cluster. Soft atmospheric indie palette, crisp 1px dark outline, no ground shadows, no text, solid flat #FF00FF background.`

## Đợt 8 — Bộ Landmark Theo 2 Video Tham Chiếu (Google Flow `Nano Banana 2.1`, tắt `Agent`, `0 tín dụng` — ĐÃ HOÀN TẤT 5/8 PNG)
- ✅ Đã tải & hậu kỳ sạch (`game/scripts/slice_video_ref_assets.py`, `alpha=[0,255]`, `mag=0`, `half=0`, `TOTAL_BAD=0`) vào `game/public/assets/maps/video_ref/`:
  - `vid_sm_wood_arch_bridge.png` (`260×111`) — cầu vòm gỗ lan can dây thừng Sơn Môn (thay cho cầu đá cũ)
  - `vid_ts_ice_cave_arch.png` (`240×142`) — cổng vòm hang băng Cổ Ngữ xanh Tuyết Sơn
  - `vid_mv_rune_stele.png` (`73×176`) — bia đá cổ ngữ đen nứt phát sáng đỏ cam Ma Vực
  - `vid_tg_gold_rune_pillar.png` (`66×196`) — trụ đá cẩm thạch & đồng Cổ Ngữ vàng Thiên Giới
  - `hn_wooden_boat.png` (`136×78`) — thuyền gỗ mái chèo đèn lồng ấm Bến Nguyệt (tách nền nước xanh đậm bằng flood-fill)
- ✅ Đã dựng bộ **5 tileset hữu cơ seamless `*_organic.png`** & 3 sprite phụ (`vid_sm_tea_table.png`, `vid_pink_lotus.png`, `vid_cloud_puff.png`) qua `game/scripts/build_all_zones_terrain_art.py` (`TOTAL_BAD=0`).
- ⏳ Tùy chọn vẽ thêm sau (riêng từng ảnh trên nền `#FF00FF`, vì lần sheet `2×2` vừa rồi Flow tự vẽ nền nước xanh đậm trong ô): `hn_pier_ben_nguyet.png`, `hn_palace_gate.png`, `hn_water_cave.png`.

## Đợt 9 — 18/18 Ảnh Nền Cảnh Quan Liền Mạch `Scenic Map v2` (Google Flow `Nano Banana 2.1`, tắt `Agent`, `0 tín dụng` — HOÀN TẤT 18/18)
- Đã tạo đủ **18 plate nền `16:9` (`1376×768`)** trong project `"Đồ hoạ game chi tiết"` (`0 tín dụng`), ghép thành **6 panorama seamless** trong `game/public/assets/maps/scenic_v2/` qua `game/scripts/stitch_scenic_maps.py` (kèm xóa sạch dấu sao mờ Flow tại `(w-132, h-124)`):
  - `map_son_mon.png` (`1376×2084`, `5334 KB`) — Sân võ, cổng nguyệt, hồ cá koi & cầu vòm gỗ, đường đất rừng thông, Chính Điện.
  - `map_truc_lam.png` (`1376×2080`, `5127 KB`) — 2 nhà sàn tre, sạp thảo dược, chuồng gà, cầu đá vòm & thác suối, miếu cổ & Hang Cổ Ngữ xanh ngọc.
  - `map_ho_nguyet.png` (`3600×717`, `4005 KB`) — Đình bát giác & Bến Nguyệt, Đảo Trăng 3 trụ Cổ Ngữ, liễu rủ & Thác Ngân Hà.
  - `map_tuyet_son.png` (`3600×713`, `4707 KB`) — 3 nhà gỗ tuyết, lửa trại & chuồng yak, cầu treo vực băng, Hang Băng Cổ Ngữ xanh.
  - `map_ma_vuc.png` (`3600×711`, `3932 KB`) — Pháo đài đổ nát, cầu đá nứt vượt vực dung nham & bia Cổ Ngữ, đấu trường Boss tròn viền đỏ.
  - `map_thien_gioi.png` (`3600×720`, `4527 KB`) — Sân cẩm thạch đào tiên, cầu vòm ngọc hồ cá koi, 4 trụ Cổ Ngữ vàng & cổng Thiên Cung.

## Đợt 10 — 37/37 Ảnh `Scenic Map v3` (7 Thế Giới Liên Thông Chuẩn 1:1 Theo 7 Video — Google Flow `Nano Banana 2.1`, `0 tín dụng`, HOÀN TẤT)
- **28/28 plate nền `16:9`** → ghép **7 panorama `4800×715`** trong `game/public/assets/maps/scenic_v3/` (gồm cả `mavuc.mp4` người dùng gửi).
- **8 sheet `2×2` + 1 Rồng Vàng 1 đầu (`#FF00FF`)** → **`32/32` sprite `BAD=0`** trong `game/public/assets/v3/{npc,wildlife,monsters,bosses}/`:
  - `npc/` (10): `martial`, `farmer`, `blacksmith`, `tea_vendor`, `fisherman`, `miner`, `peach_fairy`, `mage`, `cultist`, `chess_elder`.
  - `wildlife/` (8): `boar`, `grey_wolf`, `monkey`, `panda`, `snow_wolf`, `lake_crab`, `water_wraith`, `golden_guard`.
  - `monsters/` (7): `bandit`, `bamboo_snake`, `giant_spider`, `ice_golem`, `fire_imp`, `skeleton_knight`, `crypt_brute`.
  - `bosses/` (7): `bandit_lord`, `stone_golem`, `white_tiger`, `moon_dragon`, `ice_yeti`, `demon_lord`, `golden_dragon` (1 đầu).
- **14/14 atlas VFX pixel-art thật** xuất từ `tools/pixelfx-main` vào `game/public/vfx/world/`.

## Đợt 11 — Sprite Sheet Chiến Đấu 5 Trạng Thái (M3: `idle` 4f / `walk` 6f / `attack` 6f / `hit` 2f / `death` 6f)
*(Quy chuẩn: `64×64` cho Tướng & quái thường, `128×128` cho Boss, neo `foot_y=60`, `alpha=[0,255]`, `magenta_px=0`, `NEAREST`, hậu kỳ qua `game/scripts/process_battle_sheets.py`)*

- ✅ **ĐÃ HOÀN TẤT (60 strip PNG sạch — 5/5 Tướng + `Ma Đao Thủ` + 6/7 Boss `128×128`):**
  - `game/public/assets/sheets/monsters/ma_dao_thu/{idle,walk,attack,hit,death}.png` (`Ma Đao Thủ`, pilot)
  - `game/public/assets/sheets/heroes/nu_hiep/{idle,walk,attack,hit,death}.png` (`Nữ Hiệp`, pilot)
  - `game/public/assets/sheets/heroes/kiem_khach/{idle,walk,attack,hit,death}.png` (`Kiếm Khách`)
  - `game/public/assets/sheets/heroes/dao_si/{idle,walk,attack,hit,death}.png` (`Đạo Sĩ`)
  - `game/public/assets/sheets/heroes/phap_su/{idle,walk,attack,hit,death}.png` (`Pháp Sư Cổ Ngữ`)
  - `game/public/assets/sheets/heroes/anh_ve/{idle,walk,attack,hit,death}.png` (`Ảnh Vệ`)
  - `game/public/assets/sheets/bosses/boss_bandit_lord/{idle,walk,attack,hit,death}.png` (`Thủ Lĩnh Sơn Tặc`, `128×128`)
  - `game/public/assets/sheets/bosses/boss_stone_golem/{idle,walk,attack,hit,death}.png` (`Thạch Khổng Lồ`, `128×128` — Flow `NB 2.1`, `0 tín dụng`)
  - `game/public/assets/sheets/bosses/boss_white_tiger/{idle,walk,attack,hit,death}.png` (`Bạch Hổ Linh Vương`, `128×128` — Flow `NB 2.1`, `0 tín dụng`)
  - `game/public/assets/sheets/bosses/boss_moon_dragon/{idle,walk,attack,hit,death}.png` (`Nguyệt Giao Long`, `128×128` — Flow `NB 2.1`, `0 tín dụng`)
  - `game/public/assets/sheets/bosses/boss_ice_yeti/{idle,walk,attack,hit,death}.png` (`Tuyết Quái Vương`, `128×128` — Flow `NB 2.1`, `0 tín dụng`)
  - `game/public/assets/sheets/bosses/boss_demon_lord/{idle,walk,attack,hit,death}.png` (`Ma Vương Liệt Diễm`, `128×128` — Flow `NB 2.1`, `0 tín dụng`)
- ⏳ **ĐANG VẼ TRÊN GOOGLE FLOW (`Nano Banana 2.1`, `0 tín dụng`) — 14 đơn vị còn lại:**
  - **1 Boss cuối (`128×128`):** `Cổ Ngữ Thần Long` *(đang sinh, 1 đầu duy nhất)*.
  - **13 Quái thường còn lại (`64×64`):** `Lợn Rừng`, `Sơn Tặc`, `Sói Xám`, `Hầu Yêu`, `Rắn Lục Trúc Lâm`, `Nhện Độc`, `Cua Tinh`, `Thủy Hồn`, `Sói Tuyết`, `Băng Cự Nhân`, `Hỏa Quỷ`, `Cốt Kỵ Binh`, `Kim Giáp Thần Binh`.
