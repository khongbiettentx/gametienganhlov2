// Dữ liệu thuần Khối 2.5D nổi (Y-Sorting + Canopy Fade + Va chạm chân đế + Khối Tương Tác) cho cả 7 thế giới mở 4800x2880
// Không import Phaser để kiểm thử trực tiếp bằng node --test.

export const MAP_BLOCK_TEXTURES = {
	// Cảnh quan Sơn Môn / Làng Khởi Đầu
	son_mon_gate: 'assets/maps/areas/son_mon_gate.png',
	peach_tree: 'assets/maps/areas/peach_tree.png',
	stone_lantern: 'assets/maps/areas/stone_lantern.png',
	wooden_bridge: 'assets/maps/areas/wooden_bridge.png',
	vil_sm_teahouse: 'assets/maps/villages/vil_sm_teahouse.png',
	vil_sm_inn: 'assets/maps/villages/vil_sm_inn.png',
	// Trúc Lâm & Bí Cảnh
	bamboo_dense: 'assets/maps/areas/bamboo_dense.png',
	bamboo_pavilion: 'assets/maps/areas/bamboo_pavilion.png',
	tl_sec_spirit_tree: 'assets/maps/truclam_secret/tl_sec_spirit_tree.png',
	tl_sec_glow_bamboo: 'assets/maps/truclam_secret/tl_sec_glow_bamboo.png',
	tl_sec_waterfall_stele: 'assets/maps/truclam_secret/tl_sec_waterfall_stele.png',
	tl_sec_rune_altar: 'assets/maps/truclam_secret/tl_sec_rune_altar.png',
	tl_sec_ma_ngu_shard: 'assets/maps/truclam_secret/tl_sec_ma_ngu_shard.png',
	tl_sec_bridge_broken: 'assets/maps/truclam_secret/tl_sec_bridge_broken.png',
	tl_sec_bridge_fixed: 'assets/maps/truclam_secret/tl_sec_bridge_fixed.png',
	tl_sec_bush_secret: 'assets/maps/truclam_secret/tl_sec_bush_secret.png',
	tl_sec_cave_beast: 'assets/maps/truclam_secret/tl_sec_cave_beast.png',
	tl_sec_cave_nameless: 'assets/maps/truclam_secret/tl_sec_cave_nameless.png',
	tl_sec_pillar_off: 'assets/maps/truclam_secret/tl_sec_pillar_off.png',
	tl_sec_pillar_on: 'assets/maps/truclam_secret/tl_sec_pillar_on.png',
	vil_tl_stilt_house: 'assets/maps/villages/vil_tl_stilt_house.png',
	vil_tl_watermill: 'assets/maps/villages/vil_tl_watermill.png',
	// Tàng Kinh Các · Hồ Nguyệt
	bookshelf_ancient: 'assets/maps/areas/bookshelf_ancient.png',
	lantern_wood: 'assets/maps/areas/lantern_wood.png',
	lotus_pad: 'assets/maps/areas/lotus_pad.png',
	lm_bridge_jade: 'assets/maps/areas/lm_bridge_jade.png',
	vil_tk_reading_pav: 'assets/maps/villages/vil_tk_reading_pav.png',
	vil_tk_scroll_shop: 'assets/maps/villages/vil_tk_scroll_shop.png',
	hn_wooden_boat: 'assets/maps/video_ref/hn_wooden_boat.png',
	grand_tk_secret_vault: 'assets/maps/grand/grand_tk_secret_vault.png',
	// Tuyết Sơn
	pine_snow: 'assets/maps/areas/pine_snow.png',
	ice_crystal: 'assets/maps/areas/ice_crystal.png',
	snow_lantern: 'assets/maps/areas/snow_lantern.png',
	frost_altar: 'assets/maps/areas/frost_altar.png',
	ts_flora_crystals: 'assets/maps/areas/ts_flora_crystals.png',
	vil_ts_log_cabin: 'assets/maps/villages/vil_ts_log_cabin.png',
	vil_ts_hotspring_hut: 'assets/maps/villages/vil_ts_hotspring_hut.png',
	// Ma Vực
	broken_pillar: 'assets/maps/areas/broken_pillar.png',
	demon_brazier: 'assets/maps/areas/demon_brazier.png',
	demon_banner: 'assets/maps/areas/demon_banner.png',
	vil_mv_forge_stall: 'assets/maps/villages/vil_mv_forge_stall.png',
	vil_mv_basalt_house: 'assets/maps/villages/vil_mv_basalt_house.png',
	// Thiên Giới
	jade_pillar: 'assets/maps/areas/jade_pillar.png',
	palace_lantern: 'assets/maps/areas/palace_lantern.png',
	cloud_cluster: 'assets/maps/areas/cloud_cluster.png',
	vil_tg_crane_pav: 'assets/maps/villages/vil_tg_crane_pav.png',
	vil_tg_jade_tea: 'assets/maps/villages/vil_tg_jade_tea.png',
	// Khối Tương Tác dùng chung (khoáng / thảo / rương)
	spirit_herb: 'assets/maps/areas/spirit_herb.png',
	lm_crystal_boulder: 'assets/maps/areas/lm_crystal_boulder.png',
	ow_waypoint_pad: 'assets/maps/areas/ow_waypoint_pad.png',
}

