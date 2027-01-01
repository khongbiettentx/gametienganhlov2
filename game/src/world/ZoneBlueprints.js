// Kiến trúc thế giới mở khối thực 4800x2880 cho cả 7 vùng (thuần JS — không import Phaser để node --test kiểm thử trực tiếp)

export const WORLD_W = 4800
export const WORLD_H = 2880
export const TILE_SIZE = 32
export const MASK_CELL = 16

const foot = (hw = 44, hh = 24, offsetY = -12) => ({ hw, hh, offsetY })
const canopy = (w = 180, h = 190, offsetY = -56, minAlpha = 0.56) => ({ w, h, offsetY, minAlpha })

const blk = (id, tex, x, y, scale, fp = null, cp = null, shadow = null) => ({
	id,
	kind: 'scenery',
	tex,
	x,
	y,
	scale,
	footprint: fp,
	canopy: cp,
	shadow: shadow || (fp ? { w: Math.round(fp.hw * 2.4), h: Math.round(fp.hh * 1.4) } : null),
})

const houseBlock = (id, tex, x, y, scale = 1.45) =>
	blk(id, tex, x, y, scale, foot(Math.round(78 * scale * 0.72), Math.round(30 * scale * 0.72), -14), canopy(Math.round(215 * scale), Math.round(180 * scale), -48, 0.56), { w: Math.round(190 * scale * 0.76), h: Math.round(44 * scale * 0.72) })

const gateBlock = (id, tex, x, y, scale = 1.45) =>
	blk(id, tex, x, y, scale, foot(Math.round(34 * scale), Math.round(22 * scale), -10), canopy(Math.round(280 * scale), Math.round(210 * scale), -56, 0.62), { w: Math.round(220 * scale), h: 46 })

const treeBlock = (id, tex, x, y, scale = 1.35) =>
	blk(id, tex, x, y, scale, foot(Math.round(24 * scale), Math.round(14 * scale), -8), canopy(Math.round(150 * scale), Math.round(145 * scale), -52, 0.55), { w: Math.round(108 * scale), h: 28 })

const propBlock = (id, tex, x, y, scale = 1.25) =>
	blk(id, tex, x, y, scale, foot(Math.round(18 * scale), Math.round(12 * scale), -6), canopy(Math.round(70 * scale), Math.round(92 * scale), -26, 0.65), { w: Math.round(48 * scale), h: 18 })

const shrine = (id, skill, label, tex, x, y, scale = 1.45, doorDy = 74, color = 0x38bdf8) => ({
	id,
	skill,
	label,
	tex,
	x,
	y,
	scale,
	doorX: x,
	doorY: y + doorDy,
	color,
	footprint: foot(Math.round(72 * scale * 0.68), Math.round(26 * scale * 0.72), -14),
	canopy: canopy(Math.round(210 * scale), Math.round(175 * scale), -48, 0.56),
	shadow: { w: Math.round(180 * scale * 0.74), h: 36 },
})

function buildForestRing(prefix, texList, coords, baseScale = 1.32) {
	return coords.map(([x, y, s], i) => treeBlock(`${prefix}_t_${i}`, texList[i % texList.length], x, y, s || baseScale))
}

function buildLanternRow(prefix, tex, coords, scale = 1.22) {
	return coords.map(([x, y], i) => propBlock(`${prefix}_l_${i}`, tex, x, y, scale))
}

// Khung đường chuẩn nối 4 hướng Bắc - Nam - Đông - Tây cho thế giới 4800x2880
const makeStandardRoads = (style = 'stone') => [
	// Trục chính Tây -> Đông (đi từ quảng trường làng -> rừng phục kích -> đấu trường Boss -> cổng vùng)
	{ x: 360, y: 1360, w: 4220, h: 180, style },
	// Trục Bắc (lên đồi/miếu/động bí cảnh)
	{ x: 1120, y: 500, w: 180, h: 1000, style },
	{ x: 2480, y: 480, w: 180, h: 1000, style },
	// Đường ngang trên đồi Bắc
	{ x: 760, y: 540, w: 2940, h: 150, style: 'dirt' },
	// Trục Nam (xuống cầu qua sông -> ruộng/đảo kho báu)
	{ x: 1200, y: 1460, w: 180, h: 1100, style },
	{ x: 2560, y: 1460, w: 180, h: 1100, style },
	{ x: 3740, y: 1460, w: 180, h: 980, style: 'dirt' },
	// Đường ngang bờ Nam
	{ x: 960, y: 2380, w: 3000, h: 160, style: 'dirt' },
	// Đường vòng phía Đông nối thẳng đấu trường Boss
	{ x: 3560, y: 640, w: 180, h: 860, style: 'dirt' },
]

export const SKILL_SHRINE_META = {
	listen: { icon: '🎧', name: 'Thính Phong Đình', tab: 'listen', color: 0x38bdf8, labelColor: '#7dd3fc' },
	speak: { icon: '🗣️', name: 'Khẩu Ngữ Đài', tab: 'speak', color: 0xa78bfa, labelColor: '#ddd6fe' },
	read: { icon: '📖', name: 'Tàng Kinh Lâu', tab: 'read', color: 0xfbbf24, labelColor: '#fde68a' },
	write: { icon: '✍️', name: 'Thư Pháp Quán', tab: 'write', color: 0x4ade80, labelColor: '#86efac' },
}

