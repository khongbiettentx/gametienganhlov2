// 3 Bí Cảnh Ẩn Nhiều Phòng (Mộ Cổ Thanh Trúc · Thủy Cung Hồ Nguyệt · Huyễn Cảnh Ma Hỏa)
// Thuần JS — không import Phaser để kiểm thử trực tiếp bằng node --test.

export const SECRET_REALMS_META = {
	mo_co_thanh_truc: {
		id: 'mo_co_thanh_truc',
		name: 'Mộ Cổ Thanh Trúc',
		icon: '🎋',
		tier: 'Bí Cảnh Sơ Cấp (A2–B1)',
		requiredKey: 'key_mo_co_thanh_truc',
		rewardKey: 'key_thuy_cung_ho_nguyet',
		entryRoomId: 'sr_mo_co_thanh_truc_1',
		rooms: ['sr_mo_co_thanh_truc_1', 'sr_mo_co_thanh_truc_2', 'sr_mo_co_thanh_truc_3'],
		wildsKey: 'wilds_truc_lam',
		summary: 'Bẫy chông cổ, 3 trụ Cổ Ngữ Thanh Trúc và Tiểu Boss giữ Ngọc Ấn Thủy Cung.',
	},
	thuy_cung_ho_nguyet: {
		id: 'thuy_cung_ho_nguyet',
		name: 'Thủy Cung Hồ Nguyệt',
		icon: '🌙',
		tier: 'Bí Cảnh Trung Cấp (B1–B2)',
		requiredKey: 'key_thuy_cung_ho_nguyet',
		rewardKey: 'key_huyen_canh_ma_hoa',
		entryRoomId: 'sr_thuy_cung_ho_nguyet_1',
		rooms: ['sr_thuy_cung_ho_nguyet_1', 'sr_thuy_cung_ho_nguyet_2', 'sr_thuy_cung_ho_nguyet_3'],
		wildsKey: 'wilds_tang_kinh_cac',
		summary: 'Câu đố Đèn Trăng, trận dịch chuyển mặt nước và Rương Sử Thi dưới đáy hồ.',
	},
	huyen_canh_ma_hoa: {
		id: 'huyen_canh_ma_hoa',
		name: 'Huyễn Cảnh Ma Hỏa',
		icon: '🔥',
		tier: 'Bí Cảnh Thượng Cổ (B2–C1)',
		requiredKey: 'key_huyen_canh_ma_hoa',
		rewardKey: 'key_thien_mon_co_an',
		entryRoomId: 'sr_huyen_canh_ma_hoa_1',
		rooms: ['sr_huyen_canh_ma_hoa_1', 'sr_huyen_canh_ma_hoa_2', 'sr_huyen_canh_ma_hoa_3'],
		wildsKey: 'wilds_ma_vuc',
		summary: 'Hầm chịu nhiệt dung nham, trận đồ phong ấn Ma Hỏa và Rương Huyền Thoại.',
	},
}

