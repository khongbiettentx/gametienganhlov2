# 🗺️ Bộ Kế Hoạch Nâng Cấp Toàn Diện — Kiếm Khách Chuyển Sinh (Wave 7 → Wave 12)

> **Cơ sở lập kế hoạch:** Rà soát trực tiếp toàn bộ mã nguồn `game/src/` (~20.000 dòng, 66 file), hệ thống asset (`game/public/` ~122 MB), bản build (`game/dist/`), và 60/60 bài test tự động tính đến sau `Wave 6` (`32ad68e`).
> **Nguyên tắc vàng:** Không phá vỡ dữ liệu lưu người chơi cũ (`localStorage`) · Giữ 100% pass bộ test hiện có + bổ sung test cho từng Wave · Triển khai cuốn chiếu từng Wave độc lập, kiểm thử thực tế trước khi sang Wave tiếp theo.

---

## ✅ Quyết Định Đã Chốt

| Mã | Quyết định | Áp dụng tại |
| --- | --- | --- |
| **D1** | Mở khóa dần 5 tướng theo cốt truyện (người chơi mới bắt đầu với **2 tướng**; file lưu cũ giữ đủ **5 tướng**). | Wave 10 |
| **D2** | Chuyển đổi tinh gọn các điểm tương tác giá trị nhất (Bia Cổ Ngữ, Thảo dược đêm, Câu cá/thu thập, Giải đố 3 trụ đá) sang tọa độ Scenic V3 `5800×864` và xóa phần dữ liệu 16K chết. | Wave 10 |
| **D3** | Bỏ 4 món Huyền Thoại/Sử Thi tặng sẵn trong `DEFAULT_BAG` ở Level 1 cho tài khoản mới (giữ nguyên đồ cho file lưu cũ). | Wave 10 |
| **D4** | Nén 11 video cutscene MP4 (`67.2 MB → <25 MB`, 720p CRF 28 + `faststart`) & các atlas VFX PNG nặng sang WebP. | Wave 12 |
| **Nhịp độ** | Triển khai từng đợt — làm **Wave 7 (Vá lỗi P0)** trước rồi kiểm thử, sau đó mới sang Wave 8. | Toàn lộ trình |

---

## 🎯 Lộ Trình 6 Đợt (Wave 7 → Wave 12)

```mermaid
flowchart LR
    W7["Wave 7: Vá Lỗi P0<br/>Tiến trình · HUD · Save"] --> W8["Wave 8: Học Tiếng Anh 2.0<br/>WordBank 488 từ · 4 Kỹ năng · Leitner"]
    W8 --> W9["Wave 9: Chiến Đấu Sâu<br/>AI Phân Vai · Nội Tại · Boss Đa Pha"]
    W9 --> W10["Wave 10: Thế Giới Mở V3 & Kinh Tế<br/>Hợp nhất 16K→V3 · Quest · Rèn +5 · Pet · D1/D3"]
    W10 --> W11["Wave 11: Mobile, UX & Audio/VFX<br/>Responsive UI · Audio Bus · Day/Night FX"]
    W11 --> W12["Wave 12: Hiệu Năng & Kiến Trúc<br/>Lazy Load · Code Split · Nén Asset (D4) · Refactor"]
```

---

## 🔧 Wave 7 — Vá Lỗi Chặn Tiến Trình, Hỏng UI & Toàn Vẹn Dữ Liệu (P0)
- **Tiến trình & Chiến đấu:**
  - `progress.js`: tự động gọi `skillTree.addPoints(newLv - prevLv)` bên trong `reward()` để lên cấp từ bất kỳ nguồn nào cũng không mất điểm kỹ năng; bổ sung `lvAtk`, `lvHp` trong `bonus()`.
  - `game.js`: áp dụng chỉ số tăng cấp cho cả đội; khớp số liệu `showLevelUpModal()`; xóa code 1v1 chết (`heroHp`, `bossCharging`); sửa giải độc (`unit.poisonTurns = 0`); đồng bộ `isFastCrit` sang `fighter.attack()`; sửa kiểm tra Boss ẩn theo `catalogId` và ID V3 (`v3_boss_white_tiger` / `v3_boss_moon_dragon`) để mở đúng `tl_secret_done` & `hn_palace_done`.
  - `storage.js`: tự động Export/Import mọi khóa `kktv_*` (trừ `*_corrupt_backup` và `kktv_import_backup_v1`).
  - `extras.js`: bảo vệ `game.q?.audioText` khi nhấn `R`.
  - `LangKhoiDauScene.js`, `SonMonPreviewScene.js`, `data/monsters.js`: gán đúng `zone: 'lang_khoi_dau' / 'son_mon'` cho quái vùng 1–2 để dùng đúng sàn đấu HD riêng (fallback an toàn sang `truc_lam` cho bảng loot/từ vựng chưa tách riêng).
