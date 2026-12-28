# KẾ HOẠCH HOÀN THIỆN SẢN PHẨM
## Kiếm Khách Chuyển Sinh – Bí Mật Cổ Ngữ

Bản ngày 28/12/2026. Phaser 3 + Vite + JavaScript, chạy trên trình duyệt.

## Mục lục
- 0. Cách dùng tài liệu này
- 1. Tầm nhìn sản phẩm
- 2. Chiến lược: lát cắt dọc trước
- 3. Cốt truyện
- 4. Thiết kế thế giới
- 5. Hệ thống chiến đấu
- 6. Thiết kế việc học
- 7. Tiến trình, vật phẩm, kinh tế
- 8. Giao diện
- 9. Mỹ thuật và quy trình asset
- 10. Hoạt ảnh và cảm giác đánh
- 11. Âm thanh
- 12. Kỹ thuật
- 13. Kiểm thử
- 14. Lộ trình theo cột mốc
- 15. Rủi ro và quyết định
- 16. Khám phá dần
- Phụ lục A, B, C, D

---

# 0. Cách dùng tài liệu này

- Đây là **bản chuẩn mới**. Nếu mâu thuẫn với `KE_HOACH.md` hoặc `KE_HOACH_NANG_CAP.md` thì làm theo bản này.
- **Không** giao cả tài liệu cho AI bảo làm một lượt. Mỗi lần chỉ giao **một cột mốc** ở Chương 14.
- Các con số (sát thương, máu, giá, thời gian) là **đề xuất ban đầu**, chỉnh sau khi chơi thử. Trước khi áp dụng, đối chiếu với `balance.js`.
- Tên NPC, cốt truyện, nhiệm vụ là đề xuất, bạn được đổi tùy thích.
- Ký hiệu: **[BẮT BUỘC]** thiếu thì chưa phát hành; **[NÊN]** tăng chất lượng; **[SAU]** để bản sau.

## 0.1. Hiện trạng (theo PROGRESS.md và ảnh chơi thử)

Phần "đã có" lấy từ báo cáo của Antigravity, chưa được kiểm chứng toàn bộ.

| Hạng mục | Đã có | Còn vấn đề |
|---|---|---|
| Trận đấu | 4 đấu 1-5, lượt theo TU, Linh Khí, khiên boss | Người chơi báo vùng sau không đánh được |
| Map | 6 vùng, bản đồ M, minimap | Nhỏ, trống, lag, thiếu nhà và NPC |
| Sàn đấu | Sàn riêng từng vùng | Dải màu phẳng, chưa có chiều sâu |
| Giao diện | Thẻ nhiệm vụ, túi đồ 8 ô, cây kỹ năng, màn thắng/thua | Chữ nhỏ, nút chồng tầng, chưa đồng bộ |
| Trang phục | Đổi chỉ số | Chưa đổi ngoại hình thật |
| Asset | Thử nghiệm 2 NPC, 2 nhà, giếng, sạp bằng nb3 (chờ duyệt) | NPC lùn hơn Kiếm Khách về tỉ lệ; chưa đưa vào game |
| Cốt truyện | Banner, vài nhiệm vụ | Chưa thành mạch |

## 0.2. Ba nguyên nhân khiến sản phẩm chưa đạt

1. **Làm rộng trước khi làm sâu:** 6 vùng và 10 bước cùng lúc nên chỗ nào cũng tạm.
2. **Không có chuẩn phong cách:** hình HD đặt trên nền pixel, mỗi đợt một kiểu.
3. **Không có tiêu chí "xong":** build 0 lỗi không có nghĩa là chơi được.

---

# 1. Tầm nhìn sản phẩm

## 1.1. Một câu mô tả
Game nhập vai tiên hiệp, đi khám phá và đánh theo lượt, trong đó **trả lời đúng tiếng Anh tạo ra Linh Khí để tung chiêu mạnh**.

## 1.2. Người chơi mục tiêu
- Học sinh, sinh viên, người đi làm mới học lại tiếng Anh.
- Chơi trên máy tính là chính, mỗi lần 10-20 phút.
- Thích nhân vật, nâng cấp, sưu tầm hơn là làm bài tập.

## 1.3. Bốn trụ cột (mọi tính năng mới phải phục vụ ít nhất một)

| Trụ cột | Nghĩa là | Dấu hiệu đạt |
|---|---|---|
| Học mà không thấy đang học | Câu hỏi là nguồn sức mạnh | Người chơi muốn trả lời để mở chiêu |
| Đánh có tính toán | Chọn mục tiêu, hệ, TU, Linh Khí | Spam đánh thường thua boss |
| Thế giới đáng đi | Mỗi đoạn đường có thứ để xem | Người chơi tự rẽ vào ngách |
| Đồng bộ và rõ ràng | Một phong cách, chữ đọc được | Không ai hỏi "nút này để làm gì" |

## 1.4. Không làm trong bản 1.0 [SAU]
- Chơi nhiều người, chat, xếp hạng online.
- Chấm phát âm bằng giọng nói.
- Gacha, nạp tiền.
- Đổi sang Godot.
- Tái cấu trúc toàn bộ code theo nhiều design pattern.

## 1.5. Định nghĩa bản 1.0
- [BẮT BUỘC] Chơi liền mạch từ mở đầu đến hạ boss cuối, không kẹt.
- [BẮT BUỘC] 6 vùng đều đi lại, đánh, thắng, thua, quay về được.
- [BẮT BUỘC] Lưu và tải đúng sau khi tắt trình duyệt.
- [BẮT BUỘC] 60 FPS là mục tiêu, không dưới 45 trên máy của bạn.
- [NÊN] Mỗi vùng có nhạc riêng và ít nhất 1 ngách ẩn.

---

# 2. Chiến lược: lát cắt dọc trước

**Lát cắt dọc** là một đoạn ngắn nhưng hoàn chỉnh đến mức phát hành được: Làng Trúc → đường rừng → suối → miếu boss.

Lát cắt đạt khi:
1. Người chưa từng chơi đi hết mà không cần bạn chỉ.
2. Họ kể lại được cốt truyện bằng 2-3 câu.
3. Ảnh chụp bất kỳ chỗ nào cũng không có vật thể lệch phong cách.
4. Không lỗi chặn đường, không lag rõ.
5. Sau khi chơi, họ nhớ được ít nhất vài từ đã gặp.

Chỉ khi đạt đủ 5 điều mới nhân ra vùng khác. Năm vùng còn lại trong lúc đó **giữ nguyên, không sửa đẹp**.

## 2.1. Vòng lặp cốt lõi

| Vòng | Thời lượng | Nội dung |
|---|---|---|
| Ngắn | vài giây | Chọn hành động → trả lời → thấy đòn đánh |
| Trận | 1-3 phút | Chọn mục tiêu, tích Linh Khí, tung chiêu, nhận thưởng |
| Nhiệm vụ | 5-10 phút | Nhận việc → đi → đánh hoặc tìm → trả nhiệm vụ |
| Vùng | vài buổi | Mở vùng → gom từ, đồ → hạ boss → mở vùng mới |
| Ôn tập | hằng ngày | Ôn từ sai, nhiệm vụ ngày, thưởng |

---

# 3. Cốt truyện

## 3.1. Tiền đề
Người chơi là một người hiện đại, sau một luồng linh quang thì tỉnh dậy trước cổng Sơn Môn. Ở thế giới này **chữ là sức mạnh**: ai đọc được Cổ Ngữ (tiếng Anh) thì vận được linh khí. Một thế lực gọi là **Vô Tự** đang xóa chữ: bảng hiệu trắng trơn, sách rỗng, người dân quên tên đồ vật.

## 3.2. Cấu trúc 6 chương

| Chương | Vùng | Mất mát | Boss | Người chơi nhận |
|---|---|---|---|---|
| 0. Tỉnh giấc | Sơn Môn | Người chơi quên Cổ Ngữ | (hướng dẫn) | Kiếm, sổ từ |
| 1. Làng không tên | Trúc Lâm | Làng quên tên mọi vật | Trúc Yêu Vương | Đạo Sĩ nhập đội |
| 2. Sách rỗng | Tàng Kinh Các | Kinh sách mất chữ | Tàng Kinh Hộ Pháp | Pháp Sư nhập đội |
| 3. Lời bị đóng băng | Tuyết Sơn | Tiếng nói hóa băng | Băng Long | Nữ Hiệp mở tuyệt kỹ |
| 4. Chữ bị bẻ cong | Ma Vực | Câu nói bị đảo nghĩa | Ma Long | Ảnh Vệ nhập đội |
| 5. Trang cuối | Thiên Giới | Cuốn Sổ Trời sắp trắng | Cổ Ngữ Thần Long | Kết thúc, mở Vô Tận |

Lưu ý: game hiện cho đủ 5 nhân vật ngay từ đầu. Nếu chuyển sang mở dần theo chương thì phải **giữ nhân vật đã có cho người chơi cũ**. Chương 1 khi chỉ có ít người, số quái phải giảm theo. Đây là quyết định D1 ở Chương 15.

## 3.3. Nhân vật chính và đồng đội

| Nhân vật | Tính cách | Động cơ | Câu cửa miệng |
|---|---|---|---|
| Kiếm Khách | Thẳng, liều | Tìm đường về nhà | "Cứ đánh rồi tính." |
| Đạo Sĩ | Điềm đạm, hay quên | Chuộc lỗi vì làm mất bí kíp | "Để ta nhớ xem..." |
| Nữ Hiệp | Nhanh miệng | Tìm sư tỷ mất tích | "Chậm thế!" |
| Pháp Sư Cổ Ngữ | Tò mò | Ghi lại mọi từ trước khi mất | "Từ này hay đấy." |
| Ảnh Vệ | Ít nói | Từng làm việc cho Vô Tự | "..." |

Sư phụ **Huyền Chân**: người hướng dẫn. Cuối chương 4 lộ ra ông từng tạo ra Vô Tự khi muốn xóa những lời làm người ta tổn thương.

## 3.4. Kịch bản mở đầu (mẫu)

