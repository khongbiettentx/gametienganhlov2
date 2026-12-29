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
			{ id: 'tl_pond_sw', x: 4980, y: 7520, rx: 120, ry: 72, water: 0x1e847f, bank: 0x3d6e42, label: 'Ao Đom Đóm' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5360, 4480], [5632, 4480]] },
			{ points: [[5184, 7040], [5400, 7120], [5632, 7120]] },
		],
		caves: [],
	},
	tang_kinh_cac: {
		ponds: [
			{ id: 'tk_pond_nw', x: 5240, y: 4980, rx: 108, ry: 64, water: 0x2a9d8f, bank: 0x5e4228, label: 'Hồ Nghiên Mực' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4420], [5632, 4420]] },
		],
		caves: [],
	},
	tuyet_son: {
		ponds: [
			{ id: 'ts_pond_nw', x: 5200, y: 4980, rx: 128, ry: 74, water: 0x5dade2, bank: 0x94a3b8, label: 'Hồ Băng Gương' },
			{ id: 'ts_pond_sw', x: 5300, y: 7400, rx: 118, ry: 68, water: 0x6fb7d6, bank: 0x94a3b8, label: 'Suối Băng Ấm' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4460], [5632, 4460]] },
			{ points: [[5184, 7100], [5420, 7140], [5632, 7140]] },
		],
		caves: [],
	},
	ma_vuc: {
		ponds: [
			{ id: 'mv_pond_sw', x: 5240, y: 7440, rx: 116, ry: 68, water: 0xd35400, bank: 0x3b1f22, label: 'Hồ Dung Nham Nhỏ' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4480], [5632, 4480]] },
		],
		caves: [],
	},
	thien_gioi: {
		ponds: [
			{ id: 'tg_pond_ne', x: 7940, y: 4940, rx: 116, ry: 68, water: 0x7dd3fc, bank: 0xcbe5da, label: 'Hồ Tiên Lộ' },
		],
		shortcuts: [
			{ points: [[5216, 4384], [5420, 4460], [5632, 4460]] },
		],
		caves: [],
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
		{ id: 'tl_exp_rune', type: 'stele_rune', x: 5260, y: 4680, label: 'Bia Cổ Ngữ Trúc Lâm', puzzle: { q: '“BAMBOO” nghĩa là gì?', opts: ['Cây tre/trúc', 'Cây thông', 'Dòng suối', 'Ngôi nhà'], answer: 0 }, rewardXp: 60, rewardCoins: 75 },
		{ id: 'tl_exp_night', type: 'herb', x: 4980, y: 7380, label: 'Nguyệt Lộ Thảo (Đêm/Sương)', nightOrFogOnly: true, item: ['nguyet_lo_thao', 'Nguyệt Lộ Thảo', 1], rewardXp: 45, rewardCoins: 55 },
		{ id: 'tl_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Miếu Cổ', radius: 900, desc: 'Mở sáng bản đồ quanh Miếu Cổ Trúc Yêu Vương.' },
	],
	tang_kinh_cac: [
		{ id: 'tk_exp_chest', type: 'secret_chest', x: 4080, y: 4260, label: 'Rương Kinh Thư Ẩn', rewardXp: 65, rewardCoins: 100, item: ['bi_kip_co_ngu', 'Cuộn Cổ Ngữ Hiếm', 1] },
		{ id: 'tk_exp_rune', type: 'stele_rune', x: 5240, y: 4820, label: 'Bia Cổ Ngữ Tàng Kinh', event: 'tk_translate_done', puzzle: { q: '“KNOWLEDGE” nghĩa là gì?', opts: ['Kiến thức', 'Thanh kiếm', 'Bức tường', 'Ngọn lửa'], answer: 0 }, rewardXp: 70, rewardCoins: 85 },
		{ id: 'tk_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Mật Thất', radius: 900, desc: 'Mở sáng bản đồ quanh Tầng Mật Kinh Văn.' },
	],
	tuyet_son: [
		{ id: 'ts_exp_chest', type: 'secret_chest', x: 4060, y: 4260, label: 'Rương Pha Lê Ẩn', rewardXp: 75, rewardCoins: 115, item: ['nl_bang_tinh', 'Hàn Băng Tinh', 2] },
		{ id: 'ts_exp_cave', type: 'cave', x: 5200, y: 4820, label: 'Động Băng Cổ', rewardXp: 80, rewardCoins: 120, item: ['quang_linh_thach', 'Quặng Linh Thạch', 3], desc: 'Động băng kín gió ẩn chứa tinh thạch hàn băng.' },
		{ id: 'ts_exp_rune', type: 'stele_rune', x: 5340, y: 6960, label: 'Bia Cổ Ngữ Tuyết Sơn', puzzle: { q: '“GLACIER” nghĩa là gì?', opts: ['Sông băng', 'Núi lửa', 'Rừng trúc', 'Đồng cỏ'], answer: 0 }, rewardXp: 75, rewardCoins: 90 },
		{ id: 'ts_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Đỉnh Long', radius: 950, desc: 'Mở sáng bản đồ quanh Đài Tế Băng.' },
	],
	ma_vuc: [
		{ id: 'mv_exp_chest', type: 'secret_chest', x: 4060, y: 4260, label: 'Rương Tro Tàn', rewardXp: 90, rewardCoins: 135, item: ['nl_ma_hach', 'Huyết Ma Hạch', 2] },
		{ id: 'mv_exp_rune', type: 'stele_rune', x: 5240, y: 7260, label: 'Bia Cổ Ngữ Ma Vực', puzzle: { q: '“TRUTH” nghĩa là gì?', opts: ['Sự thật', 'Bóng tối', 'Lời nguyền', 'Sương mù'], answer: 0 }, rewardXp: 85, rewardCoins: 100 },
		{ id: 'mv_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Ma Long', radius: 950, desc: 'Mở sáng bản đồ quanh Điện Ma Long.' },
	],
	thien_gioi: [
		{ id: 'tg_exp_chest', type: 'secret_chest', x: 4060, y: 4260, label: 'Rương Bạch Ngọc', rewardXp: 110, rewardCoins: 160, item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 2] },
		{ id: 'tg_exp_rune', type: 'stele_rune', x: 7940, y: 4780, label: 'Bia Cổ Ngữ Sổ Trời', puzzle: { q: '“ETERNAL” nghĩa là gì?', opts: ['Vĩnh hằng', 'Tạm thời', 'Bóng đêm', 'Cơn gió'], answer: 0 }, rewardXp: 100, rewardCoins: 120 },
		{ id: 'tg_exp_view', type: 'viewpoint', x: 8120, y: 5920, label: 'Điểm Quan Sát Trang Cuối', radius: 980, desc: 'Mở sáng bản đồ quanh Đại Điện Trang Cuối.' },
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
		{ id: 'res_tl_herb_1', kind: 'herb', x: 4180, y: 4860, label: 'Lá Trúc Ngọc', item: ['nl_truc_linh', 'Trúc Linh', 2] },
		{ id: 'res_tl_wood_1', kind: 'wood', x: 4080, y: 7160, label: 'Tre Lão Rừng Sâu', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_tl_fish_1', kind: 'fish', x: 4860, y: 7520, label: 'Câu Cá Ao Đom Đóm', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	tang_kinh_cac: [
		{ id: 'res_tk_herb_1', kind: 'herb', x: 4220, y: 4920, label: 'Mặc Hương Thảo', item: ['nl_muc_co', 'Cổ Mặc Tinh', 1] },
		{ id: 'res_tk_wood_1', kind: 'wood', x: 5160, y: 4160, label: 'Gỗ Trầm Cổ', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_tk_fish_1', kind: 'fish', x: 5132, y: 4980, label: 'Câu Cá Hồ Nghiên', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	tuyet_son: [
		{ id: 'res_ts_ore_1', kind: 'ore', x: 5140, y: 4160, label: 'Mỏ Hàn Băng Tinh', item: ['nl_bang_tinh', 'Hàn Băng Tinh', 2] },
		{ id: 'res_ts_wood_1', kind: 'wood', x: 4060, y: 7180, label: 'Thông Tuyết Khô', item: ['go_tung', 'Gỗ Tùng', 2] },
		{ id: 'res_ts_fish_1', kind: 'fish', x: 5072, y: 4980, label: 'Câu Băng Hồ Gương', item: ['ca_suoi_ngoc', 'Cá Suối Ngọc', 1] },
	],
	ma_vuc: [
		{ id: 'res_mv_ore_1', kind: 'ore', x: 5160, y: 4160, label: 'Mỏ Hắc Diện Thạch', item: ['nl_huyen_thiet', 'Huyền Thiết', 2] },
		{ id: 'res_mv_herb_1', kind: 'herb', x: 4160, y: 7180, label: 'Hỏa Liên Thảo', item: ['nl_ma_hach', 'Huyết Ma Hạch', 1] },
	],
	thien_gioi: [
		{ id: 'res_tg_herb_1', kind: 'herb', x: 4180, y: 4920, label: 'Tiên Đào Thảo', item: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ', 1] },
		{ id: 'res_tg_ore_1', kind: 'ore', x: 7940, y: 4220, label: 'Quặng Ngọc Tiêu', item: ['quang_linh_thach', 'Quặng Linh Thạch', 3] },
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
}

// 2.8. Bảng công thức Chế tạo 4 nhóm (dùng trực tiếp tài nguyên thu thập ngoài bản đồ)
export const CRAFT_RECIPES = [
	{
		id: 'craft_hoi_xuan',
		tab: 'alchemy',
		name: 'Hồi Xuân Đan',
		icon: 'assets/items/thuoc.png',
		desc: 'Hồi máu trong chiến đấu & thám hiểm.',
		output: { id: 'dan_hoi_xuan', name: 'Hồi Xuân Đan', qty: 1 },
		cost: [{ id: 'nl_truc_linh', name: 'Trúc Linh', qty: 2 }, { id: 'ca_suoi_ngoc', name: 'Cá Suối Ngọc', qty: 1 }],
	},
	{
		id: 'craft_tu_linh_dan',
		tab: 'alchemy',
		name: 'Tụ Linh Đan',
		icon: 'assets/items/thuoc.png',
		desc: 'Đan dược quý luyện từ Nguyệt Lộ Thảo, tăng +25 KN tức thì.',
		output: { id: 'tu_linh_dan', name: 'Tụ Linh Đan', qty: 1 },
		cost: [{ id: 'nguyet_lo_thao', name: 'Nguyệt Lộ Thảo', qty: 1 }, { id: 'nl_truc_linh', name: 'Trúc Linh', qty: 1 }],
		xpBonus: 25,
	},
	{
		id: 'craft_thanh_phong_kiem',
		tab: 'weapon',
		name: 'Thanh Phong Kiếm',
		icon: 'assets/items/kiem.png',
		desc: 'Kiếm sắc rèn từ Quặng Linh Thạch & Huyền Thiết (+16 ATK, +6% Crit).',
		output: { id: 'thanh_phong_kiem', name: 'Thanh Phong Kiếm', qty: 1 },
		cost: [{ id: 'quang_linh_thach', name: 'Quặng Linh Thạch', qty: 2 }, { id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 1 }],
	},
	{
		id: 'craft_han_bang_giap',
		tab: 'armor',
		name: 'Hàn Băng Giáp',
		icon: 'assets/items/ao.png',
		desc: 'Giáp nhẹ chế từ Gỗ Tùng & Hàn Băng Tinh (+70 HP, +10 DEF).',
		output: { id: 'han_bang_giap', name: 'Hàn Băng Giáp', qty: 1 },
		cost: [{ id: 'go_tung', name: 'Gỗ Tùng', qty: 2 }, { id: 'nl_bang_tinh', name: 'Hàn Băng Tinh', qty: 1 }],
	},
	{
		id: 'craft_upgrade_artifact',
		tab: 'artifact',
		name: 'Nâng Cấp Pháp Bảo Hộ Tâm',
		icon: 'assets/items/flow_icon_orb_dragon.png',
		desc: 'Mỗi cấp cộng vĩnh viễn +4 ATK & +18 HP cho cả đội hình!',
		isArtifactUpgrade: true,
		cost: [{ id: 'quang_linh_thach', name: 'Quặng Linh Thạch', qty: 2 }, { id: 'go_tung', name: 'Gỗ Tùng', qty: 1 }],
	},
]
