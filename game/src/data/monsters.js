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
	if (ELEMENT_COUNTER[attackerElem] === defenderElem) return 1.3;
	if (ELEMENT_COUNTER[defenderElem] === attackerElem) return 0.85;
	return 1.0;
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
	3: 'assets/v3/wildlife/v3_wild_boar.png',
	4: 'assets/monsters/bamboo_snake.png',
	5: 'assets/monsters/tl_mob_nhen_doc.png',
	7: 'assets/monsters/carnivorous_plant.png',
	8: 'assets/monsters/tl_mob_moc_linh.png',
	9: 'assets/v3/monsters/v3_mob_bandit.png',
	16: 'assets/v3/wildlife/v3_wild_lake_crab.png',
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

// 9 nhóm hiệu ứng chiến đấu riêng biệt theo loài quái / Boss (M5)
export const MONSTER_COMBAT_FX_ARCHETYPES = {
	boar: { archetype: 'boar', attackVfx: 'dash-strike', projectile: 'dust_charge', hitVfx: 'hit-spark', deathVfx: 'dust_burst', sfx: 'boar', color: '#c28554', style: 'melee' },
	blade: { archetype: 'blade', attackVfx: 'heavy-cleave', projectile: null, hitVfx: 'crit-hit', deathVfx: 'dark_smoke', sfx: 'blade', color: '#dc2626', style: 'melee' },
	claw: { archetype: 'claw', attackVfx: 'double-slash', projectile: 'claw_rake', hitVfx: 'hit-spark', deathVfx: 'frost_dust', sfx: 'claw', color: '#bae6fd', style: 'melee' },
	slam: { archetype: 'slam', attackVfx: 'heavy-cleave', projectile: 'shockwave', hitVfx: 'crit-hit', deathVfx: 'rock_shards', sfx: 'slam', color: '#d6b27c', style: 'melee' },
	venom: { archetype: 'venom', attackVfx: 'poison-cloud', projectile: 'venom_glob', hitVfx: 'poison-cloud', deathVfx: 'poison_mist', sfx: 'venom', color: '#84cc16', style: 'ranged' },
	water: { archetype: 'water', attackVfx: 'energy-disc', projectile: 'water_jet', hitVfx: 'hit-spark', deathVfx: 'water_bubbles', sfx: 'water', color: '#2dd4bf', style: 'ranged' },
	ice: { archetype: 'ice', attackVfx: 'dagger-flurry', projectile: 'ice_spikes', hitVfx: 'crit-hit', deathVfx: 'crystal_shatter', sfx: 'ice', color: '#7dd3fc', style: 'ranged' },
	fire: { archetype: 'fire', attackVfx: 'fire-tornado', projectile: 'fireball', hitVfx: 'fire-ring', deathVfx: 'ember_ash', sfx: 'fire', color: '#f97316', style: 'ranged' },
	thunder: { archetype: 'thunder', attackVfx: 'lightning-strike', projectile: 'lightning_bolt', hitVfx: 'crit-hit', deathVfx: 'gold_sparks', sfx: 'thunder', color: '#fde047', style: 'ranged' },
};