- **HUD, Walkmask, Minimap & Modal:**
  - `MapNavigation.js`: tách vị trí `🐾 Cưỡi [R]` và nút Thời gian / Thời tiết hết chồng đè; expose `scene.__toggleFlyingSword`.
  - `walkMask.js` & `ScenicMapBase.js`: tích hợp va chạm `scene.__blockSolidRects` (kèm guard chống kẹt nếu đang đứng trong block); điền `scene.activePatrolEntries` cho chấm đỏ Minimap; refresh Quest Compass sau khi scene con tạo xong NPC/Boss.
  - `mobileControls.js` & `modalManager.js`: nút `[F]` mobile gọi `scene.__toggleFlyingSword()`; thêm `#sm-mode-menu` vào `FALLBACK_SELECTORS`; gọi `window.__kktvSyncTouchControls?.()` khi mở/đóng modal.
  - `settingsAndQuests.js`: giữ `#ui` hiển thị khi đổi tab Nhiệm vụ ↔ Thành tựu.
  - `LangKhoiDauScene.js` & `cutscenes.js`: đăng ký `#sm-mode-menu` và cutscene với `modalManager.js`.
  - `bagAndBestiary.js`: tái sử dụng thẻ `<input class="cx-input">` và `<select>` trong Sổ Từ để sửa triệt để lỗi gõ dấu tiếng Việt (Telex/VNI IME).

---

## 📚 Wave 8 — Hợp Nhất Học Tiếng Anh 4 Kỹ Năng & Leitner SRS
- Tạo `game/src/wordBank.js` gộp `vocab.js` (80 từ) + `zoneVocab.js` (408 từ) + từ tùy chỉnh làm nguồn dữ liệu duy nhất cho Chiến đấu, Sổ Từ, Flashcard, Thủ Thành, Ghép Cặp & Ôn Hồi Sinh.
- Dùng `word.example` (408 câu ví dụ sẵn có) cho dạng câu Nghe điền khuyết trong trận.
- Gắn `leitner.record()` ở 100% chế độ học; thêm Badge nhắc ôn tập từ `leitner.getDueCount()`; xóa code SRS cũ không dùng trong `storage.js`.
- Thống nhất 1 bảng CEFR duy nhất cho 7 vùng giữa `battleRules.js` và `academyData.js`.
- Mở rộng Phá Khiên Boss & Bia Cổ Ngữ sang 4 kỹ năng: Nghe/Đọc chuẩn, Viết (+25% ST phá khiên), Nói qua Mic (+40% ST phá khiên & +2 Linh Khí, luôn có fallback).
- Cải thiện chấm bài Viết tự do trong Học Viện (`ui.js`) và sửa `speech.js` (`onvoiceschanged`, giảm nhạc theo `utterance.onend`, đồng bộ tốc độ `0.7x`).

---

## ⚔️ Wave 9 — Chiều Sâu Chiến Thuật, AI Phân Vai & Boss Đa Pha
- Kích hoạt `chooseEnemyAction()` từ `battleRules.js` trong `game.js` và gán đầy đủ vai trò (`melee`, `tank`, `assassin`, `healer`, `ranged`, `boss`) cho toàn bộ 21 quái V3.
- Hồi sinh 10 nội tại của 5 tướng theo cơ chế TU/Linh Khí/Nguyên tố (thay nội tại Parry đã bỏ).
- Triển khai Boss Đa Pha thực sự (Bạch Hổ Vương gọi hộ vệ, Nguyệt Long AoE có telegraph, Băng Long Bão Tuyết +TU, Ma Long Thiêu Đốt + Độc, Cổ Ngữ Thần Long **3 pha**).
- Công thức giảm sát thương mượt `100 / (100 + def * 1.4)`, khắc hệ ngược `0.85×`, nâng cấp `pickAutoAction()`, thêm Mini-Boss mỗi 5 đợt trong chế độ Vô Tận.

