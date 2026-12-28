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

import { MONSTERS_BY_ZONE } from '../src/data/monsters.js'

test('all 5 combat zones have 20 monsters including 1 boss with valid HD sprite path', () => {
	for (const zone of ['truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']) {
		const list = MONSTERS_BY_ZONE[zone]
		assert.ok(Array.isArray(list) && list.length === 20, `${zone} must have 20 monsters`)
		const bosses = list.filter((m) => m.isBoss)
		assert.equal(bosses.length, 1, `${zone} must have exactly 1 boss`)
		for (const m of list) {
			assert.ok(typeof (m.hdSprite || m.sprite) === 'string' && (m.hdSprite || m.sprite).startsWith('assets/monsters/'), `${zone}/${m.id} invalid sprite`)
		}
	}
})