1. Màn đen. Tiếng chuông. Chữ: "Ngươi có nhớ từ đầu tiên mình học không?"
2. Sáng dần, nhân vật nằm trên bậc đá Sơn Môn.
3. Huyền Chân: "Tỉnh rồi à. Đọc thử tấm bảng kia xem."
4. Người chơi nhìn bảng, chữ nhòe đi.
5. Huyền Chân: "Quả nhiên. Ngươi cũng bị lấy mất chữ rồi."
6. Câu hỏi đầu tiên, rất dễ (ví dụ: "sword" là gì?). Đúng thì bảng hiện chữ.
7. Huyền Chân trao kiếm: "Mỗi chữ ngươi lấy lại là một phần sức mạnh."

Quy tắc hội thoại: mỗi ô tối đa 2 dòng; một cảnh tối đa 8 ô; luôn có nút bỏ qua; không dạy quá 1 cơ chế mỗi cảnh.

## 3.5. Kịch bản Intro Video / Cutscene Mở Đầu (45–60 giây)

Thay vì file video MP4 nặng hàng chục MB làm chậm web, triển khai **Animated Storyboard Cutscene** trong Phaser/HTML (hoặc 1 clip `.webm` nén `< 5MB` + chữ chạy mượt, luôn có nút **`Bỏ qua ⏭`** ở góc trên phải):

| Cảnh | Thời lượng | Hình ảnh (CG / Hiệu ứng) | Âm thanh & Lời dẫn (tối đa 2 dòng/khung) |
| --- | --- | --- | --- |
| **Cảnh 1: Đêm hiện đại** | 8s | CG 1: Phòng học tối, quyển sách tiếng Anh phát sáng, chữ bay lên thành vòng xoáy. | Tiếng đồng hồ → tiếng chuông cổ. *"Ngươi có nhớ từ đầu tiên mình từng học không?"* |
| **Cảnh 2: Luồng linh quang** | 6s | Màn hình lóe sáng trắng-vàng, hiệu ứng hạt chữ cổ trôi ngược (camera zoom). | Tiếng gió rít + đàn tranh dồn dập. *"Khi thế giới này mất đi chữ viết, mọi thứ đều hóa hư vô..."* |
| **Cảnh 3: Thế lực Vô Tự** | 10s | CG 2: Bóng đen Vô Tự lướt qua 5 vùng đất (rừng trúc, thư viện, núi tuyết, ma vực, mây trời), bảng hiệu và trang sách hóa trắng. | Nhạc trầm. *"Kẻ mang tên Vô Tự đang xóa sạch Cổ Ngữ khỏi thế gian."* |
| **Cảnh 4: Tỉnh giấc tại Sơn Môn** | 10s | Chuyển cảnh mượt (fade-in) thẳng vào **map Sơn Môn thật** (nhân vật nằm trên bậc đá, Sư phụ Huyền Chân đứng cạnh). | Tiếng chim hạc, nhạc Sơn Môn dịu lại. Huyền Chân: *"Tỉnh rồi à. Đọc thử tấm bảng kia xem."* |
| **Cảnh 5: Câu hỏi đầu tiên** | Tương tác | Bảng gỗ nhòe chữ → hiện 1 câu hỏi cực dễ (`sword` = ?). Trả lời đúng → bảng sáng rực hiện rõ chữ, kiếm phát sáng. | SFX lấp lánh. *"Mỗi chữ ngươi lấy lại là một phần sức mạnh. Hãy xuống Làng Trúc!"* |

## 3.6. Các Cutscene ngắn trong game

* **Banner vào vùng mới (2.5–3s):** Khung thư pháp bán trong suốt ở giữa phía trên + tên vùng + 1 câu dẫn gợi tò mò (tự mờ đi, không khóa di chuyển).
* **Cutscene gặp Boss (10–15s):** Camera lia chậm về phía Boss → hiện chân dung HD + tên Boss + 2–3 câu thoại → hiệu ứng `flash + zoom` vào trận.
* **Cutscene Kết thúc (30–40s):** CG 3 (Sổ Trời sáng chữ trở lại) + tóm tắt hành trình (tổng số từ đã học, số trận thắng) + mở chế độ **Vô Tận+**.

---

# 4. Thiết kế thế giới

## 4.1. Quy tắc chung cho mọi map
- Đường chính rộng ít nhất 3 tile, nhìn là biết đi đâu.
- Đi thường 3-5 giây phải gặp một điểm đáng xem (NPC, rương, cảnh, quái).
- Ranh giới bằng vật tự nhiên (rừng dày, vách, nước), không để mép cỏ trơ.
- Vật trang trí đặt **theo cụm** có lý do, không rải đều.
- Mỗi vùng: 1 điểm an toàn, 1 điểm dịch chuyển, 3 rương, 1 ngách ẩn, 3-5 nhóm quái, 1 phòng boss.
- Kích thước đề xuất: tối thiểu 120×70 tile (3840×2240 px với tile 32). Mở rộng chỉ khi đã có nội dung lấp.
- Vật cao (nhà, cây) tách phần gốc và phần ngọn để đi ra sau được.

## 4.2. Sơn Môn (trung tâm, thay sảnh cũ)

| Khu | Công trình / NPC | Chức năng game |
|---|---|---|
| Sân chính | Cổng đền, Huyền Chân | Nhiệm vụ chính |
| Đông | Khu Luyện Công, Diễn Võ Trường | Luyện từ, Boss Mẫu, Thủ Thành, Ghép Cặp |
| Tây | Bia Học Viện, giá sổ | Học Viện, Sổ Từ, Sổ Quái |
| Nam | Đài Phục Thù, Đài Vô Tận | Hai chế độ thử thách |
| Góc rèn | Thợ rèn, lò, giá vũ khí | Trang bị, cửa hàng |
| Cổng dịch chuyển | 2 bệ đá tách xa nhau | Sang vùng khác |

Sơn Môn không có quái. Đây là nơi về nghỉ, đổi đồ, ôn bài.

## 4.3. Trúc Lâm

- **Vai trò:** Băng nhẹ, Độc, Kiếm; dạy chơi.
- **Bảng màu:** Xanh tre #4F7D4A, đất #A88A5B, nhấn vàng đèn #E8B84B.
- **Âm thanh:** Sáo trúc, chim, nước chảy.
- **Chủ đề từ vựng:** nature, family, house.

### Khu vực

| Khu | Nội dung |
|---|---|
| Làng Trúc | 5-6 nhà, giếng, sạp, ruộng, hàng rào |
| Đường rừng | tre dày, gốc cây, nấm, 2 ngách |
| Suối Ngọc | 3 cầu, chòi câu, lau sậy |
| Đầm sương | quái hệ Độc, rương hiếm |
| Miếu Trúc | tượng vỡ, bia mất chữ, boss |

### NPC

| NPC | Vai trò | Thoại mẫu |
|---|---|---|
| Trưởng làng Lâm | Giao nhiệm vụ chính | "Cả làng không gọi nổi tên cái giếng nữa." |
| Thợ giấy Mộc | Cần được cứu | "Giấy của ta trắng đến đáng sợ." |
| Tiểu thương Hạnh | Bán thuốc | "Mua đi, kẻo ta quên mất giá." |
| Ông câu cá | Câu đố từ vựng | "Cá thì nhớ, chữ cá thì quên." |
| Bé Na | Nhiệm vụ phụ | "Anh tìm giúp con diều!" |
| Bé Tí | Gợi ý ngách ẩn | "Sau bụi tre to có cái hang." |
| Lính gác | Mở đường rừng | "Chưa đủ sức thì đừng vào sâu." |
| Lữ khách | Kể về Tàng Kinh Các | "Phía bắc, sách cũng đang trắng dần." |

### Nhiệm vụ

| Tên | Các bước | Thưởng / mở khóa |
|---|---|---|
| Chữ trên giếng | Nói với trưởng làng → nhặt 5 thẻ từ → ghép tên vật | Mở đường rừng |
| Cứu thợ giấy | Theo dấu giấy → thắng nhóm Sơn Tặc → đưa về | Cửa hàng làng |
| Miếu Trúc | Lấy 3 ấn trúc → hạ Trúc Yêu Vương | Đạo Sĩ, mở Tàng Kinh Các |
| Phụ: Con diều | Tìm diều ở bờ suối | Trang sức nhỏ |
| Phụ: Ông câu | Trả lời 10 từ chủ đề thiên nhiên | Bùa Hộ Mệnh |

### Quái vật (hệ và vai trò là đề xuất)

| # | Tên | Hệ | Vai trò | HP | Công |
|---|---|---|---|---|---|
| 1 | Nhớt Trúc | Kiếm | Lính thường | 80 | 11 |
| 2 | Sói Rừng | Băng | Đánh nhanh | 90 | 13 |
| 3 | Lợn Lòi | Độc | Đỡ đòn | 130 | 11 |
| 4 | Trúc Diệp Xà | Kiếm | Đơn mục tiêu | 105 | 15 |
| 5 | Nhện Trúc | Lôi | Gây hiệu ứng | 100 | 12 |
| 6 | Dơi Măng | Kiếm | Đánh nhanh | 90 | 13 |
| 7 | Hoa Ăn Thịt | Băng | Đơn mục tiêu | 105 | 15 |
| 8 | Thạch Nhân Rêu | Độc | Đỡ đòn | 130 | 11 |
| 9 | Sơn Tặc | Kiếm | Đơn mục tiêu | 105 | 15 |
| 10 | Nấm Độc | Lôi | Gây hiệu ứng | 100 | 12 |
| 11 | Trúc Quy | Kiếm | Đỡ đòn | 130 | 11 |
| 12 | Bọ Cạp Rừng | Băng | Gây hiệu ứng | 100 | 12 |
| 13 | Thụ Nhãn | Độc | Hỗ trợ | 95 | 10 |
| 14 | Sứa Sương | Kiếm | Hỗ trợ | 95 | 10 |
| 15 | Ếch Trúc | Lôi | Lính thường | 80 | 11 |
| 16 | Cua Suối | Kiếm | Đỡ đòn | 130 | 11 |
| 17 | Sâu Măng | Băng | Lính thường | 80 | 11 |
| 18 | Bướm Lá | Độc | Đánh nhanh | 90 | 13 |
| 19 | Rương Gỗ Ma | Kiếm | Bẫy, thưởng cao | 120 | 14 |
| 20 | **Trúc Yêu Vương** | theo pha | Boss | 420 | 22 |

