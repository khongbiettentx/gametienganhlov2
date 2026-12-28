// Bảng số liệu cân bằng (tách riêng để dễ chỉnh sau khi chơi thử)
export const SPIRIT_CONFIG = {
	start: 0,
	max: 9,
	gainBasicCorrect: 1,
	streakBonusAt: 3,
	streakBonusGain: 1,
	costSkill1: 2,
	costSkill2: 3,
	costSkill3: 5,
}

export const SKILL_MULTS = {
	basic_wrong: 0.4,
	basic_correct: 0.7,
	skill_1: 1.3,
	skill_2: 2.0,
	skill_3: 3.0,
	guardDmgMult: 0.5,
	elementCounterMult: 1.3,
}

export const TU_COSTS = {
	basic: 100,
	skill_1: 130,
	skill_2: 180,
	skill_3: 250,
	guard: 60,
	potion: 60,
	enemy: 110,
}

export const HERO_BALANCE = {
	hero_1: { element: 'Kiếm', hp: 120, attack: 22, speed: 105, critBonus: 14 },
	hero_2: { element: 'Lôi', hp: 160, attack: 18, speed: 92, critBonus: 10 },
	hero_3: { element: 'Băng', hp: 95, attack: 25, speed: 122, critBonus: 24 },
	hero_4: { element: 'Hỏa', hp: 105, attack: 26, speed: 100, critBonus: 18 },
	hero_5: { element: 'Độc', hp: 100, attack: 28, speed: 128, critBonus: 26 },
}

export const ZONE_SPEED = {
	truc_lam: { base: 85, boss: 102 },
	tang_kinh_cac: { base: 90, boss: 106 },
	tuyet_son: { base: 95, boss: 110 },
	ma_vuc: { base: 100, boss: 115 },
	thien_gioi: { base: 105, boss: 120 },
}
