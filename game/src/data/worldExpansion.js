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
	truc_lam: {
		buildings: [
			// Làng Trúc (7)
			{ id: 'tl_house_1', existing: true, key: 'lang_truc_nha_1', x: 2210, y: 5970, label: 'Nhà Trúc Tây Bắc', smoke: { ox: -42, oy: -135, color: 0xe6efe2 } },
			{ id: 'tl_house_2', existing: true, key: 'lang_truc_nha_2', x: 2680, y: 5980, label: 'Nhà Trúc Đông Bắc', lantern: { ox: -72, oy: -18, key: 'lantern_wood' } },
			{ id: 'tl_house_3', existing: true, key: 'lang_truc_nha_2', x: 1980, y: 6490, label: 'Nhà Trúc Tây Nam', smoke: { ox: 36, oy: -125, color: 0xe6efe2 } },
			{ id: 'tl_house_4', existing: true, key: 'lang_truc_nha_1', x: 2810, y: 6610, label: 'Nhà Trúc Đông Nam', lantern: { ox: 68, oy: -18, key: 'lantern_wood' } },
			{ id: 'tl_paper_shop', existing: true, key: 'tl_prop_xuong_giay', x: 1870, y: 6010, label: 'Xưởng Giấy Mộc', smoke: { ox: 0, oy: -95, color: 0xf1ece0 } },
			{ id: 'tl_market_stall', existing: true, key: 'lang_truc_sap_cho', x: 2690, y: 6285, label: 'Sạp Chợ Làng Trúc', lantern: { ox: -52, oy: -14, key: 'lantern_wood' } },
			{ id: 'tl_village_hall', key: 'bamboo_pavilion', x: 2400, y: 6680, scale: 1.05, hw: 86, hh: 36, shW: 214, label: 'Đình Làng Trúc', dialog: 'Nơi họp làng mỗi mùa trăng tròn. Nay bia gỗ trong đình cũng mất hết chữ cổ…', lantern: { ox: 60, oy: -22, key: 'lantern_wood' } },
			// Rừng Sâu (2)
			{ id: 'tl_forest_watch', key: 'tl_prop_choi_cau', x: 4520, y: 2720, scale: 1.12, hw: 62, hh: 22, shW: 168, label: 'Chòi Canh Rừng Trúc', dialog: 'Tuần đinh dùng chòi này theo dõi Xà Yêu và Hoa Ăn Thịt trong Rừng Trúc Sâu.' },
			{ id: 'tl_bamboo_dryer', key: 'tl_prop_lau_say', x: 5120, y: 2760, scale: 1.1, hw: 68, hh: 24, shW: 176, label: 'Nhà Sấy Măng', dialog: 'Mùi măng khô thơm lừng lan khắp bìa rừng, nhưng cẩn thận quái vật kéo đến!', smoke: { ox: 0, oy: -102, color: 0xe6e0cf } },
			// Suối Ngọc (2)
			{ id: 'tl_fishing_hut', existing: true, key: 'tl_prop_choi_cau', x: 7720, y: 6095, label: 'Chòi Câu Cá Suối Ngọc' },
			{ id: 'tl_stream_teahouse', key: 'lm_gazebo', x: 8160, y: 6160, scale: 1.14, hw: 64, hh: 28, shW: 168, label: 'Quán Trà Bên Suối', dialog: 'Nước pha trà lấy từ dòng Suối Ngọc ngay dưới chân thác, ngọt thanh mát lành.' },
			// Đầm Sương (2)
			{ id: 'tl_swamp_post', key: 'tl_prop_choi_cau', x: 8320, y: 9440, scale: 1.12, hw: 62, hh: 22, shW: 168, label: 'Trạm Quan Sát Đầm Sương', dialog: 'Chướng khí Đầm Sương dày đặc — chiêu hệ Lôi khắc chế quái hệ Độc cực tốt!' },
			{ id: 'tl_moss_shrine', key: 'bamboo_pavilion', x: 8900, y: 9460, scale: 1.0, hw: 82, hh: 34, shW: 204, label: 'Đền Cổ Rêu Phong', dialog: 'Ngôi đền bị bỏ hoang từ khi Trúc Yêu Vương thức tỉnh dưới tán tre.' },
			// Miếu Boss (2)
			{ id: 'tl_boss_shrine', existing: true, key: 'bamboo_pavilion', x: 12800, y: 3690, label: 'Miếu Cổ Trúc Lâm', banner: { ox: -68, oy: -66, key: 'mv_flora_banner' } },
			{ id: 'tl_boss_gate_bld', key: 'tl_str_gate_boss', x: 12360, y: 3820, scale: 1.14, hw: 34, hh: 18, shW: 150, solid: false, label: 'Cổng Đá Miếu Trúc', dialog: 'Cổng đá phong ấn lối vào lãnh địa Trúc Yêu Vương. Hãy kiểm tra Đan Hồi Xuân trước khi tiến vào!' },
		],
		addedNpcs: [
			// Làng Trúc (3)
			{ id: 'tl_add_01', name: 'Nông dân gánh tre', imgKey: 'ts_npc_tieuphu_s', x: 2250, y: 6560, action: 'forge_hammer', patrol: [{ x: 2140, y: 6580 }, { x: 2560, y: 6580 }], dialog: 'Hôm nay tre tốt quá, nhưng ra ngoài cổng làng nhớ coi chừng Xà Yêu!' },
			{ id: 'tl_add_02', name: 'Thầy thuốc Làng Trúc', imgKey: 'ts_npc_ysi_s', x: 2400, y: 6760, action: 'idle', dialog: 'Mỗi bụi Linh Thảo hái dọc đường đều tăng kinh nghiệm và linh thạch.' },
			{ id: 'tl_add_03', name: 'Thợ dệt nón lá', imgKey: 'tl_npc_thogiay_s', x: 1960, y: 6150, action: 'sit_read', dialog: 'Làng ta giữ nghề làm giấy và đan nón bao đời, mong đạo hữu sớm tìm lại chữ trên giếng!' },
			// Rừng Sâu (2)
			{ id: 'tl_add_04', name: 'Người hái linh thảo', imgKey: 'tl_npc_lukhach_s', x: 4520, y: 2850, action: 'idle', patrol: [{ x: 4440, y: 2880 }, { x: 4720, y: 2880 }], dialog: 'Góc Tây Bắc Rừng Sâu có rương báu giấu sau hàng tre cổ!' },
			{ id: 'tl_add_05', name: 'Lính canh rừng tre', imgKey: 'tl_npc_linhgac_s', x: 5120, y: 2890, action: 'spar', dialog: 'Nhà sấy măng này vừa bị Hoa Ăn Thịt quấy phá tối qua — cảm ơn ngươi đi ngang!' },
			// Suối Ngọc (2)
			{ id: 'tl_add_06', name: 'Trà nương Suối Ngọc', imgKey: 'tl_npc_bena_s', x: 8160, y: 6280, action: 'idle', dialog: 'Chào đạo hữu! Ngồi nghỉ ngắm thác Suối Ngọc và cá chép koi nhảy nhé!' },
			{ id: 'tl_add_07', name: 'Học giả khảo cổ', imgKey: 'tk_npc_hocgia_s', x: 7860, y: 6350, action: 'sit_read', patrol: [{ x: 7740, y: 6350 }, { x: 8040, y: 6350 }], dialog: 'Bia Suối Ngọc đặt bên bờ Đông Nam hồ để không chắn tầm nhìn dòng thác.' },
			// Đầm Sương (2)
			{ id: 'tl_add_08', name: 'Đạo sĩ giải độc', imgKey: 'mv_npc_thaydong_s', x: 8320, y: 9560, action: 'meditate', dialog: 'Khí độc quanh đầm làm chậm nhịp thở — nhớ ưu tiên đánh chiêu Lôi!' },
			{ id: 'tl_add_09', name: 'Trinh sát Đầm Sương', imgKey: 'ts_npc_thosan_s', x: 8900, y: 9580, action: 'spar', dialog: 'Đền Cổ Rêu Phong có lưu lại dấu vết về Trúc Yêu Vương.' },
			// Đường nối giữa các phân khu (3)
			{ id: 'tl_add_10', name: 'Tuần đinh (Làng ↔ Rừng)', imgKey: 'tl_npc_linhgac_s', x: 3560, y: 4520, action: 'spar', patrol: [{ x: 2900, y: 5500 }, { x: 3560, y: 4520 }, { x: 4320, y: 3250 }], speed: 70, pauseSec: 1.5, dialog: 'Giữa Làng Trúc và Rừng Sâu có nhiều bụi Linh Thảo quý lắm đấy!' },
			{ id: 'tl_add_11', name: 'Thương nhân tre (Làng ↔ Suối)', imgKey: 'mv_npc_laibuon_s', x: 5200, y: 6200, action: 'idle', patrol: [{ x: 3400, y: 6200 }, { x: 5200, y: 6200 }, { x: 6600, y: 6200 }], speed: 68, pauseSec: 1.6, dialog: 'Đi qua cầu đá lớn phía Đông Suối Ngọc là sang bờ Miếu Boss!' },
			{ id: 'tl_add_12', name: 'Kiếm khách trinh sát (Suối ↔ Miếu)', imgKey: 'sm_disc_sword1', x: 10800, y: 5000, action: 'spar', patrol: [{ x: 10100, y: 5185 }, { x: 11200, y: 4720 }, { x: 12100, y: 4100 }], speed: 74, pauseSec: 1.4, dialog: 'Ta vừa trinh sát Miếu Cổ — Trúc Yêu Vương canh giữ Cổ Ấn đầu tiên ở đó!' },
		],
		corridorHerbs: [
			{ id: 'tl_ch_1', x: 3320, y: 4920, label: 'Măng Linh Khí' },
			{ id: 'tl_ch_2', x: 4180, y: 3720, label: 'Lá Trúc Ngọc' },
			{ id: 'tl_ch_3', x: 5450, y: 5980, label: 'Thảo Dược Đường Đông' },
			{ id: 'tl_ch_4', x: 6320, y: 4520, label: 'Thanh Trúc Thảo' },
			{ id: 'tl_ch_5', x: 8140, y: 8320, label: 'Sương Lộ Thảo' },
			{ id: 'tl_ch_6', x: 10940, y: 5620, label: 'Linh Thảo Bờ Đông' },
			{ id: 'tl_ch_7', x: 11680, y: 4680, label: 'Cổ Diệp Miếu Trúc' },
		],
		patrolSpots: [
			{ x: 5020, y: 2840, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4'] },
			{ x: 5520, y: 3920, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4'] },
			{ x: 8440, y: 9590, patrolDx: -85, monsterIds: ['truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 8860, y: 9440, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 10920, y: 6180, patrolDx: 80, monsterIds: ['truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 12800, y: 3960, patrolDx: 80, bossOnly: true },
		],
	},
	tang_kinh_cac: {
		buildings: [
			// Tiền Sảnh (3)
			{ id: 'tk_gate_read', existing: true, key: 'tk_str_gate_read', x: 2720, y: 6160, label: 'Cổng Đọc Sách', lantern: { ox: -48, oy: -28, key: 'tk_dec_lantern_tall' } },
			{ id: 'tk_main_lobby', key: 'bamboo_pavilion', x: 2400, y: 5800, scale: 1.06, hw: 86, hh: 36, shW: 220, label: 'Tiền Sảnh Nghênh Thư', dialog: 'Nơi đăng ký mượn kinh thư và kiểm tra tiến độ Cổ Ngữ của mọi đạo hữu.', lantern: { ox: 64, oy: -24, key: 'tk_dec_lantern_tall' }, smoke: { ox: 0, oy: -120, color: 0xf1e8d6 } },
			{ id: 'tk_keeper_pav', key: 'lm_gazebo', x: 2020, y: 6160, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Lầu Thủ Thư', dialog: 'Thủ thư An lưu giữ danh mục vạn quyển bí kíp cổ.' },
			// Gian Đông (3)
			{ id: 'tk_shelf_north', existing: true, key: 'bookshelf_ancient', x: 4800, y: 2680, label: 'Gian Kệ Cổ Bắc' },
			{ id: 'tk_shelf_secret', key: 'tk_str_shelf_arch', x: 5220, y: 2660, scale: 1.08, hw: 58, hh: 24, shW: 148, label: 'Tháp Kệ Xoay Bí Mật', dialog: 'Bà quét sân từng nói kệ sách thứ ba ở Gian Đông xoay mở ra ngách ẩn!' },
			{ id: 'tk_shelf_west', key: 'tk_str_shelf_tall', x: 4360, y: 2720, scale: 1.08, hw: 52, hh: 22, shW: 132, label: 'Gian Kệ Cổ Nam', dialog: 'Hàng trăm cuộn trúc và bí kíp nhập môn xếp ngay ngắn theo từng cấp độ.' },
			// Gian Tây (2)
			{ id: 'tk_reading_hall', existing: true, key: 'tk_str_screen', x: 7600, y: 6030, label: 'Điện Bình Phong Cổ Tự', lantern: { ox: -78, oy: -18, key: 'tk_dec_lantern_tall' } },
			{ id: 'tk_copy_pav', key: 'bamboo_pavilion', x: 7600, y: 6560, scale: 1.04, hw: 86, hh: 36, shW: 214, label: 'Đại Sảnh Chép Kinh', dialog: 'Mùi mực tàu quyện hương trầm — nơi sao lục các bản Cổ Ngữ bị phai chữ.', smoke: { ox: -36, oy: -115, color: 0xf1e8d6 } },
			// Sân Hồ Sen (3)
			{ id: 'tk_lotus_pav', key: 'lm_gazebo', x: 7980, y: 9560, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Thủy Tạ Hồ Sen', dialog: 'Đứng đây ngắm cá chép koi bơi giữa lá sen và thác non bộ róc rách.' },
			{ id: 'tk_rockery_view', key: 'lm_gazebo', x: 8820, y: 9560, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Lầu Ngắm Non Bộ', dialog: 'Tương truyền người ngồi tĩnh tâm ở đây đọc sách nhớ nhanh gấp đôi.' },
			{ id: 'tk_zen_tea', key: 'bamboo_pavilion', x: 8400, y: 9980, scale: 1.02, hw: 84, hh: 34, shW: 206, label: 'Đình Trà Tĩnh Tâm', dialog: 'Thưởng chén trà sen ấm trước khi bước qua hành lang tới Tầng Mật.', lantern: { ox: 56, oy: -20, key: 'tk_dec_lantern_tall' } },
			// Tầng Mật (2)
			{ id: 'tk_secret_gate', existing: true, key: 'tk_str_gate_secret', x: 12560, y: 3820, label: 'Cổng Phong Ấn Mật Đạo', banner: { ox: -52, oy: -70, key: 'mv_flora_banner' } },
			{ id: 'tk_secret_hall', key: 'bamboo_pavilion', x: 12960, y: 3680, scale: 1.08, hw: 88, hh: 38, shW: 224, label: 'Đại Điện Tầng Mật Kinh Văn', dialog: 'Tàng Kinh Hộ Pháp mang hệ Lôi — hệ Băng sẽ khắc chế (+30% sát thương)!', lantern: { ox: 64, oy: -24, key: 'tk_dec_lantern_tall' } },
		],
		addedNpcs: [
			// Tiền Sảnh (2)
			{ id: 'tk_add_01', name: 'Thư đồng đón khách', imgKey: 'tk_npc_tieudong_s', x: 2400, y: 5940, action: 'idle', patrol: [{ x: 2280, y: 5960 }, { x: 2540, y: 5960 }], dialog: 'Bệ Truyền Tống ngay giữa Tiền Sảnh dẫn tới mọi phân khu trong thư viện!' },
			{ id: 'tk_add_02', name: 'Vệ thư tiền sảnh', imgKey: 'tl_npc_linhgac_s', x: 2020, y: 6280, action: 'spar', dialog: 'Cả 4 khu Tiền Sảnh, Gian Đông, Gian Tây và Sân Hồ Sen đều tuyệt đối an toàn!' },
			// Gian Đông (2)
			{ id: 'tk_add_03', name: 'Sao lục viên', imgKey: 'tk_npc_laochep_s', x: 4380, y: 2860, action: 'sit_read', dialog: 'Ta đang phục chế các bản chữ Reading từ kệ cổ phía Nam.' },
			{ id: 'tk_add_04', name: 'Đệ tử tìm bí kíp', imgKey: 'sm_disc_read', x: 5220, y: 2810, action: 'sit_read', dialog: 'Chạm vào kệ cổ phía sau để mở ngay bài luyện Reading!' },
			// Gian Tây (2)
			{ id: 'tk_add_05', name: 'Học sĩ biên tập', imgKey: 'tk_npc_hocgia_s', x: 7600, y: 6680, action: 'sit_read', patrol: [{ x: 7420, y: 6680 }, { x: 7780, y: 6680 }], dialog: 'Đọc chậm và hiểu ngữ cảnh giúp trả lời câu hỏi 10 giây dễ dàng hơn nhiều.' },
			{ id: 'tk_add_06', name: 'Sư tỷ chép sử', imgKey: 'tg_npc_suquan_s', x: 7420, y: 6180, action: 'sit_read', dialog: 'Mỗi từ con thuộc đều được ghi vào Sổ Từ Vựng để ôn theo hộp Leitner.' },
			// Sân Hồ Sen (2)
			{ id: 'tk_add_07', name: 'Trà đồng hồ sen', imgKey: 'tl_npc_bena_s', x: 8400, y: 10090, action: 'idle', dialog: 'Mời đạo hữu nghỉ chân bên hồ sen cá chép vàng!' },
			{ id: 'tk_add_08', name: 'Học giả ngắm thác', imgKey: 'tg_npc_van_s', x: 8820, y: 9690, action: 'idle', patrol: [{ x: 8680, y: 9700 }, { x: 8940, y: 9700 }], dialog: 'Thác non bộ này dẫn mạch linh khí nuôi cả vườn sen Tàng Kinh Các.' },
			// Đường nối giữa các phân khu & cửa Tầng Mật (3)
			{ id: 'tk_add_09', name: 'Thư sinh (Tiền Sảnh ↔ Gian Đông)', imgKey: 'tl_npc_lukhach_s', x: 3560, y: 4520, action: 'idle', patrol: [{ x: 2800, y: 5600 }, { x: 3560, y: 4520 }, { x: 4320, y: 3240 }], speed: 70, pauseSec: 1.5, dialog: 'Dọc lối nối này thỉnh thoảng có Cổ Thảo rơi ra từ những cuộn kinh cũ.' },
			{ id: 'tk_add_10', name: 'Tuần thư vệ (Hành lang Giữa)', imgKey: 'sm_disc_sword2', x: 5200, y: 6200, action: 'spar', patrol: [{ x: 3400, y: 6200 }, { x: 5200, y: 6200 }, { x: 6600, y: 6200 }], speed: 72, pauseSec: 1.4, dialog: 'Cẩn thận khi bước ra hành lang Đông Bắc — Thư Linh tuần tra ngoài đó!' },
			{ id: 'tk_add_11', name: 'Đạo sĩ canh mật đạo', imgKey: 'mv_npc_thaydong_s', x: 12560, y: 3960, action: 'meditate', dialog: 'Sau Cổng Phong Ấn là Tầng Mật Kinh Văn nơi Tàng Kinh Hộ Pháp ngự trị!' },
		],
		corridorHerbs: [
			{ id: 'tk_ch_1', x: 3420, y: 4860, label: 'Mặc Hương Thảo' },
			{ id: 'tk_ch_2', x: 4920, y: 6020, label: 'Cổ Tự Diệp' },
			{ id: 'tk_ch_3', x: 6260, y: 4460, label: 'Bút Linh Thảo' },
			{ id: 'tk_ch_4', x: 8060, y: 8160, label: 'Liên Hoa Lộ' },
			{ id: 'tk_ch_5', x: 9640, y: 5280, label: 'Kinh Văn Chi' },
			{ id: 'tk_ch_6', x: 11380, y: 4620, label: 'Huyền Quyển Thảo' },
		],
		patrolSpots: [
			{ x: 8650, y: 2780, patrolDx: 85 },
			{ x: 10320, y: 4920, patrolDx: 80 },
			{ x: 12180, y: 4320, patrolDx: -75 },
			{ x: 12920, y: 3940, patrolDx: 75, bossOnly: true },
		],
	},
	tuyet_son: {
		buildings: [
			// Trại Chân Núi (3)
			{ id: 'ts_cmd_tent', existing: true, key: 'ts_str_tent', x: 2250, y: 6120, label: 'Lều Chỉ Huy Trại Tuyết', smoke: { ox: 0, oy: -95, color: 0xe2e8f0 }, lantern: { ox: -68, oy: -12, key: 'snow_lantern' } },
			{ id: 'ts_med_tent', existing: true, key: 'ts_str_tent', x: 2610, y: 6105, label: 'Lều Y Tế Tuyết Sơn', lantern: { ox: 64, oy: -12, key: 'snow_lantern' } },
			{ id: 'ts_supply_tent', key: 'ts_str_tent', x: 2400, y: 6620, scale: 1.06, hw: 88, hh: 36, shW: 196, label: 'Kho Củi & Lều Hậu Cần', dialog: 'Dự trữ củi khô, áo lông yak và trà nóng chống hàn khí trên Đỉnh Long Tuyết.', smoke: { ox: 20, oy: -92, color: 0xe2e8f0 } },
			// Sườn Thông Tuyết (2)
			{ id: 'ts_slope_gate', existing: true, key: 'ts_str_gate_monster', x: 4580, y: 2890, label: 'Cổng Vào Sườn Tuyết' },
			{ id: 'ts_pine_watch', key: 'lm_gazebo', x: 5040, y: 2740, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Chòi Canh Rừng Thông', dialog: 'Từ đây quan sát được cả đàn Hàn Băng Bạch Lang di chuyển dọc sườn tuyết.' },
			// Hang Băng Pha Lê (2)
			{ id: 'ts_ice_shrine', key: 'lm_gazebo', x: 7980, y: 9520, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Đền Pha Lê Hang Băng', dialog: 'Tiếng gió vọng qua tinh thể băng nghe giống hệt âm thanh của bài Listening cổ!' },
			{ id: 'ts_yak_shed', key: 'ts_str_tent', x: 8840, y: 9540, scale: 1.08, hw: 92, hh: 38, shW: 200, label: 'Chuồng Trú Bão Đàn Yak', dialog: 'Cô bé chăn yak đưa đàn yak vào trú tại đây mỗi khi bão tuyết kéo về.' },
			// Cầu Treo Vực Sâu (2)
			{ id: 'ts_frost_altar', existing: true, key: 'frost_altar', x: 7600, y: 6120, label: 'Đài Nghe Cổ Ngữ', lantern: { ox: -72, oy: -12, key: 'snow_lantern' } },
			{ id: 'ts_bridge_post', key: 'ts_str_tent', x: 8080, y: 6180, scale: 1.04, hw: 86, hh: 36, shW: 192, label: 'Trạm Gác Đầu Cầu Treo', dialog: 'Vượt cầu đá phía Đông là tiến vào lãnh địa của Băng Long!', smoke: { ox: 0, oy: -90, color: 0xe0f2fe } },
			// Đỉnh Long Tuyết (2)
			{ id: 'ts_boss_gate', existing: true, key: 'ts_str_gate_boss', x: 12560, y: 3830, label: 'Cổng Long Tuyết' },
			{ id: 'ts_dragon_hall', key: 'lm_gazebo', x: 13000, y: 3720, scale: 1.14, hw: 64, hh: 28, shW: 166, label: 'Điện Cổ Long Tuyết', dialog: 'Băng Long mang hệ Băng — chiêu hệ Hỏa khắc chế mạnh (+30% sát thương)!' },
		],
		addedNpcs: [
			// Trại Chân Núi (3)
			{ id: 'ts_add_01', name: 'Người dẫn đường leo núi', imgKey: 'ts_npc_doitruong_s', x: 2400, y: 6750, action: 'spar', patrol: [{ x: 2240, y: 6750 }, { x: 2560, y: 6750 }], dialog: 'Hãy bật Ngự Kiếm [F] nếu muốn lướt nhanh qua cơn bão tuyết!' },
			{ id: 'ts_add_02', name: 'Thương nhân áo lông', imgKey: 'mv_npc_laibuon_s', x: 2250, y: 6260, action: 'idle', dialog: 'Bán thảo dược giữ ấm và bùa hộ mệnh chống đóng băng!' },
			{ id: 'ts_add_03', name: 'Chiến sĩ giữ lửa', imgKey: 'ts_npc_tieuphu_s', x: 2610, y: 6240, action: 'forge_hammer', dialog: 'Ngọn lửa giữa trại không bao giờ được tắt!' },
			// Sườn Thông (2)
			{ id: 'ts_add_04', name: 'Trinh sát tuyết Bắc', imgKey: 'ts_npc_thosan_s', x: 5040, y: 2870, action: 'spar', patrol: [{ x: 4920, y: 2880 }, { x: 5200, y: 2880 }], dialog: 'Phía Đông Bắc sườn thông có rương cổ giấu sau những khối đá tuyết!' },
			{ id: 'ts_add_05', name: 'Đệ tử tầm băng', imgKey: 'tl_npc_lukhach_s', x: 4580, y: 3010, action: 'idle', dialog: 'Hàn Băng Bạch Lang di chuyển rất nhanh — chuẩn bị chiêu Hỏa nhé!' },
			// Hang Băng (2)
			{ id: 'ts_add_06', name: 'Mục đồng Yak', imgKey: 'ts_npc_cobeyak_s', x: 8840, y: 9660, action: 'idle', patrol: [{ x: 8700, y: 9660 }, { x: 8960, y: 9660 }], dialog: 'Đàn yak luôn biết trước khi nào thác băng đổi dòng.' },
			{ id: 'ts_add_07', name: 'Học giả băng học', imgKey: 'tk_npc_hocgia_s', x: 7980, y: 9650, action: 'sit_read', dialog: 'Mỗi viên Tinh Thể Băng ở đây cộng hưởng âm tần của Cổ Ngữ Listening!' },
			// Cầu Treo (2)
			{ id: 'ts_add_08', name: 'Đệ tử luyện nghe', imgKey: 'sm_disc_meditate1', x: 7420, y: 6260, action: 'meditate', dialog: 'Lắng nghe từng âm tiết rõ ràng là chìa khóa phá giáp băng của Băng Long.' },
			{ id: 'ts_add_09', name: 'Chiến sĩ canh cầu', imgKey: 'tl_npc_linhgac_s', x: 8080, y: 6300, action: 'spar', dialog: 'Qua cầu treo phía Đông là hành lang dẫn thẳng lên Đỉnh Long Tuyết!' },
			// Tuần tra dọc đường nối giữa 5 phân khu (3)
			{ id: 'ts_add_10', name: 'Trinh sát (Trại ↔ Sườn Thông)', imgKey: 'ts_npc_thosan_s', x: 3560, y: 4520, action: 'spar', patrol: [{ x: 2800, y: 5500 }, { x: 3560, y: 4520 }, { x: 4320, y: 3250 }], speed: 72, pauseSec: 1.5, dialog: 'Giữa Trại và Sườn Thông có nhiều Tinh Thể tuyết sáng lấp lánh!' },
			{ id: 'ts_add_11', name: 'Phu vận củi (Trại ↔ Cầu Treo)', imgKey: 'ts_npc_tieuphu_s', x: 5200, y: 6200, action: 'idle', patrol: [{ x: 3400, y: 6200 }, { x: 5200, y: 6200 }, { x: 6600, y: 6200 }], speed: 66, pauseSec: 1.6, dialog: 'Ta đang kéo xe củi tiếp tế sang Trạm Gác Đầu Cầu Treo.' },
			{ id: 'ts_add_12', name: 'Tiên khách (Cầu Treo ↔ Đỉnh Long)', imgKey: 'tg_npc_van_s', x: 10800, y: 5100, action: 'idle', patrol: [{ x: 10120, y: 5185 }, { x: 11200, y: 4720 }, { x: 12120, y: 4120 }], speed: 74, pauseSec: 1.4, dialog: 'Cẩn thận khi vượt sang bờ Đông — Băng Long đang gầm vang trên đỉnh!' },
		],
		corridorHerbs: [
			{ id: 'ts_ch_1', x: 3460, y: 4860, label: 'Tuyết Liên Thảo' },
			{ id: 'ts_ch_2', x: 5120, y: 5860, label: 'Hàn Sương Diệp' },
			{ id: 'ts_ch_3', x: 6220, y: 4460, label: 'Băng Tâm Chi' },
			{ id: 'ts_ch_4', x: 8140, y: 8260, label: 'Ngọc Tuyết Thảo' },
			{ id: 'ts_ch_5', x: 10960, y: 5520, label: 'Long Tu Thảo' },
			{ id: 'ts_ch_6', x: 11720, y: 4580, label: 'Tinh Thể Thảo' },
		],
		patrolSpots: [
			{ x: 4920, y: 2880, patrolDx: 90 },
			{ x: 5220, y: 3920, patrolDx: 80 },
			{ x: 8310, y: 9590, patrolDx: -85 },
			{ x: 10940, y: 5820, patrolDx: 80 },
			{ x: 12860, y: 3920, patrolDx: 80, bossOnly: true },
		],
	},
	ma_vuc: {
		buildings: [
			// Cổng Đổ Nát — mv_gate (3)
			{ id: 'mv_camp', existing: true, key: 'mv_str_camp', x: 2260, y: 6110, label: 'Trại Lưu Vong Khải', smoke: { ox: 0, oy: -95, color: 0xc2b2b8 }, banner: { ox: -62, oy: -54, key: 'mv_flora_banner' } },
			{ id: 'mv_bone_tower', key: 'broken_pillar', x: 2640, y: 6120, scale: 1.12, hw: 58, hh: 28, shW: 132, label: 'Tháp Canh Xương Đá', dialog: 'Tháp canh giữ cổng Tây Ma Vực, nơi quân lưu vong theo dõi làn sóng quái Hỏa.' },
			{ id: 'mv_ruin_supply', key: 'mv_str_camp', x: 2400, y: 6620, scale: 1.04, hw: 92, hh: 38, shW: 196, label: 'Kho Quân Nhu Đổ Nát', dialog: 'Vũ khí cũ và dược liệu còn sót lại sau trận chiến với Vô Tự.' },
			// Đồng Dung Nham — mv_lava (3)
			{ id: 'mv_lava_watch', key: 'broken_pillar', x: 7980, y: 9520, scale: 1.15, hw: 60, hh: 28, shW: 138, label: 'Trạm Quan Sát Nham Thạch', dialog: 'Dòng dung nham cuộn chảy dữ dội — đừng bước chệch khỏi cầu đá lớn!' },
			{ id: 'mv_fire_shrine', key: 'demon_altar', x: 8840, y: 9540, scale: 0.96, hw: 80, hh: 36, shW: 170, label: 'Đền Lửa Cổ', dialog: 'Chiêu hệ Độc và Băng có thể làm dịu ngọn lửa cuồng bạo của quái Ma Vực.' },
			{ id: 'mv_bridge_tower', key: 'mv_str_gate_monster', x: 8400, y: 9940, scale: 1.08, hw: 44, hh: 20, shW: 148, solid: false, label: 'Tháp Đá Cầu Dung Nham', dialog: 'Phía Nam là vực nham thạch sâu không đáy, hãy cẩn trọng mỗi bước!' },
			// Làng Cháy — mv_village (4)
			{ id: 'mv_burnt_1', existing: true, key: 'mv_prop_nha_chay', x: 4680, y: 2690, label: 'Nhà Nguyền Cháy Rụi Bắc', smoke: { ox: 12, oy: -88, color: 0xa89ea2 } },
			{ id: 'mv_burnt_2', key: 'mv_prop_nha_chay', x: 5100, y: 2690, scale: 1.12, flip: true, hw: 86, hh: 36, shW: 192, label: 'Nhà Nguyền Cháy Rụi Đông', dialog: 'Mái gỗ cháy đen nhưng trên khung cửa vẫn khắc mờ vài chữ Cổ Ngữ ngay thẳng.' },
			{ id: 'mv_burnt_3', key: 'mv_prop_nha_chay', x: 4340, y: 2940, scale: 1.08, hw: 84, hh: 36, shW: 186, label: 'Nhà Nguyền Cháy Rụi Tây', dialog: 'Người làng từng sống yên bình cho tới ngày Vô Tự bẻ cong nghĩa mọi câu chữ.' },
			{ id: 'mv_soul_shrine', key: 'demon_altar', x: 4840, y: 3140, scale: 0.94, hw: 78, hh: 34, shW: 164, label: 'Miếu Hồn Làng Cháy', dialog: 'Thầy đồng lập miếu này để cầu siêu cho những oán hồn còn quên mất tên mình.' },
			// Lò Đảo Nghĩa — mv_furnace (3)
			{ id: 'mv_forge_main', existing: true, key: 'mv_str_forge', x: 7600, y: 6105, label: 'Đại Lò Đảo Nghĩa', smoke: { ox: 0, oy: -128, color: 0xb8a39c } },
			{ id: 'mv_demon_smithy', key: 'mv_str_forge', x: 7140, y: 6220, scale: 0.96, hw: 72, hh: 32, shW: 158, label: 'Xưởng Rèn Ma Khí', dialog: 'Rèn vũ khí kháng Hỏa để đối đầu Ma Long tại Điện Hắc Diện Thạch!' },
			{ id: 'mv_truth_hall', key: 'mv_str_camp', x: 8080, y: 6200, scale: 1.04, hw: 90, hh: 38, shW: 194, label: 'Lầu Giữ Nghĩa Cổ', dialog: '“Black khác White, Rise khác Fall” — đọc vững nghĩa gốc để phá lời nguyền!' },
			// Điện Ma Long — mv_hall (2)
			{ id: 'mv_boss_gate', existing: true, key: 'mv_str_gate_boss', x: 12460, y: 3830, label: 'Cổng Huyết Ngọc', banner: { ox: 58, oy: -72, key: 'mv_flora_banner' } },
			{ id: 'mv_boss_altar', existing: true, key: 'demon_altar', x: 12800, y: 3710, label: 'Điện Ma Long' },
		],
		addedNpcs: [
			// Cổng Đổ Nát (3)
			{ id: 'mv_add_01', name: 'Binh sĩ lưu vong', imgKey: 'mv_npc_khai_s', x: 2400, y: 6750, action: 'spar', patrol: [{ x: 2240, y: 6750 }, { x: 2560, y: 6750 }], dialog: 'Từ Cổng Đổ Nát có 2 hướng: phía Bắc tới Làng Cháy, phía Đông tới Lò Đảo Nghĩa.' },
			{ id: 'mv_add_02', name: 'Y sĩ chiến trường', imgKey: 'ts_npc_ysi_s', x: 2260, y: 6260, action: 'idle', dialog: 'Nhớ giữ đầy Đan Hồi Xuân trước khi đặt chân vào Đồng Dung Nham!' },
			{ id: 'mv_add_03', name: 'Lính canh cổng Tây', imgKey: 'tl_npc_linhgac_s', x: 2640, y: 6250, action: 'spar', dialog: 'Phía sau cổng này chính là Tuyết Sơn băng giá — cần đi thì bấm [M]!' },
			// Đồng Dung Nham (2)
			{ id: 'mv_add_04', name: 'Trinh sát dung nham', imgKey: 'ts_npc_thosan_s', x: 7980, y: 9660, action: 'spar', patrol: [{ x: 7860, y: 9660 }, { x: 8140, y: 9660 }], dialog: 'Thác dung nham phía Bắc đổ xuống như mưa lửa, đừng lại quá gần mép khe!' },
			{ id: 'mv_add_05', name: 'Học giả hỏa thạch', imgKey: 'tk_npc_hocgia_s', x: 8840, y: 9670, action: 'sit_read', dialog: 'Đá hắc diện thạch tại đây chứa tro của những cuộn kinh cổ từng bị thiêu.' },
			// Làng Cháy (3)
			{ id: 'mv_add_06', name: 'Dân làng sống sót', imgKey: 'tl_npc_lukhach_s', x: 5100, y: 2820, action: 'idle', dialog: 'Xin đạo hữu giải cứu những linh hồn còn mắc kẹt quanh Miếu Hồn!' },
			{ id: 'mv_add_07', name: 'Oan hồn tìm chữ', imgKey: 'mv_npc_hontre_s', x: 4340, y: 3080, action: 'meditate', dialog: 'Chữ… chữ tên làng ta là gì… nếu trả lời đúng, sương khói sẽ tan!' },
			{ id: 'mv_add_08', name: 'Bà giữ miếu tro', imgKey: 'tk_npc_baquet_s', x: 4840, y: 3260, action: 'sweep', dialog: 'Mỗi sáng ta vẫn quét tro trước Miếu Hồn chờ người mang ánh sáng trở về.' },
			// Lò Đảo Nghĩa (2)
			{ id: 'mv_add_09', name: 'Học giả giải nghĩa', imgKey: 'tg_npc_suquan_s', x: 8080, y: 6320, action: 'sit_read', dialog: 'Lò Đảo Nghĩa là khu an toàn duy nhất giữa lòng Ma Vực — nghỉ chân đi!' },
			{ id: 'mv_add_10', name: 'Thợ rèn hắc thạch', imgKey: 'sm_disc_forge1', x: 7140, y: 6340, action: 'forge_hammer', dialog: 'Ta đang tôi thanh kiếm khắc chế Ma Long — nhớ vào Túi đồ [I] kiểm tra!' },
			// Tuần tra dọc đường nối giữa 5 phân khu (3)
			{ id: 'mv_add_11', name: 'Lính trinh sát (Cổng ↔ Làng)', imgKey: 'mv_npc_khai_s', x: 3560, y: 4520, action: 'spar', patrol: [{ x: 2800, y: 5500 }, { x: 3560, y: 4520 }, { x: 4220, y: 3260 }], speed: 72, pauseSec: 1.5, dialog: 'Dọc lối nối lên Làng Cháy có nhiều Hỏa Liên Thảo mọc giữa kẽ đá.' },
			{ id: 'mv_add_12', name: 'Thương nhân tro tàn (Đường Giữa)', imgKey: 'mv_npc_laibuon_s', x: 5200, y: 6200, action: 'idle', patrol: [{ x: 3400, y: 6200 }, { x: 5200, y: 6200 }, { x: 6600, y: 6200 }], speed: 68, pauseSec: 1.6, dialog: 'Cả hai đầu tuyến đường này đều được canh phòng rất kỹ!' },
			{ id: 'mv_add_13', name: 'Chiến sĩ (Lò ↔ Điện Ma Long)', imgKey: 'sm_disc_sword2', x: 10800, y: 5000, action: 'spar', patrol: [{ x: 10120, y: 5180 }, { x: 11200, y: 4680 }, { x: 12100, y: 4120 }], speed: 74, pauseSec: 1.4, dialog: 'Qua Cổng Huyết Ngọc là Điện Ma Long — hạ nó để mở lối lên Thiên Giới!' },
		],
		corridorHerbs: [
			{ id: 'mv_ch_1', x: 3420, y: 4860, label: 'Hỏa Liên Thảo' },
			{ id: 'mv_ch_2', x: 5080, y: 5860, label: 'Xích Diệm Diệp' },
			{ id: 'mv_ch_3', x: 6220, y: 4480, label: 'Hắc Thạch Chi' },
			{ id: 'mv_ch_4', x: 8140, y: 8280, label: 'Nham Tủy Thảo' },
			{ id: 'mv_ch_5', x: 10880, y: 5560, label: 'Huyết Long Thảo' },
			{ id: 'mv_ch_6', x: 11640, y: 4620, label: 'U Minh Diệp' },
		],
		patrolSpots: [
			{ x: 4920, y: 2880, patrolDx: 85 },
			{ x: 5220, y: 3920, patrolDx: 80 },
			{ x: 8300, y: 9600, patrolDx: -80 },
			{ x: 10940, y: 5840, patrolDx: 75 },
			{ x: 12860, y: 3920, patrolDx: 80, bossOnly: true },
		],
	},
	thien_gioi: {
		buildings: [
			// Bậc Mây Đăng Tiên — tg_steps (2)
			{ id: 'tg_welcome_gate', key: 'tg_str_gate_garden', x: 2400, y: 5780, scale: 1.12, hw: 44, hh: 20, shW: 156, solid: false, label: 'Cổng Đăng Tiên', dialog: 'Chào mừng đạo hữu bước lên biển mây Bậc Mây Đăng Tiên!', lantern: { ox: -68, oy: -12, key: 'palace_lantern' } },
			{ id: 'tg_welcome_altar', key: 'celestial_altar', x: 2780, y: 6160, scale: 0.94, hw: 80, hh: 36, shW: 170, label: 'Đàn Nghênh Khách Bạch Ngọc', dialog: 'Bệ Truyền Tống ở trung tâm giúp quay về mọi phân khu đã khám phá.' },
			// Vườn Đào Tiên — tg_garden (3)
			{ id: 'tg_garden_gate', existing: true, key: 'tg_str_gate_garden', x: 4590, y: 2890, label: 'Cổng Vườn Đào' },
			{ id: 'tg_peach_pav', existing: true, key: 'lm_pergola_flower', x: 4890, y: 2670, label: 'Đình Thưởng Đào Tiên' },
			{ id: 'tg_herb_house', key: 'tg_str_pavilion', x: 5280, y: 2880, scale: 1.02, hw: 82, hh: 34, shW: 186, label: 'Nhà Dưỡng Linh Thảo', dialog: 'Đào tiên nở rộ quanh năm nhờ sương mây và lời Cổ Ngữ chuẩn xác.' },
			// Hồ Linh Khí & Thác Ngân Hà — tg_lake (2)
			{ id: 'tg_lotus_pedestal', existing: true, key: 'golden_lotus_pedestal', x: 8400, y: 9520, label: 'Đài Sen Vàng' },
			{ id: 'tg_galaxy_pav', key: 'tg_str_pavilion', x: 8860, y: 9560, scale: 1.06, hw: 86, hh: 36, shW: 194, label: 'Thủy Tạ Ngân Hà', dialog: 'Dòng Thác Ngân Hà nối thẳng từ tầng mây xuống hồ sen vàng nuôi dưỡng cả Thiên Giới.', lantern: { ox: 64, oy: -20, key: 'palace_lantern' } },
			// Thư Đài Sổ Trời — tg_library (3)
			{ id: 'tg_book_pav', existing: true, key: 'tg_str_pavilion', x: 7260, y: 6110, label: 'Thư Đài Sổ Trời', lantern: { ox: -62, oy: -18, key: 'palace_lantern' } },
			{ id: 'tg_celestial_altar', existing: true, key: 'celestial_altar', x: 7600, y: 6120, label: 'Thiên Đàn Tối Thượng' },
			{ id: 'tg_sky_mini_lib', key: 'lm_gazebo', x: 8020, y: 6160, scale: 1.12, hw: 62, hh: 28, shW: 162, label: 'Tàng Thiên Tiểu Các', dialog: 'Nơi đối chiếu số từ đã thuộc với trang cuối của cuốn Sổ Trời.' },
			// Đỉnh Trang Cuối — tg_summit (2)
			{ id: 'tg_boss_gate', existing: true, key: 'tg_str_gate_boss', x: 12560, y: 3830, label: 'Cổng Rồng Vàng' },
			{ id: 'tg_cloud_hall', existing: true, key: 'lm_gazebo', x: 13040, y: 3720, label: 'Vọng Vân Lâu & Điện Trang Cuối', banner: { ox: 52, oy: -64, key: 'mv_flora_banner' } },
		],
		addedNpcs: [
			// Bậc Mây Đăng Tiên (3)
			{ id: 'tg_add_01', name: 'Thiên binh gác cổng', imgKey: 'tl_npc_linhgac_s', x: 2400, y: 5920, action: 'spar', patrol: [{ x: 2240, y: 5920 }, { x: 2560, y: 5920 }], dialog: 'Hành trình từ Sơn Môn tới tận Thiên Giới — đạo hữu quả là phi phàm!' },
			{ id: 'tg_add_02', name: 'Hạc sư đón khách', imgKey: 'tg_npc_hacdong_s', x: 2780, y: 6300, action: 'idle', dialog: 'Bệ Truyền Tống ở trung tâm đưa ngươi thẳng về các vùng đất cũ bất cứ lúc nào.' },
			{ id: 'tg_add_03', name: 'Tiên khách cầu đạo', imgKey: 'tl_npc_lukhach_s', x: 2140, y: 6280, action: 'idle', dialog: 'Nghe tiếng chuông Thiên Đàn vang xa thật thanh tĩnh.' },
			// Vườn Đào Tiên (3)
			{ id: 'tg_add_04', name: 'Tiên nữ hái đào', imgKey: 'tl_npc_bena_s', x: 4890, y: 2800, action: 'idle', patrol: [{ x: 4740, y: 2800 }, { x: 5040, y: 2800 }], dialog: 'Đào tiên năm nay chín đỏ nhờ cánh hoa nghe đúng giọng đọc Cổ Ngữ!' },
			{ id: 'tg_add_05', name: 'Dược đồng tiên giới', imgKey: 'tk_npc_tieudong_s', x: 5280, y: 3000, action: 'sit_read', dialog: 'Mỗi bông Tiên Đào Thảo đều chứa linh khí thanh thuần của tầng mây.' },
			{ id: 'tg_add_06', name: 'Tiên ông thưởng hoa', imgKey: 'tl_npc_ongcauca_s', x: 4620, y: 3020, action: 'meditate', dialog: 'Gốc đào ngàn năm bên trái là chỗ ngắm mây đẹp nhất Vườn Đào.' },
			// Hồ Linh Khí & Thác Ngân Hà (2)
			{ id: 'tg_add_07', name: 'Nhạc công cổ cầm', imgKey: 'tg_npc_van_s', x: 8860, y: 9700, action: 'sit_read', dialog: 'Khúc nhạc bên Thác Ngân Hà giúp tĩnh tâm trước trận quyết chiến cuối cùng.' },
			{ id: 'tg_add_08', name: 'Đệ tử canh sen', imgKey: 'sm_disc_meditate2', x: 8160, y: 9660, action: 'meditate', dialog: 'Đài Sen Vàng mở lối thử thách Thiên Kiếp Vô Tận!' },
			// Thư Đài Sổ Trời (2)
			{ id: 'tg_add_09', name: 'Đạo đồng chép Sổ Trời', imgKey: 'tk_npc_laochep_s', x: 7260, y: 6250, action: 'sit_read', dialog: 'Mọi từ vựng tiếng Anh ngươi đã thuộc đều tỏa sáng vàng kim trên Sổ Trời!' },
			{ id: 'tg_add_10', name: 'Tiên học giả', imgKey: 'tk_npc_hocgia_s', x: 8020, y: 6280, action: 'sit_read', patrol: [{ x: 7880, y: 6280 }, { x: 8160, y: 6280 }], dialog: 'Hãy tổng ôn toàn bộ 4 kỹ năng tại Thiên Đàn Tối Thượng trước khi lên đỉnh!' },
			// Tuần tra dọc lối mây nối giữa 5 phân khu (3)
			{ id: 'tg_add_11', name: 'Thiên binh tuần mây (Bắc)', imgKey: 'sm_disc_sword1', x: 3560, y: 4520, action: 'spar', patrol: [{ x: 2800, y: 5500 }, { x: 3560, y: 4520 }, { x: 4280, y: 3260 }], speed: 74, pauseSec: 1.4, dialog: 'Dọc bậc mây lên Vườn Đào có hoa đào tiên rơi phủ kín lối đi!' },
			{ id: 'tg_add_12', name: 'Sứ giả mây (Giữa)', imgKey: 'tg_npc_hacdong_s', x: 5200, y: 6200, action: 'idle', patrol: [{ x: 3400, y: 6200 }, { x: 5200, y: 6200 }, { x: 6600, y: 6200 }], speed: 72, pauseSec: 1.5, dialog: 'Lối thẳng phía Đông đưa thẳng về Thư Đài Sổ Trời — khu an toàn!' },
			{ id: 'tg_add_13', name: 'Tiên tướng (Thư Đài ↔ Đỉnh)', imgKey: 'ts_npc_doitruong_s', x: 10800, y: 5000, action: 'spar', patrol: [{ x: 10120, y: 5180 }, { x: 11200, y: 4680 }, { x: 12120, y: 4120 }], speed: 76, pauseSec: 1.4, dialog: 'Cổ Ngữ Thần Long biến đổi cả 3 pha Nghe · Đọc · Cổ Ngữ. Chúc đạo hữu thắng lợi!' },
		],
		corridorHerbs: [
			{ id: 'tg_ch_1', x: 3420, y: 4860, label: 'Tiên Đào Thảo' },
			{ id: 'tg_ch_2', x: 5080, y: 5860, label: 'Vân Chi Bạch Ngọc' },
			{ id: 'tg_ch_3', x: 6220, y: 4480, label: 'Linh Lộ Tiên Diệp' },
			{ id: 'tg_ch_4', x: 8140, y: 8280, label: 'Ngân Hà Thảo' },
			{ id: 'tg_ch_5', x: 10880, y: 5560, label: 'Thần Long Diệp' },
			{ id: 'tg_ch_6', x: 11640, y: 4620, label: 'Kim Quang Thảo' },
		],
		patrolSpots: [
			{ x: 4920, y: 2980, patrolDx: 85 },
			{ x: 5220, y: 3920, patrolDx: 80 },
			{ x: 8280, y: 9600, patrolDx: -80 },
			{ x: 10940, y: 5840, patrolDx: 80 },
			{ x: 12860, y: 3920, patrolDx: 80, bossOnly: true },
		],
	},
}