### Boss
Pha 1: quất rễ một mục tiêu. Pha 2 (còn 50%): dựng khiên lá, gọi 2 Sâu Măng; phá khiên bằng câu Nghe.

**Nhóm quái gợi ý:** nhóm dễ 3 lính thường; nhóm vừa 2 lính + 1 đỡ đòn + 1 đánh nhanh; nhóm khó 1 hỗ trợ + 2 đơn mục tiêu + 2 đỡ đòn.

## 4.4. Tàng Kinh Các

- **Vai trò:** Lôi, Kiếm; luyện Đọc.
- **Bảng màu:** Gỗ nâu #6B4228, đỏ thảm #9E3B32, nhấn đèn #FFD27A.
- **Âm thanh:** Đàn tranh chậm, lật giấy.
- **Chủ đề từ vựng:** school, work, objects.

### Khu vực

| Khu | Nội dung |
|---|---|
| Tiền sảnh | thủ thư, bảng chỉ dẫn |
| Gian Đông | kệ sách, thang |
| Gian Tây | bàn chép kinh |
| Hồ Sen | sân giữa, câu đố |
| Tầng Mật | kho cấm, boss |

### NPC

| NPC | Vai trò | Thoại mẫu |
|---|---|---|
| Thủ thư An | Nhiệm vụ chính | "Mỗi đêm mất thêm một kệ." |
| Tiểu đồng | Dẫn đường | "Đừng đánh thức sách." |
| Lão chép kinh | Đổi trang sách lấy đồ | "Mang trang rơi cho ta." |
| Học giả Vũ | Thử thách đọc | "Đọc chậm thôi, nghĩa nằm ở đó." |
| Bà quét sân | Gợi ý ngách | "Kệ thứ ba biết xoay." |

### Nhiệm vụ

| Tên | Các bước | Thưởng / mở khóa |
|---|---|---|
| Trang rơi | Gom 8 trang trong 2 gian | Mở Hồ Sen |
| Bài đọc thất lạc | Hoàn thành 3 đoạn đọc ngắn | Sách kỹ năng |
| Kệ cấm | Giải đố ghép câu → hạ Hộ Pháp | Pháp Sư, mở Tuyết Sơn |
| Phụ: Sách quá hạn | Trả 3 sách đúng kệ theo tên | Xu |
| Phụ: Mực quý | Đánh Nghiên Mực Quỷ lấy mực | Nguyên liệu |

### Quái vật (hệ và vai trò là đề xuất)

| # | Tên | Hệ | Vai trò | HP | Công |
|---|---|---|---|---|---|
| 1 | Mực Linh | Lôi | Lính thường | 115 | 14 |
| 2 | Thư Hồn | Kiếm | Đánh nhanh | 127 | 17 |
| 3 | Chỉ Điểu | Lôi | Đỡ đòn | 175 | 14 |
| 4 | Mộc Nhân | Độc | Đơn mục tiêu | 145 | 19 |
| 5 | Thủ Các Tăng | Kiếm | Gây hiệu ứng | 139 | 15 |
| 6 | Nghiên Mực Quỷ | Lôi | Đánh nhanh | 127 | 17 |
| 7 | Bút Xà | Kiếm | Đơn mục tiêu | 145 | 19 |
| 8 | Trùng Sách | Lôi | Đỡ đòn | 175 | 14 |
| 9 | Cổ Tự Linh | Độc | Đơn mục tiêu | 145 | 19 |
| 10 | Nấm Mốc | Kiếm | Gây hiệu ứng | 139 | 15 |
| 11 | Bi Văn Quy | Lôi | Đỡ đòn | 175 | 14 |
| 12 | Ấn Hạt | Kiếm | Gây hiệu ứng | 139 | 15 |
| 13 | Thiên Cơ Nhãn | Lôi | Hỗ trợ | 133 | 13 |
| 14 | Đăng Linh | Độc | Hỗ trợ | 133 | 13 |
| 15 | Ngọc Thiềm | Kiếm | Lính thường | 115 | 14 |
| 16 | Khóa Đồng Giải | Lôi | Đỡ đòn | 175 | 14 |
| 17 | Trùng Giấy | Kiếm | Lính thường | 115 | 14 |
| 18 | Phù Điệp | Lôi | Đánh nhanh | 127 | 17 |
| 19 | Sách Cắn Người | Độc | Bẫy, thưởng cao | 163 | 18 |
| 20 | **Tàng Kinh Hộ Pháp** | theo pha | Boss | 560 | 26 |

### Boss
Pha 1: đánh tay, choáng nhẹ (+TU). Pha 2: khiên kinh văn; phá bằng câu Đọc 2 dòng.

**Nhóm quái gợi ý:** nhóm dễ 3 lính thường; nhóm vừa 2 lính + 1 đỡ đòn + 1 đánh nhanh; nhóm khó 1 hỗ trợ + 2 đơn mục tiêu + 2 đỡ đòn.

## 4.5. Tuyết Sơn

- **Vai trò:** Băng; luyện Nghe.
- **Bảng màu:** Trắng tuyết #E8F1F7, xanh băng #6FB7D6, nhấn lửa trại #FF8C42.
- **Âm thanh:** Gió, chuông đá.
- **Chủ đề từ vựng:** weather, travel, body.

### Khu vực

| Khu | Nội dung |
|---|---|
| Trại chân núi | lửa trại, lều |
| Sườn tuyết | dấu chân, cây thông |
| Hang băng | tinh thể, trơn trượt |
| Cầu treo | vực sâu |
| Đỉnh Long | boss |

### NPC

| NPC | Vai trò | Thoại mẫu |
|---|---|---|
| Đội trưởng Sơn | Nhiệm vụ chính | "Gọi nhau mà không ra tiếng." |
| Y sĩ Tuyết | Hồi máu, bán thuốc | "Uống nóng đi." |
| Thợ săn câm | Nhiệm vụ nghe | "(chỉ tay về hang)" |
| Tiều phu | Đổi củi lấy đồ | "Lạnh thì chữ cũng cứng." |
| Cô bé chăn yak | Ngách ẩn | "Con nghe tiếng hát dưới băng." |

### Nhiệm vụ

| Tên | Các bước | Thưởng / mở khóa |
|---|---|---|
| Lửa giữ ấm | Gom củi, thắp 3 đống lửa | Mở sườn tuyết |
| Giọng nói đóng băng | 5 thử thách Nghe | Trang bị chống Băng |
| Đỉnh Long | Qua cầu treo → hạ Băng Long | Tuyệt kỹ Nữ Hiệp, mở Ma Vực |
| Phụ: Đàn yak lạc | Tìm 3 con | Áo lông |
| Phụ: Tinh băng | Đào 6 tinh thể | Nguyên liệu cường hóa |

### Quái vật (hệ và vai trò là đề xuất)

| # | Tên | Hệ | Vai trò | HP | Công |
|---|---|---|---|---|---|
| 1 | Nhớt Băng | Băng | Lính thường | 150 | 17 |
| 2 | Tuyết Lang | Băng | Đánh nhanh | 164 | 20 |
| 3 | Băng Điểu | Kiếm | Đỡ đòn | 220 | 17 |
| 4 | Băng Xà | Băng | Đơn mục tiêu | 185 | 23 |
| 5 | Tuyết Tri Thù | Lôi | Gây hiệu ứng | 178 | 19 |
| 6 | Tuyết Quái | Băng | Đánh nhanh | 164 | 20 |
| 7 | Hàn Hồn | Băng | Đơn mục tiêu | 185 | 23 |
| 8 | Băng Kiếm Sĩ | Kiếm | Đỡ đòn | 220 | 17 |
| 9 | Băng Hoa Yêu | Băng | Đơn mục tiêu | 185 | 23 |
| 10 | Nấm Tuyết | Lôi | Gây hiệu ứng | 178 | 19 |
| 11 | Băng Quy | Băng | Đỡ đòn | 220 | 17 |
| 12 | Băng Hạt | Băng | Gây hiệu ứng | 178 | 19 |
| 13 | Hàn Nhãn | Kiếm | Hỗ trợ | 171 | 16 |
| 14 | Sứa Băng | Băng | Hỗ trợ | 171 | 16 |
| 15 | Thiềm Tuyết | Lôi | Lính thường | 150 | 17 |
| 16 | Giải Pha Lê | Băng | Đỡ đòn | 220 | 17 |
| 17 | Tằm Băng | Băng | Lính thường | 150 | 17 |
| 18 | Sương Điệp | Kiếm | Đánh nhanh | 164 | 20 |
| 19 | Rương Băng | Băng | Bẫy, thưởng cao | 206 | 22 |
| 20 | **Băng Long** | theo pha | Boss | 720 | 30 |

### Boss
Pha 1: hơi băng toàn đội, làm chậm. Pha 2: giáp băng; phá bằng câu Nghe. Đánh Hỏa được lợi.

**Nhóm quái gợi ý:** nhóm dễ 3 lính thường; nhóm vừa 2 lính + 1 đỡ đòn + 1 đánh nhanh; nhóm khó 1 hỗ trợ + 2 đơn mục tiêu + 2 đỡ đòn.

## 4.6. Ma Vực

- **Vai trò:** Hỏa, Độc; luyện ghép câu.
- **Bảng màu:** Đá đen #2B2024, dung nham #E2521F, nhấn tím #7A3FA0.
- **Âm thanh:** Trống trầm, dung nham.
- **Chủ đề từ vựng:** feelings, actions, opposites.

### Khu vực

| Khu | Nội dung |
|---|---|
| Cổng đổ nát | lính lưu vong |
| Đồng dung nham | đường hẹp, hơi nóng |
| Làng nguyền | nhà cháy, hồn ma |
| Lò Đảo Nghĩa | máy bẻ chữ |
| Điện Ma Long | boss |

