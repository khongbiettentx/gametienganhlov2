// Dữ liệu thuần Khối 2.5D nổi (Y-Sorting + Canopy Fade + Va chạm chân đế + Khối Tương Tác) cho cả 7 thế giới Scenic Map v3
// Không import Phaser để kiểm thử trực tiếp bằng node --test.

export const MAP_BLOCK_TEXTURES = {
	// Cảnh quan Sơn Môn / Làng Khởi Đầu
	son_mon_gate: 'assets/maps/areas/son_mon_gate.png',
	peach_tree: 'assets/maps/areas/peach_tree.png',
	stone_lantern: 'assets/maps/areas/stone_lantern.png',
	vil_sm_teahouse: 'assets/maps/villages/vil_sm_teahouse.png',
	vil_sm_inn: 'assets/maps/villages/vil_sm_inn.png',
	// Trúc Lâm
	bamboo_dense: 'assets/maps/areas/bamboo_dense.png',
	bamboo_pavilion: 'assets/maps/areas/bamboo_pavilion.png',
	tl_sec_spirit_tree: 'assets/maps/truclam_secret/tl_sec_spirit_tree.png',
	tl_sec_glow_bamboo: 'assets/maps/truclam_secret/tl_sec_glow_bamboo.png',
	tl_sec_waterfall_stele: 'assets/maps/truclam_secret/tl_sec_waterfall_stele.png',
	tl_sec_rune_altar: 'assets/maps/truclam_secret/tl_sec_rune_altar.png',
	tl_sec_ma_ngu_shard: 'assets/maps/truclam_secret/tl_sec_ma_ngu_shard.png',
	vil_tl_stilt_house: 'assets/maps/villages/vil_tl_stilt_house.png',
	// Tàng Kinh Các · Hồ Nguyệt
	bookshelf_ancient: 'assets/maps/areas/bookshelf_ancient.png',
	lantern_wood: 'assets/maps/areas/lantern_wood.png',
	lotus_pad: 'assets/maps/areas/lotus_pad.png',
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
const treeCanopy = (w = 96, h = 110, offsetY = -36) => ({ w, h, offsetY, minAlpha: 0.55 })
const propFoot = (hw = 22, hh = 12, offsetY = -6) => ({ hw, hh, offsetY })

export const MAP_BLOCKS_BY_ZONE = {
	lang_khoi_dau: [
		// Cảnh quan 2.5D Y-sort (mép đường thoáng, tránh đè spawn/portal)
		{ id: 'lkd_blk_peach_w', kind: 'scenery', tex: 'peach_tree', x: 130, y: 270, scale: 0.85, footprint: propFoot(20, 12), canopy: treeCanopy(110, 130, -45), shadow: { w: 72, h: 20 } },
		{ id: 'lkd_blk_lantern_1', kind: 'scenery', tex: 'stone_lantern', x: 465, y: 505, scale: 0.68, footprint: propFoot(14, 9), canopy: treeCanopy(52, 74, -22), shadow: { w: 38, h: 12 } },
		{ id: 'lkd_blk_lantern_2', kind: 'scenery', tex: 'stone_lantern', x: 1090, y: 525, scale: 0.68, footprint: propFoot(14, 9), canopy: treeCanopy(52, 74, -22), shadow: { w: 38, h: 12 } },
		{ id: 'lkd_blk_bamboo_1', kind: 'scenery', tex: 'bamboo_dense', x: 3120, y: 635, scale: 0.78, footprint: propFoot(24, 14), canopy: treeCanopy(108, 120, -40), shadow: { w: 76, h: 22 } },
		{ id: 'lkd_blk_bamboo_2', kind: 'scenery', tex: 'bamboo_dense', x: 4040, y: 315, scale: 0.76, footprint: propFoot(24, 14), canopy: treeCanopy(104, 118, -38), shadow: { w: 72, h: 20 } },
		// Khối Tương Tác
		{
			id: 'lkd_chest_bandit', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Sơn Trại',
			x: 4610, y: 595, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 60, xp: 40, items: [{ id: 'kiem_thiet', qty: 1 }, { id: 'dan_hoi_xuan', qty: 2 }] },
		},
		{
			id: 'lkd_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Linh Thảo Đầu Làng',
			x: 1380, y: 645, scale: 0.78, shadow: { w: 42, h: 13 }, respawnSec: 180,
			reward: { coins: 12, xp: 15, items: [{ id: 'go_tung', qty: 2 }] },
		},
		{
			id: 'lkd_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Đá Rừng Trúc',
			x: 3320, y: 310, scale: 0.62, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 16, xp: 18, items: [{ id: 'quang_linh_thach', qty: 2 }] },
		},
		{
			id: 'lkd_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Cổ Ngữ Làng',
			x: 2780, y: 315, scale: 0.64, shadow: { w: 54, h: 16 },
			steleWord: { en: 'courage', vi: 'lòng dũng cảm', quote: '“Courage turns a village swordsman into a legend.”' },
			reward: { coins: 20, xp: 25 },
		},
	],

	son_mon: [
		{ id: 'sm_blk_gate', kind: 'scenery', tex: 'son_mon_gate', x: 1540, y: 295, scale: 0.72, footprint: propFoot(32, 14), canopy: treeCanopy(150, 140, -48), shadow: { w: 128, h: 24 } },
		{ id: 'sm_blk_peach_1', kind: 'scenery', tex: 'peach_tree', x: 960, y: 650, scale: 0.86, footprint: propFoot(20, 12), canopy: treeCanopy(112, 126, -44), shadow: { w: 74, h: 20 } },
		{ id: 'sm_blk_peach_2', kind: 'scenery', tex: 'peach_tree', x: 2440, y: 645, scale: 0.84, footprint: propFoot(20, 12), canopy: treeCanopy(110, 124, -44), shadow: { w: 72, h: 20 } },
		{ id: 'sm_blk_lantern_1', kind: 'scenery', tex: 'stone_lantern', x: 1960, y: 610, scale: 0.7, footprint: propFoot(14, 9), canopy: treeCanopy(52, 74, -22), shadow: { w: 38, h: 12 } },
		{ id: 'sm_blk_teahouse', kind: 'scenery', tex: 'vil_sm_teahouse', x: 3860, y: 635, scale: 0.74, footprint: propFoot(38, 16), canopy: treeCanopy(138, 128, -42), shadow: { w: 112, h: 24 } },
		{
			id: 'sm_chest_courtyard', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Nội Môn',
			x: 3160, y: 625, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 75, xp: 45, items: [{ id: 'ngoc_boi_bich', qty: 1 }, { id: 'tu_linh_dan', qty: 1 }] },
		},
		{
			id: 'sm_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Đào Hoa Thảo',
			x: 1190, y: 660, scale: 0.78, shadow: { w: 42, h: 13 }, respawnSec: 180,
			reward: { coins: 14, xp: 16, items: [{ id: 'dao_hoa_lo', qty: 2 }] },
		},
		{
			id: 'sm_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Linh Thạch Chân Núi',
			x: 4280, y: 625, scale: 0.62, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 18, xp: 20, items: [{ id: 'quang_linh_thach', qty: 2 }] },
		},
		{
			id: 'sm_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Khai Sơn',
			x: 2740, y: 620, scale: 0.64, shadow: { w: 58, h: 16 },
			steleWord: { en: 'discipline', vi: 'kỷ luật', quote: '“Discipline sharpens the blade better than fire.”' },
			reward: { coins: 22, xp: 28 },
		},
	],

	truc_lam: [
		{ id: 'tl_blk_bamboo_1', kind: 'scenery', tex: 'bamboo_dense', x: 860, y: 645, scale: 0.82, footprint: propFoot(22, 13), canopy: treeCanopy(110, 128, -42), shadow: { w: 74, h: 20 } },
		{ id: 'tl_blk_pavilion', kind: 'scenery', tex: 'bamboo_pavilion', x: 1840, y: 635, scale: 0.72, footprint: propFoot(36, 16), canopy: treeCanopy(138, 128, -42), shadow: { w: 112, h: 24 } },
		{ id: 'tl_blk_spirit_tree', kind: 'scenery', tex: 'tl_sec_spirit_tree', x: 3240, y: 640, scale: 0.78, footprint: propFoot(26, 14), canopy: treeCanopy(126, 136, -46), shadow: { w: 88, h: 22 } },
		{ id: 'tl_blk_glow_b', kind: 'scenery', tex: 'tl_sec_glow_bamboo', x: 4220, y: 635, scale: 0.76, footprint: propFoot(22, 12), canopy: treeCanopy(96, 118, -36), shadow: { w: 68, h: 18 } },
		{
			id: 'tl_chest_grove', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Rừng Trúc',
			x: 2660, y: 645, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 85, xp: 55, items: [{ id: 'ao_thanh_truc', qty: 1 }, { id: 'dan_hoi_xuan', qty: 2 }] },
		},
		{
			id: 'tl_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Trúc Linh Thảo',
			x: 1360, y: 650, scale: 0.78, shadow: { w: 42, h: 13 }, respawnSec: 180,
			reward: { coins: 15, xp: 18, items: [{ id: 'nl_truc_linh', qty: 2 }] },
		},
		{
			id: 'tl_ore_1', kind: 'ore', tex: 'tl_sec_ma_ngu_shard', label: 'Mảnh Cổ Ngữ Trúc Lâm',
			x: 4680, y: 635, scale: 0.64, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 22, xp: 24, items: [{ id: 'tinh_the_co_ngu', qty: 1 }] },
		},
		{
			id: 'tl_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Thác Xanh',
			x: 3740, y: 630, scale: 0.64, shadow: { w: 56, h: 16 },
			steleWord: { en: 'serenity', vi: 'sự tĩnh tại', quote: '“In serenity, the bamboo hears the coming storm.”' },
			reward: { coins: 24, xp: 30 },
		},
	],

	tang_kinh_cac: [
		{ id: 'tk_blk_pav', kind: 'scenery', tex: 'vil_tk_reading_pav', x: 980, y: 635, scale: 0.74, footprint: propFoot(36, 16), canopy: treeCanopy(138, 128, -42), shadow: { w: 112, h: 24 } },
		{ id: 'tk_blk_shelf', kind: 'scenery', tex: 'bookshelf_ancient', x: 1880, y: 625, scale: 0.72, footprint: propFoot(26, 12), canopy: treeCanopy(96, 118, -36), shadow: { w: 74, h: 18 } },
		{ id: 'tk_blk_lantern', kind: 'scenery', tex: 'lantern_wood', x: 2820, y: 615, scale: 0.72, footprint: propFoot(14, 9), canopy: treeCanopy(54, 78, -22), shadow: { w: 38, h: 12 } },
		{ id: 'tk_blk_boat', kind: 'scenery', tex: 'hn_wooden_boat', x: 3880, y: 660, scale: 0.76, footprint: propFoot(34, 14), canopy: null, shadow: { w: 96, h: 18 } },
		{
			id: 'tk_chest_moon', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Hồ Nguyệt',
			x: 4520, y: 630, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 100, xp: 65, items: [{ id: 'nhan_han_ngoc', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'tk_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Nguyệt Lộ Thảo',
			x: 2420, y: 645, scale: 0.8, shadow: { w: 42, h: 13 }, respawnSec: 180,
			reward: { coins: 20, xp: 22, items: [{ id: 'nguyet_lo_thao', qty: 2 }] },
		},
		{
			id: 'tk_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Mỏ Thủy Tinh Trăng',
			x: 3360, y: 635, scale: 0.64, shadow: { w: 56, h: 16 }, respawnSec: 180,
			reward: { coins: 24, xp: 25, items: [{ id: 'thuy_tinh', qty: 2 }] },
		},
		{
			id: 'tk_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Cổ Thư',
			x: 1420, y: 625, scale: 0.64, shadow: { w: 56, h: 16 },
			steleWord: { en: 'wisdom', vi: 'trí tuệ', quote: '“Wisdom reflects quietly, like moonlight on a lake.”' },
			reward: { coins: 26, xp: 32 },
		},
	],

	tuyet_son: [
		{ id: 'ts_blk_pine_1', kind: 'scenery', tex: 'pine_snow', x: 920, y: 645, scale: 0.82, footprint: propFoot(22, 12), canopy: treeCanopy(110, 128, -44), shadow: { w: 72, h: 20 } },
		{ id: 'ts_blk_cabin', kind: 'scenery', tex: 'vil_ts_log_cabin', x: 1880, y: 635, scale: 0.72, footprint: propFoot(36, 16), canopy: treeCanopy(136, 124, -40), shadow: { w: 112, h: 24 } },
		{ id: 'ts_blk_lantern', kind: 'scenery', tex: 'snow_lantern', x: 2740, y: 620, scale: 0.7, footprint: propFoot(14, 9), canopy: treeCanopy(52, 74, -22), shadow: { w: 38, h: 12 } },
		{ id: 'ts_blk_pine_2', kind: 'scenery', tex: 'pine_snow', x: 4320, y: 635, scale: 0.82, footprint: propFoot(22, 12), canopy: treeCanopy(110, 128, -44), shadow: { w: 72, h: 20 } },
		{
			id: 'ts_chest_frost', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Băng Phách',
			x: 3680, y: 635, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 120, xp: 75, items: [{ id: 'giay_dap_van', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'ts_ore_1', kind: 'ore', tex: 'ice_crystal', label: 'Tinh Thể Hàn Băng',
			x: 1380, y: 640, scale: 0.68, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 24, xp: 26, items: [{ id: 'nl_bang_tinh', qty: 2 }] },
		},
		{
			id: 'ts_herb_1', kind: 'herb', tex: 'ts_flora_crystals', label: 'Tuyết Liên Băng',
			x: 3180, y: 635, scale: 0.68, shadow: { w: 48, h: 14 }, respawnSec: 180,
			reward: { coins: 26, xp: 28, items: [{ id: 'nguyet_lo_thao', qty: 2 }] },
		},
		{
			id: 'ts_stele_1', kind: 'stele', tex: 'frost_altar', label: 'Đàn Băng Cổ Ngữ',
			x: 2340, y: 625, scale: 0.66, shadow: { w: 62, h: 18 },
			steleWord: { en: 'endurance', vi: 'sự bền bỉ', quote: '“Endurance is frost that refuses to melt.”' },
			reward: { coins: 28, xp: 34 },
		},
	],

	ma_vuc: [
		{ id: 'mv_blk_pillar_1', kind: 'scenery', tex: 'broken_pillar', x: 960, y: 635, scale: 0.78, footprint: propFoot(22, 12), canopy: treeCanopy(82, 114, -36), shadow: { w: 68, h: 18 } },
		{ id: 'mv_blk_brazier', kind: 'scenery', tex: 'demon_brazier', x: 1860, y: 625, scale: 0.74, footprint: propFoot(18, 10), canopy: treeCanopy(64, 86, -24), shadow: { w: 48, h: 14 } },
		{ id: 'mv_blk_banner', kind: 'scenery', tex: 'demon_banner', x: 2760, y: 630, scale: 0.76, footprint: propFoot(14, 9), canopy: treeCanopy(62, 110, -34), shadow: { w: 42, h: 13 } },
		{ id: 'mv_blk_forge', kind: 'scenery', tex: 'vil_mv_forge_stall', x: 3860, y: 635, scale: 0.72, footprint: propFoot(34, 16), canopy: treeCanopy(132, 120, -40), shadow: { w: 108, h: 24 } },
		{
			id: 'mv_chest_demon', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Huyết Ma',
			x: 4480, y: 630, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 150, xp: 90, items: [{ id: 'ao_xich_lan', qty: 1 }, { id: 'tu_linh_dan', qty: 2 }] },
		},
		{
			id: 'mv_ore_1', kind: 'ore', tex: 'tl_sec_ma_ngu_shard', label: 'Ma Thạch Liệt Diễm',
			x: 1420, y: 635, scale: 0.68, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 28, xp: 30, items: [{ id: 'nl_ma_hach', qty: 2 }] },
		},
		{
			id: 'mv_ore_2', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Huyền Thiết Núi Lửa',
			x: 3260, y: 635, scale: 0.64, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 30, xp: 32, items: [{ id: 'quang_linh_thach', qty: 3 }] },
		},
		{
			id: 'mv_stele_1', kind: 'stele', tex: 'tl_sec_rune_altar', label: 'Bia Hỏa Ngữ',
			x: 2320, y: 625, scale: 0.64, shadow: { w: 58, h: 16 },
			steleWord: { en: 'resolve', vi: 'quyết tâm', quote: '“Resolve burns hotter than volcanic stone.”' },
			reward: { coins: 32, xp: 38 },
		},
	],

	thien_gioi: [
		{ id: 'tg_blk_pillar_1', kind: 'scenery', tex: 'jade_pillar', x: 960, y: 635, scale: 0.78, footprint: propFoot(20, 12), canopy: treeCanopy(74, 122, -40), shadow: { w: 62, h: 18 } },
		{ id: 'tg_blk_pav', kind: 'scenery', tex: 'vil_tg_crane_pav', x: 1920, y: 635, scale: 0.74, footprint: propFoot(36, 16), canopy: treeCanopy(138, 128, -42), shadow: { w: 112, h: 24 } },
		{ id: 'tg_blk_lantern', kind: 'scenery', tex: 'palace_lantern', x: 2880, y: 620, scale: 0.72, footprint: propFoot(14, 9), canopy: treeCanopy(54, 78, -22), shadow: { w: 38, h: 12 } },
		{ id: 'tg_blk_pillar_2', kind: 'scenery', tex: 'jade_pillar', x: 4280, y: 630, scale: 0.78, footprint: propFoot(20, 12), canopy: treeCanopy(74, 122, -40), shadow: { w: 62, h: 18 } },
		{
			id: 'tg_chest_celestial', kind: 'chest', tex: 'ow_waypoint_pad', label: 'Rương Thiên Cung',
			x: 3720, y: 630, scale: 0.66, shadow: { w: 62, h: 18 },
			reward: { coins: 200, xp: 120, items: [{ id: 'kiem_hoang_long', qty: 1 }, { id: 'canh_kim_vu', qty: 1 }] },
		},
		{
			id: 'tg_herb_1', kind: 'herb', tex: 'spirit_herb', label: 'Tiên Lộ Thảo',
			x: 1420, y: 640, scale: 0.8, shadow: { w: 42, h: 13 }, respawnSec: 180,
			reward: { coins: 35, xp: 35, items: [{ id: 'tu_linh_dan', qty: 1 }] },
		},
		{
			id: 'tg_ore_1', kind: 'ore', tex: 'lm_crystal_boulder', label: 'Thiên Tinh Khoáng',
			x: 3320, y: 630, scale: 0.64, shadow: { w: 54, h: 16 }, respawnSec: 180,
			reward: { coins: 38, xp: 38, items: [{ id: 'tinh_the_co_ngu', qty: 2 }] },
		},
		{
			id: 'tg_stele_1', kind: 'stele', tex: 'tl_sec_waterfall_stele', label: 'Bia Thiên Đạo',
			x: 2420, y: 625, scale: 0.66, shadow: { w: 58, h: 16 },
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

export function validateMapBlocks(zoneKey, { worldW = 5800, worldH = 864, keepClearPoints = [] } = {}) {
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
