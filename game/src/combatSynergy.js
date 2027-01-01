// Cơ chế Chiến Đấu Nâng Cao (Gói D): Hợp Kích 2 Tướng, Boost Linh Khí (x1/x2/x3) & Quick English Parry
// Thuần JS — không import DOM/Phaser để node --test kiểm thử trực tiếp.

export const SYNERGY_COMBOS = [
	{
		id: 'syn_fire_sword',
		pair: ['hero_1', 'hero_4'],
		name: '🔥 Hỏa Kiếm Phần Thiên',
		cost: 4,
		mult: 3.8,
		aoe: true,
		burnTurns: 2,
		color: '#fb923c',
		desc: '3.8× ST toàn địch + Thiêu đốt 2 lượt',
	},
	{
		id: 'syn_frost_venom',
		pair: ['hero_3', 'hero_5'],
		name: '❄☠ Hàn Độc Đoạt Mệnh',
		cost: 4,
		mult: 4.0,
		aoe: false,
		delayTu: 35,
		poisonTurns: 2,
		color: '#38bdf8',
		desc: '4.0× ST mục tiêu + Trúng độc & +35 TU',
	},
	{
		id: 'syn_holy_blade',
		pair: ['hero_1', 'hero_2'],
		name: '🛡⚔ Hộ Thân Trảm Tà',
		cost: 4,
		mult: 3.2,
		aoe: false,
		shieldPct: 0.30,
		cleanse: true,
		color: '#fde047',
		desc: '3.2× ST + Khiên 30% HP toàn đội & thanh tẩy',
	},
	{
		id: 'syn_thunder_heal',
		pair: ['hero_2', 'hero_4'],
		name: '✨ Lôi Hỏa Trấn Ma',
		cost: 4,
		mult: 3.5,
		aoe: true,
		healPct: 0.22,
		color: '#4ade80',
		desc: '3.5× ST toàn địch + Hồi 22% HP toàn đội',
	},
	{
		id: 'syn_gale_slash',
		pair: ['hero_3', 'hero_1'],
		name: '🌪 Băng Phong Liên Trảm',
		cost: 4,
		mult: 4.2,
		aoe: false,
		refundSpirit: 2,
		color: '#a78bfa',
		desc: '4.2× ST + Hồi ngay +2 Linh Khí',
	},
]

export function listReadySynergies(party = [], teamSpirit = 0) {
	const aliveIds = new Set(
		(party || [])
			.filter((u) => u && u.alive !== false)
			.map((u) => u.data?.id || u.id)
			.filter(Boolean)
	)
	return SYNERGY_COMBOS.filter(
		(cb) => teamSpirit >= cb.cost && aliveIds.has(cb.pair[0]) && aliveIds.has(cb.pair[1])
	)
}

export function findAvailableSynergy(party = [], teamSpirit = 0) {
	return listReadySynergies(party, teamSpirit)[0] || null
}

export function computeBoostMultiplier(boostLevel = 0) {
	const lv = Math.max(0, Math.min(3, Math.floor(Number(boostLevel) || 0)))
	if (lv === 1) return 1.35
	if (lv === 2) return 1.75
	if (lv === 3) return 2.25
	return 1.0
}

export const QUICK_PARRY_WORDS = [
	{ en: 'shield', ipa: '/ʃiːld/', vi: 'tấm khiên' },
	{ en: 'dodge', ipa: '/dɒdʒ/', vi: 'né tránh' },
	{ en: 'strike', ipa: '/straɪk/', vi: 'đòn đánh' },
	{ en: 'flame', ipa: '/fleɪm/', vi: 'ngọn lửa' },
	{ en: 'frost', ipa: '/frɒst/', vi: 'băng giá' },
	{ en: 'shadow', ipa: '/ˈʃædoʊ/', vi: 'bóng tối' },
	{ en: 'courage', ipa: '/ˈkɜːrɪdʒ/', vi: 'dũng khí' },
	{ en: 'focus', ipa: '/ˈfoʊkəs/', vi: 'tập trung' },
	{ en: 'calm', ipa: '/kɑːm/', vi: 'điềm tĩnh' },
	{ en: 'swift', ipa: '/swɪft/', vi: 'nhanh nhẹn' },
	{ en: 'guard', ipa: '/ɡɑːrd/', vi: 'phòng thủ' },
	{ en: 'blade', ipa: '/bleɪd/', vi: 'lưỡi kiếm' },
	{ en: 'spirit', ipa: '/ˈspɪrɪt/', vi: 'tinh thần' },
	{ en: 'thunder', ipa: '/ˈθʌndər/', vi: 'sấm sét' },
	{ en: 'victory', ipa: '/ˈvɪktəri/', vi: 'chiến thắng' },
]

export function buildQuickParryPrompt(rng = Math.random) {
	const targetIdx = Math.floor(rng() * QUICK_PARRY_WORDS.length) % QUICK_PARRY_WORDS.length
	const target = QUICK_PARRY_WORDS[targetIdx]
	const distrIdx = (targetIdx + 1 + Math.floor(rng() * (QUICK_PARRY_WORDS.length - 1))) % QUICK_PARRY_WORDS.length
	const distr = QUICK_PARRY_WORDS[distrIdx]
	const flip = rng() >= 0.5
	const options = flip ? [distr.vi, target.vi] : [target.vi, distr.vi]
	return {
		word: target.en,
		ipa: target.ipa,
		options,
		correct: flip ? 1 : 0,
		durationMs: 2600,
	}
}