### NPC

| NPC | Vai trò | Thoại mẫu |
|---|---|---|
| Tướng lưu vong Khải | Nhiệm vụ chính | "Lệnh 'tiến' thành 'lùi'. Thế là tan quân." |
| Thầy đồng | Giải nguyền | "Nói đúng thứ tự thì hồn mới yên." |
| Lái buôn đen | Đồ hiếm giá cao | "Không hỏi nguồn gốc." |
| Hồn đứa trẻ | Mảnh ký ức | "Con từng biết tên mình." |
| Thợ rèn què | Cường hóa | "Lửa ở đây tốt thật." |

### Nhiệm vụ

| Tên | Các bước | Thưởng / mở khóa |
|---|---|---|
| Đảo nghĩa | Sắp lại 10 câu bị đảo | Mở làng nguyền |
| Người cũ của Vô Tự | Theo dấu Ảnh Vệ → đối thoại | Ảnh Vệ |
| Điện Ma Long | Phá 3 lò → hạ Ma Long | Sự thật về Sư phụ, mở Thiên Giới |
| Phụ: An hồn | Trả 4 di vật | Ngọc bội |
| Phụ: Săn quái | Hạ 15 quái hệ Hỏa | Vũ khí |

### Quái vật (hệ và vai trò là đề xuất)

| # | Tên | Hệ | Vai trò | HP | Công |
|---|---|---|---|---|---|
| 1 | Huyết Nhớt | Hỏa | Lính thường | 190 | 22 |
| 2 | Địa Ngục Khuyển | Độc | Đánh nhanh | 206 | 25 |
| 3 | Ma Bức | Hỏa | Đỡ đòn | 270 | 22 |
| 4 | Hắc Xà | Kiếm | Đơn mục tiêu | 230 | 28 |
| 5 | Độc Tri Thù | Độc | Gây hiệu ứng | 222 | 23 |
| 6 | Khô Lâu Binh | Hỏa | Đánh nhanh | 206 | 25 |
| 7 | Oán Linh | Độc | Đơn mục tiêu | 230 | 28 |
| 8 | Dung Nham Quỷ | Hỏa | Đỡ đòn | 270 | 22 |
| 9 | Ma Đằng | Kiếm | Đơn mục tiêu | 230 | 28 |
| 10 | Huyết Nấm | Độc | Gây hiệu ứng | 222 | 23 |
| 11 | Cốt Quy | Hỏa | Đỡ đòn | 270 | 22 |
| 12 | Ma Hạt | Độc | Gây hiệu ứng | 222 | 23 |
| 13 | Tà Nhãn | Hỏa | Hỗ trợ | 214 | 20 |
| 14 | Hỏa Phách | Kiếm | Hỗ trợ | 214 | 20 |
| 15 | Độc Thiềm | Độc | Lính thường | 190 | 22 |
| 16 | Quỷ Diện Giải | Hỏa | Đỡ đòn | 270 | 22 |
| 17 | Thi Trùng | Độc | Lính thường | 190 | 22 |
| 18 | Huyết Điệp | Hỏa | Đánh nhanh | 206 | 25 |
| 19 | Rương Nuốt Hồn | Kiếm | Bẫy, thưởng cao | 254 | 26 |
| 20 | **Ma Long** | theo pha | Boss | 900 | 35 |

### Boss
Pha 1: lửa lan 2 mục tiêu, gây độc. Pha 2: khiên đảo nghĩa; phá bằng câu Cổ Ngữ (sắp xếp từ).

**Nhóm quái gợi ý:** nhóm dễ 3 lính thường; nhóm vừa 2 lính + 1 đỡ đòn + 1 đánh nhanh; nhóm khó 1 hỗ trợ + 2 đơn mục tiêu + 2 đỡ đòn.

## 4.7. Thiên Giới

- **Vai trò:** Hỗn hợp; tổng ôn.
- **Bảng màu:** Mây #F4EFE4, vàng #D9A441, nhấn lam #5B8FD9.
- **Âm thanh:** Dàn nhạc nhẹ, chuông.
- **Chủ đề từ vựng:** review, idioms.

### Khu vực

| Khu | Nội dung |
|---|---|
| Bậc mây | nhảy đảo |
| Vườn tiên | hoa, hạc |
| Thư đài | sổ trời |
| Cầu ánh sáng | thử thách liên hoàn |
| Đỉnh Trang Cuối | boss |

### NPC

| NPC | Vai trò | Thoại mẫu |
|---|---|---|
| Tiên lại Vân | Nhiệm vụ chính | "Sổ Trời còn đúng một trang." |
| Hạc đồng | Dịch chuyển nội vùng | "Lên lưng ta." |
| Người giữ vườn | Đồ hồi phục | "Hoa này nở khi nghe đúng tên." |
| Sử quan | Ôn lại cả hành trình | "Kể ta nghe ngươi đã học gì." |
| Huyền Chân | Đối diện lỗi cũ | "Ta đã sai." |

### Nhiệm vụ

| Tên | Các bước | Thưởng / mở khóa |
|---|---|---|
| Ba ấn trời | 3 thử thách Nghe, Đọc, Cổ Ngữ | Mở cầu ánh sáng |
| Sổ của ngươi | Ôn các từ từng sai | Buff trước boss |
| Trang cuối | Hạ Cổ Ngữ Thần Long 3 pha | Kết thúc, mở Vô Tận+ |
| Phụ: Vườn tiên | Đặt đúng tên 8 loài hoa | Cánh |
| Phụ: Tri kỷ | Hoàn tất chuyện của từng đồng đội | Danh hiệu |

### Quái vật (hệ và vai trò là đề xuất)

| # | Tên | Hệ | Vai trò | HP | Công |
|---|---|---|---|---|---|
| 1 | Vân Linh | Lôi | Lính thường | 240 | 26 |
| 2 | Kỳ Lân Con | Hỏa | Đánh nhanh | 258 | 29 |
| 3 | Tiên Hạc | Băng | Đỡ đòn | 330 | 26 |
| 4 | Kim Xà | Kiếm | Đơn mục tiêu | 285 | 32 |
| 5 | Tinh Tri Thù | Độc | Gây hiệu ứng | 276 | 27 |
| 6 | Thiên Binh | Lôi | Đánh nhanh | 258 | 29 |
| 7 | Tinh Hồn | Hỏa | Đơn mục tiêu | 285 | 32 |
| 8 | Ngọc Tượng | Băng | Đỡ đòn | 330 | 26 |
| 9 | Liên Hoa Tinh | Kiếm | Đơn mục tiêu | 285 | 32 |
| 10 | Tiên Nấm | Độc | Gây hiệu ứng | 276 | 27 |
| 11 | Huyền Vũ Con | Lôi | Đỡ đòn | 330 | 26 |
| 12 | Kim Hạt | Hỏa | Gây hiệu ứng | 276 | 27 |
| 13 | Thiên Nhãn | Băng | Hỗ trợ | 267 | 24 |
| 14 | Vân Sứa | Kiếm | Hỗ trợ | 267 | 24 |
| 15 | Nguyệt Thiềm | Độc | Lính thường | 240 | 26 |
| 16 | Tinh Giải | Lôi | Đỡ đòn | 330 | 26 |
| 17 | Tiên Tằm | Hỏa | Lính thường | 240 | 26 |
| 18 | Thải Điệp | Băng | Đánh nhanh | 258 | 29 |
| 19 | Thiên Thư Linh | Kiếm | Bẫy, thưởng cao | 312 | 30 |
| 20 | **Cổ Ngữ Thần Long** | theo pha | Boss | 1150 | 39 |

### Boss
3 pha, mỗi pha đổi hệ và một kiểu câu (Nghe, Đọc, Cổ Ngữ).

**Nhóm quái gợi ý:** nhóm dễ 3 lính thường; nhóm vừa 2 lính + 1 đỡ đòn + 1 đánh nhanh; nhóm khó 1 hỗ trợ + 2 đơn mục tiêu + 2 đỡ đòn.

---

# 5. Hệ thống chiến đấu

## 5.1. Một trận diễn ra thế nào
1. Chạm quái trên map, chuyển cảnh 0,6-0,9 giây.
2. Đặt đội 4 người bên phải, 1-5 quái bên trái. Trận thường từ chương 1 trở đi nên có 3-5 quái.
3. Xếp lượt theo TU, người TU thấp nhất hành động.
4. Đến lượt ta: chọn hành động, rồi chọn mục tiêu (mặc định là mục tiêu trước đó).
5. Đánh thường thì hiện câu hỏi; chiêu thì ra đòn ngay.
6. Diễn hoạt ảnh, trừ máu, cộng TU.
7. Kiểm tra thắng/thua, lặp lại.

Không nhận thêm lệnh khi hoạt ảnh đang chạy. Đây là nguồn lỗi bấm đúp phổ biến.

## 5.2. TU
| Hành động | TU | Linh Khí | Câu hỏi | Sát thương |
|---|---|---|---|---|
| Đánh thường | 100 | đúng +1 | Có | đúng 0,7×, sai 0,4× |
| Chiêu 1 | 130 | -2 | Không | 1,3× |
| Chiêu 2 | 180 | -3 | Không | 2,0× |
| Chiêu 3 | 250 | -5 | Không | 3,0× |
| Phòng thủ | 60 | 0 | Không | giảm 50% sát thương nhận |
| Dùng thuốc | 60 | 0 | Không | - |

Linh Khí dùng chung, tối đa 9, bắt đầu 0. Đúng 3 câu liên tiếp thêm +1.

## 5.3. Công thức đề xuất
`Sát thương = Công × Hệ số × (100 / (100 + Thủ × 4)) × Khắc hệ × Chí mạng × Ngẫu nhiên`

- Khắc hệ: 1,3 khi khắc; 1,0 còn lại. Hỏa > Băng > Lôi > Độc > Hỏa. Kiếm trung tính.
- Chí mạng: ×1,5.
- Ngẫu nhiên: 0,95-1,05.
- Sát thương tối thiểu: 1.