// 9 phòng nội thất Bí Cảnh (3 Bí Cảnh × 3 phòng liên thông: Hành Lang Bẫy -> Mật Thất Cổ Ngữ -> Điện Tiểu Boss & Rương Hiếm)
export const SECRET_REALM_ROOMS = {
	// === BÍ CẢNH 1: MỘ CỔ THANH TRÚC ===
	sr_mo_co_thanh_truc_1: {
		id: 'sr_mo_co_thanh_truc_1',
		realmId: 'mo_co_thanh_truc',
		roomIndex: 1,
		roomTotal: 3,
		title: '🎋 Mộ Cổ Thanh Trúc · Phòng 1: Hành Lang Bẫy Chông',
		biome: 'cave',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x26382d,
		floorAlt: 0x1f2f25,
		wallColor: 0x132018,
		trimColor: 0x4ade80,
		spawn: { x: 480, y: 540 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, label: '🚪 Rời Mộ Cổ [E / Esc]' },
		roomDoors: [
			{ id: 'mc_1_to_2', x: 420, y: 112, w: 120, h: 44, targetRoomId: 'sr_mo_co_thanh_truc_2', targetSpawn: { x: 480, y: 530 }, label: '⬆ Sang Phòng 2: Mật Thất Cổ Ngữ' },
		],
		traps: [
			{ id: 'mc_spike_1', kind: 'spike', x: 260, y: 360, w: 140, h: 64, periodMs: 2400, activeMs: 950, phaseMs: 0 },
			{ id: 'mc_spike_2', kind: 'spike', x: 560, y: 360, w: 140, h: 64, periodMs: 2400, activeMs: 950, phaseMs: 1200 },
			{ id: 'mc_spike_3', kind: 'spike', x: 410, y: 235, w: 140, h: 58, periodMs: 2200, activeMs: 850, phaseMs: 600 },
		],
		colliders: [
			{ x: 110, y: 290, w: 120, h: 80 },
			{ x: 730, y: 290, w: 120, h: 80 },
		],
		props: [
			{ tex: 'tl_sec_glow_bamboo', x: 170, y: 350, scale: 0.95 },
			{ tex: 'tl_sec_glow_bamboo', x: 790, y: 350, scale: 0.95 },
			{ tex: 'stone_lantern', x: 340, y: 165, scale: 0.85 },
			{ tex: 'stone_lantern', x: 620, y: 165, scale: 0.85 },
		],
		glows: [
			{ x: 340, y: 140, r: 85, color: 0x4ade80, alpha: 0.28 },
			{ x: 620, y: 140, r: 85, color: 0x4ade80, alpha: 0.28 },
		],
		interactables: [
			{
				id: 'mc_1_stele',
				kind: 'scroll',
				x: 190,
				y: 480,
				label: '📜 Bia Cảnh Báo Mộ Cổ',
				enWord: { en: 'caution', ipa: '/ˈkɔːʃən/', vi: 'sự cẩn trọng' },
				dialog: '“Step with caution when spikes withdraw.” — Quan sát nhịp bẫy chông thu xuống rồi lướt qua cửa phía Bắc!',
				reward: { coins: 20, xp: 25 },
			},
			{
				id: 'mc_1_chest',
				kind: 'chest',
				x: 800,
				y: 470,
				label: '📦 Rương Hành Lang',
				reward: { coins: 65, xp: 45, items: [{ id: 'nl_truc_linh', qty: 3 }] },
			},
		],
	},

	sr_mo_co_thanh_truc_2: {
		id: 'sr_mo_co_thanh_truc_2',
		realmId: 'mo_co_thanh_truc',
		roomIndex: 2,
		roomTotal: 3,
		title: '🎋 Mộ Cổ Thanh Trúc · Phòng 2: Cửa Cổ Ngữ',
		biome: 'cave',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x24362d,
		floorAlt: 0x1d2c24,
		wallColor: 0x101d16,
		trimColor: 0x34d399,
		spawn: { x: 480, y: 530 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_mo_co_thanh_truc_1', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 1' },
		roomDoors: [
			{
				id: 'mc_2_to_3',
				x: 420,
				y: 112,
				w: 120,
				h: 44,
				targetRoomId: 'sr_mo_co_thanh_truc_3',
				targetSpawn: { x: 480, y: 525 },
				lockedByPuzzle: 'sr_puz_mo_co',
				label: '⬆ Điện Thủ Mộ (Giải 3 Trụ Cổ Ngữ để mở)',
			},
		],
		puzzle: {
			id: 'sr_puz_mo_co',
			type: 'sequence',
			title: 'Trận 3 Trụ Thanh Trúc',
			hint: 'Thắp theo thứ tự tự nhiên: Gió → Trúc → Ngọc (WIND → BAMBOO → JADE).',
			answer: ['WIND', 'BAMBOO', 'JADE'],
			nodes: [
				{ id: 'mc_puz_1', x: 230, y: 340, word: 'BAMBOO', vi: 'cây trúc' },
				{ id: 'mc_puz_2', x: 480, y: 290, word: 'WIND', vi: 'cơn gió' },
				{ id: 'mc_puz_3', x: 730, y: 340, word: 'JADE', vi: 'ngọc bích' },
			],
		},
		colliders: [],
		props: [
			{ tex: 'tl_sec_rune_altar', x: 480, y: 435, scale: 0.75 },
			{ tex: 'tl_sec_ma_ngu_shard', x: 160, y: 220, scale: 0.9 },
			{ tex: 'tl_sec_ma_ngu_shard', x: 800, y: 220, scale: 0.9 },
		],
		glows: [
			{ x: 480, y: 220, r: 140, color: 0x34d399, alpha: 0.25 },
		],
		interactables: [
			{
				id: 'mc_2_hint',
				kind: 'scroll',
				x: 190,
				y: 485,
				label: '📖 Mật Thư Trụ Đá',
				enWord: { en: 'bamboo', ipa: '/ˌbæmˈbuː/', vi: 'cây trúc' },
				dialog: 'Gợi ý mở cửa Điện Thủ Mộ: “First blows the WIND, then grows the BAMBOO, lastly shines the JADE.”',
				reward: { coins: 22, xp: 28 },
			},
		],
	},

	sr_mo_co_thanh_truc_3: {
		id: 'sr_mo_co_thanh_truc_3',
		realmId: 'mo_co_thanh_truc',
		roomIndex: 3,
		roomTotal: 3,
		title: '🎋 Mộ Cổ Thanh Trúc · Phòng 3: Điện Thủ Mộ',
		biome: 'cave',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x203229,
		floorAlt: 0x1a2821,
		wallColor: 0x0f1a14,
		trimColor: 0xfbbf24,
		spawn: { x: 480, y: 525 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_mo_co_thanh_truc_2', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 2' },
		roomDoors: [],
		subBoss: {
			id: 'sr_boss_mo_co',
			monsterKey: 'boss_thanh_truc_xa_vuong',
			zoneKey: 'truc_lam',
			x: 480,
			y: 280,
			label: '👑 Thủ Mộ Thanh Trúc Xà Vương',
			rewardKey: 'key_thuy_cung_ho_nguyet',
		},
		colliders: [],
		props: [
			{ tex: 'tl_sec_spirit_tree', x: 180, y: 230, scale: 0.92 },
			{ tex: 'tl_sec_spirit_tree', x: 780, y: 230, scale: 0.92 },
		],
		glows: [
			{ x: 480, y: 260, r: 165, color: 0xfbbf24, alpha: 0.26 },
		],
		interactables: [
			{
				id: 'mc_3_rare_chest',
				kind: 'chest',
				x: 740,
				y: 350,
				label: '💎 Rương Hiếm Mộ Cổ',
				requiresSubBoss: 'sr_boss_mo_co',
				reward: { coins: 180, xp: 120, items: [{ id: 'nl_truc_linh', qty: 5 }, { id: 'tu_linh_dan', qty: 2 }] },
			},
		],
	},

	// === BÍ CẢNH 2: THỦY CUNG HỒ NGUYỆT ===
	sr_thuy_cung_ho_nguyet_1: {
		id: 'sr_thuy_cung_ho_nguyet_1',
		realmId: 'thuy_cung_ho_nguyet',
		roomIndex: 1,
		roomTotal: 3,
		title: '🌙 Thủy Cung Hồ Nguyệt · Phòng 1: Tiền Điện Đèn Trăng',
		biome: 'jade',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x1d3a54,
		floorAlt: 0x173046,
		wallColor: 0x0f2030,
		trimColor: 0x38bdf8,
		spawn: { x: 480, y: 540 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, label: '🚪 Rời Thủy Cung [E / Esc]' },
		roomDoors: [
			{
				id: 'tc_1_to_2',
				x: 420,
				y: 112,
				w: 120,
				h: 44,
				targetRoomId: 'sr_thuy_cung_ho_nguyet_2',
				targetSpawn: { x: 480, y: 530 },
				lockedByPuzzle: 'sr_puz_thuy_cung',
				label: '⬆ Sang Phòng 2: Cầu Dịch Chuyển (Giải Đèn Trăng)',
			},
		],
		puzzle: {
			id: 'sr_puz_thuy_cung',
			type: 'antonym',
			title: 'Câu Đố Đèn Trăng Trái Nghĩa',
			hint: 'Thắp đúng cặp Đèn Trăng TRÁI NGHĨA về ánh sáng: Sáng ↔ Tối (BRIGHT ↔ DARK).',
			answer: ['BRIGHT', 'DARK'],
			nodes: [
				{ id: 'tc_puz_1', x: 200, y: 310, word: 'BRIGHT', vi: 'rực sáng' },
				{ id: 'tc_puz_2', x: 390, y: 260, word: 'CALM', vi: 'tĩnh lặng' },
				{ id: 'tc_puz_3', x: 570, y: 260, word: 'DEEP', vi: 'sâu thẳm' },
				{ id: 'tc_puz_4', x: 760, y: 310, word: 'DARK', vi: 'tối tăm' },
			],
		},
		colliders: [],
		props: [
			{ tex: 'lantern_wood', x: 160, y: 195, scale: 0.9 },
			{ tex: 'lantern_wood', x: 800, y: 195, scale: 0.9 },
			{ tex: 'lotus_pad', x: 480, y: 395, scale: 1.0 },
		],
		glows: [
			{ x: 480, y: 280, r: 160, color: 0x38bdf8, alpha: 0.25 },
		],
		interactables: [
			{
				id: 'tc_1_hint',
				kind: 'scroll',
				x: 190,
				y: 485,
				label: '📜 Bia Đèn Trăng',
				enWord: { en: 'reflection', ipa: '/rɪˈflekʃən/', vi: 'hình phản chiếu' },
				dialog: '“Moonlight separates BRIGHT from DARK upon the water reflection.” — Chọn đúng cặp từ trái nghĩa để mở Thủy Môn!',
				reward: { coins: 26, xp: 34 },
			},
		],
	},

	sr_thuy_cung_ho_nguyet_2: {
		id: 'sr_thuy_cung_ho_nguyet_2',
		realmId: 'thuy_cung_ho_nguyet',
		roomIndex: 2,
		roomTotal: 3,
		title: '🌙 Thủy Cung Hồ Nguyệt · Phòng 2: Hồ Trăng & Trận Dịch Chuyển',
		biome: 'jade',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x1b3750,
		floorAlt: 0x152c40,
		wallColor: 0x0d1c2b,
		trimColor: 0x7dd3fc,
		spawn: { x: 480, y: 530 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_thuy_cung_ho_nguyet_1', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 1' },
		roomDoors: [
			{ id: 'tc_2_to_3', x: 420, y: 112, w: 120, h: 44, targetRoomId: 'sr_thuy_cung_ho_nguyet_3', targetSpawn: { x: 480, y: 525 }, label: '⬆ Sang Phòng 3: Bảo Điện Nguyệt Giao' },
		],
		poolRect: { x: 180, y: 270, w: 600, h: 145 },
		colliders: [
			{ x: 180, y: 270, w: 600, h: 145 },
		],
		teleportPads: [
			{ id: 'tc_tp_south', x: 250, y: 470, toX: 710, toY: 215, label: '🌀 Trận Dịch Chuyển Bắc' },
			{ id: 'tc_tp_north', x: 710, y: 215, toX: 250, toY: 470, label: '🌀 Trận Dịch Chuyển Nam' },
		],
		props: [
			{ tex: 'bookshelf_ancient', x: 110, y: 530, scale: 0.78 },
			{ tex: 'bookshelf_ancient', x: 850, y: 530, scale: 0.78 },
		],
		glows: [
			{ x: 250, y: 470, r: 78, color: 0x38bdf8, alpha: 0.32 },
			{ x: 710, y: 215, r: 78, color: 0x38bdf8, alpha: 0.32 },
		],
		interactables: [
			{
				id: 'tc_2_chest',
				kind: 'chest',
				x: 210,
				y: 210,
				label: '📦 Rương Thủy Tinh',
				reward: { coins: 110, xp: 75, items: [{ id: 'thuy_tinh', qty: 4 }, { id: 'ngoc_nguyet', qty: 2 }] },
			},
		],
	},

	sr_thuy_cung_ho_nguyet_3: {
		id: 'sr_thuy_cung_ho_nguyet_3',
		realmId: 'thuy_cung_ho_nguyet',
		roomIndex: 3,
		roomTotal: 3,
		title: '🌙 Thủy Cung Hồ Nguyệt · Phòng 3: Bảo Điện Sử Thi',
		biome: 'jade',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x1a324a,
		floorAlt: 0x13263a,
		wallColor: 0x0b1826,
		trimColor: 0xc084fc,
		spawn: { x: 480, y: 525 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_thuy_cung_ho_nguyet_2', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 2' },
		roomDoors: [],
		subBoss: {
			id: 'sr_boss_thuy_cung',
			monsterKey: 'boss_nguyet_giao',
			zoneKey: 'tang_kinh_cac',
			x: 480,
			y: 275,
			label: '👑 Nguyệt Giao Thủy Cung',
			rewardKey: 'key_huyen_canh_ma_hoa',
		},
		colliders: [],
		props: [
			{ tex: 'ice_crystal', x: 180, y: 245, scale: 0.96 },
			{ tex: 'ice_crystal', x: 780, y: 245, scale: 0.96 },
		],
		glows: [
			{ x: 480, y: 265, r: 170, color: 0xc084fc, alpha: 0.28 },
		],
		interactables: [
			{
				id: 'tc_3_epic_chest',
				kind: 'chest',
				x: 745,
				y: 350,
				label: '🟣 Rương Sử Thi Thủy Cung',
				requiresSubBoss: 'sr_boss_thuy_cung',
				reward: { coins: 260, xp: 180, items: [{ id: 'ngoc_nguyet', qty: 4 }, { id: 'tinh_the_co_ngu', qty: 3 }] },
			},
		],
	},

	// === BÍ CẢNH 3: HUYỄN CẢNH MA HỎA ===
	sr_huyen_canh_ma_hoa_1: {
		id: 'sr_huyen_canh_ma_hoa_1',
		realmId: 'huyen_canh_ma_hoa',
		roomIndex: 1,
		roomTotal: 3,
		title: '🔥 Huyễn Cảnh Ma Hỏa · Phòng 1: Hầm Dung Nham Chịu Nhiệt',
		biome: 'stone',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x3b2220,
		floorAlt: 0x2f1a18,
		wallColor: 0x1d0f0e,
		trimColor: 0xf97316,
		spawn: { x: 480, y: 540 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, label: '🚪 Rời Huyễn Cảnh [E / Esc]' },
		roomDoors: [
			{ id: 'mh_1_to_2', x: 420, y: 112, w: 120, h: 44, targetRoomId: 'sr_huyen_canh_ma_hoa_2', targetSpawn: { x: 480, y: 530 }, label: '⬆ Sang Phòng 2: Trận Đồ Phong Ấn' },
		],
		traps: [
			{ id: 'mh_heat_1', kind: 'heat', x: 180, y: 390, w: 220, h: 68, periodMs: 2500, activeMs: 1100, phaseMs: 0 },
			{ id: 'mh_heat_2', kind: 'heat', x: 560, y: 390, w: 220, h: 68, periodMs: 2500, activeMs: 1100, phaseMs: 1250 },
			{ id: 'mh_heat_3', kind: 'heat', x: 350, y: 245, w: 260, h: 68, periodMs: 2300, activeMs: 950, phaseMs: 700 },
		],
		colliders: [
			{ x: 120, y: 220, w: 110, h: 80 },
			{ x: 730, y: 220, w: 110, h: 80 },
		],
		props: [
			{ tex: 'demon_brazier', x: 175, y: 270, scale: 1.0 },
			{ tex: 'demon_brazier', x: 785, y: 270, scale: 1.0 },
			{ tex: 'broken_pillar', x: 295, y: 235, scale: 0.78 },
			{ tex: 'broken_pillar', x: 665, y: 235, scale: 0.78 },
		],
		glows: [
			{ x: 175, y: 240, r: 95, color: 0xf97316, alpha: 0.34 },
			{ x: 785, y: 240, r: 95, color: 0xf97316, alpha: 0.34 },
		],
		interactables: [
			{
				id: 'mh_1_scroll',
				kind: 'scroll',
				x: 120,
				y: 535,
				label: '🔥 Cổ Văn Hỏa Nhiệt',
				enWord: { en: 'endurance', ipa: '/ɪnˈdjʊərəns/', vi: 'sức bền bỉ' },
				dialog: '“Endurance overcomes the fiercest flame.” — Tránh luồng nhiệt đang bùng đỏ và tiến vào Trận Đồ Phong Ấn!',
				reward: { coins: 34, xp: 45 },
			},
		],
	},

	sr_huyen_canh_ma_hoa_2: {
		id: 'sr_huyen_canh_ma_hoa_2',
		realmId: 'huyen_canh_ma_hoa',
		roomIndex: 2,
		roomTotal: 3,
		title: '🔥 Huyễn Cảnh Ma Hỏa · Phòng 2: Trận Đồ Phong Ấn',
		biome: 'stone',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x361e1c,
		floorAlt: 0x2b1715,
		wallColor: 0x1a0c0b,
		trimColor: 0xef4444,
		spawn: { x: 480, y: 530 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_huyen_canh_ma_hoa_1', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 1' },
		roomDoors: [
			{
				id: 'mh_2_to_3',
				x: 420,
				y: 112,
				w: 120,
				h: 44,
				targetRoomId: 'sr_huyen_canh_ma_hoa_3',
				targetSpawn: { x: 480, y: 525 },
				lockedByPuzzle: 'sr_puz_ma_hoa',
				label: '⬆ Sang Phòng 3: Thánh Điện Huyền Thoại (Phá Phong Ấn)',
			},
		],
		puzzle: {
			id: 'sr_puz_ma_hoa',
			type: 'sequence',
			title: 'Trận Đồ Phượng Hỏa Phong Ấn',
			hint: 'Kích hoạt theo vòng luân hồi của lửa: Tàn Lửa → Tro Tàn → Tái Sinh (EMBER → ASH → REBIRTH).',
			answer: ['EMBER', 'ASH', 'REBIRTH'],
			nodes: [
				{ id: 'mh_puz_1', x: 220, y: 340, word: 'ASH', vi: 'tro tàn' },
				{ id: 'mh_puz_2', x: 480, y: 270, word: 'REBIRTH', vi: 'sự tái sinh' },
				{ id: 'mh_puz_3', x: 740, y: 340, word: 'EMBER', vi: 'tàn lửa' },
			],
		},
		colliders: [],
		props: [
			{ tex: 'demon_brazier', x: 200, y: 200, scale: 0.94 },
			{ tex: 'demon_brazier', x: 760, y: 200, scale: 0.94 },
		],
		glows: [
			{ x: 480, y: 270, r: 155, color: 0xef4444, alpha: 0.28 },
		],
		interactables: [
			{
				id: 'mh_2_hint',
				kind: 'scroll',
				x: 190,
				y: 485,
				label: '📜 Bia Phong Ấn Ma Hỏa',
				enWord: { en: 'rebirth', ipa: '/ˌriːˈbɜːrθ/', vi: 'sự tái sinh' },
				dialog: '“From glowing EMBER comes pale ASH, and from ash rises REBIRTH.” — Kích hoạt đúng 3 ấn ký để phá phong ấn!',
				reward: { coins: 35, xp: 45 },
			},
		],
	},

	sr_huyen_canh_ma_hoa_3: {
		id: 'sr_huyen_canh_ma_hoa_3',
		realmId: 'huyen_canh_ma_hoa',
		roomIndex: 3,
		roomTotal: 3,
		title: '🔥 Huyễn Cảnh Ma Hỏa · Phòng 3: Thánh Điện Huyền Thoại',
		biome: 'stone',
		width: 960,
		height: 640,
		wallH: 108,
		floorColor: 0x301918,
		floorAlt: 0x261211,
		wallColor: 0x160a09,
		trimColor: 0xfef08a,
		spawn: { x: 480, y: 525 },
		exitDoor: { x: 420, y: 586, w: 120, h: 48, targetRoomId: 'sr_huyen_canh_ma_hoa_2', targetSpawn: { x: 480, y: 185 }, label: '⬇ Quay lại Phòng 2' },
		roomDoors: [],
		subBoss: {
			id: 'sr_boss_ma_hoa',
			monsterKey: 'boss_demon_lord',
			zoneKey: 'ma_vuc',
			x: 480,
			y: 275,
			label: '👑 Viêm Ma Hộ Ấn',
			rewardKey: 'key_thien_mon_co_an',
		},
		colliders: [],
		props: [
			{ tex: 'demon_banner', x: 180, y: 235, scale: 1.0 },
			{ tex: 'demon_banner', x: 780, y: 235, scale: 1.0 },
		],
		glows: [
			{ x: 480, y: 265, r: 175, color: 0xfef08a, alpha: 0.28 },
		],
		interactables: [
			{
				id: 'mh_3_legend_chest',
				kind: 'chest',
				x: 745,
				y: 350,
				label: '🟡 Rương Huyền Thoại Ma Hỏa',
				requiresSubBoss: 'sr_boss_ma_hoa',
				reward: { coins: 380, xp: 260, items: [{ id: 'nl_ma_hach', qty: 5 }, { id: 'tu_linh_dan', qty: 3 }] },
			},
		],
	},
}

