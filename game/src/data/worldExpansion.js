// Dữ liệu quy hoạch trọn bộ 6 vùng Thế Giới Mở 16.384 × 12.288 px (thuần JS, không import Phaser)
// Tái cấu trúc theo 4 quy luật bố cục Khế Linh Đạo:
//   1. Mọi công trình đặt trên sân gạch/đá chữ nhật đối xứng (courtyard grid), minDist >= 420px.
//   2. Công trình chính gắn symFrame: true để tự động có cặp cây + cặp đèn đá đối xứng hai bên cửa chính.
//   3. Mọi NPC bám chặt cửa nhà / mép chợ / giếng / cầu / trục đường chính (KHÔNG thả NPC trơ bãi cỏ).
//   4. Linh Thảo rải sát lề đường trục; Quái CHỈ đặt ở phân khu nguy hiểm (safe: false).

export const ZONE_TARGETS = {
	son_mon: { buildings: 18, addedNpcs: 21, perSubzone: [3, 4, 6, 3, 2] },
	truc_lam: { buildings: 15, addedNpcs: 12, perSubzone: [8, 1, 3, 1, 2] },
	tang_kinh_cac: { buildings: 13, addedNpcs: 11, perSubzone: [3, 4, 3, 2, 1] },
	tuyet_son: { buildings: 11, addedNpcs: 12, perSubzone: [6, 1, 1, 2, 1] },
	ma_vuc: { buildings: 15, addedNpcs: 13, perSubzone: [4, 1, 6, 3, 1] },
	thien_gioi: { buildings: 12, addedNpcs: 13, perSubzone: [3, 2, 1, 4, 2] },
}