export const ZONE_BLUEPRINTS = {
	lang_khoi_dau: {
		zoneKey: 'lang_khoi_dau',
		biome: 'village',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 1380, y: 1255 },
		plazas: [
			{ x: 130, y: 1000, w: 670, h: 520, style: 'dojo' },       // Võ đường & sân Bát Quái
			{ x: 780, y: 1150, w: 1580, h: 210, style: 'stone' },     // Trục đường đá Tây–Đông chính
			{ x: 1080, y: 1100, w: 940, h: 110, style: 'stone' },     // Thềm trước Khách Điếm & Trà Quán
			{ x: 1640, y: 130, w: 970, h: 560, style: 'academy' },    // Khuôn viên Học Viện Cổ Ngữ (4 kỹ năng)
			{ x: 640, y: 380, w: 560, h: 200, style: 'stone' },       // Đồi Hoa Đào & Miếu Cổ Tây Bắc
			{ x: 2940, y: 920, w: 640, h: 480, style: 'arena' },      // Sơn Trại Thủ Lĩnh Sơn Tặc
		],
		roads: [
			// Đường bậc đá nối Miếu Cổ Tây Bắc -> trục chính
			{ x: 880, y: 540, w: 180, h: 680, style: 'stone' },
			// Đường đá nối Cổng Nam Học Viện -> trục chính -> cầu giữa
			{ x: 2040, y: 660, w: 160, h: 660, style: 'stone' },
			{ x: 1815, y: 1280, w: 135, h: 380, style: 'stone' },
			// Đường nối Võ Đường/Quảng trường -> cầu Tây
			{ x: 895, y: 1280, w: 135, h: 380, style: 'stone' },
			// Lối đất qua sân chợ phía Nam (trước lò rèn & sạp)
			{ x: 1060, y: 1470, w: 720, h: 170, style: 'dirt' },
			// Lối đất nối Bến Câu Cá & guồng nước
			{ x: 1310, y: 1580, w: 130, h: 240, style: 'dirt' },
			// Đường đất xuyên Rừng Trúc -> Sơn Trại -> Cổng Cổ Ngữ
			{ x: 2340, y: 1180, w: 700, h: 180, style: 'dirt' },
			{ x: 2545, y: 1300, w: 135, h: 340, style: 'dirt' },
			{ x: 2520, y: 980, w: 200, h: 240, style: 'dirt' },       // Bãi trống quanh Bia Cổ Ngữ
			{ x: 3440, y: 960, w: 200, h: 200, style: 'dirt' },       // Lối ra Cổng Cổ Ngữ / Sơn Môn
			// Đường đê ruộng lúa bờ Nam
			{ x: 640, y: 1870, w: 2660, h: 220, style: 'dirt' },
			// Đường nối rìa Bắc trên núi (từ Học Viện ra Rừng Trúc Bắc)
			{ x: 2660, y: 380, w: 620, h: 160, style: 'dirt' },
			// Lối Đông mở từ Võ Đường sang Quảng Trường
			{ x: 740, y: 1190, w: 120, h: 140, style: 'stone' },
		],
		waterRects: [
			{ x: 0, y: 1675, w: 1860, h: 160 },     // Sông Tây -> Giữa
			{ x: 1820, y: 1660, w: 2020, h: 175 },  // Sông Giữa -> Đông
			{ x: 1585, y: 1820, w: 210, h: 340 },   // Nhánh suối chảy xuống Nam từ guồng nước
		],
		bridgeRects: [
			{ x: 888, y: 1640, w: 148, h: 240, tex: 'wooden_bridge' },    // Cầu gỗ Tây
			{ x: 1805, y: 1630, w: 150, h: 245, tex: 'wooden_bridge' },   // Cầu gỗ Trung tâm
			{ x: 2540, y: 1615, w: 146, h: 240, tex: 'wooden_bridge' },   // Cầu gỗ Đông
			{ x: 1280, y: 1790, w: 140, h: 125, tex: 'wooden_bridge' },   // Cầu tàu gỗ Bến Câu Cá
		],
		cliffRects: [
			{ x: 0, y: 0, w: 660, h: 190 },         // Đỉnh núi Tây Bắc
			{ x: 0, y: 635, w: 845, h: 100 },       // Vách đá sau Võ Đường
			{ x: 1105, y: 585, w: 410, h: 140 },    // Vách đá bên phải bậc thang Miếu Cổ
			{ x: 3260, y: 0, w: 580, h: 520 },      // Núi đá & hang phía Đông Bắc
			{ x: 3440, y: 1950, w: 400, h: 210 },   // Mỏm đá Đông Nam
		],
		solidRects: [
			// Tường Học Viện Cổ Ngữ (mở Cổng Nam tại x:2040..2200)
			{ x: 1600, y: 65, w: 1040, h: 58 },
			{ x: 1600, y: 65, w: 44, h: 660 },
			{ x: 2600, y: 65, w: 44, h: 660 },
			{ x: 1600, y: 685, w: 430, h: 48 },
			{ x: 2210, y: 685, w: 430, h: 48 },
			// 4 Đình Kỹ Năng trong Học Viện (giữ thông cửa phía trước)
			{ x: 1685, y: 135, w: 235, h: 210 },    // Thính Phong Đình (Lam)
			{ x: 2305, y: 135, w: 235, h: 210 },    // Khẩu Ngữ Đài (Tím)
			{ x: 1685, y: 415, w: 235, h: 210 },    // Tàng Kinh Lâu (Vàng)
			{ x: 2305, y: 415, w: 235, h: 210 },    // Thư Pháp Quán (Lục)
			// Cây linh ở giữa sân Học Viện
			{ x: 2050, y: 370, w: 130, h: 100 },
			// Đại sảnh Võ Đường & tường bao phía Tây/Bắc/Nam
			{ x: 220, y: 740, w: 460, h: 270 },
			{ x: 70, y: 860, w: 50, h: 720 },
			{ x: 70, y: 1545, w: 320, h: 45 },
			{ x: 520, y: 1545, w: 300, h: 45 },
			// Khách Điếm & Trà Quán phía Bắc đường đá chính
			{ x: 1150, y: 820, w: 495, h: 280 },
			{ x: 1645, y: 860, w: 325, h: 240 },
			// Nhà thợ rèn & sạp chợ phía Nam đường đá chính
			{ x: 1190, y: 1300, w: 215, h: 165 },
			{ x: 1475, y: 1305, w: 135, h: 100 },
			{ x: 1645, y: 1305, w: 135, h: 100 },
			{ x: 1995, y: 1305, w: 155, h: 150 },
			// Miếu Cổ trên đồi Tây Bắc
			{ x: 870, y: 170, w: 200, h: 185 },
			// Nhà mái tranh nông dân phía Nam sông
			{ x: 2150, y: 1900, w: 195, h: 135 },
			{ x: 2880, y: 1865, w: 195, h: 135 },
			// Cụm trúc dày ngăn ranh giới
			{ x: 2245, y: 745, w: 225, h: 365 },
			{ x: 2725, y: 580, w: 265, h: 490 },
			// Hàng rào gỗ bao quanh phía Bắc/Đông/Nam của Sơn Trại
			{ x: 3020, y: 760, w: 520, h: 55 },
			{ x: 2940, y: 1365, w: 640, h: 72 },
		],
		// Lớp mái/tán 2.5D trích trực tiếp từ tranh gốc bằng setCrop (0 KB tải thêm, khớp màu 100%)
		foregroundStrips: [
			{ id: 'fg_dojo_roof', x: 210, y: 710, w: 480, h: 230, depthY: 1025, minAlpha: 0.56 },
			{ id: 'fg_inn_roof', x: 1145, y: 720, w: 515, h: 245, depthY: 1100, minAlpha: 0.56 },
			{ id: 'fg_tea_roof', x: 1650, y: 790, w: 335, h: 190, depthY: 1110, minAlpha: 0.56 },
			{ id: 'fg_acad_gate', x: 2020, y: 635, w: 210, h: 105, depthY: 748, minAlpha: 0.62 },
			{ id: 'fg_acad_spirit_tree', x: 2010, y: 275, w: 215, h: 175, depthY: 465, minAlpha: 0.55 },
			{ id: 'fg_nw_shrine_roof', x: 845, y: 130, w: 250, h: 175, depthY: 365, minAlpha: 0.56 },
			{ id: 'fg_smith_roof', x: 1185, y: 1245, w: 225, h: 145, depthY: 1470, minAlpha: 0.58 },
			{ id: 'fg_east_gate', x: 3485, y: 645, w: 300, h: 265, depthY: 965, minAlpha: 0.60 },
		],
		skillShrines: [
			shrine('lkd_shrine_listen', 'listen', '🎧 Thính Phong Đình (Nghe)', 'bamboo_pavilion', 1800, 320, 1.44, 72, 0x38bdf8),
			shrine('lkd_shrine_speak', 'speak', '🗣️ Khẩu Ngữ Đài (Nói)', 'vil_tg_crane_pav', 2420, 320, 1.44, 72, 0xa78bfa),
			shrine('lkd_shrine_read', 'read', '📖 Tàng Kinh Lâu (Đọc)', 'vil_tk_reading_pav', 1800, 595, 1.44, 72, 0xfbbf24),
			shrine('lkd_shrine_write', 'write', '✍️ Thư Pháp Quán (Viết)', 'vil_tk_scroll_shop', 2420, 595, 1.44, 72, 0x4ade80),
		],
		blocks: [],
		portals: [
			{ id: 'lkd_to_sm_portal', x: 3555, y: 1030, radius: 96, color: 0x22d3ee, label: '🌀 Cổng Cổ Ngữ → Sơn Môn' },
			{ id: 'lkd_to_sm', x: 3640, y: 970, radius: 96, color: 0xfbbf24, label: '⛩ Lên Sơn Môn' },
		],
	},

	son_mon: {
		zoneKey: 'son_mon',
		biome: 'sect',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 560, y: 1620 },
		plazas: [
			{ x: 240, y: 1380, w: 660, h: 460, style: 'stone' },       // Sân Cổng Sơn Môn Tây
			{ x: 1180, y: 1080, w: 1220, h: 480, style: 'stone' },    // Quảng trường trung tâm (Lò rèn & Trà quán)
			{ x: 1160, y: 400, w: 1360, h: 380, style: 'academy' },   // Sân nội môn 2 đình & lư hương
			{ x: 160, y: 420, w: 720, h: 340, style: 'stone' },       // Vườn đá cổ trên đồi Tây Bắc
			{ x: 2740, y: 1460, w: 940, h: 580, style: 'stone' },     // Vườn linh thảo Đông Nam
			{ x: 2940, y: 690, w: 760, h: 440, style: 'arena' },      // Đấu trường Thái Cực Thạch Khổng Lồ
		],
		roads: [
			{ x: 120, y: 1760, w: 480, h: 360, style: 'stone' },      // Bậc thang cổng Tây
			{ x: 640, y: 700, w: 300, h: 460, style: 'stone' },       // Bậc thang lên đồi Bia Tây Bắc
			{ x: 1720, y: 740, w: 280, h: 420, style: 'stone' },      // Bậc thang nối nội môn <-> quảng trường
			{ x: 2800, y: 1080, w: 360, h: 420, style: 'stone' },     // Bậc thang lên Đấu Trường Đông
			{ x: 1040, y: 1420, w: 260, h: 160, style: 'stone' },     // Lối qua cầu Tây
			{ x: 2300, y: 1420, w: 220, h: 160, style: 'stone' },     // Lối qua cầu Đông
			{ x: 2540, y: 1480, w: 260, h: 160, style: 'stone' },     // Vào vườn thảo dược Đông Nam
		],
		waterRects: [
			{ x: 840, y: 1120, w: 260, h: 340 },
			{ x: 1060, y: 1500, w: 1540, h: 660 },
			{ x: 2540, y: 980, w: 220, h: 560 },
		],
		bridgeRects: [
			{ x: 1020, y: 1380, w: 340, h: 270, tex: 'wooden_bridge' },   // Cầu gỗ Tây
			{ x: 2320, y: 1380, w: 430, h: 260, tex: 'wooden_bridge' },   // Cầu gỗ Đông
		],
		cliffRects: [
			{ x: 0, y: 0, w: 1080, h: 220 },
			{ x: 2780, y: 0, w: 1060, h: 460 },
			{ x: 0, y: 760, w: 680, h: 260 },
			{ x: 3560, y: 1180, w: 280, h: 980 },
		],
		solidRects: [
			// Tường nội môn Bắc (mở bậc thang giữa x:1730..1990)
			{ x: 1120, y: 120, w: 1460, h: 65 },
			{ x: 1120, y: 120, w: 50, h: 680 },
			{ x: 2540, y: 120, w: 50, h: 680 },
			{ x: 1120, y: 750, w: 600, h: 55 },
			{ x: 2000, y: 750, w: 590, h: 55 },
			// 2 Đình kỹ năng & Lư hương đồng ở giữa
			{ x: 1280, y: 200, w: 380, h: 310 },
			{ x: 2020, y: 200, w: 380, h: 310 },
			{ x: 1755, y: 495, w: 195, h: 170 },
			// Lò rèn & Trà quán
			{ x: 1285, y: 920, w: 240, h: 200 },
			{ x: 2015, y: 890, w: 460, h: 300 },
			// Bia Khai Sơn đồi Tây Bắc
			{ x: 340, y: 240, w: 175, h: 220 },
		],
		foregroundStrips: [
			{ id: 'fg_sm_gate', x: 140, y: 1000, w: 690, h: 450, depthY: 1620, minAlpha: 0.56 },
			{ id: 'fg_sm_listen_roof', x: 1210, y: 165, w: 480, h: 240, depthY: 575, minAlpha: 0.56 },
			{ id: 'fg_sm_speak_roof', x: 1950, y: 165, w: 480, h: 240, depthY: 575, minAlpha: 0.56 },
			{ id: 'fg_sm_tea_roof', x: 1975, y: 825, w: 520, h: 210, depthY: 1185, minAlpha: 0.56 },
			{ id: 'fg_sm_east_portal', x: 3200, y: 410, w: 320, h: 290, depthY: 740, minAlpha: 0.60 },
		],
		skillShrines: [
			shrine('sm_shrine_listen', 'listen', '🎧 Thính Phong Đài Sơn Môn', 'bamboo_pavilion', 1480, 560, 1.44, 65, 0x38bdf8),
			shrine('sm_shrine_speak', 'speak', '🗣️ Diễn Võ Khẩu Đài', 'vil_sm_teahouse', 2205, 560, 1.44, 65, 0xa78bfa),
		],
		blocks: [],
		portals: [
			{ id: 'sm_to_lkd', x: 315, y: 1865, radius: 96, color: 0x38bdf8, label: '↩ Về Làng Khởi Đầu' },
			{ id: 'sm_to_tl', x: 3345, y: 710, radius: 96, color: 0x4ade80, label: '🎋 Sang Trúc Lâm' },
		],
	},

	truc_lam: {
		zoneKey: 'truc_lam',
		biome: 'bamboo',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 480, y: 1200 },
		plazas: [
			{ x: 160, y: 940, w: 860, h: 520, style: 'dirt' },        // Làng nhà sàn tre Tây
			{ x: 1220, y: 1020, w: 1320, h: 580, style: 'stone' },    // Sân đá giữa rừng trúc (2 đình Đọc/Viết)
			{ x: 1700, y: 660, w: 460, h: 420, style: 'dirt' },       // Sân trước Động Hầu Vương
			{ x: 2820, y: 760, w: 860, h: 660, style: 'arena' },      // Đấu trường Bạch Hổ Đông
		],
		roads: [
			{ x: 740, y: 1180, w: 580, h: 260, style: 'dirt' },
			{ x: 2440, y: 1180, w: 480, h: 240, style: 'dirt' },
			{ x: 2940, y: 20, w: 300, h: 780, style: 'dirt' },
			{ x: 640, y: 1920, w: 2620, h: 220, style: 'dirt' },
			{ x: 1810, y: 1520, w: 220, h: 220, style: 'dirt' },
		],
		waterRects: [
			{ x: 0, y: 1640, w: 3840, h: 320 },
			{ x: 960, y: 740, w: 280, h: 300 },                       // Suối bên guồng nước
		],
		bridgeRects: [
			{ x: 1060, y: 1510, w: 420, h: 430, tex: 'wooden_bridge' },
			{ x: 2310, y: 1510, w: 420, h: 430, tex: 'tl_sec_bridge_fixed' },
			{ x: 1805, y: 1660, w: 235, h: 340, tex: 'wooden_bridge' },  // Cầu tàu câu cá suối trúc
		],
		cliffRects: [
			{ x: 1460, y: 0, w: 1200, h: 520 },
			{ x: 0, y: 0, w: 420, h: 400 },
			{ x: 3560, y: 1260, w: 280, h: 900 },
		],
		solidRects: [
			{ x: 165, y: 400, w: 420, h: 460 },      // Nhà sàn Tây
			{ x: 540, y: 240, w: 430, h: 440 },      // Nhà sàn Bắc
			{ x: 1320, y: 740, w: 400, h: 340 },     // Đình Đọc (Vàng)
			{ x: 2080, y: 740, w: 400, h: 340 },     // Đình Viết (Lục)
			{ x: 2350, y: 420, w: 220, h: 250 },     // Bia Thác Xanh
		],
		foregroundStrips: [
			{ id: 'fg_tl_stilt_1', x: 155, y: 365, w: 445, h: 270, depthY: 855, minAlpha: 0.56 },
			{ id: 'fg_tl_stilt_2', x: 515, y: 170, w: 475, h: 290, depthY: 685, minAlpha: 0.56 },
			{ id: 'fg_tl_read_roof', x: 1275, y: 690, w: 500, h: 220, depthY: 1090, minAlpha: 0.56 },
			{ id: 'fg_tl_write_roof', x: 2045, y: 690, w: 500, h: 220, depthY: 1090, minAlpha: 0.56 },
			{ id: 'fg_tl_east_portal', x: 3450, y: 375, w: 325, h: 320, depthY: 790, minAlpha: 0.60 },
		],
		skillShrines: [
			shrine('tl_shrine_read', 'read', '📖 Tàng Trúc Kinh Các (Đọc)', 'bamboo_pavilion', 1525, 1020, 1.48, 85, 0xfbbf24),
			shrine('tl_shrine_write', 'write', '✍️ Thư Quán Thanh Trúc (Viết)', 'vil_tk_scroll_shop', 2280, 1020, 1.44, 85, 0x4ade80),
		],
		blocks: [],
		portals: [
			{ id: 'tl_to_sm', x: 285, y: 1185, radius: 96, color: 0xfbbf24, label: '↩ Về Sơn Môn' },
			{ id: 'tl_to_hn', x: 3585, y: 745, radius: 96, color: 0x38bdf8, label: '🌙 Sang Hồ Nguyệt / Tàng Kinh' },
		],
	},

	tang_kinh_cac: {
		zoneKey: 'tang_kinh_cac',
		biome: 'moon_lake',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 620, y: 1245 },
		plazas: [
			{ x: 180, y: 1070, w: 720, h: 360, style: 'stone' },       // Bến Tây & thư quán
			{ x: 1380, y: 1000, w: 1060, h: 520, style: 'stone' },    // Quảng Trường Trăng Khuyết trung tâm
			{ x: 1240, y: 560, w: 1360, h: 280, style: 'academy' },   // Sân Đại Tàng Kinh Các (Bắc)
			{ x: 2920, y: 980, w: 720, h: 520, style: 'arena' },      // Tế Đàn Nguyệt Giao (Đông)
		],
		roads: [
			// Bậc thang nối Quảng Trường Trăng lên sân Tàng Kinh Các
			{ x: 1780, y: 780, w: 280, h: 260, style: 'stone' },
			// Bậc thang từ Bến Tây xuống lối bờ Nam Tây
			{ x: 300, y: 1370, w: 290, h: 220, style: 'stone' },
			// Lối đất bờ Nam-Tây dọc liễu rủ
			{ x: 240, y: 1560, w: 620, h: 560, style: 'dirt' },
			// Lối nối lên Cổng Băng Đông
			{ x: 3420, y: 940, w: 250, h: 170, style: 'stone' },
			// Lối nối ra dải đá bước qua hồ sen phía Nam Tế Đàn Đông
			{ x: 3120, y: 1450, w: 220, h: 120, style: 'dirt' },
			{ x: 2620, y: 1870, w: 460, h: 190, style: 'dirt' },
		],
		waterRects: [
			{ x: 0, y: 0, w: 1060, h: 800 },          // Hồ phía Tây Bắc
			{ x: 2740, y: 0, w: 1100, h: 740 },       // Hồ phía Đông Bắc
			{ x: 0, y: 1450, w: 240, h: 710 },        // Rìa Tây Nam
			{ x: 680, y: 1440, w: 690, h: 720 },      // Mặt hồ phía dưới cầu Tây
			{ x: 1370, y: 1525, w: 1500, h: 635 },    // Mặt hồ phía Nam Quảng Trường Trăng
			{ x: 2440, y: 1320, w: 480, h: 300 },     // Mặt hồ phía dưới cầu Đông
			{ x: 2870, y: 1520, w: 970, h: 640 },     // Mặt hồ Đông Nam
			{ x: 860, y: 800, w: 380, h: 300 },       // Vịnh nhỏ trái đảo Tàng Kinh
			{ x: 2590, y: 800, w: 320, h: 300 },      // Vịnh nhỏ phải đảo Tàng Kinh
		],
		bridgeRects: [
			{ x: 840, y: 1120, w: 580, h: 205, tex: 'lm_bridge_jade' },   // Cầu Bạch Ngọc Tây
			{ x: 2390, y: 1120, w: 560, h: 205, tex: 'lm_bridge_jade' },  // Cầu Bạch Ngọc Đông
			{ x: 1800, y: 1480, w: 215, h: 350, tex: 'lm_bridge_jade' },  // Cầu tàu gỗ Bến Câu Cá
			{ x: 2620, y: 1510, w: 690, h: 500, tex: 'lm_bridge_jade' },  // Dải đá bước qua hồ sen Đông Nam
		],
		cliffRects: [
			{ x: 3540, y: 0, w: 300, h: 900 },        // Núi băng phía Đông Bắc
			{ x: 3680, y: 1200, w: 160, h: 960 },     // Vách đá Đông Nam
		],
		solidRects: [
			// Đại Lầu Tàng Kinh Các 3 tầng (giữ thông cửa đôi chính giữa x:1850..1990)
			{ x: 1615, y: 80, w: 615, h: 495 },
			// 2 Đình kỹ năng Đọc (Vàng) & Nghe (Lam) trên đảo Bắc
			{ x: 1255, y: 375, w: 295, h: 305 },
			{ x: 2295, y: 375, w: 295, h: 305 },
			// Lan can phía trước đảo Bắc (mở bậc thang giữa x:1780..2060)
			{ x: 1165, y: 805, w: 600, h: 165 },
			{ x: 2075, y: 805, w: 600, h: 165 },
			// Sạp thư quán bên Tây
			{ x: 425, y: 880, w: 245, h: 205 },
			// Tấm bia đá cổ phía Bắc Tế Đàn Đông
			{ x: 3190, y: 740, w: 155, h: 205 },
		],
		foregroundStrips: [
			{ id: 'fg_tk_main_roof', x: 1595, y: 35, w: 650, h: 430, depthY: 585, minAlpha: 0.56 },
			{ id: 'fg_tk_read_roof', x: 1235, y: 360, w: 340, h: 220, depthY: 695, minAlpha: 0.56 },
			{ id: 'fg_tk_listen_roof', x: 2270, y: 360, w: 340, h: 220, depthY: 695, minAlpha: 0.56 },
			{ id: 'fg_tk_kiosk_roof', x: 410, y: 865, w: 275, h: 135, depthY: 1085, minAlpha: 0.58 },
			{ id: 'fg_tk_east_portal', x: 3480, y: 615, w: 310, h: 315, depthY: 965, minAlpha: 0.60 },
		],
		skillShrines: [
			shrine('tk_shrine_read', 'read', '📖 Đại Tàng Kinh Các (Đọc)', 'vil_tk_reading_pav', 1400, 670, 1.48, 70, 0xfbbf24),
			shrine('tk_shrine_listen', 'listen', '🎧 Nguyệt Hồ Thính Đình (Nghe)', 'vil_tg_crane_pav', 2435, 670, 1.44, 70, 0x38bdf8),
		],
		blocks: [],
		portals: [
			{ id: 'tk_to_tl', x: 260, y: 1235, radius: 96, color: 0x4ade80, label: '↩ Về Trúc Lâm' },
			{ id: 'tk_to_ts', x: 3635, y: 955, radius: 96, color: 0xbae6fd, label: '❄ Sang Tuyết Sơn' },
		],
	},

	tuyet_son: {
		zoneKey: 'tuyet_son',
		biome: 'snow',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 1720, y: 1340 },
		plazas: [
			{ x: 1260, y: 980, w: 1260, h: 660, style: 'stone' },    // Quảng trường lửa trại & suối nước nóng
			{ x: 1460, y: 380, w: 980, h: 320, style: 'stone' },     // Sân trước động băng & 2 đình
			{ x: 3000, y: 360, w: 660, h: 380, style: 'arena' },     // Đấu trường Băng Cổ Đông Bắc
		],
		roads: [
			{ x: 560, y: 920, w: 660, h: 420, style: 'stone' },      // Bậc thang cổng băng Tây
			{ x: 1840, y: 540, w: 260, h: 480, style: 'stone' },     // Bậc thang lên động băng
			{ x: 2680, y: 620, w: 560, h: 560, style: 'dirt' },      // Dốc tuyết lên Đấu Trường Băng
			{ x: 3060, y: 1000, w: 560, h: 380, style: 'dirt' },     // Đường tới cổng đỏ Ma Vực
			{ x: 760, y: 1880, w: 2440, h: 260, style: 'dirt' },     // Bờ Nam sông băng
		],
		waterRects: [
			{ x: 0, y: 1620, w: 3840, h: 400 },
		],
		bridgeRects: [
			{ x: 740, y: 1580, w: 460, h: 460, tex: 'lm_bridge_jade' },
			{ x: 2640, y: 1580, w: 460, h: 460, tex: 'lm_bridge_jade' },
			{ x: 2040, y: 1600, w: 360, h: 400, tex: 'lm_bridge_jade' },  // Sàn gỗ hố câu cá băng
		],
		cliffRects: [
			{ x: 0, y: 0, w: 1220, h: 360 },
			{ x: 2600, y: 0, w: 440, h: 300 },
			{ x: 0, y: 800, w: 460, h: 520 },
		],
		solidRects: [
			{ x: 1015, y: 1120, w: 490, h: 310 },     // Hồ suối nước nóng rào gỗ
			{ x: 1265, y: 680, w: 490, h: 330 },      // Nhà gỗ Tây Bắc
			{ x: 2100, y: 740, w: 350, h: 280 },      // Nhà gỗ giữa
			{ x: 2360, y: 860, w: 420, h: 380 },      // Nhà gỗ Đông
			{ x: 1260, y: 40, w: 360, h: 340 },       // Đình Tím (Nói)
			{ x: 2220, y: 40, w: 360, h: 340 },       // Đình Lục (Viết)
		],
		foregroundStrips: [
			{ id: 'fg_ts_gate', x: 270, y: 165, w: 660, h: 420, depthY: 850, minAlpha: 0.56 },
			{ id: 'fg_ts_speak_roof', x: 1220, y: 20, w: 440, h: 220, depthY: 420, minAlpha: 0.56 },
			{ id: 'fg_ts_write_roof', x: 2200, y: 20, w: 440, h: 220, depthY: 420, minAlpha: 0.56 },
			{ id: 'fg_ts_cabin_w', x: 1230, y: 640, w: 550, h: 230, depthY: 1030, minAlpha: 0.56 },
			{ id: 'fg_ts_cabin_e', x: 2320, y: 820, w: 480, h: 240, depthY: 1245, minAlpha: 0.56 },
		],
		skillShrines: [
			shrine('ts_shrine_speak', 'speak', '🗣️ Hàn Băng Khẩu Đài (Nói)', 'vil_ts_hotspring_hut', 1465, 385, 1.44, 65, 0xa78bfa),
			shrine('ts_shrine_write', 'write', '✍️ Tuyết Phong Thư Quán (Viết)', 'vil_ts_log_cabin', 2410, 385, 1.44, 65, 0x4ade80),
		],
		blocks: [],
		portals: [
			{ id: 'ts_to_hn', x: 520, y: 895, radius: 96, color: 0x38bdf8, label: '↩ Về Hồ Nguyệt' },
			{ id: 'ts_to_mv', x: 3565, y: 1210, radius: 96, color: 0xf97316, label: '🔥 Sang Ma Vực' },
		],
	},

	ma_vuc: {
		zoneKey: 'ma_vuc',
		biome: 'demon',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 600, y: 885 },
		plazas: [
			{ x: 240, y: 580, w: 720, h: 520, style: 'stone' },       // Trại kết giới pha lê xanh
			{ x: 1120, y: 1180, w: 1480, h: 420, style: 'arena' },    // Phố lò rèn & 2 điện bazan
			{ x: 1440, y: 420, w: 940, h: 360, style: 'stone' },      // Sân Bia Hỏa Ngữ phía Bắc
			{ x: 2820, y: 740, w: 800, h: 680, style: 'arena' },      // Đấu trường dung nham Ma Vương
		],
		roads: [
			{ x: 960, y: 1020, w: 320, h: 340, style: 'stone' },      // Bậc thang xuống từ trại kết giới
			{ x: 1300, y: 660, w: 280, h: 540, style: 'dirt' },
			{ x: 2560, y: 1020, w: 340, h: 280, style: 'dirt' },
			{ x: 3280, y: 540, w: 340, h: 260, style: 'stone' },      // Lối lên cổng Thiên Giới
			{ x: 820, y: 1880, w: 2220, h: 260, style: 'dirt' },
		],
		waterRects: [
			{ x: 0, y: 1580, w: 3840, h: 380 },                       // Sông dung nham
			{ x: 2540, y: 1120, w: 220, h: 480 },                     // Thác dung nham Đông
		],
		bridgeRects: [
			{ x: 880, y: 1500, w: 480, h: 540, tex: 'wooden_bridge' },
			{ x: 2280, y: 1500, w: 480, h: 540, tex: 'wooden_bridge' },
		],
		cliffRects: [
			{ x: 0, y: 0, w: 1200, h: 380 },
			{ x: 2480, y: 0, w: 1360, h: 360 },
		],
		solidRects: [
			{ x: 1200, y: 800, w: 390, h: 350 },     // Điện Lục (Viết)
			{ x: 1650, y: 740, w: 490, h: 410 },     // Lò Rèn Ma Vực
			{ x: 2220, y: 800, w: 390, h: 350 },     // Điện Lam (Nghe)
			{ x: 1825, y: 80, w: 220, h: 340 },      // Bia Hỏa Ngữ Bắc
		],
		foregroundStrips: [
			{ id: 'fg_mv_write_roof', x: 1175, y: 750, w: 440, h: 220, depthY: 1150, minAlpha: 0.56 },
			{ id: 'fg_mv_forge_roof', x: 1620, y: 700, w: 560, h: 250, depthY: 1140, minAlpha: 0.56 },
			{ id: 'fg_mv_listen_roof', x: 2195, y: 750, w: 440, h: 220, depthY: 1150, minAlpha: 0.56 },
			{ id: 'fg_mv_east_portal', x: 3340, y: 240, w: 320, h: 310, depthY: 575, minAlpha: 0.60 },
		],
		skillShrines: [
			shrine('mv_shrine_write', 'write', '✍️ Huyết Ma Bút Đàn (Viết)', 'vil_mv_forge_stall', 1400, 1100, 1.44, 70, 0x4ade80),
			shrine('mv_shrine_listen', 'listen', '🎧 U Minh Thính Điện (Nghe)', 'vil_mv_basalt_house', 2415, 1100, 1.44, 70, 0x38bdf8),
		],
		blocks: [],
		portals: [
			{ id: 'mv_to_ts', x: 355, y: 880, radius: 96, color: 0xbae6fd, label: '↩ Về Tuyết Sơn' },
			{ id: 'mv_to_tg', x: 3495, y: 550, radius: 96, color: 0xfef08a, label: '✨ Lên Thiên Giới' },
		],
	},

	thien_gioi: {
		zoneKey: 'thien_gioi',
		biome: 'celestial',
		renderMode: 'painted_scenic',
		paintedShrines: true,
		worldW: 3840,
		worldH: 2160,
		spawn: { x: 525, y: 1185 },
		plazas: [
			{ x: 240, y: 960, w: 560, h: 460, style: 'academy' },     // Cổng Mây Tây
			{ x: 1080, y: 840, w: 1620, h: 660, style: 'academy' },   // Quảng trường Hạc Trắng
			{ x: 1200, y: 580, w: 1440, h: 240, style: 'stone' },     // Hiên trên Cung Điện Bắc
			{ x: 3060, y: 900, w: 560, h: 440, style: 'arena' },      // Thiên Đài Kim Long Đông
		],
		roads: [
			{ x: 760, y: 1040, w: 380, h: 220, style: 'stone' },      // Cầu đá Tây
			{ x: 2660, y: 1040, w: 420, h: 220, style: 'stone' },     // Cầu vàng Đông
			{ x: 1790, y: 700, w: 260, h: 180, style: 'stone' },      // Bậc thang Cung Điện Bắc
			{ x: 1780, y: 1440, w: 280, h: 240, style: 'stone' },     // Bậc xuống Ao Ngọc
		],
		waterRects: [
			{ x: 0, y: 0, w: 3840, h: 260 },                          // Biển mây phía Bắc
			{ x: 0, y: 1420, w: 1260, h: 740 },                       // Biển mây Tây Nam
			{ x: 2560, y: 1420, w: 1280, h: 740 },                    // Biển mây Đông Nam
			{ x: 1280, y: 1580, w: 1320, h: 580 },                    // Ao Ngọc
		],
		bridgeRects: [
			{ x: 740, y: 1020, w: 400, h: 240, tex: 'lm_bridge_jade' },
			{ x: 2650, y: 1020, w: 440, h: 240, tex: 'lm_bridge_jade' },
			{ x: 1640, y: 1580, w: 560, h: 280, tex: 'lm_bridge_jade' },  // Cầu Bạch Ngọc Ao Ngọc
			{ x: 2360, y: 1840, w: 280, h: 290, tex: 'lm_bridge_jade' },  // Bến câu Ao Ngọc
		],
		cliffRects: [
			{ x: 0, y: 260, w: 240, h: 1160 },
			{ x: 3620, y: 260, w: 220, h: 1160 },
		],
		solidRects: [
			{ x: 1580, y: 100, w: 660, h: 580 },     // Đại Điện Thiên Cung 3 tầng
			{ x: 1080, y: 280, w: 340, h: 320 },     // Đình Tím (Nói)
			{ x: 2420, y: 280, w: 340, h: 320 },     // Đình Vàng (Đọc)
		],
		foregroundStrips: [
			{ id: 'fg_tg_west_gate', x: 220, y: 580, w: 610, h: 340, depthY: 940, minAlpha: 0.56 },
			{ id: 'fg_tg_main_roof', x: 1550, y: 30, w: 720, h: 480, depthY: 660, minAlpha: 0.56 },
			{ id: 'fg_tg_speak_roof', x: 1060, y: 240, w: 380, h: 240, depthY: 600, minAlpha: 0.56 },
			{ id: 'fg_tg_read_roof', x: 2400, y: 240, w: 380, h: 240, depthY: 600, minAlpha: 0.56 },
		],
		skillShrines: [
			shrine('tg_shrine_speak', 'speak', '🗣️ Tiên Âm Khẩu Đài (Nói)', 'vil_tg_crane_pav', 1245, 595, 1.48, 70, 0xa78bfa),
			shrine('tg_shrine_read', 'read', '📖 Thiên Thư Thánh Điện (Đọc)', 'vil_tg_jade_tea', 2585, 595, 1.46, 70, 0xfbbf24),
		],
		blocks: [],
		portals: [
			{ id: 'tg_to_mv', x: 525, y: 945, radius: 96, color: 0xf97316, label: '↩ Về Ma Vực' },
			{ id: 'tg_to_home', x: 3630, y: 1120, radius: 96, color: 0xfef08a, label: '🏠 Về Làng Khởi Đầu' },
		],
	},
}

