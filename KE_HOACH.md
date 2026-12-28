# KẾ HOẠCH NÂNG CẤP GAME THEO BỘ MẪU (`01_tai_nguyen`, `04_man_hinh`, `05_xem_truoc`)

> Tài liệu đối chiếu & thiết kế chi tiết trước khi lập trình.
> **Nguyên tắc thực hiện:** Sao lưu trước mỗi giai đoạn · Giữ nguyên đồ họa HD 2K & `quai_v2/truc_lam/` hiện có · Không xóa tính năng hay tiến độ đã lưu (`localStorage`).

---

## 1. Bảng Đối Chiếu Tổng Thể

| Mục | Mẫu yêu cầu | Game đang có | Cần làm | File phải sửa |
| :--- | :--- | :--- | :--- | :--- |
| **1. Đội hình & Mục tiêu** | Đội **4 tướng** (chọn từ 5) đấu **1–5 quái**; click chọn mục tiêu quái. | 1 tướng đấu 1 quái, chưa chọn mục tiêu. | Hỗ trợ mảng `heroes[]` (tối đa 4) + `enemies[]` (1–5), click chọn mục tiêu quái, điều kiện thắng/thua cả đội. | `BattleScene.js`, `game.js`, `Fighter.js`, `ui.js` |
| **2. Thứ tự lượt (Tốc độ)** | Tốc độ cao đi trước; hàng chân dung ở góc dưới trái. | 3 chip chữ tĩnh `#turnorder`, chưa tính tốc độ. | Thêm `speed` cho 5 tướng & quái; hàng đợi lượt động theo tốc độ + chân dung. | `characters.js`, `monsters.js`, `game.js`, `ui.js`, `styles.js` |
| **3. Linh Khí & Câu hỏi (`0/9` dùng chung)** | **Linh Khí dùng chung cả đội (`0/9`, bắt đầu `0`)**: Đánh thường hỏi 1 câu nhanh (đúng `+1`, đúng 3 liên tiếp thêm `+1`; sai vẫn đánh nhẹ `+0`). **Skill 1, 2, 3** tốn `2, 3, 5` điểm, bấm là đánh, không hỏi. **Phòng thủ** không hỏi, `+0` điểm. | Từng tướng có Nội lực riêng `2/6`; Chiêu 2/3 hỏi 10s. | Chuyển sang **Linh Khí dùng chung cả đội (`0/9`)**; gắn câu hỏi nhanh vào **Đánh thường**; Skill 1/2/3 tốn `2/3/5` đánh ngay; chưa đủ điểm làm mờ nút. | `balance.js`, `game.js`, `ui.js`, `styles.js` |
| **4. Khiên Boss 50% HP** | Phá khiên bằng câu **Nghe / Đọc / Cổ Ngữ**. | Phá khiên bằng trắc nghiệm từ vựng thường. | Dùng thử thách Nghe / Đọc / Ghép Cổ Ngữ từ `academy.js`. | `game.js`, `ui.js`, `academy.js` |
| **5. Giao diện & Bố cục sân đấu** | Nền đồng cỏ rộng + núi + trời HD (bỏ bệ đá/kiến trúc che sân); quái trái, ta phải xếp so le 2 hàng, cao ~`120px` (Boss to hơn); dưới mỗi đơn vị có HP + biểu tượng hệ; góc dưới trái: **chân dung thứ tự lượt**; góc dưới phải: **chân dung người đang đánh + các nút skill xếp vòng cung** ghi rõ giá điểm. | Sân có bệ đá Isometric + thanh action ngang dưới đáy. | Bỏ bệ đá/kiến trúc che sân, dùng nền đồng cỏ HD; xếp 2 hàng so le cao ~`120px`; thêm chân dung thứ tự lượt góc dưới trái & vòng cung skill quanh chân dung người đang đánh ở góc dưới phải. | `BattleScene.js`, `Fighter.js`, `ui.js`, `styles.js` |
| **6. Màn còn thiếu** | Cây kỹ năng, Chiến thắng, Thất bại (ôn từ sai hồi sinh), Lên cấp. | Chỉ có `#result` chung chung. | Thêm `SkillTree`, `Victory`, `DefeatRevive`, `LevelUp`. | `progress.js`, `ui/modalsExtra.js`, `ui.js`, `styles.js`, `game.js` |
| **7. Quái `quai_v2` 4 vùng** | `quai_v2` 4 trạng thái cho 4 vùng còn lại. | Mới xong 20/20 con `truc_lam`. | Sinh & hậu kỳ `quai_v2` 4 vùng còn lại + kết nối `BattleScene`. | `quai_v2/...`, `hoat_anh.json`, `assetsManifest.js`, `BattleScene.js`, `game.js` |

