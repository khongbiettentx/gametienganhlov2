// Logic thuần của luật trận đấu (không import Phaser) — dễ kiểm thử bằng node --test
import { SPIRIT_CONFIG, SKILL_MULTS, TU_COSTS } from './balance.js'
import { getElementMultiplier } from './data/monsters.js'

export function initialTu(speed = 100) {
	return Math.max(0, Math.round(140 - Number(speed || 100)))
}

export function advanceTurnQueue(units = []) {
	const alive = units.filter((u) => u && u.alive)
	alive.sort((a, b) => a.tu - b.tu || (b.spd || 0) - (a.spd || 0) || (a.side === 'hero' ? -1 : 1))
	if (alive.length > 0) {
		const minTu = alive[0].tu
		alive.forEach((u) => {
			u.tu = Math.max(0, u.tu - minTu)
		})
	}
	return alive
}

export function computeSpiritGain(prevStreak = 0, correct = false) {
	if (!correct) return { streak: 0, gain: 0, bonus: false }
	const streak = prevStreak + 1
	const bonus = streak % SPIRIT_CONFIG.streakBonusAt === 0
	const gain = SPIRIT_CONFIG.gainBasicCorrect + (bonus ? SPIRIT_CONFIG.streakBonusGain : 0)
	return { streak, gain, bonus }
}

export function computeDamage({
	atk = 10,
	mult = 1.0,
	attackerElem = 'Kiếm',
	defenderElem = 'Kiếm',
	crit = false,
	critBonus = 0,
	guarded = false,
	bossShielded = false,
	def = 0,
} = {}) {
	const elemMult = getElementMultiplier(attackerElem, defenderElem)
	let raw = Number(atk) * Number(mult) + (crit ? Number(critBonus) : 0)
	raw = Math.max(1, raw - Number(def) * 0.45)
	raw *= elemMult
	if (guarded) raw *= SKILL_MULTS.guardDmgMult
	if (bossShielded) raw *= 0.3
	return {
		damage: Math.max(1, Math.round(raw)),
		elemMult,
		countered: elemMult > 1.01,
	}
}

export function getSkillCost(actionId) {
	if (actionId === 'skill_1') return SPIRIT_CONFIG.costSkill1
	if (actionId === 'skill_2') return SPIRIT_CONFIG.costSkill2
	if (actionId === 'skill_3') return SPIRIT_CONFIG.costSkill3
	return 0
}

export function getActionTu(actionId) {
	return TU_COSTS[actionId] ?? TU_COSTS.basic
}

// Tự động: chỉ tự dùng skill khi đủ Linh Khí; không bao giờ tự trả lời câu hỏi thay người chơi
export function pickAutoAction(teamSpirit = 0) {
	if (teamSpirit >= SPIRIT_CONFIG.costSkill3) return 'skill_3'
	if (teamSpirit >= SPIRIT_CONFIG.costSkill2) return 'skill_2'
	if (teamSpirit >= SPIRIT_CONFIG.costSkill1) return 'skill_1'
	return 'basic'
}