Nếu code đang dùng công thức khác thì giữ công thức đang chạy và chỉ chỉnh số.

## 5.4. Chỉ số nhân vật cấp 1
| Nhân vật | HP | Công | Tốc | Chí mạng | Vai trò |
|---|---|---|---|---|---|
| Kiếm Khách | 120 | 22 | 105 | 14% | Cân bằng |
| Đạo Sĩ | 160 | 18 | 92 | 10% | Đỡ đòn, khống chế |
| Nữ Hiệp | 95 | 25 | 122 | 24% | Nhanh, chí mạng |
| Pháp Sư | 105 | 26 | 100 | 18% | Đánh lan |
| Ảnh Vệ | 100 | 28 | 128 | 26% | Ám sát |

Ảnh chơi thử cho thấy chỉ số đang chạy đã khác (ví dụ Kiếm Khách 145 HP do đồ và kỹ năng). Bảng này là chỉ số gốc tham khảo.

## 5.5. Chiêu thức (đề xuất; giữ tên chiêu đang có nếu đã cài)
| Nhân vật | Chiêu 1 (2 LK) | Chiêu 2 (3 LK) | Chiêu 3 (5 LK) | Nội tại |
|---|---|---|---|---|
| Kiếm Khách | Kiếm Khí: 1 mục tiêu | Liên Hoàn: 3 nhát | Kiếm Trận: toàn địch | Chí mạng gây thêm sát thương |
| Đạo Sĩ | Bùa Lôi: +TU mục tiêu | Hộ Thể: khiên cả đội | Thái Cực: phản đòn | Hồi ít máu khi phòng thủ |
| Nữ Hiệp | Song Kiếm: 2 nhát | Lăng Ba: tăng né | Tuyệt Sát: mạnh lên khi địch yếu | Đi trước đầu trận |
| Pháp Sư | Hỏa Cầu: đốt | Băng Trận: làm chậm | Lôi Vũ: toàn địch | Đúng 3 câu thêm sát thương |
| Ảnh Vệ | Ám Khí: gây độc | Ẩn Thân: đòn sau x2 | Đoạt Mệnh: kết liễu | TU giảm khi hạ địch |

**Nộ:** +15% mỗi lần đúng hoặc chịu đòn; đầy thì tung tuyệt kỹ, không tốn Linh Khí.

## 5.6. Trạng thái
| Trạng thái | Hiệu ứng | Thời gian | Hình báo |
|---|---|---|---|
| Độc | -5% HP mỗi lượt | 2 lượt | bong bóng tím |
| Bỏng | -4% HP mỗi lượt | 2 lượt | lửa nhỏ |
| Chậm | hành động kế +30 TU | 1 lượt | đồng hồ xanh |
| Choáng | mất 1 lượt, boss miễn | 1 lượt | sao |
| Khiên | hấp thụ sát thương | đến khi vỡ | vòng sáng |

## 5.7. AI quái
- Lính thường: đánh ngẫu nhiên, ưu tiên hàng trước.
- Đánh nhanh: ưu tiên người thủ thấp.
- Đỡ đòn: 30% lượt tự phòng thủ.
- Đơn mục tiêu: ưu tiên người ít máu, nhưng không dồn quá 2 lần liên tiếp.
- Hỗ trợ: hồi cho đồng đội dưới 50% HP.
- Trước đòn mạnh luôn có 1 lượt báo hiệu để người chơi phòng thủ.

## 5.8. Mục tiêu cân bằng
| Loại trận | Số lượt của ta | Máu đội còn lại | Số câu hỏi |
|---|---|---|---|
| Dễ | 6-9 | trên 75% | 4-6 |
| Vừa | 10-14 | 50-70% | 6-9 |
| Boss | 20-30 | 20-50% | 12-18 |

Nếu trận thường quá 3 phút, giảm máu quái trước, đừng tăng sát thương ta.

---

# 6. Thiết kế việc học

## 6.1. Nguyên tắc
- Câu hỏi ngắn, đọc trong 2 giây.
- Sai không bị làm nhục, chỉ hiện đáp án đúng.
- Hiện lại từ sai sớm hơn từ đúng.
- Không để đoán mò có lợi: đáp án nhiễu cùng loại từ, cùng chủ đề.

## 6.2. Dạng câu
| Dạng | Dùng ở | Ví dụ | Thời gian |
|---|---|---|---|
| Anh → Việt | Đánh thường | "teacher" là gì? | 7 giây |
| Việt → Anh | Đánh thường cấp cao | "giáo viên" là? | 8 giây |
| Nghe chọn từ | Khiên Tuyết Sơn | phát âm rồi chọn | 10 giây |
| Điền chỗ trống | Khiên Tàng Kinh | She ___ to school. | 12 giây |
| Đọc đoạn ngắn | Nhiệm vụ đọc | 2-4 câu + 1 hỏi | không giới hạn ngoài trận |
| Sắp xếp từ | Cổ Ngữ, Ma Vực | ghép câu | 15 giây |

## 6.3. Lịch ôn (hộp Leitner đơn giản)
| Hộp | Gặp lại sau | Khi đúng | Khi sai |
|---|---|---|---|
| 1 | trong trận này hoặc trận sau | lên hộp 2 | ở lại |
| 2 | 1 ngày | lên 3 | về 1 |
| 3 | 3 ngày | lên 4 | về 1 |
| 4 | 7 ngày | lên 5 | về 2 |
| 5 | 21 ngày | đã thuộc | về 3 |

Trộn đề đề xuất: 60% từ của vùng, 25% từ đến hạn, 15% từ mới.

## 6.4. Dữ liệu một từ
`id, english, vietnamese, pos, topic, zone, level, example, exampleVi, audio, box, nextDue, wrongCount`

## 6.5. Kiểm soát chất lượng từ vựng [BẮT BUỘC]
- Không có đáp án trùng nghĩa trong cùng một câu.
- Nghĩa đúng với loại từ ghi kèm.
- Câu ví dụ được người đọc lại, không tin hoàn toàn AI.
- Mỗi vùng có ít nhất 80 từ để không lặp quá nhanh. Kiểm tra ngân hàng hiện có trước khi thêm.

## 6.6. Hiển thị trong trận
- Câu hỏi nằm giữa phía dưới, không che đơn vị đang đánh và mục tiêu.
- 4 đáp án, bấm chuột hoặc phím 1-4.
- Đúng: nút xanh, Linh Khí bay về thanh. Sai: nút đỏ, đáp án đúng sáng 1,2 giây.
- Chế độ Tự động không trả lời thay.

---

# 7. Tiến trình, vật phẩm, kinh tế

## 7.1. Cấp độ
- Cấp tối đa bản 1.0: 30. Kinh nghiệm lên cấp: `60 × cấp^1,5`.
- Mỗi cấp: +5% HP, +4% Công so với gốc.
- Mỗi 2 cấp: 1 điểm kỹ năng.
- Cuối mỗi vùng người chơi nên đạt khoảng cấp 6, 11, 17, 23, 28.

Đường cong này cần khớp với cơ chế đang lưu; không đổi công thức làm tụt cấp người chơi cũ.

## 7.2. Trang bị: 8 ô
| Ô | Chỉ số chính | Đổi hình |
|---|---|---|
| Vũ khí | Công | Có |
| Áo | HP, Thủ | Có |
| Mũ | Thủ | Không |
| Quần | HP | Không |
| Giày | Tốc | Không |
| Nhẫn | Chí mạng | Không |
| Ngọc bội | Nộ nhận vào | Không |
| Cánh | Tổng hợp, hiếm | Không |

## 7.3. Độ hiếm
| Bậc | Viền | Hệ số chỉ số | Tỉ lệ rơi |
|---|---|---|---|
| Thường | xám | 1,0 | 70% |
| Tốt | lục | 1,25 | 20% |
| Hiếm | lam | 1,55 | 7,5% |
| Cực hiếm | tím | 1,9 | 2% |
| Truyền thuyết | vàng | 2,4 | 0,5% |

## 7.4. Danh mục tối thiểu
- 5 bộ vũ khí theo nhân vật, mỗi bộ 5 bậc (25 món).
- 6 bộ áo theo vùng.
- 4 thuốc: hồi nhỏ, hồi lớn, giải độc, bùa hộ mệnh.
- 2 nguyên liệu mỗi vùng (12).
- 6 vật phẩm cốt truyện.

## 7.5. Kinh tế
- Trận thường: 15-40 xu; boss: 200-600 xu; nhiệm vụ phụ: 100-300 xu.
- Thuốc nhỏ 50 xu; vũ khí bậc 2 khoảng 400 xu.
- Nguyên tắc: sau mỗi vùng mua được 1-2 món nâng cấp, không mua hết.
- Không có vật phẩm đổi bằng tiền thật.

---

# 8. Giao diện

## 8.1. Chuẩn chung
- Thiết kế ở 1280×720, co giãn giữ tỉ lệ.
- Chữ nội dung tối thiểu 16px; nhãn phụ tối thiểu 13px.
- Font hiển thị đủ dấu tiếng Việt, không dùng font monospace cho tiếng Việt.
- Khung: nền mực #1B1E2B độ đục 90%, viền vàng đồng #C9A24B, chữ #F6EFD9.
- Nút có 4 trạng thái: thường, rê, bấm, khóa. Vùng bấm tối thiểu 40×40px.
- Esc luôn đóng cửa sổ trên cùng.