---

## 🌍 Wave 10 — Hợp Nhất Thế Giới Mở Scenic V3, Nhiệm Vụ & Kinh Tế RPG
- **[D2]** Chuyển các điểm khám phá tinh gọn (bia Cổ Ngữ, thảo dược đêm `[L]`, câu cá/thu thập, giải đố 3 trụ đá) sang tọa độ `5800×864` Scenic V3 và dọn dữ liệu 16K chết.
- Đồng bộ `kktv_map_blocks_v1` ↔ `storyProgress` để Nhật ký Khám phá & Bản đồ `[M]` hiển thị tiến độ thật; sửa `isZoneUnlocked()`.
- Tự động mở khóa chuỗi nhiệm vụ theo vùng, nối `quests.recordEvent()` vào toàn bộ tương tác V3, cho phép nhận thưởng trong Nhật ký `[J]`.
- **[D1]** Mở khóa dần 5 tướng theo cốt truyện (mới: 2 tướng; bản lưu cũ: giữ đủ 5).
- **[D3]** Cân bằng lại `DEFAULT_BAG` (bỏ 4 món Huyền Thoại/Sử Thi tặng sẵn cho tài khoản mới, giữ nguyên cho save cũ).
- Hợp nhất `GEAR` vào Lò Rèn `equipment.js` (Cường hóa `+1 → +5` & Bộ Trang Bị 2/4 món); kích hoạt nội tại thật cho 4 Thú Cưng; thêm nút Tẩy điểm Kỹ năng (`Respec`); gọi `achievements.syncAndReward()` sau trận đấu/Học Viện/Nhiệm vụ.

---

## 📱 Wave 11 — Mobile, UI/UX Đồng Bộ & Âm Thanh/Shader Điện Ảnh
- Thanh Mobile Quick-Dock (`Bản đồ / Túi / Kỹ năng / Nhiệm vụ / Học Viện`, `>=44×44px`); modal responsive 1–2 cột trên màn hình nhỏ `<900px` (chữ `>=14px`) thay vì `transform: scale()`.
- Đấu nối thật cài đặt `textSpeed` (typewriter trong `npcDialogue.js`) và `showHints`; chỉ bật `[F2]` Walkmask Editor ở `DEV`, mặc định ẩn `[F3]` FPS HUD ở `PROD`; chuẩn hóa tên 7 vùng (`Hồ Nguyệt`, `Thần Giới`) và đủ 7 vùng trong Sổ Quái.
- Đưa Ambient bus qua `masterGain` + `DynamicsCompressor`; mở rộng `noiseBuf` lên `5s` crossfade; dùng `Howl.fade()` khi giảm nhạc lúc đọc tiếng Anh; đồng bộ Ngày/Đêm vào `WorldBiomePostFX`; gộp 2 lớp hạt môi trường và cull tween quái tuần tra/cá koi.

---

## 🚀 Wave 12 — Tối Ưu Tốc Độ Tải, Nén Asset & Tái Cấu Trúc
- Lazy-load theo vùng trong `BattleScene.js` (bỏ preload 100+ quái & asset `arenas`/obstacle thừa); gỡ `loaderror` listener trên `shutdown`.
- Tách `ui/styles.js` (97.5 KB) sang file `.css`; dynamic `import()` cho `academyData.js` và màn phụ (mục tiêu `index.js` từ 1.03 MB → `<400 KB`); thêm giới hạn/xoay vòng cache cho `sw.js`.
- **[D4]** Nén 11 video MP4 (`67.2 MB → <25 MB`) & chuyển atlas VFX PNG nặng sang WebP.
- Tách nhỏ God-Files (`game.js` và `ui.js`) và dọn code thừa.

---

## 🧪 Chiến Lược Kiểm Chứng Bắt Buộc Sau Mỗi Wave
1. `node --test game/scripts/test_*.mjs`
2. `node game/scripts/verify_scenic_maps.mjs`
3. `npm --prefix game run build`
4. Playtest trực quan trên Desktop `1280×720` & Mobile Landscape `844×390` (0 `console.error`, 0 lỗi 404).
