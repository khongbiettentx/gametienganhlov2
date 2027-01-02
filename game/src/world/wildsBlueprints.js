// Kiến trúc 7 Vùng Hoang Dã Mở Rộng 5120x3072 (Chunk 512x512 RenderTexture qua TileWorldRenderer)
// Thuần JS — không import Phaser để kiểm thử trực tiếp bằng node --test.

export const WILDS_W = 5120
export const WILDS_H = 3072

const HUB_ZONE_LABELS = {
	lang_khoi_dau: 'Làng Khởi Đầu',
	son_mon: 'Sơn Môn',
	truc_lam: 'Trúc Lâm',
	tang_kinh_cac: 'Tàng Kinh Các',
	tuyet_son: 'Tuyết Sơn',
	ma_vuc: 'Ma Vực',
	thien_gioi: 'Thiên Giới',
}

const foot = (hw = 32, hh = 18, offsetY = -10) => ({ hw, hh, offsetY })
const canopy = (w = 165, h = 165, offsetY = -48, minAlpha = 0.56) => ({ w, h, offsetY, minAlpha })

function mkTree(id, tex, x, y, scale = 1.35) {
	return {
		id,
		kind: 'scenery',
		tex,
		x,
		y,
		scale,
		footprint: foot(26, 15, -8),
		canopy: canopy(165, 165, -48, 0.55),
		shadow: { w: 112, h: 28 },
	}
}

function mkProp(id, tex, x, y, scale = 1.24) {
	return {
		id,
		kind: 'scenery',
		tex,
		x,
		y,
		scale,
		footprint: foot(20, 13, -6),
		canopy: canopy(88, 96, -28, 0.62),
		shadow: { w: 66, h: 20 },
	}
}

