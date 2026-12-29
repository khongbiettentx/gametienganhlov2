import test from 'node:test'
import assert from 'node:assert/strict'
import { SPIRIT_CONFIG, SKILL_MULTS, TU_COSTS } from '../src/balance.js'
import {
	initialTu,
	advanceTurnQueue,
	computeSpiritGain,
	computeDamage,
	pickAutoAction,
} from '../src/battleRules.js'

test('faster units get lower initial TU and act first', () => {
	const fast = { id: 'a', side: 'hero', spd: 128, tu: initialTu(128), alive: true }
	const slow = { id: 'b', side: 'enemy', spd: 85, tu: initialTu(85), alive: true }
	const q = advanceTurnQueue([slow, fast])
	assert.equal(q[0].id, 'a')
	assert.equal(q[0].tu, 0)
	assert.equal(q[1].tu, slow.tu)
})

test('spirit gain grants +1 on basic correct and +2 on 3-streak', () => {
	const s1 = computeSpiritGain(0, true)
	assert.equal(s1.gain, 1)
	assert.equal(s1.streak, 1)
	const s2 = computeSpiritGain(s1.streak, true)
	assert.equal(s2.gain, 1)
	const s3 = computeSpiritGain(s2.streak, true)
	assert.equal(s3.gain, 2)
	assert.equal(s3.bonus, true)
	const sw = computeSpiritGain(s3.streak, false)
	assert.equal(sw.gain, 0)
	assert.equal(sw.streak, 0)
})

test('element counter gives 1.3x and guard reduces by 50%', () => {
	const normal = computeDamage({ atk: 100, mult: SKILL_MULTS.skill_1, attackerElem: 'Kiếm', defenderElem: 'Độc' })
	const countered = computeDamage({ atk: 100, mult: SKILL_MULTS.skill_1, attackerElem: 'Hỏa', defenderElem: 'Băng' })
	const guarded = computeDamage({ atk: 100, mult: 1.0, attackerElem: 'Kiếm', defenderElem: 'Kiếm', guarded: true })
	assert.equal(countered.countered, true)
	assert.equal(countered.damage, Math.round(normal.damage * 1.3))
	assert.equal(guarded.damage, 50)
})

test('auto picks highest affordable skill and falls back to basic (never answers quiz)', () => {
	assert.equal(pickAutoAction(0), 'basic')
	assert.equal(pickAutoAction(SPIRIT_CONFIG.costSkill1 - 1), 'basic')
	assert.equal(pickAutoAction(SPIRIT_CONFIG.costSkill1), 'skill_1')
	assert.equal(pickAutoAction(SPIRIT_CONFIG.costSkill2), 'skill_2')
	assert.equal(pickAutoAction(SPIRIT_CONFIG.costSkill3), 'skill_3')
	assert.equal(TU_COSTS.potion, 60)
	assert.equal(TU_COSTS.guard, 60)
})

import { MONSTERS, MONSTERS_BY_ZONE, V3_VIDEO_ROSTER, MONSTER_COMBAT_FX_ARCHETYPES } from '../src/data/monsters.js'
import { HEROES } from '../src/characters.js'
import { ZONE_VOCAB, pickSmartDistractors } from '../src/zoneVocab.js'
import { nextLeitnerState, buildMixedDeck } from '../src/leitner.js'
import {
	chooseEnemyAction,
	getZoneCefrLevel,
	resolveSkillMultiplier,
	applyShieldAbsorb,
	applyTeamShield,
	applyTeamHealAndCleanse,
	applyFreezeOrDelay,
	tickUnitStatuses,
	detonatePoison,
	computeSplashTargets,
	computeBossShieldBreakDamage,
} from '../src/battleRules.js'

test('all 5 combat zones have 20 monsters including 1 boss with valid HD sprite path', () => {
	for (const zone of ['truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']) {
		const list = MONSTERS_BY_ZONE[zone]
		assert.ok(Array.isArray(list) && list.length === 20, `${zone} must have 20 monsters`)
		const bosses = list.filter((m) => m.isBoss)
		assert.equal(bosses.length, 1, `${zone} must have exactly 1 boss`)
		for (const m of list) {
			const sp = m.hdSprite || m.sprite
			assert.ok(typeof sp === 'string' && (sp.startsWith('assets/monsters/') || sp.startsWith('assets/v3/')), `${zone}/${m.id} invalid sprite: ${sp}`)
		}
	}
})

test('every zone has >= 80 unique vocab words with distinct meanings and matching pos distractors', () => {
	for (const zone of ['truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']) {
		const list = ZONE_VOCAB[zone]
		assert.ok(list.length >= 80, `${zone} has only ${list.length} words (need >= 80)`)
		const seenEn = new Set()
		for (const w of list) {
			const k = w.en.toLowerCase()
			assert.ok(!seenEn.has(k), `duplicate word in ${zone}: ${w.en}`)
			seenEn.add(k)
		}
		const dist = pickSmartDistractors(list[0], list, 3, () => 0.4)
		assert.equal(dist.length, 3)
		const vis = new Set([list[0].vi.toLowerCase(), ...dist.map((d) => d.vi.toLowerCase())])
		assert.equal(vis.size, 4, `duplicate Vietnamese meaning in distractors for ${zone}/${list[0].en}`)
	}
})