export function resolveMonsterCombatFx(mob) {
	if (mob?.combatFx?.archetype && mob.combatFx.attackVfx && mob.combatFx.sfx) {
		return { ...mob.combatFx };
	}
	const key = `${mob?.id || ''} ${mob?.catalogId || ''} ${mob?.name || ''}`;
	let arch = null;
	if (/wild_boar|Lợn/i.test(key)) arch = 'boar';
	else if (/bandit|crypt_brute|skeleton_knight|boss_bandit_lord|Ma Đao|Sơn Tặc|Cốt/i.test(key)) arch = 'blade';
	else if (/grey_wolf|snow_wolf|boss_white_tiger|Sói|Hổ/i.test(key)) arch = 'claw';
	else if (/monkey|boss_stone_golem|Hầu|Khỉ|Thạch|Hộ Vệ Đá/i.test(key)) arch = 'slam';
	else if (/bamboo_snake|giant_spider|Rắn|Xà|Nhện|Hoa Ăn Thịt|Nhớt|Độc|Thụ|Nấm|Bọ Cạp|Sâu/i.test(key)) arch = 'venom';
	else if (/lake_crab|water_wraith|boss_moon_dragon|boss_nguyet_giao|Cua|Thủy|Nguyệt Giao|Ếch|Sứa|Hồ/i.test(key)) arch = 'water';
	else if (/ice_golem|boss_ice_yeti|boss_bang_long|Băng|Tuyết|Yeti|Sương|Hàn/i.test(key)) arch = 'ice';
	else if (/fire_imp|boss_demon_lord|boss_ma_long|Hỏa|Dung Nham|Liệt Diễm|Ma Long|Huyết/i.test(key)) arch = 'fire';
	else if (/golden_guard|boss_golden_dragon|boss_co_ngu_than_long|Lôi|Kim|Thiên|Thần|Cổ Ngữ/i.test(key)) arch = 'thunder';
	else if (mob?.element === 'Hỏa' || mob?.zone === 'ma_vuc') arch = 'fire';
	else if (mob?.element === 'Băng' || mob?.zone === 'tuyet_son') arch = 'ice';
	else if (mob?.element === 'Lôi' || mob?.zone === 'thien_gioi') arch = 'thunder';
	else if (mob?.element === 'Độc' || mob?.zone === 'truc_lam') arch = 'venom';
	else if (mob?.zone === 'tang_kinh_cac') arch = 'water';
	else arch = 'blade';
	return { ...MONSTER_COMBAT_FX_ARCHETYPES[arch] };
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
		const mobObj = {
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
		};
		mobObj.combatFx = resolveMonsterCombatFx(mobObj);
		MONSTERS.push(mobObj);
	}

	// 1 Boss cuối mỗi vùng (100% có spritesheet bước đi/vỗ cánh 4 khung pixel 128x128 trên map!)
	const bossMat = ZONE_LOOT_MATS[z.zone] || ZONE_LOOT_MATS.truc_lam;
	const bossObj = {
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
	};
	bossObj.combatFx = resolveMonsterCombatFx(bossObj);
	MONSTERS.push(bossObj);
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
	combatFx: { ...MONSTER_COMBAT_FX_ARCHETYPES.venom },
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
	combatFx: { ...MONSTER_COMBAT_FX_ARCHETYPES.water },
};

// Bộ quái vật & 7 Boss chuẩn 1:1 theo 7 video bản đồ (Scenic Map v3)
function mkV3Mob({ id, name, zone, zoneName, element, hp, atk, speed = 100, tier = 1, isBoss = false, sprite, fxProfile = 'fire', combatFxKey = null, role = 'Tấn Công', aiPattern = null, expReward = 65, stoneReward = 40, specialSkill = '' }) {
	const mob = {
		id, name, zone, zoneName, tier, isBoss, element, role,
		aiPattern: aiPattern || (isBoss ? 'boss' : 'melee'),
		fxProfile, specialSkill, skillName: specialSkill || 'Đòn Đánh Cổ Ngữ',
		hasHalfHpShield: isBoss,
		hp, attack: atk, atk, speed, expReward, stoneReward,
		sprite, hdSprite: sprite,
		pixelPath: sprite, pixelSize: isBoss ? 128 : 64,
		lootTable: { material: [zone === 'ma_vuc' ? 'nl_ma_hach' : zone === 'tuyet_son' ? 'nl_bang_tinh' : zone === 'thien_gioi' ? 'nl_tien_lo' : 'nl_truc_linh', 'Nguyên Liệu Hiếm'], dropChance: isBoss ? 1.0 : 0.45, vocabCrystal: isBoss },
	};
	mob.combatFx = combatFxKey && MONSTER_COMBAT_FX_ARCHETYPES[combatFxKey]
		? { ...MONSTER_COMBAT_FX_ARCHETYPES[combatFxKey] }
		: resolveMonsterCombatFx(mob);
	return mob;
}

