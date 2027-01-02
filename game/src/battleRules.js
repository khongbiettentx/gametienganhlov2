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

const COMBO_MULTS = [1.0, 1.0, 1.1, 1.2, 1.3, 1.4]

export function computeComboMultiplier(combo = 0) {
	const c = Math.max(0, Math.floor(Number(combo || 0)))
	return COMBO_MULTS[Math.min(5, c)]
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
	passiveDmgMult = 1.0,
	defIgnorePct = 0,
} = {}) {
	const elemMult = getElementMultiplier(attackerElem, defenderElem)
	let raw = Number(atk) * Number(mult) + (crit ? Number(critBonus) : 0)
	const effDef = Math.max(0, Number(def || 0) * (1 - Math.max(0, Math.min(0.8, Number(defIgnorePct || 0)))))
	raw = Math.max(1, raw * (100 / (100 + effDef * 1.4)))
	raw *= elemMult
	raw *= Math.max(1, Number(comboMult || 1))
	raw *= Math.max(0.1, Number(passiveDmgMult || 1))
	if (guarded) raw *= SKILL_MULTS.guardDmgMult
	if (bossShielded) raw *= 0.3
	return {
		damage: Math.max(1, Math.round(raw)),
		elemMult,
		countered: elemMult > 1.01,
		resisted: elemMult < 0.99,
		comboMult: Math.max(1, Number(comboMult || 1)),
	}
}

const SKILL_COSTS = {
	skill_1: SPIRIT_CONFIG.costSkill1,
	skill_2: SPIRIT_CONFIG.costSkill2,
	skill_3: SPIRIT_CONFIG.costSkill3,
}

export function getSkillCost(actionId) {
	return SKILL_COSTS[actionId] || 0
}

export function getActionTu(actionId) {
	return TU_COSTS[actionId] ?? TU_COSTS.basic
}

