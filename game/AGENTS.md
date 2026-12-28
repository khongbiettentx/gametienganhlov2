# Kiếm Khách Từ Vựng (Phaser 3 + Vite)

Game học từ vựng tiếng Anh cho người Việt. Trả lời bằng tiếng Việt.
Trọng tâm là học từ vựng; tính năng nhập vai và nghe hiểu chỉ hỗ trợ việc đó.

Tổng quan cấu trúc và tính năng cũ: @TOM_TAT_DU_AN.txt

## Mới thêm (ưu tiên hơn file tóm tắt nếu khác nhau)
- `src/progress.js`: kinh nghiệm, cấp độ, linh thạch, trang bị Kiếm/Giáp/Ngọc bội (localStorage `kktv_rpg_v1`).
- `src/extras.js`: bảng Trang bị ở sảnh, nút nghe lại (phím R), câu ví dụ `SENTENCES` cho 20 từ có sẵn.
- `src/game.js`: khoảng 25% câu hỏi là câu nghe (15 giây); cộng chỉ số trang bị vào máu, công, chí mạng.
- Deploy GitHub Pages: `.github/workflows/deploy.yml`, `base: './'`. Đường dẫn ảnh/VFX phải là tương đối (`images/...`, không có `/` ở đầu).

- Phục Thù: `game.start('revenge')`, đúng 3 lần liên tiếp thì từ rời danh sách.
- `src/library.js`: Tàng Kinh Các (tìm, lọc, nghe, thêm/sửa/xoá từ tự nhập).

- `src/modes.js`: Thủ Thành (gõ từ) và Ghép Cặp. Vô Tận là `game.start('endless')`.
- Thêm 60 từ trong `src/vocab.js` (chưa có IPA).

- `src/sakura.js`: chủ đề hoa anh đào ở trận đấu và sảnh; sắc trời đổi theo ải.

- `src/scenery.js`: cảnh theo ải (hoa anh đào, độc cốc, ma giáo mưa sấm).

## Chưa làm
Mở rộng lên khoảng 200 từ theo chủ đề.

## Trạng thái
Build thành công. Tính năng mới chưa được chơi thử trên trình duyệt.

## Lệnh
`npm run dev` (http://localhost:8000), `npm run build`


## Bản mở rộng Học Viện Cổ Ngữ (2026-12)
- Sảnh Sơn Môn có thêm điểm tương tác `Học Viện Cổ Ngữ`.
- Bốn công khóa hằng ngày: Listening (nghe câu và chọn nghĩa), Speaking (đọc câu, dùng Web Speech Recognition nếu trình duyệt hỗ trợ), Reading (đọc đoạn ngắn và trả lời), Writing (tự viết câu).
- Mỗi công khóa hoàn thành thưởng 20 linh thạch; trạng thái theo ngày lưu tại localStorage `kktv_daily_v1`.
- Speaking dùng Web Speech API của trình duyệt; cần quyền microphone và Chrome/Edge tương thích. Trình duyệt không hỗ trợ vẫn có chế độ tự luyện và xác nhận.
- Các bài tập hiện tại là bản mẫu nền tảng; cần mở rộng ngân hàng câu hỏi, chấm phát âm/viết chuyên sâu và đồng bộ tiến trình với hệ thống chương truyện ở các giai đoạn tiếp theo.
