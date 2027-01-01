// Hệ thống Trang bị 8 ô & Ba lô cá nhân (lưu kktv_equip_v1 — không ghi đè kktv_rpg_v1 cũ)
import { ITEMS } from './data/items.js'

const KEY = 'kktv_equip_v1'

export const EQUIP_SLOTS = [
	{ id: 'mu', label: 'Mũ', side: 'left' },
	{ id: 'ao', label: 'Áo', side: 'left' },
	{ id: 'quan', label: 'Quần', side: 'left' },
	{ id: 'giay', label: 'Giày', side: 'left' },
	{ id: 'vu_khi', label: 'Vũ khí', side: 'right' },
	{ id: 'nhan', label: 'Nhẫn', side: 'right' },
	{ id: 'ngoc_boi', label: 'Ngọc bội', side: 'right' },
	{ id: 'canh', label: 'Cánh', side: 'right' },
]

// Mẫu thử theo KE_HOACH_NANG_CAP.md: Kiếm Khách, 2 trang phục, 2 kiếm + vài món mẫu cho đủ 8 ô
export const EQUIP_ITEM_DEFS = {
	ao_thanh_truc: {
		id: 'ao_thanh_truc',
		name: 'Thanh Trúc Bào',
		slot: 'ao',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_armor_bamboo.png',
		stats: { hp: 45, def: 6, spd: 4 },
		visual: {},
		desc: 'Áo đạo bào xanh ngọc thanh thoát, tăng sinh lực và phòng thủ.',
	},
	ao_xich_lan: {
		id: 'ao_xich_lan',
		name: 'Xích Lân Giáp',
		slot: 'ao',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_armor_celestial.png',
		stats: { hp: 85, def: 12, atk: 5 },
		visual: {},
		desc: 'Chiến giáp vảy xích kim rực rỡ, tăng mạnh phòng thủ và máu.',
	},
	kiem_thiet: {
		id: 'kiem_thiet',
		name: 'Thiết Kiếm',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Thường',
		icon: 'assets/items/flow_icon_sword_steel.png',
		stats: { atk: 10, crit: 3 },
		visual: { auraColor: 0x7dd3fc, swordGlow: '0 0 12px rgba(125,211,252,0.85)' },
		desc: 'Kiếm thép sắc bén ánh lam nhạt, đổi ánh kiếm trên map & trận.',
	},
	kiem_hoang_long: {
		id: 'kiem_hoang_long',
		name: 'Hoàng Long Kiếm',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_sword_frost.png',
		stats: { atk: 24, crit: 10, spd: 5 },
		visual: { auraColor: 0xfde047, swordGlow: '0 0 16px rgba(253,224,71,0.95)' },
		desc: 'Thần kiếm kim long rực sáng vàng kim, đổi ánh kiếm trên map & trận.',
	},
	mu_kim_quan: {
		id: 'mu_kim_quan',
		name: 'Kim Quan',
		slot: 'mu',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_crown_gold.png',
		stats: { hp: 30, def: 5 },
		desc: 'Mão kim sắc tăng phòng thủ & sinh lực (không đổi ngoại hình).',
	},
	quan_thanh_phong: {
		id: 'quan_thanh_phong',
		name: 'Thanh Phong Khố',
		slot: 'quan',
		group: 'trang_bi',
		rarity: 'Thường',
		icon: 'assets/items/flow_icon_pants_silk.png',
		stats: { hp: 25, def: 4, spd: 3 },
		desc: 'Quần vải lụa nhẹ tăng thân pháp.',
	},
	giay_dap_van: {
		id: 'giay_dap_van',
		name: 'Đạp Vân Ngoa',
		slot: 'giay',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_boots_cloud.png',
		stats: { spd: 12, crit: 4 },
		desc: 'Hài tiên đạp mây tăng mạnh tốc độ lượt (TU).',
	},
	nhan_han_ngoc: {
		id: 'nhan_han_ngoc',
		name: 'Hàn Ngọc Giới',
		slot: 'nhan',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_ring_jade.png',
		stats: { atk: 8, crit: 5 },
		desc: 'Nhẫn ngọc hàn băng gia tăng công và bạo kích.',
	},
	ngoc_boi_bich: {
		id: 'ngoc_boi_bich',
		name: 'Bích Ngọc Bội',
		slot: 'ngoc_boi',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_jade_pendant.png',
		stats: { hp: 40, def: 4, crit: 4 },
		desc: 'Ngọc bội hộ tâm gia tăng máu và chống chịu.',
	},
	canh_kim_vu: {
		id: 'canh_kim_vu',
		name: 'Kim Vũ Dực',
		slot: 'canh',
		group: 'trang_bi',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_wings_gold.png',
		stats: { atk: 14, hp: 50, spd: 10 },
		desc: 'Cánh lông vàng linh khí nâng toàn diện chỉ số.',
	},
	go_tung: {
		id: 'go_tung',
		name: 'Gỗ Tùng',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Thường',
		icon: 'assets/items/flow_icon_wood_pine.png',
		stats: {},
		desc: 'Gỗ tùng chắc chắn dùng chế tạo trang bị & nâng cấp pháp bảo.',
	},
	quang_linh_thach: {
		id: 'quang_linh_thach',
		name: 'Quặng Linh Thạch',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_ore_spirit.png',
		stats: {},
		desc: 'Khoáng thạch chứa linh khí dùng rèn vũ khí & nâng cấp pháp bảo.',
	},
	ca_suoi_ngoc: {
		id: 'ca_suoi_ngoc',
		name: 'Cá Suối Ngọc',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Thường',
		icon: 'assets/items/flow_icon_fish_jade.png',
		stats: {},
		desc: 'Cá suối giàu linh lực dùng luyện Hồi Xuân Đan.',
	},
	nguyet_lo_thao: {
		id: 'nguyet_lo_thao',
		name: 'Nguyệt Lộ Thảo',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_herb_moon.png',
		stats: {},
		desc: 'Linh thảo hiếm chỉ nở vào buổi Tối hoặc khi có sương mù!',
	},
	tu_linh_dan: {
		id: 'tu_linh_dan',
		name: 'Tụ Linh Đan',
		slot: null,
		group: 'thuoc',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_vial_qi.png',
		stats: {},
		desc: 'Đan dược quý luyện từ Nguyệt Lộ Thảo, tăng +25 KN tu luyện.',
	},
	thanh_phong_kiem: {
		id: 'thanh_phong_kiem',
		name: 'Thanh Phong Kiếm',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_sword_wind.png',
		stats: { atk: 16, crit: 6, spd: 3 },
		visual: { auraColor: 0x6ee7b7, swordGlow: '0 0 14px rgba(110,231,183,0.9)' },
		desc: 'Thanh kiếm gió ngọc rèn từ Quặng Linh Thạch & Huyền Thiết.',
	},
	han_bang_giap: {
		id: 'han_bang_giap',
		name: 'Hàn Băng Giáp',
		slot: 'ao',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_armor_frost.png',
		stats: { hp: 70, def: 10, spd: 2 },
		visual: {},
		desc: 'Áo giáp nhẹ chế từ Gỗ Tùng & Hàn Băng Tinh.',
	},
	dan_hoi_xuan: {
		id: 'dan_hoi_xuan',
		name: 'Hồi Xuân Đan',
		slot: null,
		group: 'thuoc',
		rarity: 'Thường',
		icon: 'assets/items/flow_icon_elixir_red.png',
		stats: {},
		desc: 'Đan dược hồi sinh lực trong trận.',
	},
	nl_truc_linh: {
		id: 'nl_truc_linh',
		name: 'Trúc Linh',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_herb_bamboo.png',
		stats: {},
		desc: 'Nguyên liệu quý rớt từ quái Trúc Lâm.',
	},
	nl_huyen_thiet: {
		id: 'nl_huyen_thiet',
		name: 'Huyền Thiết',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_ingot_star.png',
		stats: {},
		desc: 'Khoáng thạch hiếm dùng rèn trang bị.',
	},
	bi_kip_co_ngu: {
		id: 'bi_kip_co_ngu',
		name: 'Cuộn Cổ Ngữ Hiếm',
		slot: null,
		group: 'nhiem_vu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_scroll_bamboo.png',
		stats: {},
		desc: 'Cuộn kinh cổ ghi lại mật tự thất lạc của Tàng Kinh Các.',
	},
	tinh_the_co_ngu: {
		id: 'tinh_the_co_ngu',
		name: 'Tinh Thể Cổ Ngữ',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_gem_spirit.png',
		stats: {},
		desc: 'Tinh thể ngưng tụ từ Cổ Ngữ sau trận chiến, dùng tinh luyện Pháp Bảo.',
	},
	go_linh: {
		id: 'go_linh',
		name: 'Gỗ Linh',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_wood_pine.png',
		stats: {},
		desc: 'Gỗ linh chặt từ cây cổ Trúc Lâm — dùng sửa cầu gỗ hỏng & chế tạo.',
	},
	manh_co_ngu_1: {
		id: 'manh_co_ngu_1',
		name: 'Mảnh Cổ Ngữ Đầu Tiên',
		slot: null,
		group: 'nhiem_vu',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_gem_spirit.png',
		stats: {},
		desc: 'Mảnh Cổ Ngữ nguyên sơ thu được sau khi phá giải Động Phủ Vô Danh.',
	},
	kiem_thanh_truc: {
		id: 'kiem_thanh_truc',
		name: 'Thanh Trúc Kiếm',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_sword_bamboo.png',
		stats: { atk: 14, spd: 4, crit: 4 },
		visual: { auraColor: 0x34d399, swordGlow: '0 0 14px rgba(52,211,153,0.9)' },
		desc: 'Binh khí cấp thấp rèn từ linh trúc — phần thưởng Bí Mật Sau Rừng Trúc.',
	},
	thuy_tinh: {
		id: 'thuy_tinh',
		name: 'Thủy Tinh',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_gem_spirit.png',
		stats: {},
		desc: 'Tinh thể thủy linh khai thác tại Hồ Nguyệt.',
	},
	ngoc_nguyet: {
		id: 'ngoc_nguyet',
		name: 'Ngọc Nguyệt',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_jade_pendant.png',
		stats: {},
		desc: 'Ngọc ánh trăng quý hiếm dưới đáy Đầm Sen.',
	},
	nguyet_thach: {
		id: 'nguyet_thach',
		name: 'Nguyệt Thạch',
		slot: null,
		group: 'nhiem_vu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_potion_blue.png',
		stats: {},
		desc: 'Viên đá chứa ánh trăng dùng kích hoạt 3 trụ đá quanh Hồ Nguyệt.',
	},
	ao_thuy_ngoc: {
		id: 'ao_thuy_ngoc',
		name: 'Thủy Ngọc Chiến Bào',
		slot: 'ao',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_cloak_frost.png',
		stats: { hp: 95, def: 14, spd: 8 },
		visual: {},
		desc: 'Trang bị Thủy hệ kết tinh từ Thủy Cung Cổ (+95 HP, +14 DEF, +8 SPD).',
	},
	ban_do_tuyet_son: {
		id: 'ban_do_tuyet_son',
		name: 'Bản Đồ Tuyết Sơn',
		slot: null,
		group: 'nhiem_vu',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_letter_seal.png',
		stats: {},
		desc: 'Bản đồ cổ chỉ đường vượt đỉnh mây tới Tuyết Sơn (Cấp 25–35).',
	},
	// Vật phẩm đặc trưng cho đủ 6 vùng (giữ nguyên toàn bộ đồ cũ)
	ngoc_son_mon: {
		id: 'ngoc_son_mon',
		name: 'Sơn Môn Ngọc Bội',
		slot: 'ngoc_boi',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_jade_pendant.png',
		stats: { hp: 35, def: 4, crit: 3 },
		desc: 'Ngọc bội nhập môn do Sư phụ Sơn Môn ban tặng.',
	},
	dao_hoa_lo: {
		id: 'dao_hoa_lo',
		name: 'Đào Hoa Lộ',
		slot: null,
		group: 'thuoc',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_potion_blue.png',
		stats: {},
		desc: 'Linh dịch hoa đào Sơn Môn giúp phục hồi tinh thần.',
	},
	kiem_truc_diep: {
		id: 'kiem_truc_diep',
		name: 'Trúc Diệp Kiếm',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_sword_bamboo.png',
		stats: { atk: 16, spd: 6 },
		desc: 'Thanh kiếm rèn từ trúc ngàn năm tại Trúc Lâm.',
	},
	mu_co_ngu: {
		id: 'mu_co_ngu',
		name: 'Cổ Ngữ Quan',
		slot: 'mu',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_crown_rune.png',
		stats: { hp: 55, def: 8, crit: 5 },
		desc: 'Đạo quan khắc mật tự Tàng Kinh Các.',
	},
	nl_muc_co: {
		id: 'nl_muc_co',
		name: 'Cổ Mặc Tinh',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_inkstone.png',
		stats: {},
		desc: 'Tinh mực ngàn năm rớt tại Tàng Kinh Các.',
	},
	giay_bang_phach: {
		id: 'giay_bang_phach',
		name: 'Băng Phách Ngoa',
		slot: 'giay',
		group: 'trang_bi',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_boots_frost.png',
		stats: { spd: 14, def: 6 },
		desc: 'Hài băng Tuyết Sơn giúp hành động nhanh vượt trội.',
	},
	nl_bang_tinh: {
		id: 'nl_bang_tinh',
		name: 'Hàn Băng Tinh',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_lotus_snow.png',
		stats: {},
		desc: 'Tinh thể băng thuần khiết tại Tuyết Sơn.',
	},
	kiem_huyet_ma: {
		id: 'kiem_huyet_ma',
		name: 'Huyết Ma Đao',
		slot: 'vu_khi',
		group: 'trang_bi',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_glaive_flame.png',
		stats: { atk: 30, crit: 12 },
		desc: 'Ma binh rực lửa dung nham rớt từ Ma Long tại Ma Vực.',
	},
	nl_ma_hach: {
		id: 'nl_ma_hach',
		name: 'Huyết Ma Hạch',
		slot: null,
		group: 'nguyen_lieu',
		rarity: 'Sử thi',
		icon: 'assets/items/flow_icon_ore_lava.png',
		stats: {},
		desc: 'Lõi ma khí rớt tại Ma Vực.',
	},
	canh_thien_quang: {
		id: 'canh_thien_quang',
		name: 'Thiên Quang Dực',
		slot: 'canh',
		group: 'trang_bi',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_wings_celestial.png',
		stats: { atk: 20, hp: 90, spd: 15, crit: 8 },
		desc: 'Đôi cánh ánh sáng tối thượng của Thiên Giới.',
	},
	nl_tien_lo: {
		id: 'nl_tien_lo',
		name: 'Cửu Thiên Tiên Lộ',
		slot: null,
		group: 'thuoc',
		rarity: 'Huyền thoại',
		icon: 'assets/items/flow_icon_pill_jade.png',
		stats: {},
		desc: 'Tiên dược quý hiếm của Thiên Giới.',
	},
	nv_la_thu_son_mon: {
		id: 'nv_la_thu_son_mon',
		name: 'Thư Tiến Cử Sơn Môn',
		slot: null,
		group: 'nhiem_vu',
		rarity: 'Hiếm',
		icon: 'assets/items/flow_icon_letter_seal.png',
		stats: {},
		desc: 'Tín vật do Sư phụ Huyền Chân trao — mở lối hành trình qua 5 vùng Cổ Ngữ.',
	},
}