---

## 2. Cách Chạy Các Chế Độ Chơi Với Luật Mới

| Chế độ | Đội hình phe ta | Đội hình phe địch | Luật lượt & Học từ vựng |
| :--- | :--- | :--- | :--- |
| **Vượt Ải (Story 3 ải)** | Đội **4 tướng** (mặc định 4 tướng đầu, cho phép đổi trước trận). | Ải 1: 3 quái · Ải 2: 4 quái · Ải 3: 1 Boss + 2 quái hộ vệ. | Theo tốc độ; Đánh thường/C1 ra đòn ngay; C2/C3 hỏi 10s; Boss 50% HP dựng khiên Nghe/Đọc/Cổ Ngữ. |
| **Vô Tận (Endless)** | Đội **4 tướng**. | Mỗi đợt sinh **2–5 quái** ngẫu nhiên tăng dần theo số đợt. | Giữ nguyên tiến trình qua từng đợt; hồi 25% HP đội mỗi khi qua đợt. |
| **Phục Thù (Revenge)** | Đội **4 tướng** (hoặc tướng chính + đồng đội). | 1–3 quái đại diện cho danh sách từ từng sai (`wrongList`). | Mỗi lần trả lời đúng C2/C3 từ sai vẫn tính tiến độ 3 lần liên tiếp để xóa khỏi sổ Phục Thù. |
| **Đánh Solo (Bản đồ / Sổ Quái)** | Cho phép chọn **Đội 4 tướng** hoặc **1v1 Solo** (nếu đánh quái lẻ trên map). | **1 quái** (hoặc **1–3 quái** nếu đi cùng bầy trên map). | Dùng chung luật lượt theo tốc độ + Nội lực + câu hỏi 10s ở C2/C3. |
| **Boss Mẫu (`boss_trial`)** | Đội **4 tướng**. | **1 Boss Huyết Ma Hộ Pháp** + 2 Lâu La hộ vệ. | Test đầy đủ Khiên Boss 50% HP (phá bằng câu Nghe/Đọc/Cổ Ngữ) và kỹ năng 4 tướng. |

*(Lưu ý: Hai chế độ phụ luyện từ vựng riêng là **Thủ Thành (gõ từ)** và **Ghép Cặp** giữ nguyên 100%, không bị thay đổi.)*

---

## 3. Đề Xuất Giữ / Đổi / Bỏ Các Cơ Chế Cũ (Xin Ý Kiến Trước Khi Code)

| Cơ chế cũ | Đề xuất | Lý do & Cách hoạt động mới |
| :--- | :---: | :--- |
| **1. Nộ & Tuyệt kỹ (`Rage 100%`)** | **GIỮ (Đổi nhẹ)** | Giữ thanh Nộ dùng chung của đội (tăng `+15%` mỗi lần trả lời đúng C2/C3 hoặc chịu đòn). Khi đạt `100%`, kích hoạt **Tuyệt kỹ tối thượng** của tướng đang tới lượt mà không tốn Nội lực. |
| **2. Combo trả lời liên tiếp** | **GIỮ (Gắn vào C2/C3)** | Trả lời đúng liên tiếp các câu hỏi 10s ở **Chiêu 2 / Chiêu 3** tăng chuỗi Combo (`+5%` sát thương mỗi combo, tối đa `+25%`), khuyến khích trả lời đúng nhiều lần. |
| **3. Đỡ đòn (`Parry < 2s`)** | **BỎ QTE `< 2s`, dùng Phòng thủ theo lượt** | Bỏ hoàn toàn QTE đỡ đòn dưới 2 giây. Ở lượt của tướng, chọn **Phòng thủ** để giảm `50%` sát thương nhận vào và hồi `+1` Nội lực. |
| **4. Trúng độc (`Poison`)** | **GIỮ** | Quái hệ **Độc** (hoặc Boss Ải 2) có tỷ lệ gây Trúng độc lên mục tiêu (`-5%` HP mỗi khi tới lượt của đơn vị đó trong 2 lượt), có thể giải bằng thuốc hoặc kết thúc trận. |
| **5. Bùa Miễn Ngã (`Ward Charm`)** | **GIỮ (Đổi thành Bùa Hộ Mệnh)** | Trong lượt chiến đấu, kích hoạt **Bùa Hộ Mệnh** giúp chặn hoàn toàn `1` đòn đánh chí mạng/tụ lực của địch (không mất máu). |

