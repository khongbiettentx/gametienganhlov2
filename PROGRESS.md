# Tiến độ Phát triển Game: Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ

- `MOC_DA_XONG:` M0–M13, Đợt 1–4 (`4a59433`..`0b15f7b`), Maps Refresh (`0426393`), World Overhaul (`c4becf8`), Open World 16K (`a6ff1e4`, `d45b801`), Polish World (`aa7eeb1`), UI Overhaul 5 màn hình (`ff3b515`), Cleanup (`963ca1d`), Nâng cấp 6/6 vùng (`aaa27b8`..`2625696`), Grand Architecture (`06665e3`), 4 Quy luật Bố cục Khế Linh Đạo (`3a23975`), Sửa 6 lỗi hiển thị & va chạm (`a93ee02`), 7 nâng cấp gameplay & thế giới sống (`5fe3ea3`), Sửa màn hình đen `Khiêu Chiến` & cụm làng/phố (`523bfee`), Đồ họa indie atmospheric & 4 nhà Flow mới (`0cd7393`), Trọn bộ 10 hệ thống thế giới mở (`ce5793f`), Phủ kín 10 hệ thống thế giới mở cho 6/6 vùng (`1f49d0f`), 20 PNG mở rộng & lấp kín 2 cụm Đông cho 6/6 vùng (`79ee21d`), Trúc Lâm `Bí Mật Sau Rừng Trúc` (`0065474`), Đợt 3: `Hồ Nguyệt – Bí mật dưới mặt nước` (`3bed6a0`), VFX kép cho `Hồ Nguyệt` & Boss `Nguyệt Giao` (`270303b`), Nền hữu cơ Trúc Lâm (`1d6f1c1`), Nền hữu cơ 6 vùng (`5702235`), `Scenic Map v2` (`0a4d962`), `Scenic Map v3` (`7efd185`), Cleanup (`acf6b69`), M1–M2 (`f6f8640`), M3–M4 Pilot (`9f511fc`), Batch `Kiếm Khách` + `Đạo Sĩ` (`55a2b6c`), M5–M6 (`92e57b3`), M7 (`374df79`), M8 (`b1e40c2`), M9 (`4bf4e1c`), **Đợt 11 (`ac02341`)**, **M7+ (`d141000`..`cb40500`)**, **M7++ (`929462d`)**, **M8+ (`3289469`)**, **M8++ (`ecbc4ca`)**, **M8+++ (`d76ff0a`)**, **Hoàn thiện Đợt 1 (`732eb4e`)**, **Đợt 2 (`92002ae`)**, **Đợt 3 (`7a0fc6f`)**, **Đợt 4 (`96c5f2d`)**, **Đợt 5 — RELEASE-READY: Nén 34 ảnh lớn PNG→WebP q=90 (tiết kiệm `67.20 MB` / `-85.3%`), 7/7 video Veo mở đầu vùng (tổng `11/11` video, còn `846` token), Favicon + PWA + `[H]` Bảng Phím Tắt + `README.md` + `vercel.json` + GitHub Pages workflow (`40/40` tests PASS, live verify `0` console errors / `0` 404)**
- `DANG_LAM_DO:` **ĐẠT CHUẨN PHÁT HÀNH (RELEASE-READY 100%).**
- `BUOC_TIEP_THEO:` Sẵn sàng xuất bản (GitHub Pages / Vercel / Cloudflare Pages). Vite dev server đang chạy sẵn tại `http://127.0.0.1:8000/`.
- `ASSET_MOI:` 34 ảnh `.webp`, 7 `zone_*.mp4`, `favicon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `sw.js`, `README.md`, `vercel.json`, `.github/workflows/deploy-pages.yml`, `test_wave5_release_ready.mjs`
- `TON_DONG:` Không còn tồn đọng!

---

## 0N. Hoàn thiện Đợt 5 — Đạt chuẩn Phát hành (Release-Ready)
- **Tối ưu ảnh lớn sang WebP (`quality=90, method=6`):** chuyển **34 file PNG** (`7` panorama `scenic_v3`, `14` sàn đấu `arenas`, `6` nền `backgrounds`, `7` ảnh `ui`) → **`.webp`**: **`78.80 MB` → `11.60 MB` (tiết kiệm `67.20 MB`, giảm `85.3%`)**. Đã cập nhật toàn bộ đường dẫn (`assetsManifest.js`, `BattleScene.js`, `bagAndBestiary.js`, `cutscenes.js`, `styles.js`, `test_wave2_combat_audio.mjs`) — `0` tham chiếu `.png` sót lại. Giữ nguyên PNG cho toàn bộ pixel-art sprite/sheet/icon.
- **7/7 Video mở đầu vùng (Google Flow `Veo 3.1 - Lite`, `720p`, `8s`, `16:9`, chi phí `70` token: `916` → `846`):**
  - `zone_{lang_khoi_dau,son_mon,truc_lam,ho_nguyet,tuyet_son,ma_vuc,thien_gioi}.mp4` (tổng cộng **`11/11` video Veo** toàn game chỉ tốn `110` token!).
  - Nâng cấp `ZONE_INTRO_SCENES` & `playZoneIntroCutscene` trong `cutscenes.js` hỗ trợ cả 7 vùng (nút bật/tắt tiếng, fade-in mượt, fallback ảnh nền tức thì, dọn `<video>` khi đóng).
- **Favicon, PWA, `[H]` Bảng Phím Tắt & Cấu hình Deploy:**
  - `favicon.png` (`64×64`), `icon-192.png`, `icon-512.png`, `manifest.webmanifest`, `sw.js` (chỉ đăng ký khi `PROD` trong `main.js`), meta Open Graph trong `index.html`.
  - Modal **`⌨️ BẢNG PHÍM TẮT [H]`** (`settingsAndQuests.js`, `MapNavigation.js`, `styles.js`) — mở bằng phím **`H`** hoặc từ `Cài Đặt`.
  - Tài liệu & deploy: `README.md`, `vercel.json`, `.github/workflows/deploy-pages.yml` (sẵn sàng push & deploy 1-click).
- **Kiểm định:** `npm.cmd run build` PASS (`73 modules`, **0 warning**, `index` `928.18 KiB`), 10 bộ test **`40/40 PASS`** (`test_wave5_release_ready.mjs` mới), `verify_scenic_maps.mjs` PASS; trình duyệt live `http://127.0.0.1:8000/` (**`0` console errors, `0` HTTP 404**): WebP map/arena sắc nét, `[H]` mở/đóng sạch, `✅ Đã nhận thưởng` hiển thị chuẩn, `zone_lang_khoi_dau.mp4` & `zone_thien_gioi.mp4` tải `HTTP 206` mượt.

---

## 0M. Hoàn thiện Đợt 4 — 4 Video Cutscene Intro/Ending (Google Flow Veo 3.1 Lite)
- **4 video MP4 (`720p`, `8s`, `16:9`, `ftyp isom`, dự án `cutscenes-4-veo`, chi phí `40` token: `956` → `916`):**
  - `intro_1_study.mp4` (`4,177,842 bytes`): đêm khuya trong phòng học, quyển sách cổ phát sáng.
  - `intro_2_beam.mp4` (`5,949,159 bytes`): cột linh quang vàng trắng xuyên mây mở cổng Tiên Giới.
  - `intro_3_votu.mp4` (`5,132,571 bytes`): Vô Tự lơ lửng trên cổ miếu, hắc khí xóa sạch Cổ Ngữ.
  - `ending_sotroi.mp4` (`7,172,812 bytes`): Sổ Trời bừng sáng trên cung ngọc biển mây vàng.
- **Trình phát Cutscene nâng cấp (`ui/cutscenes.js`, `ui/settingsAndQuests.js`, `vite.config.js`):**
  - Tự phát `<video class="cs-video">` kèm fade-in mượt (`loadeddata`/`playing`), giữ ảnh CG nền làm poster/fallback tức thì, chặn click xuyên `pointerdown`.
  - Thêm nút **`🔇 Bật tiếng` / `🔊 Tắt tiếng`**, tự động dọn/pause `<video>` (`disposeVideo`) khi đổi cảnh hoặc đóng.
  - Thêm nút **`🎬 Xem lại Kết thúc`** ngay cạnh `🎬 Xem lại Intro 5 cảnh` trong `📜 BẢNG NHIỆM VỤ SƠN MÔN`.
  - Thêm `'**/public/assets/video/**'` vào `watch.ignored` trong `vite.config.js` tránh khóa file `EBUSY` trên Windows.
- **Kiểm định:** `npm.cmd run build` PASS (`73 modules`, 0 warnings, `index` `923.26 KiB`), 9 bộ test **`37/37 PASS`** (`test_wave4_cutscenes.mjs` mới), `verify_scenic_maps.mjs` PASS; trình duyệt live `http://127.0.0.1:8000/` (**`0` console errors, `0` HTTP 404**) xác nhận cả 4 MP4 đều `HTTP 206`, `.cs-video.ready` (`735×634`), nút bật/tắt tiếng & `Bỏ qua`/`Đóng` sạch (`orphanVideoCount: 0`).

---

## 0L. Hoàn thiện Đợt 3 — La bàn nhiệm vụ, Tân thủ 4 bước, Danh hiệu & Thành tựu, Mobile Touch & Code-Splitting
- **La bàn dẫn hướng nhiệm vụ (`questCompass.js`, `ScenicMapBase.js`, `MapNavigation.js`):** mũi tên linh khí vàng cấp phát sẵn 1 lần (`0 GC` trong `updateScenicScene`) xoay quanh nhân vật trỏ thẳng về mục tiêu nhiệm vụ hiện tại; thẻ Nhiệm vụ hiện dòng `🧭 <Mục tiêu> (<Hướng> · ~Xm)` hoặc `🧭 Sang <Vùng> (Bấm mở Bản đồ)`.
- **Hệ thống Thành Tựu & Danh Hiệu Tu Tiên (`achievements.js`, `settingsAndQuests.js`):** 10 cột mốc từ `「Sơ Nhập Tiên Đồ」` tới `「Cổ Ngữ Chí Tôn」` kèm thưởng Linh Thạch tự động, toast thông báo khi mở khóa, modal `🏆 Danh hiệu` (có tab chuyển sang Nhiệm vụ) và nhãn danh hiệu vàng hiển thị ngay trên đầu nhân vật (`__heroTitleText`).
- **Hướng dẫn Tân thủ 4 bước (`ui/onboarding.js`):** `Di chuyển` → `Ngự Kiếm/Shift` → `Tương tác [E]/Click` → `Bản Đồ [M]`, tự tiến theo hành động thật, nút `Bỏ qua`, thưởng `+25 💎` khi hoàn tất và có nút **`Xem lại Hướng dẫn Tân thủ`** trong `Cài Đặt`.
- **Điều khiển cảm ứng Mobile/Tablet (`ui/mobileControls.js`):** joystick ảo mờ + nút `💬 E`, `⚔ F`, `⚡ Shift`, mặc định `Tự động` (chỉ hiện trên thiết bị chạm hoặc khi chọn `Bật` trong `Cài Đặt`).
- **Vite Code-Splitting (`vite.config.js`):** tách `vendor-phaser` (`1283.16 KiB`), `vendor-audio` (`35.79 KiB`) và app `index` (**`920.80 KiB / gzip 261.71 KiB`**, giảm ~58% từ `2214.52 KiB`), **0 chunk warnings**.
- **Tinh chỉnh CSS phát hiện khi kiểm thử live (`735×634`):** thêm `max-height: 60vh; overflow-y: auto` cho `.ach-grid` để toàn bộ thẻ thành tựu nằm gọn trong viền vàng, nâng `.touch-acts` lên `bottom: 106px` để không chạm thanh `Chạy [Shift]`.
- **Kiểm định:** `npm.cmd run build` PASS (`73 modules`, 0 warnings), 8 bộ test **`35/35 PASS`** (`test_perf_rules.mjs` xác nhận `0` allocation trong `update()`!), `verify_scenic_maps.mjs` PASS; trình duyệt live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404**).

---

## 0K. Hoàn thiện Đợt 2 — Sàn đấu HD 7/7 vùng, Combat Juice & Ambient Web Audio 7 vùng
- **3 sàn đấu HD `1280×720` mới (đủ `8/8` trong `SAMPLE_ASSETS.stageHd`):**
  - `lkd_stage_hd.png` (`Làng Khởi Đầu`): tranh side-view watercolor/anime mới tạo qua `image-generator` (hoa đào trái, cối xay nước & cầu gỗ giữa, nhà mái tranh + đồi bậc thang vàng).
  - `sm_stage_hd.png` (`Sơn Môn`): thềm đá sơn môn nhìn ra đỉnh núi sương mù bình minh ấm.
  - `hn_stage_hd.png` (`Hồ Nguyệt`): cầu đá ánh trăng xanh indigo, trăng rằm sáng bạc, đom đóm & hoa sen hồng dưới gầm cầu.
  - `game.js`: thêm `SCENE_TO_ARENA_ZONE` ánh xạ đúng `returnSceneKey` → sàn đấu khi đánh quái ngoài bản đồ (`solo_monster`).
- **Combat Juice (`battleRules.js`, `vfx.js`, `game.js`):**
  - Thêm `computeComboMultiplier(combo)` (`×1.0` → `×1.1` → `×1.2` → `×1.3` → `×1.4` từ chuỗi 5+) nhân trực tiếp vào `computeDamage`, kèm nhãn nổi `🔥 Chuỗi N ×X.X` và gợi ý `#qcue`.
  - Thêm `vfx.ultimateZoomImpact(...)`: hit-stop ngắn (`70–115ms`), zoom camera mượt (`1.06×`/`1.12×` rồi thu về `1.0×`, tôn trọng `reduceShake`), chớp sáng & burst tia lửa, hủy sạch trong `clearHitstop()`.
- **Ambient Web Audio 7 vùng (`ambientProfiles.js`, `audio.js`, `ScenicMapBase.js`):**
  - 7 hồ sơ âm thanh riêng biệt (suối & chim sớm làng, gió núi & chuông chùa, rừng trúc & suối, hồ đêm & chuông ngọc, gió tuyết & pha lê, dung nham & trống trầm, biển mây & cầm ngũ cung) dùng 1 noise buffer + LFO + motif timer không rò rỉ node; tự đồng bộ `prefs.bgm`, `bgmVol`, `duckForSpeech`, dừng khi vào trận/shutdown và bật lại khi `wake`.
- **Kiểm định:** `npm.cmd run build` PASS (`69 modules`, `2214.52 KiB / gzip 557.01 KiB`), 7 bộ test **`32/32 PASS`** (`test_wave2_combat_audio.mjs` mới), `verify_scenic_maps.mjs` PASS; trình duyệt live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404**) xác nhận rõ 3 sàn đấu mới **`Làng Khởi Đầu`**, **`Hồ Nguyệt`**, **`Sơn Môn`** và luồng đánh quái mượt.

---

## 0J. Hoàn thiện Đợt 1 — Chiều sâu Học Tiếng Anh
- **Phát âm chuẩn & nghe chậm (`speech.js`):** giữ tương thích ngược `speak(text, true)` và mở rộng `{ queue, rate }`, chọn giọng tiếng Anh rõ nhất (`Google US English` / `Microsoft Aria/Jenny` / `Natural` / `Samantha`), thêm `speakSlow()` (`0.66x` / nút `🐢 0.7x`) tự kéo dài `audio.duckForSpeech`.
- **120 bài tập Học Viện Cổ Ngữ (`academyData.js`, re-export từ `academy.js`):** 4 kỹ năng (`listen`, `speak`, `read`, `write`) × 3 cấp độ (`basic`, `inter`, `adv`) × 10 bài riêng biệt không trùng lặp, kèm 2 hàm thuần kiểm thử được bằng Node: `scoreSpeechMatch()` (chấm khớp từng từ + tỷ lệ `%` + `missedWords`) và `computeCefrDashboard()` (tiến độ 5 vùng A1–B2, 4 kỹ năng, từ đến hạn Leitner, top 12 từ hay sai).
- **UI & Sửa lỗi phát hiện khi kiểm thử live:**
  - Nút `🔊` & `🐢 0.7x` trong câu hỏi trận đấu (`game.js` + `ui.js`), Flashcard (`ui.js`), `Sổ Từ Vựng` (`bagAndBestiary.js`), `Thính Ngữ` & `Khẩu Ngữ` (`ui.js`).
  - `Khẩu Ngữ`: nút Mic bật/tắt gọn (`🎙 Thu âm` ↔ `⏹ Đang nghe…`), xử lý rõ lỗi `not-allowed`/`network`, hiển thị pill diff xanh/đỏ từng từ, luôn giữ fallback trắc nghiệm.
  - `Học Viện Cổ Ngữ`: 2 tab (`🏯 Luyện 4 Kỹ Năng (120 bài)` & `📊 Bảng CEFR & Từ Hay Sai`) kèm thẻ `⚡ Ôn nhanh từ hay sai` và chặn `pointerdown` xuyên canvas.
  - Sửa **`showDaily()`** ẩn `mainMenu`/`settingsEl` + `zIndex: 55` để không bị `#mainmenu` che phủ; sửa **`#qrow`** tự xuống dòng gọn cho `#qcue` để `#qtext` luôn hiển thị trọn vẹn cùng `🔊`, `🐢 0.7x`, `#timernum`.
- **Kiểm định:** `npm.cmd run build` PASS (`68 modules`, `2206.31 KiB / gzip 554.67 KiB`), 6 bộ test **`29/29 PASS`** (`test_academy_wave1.mjs` mới), `verify_scenic_maps.mjs` PASS; kiểm thử live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404**): mở Học Viện từ Menu chính không còn bị che, bấm trực tiếp tab CEFR mượt, `#quiz` trong trận hiển thị đủ `#qtext` + `🔊` + `🐢 0.7x` + `#timernum`.

---

## 0I. Tinh chỉnh M8+++ (Sửa lỗi `✕` modal, Walkmask đa giác 7/7 bản đồ & Cổng dịch chuyển khu vực Boss)
- **Sửa click-through nút `✕ Đóng [Esc]` & tràn viền `Cây Kỹ Năng [K]`:**
  - `modalManager.js`: `popModal()` ghi `lastModalEscTs = performance.now()`.
  - `bagAndBestiary.js`, `progressionScreens.js`, `craftingModal.js`: `stopPropagation()` cho `pointerdown` trên overlay và `click` nút đóng.
  - `MapNavigation.js` & `ScenicMapBase.js`: chặn toàn bộ 10 nút HUD Phaser (`mapBtn`, `quickBag`, `quickSkill`, `quickParty`, `quickCraft`, v.v.) và `exitBtn`/`promptText` khi `isAnyDomModalOpen() || wasModalClosedRecently(300)`.
  - `styles.js`: thêm `flex-wrap: wrap` cho `.ml-party-top`, `.blasp-head`, `.blasp-head-right`; thu gọn `.blasp-title` / `.sk-points` để nút `✕ Đóng [Esc]` nằm gọn trong khung vàng.
- **Xây lại toàn bộ 7 walkmask (`game/scripts/generate_walkmasks.py` v2 → `walkmask_<zone>.json`):**
  - Chuyển từ phân loại HSV lỗi sang raster hóa **chặn mặc định (`0`) bằng polygon/polyline/ellipse đúng địa hình thật** (`1450×216` → lưới `182×27` ô `32×32`).
  - Mở chính xác đường đá/bậc thang (`Thần Giới` đại thang `x=3860..4400`), quảng trường Chợ Mây, cầu cong/cầu treo/cầu ván chữ thập và đấu trường Boss; chặn cứng mây trời, vực sâu, dung nham, mặt hồ và nóc nhà.
- **Thêm/căn cổng dịch chuyển ngay cạnh cửa Boss cuối cả 7/7 bản đồ:**
  - `LangKhoiDauScene.js`: thêm `lkd_to_sm_portal` ngay trên bệ đá cổ ngữ phát sáng xanh `(5210, 330)` (`🌀 Cổng Cổ Ngữ → Sơn Môn`), giữ song song lối đường Đông `lkd_to_sm` `(5640, 465)`.
  - `SonMonPreviewScene.js`: dời `sm_to_tl` vào cổng đá rêu `(5545, 570)`.
  - `TrucLamScene.js`: dời `tl_to_hn` vào vòm cổng cổ `(5525, 520)`.
  - `TangKinhCacScene.js`: dời `hn_to_ts` ra lối bậc đá cạnh đàn 8 trụ `(5590, 470)`.
  - `TuyetSonScene.js`: dời `ts_to_mv` vào cửa hang đầu sói phát sáng xanh `(5505, 525)`.
  - `MaVucScene.js`: dời `mv_to_tg` vào tâm cổng xoáy vàng `(5635, 455)`.
  - `ThienGioiScene.js`: thêm `tg_boss_portal` `(5690, 550)` (`✨ Cổng Vạn Giới`, gọi `this.__openWorldMap?.()`).
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2141.27 KiB`), `node --test` 5 suite **`26/26 PASS`**, `verify_scenic_maps.mjs` PASS; trình duyệt live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404**) xác nhận đủ `✕` đóng sạch không click-through, walkmask chặn đúng lan can mây/hồ, `🌀 Cổng Cổ Ngữ → Sơn Môn`, `🔥 Vào Ma Vực` và `✨ Cổng Vạn Giới` hoạt động mượt.

---

## 0H. Tinh chỉnh M8++ (Sửa NPC đứng nóc/bàn/lan can, Thuyền trùng `Hồ Nguyệt`, Tâm 7/7 Boss & Quái trận đông 3–4 địch)
- **Trận đa quái (`ScenicMapBase.js`):** Mở rộng `spawnScenicPatrol` nhận `groupObjs` (hoặc tự ghép 2 đồng đội cùng vùng / cùng loài khi không truyền), giới hạn `<= 4` quái/trận.
- **Sửa dứt điểm các vị trí lệch người dùng báo:**
  - `ThienGioiScene.js`: dời 5 NPC Chợ Mây xuống sàn cẩm thạch trống (`tg_guard_1` `1735,615`, `tg_guard_2` `2020,445`, `tg_scholar_1` `1840,500`, `tg_vendor_1` `2060,585`, `tg_vendor_2` `2110,465`); dời `tg_obs_1` rời lan can về lối đá `(3475,535)` và `tg_obs_2` vào tâm đài trăng `(3635,225)`; dời đàn cá koi & cá nhảy từ bãi cỏ xuống đúng giữa hồ ngọc (`3710,685` & `3630,725`); dời `tg_endless_trial` về đầu cầu `(5265,515)`; đưa **`Cổ Ngữ Thần Long`** vào đúng tâm vòng Thái Cực `(5545,555)`.
  - `TangKinhCacScene.js`: dời `hn_vendor` xuống sân đá `(1215,415)`; **bỏ sprite thuyền trùng** ở Bến Trăng (gắn đèn hoa đăng tương tác thẳng vào thuyền vẽ sẵn `1165,575`) và dời thuyền `hn_boat_1` ra vùng nước sen thoáng `(2335,680)` cách xa cầu gỗ; đưa **`Nguyệt Giao Long`** vào đúng tâm vòng xoáy 8 trụ `(5240,505)`.
  - `SonMonPreviewScene.js`: đưa **`Thạch Khổng Lồ`** vào tâm vòng phép tím Bát Quái `(4855,515)`, dời `sm_mage` sang rìa trái `(4685,435)`.
  - `LangKhoiDauScene.js` (`4940,455`), `TrucLamScene.js` (`5110,425`), `TuyetSonScene.js` (`5385,535`), `MaVucScene.js` (`5040,465` + 2 tế sư đối xứng `4860,525` & `5225,525`): căn cả **7/7 Boss** vào đúng tâm đài tế / cửa hang / sơn trại.
  - Tăng mật độ tuần tra ngoài bản đồ cả 7/7 vùng: `Làng Khởi Đầu` (7), `Sơn Môn` (8), `Trúc Lâm` (7), `Hồ Nguyệt` (7), `Tuyết Sơn` (8), `Ma Vực` (8), `Thần Giới` (5).
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2140.04 KiB`), 5 suite **`26/26 PASS`**, `verify_scenic_maps.mjs` PASS; trình duyệt live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404**) xác nhận `Sơn Môn`, `Hồ Nguyệt`, `Thần Giới` đều sạch & vào trận **`Cổ Ngữ Thần Long` (`Địch 3/3` vs `Đội ta 4/4`)** hoạt động hoàn hảo.