## 8.2. Từng màn hình
| Màn | Phải có | Lỗi cần tránh |
|---|---|---|
| Trang chủ | Tiếp tục, Chơi mới (có xác nhận), Cài đặt | Xóa nhầm dữ liệu |
| HUD map | Tên vùng, 1 nhiệm vụ, minimap, 4 nút (Túi, Kỹ năng, Bản đồ, Chạy) | Các cụm đè nhau |
| Hội thoại | Chân dung, tên, 2 dòng, Tiếp, Bỏ qua | Chữ chạy không bỏ qua được |
| Trận | Máu từng đơn vị, hàng TU, Linh Khí, nút chiêu, câu hỏi | Hai thanh Linh Khí, chữ nội tại phủ sân |
| Chọn đội | 5 nhân vật, chọn 4, chỉ số | Không biết ai đang được chọn |
| Túi đồ | Nhân vật, 8 ô, lưới, so sánh, Mặc/Tháo | Khoảng trống lớn |
| Sổ từ | Lọc theo vùng, trạng thái, nghe phát âm | Danh sách quá dài không tìm được |
| Bản đồ thế giới | Vùng đã mở, vùng khóa kèm điều kiện | Bấm không phản hồi |
| Thắng | Kinh nghiệm, xu, đồ, từ đã gặp | Phải bấm nhiều lần |
| Thua | Ôn 3 từ sai để hồi sinh, hoặc về làng | Mất tiến độ |
| Cài đặt | Âm lượng, tốc độ chữ, toàn màn hình, giảm rung | Không lưu lựa chọn |

## 8.3. Bố cục trận đấu
- Trên trái: tên đơn vị đang đánh. Trên giữa: Linh Khí. Trên phải: x2, Tự động, i, Bỏ chạy. Âm thanh gom vào nút cài đặt.
- Sân ở giữa, chiếm ít nhất 60% chiều cao.
- Dưới trái: hàng chân dung TU. Dưới phải: chân dung lớn và nút chiêu.
- Thanh máu nằm dưới chân, không chồng lên đơn vị khác. Tên chỉ hiện khi rê hoặc đang chọn.

---

# 9. Mỹ thuật và quy trình asset

## 9.1. Quyết định đã chốt
- Map đi lại: **pixel**. Trận đấu: **anime HD**. Không trộn trong cùng cảnh.

Hiện map còn dùng nhiều công trình vẽ mịn. Phải thay dần bằng pixel, bắt đầu từ Làng Trúc.

## 9.2. Chuẩn map pixel
| Mục | Chuẩn |
|---|---|
| Tile | 32×32 px |
| Góc nhìn | trên xuống 3/4 |
| Nhân vật | cao 55-60 px, tỉ lệ khớp Kiếm Khách |
| Nhà | rộng 150-200 px, cửa cao hơn nhân vật |
| Sáng | từ trên trái |
| Bóng | elip mềm, độ đục khoảng 30% |
| Trong suốt | alpha chỉ 0 hoặc 255 |
| Phóng to | nearest-neighbor, bội số nguyên |

## 9.3. Chuẩn trận HD
| Mục | Chuẩn |
|---|---|
| Nhân vật | cao khoảng 120 px trên màn 720p; boss 170-260 px |
| Tỉ lệ | thống nhất giữa 5 nhân vật và NPC trong trận |
| Hướng | ta nhìn trái, quái nhìn phải |
| Nền | nhạt, ít tương phản hơn đơn vị |
| Viền | mềm, không viền hồng |

## 9.4. Lớp của một sàn đấu
| Lớp | Nội dung | Parallax | Cử động |
|---|---|---|---|
| 1 | Trời | 0 | không |
| 2 | Mây | 0,05 | trôi chậm |
| 3 | Núi xa | 0,1 | không |
| 4 | Rừng, công trình | 0,3 | lay nhẹ |
| 5 | Mặt đất có phối cảnh | 1,0 | không |
| 6 | Cỏ, đá gần | 1,0 | cỏ lay |
| 7 | Tiền cảnh ở hai góc | 1,15 | lay, lá rơi |

Mặt đất phải là một **hình vẽ có phối cảnh**, không phải các dải màu phẳng. Tiền cảnh chỉ ở mép, không che quái.

## 9.5. Danh mục asset cho Trúc Lâm
| Nhóm | Số lượng | Ghi chú |
|---|---|---|
| Tileset (cỏ, đường, nước, bờ, chuyển tiếp) | 1 bộ | làm đầu tiên |
| Nhà | 4 kiểu | đã thử 2 |
| Đạo cụ làng | 12 (giếng, sạp, rào, đèn, chum, xe...) | đã thử giếng, sạp |
| Cây cỏ đá | 15 | theo cụm |
| NPC | 8, đi 4 hướng | đã thử 2 hướng nam |
| Quái map | 20, có sẵn bộ pixel | kiểm tra tỉ lệ |
| Nhân vật đi và chạy | 5, 4 hướng | chạy có thể làm sau |
| Quái trận HD | 20 | ưu tiên nhóm gặp nhiều |
| Lớp sàn đấu | 7 | |

## 9.6. Quy trình một asset (nb3)
1. Đọc `SKILL.md` của đúng skill (prop-craft, character-craft).
2. Đưa ảnh tham chiếu đã duyệt.
3. Tạo trên nền #FF00FF.
4. Tách nền, chỉnh cỡ, chạy script kiểm tra.
5. Ghép vào ảnh xem trước cạnh nhân vật.
6. **Bạn duyệt bằng mắt.**
7. Mới đưa vào `public/assets`, không ghi đè.

## 9.7. Chi phí
Theo tác giả repo, mỗi ảnh khoảng 0,025 USD; giá thực tế kiểm tra trên tài khoản của bạn. Một NPC đi 4 hướng cần khoảng 4 ảnh. Trúc Lâm ước 60-120 ảnh nếu tính cả vẽ lại, tức khoảng 1,5-3 USD theo giá trên. Cả 6 vùng gấp khoảng 5-6 lần.

## 9.8. Đặt tên
`vùng_loại_tên_hướng_trạngthái.png`, ví dụ `tl_npc_thontruong_s_walk.png`. Chữ thường, không dấu, không khoảng trắng.

## 9.9. Bảng tổng hợp Toàn Bộ Đồ Họa Cần Làm

### A. Đồ họa Map Pixel (`public/assets/maps/` & `pixel_lang_truc/`)

| Nhóm Asset | Chi tiết cần làm (Ưu tiên Trúc Lâm trước, rồi nhân sang 5 vùng kia) | Quy cách | Trạng thái |
| --- | --- | --- | --- |
| **1. Tileset mặt đất (6 bộ)** | Cỏ, đường đất/đá, nước, **bo viền bờ suối/hồ tự nhiên**, chuyển tiếp cỏ–đất, cầu gỗ khớp bờ | `32×32`/tile, nền `#FF00FF` | Cần vẽ lại đồng bộ |
| **2. Kiến trúc & Nhà (4–6 mẫu/vùng)** | Trúc Lâm: 4 kiểu nhà trúc/tranh, đình nghỉ, chòi câu cá, miếu boss đổ nát. Sơn Môn: cổng, lò rèn, bia, đài. | Rộng `150–200px`, cửa cao `>60px` | Thử 2 nhà, chưa vào game |
| **3. Đạo cụ làng & rừng (12–15 món/vùng)** | Giếng đá, sạp chợ, hàng rào tre, đèn lồng, chum vại, xe đẩy, ruộng rau, gốc cây, đá rêu, nấm, lau sậy, rương kho báu (đóng/mở), bia vỡ | `32×32` đến `110×90px` | Thử giếng, sạp |
| **4. Cây cối & Ranh giới (4–6 cụm/vùng)** | Mảng tre dày (rìa rừng), cây đào, cây thông tuyết, cột đá ma vực, mây tiên giới | Tách gốc/ngọn Y-sorting | Cần làm mới đồng bộ |
| **5. NPC (5–8 người/vùng)** | Trúc Lâm: Trưởng làng, Thợ giấy, Tiểu thương, Ông câu cá, 2 trẻ con, Lính gác, Lữ khách (4 hướng `S, E, N` + lật `W`, dùng `f2` làm đứng) | `64×64`/frame (`55–60px`) | Thử 2 NPC hướng S, chờ duyệt tỉ lệ |
| **6. Sinh vật nhỏ (Môi trường)** | Gà, bướm, cá chép nhảy, chim hạc (2–4 frame nhẹ) | `16×16` – `32×32`/frame | Chưa làm |
| **7. 5 Nhân vật chính (Đi + Chạy)** | Kiếm Khách, Đạo Sĩ, Nữ Hiệp, Pháp Sư, Ảnh Vệ (4 hướng đi; chạy làm sau) | `64×64`/frame | Đã có bản cũ; cần đồng bộ dần |
| **8. Quái tuần tra trên Map** | Trúc Lâm đã có đủ `20/20` (`quai_v2/truc_lam/`). 4 vùng sau ưu tiên 6–8 loài hay gặp/vùng trước. | `64×64` (boss `128×128`) | Trúc Lâm xong; 4 vùng sau chờ |

### B. Đồ họa Trận Đấu Anime HD (`public/assets/battle/`)

| Nhóm Asset | Chi tiết cần làm | Quy cách | Trạng thái |
| --- | --- | --- | --- |
| **1. Sàn đấu tách 7 Layer (6 vùng)** | Mỗi vùng tách riêng: `(1) Trời`, `(2) Mây trôi`, `(3) Núi xa`, `(4) Rừng/công trình giữa`, `(5) Mặt đất phối cảnh`, `(6) Cỏ/đá gần`, `(7) Tiền cảnh 2 góc` | `1280×720` (layer rời có alpha) | Chưa tách 7 lớp |
| **2. 5 Nhân vật chính + Ngoại hình đồ** | Chân dung HD + sprite trận HD; mẫu thử đổi **Vũ khí & Áo** (ít nhất 2 áo + 2 vũ khí/tướng ở bản 1.0) | Cao `~120px` (xuất 2× `240px`) | Đã có bản gốc 5 tướng |
| **3. Quái vật & Boss HD** | Đảm bảo **100% quái gặp trên map có đúng bản HD trong trận** (ưu tiên 8–10 loài gặp nhiều ở Trúc Lâm + 5 Boss vùng trước) | Thường `~120px`, Boss `170–260px` | Có 12 quái + 5 Boss cũ |

### C. Đồ họa UI, Biểu tượng & CG Cutscene (`public/assets/ui/` & `cg/`)