---

## 4. Bảng Số Liệu Cân Bằng (Chống Né Việc Học)

Nguyên tắc: **Nội lực riêng từng nhân vật** (bắt đầu `2`, tối đa `6`). **Đánh thường** chỉ tạo `0.55× Công` và `+1 Nội lực`; **Chiêu 1** `0.75× Công` (tốn `1` NL); **Chiêu 2 & Chiêu 3** có sát thương gốc cao hơn rõ rệt và nhân `×1.5` khi trả lời đúng câu hỏi 10s! Toàn bộ số liệu được đặt trong file riêng **`game/src/balance.js`** để dễ tinh chỉnh sau khi chơi thử.

### A. Chỉ số & Hệ của 5 Tướng (Cấp 1 — trong `balance.js`)
| Tướng | Hệ | Vai trò | Máu (HP) | Công (ATK) | Tốc độ (SPD) | Chí mạng |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| **Kiếm Khách** | `Kiếm` | Cân bằng · Không khắc, không bị khắc | `120` | `22` | `105` | `14%` |
| **Đạo Sĩ** | `Lôi` | Đỡ đòn · Khắc `Độc` | `160` | `18` | `92` | `10%` |
| **Nữ Hiệp** | `Băng` | Tốc độ · Khắc `Lôi` | `95` | `25` | `122` | `24%` |
| **Pháp Sư Cổ Ngữ** | `Hỏa` | Phép diện rộng · Khắc `Băng` | `105` | `26` | `100` | `18%` |
| **Ảnh Vệ** | `Độc` | Ám sát · Khắc `Hỏa` | `100` | `28` | `128` | `26%` |

### B. Bảng Sát Thương Kỹ Năng (Ví dụ Kiếm Khách `ATK = 22`, hệ `Kiếm` trung lập)
| Hành động | Nội lực (riêng) | Câu hỏi 10s | Hệ số sát thương | Sát thương thực tế | Ghi chú |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Đánh thường** | **`+1`** | Không | `0.55×` | **`~12`** | Chỉ dùng để tích Nội lực |
| **Chiêu 1** | **`-1`** | Không | **`0.75×`** | **`~17`** | Đòn nhẹ, dọn quái yếu |
| **Chiêu 2** | **`-2`** | **Có (10s)** | `1.50×` (sai) / **`2.25×` (đúng)** | `33` (sai) / **`50` (đúng)** | Mạnh gấp **~4.1 lần** đánh thường! |
| **Chiêu 3** | **`-4`** | **Có (10s)** | `1.90×` (sai) / **`2.85×` (đúng)** | `42` (sai) / **`63` (đúng)** *(+ đánh lan)* | Mạnh gấp **~5.2 lần** đánh thường! |
| **Phòng thủ** | `+1` | Không | `0` | Giảm `50%` ST nhận lượt kế | Bảo vệ tướng yếu máu |

*(Hệ `Kiếm` không khắc và không bị khắc. Với tướng có hệ khắc quái như **Pháp Sư Cổ Ngữ (`Hỏa`)** đánh quái hệ **`Băng`**, Chiêu 3 đúng 10s đạt `26 × 2.85 × 1.3 ≈ 96` sát thương.)*

### C. Chỉ Số & Hệ Mẫu Quái & Boss Theo Vùng
| Vùng | Hệ quái thường | Quái thường (HP / ATK / SPD) | Boss cuối vùng (Hệ · HP / ATK / SPD) |
| :--- | :---: | :---: | :--- |
| **1. Trúc Lâm** | `Độc`, `Kiếm`, `Băng`, `Hỏa`, `Lôi` | `80–130` / `10–15` / `85–108` | **Trúc Yêu Vương** (`Độc` · `420` / `22` / `102`) |
| **2. Tàng Kinh Các** | `Lôi`, `Kiếm`, `Độc`, `Băng`, `Hỏa` | `115–175` / `13–19` / `90–112` | **Tàng Kinh Hộ Pháp** (`Lôi` · `560` / `26` / `106`) |
| **3. Tuyết Sơn** | `Băng`, `Kiếm`, `Lôi`, `Độc`, `Hỏa` | `150–220` / `16–23` / `95–116` | **Băng Long** (`Băng` · `720` / `30` / `110`) |
| **4. Ma Vực** | `Hỏa`, `Kiếm`, `Băng`, `Lôi`, `Độc` | `190–270` / `20–28` / `100–120` | **Ma Long** (`Hỏa` · `900` / `35` / `115`) |
| **5. Thiên Giới** | `Kiếm`, `Lôi`, `Hỏa`, `Băng`, `Độc` | `240–330` / `24–32` / `105–125` | **Cổ Ngữ Thần Long** (`Kiếm` · `1150` / `40` / `120`) |

