import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getElementMultiplier, V3_VIDEO_ROSTER } from '../src/data/monsters.js'
import { HEROES } from '../src/characters.js'
import {
	computeDamage,
	pickAutoAction,
	applyHeroOpeningPassives,
	getHeroAttackPassiveMods,
	applyHeroGuardPassive,
	getTeamShieldDamageMult,
	resolveBossPhaseTrigger,
} from '../src/battleRules.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('Wave 9: getElementMultiplier supports 1.3x counter, 0.85x resist, and 1.0x neutral/Kiem', () => {
	assert.equal(getElementMultiplier('Hỏa', 'Băng'), 1.3)
	assert.equal(getElementMultiplier('Băng', 'Hỏa'), 0.85)
	assert.equal(getElementMultiplier('Kiếm', 'Hỏa'), 1.0)
	assert.equal(getElementMultiplier('Lôi', 'Hỏa'), 1.0)
})

test('Wave 9: computeDamage uses smooth DEF curve and defIgnorePct', () => {
	const base = computeDamage({ atk: 100, mult: 1.0, def: 0 })
	assert.equal(base.damage, 100)
	const highDef = computeDamage({ atk: 50, mult: 1.0, def: 100 })
	assert.ok(highDef.damage > 15 && highDef.damage < 30, `smooth DEF should mitigate fairly, got ${highDef.damage}`)
	const shredded = computeDamage({ atk: 100, mult: 1.0, def: 50, defIgnorePct: 0.15 })
	const normalDef = computeDamage({ atk: 100, mult: 1.0, def: 50, defIgnorePct: 0 })
	assert.ok(shredded.damage > normalDef.damage)
	assert.equal(computeDamage({ atk: 100, attackerElem: 'Băng', defenderElem: 'Hỏa' }).resisted, true)
})

test('Wave 9: all 14 non-boss V3_VIDEO_ROSTER mobs have distinct AI roles & patterns', () => {
	const normals = Object.values(V3_VIDEO_ROSTER).filter((m) => !m.isBoss)
	assert.equal(normals.length, 14)
	const patterns = new Set(normals.map((m) => m.aiPattern))
	assert.ok(patterns.has('tank') && patterns.has('healer') && patterns.has('ranged') && patterns.has('melee'))
	for (const m of normals) {
		assert.ok(['Đỡ đòn', 'Đánh nhanh', 'Đơn mục tiêu', 'Hỗ trợ'].includes(m.role), `invalid role on ${m.id}: ${m.role}`)
	}
})

test('Wave 9: 10 hero passives trigger cleanly and contain no obsolete Parry text', () => {
	for (const h of HEROES) {
		assert.equal(h.passives.length, 2)
		for (const p of h.passives) {
			assert.doesNotMatch(p.desc, /parry|đỡ đòn/i, `obsolete Parry passive on ${h.id}: ${p.desc}`)
		}
	}

	const party = [
		{ idx: 0, alive: true, hp: 60, maxHp: 120, shieldHp: 0, tu: 40, data: { id: 'hero_1' } },
		{ idx: 1, alive: true, hp: 100, maxHp: 100, shieldHp: 0, tu: 50, data: { id: 'hero_2' } },
		{ idx: 2, alive: true, hp: 90, maxHp: 90, shieldHp: 0, tu: 35, data: { id: 'hero_3' } },
	]
	applyHeroOpeningPassives(party)
	assert.equal(party[2].tu, 10)

	const gp = applyHeroGuardPassive(party[1], party)
	assert.equal(gp.ally.idx, 0)
	assert.ok(gp.amount >= 12)
	assert.equal(getTeamShieldDamageMult(party[0], party), 0.85)

	assert.ok(getHeroAttackPassiveMods({ data: { id: 'hero_1' } }, {}, { isFastCrit: true }).dmgMult > 1.1)
	assert.ok(getHeroAttackPassiveMods({ data: { id: 'hero_3' } }, { slowed: true }).dmgMult > 1.15)
	assert.equal(getHeroAttackPassiveMods({ data: { id: 'hero_4' } }, { burnTurns: 2 }).extraRage, 10)
	const av = getHeroAttackPassiveMods({ data: { id: 'hero_5' } }, { hp: 95, maxHp: 100, poisonTurns: 2 })
	assert.equal(av.dmgMult, 1.25)
	assert.equal(av.defIgnorePct, 0.15)
})

test('Wave 9: multi-phase bosses and 3-phase final dragon trigger correctly', () => {
	const dragon = { alive: true, hp: 600, maxHp: 1000, bossPhase: 1, data: { id: 'v3_boss_golden_dragon', isBoss: true } }
	const p2 = resolveBossPhaseTrigger(dragon, 'thien_gioi')
	assert.equal(p2.triggered, true)
	assert.equal(p2.phase, 2)
	assert.equal(dragon.bossAoEHeavy, true)
	dragon.hp = 250
	const p3 = resolveBossPhaseTrigger(dragon, 'thien_gioi')
	assert.equal(p3.triggered, true)
	assert.equal(p3.phase, 3)
	assert.equal(p3.partyTuDelay, 15)

	const moon = { alive: true, hp: 300, maxHp: 640, bossPhase: 1, data: { id: 'v3_boss_moon_dragon', isBoss: true } }
	assert.equal(resolveBossPhaseTrigger(moon, 'tang_kinh_cac').triggered, true)
	assert.equal(moon.bossAoEHeavy, true)

	const snow = { alive: true, hp: 300, maxHp: 760, bossPhase: 1, data: { id: 'v3_boss_ice_yeti', isBoss: true } }
	assert.equal(resolveBossPhaseTrigger(snow, 'tuyet_son').partyTuDelay, 25)

	const demon = { alive: true, hp: 300, maxHp: 680, bossPhase: 1, data: { id: 'v3_boss_demon_lord', isBoss: true } }
	const dRes = resolveBossPhaseTrigger(demon, 'ma_vuc')
	assert.equal(dRes.inflictBurnPoison, 2)
	assert.equal(demon.cleanseOnShieldBreak, true)

	const tiger = { alive: true, hp: 200, maxHp: 500, bossPhase: 1, tu: 40, data: { id: 'v3_boss_white_tiger', isBoss: true } }
	assert.equal(resolveBossPhaseTrigger(tiger, 'truc_lam').triggered, true)
	assert.equal(tiger.tu, 20)
})

test('Wave 9: smart auto-battle and game.js wiring checks', () => {
	assert.equal(pickAutoAction(0, { rage: 100 }), 'ultimate')
	assert.equal(
		pickAutoAction(5, {
			unit: { idx: 0, hp: 40, maxHp: 100, guard: false, shieldHp: 0, data: { id: 'hero_1' } },
			enemies: [{ alive: true, telegraphing: true, telegraphTargetIdx: 0 }],
		}),
		'guard'
	)
	assert.equal(pickAutoAction(5, { target: { shieldActive: true } }), 'basic')
	assert.equal(
		pickAutoAction(3, {
			unit: { idx: 1, hp: 100, maxHp: 100, data: { id: 'hero_2' } },
			party: [{ alive: true, shieldHp: 20 }, { alive: true, shieldHp: 20 }],
		}),
		'skill_1'
	)

	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /chooseEnemyAction\(/)
	assert.match(gameSrc, /resolveBossPhaseTrigger\(/)
	assert.match(gameSrc, /applyHeroOpeningPassives\(/)
	assert.match(gameSrc, /this\.waveNum % 5 === 0/)
})
