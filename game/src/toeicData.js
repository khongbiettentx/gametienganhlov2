// Ngân hàng 80 bài Luyện Thi TOEIC 4 kỹ năng biên soạn mới 100% sạch bản quyền (4 trình độ × 4 kỹ năng × 5 bài/ô)
// Tương thích 100% schema với ACADEMY_BANK & academyEngine.js (thuần JS — không import DOM/Phaser)

export const TOEIC_LEVELS = [
	{ id: 't350', short: '0–350', label: 'Nền tảng (0–350 · Công sở cơ bản)' },
	{ id: 't550', short: '350–550', label: 'Trung cấp (350–550 · Part 1–2 & Part 5)' },
	{ id: 't700', short: '550–700', label: 'Khá (550–700 · Hội thoại & Email thương mại)' },
	{ id: 't850', short: '700–850+', label: 'Nâng cao (700–850+ · Suy luận & Lập luận)' },
]

export const TOEIC_BANK = {
	"listen": {
		"t350": [
			{
				"part": "Part 1",
				"phrase": "A woman is typing on a laptop at her desk.",
				"options": [
					"Một phụ nữ đang gõ máy tính xách tay tại bàn làm việc.",
					"Một người đàn ông đang sửa máy in trong kho.",
					"Hai nhân viên đang đứng chờ thang máy ở sảnh."
				],
				"correct": 0,
				"explain": "“typing on a laptop at her desk” = gõ laptop tại bàn làm việc (mô tả tranh Part 1)."
			},
			{
				"part": "Part 1",
				"phrase": "Several chairs are arranged around a conference table.",
				"options": [
					"Cửa phòng họp đã đóng chặt từ sáng sớm.",
					"Nhân viên đang dọn tài liệu khỏi kệ sách.",
					"Nhiều chiếc ghế được xếp quanh bàn họp."
				],
				"correct": 2,
				"explain": "“are arranged around” = được sắp xếp xung quanh; “conference table” = bàn họp."
			},
			{
				"part": "Part 2",
				"phrase": "Where is the main reception desk located?",
				"options": [
					"Cuộc họp phòng kinh doanh bắt đầu lúc mấy giờ?",
					"Quầy lễ tân chính nằm ở đâu?",
					"Ai sẽ gửi bảng báo giá cho khách hàng?"
				],
				"correct": 1,
				"explain": "“reception desk” = quầy lễ tân; “located” = tọa lạc/nằm ở."
			},
			{
				"part": "Part 2",
				"phrase": "The morning train to the city center leaves at eight thirty.",
				"options": [
					"Chuyến tàu sáng vào trung tâm thành phố khởi hành lúc 8 giờ 30.",
					"Chuyến bay chiều nay bị hoãn hai tiếng do mưa lớn.",
					"Xe buýt công ty đỗ ở bãi gửi xe phía sau."
				],
				"correct": 0,
				"explain": "“leaves at eight thirty” = rời bến lúc 8:30."
			},
			{
				"part": "Part 1",
				"phrase": "Customers are waiting in line near the ticket counter.",
				"options": [
					"Hành khách đang lấy hành lý trên băng chuyền.",
					"Nhân viên thu ngân đang khóa cửa tiệm.",
					"Khách hàng đang xếp hàng chờ gần quầy vé."
				],
				"correct": 2,
				"explain": "“waiting in line” = xếp hàng chờ; “ticket counter” = quầy bán vé."
			}
		],
		"t550": [
			{
				"part": "Part 2",
				"phrase": "Did you remember to attach the invoice to the email?",
				"options": [
					"Bạn đã đặt phòng khách sạn cho đoàn công tác chưa?",
					"Bạn có nhớ đính kèm hóa đơn vào email chưa?",
					"Hóa đơn tháng trước đã được kế toán duyệt chưa?"
				],
				"correct": 1,
				"explain": "“attach the invoice” = đính kèm hóa đơn."
			},
			{
				"part": "Part 2",
				"phrase": "The quarterly budget meeting has been moved to Thursday afternoon.",
				"options": [
					"Cuộc họp ngân sách quý đã được dời sang chiều thứ Năm.",
					"Bản báo cáo tài chính cần nộp trước thứ Ba tuần sau.",
					"Phòng họp tầng bốn đang bảo trì máy chiếu hôm nay."
				],
				"correct": 0,
				"explain": "“quarterly budget meeting” = họp ngân sách quý; “moved to” = dời sang."
			},
			{
				"part": "Part 3",
				"phrase": "Please wear your visitor badge while walking through the laboratory.",
				"options": [
					"Vui lòng gửi lại chìa khóa tủ đồ trước khi ra về.",
					"Nhân viên mới cần đăng ký vân tay tại phòng nhân sự.",
					"Vui lòng đeo thẻ khách khi đi qua khu phòng thí nghiệm."
				],
				"correct": 2,
				"explain": "“visitor badge” = thẻ khách; “laboratory” = phòng thí nghiệm."
			},
			{
				"part": "Part 3",
				"phrase": "Our supplier promised to deliver the spare parts before Friday noon.",
				"options": [
					"Kho hàng đang thiếu nhân sự kiểm kê cuối tháng.",
					"Nhà cung cấp hứa sẽ giao phụ tùng thay thế trước trưa thứ Sáu.",
					"Khách hàng yêu cầu đổi sang gói vận chuyển hỏa tốc."
				],
				"correct": 1,
				"explain": "“supplier” = nhà cung cấp; “spare parts” = linh kiện/phụ tùng thay thế."
			},
			{
				"part": "Part 4",
				"phrase": "Passengers on flight two zero four should proceed to gate twelve immediately.",
				"options": [
					"Hành khách chuyến bay 204 vui lòng di chuyển tới cửa số 12 ngay lập tức.",
					"Quầy làm thủ tục chuyến bay quốc tế mở cửa lúc 5 giờ sáng.",
					"Hành lý xách tay không được vượt quá bảy ki-lô-gam."
				],
				"correct": 0,
				"explain": "“proceed to gate twelve” = tiến tới cửa lên máy bay số 12."
			}
		],
		"t700": [
			{
				"part": "Part 3",
				"phrase": "We should review the revised contract terms before signing with the distributor.",
				"options": [
					"Đội pháp chế đã hoàn tất thủ tục gia hạn giấy phép kinh doanh.",
					"Nhà phân phối đề xuất tăng chiết khấu cho đơn hàng quý tư.",
					"Chúng ta nên rà soát các điều khoản hợp đồng sửa đổi trước khi ký với nhà phân phối."
				],
				"correct": 2,
				"explain": "“revised contract terms” = điều khoản hợp đồng đã chỉnh sửa; “distributor” = nhà phân phối."
			},
			{
				"part": "Part 4",
				"phrase": "Due to scheduled maintenance, the company portal will be offline from midnight until two.",
				"options": [
					"Hệ thống email nội bộ vừa được nâng cấp tính năng bảo mật hai lớp.",
					"Do bảo trì định kỳ, cổng thông tin công ty sẽ tạm ngưng từ nửa đêm đến 2 giờ sáng.",
					"Nhân viên làm việc từ xa cần cập nhật mật khẩu trước cuối tuần."
				],
				"correct": 1,
				"explain": "“scheduled maintenance” = bảo trì theo lịch; “offline” = tạm ngưng hoạt động."
			},
			{
				"part": "Part 3",
				"phrase": "Although the prototype performed well, manufacturing costs remain higher than projected.",
				"options": [
					"Dù bản mẫu hoạt động tốt, chi phí sản xuất vẫn cao hơn dự kiến.",
					"Bản thiết kế mới giúp giảm một nửa thời gian lắp ráp sản phẩm.",
					"Ban giám đốc đã phê duyệt ngân sách mở rộng dây chuyền sản xuất."
				],
				"correct": 0,
				"explain": "“prototype” = sản phẩm mẫu; “higher than projected” = cao hơn mức dự tính."
			},
			{
				"part": "Part 4",
				"phrase": "All employees who attend the safety workshop will receive a completion certificate.",
				"options": [
					"Khóa đào tạo trực tuyến bắt buộc phải hoàn tất trong vòng bảy ngày.",
					"Trưởng bộ phận sẽ tổng hợp danh sách đăng ký vào cuối ngày hôm nay.",
					"Mọi nhân viên tham dự buổi tập huấn an toàn sẽ nhận chứng chỉ hoàn thành."
				],
				"correct": 2,
				"explain": "“safety workshop” = hội thảo/tập huấn an toàn; “completion certificate” = chứng chỉ hoàn thành."
			},
			{
				"part": "Part 3",
				"phrase": "Could you verify whether the catering service confirmed the vegetarian menu options?",
				"options": [
					"Bạn đặt giúp hai mươi phần ăn trưa cho buổi hội thảo khách hàng nhé?",
					"Bạn kiểm tra giúp xem bên cung cấp tiệc đã xác nhận thực đơn chay chưa nhé?",
					"Thực đơn tiệc cuối năm sẽ được gửi bình chọn qua email nội bộ."
				],
				"correct": 1,
				"explain": "“verify” = xác minh; “catering service” = dịch vụ cung cấp suất ăn/tiệc."
			}
		],
		"t850": [
			{
				"part": "Part 4",
				"phrase": "Despite initial supply bottlenecks, regional revenue surpassed our annual forecast by nine percent.",
				"options": [
					"Tình trạng thiếu linh kiện khiến doanh số quý ba giảm nhẹ so với kế hoạch.",
					"Bộ phận tài chính điều chỉnh tăng chỉ tiêu xuất khẩu cho thị trường châu Á.",
					"Bất chấp nút thắt nguồn cung ban đầu, doanh thu khu vực đã vượt dự báo năm 9%."
				],
				"correct": 2,
				"explain": "“supply bottlenecks” = điểm nghẽn chuỗi cung ứng; “surpassed our annual forecast” = vượt dự báo năm."
			},
			{
				"part": "Part 3",
				"phrase": "Unless the zoning committee grants an exemption, construction on the warehouse annex will stall.",
				"options": [
					"Ủy ban quy hoạch đã thông qua bản vẽ mở rộng bãi đỗ xe tải phía đông.",
					"Trừ phi ủy ban quy hoạch cấp ngoại lệ, việc xây dựng khu nhà kho mở rộng sẽ bị đình trệ.",
					"Dự án kho vận mới dự kiến hoàn thành sớm hơn tiến độ hai tháng."
				],
				"correct": 1,
				"explain": "“grants an exemption” = cấp phép miễn trừ/ngoại lệ; “will stall” = sẽ bị đình trệ."
			},
			{
				"part": "Part 4",
				"phrase": "To curb staff turnover, management introduced flexible hours alongside a transparent promotion track.",
				"options": [
					"Để kiềm chế tỷ lệ nghỉ việc, ban quản lý áp dụng giờ làm linh hoạt cùng lộ trình thăng tiến minh bạch.",
					"Phòng nhân sự đang khảo sát mức độ hài lòng về chế độ thưởng cuối năm.",
					"Chính sách làm việc kết hợp giúp tiết kiệm đáng kể chi phí thuê văn phòng."
				],
				"correct": 0,
				"explain": "“curb staff turnover” = giảm tỷ lệ nhân sự nghỉ việc; “transparent promotion track” = lộ trình thăng tiến minh bạch."
			},
			{
				"part": "Part 3",
				"phrase": "The external auditors flagged a minor discrepancy in how travel reimbursements were categorized.",
				"options": [
					"Nhân viên đi công tác phải nộp hóa đơn bản gốc trong vòng năm ngày làm việc.",
					"Kế toán trưởng đề nghị số hóa toàn bộ quy trình duyệt chi phí lưu trú.",
					"Đơn vị kiểm toán độc lập phát hiện sai lệch nhỏ trong cách phân loại hoàn phí công tác."
				],
				"correct": 2,
				"explain": "“external auditors” = kiểm toán bên ngoài; “travel reimbursements” = hoàn trả chi phí công tác."
			},
			{
				"part": "Part 4",
				"phrase": "Consolidating two overlapping product lines should streamline marketing without alienating loyal subscribers.",
				"options": [
					"Chiến dịch ra mắt sản phẩm mới tập trung thu hút nhóm khách hàng doanh nghiệp nhỏ.",
					"Hợp nhất hai dòng sản phẩm trùng lặp sẽ tinh gọn tiếp thị mà không làm mất lòng khách hàng trung thành.",
					"Công ty dự kiến giữ nguyên mức phí gói thuê bao cao cấp trong năm tới."
				],
				"correct": 1,
				"explain": "“Consolidating” = hợp nhất; “streamline” = tinh gọn; “alienating” = khiến khách hàng quay lưng."
			}
		]
	},
	"speak": {
		"t350": [
			{
				"part": "Part 1 Read Aloud",
				"phrase": "Good morning. Welcome to our downtown branch.",
				"sample": "Good morning. Welcome to our downtown branch.",
				"vi": "Chào buổi sáng. Chào mừng đến chi nhánh trung tâm của chúng tôi.",
				"prompt": "Đọc to câu chào khách hàng tại quầy giao dịch rõ ràng, đúng trọng âm.",
				"situation": "Khi đón khách bước vào chi nhánh văn phòng buổi sáng, câu chào chuẩn nhất là:",
				"choices": [
					"The printer paper is finished yesterday.",
					"Where do you buy that coffee cup?",
					"Good morning. Welcome to our downtown branch."
				],
				"correct": 2,
				"hint": "Nhấn rõ từ “Welcome” và “downtown branch”.",
				"explain": "“downtown branch” = chi nhánh khu trung tâm."
			},
			{
				"part": "Part 2 Picture",
				"phrase": "Two colleagues are reviewing a document together at a desk.",
				"sample": "Two colleagues are reviewing a document together at a desk.",
				"vi": "Hai đồng nghiệp đang cùng nhau xem tài liệu tại một chiếc bàn.",
				"prompt": "Mô tả bức tranh hai nhân viên đang xem tài liệu trên bàn.",
				"situation": "Câu mô tả chính xác bức ảnh hai đồng nghiệp đang trao đổi hồ sơ tại bàn:",
				"choices": [
					"A driver is parking a delivery truck outside.",
					"Two colleagues are reviewing a document together at a desk.",
					"The empty room has no furniture at all."
				],
				"correct": 1,
				"hint": "Dùng thì hiện tại tiếp diễn “are reviewing” cho hành động trong tranh Part 2.",
				"explain": "TOEIC Speaking Part 2 luôn ưu tiên thì hiện tại tiếp diễn khi mô tả hành động đang diễn ra."
			},
			{
				"part": "Part 3 Response",
				"phrase": "I usually commute to work by bus because it is convenient.",
				"sample": "I usually commute to work by bus because it is convenient.",
				"vi": "Tôi thường đi làm bằng xe buýt vì khá tiện lợi.",
				"prompt": "Trả lời nhanh câu hỏi: “How do you usually get to work?”",
				"situation": "Giám khảo hỏi “How do you usually get to work?”, câu trả lời tự nhiên nhất:",
				"choices": [
					"I usually commute to work by bus because it is convenient.",
					"My office opens at eight o’clock on Monday.",
					"Yes, I finished the weekly report last night."
				],
				"correct": 0,
				"hint": "Trả lời thẳng phương tiện + 1 lý do ngắn.",
				"explain": "“commute to work” = đi làm hằng ngày."
			},
			{
				"part": "Part 1 Read Aloud",
				"phrase": "Please turn off your mobile phones before the presentation starts.",
				"sample": "Please turn off your mobile phones before the presentation starts.",
				"vi": "Vui lòng tắt điện thoại di động trước khi bài thuyết trình bắt đầu.",
				"prompt": "Đọc thông báo ngắn trước buổi thuyết trình với ngữ điệu lịch sự.",
				"situation": "Lời nhắc khán giả tắt điện thoại trước khi thuyết trình:",
				"choices": [
					"We ordered twenty lunch boxes for the staff.",
					"The seminar room is painted light blue.",
					"Please turn off your mobile phones before the presentation starts."
				],
				"correct": 2,
				"hint": "Ngắt nhịp nhẹ sau “mobile phones”.",
				"explain": "“turn off” = tắt; “presentation” = bài thuyết trình."
			},
			{
				"part": "Part 3 Response",
				"phrase": "I prefer working in the morning when the office is quiet.",
				"sample": "I prefer working in the morning when the office is quiet.",
				"vi": "Tôi thích làm việc vào buổi sáng khi văn phòng yên tĩnh.",
				"prompt": "Trả lời câu hỏi: “What time of day do you work best?”",
				"situation": "Khi được hỏi khung giờ làm việc hiệu quả nhất trong ngày:",
				"choices": [
					"The cafeteria serves noodles on Fridays.",
					"I prefer working in the morning when the office is quiet.",
					"I bought a new notebook near the station."
				],
				"correct": 1,
				"hint": "Cấu trúc “I prefer + V-ing + when…” rất ăn điểm ở Part 3.",
				"explain": "“prefer working” = thích làm việc hơn."
			}
		],
		"t550": [
			{
				"part": "Part 4 Schedule",
				"phrase": "The keynote speech is scheduled for nine thirty in the main hall.",
				"sample": "The keynote speech is scheduled for nine thirty in the main hall.",
				"vi": "Bài phát biểu chính được lên lịch lúc 9:30 tại hội trường chính.",
				"prompt": "Đọc thông tin lịch hội nghị để trả lời khách mời.",
				"situation": "Khách hỏi thời gian và địa điểm bài phát biểu chính trong lịch hội nghị:",
				"choices": [
					"The keynote speech is scheduled for nine thirty in the main hall.",
					"We ran out of coffee beans during the break.",
					"Please submit your resume by the end of May."
				],
				"correct": 0,
				"hint": "Cấu trúc chuẩn Part 4: “X is scheduled for [time] in [place]”.",
				"explain": "“keynote speech” = bài diễn văn chính; “be scheduled for” = được lên lịch vào lúc."
			},
			{
				"part": "Part 4 Schedule",
				"phrase": "Actually, the afternoon workshop has been canceled due to low enrollment.",
				"sample": "Actually, the afternoon workshop has been canceled due to low enrollment.",
				"vi": "Thực ra, buổi hội thảo chiều đã bị hủy do ít người đăng ký.",
				"prompt": "Đính chính thông tin sai về buổi hội thảo buổi chiều.",
				"situation": "Khi người hỏi tưởng hội thảo chiều vẫn diễn ra nhưng lịch ghi đã hủy:",
				"choices": [
					"Yes, please bring your passport to the hotel.",
					"The workshop starts every morning at six.",
					"Actually, the afternoon workshop has been canceled due to low enrollment."
				],
				"correct": 2,
				"hint": "Mở đầu bằng “Actually,” giúp câu đính chính tự nhiên và lịch sự.",
				"explain": "“low enrollment” = số lượng đăng ký thấp."
			},
			{
				"part": "Part 2 Picture",
				"phrase": "A clerk is handing a receipt to a customer across the counter.",
				"sample": "A clerk is handing a receipt to a customer across the counter.",
				"vi": "Một nhân viên đang đưa biên lai cho khách hàng qua quầy.",
				"prompt": "Mô tả hành động giao dịch giữa nhân viên và khách hàng.",
				"situation": "Mô tả cảnh nhân viên trao hóa đơn cho khách tại quầy thanh toán:",
				"choices": [
					"Several books are stacked on the floor.",
					"A clerk is handing a receipt to a customer across the counter.",
					"The store is closed for renovation today."
				],
				"correct": 1,
				"hint": "Phát âm “receipt” có âm “p” câm (/rɪˈsiːt/).",
				"explain": "“handing a receipt” = đang trao biên lai."
			},
			{
				"part": "Part 3 Response",
				"phrase": "Online shopping saves time and lets me compare prices easily.",
				"sample": "Online shopping saves time and lets me compare prices easily.",
				"vi": "Mua sắm trực tuyến tiết kiệm thời gian và giúp tôi dễ dàng so sánh giá.",
				"prompt": "Trả lời câu hỏi về lợi ích của mua sắm trực tuyến.",
				"situation": "Câu trả lời ngắn gọn nêu 2 lợi ích của việc mua sắm online:",
				"choices": [
					"Online shopping saves time and lets me compare prices easily.",
					"The delivery box arrived broken last Monday.",
					"I never visit the library on weekends."
				],
				"correct": 0,
				"hint": "Nêu 2 ý song song nối bằng “and”.",
				"explain": "“compare prices” = so sánh giá cả."
			},
			{
				"part": "Part 1 Read Aloud",
				"phrase": "Thank you for calling Horizon Tech Support. Please hold for the next agent.",
				"sample": "Thank you for calling Horizon Tech Support. Please hold for the next agent.",
				"vi": "Cảm ơn đã gọi đến Hỗ trợ Kỹ thuật Horizon. Vui lòng giữ máy chờ tổng đài viên tiếp theo.",
				"prompt": "Đọc lời chào tổng đài tự động rõ ràng, tốc độ vừa phải.",
				"situation": "Câu thông báo chuẩn của tổng đài hỗ trợ kỹ thuật:",
				"choices": [
					"The elevator stops only on even floors.",
					"All tickets must be purchased in cash.",
					"Thank you for calling Horizon Tech Support. Please hold for the next agent."
				],
				"correct": 2,
				"hint": "Ngắt câu rõ ở dấu chấm, giữ giọng thân thiện.",
				"explain": "“Please hold” = Vui lòng giữ máy."
			}
		],
		"t700": [
			{
				"part": "Part 5 Opinion",
				"phrase": "I believe remote work boosts productivity because staff spend less time commuting.",
				"sample": "I believe remote work boosts productivity because staff spend less time commuting.",
				"vi": "Tôi tin làm việc từ xa tăng năng suất vì nhân viên tốn ít thời gian đi lại hơn.",
				"prompt": "Nêu quan điểm ủng hộ làm việc từ xa kèm lý do rõ ràng.",
				"situation": "Mở đầu câu trả lời bày tỏ quan điểm ủng hộ làm việc từ xa (Part 5):",
				"choices": [
					"My laptop charger was left in conference room B.",
					"I believe remote work boosts productivity because staff spend less time commuting.",
					"The annual picnic takes place in April."
				],
				"correct": 1,
				"hint": "Công thức Part 5: Quan điểm (“I believe…”) + Lý do (“because…”).",
				"explain": "“boosts productivity” = thúc đẩy năng suất."
			},
			{
				"part": "Part 4 Schedule",
				"phrase": "There are two training sessions left, both led by Ms. Lin in room three hundred.",
				"sample": "There are two training sessions left, both led by Ms. Lin in room three hundred.",
				"vi": "Còn lại hai buổi đào tạo, cả hai đều do cô Lin phụ trách tại phòng 300.",
				"prompt": "Tổng hợp 2 buổi đào tạo còn lại trong bảng lịch.",
				"situation": "Câu tổng hợp gộp 2 mục trùng giảng viên trong lịch đào tạo (Part 4 câu cuối):",
				"choices": [
					"There are two training sessions left, both led by Ms. Lin in room three hundred.",
					"Only one person attended yesterday’s lunch.",
					"Room three hundred has no windows."
				],
				"correct": 0,
				"hint": "Dùng “both led by…” để gộp thông tin mạch lạc.",
				"explain": "“both led by” = cả hai đều do … dẫn dắt."
			},
			{
				"part": "Part 5 Opinion",
				"phrase": "Offering regular training helps companies retain skilled workers in the long run.",
				"sample": "Offering regular training helps companies retain skilled workers in the long run.",
				"vi": "Cung cấp đào tạo thường xuyên giúp doanh nghiệp giữ chân nhân sự giỏi về lâu dài.",
				"prompt": "Lập luận vì sao công ty nên đầu tư đào tạo nhân viên.",
				"situation": "Lập luận thuyết phục về lợi ích đào tạo định kỳ cho doanh nghiệp:",
				"choices": [
					"We painted the reception lobby last winter.",
					"The copy machine needs new black toner.",
					"Offering regular training helps companies retain skilled workers in the long run."
				],
				"correct": 2,
				"hint": "Cụm từ ăn điểm: “retain skilled workers”, “in the long run”.",
				"explain": "“retain” = giữ chân; “in the long run” = về lâu dài."
			},
			{
				"part": "Part 2 Picture",
				"phrase": "In the background, tall glass office buildings overlook a busy street.",
				"sample": "In the background, tall glass office buildings overlook a busy street.",
				"vi": "Ở phía hậu cảnh, những tòa văn phòng bằng kính cao nhìn xuống con phố đông đúc.",
				"prompt": "Mô tả phần hậu cảnh (background) của bức tranh thành phố.",
				"situation": "Câu mô tả phần nền bức ảnh đạt band điểm cao ở Part 2:",
				"choices": [
					"The coffee tastes sweet and warm today.",
					"In the background, tall glass office buildings overlook a busy street.",
					"Everyone agreed to postpone the trip."
				],
				"correct": 1,
				"hint": "Dùng từ chỉ vị trí “In the background” và động từ “overlook”.",
				"explain": "“overlook” = nhìn ra/hướng xuống."
			},
			{
				"part": "Part 3 Response",
				"phrase": "Whenever I face a tight deadline, I prioritize urgent tasks first.",
				"sample": "Whenever I face a tight deadline, I prioritize urgent tasks first.",
				"vi": "Mỗi khi gặp hạn chót gấp, tôi ưu tiên các đầu việc khẩn cấp trước.",
				"prompt": "Chia sẻ cách xử lý khi có deadline gấp.",
				"situation": "Trả lời câu hỏi “How do you handle a tight deadline?”:",
				"choices": [
					"Whenever I face a tight deadline, I prioritize urgent tasks first.",
					"The calendar on the wall is from last year.",
					"We hired two interns for the summer."
				],
				"correct": 0,
				"hint": "Nhấn rõ động từ “prioritize” (/praɪˈɒrətaɪz/).",
				"explain": "“tight deadline” = hạn chót gấp; “prioritize” = sắp xếp ưu tiên."
			}
		],
		"t850": [
			{
				"part": "Part 5 Opinion",
				"phrase": "While automated tools accelerate routine work, human judgment remains vital for complex negotiations.",
				"sample": "While automated tools accelerate routine work, human judgment remains vital for complex negotiations.",
				"vi": "Dù công cụ tự động hóa đẩy nhanh việc lặp lại, phán đoán của con người vẫn thiết yếu trong đàm phán phức tạp.",
				"prompt": "Trình bày lập luận cân bằng 2 chiều về tự động hóa nơi công sở.",
				"situation": "Câu lập luận nhượng bộ đạt điểm tối đa TOEIC Speaking Part 5:",
				"choices": [
					"My keyboard makes too much noise during calls.",
					"While automated tools accelerate routine work, human judgment remains vital for complex negotiations.",
					"The office cafeteria closes at two thirty."
				],
				"correct": 1,
				"hint": "Mệnh đề nhượng bộ “While A, B remains vital…” tạo sức thuyết phục cao.",
				"explain": "“accelerate routine work” = tăng tốc việc thường nhật; “human judgment” = khả năng phán đoán của con người."
			},
			{
				"part": "Part 5 Opinion",
				"phrase": "Transparent communication during organizational changes prevents rumors and builds lasting trust.",
				"sample": "Transparent communication during organizational changes prevents rumors and builds lasting trust.",
				"vi": "Truyền thông minh bạch khi tổ chức thay đổi giúp ngăn tin đồn và xây dựng niềm tin bền vững.",
				"prompt": "Phân tích vai trò của truyền thông nội bộ khi tái cơ cấu công ty.",
				"situation": "Lập luận chuyên sâu về quản trị sự thay đổi trong doanh nghiệp:",
				"choices": [
					"Transparent communication during organizational changes prevents rumors and builds lasting trust.",
					"Please sign the attendance sheet before leaving.",
					"The shuttle bus runs every fifteen minutes."
				],
				"correct": 0,
				"hint": "Nhấn vào cặp động từ đối xứng “prevents rumors” và “builds lasting trust”.",
				"explain": "“organizational changes” = thay đổi cơ cấu tổ chức; “lasting trust” = niềm tin bền vững."
			},
			{
				"part": "Part 5 Opinion",
				"phrase": "Investing in sustainable packaging may raise upfront costs, yet it strengthens brand loyalty.",
				"sample": "Investing in sustainable packaging may raise upfront costs, yet it strengthens brand loyalty.",
				"vi": "Đầu tư bao bì bền vững có thể tăng chi phí ban đầu, nhưng củng cố lòng trung thành thương hiệu.",
				"prompt": "Phản biện lo ngại chi phí khi chuyển sang bao bì thân thiện môi trường.",
				"situation": "Câu cân đối giữa chi phí ngắn hạn và giá trị thương hiệu dài hạn:",
				"choices": [
					"The warehouse door needs a new padlock.",
					"We printed fifty brochures for the trade fair.",
					"Investing in sustainable packaging may raise upfront costs, yet it strengthens brand loyalty."
				],
				"correct": 2,
				"hint": "Dùng cặp “may raise…, yet it strengthens…” để phản biện sắc bén.",
				"explain": "“upfront costs” = chi phí đầu tư ban đầu; “brand loyalty” = sự trung thành thương hiệu."
			},
			{
				"part": "Part 4 Schedule",
				"phrase": "I apologize for the confusion; the board review was relocated to the executive suite.",
				"sample": "I apologize for the confusion; the board review was relocated to the executive suite.",
				"vi": "Tôi xin lỗi vì sự nhầm lẫn; buổi đánh giá của hội đồng đã được chuyển sang phòng điều hành.",
				"prompt": "Xử lý tình huống khách hàng nhận nhầm địa điểm họp.",
				"situation": "Câu xin lỗi chuyên nghiệp kèm cập nhật địa điểm mới:",
				"choices": [
					"The projector bulb burned out two weeks ago.",
					"I apologize for the confusion; the board review was relocated to the executive suite.",
					"Our receptionist speaks three languages fluently."
				],
				"correct": 1,
				"hint": "Ngắt nhẹ ở dấu chấm phẩy để câu nói rõ ràng, điềm tĩnh.",
				"explain": "“relocated to” = được chuyển địa điểm sang."
			},
			{
				"part": "Part 5 Opinion",
				"phrase": "Cross-functional teams solve problems faster by combining diverse expertise under one goal.",
				"sample": "Cross-functional teams solve problems faster by combining diverse expertise under one goal.",
				"vi": "Các nhóm liên phòng ban giải quyết vấn đề nhanh hơn nhờ kết hợp chuyên môn đa dạng vì một mục tiêu chung.",
				"prompt": "Giải thích ưu điểm của làm việc liên phòng ban.",
				"situation": "Lập luận về lợi thế của đội nhóm đa chức năng (cross-functional teams):",
				"choices": [
					"Cross-functional teams solve problems faster by combining diverse expertise under one goal.",
					"The stationery cabinet is locked every evening.",
					"I always check my inbox before nine."
				],
				"correct": 0,
				"hint": "Phát âm rõ “cross-functional” và “diverse expertise”.",
				"explain": "“cross-functional teams” = nhóm liên phòng ban; “diverse expertise” = chuyên môn đa dạng."
			}
		]
	},
	"read": {
		"t350": [
			{
				"part": "Part 5",
				"passage": "Notice: The staff parking lot will close at 7:00 P.M. tonight for cleaning. Please move your vehicle before that time.",
				"vocab": "parking lot (bãi đỗ xe), vehicle (phương tiện/xe cộ), cleaning (dọn vệ sinh)",
				"question": "Why will the staff parking lot close at 7:00 P.M.?",
				"options": [
					"For a holiday party",
					"For building repairs",
					"For a delivery truck",
					"For cleaning"
				],
				"correct": 3,
				"explain": "Thông báo ghi rõ: “will close at 7:00 P.M. tonight for cleaning”."
			},
			{
				"part": "Part 5",
				"passage": "Ms. Tran _____ to the Singapore office next Monday to meet a new client.",
				"vocab": "client (khách hàng), office (văn phòng)",
				"question": "Choose the correct verb form to complete the sentence:",
				"options": [
					"traveling",
					"will travel",
					"traveled",
					"have travel"
				],
				"correct": 1,
				"explain": "Có dấu hiệu tương lai “next Monday” → dùng thì tương lai đơn “will travel”."
			},
			{
				"part": "Part 7",
				"passage": "From: Office Manager. To: All Staff. Fresh coffee and fruit are now available in the third-floor break room every Tuesday morning.",
				"vocab": "available (có sẵn), break room (phòng nghỉ giải lao)",
				"question": "Where can employees find fresh coffee and fruit on Tuesdays?",
				"options": [
					"At the front reception desk",
					"In the basement cafeteria",
					"Outside the main gate",
					"In the third-floor break room"
				],
				"correct": 3,
				"explain": "Email nêu rõ: “available in the third-floor break room every Tuesday morning”."
			},
			{
				"part": "Part 5",
				"passage": "All visitors must sign in _____ the security desk upon arrival.",
				"vocab": "sign in (đăng ký vào cửa), arrival (khi đến nơi)",
				"question": "Select the best preposition for the blank:",
				"options": [
					"between",
					"at",
					"under",
					"into"
				],
				"correct": 1,
				"explain": "Cụm cố định: “at the security desk” (tại bàn bảo vệ)."
			},
			{
				"part": "Part 7",
				"passage": "GreenLeaf Bookstore Sale: Save 20% on all business dictionaries from May 5 to May 12. Show your student or employee ID at checkout.",
				"vocab": "dictionary (từ điển), checkout (quầy thanh toán)",
				"question": "What must shoppers show at checkout to get the discount?",
				"options": [
					"A printed email coupon",
					"A library membership card",
					"A bank receipt",
					"A student or employee ID"
				],
				"correct": 3,
				"explain": "Quảng cáo ghi: “Show your student or employee ID at checkout”."
			}
		],
		"t550": [
			{
				"part": "Part 5",
				"passage": "The marketing team worked _____ to finish the campaign brochure ahead of schedule.",
				"vocab": "brochure (tờ rơi/tài liệu giới thiệu), ahead of schedule (sớm hơn tiến độ)",
				"question": "Choose the grammatically correct word for the blank:",
				"options": [
					"diligent",
					"diligence",
					"diligently",
					"more diligent"
				],
				"correct": 2,
				"explain": "Cần trạng từ “diligently” (chăm chỉ/cần mẫn) bổ nghĩa cho động từ “worked”."
			},
			{
				"part": "Part 6",
				"passage": "Dear Mr. Park, Thank you for ordering our ergonomic desk chairs. Your shipment left our warehouse this morning and should arrive within three business days.",
				"vocab": "ergonomic (công thái học), shipment (lô hàng), business days (ngày làm việc)",
				"question": "What is the main purpose of this message?",
				"options": [
					"To confirm that an order has shipped",
					"To request payment for an overdue bill",
					"To apologize for an out-of-stock item",
					"To invite a customer to a trade show"
				],
				"correct": 0,
				"explain": "Câu “Your shipment left our warehouse this morning” xác nhận đơn hàng đã xuất kho."
			},
			{
				"part": "Part 5",
				"passage": "Please submit your expense receipts _____ Friday so payroll can process reimbursements on time.",
				"vocab": "expense receipt (hóa đơn chi phí), payroll (bộ phận trả lương), reimbursement (hoàn chi phí)",
				"question": "Choose the best word to fill the blank:",
				"options": [
					"during",
					"among",
					"by",
					"since"
				],
				"correct": 2,
				"explain": "“by Friday” = muộn nhất vào thứ Sáu (dùng cho hạn chót nộp bài/giấy tờ)."
			},
			{
				"part": "Part 7",
				"passage": "Memo: Starting June 1, the shuttle bus between West Station and Tech Park will depart every 15 minutes instead of every 30 minutes during peak hours (7:30–9:30 A.M.).",
				"vocab": "depart (khởi hành), peak hours (giờ cao điểm)",
				"question": "What will change on June 1?",
				"options": [
					"Shuttle buses will run more frequently during morning peak hours.",
					"The shuttle route will move to East Station.",
					"Employees will have to pay a monthly bus fare.",
					"Evening shuttle buses will be discontinued."
				],
				"correct": 0,
				"explain": "Chuyển từ 30 phút/chuyến xuống 15 phút/chuyến → chạy thường xuyên hơn (more frequently)."
			},
			{
				"part": "Part 5",
				"passage": "Neither the regional director _____ the assistant managers were able to attend the opening ceremony.",
				"vocab": "regional director (giám đốc khu vực), ceremony (buổi lễ)",
				"question": "Select the correct correlative conjunction:",
				"options": [
					"or",
					"and",
					"nor",
					"but"
				],
				"correct": 2,
				"explain": "Cặp liên từ cố định trong TOEIC Part 5: “Neither A nor B”."
			}
		],
		"t700": [
			{
				"part": "Part 5",
				"passage": "_____ the heavy rain delayed airport departures, all keynote speakers arrived before the panel opened.",
				"vocab": "departure (chuyến khởi hành), panel (tọa đàm)",
				"question": "Choose the connector that best fits the meaning:",
				"options": [
					"Because of",
					"Although",
					"Despite",
					"Therefore"
				],
				"correct": 1,
				"explain": "Sau chỗ trống là một mệnh đề hoàn chỉnh (“the heavy rain delayed…”) mang nghĩa tương phản → dùng “Although”."
			},
			{
				"part": "Part 7",
				"passage": "Notice to Tenants: Window washing on the south tower is scheduled for October 14. Please keep blinds closed and ensure no items rest on exterior ledges. If rain occurs, work will shift to October 16.",
				"vocab": "tenant (người thuê văn phòng), blinds (rèm cửa), exterior ledge (bệ cửa ngoài)",
				"question": "What will happen if it rains on October 14?",
				"options": [
					"Only the lower floors will be cleaned.",
					"Tenants will receive a rent credit.",
					"The south tower entrance will close.",
					"The window washing will be rescheduled to October 16."
				],
				"correct": 3,
				"explain": "Đoạn văn nêu: “If rain occurs, work will shift to October 16”."
			},
			{
				"part": "Part 6",
				"passage": "Once the software update is installed, users will notice a _____ faster checkout flow and clearer inventory alerts.",
				"vocab": "inventory alert (cảnh báo tồn kho), flow (quy trình)",
				"question": "Pick the word that correctly modifies the comparative “faster”:",
				"options": [
					"significant",
					"significantly",
					"significance",
					"signify"
				],
				"correct": 1,
				"explain": "Trạng từ “significantly” dùng để nhấn mạnh tính từ so sánh hơn “faster”."
			},
			{
				"part": "Part 7",
				"passage": "Email: Hi Elena, Thanks for sending the revised catering quote. Because twenty additional guests registered this morning, could you update the estimate for 140 people and confirm whether gluten-free desserts are included?",
				"vocab": "quote (báo giá), estimate (bản dự toán), gluten-free (không chứa gluten)",
				"question": "Why does the writer ask Elena to update the estimate?",
				"options": [
					"The venue changed to a smaller hotel.",
					"The original quote contained a math error.",
					"The event was postponed by one week.",
					"More guests registered for the event."
				],
				"correct": 3,
				"explain": "Lý do rõ ràng trong email: “Because twenty additional guests registered this morning”."
			},
			{
				"part": "Part 5",
				"passage": "The newly hired analyst demonstrated an impressive _____ to interpret complex sales trends accurately.",
				"vocab": "analyst (chuyên viên phân tích), interpret (diễn giải), sales trend (xu hướng bán hàng)",
				"question": "Choose the noun that collocates with “to interpret”:",
				"options": [
					"able",
					"ability",
					"ably",
					"enable"
				],
				"correct": 1,
				"explain": "Cụm danh từ chuẩn TOEIC: “an ability to + V-inf” (khả năng làm gì)."
			}
		],
		"t850": [
			{
				"part": "Part 5",
				"passage": "Had the logistics coordinator _____ the customs paperwork earlier, the shipment would have cleared port on Tuesday.",
				"vocab": "logistics (hậu cần), customs paperwork (chứng từ hải quan), clear port (thông quan)",
				"question": "Select the verb form for this inverted third-conditional sentence:",
				"options": [
					"file",
					"filing",
					"been filing",
					"filed"
				],
				"correct": 3,
				"explain": "Đảo ngữ câu điều kiện loại 3: “Had + S + V3/ed, S + would have + V3/ed” → “filed”."
			},
			{
				"part": "Part 7",
				"passage": "Press Release: Meridian Solar announced today that it will retrofit three aging factories with rooftop panels over the next 18 months. While capital spending will rise temporarily, executives project annual energy bills will drop by 32% once installation concludes.",
				"vocab": "retrofit (nâng cấp lắp thêm), capital spending (chi tiêu vốn), conclude (hoàn tất)",
				"question": "What is implied about Meridian Solar’s short-term finances?",
				"options": [
					"Its energy bills have already dropped by 32% this quarter.",
					"Its capital expenditures will temporarily increase before energy savings begin.",
					"It plans to close three older factories permanently.",
					"It borrowed funds from the city government for solar research."
				],
				"correct": 1,
				"explain": "Paraphrase trực tiếp từ “While capital spending will rise temporarily, executives project annual energy bills will drop…”."
			},
			{
				"part": "Part 5",
				"passage": "The compliance officer recommended that every branch _____ an independent data audit before launching the mobile app.",
				"vocab": "compliance officer (chuyên viên tuân thủ), data audit (kiểm tra dữ liệu)",
				"question": "Choose the subjunctive verb form required after “recommended that”:",
				"options": [
					"conducts",
					"conducted",
					"conducting",
					"conduct"
				],
				"correct": 3,
				"explain": "Thức giả định (Subjunctive): “recommend/insist/suggest + that + S + V-nguyên thể không chia” → “conduct”."
			},
			{
				"part": "Part 7",
				"passage": "Internal Review: Customer wait times fell by 40% after we introduced callback scheduling. However, satisfaction scores plateaued because agents lacked authority to issue refunds above $50 without supervisor approval.",
				"vocab": "plateau (chững lại), authority (thẩm quyền), supervisor (quản lý trực tiếp)",
				"question": "According to the review, why did customer satisfaction stop rising?",
				"options": [
					"The callback system frequently dropped phone calls.",
					"Agents could not approve larger refunds on their own.",
					"Wait times increased during evening shifts.",
					"Customers preferred email support over phone calls."
				],
				"correct": 1,
				"explain": "“lacked authority to issue refunds above $50 without supervisor approval” = không tự duyệt hoàn tiền lớn được."
			},
			{
				"part": "Part 6",
				"passage": "The board praised the design division for delivering a durable product _____ strict budget ceilings.",
				"vocab": "durable (bền bỉ), budget ceiling (trần ngân sách)",
				"question": "Choose the most precise prepositional phrase:",
				"options": [
					"upon",
					"beside",
					"onto",
					"within"
				],
				"correct": 3,
				"explain": "Cụm từ thương mại chuẩn: “within budget / within strict budget ceilings” (trong phạm vi ngân sách cho phép)."
			}
		]
	},
	"write": {
		"t350": [
			{
				"part": "Part 1 Sentence",
				"mode": "order",
				"prompt": "Sắp xếp thành câu mô tả tranh: [ desk / sitting / the / man / is / at / a ]",
				"answer": "the man is sitting at a desk",
				"hint": "Chủ ngữ + is + V-ing + vị trí.",
				"explain": "Cấu trúc mô tả tranh Part 1 Writing: “The man is sitting at a desk.”"
			},
			{
				"part": "Part 1 Fill",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: Please send the monthly _____ before 5 P.M. (báo cáo)",
				"answer": "report",
				"altAnswers": [
					"reports"
				],
				"hint": "Bắt đầu bằng “r”, nghĩa là báo cáo.",
				"explain": "“monthly report” = báo cáo hằng tháng."
			},
			{
				"part": "Part 2 Email",
				"mode": "order",
				"prompt": "Sắp xếp câu mở đầu email: [ your / thank / for / you / email / quick ]",
				"answer": "thank you for your quick email",
				"hint": "Cảm ơn vì email phản hồi nhanh của bạn.",
				"explain": "Mẫu câu mở đầu email công sở cực kỳ thông dụng trong TOEIC Writing Part 2."
			},
			{
				"part": "Part 1 Fill",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: The meeting room is on the second _____. (tầng lầu)",
				"answer": "floor",
				"hint": "Từ 5 chữ cái nghĩa là tầng nhà.",
				"explain": "“on the second floor” = ở tầng hai."
			},
			{
				"part": "Part 2 Email",
				"mode": "free",
				"prompt": "Viết 1 câu email ngắn (ít nhất 5 từ) xác nhận bạn sẽ tham dự cuộc họp ngày mai (gợi ý: confirm, meeting, tomorrow).",
				"answer": "I confirm that I will attend the meeting tomorrow.",
				"minWords": 5,
				"hint": "Ví dụ: I can attend the meeting tomorrow morning.",
				"explain": "Trong Part 2, câu xác nhận lịch họp cần rõ ràng, lịch sự và đúng thì tương lai.",
				"keywords": [
					{
						"en": "confirm",
						"vi": "xác nhận"
					},
					{
						"en": "attend",
						"vi": "tham dự"
					},
					{
						"en": "meeting",
						"vi": "cuộc họp"
					},
					{
						"en": "tomorrow",
						"vi": "ngày mai"
					}
				]
			}
		],
		"t550": [
			{
				"part": "Part 1 Sentence",
				"mode": "order",
				"prompt": "Sắp xếp câu công sở: [ before / review / the / please / contract / signing ]",
				"answer": "please review the contract before signing",
				"hint": "Câu mệnh lệnh lịch sự bắt đầu bằng “Please”.",
				"explain": "“Please review the contract before signing.” = Vui lòng xem kỹ hợp đồng trước khi ký."
			},
			{
				"part": "Part 2 Email",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: Could you please _____ our flight reservation for Tuesday? (xác nhận)",
				"answer": "confirm",
				"hint": "Động từ bắt đầu bằng “c”, nghĩa là xác nhận.",
				"explain": "“confirm a reservation” = xác nhận đặt chỗ."
			},
			{
				"part": "Part 1 Sentence",
				"mode": "order",
				"prompt": "Sắp xếp câu mô tả văn phòng: [ boxes / stacking / the / worker / is / warehouse / in / the ]",
				"answer": "the worker is stacking boxes in the warehouse",
				"hint": "Người công nhân đang xếp thùng hàng trong nhà kho.",
				"explain": "“stacking boxes in the warehouse” là cụm mô tả rất quen thuộc ở TOEIC Writing Part 1."
			},
			{
				"part": "Part 2 Email",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: I have attached the updated _____ to this message. (lịch trình)",
				"answer": "schedule",
				"altAnswers": [
					"agenda",
					"itinerary"
				],
				"hint": "Danh từ 8 chữ cái bắt đầu bằng “s” nghĩa là lịch trình.",
				"explain": "“updated schedule” = lịch trình đã cập nhật."
			},
			{
				"part": "Part 2 Email",
				"mode": "free",
				"prompt": "Viết 1 câu email (ít nhất 6 từ) đề nghị dời lịch họp sang chiều thứ Năm vì bận tiếp khách.",
				"answer": "Could we reschedule our meeting to Thursday afternoon because I have a client visit?",
				"minWords": 6,
				"hint": "Dùng “Could we reschedule…?” để thể hiện sự chuyên nghiệp.",
				"explain": "Đề nghị đổi lịch trong TOEIC Part 2 cần lịch sự + nêu lý do ngắn gọn.",
				"keywords": [
					{
						"en": "reschedule",
						"vi": "dời lịch"
					},
					{
						"en": "Thursday",
						"vi": "thứ Năm"
					},
					{
						"en": "afternoon",
						"vi": "buổi chiều"
					},
					{
						"en": "client",
						"vi": "khách hàng"
					}
				]
			}
		],
		"t700": [
			{
				"part": "Part 2 Email",
				"mode": "order",
				"prompt": "Sắp xếp câu phản hồi khiếu nại: [ delay / apologize / we / sincerely / for / the / shipping ]",
				"answer": "we sincerely apologize for the shipping delay",
				"hint": "Chúng tôi chân thành xin lỗi vì sự chậm trễ giao hàng.",
				"explain": "“We sincerely apologize for…” là cấu trúc chuẩn mực khi xử lý khiếu nại khách hàng."
			},
			{
				"part": "Part 2 Email",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: Please let me know if you require any _____ assistance. (thêm/bổ sung)",
				"answer": "further",
				"altAnswers": [
					"additional"
				],
				"hint": "Từ 7 chữ cái bắt đầu bằng “f” đi với “assistance”.",
				"explain": "“if you require any further assistance” = nếu bạn cần hỗ trợ thêm."
			},
			{
				"part": "Part 3 Essay",
				"mode": "order",
				"prompt": "Sắp xếp câu chủ đề bài luận: [ teamwork / clear / improves / communication / workplace / in / the ]",
				"answer": "clear communication improves teamwork in the workplace",
				"hint": "Giao tiếp rõ ràng giúp cải thiện tinh thần làm việc nhóm tại công sở.",
				"explain": "Câu chủ đề ngắn gọn, súc tích giúp đoạn thân bài TOEIC Part 3 dễ ăn điểm mạch lạc."
			},
			{
				"part": "Part 2 Email",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: We offer a full _____ within thirty days of purchase. (hoàn tiền)",
				"answer": "refund",
				"hint": "Danh từ 6 chữ cái bắt đầu bằng “r” nghĩa là khoản hoàn tiền.",
				"explain": "“offer a full refund” = hoàn tiền 100%."
			},
			{
				"part": "Part 3 Essay",
				"mode": "free",
				"prompt": "Viết 1 câu lập luận (ít nhất 8 từ) giải thích vì sao doanh nghiệp nên cho nhân viên làm việc linh hoạt.",
				"answer": "Flexible schedules help employees balance personal responsibilities and remain more productive at work.",
				"minWords": 8,
				"hint": "Gợi ý từ khóa: flexible, employees, balance, productive.",
				"explain": "Bài luận Part 3 đánh giá cao câu ghép có nguyên nhân – kết quả rõ ràng.",
				"keywords": [
					{
						"en": "flexible",
						"vi": "linh hoạt"
					},
					{
						"en": "employees",
						"vi": "nhân viên"
					},
					{
						"en": "balance",
						"vi": "cân bằng"
					},
					{
						"en": "productive",
						"vi": "năng suất"
					}
				]
			}
		],
		"t850": [
			{
				"part": "Part 3 Essay",
				"mode": "order",
				"prompt": "Sắp xếp câu học thuật: [ innovation / long-term / drives / growth / sustained / investment / in ]",
				"answer": "sustained investment in innovation drives long-term growth",
				"hint": "Đầu tư bền bỉ vào đổi mới thúc đẩy tăng trưởng dài hạn.",
				"explain": "Cụm danh từ học thuật “sustained investment in innovation” nâng tầm bài luận TOEIC 800+."
			},
			{
				"part": "Part 2 Email",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: To _____ any disruption, the server migration will occur overnight. (giảm thiểu)",
				"answer": "minimize",
				"altAnswers": [
					"minimise",
					"reduce",
					"prevent"
				],
				"hint": "Động từ 8 chữ cái bắt đầu bằng “m” nghĩa là giảm tối thiểu.",
				"explain": "“minimize any disruption” = hạn chế tối đa mọi gián đoạn."
			},
			{
				"part": "Part 3 Essay",
				"mode": "order",
				"prompt": "Sắp xếp câu phản biện: [ although / costly / initially / training / reduces / errors / expensive ]",
				"answer": "although initially costly training reduces expensive errors",
				"hint": "Mặc dù ban đầu tốn kém, đào tạo giúp giảm các sai sót đắt giá.",
				"explain": "Cấu trúc rút gọn “Although initially costly, …” tạo sự sắc sảo ở mức điểm 850+."
			},
			{
				"part": "Part 3 Essay",
				"mode": "fill",
				"prompt": "Điền 1 từ phù hợp: Companies must _____ clear metrics to evaluate remote performance fairly. (thiết lập)",
				"answer": "establish",
				"altAnswers": [
					"set",
					"define"
				],
				"hint": "Động từ 9 chữ cái bắt đầu bằng “e” nghĩa là thiết lập.",
				"explain": "“establish clear metrics” = thiết lập các chỉ số đo lường rõ ràng."
			},
			{
				"part": "Part 3 Essay",
				"mode": "free",
				"prompt": "Viết 1 câu lập luận nâng cao (ít nhất 10 từ) dùng mệnh đề nhượng bộ (“Although/While…”) về vai trò của đào tạo ngoại ngữ trong doanh nghiệp.",
				"answer": "Although language training requires time and funding, it enables teams to collaborate seamlessly with global clients.",
				"minWords": 10,
				"hint": "Bắt đầu bằng “Although…” hoặc “While…” để thể hiện tư duy hai chiều.",
				"explain": "Câu phức nhượng bộ kết hợp từ vựng thương mại chính xác là tiêu chuẩn TOEIC Writing mức cao.",
				"keywords": [
					{
						"en": "although",
						"vi": "mặc dù"
					},
					{
						"en": "training",
						"vi": "đào tạo"
					},
					{
						"en": "collaborate",
						"vi": "hợp tác"
					},
					{
						"en": "global",
						"vi": "toàn cầu"
					}
				]
			}
		]
	}
}