// Tự động: chỉ tự dùng skill khi đủ Linh Khí; không bao giờ tự trả lời câu hỏi thay người chơi
// Hỗ trợ ngữ cảnh thông minh (ctx): ưu tiên Tuyệt Kỹ, Phòng thủ trước telegraph, tránh phí chiêu vào Khiên Boss hoặc khiên trùng
export function pickAutoAction(teamSpirit = 0, ctx = null) {
	if (ctx && typeof ctx === 'object') {
		if (Number(ctx.rage || 0) >= 100) return 'ultimate'
		const unit = ctx.unit
		const aliveEnemies = (ctx.enemies || []).filter((e) => e && e.alive)
		const dangerTelegraph = aliveEnemies.some(
			(e) => e.telegraphing && (e.bossAoEHeavy || e.telegraphTargetIdx === unit?.idx)
		)
		if (
			dangerTelegraph &&
			unit &&
			unit.hp / Math.max(1, unit.maxHp) < 0.65 &&
			!unit.guard &&
			(unit.shieldHp || 0) <= 0
		) {
			return 'guard'
		}
		if (ctx.target?.shieldActive) {
			return teamSpirit >= 8 ? 'skill_1' : 'basic'
		}
		if (unit?.data?.id === 'hero_2') {
			const aliveParty = (ctx.party || []).filter((a) => a && a.alive)
			const shieldedCount = aliveParty.filter((a) => (a.shieldHp || 0) > 0).length
			if (aliveParty.length > 0 && shieldedCount / aliveParty.length >= 0.75) {
				if (teamSpirit >= SPIRIT_CONFIG.costSkill3) return 'skill_3'
				if (teamSpirit >= SPIRIT_CONFIG.costSkill1) return 'skill_1'
				return 'basic'
			}
		}
	}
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
		let tgt = aliveHeroes[0]
		let minDef = tgt.def || 0
		for (let i = 1; i < aliveHeroes.length; i++) {
			const d = aliveHeroes[i].def || 0
			if (d < minDef) { minDef = d; tgt = aliveHeroes[i] }
		}
		return { action: 'attack', target: tgt, telegraph: false }
	}
	if (role === 'Đơn mục tiêu') {
		let first = aliveHeroes[0]
		let second = null
		for (let i = 1; i < aliveHeroes.length; i++) {
			const h = aliveHeroes[i]
			if (h.hp < first.hp) {
				second = first
				first = h
			} else if (!second || h.hp < second.hp) {
				second = h
			}
		}
		const targetKey = (u) => u?.id ?? u?.idx
		let tgt = first
		if (enemy.lastTargetId != null && enemy.lastTargetId === targetKey(tgt) && (enemy.targetStreak || 0) >= 2 && second) {
			tgt = second
			enemy.targetStreak = 1
		} else {
			enemy.targetStreak = enemy.lastTargetId === targetKey(tgt) ? (enemy.targetStreak || 0) + 1 : 1
		}
		enemy.lastTargetId = targetKey(tgt)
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

// =========================================================================
// Wave 9: 10 Nội Tại 5 Tướng & Hệ Thống Boss Đa Pha (thuần JS để test)
// =========================================================================
export function applyHeroOpeningPassives(party = []) {
	const triggered = []
	for (const u of party) {
		if (!u || !u.alive) continue
		if (u.data?.id === 'hero_3') {
			u.tu = Math.max(0, Number(u.tu || 0) - 25)
			triggered.push({ unit: u, passive: 'Khinh Công Tiên Phát (-25 TU)' })
		}
	}
	return triggered
}

export function getHeroAttackPassiveMods(attacker, target, { isFastCrit = false } = {}) {
	const id = attacker?.data?.id || ''
	let dmgMult = 1.0
	let defIgnorePct = 0
	let extraRage = 0
	const tags = []

	if (id === 'hero_1' && isFastCrit) {
		dmgMult *= 1.15
		tags.push('Kiếm Tâm +15%')
	}
	if (id === 'hero_3' && ((target?.frozenTurns || 0) > 0 || Boolean(target?.slowed))) {
		dmgMult *= 1.2
		tags.push('Hàn Mai +20%')
	}
	if (id === 'hero_4' && (target?.burnTurns || 0) > 0) {
		extraRage += 10
		tags.push('Liệt Hỏa +10% Nộ')
	}
	if (id === 'hero_5') {
		if (target && target.maxHp > 0 && target.hp / target.maxHp >= 0.85) {
			dmgMult *= 1.25
			tags.push('Ám Ảnh +25%')
		}
		if (target?.poisoned || (target?.poisonTurns || 0) > 0) {
			defIgnorePct = 0.15
			tags.push('Phá Giáp -15%')
		}
	}

	return { dmgMult, defIgnorePct, extraRage, tags }
}

export function applyHeroGuardPassive(unit, party = []) {
	if (unit?.data?.id !== 'hero_2') return { ally: null, amount: 0 }
	const alive = party.filter((a) => a && a.alive)
	if (!alive.length) return { ally: null, amount: 0 }
	const ally = [...alive].sort((a, b) => (a.hp / Math.max(1, a.maxHp)) - (b.hp / Math.max(1, b.maxHp)))[0]
	const amount = Math.max(12, Math.round(Number(ally.maxHp || 100) * 0.15))
	const cap = Math.round(Number(ally.maxHp || 100) * 0.6)
	ally.shieldHp = Math.min(cap, Math.max(0, Number(ally.shieldHp || 0)) + amount)
	return { ally, amount }
}

export function getTeamShieldDamageMult(target, party = []) {
	if ((target?.shieldHp || 0) <= 0) return 1.0
	const hasDaoSi = party.some((h) => h && h.alive && h.data?.id === 'hero_2')
	return hasDaoSi ? 0.85 : 1.0
}

export function resolveBossPhaseTrigger(boss, zoneKey = '') {
	if (!boss || !boss.alive || !boss?.data?.isBoss) return { triggered: false }
	const hpPct = Number(boss.hp || 0) / Math.max(1, Number(boss.maxHp || 1))
	const phase = Number(boss.bossPhase || 1)
	const idKey = `${zoneKey} ${boss.data?.catalogId || ''} ${boss.data?.id || ''} ${boss.data?.name || ''}`.toLowerCase()
	const isFinalDragon = zoneKey === 'thien_gioi' || /golden_dragon|than_long|thần long/.test(idKey)

	if (isFinalDragon) {
		if (phase < 2 && hpPct <= 0.65) {
			boss.bossPhase = 2
			boss.bossAoEHeavy = true
			return {
				triggered: true,
				phase: 2,
				raiseShield: true,
				enrageMult: 1.2,
				banner: '⚡ PHA 2: THIÊN LÔI GIÁNG THẾ! (AoE)',
			}
		}
		if (phase < 3 && hpPct <= 0.30) {
			boss.bossPhase = 3
			boss.bossAoEHeavy = true
			return {
				triggered: true,
				phase: 3,
				raiseShield: true,
				enrageMult: 1.35,
				partyTuDelay: 15,
				banner: '🐉 PHA 3: CỔ NGỮ TỐI THƯỢNG! (+15 TU cả đội)',
			}
		}
		return { triggered: false }
	}

	if (phase >= 2 || hpPct > 0.50) return { triggered: false }
	boss.bossPhase = 2

	if (/tang_kinh_cac|moon_dragon|nguyet_giao|nguyệt giao/.test(idKey)) {
		boss.bossAoEHeavy = true
		return {
			triggered: true,
			phase: 2,
			raiseShield: true,
			enrageMult: 1.25,
			banner: '🌊 PHA 2: NGUYỆT TRIỀU SÓNG LỚN! (Chiêu diện rộng)',
		}
	}
	if (/tuyet_son|ice_yeti|bang_long|băng long|tuyết quái/.test(idKey)) {
		boss.bossAoEHeavy = true
		return {
			triggered: true,
			phase: 2,
			raiseShield: true,
			enrageMult: 1.25,
			partyTuDelay: 25,
			banner: '❄️ PHA 2: BÃO TUYẾT HÀN BĂNG! (+25 TU cả đội)',
		}
	}
	if (/ma_vuc|demon_lord|ma_long|ma vương|ma long/.test(idKey)) {
		boss.cleanseOnShieldBreak = true
		return {
			triggered: true,
			phase: 2,
			raiseShield: true,
			enrageMult: 1.25,
			inflictBurnPoison: 2,
			banner: '🔥 PHA 2: NGHIỆP HỎA ĐỘC PHONG! (Phá khiên sẽ thanh tẩy!)',
		}
	}
	if (/truc_lam|white_tiger|truc_yeu|bạch hổ|trúc yêu/.test(idKey)) {
		boss.tu = Math.max(0, Number(boss.tu || 0) - 20)
		return {
			triggered: true,
			phase: 2,
			raiseShield: true,
			enrageMult: 1.25,
			banner: '🐅 PHA 2: LINH HỔ CUỒNG NỘ! (Tăng tốc -20 TU)',
		}
	}
	return {
		triggered: true,
		phase: 2,
		raiseShield: true,
		enrageMult: 1.25,
		banner: '🛡 PHA 2: BOSS CUỒNG NỘ & DỰNG KHIÊN CỔ NGỮ!',
	}
}