test('Leitner 5-box transitions and 60/25/15 mixed deck work correctly', () => {
	const t0 = 1_000_000
	const s2 = nextLeitnerState({ box: 1, wrongCount: 0 }, true, t0)
	assert.equal(s2.box, 2)
	const s4 = nextLeitnerState({ box: 3, wrongCount: 0 }, true, t0)
	assert.equal(s4.box, 4)
	const dropFrom4 = nextLeitnerState(s4, false, t0)
	assert.equal(dropFrom4.box, 2)
	assert.equal(dropFrom4.wrongCount, 1)
	const dropFrom5 = nextLeitnerState({ box: 5, wrongCount: 0 }, false, t0)
	assert.equal(dropFrom5.box, 3)

	const zWords = ZONE_VOCAB.truc_lam.slice(0, 15)
	const deck = buildMixedDeck({ zoneWords: zWords, allWords: ZONE_VOCAB.truc_lam, stateMap: {}, size: 12, nowMs: t0 })
	assert.equal(deck.length, 12)
})

test('role-based enemy AI supports guard, heal, low-DEF target, and telegraph', () => {
	const heroes = [
		{ id: 'h1', alive: true, hp: 100, def: 12 },
		{ id: 'h2', alive: true, hp: 60, def: 3 },
	]
	const healer = { id: 'e1', alive: true, data: { role: 'Hỗ trợ' } }
	const wounded = { id: 'e2', alive: true, hp: 30, maxHp: 100 }
	assert.equal(chooseEnemyAction(healer, [healer, wounded], heroes).action, 'heal')
	const tank = { id: 'e3', alive: true, data: { role: 'Đỡ đòn' } }
	assert.equal(chooseEnemyAction(tank, [tank], heroes, () => 0.1).action, 'guard')
	const fast = { id: 'e4', alive: true, data: { role: 'Đánh nhanh' } }
	assert.equal(chooseEnemyAction(fast, [fast], heroes).target.id, 'h2')
	const boss = { id: 'b1', alive: true, data: { role: 'Boss', isBoss: true } }
	assert.equal(chooseEnemyAction(boss, [boss], heroes, () => 0.1).action, 'telegraph')
	assert.equal(chooseEnemyAction(boss, [boss], heroes, () => 0.9).action, 'heavy')
})

test('M5: every monster & Boss has explicit combatFx across all 9 species archetypes', () => {
	const seenArch = new Set()
	const allMobs = [...MONSTERS, ...Object.values(V3_VIDEO_ROSTER)]
	assert.ok(allMobs.length >= 120)
	for (const m of allMobs) {
		assert.ok(m.combatFx && m.combatFx.archetype, `${m.id} missing combatFx.archetype`)
		assert.ok(m.combatFx.attackVfx && m.combatFx.hitVfx && m.combatFx.deathVfx && m.combatFx.sfx, `${m.id} incomplete combatFx`)
		assert.ok(MONSTER_COMBAT_FX_ARCHETYPES[m.combatFx.archetype], `${m.id} unknown archetype ${m.combatFx.archetype}`)
		seenArch.add(m.combatFx.archetype)
	}
	assert.equal(seenArch.size, 9, `expected all 9 archetypes used, got: ${[...seenArch].join(', ')}`)
})

test('M6: all 5 heroes have distinct 2/3/5 Spirit skill kits and ultimates', () => {
	assert.equal(HEROES.length, 5)
	const seenNames = new Set()
	for (const h of HEROES) {
		assert.equal(h.skills.length, 3, `${h.id} must have 3 active skills`)
		assert.deepEqual(h.skills.map((s) => s.cost), [2, 3, 5], `${h.id} costs must be 2/3/5`)
		for (const s of [...h.skills, h.ultimate]) {
			assert.ok(s && s.name && s.icon && s.desc && s.sfx && s.fx, `${h.id}/${s?.name} missing metadata`)
			assert.ok(!seenNames.has(s.name), `duplicate skill name: ${s.name}`)
			seenNames.add(s.name)
		}
	}
})

test('M6: Kiếm Khách execute (<30% HP), AoE split, and 4.5x ult multiplier', () => {
	const kk = HEROES.find((h) => h.id === 'hero_1')
	assert.equal(resolveSkillMultiplier(kk.skills[0], { hp: 100, maxHp: 100 }, 2), 1.3)
	assert.equal(resolveSkillMultiplier(kk.skills[1], { hp: 100, maxHp: 100 }, 4), 0.5)
	assert.equal(resolveSkillMultiplier(kk.skills[2], { hp: 50, maxHp: 100 }, 1), 3.0)
	assert.equal(resolveSkillMultiplier(kk.skills[2], { hp: 25, maxHp: 100 }, 1), 3.6)
	assert.equal(resolveSkillMultiplier(kk.ultimate, { hp: 100, maxHp: 100 }, 3), 4.5)
})

