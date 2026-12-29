// Hệ thống 5 phân khu Thế Giới Mở 16.384 × 12.288 px
// Tái cấu trúc theo 4 quy luật bố cục Khế Linh Đạo:
//   1. Sân gạch/đá chữ nhật đối xứng (Courtyard Grid) — mỗi công trình ngồi gọn trên sân bo viền.
//   2. Đường trục liên thông (Connected Road Network) — rộng 144px nối thẳng Bệ Truyền Tống → Cửa công trình → Cầu → Cổng.
//   3. Ranh giới tự nhiên & Khung nhìn kín (Framing) — khoảng cách giữa các sân gọn 320–384 px, 2 sông + cầu đá tách khu.
//   4. Đặt NPC & đạo cụ bám cạnh (Anchor Rule).

export const OW_W = 16384
export const OW_H = 12288

// Tọa độ chuẩn của 2 sông dọc chia khu Đông-Tây (áp dụng đồng bộ 6 vùng)
export const ESTATE_RIVER_WEST_X = 5472
export const ESTATE_RIVER_WEST_HW = 80
export const ESTATE_RIVER_EAST_X = 7552
export const ESTATE_RIVER_EAST_HW = 96
export const ESTATE_BOUNDS = { x0: 3456, y0: 3648, x1: 9344, y1: 8000 }
export const ESTATE_MINIMAP_BOUNDS = { x0: 3456, y0: 3648, x1: 9344, y1: 8000 }

// 5 ô sân chữ nhật chuẩn (mỗi cặp kề nhau cách nhau 320–384 px)
const SLOT_WEST_STD = {
	courtyard: { x0: 4096, y0: 5248, x1: 5312, y1: 6336 },
	teleport: { x: 4704, y: 5824 },
	bounds: { x0: 3840, y0: 5056, x1: 5408, y1: 6528 },
}
const SLOT_WEST_VILLAGE = {
	courtyard: { x0: 3712, y0: 5056, x1: 5312, y1: 6528 },
	teleport: { x: 4512, y: 5792 },
	bounds: { x0: 3520, y0: 4864, x1: 5408, y1: 6720 },
}
const SLOT_NW = {
	courtyard: { x0: 5632, y0: 3968, x1: 7168, y1: 4928 },
	teleport: { x: 6400, y: 4544 },
	bounds: { x0: 5440, y0: 3712, x1: 7360, y1: 5056 },
}
const SLOT_CENTER = {
	courtyard: { x0: 5632, y0: 5248, x1: 7360, y1: 6400 },
	teleport: { x: 6496, y: 5824 },
	bounds: { x0: 5536, y0: 5120, x1: 7456, y1: 6528 },
}
const SLOT_SOUTH = {
	courtyard: { x0: 5632, y0: 6720, x1: 7296, y1: 7680 },
	teleport: { x: 6464, y: 7200 },
	bounds: { x0: 5440, y0: 6592, x1: 7424, y1: 7936 },
}
const SLOT_EAST = {
	courtyard: { x0: 7744, y0: 5120, x1: 9024, y1: 6400 },
	teleport: { x: 8384, y: 5792 },
	bounds: { x0: 7680, y0: 4864, x1: 9344, y1: 6656 },
}

const cloneSlot = (s) => ({
	courtyard: { ...s.courtyard },
	teleport: { ...s.teleport },
	bounds: { ...s.bounds },
})

const steleAt = (s, dx = 288, dyFromBottom = 80) => ({
	x: Math.min(s.courtyard.x1 - 96, s.teleport.x + dx),
	y: s.courtyard.y1 - dyFromBottom,
})