// Hộp tán/mái tự mờ mượt khi nhân vật đi ra sau khối (player.y < block.y)
const treeCanopy = (w = 160, h = 170, offsetY = -48) => ({ w, h, offsetY, minAlpha: 0.55 })
const propFoot = (hw = 32, hh = 18, offsetY = -8) => ({ hw, hh, offsetY })

export const MAP_BLOCKS_BY_ZONE = {
	lang_khoi_dau: [
		{ id: 'lkd_blk_peach_w', kind: 'scenery', tex: 'peach_tree', x: 560, y: 1220, scale: 1.38, footprint: propFoot(28, 16), canopy: treeCanopy(170, 180, -52), shadow: { w: 120, h: 30 } },
		{ id: 'lkd_blk_lantern_1', kind: 'scenery', tex: 'stone_lantern', x: 1040, y: 1320, scale: 1.24, footprint: propFoot(20, 12), canopy: treeCanopy(80, 110, -30), shadow: { w: 62, h: 18 } },
		{ id: 'lkd_blk_lantern_2', kind: 'scenery', tex: 'stone_lantern', x: 1700, y: 1320, scale: 1.24, footprint: propFoot(20, 12), canopy: treeCanopy(80, 110, -30), shadow: { w: 62, h: 18 } },
		{ id: 'lkd_blk_bamboo_1', kind: 'scenery', tex: 'bamboo_dense', x: 2440, y: 1080, scale: 1.38, footprint: propFoot(32, 18), canopy: treeCanopy(170, 180, -54), shadow: { w: 124, h: 30 } },
		{ id: 'lkd_blk_bamboo_2', kind: 'scenery', tex: 'bamboo_dense', x: 2820, y: 1080, scale: 1.36, footprint: propFoot(32, 18), canopy: treeCanopy(170, 180, -54), shadow: { w: 120, h: 30 } },
		{
			id: 'lkd_chest_bandit', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Sơn Trại',
			x: 3045, y: 1110, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 60, xp: 40, items: [{ id: 'kiem_thiet', qty: 1 }, { id: 'dan_hoi_xuan', qty: 2 }] },
		},
		{
			id: 'lkd_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Linh Thảo Đầu Làng',
			x: 1120, y: 1960, scale: 1.32, shadow: { w: 64, h: 18 }, respawnSec: 180,
			reward: { coins: 12, xp: 15, items: [{ id: 'go_tung', qty: 2 }] },
		},
		{
			id: 'lkd_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Đá Rừng Trúc',
			x: 2940, y: 460, scale: 1.12, shadow: { w: 88, h: 24 }, respawnSec: 180,
			reward: { coins: 16, xp: 18, items: [{ id: 'quang_linh_thach', qty: 2 }] },
		},
		{
			id: 'lkd_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Cổ Ngữ Làng',
			x: 2560, y: 1055, scale: 1.15, paintedInArt: true, shadow: { w: 88, h: 24 },
			steleWord: { en: 'courage', vi: 'lòng dũng cảm', quote: '“Courage turns a village swordsman into a legend.”' },
			reward: { coins: 20, xp: 25 },
		},
	],

	son_mon: [
		{ id: 'sm_blk_peach_1', kind: 'scenery', tex: 'peach_tree', x: 740, y: 1200, scale: 1.38, footprint: propFoot(28, 16), canopy: treeCanopy(170, 180, -52), shadow: { w: 120, h: 30 } },
		{ id: 'sm_blk_peach_2', kind: 'scenery', tex: 'peach_tree', x: 2660, y: 1200, scale: 1.38, footprint: propFoot(28, 16), canopy: treeCanopy(170, 180, -52), shadow: { w: 120, h: 30 } },
		{ id: 'sm_blk_lantern_1', kind: 'scenery', tex: 'stone_lantern', x: 1640, y: 1580, scale: 1.26, footprint: propFoot(20, 12), canopy: treeCanopy(80, 110, -30), shadow: { w: 62, h: 18 } },
		{ id: 'sm_blk_teahouse', kind: 'scenery', tex: 'vil_sm_teahouse', x: 2880, y: 1580, scale: 1.38, footprint: propFoot(52, 22), canopy: treeCanopy(220, 190, -50), shadow: { w: 165, h: 34 } },
		{
			id: 'sm_chest_courtyard', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Nội Môn',
			x: 1855, y: 695, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 75, xp: 45, items: [{ id: 'ngoc_boi_bich', qty: 1 }, { id: 'tu_linh_dan', qty: 1 }] },
		},
		{
			id: 'sm_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Đào Hoa Thảo',
			x: 3150, y: 1735, scale: 1.24, shadow: { w: 64, h: 18 }, respawnSec: 180,
			reward: { coins: 14, xp: 16, items: [{ id: 'dao_hoa_lo', qty: 2 }] },
		},
		{
			id: 'sm_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Linh Thạch Chân Núi',
			x: 3040, y: 1095, scale: 1.02, shadow: { w: 78, h: 22 }, respawnSec: 180,
			reward: { coins: 18, xp: 20, items: [{ id: 'quang_linh_thach', qty: 2 }] },
		},
		{
			id: 'sm_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Khai Sơn',
			x: 415, y: 495, scale: 1.15, paintedInArt: true, shadow: { w: 88, h: 24 },
			steleWord: { en: 'discipline', vi: 'kỷ luật', quote: '“Discipline sharpens the blade better than fire.”' },
			reward: { coins: 22, xp: 28 },
		},
	],

	truc_lam: [
		{ id: 'tl_blk_bamboo_1', kind: 'scenery', tex: 'bamboo_dense', x: 1520, y: 1220, scale: 1.40, footprint: propFoot(32, 18), canopy: treeCanopy(170, 180, -54), shadow: { w: 124, h: 30 } },
		{ id: 'tl_blk_glow_b', kind: 'scenery', tex: 'tl_sec_glow_bamboo', x: 3120, y: 1580, scale: 1.38, footprint: propFoot(30, 16), canopy: treeCanopy(160, 170, -50), shadow: { w: 112, h: 28 } },
		{ id: 'tl_blk_lantern', kind: 'scenery', tex: 'stone_lantern', x: 1820, y: 1620, scale: 1.24, footprint: propFoot(20, 12), canopy: treeCanopy(80, 110, -30), shadow: { w: 62, h: 18 } },
		{ id: 'tl_blk_bush', kind: 'scenery', tex: 'tl_sec_bush_secret', x: 1460, y: 660, scale: 1.30, footprint: propFoot(28, 16), canopy: treeCanopy(140, 120, -36), shadow: { w: 100, h: 24 } },
		{
			id: 'tl_chest_grove', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Rừng Trúc',
			x: 2440, y: 1280, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 85, xp: 55, items: [{ id: 'ao_thanh_truc', qty: 1 }, { id: 'dan_hoi_xuan', qty: 2 }] },
		},
		{
			id: 'tl_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Trúc Linh Thảo',
			x: 1360, y: 1390, scale: 1.24, shadow: { w: 64, h: 18 }, respawnSec: 180,
			reward: { coins: 15, xp: 18, items: [{ id: 'nl_truc_linh', qty: 2 }] },
		},
		{
			id: 'tl_ore_1', kind: 'ore', tex: 'tl_sec_ma_ngu_shard', label: 'Mảnh Cổ Ngữ Trúc Lâm',
			x: 3110, y: 420, scale: 1.05, shadow: { w: 78, h: 22 }, respawnSec: 180,
			reward: { coins: 22, xp: 24, items: [{ id: 'tinh_the_co_ngu', qty: 1 }] },
		},
		{
			id: 'tl_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Thác Xanh',
			x: 2460, y: 695, scale: 1.15, paintedInArt: true, shadow: { w: 88, h: 24 },
			steleWord: { en: 'serenity', vi: 'sự tĩnh tại', quote: '“In serenity, the bamboo hears the coming storm.”' },
			reward: { coins: 24, xp: 30 },
		},
	],

	tang_kinh_cac: [
		{ id: 'tk_blk_shelf_1', kind: 'scenery', tex: 'bookshelf_ancient', x: 1680, y: 1180, scale: 1.30, footprint: propFoot(36, 16), canopy: treeCanopy(135, 160, -48), shadow: { w: 108, h: 24 } },
		{ id: 'tk_blk_lantern_1', kind: 'scenery', tex: 'lantern_wood', x: 2160, y: 1180, scale: 1.28, footprint: propFoot(20, 12), canopy: treeCanopy(80, 115, -32), shadow: { w: 62, h: 18 } },
		{ id: 'tk_blk_shelf_2', kind: 'scenery', tex: 'bookshelf_ancient', x: 2480, y: 1200, scale: 1.30, footprint: propFoot(36, 16), canopy: treeCanopy(135, 160, -48), shadow: { w: 108, h: 24 } },
		{ id: 'tk_blk_lantern_2', kind: 'scenery', tex: 'lantern_wood', x: 1460, y: 580, scale: 1.28, footprint: propFoot(20, 12), canopy: treeCanopy(80, 115, -32), shadow: { w: 62, h: 18 } },
		{
			id: 'tk_chest_moon', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Hồ Nguyệt',
			x: 365, y: 1085, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 100, xp: 65, items: [{ id: 'nhan_han_ngoc', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'tk_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Nguyệt Lộ Thảo',
			x: 685, y: 1690, scale: 1.22, shadow: { w: 64, h: 18 }, respawnSec: 180,
			reward: { coins: 20, xp: 22, items: [{ id: 'nguyet_lo_thao', qty: 2 }] },
		},
		{
			id: 'tk_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Thủy Tinh Trăng',
			x: 3565, y: 1240, scale: 0.96, shadow: { w: 72, h: 20 }, respawnSec: 180,
			reward: { coins: 24, xp: 25, items: [{ id: 'thuy_tinh', qty: 2 }] },
		},
		{
			id: 'tk_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Cổ Thư',
			x: 3265, y: 985, scale: 1.15, paintedInArt: true, shadow: { w: 88, h: 24 },
			steleWord: { en: 'wisdom', vi: 'trí tuệ', quote: '“Wisdom reflects quietly, like moonlight on a lake.”' },
			reward: { coins: 26, xp: 32 },
		},
	],

	tuyet_son: [
		{ id: 'ts_blk_pine_1', kind: 'scenery', tex: 'pine_snow', x: 1460, y: 1220, scale: 1.40, footprint: propFoot(30, 16), canopy: treeCanopy(170, 180, -52), shadow: { w: 120, h: 30 } },
		{ id: 'ts_blk_lantern', kind: 'scenery', tex: 'snow_lantern', x: 2460, y: 1580, scale: 1.26, footprint: propFoot(20, 12), canopy: treeCanopy(80, 110, -30), shadow: { w: 62, h: 18 } },
		{ id: 'ts_blk_pine_2', kind: 'scenery', tex: 'pine_snow', x: 3180, y: 1600, scale: 1.40, footprint: propFoot(30, 16), canopy: treeCanopy(170, 180, -52), shadow: { w: 120, h: 30 } },
		{ id: 'ts_blk_ice', kind: 'scenery', tex: 'ice_crystal', x: 1520, y: 600, scale: 1.30, footprint: propFoot(26, 14), canopy: treeCanopy(110, 130, -38), shadow: { w: 88, h: 24 } },
		{
			id: 'ts_chest_frost', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Băng Phách',
			x: 2785, y: 1295, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 120, xp: 75, items: [{ id: 'giay_dap_van', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'ts_ore_1', kind: 'ore', tex: 'ice_crystal', label: 'Tinh Thể Hàn Băng',
			x: 1640, y: 1545, scale: 1.10, shadow: { w: 72, h: 20 }, respawnSec: 180,
			reward: { coins: 24, xp: 26, items: [{ id: 'nl_bang_tinh', qty: 2 }] },
		},
		{
			id: 'ts_herb_1', kind: 'herb', tex: 'ts_flora_crystals', label: 'Tuyết Liên Băng',
			x: 1165, y: 1560, scale: 1.10, shadow: { w: 72, h: 20 }, respawnSec: 180,
			reward: { coins: 26, xp: 28, items: [{ id: 'nguyet_lo_thao', qty: 2 }] },
		},
		{
			id: 'ts_stele_1', kind: 'stele', tex: 'frost_altar', label: 'Đàn Băng Cổ Ngữ',
			x: 3325, y: 550, scale: 1.18, paintedInArt: true, shadow: { w: 96, h: 26 },
			steleWord: { en: 'endurance', vi: 'sự bền bỉ', quote: '“Endurance is frost that refuses to melt.”' },
			reward: { coins: 28, xp: 34 },
		},
	],

	ma_vuc: [
		{ id: 'mv_blk_pillar_1', kind: 'scenery', tex: 'broken_pillar', x: 1520, y: 1220, scale: 1.36, footprint: propFoot(28, 16), canopy: treeCanopy(115, 160, -48), shadow: { w: 96, h: 26 } },
		{ id: 'mv_blk_brazier', kind: 'scenery', tex: 'demon_brazier', x: 2460, y: 1580, scale: 1.28, footprint: propFoot(22, 12), canopy: treeCanopy(90, 120, -34), shadow: { w: 72, h: 20 } },
		{ id: 'mv_blk_banner', kind: 'scenery', tex: 'demon_banner', x: 3180, y: 1600, scale: 1.32, footprint: propFoot(20, 12), canopy: treeCanopy(84, 150, -42), shadow: { w: 62, h: 18 } },
		{ id: 'mv_blk_pillar_2', kind: 'scenery', tex: 'broken_pillar', x: 1480, y: 600, scale: 1.34, footprint: propFoot(28, 16), canopy: treeCanopy(115, 160, -48), shadow: { w: 96, h: 26 } },
		{
			id: 'mv_chest_demon', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Huyết Ma',
			x: 695, y: 1020, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 150, xp: 90, items: [{ id: 'ao_xich_lan', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'mv_ore_1', kind: 'ore', tex: 'tl_sec_ma_ngu_shard', label: 'Ma Thạch Liệt Diễm',
			x: 1595, y: 1475, scale: 1.05, shadow: { w: 74, h: 20 }, respawnSec: 180,
			reward: { coins: 28, xp: 30, items: [{ id: 'nl_ma_hach', qty: 2 }] },
		},
		{
			id: 'mv_ore_2', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Huyền Thiết Núi Lửa',
			x: 2225, y: 1475, scale: 1.02, shadow: { w: 78, h: 22 }, respawnSec: 180,
			reward: { coins: 30, xp: 32, items: [{ id: 'quang_linh_thach', qty: 3 }] },
		},
		{
			id: 'mv_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Hỏa Ngữ',
			x: 1935, y: 455, scale: 1.15, paintedInArt: true, shadow: { w: 88, h: 24 },
			steleWord: { en: 'resolve', vi: 'quyết tâm', quote: '“Resolve burns hotter than volcanic stone.”' },
			reward: { coins: 32, xp: 38 },
		},
	],

	thien_gioi: [
		{ id: 'tg_blk_pillar_1', kind: 'scenery', tex: 'jade_pillar', x: 1520, y: 1220, scale: 1.38, footprint: propFoot(26, 16), canopy: treeCanopy(96, 175, -52), shadow: { w: 88, h: 24 } },
		{ id: 'tg_blk_lantern', kind: 'scenery', tex: 'palace_lantern', x: 2460, y: 1580, scale: 1.28, footprint: propFoot(20, 12), canopy: treeCanopy(84, 120, -34), shadow: { w: 62, h: 18 } },
		{ id: 'tg_blk_pillar_2', kind: 'scenery', tex: 'jade_pillar', x: 3180, y: 1600, scale: 1.38, footprint: propFoot(26, 16), canopy: treeCanopy(96, 175, -52), shadow: { w: 88, h: 24 } },
		{ id: 'tg_blk_lantern_2', kind: 'scenery', tex: 'palace_lantern', x: 1480, y: 600, scale: 1.28, footprint: propFoot(20, 12), canopy: treeCanopy(84, 120, -34), shadow: { w: 62, h: 18 } },
		{
			id: 'tg_chest_celestial', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Thiên Cung',
			x: 3315, y: 1140, scale: 1.05, paintedInArt: true, shadow: { w: 96, h: 26 },
			reward: { coins: 200, xp: 120, items: [{ id: 'kiem_hoang_long', qty: 1 }, { id: 'canh_kim_vu', qty: 1 }] },
		},
		{
			id: 'tg_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Tiên Lộ Thảo',
			x: 1320, y: 1220, scale: 1.18, shadow: { w: 64, h: 18 }, respawnSec: 180,
			reward: { coins: 35, xp: 35, items: [{ id: 'tu_linh_dan', qty: 1 }] },
		},
		{
			id: 'tg_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Thiên Tinh Khoáng',
			x: 2515, y: 1220, scale: 1.02, shadow: { w: 78, h: 22 }, respawnSec: 180,
			reward: { coins: 38, xp: 38, items: [{ id: 'tinh_the_co_ngu', qty: 2 }] },
		},
		{
			id: 'tg_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Thiên Đạo',
			x: 1920, y: 1110, scale: 1.18, paintedInArt: true, shadow: { w: 92, h: 24 },
			steleWord: { en: 'ascension', vi: 'sự phi thăng', quote: '“Every word mastered lifts the spirit toward ascension.”' },
			reward: { coins: 40, xp: 45 },
		},
	],
}

export function getZoneMapBlocks(zoneKey) {
	return MAP_BLOCKS_BY_ZONE[zoneKey] || []
}

export function getBlockCollisionRects(zoneKey, { keepClearPoints = [], minClearDist = 92 } = {}) {
	const rects = []
	for (const b of getZoneMapBlocks(zoneKey)) {
		if (!b.footprint) continue
		const tooClose = keepClearPoints.some((pt) => Math.hypot(b.x - pt.x, b.y - pt.y) < minClearDist)
		if (tooClose) continue
		const { hw, hh, offsetY = 0 } = b.footprint
		rects.push({
			id: b.id,
			x: b.x - hw,
			y: b.y + offsetY - hh,
			w: hw * 2,
			h: hh * 2,
		})
	}
	return rects
}

export function isBehindBlockCanopy(px, py, block) {
	if (!block?.canopy) return false
	const { w, h, offsetY = -36 } = block.canopy
	const footY = block.y
	if (py >= footY) return false
	const topY = footY + offsetY - h
	const halfW = w * 0.5
	return px >= block.x - halfW && px <= block.x + halfW && py >= topY && py < footY
}

export function validateMapBlocks(zoneKey, { worldW = 4800, worldH = 2880, keepClearPoints = [] } = {}) {
	const blocks = getZoneMapBlocks(zoneKey)
	const issues = []
	const seen = new Set()
	for (const b of blocks) {
		if (seen.has(b.id)) issues.push(`Duplicate id: ${b.id}`)
		seen.add(b.id)
		if (!MAP_BLOCK_TEXTURES[b.tex]) issues.push(`Unknown texture key "${b.tex}" in ${b.id}`)
		if (b.x < 40 || b.x > worldW - 40 || b.y < 60 || b.y > worldH - 30) {
			issues.push(`Out of bounds: ${b.id} (${b.x}, ${b.y})`)
		}
		for (const pt of keepClearPoints) {
			if (Math.hypot(b.x - pt.x, b.y - pt.y) < 80) {
				issues.push(`Too close to keep-clear point: ${b.id} near (${pt.x}, ${pt.y})`)
			}
		}
	}
	return { ok: issues.length === 0, count: blocks.length, issues }
}