| Nhóm Asset | Chi tiết cần làm | Quy cách | Trạng thái |
| --- | --- | --- | --- |
| **1. CG Intro & Ending (4–6 tấm)** | CG 1 (Phòng học/Sách phát sáng), CG 2 (Vô Tự xóa chữ 5 vùng), CG 3 (Sổ Trời phục hồi), CG 4 (Chân dung Huyền Chân/Boss) | `1280×720` Anime HD | Chưa làm |
| **2. Bộ Icon Vật phẩm (30–40 icon)** | 5 bộ vũ khí, 6 bộ áo, mũ/quần/giày/nhẫn/ngọc bội/cánh, 4 thuốc, nguyên liệu vùng, 6 vật phẩm cốt truyện | `64×64` hoặc `128×128` sắc nét | Mới có 10 icon dùng chung |
| **3. Khung UI & Silhouette** | 8 icon mờ cho 8 ô trang bị trống, khung hội thoại, khung thẻ nhiệm vụ, banner tên vùng, 5 icon hệ nguyên tố, nút bấm 4 trạng thái | Vector/PNG sắc nét | Đã có khung cơ bản |

---

# 10. Hoạt ảnh và cảm giác đánh

| Động tác | Thời lượng | Chi tiết |
|---|---|---|
| Đứng thở | vòng 1,2-1,8 s | nhún 2-3px, lệch pha nhau |
| Lấy đà | 120 ms | lùi 10px, hơi cúi |
| Lao tới | 180 ms | easeOut, để bóng mờ |
| Chém | 100 ms | hiệu ứng tại điểm chạm |
| Khựng khi trúng | 50-80 ms | chí mạng 110 ms |
| Chớp trắng | 80 ms | 1 lần |
| Giật lùi | 140 ms | 12px |
| Rung màn | 100 ms | nhẹ; tắt được |
| Số sát thương | 700 ms | nảy rồi rơi, chí mạng to hơn |
| Thu về | 220 ms | easeInOut |
| Ngã | 500 ms | nghiêng, mờ, tan |

- Một đòn thường tổng dưới 0,9 giây. Chiêu 3 tối đa 2,5 giây, cho bỏ qua.
- Đòn đánh xa đứng tại chỗ, phóng vật thể.
- Đi 4 hướng: 6-8 khung, 8-10 khung/giây. Chạy: tốc độ 1,7 lần, giữ Shift.
- Học nhịp từ game cùng loại, không sao chép hoạt ảnh. Nếu bạn có GIF mẫu thì gửi kèm.

---

# 11. Âm thanh

| Loại | Cần có |
|---|---|
| Nhạc | trang chủ, 6 vùng, trận thường, boss, thắng |
| Bước chân | cỏ, đá, gỗ, tuyết |
| Trận | chém, trúng, chí mạng, phòng thủ, 5 hệ, khiên vỡ |
| Học | đúng, sai, chuỗi đúng, phát âm từ |
| Giao diện | rê, bấm, mở túi, nhận đồ, lên cấp |

- Nhạc chuyển mượt 0,5 giây; khi phát âm từ thì hạ nhạc.
- Chỉ phát sau thao tác đầu tiên của người chơi (quy định của trình duyệt).
- Chỉ dùng âm thanh có giấy phép rõ; ghi nguồn vào `CREDITS.md`.

---

# 12. Kỹ thuật

## 12.1. Giữ kiến trúc đang có
Phaser cho map và sân đấu; HTML/CSS cho chữ và cửa sổ; luật đánh tách riêng ở `battleRules.js` và `balance.js`; dữ liệu nội dung để trong file dữ liệu. Chỉ tách file khi đang phải sửa chính chỗ đó.

## 12.2. Lưu game
Giữ các khóa cũ: `kktv_rpg_v1`, `kktv_quests_v1`, `kktv_academy_v1`, `kktv_daily_v1`, `kktv_settings_v1`, `kktv_skills_v1`, `kktv_equip_v1`, `kktv_best_*`.

- Thêm `saveVersion`; dữ liệu hỏng thì báo và giữ bản sao, không tự xóa.
- Tự lưu sau trận, sau nhiệm vụ, khi đổi vùng.
- Có nút xuất và nhập file lưu [NÊN].

## 12.3. Ngân sách hiệu năng (mục tiêu)
| Mục | Giới hạn |
|---|---|
| Khung hình | 60, không dưới 45 |
| Hạt đang hoạt động | dưới 150 |
| Ảnh đơn | không quá 2048×2048 |
| Tải lần đầu | dưới 15 MB |
| Đổi vùng | dưới 3 giây |

- Chỉ nạp ảnh vùng đang chơi.
- Dùng tilemap, không tạo mỗi ô một ảnh rời.
- Hủy sự kiện và timer khi rời scene.
- Tái sử dụng số sát thương và hạt.
- Cập nhật quái ngoài màn hình thưa hơn.

## 12.4. Quy trình sửa lỗi
1. Ghi cách tái hiện.
2. Tìm nguyên nhân, ghi ra.
3. Sửa một chỗ.
4. Thử lại đúng cách tái hiện.
5. Ghi vào `BUGS.md`. Sau 3 lần không được thì dừng và hỏi.

## 12.5. Quản lý phiên bản [BẮT BUỘC]
Dùng Git thay cho các thư mục `backup_before_...`. Commit sau mỗi cột mốc đã duyệt, để quay lại được. Không đưa `node_modules` và `tools/` vào bản phát hành.

## 12.6. Phát hành
`npm.cmd run build` → thử bản `dist` bằng máy chủ tĩnh → đưa lên GitHub Pages hoặc itch.io → thử lại trên trình duyệt khác. Kiểm tra giấy phép mọi asset và thư viện trước khi công khai.

---

# 13. Kiểm thử

## 13.1. Bảng kiểm mỗi vùng (đánh dấu khi tự tay thử)
| Kiểm tra | TL | TK | TS | MV | TG |
|---|---|---|---|---|---|
| Vào vùng, không màn đen | | | | | |
| Đi hết đường chính | | | | | |
| Không kẹt vào vật | | | | | |
| Chạm quái vào trận | | | | | |
| Đánh, trả lời, quái phản công | | | | | |
| Dùng đủ 3 chiêu | | | | | |
| Thắng và về đúng chỗ | | | | | |
| Thua và về điểm an toàn | | | | | |
| Bỏ chạy | | | | | |
| Boss dựng và vỡ khiên | | | | | |
| Đổi vùng 10 lần không chậm dần | | | | | |

## 13.2. Kiểm tra chung
- Chơi mới, tải lại giữa nhiệm vụ, dữ liệu cũ vẫn đọc được.
- Bấm liên tục một nút trong lúc hoạt ảnh.
- Đổi tab rồi quay lại khi đang đếm giờ.
- Thu nhỏ cửa sổ.
- Vượt Ải, Phục Thù, Vô Tận, Solo, Boss Mẫu, Thủ Thành, Ghép Cặp.

## 13.3. Cho người khác chơi thử
Nhờ 3 người, không giải thích gì, ngồi xem. Ghi: chỗ dừng lại, chỗ hỏi, chỗ cười, chỗ chán. Sau đó hỏi: "Game bảo bạn làm gì?" và "Bạn nhớ được từ nào?".

---

# 14. Lộ trình theo cột mốc

Làm đúng thứ tự. Mỗi lần giao **một** cột mốc. Câu lệnh chung đặt trước mọi cột mốc:

```
Đọc KE_HOACH_HOAN_THIEN.md, chỉ làm cột mốc được giao. Giữ chức năng
và dữ liệu cũ. Commit trước khi sửa. Không tự làm cột mốc khác.
Không tạo ảnh tốn phí khi chưa báo giá. Xong thì build, ghi ngắn vào
PROGRESS.md, liệt kê cách tôi tự kiểm tra, rồi dừng.
```

## M0. Chốt nền và lỗi chặn đường

**Việc làm**
- [ ] Đưa dự án vào Git
- [ ] Tái hiện lỗi vùng sau không đánh được, tìm nguyên nhân
- [ ] Sửa và thử cả 6 vùng
- [ ] Lập BUGS.md

**Đạt khi**
- [ ] 6 vùng đều hoàn tất được một trận
- [ ] Không lỗi đỏ trong console

**Câu lệnh**
```
Làm M0. Ghi nguyên nhân gốc của lỗi không đánh được ở vùng sau.
```

## M1. Hết lag, có chạy nhanh

**Việc làm**
- [ ] Đo FPS từng vùng
- [ ] Chỉ nạp ảnh vùng hiện tại
- [ ] Dọn sự kiện và timer lặp
- [ ] Shift và nút chạy

**Đạt khi**
- [ ] Không dưới 45 FPS trên máy bạn
- [ ] Đổi vùng 10 lần không chậm dần

**Câu lệnh**
```
Làm M1. Báo FPS trước và sau.
```

## M2. Chuẩn phong cách

**Việc làm**
- [ ] Viết PHONG_CACH.md theo Chương 9
- [ ] Duyệt 1 ảnh ghép map, 1 ảnh ghép trận
- [ ] Quyết định tỉ lệ NPC

**Đạt khi**
- [ ] Bạn duyệt 2 ảnh mẫu

**Câu lệnh**
```
Làm M2. Chỉ tài liệu và ảnh ghép mẫu, chưa đưa vào game.
```

## M3. Làng Trúc sống

**Việc làm**
- [ ] Tileset và đường
- [ ] 4 nhà, 12 đạo cụ
- [ ] 8 NPC có thoại
- [ ] Va chạm, đi sau vật

**Đạt khi**
- [ ] Không còn mảng cỏ trống lớn
- [ ] Không có vật HD lẫn pixel
- [ ] Nói chuyện được với đủ 8 NPC

**Câu lệnh**
```
Làm M3. Bắt đầu từ góc thử nb3 đã có; mỗi đợt ảnh báo giá trước.
```

## M4. Đường rừng, suối, miếu

**Việc làm**
- [ ] Dựng 4 khu còn lại
- [ ] Rương, ngách ẩn
- [ ] Nhóm quái theo khu
- [ ] Minimap đúng tỉ lệ

**Đạt khi**
- [ ] Đi từ làng đến boss không cần chỉ
- [ ] Có ít nhất 1 ngách ẩn

