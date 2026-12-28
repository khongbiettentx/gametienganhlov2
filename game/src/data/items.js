// Dữ liệu 100 Vật phẩm (10 nhóm × 10 món, đủ 4 độ hiếm: Thường, Hiếm, Sử thi, Huyền thoại)
export const RARITIES = ['Thường', 'Hiếm', 'Sử thi', 'Huyền thoại'];

export const ITEM_CATEGORIES = [
	{ key: 'dan_duoc', name: 'Đan Dược', effect: 'heal_hp', icon: 'assets/items/thuoc.png', group: 'thuoc', prefixes: ['Hồi Xuân', 'Tụ Linh', 'Bổ Khí', 'Cửu Chuyển', 'Thiên Nguyên'] },
	{ key: 'bua_chu', name: 'Bùa Chú', effect: 'shield', icon: 'assets/items/bi_kip.png', group: 'nguyen_lieu', prefixes: ['Hộ Thân', 'Kim Cương', 'Phá Tà', 'Lôi Ấn', 'Thái Cực'] },
	{ key: 'kiem_phap', name: 'Kiếm Pháp', effect: 'atk_boost', icon: 'assets/items/kiem.png', group: 'trang_bi', prefixes: ['Thanh Phong', 'Lăng Ba', 'Vạn Kiếm', 'Thiên Ngoại', 'Truy Hồn'] },
	{ key: 'linh_thao', name: 'Linh Thảo', effect: 'spirit_regen', icon: 'assets/items/linh_thao.png', group: 'nguyen_lieu', prefixes: ['Ngân Diệp', 'Tử Chi', 'Băng Tâm', 'Hỏa Liên', 'Thiên Sơn'] },
	{ key: 'thu_hon', name: 'Thú Hồn', effect: 'crit_boost', icon: 'assets/items/binh_khi.png', group: 'trang_bi', prefixes: ['Bạch Hổ', 'Thanh Long', 'Chu Tước', 'Huyền Vũ', 'Kỳ Lân'] },
	{ key: 'khoang_thach', name: 'Khoáng Thạch', effect: 'forge_mat', icon: 'assets/items/khoang_thach.png', group: 'nguyen_lieu', prefixes: ['Huyền Thiết', 'Tinh Ngân', 'Xích Đồng', 'Thái Ất', 'Thần Kim'] },
	{ key: 'co_ngu_quyen', name: 'Cổ Ngữ Quyển', effect: 'exp_boost', icon: 'assets/items/bi_kip.png', group: 'nguyen_lieu', prefixes: ['Sơ Giải', 'Thông Thiên', 'Vạn Ngữ', 'Bí Điển', 'Chân Kinh'] },
	{ key: 'phap_bao', name: 'Pháp Bảo', effect: 'elem_boost', icon: 'assets/items/trang_suc.png', group: 'trang_bi', prefixes: ['Linh Châu', 'Hồ Lô', 'Ngọc Bội', 'Bảo Kính', 'Cửu Đỉnh'] },
	{ key: 'giap_tru', name: 'Giáp Trụ', effect: 'max_hp', icon: 'assets/items/ao.png', group: 'trang_bi', prefixes: ['Lân Giáp', 'Huyền Bào', 'Kim Ti', 'Thần Vũ', 'Bất Diệt'] },
	{ key: 'thien_tai', name: 'Thiên Tài', effect: 'all_stats', icon: 'assets/items/mu.png', group: 'thuoc', prefixes: ['Thiên Lộ', 'Long Tủy', 'Phượng Huyết', 'Tiên Quả', 'Hỗn Độn'] },
];

const RARITY_MULT = {
	Thường: 1,
	Hiếm: 2,
	'Sử thi': 4,
	'Huyền thoại': 8,
};

export const ITEMS = [];

ITEM_CATEGORIES.forEach((cat, cIdx) => {
	for (let i = 1; i <= 10; i++) {
		const rarity =
			i <= 4 ? 'Thường' : i <= 7 ? 'Hiếm' : i <= 9 ? 'Sử thi' : 'Huyền thoại';
		const prefix = cat.prefixes[(i - 1) % cat.prefixes.length];
		const tierTag = i <= 4 ? `Cấp ${i}` : i <= 7 ? `Tinh Phẩm ${i - 4}` : i <= 9 ? `Tuyệt Phẩm ${i - 7}` : 'Chí Tôn';
		const mult = RARITY_MULT[rarity];
		ITEMS.push({
			id: `${cat.key}_${i}`,
			name: `${prefix} ${cat.name} (${tierTag})`,
			category: cat.key,
			categoryName: cat.name,
			group: cat.group,
			icon: cat.icon,
			rarity,
			effect: cat.effect,
			value: (10 + cIdx * 2 + i * 3) * mult,
			price: (25 + i * 10) * mult,
			desc: `${cat.name} phẩm chất ${rarity} — tăng hiệu quả ${cat.effect}.`,
		});
	}
});

export const ITEMS_BY_RARITY = RARITIES.reduce((acc, r) => {
	acc[r] = ITEMS.filter((it) => it.rarity === r);
	return acc;
}, {});
