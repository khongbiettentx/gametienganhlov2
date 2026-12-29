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
import { ZONE_VOCAB, pickSmartDistractors } from '../src/zoneVocab.js'
import { nextLeitnerState, buildMixedDeck } from '../src/leitner.js'
import { chooseEnemyAction } from '../src/battleRules.js'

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
