import { ZONE_SPEED } from '../balance.js'

// Dữ liệu 100 Quái vật & 5 Boss chia đều cho 5 vùng (mỗi vùng 19 quái thường + 1 Boss cuối)
export const ELEMENTS = ['Hỏa', 'Băng', 'Lôi', 'Độc', 'Kiếm'];

// Hỏa > Băng > Lôi > Độc > Hỏa (Kiếm trung lập)
export const ELEMENT_COUNTER = {
	Hỏa: 'Băng',
	Băng: 'Lôi',
	Lôi: 'Độc',
	Độc: 'Hỏa',
};

export function getElementMultiplier(attackerElem, defenderElem) {
	if (!attackerElem || !defenderElem || attackerElem === 'Kiếm' || defenderElem === 'Kiếm') return 1.0;
	return ELEMENT_COUNTER[attackerElem] === defenderElem ? 1.3 : 1.0;
}

const ZONE_DEFS = [
	{
		zone: 'truc_lam',
		zoneName: 'Trúc Lâm',
		bossName: 'Trúc Yêu Vương',
		bossElement: 'Độc',
		bossSprite: 'assets/monsters/boss_truc_yeu_vuong.png',
		sprites: ['assets/monsters/bamboo_snake.png', 'assets/monsters/carnivorous_plant.png'],
		baseHp: 85,
		baseAtk: 9,
		prefixes: ['Thanh Trúc', 'Lục Diệp', 'U Lâm', 'Mộc Linh', 'Tử Trúc'],
		types: ['Xà Yêu', 'Thụ Tinh', 'Hồ Ly', 'Mộc Khôi Lỗi', 'Phong Lang'],
	},
	{
		zone: 'tang_kinh_cac',
		zoneName: 'Tàng Kinh Các',
		bossName: 'Tàng Kinh Hộ Pháp',
		bossElement: 'Lôi',
		bossSprite: 'assets/monsters/boss_tang_kinh_ho_phap.png',
		sprites: ['assets/monsters/scroll_spirit.png', 'assets/monsters/ink_slime.png'],
		baseHp: 115,
		baseAtk: 12,
		prefixes: ['Cổ Tự', 'Kim Văn', 'Mặc Ảnh', 'Huyền Quyển', 'Thư Hồn'],
		types: ['Thư Linh', 'Hộ Vệ', 'Mực Quái', 'Cơ Quan Nhân', 'Ám Hồn'],
	},
	{
		zone: 'tuyet_son',
		zoneName: 'Tuyết Sơn',
		bossName: 'Băng Long',
		bossElement: 'Băng',
		bossSprite: 'assets/monsters/boss_bang_long.png',
		sprites: ['assets/monsters/frost_wolf.png', 'assets/monsters/ice_golem.png', 'assets/monsters/snow_yeti.png'],
		baseHp: 145,
		baseAtk: 15,
		prefixes: ['Hàn Băng', 'Tuyết Vực', 'Sương Mù', 'Bạch Lang', 'Lạnh Giá'],
		types: ['Tuyết Yêu', 'Băng Tinh', 'Sương Hồn', 'Bạch Hổ', 'Hàn Cốt'],
	},
	{
		zone: 'ma_vuc',
		zoneName: 'Ma Vực',
		bossName: 'Ma Long',
		bossElement: 'Hỏa',
		bossSprite: 'assets/monsters/boss_ma_long.png',
		sprites: ['assets/monsters/demon_soldier.png', 'assets/monsters/lava_hound.png'],
		baseHp: 180,
		baseAtk: 18,
		prefixes: ['Huyết Ma', 'Dung Nham', 'Hắc Ám', 'Liệt Hỏa', 'U Minh'],
		types: ['Ma Binh', 'Hỏa Quỷ', 'Ác Linh', 'Huyết Sát', 'Ma Tướng'],
	},
	{
		zone: 'thien_gioi',
		zoneName: 'Thiên Giới',
		bossName: 'Cổ Ngữ Thần Long',
		bossElement: 'Kiếm',
		bossSprite: 'assets/monsters/boss_co_ngu_than_long.png',
		sprites: ['assets/monsters/heaven_guard.png', 'assets/monsters/cloud_kirin.png'],
		baseHp: 220,
		baseAtk: 22,
		prefixes: ['Thiên Kiếp', 'Kim Quang', 'Thái Cổ', 'Ngọc Tiêu', 'Vân Hải'],
		types: ['Thiên Binh', 'Kim Giáp', 'Lôi Thú', 'Kiếm Linh', 'Thần Tướng'],
	},
];

