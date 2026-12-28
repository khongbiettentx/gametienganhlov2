# YÊU CẦU PHÁT TRIỂN GAME

## Kiếm Khách Chuyển Sinh -- Bí Mật Cổ Ngữ

**Tài liệu yêu cầu dành cho Antigravity**\
**Nền tảng hiện tại:** JavaScript, Phaser 3, Vite\
**Định hướng:** Game nhập vai hành động/tu luyện kết hợp học tiếng Anh\
**Phong cách hình ảnh:** Pixel Art HD, Fantasy Anime, Wuxia, Isekai

------------------------------------------------------------------------

## 1. Mục tiêu dự án

Phát triển dự án game hiện có thành một game nhập vai tu tiên có thế
giới rộng hơn, cốt truyện rõ ràng, nhiều khu vực khám phá, nhân vật, kỹ
năng, quái vật, boss và nhiệm vụ.

Điểm đặc biệt của trò chơi là **tiếng Anh được gọi là "Cổ Ngữ"**. Người
chơi phải học và sử dụng tiếng Anh để lĩnh hội công pháp, giải phong ấn,
giao tiếp với nhân vật, vượt thử thách và tăng sức mạnh.

Game cần vừa có yếu tố giải trí, khám phá, chiến đấu, vừa giúp người
chơi luyện đủ bốn kỹ năng tiếng Anh: Listening, Speaking, Reading và
Writing.

## 2. Nguyên tắc làm việc bắt buộc

1.  Trước khi sửa code, hãy đọc và phân tích toàn bộ cấu trúc dự án hiện
    tại.
2.  Giữ lại các hệ thống đang hoạt động tốt; không tự ý viết lại toàn bộ
    game hoặc đổi công nghệ.
3.  Ưu tiên mở rộng từ code hiện có, tái sử dụng nhân vật, chiến đấu, dữ
    liệu, hiệu ứng và giao diện đang có.
4.  Không xóa tính năng cũ nếu chưa xác định rõ chức năng và chưa có
    phương án thay thế.
5.  Chia công việc thành từng giai đoạn nhỏ. Sau mỗi giai đoạn phải chạy
    thử và sửa lỗi trước khi chuyển sang giai đoạn tiếp theo.
6.  Không tạo hình ảnh giả bằng các khối màu đơn giản nếu có thể sử dụng
    asset Pixel Art phù hợp.
7.  Không dùng một ảnh concept tổng hợp làm spritesheet trực tiếp. Mỗi
    nhân vật, bản đồ, hiệu ứng và giao diện phải được tách thành asset
    phù hợp.
8.  Nếu chưa có asset cần thiết, hãy tạo placeholder có cấu trúc rõ ràng
    và ghi chú chính xác asset nào cần bổ sung.
9.  Không tự nhận một tính năng đã hoàn thành nếu tính năng đó chưa chạy
    được trong game.
10. Sau mỗi giai đoạn, ghi lại file đã thêm/sửa, chức năng đã hoàn
    thành, lỗi còn tồn tại và cách kiểm tra.

## 3. Cốt truyện và thế giới game

### 3.1. Bối cảnh

Nhân vật chính vốn là một người sống ở thế giới hiện đại. Trong một biến
cố bất ngờ, nhân vật được chuyển sinh đến một thế giới tu luyện kỳ ảo.

Tại thế giới này, sức mạnh không chỉ đến từ linh lực mà còn phụ thuộc
vào khả năng lĩnh hội một loại ngôn ngữ cổ xưa được gọi là **Cổ Ngữ**.
Cổ Ngữ chính là tiếng Anh trong thế giới thực.

Người tu luyện muốn học công pháp, đọc bí kíp, giải trận pháp, giao tiếp
với một số thế lực và mở phong ấn cổ đại đều phải hiểu Cổ Ngữ.

Nhân vật chính phát hiện mình có khả năng đặc biệt: có thể học Cổ Ngữ
nhanh hơn người bình thường. Từ đó, người chơi bắt đầu hành trình tu
luyện, khám phá bí mật về nguồn gốc Cổ Ngữ và lý do bản thân được chuyển
sinh.