---

## 0G. Nâng cấp Toàn diện — M8+ (NPC Tiên Cung / Ma Vực `24/24`, `+16` Icon Vật phẩm, 100% Tương tác & UI/HUD Thống nhất)
- **5 NPC V3 hoạt ảnh mới (Google Flow `Nano Banana 2.1`, `0 tín dụng`, tổng `24/24`, `384×96`, `mag=0`, `half=0`, `foot_y=90`):**
  - `Thần Giới`: `celestial_guard` (Thiên Binh Kim Giáp), `celestial_immortal` (Tiên Nhân Bạch Y), `celestial_vendor` (Tiên Nữ Ngọc Các).
  - `Ma Vực`: `demon_guard` (Hắc Giáp Chiến Sĩ), `demon_warden` (Pháp Sư Kết Giới lam).
- **16 icon vật phẩm/trang bị/chế tạo mới (`128×128` RGBA, `mag_px=0`, từ 2 lưới 4×2 Google Flow):** `crown_gold`, `crown_rune`, `pants_silk`, `boots_cloud`, `boots_frost`, `ring_jade`, `wings_gold`, `wings_celestial`, `wood_pine`, `fish_jade`, `herb_moon`, `ore_spirit`, `sword_wind`, `armor_frost`, `vial_qi`, `letter_seal` — gắn đầy đủ vào `equipment.js`, `openWorldSystems.js`, và `data/items.js`.
- **100% NPC tương tác được & bố cục chuẩn 1:1 theo 7 video Drive (`cac map game`):**
  - Mọi `spawnActionNpc` trên cả 7/7 cảnh đều có `name`, `dialog`/`onTrigger`, và `greet` (lời thoại Việt + từ vựng tiếng Anh tự nhiên) + **bong bóng chào hỏi `0 GC`** (`cooldown 12s/NPC`) trong `ScenicMapBase.js`.
  - Xóa sạch toàn bộ NPC ngồi thiền/tập võ chắn lối đi chính bạch ngọc `Thần Giới`, đặt 2 Tiên Ông Kỳ Đạo đúng hai ghế đá quanh bàn cờ vây; dời `sm_disc_5` (quét sân) xa đèn đá & `sm_disc_6` vào trong sân Thái Cực `Sơn Môn`; dời `hn_fish_2` lên đúng cầu gỗ bến thuyền & `hn_sweep` ra sân thoáng `Hồ Nguyệt`; làm sạch `Ma Vực`, `Làng Khởi Đầu`, `Trúc Lâm`, `Tuyết Sơn` (chốt sau kiểm định ảnh 1:1 `5800×864` + `walkmask`).
- **Thống nhất HUD & 4 Modal RPG:**
  - `MapNavigation.js` & `ScenicMapBase.js`: gom 5 nút phải vào **1 khung Menu Dock Tiên Hiệp** ngay dưới minimap, căn thẳng `⛩ Về Làng`, gom 4 nút góc dưới phải vào **1 capsule bar**.
  - `bagAndBestiary.js`, `progressionScreens.js`, `craftingModal.js`, `styles.js`: thêm **thanh chuyển 1-click** giữa `Hành trang [I]` / `Kỹ năng [K]` / `Chế tạo [C]` / `Bản đồ [M]`; tách `Đội hình (4/4)` thành 2 hàng (tỉ lệ cột `1fr 1fr 1fr 1.32fr 1fr` để hiển thị đủ tên `Pháp Sư Cổ Ngữ`); gắn icon thật vào từng nguyên liệu trong `Lò Rèn & Đài Đan [C]`.
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2135.46 KiB`), `node --test` 5 suite **`26/26 PASS`**, `verify_scenic_maps.mjs` PASS (`24/24 v3Npc`), trình duyệt live `http://localhost:8000/` (**`0` console errors, `0` HTTP 404, `0` ảnh lỗi** trên `Làng Khởi Đầu`, `Sơn Môn`, `Hồ Nguyệt`, `Ma Vực`, `Thần Giới`, cả 4 modal và hộp thoại NPC `Tiên Nữ Đan Phường`).

---

## 0F. Nâng cấp Toàn diện — M7+ (17 Hành động NPC, Phân khu 7/7 bản đồ & Sprite động `v3NpcAnim` 10/10 — Hoàn thành 100%)
- **Hành động NPC không cấp phát (`ScenicMapBase.js`):** Tự động nạp strip động 4 khung có sẵn trong `assets/npc/anim/` khi dùng `extraNpcStand`, thêm hỗ trợ `SAMPLE_ASSETS.v3NpcAnim` (`96×96` mỗi khung), viết lại đủ **17 hành động** (`martial`, `forge`, `mine`, `harvest`, `fish`, `sweep`, `vendor`, `read`, `chess`, `campfire`, `meditate`, `mage`, `guard`, `patrol`, `water_carry`, `fly`, `breathe`) bằng hiệu ứng cấp phát sẵn (vệt chém, tia lửa rèn, mảnh pha lê, sóng & phao câu, khói trà, vòng thiền/pháp trận — 0 GC allocation, đầy đủ camera culling) và đồng bộ nhãn/vòng tương tác cho NPC đi tuần (`patrol`/`water_carry`).
- **Phân khu & Kiểm tra trực quan 1:1 (`5800×864`) trên 7/7 bản đồ:**
  - `LangKhoiDauScene.js` (21 NPC), `SonMonPreviewScene.js` (17 NPC), `TrucLamScene.js` (19 NPC), `TangKinhCacScene.js` (16 NPC), `TuyetSonScene.js` (17 NPC), `MaVucScene.js` (15 NPC), `ThienGioiScene.js` (16 NPC).
  - Kiểm thử live phát hiện `tg_gardener` và `tg_med_1` tại `Thần Giới` đứng trong/sát mép Hồ Cá Koi phía trên → đã dời `tg_gardener` (`x: 760, y: 500, dx: 110`), `tg_med_1` (`x: 965, y: 495`), `tg_med_2` (`x: 1065, y: 485`) xuống sân bạch ngọc khô phía Nam hồ và chụp lại xác nhận sạch cả 2 hồ koi (`FPS: 37 · Max: 40.3ms · Cull: 21/35`).
- **Trọn bộ `10/10` Sprite động V3 (`game/scripts/process_v3_npc_anim.py`, `game/public/assets/v3/npc/anim/`):**
  - **6 khung (`576×96`, `mag=0`, `half=0`, `foot_y=90`):** `blacksmith` (Google Flow), `martial` (`image-generator`), `farmer` (Google Flow), `fisherman` (Google Flow), `miner` (Google Flow).
  - **4 khung (`384×96`, `mag=0`, `half=0`, `foot_y=90`):** `tea_vendor`, `mage`, `chess_elder`, `peach_fairy`, `cultist` (đều từ Google Flow `Nano Banana 2.1`, đã vá sạch dấu sao Flow trên cổ chân F4 của `cultist` và lau hạt rác ở `farmer` F4 / `miner` F6).
  - Đã khóa chặt test `test_living_villages.mjs` kiểm tra đúng **10/10** file, header PNG hợp lệ và đúng kích thước `(frames * 96) × 96`.
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2111.31 KiB / gzip 528.27 KiB`), `node --test` 5 file (`test_battle_rules`, `test_battle_sheets`, `test_living_villages`, `test_walkmask`, `test_perf_rules`) **`24/24 PASS`**, `verify_scenic_maps.mjs` PASS. Trình duyệt thật (`http://localhost:8000/`) qua **5 vùng** (`Làng Khởi Đầu`, `Hồ Nguyệt`, `Tuyết Sơn`, `Ma Vực`, `Thần Giới`): **`0` console errors**, **`0` uncaught exceptions**, **`0` HTTP 404/500**, cả **`10/10`** `assets/v3/npc/anim/v3_npc_*_anim.png` đều **`HTTP 200 OK`**.
- **Hoàn thiện polish cuối (2 lỗi UI phụ + căn lại NPC 4 vùng):**
  - `bagAndBestiary.js`: bỏ tải `assets/ui/slot_*.png` không tồn tại, vẽ thẳng inline SVG `SLOT_SVGS[sl.id]` → **0 HTTP 404** khi mở modal **`Đội hình & Nhân vật`**.
  - `BattleScene.js` & `styles.js`: dời `heroSlots[3]` (`Pháp Sư Cổ Ngữ`) sang `{ x: 965, y: 468 }`, chỉnh `.spbtn.pos-{pot,guard,basic}` & xóa khối CSS trùng lặp ở dòng `274–278` → kiểm thử live `735×634` xác nhận **`⚔ Đánh` tách sạch thanh HP `Pháp Sư Cổ Ngữ`**.
  - `TuyetSonScene.js` / `SonMonPreviewScene.js` / `MaVucScene.js` / `ThienGioiScene.js`: đưa toàn bộ NPC chợ `Tuyết Sơn` & `Sơn Môn` ra trước mái lều/sát 2 đe rèn thật (kiểm chứng live OK), đổi `mv_water` (`miner`) sang `action: 'mine'` đứng yên vung cuốc và `tg_guard_1` (`martial`) sang `action: 'martial'`.
- **M7++ — 9 bộ sprite động NPC nghề mới (Google Flow `Nano Banana 2.1`, `0 tín dụng`, nâng tổng lên `19/19`) & phân khu 100% NPC hoạt ảnh thật:**
  - **9 bộ mới (`mag=0`, `half=0`, `foot_y=90`, đã tự xuất kèm chân dung F0 & lau hạt rác):** `soup_chef` (4f), `sweeper` (4f), `meditator` (4f), `herbalist` (4f), `calligrapher` (4f), `woodcutter` (6f), `yak_herder` (4f), `demon_alchemist` (4f), `celestial_musician` (4f).
  - **Sửa triệt để di chuyển khựng & đồng bộ VFX theo đúng frame (`ScenicMapBase.js`):** `Linear` walk mượt (`hold: 550ms`) cho `thon_truong`/`tieu_thuong`; bỏ trượt đất/nhún nhảy ở sprite không có walk-sheet; bỏ rung/nghiêng/bay chân với sprite V3 vẽ tay; đồng bộ tia chém/đe rèn/mỏ pha lê/hái đào/chặt củi/giã thuốc/tỳ bà/vòng đỏ tím `cultist`/chấm vàng bàn cờ `chess_elder` (`dir = -1`) đúng `v3CycleMs`.
  - **Tuyển chọn lại 7/7 vùng — xóa toàn bộ NPC tĩnh đứng đơ, chia đặc trưng rõ từng vùng:** `Làng Khởi Đầu` (14 NPC: 2 lò rèn thật Bắc/Nam + phở + võ đường + ruộng lúa/suối), `Sơn Môn` (10 NPC: Thái Cực võ đài + thiền + trà quán thác), `Trúc Lâm` (13 NPC: dược sư giã cối xanh + bến câu thác đôi), `Hồ Nguyệt` (11 NPC: thư pháp + cờ vây + cầu gỗ hồ sen), `Tuyết Sơn` (11 NPC: tiều phu + yak herder + 5 thợ mỏ pha lê), `Ma Vực` (10 NPC: luyện đan + khiên + đàn tế cultist), `Thần Giới` (12 NPC: tiên đào + tỳ bà + thiền + thư pháp + kỳ đạo, 2 hồ koi sạch).
  - **Kiểm định:** `test_living_villages.mjs` khóa luật **100% animated NPCs + `19/19` PNG headers**; `npm.cmd run build` + 5 test suite **24/24 PASS**, `verify_scenic_maps.mjs` PASS, trình duyệt live **7/7 vùng** **`0` console errors**, **`0` HTTP 404/500** (`19/19` `v3_npc_*_anim.png` HTTP `200 OK`). Đã chỉnh nhẹ `ts_wood_2` sang `(645, 390)` để thoáng mái hiên nhà gỗ `Tuyết Sơn`.

---

## 0E. Nâng cấp Toàn diện — Mục 9 (Hiệu năng, `roundPixels` & FPS / Max `ms` HUD — Hoàn thành)
- **Loại bỏ cấp phát trong `update()`:**
  - `MapNavigation.js`: thay `scene.add.image/circle` + `tweens.add` + `destroy()` trong `spawnDust` và `spawnWaterWake` bằng **object pool cố định** (`18` dust + `18` mote + `4` water wake rings) cập nhật thuần theo `dtSec` → `0` cấp phát GC khi đi bộ, chạy `Shift` hoặc bay `Ngự Kiếm [F]`.
  - `ScenicMapBase.js`: gỡ khối bụi chân `scene.add.circle` trùng lặp trong `updateScenicScene`; tiết lưu vòng quét camera culling (`>= 90 ms` hoặc cuộn `>= 28 px`); bỏ vòng quét `cullables` trùng trong `MapNavigation.js` (`scene.__scenicOwnsCulling = true`).
- **Làm tròn pixel & `delta`:** bật `roundPixels: true` trong `main.js` và `cameras.main.roundPixels = true` trong `ScenicMapBase.js`; xác nhận cả 7 scene truyền `delta` vào `updateScenicScene(this, delta)` (`test_perf_rules.mjs`).
- **HUD `FPS · Max ms · Cull [F3]` bật mặc định (`MapNavigation.js`):** bộ đệm vòng `Float32Array(180)` bỏ qua `1.2s` khởi tạo scene, đo thực tế `performance.now()` khi di chuyển, nhấn **`F3`** ẩn/hiện mượt.
- **Kết quả đo trực tiếp 7/7 vùng trên WebView kiểm thử (`http://127.0.0.1:8000/`, `Console errors = 0`, `HTTP 404/500 = 0`):**

| Vùng | FPS (WebView) | Max ms | Camera Cull | Ghi chú |
| --- | :---: | :---: | :---: | --- |
| 1. `Làng Khởi Đầu` | `33` | `61.2ms` | `15/42` | Test `[F3]` ẩn/hiện OK |
| 2. `Sơn Môn` | `37` | `45.2ms` | `15/38` | `<= 50 ms` |
| 3. `Trúc Lâm` | `35` | `42.7ms` | `19/39` | `<= 50 ms` |
| 4. `Hồ Nguyệt` | `39` | `31.2ms` | `13/33` | `<= 50 ms` (mượt nhất) |
| 5. `Tuyết Sơn` | `38` | `39.0ms` | `18/38` | `<= 50 ms` (đã test `Ngự Kiếm [F]`) |
| 6. `Ma Vực` | `32` | `64.6ms` | `17/37` | Đã test `Ngự Kiếm [F]` (khiên + dung nham) |
| 7. `Thần Giới` | `36–37` | `37.5ms` | `17/35` | `<= 50 ms`, test `[F3]` ẩn/hiện OK |

*(Lưu ý: WebView kiểm thử chạy sandbox software-composite nên FPS trần thấp hơn GPU thật ~32–39 FPS; `5/7` vùng đã `Max <= 50 ms` ngay trên WebView, còn 2 vùng đông VFX nhất đạt `61–65 ms`.)*
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2092.46 KiB`), `node --test scripts/test_battle_rules.mjs scripts/test_living_villages.mjs scripts/test_walkmask.mjs scripts/test_perf_rules.mjs` **`20/20 PASS`**.

---

## 0D. Nâng cấp Toàn diện — Mục 8 (Walkable Mask 7 panorama & `[F2]` Editor — Hoàn thành)
- **Dữ liệu mặt nạ `32×32 px` (`182×27`, `game/scripts/generate_walkmasks.py`):** Phân tích HSV/texture trực tiếp từ 7 panorama `4800×715` kết hợp khóa cứng vùng nguy hiểm (sông/hồ, vực sâu, dung nham, biển mây, mái nhà, chuồng gà, chuồng yak) và mở chính xác từng mặt cầu (`missing_anchors = []` trên cả 7/7 map):
  - `lang_khoi_dau`: `67.3%` đi được / `32.7%` bị chặn.
  - `son_mon`: `75.8%` đi được / `24.2%` bị chặn.
  - `truc_lam`: `67.0%` đi được / `33.0%` bị chặn.
  - `ho_nguyet`: `30.8%` đi được / `69.2%` bị chặn.
  - `tuyet_son`: `52.3%` đi được / `47.7%` bị chặn.
  - `ma_vuc`: `48.0%` đi được / `52.0%` bị chặn.
  - `thien_gioi`: `61.0%` đi được / `39.0%` bị chặn.
- **Va chạm & trượt mép mượt (`game/src/scenes/walkMask.js` + `ScenicMapBase.js`):**
  - Chặn cứng tuyệt đối cả khi đi thường, giữ **`Shift` chạy nhanh** lẫn bật **`Ngự Kiếm [F]`**.
  - Chia sub-step `6 px` chống xuyên lan can mỏng + trượt mượt X/Y & corner-nudge dọc mép cầu/vách.
  - Bóng tiếp xúc đậm `alpha=0.72` lệch dưới-phải + quầng sáng đèn/lửa nhấp nháy tự nhiên.
- **Chế độ Debug & tô trực tiếp **`[F2]`** (`game/src/scenes/walkMaskEditor.js`):** Phủ lưới bán trong suốt **xanh lá** (đi được) / **đỏ** (bị chặn), giữ chuột trái/phải để tô cỡ cọ `1×1 / 2×2 / 3×3`, `↩ Hoàn tác`, `💾 Lưu nháp`, `📥 Xuất JSON` (tải file `walkmask_<zone>.json` + clipboard), `🔄 Reset gốc`.
- **Kiểm định:** `npm.cmd run build` PASS (`67 modules`, `2091.02 KiB`), `node --test scripts/test_battle_rules.mjs scripts/test_living_villages.mjs scripts/test_walkmask.mjs` **`18/18 PASS`**. Trình duyệt thật (`http://127.0.0.1:8000/`): **Console errors `0`**, **HTTP 404/500 `0`**, đã thử tô/hoàn tác/xuất JSON (`walkmask_lang_khoi_dau.json` `5090 bytes`) và xác nhận **`Ngự Kiếm [F]`** bị chặn đúng mép đỏ tường nhà `Làng Khởi Đầu` và sông dung nham `Ma Vực`!

---

## 0C. Nâng cấp Toàn diện — Mục 7 (Làng sống, Chuẩn 3/4 & Camera Culling — Hoàn thành)
- **Chuẩn tỉ lệ 3/4 thống nhất (`ScenicMapBase.js`):** Mọi NPC quy về `UNIFIED_NPC_HEIGHT = 76 px` khớp 1:1 với nhân vật chính (`64 × 1.18 ≈ 75.5 px`), bóng đổ lệch dưới-phải theo hướng sáng trên-trái toàn game.
- **Đa dạng NPC & bỏ lỗi lặp đệ tử Sơn Môn (`test_living_villages.mjs`):**
  - `LangKhoiDauScene`: **21 NPC**, **17 ngoại hình riêng** (`Thôn Trưởng` & `Tiểu Thương` dùng anim `walk_E/walk_W` thật).
  - `SonMonPreviewScene`: **17 NPC**, **17 ngoại hình riêng** (thay hoàn toàn 7 đệ tử lặp cũ).
  - `TrucLamScene`: **17 NPC**, **18 ngoại hình** (gồm gấu trúc & 4 gà).
  - `TangKinhCacScene`: **16 NPC**, **15 ngoại hình riêng**.
  - `TuyetSonScene`: **17 NPC**, **13 ngoại hình riêng** (gồm 5 bò yak & 4 thợ mỏ).
  - `MaVucScene`: **15 NPC**, **13 ngoại hình riêng**.
  - `ThienGioiScene`: **16 NPC**, **15 ngoại hình riêng** (gồm 4 hạc trắng & cá koi).
- **Sửa vị trí NPC/pet/portal từ kiểm định ảnh trực tiếp:** hạ trẻ em/lữ khách xuống sân đá `Làng Khởi Đầu`, đưa 3 NPC `Sơn Môn` khỏi mái cổng xuống đường đá, đặt 4 gà đúng nền rơm & dời trẻ em khỏi mái chuồng `Trúc Lâm`, căn lại lửa trại & thợ rèn `Tuyết Sơn`, dời cáo trắng khỏi bàn cờ & 2 tiên ông khỏi hồ sen `Thần Giới`, tăng độ rõ cột cờ `spawnAmbientBanner`.
- **Camera culling chặt chẽ:** `registerCullable` tự ẩn object, tạm dừng tween, anim & timer cho toàn bộ VFX, NPC, thú nuôi, khói, cờ và quái ngoài camera (`scene.__cullingStats`).
- **Sửa wrap `#quiz` (`styles.js`):** câu hỏi đọc CEFR B2 nhiều dòng không còn đè tiêu đề trong khung `#quiz`.
- **Kiểm định:** `npm.cmd run build` PASS, `node --test scripts/test_battle_rules.mjs scripts/test_living_villages.mjs` **`16/16 PASS`**, kiểm định trình duyệt live **5/7 vùng** (`Làng Khởi Đầu`, `Sơn Môn`, `Trúc Lâm`, `Tuyết Sơn`, `Thần Giới`): **Console errors `0`**, **HTTP 404/500 `0`**.

---

## 0B. Nâng cấp Toàn diện — Mục 5 & Mục 6 (Hoàn thành & Nghiệm thu trên trình duyệt)