export function listBlueprintZoneKeys() {
	return Object.keys(ZONE_BLUEPRINTS)
}

// Dữ liệu Thế Giới Sống (Gói B): Biển hiệu song ngữ, Cửa vào Nội Thất, Bến Câu Cá & Trụ Giải Đố cho cả 7 vùng
export const ZONE_LIVING_FEATURES = {
	lang_khoi_dau: {
		signposts: [
			{ id: 'sg_lkd_academy', x: 2120, y: 1185, en: 'Academy', ipa: '/əˈkædəmi/', vi: 'Học Viện', sentence: 'The Academy teaches four Ancient Tongue skills.' },
			{ id: 'sg_lkd_bridge', x: 1880, y: 1580, en: 'Wooden Bridge', ipa: '/ˈwʊdən brɪdʒ/', vi: 'Cầu Gỗ', sentence: 'Cross the wooden bridge to reach the southern fields.' },
			{ id: 'sg_lkd_forge', x: 1465, y: 1495, en: 'Blacksmith', ipa: '/ˈblæksmɪθ/', vi: 'Lò Rèn', sentence: 'Visit the blacksmith to forge stronger blades.' },
		],
		interiorDoors: [
			{ id: 'door_lkd_inn', roomId: 'lkd_inn_interior', label: '🚪 Vào Khách Điếm', x: 1345, y: 1145 },
			{ id: 'door_lkd_forge', roomId: 'lkd_forge_interior', label: '🚪 Vào Lò Rèn', x: 1830, y: 1145 },
		],
		fishingSpots: [
			{ id: 'fish_lkd_river', label: '🎣 Bến Câu Sông Làng', x: 1345, y: 1845 },
		],
		puzzleNodes: [
			{ id: 'puz_lkd_1', word: 'SEED', vi: 'Hạt giống', x: 750, y: 465 },
			{ id: 'puz_lkd_2', word: 'SPROUT', vi: 'Nảy mầm', x: 965, y: 515 },
			{ id: 'puz_lkd_3', word: 'TREE', vi: 'Cây lớn', x: 1120, y: 465 },
		],
	},
	son_mon: {
		signposts: [
			{ id: 'sg_sm_gate', x: 675, y: 1560, en: 'Sect Gate', ipa: '/sekt ɡeɪt/', vi: 'Sơn Môn', sentence: 'Disciples gather before the grand sect gate.' },
			{ id: 'sg_sm_dojo', x: 1860, y: 1315, en: 'Courtyard', ipa: '/ˈkɔːrtjɑːrd/', vi: 'Sân Võ', sentence: 'Train inside the courtyard every morning.' },
			{ id: 'sg_sm_peak', x: 2820, y: 1495, en: 'Mountain', ipa: '/ˈmaʊntən/', vi: 'Ngọn Núi', sentence: 'The mountain path leads to the Stone Golem.' },
		],
		interiorDoors: [
			{ id: 'door_sm_forge', roomId: 'lkd_forge_interior', label: '🚪 Vào Lò Rèn Sơn Môn', x: 1425, y: 1135 },
		],
		fishingSpots: [],
		puzzleNodes: [
			{ id: 'puz_sm_1', word: 'BEGIN', vi: 'Bắt đầu', x: 325, y: 650 },
			{ id: 'puz_sm_2', word: 'END', vi: 'Kết thúc', x: 525, y: 650 },
			{ id: 'puz_sm_3', word: 'SOFT', vi: 'Mềm mại', x: 425, y: 510 },
			{ id: 'puz_sm_4', word: 'SLOW', vi: 'Chậm rãi', x: 645, y: 530 },
		],
	},
	truc_lam: {
		signposts: [
			{ id: 'sg_tl_forest', x: 1030, y: 1275, en: 'Bamboo Grove', ipa: '/ˌbæmˈbuː ɡroʊv/', vi: 'Rừng Trúc', sentence: 'Mist floats quietly through the bamboo grove.' },
			{ id: 'sg_tl_cave', x: 1825, y: 760, en: 'Hidden Cave', ipa: '/ˈhɪdən keɪv/', vi: 'Hang Ẩn', sentence: 'Ancient runes guard the hidden cave.' },
			{ id: 'sg_tl_stream', x: 1920, y: 1620, en: 'Clear Stream', ipa: '/klɪr striːm/', vi: 'Suối Trong', sentence: 'Drink fresh water from the clear stream.' },
		],
		interiorDoors: [
			{ id: 'door_tl_cave', roomId: 'tl_cave_interior', label: '🚪 Vào Động Phủ Vô Danh', x: 1925, y: 710 },
		],
		fishingSpots: [
			{ id: 'fish_tl_stream', label: '🎣 Bến Câu Suối Trúc', x: 1925, y: 1885 },
		],
		puzzleNodes: [
			{ id: 'puz_tl_1', word: 'WIND', vi: 'Gió', x: 1715, y: 1265 },
			{ id: 'puz_tl_2', word: 'WOOD', vi: 'Gỗ / Mộc', x: 1920, y: 1320 },
			{ id: 'puz_tl_3', word: 'SPIRIT', vi: 'Linh hồn', x: 2125, y: 1265 },
		],
	},
	tang_kinh_cac: {
		signposts: [
			{ id: 'sg_tk_lib', x: 1760, y: 1020, en: 'Library', ipa: '/ˈlaɪbreri/', vi: 'Tàng Kinh Các', sentence: 'Thousands of scrolls rest inside the library.' },
			{ id: 'sg_tk_lake', x: 1910, y: 1485, en: 'Moon Lake', ipa: '/muːn leɪk/', vi: 'Hồ Nguyệt', sentence: 'Lanterns glow gently across Moon Lake.' },
			{ id: 'sg_tk_scroll', x: 645, y: 1115, en: 'Manuscript', ipa: '/ˈmænjuskrɪpt/', vi: 'Bản Thảo Cổ', sentence: 'Study every manuscript with care.' },
		],
		interiorDoors: [
			{ id: 'door_tk_vault', roomId: 'tk_vault_interior', label: '🚪 Vào Mật Thất Cổ Thư', x: 1920, y: 635 },
		],
		fishingSpots: [
			{ id: 'fish_tk_lake', label: '🎣 Bến Câu Hồ Nguyệt', x: 1905, y: 1790 },
		],
		puzzleNodes: [
			{ id: 'puz_tk_1', word: 'MOON', vi: 'Trăng', x: 435, y: 1715 },
			{ id: 'puz_tk_2', word: 'TIDE', vi: 'Thủy triều', x: 565, y: 1875 },
			{ id: 'puz_tk_3', word: 'MIRROR', vi: 'Gương nước', x: 645, y: 2015 },
		],
	},
	tuyet_son: {
		signposts: [
			{ id: 'sg_ts_snow', x: 1815, y: 1120, en: 'Blizzard', ipa: '/ˈblɪzərd/', vi: 'Bão Tuyết', sentence: 'Keep the campfire lit during a blizzard.' },
			{ id: 'sg_ts_crystal', x: 1955, y: 800, en: 'Crystal', ipa: '/ˈkrɪstəl/', vi: 'Pha Lê', sentence: 'Ice crystals shine beneath the pale sun.' },
			{ id: 'sg_ts_peak', x: 2195, y: 1580, en: 'Glacier', ipa: '/ˈɡleɪʃər/', vi: 'Sông Băng', sentence: 'Carefully cross the frozen glacier bridge.' },
		],
		interiorDoors: [
			{ id: 'door_ts_spring', roomId: 'ts_hotspring_interior', label: '🚪 Vào Suối Nước Nóng', x: 1525, y: 1055 },
		],
		fishingSpots: [
			{ id: 'fish_ts_ice', label: '🎣 Câu Cá Hố Băng', x: 2215, y: 1865 },
		],
		puzzleNodes: [
			{ id: 'puz_ts_1', word: 'FIRE', vi: 'Lửa', x: 1705, y: 495 },
			{ id: 'puz_ts_2', word: 'ICE', vi: 'Băng', x: 1920, y: 455 },
			{ id: 'puz_ts_3', word: 'WIND', vi: 'Gió', x: 2150, y: 495 },
			{ id: 'puz_ts_4', word: 'CLOUD', vi: 'Mây', x: 1920, y: 585 },
		],
	},
	ma_vuc: {
		signposts: [
			{ id: 'sg_mv_lava', x: 1210, y: 1510, en: 'Lava', ipa: '/ˈlɑːvə/', vi: 'Dung Nham', sentence: 'Glowing lava flows beneath the stone bridge.' },
			{ id: 'sg_mv_shield', x: 865, y: 1065, en: 'Barrier', ipa: '/ˈbæriər/', vi: 'Kết Giới', sentence: 'The blue barrier protects the camp.' },
			{ id: 'sg_mv_ember', x: 2495, y: 1475, en: 'Ember', ipa: '/ˈembər/', vi: 'Tàn Lửa', sentence: 'Hot embers drift upward into the dark sky.' },
		],
		interiorDoors: [],
		fishingSpots: [],
		puzzleNodes: [
			{ id: 'puz_mv_1', word: 'LIGHT', vi: 'Ánh sáng', x: 1620, y: 590 },
			{ id: 'puz_mv_2', word: 'SHADOW', vi: 'Bóng tối', x: 1840, y: 540 },
			{ id: 'puz_mv_3', word: 'ASH', vi: 'Tro tàn', x: 2040, y: 590 },
			{ id: 'puz_mv_4', word: 'STONE', vi: 'Đá', x: 1840, y: 655 },
		],
	},
	thien_gioi: {
		signposts: [
			{ id: 'sg_tg_heaven', x: 1460, y: 1120, en: 'Celestial', ipa: '/səˈlestʃəl/', vi: 'Thiên Giới', sentence: 'Golden cranes fly above the celestial plaza.' },
			{ id: 'sg_tg_harmony', x: 1920, y: 1510, en: 'Jade Bridge', ipa: '/dʒeɪd brɪdʒ/', vi: 'Cầu Bạch Ngọc', sentence: 'Walk across the jade bridge toward destiny.' },
			{ id: 'sg_tg_ascend', x: 2295, y: 1120, en: 'Ascension', ipa: '/əˈsenʃən/', vi: 'Phi Thăng', sentence: 'Mastery of words unlocks true ascension.' },
		],
		interiorDoors: [
			{ id: 'door_tg_vault', roomId: 'tk_vault_interior', label: '🚪 Vào Thiên Thư Mật Thất', x: 1920, y: 695 },
		],
		fishingSpots: [
			{ id: 'fish_tg_cloud', label: '🎣 Câu Cá Ao Ngọc', x: 1760, y: 1765 },
		],
		puzzleNodes: [
			{ id: 'puz_tg_1', word: 'EARTH', vi: 'Đất', x: 1440, y: 1320 },
			{ id: 'puz_tg_2', word: 'HEAVEN', vi: 'Trời', x: 1680, y: 1350 },
			{ id: 'puz_tg_3', word: 'GOLD', vi: 'Vàng', x: 2140, y: 1350 },
			{ id: 'puz_tg_4', word: 'STAR', vi: 'Ngôi sao', x: 2380, y: 1320 },
		],
	},
}