export function getSecretRealmRoom(roomId) {
	return SECRET_REALM_ROOMS[roomId] || null
}

export function listSecretRealmIds() {
	return Object.keys(SECRET_REALMS_META)
}

export function isTrapActiveAt(trap, timeMs) {
	if (!trap) return false
	const period = Math.max(400, Number(trap.periodMs) || 2400)
	const active = Math.max(200, Math.min(period - 200, Number(trap.activeMs) || 900))
	const phase = ((Number(timeMs) || 0) + (Number(trap.phaseMs) || 0)) % period
	return phase < active
}

export function evaluateSecretPuzzleStep(puzzle, rawWord, progressList = [], alreadySolved = false) {
	if (!puzzle) return { status: 'invalid', progress: [], message: 'Không có câu đố.' }
	if (alreadySolved) {
		return { status: 'already_solved', progress: [...puzzle.answer], message: `✓ ${puzzle.title} đã được mở khóa!` }
	}
	const word = String(rawWord || '').trim().toUpperCase()
	if (progressList.includes(word)) {
		return { status: 'progress', progress: [...progressList], message: `Ấn ký ${word} đã phát sáng.` }
	}
	if (puzzle.type === 'sequence') {
		const expected = puzzle.answer[progressList.length]
		if (word === expected) {
			const next = [...progressList, word]
			if (next.length >= puzzle.answer.length) {
				return { status: 'solved', progress: next, message: `🎉 Mở khóa ${puzzle.title} (${puzzle.answer.join(' → ')})!` }
			}
			return { status: 'progress', progress: next, message: `✨ Đúng bước ${next.length}/${puzzle.answer.length}: ${next.join(' → ')}` }
		}
		return { status: 'wrong', progress: [], message: `✗ Sai thứ tự (${word})! ${puzzle.hint}` }
	}
	// antonym
	if (!puzzle.answer.includes(word)) {
		return { status: 'wrong', progress: [], message: `✗ “${word}” chưa phải đáp án! ${puzzle.hint}` }
	}
	const next = [...progressList, word]
	if (next.length >= puzzle.answer.length) {
		return { status: 'solved', progress: next, message: `🎉 Giải mở ${puzzle.title} (${puzzle.answer[0]} ↔ ${puzzle.answer[1]})!` }
	}
	return { status: 'progress', progress: next, message: `✨ Đã thắp ${word}! Hãy chọn từ đối lập còn lại.` }
}