function buildWildsTemplate({
	wildsKey,
	hubZoneKey,
	hubSceneKey,
	hubReturnPos,
	secondaryHub = null,
	title,
	subtitle,
	biome,
	cefr,
	envMechanic = null,
	treeTextures = ['peach_tree', 'bamboo_dense'],
	propTex = 'stone_lantern',
	altarTex = 'tl_sec_rune_altar',
	resourceMat = 'quang_linh_thach',
	herbMat = 'go_tung',
	mobKeys = ['bandit', 'wild_boar'],
	subBoss,
	secretRealmPortal = null,
	steleWord,
	zonesLabel,
}) {
	// Lưới đường thông suốt 5120x3072: trục Tây-Đông + 3 trục Bắc-Nam + vòng bờ Nam + đấu trường Tiểu Boss phía Đông
	const plazas = [
		{ x: 260, y: 1240, w: 620, h: 480, style: 'stone' },    // Cổng vào từ Làng/Thành (Tây)
		{ x: 1420, y: 420, w: 720, h: 440, style: 'dirt' },     // Phân khu Bắc Tây (Bãi Linh Thảo / Hang Quái)
		{ x: 2740, y: 440, w: 780, h: 460, style: 'academy' },  // Tế Đàn Cổ Ngữ (Bắc Đông)
		{ x: 1960, y: 1320, w: 880, h: 460, style: 'dirt' },    // Doanh trại / Bãi quái Trung Tâm
		{ x: 3980, y: 1120, w: 860, h: 680, style: 'arena' },   // Đấu trường Tiểu Boss (Đông)
		{ x: 1240, y: 2360, w: 940, h: 420, style: 'dirt' },    // Bãi khoáng & Rương Hiếm bờ Nam Tây
		{ x: 3180, y: 2360, w: 920, h: 420, style: 'stone' },   // Di tích cổ bờ Nam Đông / Cổng Bí Cảnh
	]

	const roads = [
		{ x: 380, y: 1410, w: 4380, h: 190, style: 'dirt' },    // Trục Tây → Đông chính
		{ x: 1680, y: 540, w: 190, h: 1020, style: 'dirt' },    // Nhánh lên Phân khu Bắc Tây
		{ x: 3040, y: 560, w: 190, h: 1000, style: 'stone' },   // Nhánh lên Tế Đàn Cổ Ngữ
		{ x: 1680, y: 580, w: 1520, h: 160, style: 'dirt' },    // Đường ngang Bắc
		{ x: 1640, y: 1480, w: 200, h: 1060, style: 'dirt' },   // Trục Nam Tây (qua cầu Tây)
		{ x: 3520, y: 1480, w: 200, h: 1060, style: 'stone' },  // Trục Nam Đông (qua cầu Đông)
		{ x: 1320, y: 2490, w: 2740, h: 180, style: 'dirt' },   // Đường ngang bờ Nam
	]

	// Sông/dung nham cắt ngang Nam ở y=1940..2160, có 2 cầu gỗ/ngọc rộng thông suốt
	const waterRects = [
		{ x: 0, y: 1950, w: 5120, h: 210 },
	]
	const bridgeRects = [
		{ x: 1600, y: 1915, w: 280, h: 280, tex: biome === 'moon_lake' || biome === 'snow' ? 'lm_bridge_jade' : 'wooden_bridge' },
		{ x: 3480, y: 1915, w: 280, h: 280, tex: biome === 'moon_lake' || biome === 'snow' ? 'lm_bridge_jade' : 'wooden_bridge' },
	]

	// Vách núi bo góc ngoài tạo khung tự nhiên, không chắn đường
	const cliffRects = [
		{ x: 0, y: 0, w: 960, h: 320 },
		{ x: 4180, y: 0, w: 940, h: 360 },
		{ x: 0, y: 2780, w: 860, h: 292 },
		{ x: 4320, y: 2740, w: 800, h: 332 },
	]

	const treeCoords = [
		[1120, 460], [1160, 980], [2380, 430], [2440, 1020], [3720, 480], [3780, 980],
		[980, 1760], [2280, 1780], [2980, 1780], [4280, 1820],
		[1040, 2320], [2540, 2320], [4240, 2340], [2680, 2820],
	]
	const blocks = [
		...treeCoords.map(([x, y], i) => mkTree(`${wildsKey}_t_${i}`, treeTextures[i % treeTextures.length], x, y, 1.32 + (i % 3) * 0.08)),
		mkProp(`${wildsKey}_p_0`, propTex, 860, 1340, 1.24),
		mkProp(`${wildsKey}_p_1`, propTex, 2940, 740, 1.24),
		mkProp(`${wildsKey}_p_2`, propTex, 3300, 740, 1.24),
		mkProp(`${wildsKey}_p_3`, altarTex, 3130, 560, 1.34),
		mkProp(`${wildsKey}_p_4`, propTex, 3960, 1320, 1.24),
		mkProp(`${wildsKey}_p_5`, propTex, 3960, 1660, 1.24),
	]

	const portals = [
		{
			id: `${wildsKey}_to_hub`,
			x: 420,
			y: 1490,
			radius: 100,
			color: 0x38bdf8,
			label: `↩ Về ${HUB_ZONE_LABELS[hubZoneKey] || hubZoneKey.replace(/_/g, ' ')}`,
			targetScene: hubSceneKey,
			targetSpawn: hubReturnPos,
		},
	]
	if (secondaryHub) {
		portals.push({
			id: `${wildsKey}_to_hub2`,
			x: 4680,
			y: 1490,
			radius: 100,
			color: 0x4ade80,
			label: secondaryHub.label,
			targetScene: secondaryHub.sceneKey,
			targetSpawn: secondaryHub.spawn,
		})
	}
	if (secretRealmPortal) {
		portals.push({
			id: `${wildsKey}_to_secret`,
			x: 3640,
			y: 2560,
			radius: 104,
			color: 0xc084fc,
			label: secretRealmPortal.label,
			secretRealmId: secretRealmPortal.realmId,
			entryRoomId: secretRealmPortal.entryRoomId,
			requiredKey: secretRealmPortal.requiredKey,
		})
	}

	const resourceNodes = [
		{ id: `${wildsKey}_herb_1`, kind: 'herb', tex: 'spirit_herb', label: 'Linh Thảo Hoang Dã', x: 1580, y: 660, respawnSec: 120, reward: { coins: 18, xp: 24, items: [{ id: herbMat, qty: 2 }] } },
		{ id: `${wildsKey}_herb_2`, kind: 'herb', tex: 'spirit_herb', label: 'Dược Thảo Cổ', x: 1940, y: 620, respawnSec: 120, reward: { coins: 20, xp: 26, items: [{ id: herbMat, qty: 2 }] } },
		{ id: `${wildsKey}_ore_1`, kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Linh Khoáng Nam', x: 1460, y: 2560, respawnSec: 140, reward: { coins: 24, xp: 28, items: [{ id: resourceMat, qty: 2 }] } },
		{ id: `${wildsKey}_ore_2`, kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Tinh Thạch Hiếm', x: 2040, y: 2590, respawnSec: 140, reward: { coins: 28, xp: 32, items: [{ id: resourceMat, qty: 3 }] } },
	]

	const rareChests = [
		{ id: `${wildsKey}_chest_1`, kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Hiếm Hoang Dã', x: 1750, y: 2460, respawnSec: 360, reward: { coins: 95, xp: 65, items: [{ id: resourceMat, qty: 3 }, { id: 'tu_linh_dan', qty: 1 }] } },
		{ id: `${wildsKey}_chest_2`, kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Cổ Đấu Trường', x: 4540, y: 1260, respawnSec: 420, reward: { coins: 135, xp: 90, items: [{ id: resourceMat, qty: 4 }, { id: 'dan_hoi_xuan', qty: 2 }] } },
	]

	const runeAltar = {
		id: `${wildsKey}_altar`,
		kind: 'stele',
		tex: altarTex,
		label: 'Tế Đàn Cổ Ngữ Hoang Dã',
		x: 3130,
		y: 720,
		steleWord,
		reward: { coins: 40, xp: 55 },
	}

	const patrols = [
		{ id: `${wildsKey}_mob_1`, mobKey: mobKeys[0], x: 1620, y: 740, dx: 44 },
		{ id: `${wildsKey}_mob_2`, mobKey: mobKeys[1] || mobKeys[0], x: 2180, y: 1520, dx: -44 },
		{ id: `${wildsKey}_mob_3`, mobKey: mobKeys[0], x: 2640, y: 1560, dx: 42 },
		{ id: `${wildsKey}_mob_4`, mobKey: mobKeys[1] || mobKeys[0], x: 1860, y: 2560, dx: 46 },
		{ id: `${wildsKey}_mob_5`, mobKey: mobKeys[0], x: 3320, y: 2540, dx: -42 },
	]

	const waypoints = [
		{ name: zonesLabel[0] || 'Cổng Vào Hoang Dã', safe: true, x: 560, y: 1490, desc: 'Điểm xuất phát an toàn nối thẳng về thành chính.' },
		{ name: zonesLabel[1] || 'Bãi Linh Thảo & Hang Quái', safe: false, x: 1760, y: 660, desc: 'Thu hoạch thảo dược & luyện cấp nhanh.' },
		{ name: zonesLabel[2] || 'Tế Đàn Cổ Ngữ', safe: true, x: 3130, y: 740, desc: 'Đọc bia cổ ngữ tích điểm từ vựng & linh thạch.' },
		{ name: zonesLabel[3] || 'Đấu Trường Tiểu Boss', safe: false, x: 4320, y: 1480, desc: `Đối đầu ${subBoss.name} để đoạt chìa khóa & nguyên liệu đột phá.` },
		{ name: zonesLabel[4] || 'Bãi Khoáng & Di Tích Nam', safe: false, x: 3560, y: 2540, desc: 'Mỏ khoáng hiếm hồi lại định kỳ và lối vào Bí Cảnh Ẩn.' },
	]

	return {
		wildsKey,
		zoneKey: wildsKey,
		hubZoneKey,
		hubSceneKey,
		title,
		subtitle,
		biome,
		cefr,
		envMechanic,
		renderMode: 'tile_chunks',
		worldW: WILDS_W,
		worldH: WILDS_H,
		spawn: { x: 580, y: 1490 },
		plazas,
		roads,
		waterRects,
		bridgeRects,
		cliffRects,
		solidRects: [],
		skillShrines: [],
		blocks,
		portals,
		resourceNodes,
		rareChests,
		runeAltar,
		patrols,
		subBoss: { ...subBoss, x: 4340, y: 1460 },
		waypoints,
		glows: [
			{ x: 420, y: 1490, r: 100, color: 0x38bdf8, alpha: 0.28 },
			{ x: 3130, y: 660, r: 120, color: 0xfef08a, alpha: 0.26 },
			{ x: 4340, y: 1460, r: 140, color: 0xf97316, alpha: 0.25 },
			...(secretRealmPortal ? [{ x: 3640, y: 2560, r: 130, color: 0xc084fc, alpha: 0.32 }] : []),
		],
	}
}

export const WILDS_BLUEPRINTS = {
	// Bản mẫu Đợt 2: Hậu Sơn Khởi Đầu – Trúc Lâm Ngoại Vi (nối Làng Khởi Đầu & Trúc Lâm)
	wilds_lang_khoi_dau: buildWildsTemplate({
		wildsKey: 'wilds_lang_khoi_dau',
		hubZoneKey: 'lang_khoi_dau',
		hubSceneKey: 'LangKhoiDauScene',
		hubReturnPos: { x: 3320, y: 1180 },
		secondaryHub: { label: '🎋 Lối tắt → Trúc Lâm', sceneKey: 'TrucLamScene', spawn: { x: 480, y: 1200 } },
		title: '🌲 Hậu Sơn Khởi Đầu – Trúc Lâm Ngoại Vi',
		subtitle: 'Bãi linh thảo · Hang sói · Doanh trại sơn tặc · Tế đàn cổ ngữ · Tiểu Boss giữ Chìa Khóa Bí Cảnh',
		biome: 'village',
		cefr: 'A1–A2',
		envMechanic: { id: 'breeze', label: '🍃 Gió Hậu Sơn', desc: 'Linh thảo mọc dồi dào, hồi phục nhanh.' },
		treeTextures: ['peach_tree', 'bamboo_dense'],
		propTex: 'stone_lantern',
		altarTex: 'tl_sec_rune_altar',
		resourceMat: 'quang_linh_thach',
		herbMat: 'go_tung',
		mobKeys: ['wild_boar', 'bandit'],
		subBoss: {
			id: 'wb_hau_son_tuong',
			mobKey: 'boss_bandit_lord',
			name: 'Tiểu Boss: Sơn Tặc Phó Tướng',
			rewardKey: 'key_mo_co_thanh_truc',
			zoneKey: 'lang_khoi_dau',
		},
		steleWord: { en: 'frontier', vi: 'vùng biên ải / hoang dã', quote: '“Every master once crossed the quiet frontier.”' },
		zonesLabel: ['Cổng Hậu Sơn', 'Bãi Linh Thảo & Hang Sói', 'Tế Đàn Cổ Ngữ', 'Đấu Trường Phó Tướng', 'Mỏ Khoáng Bờ Nam'],
	}),

	wilds_son_mon: buildWildsTemplate({
		wildsKey: 'wilds_son_mon',
		hubZoneKey: 'son_mon',
		hubSceneKey: 'SonMonPreviewScene',
		hubReturnPos: { x: 3120, y: 1540 },
		title: '⛰ Ngoại Sơn Đá Cổ (Sơn Môn)',
		subtitle: 'Bãi sói núi · Hang hầu yêu · Mỏ đá mài linh khí · Tiểu Boss Hộ Sơn',
		biome: 'sect',
		cefr: 'A2',
		envMechanic: { id: 'mountain_wind', label: '💨 Phong Cương Ngoại Sơn', desc: 'Khí núi trong lành giúp tăng tốc độ thu thập.' },
		treeTextures: ['peach_tree', 'pine_snow'],
		propTex: 'stone_lantern',
		altarTex: 'tl_sec_waterfall_stele',
		resourceMat: 'quang_linh_thach',
		herbMat: 'dao_hoa_lo',
		mobKeys: ['grey_wolf', 'monkey'],
		subBoss: {
			id: 'wb_son_mon_golem',
			mobKey: 'boss_stone_golem',
			name: 'Tiểu Boss: Thạch Vệ Cổ Môn',
			rewardKey: 'key_mo_co_thanh_truc',
			zoneKey: 'son_mon',
		},
		steleWord: { en: 'summit', vi: 'đỉnh núi cao', quote: '“Patience carries your footsteps to the summit.”' },
		zonesLabel: ['Cổng Ngoại Sơn', 'Hang Sói Đá', 'Tế Đàn Sơn Môn', 'Đài Thạch Vệ', 'Mỏ Đá Mài Nam'],
	}),

	wilds_truc_lam: buildWildsTemplate({
		wildsKey: 'wilds_truc_lam',
		hubZoneKey: 'truc_lam',
		hubSceneKey: 'TrucLamScene',
		hubReturnPos: { x: 2560, y: 1260 },
		title: '🎋 Thâm Lâm Thanh Trúc',
		subtitle: 'Rừng trúc sâu · Ổ nhện độc · Cổng Mộ Cổ Thanh Trúc · Tiểu Boss Bạch Hổ Ảnh',
		biome: 'bamboo',
		cefr: 'B1',
		envMechanic: { id: 'bamboo_mist', label: '🌫 Sương Rừng Trúc', desc: 'Sương dày giấu nhiều rương hiếm & linh trúc.' },
		treeTextures: ['bamboo_dense', 'tl_sec_glow_bamboo'],
		propTex: 'stone_lantern',
		altarTex: 'tl_sec_rune_altar',
		resourceMat: 'nl_truc_linh',
		herbMat: 'go_linh',
		mobKeys: ['bamboo_snake', 'giant_spider'],
		subBoss: {
			id: 'wb_truc_lam_tiger',
			mobKey: 'boss_white_tiger',
			name: 'Tiểu Boss: Ảnh Hổ Thanh Trúc',
			rewardKey: 'key_thuy_cung_ho_nguyet',
			zoneKey: 'truc_lam',
		},
		secretRealmPortal: {
			realmId: 'mo_co_thanh_truc',
			entryRoomId: 'sr_mo_co_thanh_truc_1',
			requiredKey: 'key_mo_co_thanh_truc',
			label: '🏛 Bí Cảnh Ẩn: Mộ Cổ Thanh Trúc',
		},
		steleWord: { en: 'serene', vi: 'tĩnh lặng, thanh bình', quote: '“A serene mind sees through the deepest bamboo mist.”' },
		zonesLabel: ['Bìa Thâm Lâm', 'Ổ Nhện Thanh Trúc', 'Tế Đàn Trúc Linh', 'Đấu Trường Ảnh Hổ', 'Cổng Mộ Cổ Thanh Trúc'],
	}),

	wilds_tang_kinh_cac: buildWildsTemplate({
		wildsKey: 'wilds_tang_kinh_cac',
		hubZoneKey: 'tang_kinh_cac',
		hubSceneKey: 'TangKinhCacScene',
		hubReturnPos: { x: 2940, y: 1240 },
		title: '🌙 Đầm Sen Ngoại Hồ Nguyệt',
		subtitle: 'Đầm sen sương trăng · Cầu bạch ngọc · Cổng Thủy Cung Hồ Nguyệt · Tiểu Boss Nguyệt Hồn',
		biome: 'moon_lake',
		cefr: 'B1+',
		envMechanic: { id: 'moon_tide', label: '🌊 Triều Trăng Hồ Nguyệt', desc: 'Linh khí mặt hồ ban đêm tỏa sáng rực rỡ.' },
		treeTextures: ['lotus_pad', 'bookshelf_ancient'],
		propTex: 'lantern_wood',
		altarTex: 'tl_sec_rune_altar',
		resourceMat: 'thuy_tinh',
		herbMat: 'ngoc_nguyet',
		mobKeys: ['lake_crab', 'water_wraith'],
		subBoss: {
			id: 'wb_ho_nguyet_dragon',
			mobKey: 'boss_moon_dragon',
			name: 'Tiểu Boss: Nguyệt Giao Ảnh',
			rewardKey: 'key_huyen_canh_ma_hoa',
			zoneKey: 'tang_kinh_cac',
		},
		secretRealmPortal: {
			realmId: 'thuy_cung_ho_nguyet',
			entryRoomId: 'sr_thuy_cung_ho_nguyet_1',
			requiredKey: 'key_thuy_cung_ho_nguyet',
			label: '🏛 Bí Cảnh Ẩn: Thủy Cung Hồ Nguyệt',
		},
		steleWord: { en: 'luminous', vi: 'phát sáng dịu nhẹ', quote: '“Luminous tides guard the sunken moon palace.”' },
		zonesLabel: ['Bến Đầm Sen', 'Bãi Thủy Hồn', 'Tế Đàn Trăng Non', 'Đài Nguyệt Giao Ảnh', 'Cổng Thủy Cung Hồ Nguyệt'],
	}),

	wilds_tuyet_son: buildWildsTemplate({
		wildsKey: 'wilds_tuyet_son',
		hubZoneKey: 'tuyet_son',
		hubSceneKey: 'TuyetSonScene',
		hubReturnPos: { x: 2560, y: 1260 },
		title: '❄️ Băng Nguyên Tuyết Sơn',
		subtitle: 'Sương lạnh Tuyết Sơn · Mỏ băng tinh · Hang sói tuyết · Tiểu Boss Băng Quái',
		biome: 'snow',
		cefr: 'B2',
		envMechanic: { id: 'cold', label: '❄️ Sương Lạnh Tuyết Sơn', desc: 'Gió lạnh làm chậm nhẹ bước đi bộ (-12%), Ngự Kiếm hoặc cưỡi thú miễn nhiễm!' },
		treeTextures: ['pine_snow', 'ice_crystal'],
		propTex: 'snow_lantern',
		altarTex: 'frost_altar',
		resourceMat: 'nl_bang_tinh',
		herbMat: 'nl_bang_tinh',
		mobKeys: ['snow_wolf', 'ice_golem'],
		subBoss: {
			id: 'wb_tuyet_son_yeti',
			mobKey: 'boss_ice_yeti',
			name: 'Tiểu Boss: Hàn Băng Quái Tướng',
			rewardKey: 'key_huyen_canh_ma_hoa',
			zoneKey: 'tuyet_son',
		},
		steleWord: { en: 'glacier', vi: 'sông băng cổ đại', quote: '“Even a silent glacier carves valleys over time.”' },
		zonesLabel: ['Trại Băng Nguyên', 'Hang Sói Tuyết', 'Tế Đàn Hàn Băng', 'Đấu Trường Băng Tướng', 'Mỏ Băng Tinh Nam'],
	}),

	wilds_ma_vuc: buildWildsTemplate({
		wildsKey: 'wilds_ma_vuc',
		hubZoneKey: 'ma_vuc',
		hubSceneKey: 'MaVucScene',
		hubReturnPos: { x: 1840, y: 1120 },
		title: '🔥 Dung Nham Ngoại Ma Vực',
		subtitle: 'Nhiệt & tàn lửa Ma Vực · Cốt kỵ binh · Cổng Huyễn Cảnh Ma Hỏa · Tiểu Boss Viêm Ma',
		biome: 'demon',
		cefr: 'B2+',
		envMechanic: { id: 'heat', label: '🔥 Nhiệt & Tàn Lửa Ma Vực', desc: 'Tàn lửa bốc mạnh dọc khe dung nham — thu thập Ma Hạch +20% thưởng!' },
		treeTextures: ['broken_pillar', 'demon_banner'],
		propTex: 'demon_brazier',
		altarTex: 'demon_brazier',
		resourceMat: 'nl_ma_hach',
		herbMat: 'nl_ma_hach',
		mobKeys: ['fire_imp', 'skeleton_knight'],
		subBoss: {
			id: 'wb_ma_vuc_lord',
			mobKey: 'boss_demon_lord',
			name: 'Tiểu Boss: Viêm Ma Tiên Phong',
			rewardKey: 'key_thien_mon_co_an',
			zoneKey: 'ma_vuc',
		},
		secretRealmPortal: {
			realmId: 'huyen_canh_ma_hoa',
			entryRoomId: 'sr_huyen_canh_ma_hoa_1',
			requiredKey: 'key_huyen_canh_ma_hoa',
			label: '🏛 Bí Cảnh Ẩn: Huyễn Cảnh Ma Hỏa',
		},
		steleWord: { en: 'crucible', vi: 'lò thử thách khắc nghiệt', quote: '“True steel is tempered inside the fiery crucible.”' },
		zonesLabel: ['Biên Giới Ma Vực', 'Hẻm Hỏa Quỷ', 'Tế Đàn Liệt Diễm', 'Đài Viêm Ma', 'Cổng Huyễn Cảnh Ma Hỏa'],
	}),

	wilds_thien_gioi: buildWildsTemplate({
		wildsKey: 'wilds_thien_gioi',
		hubZoneKey: 'thien_gioi',
		hubSceneKey: 'ThienGioiScene',
		hubReturnPos: { x: 1840, y: 1120 },
		title: '✨ Thác Linh Khí Thiên Giới',
		subtitle: 'Thác linh khí tăng tốc · Mỏ thiên tinh · Đấu trường Thiên Vệ Tướng',
		biome: 'celestial',
		cefr: 'C1',
		envMechanic: { id: 'spirit_surge', label: '✨ Thác Linh Khí Thiên Giới', desc: 'Linh khí thuần khiết tăng +12% tốc độ di chuyển & hào quang vàng.' },
		treeTextures: ['jade_pillar', 'cloud_cluster'],
		propTex: 'palace_lantern',
		altarTex: 'jade_pillar',
		resourceMat: 'nl_tien_lo',
		herbMat: 'nl_tien_lo',
		mobKeys: ['golden_guard', 'golden_guard'],
		subBoss: {
			id: 'wb_thien_gioi_guard',
			mobKey: 'boss_golden_dragon',
			name: 'Tiểu Boss: Kim Long Thủ Vệ',
			rewardKey: 'key_thien_mon_co_an',
			zoneKey: 'thien_gioi',
		},
		steleWord: { en: 'transcend', vi: 'siêu việt, vượt lên giới hạn', quote: '“Mastery of language allows the spirit to transcend realms.”' },
		zonesLabel: ['Cổng Thác Linh Khí', 'Vân Hải Thần Binh', 'Tế Đàn Thái Cổ', 'Đài Kim Long Thủ Vệ', 'Mỏ Thiên Tinh Nam'],
	}),
}

export function getWildsBlueprint(wildsKey) {
	return WILDS_BLUEPRINTS[wildsKey] || null
}

export function listWildsKeys() {
	return Object.keys(WILDS_BLUEPRINTS)
}

export function getWildsKeyForHub(hubZoneKey) {
	const found = Object.values(WILDS_BLUEPRINTS).find((w) => w.hubZoneKey === hubZoneKey)
	return found ? found.wildsKey : 'wilds_lang_khoi_dau'
}