### 3.2. Cách đưa việc học tiếng Anh vào gameplay

-   Từ vựng mới có thể được dùng để mở khóa kỹ năng, vật phẩm hoặc khu
    vực.
-   Câu hỏi Reading có thể xuất hiện khi đọc bia đá, bí kíp và tài liệu
    cổ.
-   Listening có thể xuất hiện trong lời tiên tri, mật lệnh hoặc thử
    thách nghe.
-   Speaking có thể dùng trong hội thoại với NPC hoặc nhiệm vụ giao
    tiếp.
-   Writing có thể dùng để hoàn thành câu, viết từ khóa hoặc giải trận
    pháp.
-   Trả lời đúng giúp nhận kinh nghiệm, linh thạch, điểm Cổ Ngữ hoặc vật
    phẩm.
-   Trả lời sai cần có giải thích ngắn để người chơi hiểu lỗi, không chỉ
    thông báo đúng/sai.

## 4. Bản đồ và khu vực khám phá

Xây dựng thế giới theo dạng bản đồ nhiều khu vực có lối đi, điểm dịch
chuyển, NPC, quái vật, rương vật phẩm và nhiệm vụ. Khu vực mới chỉ mở
khi người chơi đạt điều kiện phù hợp.

Các khu vực đề xuất:

  -----------------------------------------------------------------------
  Khu vực                 Đặc điểm                Nội dung chính
  ----------------------- ----------------------- -----------------------
  Sơn Môn                 Cổng vào tông môn, sân  Hướng dẫn điều khiển,
                          luyện tập               nhiệm vụ đầu tiên, NPC
                                                  sư phụ

  Trúc Lâm                Rừng trúc xanh, đường   Quái cấp thấp, nhiệm vụ
                          mòn và suối             thu thập, từ vựng cơ
                                                  bản

  Tàng Kinh Các           Thư viện cổ chứa bí kíp Reading, học từ vựng,
                                                  giải câu đố Cổ Ngữ

  Tuyết Sơn               Núi tuyết, hang băng và Quái hệ băng, thử thách
                          vực sâu                 Listening

  Ma Vực                  Vùng đất tối, kiến trúc Boss mạnh, nhiệm vụ cốt
                          đổ nát                  truyện, thử thách tổng
                                                  hợp

  Thiên Giới              Đảo nổi, cung điện và   Nội dung cuối game, bí
                          di tích cổ              mật Cổ Ngữ và boss cuối
  -----------------------------------------------------------------------

Yêu cầu bản đồ: - Có thể di chuyển nhân vật trong bản đồ. - Có vật cản
và giới hạn bản đồ hợp lý. - Có NPC và điểm tương tác. - Có cổng hoặc
điểm dịch chuyển giữa các khu vực. - Có khu vực khóa và điều kiện mở
khóa. - Có minimap hoặc bản đồ tổng quan nếu phù hợp với cấu trúc
game. - Có dấu hiệu trực quan để người chơi nhận biết nhiệm vụ, NPC và
vật phẩm. - Thiết kế đường đi rõ ràng, tránh để nhân vật bị kẹt hoặc đi
xuyên vật thể.

## 5. Nhân vật và tạo hình

### 5.1. Nhân vật có thể lựa chọn hoặc mở khóa

-   **Kiếm Khách:** chiến đấu cận chiến, tốc độ cân bằng, sử dụng kiếm
    và kiếm khí.
-   **Đạo Sĩ:** sử dụng bùa chú, pháp thuật và kỹ năng khống chế.
-   **Nữ Hiệp:** nhanh nhẹn, né tránh tốt, combo liên tục.
-   **Pháp Sư Cổ Ngữ:** sử dụng sức mạnh từ từ vựng và câu chú Cổ Ngữ.
-   **Ảnh Vệ:** thiên về tốc độ, ám kích và gây sát thương lớn trong
    thời gian ngắn.

Không bắt buộc phải hoàn thành tất cả nhân vật ngay trong giai đoạn đầu.
Ưu tiên giữ và hoàn thiện các nhân vật đã có trong dự án trước, sau đó
mới mở rộng.

