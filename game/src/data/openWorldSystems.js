// Dữ liệu lõi 10 hệ thống Thế Giới Mở (thuần JS, không import Phaser)
// Ưu tiên hoàn thiện dày đặc tại Sơn Môn, đồng bộ lõi sang 5 vùng còn lại.

export const TIME_PHASES = [
	{ key: 'morning', label: '☀ Sáng', wash: 0xffecd6, alpha: 0.075, glowMult: 0.9, isNight: false },
	{ key: 'noon', label: '🌞 Trưa', wash: 0xfff8e7, alpha: 0.03, glowMult: 0.72, isNight: false },
	{ key: 'afternoon', label: '🌇 Chiều', wash: 0xf97316, alpha: 0.13, glowMult: 1.4, isNight: false },
	{ key: 'night', label: '🌙 Tối', wash: 0x0f172a, alpha: 0.30, glowMult: 2.0, isNight: true },
]

export const ZONE_WEATHER_CYCLE = {
	son_mon: ['sunny', 'fog', 'rain'],
	truc_lam: ['sunny', 'rain', 'fog'],
	tang_kinh_cac: ['sunny', 'fog'],
	tuyet_son: ['snow', 'fog', 'sunny'],
	ma_vuc: ['fog', 'sunny', 'rain'],
	thien_gioi: ['sunny', 'fog'],
}

export const WEATHER_META = {
	sunny: { label: '🌤 Nắng', mistMult: 1.0, rain: false, snow: false, isFog: false },
	rain: { label: '🌧 Mưa nhẹ', mistMult: 1.25, rain: true, snow: false, isFog: false },
	fog: { label: '🌫 Sương mù', mistMult: 1.9, rain: false, snow: false, isFog: true },
	snow: { label: '❄️ Tuyết rơi', mistMult: 1.3, rain: false, snow: true, isFog: false },
}

// 2.1. Hồ nước nhỏ tự nhiên, đường mòn đất tắt & lối hang ẩn (lấp khoảng trống giữa các phân khu)
export const ZONE_SCENIC_FEATURES = {
	son_mon: {
		ponds: [
			{ id: 'sm_pond_nw', x: 5260, y: 5000, rx: 118, ry: 72, water: 0x2e86c1, bank: 0x4d6b3c, label: 'Hồ Sen Nhỏ Tây Bắc' },
			{ id: 'sm_pond_sw', x: 4860, y: 7420, rx: 132, ry: 78, water: 0x2874a6, bank: 0x4d6b3c, label: 'Ao Tùng Sơn Môn' },
			{ id: 'sm_pond_ne', x: 7940, y: 4920, rx: 112, ry: 68, water: 0x3b96c4, bank: 0x5c7c48, label: 'Suối Nhỏ Vọng Thác' },
		],
		shortcuts: [
			// Đường mòn đất uốn lượn nối tắt giữa Phố Bắc ↔ Học Viện ↔ Hồ Sen ↔ Võ Đường ↔ Ao Tùng
			{ points: [[5216, 4384], [5340, 4440], [5632, 4440]] },
			{ points: [[5056, 6336], [5200, 6580], [5520, 6820], [5632, 6960]] },
			{ points: [[4480, 7200], [4720, 7300], [5240, 7300], [5632, 7200]] },
			{ points: [[7296, 7000], [7600, 6880], [7860, 6680], [7860, 6400]] },
		],
		caves: [
			{ id: 'sm_cave_shortcut', x: 5208, y: 4860, label: 'Lối Hang Tắt Sơn Môn' },
		],
	},
	truc_lam: {
		ponds: [
			{ id: 'tl_pond_sw', x: 4980, y: 7540, rx: 120, ry: 72, water: 0x1e847f, bank: 0x3d6e42, label: 'Ao Đom Đóm' },
			{ id: 'tl_pond_nw', x: 5240, y: 4920, rx: 104, ry: 62, water: 0x24968c, bank: 0x3d6e42, label: 'Hồ Thanh Trúc' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5360, 4480], [5632, 4480]] },
			{ points: [[5184, 7040], [5400, 7120], [5632, 7120]] },
			{ points: [[7296, 7020], [7580, 6860], [7860, 6660], [7860, 6400]] },
		],
		caves: [
			{ id: 'tl_cave_shortcut', x: 5220, y: 4780, label: 'Hang Ẩn Rừng Trúc' },
		],
	},
	tang_kinh_cac: {
		ponds: [
			{ id: 'tk_pond_nw', x: 5240, y: 4980, rx: 108, ry: 64, water: 0x2a9d8f, bank: 0x5e4228, label: 'Hồ Nghiên Mực' },
			{ id: 'tk_pond_sw', x: 4960, y: 7540, rx: 114, ry: 66, water: 0x267f8c, bank: 0x5e4228, label: 'Ao Liên Trì Tây' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4420], [5632, 4420]] },
			{ points: [[5184, 7060], [5410, 7140], [5632, 7140]] },
			{ points: [[7296, 7000], [7590, 6850], [7860, 6650], [7860, 6400]] },
		],
		caves: [
			{ id: 'tk_cave_shortcut', x: 5200, y: 4820, label: 'Mật Đạo Tàng Kinh' },
		],
	},
	tuyet_son: {
		ponds: [
			{ id: 'ts_pond_nw', x: 5200, y: 4980, rx: 124, ry: 70, water: 0x5dade2, bank: 0x94a3b8, label: 'Hồ Băng Gương' },
			{ id: 'ts_pond_sw', x: 5240, y: 7540, rx: 116, ry: 66, water: 0x6fb7d6, bank: 0x94a3b8, label: 'Suối Băng Ấm' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4460], [5632, 4460]] },
			{ points: [[5184, 7100], [5420, 7140], [5632, 7140]] },
			{ points: [[7296, 7020], [7580, 6870], [7860, 6660], [7860, 6400]] },
		],
		caves: [
			{ id: 'ts_cave_shortcut', x: 5200, y: 4820, label: 'Động Băng Cổ' },
		],
	},
	ma_vuc: {
		ponds: [
			{ id: 'mv_pond_sw', x: 5240, y: 7520, rx: 116, ry: 68, water: 0xd35400, bank: 0x3b1f22, label: 'Hồ Dung Nham Nhỏ' },
			{ id: 'mv_pond_nw', x: 5220, y: 4960, rx: 108, ry: 64, water: 0xb03a2e, bank: 0x3b1f22, label: 'Vũng Xích Diệm' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4480], [5632, 4480]] },
			{ points: [[5184, 7080], [5410, 7140], [5632, 7140]] },
			{ points: [[7296, 7000], [7580, 6860], [7860, 6650], [7860, 6400]] },
		],
		caves: [
			{ id: 'mv_cave_shortcut', x: 5200, y: 4820, label: 'Hang Hắc Thạch' },
		],
	},
	thien_gioi: {
		ponds: [
			{ id: 'tg_pond_ne', x: 7880, y: 4880, rx: 112, ry: 66, water: 0x7dd3fc, bank: 0xcbe5da, label: 'Hồ Tiên Lộ' },
			{ id: 'tg_pond_sw', x: 5240, y: 7520, rx: 114, ry: 66, water: 0x93c5fd, bank: 0xcbe5da, label: 'Ao Ngân Hà Nhỏ' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4460], [5632, 4460]] },
			{ points: [[5184, 7080], [5410, 7140], [5632, 7140]] },
			{ points: [[7296, 7000], [7580, 6860], [7860, 6650], [7860, 6400]] },
		],
		caves: [
			{ id: 'tg_cave_shortcut', x: 5200, y: 4840, label: 'Động Mây Bạch Ngọc' },
		],
	},
}

