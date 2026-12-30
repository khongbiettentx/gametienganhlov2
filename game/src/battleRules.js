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

export function computeComboMultiplier(combo = 0) {
	const c = Math.max(0, Math.floor(Number(combo || 0)))
	if (c >= 5) return 1.4
	if (c === 4) return 1.3
	if (c === 3) return 1.2
	if (c === 2) return 1.1
	return 1.0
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
	comboMult = 1.0,
} = {}) {
	const elemMult = getElementMultiplier(attackerElem, defenderElem)
	let raw = Number(atk) * Number(mult) + (crit ? Number(critBonus) : 0)
	raw = Math.max(1, raw - Number(def) * 0.45)
	raw *= elemMult
	raw *= Math.max(1, Number(comboMult || 1))
	if (guarded) raw *= SKILL_MULTS.guardDmgMult
	if (bossShielded) raw *= 0.3
	return {
		damage: Math.max(1, Math.round(raw)),
		elemMult,
		countered: elemMult > 1.01,
		comboMult: Math.max(1, Number(comboMult || 1)),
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

// AI quái theo vai trò (M7 / Mục 5.7):
// - Lính thường: đánh ngẫu nhiên, ưu tiên hàng trước
// - Đánh nhanh: ưu tiên người thủ thấp
// - Đỡ đòn: 30% lượt tự phòng thủ
// - Đơn mục tiêu: ưu tiên ít máu (không dồn quá 2 lần liên tiếp cùng mục tiêu)
// - Hỗ trợ: hồi máu cho đồng đội dưới 50% HP
// - Boss / đòn mạnh: báo hiệu 1 lượt (telegraph) trước khi tung đòn nặng
export function chooseEnemyAction(enemy, allies = [], heroes = [], rand = Math.random) {
	const aliveHeroes = heroes.filter((h) => h && h.alive)
	const aliveAllies = allies.filter((a) => a && a.alive)
	if (!aliveHeroes.length) return { action: 'wait', target: null, telegraph: false }

	const role = enemy?.data?.role || (enemy?.data?.isBoss ? 'Boss' : 'Lính thường')

	// Nếu đang báo hiệu đòn mạnh từ lượt trước -> tung đòn nặng ngay!
	if (enemy.telegraphing) {
		enemy.telegraphing = false
		const tgt = aliveHeroes.reduce((min, h) => (h.hp < min.hp ? h : min), aliveHeroes[0])
		return { action: 'heavy', target: tgt, telegraph: false }
	}

	if (role === 'Hỗ trợ') {
		const wounded = aliveAllies.find((a) => a.hp > 0 && a.hp / Math.max(1, a.maxHp) < 0.5)
		if (wounded) return { action: 'heal', target: wounded, telegraph: false }
	}
	if (role === 'Đỡ đòn' && rand() < 0.3) {
		return { action: 'guard', target: enemy, telegraph: false }
	}
	if ((role === 'Boss' || enemy?.data?.isBoss) && rand() < 0.35) {
		enemy.telegraphing = true
		return { action: 'telegraph', target: aliveHeroes[0], telegraph: true }
	}
	if (role === 'Đánh nhanh') {
		const tgt = [...aliveHeroes].sort((a, b) => (a.def || 0) - (b.def || 0))[0]
		return { action: 'attack', target: tgt, telegraph: false }
	}
	if (role === 'Đơn mục tiêu') {
		const sorted = [...aliveHeroes].sort((a, b) => a.hp - b.hp)
		let tgt = sorted[0]
		if (enemy.lastTargetId === tgt.id && (enemy.targetStreak || 0) >= 2 && sorted[1]) {
			tgt = sorted[1]
			enemy.targetStreak = 1
		} else {
			enemy.targetStreak = enemy.lastTargetId === tgt.id ? (enemy.targetStreak || 0) + 1 : 1
		}
		enemy.lastTargetId = tgt.id
		return { action: 'attack', target: tgt, telegraph: false }
	}
	const front = aliveHeroes.slice(0, Math.max(1, Math.min(2, aliveHeroes.length)))
	const tgt = front[Math.floor(rand() * front.length)] || aliveHeroes[0]
	return { action: 'attack', target: tgt, telegraph: false }
}

// =========================================================================
// M5 & M6: Bậc CEFR theo vùng, hệ số chiêu thức, khiên, hồi máu, đóng băng, cháy, độc & nổ độc
// =========================================================================
export function getZoneCefrLevel(zone = '', zoneName = '') {
	const z = `${zone || ''} ${zoneName || ''}`.toLowerCase()
	if (/thien_gioi|thiên giới|thần giới/.test(z)) return 'C1'
	if (/tuyet_son|ma_vuc|tuyết sơn|ma vực/.test(z)) return 'B2'
	if (/tang_kinh_cac|tàng kinh các|hồ nguyệt|ho_nguyet/.test(z)) return 'B1'
	if (/làng khởi đầu|lang_khoi_dau|sơn môn|son_mon/.test(z)) return 'A1'
	if (/truc_lam|trúc lâm/.test(z)) return 'A2'
	return 'A2'
}

export function resolveSkillMultiplier(skill, target, aliveEnemyCount = 1) {
	let mult = Number(skill?.mult ?? 1.0)
	if (skill?.execThreshold && target && target.maxHp > 0 && target.hp / target.maxHp < skill.execThreshold) {
		mult = Number(skill.execMult ?? mult)
	}
	if (skill?.burnBonusMult && (target?.burnTurns || 0) > 0) {
		mult = Number(skill.burnBonusMult)
	}
	if (skill?.aoeSplit) {
		mult /= Math.max(1, aliveEnemyCount)
	}
	return mult
}

export function applyShieldAbsorb(unit, rawDamage) {
	const dmg = Math.max(0, Math.round(Number(rawDamage || 0)))
	const cur = Math.max(0, Math.round(Number(unit?.shieldHp || 0)))
	const absorbed = Math.min(cur, dmg)
	const remainingShield = Math.max(0, cur - absorbed)
	if (unit) unit.shieldHp = remainingShield
	return { absorbed, hpDamage: Math.max(0, dmg - absorbed), remainingShield }
}

export function applyTeamShield(party = [], pct = 0.2) {
	const res = []
	for (const u of party) {
		if (!u || !u.alive) continue
		const amount = Math.max(10, Math.round(Number(u.maxHp || 100) * pct))
		const cap = Math.round(Number(u.maxHp || 100) * 0.6)
		u.shieldHp = Math.min(cap, Math.max(0, Number(u.shieldHp || 0)) + amount)
		res.push({ unit: u, amount })
	}
	return res
}

export function applyTeamHealAndCleanse(party = [], pct = 0.35, cleanse = true) {
	const res = []
	for (const u of party) {
		if (!u || !u.alive) continue
		const maxHp = Math.max(1, Number(u.maxHp || 100))
		const want = Math.round(maxHp * pct)
		const amount = Math.min(maxHp - Math.max(0, u.hp), want)
		u.hp = Math.min(maxHp, Math.max(0, u.hp) + amount)
		let cleansed = false
		if (cleanse) {
			if (u.poisoned || u.poisonTurns > 0 || u.frozenTurns > 0 || u.burnTurns > 0) cleansed = true
			u.poisoned = false
			u.poisonTurns = 0
			u.frozenTurns = 0
			u.burnTurns = 0
		}
		res.push({ unit: u, amount, cleansed })
	}
	return res
}

export function applyFreezeOrDelay(target, freezeTurns = 1, bossTuDelay = 20) {
	if (!target) return { frozen: false, tuAdded: 0 }
	if (target?.data?.isBoss) {
		target.tu = (target.tu || 0) + bossTuDelay
		return { frozen: false, tuAdded: bossTuDelay }
	}
	target.frozenTurns = Math.max(target.frozenTurns || 0, freezeTurns)
	return { frozen: true, tuAdded: 0 }
}

export function tickUnitStatuses(unit) {
	if (!unit || !unit.alive) return { burnDmg: 0, poisonDmg: 0, totalDot: 0, skippedByFreeze: false, died: false }
	let burnDmg = 0
	let poisonDmg = 0
	if ((unit.burnTurns || 0) > 0) {
		burnDmg = Math.max(6, Math.round(Number(unit.maxHp || 100) * 0.06))
		unit.burnTurns = Math.max(0, unit.burnTurns - 1)
	}
	if ((unit.poisonTurns || 0) > 0 || unit.poisoned) {
		poisonDmg = Math.max(5, Math.round(Number(unit.maxHp || 100) * 0.05))
		if ((unit.poisonTurns || 0) > 0) {
			unit.poisonTurns = Math.max(0, unit.poisonTurns - 1)
			unit.poisoned = unit.poisonTurns > 0
		} else {
			unit.poisoned = true
		}
	}
	const totalDot = burnDmg + poisonDmg
	if (totalDot > 0) {
		unit.hp = Math.max(0, Number(unit.hp || 0) - totalDot)
		if (unit.hp <= 0) {
			unit.alive = false
			return { burnDmg, poisonDmg, totalDot, skippedByFreeze: false, died: true }
		}
	}
	let skippedByFreeze = false
	if ((unit.frozenTurns || 0) > 0) {
		unit.frozenTurns = Math.max(0, unit.frozenTurns - 1)
		skippedByFreeze = true
	}
	return { burnDmg, poisonDmg, totalDot, skippedByFreeze, died: false }
}

export function detonatePoison(target) {
	if (!target) return 0
	const turns = (target.poisonTurns || 0) > 0 ? target.poisonTurns : target.poisoned ? 1 : 0
	if (turns <= 0) return 0
	const dmg = turns * Math.max(7, Math.round(Number(target.maxHp || 100) * 0.06))
	target.poisonTurns = 0
	target.poisoned = false
	return dmg
}

export function computeSplashTargets(enemies = [], primaryTarget) {
	if (!primaryTarget) return []
	const aliveOthers = enemies.filter((e) => e && e.alive && e !== primaryTarget)
	const adjacent = aliveOthers.filter((e) => Math.abs((e.idx ?? 0) - (primaryTarget.idx ?? 0)) === 1)
	if (adjacent.length > 0) return adjacent
	return aliveOthers.slice(0, 2)
}

export function computeBossShieldBreakDamage(boss) {
	const maxHp = Math.max(100, Number(boss?.maxHp || 100))
	return {
		damage: Math.max(28, Math.round(maxHp * 0.15)),
		tuStagger: 35,
	}
}