export function buildZoneLayout(zoneKey) {
	const bp = ZONE_BLUEPRINTS[zoneKey]
	if (!bp) return null
	const living = ZONE_LIVING_FEATURES[zoneKey] || {}
	return {
		...bp,
		plazas: bp.plazas.map((p) => ({ ...p })),
		roads: bp.roads.map((r) => ({ ...r })),
		waterRects: bp.waterRects.map((w) => ({ ...w })),
		bridgeRects: bp.bridgeRects.map((b) => ({ ...b })),
		cliffRects: bp.cliffRects.map((c) => ({ ...c })),
		solidRects: (bp.solidRects || []).map((r) => ({ ...r })),
		foregroundStrips: (bp.foregroundStrips || []).map((f) => ({ ...f })),
		skillShrines: bp.skillShrines.map((s) => ({ ...s })),
		blocks: bp.blocks.map((b) => ({ ...b })),
		portals: bp.portals.map((p) => ({ ...p })),
		signposts: (living.signposts || []).map((s) => ({ ...s })),
		interiorDoors: (living.interiorDoors || []).map((d) => ({ ...d })),
		fishingSpots: (living.fishingSpots || []).map((f) => ({ ...f })),
		puzzleNodes: (living.puzzleNodes || []).map((p) => ({ ...p })),
	}
}
