// Ngân hàng 120 bài tập Học Viện Cổ Ngữ (4 kỹ năng × 3 cấp độ × 10 bài) + hàm chấm phát âm & thống kê CEFR thuần JS
import { getZoneCefrLevel } from './battleRules.js'

export const ACADEMY_LEVELS = [
	{ id: 'basic', label: 'Cơ bản (A1–A2 · Luyện Khí)' },
	{ id: 'inter', label: 'Trung cấp (B1 · Trúc Cơ)' },
	{ id: 'adv', label: 'Nâng cao (B2–C1 · Kim Đan)' },
]

export const CEFR_ZONES = [
	{ zone: 'truc_lam', label: 'Trúc Lâm', cefr: getZoneCefrLevel('truc_lam') },
	{ zone: 'tang_kinh_cac', label: 'Hồ Nguyệt / Tàng Kinh', cefr: getZoneCefrLevel('tang_kinh_cac') },
	{ zone: 'tuyet_son', label: 'Tuyết Sơn', cefr: getZoneCefrLevel('tuyet_son') },
	{ zone: 'ma_vuc', label: 'Ma Vực', cefr: getZoneCefrLevel('ma_vuc') },
	{ zone: 'thien_gioi', label: 'Thần Giới', cefr: getZoneCefrLevel('thien_gioi') },
]