### 5.2. Yêu cầu asset nhân vật

Mỗi nhân vật nên có: - Ảnh chân dung dùng trong giao diện. - Sprite nhân
vật trong game, nền trong suốt. - Animation đứng yên (Idle). - Animation
di chuyển (Walk/Run), tối thiểu các hướng cần thiết theo góc nhìn
game. - Animation tấn công thường (Attack). - Animation nhận sát thương
(Hit). - Animation dùng kỹ năng (Skill). - Animation chiến thắng và thất
bại nếu phù hợp.

Các animation phải thống nhất kích thước khung hình, hướng nhìn, tỷ lệ
cơ thể và phong cách. Không ghép các ảnh có kích thước hoặc phong cách
không đồng nhất vào cùng một spritesheet.

## 6. Hệ thống chiến đấu và kỹ năng

Giữ lại cơ chế chiến đấu hiện tại nếu đang hoạt động ổn định, đặc biệt
là cơ chế trả lời câu hỏi tiếng Anh để hỗ trợ đòn đánh, Crit, Parry hoặc
combo.

Mở rộng theo hướng: - Đòn đánh thường. - Kỹ năng chủ động. - Kỹ năng bị
động. - Kỹ năng tối thượng (Ultimate). - Hiệu ứng chí mạng, đỡ đòn, né
tránh và combo. - Thanh máu, năng lượng hoặc linh lực. - Thông tin quái
vật và boss. - Phần thưởng sau trận chiến.

Định hướng bộ kỹ năng cho mỗi nhân vật: - 3 kỹ năng chủ động. - 2 kỹ
năng bị động. - 1 kỹ năng tối thượng.

Đây là mục tiêu mở rộng; cần triển khai phù hợp với kiến trúc code và
cân bằng gameplay hiện tại.

### 6.1. Nguyên tố và hiệu ứng

Có thể phát triển các hệ nguyên tố: - Hỏa: sát thương theo thời gian
hoặc bùng nổ. - Thủy: làm chậm hoặc hỗ trợ. - Lôi: đánh nhanh, choáng
hoặc chí mạng. - Băng: đóng băng, giảm tốc độ. - Phong: tăng tốc, đẩy
lùi. - Độc: gây sát thương theo thời gian.

Có thể bổ sung tương tác giữa nguyên tố, nhưng phải dễ hiểu và không làm
hệ thống chiến đấu quá phức tạp.

### 6.2. Cổ Ngữ trong chiến đấu

-   Câu hỏi từ vựng có thể ảnh hưởng đến sát thương hoặc phần thưởng.
-   Trả lời chính xác và nhanh có thể tăng Crit hoặc combo.
-   Một số kỹ năng chỉ mở khi người chơi đạt cấp độ Cổ Ngữ nhất định.
-   Boss có thể có cơ chế giải câu đố hoặc thử thách tiếng Anh để phá
    giáp.
-   Sau câu trả lời sai, hiển thị đáp án và giải thích ngắn gọn.

Không để câu hỏi xuất hiện quá dày làm gián đoạn toàn bộ trận đấu. Cần
cân bằng giữa chiến đấu và học tập.

## 7. Hệ thống học tiếng Anh -- Học viện Cổ Ngữ

Xây dựng một khu vực hoặc giao diện riêng để người chơi luyện tập bốn kỹ
năng.

### 7.1. Listening -- Nghe

-   Nghe từ vựng hoặc câu tiếng Anh.
-   Chọn đáp án đúng theo nội dung nghe.
-   Có thể phát lại âm thanh trong giới hạn hợp lý.
-   Tăng dần độ khó theo cấp độ.

### 7.2. Speaking -- Nói

-   Ưu tiên thiết kế phần luyện phát âm hoặc nhận diện câu trả lời bằng
    giọng nói nếu môi trường triển khai hỗ trợ.
-   Nếu chưa thể tích hợp nhận diện giọng nói, tạo chế độ luyện nói thay
    thế: nghe mẫu, xem câu, tự đọc và tự đánh dấu hoàn thành.