export const EQUIP_SETS = {
	truc_lam: {
		name: 'Bộ Thanh Trúc',
		items: ['ao_thanh_truc', 'kiem_truc_diep', 'kiem_thanh_truc', 'quan_thanh_phong'],
		bonuses: [
			{ count: 2, stats: { hp: 25, atk: 5 }, label: '2 món: +25 HP, +5 Công' },
			{ count: 4, stats: { hp: 60, atk: 12, crit: 5 }, label: '4 món: +60 HP, +12 Công, +5% Chí mạng' },
		],
	},
	son_mon: {
		name: 'Bộ Sơn Môn',
		items: ['kiem_thiet', 'mu_kim_quan', 'ngoc_son_mon', 'ngoc_boi_bich'],
		bonuses: [
			{ count: 2, stats: { hp: 20, def: 4 }, label: '2 món: +20 HP, +4 Thủ' },
			{ count: 4, stats: { hp: 50, atk: 10, def: 8 }, label: '4 món: +50 HP, +10 Công, +8 Thủ' },
		],
	},
	tang_kinh_cac: {
		name: 'Bộ Nguyệt Cung',
		items: ['ao_thuy_ngoc', 'mu_co_ngu', 'nhan_han_ngoc'],
		bonuses: [
			{ count: 2, stats: { hp: 35, spd: 8, crit: 5 }, label: '2 món: +35 HP, +8 Tốc, +5% Chí mạng' },
		],
	},
	tuyet_son: {
		name: 'Bộ Hàn Băng',
		items: ['giay_bang_phach', 'giay_dap_van', 'ao_xich_lan'],
		bonuses: [
			{ count: 2, stats: { hp: 45, def: 8, spd: 6 }, label: '2 món: +45 HP, +8 Thủ, +6 Tốc' },
		],
	},
	ma_vuc_thien: {
		name: 'Bộ Ma Thiên',
		items: ['kiem_huyet_ma', 'kiem_hoang_long', 'canh_thien_quang', 'canh_kim_vu'],
		bonuses: [
			{ count: 2, stats: { atk: 14, crit: 6 }, label: '2 món: +14 Công, +6% Chí mạng' },
			{ count: 4, stats: { atk: 30, hp: 80, crit: 10 }, label: '4 món: +30 Công, +80 HP, +10% Chí mạng' },
		],
	},
}