export const V3_VIDEO_ROSTER = {
	// Làng Khởi Đầu
	wild_boar: mkV3Mob({ id: 'v3_wild_boar', name: 'Lợn Rừng', zone: 'lang_khoi_dau', zoneName: 'Làng Khởi Đầu', element: 'Độc', role: 'Đỡ đòn', aiPattern: 'tank', hp: 78, atk: 9, sprite: 'assets/v3/wildlife/v3_wild_boar.png', fxProfile: 'poison', combatFxKey: 'boar', expReward: 42, stoneReward: 24 }),
	bandit: mkV3Mob({ id: 'v3_mob_bandit', name: 'Sơn Tặc', zone: 'lang_khoi_dau', zoneName: 'Làng Khởi Đầu', element: 'Kiếm', role: 'Đơn mục tiêu', aiPattern: 'melee', hp: 96, atk: 12, sprite: 'assets/v3/monsters/v3_mob_bandit.png', fxProfile: 'shadow', combatFxKey: 'blade', expReward: 55, stoneReward: 34 }),
	boss_bandit_lord: mkV3Mob({ id: 'v3_boss_bandit_lord', name: 'Thủ Lĩnh Sơn Tặc', zone: 'lang_khoi_dau', zoneName: 'Làng Khởi Đầu', element: 'Hỏa', tier: 1, isBoss: true, hp: 320, atk: 20, speed: 98, sprite: 'assets/v3/bosses/v3_boss_bandit_lord.png', fxProfile: 'fire', combatFxKey: 'blade', role: 'Boss Sơn Trại', specialSkill: 'Cuồng Phủ Phá Trận', expReward: 160, stoneReward: 110 }),
	// Sơn Môn
	grey_wolf: mkV3Mob({ id: 'v3_grey_wolf', name: 'Sói Xám Núi Đá', zone: 'son_mon', zoneName: 'Sơn Môn', element: 'Kiếm', role: 'Đánh nhanh', aiPattern: 'melee', hp: 112, atk: 13, speed: 108, sprite: 'assets/v3/wildlife/v3_wild_grey_wolf.png', fxProfile: 'shadow', combatFxKey: 'claw', expReward: 62, stoneReward: 38 }),
	monkey: mkV3Mob({ id: 'v3_monkey', name: 'Hầu Yêu Cầu Dây', zone: 'son_mon', zoneName: 'Sơn Môn', element: 'Lôi', role: 'Đánh nhanh', aiPattern: 'ranged', hp: 104, atk: 12, speed: 114, sprite: 'assets/v3/wildlife/v3_wild_monkey.png', fxProfile: 'lightning', combatFxKey: 'slam', expReward: 60, stoneReward: 36 }),
	boss_stone_golem: mkV3Mob({ id: 'v3_boss_stone_golem', name: 'Thạch Khổng Lồ', zone: 'son_mon', zoneName: 'Sơn Môn', element: 'Hỏa', tier: 2, isBoss: true, hp: 410, atk: 24, speed: 88, sprite: 'assets/v3/bosses/v3_boss_stone_golem.png', fxProfile: 'fire', combatFxKey: 'slam', role: 'Boss Hộ Sơn', specialSkill: 'Địa Chấn Bàn Thạch', expReward: 210, stoneReward: 145 }),
	// Trúc Lâm
	bamboo_snake: mkV3Mob({ id: 'v3_mob_bamboo_snake', name: 'Rắn Lục Trúc Lâm', zone: 'truc_lam', zoneName: 'Trúc Lâm', element: 'Độc', role: 'Đơn mục tiêu', aiPattern: 'ranged', hp: 128, atk: 15, speed: 106, sprite: 'assets/v3/monsters/v3_mob_bamboo_snake.png', fxProfile: 'poison', combatFxKey: 'venom', expReward: 74, stoneReward: 46 }),
	giant_spider: mkV3Mob({ id: 'v3_mob_giant_spider', name: 'Nhện Độc Động Tối', zone: 'truc_lam', zoneName: 'Trúc Lâm', element: 'Độc', role: 'Hỗ trợ', aiPattern: 'healer', hp: 142, atk: 17, speed: 104, sprite: 'assets/v3/monsters/v3_mob_giant_spider.png', fxProfile: 'poison', combatFxKey: 'venom', expReward: 84, stoneReward: 52 }),
	boss_white_tiger: mkV3Mob({ id: 'v3_boss_white_tiger', name: 'Bạch Hổ Linh Vương', zone: 'truc_lam', zoneName: 'Trúc Lâm', element: 'Lôi', tier: 2, isBoss: true, hp: 500, atk: 28, speed: 112, sprite: 'assets/v3/bosses/v3_boss_white_tiger.png', fxProfile: 'lightning', combatFxKey: 'claw', role: 'Boss Linh Hồn', specialSkill: 'Hồn Viêm Bạch Hổ', expReward: 260, stoneReward: 175 }),
	// Hồ Nguyệt
	lake_crab: mkV3Mob({ id: 'v3_lake_crab', name: 'Cua Tinh Đầm Sen', zone: 'tang_kinh_cac', zoneName: 'Hồ Nguyệt', element: 'Băng', role: 'Đỡ đòn', aiPattern: 'tank', hp: 156, atk: 18, speed: 94, sprite: 'assets/v3/wildlife/v3_wild_lake_crab.png', fxProfile: 'ice', combatFxKey: 'water', expReward: 92, stoneReward: 58 }),
	water_wraith: mkV3Mob({ id: 'v3_water_wraith', name: 'Thủy Hồn Ánh Trăng', zone: 'tang_kinh_cac', zoneName: 'Hồ Nguyệt', element: 'Lôi', role: 'Hỗ trợ', aiPattern: 'healer', hp: 168, atk: 20, speed: 110, sprite: 'assets/v3/wildlife/v3_wild_water_wraith.png', fxProfile: 'ice', combatFxKey: 'water', expReward: 102, stoneReward: 64 }),
	boss_moon_dragon: mkV3Mob({ id: 'v3_boss_moon_dragon', name: 'Nguyệt Giao Long', zone: 'tang_kinh_cac', zoneName: 'Hồ Nguyệt', element: 'Băng', tier: 3, isBoss: true, hp: 640, atk: 33, speed: 110, sprite: 'assets/v3/bosses/v3_boss_moon_dragon.png', fxProfile: 'ice', combatFxKey: 'water', role: 'Boss Thủy Vực', specialSkill: 'Nguyệt Triều Phá Lãng', expReward: 340, stoneReward: 225 }),
	// Tuyết Sơn
	snow_wolf: mkV3Mob({ id: 'v3_snow_wolf', name: 'Sói Tuyết', zone: 'tuyet_son', zoneName: 'Tuyết Sơn', element: 'Băng', role: 'Đánh nhanh', aiPattern: 'melee', hp: 190, atk: 22, speed: 114, sprite: 'assets/v3/wildlife/v3_wild_snow_wolf.png', fxProfile: 'ice', combatFxKey: 'claw', expReward: 118, stoneReward: 74 }),
	ice_golem: mkV3Mob({ id: 'v3_mob_ice_golem', name: 'Băng Cự Nhân', zone: 'tuyet_son', zoneName: 'Tuyết Sơn', element: 'Băng', role: 'Đỡ đòn', aiPattern: 'tank', hp: 228, atk: 25, speed: 84, sprite: 'assets/v3/monsters/v3_mob_ice_golem.png', fxProfile: 'ice', combatFxKey: 'ice', expReward: 136, stoneReward: 88 }),
	boss_ice_yeti: mkV3Mob({ id: 'v3_boss_ice_yeti', name: 'Tuyết Quái Vương', zone: 'tuyet_son', zoneName: 'Tuyết Sơn', element: 'Băng', tier: 4, isBoss: true, hp: 760, atk: 38, speed: 104, sprite: 'assets/v3/bosses/v3_boss_ice_yeti.png', fxProfile: 'ice', combatFxKey: 'ice', role: 'Boss Hang Băng', specialSkill: 'Bạo Phong Hàn Băng', expReward: 420, stoneReward: 280 }),
	// Ma Vực
	fire_imp: mkV3Mob({ id: 'v3_mob_fire_imp', name: 'Hỏa Quỷ Dung Nham', zone: 'ma_vuc', zoneName: 'Ma Vực', element: 'Hỏa', role: 'Đánh nhanh', aiPattern: 'ranged', hp: 240, atk: 27, speed: 112, sprite: 'assets/v3/monsters/v3_mob_fire_imp.png', fxProfile: 'fire', combatFxKey: 'fire', expReward: 152, stoneReward: 98 }),
	skeleton_knight: mkV3Mob({ id: 'v3_mob_skeleton_knight', name: 'Cốt Kỵ Binh', zone: 'ma_vuc', zoneName: 'Ma Vực', element: 'Độc', role: 'Đỡ đòn', aiPattern: 'tank', hp: 265, atk: 29, speed: 98, sprite: 'assets/v3/monsters/v3_mob_skeleton_knight.png', fxProfile: 'shadow', combatFxKey: 'blade', expReward: 168, stoneReward: 108 }),
	crypt_brute: mkV3Mob({ id: 'v3_mob_crypt_brute', name: 'Ma Đao Thủ', zone: 'ma_vuc', zoneName: 'Ma Vực', element: 'Hỏa', role: 'Đơn mục tiêu', aiPattern: 'melee', hp: 290, atk: 31, speed: 92, sprite: 'assets/v3/monsters/v3_mob_crypt_brute.png', fxProfile: 'shadow', combatFxKey: 'blade', expReward: 185, stoneReward: 120 }),
	boss_demon_lord: mkV3Mob({ id: 'v3_boss_demon_lord', name: 'Ma Vương Liệt Diễm', zone: 'ma_vuc', zoneName: 'Ma Vực', element: 'Hỏa', tier: 5, isBoss: true, hp: 680, atk: 32, speed: 112, sprite: 'assets/v3/bosses/v3_boss_demon_lord.png', fxProfile: 'fire', combatFxKey: 'fire', role: 'Boss Ma Điện', specialSkill: 'Liệt Diễm Ma Kiếm', expReward: 540, stoneReward: 360 }),
	// Thần Giới
	golden_guard: mkV3Mob({ id: 'v3_golden_guard', name: 'Kim Giáp Thần Binh', zone: 'thien_gioi', zoneName: 'Thần Giới', element: 'Lôi', role: 'Đỡ đòn', aiPattern: 'tank', hp: 315, atk: 34, speed: 108, sprite: 'assets/v3/wildlife/v3_wild_golden_guard.png', fxProfile: 'lightning', combatFxKey: 'thunder', expReward: 210, stoneReward: 140 }),
	boss_golden_dragon: mkV3Mob({ id: 'v3_boss_golden_dragon', name: 'Cổ Ngữ Thần Long', zone: 'thien_gioi', zoneName: 'Thần Giới', element: 'Kiếm', tier: 5, isBoss: true, hp: 1120, atk: 50, speed: 118, sprite: 'assets/v3/bosses/v3_boss_golden_dragon.png', fxProfile: 'lightning', combatFxKey: 'thunder', role: 'Boss Thiên Cung', specialSkill: 'Thiên Lôi Long Ngâm', expReward: 720, stoneReward: 480 }),
};