const TRUC_LAM_V2_NAMES = [
	'Nhớt Trúc',
	'Sói Trúc',
	'Lợn Lòi',
	'Trúc Diệp Xà',
	'Nhện Độc',
	'Dơi Măng',
	'Hoa Ăn Thịt',
	'Mộc Linh',
	'Sơn Tặc',
	'Nấm Độc',
	'Trúc Quy',
	'Bọ Cạp Măng',
	'Thụ Nhãn',
	'Sứa Sương',
	'Ếch Trúc',
	'Cua Suối',
	'Sâu Măng',
	'Bướm Lá',
	'Rương Cổ Ma',
];

const TRUC_LAM_HD_SPRITES = {
	2: 'assets/monsters/tl_mob_soi_truc.png',
	4: 'assets/monsters/bamboo_snake.png',
	5: 'assets/monsters/tl_mob_nhen_doc.png',
	7: 'assets/monsters/carnivorous_plant.png',
	8: 'assets/monsters/tl_mob_moc_linh.png',
};

const AI_PATTERNS = ['melee', 'ranged', 'healer', 'tank'];
const ZONE_LOOT_MATS = {
	truc_lam: { id: 'nl_truc_linh', name: 'Trúc Linh', bonus: ['dan_hoi_xuan', 'Hồi Xuân Đan'] },
	tang_kinh_cac: { id: 'nl_muc_co', name: 'Cổ Mặc Tinh', bonus: ['bi_kip_co_ngu', 'Cuộn Cổ Ngữ Hiếm'] },
	tuyet_son: { id: 'nl_bang_tinh', name: 'Hàn Băng Tinh', bonus: ['dan_hoi_xuan', 'Hồi Xuân Đan'] },
	ma_vuc: { id: 'nl_ma_hach', name: 'Huyết Ma Hạch', bonus: ['nl_huyen_thiet', 'Huyền Thiết'] },
	thien_gioi: { id: 'nl_tien_lo', name: 'Cửu Thiên Tiên Lộ', bonus: ['bi_kip_co_ngu', 'Cuộn Cổ Ngữ Hiếm'] },
};

function resolveElementForMonster(baseElem, prefix, type, zone) {
	const label = `${prefix || ''} ${type || ''}`;
	if (/Hàn Băng|Băng|Tuyết|Sương|Lạnh Giá/.test(label)) return 'Băng';
	if (/Dung Nham|Liệt Hỏa|Hỏa/.test(label)) return 'Hỏa';
	if (/Lôi/.test(label)) return 'Lôi';
	if (/Độc|Xà/.test(label)) return 'Độc';
	if (/Kiếm/.test(label)) return 'Kiếm';
	return baseElem || (zone === 'tuyet_son' ? 'Băng' : 'Kiếm');
}

function resolveFxProfile(elem, zone) {
	if (elem === 'Hỏa') return 'fire';
	if (elem === 'Băng') return 'ice';
	if (elem === 'Lôi') return 'lightning';
	if (elem === 'Độc') return 'poison';
	if (zone === 'tuyet_son') return 'ice';
	if (zone === 'truc_lam') return 'poison';
	return 'shadow';
}

export const MONSTERS = [];