-   Không giả lập rằng game đã nhận diện và chấm phát âm chính xác nếu
    chưa có công nghệ thực hiện việc đó.

### 7.3. Reading -- Đọc

-   Đọc đoạn văn ngắn, hội thoại, bí kíp hoặc thông báo.
-   Trả lời câu hỏi đọc hiểu.
-   Giải nghĩa từ mới và cụm từ quan trọng.
-   Tăng độ dài và độ khó theo tiến trình.

### 7.4. Writing -- Viết

-   Điền từ còn thiếu.
-   Sắp xếp từ thành câu.
-   Viết lại câu hoặc nhập đáp án ngắn.
-   Có kiểm tra đáp án và giải thích lỗi cơ bản.

### 7.5. Tiến trình học tập

Theo dõi: - Số từ đã học. - Số câu đã trả lời đúng. - Tỷ lệ chính xác. -
Tiến độ từng kỹ năng. - Chuỗi ngày học liên tiếp (streak). - Cấp độ Cổ
Ngữ. - Thành tích và nhiệm vụ đã hoàn thành.

## 8. Nhiệm vụ, phần thưởng và phát triển nhân vật

Thiết kế các loại nhiệm vụ: - Nhiệm vụ cốt truyện. - Nhiệm vụ phụ từ
NPC. - Nhiệm vụ hằng ngày. - Nhiệm vụ luyện Listening, Speaking,
Reading, Writing. - Nhiệm vụ săn quái hoặc đánh boss. - Nhiệm vụ khám
phá bản đồ.

Phần thưởng có thể gồm: - Kinh nghiệm nhân vật. - Linh thạch. - Điểm Cổ
Ngữ. - Trang bị và vật phẩm. - Từ vựng mới. - Kỹ năng hoặc khu vực mới.

Có hệ thống cấp độ nhân vật và tiến trình học tiếng Anh riêng. Phần
thưởng nên khuyến khích việc học đều đặn, không tạo áp lực hoặc phạt quá
nặng khi người chơi bỏ lỡ một ngày.

## 9. NPC, quái vật và boss

NPC cần có: - Tên và vai trò rõ ràng. - Hội thoại phù hợp bối cảnh. -
Nhiệm vụ hoặc chức năng cụ thể. - Dấu hiệu nhận biết khi có nhiệm vụ
mới.

Quái vật cần có: - Tên, hình ảnh và cấp độ. - Máu, sát thương và hành vi
cơ bản. - Animation di chuyển, tấn công và nhận sát thương nếu có thể.

Boss cần có: - Tạo hình nổi bật. - Thanh máu riêng. - Cơ chế chiến đấu
khác quái thường. - Kỹ năng đặc biệt. - Có thể kết hợp câu hỏi Cổ Ngữ để
tạo thử thách. - Phần thưởng sau khi bị đánh bại.

## 10. Phong cách hình ảnh và quản lý asset

Định hướng hình ảnh: - Pixel Art HD. - Fantasy Anime. - Wuxia/Tu tiên. -
Isekai. - Màu sắc và ánh sáng phù hợp từng vùng. - Nhân vật và môi
trường có phong cách thống nhất.

Cấu trúc thư mục asset đề xuất (điều chỉnh theo cấu trúc dự án thực tế):

``` text
public/
  assets/
    maps/
      tilesets/
      backgrounds/
      areas/
    characters/
      portraits/
      spritesheets/
    enemies/
    bosses/
    npc/
    effects/
    skills/
    ui/
      panels/
      buttons/
      icons/
    audio/
      music/
      sfx/
```

Yêu cầu kỹ thuật: - Ưu tiên PNG nền trong suốt cho nhân vật, quái vật,
vật thể và hiệu ứng. - Tileset phải có kích thước ô thống nhất và khai
báo đúng trong Phaser. - Spritesheet phải ghi rõ kích thước frame, số
frame và thứ tự animation. - Không dùng ảnh concept nhiều thành phần làm
một spritesheet duy nhất. - Tối ưu kích thước ảnh và số lượng asset để
game tải ổn định. - Có thể dùng asset tạm trong giai đoạn phát triển,
nhưng phải ghi rõ vị trí cần thay thế.