### M5 — Hiệu ứng & âm thanh riêng cho từng loại quái / Boss + Cảnh báo Boss + Khiên Cổ Ngữ CEFR
- **`game/src/data/monsters.js`:** Khai báo `MONSTER_COMBAT_FX_ARCHETYPES` gồm **9 nhóm loài** (`boar`, `blade`, `claw`, `slam`, `venom`, `water`, `ice`, `fire`, `thunder`) với `{ archetype, attackVfx, projectile, hitVfx, deathVfx, sfx, color, style }` gắn rõ lên toàn bộ `MONSTERS`, `BOSS_THANH_TRUC_XA_VUONG`, `BOSS_NGUYET_GIAO` và `V3_VIDEO_ROSTER` (21/21).
- **`game/src/audio.js`:** Thêm `monsterSfx(kind)` tổng hợp Web Audio riêng cho cả 9 nhóm loài + `iceSkill`, `thunderSkill`, `fireSkill`, `poisonSkill`, `shieldCast`, `evade`, `telegraph`.
- **`game/src/vfx.js` & `game/src/Fighter.js`:** Thêm `playMonsterCombatFx()` (cỡ nhân vật, không che màn), `playDeathVfx()` riêng từng loài, `setTelegraphDanger()` vẽ vòng đỏ nhấp nháy + nhãn `⚠ NGUY HIỂM!` dưới chân mục tiêu trước đòn nặng của Boss, và `shieldShatter()` (hit-stop `110 ms` + rung camera + nổ vàng).
- **`game/src/game.js` & `game/src/battleRules.js`:** Khi Boss `<= 50% HP` dựng Khiên Cổ Ngữ gắn nhãn **CEFR theo vùng** (`A1` Làng Khởi Đầu/Sơn Môn, `A2` Trúc Lâm, `B1` Hồ Nguyệt, `B2` Tuyết Sơn/Ma Vực, `C1` Thiên Giới). Trả lời đúng phá vỡ khiên, gây sát thương `15%` max HP và khựng Boss `+35 TU`. Đã dọn `setTelegraphDanger(false)` ngay trong `end()` khi trận kết thúc.

### M6 — Bộ kỹ năng riêng đầy đủ cho 5 tướng & Thanh kỹ năng động
- **`game/src/characters.js` & `game/src/battleRules.js`:** Cập nhật chuẩn `HERO_BALANCE` + đủ 3 chiêu (`2/3/5` Linh Khí) + 1 Tuyệt kỹ (`100%` Nộ) cho cả 5 tướng:
  - **Kiếm Khách (Kiếm):** *Song Kiếm Hợp Bích* (2 nhát `1.3×`), *Vạn Kiếm Quy Tông* (`2.0×` chia đều), *Nhất Kiếm Đoạt Hồn* (`3.0×`, `<30% HP` `3.6×`), Ult *Thiên Ngoại Phi Tiên* (`4.5×`).
  - **Đạo Sĩ (Lôi):** *Lôi Phù* (`1.3×`, `+10 TU`), *Bát Quái Hộ Trận* (khiên `20% HP` cả đội), *Cửu Thiên Lôi* (`3.0×`, lan `30%`), Ult *Thái Cực Sinh Sinh* (hồi `35% HP` cả đội + xóa Độc/Băng).
  - **Nữ Hiệp (Băng):** *Hàn Mai Kiếm* (`1.3×`, `+15 TU`), *Băng Vũ* (`2.0×` chia đều, `+10 TU`), *Tuyết Liên Trảm* (`3.0×`, đóng băng 1 lượt / Boss `+20 TU`), Ult *Tuyết Nguyệt Vô Ngân* (`3.5×` chia đều, đội `-15 TU`).
  - **Pháp Sư Cổ Ngữ (Hỏa):** *Hỏa Tự* (`1.3×`, cháy 2 lượt), *Liệt Diễm Trận* (`2.0×` chia đều), *Phần Thiên Chú* (`3.0×`, `3.5×` nếu đang cháy), Ult *Vạn Ngữ Thiên Hỏa* (`4.0×` chia đều).
  - **Ảnh Vệ (Độc):** *Độc Nhận* (`1.3×`, độc 3 lượt), *Ảnh Bộ* (`2.0×` địch ít máu nhất, né đòn kế), *Đoạt Mệnh Liên Trảm* (5 nhát `3.0×` + nổ độc), Ult *Vô Ảnh Sát* (`4.0×`, hạ địch hồi `50%` Nộ).
- **`game/src/ui.js` & `game/src/ui/styles.js`:** `setHeroKit()` cập nhật động tên/icon/chi phí/tooltip trên cả `#actionbar` (C1–C3) và `#ultbtn`, hiển thị đầy đủ huy hiệu trạng thái (`Khiên`, `Né đòn kế`, `Cháy`, `Độc`, `Đóng băng`).

### Bằng chứng kiểm định trình duyệt (`http://127.0.0.1:8000/`)
- `npm.cmd run build`: PASS (`65 modules`, `2064.87 KiB / gzip 517.25 KiB`).
- `node --test scripts/test_battle_rules.mjs`: **`15/15 PASS`** (`138 ms`).
- **Console errors: `0`**, **Uncaught exceptions: `0`**, **HTTP 404/500: `0`** (`50/50` requests OK).
- **Trận thật Boss `Ma Vương Liệt Diễm` (`680/680 HP`):**
  - Thanh kỹ năng đổi động chính xác qua 3 tướng (`Nữ Hiệp`, `Kiếm Khách`, `Đạo Sĩ`), không đè `#quiz`.
  - `☯ Bát Quái Hộ Trận` tạo `🛡 Khiên (32)` và hấp thụ sát thương Boss còn `🛡 Khiên (5)` (`169/169 HP` nguyên vẹn).
  - Boss dựng vòng cảnh báo đỏ `⚠ NGUY HIỂM!` trước đòn nặng.
  - Ở `332/680 HP` (`<= 50%`), Khiên Cổ Ngữ `CEFR B2` bật → bấm `🛡 Phá Khiên Boss!` → trả lời đúng → phá vỡ khiên **`-102 HP`**, `+35 TU` stagger → thắng **`CHIẾN THẮNG`** (`Điểm 1820 · Combo max 6 · 11/20`).

---

## 0A. Nâng cấp Toàn diện — Mục 3 & Mục 4 Pilot (`Ma Đao Thủ` + `Nữ Hiệp`) — Chờ duyệt

### Asset sprite sheet thật `64×64` (`alpha=[0,255]`, `magenta_px=0`, `foot_y=60`, `NEAREST`)
- **`Ma Đao Thủ` (`game/public/assets/sheets/monsters/ma_dao_thu/`):**
  - `idle.png` (4f `256×64`), `walk.png` (6f `384×64`), `attack.png` (6f `384×64` chém đao vòng cung đỏ), `hit.png` (2f `128×64`), `death.png` (6f `384×64` ngã gục rơi đại đao).
  - Nguồn: Google Flow `Nano Banana 2.1` (`0 tín dụng`, nền `#FF00FF`, tắt `Agent`) → hậu kỳ qua `game/scripts/process_pilot_sheets.py`.
- **`Nữ Hiệp` (`game/public/assets/sheets/heroes/nu_hiep/`):**
  - `idle.png` (4f `256×64`), `walk.png` (6f `384×64`, 1 kiếm bạc sạch), `attack.png` (6f `384×64` vệt chém băng xanh, đã tách sạch đầu kiếm F3/F4), `hit.png` (2f `128×64`), `death.png` (6f `384×64` gục xuống cạnh kiếm).
  - Nguồn: Google Flow `nh_attack` (`0 tín dụng`) + `image-generator` (do Flow dính bot-check ở ảnh cuối, tuân thủ không vượt CAPTCHA).

### Cải tiến BattleScene, Fighter & Overworld (`BattleScene.js`, `BattleStageLayers.js`, `vfx.js`, `Fighter.js`, `ScenicMapBase.js`, `MaVucScene.js`)
- **Bỏ hẳn dải sương trắng ngang sàn đấu:** xóa `this.buildFog()` trong `BattleScene.js` & tắt `this.mists` trong `vfx.js`.
- **Dịu nền sàn đấu:** thêm `dimScrim` (`0x090d16`, alpha `0.26`) trong `BattleStageLayers.js`.
- **Căn lại đội hình:** `heroSlots` (`y: 274/312/492/515`) tách rõ tên `Kiếm Khách` khỏi đầu `Nữ Hiệp`.
- **Nhịp đánh & cảm giác thật:** hit-stop `65–80 ms`, camera zoom mượt `'Sine.easeOut'`/`'Sine.easeInOut'` (sửa lỗi `this.ease is not a function`), bóng tiếp xúc đậm `alpha=0.72` co giãn theo độ cao, dọn sạch `idleTween` tránh `Ma Đao Thủ` bị thu nhỏ khi idle.
- **Quái ngoài bản đồ (`ScenicMapBase.js`, `MaVucScene.js`):** bỏ trượt ngang cho quái đi bộ, gắn thói quen đứng canh theo loài (`guard`/`beast`/`ambush`/`float`/`boss`), `Ma Đao Thủ` phát `idle` 4 khung thật trên map Ma Vực; khi khiêu chiến hiện dấu **`!`** + chồm người + chớp trắng; mượt tăng/giảm tốc & đồng bộ tốc độ bước với `Shift` + bụi chân.

### Bằng chứng kiểm định trình duyệt (`http://127.0.0.1:8000/`)
- `npm.cmd run build`: PASS (`65 modules`, `2036.44 KiB / gzip 509.08 KiB`).
- `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: `19/19 PASS`.
- **Console errors: `0`**, **HTTP 404/500: `0`**.
- **Chuỗi 5 ảnh lượt đánh `Nữ Hiệp` vs `Ma Đao Thủ`:** `Ma Đao Thủ` đứng canh trên map + `!` → Battle Idle (đủ cỡ `148px`, không đè chữ, không sương trắng) → `Nữ Hiệp` lao chém `-17` & lùi về idle → `Ma Đao Thủ` phản công `-28` & lùi về idle → `death` 6 khung ngã gục rơi đao & **`CHIẾN THẮNG`** (`Điểm 1115`, `Combo max 6`, `6/6` đúng).

---

## 0. Nâng cấp Toàn diện — Mục 1 & Mục 2 (Hoàn thành & Nghiệm thu trên trình duyệt)

### Nguyên nhân gốc đã sửa dứt điểm
1. **Combat deadlock sau trận trước (`game/src/game.js`):** `end()`/`fleeBattle()` đặt `this.state = 'ended'` nhưng `start()` không reset `this.state`, khiến `stepNextTurn()` thoát ngay ở dòng đầu (`#turnorder` rỗng, `#quiz` kẹt `idle-turn`). Đã reset `this.state = 'starting'`, `this.actionLock = false`, `timeScale = 1`, chuẩn hóa `topic` `'all' -> 'Tất cả'`, và bọc lỗi bằng `console.error` rõ ràng (không nuốt lỗi im lặng).
2. **Race condition khi đánh thức `BattleScene` (`BattleScene.js`, `ScenicMapBase.js`, `MaVucScene.js`, `LangKhoiDauScene.js`):** Bổ sung `BattleScene.runWhenAwake(fn)` chờ sự kiện `'wake'` (kèm bảo vệ `setTimeout` chạy đúng 1 lần) trước khi khởi chạy `start()` / `startSoloMonster()`.
3. **Promise tween có thể treo vô hạn (`Fighter.js`, `Vfx.js`):** Mọi `tw()`, `arc()`, dash tween và VFX tween (`fire-tornado`, `flyDisc`, `swordBarrage`, `wave`) đều giải quyết qua `done()` dùng chung cho `onComplete`, `onStop` và safety timer.
4. **2 lỗi runtime khi tung Tuyệt kỹ & vào trận (`game.js`, `BattleScene.js`, `Fighter.js`):**
   - `vfx.critFlash is not a function` → đổi sang `vfx.critSlashFlash(hexToInt(unit.data.vfxColor))` (`game.js`).
   - `Cannot read properties of null (reading 'cut')` từ listener `this.load.on('progress', ...)` không được gỡ sau khi `label`/`bar` đã `destroy()` → gọi `this.load.off('progress', onProgress)` trong `complete` (`BattleScene.js`), đồng thời bỏ icon dán lơ lửng gây gọi `load.start()` giữa trận (`Fighter.js`).
5. **Mọi quái V3 bị rơi về `enemy_1` (kiếm sĩ áo đen):** Preload đầy đủ `SAMPLE_ASSETS.v3Monsters`, `v3Wildlife`, `v3Bosses` thành `solo_mob_${stem}` trong `BattleScene.preload()`; xóa preload chết `images/bg/stage_{0,1,2}.jpg`; xóa fallback âm thầm về `enemy_1` trong `toBattleMonster()` và `Fighter.setCharacter()` (thiếu texture báo `console.error` rõ ràng). Map `TRUC_LAM_HD_SPRITES` 3/9/16 sang V3 (`monsters.js`).
6. **Chấm hồng trên `Huyết Ma Hộ Pháp` (`MaVucScene.js`):** Xóa `trialCore` vòng tròn hồng đè lên người chiến binh `v3_mob_crypt_brute`.
7. **Cân bằng Boss `Ma Vương Liệt Diễm` (`monsters.js`):** Điều chỉnh từ `920 HP / 44 ATK` về `680 HP / 32 ATK` (khớp `ma_vuc_boss` để đội hình có thể phá Khiên Cổ Ngữ ở `340 HP` và chiến thắng công bằng).

### Bảng ánh xạ Map Sprite ↔ Battle Texture (`V3_VIDEO_ROSTER` 21/21, `MISSING=0`)
| Key | Tên | File Asset (Map & Trận) | Texture Key trong `BattleScene` |
|---|---|---|---|
| `wild_boar` | Lợn Rừng | `assets/v3/wildlife/v3_wild_boar.png` | `solo_mob_v3_wild_boar` |
| `bandit` | Sơn Tặc | `assets/v3/monsters/v3_mob_bandit.png` | `solo_mob_v3_mob_bandit` |
| `boss_bandit_lord` | Thủ Lĩnh Sơn Tặc | `assets/v3/bosses/v3_boss_bandit_lord.png` | `solo_mob_v3_boss_bandit_lord` |
| `grey_wolf` | Sói Xám Núi Đá | `assets/v3/wildlife/v3_wild_grey_wolf.png` | `solo_mob_v3_wild_grey_wolf` |
| `monkey` | Hầu Yêu Cầu Dây | `assets/v3/wildlife/v3_wild_monkey.png` | `solo_mob_v3_wild_monkey` |
| `boss_stone_golem` | Thạch Khổng Lồ | `assets/v3/bosses/v3_boss_stone_golem.png` | `solo_mob_v3_boss_stone_golem` |
| `bamboo_snake` | Rắn Lục Trúc Lâm | `assets/v3/monsters/v3_mob_bamboo_snake.png` | `solo_mob_v3_mob_bamboo_snake` |
| `giant_spider` | Nhện Độc Động Tối | `assets/v3/monsters/v3_mob_giant_spider.png` | `solo_mob_v3_mob_giant_spider` |
| `boss_white_tiger` | Bạch Hổ Linh Vương | `assets/v3/bosses/v3_boss_white_tiger.png` | `solo_mob_v3_boss_white_tiger` |
| `lake_crab` | Cua Tinh Đầm Sen | `assets/v3/wildlife/v3_wild_lake_crab.png` | `solo_mob_v3_wild_lake_crab` |
| `water_wraith` | Thủy Hồn Ánh Trăng | `assets/v3/wildlife/v3_wild_water_wraith.png` | `solo_mob_v3_wild_water_wraith` |
| `boss_moon_dragon` | Nguyệt Giao Long | `assets/v3/bosses/v3_boss_moon_dragon.png` | `solo_mob_v3_boss_moon_dragon` |
| `snow_wolf` | Sói Tuyết | `assets/v3/wildlife/v3_wild_snow_wolf.png` | `solo_mob_v3_wild_snow_wolf` |
| `ice_golem` | Băng Cự Nhân | `assets/v3/monsters/v3_mob_ice_golem.png` | `solo_mob_v3_mob_ice_golem` |
| `boss_ice_yeti` | Tuyết Quái Vương | `assets/v3/bosses/v3_boss_ice_yeti.png` | `solo_mob_v3_boss_ice_yeti` |
| `fire_imp` | Hỏa Quỷ Dung Nham | `assets/v3/monsters/v3_mob_fire_imp.png` | `solo_mob_v3_mob_fire_imp` |
| `skeleton_knight` | Cốt Kỵ Binh | `assets/v3/monsters/v3_mob_skeleton_knight.png` | `solo_mob_v3_mob_skeleton_knight` |
| `crypt_brute` | Ma Đao Thủ | `assets/v3/monsters/v3_mob_crypt_brute.png` | `solo_mob_v3_mob_crypt_brute` |
| `boss_demon_lord` | Ma Vương Liệt Diễm | `assets/v3/bosses/v3_boss_demon_lord.png` | `solo_mob_v3_boss_demon_lord` |
| `golden_guard` | Kim Giáp Thần Binh | `assets/v3/wildlife/v3_wild_golden_guard.png` | `solo_mob_v3_wild_golden_guard` |
| `boss_golden_dragon` | Cổ Ngữ Thần Long | `assets/v3/bosses/v3_boss_golden_dragon.png` | `solo_mob_v3_boss_golden_dragon` |

*(Ngoài ra toàn bộ `102/102` mục trong `MONSTERS`, `BOSS_THANH_TRUC_XA_VUONG`, `BOSS_NGUYET_GIAO` đều đạt `MISSING=0`.)*

### Bằng chứng kiểm định
- `npm.cmd run build`: PASS (`65 modules`, `2029.09 KiB / gzip 507.00 KiB`).
- `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: `19/19 PASS`.
- Trình duyệt thật (`http://127.0.0.1:8000/`):
  - **Console errors: `0`**, **HTTP 404/500: `0`**.
  - **Trận 1 (`Lợn Rừng`):** hiện đúng sprite `v3_wild_boar`, đánh trả lời câu hỏi + `Chiêu 1` → **`CHIẾN THẮNG`**, về map bình thường.
  - **Map `Ma Vực`:** `Huyết Ma Hộ Pháp` hiện chiến binh `v3_mob_crypt_brute` sạch, không còn chấm hồng.
  - **Trận 2 (Boss `Ma Vương Liệt Diễm`):** bấm `Bỏ qua ⏭` intro không treo; hiện đúng sprite `v3_boss_demon_lord`; tung `⚡ Tuyệt kỹ` 3 lần không lỗi; phá Khiên Cổ Ngữ 50% HP (`336/680`); hạ gục Boss về **`0/680 HP` → `CHIẾN THẮNG`** (`3/3` tướng sống, `11/17` đúng, Điểm `1625`, Combo max `3`).

> File ghi chú tiến độ chính thức của dự án (`Phaser 3 + Vite + Howler`). Mỗi khi hoàn thành tính năng hoặc giai đoạn mới, cập nhật thêm vào đây.

---

## 1. Nền tảng & Chức năng gốc (Đã bảo toàn)
- **Hệ thống chiến đấu cũ (`game/src/BattleScene.js`, `game/src/game.js`, `game/src/Fighter.js`):**
  - Combat nhịp độ cao: Combo 1 → 2 → 3, Crit (<3s), Parry (<2s), Boss tụ ma khí, Trúng độc, Bùa Miễn Ngã, Đan Hồi Máu, Tuyệt kỹ Nộ 100%.
  - Các chế độ chơi sẵn có: **Vượt Ải (3 ải)**, **Vô Tận**, **Phục Thù**, **Thủ Thành**, **Ghép Cặp**, **Luyện Công (Flashcard)**, **Tàng Kinh Các (Tra cứu/Thêm từ)**, **Trang bị & Cửa hàng**.
- **Hiệu ứng & Âm thanh (`game/src/vfx.js`, `game/src/pixelfxTiming.js`, `game/src/audio.js`, `game/src/speech.js`):**
  - Tái sử dụng trọn bộ **20 atlas `pixelfx`** trong `game/public/vfx/`, Web Audio SFX, Howler BGM và Web Speech TTS (`en-US`).

---

## 2. Lộ trình 7 Giai đoạn Nền tảng (Hoàn thành)
- **Giai đoạn 1 – Khảo sát & Cài đặt môi trường:** Khôi phục `node_modules` (`npm install`), xác nhận `npm run build` & `npm run dev` (`http://localhost:8000/`).
- **Giai đoạn 2 – Chuẩn hóa Asset mẫu (`game/src/assetsManifest.js`):**
  - Nâng cấp spritesheet **Pixel Art HD Wuxia Anime** nền trong suốt (`64×64`/frame): `kiem_khach_sheet.png` (`256×128`: Idle + Walk) và `su_phu_sheet.png` (`256×64`: Idle).
- **Giai đoạn 3 – Bản đồ Sơn Môn & Di chuyển (`game/src/scenes/SonMonPreviewScene.js`):**
  - Nền sân gạch & núi đá vôi HD (`son_mon_bg.png`), Cổng Sơn Môn HD (`son_mon_gate.png`), 4 đạo cụ HD (`stone_pillar.png`, `stone_lantern.png`, `ancient_stele.png`, `training_dummy.png`), khóm trúc xanh (`bamboo_cluster.png`), 3 chim hạc bay (`crane_bird_sheet.png`).
  - Va chạm tách trục X/Y mượt, Y-sorting (`depth = y`), tương tác NPC Sư phụ (`E`/Click), 3 vòng sáng lối vào (`Cổng Vượt Ải`, `Bia Học Viện Cổ Ngữ`, `Khu Luyện Công`) và cổng sang **Trúc Lâm**.
- **Giai đoạn 4 – Nhân vật & Chiến đấu (`game/src/characters.js`, `game/src/game.js`, `game/src/ui.js`):**
  - Bộ kỹ năng đầy đủ cho **Kiếm Khách**: 3 chủ động (`Song Kiếm Hợp Bích`, `Vạn Kiếm Quy Tông`, `Nhất Kiếm Đoạt Hồn`), 2 bị động (`Kiếm Tâm Thông Minh`, `Linh Giáp Hộ Thể`) và 1 tối thượng (`Thiên Ngoại Phi Tiên`).
  - Bổ sung **Boss Mẫu** (`Huyết Ma Hộ Pháp`) ở chế độ thử nghiệm `👹 Đấu Boss Mẫu`, kích hoạt hiệu ứng `pixelfx` theo nguyên tố và **giải thích ngắn tiếng Việt** (`#qexplain`) khi trả lời sai.