**Câu lệnh**
```
Làm M4 theo mục 4.3.
```

## M5. Cốt truyện Trúc Lâm

**Việc làm**
- [ ] Intro mở đầu 5 cảnh theo mục 3.5, cảnh gặp boss theo mục 3.6
- [ ] 3 nhiệm vụ chính, 2 phụ
- [ ] Mũi tên chỉ đường
- [ ] Hội thoại boss và kết chương

**Đạt khi**
- [ ] Lưu giữa chừng rồi tải lại đúng bước

**Câu lệnh**
```
Làm M5 theo Chương 3 và nhiệm vụ mục 4.3.
```

## M5b. Khám phá dần (làm sau M0, M1 và M5)

**Việc làm**
- [ ] Theo Chương 16
- [ ] Phím mở hết vùng chỉ dùng khi thử, tắt ở bản phát hành

**Đạt khi**
- [ ] Người chơi mới thấy vùng khóa và biết cách mở
- [ ] Người chơi cũ không mất thứ đã mở
- [ ] Intro bỏ qua được và xem lại được

**Câu lệnh**
```
Làm M5b theo Chương 16. Không đổi luật đánh. Dùng hình đang có,
chưa tạo ảnh mới. Làm thử intro Trúc Lâm trước, build rồi dừng.
```

## M6. Trận đấu đẹp

**Việc làm**
- [ ] 7 lớp sàn Trúc
- [ ] Hoạt ảnh theo Chương 10
- [ ] Dọn HUD
- [ ] Quái HD đúng với quái map

**Đạt khi**
- [ ] Không đơn vị nào đè nhau
- [ ] Đòn thường dưới 0,9 giây
- [ ] Thấy rõ ai đánh ai

**Câu lệnh**
```
Làm M6. Trước hết làm mẫu 1 nhân vật và 1 quái cho tôi duyệt.
```

## M7. Cân bằng và học

**Việc làm**
- [ ] Áp dụng Chương 5
- [ ] Lịch ôn mục 6.3
- [ ] Rà từ vựng Trúc Lâm
- [ ] Nhịp boss 2 pha

**Đạt khi**
- [ ] Trận thường 1-3 phút
- [ ] Từ sai quay lại sớm hơn

**Câu lệnh**
```
Làm M7. Đưa bảng số trước khi sửa.
```

## M8. Âm thanh và chơi thử người thật

**Việc làm**
- [ ] Nhạc, hiệu ứng
- [ ] 3 người chơi thử
- [ ] Sửa 10 điểm vướng nhất

**Đạt khi**
- [ ] Đạt 5 tiêu chí ở Chương 2

**Câu lệnh**
```
Làm M8 theo danh sách phản hồi tôi gửi.
```

## M9. Tàng Kinh Các

**Việc làm**
- [ ] Theo mục 4.4, dùng đúng quy trình M3-M7

**Đạt khi**
- [ ] Đạt bảng kiểm 13.1

**Câu lệnh**
```
Làm M9, tái sử dụng hệ thống của Trúc Lâm.
```

## M10. Tuyết Sơn

**Việc làm**
- [ ] Theo mục 4.5

**Đạt khi**
- [ ] Đạt bảng kiểm 13.1

**Câu lệnh**
```
Làm M10.
```

## M11. Ma Vực

**Việc làm**
- [ ] Theo mục 4.6

**Đạt khi**
- [ ] Đạt bảng kiểm 13.1

**Câu lệnh**
```
Làm M11.
```

## M12. Thiên Giới và kết thúc

**Việc làm**
- [ ] Theo mục 4.7
- [ ] Cảnh kết
- [ ] Vô Tận+

**Đạt khi**
- [ ] Chơi được từ đầu đến kết

**Câu lệnh**
```
Làm M12.
```

## M13. Phát hành 1.0

**Việc làm**
- [ ] Trang bị đổi hình
- [ ] Cài đặt, xuất nhập lưu
- [ ] CREDITS.md
- [ ] Đưa lên web

**Đạt khi**
- [ ] Đạt mục 1.5

**Câu lệnh**
```
Làm M13. Chỉ sửa lỗi và hoàn thiện, không thêm tính năng.
```


---

# 15. Rủi ro và quyết định

## 15.1. Rủi ro
| Rủi ro | Dấu hiệu | Cách xử lý |
|---|---|---|
| Hết hạn mức AI | tự test, subagent nhiều | tự chơi thử, giao việc nhỏ |
| Hình lệch phong cách | NPC khác tỉ lệ | dừng, sửa mẫu trước khi vẽ tiếp |
| AI báo xong nhưng lỗi | chỉ có "build 0 lỗi" | dùng bảng kiểm 13.1 |
| Hỏng dữ liệu cũ | đổi khóa lưu | saveVersion, sao lưu |
| Phạm vi phình | thêm ý tưởng giữa chừng | ghi vào IDEAS.md, làm sau 1.0 |
| Giấy phép | không rõ nguồn hình, nhạc | ghi CREDITS.md |
| Vẽ quá nhiều | 100 quái × 2 bản | làm theo vùng, ưu tiên quái hay gặp |

Nếu nguồn lực hạn chế, phát hành **bản 0.5 chỉ gồm Sơn Môn và Trúc Lâm**. Một vùng tốt hơn sáu vùng tạm.

## 15.2. Bạn cần quyết định
| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| D1 | Mở dần đồng đội hay đủ 5 từ đầu? | Mở dần cho người chơi mới |
| D2 | Tỉ lệ NPC | Khớp Kiếm Khách |
| D3 | Tự vẽ bằng nb3 hay bộ asset làm sẵn? | Thử nb3 ở Làng Trúc; không đồng bộ được thì mua bộ |
| D4 | Có hỗ trợ điện thoại? | Sau 1.0 |
| D5 | Ngân sách ảnh | Đặt trần cho mỗi vùng |

---

# 16. Khám phá dần

Nguyên tắc: không cho thấy hết, cũng không giấu sạch. Hé ra đủ để tò mò và **biết phải làm gì để mở**.

| Chỗ | Trước khi mở | Khi mở |
|---|---|---|
| Bản đồ M | mây phủ, bóng mờ, tên "???", ghi điều kiện | mây tan, hiện tên |
| Vào vùng lần đầu | | intro 5-8 giây |
| Cây kỹ năng | thấy cả sơ đồ và điều kiện mở; chiêu cuối chỉ có một câu truyền thuyết | sáng lên, hiện đủ số liệu |
| Nút chức năng | ẩn với người chơi mới | hiện theo nhiệm vụ, có chỉ dẫn ngắn |
| Sổ Quái | bóng đen, "???" | hiện khi đã gặp |

Vùng đã mở thì bản đồ chỉ hiện địa hình và tên; không đánh dấu rương hay ngách ẩn, để người chơi tự tìm.

**Intro vùng:** dùng ảnh tĩnh phóng và lia chậm, 2 câu chữ, nhạc vùng, nút Bỏ qua. Chỉ tự chiếu một lần, xem lại được trong Sổ. Video để sau, vì nặng và khó sửa.

| Vùng | Hé lộ khi còn khóa | Câu intro |
|---|---|---|
| Trúc Lâm | tre ngả trong sương | Ngôi làng này đã quên tên của chính mình. |
| Tàng Kinh Các | một cửa sổ còn sáng đèn | Vạn quyển kinh, mỗi đêm trắng thêm một kệ. |
| Tuyết Sơn | đỉnh núi trắng sau mây | Ở đây, lời nói ra liền hóa băng. |
| Ma Vực | ánh lửa đỏ cuối chân trời | Mỗi câu nói đều bị bẻ ngược nghĩa. |
| Thiên Giới | một bóng rồng giữa mây | Cuốn Sổ Trời chỉ còn một trang. |

---

# Phụ lục A. Mẫu báo lỗi
```
Ở đâu:
Làm gì:
Mong đợi:
Thực tế:
Ảnh kèm:
Chỉ tìm nguyên nhân và sửa lỗi này. Không đổi gì khác.
```

# Phụ lục B. Mẫu yêu cầu asset
```
Loại và tên:
Vùng:
Kích thước trong game:
Góc nhìn, hướng:
Ảnh tham chiếu đã duyệt:
Số ảnh tối đa:
Báo giá trước, tạo xong ghép cạnh nhân vật cho tôi duyệt.
```

# Phụ lục C. Việc làm ngay
1. Chép file này vào thư mục dự án.
2. Giao M0.
3. Tự chơi thử, điền bảng 13.1.
4. Đạt rồi mới giao M1.

# Phụ lục D. Ghi nhớ từ các lần chơi thử

**Đã chốt**
- Map đi lại pixel, trận đấu anime HD.
- Đội 4, lượt theo TU, Linh Khí kiếm bằng trả lời đúng.
- Bỏ đỡ đòn dưới 2 giây.
- Bỏ sảnh cũ, đưa đủ chức năng vào map Sơn Môn trước khi bỏ.
- Vẽ nền từ vật thể rời, tileset, từng lớp; không vẽ một tấm liền.
- Hoạt ảnh học nhịp từ game đánh theo lượt, không sao chép.

**Đã bị chê, đừng lặp lại**
- Nhuộm màu nhân vật để giả đổi trang phục.
- Map trống, thiếu nhà và NPC; công trình xếp lộn xộn.
- Nước và cầu trông như nhựa; sàn đấu phẳng.
- AI tự bấm thử dài, tốn hạn mức.

**Công cụ** (xem `SKILL.md` trong thư mục `tools/`)
- `nb3-pixel-craft-main`: prop-craft cho nhà và đạo cụ, character-craft cho NPC. Đã thử góc Làng Trúc trong `pixel_lang_truc/`; NPC còn lùn hơn Kiếm Khách về tỉ lệ. Phần dựng cảnh theo isometric, cần kiểm tra có hợp map nhìn từ trên không.
- `pixelfx`: hiệu ứng chiêu, chỉ dùng trong trận nếu hợp tranh HD.
- `taste-skill`: bố cục giao diện. `systematic-debugging`: sửa lỗi.