export const WORLD_EXPANSION = {
	son_mon: {
		bridges: [],
		buildings: [
			// 1. Quảng Trường Chính Điện (3 công trình — tam giác đối xứng trên sân gạch West)
			{ id: 'sm_main_hall', key: 'grand_sm_palace', x: 4704, y: 5488, scale: 1.15, hw: 145, hh: 52, shW: 390, symFrame: true, label: 'Điện Tiếp Khách Sơn Môn', dialog: 'Chính Điện 2 tầng đồ sộ mái ngói ngọc đón tân đệ tử chuyển sinh. Nhấn [F] bật Ngự Kiếm để ngao du!', smoke: { ox: 0, oy: -195, color: 0xe6edf5 } },
			{ id: 'sm_reg_hall', key: 'sm_bld_hoc_vien', x: 4352, y: 6080, scale: 1.0, hw: 110, hh: 40, shW: 266, label: 'Nhà Đăng Ký Đệ Tử', dialog: 'Chấp sự ghi danh lưu tên tuổi và cấp độ tu vi của mọi đệ tử nội môn.', banner: { ox: -116, oy: -58, key: 'mv_flora_banner' } },
			{ id: 'sm_bell_pav', key: 'grand_sm_bell', x: 5056, y: 6080, scale: 1.06, hw: 94, hh: 36, shW: 226, label: 'Đình Chuông Cổ', dialog: 'Tiếng chuông đồng ngân mỗi sớm nhắc nhở đệ tử ôn luyện 5 từ Cổ Ngữ mỗi ngày.' },
			// 2. Học Viện Cổ Ngữ (4 công trình — lưới 2×2 đối xứng trên sân NW)
			{ id: 'sm_academy_hall', existing: true, key: 'sm_bld_hoc_vien', x: 6048, y: 4208, hw: 120, hh: 42, symFrame: true, label: 'Học Viện Đường', smoke: { ox: 42, oy: -120, color: 0xede6d6 } },
			{ id: 'sm_study_room', key: 'bamboo_pavilion', x: 6752, y: 4208, scale: 1.04, hw: 84, hh: 34, shW: 210, symFrame: true, label: 'Thư Phòng Cổ Ngữ', dialog: 'Phòng đọc yên tĩnh lưu giữ bản chép tay 4 kỹ năng Listening · Speaking · Reading · Writing.' },
			{ id: 'sm_dorm_west', key: 'sm_bld_hoc_vien', x: 6048, y: 4672, scale: 0.96, hw: 106, hh: 38, shW: 252, label: 'Ký Túc Đệ Tử Tây', dialog: 'Nơi nghỉ ngơi của tân đệ tử theo học Cổ Ngữ sơ cấp.' },
			{ id: 'sm_dorm_east', key: 'sm_bld_hoc_vien', x: 6752, y: 4672, scale: 0.96, flip: true, hw: 106, hh: 38, shW: 252, label: 'Ký Túc Đệ Tử Đông', dialog: 'Khu nội trú yên bình nhìn ra sườn núi tùng xanh.' },
			// 3. Rèn Phường & Chợ Sơn Môn (6 công trình — lưới 2×3 thẳng hàng trên sân Center)
			{ id: 'sm_pill_shop', key: 'sm_bld_hoc_vien', x: 5968, y: 5504, scale: 0.94, hw: 104, hh: 38, shW: 248, symFrame: true, label: 'Tiệm Đan Dược', dialog: 'Bán Đan Hồi Xuân, Bùa Miễn Ngã và thảo dược tươi từ rừng trúc.' },
			{ id: 'sm_forge_hall', existing: true, key: 'sm_bld_ren_phuong', x: 6496, y: 5504, hw: 120, hh: 42, symFrame: true, label: 'Rèn Phường', smoke: { ox: -36, oy: -136, color: 0xd9cbb8 } },
			{ id: 'sm_cloth_shop', key: 'sm_bld_hoc_vien', x: 7024, y: 5504, scale: 0.92, hw: 104, hh: 38, shW: 246, symFrame: true, label: 'Tiệm Y Phục', dialog: 'Thợ may Sơn Môn nhận may áo giáp, mũ và hài mới hiển thị trực tiếp trong Túi đồ [I]!' },
			{ id: 'sm_stall_1', key: 'lang_truc_sap_cho', x: 5968, y: 6112, scale: 1.85, hw: 80, hh: 24, shW: 182, label: 'Sạp Linh Thảo', dialog: 'Trao đổi thảo dược và tinh thể băng thu thập được từ 6 vùng đất.' },
			{ id: 'sm_stall_2', key: 'lang_truc_sap_cho', x: 6496, y: 6112, scale: 1.85, hw: 80, hh: 24, shW: 182, label: 'Sạp Cổ Thư', dialog: 'Cuộn bí kíp sơ cấp và sổ tay ghi chép từ vựng mới.' },
			{ id: 'sm_stall_3', key: 'lang_truc_sap_cho', x: 7024, y: 6112, scale: 1.85, flip: true, hw: 80, hh: 24, shW: 182, label: 'Sạp Binh Khí', dialog: 'Rèn sửa kiếm pháp và mua đá mài tăng sát thương bạo kích.' },
			// 4. Võ Đường Luyện Công (3 công trình — tam giác đối xứng trên sân South)
			{ id: 'sm_dojo_hall', existing: true, key: 'sm_bld_vo_duong', x: 6464, y: 6944, hw: 132, hh: 46, symFrame: true, label: 'Võ Đường Luyện Công', banner: { ox: -128, oy: -60, key: 'mv_flora_banner' } },
			{ id: 'sm_armory', key: 'sm_bld_ren_phuong', x: 6016, y: 7392, scale: 0.98, hw: 110, hh: 40, shW: 262, label: 'Kho Binh Khí', dialog: 'Kho cất giữ kiếm mẫu, thương đồng và khiên gỗ luyện tập cho đệ tử.' },
			{ id: 'sm_med_tent', key: 'bamboo_pavilion', x: 6912, y: 7392, scale: 1.02, hw: 86, hh: 36, shW: 212, label: 'Lều Y Võ Đường', dialog: 'Y sư túc trực chữa trị chấn thương sau các buổi đối luyện cường độ cao.' },
			// 5. Tháp Thử Thách & Vọng Lâu (2 công trình — trục dọc đối xứng trên sân East)
			{ id: 'sm_trial_hall', existing: true, key: 'grand_sm_pagoda', x: 8384, y: 5488, hw: 88, hh: 42, symFrame: true, label: 'Tháp Thử Thách 5 Tầng', smoke: { ox: 0, oy: -250, color: 0xe2e8f0 } },
			{ id: 'sm_outlook', key: 'grand_sm_bell', x: 8384, y: 6112, scale: 1.06, hw: 94, hh: 36, shW: 224, symFrame: true, label: 'Vọng Lâu Ngắm Thác', dialog: 'Đứng trên Vọng Lâu ngắm trọn Thác 3 Tầng và Cầu Đá Vòm cổ kính.' },
		],
		addedNpcs: [
			// 1. Quảng Trường (4 NPC — 2 cặp tương tác trước nhà, 100% Sơn Môn biome)
			{ id: 'sm_add_01', name: 'Chấp sự ghi danh', imgKey: 'sm_disc_read', x: 4308, y: 6164, action: 'sit_read', dialog: 'Ghi tên vào sổ rồi bắt đầu hành trình khôi phục Cổ Ngữ tại Sơn Môn nhé!' },
			{ id: 'sm_add_03', name: 'Đệ tử quét sân Tây', imgKey: 'sm_disc_sweep', x: 4396, y: 6164, action: 'sweep', flip: true, dialog: 'Bệ Truyền Tống giữa quảng trường luôn sạch bóng linh quang.' },
			{ id: 'sm_add_02', name: 'Đệ tử quét sân Đông', imgKey: 'sm_disc_sweep', x: 4996, y: 6164, action: 'sweep', patrol: [{ x: 4932, y: 6164 }, { x: 5008, y: 6164 }], dialog: 'Quét sạch lá đào mỗi sáng, tâm sáng thì chữ tự nhớ lâu!' },
			{ id: 'sm_add_04', name: 'Lính gác cổng', imgKey: 'sm_disc_sword1', x: 5100, y: 6164, action: 'spar', flip: true, dialog: 'Chào mừng tới Chính Điện Sơn Môn! Đủ cả 6 vùng đất đã kết nối trên Bản đồ [M].' },
			// 2. Học Viện (4 NPC — 2 cặp đọc sách đối thoại, 100% Sơn Môn biome)
			{ id: 'sm_add_05', name: 'Giảng sư Cổ Ngữ', sheetKey: 'su_phu_sheet', x: 6004, y: 4296, action: 'sit_read', dialog: 'Học đều mỗi ngày tốt hơn nhồi nhét một lần — giữ chuỗi Streak nhé!' },
			{ id: 'sm_add_07', name: 'Đệ tử đọc sách 2', imgKey: 'sm_disc_meditate1', x: 6092, y: 4296, action: 'meditate', flip: true, dialog: 'Từ nào sai sẽ vào hộp Leitner để ôn lại trong Tế Đàn Phục Thù.' },
			{ id: 'sm_add_06', name: 'Đệ tử đọc sách 1', imgKey: 'sm_disc_read', x: 6708, y: 4296, action: 'sit_read', dialog: 'Đọc thành tiếng giúp tai quen âm điệu nhanh hơn nhiều!' },
			{ id: 'sm_add_08', name: 'Đệ tử đọc sách 3', imgKey: 'sm_disc_read', x: 6796, y: 4296, action: 'sit_read', flip: true, dialog: 'Nghe đồn Tàng Kinh Các có Mật Thất Kinh Văn cực kỳ nguy nga!' },
			// 3. Rèn Phường & Chợ (4 NPC — 2 cặp mua bán/trả giá, 100% Sơn Môn biome)
			{ id: 'sm_add_09', name: 'Bà bán đan', imgKey: 'sm_disc_meditate2', x: 5928, y: 5592, action: 'sell', dialog: 'Mua sẵn Đan Hồi Xuân trước khi sang Trúc Lâm hay Ma Vực nhé!' },
			{ id: 'sm_add_11', name: 'Khách mua 1', imgKey: 'sm_disc_forge1', x: 6020, y: 5592, action: 'sell', flip: true, patrol: [{ x: 6020, y: 5592 }, { x: 6080, y: 5592 }], dialog: 'Chợ Sơn Môn xếp gọn trên sân đá, đi lại mua bán rõ ràng lắm!' },
			{ id: 'sm_add_10', name: 'Thợ may Sơn Môn', imgKey: 'sm_disc_forge2', x: 6980, y: 5592, action: 'sell', dialog: 'Đủ bộ 8 ô trang bị trong Túi đồ [I] tăng Lực chiến cực nhanh!' },
			{ id: 'sm_add_12', name: 'Khách mua 2', imgKey: 'sm_npc_thoren_s', x: 7072, y: 5592, action: 'forge_hammer', flip: true, dialog: 'Ta đang rèn lại đá mài kiếm quý cho khách phương xa.' },
			// 4. Võ Đường (6 NPC — 3 cặp tỷ thí/y sư đối diện, 100% Sơn Môn biome)
			{ id: 'sm_add_13', name: 'Giáo đầu Võ Đường', imgKey: 'sm_disc_sword1', x: 6420, y: 7032, action: 'spar', dialog: 'Khắc hệ Hỏa > Băng > Lôi > Độc (+30%). Nắm rõ nhịp TU để chiếm tiên cơ!' },
			{ id: 'sm_add_18', name: 'Y sư Võ Đường', imgKey: 'sm_disc_meditate2', x: 6508, y: 7032, action: 'meditate', flip: true, dialog: 'Mệt rồi thì ngồi nghỉ một chút, tĩnh tâm điều khí nào.' },
			{ id: 'sm_add_14', name: 'Đệ tử đối luyện 1', imgKey: 'sm_disc_sword1', x: 5972, y: 7480, action: 'spar', patrol: [{ x: 5952, y: 7480 }, { x: 6012, y: 7480 }], dialog: 'Chiêu thức gọn gàng, ra đòn dứt khoát!' },
			{ id: 'sm_add_15', name: 'Đệ tử đối luyện 2', imgKey: 'sm_disc_sword2', x: 6072, y: 7480, action: 'spar', flip: true, dialog: 'Phòng thủ đúng lúc giảm 50% sát thương!' },
			{ id: 'sm_add_16', name: 'Đệ tử đối luyện 3', imgKey: 'sm_disc_sword1', x: 6860, y: 7480, action: 'spar', dialog: 'Đúng 3 câu tiếng Anh liên tiếp thưởng ngay +2 Linh Khí!' },
			{ id: 'sm_add_17', name: 'Đệ tử đối luyện 4', imgKey: 'sm_disc_sword2', x: 6964, y: 7480, action: 'spar', flip: true, dialog: 'Tập luyện đều tay mới không ngán Boss Ma Long!' },
			// 5. Tháp Thử Thách & Vọng Lâu (3 NPC — người giữ tháp + cặp khiêu chiến, 100% Sơn Môn biome)
			{ id: 'sm_add_19', name: 'Người giữ tháp', sheetKey: 'su_phu_sheet', x: 8384, y: 5584, action: 'meditate', dialog: 'Tháp Thử Thách 5 Tầng chứng kiến biết bao cao thủ vượt Đài Vô Tận!' },
			{ id: 'sm_add_20', name: 'Người khiêu chiến 1', imgKey: 'sm_disc_forge2', x: 8332, y: 6196, action: 'spar', dialog: 'Hôm nay ta quyết chinh phục thêm 3 tầng nữa!' },
			{ id: 'sm_add_21', name: 'Người khiêu chiến 2', imgKey: 'sm_disc_read', x: 8436, y: 6196, action: 'sit_read', flip: true, dialog: 'Ngắm Thác 3 Tầng và Cầu Đá Vòm ở đây thật hùng vĩ.' },
		],
		corridorHerbs: [
			{ id: 'sm_herb_1', x: 4812, y: 4920, label: 'Thanh Thảo Sơn Môn' },
			{ id: 'sm_herb_2', x: 5220, y: 4436, label: 'Linh Thảo Sườn Tây' },
			{ id: 'sm_herb_3', x: 5620, y: 5716, label: 'Tùng Chi Cổ' },
			{ id: 'sm_herb_4', x: 6292, y: 5088, label: 'Dược Thảo Rèn Phường' },
			{ id: 'sm_herb_5', x: 6572, y: 6560, label: 'Linh Chi Đường Nam' },
			{ id: 'sm_herb_6', x: 7416, y: 5716, label: 'Hồi Xuân Thảo' },
			{ id: 'sm_herb_7', x: 7860, y: 4436, label: 'Thác Ngọc Thảo' },
			{ id: 'sm_herb_8', x: 7860, y: 7092, label: 'Tiên Lộ Diệp' },
		],
		patrolSpots: [],
	},
	truc_lam: {
		buildings: [
			// 1. Làng Trúc (8 công trình — vòng bát giác đối xứng trên sân gạch West lớn 1600×1472)
			{ id: 'tl_house_1', existing: true, key: 'lang_truc_nha_1', x: 5092, y: 5792, hw: 136, hh: 36, label: 'Nhà Trúc Đông', smoke: { ox: -42, oy: -135, color: 0xe6efe2 } },
			{ id: 'tl_house_2', existing: true, key: 'lang_truc_nha_2', x: 4922, y: 5382, hw: 140, hh: 38, label: 'Nhà Trúc Đông Bắc' },
			{ id: 'tl_paper_shop', existing: true, key: 'tl_prop_xuong_giay', x: 4512, y: 5212, hw: 112, hh: 30, symFrame: true, label: 'Xưởng Giấy Mộc', smoke: { ox: 0, oy: -95, color: 0xf1ece0 } },
			{ id: 'tl_house_3', existing: true, key: 'lang_truc_nha_1', x: 4102, y: 5382, hw: 136, hh: 36, label: 'Nhà Trúc Tây Bắc' },
			{ id: 'tl_house_4', existing: true, key: 'lang_truc_nha_2', x: 3932, y: 5792, hw: 140, hh: 38, label: 'Nhà Trúc Tây', smoke: { ox: 36, oy: -125, color: 0xe6efe2 } },
			{ id: 'tl_new_1', key: 'lang_truc_sap_cho', x: 4102, y: 6202, scale: 1.85, hw: 80, hh: 24, shW: 182, label: 'Sạp Chợ Làng Trúc', dialog: 'Tiểu thương Hạnh bày đủ măng khô, đèn giấy và thảo dược tươi.' },
			{ id: 'tl_new_2', key: 'bamboo_pavilion', x: 4512, y: 6372, scale: 1.02, hw: 84, hh: 34, shW: 210, symFrame: true, label: 'Đình Làng Trúc', dialog: 'Nơi họp làng mỗi mùa trăng tròn bên giếng đá cổ.' },
			{ id: 'tl_new_3', key: 'grand_tl_teahouse', x: 4922, y: 6202, scale: 0.98, hw: 100, hh: 38, shW: 240, label: 'Quán Trà Đầu Làng', dialog: 'Ngồi thưởng trà mạn và nghe kể chuyện rừng tre mất chữ.' },
			// 2. Rừng Trúc Sâu (1 công trình)
			{ id: 'tl_hunter_hut', key: 'tl_prop_choi_cau', x: 6400, y: 4288, scale: 1.15, hw: 64, hh: 24, shW: 172, symFrame: true, label: 'Chòi Thợ Săn', dialog: 'Chòi canh duy nhất giữa Rừng Trúc Sâu — nơi thợ săn theo dõi Xà Yêu.' },
			// 3. Suối Ngọc & Thác Đổ (3 công trình — tam giác đối xứng trên sân Center kẹp 2 sông!)
			{ id: 'tl_fishing_hut', existing: true, key: 'tl_prop_choi_cau', x: 6496, y: 5488, hw: 64, hh: 24, symFrame: true, label: 'Chòi Câu Cá Suối Ngọc' },
			{ id: 'tl_stream_tea', key: 'grand_tl_teahouse', x: 6048, y: 6112, scale: 1.04, hw: 104, hh: 40, shW: 252, symFrame: true, label: 'Quán Trà Suối Ngọc', dialog: 'Nước trà pha bằng suối nguồn chảy từ Thác Ngọc mát lành quanh năm.' },
			{ id: 'tl_bridge_post', key: 'tl_prop_lau_say', x: 6944, y: 6112, scale: 1.12, hw: 70, hh: 26, shW: 180, label: 'Trạm Cầu Tre', dialog: 'Qua Cầu Gỗ Tre phía Đông là bờ sông dẫn tới Miếu Cổ Trúc Yêu Vương!' },
			// 4. Đầm Sương Độc (1 công trình)
			{ id: 'tl_doc_stilt', key: 'grand_tl_stilt_house', x: 6464, y: 7024, scale: 1.1, hw: 96, hh: 40, shW: 238, symFrame: true, label: 'Nhà Sàn Thầy Thuốc', dialog: 'Thầy thuốc dựng nhà sàn cao tránh chướng khí Đầm Sương Độc và điều chế thuốc giải.' },
			// 5. Miếu Cổ Trúc Yêu Vương (2 công trình — trục dọc uy nghi trên sân East)
			{ id: 'tl_boss_shrine', existing: true, key: 'grand_tl_shrine', x: 8384, y: 5488, hw: 118, hh: 46, symFrame: true, label: 'Miếu Cổ Trúc Yêu Vương', banner: { ox: -140, oy: -48, key: 'mv_flora_banner' } },
			{ id: 'tl_keeper_house', key: 'bamboo_pavilion', x: 8384, y: 6112, scale: 1.02, hw: 84, hh: 34, shW: 208, symFrame: true, label: 'Nhà Thủ Từ', dialog: 'Thủ từ canh giữ hương khói Miếu Cổ và cảnh báo khách hành hương về Trúc Yêu Vương.' },
		],
		addedNpcs: [
			// 1. Làng Trúc (4 NPC — 2 cặp trò chuyện/chơi diều, 100% Trúc Lâm biome)
			{ id: 'tl_add_01', name: 'Bà đồ Làng Trúc', imgKey: 'tl_npc_thogiay_s', x: 4468, y: 6448, action: 'sit_read', dialog: 'Bà dạy chữ cho trẻ trong làng nhưng dạo này tên giếng cổ bỗng mờ dần…' },
			{ id: 'tl_add_02', name: 'Nông dân Làng Trúc', imgKey: 'tl_npc_lukhach_s', x: 4556, y: 6448, action: 'sell', flip: true, dialog: 'Cả 8 mái nhà xếp gọn quanh sân giếng rộng rãi lắm!' },
			{ id: 'tl_add_03', name: 'Trẻ chơi diều 1', imgKey: 'tl_npc_bena_s', x: 4656, y: 5880, action: 'sweep', patrol: [{ x: 4640, y: 5880 }, { x: 4728, y: 5880 }], dialog: 'Sân làng rộng tha hồ chạy thả diều không vướng cây nào!' },
			{ id: 'tl_add_04', name: 'Trẻ chơi diều 2', imgKey: 'tl_npc_beti_s', x: 4568, y: 5880, action: 'sweep', flip: true, dialog: 'Suỵt! Sau bụi tre Rừng Sâu phía Bắc có rương báu đấy!' },
			// 2. Rừng Trúc Sâu (2 NPC — cặp hội ngộ trước chòi, 100% Trúc Lâm biome)
			{ id: 'tl_add_05', name: 'Thợ săn rừng tre', imgKey: 'tl_npc_linhgac_s', x: 6356, y: 4376, action: 'spar', dialog: 'Phía Đông là Cầu Gỗ Tre bắc qua sông sang Miếu Boss!' },
			{ id: 'tl_add_06', name: 'Người lạc đường', imgKey: 'tl_npc_lukhach_s', x: 6444, y: 4376, action: 'sit_read', flip: true, dialog: 'May quá gặp đạo hữu! Ta đi theo vệt sáng vàng là tới ngay sân này!' },
			// 3. Suối Ngọc (2 NPC — cặp trò chuyện bên quán trà suối, 100% Trúc Lâm biome)
			{ id: 'tl_add_07', name: 'Cô bán trà', imgKey: 'tl_npc_bena_s', x: 6008, y: 6196, action: 'sell', dialog: 'Mời đạo hữu ghé quán trà tre nghỉ chân ngắm sông Suối Ngọc!' },
			{ id: 'tl_add_08', name: 'Người chèo bè', imgKey: 'tl_npc_ongcauca_s', x: 6096, y: 6196, action: 'fish', flip: true, dialog: 'Qua Cầu Gỗ Tre rộng phía Đông là bờ Miếu Cổ an toàn hơn đi bè.' },
			// 4. Đầm Sương (1 NPC — 100% Trúc Lâm biome)
			{ id: 'tl_add_09', name: 'Thầy thuốc giải độc', imgKey: 'tl_npc_thogiay_s', x: 6464, y: 7112, action: 'meditate', dialog: 'Quái hệ Độc sợ chiêu Lôi (+30%) — giữ vững tinh thần nhé!' },
			// 5. Miếu Cổ Boss (3 NPC — nhóm 3 hành hương trước Nhà Thủ Từ, 100% Trúc Lâm biome)
			{ id: 'tl_add_10', name: 'Thủ từ Miếu Cổ', imgKey: 'tl_npc_ongcauca_s', x: 8384, y: 6196, action: 'meditate', dialog: 'Trúc Yêu Vương ngự tại đại miếu phủ rêu phía Bắc — dùng Nghe để phá khiên!' },
			{ id: 'tl_add_11', name: 'Khách hành hương 1', imgKey: 'tl_npc_lukhach_s', x: 8296, y: 6196, action: 'sweep', dialog: 'Miếu Cổ sau đợt trùng tu nhìn uy nghi đồ sộ quá!' },
			{ id: 'tl_add_12', name: 'Khách hành hương 2', imgKey: 'tl_npc_linhgac_s', x: 8472, y: 6196, action: 'spar', flip: true, dialog: 'Cầu Gỗ Tre bắc qua sông Trúc nhìn từ xa như tranh thủy mặc!' },
		],
		corridorHerbs: [
			{ id: 'tl_ch_1', x: 4620, y: 4840, label: 'Măng Linh Khí' },
			{ id: 'tl_ch_2', x: 5180, y: 4436, label: 'Lá Trúc Ngọc' },
			{ id: 'tl_ch_3', x: 5620, y: 5716, label: 'Thảo Dược Đường Đông' },
			{ id: 'tl_ch_4', x: 6292, y: 5088, label: 'Thanh Trúc Thảo' },
			{ id: 'tl_ch_5', x: 6572, y: 6560, label: 'Sương Lộ Thảo' },
			{ id: 'tl_ch_6', x: 7860, y: 4436, label: 'Linh Thảo Bờ Đông' },
			{ id: 'tl_ch_7', x: 7860, y: 7092, label: 'Cổ Diệp Miếu Trúc' },
		],
		patrolSpots: [
			{ x: 6040, y: 3760, patrolDx: 70, monsterIds: ['truc_lam_m2', 'truc_lam_m2', 'truc_lam_m5'] },
			{ x: 6760, y: 3760, patrolDx: 70, monsterIds: ['truc_lam_m5', 'truc_lam_m8', 'truc_lam_m2'] },
			{ x: 6000, y: 7820, patrolDx: 70, monsterIds: ['truc_lam_m2', 'truc_lam_m5', 'truc_lam_m8'] },
			{ x: 6900, y: 7820, patrolDx: -70, monsterIds: ['truc_lam_m5', 'truc_lam_m5', 'truc_lam_m8'] },
			{ x: 8740, y: 5400, patrolDx: 60, monsterIds: ['truc_lam_m8', 'truc_lam_m2', 'truc_lam_m5'] },
			{ x: 8420, y: 5240, patrolDx: 65, bossOnly: true },
		],
	},
	tang_kinh_cac: {
		bridges: [],
		buildings: [
			// 1. Tiền Sảnh Thủ Thư (3 công trình — tam giác đối xứng trên sân West)
			{ id: 'tk_librarian_hall', key: 'grand_tk_imperial_hall', x: 4704, y: 5488, scale: 1.15, hw: 145, hh: 52, shW: 390, symFrame: true, label: 'Đại Điện Thủ Thư', dialog: 'Đại Điện Tàng Kinh Các 2 tầng thảm đỏ đèn vàng quản lý vạn quyển kinh thư!', smoke: { ox: 0, oy: -195, color: 0xf1e8d6 } },
			{ id: 'tk_tea_room', key: 'grand_tk_water_pavilion', x: 4352, y: 6080, scale: 1.0, hw: 102, hh: 40, shW: 252, label: 'Phòng Trà Đọc Sách', dialog: 'Uống chén trà ấm trước khi bước vào các gian sách cổ.' },
			{ id: 'tk_baggage', key: 'grand_tk_water_pavilion', x: 5056, y: 6080, scale: 0.96, hw: 84, hh: 34, shW: 210, label: 'Phòng Gửi Đồ', dialog: 'Cất gọn hành trang để giữ không gian kinh các luôn trang nghiêm.' },
			// 2. Gian Đông Kệ Sách Cổ (4 dãy kệ cao lưới 2×2 trên sân NW)
			{ id: 'tk_shelf_n', existing: true, key: 'bookshelf_ancient', x: 6048, y: 4208, hw: 54, hh: 22, label: 'Dãy Kệ Cổ Bắc' },
			{ id: 'tk_shelf_w', key: 'tk_str_shelf_tall', x: 6752, y: 4208, scale: 1.12, hw: 54, hh: 24, shW: 138, label: 'Dãy Kệ Cổ Tây', dialog: 'Tàng trữ hàng trăm cuộn trúc ngữ pháp và từ vựng cơ bản.' },
			{ id: 'tk_shelf_e', key: 'tk_str_shelf_arch', x: 6048, y: 4672, scale: 1.12, hw: 60, hh: 26, shW: 152, label: 'Dãy Kệ Xoay Bí Mật', dialog: 'Bà quét sân thì thầm kệ thứ ba ở Gian Đông xoay mở ra ngách ẩn!' },
			{ id: 'tk_shelf_s', key: 'bookshelf_ancient', x: 6752, y: 4672, scale: 1.05, hw: 54, hh: 22, shW: 144, label: 'Dãy Kệ Cổ Nam', dialog: 'Lối đi giữa 4 dãy kệ rộng thênh thang, ánh đèn ấm áp từng trang giấy.' },
			// 3. Gian Tây Bàn Chép Kinh (3 công trình — tam giác đối xứng trên sân Center)
			{ id: 'tk_copy_1', key: 'grand_tk_imperial_hall', x: 6496, y: 5488, scale: 1.02, hw: 132, hh: 46, shW: 346, symFrame: true, label: 'Phòng Chép Kinh 1', dialog: 'Các văn lại chăm chỉ sao lục lại những trang Cổ Ngữ bị phai màu.' },
			{ id: 'tk_copy_2', key: 'grand_tk_water_pavilion', x: 6048, y: 6112, scale: 0.98, hw: 86, hh: 36, shW: 214, label: 'Phòng Chép Kinh 2', dialog: 'Đọc chậm và hiểu nghĩa ngữ cảnh giúp thắng trận đấu trí 10 giây dễ dàng.' },
			{ id: 'tk_ink_shop', existing: true, key: 'tk_str_screen', x: 6944, y: 6112, hw: 92, hh: 22, label: 'Xưởng Mực Cổ' },
			// 4. Sân Trong Hồ Sen & Thác Non Bộ (2 công trình trên sân South)
			{ id: 'tk_water_pav', key: 'grand_tk_water_pavilion', x: 6464, y: 6960, scale: 1.12, hw: 112, hh: 42, shW: 274, symFrame: true, label: 'Thuỷ Đình Hồ Sen', dialog: 'Ngắm cá chép koi bơi lội giữa lá sen và Cầu Hành Lang mái đỏ tuyệt mỹ!' },
			{ id: 'tk_corridor_pav', key: 'grand_tk_bridge', x: 6464, y: 7440, scale: 1.12, hw: 112, hh: 40, shW: 278, solid: false, depth: 8, label: 'Cầu Hành Lang Hồ Sen', dialog: 'Cầu mái ngói đỏ treo đèn lồng nối liền hai bờ sân hồ sen.' },
			// 5. Tầng Mật Kinh Văn (1 mật thất uy nghiêm trên sân East)
			{ id: 'tk_secret_vault', existing: true, key: 'grand_tk_secret_vault', x: 8384, y: 5568, hw: 132, hh: 48, symFrame: true, label: 'Mật Thất Kinh Văn', banner: { ox: -148, oy: -48, key: 'mv_flora_banner' } },
		],
		addedNpcs: [
			// 1. Tiền Sảnh (3 NPC — cặp độc giả + gác cửa, 100% Tàng Kinh Các biome)
			{ id: 'tk_add_01', name: 'Độc giả 1', imgKey: 'tk_npc_hocgia_s', x: 4308, y: 6168, action: 'sit_read', dialog: 'Đại Điện Thủ Thư mới nhìn uy nghi như cung điện cổ vậy!' },
			{ id: 'tk_add_02', name: 'Độc giả 2', imgKey: 'tk_npc_tieudong_s', x: 4396, y: 6168, action: 'sweep', flip: true, patrol: [{ x: 4396, y: 6168 }, { x: 4464, y: 6168 }], dialog: 'Nhớ gửi đồ gọn trước khi đi qua Gian Đông nhé!' },
			{ id: 'tk_add_03', name: 'Người gác cửa', imgKey: 'tk_npc_thuthu_s', x: 4704, y: 5584, action: 'sit_read', dialog: 'Tất cả 4 khu Tiền Sảnh, Gian Đông, Gian Tây, Hồ Sen đều an toàn tuyệt đối.' },
			// 2. Gian Đông (2 NPC — cặp tìm/đóng sách trước dãy kệ, 100% Tàng Kinh Các biome)
			{ id: 'tk_add_04', name: 'Người tìm sách', imgKey: 'tk_npc_hocgia_s', x: 6004, y: 4760, action: 'sit_read', patrol: [{ x: 5980, y: 4760 }, { x: 6036, y: 4760 }], dialog: 'Giữa 4 dãy kệ cao có lối đi rộng thênh thang, không bị che khuất chút nào!' },
			{ id: 'tk_add_05', name: 'Thợ đóng sách', imgKey: 'tk_npc_laochep_s', x: 6092, y: 4760, action: 'forge_hammer', flip: true, dialog: 'Ta đang khâu lại gáy các cuộn kinh cũ vừa thu hồi từ Rừng Trúc Sâu.' },
			// 3. Gian Tây (3 NPC — cặp xưởng mực + người chép, 100% Tàng Kinh Các biome)
			{ id: 'tk_add_06', name: 'Thợ mài mực', imgKey: 'tk_npc_baquet_s', x: 6988, y: 6196, action: 'forge_hammer', flip: true, dialog: 'Mực đen từ thông tuyết viết ra từng chữ Cổ Ngữ sáng rõ trăm năm!' },
			{ id: 'tk_add_07', name: 'Người chép kinh 1', imgKey: 'tk_npc_laochep_s', x: 6900, y: 6196, action: 'sit_read', dialog: 'Reading luyện kỹ giúp phá khiên chữ cực nhanh!' },
			{ id: 'tk_add_08', name: 'Người chép kinh 2', imgKey: 'tk_npc_thuthu_s', x: 6496, y: 5584, action: 'sit_read', dialog: 'Mỗi từ mới đều được lưu lại trong Sổ Từ Vựng.' },
			// 4. Sân Hồ Sen (2 NPC — cặp ngắm cá & đánh cờ bên Thuỷ Đình, 100% Tàng Kinh Các biome)
			{ id: 'tk_add_09', name: 'Người cho cá ăn', imgKey: 'tk_npc_tieudong_s', x: 6420, y: 7048, action: 'fish', dialog: 'Cá chép koi dưới Thuỷ Đình Hồ Sen thích nhảy đón ánh trăng lắm!' },
			{ id: 'tk_add_10', name: 'Cụ đánh cờ', imgKey: 'tk_npc_hocgia_s', x: 6508, y: 7048, action: 'meditate', flip: true, dialog: 'Đứng giữa Thuỷ Đình ngắm sen nở thật thanh tịnh.' },
			// 5. Tầng Mật (1 NPC — 100% Tàng Kinh Các biome)
			{ id: 'tk_add_11', name: 'Linh hồn giữ sách', imgKey: 'tk_npc_baquet_s', x: 8384, y: 5664, action: 'meditate', dialog: 'Tàng Kinh Hộ Pháp mang hệ Lôi — chiêu hệ Băng khắc chế mạnh (+30%)!' },
		],
		corridorHerbs: [
			{ id: 'tk_ch_1', x: 4812, y: 4840, label: 'Mặc Hương Thảo' },
			{ id: 'tk_ch_2', x: 5620, y: 5716, label: 'Cổ Tự Diệp' },
			{ id: 'tk_ch_3', x: 6292, y: 5088, label: 'Bút Linh Thảo' },
			{ id: 'tk_ch_4', x: 6572, y: 6560, label: 'Liên Hoa Lộ' },
			{ id: 'tk_ch_5', x: 7860, y: 4436, label: 'Kinh Văn Chi' },
			{ id: 'tk_ch_6', x: 7860, y: 7092, label: 'Huyền Quyển Thảo' },
		],
		patrolSpots: [
			{ x: 8820, y: 5420, patrolDx: 65, monsterIds: ['tang_kinh_cac_m2', 'tang_kinh_cac_m5', 'tang_kinh_cac_m2'] },
			{ x: 8860, y: 5960, patrolDx: -65, monsterIds: ['tang_kinh_cac_m5', 'tang_kinh_cac_m8', 'tang_kinh_cac_m2'] },
			{ x: 8680, y: 5180, patrolDx: 65, monsterIds: ['tang_kinh_cac_m8', 'tang_kinh_cac_m2', 'tang_kinh_cac_m5'] },
			{ x: 8420, y: 5160, patrolDx: 65, bossOnly: true },
		],
	},
	tuyet_son: {
		buildings: [
			// 1. Trại Chân Núi (6 công trình — lục giác đối xứng r=450 trên sân West)
			{ id: 'ts_tent_1', existing: true, key: 'ts_str_tent', x: 5154, y: 5824, hw: 86, hh: 36, label: 'Lều Chỉ Huy' },
			{ id: 'ts_lodge_med', key: 'grand_ts_lodge', x: 4929, y: 5434, scale: 1.02, hw: 108, hh: 40, shW: 266, symFrame: true, label: 'Nhà Y Tuyết Sơn', dialog: 'Lò sưởi luôn cháy ấm trong Nhà Y để cứu thương các chiến sĩ đi từ Hang Băng về.', smoke: { ox: 64, oy: -165, color: 0xf1f5f9 } },
			{ id: 'ts_tent_2', existing: true, key: 'ts_str_tent', x: 4479, y: 5434, hw: 86, hh: 36, label: 'Lều Thợ Săn' },
			{ id: 'ts_wood_store', key: 'grand_ts_guard_post', x: 4254, y: 5824, scale: 1.0, hw: 86, hh: 36, shW: 218, label: 'Kho Củi Chống Rét', dialog: 'Chứa đầy củi khô và áo lông yak dày phục vụ toàn bộ trại chân núi.' },
			{ id: 'ts_tent_3', key: 'ts_str_tent', x: 4479, y: 6214, scale: 1.02, hw: 86, hh: 36, shW: 192, label: 'Lều Dân Trại', dialog: 'Nơi nấu súp nóng và khâu áo lông cho mọi lữ khách qua Tuyết Sơn.' },
			{ id: 'ts_yak_pen', key: 'ts_str_tent', x: 4929, y: 6214, scale: 1.0, flip: true, hw: 86, hh: 36, shW: 192, label: 'Chuồng Trú Đàn Yak', dialog: 'Đàn yak nghỉ ngơi tránh bão tuyết phía Đông Nam trại.' },
			// 2. Sườn Thông Tuyết (1 công trình trên sân NW)
			{ id: 'ts_log_cabin', key: 'grand_ts_lodge', x: 6400, y: 4288, scale: 1.04, hw: 110, hh: 40, shW: 268, symFrame: true, label: 'Chòi Đốn Gỗ Sườn Thông', dialog: 'Tiều phu dùng chòi này nghỉ chân và cất gỗ thông sưởi ấm.' },
			// 3. Hang Băng Pha Lê & Thác Băng (1 công trình trên sân South)
			{ id: 'ts_miner_tent', key: 'ts_str_tent', x: 6464, y: 7024, scale: 1.08, hw: 92, hh: 38, shW: 204, symFrame: true, label: 'Lều Thợ Mỏ Pha Lê', dialog: 'Thợ đào tinh thể băng trú tại đây để nghiên cứu mạch sáng dưới thác băng.' },
			// 4. Cầu Treo Vực Sâu (2 trạm gác đối xứng hai bên Đài Nghe Cổ Ngữ trên sân Center)
			{ id: 'ts_guard_w', key: 'grand_ts_guard_post', x: 6048, y: 5824, scale: 1.02, hw: 86, hh: 36, shW: 218, symFrame: true, label: 'Trạm Gác Đầu Cầu Tây', dialog: 'Phía Đông là vực băng sâu — chuẩn bị chiêu Hỏa trước khi bước lên Cầu Treo!' },
			{ id: 'ts_guard_e', key: 'grand_ts_guard_post', x: 6944, y: 5824, scale: 1.02, flip: true, hw: 86, hh: 36, shW: 218, symFrame: true, label: 'Trạm Gác Đầu Cầu Đông', dialog: 'Lính cầu canh chừng làn gió rét và đám Bạch Lang từ Đỉnh Long Tuyết.' },
			// 5. Đỉnh Long Tuyết (1 đài tế băng trên sân East)
			{ id: 'ts_ice_altar_boss', existing: true, key: 'grand_ts_ice_altar', x: 8384, y: 5568, hw: 120, hh: 48, symFrame: true, label: 'Đài Tế Băng Đỉnh Long' },
		],
		addedNpcs: [
			// 1. Trại Chân Núi (4 NPC — 2 cặp sinh hoạt trại ấm, 100% Tuyết Sơn biome)
			{ id: 'ts_add_01', name: 'Đầu bếp trại tuyết', imgKey: 'ts_npc_tieuphu_s', x: 4436, y: 6292, action: 'forge_hammer', dialog: 'Ăn bát canh nóng rồi hẵng lên Sườn Thông Tuyết nhé!' },
			{ id: 'ts_add_03', name: 'Dân trại 1', imgKey: 'ts_npc_cobeyak_s', x: 4524, y: 6292, action: 'sweep', flip: true, patrol: [{ x: 4524, y: 6292 }, { x: 4584, y: 6292 }], dialog: '6 mái lều & nhà gỗ xếp vòng quanh lửa trại ấm cúng lắm!' },
			{ id: 'ts_add_02', name: 'Thợ may áo lông', imgKey: 'ts_npc_ysi_s', x: 4885, y: 5522, action: 'sell', dialog: 'Áo lông yak may khít giữ ấm ngay cả trước gió rét Đỉnh Long!' },
			{ id: 'ts_add_04', name: 'Dân trại 2', imgKey: 'ts_npc_cobeyak_s', x: 4973, y: 5522, action: 'sell', flip: true, dialog: 'Đàn yak ngoan lắm, nghe tiếng chuông là tự về chuồng.' },
			// 2. Sườn Thông Tuyết (2 NPC — cặp tiều phu trước chòi, 100% Tuyết Sơn biome)
			{ id: 'ts_add_05', name: 'Tiều phu 1', imgKey: 'ts_npc_tieuphu_s', x: 6356, y: 4380, action: 'forge_hammer', dialog: 'Củi thông khô cháy đượm lắm — nhưng cẩn thận Bạch Lang quanh đây!' },
			{ id: 'ts_add_06', name: 'Tiều phu 2', imgKey: 'ts_npc_thosan_s', x: 6444, y: 4380, action: 'spar', flip: true, dialog: 'Đi về phía Đông là tới Cầu Treo nối sang Đỉnh Long Tuyết.' },
			// 3. Hang Băng (2 NPC — cặp thợ mỏ & người bị thương, 100% Tuyết Sơn biome)
			{ id: 'ts_add_07', name: 'Thợ đào pha lê', imgKey: 'ts_npc_tieuphu_s', x: 6420, y: 7116, action: 'forge_hammer', dialog: 'Tinh thể băng xanh ở đây sáng rực và cứng hơn thép!' },
			{ id: 'ts_add_08', name: 'Người bị thương', imgKey: 'ts_npc_ysi_s', x: 6508, y: 7116, action: 'meditate', flip: true, dialog: 'Ta trượt chân khi vượt qua Thác Băng… may có trà ấm cầm hơi!' },
			// 4. Cầu Treo (3 NPC — cặp gác cầu Tây + lính cầu Đông, 100% Tuyết Sơn biome)
			{ id: 'ts_add_09', name: 'Lính cầu Tây', imgKey: 'ts_npc_doitruong_s', x: 6004, y: 5912, action: 'spar', dialog: 'Cầu Treo đung đưa trong gió nhưng dây thừng rất chắc chắn!' },
			{ id: 'ts_add_11', name: 'Phu khuân vác', imgKey: 'ts_npc_thosan_s', x: 6092, y: 5912, action: 'sweep', flip: true, patrol: [{ x: 6092, y: 5912 }, { x: 6156, y: 5912 }], dialog: 'Ta đang chuyển củi thông từ Sườn Tuyết sang Trạm Gác!' },
			{ id: 'ts_add_10', name: 'Lính cầu Đông', imgKey: 'ts_npc_doitruong_s', x: 6944, y: 5912, action: 'spar', flip: true, dialog: 'Phía sau cầu là lãnh địa Băng Long — chiêu Hỏa khắc chế cực mạnh!' },
			// 5. Đỉnh Long Tuyết (1 NPC — 100% Tuyết Sơn biome)
			{ id: 'ts_add_12', name: 'Ẩn sĩ Tuyết Sơn', imgKey: 'ts_npc_ysi_s', x: 8384, y: 5664, action: 'meditate', dialog: 'Đài Tế Băng 4 cột rồng canh giữ bí mật Listening. Lắng nghe kỹ để phá khiên Băng Long!' },
		],
		corridorHerbs: [
			{ id: 'ts_ch_1', x: 4812, y: 4840, label: 'Tuyết Liên Thảo' },
			{ id: 'ts_ch_2', x: 5620, y: 5716, label: 'Hàn Sương Diệp' },
			{ id: 'ts_ch_3', x: 6292, y: 5088, label: 'Băng Tâm Chi' },
			{ id: 'ts_ch_4', x: 6572, y: 6560, label: 'Ngọc Tuyết Thảo' },
			{ id: 'ts_ch_5', x: 7860, y: 4436, label: 'Long Tu Thảo' },
			{ id: 'ts_ch_6', x: 7860, y: 7092, label: 'Tinh Thể Thảo' },
		],
		patrolSpots: [
			{ x: 6820, y: 3760, patrolDx: 70 },
			{ x: 5980, y: 3760, patrolDx: 70 },
			{ x: 6048, y: 7820, patrolDx: 70 },
			{ x: 8840, y: 5520, patrolDx: 60 },
			{ x: 8420, y: 5180, patrolDx: 65, bossOnly: true },
		],
	},
	ma_vuc: {
		buildings: [
			// 1. Cổng Đổ Nát (4 công trình — hình thoi đối xứng trên sân West)
			{ id: 'mv_camp_n', existing: true, key: 'mv_str_camp', x: 4704, y: 5376, hw: 94, hh: 38, symFrame: true, label: 'Trại Lưu Vong Bắc', smoke: { ox: 0, oy: -95, color: 0xc2b2b8 } },
			{ id: 'mv_camp_w', key: 'mv_str_camp', x: 4240, y: 5824, scale: 1.02, hw: 90, hh: 38, shW: 192, label: 'Lều Tị Nạn Tây', dialog: 'Nơi tạm trú của dân tị nạn thoát khỏi Làng Nguyền Cháy Rụi.' },
			{ id: 'mv_camp_e', key: 'mv_str_camp', x: 5168, y: 5824, scale: 1.02, flip: true, hw: 90, hh: 38, shW: 192, label: 'Lều Quân Y Đông', dialog: 'Quân y giữ sẵn Đan Hồi Xuân giúp binh sĩ chống nhiệt lượng dung nham.' },
			{ id: 'mv_ruin_store', key: 'grand_mv_ruin_arch', x: 4704, y: 6240, scale: 1.0, hw: 110, hh: 40, shW: 262, solid: false, label: 'Kho Cổng Đổ Nát', dialog: 'Cổng cự thạch cổ cháy sém nay làm kho cất giữ nhu yếu phẩm của đoàn lưu vong.' },
			// 2. Đồng Dung Nham Chảy (1 công trình trên sân South)
			{ id: 'mv_quarry', key: 'grand_mv_ruin_arch', x: 6464, y: 7024, scale: 1.06, hw: 114, hh: 44, shW: 274, solid: false, symFrame: true, label: 'Trạm Khai Đá Dung Nham', dialog: 'Phu mỏ khai thác hắc diện thạch ngay bên bờ Thác Dung Nham sôi sục.' },
			// 3. Làng Nguyền Cháy Rụi (6 công trình — lưới 2×3 gọn gàng trên sân NW)
			{ id: 'mv_burnt_1', existing: true, key: 'mv_prop_nha_chay', x: 5920, y: 4208, hw: 86, hh: 36, label: 'Nhà Cháy Đông' },
			{ id: 'mv_burnt_2', key: 'mv_prop_nha_chay', x: 6400, y: 4208, scale: 1.1, hw: 84, hh: 36, shW: 188, label: 'Nhà Cháy Đông Bắc', dialog: 'Mái gỗ cháy đen nhưng vết chữ ngay thẳng vẫn còn mờ trên xà ngang.' },
			{ id: 'mv_burnt_3', key: 'mv_prop_nha_chay', x: 6880, y: 4208, scale: 1.1, flip: true, hw: 84, hh: 36, shW: 188, label: 'Nhà Cháy Tây Bắc', dialog: 'Oán khí nơi đây tan biến khi ngươi trả lời đúng nghĩa gốc từ vựng!' },
			{ id: 'mv_burnt_4', key: 'mv_prop_nha_chay', x: 5920, y: 4656, scale: 1.08, hw: 84, hh: 36, shW: 184, label: 'Nhà Cháy Tây', dialog: 'Nơi từng có tiệm trà nhộn nhịp trước khi Vô Tự giáng xuống.' },
			{ id: 'mv_burnt_5', key: 'mv_prop_nha_chay', x: 6400, y: 4656, scale: 1.08, flip: true, hw: 84, hh: 36, shW: 184, label: 'Nhà Cháy Tây Nam', dialog: 'Bà lão vẫn giữ chiếc đèn lồng cũ ở ngưỡng cửa chờ người trở về.' },
			{ id: 'mv_dry_well', key: 'lang_truc_gieng', x: 6880, y: 4656, scale: 1.85, hw: 58, hh: 24, shW: 142, tint: 0x8a7972, label: 'Giếng Cạn Làng Nguyền', dialog: 'Giếng đá cạn khô dưới tro tàn — giống hệt giếng cổ ở Làng Trúc nhưng đã mất hết nước.' },
			// 4. Lò Đảo Nghĩa (3 công trình — tam giác đối xứng trên sân Center)
			{ id: 'mv_furnace_big', existing: true, key: 'grand_mv_furnace', x: 6496, y: 5488, hw: 118, hh: 46, symFrame: true, label: 'Đại Lò Đảo Nghĩa', smoke: { ox: 0, oy: -200, color: 0xb8a39c } },
			{ id: 'mv_smithy', key: 'mv_str_forge', x: 6048, y: 6112, scale: 1.04, hw: 76, hh: 34, shW: 168, label: 'Lò Rèn Ma Khí', dialog: 'Rèn binh khí kháng Hỏa để tiến qua Cầu Đá Hắc Diện sang Điện Ma Long!' },
			{ id: 'mv_black_inn', key: 'mv_str_camp', x: 6944, y: 6112, scale: 1.04, flip: true, hw: 92, hh: 38, shW: 196, label: 'Quán Đen Trao Đổi', dialog: 'Lái buôn đen trao đổi trang bị quý — nhớ xem kỹ chỉ số trong Túi đồ [I]!' },
			// 5. Điện Ma Long (1 đại điện hắc diện thạch trên sân East)
			{ id: 'mv_citadel_boss', existing: true, key: 'grand_mv_citadel', x: 8384, y: 5568, hw: 138, hh: 52, symFrame: true, label: 'Điện Ma Long' },
		],
		addedNpcs: [
			// 1. Cổng Đổ Nát (4 NPC — 2 cặp đối luyện & cứu thương, 100% Ma Vực biome)
			{ id: 'mv_add_01', name: 'Lính lưu vong 1', imgKey: 'mv_npc_khai_s', x: 4660, y: 5472, action: 'spar', dialog: 'Cả 4 trại quanh Cổng Đổ Nát luôn sẵn sàng tiếp ứng!' },
			{ id: 'mv_add_02', name: 'Lính lưu vong 2', imgKey: 'mv_npc_khai_s', x: 4748, y: 5472, action: 'spar', flip: true, patrol: [{ x: 4748, y: 5472 }, { x: 4820, y: 5472 }], dialog: 'Phía Đông là Cầu Đá Hắc Diện bắc qua sông dung nham!' },
			{ id: 'mv_add_03', name: 'Người tị nạn', imgKey: 'mv_npc_hontre_s', x: 4240, y: 5912, action: 'meditate', dialog: 'Xin đạo hữu giải thoát cho Làng Nguyền phía Bắc!' },
			{ id: 'mv_add_04', name: 'Quân y Ma Vực', imgKey: 'mv_npc_thaydong_s', x: 4328, y: 5912, action: 'sell', flip: true, dialog: 'Dùng Bùa Miễn Ngã đúng lúc khi đối đầu Ma Long!' },
			// 2. Đồng Dung Nham (2 NPC — cặp phu mỏ & lính canh, 100% Ma Vực biome)
			{ id: 'mv_add_05', name: 'Phu mỏ nham thạch', imgKey: 'mv_npc_thoren_s', x: 6420, y: 7116, action: 'forge_hammer', dialog: 'Hắc diện thạch ở đây nóng rực nhưng rèn kiếm cực kỳ sắc bén!' },
			{ id: 'mv_add_06', name: 'Người canh cầu đá', imgKey: 'mv_npc_khai_s', x: 6508, y: 7116, action: 'spar', flip: true, dialog: 'Qua cầu đá phía Đông là đường thẳng lên Điện Ma Long!' },
			// 3. Làng Nguyền Cháy Rụi (4 NPC — 2 cặp bị nguyền & bên giếng, 100% Ma Vực biome)
			{ id: 'mv_add_07', name: 'Dân bị nguyền 1', imgKey: 'mv_npc_hontre_s', x: 6356, y: 4296, action: 'meditate', dialog: 'Chữ… chữ gốc của làng ta bị bẻ ngược mất rồi…' },
			{ id: 'mv_add_08', name: 'Dân bị nguyền 2', imgKey: 'mv_npc_laibuon_s', x: 6444, y: 4296, action: 'sell', flip: true, dialog: 'Đừng nhầm lẫn từ trái nghĩa khi đối mặt Ma Vực!' },
			{ id: 'mv_add_09', name: 'Dân bị nguyền 3', imgKey: 'mv_npc_thaydong_s', x: 6836, y: 4744, action: 'sit_read', dialog: '“Light” là sáng, “Dark” là tối — phải giữ vững nghĩa gốc!' },
			{ id: 'mv_add_10', name: 'Bà lão bên giếng', imgKey: 'mv_npc_hontre_s', x: 6924, y: 4744, action: 'sweep', flip: true, dialog: 'Cả 5 mái nhà cháy quanh chiếc giếng cạn này đều in dấu nước mắt năm xưa…' },
			// 4. Lò Đảo Nghĩa (2 NPC — cặp lò rèn & trao đổi, 100% Ma Vực biome)
			{ id: 'mv_add_11', name: 'Thợ phụ lò rèn', imgKey: 'mv_npc_thoren_s', x: 6004, y: 6196, action: 'forge_hammer', dialog: 'Đại Lò Đảo Nghĩa khổng lồ kia đang rực lửa tím-cam!' },
			{ id: 'mv_add_12', name: 'Kẻ đổi đồ', imgKey: 'mv_npc_laibuon_s', x: 6092, y: 6196, action: 'sell', flip: true, patrol: [{ x: 6092, y: 6196 }, { x: 6156, y: 6196 }], dialog: 'Có đồ hiếm thì cứ ghé Quán Đen trao đổi!' },
			// 5. Điện Ma Long (1 NPC — 100% Ma Vực biome)
			{ id: 'mv_add_13', name: 'Tù nhân cầu cứu', imgKey: 'mv_npc_hontre_s', x: 8384, y: 5664, action: 'meditate', dialog: 'Cứu ta với! Hạ Ma Long ở Điện Hắc Diện Thạch để mở cổng lên Thiên Giới!' },
		],
		corridorHerbs: [
			{ id: 'mv_ch_1', x: 4812, y: 4840, label: 'Hỏa Liên Thảo' },
			{ id: 'mv_ch_2', x: 5620, y: 5716, label: 'Xích Diệm Diệp' },
			{ id: 'mv_ch_3', x: 6292, y: 5088, label: 'Hắc Thạch Chi' },
			{ id: 'mv_ch_4', x: 6572, y: 6560, label: 'Nham Tủy Thảo' },
			{ id: 'mv_ch_5', x: 7860, y: 4436, label: 'Huyết Long Thảo' },
			{ id: 'mv_ch_6', x: 7860, y: 7092, label: 'U Minh Diệp' },
		],
		patrolSpots: [
			{ x: 6020, y: 3760, patrolDx: 70 },
			{ x: 6780, y: 3760, patrolDx: 70 },
			{ x: 6048, y: 7820, patrolDx: 70 },
			{ x: 8840, y: 5520, patrolDx: 60 },
			{ x: 8420, y: 5180, patrolDx: 65, bossOnly: true },
		],
	},
	thien_gioi: {
		buildings: [
			// 1. Bậc Mây Đăng Tiên (3 công trình — tam giác đối xứng trên sân West)
			{ id: 'tg_welcome_pav', key: 'grand_tg_water_pavilion', x: 4704, y: 5488, scale: 1.06, hw: 108, hh: 40, shW: 266, symFrame: true, label: 'Đình Đón Khách Đăng Tiên', dialog: 'Đình bạch ngọc trên biển mây đón người phi thăng tới Thiên Giới!' },
			{ id: 'tg_crane_station', key: 'tg_str_pavilion', x: 4352, y: 6080, scale: 1.04, hw: 86, hh: 36, shW: 196, label: 'Trạm Hạc Bạch Ngọc', dialog: 'Hạc đồng bay đưa thư giữa Bậc Mây và Đỉnh Trang Cuối.' },
			{ id: 'tg_cloud_tea', key: 'tg_str_pavilion', x: 5056, y: 6080, scale: 1.04, flip: true, hw: 86, hh: 36, shW: 196, label: 'Quán Tiên Trà', dialog: 'Chén trà tiên bạch ngọc pha từ sương mây giúp tinh thần minh mẫn.' },
			// 2. Vườn Đào Tiên (2 công trình đối xứng trên sân NW)
			{ id: 'tg_garden_house', key: 'tg_str_pavilion', x: 6080, y: 4320, scale: 1.06, hw: 86, hh: 36, shW: 196, symFrame: true, label: 'Nhà Vườn Đào Tiên', dialog: 'Chăm sóc vườn đào ngàn năm chỉ nở hoa khi nghe đúng giọng Cổ Ngữ.' },
			{ id: 'tg_peach_pav', existing: true, key: 'lm_pergola_flower', x: 6720, y: 4320, hw: 48, hh: 22, symFrame: true, label: 'Đình Hái Đào Tiên' },
			// 3. Hồ Linh Khí & Thác Ngân Hà (1 công trình trên sân South)
			{ id: 'tg_galaxy_pav', key: 'grand_tg_water_pavilion', x: 6464, y: 7024, scale: 1.12, hw: 112, hh: 42, shW: 276, symFrame: true, label: 'Thuỷ Tạ Ngân Hà', dialog: 'Ngắm Thác Ngân Hà và Cầu Bạch Ngọc viền vàng nối liền giữa mây trời!' },
			// 4. Thư Đài Sổ Trời (4 công trình — hình thoi đối xứng trên sân Center)
			{ id: 'tg_sky_lib', existing: true, key: 'grand_tg_sky_library', x: 6496, y: 5456, hw: 122, hh: 46, symFrame: true, label: 'Thư Đài Sổ Trời' },
			{ id: 'tg_gac_1', key: 'tg_str_pavilion', x: 6016, y: 5824, scale: 1.02, hw: 84, hh: 34, shW: 188, label: 'Gác Sổ Đông', dialog: 'Ghi chép trọn vẹn từng từ vựng ngươi đã thuộc qua hộp Leitner.' },
			{ id: 'tg_gac_2', key: 'tg_str_pavilion', x: 6976, y: 5824, scale: 1.02, flip: true, hw: 84, hh: 34, shW: 188, label: 'Gác Sổ Tây', dialog: 'Lưu trữ mọi thành tựu và danh hiệu kiếm khách đã đạt.' },
			{ id: 'tg_seal_room', existing: true, key: 'celestial_altar', x: 6496, y: 6192, hw: 96, hh: 44, symFrame: true, label: 'Phòng Ấn Thiên Đàn' },
			// 5. Đỉnh Trang Cuối (2 công trình — trục dọc uy nghi trên sân East)
			{ id: 'tg_boss_palace', existing: true, key: 'grand_tg_celestial_palace', x: 8384, y: 5488, hw: 146, hh: 52, symFrame: true, label: 'Đại Điện Trang Cuối' },
			{ id: 'tg_boss_gate', existing: true, key: 'tg_str_gate_boss', x: 8384, y: 6112, hw: 64, hh: 24, label: 'Bia & Cổng Trang Cuối' },
		],
		addedNpcs: [
			// 1. Bậc Mây Đăng Tiên (3 NPC — cặp tiên đồng + khách phi thăng, 100% Thiên Giới biome)
			{ id: 'tg_add_01', name: 'Tiên đồng 1', imgKey: 'tg_npc_hacdong_s', x: 4660, y: 5584, action: 'meditate', dialog: 'Chào mừng đạo hữu phi thăng lên biển mây Thiên Giới!' },
			{ id: 'tg_add_02', name: 'Tiên đồng 2', imgKey: 'tg_npc_hacdong_s', x: 4748, y: 5584, action: 'sweep', flip: true, patrol: [{ x: 4748, y: 5584 }, { x: 4812, y: 5584 }], dialog: 'Bệ Truyền Tống ở trung tâm sân đá — bước lên nhấn [E] nhé!' },
			{ id: 'tg_add_03', name: 'Người mới phi thăng', imgKey: 'tg_npc_van_s', x: 5056, y: 6168, action: 'sell', dialog: 'Cầu Bạch Ngọc viền vàng phía Đông đẹp như trong giấc mộng!' },
			// 2. Vườn Đào Tiên (3 NPC — cặp hái đào + tiểu tiên, 100% Thiên Giới biome)
			{ id: 'tg_add_04', name: 'Tiên nữ hái đào', imgKey: 'tg_npc_giuvuon_s', x: 6676, y: 4416, action: 'sweep', patrol: [{ x: 6640, y: 4416 }, { x: 6700, y: 4416 }], dialog: 'Đào tiên năm nay chín đỏ nhờ cánh hoa nghe đúng giọng đọc Cổ Ngữ!' },
			{ id: 'tg_add_05', name: 'Tiểu tiên 1', imgKey: 'tg_npc_van_s', x: 6764, y: 4416, action: 'sell', flip: true, dialog: 'Gió nhẹ thoảng qua làm cánh đào rơi trên biển mây.' },
			{ id: 'tg_add_06', name: 'Tiểu tiên 2', imgKey: 'tg_npc_hacdong_s', x: 6080, y: 4416, action: 'meditate', dialog: 'Thử đi dọc Cầu Bạch Ngọc sang Đỉnh Trang Cuối ngắm đại điện nhé!' },
			// 3. Hồ Linh Khí & Thác Ngân Hà (1 NPC — 100% Thiên Giới biome)
			{ id: 'tg_add_07', name: 'Tiên ông câu sao', imgKey: 'tg_npc_suquan_s', x: 6464, y: 7116, action: 'fish', dialog: 'Lão câu ánh sao rơi xuống từ Thác Ngân Hà mỗi đêm.' },
			// 4. Thư Đài Sổ Trời (4 NPC — 2 cặp văn lại & đưa thư, 100% Thiên Giới biome)
			{ id: 'tg_add_08', name: 'Văn lại 1', imgKey: 'tg_npc_suquan_s', x: 6452, y: 5548, action: 'sit_read', dialog: 'Thư Đài Sổ Trời lơ lửng trên mây vàng, cất giữ trọn bộ Cổ Ngữ.' },
			{ id: 'tg_add_09', name: 'Văn lại 2', imgKey: 'tg_npc_van_s', x: 6540, y: 5548, action: 'sit_read', flip: true, dialog: 'Mỗi từ ngươi thuộc đều hóa thành ánh sáng vàng kim trên trang trời!' },
			{ id: 'tg_add_10', name: 'Văn lại 3', imgKey: 'tg_npc_suquan_s', x: 6452, y: 6280, action: 'sit_read', dialog: 'Đừng quên tổng ôn tại Phòng Ấn Thiên Đàn trước khi gặp Thần Long.' },
			{ id: 'tg_add_11', name: 'Người đưa thư tiên', imgKey: 'tg_npc_hacdong_s', x: 6540, y: 6280, action: 'sweep', flip: true, patrol: [{ x: 6540, y: 6280 }, { x: 6620, y: 6280 }], dialog: 'Ta chuyển tin thắng trận của đạo hữu về khắp 5 vùng hạ giới!' },
			// 5. Đỉnh Trang Cuối (2 NPC — cặp thiên binh đối luyện, 100% Thiên Giới biome)
			{ id: 'tg_add_12', name: 'Thiên binh 1', imgKey: 'tg_npc_suquan_s', x: 8336, y: 6196, action: 'spar', dialog: 'Đại Điện Trang Cuối tỏa hào quang vàng rực — Cổ Ngữ Thần Long đang chờ!' },
			{ id: 'tg_add_13', name: 'Thiên binh 2', imgKey: 'tg_npc_giuvuon_s', x: 8432, y: 6196, action: 'spar', flip: true, dialog: 'Vượt qua 3 pha Nghe · Đọc · Cổ Ngữ để hoàn thành sứ mệnh chuyển sinh!' },
		],
		corridorHerbs: [
			{ id: 'tg_ch_1', x: 4812, y: 4840, label: 'Tiên Đào Thảo' },
			{ id: 'tg_ch_2', x: 5620, y: 5716, label: 'Vân Chi Bạch Ngọc' },
			{ id: 'tg_ch_3', x: 6292, y: 5088, label: 'Linh Lộ Tiên Diệp' },
			{ id: 'tg_ch_4', x: 6572, y: 6560, label: 'Ngân Hà Thảo' },
			{ id: 'tg_ch_5', x: 7860, y: 4436, label: 'Thần Long Diệp' },
			{ id: 'tg_ch_6', x: 7860, y: 7092, label: 'Kim Quang Thảo' },
		],
		patrolSpots: [
			{ x: 6400, y: 3760, patrolDx: 70 },
			{ x: 6048, y: 7820, patrolDx: 70 },
			{ x: 8840, y: 5440, patrolDx: 60 },
			{ x: 8420, y: 5180, patrolDx: 65, bossOnly: true },
		],
	},
}