- **Giai đoạn 5 – Cốt truyện & Nhiệm vụ (`game/src/quests.js`):**
  - Hội thoại chuyển sinh mở đầu (`Ký ức Chuyển Sinh`, tự hiện lần đầu, có nút `Bỏ qua ⏭`, lưu `kktv_quests_v1`).
  - Chuỗi nhiệm vụ với Sư phụ Sơn Môn: **Nhiệm vụ chính 1** (`Khởi Đầu Cổ Ngữ`), **Nhiệm vụ chính 2** (`Thử Lửa Hộ Pháp`), **Nhiệm vụ phụ** (`Luyện Kiếm Mỗi Ngày`), cập nhật biểu tượng `!` / `★` / `?` và thưởng KN + Linh thạch.
- **Giai đoạn 6 – Học Viện Cổ Ngữ (`game/src/academy.js`, `game/src/ui.js`):**
  - Ngân hàng 4 kỹ năng (**Listening**, **Speaking**, **Reading**, **Writing**) × 3 cấp độ (`Cơ bản`, `Trung cấp`, `Nâng cao`), giải thích lỗi sai chi tiết, thống kê tỷ lệ đúng `%` và **Streak** hằng ngày (`kktv_academy_v1`).
- **Giai đoạn 7 – Hoàn thiện & Kiểm thử End-to-End:**
  - Sửa lỗi chạm nút `🎵 Nhạc: Bật` với `⛩ Về Sơn Môn` trong Học Viện Cổ Ngữ, kiểm thử toàn bộ luồng chơi và F5 lưu `localStorage`.

---

## 3. Mở rộng Thế giới & Đồ họa Pixel Art HD 2K (Đã hoàn thành)
- **Khu vực 2 – Trúc Lâm v2 (`game/src/scenes/TrucLamScene.js`):**
  - Mở rộng bản đồ lên **`3200 × 1200`** (lưới tile `32×32`: `100×27` ô) với Camera `startFollow` và parallax 2 chiều.
  - Bộ asset AI hậu kỳ nền trong suốt (`truc_lam_tiles.png`, `bamboo_dense.png`, `wooden_bridge.png`, `spirit_herb.png`, `bamboo_pavilion.png`) + 9 bụi Linh Thảo thu thập, 2 cầu gỗ vượt suối, Đình nghỉ chân giữa rừng, lá trúc rơi và **cá chép koi nhảy tạo gợn sóng** trong suối.
  - Cổng dịch chuyển hai chiều **Sơn Môn ↔ Trúc Lâm ↔ Tàng Kinh Các**.
- **Khu vực 3 – Tàng Kinh Các v2 (`game/src/scenes/TangKinhCacScene.js`):**
  - Mở rộng bản đồ đa gian **`2560 × 1200`** (Sảnh đón → Gian Đông Cơ Bản → Trung tâm đọc Cổ Ngữ → Gian Tây Nâng Cao → Hồ sen tiểu cảnh → Cổng Tuyết Sơn).
  - Bộ 11 asset AI 2K hậu kỳ nền trong suốt (`tang_kinh_cac_bg.png`, `tang_kinh_cac_tiles.png` `32×32`, `bookshelf_ancient.png`, `reading_desk.png`, `scroll_stand.png`, `lantern_wood.png`, `incense_burner.png`, `book_stack.png`, `bonsai_pot.png`, `lotus_pad.png`, `koi_fish.png`).
  - Hiệu ứng sống động: tia nắng vàng xiên, bụi vàng li ti, khói hương bay lên từ lư đồng, `halo` & `magic-circle-cast` pixelfx, **cá chép koi nhảy + gợn sóng** trong hồ sen, tương tác kệ sách/bàn đọc mở thẳng **Reading**.
- **Khu vực 4 – Tuyết Sơn v2 (`game/src/scenes/TuyetSonScene.js`):**
  - Mở rộng bản đồ lên **`3200 × 2400`** (`100 × 63` tile `32×32` từ `y = 384..2400`, chừa `384px` phía trên cho vòm hang băng & đỉnh núi parallax; `BOUNDS.maxY = 2372`), Camera `startFollow(0.1, 0.1)`, HUD `setScrollFactor(0)`.
  - Chia 5 phân khu có nhánh rẽ: **Cửa hang băng** (cổng về Tàng Kinh Các) → **Rừng tùng phủ tuyết** (nhánh trên) → **Hồ băng đóng cứng** (nhánh dưới có đảo tuyết giữa hồ) → **Đài nghe Cổ Ngữ (`frost_altar`)** (trung tâm, mở thẳng **Listening**) → **Cổng Ma Vực** (khóa chờ khu vực tiếp theo).
  - Bộ 8 asset AI 2K hậu kỳ nền trong suốt (`tuyet_son_bg.png` `1280×720`, `tuyet_son_tiles.png` `192×32` lưới `32×32`, `ice_crystal.png` `93×112`, `pine_snow.png` `200×176`, `frost_altar.png` `128×160`, `snow_lantern.png` `71×108`, `frost_rock.png` `92×75`, `frozen_bush.png` `84×60` — `alpha=[0, 255]`, `magenta_px=0`, `trimmed=True`).
  - Hiệu ứng sống động: **tuyết rơi 2 lớp** tốc độ khác nhau, **sương lạnh** bay là là mặt đất, bóng đổ mềm dưới toàn bộ đạo cụ, `halo` & `magic-circle-cast` tint xanh băng tại `frost_altar` & cổng dịch chuyển, 6 Tinh thể băng thu thập.
  - Kiểm thử `npm run build` sạch (0 lỗi) & kiểm thử trên trình duyệt (`http://localhost:8000/`): 0 console error, 0 failed request, mở Listening từ `frost_altar`, nút `⛩ Về Sảnh Sơn Môn` và cổng hai chiều **Tàng Kinh Các ↔ Tuyết Sơn** hoạt động mượt.
- **Khu vực 5 – Ma Vực (`game/src/scenes/MaVucScene.js`):**
  - Mở rộng chiến trường Ma Vực lên **`3200 × 2400`** (`100 × 63` tile `32×32` từ `y = 384..2400`, `BOUNDS.maxY = 2372`), Camera `startFollow(0.1, 0.1)`, HUD `setScrollFactor(0)`.
  - Chia 5 phân khu: **Cổng vào Ma Vực** (nối hai chiều **Tuyết Sơn ↔ Ma Vực**) → **Tàn tích thành đỏ sẫm** (nhánh trên) → **Lò lửa & vết nứt dung nham** (nhánh dưới) → **Đài Boss Huyết Ma Hộ Pháp** (trung tâm-đông, tương tác mở thẳng trận đấu `boss_trial` **Huyết Ma Hộ Pháp**) → **Cổng Thiên Giới** (khóa chờ Phần 1.5).
  - Bộ 9 asset AI 2K hậu kỳ nền trong suốt (`ma_vuc_bg.png` `1280×720`, `ma_vuc_tiles.png` `192×32` lưới `32×32`, `demon_brazier.png` `86×128`, `broken_pillar.png` `112×172`, `demon_barrier.png` `139×144`, `demon_altar.png` `139×168`, `demon_banner.png` `78×148`, `broken_crate.png` `92×82`, `lava_rock.png` `96×92` — `alpha=[0, 255]`, `magenta_px=0`, `trimmed=True`).
  - Hiệu ứng sống động: tái sử dụng `fire-ring` & `fire-tornado` từ `public/vfx/` cho lò lửa ma & khe dung nham, `halo` & `magic-circle-cast` cho Đài Boss & cổng dịch chuyển, 2 lớp tàn tro/đốm lửa bay lên, sương khói đỏ tím & bóng đổ mềm.
  - Mở khóa cổng **Ma Vực** ở cuối [TuyetSonScene.js](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/src/scenes/TuyetSonScene.js) (`Tuyết Sơn ↔ Ma Vực`).
  - Kiểm thử `npm run build` sạch (0 lỗi) & kiểm thử trên trình duyệt (`http://localhost:8000/`): 0 console error, 0 failed request, đi lại **Tuyết Sơn ↔ Ma Vực** mượt và khiêu chiến **Huyết Ma Hộ Pháp** từ Đài Boss thành công.
- **Khu vực 6 – Thiên Giới (`game/src/scenes/ThienGioiScene.js`):**
  - Mở rộng không gian tiên cảnh trên mây lên **`3200 × 2400`** (`100 × 63` tile `32×32` từ `y = 384..2400`, `BOUNDS.maxY = 2372`), Camera `startFollow(0.1, 0.1)`, HUD `setScrollFactor(0)`.
  - Chia 4 phân khu: **Cổng lên Thiên Giới** (nối hai chiều **Ma Vực ↔ Thiên Giới**) → **Con đường Bạch Ngọc & Vườn Đào Tiên** (nhánh trên) → **Hồ Linh Khí & Đài Sen Vàng** (nhánh dưới, tương tác mở **Thiên Kiếp / Vô Tận**) → **Thiên Đàn Tối Thượng** (trung tâm-đông, tương tác mở **Tổng Ôn Từ Vựng Cổ Ngữ** `showDaily()`).
  - Bộ 9 asset AI 2K hậu kỳ nền trong suốt (`thien_gioi_bg.png` `1280×720`, `thien_gioi_tiles.png` `192×32` lưới `32×32`, `peach_tree.png` `200×179`, `jade_pillar.png` `60×192`, `celestial_altar.png` `144×176`, `golden_lotus_pedestal.png` `152×149`, `palace_lantern.png` `72×140`, `jade_burner.png` `108×105`, `cloud_cluster.png` `128×78` — `alpha=[0, 255]`, `magenta_px=0`, `trimmed=True`).
  - Hiệu ứng sống động: `holy-pillar` & `halo` từ `public/vfx/` tại Thiên Đàn, Đài Sen Vàng & cổng dịch chuyển; cánh hoa đào hồng rơi nhẹ + 2 lớp hạt linh khí vàng bay lên; bóng đổ mềm.
  - Mở khóa cổng **Thiên Giới** ở cuối [MaVucScene.js](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/src/scenes/MaVucScene.js) (`Ma Vực ↔ Thiên Giới`).
  - Kiểm thử `npm run build` sạch (0 lỗi) & kiểm thử trên trình duyệt (`http://localhost:8000/`): 0 console error, 0 failed request, đi lại **Ma Vực ↔ Thiên Giới** mượt và mở **Học Viện Cổ Ngữ** từ Thiên Đàn thành công.
  - ✅ **Đã hoàn thành trọn bộ 6 khu vực bản đồ liên thông hai chiều:** **Sơn Môn ↔ Trúc Lâm ↔ Tàng Kinh Các ↔ Tuyết Sơn ↔ Ma Vực ↔ Thiên Giới**.

---

## 4. Dữ liệu Quy mô lớn, Lối đánh Spirit/Combo & Minimap (Đã hoàn thành)
- **Dữ liệu 100 Quái vật & 5 Boss (`game/src/data/monsters.js`):**
  - Chia đều 5 vùng (`truc_lam`, `tang_kinh_cac`, `tuyet_son`, `ma_vuc`, `thien_gioi` — mỗi vùng 19 quái thường + 1 Boss cuối: `Trúc Yêu Vương`, `Tàng Kinh Hộ Pháp`, `Băng Long`, `Ma Long`, `Cổ Ngữ Thần Long`).
  - Hệ thống khắc hệ (`getElementMultiplier`, `×1.3`): `Hỏa > Băng > Lôi > Độc > Hỏa` (`Kiếm` trung lập).
- **Dữ liệu 100 Vật phẩm (`game/src/data/items.js`):**
  - 10 nhóm × 10 món, đủ 4 độ hiếm (`Thường`, `Hiếm`, `Sử thi`, `Huyền thoại`).
- **Nâng cấp chiến đấu (`game/src/scenes/BattleScene.js`, `game/src/game.js`, `game/src/ui.js`):**
  - **Nội lực (Spirit `2/6`):** `⚔ Đánh (+1)`, `🔥 C1 (-1)`, `⚡ C2 (-2·10s)`, `💥 C3 (-4·10s)`, `🛡 Thủ (-50% ST)` và dùng thuốc (`heal_pill`).
  - **Tích hợp tiếng Anh:** Chiêu 2 & Chiêu 3 kèm câu hỏi **10 giây** (đúng → `×1.5` sát thương & nối Combo `pixelfx`; sai/hết giờ → `×1.0` & lưu từ vào danh sách ôn lại).
  - **Khiên Boss 50% HP:** Boss còn `≤ 50% HP` dựng **Khiên Cổ Ngữ**, yêu cầu trả lời đúng để phá khiên.
- **Minimap & Bản đồ thế giới (`game/src/scenes/MapNavigation.js`):**
  - Minimap động góc trên phải hiển thị vị trí người chơi & cổng dịch chuyển trên cả 6 map; nhấn phím **`M`** (hoặc click Minimap) mở **Bản đồ thế giới** dịch chuyển nhanh tới cả 6 khu vực đã mở khóa.
  - Kiểm thử `npm run build` sạch & test trực tiếp trên trình duyệt (0 console error).
- **Bộ Asset 2K HD Quái nhỏ, Boss, Vật phẩm & Bản đồ thế giới (`game/scripts/postprocess_pack_2k.py`):**
  - Sinh 4 bộ ảnh 2K qua Gem Gemini trên nền `#FF00FF` và hậu kỳ sạch nền (`alpha=[0, 255]`, `magenta_px=0`, `trimmed=True`):
    - **12 sprite Quái nhỏ & 5 Boss** (`game/public/assets/monsters/*.png`: `bamboo_snake`, `carnivorous_plant`, `scroll_spirit`, `frost_wolf`, `ice_golem`, `demon_soldier`, `heaven_guard`, `boss_truc_yeu_vuong`, `boss_tang_kinh_ho_phap`, `boss_bang_long`, `boss_ma_long`, `boss_co_ngu_than_long`), gắn tuần tra trực tiếp trên 5 map khám phá (`spawnPatrolMonsters`) và click khiêu chiến solo.
    - **10 nhóm icon Vật phẩm 2K** (`game/public/assets/items/*.png`: `kiem`, `binh_khi`, `ao`, `mu`, `giay`, `thuoc`, `bi_kip`, `linh_thao`, `trang_suc`, `khoang_thach`).
    - **Nền Bản đồ thế giới 2K** (`game/public/assets/ui/world_map_scroll.png` `1040×585`) hiển thị 6 khu vực trên cuộn giấy cổ trang khi nhấn **`M`**.
  - **Giao diện Solo Dock, Túi đồ 100 vật phẩm & Sổ Quái 100 loài (`game/src/ui.js`):** Thêm thanh `#lobbydock` (`⚔ Chọn Đánh Solo`, `🎒 Túi đồ (100)`, `👹 Sổ Quái (100)`, `⛩ Khám Phá 6 Map`), modal Túi đồ 4 tab lọc với viền 4 độ hiếm và modal Sổ Quái 5 vùng.
  - Kiểm thử `npm run build` sạch (`0` lỗi) & test trình duyệt (`0` console error, `0` lỗi HTTP).
- **Nâng cấp Giao diện Đầu 2K (`game/index.html`, `game/src/ui.js`, `game/scripts/postprocess_start_ui_2k.py`):**
  - **Màn hình chính (`#mainmenu`):** Nền toàn cảnh tiên giới 2K (`main_menu_bg.png` `1280×720`), bảng hiệu rồng vàng cổ trang (`title_plaque.png`) hiển thị logo **"Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ"**, và 4 nút cổ trang (`btn_frame.png`).
  - **Màn hình chọn nhân vật (`#menu`):** Nền sân võ hiệp hoàng hôn 2K (`char_select_bg.png` `1280×720`), thẻ chọn tướng, cấp độ, chủ đề tương phản cao kèm nút `🏠 Màn Chính` và `⛩ Về Sơn Môn`.
  - Kiểm thử `npm run build` sạch (`0` lỗi) & test trình duyệt (`0` console error, `47/47` HTTP 200).

---

## 5. Bộ 2 Nhân vật (Đồ họa AI 2K + Hậu kỳ `nb3-pixel-craft`), Bộ 3 Quái tuần tra Solo & Tách Module UI (Đã hoàn thành)
- **Bộ 2 – Nâng cấp Đồ họa AI 2K cho 4 Tướng mới (`game/src/characters.js`, `game/src/assetsManifest.js`, `game/scripts/postprocess_heroes_2k.py`):**
  - Sinh ảnh gốc bằng Gemini (`Tạo hình ảnh`) trên nền `#FF00FF` đồng bộ phong cách Pixel Art HD Wuxia Anime với `kiem_khach_sheet.png` và `hero_1.webp`, sau đó hậu kỳ theo chuẩn `nb3-pixel-craft` (`alpha = [0, 255]`, `magenta_px = 0`, `trimmed = True`).
  - **4 bộ spritesheet `256×128` RGBA (`64×64`/frame: 4 Idle + 4 Walk):** `dao_si_sheet.png` (Đạo Sĩ), `nu_hiep_sheet.png` (Nữ Hiệp), `phap_su_sheet.png` (Pháp Sư Cổ Ngữ), `anh_ve_sheet.png` (Ảnh Vệ).
  - **4 ảnh chân dung chiến đấu RGBA WebP:** `hero_2.webp` (`230×240`), `hero_3.webp` (`240×222`), `hero_4.webp` (`237×240`), `hero_5.webp` (`214×240`).
  - Cập nhật `MapNavigation.js` (`preloadHeroSpritesheets`, `resolveHeroAvatar`) và cả **6 bản đồ khám phá** để hiển thị đúng nhân vật người chơi đang chọn khi di chuyển.
  - Kiểm thử `npm.cmd run build` sạch (`43 modules`, `0` lỗi) & test trình duyệt (`http://localhost:8000/`, `0` console error, `0` failed request).
- **Bộ 3 – Quái vật tuần tra & Khiêu chiến Solo (`game/src/scenes/MapNavigation.js`, `game/src/game.js`, `game/src/Fighter.js`):**
  - Nâng cấp `spawnPatrolMonsters` nạp riêng từng sprite quái vật theo vùng và mở thẳng trận đấu **Solo (`solo_monster`)** với đúng tên, hệ nguyên tố, chỉ số HP/ATK và sprite của quái vật đó khi click.
  - Bổ sung nút **`🗺 Về Bản Đồ`** trên màn hình kết quả sau khi hoàn thành trận solo từ bản đồ khám phá; hỗ trợ click trực tiếp thẻ quái trong **Sổ Quái (100)** để khiêu chiến ngay.
- **Tách module hóa `game/src/ui.js`:**
  - Tách phần CSS sang `game/src/ui/styles.js` (mở rộng lưới chọn 5 tướng) và modal Túi đồ 100 / Sổ Quái 100 sang `game/src/ui/bagAndBestiary.js`.

- **Nâng cấp `BattleScene.js` – 5 Sàn đấu Isometric 2.5D, Spirit, Khắc hệ & Câu hỏi 10 giây:**
  - Sinh 5 nền sàn đấu Isometric 2.5D bằng Gemini (`Tạo hình ảnh`) trên `#FF00FF` và hậu kỳ sạch nền (`alpha = [0, 255]`, `magenta_px = 0`, `trimmed = True`) qua [postprocess_arenas_2k.py](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/scripts/postprocess_arenas_2k.py): `arena_truc_lam.png`, `arena_tang_kinh_cac.png`, `arena_tuyet_son.png`, `arena_ma_vuc.png`, `arena_thien_gioi.png`.
  - Bố cục mới `1280×720`: Quái đứng bên trái (`x = 380`), Nhân vật đứng bên phải (`x = 900`), thanh HP gọn dưới chân mỗi đơn vị, biểu tượng **Địch** / **Đội ta** + **Nội lực (Spirit)** ở góc trên, thanh **Thứ tự lượt** ở góc dưới, nút **🤖 Tự động**, **🏃 Bỏ chạy** và cụm 4 nút kỹ năng bo góc viền vàng đồng.
  - Cơ chế: **Nội lực (`+1` / `-1` / `-2` / `-4` / Phòng thủ `-50%` ST / Dùng thuốc)**, **Khắc hệ (`×1.3`)**, **Câu hỏi tiếng Anh 10s** cho Chiêu 2 & Chiêu 3 (`×1.5` nếu đúng, `×1.0` + lưu từ sai nếu sai/hết giờ), và **Khiên Boss 50% HP**.
  - Kiểm thử `npm.cmd run build` (`43 modules`, `0` lỗi) & test thực tế 2 vùng **Trúc Lâm** và **Ma Vực** trên trình duyệt (`0` console error, `50/50` request HTTP thành công).

- **Bước 3 – Hoàn thiện 20/20 Quái vật vùng `truc_lam` (`quai_v2/truc_lam/<01..20>/`):**
  - Sinh ảnh gốc bằng Gemini (`Tạo hình ảnh`) trên nền `#FF00FF` và hậu kỳ sạch nền (`alpha = [0, 255]`, `magenta_px = 0`, `Image.NEAREST`) qua [postprocess_truc_lam_v2.py](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/scripts/postprocess_truc_lam_v2.py) & [postprocess_truc_lam_rest_v2.py](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/scripts/postprocess_truc_lam_rest_v2.py), giữ nguyên bản gốc.
  - Đủ 20 loài (`01` Nhớt Trúc → `19` Rương Cổ Ma cỡ `64×64`/khung, và `20` BOSS Trúc Yêu Vương cỡ `128×128`/khung), mỗi loài đủ 4 dải hoạt ảnh ngang (`di_chuyen`, `danh`, `trung_don`, `chet`).
  - Cập nhật [hoat_anh.json](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/public/assets/monsters/quai_v2/hoat_anh.json) và [assetsManifest.js](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/src/assetsManifest.js) gắn 4 trạng thái hiệu ứng `pixelfx`.
  - Kiểm thử `npm.cmd run build` (`43 modules`, `0` lỗi) & test trình duyệt (`http://localhost:8000/`, `0` console error, `0` lỗi HTTP).

  - **Kết nối chiến đấu 2 chiều `quai_v2` vào `BattleScene.js`, `Fighter.js` & `game.js`:**
    - Nạp sẵn toàn bộ 80 spritesheet `quai_v2/truc_lam/<01..20>/` và `hoat_anh.json` trong `BattleScene.js`; dùng `Phaser.GameObjects.Sprite` trong `Fighter.js` để phát đủ 4 animation (`di_chuyen`, `danh`, `trung_don`, `chet`).
    - **Chiều Quái đánh Người chơi:** Quái chạy `di_chuyen` + `leaf-storm` → `danh` + `magic-circle-cast` / `double-slash` → thu về; người chơi trúng đòn phát `hit-spark` + `shake` + trừ HP, hoặc hiện `🛡️ Đỡ đòn (-50%)` khi đang bật **Phòng thủ**.
    - **Chiều Người chơi đánh Quái:** Quái phát `trung_don` + `hit-spark` + `shake`; khi HP về `0` phát `chet` + `holy-pillar` + `halo` rồi tan biến.
    - Kiểm thử thực tế trên trình duyệt (`http://localhost:8000/`): `0` console error, `0` lỗi HTTP (`249/249` OK, gồm `hoat_anh.json` & 80 sheet `qv2_tl_*`), xác nhận cả 2 chiều đánh nhau hoạt động chính xác.