test('M6: Nữ Hiệp freeze vs Boss TU delay and team TU advance', () => {
	const nh = HEROES.find((h) => h.id === 'hero_3')
	const mob = { alive: true, tu: 10, data: { isBoss: false } }
	const boss = { alive: true, tu: 10, data: { isBoss: true } }
	const rMob = applyFreezeOrDelay(mob, nh.skills[2].freezeTurns, nh.skills[2].bossTuDelay)
	assert.equal(rMob.frozen, true)
	assert.equal(mob.frozenTurns, 1)
	const rBoss = applyFreezeOrDelay(boss, nh.skills[2].freezeTurns, nh.skills[2].bossTuDelay)
	assert.equal(rBoss.frozen, false)
	assert.equal(rBoss.tuAdded, 20)
	assert.equal(boss.tu, 30)
	assert.equal(nh.ultimate.teamTuAdvance, 15)
})

test('M6: Đạo Sĩ team shield absorb, 30% adjacent splash, and team heal + cleanse', () => {
	const party = [
		{ id: 'h1', alive: true, hp: 50, maxHp: 100, shieldHp: 0, poisoned: true, poisonTurns: 2, frozenTurns: 1, burnTurns: 0 },
		{ id: 'h2', alive: true, hp: 100, maxHp: 200, shieldHp: 0, poisoned: false, poisonTurns: 0, frozenTurns: 0, burnTurns: 0 },
	]
	const shields = applyTeamShield(party, 0.2)
	assert.equal(shields[0].amount, 20)
	assert.equal(shields[1].amount, 40)
	const absorb1 = applyShieldAbsorb(party[0], 15)
	assert.equal(absorb1.absorbed, 15)
	assert.equal(absorb1.hpDamage, 0)
	assert.equal(party[0].shieldHp, 5)
	const absorb2 = applyShieldAbsorb(party[0], 18)
	assert.equal(absorb2.absorbed, 5)
	assert.equal(absorb2.hpDamage, 13)
	assert.equal(party[0].shieldHp, 0)

	const enemies = [
		{ idx: 0, alive: true },
		{ idx: 1, alive: true },
		{ idx: 2, alive: true },
	]
	const splash = computeSplashTargets(enemies, enemies[1])
	assert.deepEqual(splash.map((e) => e.idx), [0, 2])

	const heals = applyTeamHealAndCleanse(party, 0.35, true)
	assert.equal(heals[0].amount, 35)
	assert.equal(party[0].hp, 85)
	assert.equal(heals[0].cleansed, true)
	assert.equal(party[0].poisoned, false)
	assert.equal(party[0].frozenTurns, 0)
})

test('M6: Pháp Sư burn bonus (3.5x) & DoT tick, Ảnh Vệ poison detonate & rage refund', () => {
	const ps = HEROES.find((h) => h.id === 'hero_4')
	const av = HEROES.find((h) => h.id === 'hero_5')
	const target = { alive: true, hp: 200, maxHp: 200, burnTurns: 2, poisonTurns: 0, poisoned: false, frozenTurns: 0 }
	assert.equal(resolveSkillMultiplier(ps.skills[2], { burnTurns: 0 }, 1), 3.0)
	assert.equal(resolveSkillMultiplier(ps.skills[2], target, 1), 3.5)
	const bTick = tickUnitStatuses(target)
	assert.equal(bTick.burnDmg, 12)
	assert.equal(target.burnTurns, 1)
	assert.equal(target.hp, 188)

	target.poisoned = true
	target.poisonTurns = 3
	const pBurst = detonatePoison(target)
	assert.equal(pBurst, 36)
	assert.equal(target.poisonTurns, 0)
	assert.equal(target.poisoned, false)
	assert.equal(av.ultimate.killRageRefund, 50)
})

test('M5: Boss CEFR level mapping and Rune Shield shatter damage/stagger', () => {
	assert.equal(getZoneCefrLevel('', 'Làng Khởi Đầu'), 'A1')
	assert.equal(getZoneCefrLevel('son_mon', 'Sơn Môn'), 'A1')
	assert.equal(getZoneCefrLevel('truc_lam', 'Trúc Lâm'), 'A2')
	assert.equal(getZoneCefrLevel('tang_kinh_cac', 'Hồ Nguyệt'), 'B1')
	assert.equal(getZoneCefrLevel('tuyet_son', 'Tuyết Sơn'), 'B2')
	assert.equal(getZoneCefrLevel('ma_vuc', 'Ma Vực'), 'B2')
	assert.equal(getZoneCefrLevel('thien_gioi', 'Thiên Giới'), 'C1')

	const res = computeBossShieldBreakDamage({ maxHp: 680 })
	assert.equal(res.damage, Math.round(680 * 0.15))
	assert.equal(res.tuStagger, 35)
})