ZONE_DEFS.forEach((z, zIdx) => {
	// 19 quái thường mỗi vùng
	for (let i = 1; i <= 19; i++) {
		const prefix = z.prefixes[(i - 1) % z.prefixes.length];
		const type = z.types[Math.floor((i - 1) / 4) % z.types.length];
		const elem = resolveElementForMonster(ELEMENTS[(zIdx + i) % ELEMENTS.length], prefix, type, z.zone);
		const isTL = z.zone === 'truc_lam';
		const isTK = z.zone === 'tang_kinh_cac';
		const pixelId = isTL ? String(i).padStart(2, '0') : (isTK && i === 2 ? '02' : isTK && i === 8 ? '01' : (i % 2 === 0 ? '02' : '01'));
		const hdSprite = isTL
			? (TRUC_LAM_HD_SPRITES[i] || z.sprites[(i - 1) % z.sprites.length])
			: (isTK && i === 2 ? 'assets/monsters/ink_slime.png' : isTK && i === 5 ? 'assets/monsters/bamboo_snake.png' : isTK && i === 8 ? 'assets/monsters/scroll_spirit.png' : z.sprites[(i - 1) % z.sprites.length]);
		const pixelPath = isTK && i === 5
			? 'assets/monsters/quai_v2/truc_lam/04/di_chuyen.png'
			: `assets/monsters/quai_v2/${z.zone}/${pixelId}/di_chuyen.png`;
		let mobName = isTL ? TRUC_LAM_V2_NAMES[i - 1] : `${prefix} ${type} ${i}`;
		let aiPattern = AI_PATTERNS[(i - 1) % AI_PATTERNS.length];
		let finalElem = elem;
		let finalRole = aiPattern === 'ranged' ? 'Đánh xa' : aiPattern === 'healer' ? 'Hồi phục' : aiPattern === 'tank' ? 'Hộ vệ' : 'Áp sát';
		let customSkill = null;
		const zMat = ZONE_LOOT_MATS[z.zone] || ZONE_LOOT_MATS.truc_lam;
		let lootTable = {
			material: [zMat.id, zMat.name],
			bonusItem: zMat.bonus,
			dropChance: 0.48 + (i % 4) * 0.08,
			vocabCrystal: i % 3 === 0,
		};
		if (isTL && i === 2) {
			aiPattern = 'melee';
			finalRole = 'Đánh nhanh';
			lootTable = { material: ['nl_truc_linh', 'Trúc Linh'], bonusItem: ['go_linh', 'Gỗ Linh'], dropChance: 0.6, vocabCrystal: false };
		} else if (isTL && i === 5) {
			aiPattern = 'ranged';
			finalElem = 'Độc';
			finalRole = 'Gây hiệu ứng';
			lootTable = { material: ['nl_truc_linh', 'Trúc Linh'], bonusItem: ['dan_hoi_xuan', 'Hồi Xuân Đan'], dropChance: 0.55, vocabCrystal: false };
		} else if (isTL && i === 8) {
			aiPattern = 'healer';
			finalElem = 'Độc';
			finalRole = 'Hỗ trợ';
			lootTable = { material: ['go_linh', 'Gỗ Linh'], bonusItem: ['nl_truc_linh', 'Trúc Linh'], dropChance: 0.65, vocabCrystal: true };
		} else if (isTK && i === 2) {
			mobName = 'Thủy Linh';
			aiPattern = 'healer';
			finalElem = 'Băng';
			finalRole = 'Hồi phục';
			customSkill = 'Thủy Liệu Hồi Xuân';
			lootTable = { material: ['thuy_tinh', 'Thủy Tinh'], bonusItem: ['ngoc_nguyet', 'Ngọc Nguyệt'], dropChance: 0.62, vocabCrystal: false };
		} else if (isTK && i === 5) {
			mobName = 'Thủy Xà';
			aiPattern = 'ranged';
			finalElem = 'Băng';
			finalRole = 'Đánh nhanh';
			customSkill = 'Thủy Tiễn Làm Chậm';
			lootTable = { material: ['thuy_tinh', 'Thủy Tinh'], bonusItem: ['dan_hoi_xuan', 'Hồi Xuân Đan'], dropChance: 0.58, vocabCrystal: false };
		} else if (isTK && i === 8) {
			mobName = 'Thủy Quỷ';
			aiPattern = 'melee';
			finalElem = 'Độc';
			finalRole = 'Phục kích';
			customSkill = 'Ám Triều Trói Chân';
			lootTable = { material: ['ngoc_nguyet', 'Ngọc Nguyệt'], bonusItem: ['tinh_the_co_ngu', 'Tinh Thể Cổ Ngữ'], dropChance: 0.68, vocabCrystal: true };
		}
		const fxProfile = isTK && i === 8 ? 'shadow' : resolveFxProfile(finalElem, z.zone);
		MONSTERS.push({
			id: `${z.zone}_m${i}`,
			name: mobName,
			zone: z.zone,
			zoneName: z.zoneName,
			tier: zIdx + 1,
			isBoss: false,
			element: finalElem,
			role: finalRole,
			aiPattern,
			fxProfile,
			lootTable,
			hp: z.baseHp + i * 6,
			attack: z.baseAtk + Math.floor(i * 0.6),
			speed: (ZONE_SPEED[z.zone]?.base || 85) + (i % 6) * 4,
			expReward: 18 + zIdx * 10 + i * 2,
			stoneReward: 10 + zIdx * 6 + i,
			skillName: customSkill || (fxProfile === 'ice' ? 'Băng Trùy Kích' : fxProfile === 'fire' ? 'Hỏa Cầu Bạo' : fxProfile === 'lightning' ? 'Thiên Lôi Giáng' : fxProfile === 'poison' ? 'Độc Diệp Trận' : 'Ảnh Kiếm Trảm'),
			sprite: hdSprite,
			hdSprite,
			pixelId,
			pixelPath,
			pixelSize: 64,
		});
	}

	// 1 Boss cuối mỗi vùng (100% có spritesheet bước đi/vỗ cánh 4 khung pixel 128x128 trên map!)
	const bossMat = ZONE_LOOT_MATS[z.zone] || ZONE_LOOT_MATS.truc_lam;
	MONSTERS.push({
		id: `${z.zone}_boss`,
		name: z.bossName,
		zone: z.zone,
		zoneName: z.zoneName,
		tier: zIdx + 1,
		isBoss: true,
		element: z.bossElement,
		role: 'Boss Cuồng Nộ',
		aiPattern: 'boss',
		fxProfile: resolveFxProfile(z.bossElement, z.zone),
		lootTable: {
			material: [bossMat.id, bossMat.name],
			bonusItem: bossMat.bonus,
			dropChance: 1.0,
			vocabCrystal: true,
		},
		hp: z.baseHp * 3 + 120,
		attack: Math.round(z.baseAtk * 1.65),
		speed: ZONE_SPEED[z.zone]?.boss || 105,
		expReward: 150 + zIdx * 80,
		stoneReward: 100 + zIdx * 50,
		skillName: `${z.bossName} Tuyệt Kỹ`,
		hasHalfHpShield: true,
		sprite: z.bossSprite,
		hdSprite: z.bossSprite,
		pixelId: '20',
		pixelPath: `assets/monsters/quai_v2/${z.zone}/20/di_chuyen.png`,
		pixelSize: 128,
	});
});