export const ZONE_SUBZONES = {
	son_mon: [
		{
			id: 'sm_plaza',
			name: 'Quảng Trường Chính Điện',
			desc: 'Sân đá chữ nhật đối xứng trước Cổng Sơn Môn nơi Sư phụ Huyền Chân đón tân đệ tử.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_STD),
			stele: { ...steleAt(SLOT_WEST_STD, 288, 72), title: 'Bia Khởi Nguyên Sơn Môn', lines: ['“Mỗi Cổ Ngữ ghi nhớ là một tia linh quang xua tan bóng tối Vô Tự.”', 'Nhấn [F] bật Ngự Kiếm Phi Hành để lướt nhanh giữa 5 phân khu!'] },
		},
		{
			id: 'sm_academy',
			name: 'Học Viện Cổ Ngữ',
			desc: 'Sân học rợp bóng tùng đào phía Bắc, nơi cất giữ Sổ Từ Vựng và Bia Luyện 4 Kỹ Năng.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Bia Học Viện Đường', lines: ['Luyện Nghe · Nói · Đọc · Viết mỗi ngày để tăng tỉ lệ bạo kích.', 'Nhấn [E] tại Học Viện Đường để mở Sổ Từ Vựng.'] },
		},
		{
			id: 'sm_forge',
			name: 'Rèn Phường & Chợ Sơn Môn',
			desc: 'Quảng trường trung tâm bên bờ sông với lò lửa đỏ rực, tiệm đan dược và 3 sạp chợ.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Phường Rèn Cổ', lines: ['Thợ rèn Sơn Môn nhận rèn thiết kiếm và đổi đan dược hồi xuân.', 'Trang bị 8 ô trong Túi đồ [I] đổi ngoại hình thật & tăng Lực chiến.'] },
		},
		{
			id: 'sm_dojo',
			name: 'Võ Đường Luyện Công',
			desc: 'Sân diễn võ phía Nam nơi đệ tử thử nghiệm combo chiêu thức và luyện thẻ từ vựng.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Diễn Võ Trường', lines: ['Nơi thử sức Boss Mẫu, Thủ Thành gõ từ và Ghép Cặp lật thẻ.', 'Đúng 3 câu liên tiếp được thưởng thêm +1 Linh Khí!'] },
		},
		{
			id: 'sm_tower',
			name: 'Tháp Thử Thách & Thác 3 Tầng',
			desc: 'Khu Đông bên kia cầu đá vòm với Tháp 5 Tầng uy nghi và Thác 3 Tầng hùng vĩ.',
			recLevel: 'Thử thách',
			safe: true,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Tháp & Thác 3 Tầng', lines: ['Tiếng Thác 3 Tầng ngân vang như lời nhắc về năm vùng đất bị mất chữ.', 'Bước vào Điện Thử Thách để khiêu chiến Phục Thù hoặc Vô Tận.'] },
		},
	],
	truc_lam: [
		{
			id: 'tl_village',
			name: 'Làng Trúc',
			desc: 'Ngôi làng 8 mái nhà quây quần quanh sân giếng đá cổ và Bệ Truyền Tống.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_VILLAGE),
			stele: { x: SLOT_WEST_VILLAGE.teleport.x + 256, y: SLOT_WEST_VILLAGE.courtyard.y1 - 80, title: 'Bia Làng Không Tên', lines: ['“Khi người làng quên tên cái giếng, cả rừng tre cũng lặng gió.”', 'Gặp Trưởng làng Lâm, Tiểu thương Hạnh và Thợ giấy Mộc để nhận manh mối.'] },
		},
		{
			id: 'tl_deep_forest',
			name: 'Rừng Trúc Sâu',
			desc: 'Khu rừng trúc rậm phía Bắc qua cầu gỗ, ẩn giấu ngách báu vật sau bụi tre cổ thụ.',
			recLevel: 'Cấp 1–4',
			safe: false,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Mộc Thạch Rừng Sâu', lines: ['Dấu chân Xà Yêu và Hoa Ăn Thịt hằn sâu quanh lối mòn phía Bắc.', 'Tìm kỹ sau bụi tre rậm — có rương báu cổ của kẻ lữ hành xưa!'] },
		},
		{
			id: 'tl_stream',
			name: 'Suối Ngọc & Thác Đổ',
			desc: 'Sân đá trung tâm kẹp giữa hai con sông ngọc nối liền bằng cầu tre cổ kính.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Suối Ngọc', lines: ['Hai con sông trong xanh chỉ qua được bằng cầu tre — nơi Ông câu cá thả cần.', 'Vượt qua cầu Đông là Miếu Cổ Trúc Yêu Vương.'] },
		},
		{
			id: 'tl_swamp',
			name: 'Đầm Sương Độc',
			desc: 'Sân nhà sàn phía Nam đầy chướng khí Độc và quái vật ẩn nấp dọc lối ra cầu.',
			recLevel: 'Cấp 3–6',
			safe: false,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Cảnh Báo Đầm Sương', lines: ['Quái hệ Độc sợ chiêu hệ Lôi (130% sát thương)!', 'Chuẩn bị Đan Hồi Xuân trước khi tiến sâu.'] },
		},
		{
			id: 'tl_shrine',
			name: 'Miếu Cổ Trúc Yêu Vương',
			desc: 'Miếu đá phủ rêu phía Đông bên kia cầu, nơi Trúc Yêu Vương trấn giữ Cổ Ấn đầu tiên.',
			recLevel: 'Boss · Cấp 5+',
			safe: false,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Miếu Trúc Cổ', lines: ['Trúc Yêu Vương dựng khiên ở 2 pha — dùng kỹ năng Nghe để phá khiên!', 'Đánh bại Boss để mở lối tiến sang Tàng Kinh Các.'] },
		},
	],
	tang_kinh_cac: [
		{
			id: 'tk_lobby',
			name: 'Tiền Sảnh Thủ Thư',
			desc: 'Sân đại điện lát gỗ ấm áp đèn lồng đỏ, nơi Thủ thư An quản lý vạn quyển kinh thư.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_STD),
			stele: { ...steleAt(SLOT_WEST_STD, 288, 72), title: 'Biển Nội Quy Thư Viện', lines: ['Giữ im lặng nơi kinh các — mỗi chữ đánh mất đều hồi sinh bằng tri thức.', 'Gặp Thủ thư An nhận nhiệm vụ sắp xếp sách quá hạn.'] },
		},
		{
			id: 'tk_east_wing',
			name: 'Gian Đông Kệ Sách Cổ',
			desc: 'Khu kệ gỗ trầm phía Bắc chứa bí kíp nhập môn và chiếc kệ xoay bí mật.',
			recLevel: 'Cấp 6–9',
			safe: true,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Bia Gian Đông', lines: ['Bà quét sân thì thầm kệ sách thứ ba có thể xoay mở.', 'Hãy tìm đủ trang kinh rơi quanh các kệ cổ!'] },
		},
		{
			id: 'tk_west_wing',
			name: 'Gian Tây Bàn Chép Kinh',
			desc: 'Sân đọc trung tâm giữa hai kênh ngọc với bàn trà, nghiên mực cổ và ánh nắng vàng.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Đọc Chậm', lines: ['“Đọc chậm hai dòng hiểu trọn nghĩa — vội lật trang chữ bay mất.”', 'Chạm Bàn Đọc Cổ Ngữ để luyện Reading.'] },
		},
		{
			id: 'tk_courtyard',
			name: 'Sân Trong Hồ Sen & Thác Non Bộ',
			desc: 'Khoảng sân thư thái phía Nam với hồ sen cá chép, Thuỷ Đình và cầu hành lang.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Liên Trì Thư Viện', lines: ['Hoa sen nở theo hơi thở của người chăm đọc sách.', 'Đi theo cầu hành lang qua Đông để tới Tầng Mật.'] },
		},
		{
			id: 'tk_secret',
			name: 'Tầng Mật Kinh Văn',
			desc: 'Khu vực cấm phía Đông bên kia cầu ngọc, nơi Boss Tàng Kinh Hộ Pháp trấn giữ.',
			recLevel: 'Boss · Cấp 10+',
			safe: false,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Phong Ấn Tầng Mật', lines: ['Tàng Kinh Hộ Pháp mang hệ Lôi — hệ Băng khắc chế hiệu quả nhất!', 'Đọc kỹ để phá khiên hộ thân của Hộ Pháp.'] },
		},
	],
	tuyet_son: [
		{
			id: 'ts_camp',
			name: 'Trại Chân Núi',
			desc: 'Sân trại tròn 6 lều ấm áp lửa trại cam giữa tuyết trắng và cầu băng phía Đông.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_STD),
			stele: { ...steleAt(SLOT_WEST_STD, 288, 72), title: 'Bia Trại Chân Núi', lines: ['Đội trưởng Sơn và Y sĩ Tuyết giữ lửa sưởi ấm cả vùng băng tuyết.', 'Nhấn [F] bật Ngự Kiếm để bay nhanh qua Sườn Thông Tuyết!'] },
		},
		{
			id: 'ts_slope',
			name: 'Sườn Thông Tuyết',
			desc: 'Sân chòi gỗ phía Bắc bao quanh bởi rừng thông tuyết và đàn Hàn Băng Bạch Lang.',
			recLevel: 'Cấp 12–15',
			safe: false,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Bia Đường Dốc Tuyết', lines: ['Cẩn thận những con Bạch Lang tuần tra — tốc độ TU rất nhanh!', 'Tìm kỹ góc Bắc rừng thông để thấy Hang Băng ẩn.'] },
		},
		{
			id: 'ts_cave',
			name: 'Hang Băng Pha Lê & Thác Băng',
			desc: 'Sân hồ băng pha lê phía Nam cùng thác băng và đàn yak trú ngụ.',
			recLevel: 'Cấp 13–16',
			safe: false,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Hồ Pha Lê', lines: ['Dưới lớp băng trong suốt vang lên giai điệu cổ của Tuyết Sơn.', 'Thu thập đủ 6 Tinh Thể Băng để rèn trang bị chống rét.'] },
		},
		{
			id: 'ts_bridge',
			name: 'Cầu Treo Vực Sâu',
			desc: 'Quảng trường trung tâm đặt Đài Nghe Cổ Ngữ nối hai đầu Cầu Treo vượt vực băng.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Đài Nghe Cổ Ngữ', lines: ['Gió rít qua vực sâu mang theo âm thanh bị đóng băng.', 'Chạm Đài Nghe Cổ Ngữ luyện Listening trước khi lên Đỉnh Long.'] },
		},
		{
			id: 'ts_peak',
			name: 'Đỉnh Long Tuyết',
			desc: 'Đài tế băng 4 cột rồng phía Đông bên kia cầu treo — lãnh địa Băng Long.',
			recLevel: 'Boss · Cấp 16+',
			safe: false,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Đỉnh Long Tuyết', lines: ['Băng Long mang hệ Băng — chiêu hệ Hỏa khắc chế cực mạnh!', 'Lắng nghe chính xác để phá giáp băng của Long Vương.'] },
		},
	],
	ma_vuc: [
		{
			id: 'mv_gate',
			name: 'Cổng Đổ Nát',
			desc: 'Sân trại lưu vong phía Tây với 3 lều và cổng đá đổ nát dẫn qua cầu dung nham.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_STD),
			stele: { ...steleAt(SLOT_WEST_STD, 288, 72), title: 'Bia Lưu Vong Ma Vực', lines: ['“Khi một chữ ‘tiến’ bị đảo thành ‘lùi’, cả đội quân tan vỡ.”', 'Chuẩn bị tinh thần trước khi vượt cầu đá sang Lò Đảo Nghĩa.'] },
		},
		{
			id: 'mv_lava',
			name: 'Đồng Dung Nham Chảy',
			desc: 'Sân khai đá phía Nam sát dòng dung nham đỏ rực và thác lửa.',
			recLevel: 'Cấp 18–21',
			safe: false,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Khe Dung Nham', lines: ['Nhiệt lượng lòng đất làm Hỏa Quỷ trở nên hung hãn.', 'Qua cầu đá lớn để tránh dòng dung nham sôi sục.'] },
		},
		{
			id: 'mv_village',
			name: 'Làng Nguyền Cháy Rụi',
			desc: 'Sân làng cháy 6 công trình phía Bắc từng bị Vô Tự bẻ cong câu chữ.',
			recLevel: 'Cấp 19–22',
			safe: false,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Bia Làng Nguyền', lines: ['Tìm Hồn đứa trẻ và Thầy đồng để nghe sự thật về Vô Tự.', 'Chú ý ngách ẩn phía Đông khu tàn tích.'] },
		},
		{
			id: 'mv_furnace',
			name: 'Lò Đảo Nghĩa',
			desc: 'Quảng trường trung tâm đặt Đại Lò Đảo Nghĩa giữa hai dòng sông nham thạch.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Đảo Nghĩa', lines: ['“Black khác White, Rise khác Fall — giữ vững nghĩa gốc!”', 'Qua cầu Đông là Điện Ma Long.'] },
		},
		{
			id: 'mv_hall',
			name: 'Điện Ma Long',
			desc: 'Điện hắc diện thạch phía Đông bên kia cầu đá nơi Ma Long canh giữ bí mật Huyền Chân.',
			recLevel: 'Boss · Cấp 22+',
			safe: false,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Điện Ma Long', lines: ['Ma Long mang hệ Hỏa — khắc chế bằng chiêu hệ Độc hoặc Băng!', 'Hạ Ma Long để mở cánh cổng vàng lên Thiên Giới.'] },
		},
	],
	thien_gioi: [
		{
			id: 'tg_steps',
			name: 'Bậc Mây Đăng Tiên',
			desc: 'Sân bạch ngọc viền vàng đón khách phi thăng với 3 đình đài đối xứng.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_WEST_STD),
			stele: { ...steleAt(SLOT_WEST_STD, 288, 72), title: 'Bia Đăng Tiên', lines: ['Mỗi bước chân lên mây đều được ghi lại trong cuốn Sổ Trời.', 'Nhấn [F] Ngự Kiếm bay qua cầu bạch ngọc tới Đỉnh Trang Cuối!'] },
		},
		{
			id: 'tg_garden',
			name: 'Vườn Đào Tiên',
			desc: 'Sân đào tiên phía Bắc rợp sắc hồng với Nhà vườn và Đình hái đào.',
			recLevel: 'Cấp 24–26',
			safe: false,
			...cloneSlot(SLOT_NW),
			stele: { ...steleAt(SLOT_NW, -288, 72), title: 'Bia Vườn Đào', lines: ['Hoa đào tiên nở rộ khi nghe đúng tên Cổ Ngữ.', 'Người giữ vườn đang chờ ngươi ở lối phía Nam.'] },
		},
		{
			id: 'tg_lake',
			name: 'Hồ Linh Khí & Thác Ngân Hà',
			desc: 'Sân thuỷ tạ phía Nam bên thác Ngân Hà và đài sen vàng linh quang.',
			recLevel: 'Cấp 25–28',
			safe: false,
			...cloneSlot(SLOT_SOUTH),
			stele: { ...steleAt(SLOT_SOUTH, -320, 72), title: 'Bia Thác Ngân Hà', lines: ['Thác đổ từ tầng mây xuống hồ sen vàng nuôi dưỡng linh khí Thiên Giới.', 'Chuẩn bị đan dược cao cấp trước trận quyết chiến cuối.'] },
		},
		{
			id: 'tg_library',
			name: 'Thư Đài Sổ Trời',
			desc: 'Quảng trường trung tâm bạch ngọc nơi Sử quan và Huyền Chân chờ đợi.',
			recLevel: 'Khu an toàn',
			safe: true,
			...cloneSlot(SLOT_CENTER),
			stele: { ...steleAt(SLOT_CENTER, 320, 72), title: 'Bia Sổ Trời', lines: ['Sử quan lưu giữ trọn vẹn số từ ngươi đã thuộc từ đầu hành trình.', 'Chạm Thiên Đàn Tối Thượng để tổng ôn toàn bộ Cổ Ngữ.'] },
		},
		{
			id: 'tg_summit',
			name: 'Đỉnh Trang Cuối',
			desc: 'Đại điện bạch ngọc vàng kim phía Đông sau cầu mây, nơi Cổ Ngữ Thần Long ngự trị.',
			recLevel: 'Boss cuối · Cấp 28+',
			safe: false,
			...cloneSlot(SLOT_EAST),
			stele: { ...steleAt(SLOT_EAST, -288, 72), title: 'Bia Trang Cuối Thiên Đạo', lines: ['Cổ Ngữ Thần Long biến đổi 3 pha (Nghe · Đọc · Cổ Ngữ)!', 'Chiến thắng để khai sáng Sổ Trời và mở khóa Vô Tận+.'] },
		},
	],
}