// 2.3. Hệ thống 8 loại điểm Khám phá & Bí mật (Sơn Môn đủ trọn bộ 8/8 loại!)
export const ZONE_EXPLORATION_POINTS = {
	son_mon: [
		{ id: 'sm_chest_secret_1', type: 'secret_chest', x: 4060, y: 4160, label: 'Rương Bí Mật Sau Rừng', rewardXp: 50, rewardCoins: 90, item: ['ngoc_boi_bich', 'Bích Ngọc Bội', 1], hint: 'Sau rặng đào Phố Bắc có chiếc rương phát sáng.' },
		{ id: 'sm_chest_secret_2', type: 'secret_chest', x: 7960, y: 6940, label: 'Rương Bờ Thác Đông', rewardXp: 45, rewardCoins: 75, item: ['dan_hoi_xuan', 'Hồi Xuân Đan', 2] },
		{ id: 'sm_cave_1', type: 'cave', x: 5208, y: 4860, label: 'Động Phủ Sơn Môn Ẩn', event: 'sm_cave_found', rewardXp: 70, rewardCoins: 110, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Lối hang bí mật nối sau Hồ Sen Nhỏ, chứa linh thạch cổ và bia chỉ đường!' },
		{ id: 'sm_ruin_1', type: 'ruin', x: 5060, y: 5020, label: 'Di Tích Đài Đá Cổ', desc: 'Tàn tích cổ khắc 3 chữ Cổ Ngữ — giải đúng để nhận thưởng!' , puzzle: { q: 'Chữ cổ trên di tích: “WISDOM” nghĩa là gì?', opts: ['Trí tuệ', 'Ngọn núi', 'Thanh kiếm', 'Cơn mưa'], answer: 0 }, rewardXp: 60, rewardCoins: 80 },
		{ id: 'sm_rune_1', type: 'stele_rune', x: 4460, y: 5120, label: 'Bia Đá Cổ Ngữ Bắc', event: 'sm_rune_solved', puzzle: { q: '“COURAGE” khắc trên bia cổ mang nghĩa nào?', opts: ['Lòng dũng cảm', 'Sự im lặng', 'Ánh trăng', 'Bông hoa'], answer: 0 }, rewardXp: 55, rewardCoins: 70, clue: 'Mở khóa manh mối: Động Phủ Ẩn nằm tại mép Bắc Hồ Sen (5208, 4860)!' },
		{ id: 'sm_herb_rare_night', type: 'herb', x: 5220, y: 5160, label: 'Nguyệt Lộ Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 35, rewardCoins: 45, event: 'sm_night_herb_done' },
		{ id: 'sm_lost_jade', type: 'lost_item', x: 4620, y: 6560, label: 'Ngọc Bội Thất Lạc', item: ['ngoc_son_mon', 'Sơn Môn Ngọc Bội', 1], event: 'sm_lost_found', rewardXp: 45, rewardCoins: 60, desc: 'Nhặt được Ngọc Bội của đệ tử Phố Nam! Mang báo tin cho Sư phụ/Trưởng lão.' },
		{ id: 'sm_realm_1', type: 'secret_realm', x: 7860, y: 4220, label: 'Bí Cảnh Kiếm Tâm', rewardXp: 90, rewardCoins: 120, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Tiểu bí cảnh thử thách tâm cảnh — ban thưởng Tụ Linh Đan tăng cường tu vi!' },
		{ id: 'sm_view_1', type: 'viewpoint', x: 8660, y: 5980, label: 'Điểm Quan Sát Vọng Lâu', radius: 900, desc: 'Đứng tại Vọng Lâu phóng tầm mắt ngắm trọn Sơn Môn & Thác 3 Tầng! Đã mở sáng bản đồ xung quanh.' },
		{ id: 'sm_view_2', type: 'viewpoint', x: 4540, y: 4280, label: 'Đài Ngắm Phố Bắc', radius: 750, desc: 'Ngắm trọn cụm Phố Bắc, Học Viện và đường mòn tắt nối sang phía Đông.' },
	],
	truc_lam: [
		{ id: 'tl_exp_chest', type: 'secret_chest', x: 4040, y: 4260, label: 'Rương Ẩn Bìa Rừng', rewardXp: 55, rewardCoins: 90, item: ['nl_truc_linh', 'Trúc Linh', 2] },
		{ id: 'tl_exp_chest_2', type: 'secret_chest', x: 7920, y: 6860, label: 'Rương Bờ Suối Đông', rewardXp: 55, rewardCoins: 85, item: ['dao_hoa_lo', 'Đào Hoa Lộ', 1] },
		{ id: 'tl_exp_cave', type: 'cave', x: 5220, y: 4780, label: 'Hang Ẩn Rừng Trúc', event: 'tl_cave_found', rewardXp: 75, rewardCoins: 110, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Hang tre kín gió phía Bắc Hồ Thanh Trúc, ẩn chứa mạch linh thạch xưa.' },
		{ id: 'tl_exp_ruin', type: 'ruin', x: 4860, y: 4880, label: 'Di Tích Miếu Trúc Cổ', desc: 'Tàn tích rêu phong khắc một Cổ Ngữ rừng xanh.', puzzle: { q: 'Chữ cổ trên di tích: “FOREST” nghĩa là gì?', opts: ['Khu rừng', 'Ngọn núi', 'Dòng sông', 'Sa mạc'], answer: 0 }, rewardXp: 65, rewardCoins: 80 },
		{ id: 'tl_exp_rune', type: 'stele_rune', x: 4420, y: 4840, label: 'Bia Cổ Ngữ Trúc Lâm', event: 'tl_rune_solved', puzzle: { q: '“BAMBOO” nghĩa là gì?', opts: ['Cây tre/trúc', 'Cây thông', 'Dòng suối', 'Ngôi nhà'], answer: 0 }, rewardXp: 60, rewardCoins: 75, clue: 'Manh mối: Hang Ẩn Rừng Trúc nằm tại mép Bắc Hồ Thanh Trúc (5220, 4780)!' },
		{ id: 'tl_exp_night', type: 'herb', x: 5120, y: 7420, label: 'Nguyệt Lộ Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 45, rewardCoins: 55 },
		{ id: 'tl_exp_lost', type: 'lost_item', x: 3980, y: 6680, label: 'Con Diều Thất Lạc', item: ['nl_truc_linh', 'Trúc Linh', 1], event: 'tl_kite_done', rewardXp: 50, rewardCoins: 65, desc: 'Tìm thấy chiếc diều rơi của Bé Na bên bụi tre rìa làng!' },
		{ id: 'tl_exp_realm', type: 'secret_realm', x: 7840, y: 4220, label: 'Bí Cảnh Thanh Trúc', rewardXp: 95, rewardCoins: 125, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Tiểu bí cảnh gió trúc mát lành ban thưởng Tụ Linh Đan.' },
		{ id: 'tl_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Miếu Cổ', radius: 900, desc: 'Mở sáng bản đồ quanh Miếu Cổ Trúc Yêu Vương.' },
		{ id: 'tl_exp_view_2', type: 'viewpoint', x: 4340, y: 4260, label: 'Đài Ngắm Bìa Rừng', radius: 760, desc: 'Phóng tầm mắt ngắm toàn cảnh Làng Trúc và đường mòn tắt.' },
	],
	tang_kinh_cac: [
		{ id: 'tk_exp_chest', type: 'secret_chest', x: 4040, y: 4260, label: 'Rương Kinh Thư Ẩn', rewardXp: 65, rewardCoins: 100, item: ['bi_kip_co_ngu', 'Cuộn Cổ Ngữ Hiếm', 1] },
		{ id: 'tk_exp_chest_2', type: 'secret_chest', x: 7920, y: 6860, label: 'Rương Mực Cổ Đông', rewardXp: 65, rewardCoins: 95, item: ['nl_muc_co', 'Cổ Mặc Tinh', 2] },
		{ id: 'tk_exp_cave', type: 'cave', x: 5200, y: 4820, label: 'Mật Đạo Tàng Kinh', event: 'tk_cave_found', rewardXp: 80, rewardCoins: 120, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Lối mật đạo sau Hồ Nghiên Mực cất giữ bản sao cổ thư.' },
		{ id: 'tk_exp_ruin', type: 'ruin', x: 4960, y: 4960, label: 'Di Tích Đài Chép Kinh', desc: 'Bệ đá cũ khắc chữ mờ về nơi lưu giữ sách.', puzzle: { q: 'Chữ cổ trên di tích: “LIBRARY” nghĩa là gì?', opts: ['Thư viện', 'Chợ phiên', 'Bến cảng', 'Nhà bếp'], answer: 0 }, rewardXp: 70, rewardCoins: 85 },
		{ id: 'tk_exp_rune', type: 'stele_rune', x: 4460, y: 4960, label: 'Bia Cổ Ngữ Tàng Kinh', event: 'tk_translate_done', puzzle: { q: '“KNOWLEDGE” nghĩa là gì?', opts: ['Kiến thức', 'Thanh kiếm', 'Bức tường', 'Ngọn lửa'], answer: 0 }, rewardXp: 70, rewardCoins: 85, clue: 'Manh mối: Mật Đạo Tàng Kinh mở ra cạnh Hồ Nghiên Mực (5200, 4820)!' },
		{ id: 'tk_exp_night', type: 'herb', x: 5100, y: 7460, label: 'Mặc Nguyệt Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 50, rewardCoins: 60 },
		{ id: 'tk_exp_lost', type: 'lost_item', x: 4140, y: 6560, label: 'Trang Kinh Thất Lạc', item: ['nl_muc_co', 'Cổ Mặc Tinh', 1], event: 'tk_pages_done', rewardXp: 55, rewardCoins: 70, desc: 'Nhặt được trang kinh thất lạc bay ra từ Gian Đông!' },
		{ id: 'tk_exp_realm', type: 'secret_realm', x: 7840, y: 4220, label: 'Bí Cảnh Vạn Quyển', rewardXp: 105, rewardCoins: 135, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Bí cảnh tri thức ban tặng Tụ Linh Đan tĩnh tâm ngộ đạo.' },
		{ id: 'tk_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Mật Thất', radius: 900, desc: 'Mở sáng bản đồ quanh Tầng Mật Kinh Văn.' },
		{ id: 'tk_exp_view_2', type: 'viewpoint', x: 4340, y: 4260, label: 'Đài Ngắm Kinh Các', radius: 760, desc: 'Ngắm trọn Tiền Sảnh, Hồ Nghiên Mực và Gian Đông.' },
	],
	tuyet_son: [
		{ id: 'ts_exp_chest', type: 'secret_chest', x: 4040, y: 4260, label: 'Rương Pha Lê Ẩn', rewardXp: 75, rewardCoins: 115, item: ['nl_bang_tinh', 'Hàn Băng Tinh', 2] },
		{ id: 'ts_exp_chest_2', type: 'secret_chest', x: 7920, y: 6860, label: 'Rương Tuyết Sơn Đông', rewardXp: 75, rewardCoins: 110, item: ['dan_hoi_xuan', 'Hồi Xuân Đan', 2] },
		{ id: 'ts_exp_cave', type: 'cave', x: 5200, y: 4820, label: 'Động Băng Cổ', event: 'ts_cave_found', rewardXp: 85, rewardCoins: 125, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Động băng kín gió ẩn chứa tinh thạch hàn băng.' },
		{ id: 'ts_exp_ruin', type: 'ruin', x: 4960, y: 4960, label: 'Di Tích Đá Băng Cổ', desc: 'Cột băng vỡ khắc lời cảnh báo thời tiết khắc nghiệt.', puzzle: { q: 'Chữ cổ trên di tích: “BLIZZARD” nghĩa là gì?', opts: ['Bão tuyết', 'Nắng nóng', 'Mùa gặt', 'Ánh trăng'], answer: 0 }, rewardXp: 75, rewardCoins: 90 },
		{ id: 'ts_exp_rune', type: 'stele_rune', x: 4460, y: 4960, label: 'Bia Cổ Ngữ Tuyết Sơn', event: 'ts_rune_solved', puzzle: { q: '“GLACIER” nghĩa là gì?', opts: ['Sông băng', 'Núi lửa', 'Rừng trúc', 'Đồng cỏ'], answer: 0 }, rewardXp: 75, rewardCoins: 90, clue: 'Manh mối: Động Băng Cổ nằm ngay phía Bắc Hồ Băng Gương (5200, 4820)!' },
		{ id: 'ts_exp_night', type: 'herb', x: 5100, y: 7460, label: 'Tuyết Nguyệt Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 55, rewardCoins: 65 },
		{ id: 'ts_exp_lost', type: 'lost_item', x: 4140, y: 6560, label: 'Chuông Cổ Đàn Yak', item: ['nl_bang_tinh', 'Hàn Băng Tinh', 1], event: 'ts_yak_done', rewardXp: 60, rewardCoins: 75, desc: 'Nhặt được chuông cổ của đàn yak lạc gần trại chân núi!' },
		{ id: 'ts_exp_realm', type: 'secret_realm', x: 7840, y: 4220, label: 'Bí Cảnh Băng Tâm', rewardXp: 115, rewardCoins: 145, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Bí cảnh tinh khiết tôi luyện ý chí trước gió tuyết.' },
		{ id: 'ts_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Đỉnh Long', radius: 950, desc: 'Mở sáng bản đồ quanh Đài Tế Băng.' },
		{ id: 'ts_exp_view_2', type: 'viewpoint', x: 4340, y: 4260, label: 'Đài Ngắm Sườn Tuyết', radius: 780, desc: 'Bao quát Trại Chân Núi, Hồ Băng Gương và Cầu Treo.' },
	],
	ma_vuc: [
		{ id: 'mv_exp_chest', type: 'secret_chest', x: 4040, y: 4260, label: 'Rương Tro Tàn', rewardXp: 90, rewardCoins: 135, item: ['nl_ma_hach', 'Huyết Ma Hạch', 2] },
		{ id: 'mv_exp_chest_2', type: 'secret_chest', x: 7920, y: 6860, label: 'Rương Hắc Thạch Đông', rewardXp: 90, rewardCoins: 130, item: ['nl_huyen_thiet', 'Huyền Thiết', 2] },
		{ id: 'mv_exp_cave', type: 'cave', x: 5200, y: 4820, label: 'Hang Hắc Thạch', event: 'mv_cave_found', rewardXp: 95, rewardCoins: 140, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Hang đá bazan sâu cạnh Vũng Xích Diệm ẩn chứa linh thạch cổ.' },
		{ id: 'mv_exp_ruin', type: 'ruin', x: 4960, y: 4960, label: 'Di Tích Đàn Tế Cổ', desc: 'Tàn tích đen sém khắc lại lời thề chưa bị đảo nghĩa.', puzzle: { q: 'Chữ cổ trên di tích: “VICTORY” nghĩa là gì?', opts: ['Chiến thắng', 'Thất bại', 'Giấc ngủ', 'Sương mù'], answer: 0 }, rewardXp: 85, rewardCoins: 100 },
		{ id: 'mv_exp_rune', type: 'stele_rune', x: 4460, y: 4960, label: 'Bia Cổ Ngữ Ma Vực', event: 'mv_rune_solved', puzzle: { q: '“TRUTH” nghĩa là gì?', opts: ['Sự thật', 'Bóng tối', 'Lời nguyền', 'Sương mù'], answer: 0 }, rewardXp: 85, rewardCoins: 100, clue: 'Manh mối: Hang Hắc Thạch ẩn tại mép Bắc Vũng Xích Diệm (5200, 4820)!' },
		{ id: 'mv_exp_night', type: 'herb', x: 5100, y: 7460, label: 'U Minh Lộ Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 60, rewardCoins: 75 },
		{ id: 'mv_exp_lost', type: 'lost_item', x: 4140, y: 6560, label: 'Di Vật Làng Nguyền', item: ['nl_ma_hach', 'Huyết Ma Hạch', 1], event: 'mv_soul_done', rewardXp: 70, rewardCoins: 85, desc: 'Thu hồi di vật thất lạc giúp linh hồn cư dân an nghỉ.' },
		{ id: 'mv_exp_realm', type: 'secret_realm', x: 7840, y: 4220, label: 'Bí Cảnh Luyện Hồn', rewardXp: 125, rewardCoins: 155, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Tiểu bí cảnh thử thách tâm ma, thưởng Tụ Linh Đan quý.' },
		{ id: 'mv_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Ma Long', radius: 950, desc: 'Mở sáng bản đồ quanh Điện Ma Long.' },
		{ id: 'mv_exp_view_2', type: 'viewpoint', x: 4340, y: 4260, label: 'Đài Ngắm Cổng Đổ', radius: 780, desc: 'Ngắm trọn Cổng Đổ Nát và dòng dung nham đỏ rực.' },
	],
	thien_gioi: [
		{ id: 'tg_exp_chest', type: 'secret_chest', x: 4040, y: 4260, label: 'Rương Bạch Ngọc', rewardXp: 110, rewardCoins: 160, item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 2] },
		{ id: 'tg_exp_chest_2', type: 'secret_chest', x: 7920, y: 6860, label: 'Rương Ngân Hà Đông', rewardXp: 110, rewardCoins: 155, item: ['tinh_the_co_ngu', 'Tinh Thể Cổ Ngữ', 2] },
		{ id: 'tg_exp_cave', type: 'cave', x: 5200, y: 4840, label: 'Động Mây Bạch Ngọc', event: 'tg_cave_found', rewardXp: 115, rewardCoins: 165, item: ['quang_linh_thach', 'Quặng Linh Thạch', 4], desc: 'Động tiên ẩn giữa tầng mây sáng chứa ngọc linh thạch tinh thuần.' },
		{ id: 'tg_exp_ruin', type: 'ruin', x: 4960, y: 4960, label: 'Di Tích Thiên Đài', desc: 'Bệ ngọc cổ ghi khắc một Cổ Ngữ tối thượng.', puzzle: { q: 'Chữ cổ trên di tích: “DESTINY” nghĩa là gì?', opts: ['Định mệnh', 'Mặt nước', 'Hòn đá', 'Cơn gió'], answer: 0 }, rewardXp: 100, rewardCoins: 120 },
		{ id: 'tg_exp_rune', type: 'stele_rune', x: 4460, y: 4960, label: 'Bia Cổ Ngữ Sổ Trời', event: 'tg_rune_solved', puzzle: { q: '“ETERNAL” nghĩa là gì?', opts: ['Vĩnh hằng', 'Tạm thời', 'Bóng đêm', 'Cơn gió'], answer: 0 }, rewardXp: 100, rewardCoins: 120, clue: 'Manh mối: Động Mây Bạch Ngọc tọa lạc phía Đông Bắc trạm mây (5200, 4840)!' },
		{ id: 'tg_exp_night', type: 'herb', x: 5100, y: 7460, label: 'Tinh Nguyệt Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 70, rewardCoins: 85 },
		{ id: 'tg_exp_lost', type: 'lost_item', x: 4140, y: 6560, label: 'Mảnh Sổ Trời Thất Lạc', item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 1], event: 'tg_book_done', rewardXp: 85, rewardCoins: 105, desc: 'Thu hồi mảnh trang Sổ Trời còn vương ánh kim quang!' },
		{ id: 'tg_exp_realm', type: 'secret_realm', x: 7840, y: 4220, label: 'Bí Cảnh Cửu Thiên', rewardXp: 145, rewardCoins: 185, item: ['tu_linh_dan', 'Tụ Linh Đan', 1], desc: 'Tiểu bí cảnh trên đỉnh mây giúp khai thông linh đài.' },
		{ id: 'tg_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Trang Cuối', radius: 980, desc: 'Mở sáng bản đồ quanh Đại Điện Trang Cuối.' },
		{ id: 'tg_exp_view_2', type: 'viewpoint', x: 4340, y: 4260, label: 'Đài Ngắm Biển Mây', radius: 800, desc: 'Bao quát Bậc Mây Đăng Tiên và Thác Ngân Hà.' },
	],
}

// 2.8. Điểm thu thập tài nguyên thật (hái linh thảo, khai quặng, chặt gỗ, câu cá)
export const ZONE_RESOURCE_NODES = {
	son_mon: [
		{ id: 'res_sm_herb_1', kind: 'herb', x: 4240, y: 4920, label: 'Linh Thảo Sơn Môn', item: ['nl_truc_linh', 'Trúc Linh', 1] },
		{ id: 'res_sm_herb_2', kind: 'herb', x: 4980, y: 6520, label: 'Thanh Tâm Thảo', item: ['nl_truc_linh', 'Trúc Linh', 1] },
		{ id: 'res_sm_ore_1', kind: 'ore', x: 5160, y: 4160, label: 'Mỏ Quặng Linh Thạch', item: ['quang_linh_thach', 'Quặng Linh Thạch', 2] },
		{ id: 'res_sm_ore_2', kind: 'ore', x: 7980, y: 7420, label: 'Mạch Quặng Huyền Thiết', item: ['nl_huyen_thiet', 'Huyền Thiết', 1] },
		{ id: 'res_sm_wood_1', kind: 'wood', x: 4040, y: 5060, label: 'Gỗ Tùng Cổ', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_sm_wood_2', kind: 'wood', x: 5220, y: 6680, label: 'Gỗ Đào Lão', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_sm_fish_1', kind: 'fish', x: 5142, y: 5000, label: 'Điểm Câu Hồ Sen', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
		{ id: 'res_sm_fish_2', kind: 'fish', x: 4728, y: 7420, label: 'Điểm Câu Ao Tùng', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	truc_lam: [
		{ id: 'res_tl_herb_1', kind: 'herb', x: 4020, y: 4920, label: 'Lá Trúc Ngọc', item: ['nl_truc_linh', 'Trúc Linh', 2] },
		{ id: 'res_tl_ore_1', kind: 'ore', x: 7920, y: 7480, label: 'Mạch Quặng Bờ Đông', item: ['quang_linh_thach', 'Quặng Linh Thạch', 2] },
		{ id: 'res_tl_wood_1', kind: 'wood', x: 4040, y: 7220, label: 'Tre Lão Rừng Sâu', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_tl_fish_1', kind: 'fish', x: 4846, y: 7540, label: 'Câu Cá Ao Đom Đóm', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
		{ id: 'res_tl_herb_2', kind: 'herb', x: 4160, y: 7180, label: 'Thanh Trúc Thảo', item: ['nl_truc_linh', 'Trúc Linh', 1] },
	],
	tang_kinh_cac: [
		{ id: 'res_tk_herb_1', kind: 'herb', x: 4160, y: 4980, label: 'Mặc Hương Thảo', item: ['nl_muc_co', 'Cổ Mặc Tinh', 2] },
		{ id: 'res_tk_ore_1', kind: 'ore', x: 7920, y: 7480, label: 'Mỏ Đá Mài Mực', item: ['quang_linh_thach', 'Quặng Linh Thạch', 2] },
		{ id: 'res_tk_wood_1', kind: 'wood', x: 3960, y: 4480, label: 'Gỗ Trầm Cổ', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_tk_fish_1', kind: 'fish', x: 5118, y: 4980, label: 'Câu Cá Hồ Nghiên', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
		{ id: 'res_tk_herb_2', kind: 'herb', x: 4160, y: 7180, label: 'Cổ Tự Diệp', item: ['nl_muc_co', 'Cổ Mặc Tinh', 1] },
	],
	tuyet_son: [
		{ id: 'res_ts_herb_1', kind: 'herb', x: 4160, y: 4980, label: 'Tuyết Liên Thảo', item: ['nl_bang_tinh', 'Hàn Băng Tinh', 1] },
		{ id: 'res_ts_ore_1', kind: 'ore', x: 5260, y: 4120, label: 'Mỏ Hàn Băng Tinh', item: ['nl_bang_tinh', 'Hàn Băng Tinh', 2] },
		{ id: 'res_ts_ore_2', kind: 'ore', x: 7920, y: 7480, label: 'Mạch Quặng Băng', item: ['quang_linh_thach', 'Quặng Linh Thạch', 2] },
		{ id: 'res_ts_wood_1', kind: 'wood', x: 4040, y: 7220, label: 'Thông Tuyết Khô', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_ts_fish_1', kind: 'fish', x: 5062, y: 4980, label: 'Câu Băng Hồ Gương', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	ma_vuc: [
		{ id: 'res_mv_herb_1', kind: 'herb', x: 4160, y: 7180, label: 'Hỏa Liên Thảo', item: ['nl_ma_hach', 'Huyết Ma Hạch', 2] },
		{ id: 'res_mv_ore_1', kind: 'ore', x: 5260, y: 4120, label: 'Mỏ Hắc Diện Thạch', item: ['nl_huyen_thiet', 'Huyền Thiết', 2] },
		{ id: 'res_mv_ore_2', kind: 'ore', x: 7920, y: 7480, label: 'Mỏ Dung Nham Thạch', item: ['quang_linh_thach', 'Quặng Linh Thạch', 2] },
		{ id: 'res_mv_wood_1', kind: 'wood', x: 3960, y: 4480, label: 'Gỗ Cháy Tro Tàn', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_mv_fish_1', kind: 'fish', x: 5110, y: 7520, label: 'Vớt Khoáng Hồ Dung Nham', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	thien_gioi: [
		{ id: 'res_tg_herb_1', kind: 'herb', x: 4160, y: 4980, label: 'Tiên Đào Thảo', item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 2] },
		{ id: 'res_tg_ore_1', kind: 'ore', x: 7920, y: 7480, label: 'Quặng Ngọc Tiêu', item: ['quang_linh_thach', 'Quặng Linh Thạch', 3] },
		{ id: 'res_tg_wood_1', kind: 'wood', x: 4040, y: 7220, label: 'Gỗ Đào Tiên', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_tg_fish_1', kind: 'fish', x: 7754, y: 4880, label: 'Câu Cá Hồ Tiên Lộ', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
		{ id: 'res_tg_herb_2', kind: 'herb', x: 4160, y: 7180, label: 'Kim Quang Thảo', item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 1] },
	],
}

// 2.4. Lịch sinh hoạt theo buổi (Sáng/Trưa/Chiều/Tối) & manh mối bí mật cho NPC chủ chốt
export const NPC_SCHEDULES = {
	sm_add_05: {
		morning: { dx: 0, dy: 0, note: 'Giảng bài sáng tại Học Viện' },
		noon: { dx: 0, dy: 38, note: 'Nghỉ trưa đọc cổ thư' },
		afternoon: { dx: 44, dy: 24, note: 'Hướng dẫn ôn luyện từ vựng' },
		night: { dx: -24, dy: 12, note: 'Tự đọc sách dưới đèn lồng' },
		clue: 'Manh mối: Bia Cổ Ngữ phía Bắc (4460, 5120) chỉ lối vào Động Phủ Ẩn bên Hồ Sen!',
	},
	sm_add_12: {
		morning: { dx: 0, dy: 0, note: 'Đỏ lửa rèn kiếm sáng' },
		noon: { dx: -20, dy: 18, note: 'Kiểm tra nguyên liệu quặng' },
		afternoon: { dx: 0, dy: 0, note: 'Mài sắc binh khí chiều' },
		night: { dx: -16, dy: 28, note: 'Thu dọn lò rèn nghỉ ngơi' },
		clue: 'Mẹo: Khai quặng Linh Thạch rồi nhấn [C] để mở Chế Tạo & Nâng Cấp Pháp Bảo!',
	},
	sm_add_13: {
		morning: { dx: 0, dy: 0, note: 'Chấm điểm luyện kiếm sáng' },
		noon: { dx: 18, dy: 18, note: 'Thở điều khí giữa sân' },
		afternoon: { dx: 0, dy: 24, note: 'Chỉ dẫn đối luyện chiều' },
		night: { dx: -18, dy: 6, note: 'Canh gác Võ Đường ban đêm' },
		clue: 'Manh mối: Đêm xuống hoặc sương mù, Nguyệt Lộ Thảo sẽ nở cạnh Hồ Sen Nhỏ!',
	},
	// Trúc Lâm
	tl_add_01: {
		morning: { dx: 0, dy: 0, note: 'Dạy trẻ đánh vần Cổ Ngữ buổi sáng' },
		noon: { dx: -18, dy: 20, note: 'Nghỉ trưa dưới mái đình làng' },
		afternoon: { dx: 22, dy: 12, note: 'Viết lại tên vật dụng trên bảng gỗ' },
		night: { dx: -14, dy: 8, note: 'Đọc sách dưới ánh đèn lồng giấy' },
		clue: 'Manh mối: Bia Cổ Ngữ Trúc Lâm (4420, 4840) chỉ lối vào Hang Ẩn Rừng Trúc!',
		questHint: { questId: 'tl_exp_cave', text: 'Hãy tìm lối vào Hang Ẩn Rừng Trúc mép Bắc Hồ Thanh Trúc!' },
	},
	tl_add_07: {
		morning: { dx: 0, dy: 0, note: 'Đun nước suối pha trà đón khách sáng' },
		noon: { dx: 16, dy: 16, note: 'Lau dọn ấm chén bên bờ suối' },
		afternoon: { dx: 0, dy: 22, note: 'Kể chuyện rừng tre cho lữ khách' },
		night: { dx: -20, dy: 10, note: 'Thắp đèn treo quán trà ven sông' },
		clue: 'Mẹo: Ban đêm hoặc khi sương mù, Nguyệt Lộ Thảo nở cạnh Ao Đom Đóm (5120, 7420)!',
	},
	tl_add_09: {
		morning: { dx: 0, dy: 0, note: 'Phơi dược thảo giải độc buổi sáng' },
		noon: { dx: 20, dy: 14, note: 'Giã thuốc trong cối đá' },
		afternoon: { dx: -16, dy: 22, note: 'Khám mạch cho khách đi từ đầm sương' },
		night: { dx: 0, dy: 12, note: 'Nấu cao thảo dược dưới lửa nhỏ' },
		clue: 'Mẹo: Thu đủ Trúc Linh & Gỗ Tùng rồi nhấn [C] rèn Trúc Diệp Kiếm!',
		questHint: { questId: 'tl_puz_stele', text: 'Giải mã Bia Cổ Ngữ Trúc Lâm để mở manh mối hang ẩn.' },
	},
	// Tàng Kinh Các
	tk_add_03: {
		morning: { dx: 0, dy: 0, note: 'Mở cửa đón học giả buổi sáng' },
		noon: { dx: -16, dy: 18, note: 'Kiểm kê thẻ mượn kinh thư' },
		afternoon: { dx: 24, dy: 10, note: 'Nhắc giữ trật tự trước đại điện' },
		night: { dx: -12, dy: 6, note: 'Tuần tra đèn lồng giữ an ninh' },
		clue: 'Manh mối: Bia Cổ Ngữ (4460, 4960) tiết lộ Mật Đạo Tàng Kinh sau Hồ Nghiên Mực!',
		questHint: { questId: 'tk_exp_cave', text: 'Tìm Mật Đạo Tàng Kinh ở mép Bắc Hồ Nghiên Mực (5200, 4820)!' },
	},
	tk_add_06: {
		morning: { dx: 0, dy: 0, note: 'Mài thỏi mực thông tuyết sáng' },
		noon: { dx: -20, dy: 16, note: 'Phơi giấy dó trên sân gỗ' },
		afternoon: { dx: 18, dy: 14, note: 'Phân loại Cổ Mặc Tinh theo độ đậm' },
		night: { dx: -14, dy: 18, note: 'Đóng nắp nghiên mực nghỉ ngơi' },
		clue: 'Mẹo: Ghé Xưởng Mực Cổ hoặc nhấn [C] để chế Cổ Ngữ Quan từ Cổ Mặc Tinh!',
	},
	tk_add_09: {
		morning: { dx: 0, dy: 0, note: 'Cho cá chép koi ăn sáng' },
		noon: { dx: 22, dy: 12, note: 'Ngồi ngắm sen nở tránh nắng' },
		afternoon: { dx: -18, dy: 20, note: 'Vớt lá rụng quanh Thuỷ Đình' },
		night: { dx: 0, dy: 8, note: 'Nghe tiếng cá quẫy dưới trăng' },
		clue: 'Manh mối: Vào đêm tối hoặc sương mù, Mặc Nguyệt Thảo hiện gần Ao Liên Trì Tây!',
	},
	// Tuyết Sơn
	ts_add_01: {
		morning: { dx: 0, dy: 0, note: 'Nấu canh gừng nóng sưởi trại sáng' },
		noon: { dx: 20, dy: 14, note: 'Chia lương khô cho đội tuần tra' },
		afternoon: { dx: -16, dy: 18, note: 'Thêm củi thông giữ nồi canh sôi' },
		night: { dx: -12, dy: 8, note: 'Giữ bếp lửa trại cháy qua đêm' },
		clue: 'Manh mối: Bia Cổ Ngữ (4460, 4960) chỉ đường tới Động Băng Cổ (5200, 4820)!',
		questHint: { questId: 'ts_exp_cave', text: 'Khám phá Động Băng Cổ cạnh Hồ Băng Gương để lấy linh thạch!' },
	},
	ts_add_05: {
		morning: { dx: 0, dy: 0, note: 'Đốn củi thông khô buổi sáng' },
		noon: { dx: -18, dy: 20, note: 'Buộc bó củi chuẩn bị chở về trại' },
		afternoon: { dx: 22, dy: 12, note: 'Mài rìu dưới hiên chòi gỗ' },
		night: { dx: 0, dy: 10, note: 'Trông chừng dấu chân Bạch Lang' },
		clue: 'Mẹo: Khai quặng Hàn Băng Tinh và nhấn [C] chế đôi Băng Phách Ngoa!',
		questHint: { questId: 'ts_puz_stele', text: 'Giải câu đố trên Bia Cổ Ngữ Tuyết Sơn để lấy manh mối!' },
	},
	ts_add_07: {
		morning: { dx: 0, dy: 0, note: 'Đào tinh thể băng buổi sáng' },
		noon: { dx: 16, dy: 16, note: 'Sưởi tay cạnh đèn đá ấm' },
		afternoon: { dx: -14, dy: 22, note: 'Phân loại pha lê sáng nhất' },
		night: { dx: -20, dy: 10, note: 'Nghỉ trong lều tránh bão tuyết' },
		clue: 'Manh mối: Tuyết Nguyệt Thảo chỉ mọc lúc Tối/Sương tại bờ Nam (5100, 7460)!',
	},
	// Ma Vực
	mv_add_01: {
		morning: { dx: 0, dy: 0, note: 'Tập trận phòng thủ sáng tại Cổng Đổ' },
		noon: { dx: -18, dy: 16, note: 'Kiểm tra khiên và mũi giáo' },
		afternoon: { dx: 22, dy: 18, note: 'Canh chừng dòng dung nham phía Đông' },
		night: { dx: -12, dy: 6, note: 'Thắp đuốc gác trại ban đêm' },
		clue: 'Manh mối: Bia Cổ Ngữ (4460, 4960) chỉ lối Hang Hắc Thạch cạnh Vũng Xích Diệm!',
		questHint: { questId: 'mv_exp_cave', text: 'Khám phá Hang Hắc Thạch (5200, 4820) gần Vũng Xích Diệm!' },
	},
	mv_add_05: {
		morning: { dx: 0, dy: 0, note: 'Khai hắc diện thạch buổi sáng' },
		noon: { dx: 20, dy: 14, note: 'Lau mồ hôi tránh hơi nóng dung nham' },
		afternoon: { dx: -16, dy: 20, note: 'Vận chuyển đá về trạm khai khoáng' },
		night: { dx: 0, dy: 12, note: 'Kiểm tra xích neo cầu đá' },
		clue: 'Mẹo: Nhặt Di Vật Làng Nguyền (4140, 6560) và nhấn [C] rèn Huyết Ma Đao!',
		questHint: { questId: 'mv_puz_stele', text: 'Giải câu đố trên Bia Cổ Ngữ Ma Vực để nắm giữ sự thật.' },
	},
	mv_add_11: {
		morning: { dx: 0, dy: 0, note: 'Nhóm lửa ma rèn binh khí sáng' },
		noon: { dx: -20, dy: 18, note: 'Tôi thép trong chậu nước đen' },
		afternoon: { dx: 18, dy: 12, note: 'Đánh bóng lưỡi đao bằng tro mịn' },
		night: { dx: -14, dy: 16, note: 'Canh nhiệt độ lò không tắt lửa' },
		clue: 'Manh mối: Đêm xuống hoặc sương mù, U Minh Lộ Thảo hiện quanh (5100, 7460)!',
	},
	// Thiên Giới
	tg_add_01: {
		morning: { dx: 0, dy: 0, note: 'Quét sương mây bậc thềm buổi sáng' },
		noon: { dx: 18, dy: 14, note: 'Đón tiếp hạc đưa thư hạ giới' },
		afternoon: { dx: -16, dy: 20, note: 'Thắp đèn cung bạch ngọc' },
		night: { dx: 0, dy: 8, note: 'Ngắm tinh tú xoay quanh Đại Điện' },
		clue: 'Manh mối: Bia Sổ Trời (4460, 4960) chỉ lối Động Mây Bạch Ngọc (5200, 4840)!',
		questHint: { questId: 'tg_exp_cave', text: 'Khám phá Động Mây Bạch Ngọc ẩn giữa tầng mây!' },
	},
	tg_add_07: {
		morning: { dx: 0, dy: 0, note: 'Thả cần câu ánh sao buổi sáng' },
		noon: { dx: -18, dy: 16, note: 'Nhâm nhi trà tiên ngắm thác Ngân Hà' },
		afternoon: { dx: 20, dy: 14, note: 'Gom tiên lộ rơi xuống mặt hồ' },
		night: { dx: -12, dy: 10, note: 'Câu cá ngân quang dưới trăng rằm' },
		clue: 'Mẹo: Thu Cửu Thiên Tiên Lộ rồi nhấn [C] luyện Tiên Lộ hoặc Thiên Quang Dực!',
		questHint: { questId: 'tg_puz_stele', text: 'Giải mã Bia Cổ Ngữ Sổ Trời để mở lối bí cảnh.' },
	},
	tg_add_08: {
		morning: { dx: 0, dy: 0, note: 'Ghi chép từ vựng mới vào Sổ Trời' },
		noon: { dx: 16, dy: 18, note: 'Sắp xếp ấn chương vàng kim' },
		afternoon: { dx: -20, dy: 12, note: 'Đối chiếu câu Cổ Ngữ cổ đại' },
		night: { dx: 0, dy: 10, note: 'Thắp đèn lưu giữ trang cuối' },
		clue: 'Manh mối: Vào Tối/Sương, Tinh Nguyệt Thảo tỏa sáng tại bờ Nam (5100, 7460)!',
	},
}

// 2.8. Bảng công thức Chế tạo 4 nhóm (dùng trực tiếp tài nguyên thu thập ngoài bản đồ)
export const CRAFT_RECIPES = [
	{
		id: 'craft_hoi_xuan',
		tab: 'alchemy',
		zoneLabel: 'Sơn Môn',
		name: 'Hồi Xuân Đan',
		icon: 'assets/items/flow_icon_elixir_red.png',
		desc: 'Hồi máu trong chiến đấu & thám hiểm.',
		output: { id: 'dan_hoi_xuan', name: 'Hồi Xuân Đan', qty: 1 },
		cost: [{ id: 'nl_truc_linh', name: 'Trúc Linh', qty: 2 }, { id: 'ca_suoi_ngoc', name: 'Cá Suối Ngọc', qty: 1 }],
	},
	{
		id: 'craft_tu_linh_dan',
		tab: 'alchemy',
		zoneLabel: 'Sơn Môn',
		name: 'Tụ Linh Đan',
		icon: 'assets/items/flow_icon_vial_qi.png',
		desc: 'Đan dược quý luyện từ Nguyệt Lộ Thảo, tăng +25 KN tức thì.',
		output: { id: 'tu_linh_dan', name: 'Tụ Linh Đan', qty: 1 },
		cost: [{ id: 'nguyet_lo_thao', name: 'Nguyệt Lộ Thảo', qty: 1 }, { id: 'nl_truc_linh', name: 'Trúc Linh', qty: 1 }],
		xpBonus: 25,
	},
	{
		id: 'craft_dao_hoa_lo',
		tab: 'alchemy',
		zoneLabel: 'Trúc Lâm',
		name: 'Đào Hoa Lộ',
		icon: 'assets/items/flow_icon_potion_blue.png',
		desc: 'Linh dịch thanh mát nấu từ Trúc Linh và Cá Suối Ngọc.',
		output: { id: 'dao_hoa_lo', name: 'Đào Hoa Lộ', qty: 1 },
		cost: [{ id: 'nl_truc_linh', name: 'Trúc Linh', qty: 1 }, { id: 'ca_suoi_ngoc', name: 'Cá Suối Ngọc', qty: 1 }],
	},
	{
		id: 'craft_cuu_thien_lo',
		tab: 'alchemy',
		zoneLabel: 'Thiên Giới',
		name: 'Cửu Thiên Tiên Lộ',
		icon: 'assets/items/flow_icon_pill_jade.png',
		desc: 'Tiên dược thượng phẩm Thiên Giới, thưởng ngay +80 KN.',
		output: { id: 'nl_tien_lo', name: 'Cửu Thiên Tiên Lộ', qty: 1 },
		cost: [{ id: 'nl_tien_lo', name: 'Cửu Thiên Tiên Lộ', qty: 2 }, { id: 'nguyet_lo_thao', name: 'Nguyệt Lộ Thảo', qty: 1 }],
		xpBonus: 80,
	},
	{
		id: 'craft_thanh_phong_kiem',
		tab: 'weapon',
		zoneLabel: 'Sơn Môn',
		name: 'Thanh Phong Kiếm',
		icon: 'assets/items/flow_icon_sword_wind.png',
		desc: 'Kiếm sắc rèn từ Quặng Linh Thạch & Huyền Thiết (+16 ATK, +6% Crit).',
		output: { id: 'thanh_phong_kiem', name: 'Thanh Phong Kiếm', qty: 1 },
		cost: [{ id: 'quang_linh_thach', name: 'Quặng Linh Thạch', qty: 2 }, { id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 1 }],
	},
	{
		id: 'craft_kiem_truc_diep',
		tab: 'weapon',
		zoneLabel: 'Trúc Lâm',
		name: 'Trúc Diệp Kiếm',
		icon: 'assets/items/flow_icon_sword_bamboo.png',
		desc: 'Kiếm nhẹ từ trúc ngàn năm & gỗ tùng (+16 ATK, +6 SPD).',
		output: { id: 'kiem_truc_diep', name: 'Trúc Diệp Kiếm', qty: 1 },
		cost: [{ id: 'nl_truc_linh', name: 'Trúc Linh', qty: 3 }, { id: 'go_tung', name: 'Gỗ Tùng', qty: 2 }],
	},
	{
		id: 'craft_kiem_huyet_ma',
		tab: 'weapon',
		zoneLabel: 'Ma Vực',
		name: 'Huyết Ma Đao',
		icon: 'assets/items/flow_icon_glaive_flame.png',
		desc: 'Ma binh rực lửa dung nham (+30 ATK, +12% Crit).',
		output: { id: 'kiem_huyet_ma', name: 'Huyết Ma Đao', qty: 1 },
		cost: [{ id: 'nl_ma_hach', name: 'Huyết Ma Hạch', qty: 3 }, { id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 2 }],
	},
	{
		id: 'craft_han_bang_giap',
		tab: 'armor',
		zoneLabel: 'Tuyết Sơn',
		name: 'Hàn Băng Giáp',
		icon: 'assets/items/flow_icon_armor_frost.png',
		desc: 'Giáp nhẹ chế từ Gỗ Tùng & Hàn Băng Tinh (+70 HP, +10 DEF).',
		output: { id: 'han_bang_giap', name: 'Hàn Băng Giáp', qty: 1 },
		cost: [{ id: 'go_tung', name: 'Gỗ Tùng', qty: 2 }, { id: 'nl_bang_tinh', name: 'Hàn Băng Tinh', qty: 1 }],
	},
	{
		id: 'craft_mu_co_ngu',
		tab: 'armor',
		zoneLabel: 'Tàng Kinh Các',
		name: 'Cổ Ngữ Quan',
		icon: 'assets/items/flow_icon_crown_rune.png',
		desc: 'Đạo quan khắc mật tự Tàng Kinh Các (+55 HP, +8 DEF, +5% Crit).',
		output: { id: 'mu_co_ngu', name: 'Cổ Ngữ Quan', qty: 1 },
		cost: [{ id: 'nl_muc_co', name: 'Cổ Mặc Tinh', qty: 3 }, { id: 'go_tung', name: 'Gỗ Tùng', qty: 2 }],
	},
	{
		id: 'craft_giay_bang_phach',
		tab: 'armor',
		zoneLabel: 'Tuyết Sơn',
		name: 'Băng Phách Ngoa',
		icon: 'assets/items/flow_icon_boots_frost.png',
		desc: 'Hài băng tăng mạnh tốc độ lượt (+14 SPD, +6 DEF).',
		output: { id: 'giay_bang_phach', name: 'Băng Phách Ngoa', qty: 1 },
		cost: [{ id: 'nl_bang_tinh', name: 'Hàn Băng Tinh', qty: 3 }, { id: 'quang_linh_thach', name: 'Quặng Linh Thạch', qty: 2 }],
	},
	{
		id: 'craft_canh_thien_quang',
		tab: 'armor',
		zoneLabel: 'Thiên Giới',
		name: 'Thiên Quang Dực',
		icon: 'assets/items/flow_icon_wings_celestial.png',
		desc: 'Đôi cánh ánh sáng tối thượng (+20 ATK, +90 HP, +15 SPD, +8% Crit).',
		output: { id: 'canh_thien_quang', name: 'Thiên Quang Dực', qty: 1 },
		cost: [{ id: 'nl_tien_lo', name: 'Cửu Thiên Tiên Lộ', qty: 3 }, { id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 2 }],
	},
	{
		id: 'craft_upgrade_artifact',
		tab: 'artifact',
		zoneLabel: '6 Vùng',
		name: 'Nâng Cấp Pháp Bảo Hộ Tâm',
		icon: 'assets/items/flow_icon_orb_dragon.png',
		desc: 'Mỗi cấp cộng vĩnh viễn +4 ATK & +18 HP cho cả đội hình!',
		isArtifactUpgrade: true,
		cost: [{ id: 'quang_linh_thach', name: 'Quặng Linh Thạch', qty: 2 }, { id: 'go_tung', name: 'Gỗ Tùng', qty: 1 }],
	},
	{
		id: 'craft_upgrade_artifact_rare',
		tab: 'artifact',
		zoneLabel: '6 Vùng',
		name: 'Tinh Luyện Pháp Bảo Cao Cấp',
		icon: 'assets/items/flow_icon_gem_spirit.png',
		desc: 'Dùng Nguyệt Lộ Thảo & Huyền Thiết tăng cấp Pháp Bảo kèm +35 KN!',
		isArtifactUpgrade: true,
		xpBonus: 35,
		cost: [{ id: 'nguyet_lo_thao', name: 'Nguyệt Lộ Thảo', qty: 1 }, { id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 1 }],
	},
]