## 11. Giao diện người chơi

Giao diện cần rõ ràng, dễ đọc và thống nhất phong cách: - Màn hình
chính. - Chọn nhân vật. - HUD trong game. - Thanh máu và linh lực. - Kỹ
năng và thời gian hồi chiêu. - Túi đồ và trang bị nếu phù hợp. - Nhật ký
nhiệm vụ. - Bản đồ. - Hồ sơ nhân vật. - Học viện Cổ Ngữ. - Thống kê tiến
trình học. - Màn hình chiến thắng/thất bại. - Cài đặt âm thanh và điều
khiển.

Không nhồi nhét quá nhiều thông tin trên một màn hình. Các nút cần có
trạng thái rõ ràng và thao tác được.

## 12. Âm thanh và hiệu ứng

Bổ sung nếu phù hợp: - Nhạc nền riêng cho từng khu vực. - Âm thanh tấn
công, kỹ năng, nhận sát thương. - Âm thanh tương tác NPC và nhận
thưởng. - Hiệu ứng khi mở khóa khu vực hoặc học được từ mới. - Hiệu ứng
kỹ năng, ánh sáng, va chạm và chiến thắng.

Nếu dự án đã có PixelFX hoặc thư viện hiệu ứng tương tự, hãy kiểm tra
khả năng tái sử dụng trước khi thêm thư viện mới. Tránh thêm thư viện
không cần thiết.

## 13. Yêu cầu kỹ thuật

-   Tiếp tục sử dụng JavaScript, Phaser 3 và Vite nếu đó là nền tảng
    hiện tại của dự án.
-   Tách logic theo scene, class hoặc module phù hợp.
-   Tránh viết toàn bộ game trong một file lớn.
-   Dữ liệu nhân vật, kỹ năng, nhiệm vụ, từ vựng và quái vật nên được tổ
    chức dễ mở rộng.
-   Lưu tiến trình người chơi bằng cơ chế phù hợp với dự án hiện tại;
    nếu dùng localStorage, cần có kiểm tra dữ liệu và xử lý trường hợp
    dữ liệu bị thiếu hoặc lỗi.
-   Đảm bảo game có thể chạy bằng lệnh phát triển hiện tại và build
    thành công.
-   Kiểm tra đường dẫn asset, lỗi console, lỗi tải ảnh/âm thanh và lỗi
    chuyển scene.
-   Không để các nút giao diện chỉ mang tính trang trí; nút đã hiển thị
    phải có chức năng hoặc được đánh dấu rõ là chưa triển khai.

## 14. Lộ trình thực hiện theo giai đoạn

### Giai đoạn 1 -- Khảo sát dự án

-   Đọc toàn bộ cấu trúc thư mục và các file quan trọng.
-   Chạy thử game hiện tại.
-   Ghi lại các chức năng đang hoạt động.
-   Xác định phần có thể tái sử dụng và phần cần sửa.
-   Chưa thay đổi lớn trước khi hoàn thành khảo sát.

**Đầu ra:** Báo cáo hiện trạng, danh sách file và kế hoạch triển khai.

### Giai đoạn 2 -- Chuẩn hóa hình ảnh và asset

-   Xác định kích thước tile, nhân vật và spritesheet.
-   Tổ chức thư mục asset.
-   Hoàn thiện trước một bộ asset mẫu cho Sơn Môn và Kiếm Khách.
-   Kiểm tra animation và hiển thị trong Phaser.

**Đầu ra:** Một khu vực mẫu và một nhân vật có animation cơ bản.

### Giai đoạn 3 -- Bản đồ và di chuyển

-   Xây dựng Sơn Môn trước.
-   Thêm di chuyển, vật cản và tương tác.
-   Thêm NPC, điểm nhiệm vụ và điểm dịch chuyển.
-   Sau khi ổn định mới mở rộng các khu vực khác.

**Đầu ra:** Người chơi có thể khám phá khu vực đầu tiên.

