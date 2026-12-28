// Dữ liệu quy hoạch trọn bộ 6 vùng Thế Giới Mở 16.384 × 12.288 px (thuần JS, không import Phaser)
// Dùng chung cho MapNavigation.spawnZoneBuildingsAndExpansion và scripts/verify_world_layout.mjs

export const ZONE_TARGETS = {
	son_mon: { buildings: 18, addedNpcs: 21 },
	truc_lam: { buildings: 15, addedNpcs: 12 },
	tang_kinh_cac: { buildings: 13, addedNpcs: 11 },
	tuyet_son: { buildings: 11, addedNpcs: 12 },
	ma_vuc: { buildings: 15, addedNpcs: 13 },
	thien_gioi: { buildings: 12, addedNpcs: 13 },
}

export const WORLD_EXPANSION = {
	son_mon: {
		buildings: [
			// Quảng Trường Chính Điện (4)
			{ id: 'sm_gate', existing: true, key: 'son_mon_gate', x: 2200, y: 6080, label: 'Cổng Sơn Môn', lantern: { ox: -96, oy: -12, key: 'sm_flora_lantern' }, banner: { ox: 98, oy: -66, key: 'mv_flora_banner' } },
			{ id: 'sm_main_hall', key: 'sm_bld_dien_thu_thach', x: 2200, y: 5560, scale: 1.18, hw: 86, hh: 40, shW: 230, label: 'Chính Điện Nghênh Khách', dialog: 'Chính Điện Sơn Môn trang nghiêm đón mọi tân đệ tử chuyển sinh. Nhớ đọc Bia Khởi Nguyên và bật Ngự Kiếm [F] khi khám phá xa!', lantern: { ox: 78, oy: -28, key: 'sm_flora_lantern' }, smoke: { ox: 0, oy: -135, color: 0xe6edf5 } },
			{ id: 'sm_bell_tower', key: 'sm_bld_vo_duong', x: 1680, y: 6080, scale: 0.88, hw: 108, hh: 38, shW: 248, label: 'Lầu Chuông Cổ', dialog: 'Tiếng chuông Sơn Môn ngân mỗi sáng nhắc nhở đệ tử ôn 5 từ Cổ Ngữ.', banner: { ox: -78, oy: -70, key: 'mv_flora_banner' } },
			{ id: 'sm_dorm', key: 'bamboo_pavilion', x: 2740, y: 6080, scale: 1.02, hw: 84, hh: 34, shW: 210, label: 'Trai Đường Đệ Tử', dialog: 'Nơi nghỉ ngơi của các sư huynh đệ sau giờ luyện kiếm và đọc kinh.', lantern: { ox: 64, oy: -24, key: 'sm_flora_lantern' } },
			// Học Viện Cổ Ngữ (3)
			{ id: 'sm_academy_hall', existing: true, key: 'sm_bld_hoc_vien', x: 4800, y: 2690, label: 'Học Viện Đường', smoke: { ox: 42, oy: -120, color: 0xede6d6 }, lantern: { ox: -88, oy: -22, key: 'sm_flora_lantern' } },
			{ id: 'sm_mini_lib', key: 'bamboo_pavilion', x: 4280, y: 2740, scale: 1.0, hw: 82, hh: 34, shW: 204, label: 'Tàng Thư Tiểu Các', dialog: 'Kho sách nhập môn trước khi đệ tử đủ trình độ tiến vào Tàng Kinh Các.', lantern: { ox: -54, oy: -24, key: 'sm_flora_lantern' } },
			{ id: 'sm_read_pav', key: 'lm_gazebo', x: 5320, y: 2760, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Đình Đọc Kinh', dialog: 'Dưới tán thông rợp bóng là nơi lý tưởng để luyện Đọc & Viết Cổ Ngữ.' },
			// Rèn Phường & Chợ Sơn Môn (4)
			{ id: 'sm_forge_hall', existing: true, key: 'sm_bld_ren_phuong', x: 7600, y: 6090, label: 'Rèn Phường', smoke: { ox: -36, oy: -136, color: 0xd9cbb8 }, lantern: { ox: 88, oy: -24, key: 'sm_flora_lantern' } },
			{ id: 'sm_pill_stall', key: 'lang_truc_sap_cho', x: 7080, y: 6220, scale: 1.9, hw: 82, hh: 24, shW: 182, label: 'Sạp Đan Dược', dialog: 'Chợ Sơn Môn bán Đan Hồi Xuân, Bùa Miễn Ngã và thảo dược tươi từ Trúc Lâm!' },
			{ id: 'sm_gear_stall', key: 'lang_truc_sap_cho', x: 8140, y: 6220, scale: 1.9, flip: true, hw: 82, hh: 24, shW: 182, label: 'Sạp Linh Khí & Sách', dialog: 'Trao đổi bí kíp, ngọc bội và thiết kiếm giúp tăng Lực chiến trước khi xuất sơn.' },
			{ id: 'sm_supply_house', key: 'bamboo_pavilion', x: 7600, y: 6620, scale: 1.0, hw: 82, hh: 34, shW: 204, label: 'Lầu Kho Tiếp Tế', dialog: 'Nơi tập kết lương thảo chuyển xuống Làng Trúc và Tuyết Sơn.', lantern: { ox: 56, oy: -24, key: 'sm_flora_lantern' } },
			// Võ Đường Luyện Công (3)
			{ id: 'sm_dojo_hall', existing: true, key: 'sm_bld_vo_duong', x: 8400, y: 9290, label: 'Võ Đường Luyện Công', banner: { ox: -94, oy: -82, key: 'mv_flora_banner' }, lantern: { ox: 94, oy: -24, key: 'sm_flora_lantern' } },
			{ id: 'sm_sparring_ring', key: 'lm_gazebo', x: 7860, y: 9420, scale: 1.15, hw: 64, hh: 28, shW: 168, label: 'Võ Đài Diễn Luyện', dialog: 'Khắc hệ Hỏa > Băng > Lôi > Độc (+30% sát thương). Nhớ phối hợp chiêu thức!' },
			{ id: 'sm_calm_pav', key: 'bamboo_pavilion', x: 8940, y: 9440, scale: 1.02, hw: 84, hh: 34, shW: 206, label: 'Đình Tĩnh Tâm', dialog: 'Nghỉ ngơi tại Đình Tĩnh Tâm để hồi phục sự tập trung trước trận khó.' },
			// Tháp & Thác 3 tầng (4)
			{ id: 'sm_trial_hall', existing: true, key: 'sm_bld_dien_thu_thach', x: 12800, y: 4080, label: 'Điện Thử Thách', smoke: { ox: 0, oy: -135, color: 0xe2e8f0 } },
			{ id: 'sm_tower_3tier', key: 'sm_bld_dien_thu_thach', x: 12260, y: 4160, scale: 1.24, hw: 88, hh: 42, shW: 240, label: 'Tháp Quan Sơn 3 Tầng', dialog: 'Tháp cổ nhìn bao quát cả 6 vùng Cổ Ngữ — từ Trúc Lâm đến mây trời Thiên Giới.', banner: { ox: 72, oy: -84, key: 'mv_flora_banner' } },
			{ id: 'sm_fall_outlook', key: 'lm_gazebo', x: 13360, y: 4280, scale: 1.14, hw: 64, hh: 28, shW: 166, label: 'Vọng Lâu Ngắm Thác', dialog: 'Đứng đây nghe tiếng Thác 3 Tầng đổ xuống hồ đá cực kỳ thư thái.' },
			{ id: 'sm_tea_pav', key: 'bamboo_pavilion', x: 12800, y: 4720, scale: 1.02, hw: 84, hh: 34, shW: 206, label: 'Đình Trà Sơn Hải', dialog: 'Chén trà sen nóng dành cho đạo hữu vừa vượt qua Đài Vô Tận.', lantern: { ox: -54, oy: -24, key: 'sm_flora_lantern' } },
		],
		addedNpcs: [
			// Quảng Trường & Lầu Chuông (4)
			{ id: 'sm_add_01', name: 'Hộ vệ Sơn Môn', imgKey: 'tl_npc_linhgac_s', x: 2000, y: 6260, action: 'spar', patrol: [{ x: 1960, y: 6260 }, { x: 2040, y: 6420 }, { x: 2240, y: 6420 }, { x: 2200, y: 6260 }], dialog: 'Chào đạo hữu! Cổng Sơn Môn mở rộng hai hướng tới Trúc Lâm và Tàng Kinh Các.' },
			{ id: 'sm_add_02', name: 'Khách hành hương', imgKey: 'tl_npc_lukhach_s', x: 2440, y: 6290, action: 'idle', patrol: [{ x: 2420, y: 6260 }, { x: 2660, y: 6260 }, { x: 2660, y: 6160 }], dialog: 'Nghe đồn Học Viện Cổ Ngữ ở Sơn Môn giúp giải trừ lời nguyền mất chữ!' },
			{ id: 'sm_add_03', name: 'Tiểu đồng đánh chuông', imgKey: 'tk_npc_tieudong_s', x: 1760, y: 6180, action: 'sweep', dialog: 'Mỗi canh giờ ta thỉnh chuông một hồi để anh em nhớ giờ ôn bài.' },
			{ id: 'sm_add_04', name: 'Sư huynh trực sảnh', imgKey: 'sm_disc_sword2', x: 2200, y: 5680, action: 'idle', dialog: 'Bệ Truyền Tống ở giữa Quảng Trường giúp bay nhanh tới mọi vùng đã mở khóa!' },
			// Học Viện (4)
			{ id: 'sm_add_05', name: 'Học trò chép kinh', imgKey: 'tk_npc_laochep_s', x: 4380, y: 2820, action: 'sit_read', dialog: 'Viết tay 3 lần một từ khó — bảo đảm nhớ dai hơn cả luyện công!' },
			{ id: 'sm_add_06', name: 'Học giả Sơn Môn', imgKey: 'tk_npc_hocgia_s', x: 5220, y: 2830, action: 'sit_read', patrol: [{ x: 5220, y: 2830 }, { x: 5000, y: 2920 }, { x: 4720, y: 2860 }], dialog: 'Listening, Speaking, Reading, Writing — bốn trụ cột của Kiếm Tâm Thông Minh.' },
			{ id: 'sm_add_07', name: 'Thủ thư tiểu các', imgKey: 'tk_npc_thuthu_s', x: 4260, y: 2890, action: 'read', dialog: 'Trước khi vào Tàng Kinh Các, nhớ mở Sổ Từ Vựng để ôn nhóm từ nền tảng.' },
			{ id: 'sm_add_08', name: 'Đệ tử quét viện', imgKey: 'tk_npc_baquet_s', x: 4860, y: 2960, action: 'sweep', patrol: [{ x: 4680, y: 2960 }, { x: 5060, y: 2960 }], dialog: 'Lá đào rơi đầy sân học viện, quét hoài không hết nhưng nhìn thật yên bình.' },
			// Rèn Phường & Chợ (4)
			{ id: 'sm_add_09', name: 'Y sư Đan Dược', imgKey: 'ts_npc_ysi_s', x: 7080, y: 6330, action: 'idle', dialog: 'Mang sẵn Đan Hồi Xuân trước khi vào Đầm Sương hoặc Ma Vực nhé!' },
			{ id: 'sm_add_10', name: 'Tiểu thương chợ núi', imgKey: 'mv_npc_laibuon_s', x: 8140, y: 6330, action: 'idle', patrol: [{ x: 8040, y: 6340 }, { x: 8260, y: 6340 }], dialog: 'Mọi trang bị 8 ô trong Túi đồ [I] đều hiển thị thật khi phi hành!' },
			{ id: 'sm_add_11', name: 'Phu kho tiếp tế', imgKey: 'ts_npc_tieuphu_s', x: 7600, y: 6720, action: 'forge_hammer', dialog: 'Ta đang đóng hòm Linh Thảo chuyển sang Tuyết Sơn cứu giá.' },
			{ id: 'sm_add_12', name: 'Thợ rèn phụ', imgKey: 'sm_disc_forge1', x: 7420, y: 6260, action: 'forge_hammer', dialog: 'Búa đánh đều tay, lửa rèn đỏ rực — một thanh kiếm tốt cứu mạng giữa trận Boss!' },
			// Võ Đường (3)
			{ id: 'sm_add_13', name: 'Giáo tập Võ Đường', imgKey: 'ts_npc_doitruong_s', x: 7940, y: 9520, action: 'spar', patrol: [{ x: 7820, y: 9560 }, { x: 8120, y: 9560 }, { x: 8120, y: 9440 }], dialog: 'Phòng thủ đúng lúc giảm 50% sát thương và tiết kiệm 60 TU.' },
			{ id: 'sm_add_14', name: 'Đệ tử tĩnh tọa', imgKey: 'sm_disc_meditate1', x: 8940, y: 9540, action: 'meditate', dialog: 'Tập trung thở đều trước khi bước vào trận đấu trí 10 giây.' },
			{ id: 'sm_add_15', name: 'Sư huynh luyện kiếm', imgKey: 'sm_disc_sword1', x: 8420, y: 9580, action: 'spar', patrol: [{ x: 8260, y: 9580 }, { x: 8580, y: 9580 }], dialog: 'Combo 3 câu tiếng Anh liên tiếp thưởng ngay +2 Linh Khí!' },
			// Tháp & Thác 3 tầng (3)
			{ id: 'sm_add_16', name: 'Đạo sĩ gác tháp', imgKey: 'tg_npc_suquan_s', x: 12260, y: 4290, action: 'sit_read', dialog: 'Từ tầng 3 Tháp Quan Sơn ta đã thấy ánh sáng lấp lánh trên Thiên Giới.' },
			{ id: 'sm_add_17', name: 'Tiên khách ngắm thác', imgKey: 'tg_npc_van_s', x: 13360, y: 4390, action: 'idle', dialog: 'Thác 3 tầng Sơn Môn nước trong vắt, linh khí dồi dào quanh năm!' },
			{ id: 'sm_add_18', name: 'Đệ tử trà đình', imgKey: 'tg_npc_hacdong_s', x: 12800, y: 4820, action: 'idle', patrol: [{ x: 12640, y: 4820 }, { x: 12960, y: 4820 }], dialog: 'Uống một chén trà rồi vào Điện Thử Thách thử sức nhé!' },
			// Tuần tra dọc đường nối giữa 5 phân khu (3)
			{ id: 'sm_add_19', name: 'Đệ tử đưa thư (Đường Bắc)', imgKey: 'sm_disc_forge2', x: 3500, y: 4500, action: 'idle', patrol: [{ x: 2600, y: 5600 }, { x: 3500, y: 4500 }, { x: 4400, y: 3300 }], speed: 74, pauseSec: 1.4, dialog: 'Ta đang chuyển bảng từ mới từ Học Viện Cổ Ngữ về Quảng Trường Chính Điện!' },
			{ id: 'sm_add_20', name: 'Đệ tử tuần sơn (Đường Giữa)', imgKey: 'tl_npc_linhgac_s', x: 5200, y: 6200, action: 'spar', patrol: [{ x: 3100, y: 6200 }, { x: 5200, y: 6200 }, { x: 6700, y: 6200 }], speed: 72, pauseSec: 1.5, dialog: 'Con đường đá rộng nối liền Quảng Trường với Rèn Phường rất an toàn!' },
			{ id: 'sm_add_21', name: 'Thư sinh du sơn (Đường Đông)', imgKey: 'tl_npc_lukhach_s', x: 10200, y: 5200, action: 'idle', patrol: [{ x: 8400, y: 5800 }, { x: 10200, y: 5200 }, { x: 12000, y: 4400 }], speed: 70, pauseSec: 1.6, dialog: 'Đi thêm chút nữa về phía Đông là thấy Tháp & Thác 3 Tầng rồi!' },
		],
		corridorHerbs: [
			{ id: 'sm_herb_1', x: 3250, y: 4860, label: 'Thanh Thảo Sơn Môn' },
			{ id: 'sm_herb_2', x: 4050, y: 3780, label: 'Linh Thảo Sườn Tây' },
			{ id: 'sm_herb_3', x: 4850, y: 6040, label: 'Tùng Chi Cổ' },
			{ id: 'sm_herb_4', x: 6320, y: 5820, label: 'Dược Thảo Rèn Phường' },
			{ id: 'sm_herb_5', x: 7860, y: 7650, label: 'Linh Chi Đường Nam' },
			{ id: 'sm_herb_6', x: 8220, y: 8480, label: 'Hồi Xuân Thảo' },
			{ id: 'sm_herb_7', x: 10450, y: 5050, label: 'Thác Ngọc Thảo' },
			{ id: 'sm_herb_8', x: 11520, y: 4680, label: 'Tiên Lộ Diệp' },
		],
		patrolSpots: [], // Sơn Môn là khu an toàn 100%
	},
}