export const REGULAR_MONSTERS = MONSTERS.filter((m) => !m.isBoss);
export const BOSSES = MONSTERS.filter((m) => m.isBoss);
export const MONSTERS_BY_ZONE = ZONE_DEFS.reduce((acc, z) => {
	acc[z.zone] = MONSTERS.filter((m) => m.zone === z.zone);
	return acc;
}, {});

// Boss đặc biệt của Động Phủ Vô Danh (tách riêng giữ nguyên MONSTERS_BY_ZONE.truc_lam.length === 20)
export const BOSS_THANH_TRUC_XA_VUONG = {
	id: 'boss_thanh_truc_xa_vuong',
	name: 'Thanh Trúc Xà Vương',
	zone: 'truc_lam',
	zoneName: 'Trúc Lâm',
	tier: 2,
	isBoss: true,
	element: 'Độc',
	role: 'Boss Độc Khí',
	aiPattern: 'boss',
	fxProfile: 'poison',
	specialSkill: 'Dây Leo & Độc Khí',
	skillName: 'Vạn Đằng Độc Khí',
	hasHalfHpShield: true,
	hp: 460,
	attack: 26,
	atk: 26,
	speed: 102,
	expReward: 220,
	stoneReward: 150,
	lootTable: {
		material: ['nl_truc_linh', 'Trúc Linh'],
		bonusItem: ['kiem_thanh_truc', 'Thanh Trúc Kiếm'],
		dropChance: 1.0,
		vocabCrystal: true,
	},
	sprite: 'assets/monsters/boss_thanh_truc_xa_vuong.png',
	hdSprite: 'assets/monsters/boss_thanh_truc_xa_vuong.png',
	pixelId: '20',
	pixelPath: 'assets/monsters/quai_v2/truc_lam/20/di_chuyen.png',
	pixelSize: 128,
};

// Boss đặc biệt của Tâm Hồ (Hồ Nguyệt — tách riêng giữ nguyên MONSTERS_BY_ZONE.tang_kinh_cac.length === 20)
export const BOSS_NGUYET_GIAO = {
	id: 'boss_nguyet_giao',
	name: 'Nguyệt Giao',
	zone: 'tang_kinh_cac',
	zoneName: 'Tàng Kinh Các · Hồ Nguyệt',
	tier: 3,
	isBoss: true,
	element: 'Băng',
	role: 'Boss Sóng & Ảo Ảnh',
	aiPattern: 'boss',
	fxProfile: 'ice',
	specialSkill: 'Sóng Diện Rộng & Ảo Ảnh',
	skillName: 'Nguyệt Triều Ảo Ảnh',
	hasHalfHpShield: true,
	hp: 620,
	attack: 32,
	atk: 32,
	speed: 108,
	expReward: 320,
	stoneReward: 210,
	lootTable: {
		material: ['ngoc_nguyet', 'Ngọc Nguyệt'],
		bonusItem: ['ao_thuy_ngoc', 'Thủy Ngọc Chiến Bào'],
		dropChance: 1.0,
		vocabCrystal: true,
	},
	sprite: 'assets/monsters/boss_bang_long.png',
	hdSprite: 'assets/monsters/boss_bang_long.png',
	pixelId: '20',
	pixelPath: 'assets/monsters/quai_v2/tang_kinh_cac/20/di_chuyen.png',
	pixelSize: 128,
};