const ALL_HERO_IDS = ['hero_1', 'hero_2', 'hero_3', 'hero_4', 'hero_5']
const STARTER_HERO_IDS = ['hero_1', 'hero_3']

// D3: Tân thủ bắt đầu bằng trang bị Thường/Hiếm cơ bản (giữ nguyên đồ cho bản lưu cũ!)
const DEFAULT_BAG = {
	ao_thanh_truc: 1,
	kiem_thiet: 1,
	mu_kim_quan: 1,
	quan_thanh_phong: 1,
	nhan_han_ngoc: 1,
	ngoc_boi_bich: 1,
	dan_hoi_xuan: 4,
	nl_truc_linh: 3,
	nl_huyen_thiet: 2,
	nv_la_thu_son_mon: 1,
}

const DEFAULT_PARTY = [...STARTER_HERO_IDS]

let state = {
	bag: { ...DEFAULT_BAG },
	equipped: {
		hero_1: { ao: 'ao_thanh_truc', vu_khi: 'kiem_thiet' },
	},
	partyIds: [...DEFAULT_PARTY],
	unlockedHeroes: [...STARTER_HERO_IDS],
	enhancements: {},
	artifactLevel: 0,
}

try {
	const rawStr = localStorage.getItem(KEY)
	const raw = rawStr ? JSON.parse(rawStr) : null
	let isLegacySave = Boolean(rawStr)
	if (!isLegacySave) {
		try {
			const rpg = JSON.parse(localStorage.getItem('kktv_rpg_v1') || '{}')
			if (Number(rpg?.xp || 0) > 0) isLegacySave = true
		} catch { /* ignore */ }
	}
	if (raw && typeof raw === 'object') {
		const savedUnlocked = Array.isArray(raw.unlockedHeroes) && raw.unlockedHeroes.length
			? [...new Set(['hero_1', ...raw.unlockedHeroes])]
			: (isLegacySave ? [...ALL_HERO_IDS] : [...STARTER_HERO_IDS])
		const savedParty = Array.isArray(raw.partyIds) && raw.partyIds.length
			? raw.partyIds.filter((id) => savedUnlocked.includes(id)).slice(0, 4)
			: savedUnlocked.slice(0, 4)
		state = {
			bag: raw.bag && typeof raw.bag === 'object' ? { ...raw.bag } : { ...DEFAULT_BAG },
			equipped: raw.equipped && typeof raw.equipped === 'object' ? raw.equipped : state.equipped,
			partyIds: savedParty.length ? savedParty : ['hero_1'],
			unlockedHeroes: savedUnlocked,
			enhancements: raw.enhancements && typeof raw.enhancements === 'object' ? { ...raw.enhancements } : {},
			artifactLevel: Number(raw.artifactLevel || 0),
		}
	} else if (isLegacySave) {
		state.unlockedHeroes = [...ALL_HERO_IDS]
		state.partyIds = ['hero_1', 'hero_2', 'hero_3', 'hero_4']
	}
} catch {}