---

## 5. Lộ Trình Thực Hiện Theo Từng Giai Đoạn (Tách 1A / 1B)

- **Giai đoạn 1A (Nền tảng 4v5 theo lượt):**
  - Sao lưu code trước khi sửa.
  - Đội **4 tướng** đấu **1–5 quái**, hàng đợi lượt theo **Tốc độ (`SPD`)**, click chọn mục tiêu quái, điều kiện thắng/thua cả đội, giao diện đủ dùng không đè nhau.
  - Build + tự chơi thử + chụp ảnh + báo lỗi & chờ `"tiếp"`.
- **Giai đoạn 1B (Học từ vựng & Chiến thuật):**
  - Sao lưu trước khi sửa.
  - Câu hỏi 10s **chỉ ở Chiêu 2 & Chiêu 3** (đúng `×1.5`, sai/hết giờ `×1.0`), áp dụng bảng sát thương mới, khắc hệ `×1.3`, Tự động (`Auto`) và Dùng thuốc.
  - Build + tự chơi thử + chụp ảnh + báo lỗi & chờ `"tiếp"`.
- **Giai đoạn 2:** Khiên Boss `50%` HP phá bằng câu **Nghe / Đọc / Cổ Ngữ**.
- **Giai đoạn 3:** Hoàn thiện bố cục giao diện trận đấu chuẩn mẫu (cột 4 chiêu cạnh phải, chân dung thứ tự lượt góc dưới trái, hết đè chữ/nút).
- **Giai đoạn 4:** 4 màn còn thiếu (**Cây kỹ năng**, **Chiến thắng**, **Thất bại ôn câu sai hồi sinh**, **Lên cấp**).
---

## 6. Bổ Sung Cơ Chế Evertale-Inspired (Quái Tuần Tra, Lượt TU & Chủ Đề Riêng Từng Vùng)

1. **Quái trên map:**
   - Quái hiện rõ và đi tuần tra trên bản đồ khám phá; chạm vào (hoặc click) là vào trận đúng nhóm quái đó (`1–3` hoặc `1–5` quái).
   - **Thắng:** nhóm quái đó biến mất trên bản đồ, sau `20` giây tự hồi lại (`respawn`).
   - **Thua hoặc Bỏ chạy:** đưa người chơi về vị trí an toàn đầu bản đồ.
   - **Chuyển cảnh:** có hiệu ứng mờ/sáng (`fadeOut` / `fadeIn`) khi vào và ra trận.
2. **Lượt theo TU (`Time Unit`, thay cho lượt theo tốc độ thuần):**
   - Đơn vị nào có **TU thấp nhất** đi trước; đơn vị nhanh (`SPD` cao) có TU ban đầu thấp (`initialTU = max(0, 140 - SPD)`).
   - Chi phí TU sau mỗi hành động: **Đánh thường `+100` TU**, **Skill 1 `+130` TU**, **Skill 2 `+180` TU**, **Skill 3 `+250` TU**, **Phòng thủ `+60` TU**, **Quái đánh `+110` TU**.
   - Hàng chân dung góc dưới trái hiển thị **số TU** (`Lượt`, `12 TU`, `44 TU`...).
   - Giữ điểm **Linh Khí (`0/9`)** dùng chung cả đội, kiếm bằng cách trả lời đúng câu hỏi nhanh ở **Đánh thường** (`+1`, đúng 3 liên tiếp thêm `+1`).
3. **Mỗi khu vực một kiểu riêng (map đi lại & sàn đấu cùng chủ đề):**
   - **Sơn Môn:** sân đá, mái đền, hoa đào.
   - **Trúc Lâm:** rừng tre, suối, cầu gỗ.
   - **Tàng Kinh Các:** giá sách cao, đèn lồng, sàn gỗ.
   - **Tuyết Sơn:** tuyết, vách băng, hang.
   - **Ma Vực:** dung nham, đá đen, sương tím.
   - **Thiên Giới:** đảo mây, cầu ánh sáng.

*(Thứ tự triển khai: hoàn thiện **Trúc Lâm** trước — đi lại, chạm quái, đánh theo TU & Linh Khí, quay về map — chụp ảnh chờ duyệt rồi mới làm tiếp 5 vùng còn lại.)*
