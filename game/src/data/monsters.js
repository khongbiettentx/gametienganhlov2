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
		sprites: ['assets/monsters/scroll_spirit.png'],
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
		sprites: ['assets/monsters/frost_wolf.png', 'assets/monsters/ice_golem.png'],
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
		sprites: ['assets/monsters/demon_soldier.png'],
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
		sprites: ['assets/monsters/heaven_guard.png'],
		baseHp: 220,
		baseAtk: 22,
		prefixes: ['Thiên Kiếp', 'Kim Quang', 'Thái Cổ', 'Ngọc Tiêu', 'Vân Hải'],
		types: ['Thiên Binh', 'Kim Giáp', 'Lôi Thú', 'Kiếm Linh', 'Thần Tướng'],
	},
];

const TRUC_LAM_V2_NAMES = [
	'Nhớt Trúc',
	'Sói Rừng',
	'Lợn Lòi',
	'Trúc Diệp Xà',
	'Nhện Trúc',
	'Dơi Măng',
	'Hoa Ăn Thịt',
	'Thạch Nhân Rêu',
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
	2: 'assets/monsters/frost_wolf.png',
	4: 'assets/monsters/bamboo_snake.png',
	7: 'assets/monsters/carnivorous_plant.png',
};

export const MONSTERS = [];

ZONE_DEFS.forEach((z, zIdx) => {
	// 19 quái thường mỗi vùng
	for (let i = 1; i <= 19; i++) {
		const prefix = z.prefixes[(i - 1) % z.prefixes.length];
		const type = z.types[Math.floor((i - 1) / 4) % z.types.length];
		const elem = ELEMENTS[(zIdx + i) % ELEMENTS.length];
		const isTL = z.zone === 'truc_lam';
		const pixelId = isTL ? String(i).padStart(2, '0') : null;
		const hdSprite = isTL
			? (TRUC_LAM_HD_SPRITES[i] || z.sprites[(i - 1) % z.sprites.length])
			: z.sprites[(i - 1) % z.sprites.length];
		const pixelPath = isTL ? `assets/monsters/quai_v2/truc_lam/${pixelId}/di_chuyen.png` : null;
		MONSTERS.push({
			id: `${z.zone}_m${i}`,
			name: isTL ? TRUC_LAM_V2_NAMES[i - 1] : `${prefix} ${type} ${i}`,
			zone: z.zone,
			zoneName: z.zoneName,
			tier: zIdx + 1,
			isBoss: false,
			element: elem,
			hp: z.baseHp + i * 6,
			attack: z.baseAtk + Math.floor(i * 0.6),
			speed: (ZONE_SPEED[z.zone]?.base || 85) + (i % 6) * 4,
			expReward: 18 + zIdx * 10 + i * 2,
			stoneReward: 10 + zIdx * 6 + i,
			skillName: `${elem} Kích`,
			sprite: hdSprite,
			hdSprite,
			pixelId,
			pixelPath,
			pixelSize: isTL ? 64 : null,
		});
	}

	// 1 Boss cuối mỗi vùng
	const isTLBoss = z.zone === 'truc_lam';
	MONSTERS.push({
		id: `${z.zone}_boss`,
		name: z.bossName,
		zone: z.zone,
		zoneName: z.zoneName,
		tier: zIdx + 1,
		isBoss: true,
		element: z.bossElement,
		hp: z.baseHp * 3 + 120,
		attack: Math.round(z.baseAtk * 1.65),
		speed: ZONE_SPEED[z.zone]?.boss || 105,
		expReward: 150 + zIdx * 80,
		stoneReward: 100 + zIdx * 50,
		skillName: `${z.bossName} Tuyệt Kỹ`,
		hasHalfHpShield: true,
		sprite: z.bossSprite,
		hdSprite: z.bossSprite,
		pixelId: isTLBoss ? '20' : null,
		pixelPath: isTLBoss ? 'assets/monsters/quai_v2/truc_lam/20/di_chuyen.png' : null,
		pixelSize: isTLBoss ? 128 : null,
	});
});

export const REGULAR_MONSTERS = MONSTERS.filter((m) => !m.isBoss);
export const BOSSES = MONSTERS.filter((m) => m.isBoss);
export const MONSTERS_BY_ZONE = ZONE_DEFS.reduce((acc, z) => {
	acc[z.zone] = MONSTERS.filter((m) => m.zone === z.zone);
	return acc;
}, {});