export const ACADEMY_BANK = {
	listen: {
		basic: [
			{
				phrase: 'The ancient sword is on the stone table.',
				options: ['Thanh cổ kiếm nằm trên bàn đá.', 'Đệ tử đang chạy trong rừng trúc.', 'Cánh cổng sẽ đóng vào ban đêm.'],
				correct: 0,
				explain: '“ancient sword” = thanh cổ kiếm; “on the stone table” = trên bàn đá.',
			},
			{
				phrase: 'Listen to your master before entering the gate.',
				options: ['Hãy lắng nghe sư phụ trước khi bước vào cổng.', 'Hãy mang theo đèn lồng khi trời tối.', 'Đọc cuốn bí kíp này mỗi buổi sáng.'],
				correct: 0,
				explain: '“Listen to your master” = lắng nghe sư phụ; “before entering the gate” = trước khi vào cổng.',
			},
			{
				phrase: 'Fresh water flows beside the green bamboo.',
				options: ['Nước mát chảy bên cạnh rặng trúc xanh.', 'Con đường đá dẫn lên đỉnh núi tuyết.', 'Ngọn lửa nhỏ sưởi ấm căn lều gỗ.'],
				correct: 0,
				explain: '“Fresh water” = nước mát/sạch; “flows beside” = chảy bên cạnh.',
			},
			{
				phrase: 'Please open the wooden door quietly.',
				options: ['Xin hãy mở cánh cửa gỗ thật khẽ.', 'Đừng quên mang theo túi hành trang.', 'Trời đang có gió lớn ngoài sân.'],
				correct: 0,
				explain: '“wooden door” = cửa gỗ; “quietly” = một cách yên tĩnh/khẽ.',
			},
			{
				phrase: 'The lantern shines brightly in the dark night.',
				options: ['Chiếc đèn lồng tỏa sáng rực rỡ giữa đêm tối.', 'Mặt trời mọc sớm sau rặng núi phía đông.', 'Hồ nước phản chiếu bầu trời đầy sao.'],
				correct: 0,
				explain: '“lantern shines brightly” = đèn lồng tỏa sáng rực rỡ.',
			},
			{
				phrase: 'She drinks warm tea after morning training.',
				options: ['Cô ấy uống trà ấm sau buổi tập sáng.', 'Anh ấy ngủ sớm trước giờ canh ba.', 'Thợ rèn nhóm lửa để nung thanh sắt.'],
				correct: 0,
				explain: '“warm tea” = trà ấm; “after morning training” = sau buổi tập sáng.',
			},
			{
				phrase: 'Two white birds rest on the old bridge.',
				options: ['Hai chú chim trắng nghỉ trên cây cầu cũ.', 'Ba con cá bơi quanh khóm sen hồng.', 'Đàn bướm bay qua ruộng lúa vàng.'],
				correct: 0,
				explain: '“rest on the old bridge” = nghỉ trên cây cầu cũ.',
			},
			{
				phrase: 'Carry this healing pill in your small bag.',
				options: ['Hãy mang viên đan hồi máu này trong túi nhỏ.', 'Cất quyển sách cổ lên kệ gỗ trên cùng.', 'Đặt chiếc chén sứ xuống bên bàn trà.'],
				correct: 0,
				explain: '“healing pill” = đan hồi máu; “small bag” = túi nhỏ.',
			},
			{
				phrase: 'The blacksmith works near the red fire.',
				options: ['Người thợ rèn làm việc gần lò lửa đỏ.', 'Ông lão ngồi đánh cờ dưới gốc đào.', 'Thuyền gỗ cập bến phía tây mặt hồ.'],
				correct: 0,
				explain: '“blacksmith” = thợ rèn; “near the red fire” = gần ngọn lửa đỏ.',
			},
			{
				phrase: 'We walk along the stone path together.',
				options: ['Chúng ta cùng nhau đi dọc theo lối đá.', 'Họ đứng chờ trước cửa đại điện.', 'Tôi quay về làng trước khi trời mưa.'],
				correct: 0,
				explain: '“walk along” = đi dọc theo; “stone path” = lối đá.',
			},
		],
		inter: [
			{
				phrase: 'Ancient words unlock the hidden power inside the temple.',
				options: ['Cổ ngữ mở khóa sức mạnh ẩn giấu bên trong ngôi đền.', 'Kẻ thù đang tụ tập ở chân núi tuyết.', 'Linh thạch giúp hồi phục sinh lực rất nhanh.'],
				correct: 0,
				explain: '“Ancient words” = Cổ ngữ; “unlock the hidden power” = mở khóa sức mạnh ẩn giấu.',
			},
			{
				phrase: 'Practice every day to strengthen your spirit and mind.',
				options: ['Luyện tập mỗi ngày để tăng cường tinh thần và tâm trí.', 'Nghỉ ngơi tại sơn môn sau khi đánh bại boss.', 'Giữ thanh kiếm bén nhọn trước trận chiến.'],
				correct: 0,
				explain: '“strengthen your spirit and mind” = tăng cường tinh thần và tâm trí.',
			},
			{
				phrase: 'Cross the suspension bridge carefully during the snowstorm.',
				options: ['Hãy bước qua cầu treo cẩn thận giữa cơn bão tuyết.', 'Ngọn núi lửa đang thức giấc dưới thung lũng sâu.', 'Các đệ tử trở về trước khi cánh cổng khóa lại.'],
				correct: 0,
				explain: '“suspension bridge” = cầu treo; “snowstorm” = bão tuyết.',
			},
			{
				phrase: 'Remember to review difficult words before facing the boss.',
				options: ['Hãy nhớ ôn lại các từ khó trước khi đối đầu boss.', 'Hãy dùng thuốc hồi máu khi đội hình bị thương.', 'Đừng quên nhận phần thưởng sau mỗi nhiệm vụ.'],
				correct: 0,
				explain: '“review difficult words” = ôn lại từ khó; “facing the boss” = đối đầu boss.',
			},
			{
				phrase: 'The healer prepared an herbal remedy for the tired travelers.',
				options: ['Y sư đã chuẩn bị bài thuốc thảo mộc cho các lữ khách mệt mỏi.', 'Học giả viết một bức thư dài gửi về kinh thành.', 'Người tiều phu gom củi khô trước khi trời tối.'],
				correct: 0,
				explain: '“herbal remedy” = bài thuốc thảo mộc; “travelers” = lữ khách.',
			},
			{
				phrase: 'Although the road is steep, the view from the peak is rewarding.',
				options: ['Dù con đường rất dốc, khung cảnh trên đỉnh núi thật xứng đáng.', 'Vì trời mưa lớn nên mọi người quyết định ở lại quán trà.', 'Khi đêm xuống, sương mù phủ kín cả rừng trúc xanh.'],
				correct: 0,
				explain: '“Although ... steep” = mặc dù dốc; “rewarding” = xứng đáng/đáng giá.',
			},
			{
				phrase: 'Protect the ancient shield until our mage finishes casting.',
				options: ['Hãy bảo vệ tấm khiên cổ cho tới khi pháp sư niệm chú xong.', 'Tấn công nhanh vào điểm yếu của đối thủ trước khi hắn phòng thủ.', 'Thu thập ba mảnh ngọc để mở khóa mật thất dưới hồ.'],
				correct: 0,
				explain: '“until our mage finishes casting” = cho tới khi pháp sư niệm xong phép.',
			},
			{
				phrase: 'A sharp blade helps a warrior, yet clear focus wins the duel.',
				options: ['Lưỡi kiếm sắc giúp ích chiến binh, nhưng sự tập trung mới thắng trận.', 'Một thanh kiếm nặng đòi hỏi sức khỏe phi thường để điều khiển.', 'Người chiến thắng luôn nhận được nhiều linh thạch hơn thường lệ.'],
				correct: 0,
				explain: '“yet clear focus wins the duel” = nhưng sự tập trung rõ ràng mới thắng cuộc đấu.',
			},
			{
				phrase: 'The library preserves thousands of forgotten scrolls from past dynasties.',
				options: ['Tàng kinh các lưu giữ hàng nghìn cuộn sách bị lãng quên từ các triều đại cũ.', 'Đám sơn tặc đã giấu kho báu phía sau thác nước bạc.', 'Người lái đò đưa khách sang bờ bắc vào mỗi sáng sớm.'],
				correct: 0,
				explain: '“preserves” = bảo tồn/lưu giữ; “forgotten scrolls” = cuộn sách bị lãng quên.',
			},
			{
				phrase: 'Please speak more slowly so every disciple can understand the rule.',
				options: ['Xin hãy nói chậm hơn để mọi đệ tử đều hiểu rõ quy tắc.', 'Hãy đọc lại đoạn văn này bằng giọng thật lớn và rõ ràng.', 'Mỗi học trò phải chép lại mười từ mới vào sổ tay trước trưa.'],
				correct: 0,
				explain: '“speak more slowly” = nói chậm hơn; “understand the rule” = hiểu quy tắc.',
			},
		],
		adv: [
			{
				phrase: 'True wisdom comes from patience and consistent effort.',
				options: ['Trí tuệ đích thực đến từ sự kiên nhẫn và nỗ lực bền bỉ.', 'Sức mạnh tuyệt đối chỉ thuộc về người nhanh nhất.', 'Không ai có thể vượt qua trận pháp nếu thiếu linh khí.'],
				correct: 0,
				explain: '“patience” = sự kiên nhẫn; “consistent effort” = nỗ lực bền bỉ/đều đặn.',
			},
			{
				phrase: 'Only a calm warrior can parry a sudden strike.',
				options: ['Chỉ chiến binh điềm tĩnh mới có thể đỡ đòn đánh bất ngờ.', 'Ngọn lửa ma thuật thiêu rụi toàn bộ khu rừng.', 'Bí kíp cổ đại đã biến mất từ hàng trăm năm trước.'],
				correct: 0,
				explain: '“calm warrior” = chiến binh điềm tĩnh; “parry a sudden strike” = đỡ đòn đánh bất ngờ.',
			},
			{
				phrase: 'Without empirical evidence, even an elegant theory remains speculation.',
				options: ['Thiếu bằng chứng thực nghiệm, dù giả thuyết hay đến đâu vẫn chỉ là suy đoán.', 'Mọi học giả đều đồng thuận rằng lịch sử luôn lặp lại chính nó.', 'Thủ lĩnh tối cao đã thay đổi chiến thuật ngay trước giờ giao chiến.'],
				correct: 0,
				explain: '“empirical evidence” = bằng chứng thực nghiệm; “speculation” = suy đoán.',
			},
			{
				phrase: 'Persistent neglect will inevitably deteriorate the sect’s protective barrier.',
				options: ['Sự lơ là kéo dài tất yếu sẽ làm suy yếu kết giới bảo vệ tông môn.', 'Trận pháp phòng hộ được gia cố bằng linh ngọc mỗi rằm tháng tám.', 'Các trưởng lão đã ký hiệp ước đình chiến kéo dài bảy năm liền.'],
				correct: 0,
				explain: '“inevitably deteriorate” = tất yếu sẽ xuống cấp/suy yếu.',
			},
			{
				phrase: 'Their pragmatic compromise prevented an unnecessary conflict between rival clans.',
				options: ['Sự thỏa hiệp thực dụng của họ đã ngăn một cuộc xung đột không đáng có giữa hai gia tộc.', 'Lời tuyên chiến bất ngờ khiến toàn bộ biên ải rơi vào tình trạng báo động.', 'Họ từ chối đàm phán vì không chấp nhận điều kiện trao đổi cổ vật.'],
				correct: 0,
				explain: '“pragmatic compromise” = thỏa hiệp thực tế/thực dụng; “rival clans” = gia tộc đối địch.',
			},
			{
				phrase: 'Ambiguous instructions often undermine coordination during a critical battle.',
				options: ['Những mệnh lệnh mơ hồ thường phá hỏng sự phối hợp trong trận đánh then chốt.', 'Chiến lược rõ ràng giúp đội tiên phong rút lui an toàn giữa làn tên.', 'Pháp sư đã giải trừ hoàn toàn lời nguyền phong ấn trên bia đá.'],
				correct: 0,
				explain: '“Ambiguous” = mơ hồ; “undermine coordination” = làm suy yếu sự phối hợp.',
			},
			{
				phrase: 'We must allocate scarce spirit stones carefully rather than squandering them.',
				options: ['Chúng ta phải phân bổ linh thạch khan hiếm cẩn thận thay vì phung phí.', 'Mọi tài nguyên quý hiếm đều nên được dồn hết cho một đệ tử xuất sắc.', 'Kho báu trên đỉnh Thần Giới chứa vô số đan dược đã thất truyền.'],
				correct: 0,
				explain: '“allocate scarce ...” = phân bổ nguồn lực khan hiếm; “squandering” = phung phí.',
			},
			{
				phrase: 'His meticulous notes revealed a subtle discrepancy in the ancient calendar.',
				options: ['Ghi chép tỉ mỉ của ông ấy đã phát hiện một sai lệch tinh vi trong lịch cổ.', 'Cuốn sách cổ bị rách nát mất nửa chương đầu nói về thiên văn học.', 'Nhờ trí nhớ phi thường, nàng đã thuộc lòng toàn bộ bài thi trong một đêm.'],
				correct: 0,
				explain: '“meticulous” = tỉ mỉ; “subtle discrepancy” = sai lệch nhỏ/tinh vi.',
			},
			{
				phrase: 'Fame is often ephemeral, whereas integrity endures across generations.',
				options: ['Danh vọng thường phù du ngắn ngủi, còn sự chính trực bền vững qua nhiều thế hệ.', 'Người luyện võ chân chính không bao giờ ngừng tìm kiếm đối thủ mạnh hơn.', 'Mỗi triều đại hưng thịnh đều để lại những công trình đá đồ sộ trên đỉnh núi.'],
				correct: 0,
				explain: '“ephemeral” = phù du/ngắn ngủi; “integrity endures” = sự chính trực bền lâu.',
			},
			{
				phrase: 'Resilient learners treat every setback as feedback rather than defeat.',
				options: ['Người học kiên cường xem mỗi thất bại là phản hồi thay vì sự gục ngã.', 'Những câu hỏi khó đòi hỏi tốc độ phản xạ nhanh hơn bình thường.', 'Khả năng ghi nhớ từ vựng phụ thuộc hoàn toàn vào số giờ đọc sách mỗi ngày.'],
				correct: 0,
				explain: '“Resilient” = kiên cường; “setback as feedback” = bước lùi như dữ liệu phản hồi.',
			},
		],
	},
	speak: {
		basic: [
			{
				phrase: 'I am ready to learn ancient words.',
				vi: 'Tôi đã sẵn sàng học Cổ Ngữ.',
				situation: 'Khi Sư phụ hỏi bạn đã sẵn sàng nhập môn chưa, câu tiếng Anh nào phù hợp nhất?',
				choices: ['I am ready to learn ancient words.', 'The mountain is very cold.', 'Where is my dinner?'],
				correct: 0,
				explain: '“I am ready to…” dùng để nói mình đã sẵn sàng làm gì.',
			},
			{
				phrase: 'Thank you, Master, for your guidance.',
				vi: 'Cảm ơn Sư phụ đã chỉ dẫn.',
				situation: 'Khi nhận bí kíp từ Sư phụ, bạn nên nói câu nào?',
				choices: ['Thank you, Master, for your guidance.', 'Close the door right now.', 'I forgot my wooden sword.'],
				correct: 0,
				explain: '“Thank you ... for your guidance” = Cảm ơn vì sự chỉ dẫn.',
			},
			{
				phrase: 'Where is the village blacksmith shop?',
				vi: 'Lò rèn trong làng nằm ở đâu?',
				situation: 'Bạn muốn hỏi đường tới lò rèn để nâng cấp kiếm:',
				choices: ['Where is the village blacksmith shop?', 'I like eating warm soup.', 'The river looks very blue.'],
				correct: 0,
				explain: '“Where is …?” dùng để hỏi địa điểm.',
			},
			{
				phrase: 'Can I buy two healing pills, please?',
				vi: 'Tôi có thể mua hai viên đan hồi máu không?',
				situation: 'Bạn ghé tiệm dược để mua 2 viên đan hồi máu:',
				choices: ['Can I buy two healing pills, please?', 'This bridge is made of stone.', 'My dog runs very fast.'],
				correct: 0,
				explain: '“Can I buy ..., please?” là cách hỏi mua lịch sự.',
			},
			{
				phrase: 'Nice to meet you at Son Mon.',
				vi: 'Rất vui được gặp bạn tại Sơn Môn.',
				situation: 'Khi chào một đồng môn mới gặp ở cổng Sơn Môn:',
				choices: ['Nice to meet you at Son Mon.', 'The candle is too small.', 'Please turn off the rain.'],
				correct: 0,
				explain: '“Nice to meet you” dùng khi lần đầu gặp gỡ.',
			},
			{
				phrase: 'Please repeat that word slowly.',
				vi: 'Xin hãy nhắc lại từ đó thật chậm.',
				situation: 'Khi nghe chưa rõ phát âm một từ tiếng Anh mới:',
				choices: ['Please repeat that word slowly.', 'I live beside the lotus pond.', 'Today is a sunny winter.'],
				correct: 0,
				explain: '“Please repeat ... slowly” giúp nhờ người đối diện đọc chậm lại.',
			},
			{
				phrase: 'Let us cross the bridge together.',
				vi: 'Chúng ta hãy cùng nhau qua cầu nhé.',
				situation: 'Bạn rủ đồng đội đi qua cây cầu gỗ sang bờ bên kia:',
				choices: ['Let us cross the bridge together.', 'She lost her wooden comb.', 'The tea tastes very sweet.'],
				correct: 0,
				explain: '“Let us …” dùng để rủ ai đó cùng làm việc gì.',
			},
			{
				phrase: 'My team needs more rest tonight.',
				vi: 'Đội của tôi cần nghỉ ngơi thêm tối nay.',
				situation: 'Sau một trận chiến mệt mỏi, bạn đề nghị cả đội nghỉ ngơi:',
				choices: ['My team needs more rest tonight.', 'Where are the white birds?', 'Open the window for snow.'],
				correct: 0,
				explain: '“needs more rest” = cần nghỉ ngơi thêm.',
			},
			{
				phrase: 'How much is this iron sword?',
				vi: 'Thanh thiết kiếm này giá bao nhiêu?',
				situation: 'Bạn muốn hỏi giá một thanh kiếm ở khu chợ:',
				choices: ['How much is this iron sword?', 'Who is reading that scroll?', 'The sky is full of clouds.'],
				correct: 0,
				explain: '“How much is …?” dùng để hỏi giá tiền.',
			},
			{
				phrase: 'Have a safe journey to Snow Peak.',
				vi: 'Chúc bạn lên đường bình an tới Tuyết Sơn.',
				situation: 'Khi tiễn bạn đồng hành lên đường tới Tuyết Sơn:',
				choices: ['Have a safe journey to Snow Peak.', 'Put the books on the chair.', 'He wakes up at midnight.'],
				correct: 0,
				explain: '“Have a safe journey” = Chúc thượng lộ bình an.',
			},
		],
		inter: [
			{
				phrase: 'Could you explain this ancient scroll again?',
				vi: 'Ngài có thể giải thích lại cuộn bí kíp cổ này không?',
				situation: 'Khi chưa hiểu rõ một câu Cổ Ngữ trên bia đá, bạn hỏi Sư phụ thế nào cho lịch sự?',
				choices: ['Could you explain this ancient scroll again?', 'Give me all the spirit stones.', 'This scroll is too boring.'],
				correct: 0,
				explain: '“Could you explain ... again?” là cách hỏi lịch sự khi muốn được giảng lại.',
			},
			{
				phrase: 'I will protect the sect with my sword.',
				vi: 'Con sẽ bảo vệ tông môn bằng thanh kiếm của mình.',
				situation: 'Khi tuyên thệ bảo vệ Sơn Môn trước thử thách, câu nào đúng?',
				choices: ['I will protect the sect with my sword.', 'I am sleeping near the river.', 'The lantern is broken today.'],
				correct: 0,
				explain: '“protect the sect with my sword” = bảo vệ tông môn bằng thanh kiếm.',
			},
			{
				phrase: 'Let us review yesterday’s mistakes before the duel.',
				vi: 'Hãy ôn lại những lỗi hôm qua trước khi giao đấu.',
				situation: 'Bạn đề xuất cả đội ôn tập những từ hay sai trước trận boss:',
				choices: ['Let us review yesterday’s mistakes before the duel.', 'We should throw away our old maps.', 'The market closes after sunset.'],
				correct: 0,
				explain: '“review yesterday’s mistakes” = ôn lại các lỗi hôm qua.',
			},
			{
				phrase: 'Watch out for the hidden trap near the archway.',
				vi: 'Coi chừng bẫy ngầm gần vòm cổng đá.',
				situation: 'Bạn cảnh báo đồng đội có bẫy ở cổng đá phía trước:',
				choices: ['Watch out for the hidden trap near the archway.', 'Please bring two cups of jasmine tea.', 'I remember buying this robe last year.'],
				correct: 0,
				explain: '“Watch out for …” = Hãy cẩn thận/coi chừng…',
			},
			{
				phrase: 'Could you tell me the shortcut to Moon Lake?',
				vi: 'Ngài có thể chỉ giúp lối tắt tới Hồ Nguyệt không?',
				situation: 'Bạn hỏi đường tắt sang Hồ Nguyệt từ người gác đền:',
				choices: ['Could you tell me the shortcut to Moon Lake?', 'I dropped my favorite jade ring yesterday.', 'Snow melts quickly under bright sunlight.'],
				correct: 0,
				explain: '“shortcut” = lối tắt; “Could you tell me …” = câu hỏi lịch sự.',
			},
			{
				phrase: 'I appreciate your help during that difficult mission.',
				vi: 'Tôi rất trân trọng sự giúp đỡ của bạn trong nhiệm vụ khó khăn đó.',
				situation: 'Khi cảm ơn đồng đội đã cứu nguy trong nhiệm vụ khó:',
				choices: ['I appreciate your help during that difficult mission.', 'Why did the bell ring twice at noon?', 'This wooden table looks very heavy.'],
				correct: 0,
				explain: '“I appreciate your help” trang trọng và ấm áp hơn “Thanks”.',
			},
			{
				phrase: 'Stay behind my shield while I draw the boss away.',
				vi: 'Hãy đứng sau tấm khiên của tôi trong lúc tôi kéo sự chú ý của boss.',
				situation: 'Phân công chiến thuật phòng thủ khi Boss chuẩn bị ra chiêu:',
				choices: ['Stay behind my shield while I draw the boss away.', 'Leave your shoes outside the bamboo hut.', 'The farmer planted fresh rice this morning.'],
				correct: 0,
				explain: '“draw the boss away” = kéo/lôi boss ra chỗ khác.',
			},
			{
				phrase: 'Is there a safer route through the demon valley?',
				vi: 'Có lộ trình nào an toàn hơn đi qua Ma Vực không?',
				situation: 'Bạn hỏi trinh sát về đường an toàn hơn trong Ma Vực:',
				choices: ['Is there a safer route through the demon valley?', 'Have you ever painted a lotus flower?', 'That old boat sailed across the river.'],
				correct: 0,
				explain: '“Is there a safer route …?” = Có đường nào an toàn hơn không?',
			},
			{
				phrase: 'We need to gather three herbs before midnight.',
				vi: 'Chúng ta cần thu thập đủ ba loại thảo dược trước nửa đêm.',
				situation: 'Khi nhắc cả đội hạn chót hoàn thành nhiệm vụ hái thuốc:',
				choices: ['We need to gather three herbs before midnight.', 'The library sells very expensive brushes.', 'I heard thunder far behind the hills.'],
				correct: 0,
				explain: '“gather three herbs before midnight” = gom 3 thảo dược trước nửa đêm.',
			},
			{
				phrase: 'Don’t worry, we can break this rune shield together.',
				vi: 'Đừng lo, chúng ta có thể cùng phá vỡ khiên cổ ngữ này.',
				situation: 'Động viên đồng đội khi gặp Boss có Khiên Cổ Ngữ dày:',
				choices: ['Don’t worry, we can break this rune shield together.', 'Please close the ledger before leaving home.', 'The tea vendor moved his stall to the corner.'],
				correct: 0,
				explain: '“break this rune shield together” = cùng phá khiên cổ ngữ.',
			},
		],
		adv: [
			{
				phrase: 'Discipline and knowledge lead us to victory.',
				vi: 'Kỷ luật và tri thức dẫn dắt chúng ta tới chiến thắng.',
				situation: 'Chọn câu khẩu quyết khích lệ tinh thần đồng môn trước trận đấu boss:',
				choices: ['Discipline and knowledge lead us to victory.', 'Let us run away from the gate.', 'Nobody wants to practice today.'],
				correct: 0,
				explain: '“Discipline” = kỷ luật; “lead us to victory” = dẫn chúng ta tới chiến thắng.',
			},
			{
				phrase: 'Even a small step forward brings lasting progress.',
				vi: 'Dù chỉ một bước tiến nhỏ cũng mang lại tiến bộ bền vững.',
				situation: 'Chọn câu châm ngôn phù hợp về sự kiên trì tu luyện:',
				choices: ['Even a small step forward brings lasting progress.', 'Stop learning after one mistake.', 'Only luck matters in combat.'],
				correct: 0,
				explain: '“lasting progress” = tiến bộ bền vững/lâu dài.',
			},
			{
				phrase: 'Let us evaluate the evidence objectively before drawing conclusions.',
				vi: 'Hãy đánh giá bằng chứng một cách khách quan trước khi kết luận.',
				situation: 'Trong cuộc họp trưởng lão, bạn khuyên mọi người không vội kết tội ai:',
				choices: ['Let us evaluate the evidence objectively before drawing conclusions.', 'We should guess quickly and ignore the written reports.', 'I prefer walking alone through the quiet courtyard.'],
				correct: 0,
				explain: '“evaluate objectively” = đánh giá khách quan; “draw conclusions” = rút ra kết luận.',
			},
			{
				phrase: 'Mutual respect is the foundation of any lasting alliance.',
				vi: 'Sự tôn trọng lẫn nhau là nền tảng của mọi liên minh bền vững.',
				situation: 'Khi đàm phán lập liên minh giữa hai tông môn:',
				choices: ['Mutual respect is the foundation of any lasting alliance.', 'Our forge produces twenty iron shields every afternoon.', 'The peaches look ripe enough to harvest right now.'],
				correct: 0,
				explain: '“Mutual respect” = tôn trọng lẫn nhau; “foundation” = nền tảng.',
			},
			{
				phrase: 'I take full responsibility for the oversight during the mission.',
				vi: 'Tôi nhận hoàn toàn trách nhiệm về sơ suất trong nhiệm vụ vừa qua.',
				situation: 'Thể hiện tinh thần dám chịu trách nhiệm trước Sư phụ:',
				choices: ['I take full responsibility for the oversight during the mission.', 'Maybe someone else should carry my luggage upstairs.', 'The cold wind blew out all three lanterns.'],
				correct: 0,
				explain: '“take full responsibility for …” = chịu hoàn toàn trách nhiệm về…',
			},
			{
				phrase: 'To prevent further loss, we should reinforce the eastern barrier immediately.',
				vi: 'Để ngăn thiệt hại thêm, ta nên gia cố kết giới phía đông ngay lập tức.',
				situation: 'Đề xuất hành động khẩn cấp khi phòng tuyến phía đông rạn nứt:',
				choices: ['To prevent further loss, we should reinforce the eastern barrier immediately.', 'I enjoy listening to bamboo flutes in the evening.', 'The old well dries up whenever summer arrives.'],
				correct: 0,
				explain: '“reinforce” = gia cố/tăng cường; “prevent further loss” = ngăn tổn thất thêm.',
			},
			{
				phrase: 'Could you clarify what distinguishes this technique from the previous one?',
				vi: 'Ngài có thể làm rõ điều gì phân biệt chiêu thức này với chiêu trước không?',
				situation: 'Hỏi sâu về sự khác biệt học thuật giữa hai bí kíp kiếm pháp:',
				choices: ['Could you clarify what distinguishes this technique from the previous one?', 'Where did the apprentice leave the red broom?', 'Tomorrow we plan to fish beneath the waterfall.'],
				correct: 0,
				explain: '“clarify” = làm rõ; “distinguishes A from B” = phân biệt A với B.',
			},
			{
				phrase: 'Despite initial setbacks, our team remained remarkably cohesive.',
				vi: 'Bất chấp những trở ngại ban đầu, đội của chúng tôi vẫn gắn kết đáng kinh ngạc.',
				situation: 'Tổng kết tinh thần đồng đội sau chuỗi trận khó ở Ma Vực:',
				choices: ['Despite initial setbacks, our team remained remarkably cohesive.', 'We forgot to pack enough dried rice for the journey.', 'The snowstorm started shortly after we crossed the river.'],
				correct: 0,
				explain: '“Despite initial setbacks” = dù vấp ngã ban đầu; “cohesive” = gắn kết chặt chẽ.',
			},
			{
				phrase: 'A comprehensive plan balances ambition with practical constraints.',
				vi: 'Một kế hoạch toàn diện phải cân bằng tham vọng với những giới hạn thực tế.',
				situation: 'Phát biểu trước đại hội chiến lược của Thiên Giới:',
				choices: ['A comprehensive plan balances ambition with practical constraints.', 'I accidentally dropped the ink stone onto the carpet.', 'Let us visit the tea shop once the bell rings.'],
				correct: 0,
				explain: '“comprehensive” = toàn diện; “practical constraints” = giới hạn thực tế.',
			},
			{
				phrase: 'We ought to preserve ancient knowledge so future generations can thrive.',
				vi: 'Chúng ta cần gìn giữ tri thức cổ xưa để thế hệ sau có thể phát triển vững mạnh.',
				situation: 'Kết bài hùng biện bảo vệ Tàng Kinh Các:',
				choices: ['We ought to preserve ancient knowledge so future generations can thrive.', 'Please hand me the wooden spoon beside the stove.', 'The rabbits hide underneath the fallen pine leaves.'],
				correct: 0,
				explain: '“ought to preserve” = nên bảo tồn; “thrive” = hưng thịnh/phát triển mạnh.',
			},
		],
	},
	read: {
		basic: [
			{
				passage: 'Lina found a small glowing key beside the river. She used it to open an old wooden box. Inside, there was a map to the mountain temple.',
				vocab: 'glowing (phát sáng), beside (bên cạnh), temple (ngôi đền)',
				question: 'Lina tìm thấy chiếc chìa khóa ở đâu?',
				options: ['Beside the river (Bên bờ sông)', 'Inside the temple (Trong ngôi đền)', 'Under the mountain (Dưới ngọn núi)'],
				correct: 0,
				explain: 'Câu đầu tiên ghi rõ: “found a small glowing key beside the river”.',
			},
			{
				passage: 'Every morning at dawn, the swordsman practices near the stone lantern. He reads ten ancient words before training with his blade.',
				vocab: 'dawn (bình minh), lantern (đèn lồng), blade (lưỡi kiếm)',
				question: 'Kiếm khách làm gì trước khi luyện kiếm?',
				options: ['Đọc mười từ Cổ Ngữ', 'Ngủ đến trưa', 'Đi xuống núi mua đồ'],
				correct: 0,
				explain: 'Đoạn văn viết: “He reads ten ancient words before training with his blade.”',
			},
			{
				passage: 'Uncle Bao runs a small tea stall in the village market. Travelers stop there to drink hot green tea and hear old stories about the sky realm.',
				vocab: 'stall (quầy hàng), traveler (lữ khách), story (câu chuyện)',
				question: 'Vì sao lữ khách hay dừng lại quán trà của chú Bảo?',
				options: ['Để uống trà xanh nóng và nghe chuyện xưa', 'Để mua giáp sắt và khiên gỗ', 'Để học cưỡi ngựa qua rừng'],
				correct: 0,
				explain: '“drink hot green tea and hear old stories”.',
			},
			{
				passage: 'A white cat sleeps behind the bamboo fence every afternoon. When the village bell rings, it runs quickly to the kitchen for warm fish soup.',
				vocab: 'fence (hàng rào), bell (chuông), soup (súp/canh)',
				question: 'Con mèo trắng làm gì khi nghe tiếng chuông làng?',
				options: ['Chạy nhanh xuống bếp ăn súp cá ấm', 'Leo lên mái nhà ngủ tiếp', 'Bơi qua con suối nhỏ'],
				correct: 0,
				explain: '“When the village bell rings, it runs quickly to the kitchen for warm fish soup.”',
			},
			{
				passage: 'Minh keeps a tiny blue notebook in his pocket. Whenever he meets a new English word, he writes down both its meaning and a short example.',
				vocab: 'pocket (túi áo), meaning (nghĩa), example (ví dụ)',
				question: 'Minh ghi những gì vào cuốn sổ xanh?',
				options: ['Nghĩa và một câu ví dụ ngắn của từ mới', 'Danh sách đồ ăn hàng ngày', 'Bản đồ đường đi lên Tuyết Sơn'],
				correct: 0,
				explain: '“writes down both its meaning and a short example”.',
			},
			{
				passage: 'The lotus pond shines under the silver moon. Three wooden boats rest quietly beside the pier while red lanterns float on the calm water.',
				vocab: 'lotus (hoa sen), pier (bến tàu), float (trôi/nổi)',
				question: 'Có bao nhiêu chiếc thuyền gỗ đang đậu bên bến?',
				options: ['Ba chiếc', 'Một chiếc', 'Năm chiếc'],
				correct: 0,
				explain: '“Three wooden boats rest quietly beside the pier”.',
			},
			{
				passage: 'Before crossing the forest, the old hunter checks his map, packs extra water, and lights a small lantern so he will not lose his way.',
				vocab: 'hunter (thợ săn), pack (đóng gói), lose way (lạc đường)',
				question: 'Người thợ săn mang thêm gì để tránh lạc đường?',
				options: ['Bản đồ, nước và một chiếc đèn nhỏ', 'Chiếc ô đỏ và đôi giày mới', 'Một giỏ đào và chiếc sáo trúc'],
				correct: 0,
				explain: '“checks his map, packs extra water, and lights a small lantern”.',
			},
			{
				passage: 'In winter, snow covers the pine roofs in white. The villagers gather around the warm campfire to share rice cakes and sing gentle songs.',
				vocab: 'cover (bao phủ), gather (tụ họp), campfire (lửa trại)',
				question: 'Dân làng quây quần bên lửa trại để làm gì?',
				options: ['Chia nhau bánh gạo và hát những bài ca êm dịu', 'Rèn kiếm mới cho đội tuần tra', 'Câu cá dưới mặt hồ băng'],
				correct: 0,
				explain: '“share rice cakes and sing gentle songs”.',
			},
			{
				passage: 'The herbalist picks fresh green leaves early in the morning when dew is still on them. She dries the leaves in the sun to make healing tea.',
				vocab: 'herbalist (dược sư), dew (giọt sương), dry (phơi khô)',
				question: 'Dược sư hái lá thuốc vào lúc nào?',
				options: ['Sáng sớm khi sương vẫn còn trên lá', 'Buổi trưa khi trời nắng gắt', 'Nửa đêm khi trăng đã lặn'],
				correct: 0,
				explain: '“early in the morning when dew is still on them”.',
			},
			{
				passage: 'Two children are playing chess under the peach tree. Even though the game is long, both smile politely and congratulate each other at the end.',
				vocab: 'chess (cờ), politely (lịch sự), congratulate (chúc mừng)',
				question: 'Hai đứa trẻ thể hiện thái độ thế nào khi kết thúc ván cờ?',
				options: ['Mỉm cười lịch sự và chúc mừng nhau', 'Cãi nhau vì ai đi sai nước', 'Bỏ đi mà không nói lời nào'],
				correct: 0,
				explain: '“both smile politely and congratulate each other at the end”.',
			},
		],
		inter: [
			{
				passage: 'The ancient stele stands in the courtyard of Son Mon. Only disciples who understand the meaning of “resilient” can awaken its blue aura.',
				vocab: 'stele (bia đá), disciple (đệ tử), resilient (kiên cường)',
				question: 'Theo bí kíp, ai mới có thể đánh thức hào quang xanh của bia đá?',
				options: ['Đệ tử hiểu nghĩa của từ “resilient”', 'Bất kỳ ai chạm vào cổng', 'Chỉ các trưởng lão Ma Giáo'],
				correct: 0,
				explain: '“Only disciples who understand the meaning of resilient can awaken its blue aura.”',
			},
			{
				passage: 'When the dark boss gathers shadow energy, a calm defender must answer quickly to parry the strike and recover spirit health.',
				vocab: 'gather (tụ tập/tích tụ), defender (người phòng thủ), recover (hồi phục)',
				question: 'Người phòng thủ cần làm gì khi boss tụ hắc khí?',
				options: ['Trả lời nhanh để đỡ đòn và hồi phục', 'Đứng yên không làm gì', 'Bỏ chạy khỏi đấu trường'],
				correct: 0,
				explain: '“answer quickly to parry the strike and recover spirit health” = trả lời nhanh để đỡ đòn và hồi máu.',
			},
			{
				passage: 'Spaced repetition helps learners move words from short-term memory to lasting knowledge. Reviewing a word right before you forget makes it much stronger.',
				vocab: 'spaced repetition (lặp lại ngắt quãng), short-term (ngắn hạn), lasting (bền vững)',
				question: 'Khi nào là thời điểm tốt nhất để ôn lại một từ vựng?',
				options: ['Ngay trước khi bạn sắp quên nó', 'Chỉ một lần duy nhất trong đời', 'Sau khi đã quên sạch hoàn toàn'],
				correct: 0,
				explain: '“Reviewing a word right before you forget makes it much stronger.”',
			},
			{
				passage: 'Although the miners work inside the icy cave all day, they keep each other motivated with jokes, warm broth, and shared duties.',
				vocab: 'miner (thợ mỏ), motivated (có động lực), broth (nước dùng/súp)',
				question: 'Các thợ mỏ giữ tinh thần làm việc bằng cách nào?',
				options: ['Kể chuyện vui, dùng súp nóng và chia sẻ nhiệm vụ', 'Làm việc một mình trong im lặng', 'Rời khỏi hang ngay sau bữa sáng'],
				correct: 0,
				explain: '“jokes, warm broth, and shared duties”.',
			},
			{
				passage: 'In the floating market of Heaven Realm, vendors rarely raise their voices. Instead, they ring small jade chimes to politely greet travelers.',
				vocab: 'floating (lơ lửng), chime (chuông gió), greet (chào đón)',
				question: 'Người bán hàng ở chợ mây chào đón khách bằng cách nào?',
				options: ['Rung chuông ngọc nhỏ thật lịch sự', 'Hô lớn liên tục dọc đường', 'Viết bảng giá lên trên cầu đá'],
				correct: 0,
				explain: '“ring small jade chimes to politely greet travelers”.',
			},
			{
				passage: 'Whenever a player answers three questions correctly in a row, the sword glows golden and releases an extra wave of spirit energy.',
				vocab: 'in a row (liên tiếp), release (phát ra), wave (làn sóng)',
				question: 'Điều gì xảy ra khi trả lời đúng 3 câu liên tiếp?',
				options: ['Thanh kiếm sáng vàng và phát thêm linh khí', 'Nhân vật bị mất toàn bộ lá chắn', 'Cổng dịch chuyển tự động đóng lại'],
				correct: 0,
				explain: '“sword glows golden and releases an extra wave of spirit energy”.',
			},
			{
				passage: 'During heavy fog, the ferryman relies on rhythmic bells along both banks rather than his eyes to guide wooden boats safely across Moon Lake.',
				vocab: 'rely on (dựa vào), rhythmic (đều đặn), bank (bờ sông/hồ)',
				question: 'Người lái đò dựa vào đâu để chèo thuyền khi sương dày?',
				options: ['Tiếng chuông đều đặn dọc hai bên bờ', 'Ánh sáng chói từ đỉnh núi tuyết', 'Đàn chim trắng bay trên bầu trời'],
				correct: 0,
				explain: '“relies on rhythmic bells along both banks”.',
			},
			{
				passage: 'Keeping a written log of missed words allows a student to focus energy where it truly matters instead of repeating easy lessons.',
				vocab: 'log (nhật ký), focus (tập trung), repeat (lặp lại)',
				question: 'Lợi ích của việc ghi lại các từ hay sai là gì?',
				options: ['Tập trung thời gian vào chỗ yếu thay vì học lại từ dễ', 'Giúp tăng tốc độ đánh của nhân vật', 'Giảm số lượng câu hỏi trong bài kiểm tra'],
				correct: 0,
				explain: '“focus energy where it truly matters instead of repeating easy lessons”.',
			},
			{
				passage: 'The blacksmith insists that good armor requires patience. Rushing the cooling step causes tiny cracks that may break during a real fight.',
				vocab: 'insist (khẳng định), rush (vội vàng), crack (vết nứt)',
				question: 'Điều gì xảy ra nếu vội vàng ở bước làm nguội giáp?',
				options: ['Xuất hiện vết nứt nhỏ dễ vỡ khi giao chiến', 'Áo giáp trở nên nhẹ và bền hơn gấp đôi', 'Kim loại sẽ đổi sang màu xanh lam'],
				correct: 0,
				explain: '“Rushing the cooling step causes tiny cracks”.',
			},
			{
				passage: 'After defeating the forest guardian, Lina did not claim the treasure alone. She shared half the spirit stones with the villagers who helped fix the bridge.',
				vocab: 'claim (nhận lấy), treasure (kho báu), share (chia sẻ)',
				question: 'Lina đã làm gì với số linh thạch thưởng sau trận thắng?',
				options: ['Chia một nửa cho dân làng đã giúp sửa cầu', 'Cất giữ toàn bộ cho riêng mình', 'Dùng hết để mua đồ trang trí'],
				correct: 0,
				explain: '“shared half the spirit stones with the villagers”.',
			},
		],
		adv: [
			{
				passage: 'Legends say the Ancient Tongue was not meant for war alone. Scholars once used it to record medicine, astronomy, and peaceful treaties between sects.',
				vocab: 'scholars (học giả), astronomy (thiên văn học), treaty (hiệp ước)',
				question: 'Theo truyền thuyết, Cổ Ngữ từng được dùng vào những việc gì ngoài chiến đấu?',
				options: ['Ghi chép y thuật, thiên văn và hiệp ước hòa bình', 'Chỉ dùng để rèn binh khí', 'Dùng để triệu hồi quái vật'],
				correct: 0,
				explain: 'Đoạn văn liệt kê: “record medicine, astronomy, and peaceful treaties”.',
			},
			{
				passage: 'True mastery is not measured by how fast you swing a sword, but by how clearly you comprehend the words that guide your spirit.',
				vocab: 'mastery (sự tinh thông), measure (đo lường), comprehend (lĩnh hội/hiểu sâu)',
				question: 'Thông điệp chính của đoạn bí kíp là gì?',
				options: ['Sự tinh thông nằm ở việc hiểu thấu Cổ Ngữ dẫn dắt tinh thần', 'Chỉ cần vung kiếm thật nhanh là đủ', 'Không cần học từ vựng vẫn có thể mạnh'],
				correct: 0,
				explain: '“comprehend the words that guide your spirit” = hiểu thấu những lời dẫn dắt tinh thần.',
			},
			{
				passage: 'When evaluating unfamiliar vocabulary, context clues often provide more reliable guidance than isolated memorization, revealing both tone and nuance.',
				vocab: 'context clues (gợi ý ngữ cảnh), isolated (tách biệt), nuance (sắc thái)',
				question: 'Theo đoạn văn, gợi ý ngữ cảnh mang lại điều gì mà học thuộc rời rạc khó có được?',
				options: ['Làm rõ sắc thái và giọng điệu của từ trong câu', 'Giúp phát âm chính xác không cần nghe mẫu', 'Loại bỏ hoàn toàn nhu cầu ôn tập lại'],
				correct: 0,
				explain: '“revealing both tone and nuance”.',
			},
			{
				passage: 'Although the archive suffered partial damage during the siege, historians reconstructed the missing timeline by cross-referencing temple inscriptions and trade ledgers.',
				vocab: 'partial (một phần), reconstruct (tái dựng), cross-reference (đối chiếu chéo)',
				question: 'Các sử gia đã khôi phục dòng thời gian bị thiếu bằng cách nào?',
				options: ['Đối chiếu chéo bia khắc ở đền và sổ giao thương', 'Suy đoán dựa trên truyện dân gian', 'Hỏi lại những chiến binh sống sót'],
				correct: 0,
				explain: '“cross-referencing temple inscriptions and trade ledgers”.',
			},
			{
				passage: 'Cognitive fatigue diminishes accuracy faster than people realize; therefore, short focused sessions interspersed with brief rests outperform marathon cramming.',
				vocab: 'fatigue (mệt mỏi), diminish (suy giảm), cramming (học nhồi nhét)',
				question: 'Phương pháp học nào hiệu quả hơn theo đoạn văn?',
				options: ['Các phiên ngắn tập trung xen kẽ nghỉ ngơi', 'Học liên tục nhiều giờ không nghỉ', 'Chỉ học vào đêm trước khi thi'],
				correct: 0,
				explain: '“short focused sessions interspersed with brief rests outperform marathon cramming”.',
			},
			{
				passage: 'Far from being a sign of weakness, admitting uncertainty encourages collaborative inquiry and shields a team from costly overconfidence.',
				vocab: 'uncertainty (sự chưa chắc chắn), collaborative (hợp tác), overconfidence (tự tin thái quá)',
				question: 'Tác giả xem việc thừa nhận điều chưa rõ là gì?',
				options: ['Điều tích cực giúp hợp tác tìm lời giải và tránh chủ quan', 'Dấu hiệu thiếu năng lực lãnh đạo', 'Nguyên nhân khiến cả đội chia rẽ nhanh hơn'],
				correct: 0,
				explain: '“encourages collaborative inquiry and shields a team from costly overconfidence”.',
			},
			{
				passage: 'The treaty deliberately left room for future amendments, acknowledging that rigid decrees rarely survive unforeseen shifts in climate or politics.',
				vocab: 'amendment (bản sửa đổi), rigid (cứng nhắc), unforeseen (không lường trước)',
				question: 'Vì sao hiệp ước cho phép sửa đổi trong tương lai?',
				options: ['Vì sắc lệnh cứng nhắc khó tồn tại trước biến động bất ngờ', 'Vì các trưởng lão chưa kịp viết xong điều khoản cuối', 'Vì không ai muốn tuân thủ quy định lâu dài'],
				correct: 0,
				explain: '“rigid decrees rarely survive unforeseen shifts”.',
			},
			{
				passage: 'By pairing auditory input with active recall, learners build dual memory pathways that remain accessible even under high-pressure battle timers.',
				vocab: 'auditory (thính giác), active recall (gợi nhớ chủ động), accessible (dễ truy xuất)',
				question: 'Lợi ích của việc kết hợp nghe và gợi nhớ chủ động là gì?',
				options: ['Tạo đường dẫn trí nhớ kép bền vững cả khi áp lực thời gian', 'Giúp tăng sát thương vật lý của vũ khí', 'Rút ngắn thời lượng bài tập đọc hiểu'],
				correct: 0,
				explain: '“dual memory pathways that remain accessible even under high-pressure”.',
			},
			{
				passage: 'A superficial victory may win applause today, yet sustainable progress demands scrutinizing weak foundations before attempting bolder expansions.',
				vocab: 'superficial (hời hợt), scrutinize (soi xét kỹ), foundation (nền tảng)',
				question: 'Trước khi mở rộng tham vọng lớn hơn, ta cần ưu tiên làm gì?',
				options: ['Kiểm tra kỹ những nền tảng còn yếu', 'Khoe khoang chiến thắng với các tông môn khác', 'Bỏ qua các chi tiết nhỏ để đi nhanh hơn'],
				correct: 0,
				explain: '“scrutinizing weak foundations before attempting bolder expansions”.',
			},
			{
				passage: 'What distinguishes a memorable story from a forgettable report is not ornate vocabulary, but authentic emotion anchored in concrete imagery.',
				vocab: 'ornate (hoa mỹ), authentic (chân thực), concrete (cụ thể)',
				question: 'Điều gì làm nên một câu chuyện đáng nhớ theo tác giả?',
				options: ['Cảm xúc chân thực gắn liền với hình ảnh cụ thể', 'Càng nhiều từ ngữ hoa mỹ càng tốt', 'Độ dài tối thiểu phải hơn mười chương'],
				correct: 0,
				explain: '“authentic emotion anchored in concrete imagery”.',
			},
		],
	},
	write: {
		basic: [
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “The _____ is very sharp.” (Thanh kiếm rất sắc bén.)',
				answer: 'sword',
				hint: 'Gợi ý: s _ _ _ d (nghĩa: thanh kiếm)',
				explain: '“sword” (danh từ) nghĩa là thanh kiếm. Câu đầy đủ: “The sword is very sharp.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “I _____ English every morning.” (Tôi học tiếng Anh mỗi sáng.)',
				answer: 'study',
				altAnswers: ['learn', 'practice'],
				hint: 'Gợi ý: study / learn / practice',
				explain: 'Có thể dùng “study”, “learn” hoặc “practice” để diễn đạt việc học/luyện tập.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “Please _____ the wooden door.” (Làm ơn mở cửa gỗ.)',
				answer: 'open',
				hint: 'Gợi ý: o _ _ n (nghĩa: mở)',
				explain: '“open” (động từ) nghĩa là mở ra.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “She drinks warm _____.” (Cô ấy uống trà ấm.)',
				answer: 'tea',
				hint: 'Gợi ý: t _ a (nghĩa: trà)',
				explain: '“warm tea” = trà ấm.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ is / moon / the / bright ]',
				answer: 'the moon is bright',
				hint: 'Nghĩa: Mặt trăng rất sáng.',
				explain: 'Chủ ngữ + to be + tính từ: “The moon is bright.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “Cross the wooden _____ carefully.” (Đi qua cây cầu gỗ cẩn thận.)',
				answer: 'bridge',
				hint: 'Gợi ý: b _ _ _ _ e (nghĩa: cây cầu)',
				explain: '“wooden bridge” = cây cầu gỗ.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “The _____ is very cold in winter.” (Ngọn núi rất lạnh vào mùa đông.)',
				answer: 'mountain',
				altAnswers: ['peak', 'wind', 'water'],
				hint: 'Gợi ý: m _ _ _ _ _ _ n (ngọn núi)',
				explain: '“mountain” = ngọn núi.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ like / I / reading / books ]',
				answer: 'i like reading books',
				hint: 'Nghĩa: Tôi thích đọc sách.',
				explain: 'Câu đúng: “I like reading books.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “Thank you for your _____.” (Cảm ơn sự giúp đỡ của bạn.)',
				answer: 'help',
				altAnswers: ['kindness', 'support'],
				hint: 'Gợi ý: h _ _ p (sự giúp đỡ)',
				explain: '“Thank you for your help.” là mẫu câu cảm ơn thông dụng.',
			},
			{
				mode: 'free',
				prompt: 'Viết 1 câu tiếng Anh có ít nhất 4 từ giới thiệu bản thân (VD: “I am a young learner.”).',
				minWords: 4,
				hint: 'Cần tối thiểu 4 từ tiếng Anh hoàn chỉnh.',
				explain: 'Hãy viết câu ngắn đủ Chủ ngữ + Động từ, ít nhất 4 từ.',
			},
		],
		inter: [
			{
				mode: 'order',
				prompt: 'Sắp xếp các từ sau thành câu hoàn chỉnh: [ gate / open / the / ancient / words ]',
				answer: 'ancient words open the gate',
				hint: 'Nghĩa: Cổ ngữ mở ra cánh cổng.',
				explain: 'Trật tự đúng (Chủ ngữ + Động từ + Tân ngữ): “Ancient words open the gate.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “He used a healing _____ to restore HP.” (Anh ấy dùng đan dược hồi máu.)',
				answer: 'pill',
				altAnswers: ['potion'],
				hint: 'Gợi ý: p _ _ l (viên đan)',
				explain: '“healing pill” = đan hồi máu (tương ứng vật phẩm Đan Hồi Máu trong game).',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “Review difficult words before the _____.” (Ôn từ khó trước trận chiến.)',
				answer: 'battle',
				altAnswers: ['duel', 'fight', 'exam', 'test'],
				hint: 'Gợi ý: b _ _ _ _ e (trận chiến)',
				explain: '“battle” = trận chiến (hoặc duel/fight).',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ patience / brings / steady / progress ]',
				answer: 'patience brings steady progress',
				hint: 'Nghĩa: Sự kiên nhẫn mang lại tiến bộ vững chắc.',
				explain: 'Câu đúng: “Patience brings steady progress.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “Could you _____ that sentence slowly?” (Bạn có thể nhắc lại câu đó chậm được không?)',
				answer: 'repeat',
				altAnswers: ['read', 'say', 'speak'],
				hint: 'Gợi ý: r _ _ _ _ t (nhắc lại)',
				explain: '“repeat” = lặp lại/nhắc lại.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ the / shield / protects / our / team ]',
				answer: 'the shield protects our team',
				hint: 'Nghĩa: Tấm khiên bảo vệ đội của chúng ta.',
				explain: 'Câu đúng: “The shield protects our team.”',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “We must _____ three herbs before sunset.” (Chúng ta phải thu thập ba thảo dược.)',
				answer: 'gather',
				altAnswers: ['collect', 'find', 'pick'],
				hint: 'Gợi ý: g _ _ _ _ r (thu thập)',
				explain: '“gather” hoặc “collect” = thu thập.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ tiếng Anh còn thiếu: “The bridge is narrow, so walk _____.” (Cầu hẹp nên hãy đi cẩn thận.)',
				answer: 'carefully',
				altAnswers: ['slowly'],
				hint: 'Gợi ý: c _ _ _ _ _ _ _ y (một cách cẩn thận)',
				explain: 'Trạng từ bổ nghĩa cho động từ “walk”: “carefully”.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ master / guided / us / with / wisdom ]',
				answer: 'master guided us with wisdom',
				hint: 'Nghĩa: Sư phụ dẫn dắt chúng ta bằng trí tuệ.',
				explain: 'Câu đúng: “Master guided us with wisdom.”',
			},
			{
				mode: 'free',
				prompt: 'Viết 1 câu tiếng Anh có ít nhất 5 từ về thói quen học tập tốt của bạn.',
				minWords: 5,
				hint: 'Cần tối thiểu 5 từ tiếng Anh hoàn chỉnh.',
				explain: 'VD: “I review five new words every evening before sleep.”',
			},
		],
		adv: [
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ knowledge / is / our / strongest / weapon ]',
				answer: 'knowledge is our strongest weapon',
				hint: 'Nghĩa: Tri thức là vũ khí mạnh nhất của chúng ta.',
				explain: 'Câu đúng: “Knowledge is our strongest weapon.”',
			},
			{
				mode: 'free',
				prompt: 'Viết 1 câu tiếng Anh có ít nhất 5 từ về mục tiêu luyện Cổ Ngữ của bạn (VD: “I practice English every day to become stronger.”).',
				minWords: 5,
				hint: 'Cần tối thiểu 5 từ tiếng Anh hoàn chỉnh.',
				explain: 'Hãy viết câu đủ Chủ ngữ + Động từ + Tân ngữ, ít nhất 5 từ tiếng Anh.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ C1/B2 còn thiếu: “Bamboo is flexible and _____ in storms.” (Tre mềm dẻo và kiên cường trước bão.)',
				answer: 'resilient',
				hint: 'Gợi ý: r _ _ _ _ _ _ _ t (kiên cường)',
				explain: '“resilient” = kiên cường, bật lại mạnh mẽ sau nghịch cảnh.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ B2 còn thiếu: “His answer was too _____, so nobody understood.” (Câu trả lời quá mơ hồ.)',
				answer: 'ambiguous',
				altAnswers: ['vague', 'unclear'],
				hint: 'Gợi ý: a _ _ _ _ _ _ _ s (mơ hồ)',
				explain: '“ambiguous” = mơ hồ, có thể hiểu theo nhiều nghĩa.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ evidence / supports / this / pragmatic / plan ]',
				answer: 'evidence supports this pragmatic plan',
				hint: 'Nghĩa: Bằng chứng ủng hộ kế hoạch thực tế này.',
				explain: '“pragmatic” = thực dụng/thực tế.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ B2 còn thiếu: “We must _____ scarce resources wisely.” (Phân bổ tài nguyên khan hiếm khôn ngoan.)',
				answer: 'allocate',
				altAnswers: ['use', 'manage', 'spend'],
				hint: 'Gợi ý: a _ _ _ _ _ _ e (phân bổ)',
				explain: '“allocate” = phân bổ nguồn lực.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ discipline / turns / daily / effort / into / mastery ]',
				answer: 'discipline turns daily effort into mastery',
				hint: 'Nghĩa: Kỷ luật biến nỗ lực mỗi ngày thành sự tinh thông.',
				explain: 'Cấu trúc “turn A into B” = biến A thành B.',
			},
			{
				mode: 'fill',
				prompt: 'Điền 1 từ B2 còn thiếu: “Fame is often _____, while wisdom endures.” (Danh vọng thường phù du ngắn ngủi.)',
				answer: 'ephemeral',
				altAnswers: ['brief', 'short', 'temporary'],
				hint: 'Gợi ý: e _ _ _ _ _ _ _ l (phù du)',
				explain: '“ephemeral” = thoáng qua, phù du.',
			},
			{
				mode: 'order',
				prompt: 'Sắp xếp thành câu hoàn chỉnh: [ context / helps / us / grasp / subtle / nuance ]',
				answer: 'context helps us grasp subtle nuance',
				hint: 'Nghĩa: Ngữ cảnh giúp chúng ta nắm bắt sắc thái tinh tế.',
				explain: '“grasp subtle nuance” = nắm bắt sắc thái tinh tế.',
			},
			{
				mode: 'free',
				prompt: 'Viết 1 câu phản tư dài ít nhất 8 từ về cách bạn áp dụng tiếng Anh trong thực tế.',
				minWords: 8,
				hint: 'Cần tối thiểu 8 từ tiếng Anh hoàn chỉnh.',
				explain: 'VD: “Listening slowly and repeating aloud helps me speak English much more confidently.”',
			},
		],
	},
}