export function getZoneCourtyards(zoneKey) {
	const sz = ZONE_SUBZONES[zoneKey] || []
	return sz.map((s, idx) => ({
		id: s.id,
		...s.courtyard,
		medallion: idx === 0 && s.teleport ? { x: s.teleport.x, y: s.teleport.y } : null,
	}))
}

export function getZonePortalPlazas(zoneKey) {
	// Các ô sân lát gạch nối liền trục đường cho Cổng dịch chuyển & Cụm Làng/Phố Tây + Đông
	const eastPlazas = [
		{ x0: 8256, y0: 4064, x1: 9024, y1: 4768 }, // Cụm Làng/Trạm Đông Bắc
		{ x0: 8256, y0: 6656, x1: 9024, y1: 7360 }, // Cụm Làng/Trạm Đông Nam
	]
	if (zoneKey === 'son_mon') {
		return [
			{ x0: 4160, y0: 4320, x1: 4544, y1: 4768 }, // Bắc: Cổng Tàng Kinh Các
			{ x0: 4512, y0: 6656, x1: 4896, y1: 7104 }, // Nam: Cổng Trúc Lâm
			{ x0: 4544, y0: 4032, x1: 5216, y1: 4736 }, // Phố Bắc Sơn Môn
			{ x0: 3968, y0: 6688, x1: 4480, y1: 7360 }, // Phố Nam Sơn Môn
			...eastPlazas,
		]
	}
	return [
		{ x0: 4480, y0: 4032, x1: 5216, y1: 4736 }, // Cụm Làng/Phố Tây Bắc
		{ x0: 4224, y0: 6688, x1: 5184, y1: 7424 }, // Cụm Làng/Phố Tây Nam
		...eastPlazas,
	]
}