- **Tách riêng Trang Chủ (Menu Chính) & Trang Cài Đặt (`game/src/ui.js`, `game/src/ui/styles.js`, `game/src/ui/settingsAndQuests.js`, `game/src/audio.js`):**
  - Sinh ảnh nền 2K đêm trăng vách đá bằng Gemini (`Tạo hình ảnh`) lưu tại [main_menu_moon_bg.png](file:///d:/Downloads/project%20vibe%20code/game%20tu%20tien%20tieng%20anh/game/public/assets/ui/main_menu_moon_bg.png) (`1280×720`).
  - **Trang Chủ (`#mainmenu`):** Logo thư pháp vàng kim **"Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ"** cùng cột nút gỗ trầm viền vàng đồng: `Tiếp Tục`, `Học Viện Cổ Ngữ`, `Túi Đồ`, `Nhiệm Vụ`, `Cài Đặt`, `Thoát Game`.
  - **Trang Cài Đặt (`#settings`):** Tách riêng màn hình Cài đặt gồm Âm thanh (bật/tắt + thanh kéo BGM/SFX), Hiển thị & Điều khiển (Toàn màn hình, Tốc độ chạy chữ `Chậm/Vừa/Nhanh`, Hướng dẫn phím tắt `WASD, M, E, I`), Dữ liệu (`Lưu tiến trình`, `Đặt lại game` có xác nhận) và nút `Quay lại Trang Chủ`.
  - Kiểm thử `npm.cmd run build` (`44 modules`, `0` lỗi) & test trình duyệt (`http://localhost:8000/`, `0` console error, `0` lỗi HTTP).

---

## 6. Báo cáo hoàn thiện nâng cấp B0 → B10 (theo `KE_HOACH_NANG_CAP.md`)
- **Sao lưu an toàn:** Đã sao lưu `game/src` sang `backup_before_b0_b10/src`. Không copy/import `tools/` vào `src/` hay bản build Vite; giữ nguyên toàn bộ key `localStorage` cũ (`kktv_rpg_v1`, `kktv_quests_v1`, `kktv_academy_v1`, `kktv_daily_v1`, `kktv_settings_v1`, `kktv_best_*`), chỉ thêm mới `kktv_skills_v1` và `kktv_equip_v1`.
- **B0 & B1 (Sửa 5 lỗi gốc, kích thước & đội hình so le):**
  - Đồng bộ quái giữa Map (pixel `quai_v2/truc_lam/<id>/di_chuyen.png`) và Trận (tranh anime HD `assets/monsters/*.png`, tuyệt đối không lẫn sprite pixel 64×64 vào trận HD). 2 mẫu đủ 2 bản ở Trúc Lâm: **Trúc Diệp Xà (`04` ↔ `bamboo_snake.png`)** và **Hoa Ăn Thịt (`07` ↔ `carnivorous_plant.png`)**, kèm Boss **Trúc Yêu Vương (`20` ↔ `boss_truc_yeu_vuong.png`)**.
  - Sửa lỗi `boss_trial` đưa object quái phụ thô vào trận; mọi quái đều đi qua `toBattleMonster`.
  - Kích thước chuẩn: thường `120px`, Boss `172px`; đội hình 4v5 xếp so le rộng thoáng, không đè sprite/thanh máu, có mũi tên mục tiêu `▼` và vòng sáng lượt.
  - Sửa `BattleScene.js:310` `scrollX` TypeError khi `Bỏ chạy` quay về map (dùng `sleep` + `launch` thay vì `start` làm shutdown `BattleScene`, thêm guard và ẩn sạch HUD trước khi về map).
  - Sửa dịch chuyển **Bản đồ `M`** (bỏ `Container scrollFactor(0)` gây lệch hit-test trên Phaser 3.55.2; đặt trực tiếp các node/label/closeBtn lên Scene). Sửa lỗi `syncAudioBtns` khi bật/tắt nhạc trong Cài đặt. Sửa nhãn tên tướng thật trên các map.
  - Nâng cấp Minimap (vẽ địa hình đặc trưng suối/cầu, chấm cổng, chấm đỏ quái tuần tra, nút nhanh `🎒 Túi [I]` & `🌟 Kỹ năng [K]`).
- **B2 (Giao diện trận đấu):**
  - Top HUD gọn 1 hàng: `Đội ta (N/4)`, `Địch (M/K)`, `Linh Khí` 9 viên ngọc, `Điểm/Combo`, `⏩ x1/x2`, `🤖 Tự động`, `i Nội tại`, `🏃 Bỏ chạy`; dời `#skillbar` xuống `top: 92px` tránh đè thanh âm thanh; ẩn nút `🔊 Nghe lại (R)` thừa khi đóng câu hỏi.
  - Góc dưới trái: thanh thứ tự lượt kèm số `TU`. Góc dưới phải: chân dung tròn tướng đang đánh + vòng cung kỹ năng (`Thuốc`, `Thủ`, `Đánh`, `Chiêu 1/2/3`, mờ khi thiếu Linh Khí).
- **B3 (Luật TU, Linh Khí, câu hỏi, khắc hệ):**
  - Cập nhật `game/src/balance.js`, tách logic thuần sang `game/src/battleRules.js` và kiểm thử bằng `node --test scripts/test_battle_rules.mjs` (**4/4 PASS**).
  - Đánh thường hỏi tiếng Anh (`đúng 0.7×` / `sai 0.4×`, `+1` Linh Khí, 3 câu liên tiếp `+2`). Skill 1/2/3 (`1.3× / 2.0× / 3.0×`, `-2 / -3 / -5` Linh Khí, không hỏi). Phòng thủ/Thuốc `60 TU`. Khắc hệ `×1.3` (`Hỏa > Băng > Lôi > Độc > Hỏa`, `Kiếm` trung tính). Bỏ Parry `< 2s`. Giữ Nộ & Tuyệt kỹ, Trúng độc, Bùa Hộ Mệnh. Tự động không tự trả lời câu hỏi. Tốc độ `x2` giữ đồng hồ câu hỏi thực `1×`.
- **B4 (Map Trúc Lâm & chuyển cảnh 2 chiều):**
  - Mở rộng `TrucLamScene.js` lên `3840×2160` (>3×3 màn hình), suối uốn lượn + 3 cầu gỗ + cá chép koi nhảy, quái pixel tuần tra (`Trúc Diệp Xà`, `Hoa Ăn Thịt`, Boss `Trúc Yêu Vương`).
  - Hiệu ứng chuyển cảnh `flash + zoom + fadeOut` từ map pixel sang trận HD. Thắng quay về đúng vị trí `(x, y)` (quái biến mất rồi hồi sinh sau 20s); thua/bỏ chạy về điểm an toàn.
- **B5 (Map Sơn Môn & công trình các chế độ):**
  - Bổ sung cây hoa đào (`peach_tree`), dời 2 khóm tre không che biển tên `🔥 Tế Đàn Phục Thù` và `♾ Đài Vô Tận`, thêm điểm `👹 Boss Mẫu / Mini-Game`. Thêm thông báo thân thiện nếu mở Phục Thù khi chưa có từ sai.
- **B6 (Khiên Boss 50% HP):**
  - Khi Boss giảm còn `≤ 50% HP` dựng Khiên Cổ Ngữ (giảm 70% sát thương), hiện nút `🛡 Phá Khiên Boss!` mở ngẫu nhiên 1 trong 3 dạng **Nghe / Đọc / Cổ Ngữ** (`ACADEMY_BANK` + `SENTENCES`). Phá đúng thưởng `+2 Linh Khí`, `+25% Nộ` và sát thương phá khiên.
- **B7 (Cây kỹ năng, Chiến thắng, Thất bại & Lên cấp):**
  - Tạo `game/src/skillTree.js` (`kktv_skills_v1`) và `game/src/ui/progressionScreens.js`: Cây kỹ năng 6 nút nối dây vàng cho 5 tướng, cộng chỉ số trực tiếp vào trận; Popup Lên cấp tự động khi tăng cấp; Màn Chiến thắng rơi vật phẩm thật vào túi đồ; Màn Thất bại có mini-quiz ôn từ sai để hồi sinh đầy máu.
- **B8 (4 vùng còn lại):**
  - Sửa `BattleScene.setArenaZone` hiển thị đúng sàn đấu HD từng vùng (`arena_truc_lam`, `arena_tang_kinh_cac`, `arena_tuyet_son`, `arena_ma_vuc`, `arena_thien_gioi`). Cập nhật `init(data)` / `spawnPos` / `applyHeroVisualEquipment` cho cả `TangKinhCacScene`, `TuyetSonScene`, `MaVucScene`, `ThienGioiScene`.
- **B9 (Túi đồ & Trang bị 8 ô):**
  - Tạo `game/src/equipment.js` (`kktv_equip_v1`) và viết lại `renderBagModal` theo bố cục `04_man_hinh/khac/man_tui_do.png`: 5 tướng, 8 ô trang bị, lưới ba lô viền độ hiếm + 4 tab lọc, khung chi tiết so sánh tăng/giảm, nút Mặc/Tháo.
  - Mẫu thử Kiếm Khách: 2 trang phục (`Thanh Trúc Bào`, `Xích Lân Giáp`) và 2 kiếm (`Thiết Kiếm`, `Hoàng Long Kiếm`) đổi ngoại hình (tint/hào quang) trên cả Túi đồ, Map và Trận.
- **B10 (Kiểm thử tổng thể, build & ảnh chụp):**
  - `node --test scripts/test_battle_rules.mjs`: **4/4 PASS**.
  - Browser QA (`http://localhost:8000/`, `1280×720`): **`0` console error**, **`0` lỗi HTTP (`50/50` OK)**. Đã xác nhận đủ 7 chế độ (**Vượt Ải**, **Phục Thù**, **Vô Tận**, **Solo**, **Boss Mẫu**, **Thủ Thành**, **Ghép Cặp**), Bản đồ `M` click dịch chuyển sang Trúc Lâm/Ma Vực, F5 lưu `localStorage` (`Thanh Trúc Bào`, `Đánh thường 1/3`, `Lực chiến 2.231`), Settings bật/tắt nhạc `syncAudioBtns`.
  - Đã sửa bổ sung sau đợt kiểm thử B10: bỏ guard `!scene.sys?.isActive()` trong `spawnPatrolMonsters` (để quái luôn hiện lại khi dịch chuyển `M` quay về Trúc Lâm) và cập nhật `exitToLobby` trên `TrucLamScene`/`SonMonPreviewScene` luôn gọi `backToLobby()` tránh màn trống.
  - Lưu bộ ảnh chụp các màn chính tại `05_xem_truoc/verify_b0_b10/` (`01_main_menu.png` .. `10_ghep_cap.png`).

### Ghi chú Placeholder Ảnh (Theo Quy tắc 4 — giữ sạch chờ đợt sinh ảnh)
- Các bộ sprite pixel `quai_v2` riêng cho 4 vùng **Tàng Kinh Các, Tuyết Sơn, Ma Vực, Thiên Giới** tạm dùng placeholder sạch từ sprite có sẵn (thu nhỏ tỉ lệ `0.48` trên map, giữ ảnh HD gốc trong trận).
- Bộ **paper-doll** tách lớp quần áo/tóc/vũ khí riêng cho 5 tướng tạm dùng hiệu ứng màu/hào quang (`armorTint`, `cssFilter`, `swordGlow`) trên sprite sẵn có để đổi ngoại hình khi mặc 2 áo & 2 kiếm.
- Icon vật phẩm trong Túi đồ 8 ô tạm dùng bộ 10 icon HD sẵn có (`game/public/assets/items/*.png`), không ghi đè ảnh cũ.

### Lưu ý kỹ thuật còn mở (nếu tinh chỉnh thêm)
- Nút `⛩ Về Sảnh Sơn Môn` trên góc trên phải của 4 map phụ (`TangKinhCac`, `TuyetSon`, `MaVuc`, `ThienGioi`) nên gọi `backToLobby()` giống `TrucLamScene` / `SonMonPreviewScene`.
- Khi mở `Học Viện Cổ Ngữ` từ `Tàng Kinh Các` rồi quay lại, kiểm tra lại tiêu điểm phím `WASD`.

---

## 7. Nâng cấp 7 mục (1 → 7, tuần tự)
- **Mục 1 (Lỗi) — Xong:**
  - Sao lưu `game/src` sang `backup_before_7muc/src`; bỏ nhuộm xanh/đỏ nhân vật ở `equipment.js`, `Fighter.js`, `MapNavigation.js`, `bagAndBestiary.js`.
  - Tạo bản tileset mới `tang_kinh_cac_tiles_seamless.png` (clone mép `x=1/x=30` vào `x=0/x=31`, không ghi đè file cũ) để xóa sọc đen dọc ở sàn Tàng Kinh Các.
  - Đồng bộ 1:1 quái Trúc Lâm (nhóm 3–4 con `Trúc Diệp Xà`, `Hoa Ăn Thịt`, `Trúc Yêu Vương`) giữa Map và Trận, cập nhật tiêu đề theo đúng mục tiêu đang chọn; `npm.cmd run build` xanh.
- **Mục 2 (Giao diện) — Xong:**
  - Thêm `storyData.js`, `attachZoneHudAndQuestCard` (thẻ nhiệm vụ gọn viền vàng đồng thu gọn được) và `showZoneStoryBanner` (fade-out sau ~2.9s) vào `MapNavigation.js`.
  - Mở rộng `quests.js` thêm nhiệm vụ chính cho cả 5 vùng khám phá (giữ nguyên save cũ `kktv_quests_v1`) kèm `getZoneActiveQuest(zoneKey)`.
  - Cân lại bố cục `.equip-modal` và bổ sung 8 biểu tượng SVG mờ rõ nét cho 8 ô trang bị trống trong `bagAndBestiary.js`; `npm.cmd run build` xanh.
- **Mục 3 (Sảnh Sơn Môn) — Xong:**
  - Chuyển đủ chức năng (`openShop`, `openLibrary`, `openDefense`, `openPairs` ở `extras.js`/`library.js`/`modes.js`) sang gắn trực tiếp trên `ui.root` và bố trí thành 4 cụm công trình trong `SonMonPreviewScene.js` (kèm menu `Diễn Võ Trường` cho Boss Mẫu / Thủ Thành / Ghép Cặp).
  - Bỏ sảnh ảnh tĩnh `#lobby` cũ: `backToLobby()` và `ui.showLobby()` chuyển thẳng vào `SonMonPreviewScene` với thanh nút nhanh (`Trang Chủ`, `Sổ Quái`, `Túi [I]`, `Kỹ năng [K]`, `Bản đồ [M]`).
  - Đã kiểm tra `npm.cmd run build` xanh (`0` lỗi).
- **Mục 4 (Map 6 vùng & bóng đổ mềm) — Xong:**
  - Thêm `ensureSoftShadowTexture` + `addContactShadow` (radial gradient mềm) vào `MapNavigation.js` và áp dụng dưới công trình, cây cối, đạo cụ, NPC, người chơi và quái tuần tra trên cả 6 vùng.
  - Tinh chỉnh `TrucLamScene.js`: collider suối bám theo đúng hàm sóng của tile bờ `5`, căn 3 cầu gỗ khớp khít mép hai bờ; sắp xếp `SonMonPreviewScene.js` thành 4 cụm nối đường lát đá rõ ràng.
  - Gắn `attachZoneHudAndQuestCard` + `showZoneStoryBanner` cho cả 6 vùng (`Sơn Môn`, `Trúc Lâm`, `Tàng Kinh Các`, `Tuyết Sơn`, `Ma Vực`, `Thiên Giới`); `npm.cmd run build` xanh.
- **Mục 5 (Sàn đấu 5 layer có chiều sâu) — Xong:**
  - Tạo `BattleStageLayers.js` tách 5 layer parallax riêng biệt (`trời & mây`, `núi xa`, `rừng/công trình giữa`, `mặt đất`, `tiền cảnh`) cho đủ 6 vùng (`son_mon`, `truc_lam`, `tang_kinh_cac`, `tuyet_son`, `ma_vuc`, `thien_gioi`), bỏ dùng 1 ảnh background dính liền.
  - Gắn chuyển động riêng từng vùng (mây trôi, tán cây/đèn đung đưa, lá/hoa/tuyết/tro rơi, tia nắng xiên, gợn nước Trúc Lâm, ánh dung nham Ma Vực) + camera thở parallax nhẹ.
  - Đã kiểm tra `npm.cmd run build` xanh (`0` lỗi).
- **Mục 6 (Hoạt ảnh JRPG 2D Turn-based) — Xong:**
  - Nâng cấp `Fighter.js`: Idle nhún thở lệch pha theo `slotIndex`; Attack 4 pha (`Anticipation` lùi nhẹ → `Dash` `Expo.out` kèm dư ảnh → `Strike` pixelfx → `Retreat` `Cubic.inOut` tiếp đất nén nhẹ).
  - Hit có lực: `hitstop` ~52ms (72ms crit) + chớp trắng 1–2 nhịp + giật lùi `Expo.out` + rung camera nhẹ; Death nghiêng/hạ thấp, mờ dần kèm hạt tan biến và ẩn thanh máu.
  - Nâng cấp số sát thương trong `vfx.js` bay theo quỹ đạo parabol có gia tốc trọng trường; `npm.cmd run build` xanh.
- **Mục 7 (Cốt truyện & vật phẩm từng vùng) & `CAN_VE.md` — Xong:**
  - Hoàn thiện `storyData.js` (mở đầu chuyển sinh, 6 banner vùng, hội thoại gặp & hạ cả 6 Boss), nối `ui.showStoryDialogue` vào `game.js` và tự ghi nhận `boss_<zone>_win` trong `quests.js`.
  - Bổ sung 11 vật phẩm đặc trưng cho đủ 6 vùng vào `equipment.js` (giữ nguyên toàn bộ đồ cũ) và cập nhật `rollLoot(zone, isBoss)` rơi đúng vật phẩm vùng đó.
  - Tạo `CAN_VE.md` liệt kê số ảnh từng vùng + chi phí ước tính (tách Đợt 1 Trúc Lâm chốt phong cách trước Đợt 2 cho 5 vùng còn lại).

---

## 8. Góc Làng Trúc (Pilot `nb3-pixel-prop-craft` + `nb3-pixel-character-craft`)
- **4 Props Top-Down 3/4 (`prop_tool.py grid/sheet/trim` + `check_sprite.py`: `0 FAIL`, `alpha=[0,255]`, `0.0%` viền hồng):**
  - Sao chép sang `game/public/assets/maps/areas/` (tên mới, không ghi đè ảnh cũ) và đăng ký trong `assetsManifest.js`: `lang_truc_nha_1.png` (`154×124`, 30 màu), `lang_truc_nha_2.png` (`161×135`, 30 màu), `lang_truc_gieng.png` (`72×82`, 28 màu), `lang_truc_sap_cho.png` (`95×83`, 28 màu).
- **2 NPC `studio_64/topdown4` (`clean_npc_strips.py` + `assemble_sheet.py`):**
  - Lấy mẫu đúng lưới đo được (`Thôn Trưởng S/E: 256×192`, `Tiểu Thương S: 200×150, E: 256×192`) và chạy bước khử tím viền ngoài (`purple_rim_left = 0`, `alpha = [0, 255]`, `qc.pass = true`, `0` frame cắt/trống).
  - Hàng `W` tự lật từ `E`; riêng **2 sheet `walk_N` (lưng quay lên)** tạm dùng fallback `S` do đụng giới hạn quota ảnh **HTTP 429** (`reset ~4h48m`). Hai NPC trong Làng Trúc được thiết kế đi tuần **Đông ↔ Tây** và dừng đứng hướng **Nam (`f2` + thở nhẹ)** nên toàn bộ frame hiển thị trong game đều là frame thật sạch đẹp (`S, E, W`).
  - Sao chép sang `game/public/assets/npc/thon_truong_sheet.png` và `tieu_thuong_sheet.png` (`512×256`, `64×64`/khung).
- **Tích hợp vào `game/src/scenes/TrucLamScene.js`:**
  - Thêm sân làng + đường đá nối vào `vertLeft` / `mainLower` tại `c=21..41, r=28..40` (`x=672..1344, y=1232..1648`, chừa rộng tránh quái tuần tra `(1450, 1420)` và suối).
  - Đặt cả 4 props & 2 NPC ở `.setScale(2)` khớp tỉ lệ `Hero`, bóng đổ mềm tiếp xúc, collider sát chân tường/đế để đi ra sau Y-sorting (`depth = y`), tương tác `[E]`/Click cho Giếng đá, Thôn Trưởng & Tiểu Thương, đánh dấu trên Minimap.
  - Thư mục trung gian & script hậu kỳ nằm riêng trong `pixel_lang_truc/` (không chạm `tools/`).

---

## 9. UI Overhaul 5 Màn Hình & Sửa 2 Lỗi Tồn Đọng (`Moonlighter` / `Blasphemous` / `Wargroove` / `Stardew` / `Celeste`)
- **Hệ thống quản lý Modal LIFO & phím `Esc` (`game/src/ui/modalManager.js`):** Đóng duy nhất cửa sổ trên cùng (`Esc`), khôi phục focus về canvas (`resetKeys` + `queueMicrotask`), gắn guard tránh `TuyetSonScene` / `MaVucScene` / `ThienGioiScene` thoát nhầm về sảnh khi bấm `Esc` đóng modal.
- **Sửa 2 lỗi tồn đọng:**
  - **Phím `L` (`attachAmbientLighting`):** chuyển sang `window` capture `keydown` (`KeyL` / `'l'`), luôn đổi mượt `☀ Sáng → 🌇 Hoàng hôn → 🌙 Đêm` ngay sau khi đóng `[I]`, `[K]`, `[M]` và thoại NPC.
  - **`Bia Suối Ngọc` (`game/src/data/subzones.js`):** dời từ `(7420, 6120)` sang **`(7650, 6320)`** cạnh bờ Đông Nam hồ cá koi, không chắn trước tầng giữa thác `wf_grand_jade`.
- **5 Màn hình UI mới** (bảng màu `#1B1E2B`, `#C9A24B`, `#F6EFD9`, font tiếng Việt dễ đọc không monospace, nội dung `>= 16px`, nhãn phụ `>= 13px`):
  1. **Túi đồ `[I]`, Đội hình & Pet (`game/src/ui/bagAndBestiary.js`):** cuốn sổ mở đôi kiểu Moonlighter (thanh đội hình 5 nhân vật phía trên, trang trái 5 tab + lưới + chi tiết, trang phải sân khấu nhân vật 8 ô trang bị + 4 Pet, thẻ đánh dấu sách thò mép phải hiển thị Lực chiến & so sánh xanh/đỏ).
  2. **Cây Kỹ Năng `[K]` (`game/src/skillTree.js`, `game/src/ui/progressionScreens.js`):** bố cục tối cổ kính kiểu Blasphemous, tách biệt 100% tên/icon/mô tả/lore của cả 5 nhân vật (`Kiếm Pháp Nhập Môn`, `Phù Chú Nhập Môn`, `Linh Bộ Nhập Môn`, `Cổ Ngữ Khai Tâm`, `Ảnh Đao Nhập Môn`), sơ đồ nhánh hình thoi dọc bên trái và khung minh họa + mô tả + nút nâng cấp lớn bên phải.
  3. **Sổ Quái & Sổ Từ Vựng (`game/src/ui/bagAndBestiary.js`, `game/src/library.js`):** Bách khoa toàn thư kiểu Wargroove Codex với tab ngang (6 tab Quái + tab `📚 Sổ Từ Vựng`), danh sách dọc bên trái (bóng đen `???` cho quái chưa gặp), mô tả/chỉ số giữa, sprite đứng trên nền địa hình vùng + vòng khắc hệ (`Hỏa > Băng > Lôi > Độc`) bên phải.
  4. **Bản đồ `[M]` (`game/src/scenes/MapNavigation.js`):** khung gỗ đồng 4 đinh tán kiểu Stardew Valley bao quanh `world_map_scroll.png`, nhãn tên vùng treo dưới từng khu vực, biển tên treo dưới cạnh đáy bản đồ và cột phải 5 phân khu dịch chuyển nhanh.
  5. **Khung thoại NPC (`game/src/ui/npcDialogue.js`):** hộp thoại kiểu Celeste có góc viền cổ, chân dung sprite thật bên trái, tự tô màu địa danh (`#7dd3fc`), vật phẩm/Boss (`#fde047`), từ vựng tiếng Anh (`#6ee7b7` — chỉ tô từ in hoa/từ điển game, không tô nhầm tiếng Việt không dấu như `xem`) và mũi tên `▼` báo bấm tiếp.
- **Kiểm định:** `npm.cmd run build` xanh (`59 modules`, `0` lỗi), `node --test scripts/test_battle_rules.mjs` **8/8 PASS**, Browser QA (`http://localhost:8000/`, `1280×720`) **0 console error**, **0 failed HTTP request** (`50/50`), đủ 5 màn hình + 2 lỗi đều **PASS**.

---

## 10. Nâng cấp Trọn Bộ 6 Vùng Thế Giới Mở & Đồ Hoạ Động 4 Khung (Hoàn thành trên HEAD `963ca1d`)
- **Engine chung (`MapNavigation.js`, `ChunkManager.js`, `assetsManifest.js`, `npcDialogue.js`, `worldExpansion.js`):**
  - Toàn bộ **95 spritesheet 4 khung** (`58` NPC `strip4`/`walk4` + `37` đạo cụ/thác/cổng/lửa/lư hương/đèn/cờ/rương — `BAD=0`, `alpha=[0,255]`, `mag=0`, `half=0`), trong đó **8 sheet nâng cấp trực tiếp từ Google Flow `Nano Banana 2.1` (`0 tín dụng`, 1.050 tín dụng giữ nguyên)**.
  - Camera Culling toàn diện (`cullableAnims` tự pause/resume anim, `cullableEmitters` bật/tắt `emitter.on`, `windFlora` gộp 1 vòng duy nhất lệch pha theo vị trí).
  - Đặt **đúng `1 Bệ Truyền Tống`** (4 khung xoay Bát Quái ngọc từ Google Flow) tại phân khu đầu tiên của mỗi vùng — click hoặc `[E]` mở thẳng Bản đồ `[M]`.
  - Sửa bug `MaVucScene.js` lệch index phân khu (`h1/h2/h3` → tra theo `id`), sửa bug `TangKinhCacScene.js` đặt quái trong khu an toàn `tk_east_wing`, bổ sung `colliderMode: 'topleft'` cho `addGrandPortal`, nâng `sm_npc_thoren_s` lên anim 4 khung.
- **Kết quả kiểm định `verify_world_layout.mjs all` (`6/6 PASS`, `0` vi phạm `< 300px`, `0` quái trong khu an toàn):**
  - **Sơn Môn (`aaa27b8`):** 5 phân khu · **18 công trình** (`5 cũ + 13 mới`, min `520px`) · **+21 NPC** · 8 Linh Thảo · Thác 3 tầng · 0 quái.
  - **Trúc Lâm (`6ab6708`):** 5 phân khu · **15 công trình** (`8 cũ + 7 mới`, min `305px`) · **+12 NPC** · 7 Linh Thảo · 6 điểm quái.
  - **Tàng Kinh Các (`25dbbbe`):** 5 phân khu · **13 công trình** (`4 cũ + 9 mới`, min `420px`) · **+11 NPC** · 6 Linh Thảo · 4 điểm quái.
  - **Tuyết Sơn (`6582b4a`):** 5 phân khu · **11 công trình** (`5 cũ + 6 mới`, min `360px`) · **+12 NPC** · 6 Linh Thảo · 5 điểm quái.
  - **Ma Vực (`a2bb34b`):** 5 phân khu · **15 công trình** (`5 cũ + 10 mới`, min `361px`) · **+13 NPC** · 6 Linh Thảo · 5 điểm quái.
  - **Thiên Giới:** 5 phân khu · **12 công trình** (`7 cũ + 5 mới`, min `340px`) · **+13 NPC** · 6 Linh Thảo · 5 điểm quái.
- **Tổng cộng:** **84 công trình** (`34 cũ + 50 mới`), **+82 NPC mới** (tổng >110 NPC toàn lục địa), **39 Linh Thảo đường nối**, **25 điểm quái tuần tra ngoài khu an toàn**, **6/6 Bệ Truyền Tống**.
- **Build & Test:** `npm.cmd run build` (`60 modules`, `0 lỗi`), `node --test scripts/test_battle_rules.mjs` (**8/8 PASS**).

---

## 11. Kiến trúc Đồ Sộ Nguy Nga & Bố cục Không Chạm Nhau (Khớp 7 Ảnh Mẫu)
- **24 Công trình & Cầu đồ sộ (`game/public/assets/maps/grand/grand_*.png`):** 6 sheet `2×2` từ Google Flow (`Nano Banana 2.1`, tắt `Agent`, `0 tín dụng`, giữ nguyên `1.050` tín dụng), hậu kỳ qua [slice_grand_architecture.py](file:///d:/Downloads/project%20vibe%20code/game/game%20tu%20tien%20tieng%20anh/game/scripts/slice_grand_architecture.py) (**`24/24` `alpha=[0,255]`, `half=0`, `mag=0`, `TOTAL_BAD=0`**).
- **Chống chạm nhau tuyệt đối ([SpatialGuard.js](file:///d:/Downloads/project%20vibe%20code/game/game%20tu%20tien%20tieng%20anh/game/src/utils/SpatialGuard.js), [ChunkManager.js](file:///d:/Downloads/project%20vibe%20code/game/game%20tu%20tien%20tieng%20anh/game/src/scenes/ChunkManager.js), [MapNavigation.js](file:///d:/Downloads/project%20vibe%20code/game/game%20tu%20tien%20tieng%20anh/game/src/scenes/MapNavigation.js)):**
  - `buildZoneExclusions` tự động đăng ký mọi công trình/cầu/Bệ Truyền Tống/bia đá tránh cây & vách đá mọc đè.
  - `ChunkManager` giãn mọi cây/đá `>= 200 px`, thêm sông/vực dung nham/ngân hà với **3 cầu đồ sộ đặc trưng** đặt đúng giao lộ ở Trúc Lâm (`grand_tl_bridge`), Tuyết Sơn (`grand_ts_suspension_bridge`), Ma Vực (`grand_mv_lava_bridge`), Thiên Giới (`grand_tg_cloud_bridge`); cộng cầu nội khu Sơn Môn (`grand_sm_bridge`) và Tàng Kinh Các (`grand_tk_bridge`).
  - Bảo vệ click NPC bằng `isAnyDomModalOpen()` (không lọt click khi đang mở `[M]`).
- **Kiểm định `verify_world_layout.mjs all` (`6/6 PASS`, `minDist 451–680 px`, khớp chính xác số công trình từng phân khu trong 6 ảnh sơ đồ):**
  - **Sơn Môn:** `[3,4,6,3,2]` = 18 · `minDist=540px` · +21 NPC
  - **Trúc Lâm:** `[8,1,3,1,2]` = 15 (vòng tròn 8 nhà!) · `minDist=451px` · +12 NPC
  - **Tàng Kinh Các:** `[3,4,3,2,1]` = 13 · `minDist=680px` · +11 NPC
  - **Tuyết Sơn:** `[6,1,1,2,1]` = 11 (lục giác 6 lều/nhà!) · `minDist=560px` · +12 NPC
  - **Ma Vực:** `[4,1,6,3,1]` = 15 (vòng tròn 6 điểm Làng Cháy!) · `minDist=560px` · +13 NPC
  - **Thiên Giới:** `[3,2,1,4,2]` = 12 · `minDist=640px` · +13 NPC
- **QA:** `npm.cmd run build` (`61 modules`, `0` lỗi), `8/8` unit tests **PASS**, trình duyệt thực tế (`http://localhost:8000/`) **`0` console error**, **`0` HTTP 404/500** (`50/50`).

---

## 12. Hoàn thiện 7 Nâng cấp Nhân vật, Kiếm Bay, Nước Động, 3 Tiểu Khu & Cư Dân Sống
1. **Nhân vật chính không cắt người & đổi hướng mượt (`MapNavigation.js`):** Thêm `updateHeroDirectionalState(scene, vx, vy, time)` xóa crop mỗi frame, cập nhật `heroDirAngle`/`heroFacing`/`flipX`/độ nghiêng dọc, đồng bộ `depth` (`y + 450` khi bay, `y + 4` khi đi bộ), bóng đổ & nhãn tên trên cả 6 scene.
2. **Thanh kiếm thật khi `Ngự Kiếm [F]` (`MapNavigation.js`):** Tải `assets/items/kiem.png` (`fly_sword_jade`) xoay theo 8 hướng (`ang - 3π/4`), nâng `origin` tạo độ lơ lửng (`flyLift`) kèm bóng mờ dưới mặt đất, `sword.depth < player.depth`, vệt linh khí ở đuôi kiếm (tắt khi hạ cánh) và gợn sóng khi bay lướt qua mặt nước.
3. **Hiệu ứng nước sống động (Camera-Culled):** `attachLivingWaterEffects(scene, zoneKey)` chạy pool cố định 20 vệt chảy + 14 điểm lấp lánh trên sông/suối theo màu từng biome (`WATER_FX_PALETTE`), kèm gợn sóng nhỏ khi đi bộ sát mép nước (`<= 28px`).
4. **Dọn đá/cột rác & dựng 3 tiểu khu có công năng (`ChunkManager.js`, `CourtyardLayout.js`):** Loại bỏ `/rock|pillar|crystal|pebble|boulder|bones/i` khỏi `floraKeys` (vách đá chỉ ở rìa ngoài map), tạo 3 tiểu khu có biển tên ở mọi vùng (`Dược Viên` 4 `spirit_herb` hái được, `Bãi Tu Luyện` thiền nhận linh khí, `Báu Vật Cổ Ngữ` rương + bia cổ).
5. **Khóa luật cầu trên nước (`ChunkManager.js`, `TangKinhCacScene.js`):** Sông luôn vẽ liên tục bên dưới mọi cầu; bổ sung kênh Hồ Sen thật (`420×164 px`, `depth = 4`, lá sen, cá chép koi, va chạm `isWater: true` hai bên) dưới `tk_corridor_pav` (`solid: false, depth: 8`).
6. **`SAFE_ZONE_RADIUS = 420px` (`worldExpansion.js`, `verify_world_layout.mjs`):** Dời toàn bộ `patrolSpots` ở cả 5 vùng chiến đấu ra ngoài khu an toàn và cách mọi NPC (kể cả NPC inline trong scene) tối thiểu `478 px`.
7. **NPC cộng đồng sống (`MapNavigation.js`, `worldExpansion.js`):** Sửa lỗi chồng `sm_add_16`/`sm_add_17` (`12px` → `104px`), gom cặp/nhóm NPC đối diện `88–104 px` trước công trình cả 6 vùng (`pairs`: `10 / 6 / 4 / 5 / 6 / 5`), bật bong bóng thoại nền 6–12s kèm từ vựng tiếng Anh + icon (`!`, `?`, `...`, `♪`, `⚔`), tia lửa giao kiếm giữa cặp `spar` (`<= 155px`) và phản ứng dừng quay mặt + chào khi người chơi lại gần (`<= 96px`).
- **Kiểm định CLI:** `npm.cmd run build` (`62 modules`, `0` lỗi), `node --test scripts/test_battle_rules.mjs` (**8/8 PASS**), `node scripts/verify_world_layout.mjs all` (**6/6 PASS**, kiểm tra thêm `tk_corridor_pav`, chống chồng NPC `< 48px`, cặp xã hội `<= 165px`, và `SAFE_ZONE_RADIUS = 420px`). Chưa chạy lại kiểm tra trình duyệt cho đợt commit này (tab trước người dùng đang nắm quyền điều khiển).

---

## 13. Sửa Lỗi Màn Hình Đen Khiêu Chiến, Cụm Làng/Phố 6 Vùng & VFX/AI/Loot Riêng Từng Quái
1. **Sửa triệt để lỗi màn hình đen khi ấn `Khiêu Chiến` (`BattleScene.js`, `MapNavigation.js`, `game.js`):**
   - `BattleScene` `onSoloMonster` nay dừng/ngủ đúng scene thế giới mở đang chạy (lưu `returnSceneKey`), mở lại `#ui`, `resetFX()` camera, `wake` + `bringToTop('BattleScene')` và bọc `try/catch` có fallback an toàn.
   - Bọc `try/catch` cho `setArenaZone`, `setFightersVisible` (dùng `zoneBackdrop` nếu lỗi) và `f.setCharacter` (fallback `'enemy_1'`), kèm lắng nghe sự kiện `wake` để reset FX camera.
   - Sửa lỗi `const note` trong `game.js` (`end(win)`) gây `TypeError` khi pet hồi lực sau trận.
2. **Lấp đầy khoảng trống 6 vùng thành cụm làng/phố (`subzones.js`, `ChunkManager.js`, `CourtyardLayout.js`, `TuyetSonScene.js`):**
   - Bổ sung 2 sân lát đá Phố Bắc & Phố Nam nối liền trục đường (`getZonePortalPlazas`, `getZoneRoads`) cho cả 6 vùng, xóa sạch cụm đá/tuyết rời (`snow_lg`/`snow_md`) ở Tuyết Sơn.
   - Dựng `spawnVillageClusters` với trà quán, tiệm thuốc, kho lương, sạp đèn lồng, nhà sàn tre, lò đan lát, sạp sách cổ, bàn mài mực, hành lang đọc kinh, nhà gỗ ống khói ấm + lửa trại chung (Tuyết Sơn), quán đèn dầu/lò rèn hắc thạch (Ma Vực), đình bạch ngọc/gác hạc (Thiên Giới) và các cặp NPC cư dân thoại tiếng Anh + phản ứng `<= 96 px`.
   - Ghi nhận 3 prompt Google Flow (`Nano Banana 2.1`, `0 tín dụng`, `#FF00FF`) vào `CAN_VE.md` do phiên Flow tự động gặp reCAPTCHA Enterprise.
3. **VFX, AI Pattern & Loot Table riêng từng loài quái (`monsters.js`, `equipment.js`, `game.js`):**
   - Gắn `aiPattern` (`melee`, `ranged`, `healer`, `tank`, `boss` cuồng nộ `<= 50% HP`), `fxProfile` (`fire`, `ice` kèm khung đóng băng & `+18 TU`, `lightning` kèm `+12 TU`, `poison` kèm độc, `shadow`) và `lootTable` nguyên liệu đặc trưng từng vùng + Tinh Thể Cổ Ngữ hiển thị trên màn hình thắng trận.
- **Kiểm định CLI:** `npm.cmd run build` (`62 modules`, `0` lỗi), `node --test scripts/test_battle_rules.mjs` (**8/8 PASS**), `node scripts/verify_world_layout.mjs all` (**6/6 PASS**). Kiểm tra trình duyệt dừng ở lượt 2 trận Tuyết Sơn do người dùng nhấn Stop (`agent-tab-12`).

---

## 14. Nâng Cấp Đồ Họa Indie Atmospheric 6 Vùng, 4 Nhà Flow Mới, VFX/Khiên Ngọc & Sửa Lỗi Click Quái Map
1. **Google Flow 1-Image Smoke Test & Tích Hợp 4 Công Trình Mới (`0 tín dụng`, `Nano Banana 2.1`, `#FF00FF`):**
   - Thử 1 ảnh trước thành công (`Pixel_art_wuxia_village_buildings_bec4b638.png`), hậu kỳ qua `game/scripts/slice_village_buildings.py` xuất **4/4 PNG sạch** (`alpha=[0,255], mag=0, half=0`) vào `game/public/assets/maps/villages/`: `vil_sm_teahouse`, `vil_ts_log_cabin`, `vil_tk_reading_pav`, `vil_tl_stilt_house`, đăng ký ở `assetsManifest.js`, preload ở `MapNavigation.js` và gắn vào `VILLAGE_CLUSTER_SPECS` (`CourtyardLayout.js`).
   - Đợt 2 dính `BOT_CHECK_DETECTED` trước khi gửi nên dừng ngay; 2 prompt còn lại giữ trong `CAN_VE.md`.
2. **Phối cảnh cây cối, đường đất & tiền cảnh (`ChunkManager.js`, `CourtyardLayout.js`):**
   - Thay đường cắt cứng sân/đường bằng viền loang alpha 3 lớp + cỏ rêu chen mép đá + cụm cỏ & hoa dại theo từng biome (`ZONE_GROUND_FLORA`).
   - Bổ sung `attachForegroundFraming` đặt tán đào/trúc/thông/mây tiền cảnh (`depth: y + 260`), tự mờ mượt xuống `alpha = 0.30` khi người chơi lại gần `<= 145 px`.
3. **Ánh sáng môi trường, sương mù, vòng cổ ngữ xoay & kiếm bay (`MapNavigation.js`):**
   - `attachAmbientLighting` áp `ZONE_ATMOSPHERE` riêng từng vùng + **Layered Ground Mist** (pool 10 dải sương bán trong suốt trôi ngang) + 18 hạt không khí (`ADD`: cánh đào / đom đóm / bụi vàng / tuyết nghiêng / tàn tro), giữ phím `[L]` chuyển Sáng/Hoàng hôn/Đêm.
   - Tạo texture `ancient_rune_ring` gắn 2 vòng cổ ngữ xoay ngược chiều (`ADD`) cho mọi cổng dịch chuyển và `Bệ Truyền Tống`.
   - Nâng cấp `fly_sword_jade` (`scale: 1.44`) kèm vệt sáng cyan/vàng ở đuôi kiếm; làm giàu bảng màu `WATER_FX_PALETTE` theo ánh sáng vùng.
4. **Sửa lỗi chiến đấu, `Khiên Ngọc` & Loot Badges (`monsters.js`, `game.js`, `ui.js`, `BattleScene.js`, `MapNavigation.js`):**
   - Sửa `Hàn Băng Tuyết Yêu 1` và quái băng sang đúng `element: 'Băng'`, `fxProfile: 'ice'`.
   - Thêm hiệu ứng **`Khiên Ngọc`** (`divine-shield` + vòng ngọc lục bảo `0x34d399`) khi bấm **`🛡 Thủ`**, tăng tương phản VFX cho cả 5 hệ (gai băng + khung băng đóng quanh nhân vật, vòng lửa, sét dọc + flash, lốc lá + độc tím, chém bóng tối), và hiển thị **loot pill badges** rõ ràng trên màn hình `CHIẾN THẮNG`.
   - Sửa lỗi `TypeError: Cannot read properties of null (reading 'cut')` khi click quái trực tiếp ngoài map (`mgr.stop`/`mgr.wake`/`bringToTop` + `setTimeout(..., 0)` + `try/catch` quanh `setCharacter`/`setEquipVisual`).
   - Giãn tuần tra `sm_add_02` ở Sơn Môn (`x: 4996`, `4932..5008`) tránh đứng đè lên `sm_add_04`.
- **Kiểm định:** `npm.cmd run build` (`62 modules`, `0` lỗi), `node --test scripts/test_battle_rules.mjs` (**8/8 PASS**), `node scripts/verify_world_layout.mjs all` (**6/6 PASS**), và **6 ảnh chụp thật từ `http://localhost:8000/`**:
  - `evidence_1_son_mon_atmosphere.png`, `evidence_2_water_bridge_sword.png`, `evidence_3_truc_lam_foreground.png`, `evidence_4_battle_ice_shield.png`, `evidence_5_victory_loot.png`, `evidence_6_map_click_battle.png` (`0` lỗi `reading 'cut'`, `0` màn hình đen, `0` lỗi HTTP).

---

## 15. Tích Hợp Trọn Bộ 10 Hệ Thống Thế Giới Mở (2.1 → 2.10)
1. **Dữ liệu & Lưu trữ thuần JS (`openWorldSystems.js`, `cutscenes.js`, `quests.js`, `equipment.js`):**
   - `TIME_PHASES` (`Sáng → Trưa → Chiều → Tối`), `ZONE_WEATHER_CYCLE` (`sunny`, `rain`, `fog`, `snow`), `ZONE_SCENIC_FEATURES` (hồ nước nhỏ có bờ rêu & collider, đường mòn đất tắt, lối hang ẩn), `ZONE_EXPLORATION_POINTS` (Sơn Môn đủ 8/8 loại: `secret_chest`, `cave`, `ruin`, `stele_rune`, `herb` đêm/sương, `lost_item`, `secret_realm`, `viewpoint`), `ZONE_RESOURCE_NODES` (4 loại: `herb`, `ore`, `wood`, `fish`), `NPC_SCHEDULES` (lịch 4 buổi + thoại manh mối), `CRAFT_RECIPES` (4 tab: Luyện đan, Rèn vũ khí, Trang bị, Nâng cấp Pháp Bảo).
   - Mở rộng `storyProgress` lưu `unlockedWaypoints`, `discoveredSecrets`, `activatedViewpoints`, `foundLostItems`, `metNpcs`, `collectedResources`, `solvedRunes` và `getZoneExplorationStats`.
   - Mở rộng `quests.js` đủ 8 kiểu (`Khám phá`, `Điều tra`, `Giải đố`, `Thu thập`, `Hộ tống`, `Truy tìm`, `Đánh Boss`, `Cổ Ngữ`) với chuỗi 6 nhiệm vụ Sơn Môn + `getQuestStage`.
   - Mở rộng `equipment.js` thêm 7 vật phẩm nguyên liệu/chế tạo, `getBagCount`, `consumeItems`, `getArtifactLevel`, `upgradeArtifact` (`+4 ATK / +18 HP` mỗi cấp).
2. **UI & Gameplay (`craftingModal.js`, `OpenWorldSystems.js`, `MapNavigation.js`):**
   - `craftingModal.js`: modal **Lò Rèn & Đài Đan `[C]`** 4 tab nối trực tiếp tài nguyên thu thập ngoài map vào chế tạo & nâng cấp Pháp Bảo (đăng ký LIFO `Esc` trong `modalManager.js`).
   - `OpenWorldSystems.js`: hồ tự nhiên, đường mòn đất, đủ 8 loại điểm khám phá (có modal **Cổ Ngữ Puzzle 4 đáp án**, `Nguyệt Lộ Thảo` chỉ hiện buổi Tối/Sương mù), 4 loại điểm tài nguyên hồi sau 25s, phản hồi tương tác (`playInteractFeedback`), lịch NPC theo buổi & thoại động kèm manh mối.
   - `MapNavigation.js`: chu kỳ Ngày/Đêm 4 buổi tự trôi mỗi `75s` (nút `[L]`) + nút Thời tiết vùng (có hạt mưa nhẹ), AI quái tuần tra ngoài `SAFE_ZONE_RADIUS` phát hiện **`!`** đuổi theo (`1.45×`) hoặc chạy trốn **`💨`** nếu quá yếu, **Nhật ký Khám phá** ngay trong `[M]`, xem trước tên/cấp vùng khóa, mở khóa **từng** điểm dịch chuyển con khi tới gần `<= 140 px` (chỉ mở sẵn `sm_plaza`), gắn nút `⚒ Chế tạo [C]` dưới Minimap và mở Lò Rèn/Đài Đan khi click `sm_forge_hall`/`sm_pill_shop`.
- **Kiểm định:** `npm.cmd run build` (`65 modules`, `0` lỗi), `node --test scripts/test_battle_rules.mjs` (**8/8 PASS**), `node --test scripts/test_open_world_systems.mjs` (**5/5 PASS**), `node scripts/verify_world_layout.mjs all` (**6/6 PASS**), và **4 ảnh chụp thật từ `http://localhost:8000/`** (`0` console error, `0` HTTP 4xx/5xx):
  - `ow_1_son_mon_systems.png`, `ow_2_crafting_modal.png`, `ow_3_world_map_log.png`, `ow_4_monster_ai.png`.
- **Bản vá sau QA:** Sửa kiểm tra `wpUnlocked` trong `[M]` để chỉ kiểm tra từng `sz.id` thay vì `curZoneKey` (để các phân khu 2–5 chưa tới hiện đúng `🔒 Tới mốc để mở (Chỉ đường)`).

---

## 16. Phủ Kín 10 Hệ Thống Thế Giới Mở Cho Đủ 6/6 Vùng
1. **Dữ liệu 5 vùng (`truc_lam`, `tang_kinh_cac`, `tuyet_son`, `ma_vuc`, `thien_gioi`) đạt chuẩn Sơn Môn (`openWorldSystems.js`, `equipment.js`):**
   - Bổ sung 2 định nghĩa vật phẩm còn thiếu trong `EQUIP_ITEM_DEFS`: `bi_kip_co_ngu` (`Cuộn Cổ Ngữ Hiếm`) và `tinh_the_co_ngu` (`Tinh Thể Cổ Ngữ`).
   - `ZONE_SCENIC_FEATURES`: cả 6/6 vùng đều có `>= 2` hồ nước nhỏ (`ponds`), `>= 3` đường mòn đất tắt (`shortcuts`) và `>= 1` lối hang ẩn (`caves`) khớp tọa độ điểm `cave`.
   - `ZONE_EXPLORATION_POINTS`: cả 6/6 vùng đủ **8/8 loại** (`secret_chest` ×2, `cave`, `ruin` kèm `puzzle`, `stele_rune` kèm `puzzle` + `clue`, `herb` `nightOrFogOnly: true`, `lost_item`, `secret_realm`, `viewpoint` ×2), câu đố tiếng Anh đúng chủ đề từng vùng.
   - `ZONE_RESOURCE_NODES`: cả 6/6 vùng đủ **4/4 loại** (`herb`, `ore`, `wood`, `fish`) gắn đúng nguyên liệu từng vùng.
   - `NPC_SCHEDULES`: mở rộng lên **18 NPC không tuần tra** (3 NPC/vùng × 6 vùng), đủ lịch 4 buổi (`morning`/`noon`/`afternoon`/`night`), `clue` và `questHint`.
   - `CRAFT_RECIPES`: mở rộng từ 5 → **13 công thức** phủ đủ 4 tab (`alchemy`, `weapon`, `armor`, `artifact`) và nguyên liệu đặc trưng cả 6 vùng.
2. **Đồng bộ logic (`OpenWorldSystems.js`, `quests.js`, `MapNavigation.js`, `craftingModal.js`):**
   - `OpenWorldSystems.js`: đổi `alreadyDone` sang hàm động `isPointDone()` chặn nhận thưởng lặp, giới hạn `quests.recordEvent('sm_viewpoint_done')` đúng ở `son_mon`, và hỗ trợ `sch.questHint` tổng quát cho mọi NPC có lịch.
   - `quests.js`: thêm 9 nhiệm vụ Khám phá & Giải đố cho 5 vùng (`tl_exp_cave`, `tl_puz_stele`, `tk_exp_cave`, `ts_exp_cave`, `ts_puz_stele`, `mv_exp_cave`, `mv_puz_stele`, `tg_exp_cave`, `tg_puz_stele`).
   - `MapNavigation.js`: mở rộng `CRAFT_BUILDING_TABS` cho 5 vùng (`tl_doc_stilt`, `tk_ink_shop`, `ts_lodge_med`, `mv_smithy`, `tg_cloud_tea`) click mở đúng tab Lò Rèn & Đài Đan `[C]`.
   - `craftingModal.js`: hiển thị nhãn vùng `zoneLabel` và cộng `xpBonus` cho cả nhánh `isArtifactUpgrade`.
3. **Kiểm định:**
   - Mở rộng `game/scripts/test_open_world_systems.mjs` kiểm tra chặt cả 6 vùng (đủ 8/8 điểm khám phá, 4/4 tài nguyên, `ponds`/`shortcuts`/`caves`, 4 đáp án puzzle, item/icon tồn tại thật, 18 lịch NPC 4 buổi không tuần tra, ID duy nhất, tránh lòng 2 sông & công trình, `SAFE_ZONE_RADIUS >= 420px`).
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **14/14 PASS**.
   - `node scripts/verify_world_layout.mjs all`: **6/6 PASS**.
   - `npm.cmd run build`: **0 lỗi** (`65 modules`, `dist/assets/index.d9c516e4.js`, `2163.42 KiB / gzip: 542.18 KiB`).

---

## 17. Bổ Sung 20 PNG Asset Mới & Lấp Kín Vùng Trống Cả 6/6 Vùng
1. **4 sheet `2×2` mới qua Nano Banana (`image-generator`, `0` tín dụng Flow/Veo3, hậu kỳ `game/scripts/slice_expansion_pack.py` — `20/20` PNG `alpha=[0,255], mag=0, half=0, TOTAL_BAD=0`):**
   - **8 công trình mới** (`assets/maps/villages/`): `vil_mv_forge_stall`, `vil_mv_basalt_house`, `vil_tg_jade_tea`, `vil_tg_crane_pav`, `vil_sm_inn`, `vil_tl_watermill`, `vil_tk_scroll_shop`, `vil_ts_hotspring_hut`.
   - **4 NPC dân làng mới** (`assets/npc/`, `64×64` neo `foot_y=60`): `vil_npc_peddler_s`, `vil_npc_scholar_s`, `vil_npc_soup_vendor_s`, `vil_npc_peach_maiden_s`.
   - **4 quái vật mới** cho 4 vùng sau: HD (`assets/monsters/`: `ink_slime`, `snow_yeti`, `lava_hound`, `cloud_kirin`) + 4 dải đi tuần 4 khung (`assets/monsters/quai_v2/<zone>/02/di_chuyen.png`, `256×64`).
2. **Đăng ký & tích hợp (`assetsManifest.js`, `MapNavigation.js`, `monsters.js`):**
   - Preload đủ 8 nhà + 4 NPC mới trong `preloadOpenWorldAssets`; mở rộng `buildZoneExclusions` loại trừ hồ nước (`ponds`), điểm khám phá và tài nguyên để rừng dày không đè lên điểm tương tác.
   - Gắn 4 quái mới vào `ZONE_DEFS` của `tang_kinh_cac`, `tuyet_son`, `ma_vuc`, `thien_gioi` và đổi `pixelId` xen kẽ `'01'`/`'02'` để quái tuần tra ngoài map phong phú hơn.
3. **Lấp kín mọi khoảng trống bản đồ (`ChunkManager.js`, `subzones.js`, `CourtyardLayout.js`):**
   - `ChunkManager.js`: thêm `distOutsideEstate`, tạo vành đai vách núi tự nhiên ngoài `estateBounds + 240px`, bỏ giới hạn cứng `nearCourtyard <= 280px`, tăng mật độ cây/bụi (`20..26`/chunk) và cụm cỏ hoa (`26`/chunk).
   - `subzones.js`: bổ sung 2 sân lát đá Đông-Bắc & Đông-Nam + nhánh đường trục nối vào cho cả **6/6 vùng**.
   - `CourtyardLayout.js`: nâng cấp cụm Tây của `ma_vuc`/`thien_gioi` bằng 4 nhà mới và thêm **2 cụm Làng/Trạm phía Đông** (nhà, đèn lồng, lửa trại, 4 NPC mới + thoại tiếng Anh) cho **tất cả 6/6 vùng**, giữ nguyên `WORLD_EXPANSION` và `SAFE_ZONE_RADIUS >= 420px`.

---

## 18. Nâng Cấp Trọn Vẹn Khu Vực Trúc Lâm (Cấp 5–15) — `Bí Mật Sau Rừng Trúc`
1. **Bộ 27 PNG pixel-art mới (`game/scripts/slice_truclam_secret.py`, Nano Banana `0 tín dụng Flow`, `TOTAL_BAD=0`, `mag=0`, `half=0`):**
   - **12 công trình/đạo cụ** (`assets/maps/truclam_secret/`): `tl_sec_cave_nameless`, `tl_sec_cave_beast`, `tl_sec_bridge_broken`, `tl_sec_bridge_fixed`, `tl_sec_bush_secret`, `tl_sec_pillar_off`, `tl_sec_pillar_on`, `tl_sec_spirit_tree`, `tl_sec_waterfall_stele`, `tl_sec_glow_bamboo`, `tl_sec_rune_altar`, `tl_sec_ma_ngu_shard`.
   - **4 NPC mới + 4 dải anim 4 khung** (`assets/npc/` & `assets/npc/anim/`): `Lâm Dược Sư`, `Đệ tử Lạc Sơn`, `Người Gác Miếu`, `Thợ Săn Vương` (`scale = NPC_MAP_SCALE` ngang `Kiếm Khách`).
   - **3 quái mới + 3 dải đi tuần + Boss** (`assets/monsters/` & `quai_v2/truc_lam/{02,05,08}/di_chuyen.png`): `Sói Trúc`, `Nhện Độc`, `Mộc Linh`, và Boss **`Thanh Trúc Xà Vương`** (`BOSS_THANH_TRUC_XA_VUONG`).
2. **7 tiểu khu & 6 cơ chế khám phá (`trucLamSecret.js`, `TrucLamSecretModule.js`, `TrucLamScene.js`):**
   - Hiển thị rõ đủ **7 tiểu khu** tại hiện trường & trên `[M]`: `Rừng Trúc Ngoại Vi`, `Suối Thanh Tuyền`, `Bãi Đá Linh`, `Miếu Cổ`, `Rừng Trúc Sâu`, `Hang Yêu Thú`, `Động Phủ Vô Danh`.
   - Đủ 6 cơ chế (lưu bền `kktv_truclam_secret_v1`): **5 khóm trúc phát sáng đêm/sương**, **4 cây Gỗ linh chặt `[E]`**, **bụi trúc che lối ẩn**, **cầu gỗ hỏng nộp `2 Gỗ Linh` để sửa**, **bia đá cổ sau thác**, **3 cột đá cổ (`WIND` · `WOOD` · `SPIRIT`)** + modal ghép đúng thứ tự **`WIND → WOOD → SPIRIT`** mở `Động Phủ Vô Danh`.
3. **Chuỗi nhiệm vụ chính 7 bước, phần thưởng & kỹ năng mới (`SonMonPreviewScene.js`, `quests.js`, `game.js`, `equipment.js`, `skillTree.js`, `progressionScreens.js`):**
   - Nhận từ Sư phụ Huyền Chân (Bước 1) → Điều tra Hang Yêu Thú (Bước 2) → Dấu vết đệ tử mất tích (Bước 3) → Kích hoạt 3 cột đá cổ (Bước 4) → Mở `Động Phủ Vô Danh` (Bước 5) → Hạ **`Thanh Trúc Xà Vương`** (Bước 6) → Phát hiện dấu vết **Ma Ngữ** dẫn sang **`Tàng Kinh Các`** (Bước 7).
   - Phần thưởng: `+5 Trúc Linh`, `+3 Gỗ Linh`, `Thanh Trúc Kiếm`, `Mảnh Cổ Ngữ Đầu Tiên`, mở khóa kỹ năng mới **`Thanh Trúc Tâm Pháp`** (`tl_bamboo_secret`) trong Cây Kỹ Năng `[K]` + `+1` điểm kỹ năng.
4. **Đồng bộ cấp đề xuất & tài nguyên 6 vùng (`MapNavigation.js`, `bagAndBestiary.js` — giữ nguyên tên vùng 3 là `Tàng Kinh Các`):**
   - `Sơn Môn` (1–5), `Trúc Lâm` (5–15 · `Linh thảo, Gỗ linh`), `Tàng Kinh Các` (15–25 · `Thủy tinh, Ngọc nguyệt / Cổ thư`), `Tuyết Sơn` (25–35 · `Hàn thiết, Băng tinh`), `Ma Vực` (35–50 · `Ma tinh, Hồn thạch`), `Thiên Giới` (50+ · `Thiên tinh, Cổ văn`).

---

## 19. Đợt 3: `Hồ Nguyệt – Bí Mật Dưới Mặt Nước` (`Tàng Kinh Các · Hồ Nguyệt`, Cấp 15–25)
1. **7 tiểu khu & tích hợp giữ nguyên dữ liệu cũ (`hoNguyetSecret.js`, `HoNguyetSecretModule.js`, `TangKinhCacScene.js`):**
   - Giữ nguyên scene key `TangKinhCacScene`, zone key `tang_kinh_cac` và khóa lưu cũ; hiển thị tên **`Tàng Kinh Các · Hồ Nguyệt`**.
   - Đủ **7 tiểu khu** trên hiện trường & cột phải `[M]`: `Bến Nguyệt`, `Đầm Sen`, `Đảo Trăng`, `Thác Ngân Hà`, `Thủy Động`, `Thủy Cung Cổ`, `Tâm Hồ`.
2. **Cơ chế thủy vực & ánh trăng (lưu bền `kktv_ho_nguyet_v1`):**
   - Bơi vùng nước nông có gợn sóng (`shallowZones`, không phá collider sông), vùng nước sâu & bậc đá nổi (`hn_stepping_stones`, mở bằng 3 trụ đá hoặc `Bình Hô Hấp Thủy Linh` từ `Thủy Linh Cô`), thuyền gỗ tương tác `[E]` hai chiều **`Bến Nguyệt ↔ Đảo Trăng`**, dòng nước đẩy nhẹ từ `Thác Ngân Hà` tới `Thủy Động`.
   - 3 trụ đá ánh trăng ngủ ban ngày & chỉ sáng ký hiệu Cổ Ngữ **ban đêm `[L]`** (`MOON` · `TIDE` · `MIRROR`); mỏ `Thủy tinh` & `Ngọc nguyệt` + 3 viên `Nguyệt Thạch` + cụm sen phát sáng.
3. **4 NPC, 3 quái thủy vực & Boss `Nguyệt Giao` (`monsters.js`, `worldExpansion.js`):**
   - 4 NPC anim 4 khung + bong bóng thoại (`Ngư Ông`, `Thủy Linh Cô`, `Thương Nhân Bến Nguyệt`, `Học Giả Cổ Văn`).
   - 3 quái mới (`Thủy Linh` hồi phục, `Thủy Xà` làm chậm, `Thủy Quỷ` phục kích trồi lên dưới nước) và Boss **`Nguyệt Giao`** (`BOSS_NGUYET_GIAO`) tại `Tâm Hồ`.
4. **Chuỗi 6 bước `Cung Điện Dưới Trăng` & Phần thưởng (`quests.js`, `game.js`, `equipment.js`, `skillTree.js`, `progressionScreens.js`):**
   - Truyền thuyết (Bước 1) → 3 `Nguyệt Thạch` (Bước 2) → 3 trụ đá ban đêm (Bước 3) → Lối xuống `Thủy Cung Cổ` (Bước 4) → Giải mật mã `MOON → TIDE → MIRROR` (Bước 5) → Hạ **`Nguyệt Giao`** (Bước 6).
   - Phần thưởng: `+5 Thủy Tinh`, `+3 Ngọc Nguyệt`, **`Thủy Ngọc Chiến Bào`**, **`Bản Đồ Tuyết Sơn`** (mở khóa Tuyết Sơn) & kỹ năng khống chế **`Hàn Thủy Trói Buộc`** (`hn_water_bind`) trong `[K]` + `+1` điểm kỹ năng.
5. **Tình trạng asset (`CAN_VE.md`, `slice_ho_nguyet.py`):**
   - Do `gemini-nano-banana-3` trả `HTTP 503/429` (`quota reset ~4h38m`), tạm dùng **biến thể sạch sẵn có** (0 lỗi 404), đã chuẩn bị sẵn `game/scripts/slice_ho_nguyet.py` & ghi trọn 5 prompt **Đợt 6 — Hồ Nguyệt** vào `CAN_VE.md`.

---

## 20. Kết Hợp VFX Kép Cho `Hồ Nguyệt` & Boss `Nguyệt Giao`
1. **Pipeline VFX cắt từ video AI 3s + Fallback Phaser (`slice_vfx_video.py`, `vite.config.js`, `BattleScene.js`, `vfx.js`):**
   - Chưa có file `vfx_nguyet_giao_wave.mp4` trong workspace và máy chưa cài `ffmpeg`; đã tạo sẵn script [slice_vfx_video.py](file:///d:/Downloads/project%20vibe%20code/game/game%20tu%20tien%20tieng%20anh/game/scripts/slice_vfx_video.py) (`fps=10`, `scale=160:160:flags=neighbor`, ghép 1 spritesheet ngang nền đen `#000000` xuất vào `game/public/assets/vfx/vfx_nguyet_giao_wave.png`).
   - Thêm `__PUBLIC_VFX__` trong `game/vite.config.js` để `BattleScene.js` chỉ nạp `vfx_nguyet_giao_wave.png` (`frameWidth: 160, frameHeight: 160`) khi file tồn tại (0 lỗi 404).
   - Export `playVideoVfx(scene, key, x, y, options)` & gắn method `vfx.playVideoVfx(...)` trong `game/src/vfx.js`: nếu có texture → phát với `BlendModes.ADD` & tự `destroy()` khi xong frame; nếu chưa có → chạy **fallback sóng nước & ánh trăng `ADD`** nhiều lớp + `magic-circle-cast` + hạt nước, tự `destroy()`.
2. **Chiêu sóng nước & hào quang Boss `Nguyệt Giao` (`Fighter.js`, `game.js`):**
   - `Fighter.js`: thêm **hào quang xanh bạc nhấp nháy dưới chân** (`bossAuraOuter`, `bossAuraInner`, `BlendModes.ADD`), chỉ bật riêng cho Boss **`Nguyệt Giao`**, tự ẩn với quái/tướng khác và đồng bộ vị trí/ẩn khi `defeat()`.
   - `game.js`: khi `Nguyệt Giao` ra đòn → gọi `playVideoVfx('vfx_nguyet_giao_wave', ...)`, rung màn hình nhẹ (`shake(0.0085, 220)`), tung bọt nước 2 lớp + vòng bọt trắng xanh & callout `🌊 Nguyệt Triều Sóng Lớn!`.
3. **VFX môi trường thủy vực `Hồ Nguyệt` có Camera Culling (`HoNguyetSecretModule.js`):**
   - Pool 1 (gợn sóng & chấm lấp lánh trên `Đầm Sen`, `Ven Đảo Trăng`, `Tâm Hồ`, `Thác Ngân Hà`).
   - Pool 2 (12 vòng sóng loang tái sử dụng 0 GC): tự tạo khi bơi nước nông, chạy sát bờ/sông, hoặc bay **`Ngự Kiếm [F]`** lướt qua mặt nước.
   - Pool 3–5 (chỉ bật ban đêm `[L]`): **24 đom đóm xanh ngọc**, **tia phản sáng mảnh** + vệt phản chiếu dưới **3 trụ đá ánh trăng**, **10 dải sương mỏng** trôi chậm ngang mặt nước. Toàn bộ ẩn/bỏ qua cập nhật ngoài `cam.worldView` và dọn sạch khi `shutdown`.
   - Không ảnh hưởng 5 vùng khác, giữ nguyên `ChunkManager` và `localStorage`.
4. **Kiểm định:**
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **19/19 PASS**.
   - `node scripts/verify_world_layout.mjs all`: **6/6 PASS**.
   - `npm.cmd run build`: **0 lỗi** (`69 modules`, `dist/assets/index.548c6ee1.js`).
   - *Lưu ý:* Kiểm tra trực quan & chụp ảnh trên `http://localhost:8000/` tạm dừng khi người dùng tiếp quản tab trình duyệt; dev server Vite vẫn đang chạy để bạn xem trực tiếp.

---

## 21. Thay Hẳn Bộ Tile / Layer Nền Gốc & Thực Vật 3 Lớp Cho `Trúc Lâm`
1. **Bộ asset nền & thực vật mới (`game/scripts/build_truclam_terrain_art.py`, `assetsManifest.js`, `TrucLamScene.js`, `TOTAL_BAD=0`):**
   - Thay `game/public/assets/maps/tilesets/truc_lam_tiles.png` (`256×32`, 8 tile `32×32` seamless theo tông xanh ngọc/rêu dịu kiểu *Người Gác Đèn*): cỏ rêu A/B, thảm lá trúc rụng, đất rừng, nước suối xanh ngọc, đá rêu, đá hang ẩm rêu phát sáng, đất nện làng.
   - Tạo 5 sprite hữu cơ mới (`assets/maps/truclam_terrain/`): `tl_fg_canopy_a.png`, `tl_fg_canopy_b.png`, `tl_clump_fern_flowers.png`, `tl_clump_reeds_pebbles.png`, `tl_leaf_carpet.png` (ghép từ pixel art thật sẵn có `tl_flora_*`, `alpha=[0,255]`).
   - Cắt gọt góc vuông đen của `tl_sec_cave_beast.png` thành vòm đá cong sạch (`removed 5442 px`, `alpha=[0,255]`).
   - Đã thử gửi 1 lần trên **Google Flow** (`Truc_Lam_Terrain`, `Nano Banana 2.1`, `0 tín dụng`) → vẫn bị chặn xác minh người dùng/chống bot nên dừng ngay và ghi prompt vào `CAN_VE.md` (Đợt 7).
2. **Xóa đường cắt ô `32×32`, đường mòn uốn lượn viền mờ & bờ suối cong (`ChunkManager.js`, chỉ áp dụng `truc_lam`):**
   - Nền tilemap chỉ hòa 3 sắc độ cỏ rêu/lá trúc (`0/1/2`) + nước (`4`) lùi sâu bên trong dải bờ cong → **xóa 100% vết bậc thang ô `32×32`**.
   - `drawTrucLamOrganicOverlays`: sân làng đất nện bo tròn 4 lớp feathered alpha, **đường mòn uốn lượn 4 lớp alpha** nối đủ 7 tiểu khu + nhánh `Hang Yêu Thú` / `Động Phủ Vô Danh` / `Cầu Gỗ Hỏng`, bờ suối cong + sỏi cuội + lau sậy, nền đá rêu `Bãi Đá Linh` (4 lớp) và nền hang tối ẩm rêu phát sáng `Hang Yêu Thú` / `Động Phủ Vô Danh` (5 lớp).
3. **Suối nhánh thật, hồ nước tự nhiên & thực vật 3 lớp (`TrucLamSecretModule.js`, `OpenWorldSystems.js`, `CourtyardLayout.js`):**
   - `TrucLamSecretModule.js`: vẽ suối nhánh uốn cong thật (`depth=3.2`, collider `isWater: true`) chảy dưới cầu gỗ hỏng (`5860, 6540`), bổ sung bờ sỏi & lau sậy sau thác (`7060, 5040`), nâng nhãn `Hang Yêu Thú` / `Động Phủ Vô Danh` lên trên vòm hang (`bc.y - 196` / `nc.y - 198`) và ghép cụm dương xỉ hai bên chân hang.
   - `OpenWorldSystems.js`: hồ nước `truc_lam` đổi thành hồ nhiều thùy uốn cong kèm sỏi cuội & lau sậy.
   - `CourtyardLayout.js`: bỏ dãy rào tre thẳng cứng (chỉ điểm xuyết góc), đổi cây viền sân sang cụm bất đối xứng kèm dương xỉ/lá rụng, gắn tán trúc tiền cảnh `tl_fg_canopy_a/b` (`depth = 8600`, tự mờ `alpha = 0.24` khi nhân vật lại gần).
4. **Kiểm định & Xác nhận trình duyệt:**
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **19/19 PASS**.
   - `node scripts/verify_world_layout.mjs all`: **6/6 PASS**.
   - `npm.cmd run build`: **0 lỗi** (`69 modules`, `dist/assets/index.73591167.js`).
   - Trình duyệt `http://localhost:8000/`: **0 console error, 0 HTTP 4xx/5xx, 0 status-0**. Đã kiểm tra lại 3 ảnh (`Rừng Trúc Ngoại Vi`, `Suối Thanh Tuyền`, `Hang Yêu Thú`) — hết sạch đường cắt `32×32`, cầu gỗ bắc ngang nước thật, nhãn & chân hang sạch.
   - *Ghi chú tinh chỉnh nhỏ sau:* 5 vòng ellipse nền hang `Hang Yêu Thú` hơi thấy dải đồng tâm nhẹ (có thể đổi sang 1 canvas radial gradient mịn); `promptText` cạnh đáy hơi rộng gần thanh nút `Nắng/Sáng/Ngự Kiếm`.

---

## 22. Dựng Lại Hoàn Toàn Lớp Nền Hữu Cơ & Bố Cục Hiển Thị 6/6 Vùng Theo 2 Video Tham Chiếu
1. **Asset mới (Google Flow `Nano Banana 2.1`, tắt `Agent`, `0 tín dụng` + tileset seamless, `TOTAL_BAD=0`):**
   - **5 sprite trích từ 2 sheet `2×2` Google Flow (`slice_video_ref_assets.py`, `alpha=[0,255]`, `mag=0`, `half=0`):** `vid_sm_wood_arch_bridge.png` (`260×111`), `vid_ts_ice_cave_arch.png` (`240×142`), `vid_mv_rune_stele.png` (`73×176`), `vid_tg_gold_rune_pillar.png` (`66×196`), `hn_wooden_boat.png` (`136×78`).
   - **5 tileset hữu cơ seamless mới (`build_all_zones_terrain_art.py`, không ghi đè file cũ):** `sm_tiles_organic.png`, `tk_tiles_organic.png` (nền cỏ rêu bờ hồ, **chỉ giữ sàn gỗ nâu index `5` trong 3 sảnh `Tàng Kinh Các`**), `ts_tiles_organic.png`, `mv_tiles_organic.png`, `tg_tiles_organic.png`.
   - **3 sprite tổng hợp bổ sung (`assets/maps/video_ref/`):** `vid_sm_tea_table.png`, `vid_pink_lotus.png`, `vid_cloud_puff.png`.
2. **Engine nền hữu cơ toàn lục địa (`ChunkManager.js`, `CourtyardLayout.js`, `OpenWorldSystems.js`):**
   - `ChunkManager.js`: đồng bộ noise nền `[0,1,2]` + nước `4` lùi sâu `-12px` trong dải bờ cong cho **cả 6/6 vùng** (xóa 100% đường cắt ô `32×32`); `riverCenterX` uốn cong mượt cho cả 6 vùng (giữ nguyên va chạm `isBlockedByRiver`); đổi 5 vòng ellipse hang `Hang Yêu Thú` & `Động Phủ Vô Danh` sang canvas radial gradient `ow_radial_cave_mist`; vẽ sân bo góc feathered alpha, đường mòn uốn lượn & sông/hồ/vực băng/khe dung nham/kênh mây cá koi theo từng biome.
   - `OpenWorldSystems.js`: nâng cấp toàn bộ ao/hồ 6 vùng sang hồ nhiều thùy uốn cong kèm sỏi cuội/tuyết/hắc thạch/mây & hoa sen hồng.
3. **Bố cục đặc trưng 6/6 vùng bám 2 video tham chiếu (giữ nguyên `ChunkManager 16.384×12.288`, `SAFE_ZONE_RADIUS = 420px`, số công trình/NPC):**
   - **Sơn Môn (`SonMonPreviewScene.js`):** sân tập võ chữ nhật viền đá + giá kiếm, bậc thang đá lên Chính Điện + cặp đào hồng đối xứng, góc bàn trà (`vid_sm_tea_table` có collider), cầu vòm gỗ (`vid_sm_wood_arch_bridge`) bắc qua sông cá koi nhảy & hoa sen hồng.
   - **Trúc Lâm (`TrucLamScene.js`, `TrucLamSecretModule.js`):** chuồng gà rào gỗ (4 gà), thác nước nhỏ phía Bắc cầu đá vòm + đom đóm, dời `promptText` lên `y=646`, lối đá bước & 2 trụ đá Cổ Ngữ xanh ngọc hai bên cửa `Hang Yêu Thú` / `Động Phủ Vô Danh`.
   - **Tàng Kinh Các · Hồ Nguyệt (`HoNguyetSecretModule.js`, `TangKinhCacScene.js`):** đổi nền vùng hồ sang cỏ rêu/bờ cát ẩm; mở lan can đỏ trước `Bến Nguyệt`; hồ xanh sẫm nhiều thùy + cầu tàu & 4 thuyền gỗ bobbing; `Đảo Trăng` đá tròn nhỏ giữa hồ với 3 trụ đá Cổ Ngữ & bóng phản chiếu cyan ngược; vòng bọt trắng đồng tâm `Thác Ngân Hà`.
   - **Ma Vực (`MaVucScene.js`):** tường thành đổ nát + chậu lửa & cờ rách đỏ, bia đá cổ ngữ đen nghiêng dọc lối từ cầu dung nham, **đấu trường Boss hình tròn** đá đen viền vòng Cổ Ngữ đỏ phát sáng + 4 chậu lửa.
   - **Tuyết Sơn (`TuyetSonScene.js`):** lửa trại trung tâm ấm áp, **chuồng nuôi yak rào gỗ** (3 yak), nhũ băng rủ quanh khe vực & cầu treo, cổng vòm hang băng Cổ Ngữ xanh (`vid_ts_ice_cave_arch`) + luồng sáng cyan & 2 lửa trại ở `Đỉnh Long Tuyết` và `Hang Băng Ẩn`.
   - **Thiên Giới (`ThienGioiScene.js`):** nền cẩm thạch trắng + hoa văn Bát Quái & bậc thang rộng, **4 trụ Cổ Ngữ vàng phát sáng** (`vid_tg_gold_rune_pillar`) + tia nắng bình minh, 3 **chim hạc trắng đầu đỏ** đi dạo (`pet_crane_walk`), mây bông vàng trắng (`vid_cloud_puff`) + hoa sen & cá koi nhảy dưới cầu vòm ngọc xanh.
4. **Sửa 6 lỗi phát hiện từ Browser QA (`MapNavigation.js`, `CourtyardLayout.js`, `SonMonPreviewScene.js`):**
   - Chặn Camera Culling ẩn nhầm `Phaser.GameObjects.Graphics` gốc `(0,0)` (khôi phục toàn bộ sân tập võ, bậc thang, chuồng gà, chuồng yak, lòng hồ `Hồ Nguyệt`, đấu trường tròn `Ma Vực`, Bát Quái `Thiên Giới`).
   - Đổi `addWarmGlow` sang radial gradient `soft_warm_glow` (xóa hoàn toàn vòng tròn sáng sắc cạnh).
   - Sửa `cardBg.setSize(cardW, Math.max(72, Math.ceil(qBody.height) + 42))` để viền vàng khung `Nhiệm vụ` không cắt chữ.
   - Tách `subBanner` xuống `y=174` và bỏ hiện banner phân khu đầu khi mới spawn (hết chồng 3 banner khi vào vùng).
   - Nới khoảng cách node `Tuyết Sơn` / `Thiên Giới` trên `WORLD_MAPS` tránh đè/cắt mép phải.
   - Thêm collider cho bàn trà `vid_sm_tea_table` ở Sơn Môn & mở lối lan can đỏ xuống `Bến Nguyệt` ở Hồ Nguyệt.
5. **Kiểm định:**
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **19/19 PASS**.
   - `node scripts/verify_world_layout.mjs all`: **6/6 PASS**.
   - `npm.cmd run build`: **0 lỗi** (`69 modules`, `dist/assets/index.99871d06.js`).
   - Browser QA đợt 1 (`http://127.0.0.1:8000/`): **0 console error, 0 HTTP 404/500 (`50/50`)** qua cả 6 vùng; đợt tái kiểm dừng theo thao tác **Stop** của người dùng trên tab `agent-tab-9` (`http://127.0.0.1:8000/`).

---

## 23. Tái Dựng Bản Đồ Cảnh Quan Liền Mạch `Scenic Map v2` — 6/6 Vùng Chuẩn 1:1 Theo 2 Video Tham Chiếu
1. **18/18 Ảnh nền Google Flow (`Nano Banana 2.1`, tắt `Agent`, `0 tín dụng`, `16:9`, `Cao`/`1K`) → 6 Panorama Seamless (`game/scripts/stitch_scenic_maps.py`, `scenic_stitch_config.json`):**
   - Khâu ghép 3 plate/vùng bằng đường cong S-curve feather + cân bằng phơi sáng mượt mép nối; **xóa sạch 100% dấu sao mờ Google Flow** tại `(w-132, h-124)` bằng thuật toán transfinite edge blending (đã kiểm tra trực quan sạch đẹp trên `map_ho_nguyet.png` & `map_ma_vuc.png`).
   - 6 panorama xuất tại `game/public/assets/maps/scenic_v2/`:
     - `map_son_mon.png` (`1376×2084`, `5334 KB` → thế giới `1650×2500`)
     - `map_truc_lam.png` (`1376×2080`, `5127 KB` → thế giới `1650×2496`)
     - `map_ho_nguyet.png` (`3600×717`, `4005 KB` → thế giới `4616×920`)
     - `map_tuyet_son.png` (`3600×713`, `4707 KB` → thế giới `4645×920`)
     - `map_ma_vuc.png` (`3600×711`, `3932 KB` → thế giới `4658×920`)
     - `map_thien_gioi.png` (`3600×720`, `4527 KB` → thế giới `4600×920`)
2. **Engine cảnh quan nhẹ 60 FPS (`game/src/scenes/ScenicMapBase.js` + `assetsManifest.js` + `MapNavigation.js`):**
   - Thay thế lớp `ChunkManager` 16K nặng nề bằng **1 draw call panorama sắc nét**, `solidRects`/`waterRects`/`bridgeRects` chính xác, `addWarmGlow` radial, bọt thác nước, `<= 26` hạt môi trường nhẹ (`petal`, `leaf`, `snow`, `ember`, `mote`).
   - Cập nhật `MapNavigation.js`: hiển thị **thumbnail trực tiếp từ ảnh map thật** trên Minimap, hỗ trợ `scene.__scenicWaypoints` trên `[M]` World Map kèm **`cameras.main.centerOn()`** tức thì (`<700ms`).
   - Sửa đồng bộ `spawnScenicPatrol` trong `ScenicMapBase.js` để vòng tròn màu cam/đỏ di chuyển khớp cùng sprite/shadow/nhãn.
3. **Viết lại trọn bộ 6 scene & bảo toàn 100% logic gameplay cũ:**
   - **Sơn Môn (`SonMonPreviewScene.js`):** sân tập võ, cổng nguyệt, cầu vòm gỗ qua hồ cá koi & hoa sen, bậc thang Chính Điện & `Huyền Chân`, khói lư hương, `Trà Sư Nhã Khanh`, `Thợ Rèn` (Cửa hàng), Học Viện, Sổ Từ Vựng, Diễn Võ Trường, Luyện Thẻ Từ; sửa triệt để 4 lỗi gọi hàm (`isIntroSeen`, `claimReady`, `acceptAvailable`, `onDone`, `ui.showPractice`).
   - **Trúc Lâm (`TrucLamScene.js`):** 2 nhà sàn tre, sạp thảo dược (`Lâm Dược Sư`), **4 gà sống động bên trong chuồng rào gỗ**, cầu đá vòm & thác suối, 5 Linh Thảo, `Ông Câu Cá`, miếu cổ & Hang Cổ Ngữ xanh ngọc, `Sói Trúc` & Boss `Thanh Trúc Xà Vương`.
   - **Tàng Kinh Các · Hồ Nguyệt (`TangKinhCacScene.js`):** đình bát giác (Reading), **3 thuyền gỗ bobbing tại `Bến Nguyệt` + thuyền khứ hồi ở `Đảo Trăng`** (chèo tức thì `centerOn`), 3 trụ Cổ Ngữ phản chiếu cyan, thác nước lớn & Boss `Nguyệt Giao`.
   - **Tuyết Sơn (`TuyetSonScene.js`):** 3 nhà gỗ tuyết, lửa trại ấm, **3 bò yak trong chuồng rào gỗ**, `Cô Bé Chăn Yak`, cầu treo dây gỗ phủ nhũ băng, Đài Nghe Cổ Ngữ (Listening), hang băng xanh & Boss `Băng Long`.
   - **Ma Vực (`MaVucScene.js`):** pháo đài đổ nát, chậu lửa & cờ rách, cầu đá nứt vượt vực dung nham, 5 bia Cổ Ngữ, **đấu trường Boss tròn** viền đỏ, ấn `Huyết Ma Hộ Pháp` & Boss `Ma Long`.
   - **Thiên Giới (`ThienGioiScene.js`):** sân cẩm thạch đào tiên, **3 hạc trắng đầu đỏ**, cầu vòm ngọc xanh & 2 cá koi nhảy, 4 trụ Cổ Ngữ vàng, sân Bát Quái, ấn `Thiên Kiếp (Vô Tận)`, Tổng Ôn, `Huyền Chân` & Boss `Cổ Ngữ Thần Long`.
   - *Giữ nguyên các module dữ liệu thuần (`subzones.js`, `worldExpansion.js`, `openWorldSystems.js`, `trucLamSecret.js`, `hoNguyetSecret.js`), chiến đấu, nhiệm vụ, túi đồ, chế tạo, kỹ năng, ngày/đêm, `Ngự Kiếm [F]`, 4 Pet và `localStorage`.*
4. **Kiểm định & Tối ưu:**
   - Bundle build giảm mạnh từ **`2292.78 KiB` → `2030.53 KiB` (`gzip: 505.45 KiB`)**, **0 lỗi** (`67 modules`).
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **19/19 PASS**.
   - `node scripts/verify_scenic_maps.mjs`: **6/6 PASS**.
   - Browser QA chốt cả **6/6 vùng** (`http://127.0.0.1:8000/`, `1280×720`): **0 console error, 0 failed HTTP request (`50/50`)**, **6/6 minimap live**, xóa sạch watermark Flow, teleport `[M]` snap tức thì `<700ms`, toàn bộ NPC/gà/yak/vòng tuần tra/cổng/Boss căn chỉnh sạch đẹp (`final_step_162.png`).

---

## 24. Tái Dựng Trọn Bộ 7 Thế Giới Liên Thông `Scenic Map v3` — Chuẩn 1:1 Theo 7 Video (`tools/nb3-pixel-craft-main` + `tools/pixelfx-main`)
1. **37/37 Ảnh Google Flow (`Nano Banana 2.1`, tắt `Agent`, `0 tín dụng`, `16:9`, `Cao`/`1K`) — 0 lỗi CAPTCHA:**
   - **28/28 plate nền** (7 vùng × 4 tiểu khu, gồm trọn bộ **`mavuc.mp4`** người dùng tải lên!) → ghép thành **7 panorama `4800×715`** (`worldW=5800, worldH=864`) xóa sạch 100% watermark Flow trong `game/public/assets/maps/scenic_v3/`:
     - `map_lang_khoi_dau.png` (`6977 KB`), `map_son_mon.png` (`6923 KB`), `map_truc_lam.png` (`6893 KB`), `map_ho_nguyet.png` (`6156 KB`), `map_tuyet_son.png` (`6641 KB`), `map_ma_vuc.png` (`5408 KB`), `map_thien_gioi.png` (`6478 KB`).
   - **8 sheet `2×2` + 1 Rồng Vàng 1 đầu** trên nền `#FF00FF`, hậu kỳ bằng `game/scripts/process_v3_sprites.py` (tự dò khe magenta chống cắt đầu/sừng, alpha nhị phân `{0,255}`, khử viền tím): **`TOTAL=32, BAD=0`** (`10` NPC hành động, `8` thú/sinh vật, `7` quái thường, **`7` Boss video** gồm `Thủ Lĩnh Sơn Tặc`, `Thạch Khổng Lồ`, `Bạch Hổ Linh Vương`, `Nguyệt Giao Long`, `Tuyết Quái Vương`, `Ma Vương Liệt Diễm`, `Cổ Ngữ Thần Long` 1 đầu).
2. **14/14 Atlas VFX Pixel-Art Thật từ `tools/pixelfx-main` (`game/public/vfx/world/`):**
   - `campfire`, `brazier`, `spirit_flame`, `torch`, `waterfall`, `whirlpool`, `ripples`, `ice_crystal`, `storm_cloud`, `spark_arc`, `spell_charge`, `sunburst`, `shadow_flames`, `fish_school` — phát vòng lặp thật kèm Camera Culling trong `ScenicMapBase.js`.
3. **Dọn sạch mã cũ & Dựng lại đủ 7 thế giới có đường nối 2 chiều + `[M]` `7 Thế Giới Cổ Ngữ`:**
   - Đã xóa `ChunkManager.js`, `CourtyardLayout.js`, `OpenWorldSystems.js`, `TrucLamSecretModule.js`, `HoNguyetSecretModule.js` và thư mục `scenic_v2/` cũ (giữ nguyên toàn bộ file dữ liệu thuần & bộ unit test cũ).
   - `ScenicMapBase.js`: `spawnPixelfxLoop`, `spawnActionNpc` (hành động sống `martial`, `forge`, `harvest`, `mine`, `fish`, `mage`, `patrol`, `fly`), `spawnRoadExit`, hỗ trợ `V3_VIDEO_ROSTER` trực tiếp trong `spawnScenicPatrol`.
   - Liên thông 2 chiều cả vật lý & `[M]` **`7 Thế Giới Cổ Ngữ`**: **`Làng Khởi Đầu` (`LangKhoiDauScene.js`) ↔ `Sơn Môn` ↔ `Trúc Lâm` ↔ `Hồ Nguyệt` ↔ `Tuyết Sơn` ↔ `Ma Vực` ↔ `Thần Giới`**.
4. **Kiểm định:**
   - `node --test scripts/test_battle_rules.mjs scripts/test_open_world_systems.mjs`: **19/19 PASS**.
   - `node scripts/verify_scenic_maps.mjs`: **7/7 panorama + 32/32 sprite + 14/14 `pixelfx` PASS**.
   - `npm.cmd run build`: **0 lỗi** (`66 modules`, `dist/assets/index.1904d495.js`, `2053.63 KiB / gzip: 510.41 KiB`).
   - Browser QA cả **7/7 vùng** (`http://127.0.0.1:8000/`, `1280×720`): **0 console error, 0 HTTP 404/500 (`50/50`)**, thử click Boss **`Thủ Lĩnh Sơn Tặc`** vào trận solo & `Bỏ chạy` về map mượt (`final_step_220.png` — Đấu Trường Ma Vương, `final_step_247.png` — Đảo Sét & Thần Giới).