const cleanTokens = (str) =>
	String(str || '')
		.toLowerCase()
		.replace(/[’']/g, "'")
		.replace(/[^a-z0-9'\s]/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean)

// Chấm phát âm theo từng từ khớp giữa câu mẫu và bản ghi âm Web Speech API
export function scoreSpeechMatch(targetPhrase, spokenTranscript) {
	const rawTarget = String(targetPhrase || '').trim().split(/\s+/).filter(Boolean)
	const spokenList = cleanTokens(spokenTranscript)
	const remaining = new Map()
	for (const s of spokenList) remaining.set(s, (remaining.get(s) || 0) + 1)

	const words = rawTarget.map((orig) => {
		const norm = cleanTokens(orig)[0] || ''
		const cnt = remaining.get(norm) || 0
		const matched = Boolean(norm && cnt > 0)
		if (matched) remaining.set(norm, cnt - 1)
		return { text: orig, matched }
	})

	const totalCount = words.length
	const matchedCount = words.filter((w) => w.matched).length
	const missedWords = words.filter((w) => !w.matched).map((w) => w.text)
	const pct = totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0
	const passed = totalCount > 0 && spokenList.length > 0 && pct >= 60 && matchedCount >= Math.min(2, totalCount)
	return { words, matchedCount, totalCount, pct, passed, missedWords }
}

// Tính bảng thống kê tiến độ CEFR theo 5 vùng + top từ hay sai + 4 kỹ năng
export function computeCefrDashboard({ zoneVocab = {}, leitnerAll = {}, wrongWords = [], academyStats = null, nowMs = Date.now() } = {}) {
	const norm = (s) => String(s || '').trim().toLowerCase()
	const zones = CEFR_ZONES.map((z) => {
		const list = Array.isArray(zoneVocab[z.zone]) ? zoneVocab[z.zone] : []
		let learned = 0
		let mastered = 0
		let due = 0
		for (const w of list) {
			const st = leitnerAll[norm(w?.en)]
			if (st) {
				learned++
				if (Number(st.box || 1) >= 4) mastered++
				if (Number(st.nextDue || 0) <= nowMs) due++
			}
		}
		const total = list.length
		const pct = total > 0 ? Math.round((learned / total) * 100) : 0
		return { zone: z.zone, label: z.label, cefr: z.cefr, total, learned, mastered, due, pct }
	})

	const totalLearned = zones.reduce((sum, z) => sum + z.learned, 0)
	const totalMastered = zones.reduce((sum, z) => sum + z.mastered, 0)
	const totalDue = Object.values(leitnerAll || {}).filter((st) => Number(st?.nextDue || 0) <= nowMs).length

	// Xếp hạng CEFR dựa trên tỉ lệ đã học/thành thạo của từng bậc
	const byZone = Object.fromEntries(zones.map((z) => [z.zone, z]))
	let cefrLevel = 'A1'
	if ((byZone.tang_kinh_cac?.pct || 0) >= 40 || totalLearned >= 45) cefrLevel = 'A2'
	if ((byZone.tuyet_son?.pct || 0) >= 35 || (byZone.ma_vuc?.pct || 0) >= 35 || totalLearned >= 110) cefrLevel = 'B1'
	if ((byZone.thien_gioi?.pct || 0) >= 35 || (totalMastered >= 90 && totalLearned >= 180)) cefrLevel = 'B2'

	const wrongMap = new Map()
	for (const w of wrongWords || []) {
		const key = norm(w?.en)
		if (!key) continue
		const lSt = leitnerAll[key]
		const misses = Math.max(Number(w?.wrongCount || 0), Number(w?.misses || 0), Number(lSt?.wrongCount || 0), 1)
		const prev = wrongMap.get(key)
		if (!prev || misses > prev.misses) {
			wrongMap.set(key, {
				en: w.en,
				vi: w.vi || '',
				ipa: w.ipa || '',
				misses,
				box: Number(lSt?.box || 1),
			})
		}
	}
	const topWrong = [...wrongMap.values()].sort((a, b) => b.misses - a.misses || a.en.localeCompare(b.en)).slice(0, 12)

	const skills = ['listen', 'speak', 'read', 'write'].map((id) => {
		const s = academyStats?.skills?.[id] || { done: 0, right: 0, total: 0 }
		const pct = s.total > 0 ? Math.round((s.right / s.total) * 100) : 0
		return { id, done: s.done || 0, right: s.right || 0, total: s.total || 0, pct }
	})

	return {
		cefrLevel,
		zones,
		totalLearned,
		totalMastered,
		totalDue,
		wrongCount: wrongMap.size,
		topWrong,
		skills,
		streak: academyStats?.streak || 0,
		accuracy: academyStats?.accuracy || 0,
	}
}
