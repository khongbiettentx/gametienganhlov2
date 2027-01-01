// Kho 12 Cổ Vật / Chúc Phúc Roguelike cho Tháp Bí Cảnh (Đài Vô Tận — thuần JS, không import DOM/Phaser)

export const ROGUELIKE_RELICS = [
	{ id: 'rel_swift_heal', icon: '⚡', name: 'Kiếm Tâm Thần Tốc', rarity: 'Hiếm', desc: 'Chí mạng / trả lời nhanh hồi 12% HP đội', fx: { fastHealPct: 0.12 } },
	{ id: 'rel_shield_shatter', icon: '🔨', name: 'Bút Thần Phá Giới', rarity: 'Hiếm', desc: '+35% Sát thương Phá Khiên Boss', fx: { shieldBreakMult: 1.35 } },
	{ id: 'rel_spirit_spring', icon: '💧', name: 'Linh Tuyền Vô Tận', rarity: 'Sử thi', desc: '+1 Linh Khí đầu mỗi đợt', fx: { startSpiritBonus: 1 } },
	{ id: 'rel_crit_edge', icon: '🗡', name: 'Lôi Minh Bạo Kích', rarity: 'Hiếm', desc: '+18% ST Chí mạng & +15% ST Kỹ năng', fx: { critAdd: 18, dmgMult: 1.15 } },
	{ id: 'rel_iron_body', icon: '🛡', name: 'Kim Cang Hộ Thể', rarity: 'Hiếm', desc: '-20% sát thương nhận vào', fx: { dmgTakenMult: 0.80 } },
	{ id: 'rel_vamp_blade', icon: '🩸', name: 'Hấp Huyết Cổ Kiếm', rarity: 'Sử thi', desc: 'Hút 12% sát thương thành HP', fx: { lifestealPct: 0.12 } },
	{ id: 'rel_rage_orb', icon: '🔥', name: 'Tụ Khí Thần Châu', rarity: 'Hiếm', desc: '+30% tốc độ tích Nộ', fx: { rageMult: 1.30 } },
	{ id: 'rel_dot_boost', icon: '☠', name: 'Hỏa Độc Liên Hoàn', rarity: 'Sử thi', desc: '+22% Sát thương toàn kỹ năng', fx: { dmgMult: 1.22 } },
	{ id: 'rel_gold_charm', icon: '💎', name: 'Tài Lộc Bội', rarity: 'Thường', desc: '+40% Linh Thạch thưởng sau trận', fx: { coinMult: 1.40 } },
	{ id: 'rel_scholar_eye', icon: '👁', name: 'Tuệ Nhãn', rarity: 'Thường', desc: '+2 giây thời gian trả lời', fx: { quizTimeBonus: 2 } },
	{ id: 'rel_phoenix_feather', icon: '🪶', name: 'Phượng Hoàng Vũ', rarity: 'Sử thi', desc: 'Hồi thêm +15% HP khi qua ải', fx: { stageHealBonus: 0.15 } },
	{ id: 'rel_ancient_echo', icon: '📜', name: 'Cổ Ngữ Vang Vọng', rarity: 'Huyền thoại', desc: '+18% sát thương & +10% chí mạng', fx: { dmgMult: 1.18, critAdd: 10 } },
]

export function getRelicById(id) {
	return ROGUELIKE_RELICS.find((r) => r.id === id) || null
}

export function rollRelicChoices(ownedIds = [], count = 3, rng = Math.random) {
	const owned = new Set(ownedIds || [])
	const pool = ROGUELIKE_RELICS.filter((r) => !owned.has(r.id))
	const source = pool.length >= count ? [...pool] : [...ROGUELIKE_RELICS]
	for (let i = source.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1)) % (i + 1)
		const tmp = source[i]
		source[i] = source[j]
		source[j] = tmp
	}
	return source.slice(0, Math.min(count, source.length))
}

export function aggregateRelicEffects(ownedIds = []) {
	const acc = {
		dmgMult: 1,
		critAdd: 0,
		shieldBreakMult: 1,
		dmgTakenMult: 1,
		lifestealPct: 0,
		rageMult: 1,
		startSpiritBonus: 0,
		fastHealPct: 0,
		quizTimeBonus: 0,
		coinMult: 1,
		stageHealBonus: 0,
	}
	for (const id of ownedIds || []) {
		const r = getRelicById(id)
		if (!r?.fx) continue
		if (r.fx.dmgMult) acc.dmgMult *= r.fx.dmgMult
		if (r.fx.critAdd) acc.critAdd += r.fx.critAdd
		if (r.fx.shieldBreakMult) acc.shieldBreakMult *= r.fx.shieldBreakMult
		if (r.fx.dmgTakenMult) acc.dmgTakenMult *= r.fx.dmgTakenMult
		if (r.fx.lifestealPct) acc.lifestealPct += r.fx.lifestealPct
		if (r.fx.rageMult) acc.rageMult *= r.fx.rageMult
		if (r.fx.startSpiritBonus) acc.startSpiritBonus += r.fx.startSpiritBonus
		if (r.fx.fastHealPct) acc.fastHealPct += r.fx.fastHealPct
		if (r.fx.quizTimeBonus) acc.quizTimeBonus += r.fx.quizTimeBonus
		if (r.fx.coinMult) acc.coinMult *= r.fx.coinMult
		if (r.fx.stageHealBonus) acc.stageHealBonus += r.fx.stageHealBonus
	}
	return acc
}