// Hệ thống trục đường vuông góc rộng 144px nối trực tiếp Bệ Truyền Tống → Cửa công trình → Cầu → Cổng
export function getZoneRoads(zoneKey) {
	const sz = ZONE_SUBZONES[zoneKey] || []
	if (sz.length < 5) return []
	const westX = zoneKey === 'truc_lam' ? 4512 : 4704
	const roads = [
		// Trục chính Đông-Tây qua cả 2 cầu lớn (West → Center → East Boss)
		[westX, 5824, 8384, 5824],
		// Nhánh Center ↔ NW (lối thẳng đứng)
		[6400, 4544, 6400, 5824],
		// Nhánh Center ↔ South (lối thẳng đứng)
		[6464, 5824, 6464, 7200],
		// Vòng Bắc: West → Cầu Bắc Tây → NW → Cầu Bắc Đông → East Boss
		[westX, 4544, westX, 5824],
		[westX, 4544, 8384, 4544],
		[8384, 4544, 8384, 5824],
		// Vòng Nam: South → Cầu Nam Đông → East Boss
		[6464, 7200, 8384, 7200],
		[8384, 5824, 8384, 7200],
		// Nhánh vào 2 cụm Làng/Trạm phía Đông (Đông Bắc & Đông Nam)
		[8384, 4544, 8832, 4544],
		[8384, 7200, 8832, 7200],
	]
	if (zoneKey === 'son_mon') {
		// Lối lát đá xuống Cổng Trúc Lâm, Cổng Tàng Kinh Các & 2 Phố mới
		roads.push([4704, 6336, 4704, 6880])
		roads.push([4352, 4544, 4704, 4544])
		roads.push([4704, 4544, 5024, 4544])
		roads.push([4224, 6880, 4704, 6880])
	} else {
		// Lối lát đá nối Cụm Làng/Phố Tây Bắc & Tây Nam vào trục đường chính
		roads.push([westX, 6336, westX, 7200])
		roads.push([westX, 7200, 6464, 7200])
		roads.push([4864, 4544, 5472, 4544])
	}
	return roads
}