const save = () => {
	try {
		localStorage.setItem(KEY, JSON.stringify(state))
	} catch {}
}

export function resolveItemDef(itemId) {
	if (EQUIP_ITEM_DEFS[itemId]) return EQUIP_ITEM_DEFS[itemId]
	const cat = ITEMS.find((it) => it.id === itemId)
	if (!cat) return null
	const slotMap = {
		kiem_phap: 'vu_khi',
		giap_tru: 'ao',
		phap_bao: 'ngoc_boi',
		thu_hon: 'nhan',
		thien_tai: 'mu',
	}
	const val = Math.max(2, Math.round((cat.value || 10) / 8))
	return {
		id: cat.id,
		name: cat.name,
		slot: cat.group === 'trang_bi' ? (slotMap[cat.category] || 'ngoc_boi') : null,
		group: cat.group,
		rarity: cat.rarity,
		icon: cat.icon,
		stats: cat.group === 'trang_bi' ? { atk: Math.round(val * 0.6), hp: val * 2, def: Math.round(val * 0.3) } : {},
		desc: cat.desc,
	}
}

export function calcItemPower(itemDef) {
	const s = itemDef?.stats
	if (!s) return 0
	return Math.round(
		(s.hp || 0) * 2.5 +
		(s.atk || 0) * 18 +
		(s.def || 0) * 15 +
		(s.crit || 0) * 25 +
		(s.spd || 0) * 12
	)
}