### Giai đoạn 4 -- Nhân vật và chiến đấu

-   Hoàn thiện nhân vật hiện có.
-   Chuẩn hóa animation và kỹ năng.
-   Giữ cơ chế chiến đấu cũ đang hoạt động.
-   Bổ sung hiệu ứng và thử thách Cổ Ngữ.
-   Kiểm tra cân bằng và lỗi chiến đấu.

**Đầu ra:** Một vòng chiến đấu hoàn chỉnh với quái thường và ít nhất một
boss mẫu.

### Giai đoạn 5 -- Cốt truyện và nhiệm vụ

-   Thêm hội thoại mở đầu.
-   Thêm NPC sư phụ và nhiệm vụ hướng dẫn.
-   Tạo nhiệm vụ chính, phụ và nhiệm vụ khám phá.
-   Mở khóa khu vực theo tiến trình.

**Đầu ra:** Người chơi có mục tiêu rõ ràng để tiếp tục khám phá.

### Giai đoạn 6 -- Học viện Cổ Ngữ

-   Xây dựng bài tập theo bốn kỹ năng.
-   Thêm dữ liệu từ vựng và câu hỏi.
-   Theo dõi kết quả và tiến độ.
-   Thêm nhiệm vụ hằng ngày, streak và phần thưởng.

**Đầu ra:** Người chơi có thể học, làm bài và xem tiến trình.

### Giai đoạn 7 -- Hoàn thiện và kiểm thử

-   Kiểm tra toàn bộ luồng chơi.
-   Kiểm tra lưu và tải tiến trình.
-   Kiểm tra các khu vực, NPC, nhiệm vụ và chiến đấu.
-   Kiểm tra bài tập và phần thưởng.
-   Chạy lệnh build của dự án, sửa lỗi phát sinh.
-   Ghi lại các chức năng chưa hoàn thành.

**Đầu ra:** Bản game ổn định, có hướng dẫn chạy và danh sách phần còn
thiếu.

## 15. Tiêu chí nghiệm thu

Chỉ đánh dấu hoàn thành khi kiểm tra thực tế đạt các tiêu chí tương ứng:

-   Game khởi động được và không có lỗi nghiêm trọng.
-   Các chức năng cũ quan trọng vẫn hoạt động.
-   Nhân vật di chuyển và tương tác được.
-   Khu vực mẫu có bản đồ, vật cản và NPC.
-   Chiến đấu hoạt động, có thể thắng/thua và nhận kết quả.
-   Câu hỏi Cổ Ngữ ảnh hưởng đúng đến gameplay.
-   Có ít nhất một nhiệm vụ hoàn chỉnh.
-   Có bài luyện tập cho các kỹ năng đã triển khai.
-   Tiến trình học và chơi được lưu, tải đúng.
-   Các nút giao diện chính hoạt động.
-   Build thành công.
-   Có ghi chú rõ những tính năng mới chỉ là bản mẫu hoặc chưa hoàn
    thành.

## 16. Chỉ dẫn cuối cùng dành cho Antigravity

**Hãy bắt đầu bằng Giai đoạn 1 -- Khảo sát dự án. Không vội viết lại
game hoặc tạo hàng loạt file mới.**

Sau khi khảo sát, hãy trình bày: 1. Cấu trúc dự án hiện tại. 2. Những
tính năng đang hoạt động. 3. Những phần cần giữ nguyên. 4. Những phần
cần sửa hoặc bổ sung. 5. Kế hoạch thực hiện theo thứ tự ưu tiên.

Sau đó triển khai từng giai đoạn. Sau mỗi giai đoạn, hãy chạy thử, kiểm
tra lỗi và báo cáo file đã thay đổi. Ưu tiên hoàn thiện một khu vực mẫu
có chất lượng trước khi mở rộng toàn bộ thế giới.

**Ưu tiên cao nhất:** Giữ được bản sắc game hiện tại, tạo trải nghiệm tu
tiên nhập vai hấp dẫn và tích hợp việc học tiếng Anh một cách tự nhiên
vào cốt truyện, nhiệm vụ và chiến đấu.