const ZONE_BRIDGE_STYLE = {
	son_mon: { bridgeKey: 'vid_sm_wood_arch_bridge', bridgeScale: 1.08, lanternKey: 'sm_flora_lantern', waterStyle: 'blue_river' },
	truc_lam: { bridgeKey: 'grand_tl_bridge', bridgeScale: 1.08, lanternKey: 'lantern_wood', waterStyle: 'tile' },
	tang_kinh_cac: { bridgeKey: 'grand_tk_bridge', bridgeScale: 1.08, lanternKey: 'tk_dec_lantern_tall', waterStyle: 'tile' },
	tuyet_son: { bridgeKey: 'grand_ts_suspension_bridge', bridgeScale: 1.08, lanternKey: 'snow_lantern', waterStyle: 'tile' },
	ma_vuc: { bridgeKey: 'grand_mv_lava_bridge', bridgeScale: 1.08, lanternKey: 'demon_brazier', waterStyle: 'tile' },
	thien_gioi: { bridgeKey: 'grand_tg_cloud_bridge', bridgeScale: 1.08, lanternKey: 'palace_lantern', waterStyle: 'tile' },
}

export function getZoneRivers(zoneKey) {
	const st = ZONE_BRIDGE_STYLE[zoneKey] || ZONE_BRIDGE_STYLE.son_mon
	return [
		{
			id: 'west',
			x: ESTATE_RIVER_WEST_X,
			halfW: ESTATE_RIVER_WEST_HW,
			bridgeYs: [4544, 5824],
			bridgeKey: st.bridgeKey,
			bridgeScale: st.bridgeScale,
			bridgeLanternKey: st.lanternKey,
			waterStyle: st.waterStyle,
		},
		{
			id: 'east',
			x: ESTATE_RIVER_EAST_X,
			halfW: ESTATE_RIVER_EAST_HW,
			bridgeYs: [4544, 5824, 7200],
			bridgeKey: st.bridgeKey,
			bridgeScale: st.bridgeScale * 1.08,
			bridgeLanternKey: st.lanternKey,
			waterStyle: st.waterStyle,
		},
	]
}

export function findSubzoneAt(zoneKey, x, y) {
	const list = ZONE_SUBZONES[zoneKey] || []
	let best = null
	let bestD = Infinity
	for (const sz of list) {
		const c = sz.courtyard
		if (c && x >= c.x0 - 32 && x <= c.x1 + 32 && y >= c.y0 - 32 && y <= c.y1 + 32) return sz
		const b = sz.bounds
		if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return sz
		const d = Math.hypot(x - sz.teleport.x, y - sz.teleport.y)
		if (d < bestD) { bestD = d; best = sz }
	}
	return best || list[0] || null
}