export default {
	calcItemPower,
	getItemDef(itemId) {
		return resolveItemDef(itemId)
	},
	autoEquipBest(heroId) {
		const eq = this.getEquipped(heroId)
		let changedCount = 0
		let powerDelta = 0
		for (const sl of EQUIP_SLOTS) {
			const curId = eq[sl.id] || null
			const curDef = curId ? resolveItemDef(curId) : null
			let bestDef = curDef
			let bestPow = calcItemPower(curDef)
			for (const [bagId, qty] of Object.entries(state.bag || {})) {
				if ((qty || 0) <= 0) continue
				const def = resolveItemDef(bagId)
				if (!def || def.slot !== sl.id) continue
				const pw = calcItemPower(def)
				if (pw > bestPow) {
					bestPow = pw
					bestDef = def
				}
			}
			if (bestDef && bestDef.id !== curId) {
				powerDelta += bestPow - calcItemPower(curDef)
				this.equip(heroId, bestDef.id)
				changedCount++
			}
		}
		return { changedCount, powerDelta }
	},
	useBagConsumable(itemId, { progressApi = null } = {}) {
		const def = resolveItemDef(itemId)
		if (!def || def.group !== 'thuoc') {
			return { ok: false, msg: 'Vật phẩm này không phải đan dược có thể dùng ngay.' }
		}
		if ((state.bag[itemId] || 0) <= 0) {
			return { ok: false, msg: 'Trong túi không còn vật phẩm này.' }
		}
		state.bag[itemId] = Math.max(0, (state.bag[itemId] || 0) - 1)
		if (state.bag[itemId] <= 0) delete state.bag[itemId]
		save()
		if (itemId === 'tu_linh_dan') {
			const lvRes = progressApi?.reward?.(25, 0) || null
			return { ok: true, msg: '✨ Dùng Tụ Linh Đan: +25 KN tu luyện!', leveledUp: Boolean(lvRes?.leveledUp) }
		}
		const lvRes = progressApi?.reward?.(15, 10) || null
		return { ok: true, msg: `💊 Dùng ${def.name}: +15 KN · +10 💎!`, leveledUp: Boolean(lvRes?.leveledUp) }
	},
	EQUIP_SETS,
	getUnlockedHeroes() {
		return Array.isArray(state.unlockedHeroes) && state.unlockedHeroes.length
			? [...state.unlockedHeroes]
			: [...STARTER_HERO_IDS]
	},
	isHeroUnlocked(heroId) {
		return this.getUnlockedHeroes().includes(heroId)
	},
	unlockHero(heroId) {
		if (!ALL_HERO_IDS.includes(heroId)) return false
		state.unlockedHeroes = this.getUnlockedHeroes()
		if (state.unlockedHeroes.includes(heroId)) return false
		state.unlockedHeroes.push(heroId)
		state.partyIds = Array.isArray(state.partyIds) ? state.partyIds : ['hero_1']
		if (state.partyIds.length < 4 && !state.partyIds.includes(heroId)) {
			state.partyIds.push(heroId)
		}
		save()
		return true
	},
	getActivePartyIds() {
		const unlocked = this.getUnlockedHeroes()
		const list = (Array.isArray(state.partyIds) ? state.partyIds : []).filter((id) => unlocked.includes(id))
		return list.length ? [...list] : ['hero_1']
	},
	isInParty(heroId) {
		return this.getActivePartyIds().includes(heroId)
	},
	togglePartyMember(heroId) {
		if (!this.isHeroUnlocked(heroId)) {
			return { ok: false, msg: '🔒 Tướng này chưa gia nhập đội! Hãy hạ Boss vùng tương ứng để chiêu mộ.' }
		}
		const list = this.getActivePartyIds()
		const idx = list.indexOf(heroId)
		if (idx >= 0) {
			if (list.length <= 1) return { ok: false, msg: 'Đội hình phải có ít nhất 1 nhân vật!' }
			list.splice(idx, 1)
			state.partyIds = list
			save()
			return { ok: true, inParty: false, partyIds: [...list] }
		}
		if (list.length >= 4) {
			// Hoán đổi người cuối cùng để luôn giữ tối đa 4 người ra trận mượt mà
			list[list.length - 1] = heroId
		} else {
			list.push(heroId)
		}
		state.partyIds = list
		save()
		return { ok: true, inParty: true, partyIds: [...list] }
	},
	setPartyLeader(heroId) {
		const list = this.getActivePartyIds().filter((id) => id !== heroId)
		list.unshift(heroId)
		state.partyIds = list.slice(0, 4)
		save()
	},
	getBagEntries() {
		return Object.entries(state.bag)
			.filter(([, qty]) => qty > 0)
			.map(([id, qty]) => {
				const def = resolveItemDef(id)
				return def ? { ...def, qty } : null
			})
			.filter(Boolean)
	},
	addItem(itemId, qty = 1) {
		if (!itemId || qty <= 0) return
		state.bag[itemId] = (state.bag[itemId] || 0) + qty
		save()
	},
	getBagCount(itemId) {
		return Number(state.bag[itemId] || 0)
	},
	consumeItems(reqs = []) {
		for (const r of reqs) {
			if (this.getBagCount(r.id) < (r.qty || 1)) return false
		}
		for (const r of reqs) {
			state.bag[r.id] = Math.max(0, this.getBagCount(r.id) - (r.qty || 1))
		}
		save()
		return true
	},
	getArtifactLevel() {
		return Number(state.artifactLevel || 0)
	},
	upgradeArtifact() {
		state.artifactLevel = Number(state.artifactLevel || 0) + 1
		save()
		return state.artifactLevel
	},
	getEquipped(heroId) {
		return state.equipped[heroId] || {}
	},
	getEquippedItemDef(heroId, slotId) {
		const id = this.getEquipped(heroId)[slotId]
		return id ? resolveItemDef(id) : null
	},
	equip(heroId, itemId) {
		const def = resolveItemDef(itemId)
		if (!def || !def.slot) return false
		if ((state.bag[itemId] || 0) <= 0) return false
		state.equipped[heroId] = state.equipped[heroId] || {}
		const prevId = state.equipped[heroId][def.slot]
		if (prevId === itemId) return false
		if (prevId) state.bag[prevId] = (state.bag[prevId] || 0) + 1
		state.bag[itemId] = Math.max(0, (state.bag[itemId] || 1) - 1)
		state.equipped[heroId][def.slot] = itemId
		save()
		return true
	},
	unequip(heroId, slotId) {
		const eq = state.equipped[heroId]
		if (!eq || !eq[slotId]) return false
		const prevId = eq[slotId]
		delete eq[slotId]
		state.bag[prevId] = (state.bag[prevId] || 0) + 1
		save()
		return true
	},
	getEnhanceLevel(itemId) {
		return Math.min(5, Math.max(0, Number(state.enhancements?.[itemId] || 0)))
	},
	getEnhanceCost(itemId) {
		const lv = this.getEnhanceLevel(itemId)
		return { coins: 40 * (lv + 1), max: lv >= 5, level: lv }
	},
	enhanceItem(itemId, progressApi = null) {
		const def = resolveItemDef(itemId)
		if (!def || !def.slot) return { ok: false, reason: 'Vật phẩm này không thể cường hóa.' }
		const lv = this.getEnhanceLevel(itemId)
		if (lv >= 5) return { ok: false, reason: 'Đã đạt cấp cường hóa tối đa (+5).' }
		const cost = this.getEnhanceCost(itemId)
		if (progressApi?.spendCoins && !progressApi.spendCoins(cost.coins)) {
			return { ok: false, reason: `Cần ${cost.coins} 💎 Linh Thạch để cường hóa!` }
		}
		state.enhancements = state.enhancements || {}
		state.enhancements[itemId] = lv + 1
		save()
		return { ok: true, level: lv + 1, cost: cost.coins }
	},
	getHeroSetBonuses(heroId) {
		const eqIds = new Set(Object.values(this.getEquipped(heroId) || {}).filter(Boolean))
		const stats = { hp: 0, atk: 0, def: 0, crit: 0, spd: 0 }
		const activeSets = []
		for (const [id, setDef] of Object.entries(EQUIP_SETS)) {
			const equippedCount = setDef.items.filter((itemId) => eqIds.has(itemId)).length
			const activeTiers = setDef.bonuses.filter((b) => equippedCount >= b.count)
			if (activeTiers.length > 0) {
				activeSets.push({ id, name: setDef.name, equippedCount, totalItems: setDef.items.length, activeTiers })
				for (const t of activeTiers) {
					stats.hp += t.stats.hp || 0
					stats.atk += t.stats.atk || 0
					stats.def += t.stats.def || 0
					stats.crit += t.stats.crit || 0
					stats.spd += t.stats.spd || 0
				}
			}
		}
		return { activeSets, stats }
	},
	getHeroEquipBonus(heroId) {
		const tot = { hp: 0, atk: 0, def: 0, crit: 0, spd: 0 }
		const eq = this.getEquipped(heroId)
		for (const slotId of Object.keys(eq)) {
			const itemId = eq[slotId]
			const def = resolveItemDef(itemId)
			if (!def?.stats) continue
			const mult = 1 + this.getEnhanceLevel(itemId) * 0.12
			tot.hp += Math.round((def.stats.hp || 0) * mult)
			tot.atk += Math.round((def.stats.atk || 0) * mult)
			tot.def += Math.round((def.stats.def || 0) * mult)
			tot.crit += Math.round((def.stats.crit || 0) * mult)
			tot.spd += Math.round((def.stats.spd || 0) * mult)
		}
		const setBonus = this.getHeroSetBonuses(heroId)
		tot.hp += setBonus.stats.hp
		tot.atk += setBonus.stats.atk
		tot.def += setBonus.stats.def
		tot.crit += setBonus.stats.crit
		tot.spd += setBonus.stats.spd
		const artLv = Number(state.artifactLevel || 0)
		if (artLv > 0) {
			tot.atk += artLv * 4
			tot.hp += artLv * 18
		}
		tot.power = Math.round(tot.hp * 2.5 + tot.atk * 18 + tot.def * 15 + tot.crit * 25 + tot.spd * 12)
		tot.activeSets = setBonus.activeSets
		return tot
	},
	getHeroEquipVisualLayers(heroId) {
		const pick = (slotId) => {
			const def = this.getEquippedItemDef(heroId, slotId)
			if (!def) return null
			return {
				id: def.id,
				name: def.name,
				icon: def.icon,
				rarity: def.rarity,
				auraColor: def.visual?.auraColor || null,
			}
		}
		return {
			vu_khi: pick('vu_khi'),
			ao: pick('ao'),
			mu: pick('mu'),
			canh: pick('canh'),
		}
	},
	getHeroVisual(heroId) {
		const ao = this.getEquippedItemDef(heroId, 'ao')
		const vk = this.getEquippedItemDef(heroId, 'vu_khi')
		return {
			armorName: ao?.name || null,
			weaponName: vk?.name || null,
			armorTint: ao?.visual?.armorTint || null,
			cssFilter: ao?.visual?.cssFilter || '',
			auraColor: vk?.visual?.auraColor || null,
			swordGlow: vk?.visual?.swordGlow || '',
		}
	},
	compareItem(heroId, itemDef) {
		if (!itemDef?.slot) return {}
		const cur = this.getEquippedItemDef(heroId, itemDef.slot)
		const keys = ['hp', 'atk', 'def', 'crit', 'spd']
		const diff = {}
		for (const k of keys) {
			diff[k] = (itemDef.stats?.[k] || 0) - (cur?.stats?.[k] || 0)
		}
		return diff
	},
	rollLoot(zone = 'truc_lam', isBoss = false, monster = null, dropBonus = 0) {
		const ZONE_LOOT = {
			son_mon: { mat: ['dao_hoa_lo', 'Đào Hoa Lộ'], bossItem: ['ngoc_son_mon', 'Sơn Môn Ngọc Bội'] },
			truc_lam: { mat: ['nl_truc_linh', 'Trúc Linh'], bossItem: ['kiem_truc_diep', 'Trúc Diệp Kiếm'] },
			tang_kinh_cac: { mat: ['nl_muc_co', 'Cổ Mặc Tinh'], bossItem: ['mu_co_ngu', 'Cổ Ngữ Quan'] },
			tuyet_son: { mat: ['nl_bang_tinh', 'Hàn Băng Tinh'], bossItem: ['giay_bang_phach', 'Băng Phách Ngoa'] },
			ma_vuc: { mat: ['nl_ma_hach', 'Huyết Ma Hạch'], bossItem: ['kiem_huyet_ma', 'Huyết Ma Đao'] },
			thien_gioi: { mat: ['nl_tien_lo', 'Cửu Thiên Tiên Lộ'], bossItem: ['canh_thien_quang', 'Thiên Quang Dực'] },
		}
		const tbl = ZONE_LOOT[zone] || ZONE_LOOT.truc_lam
		const matPair = monster?.lootTable?.material || tbl.mat
		const drops = [{ id: matPair[0], name: matPair[1], qty: isBoss ? 2 : 1 }]
		const chance = Math.min(0.95, (monster?.lootTable?.dropChance ?? 0.45) + Number(dropBonus || 0))
		if (isBoss) {
			drops.push({ id: tbl.bossItem[0], name: tbl.bossItem[1], qty: 1 })
		} else if (Math.random() < chance) {
			const bonus = monster?.lootTable?.bonusItem || ['dan_hoi_xuan', 'Hồi Xuân Đan']
			drops.push({ id: bonus[0], name: bonus[1], qty: 1 })
		} else if (Math.random() < 0.35) {
			drops.push({ id: 'nl_huyen_thiet', name: 'Huyền Thiết', qty: 1 })
		}
		if (monster?.lootTable?.vocabCrystal) {
			drops.push({ id: 'tinh_the_co_ngu', name: 'Tinh Thể Cổ Ngữ', qty: 1 })
		}
		drops.forEach((d) => this.addItem(d.id, d.qty))
		return drops
	},
}
