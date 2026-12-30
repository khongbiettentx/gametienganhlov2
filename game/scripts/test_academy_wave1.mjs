import test from 'node:test'
import assert from 'node:assert/strict'
import { ACADEMY_BANK, scoreSpeechMatch, computeCefrDashboard } from '../src/academyData.js'

test('Wave 1: ACADEMY_BANK has >=10 unique exercises per skill/level (>=120 total)', () => {
	const skills = ['listen', 'speak', 'read', 'write']
	const levels = ['basic', 'inter', 'adv']
	let total = 0
	for (const sk of skills) {
		assert.ok(ACADEMY_BANK[sk], `missing skill ${sk}`)
		for (const lv of levels) {
			const list = ACADEMY_BANK[sk][lv]
			assert.ok(Array.isArray(list) && list.length >= 10, `${sk}.${lv} must have >=10 items, got ${list?.length}`)
			total += list.length
			const seen = new Set()
			for (const item of list) {
				const key = String(item.phrase || item.passage || item.prompt || '').trim().toLowerCase()
				assert.ok(key.length > 0, `${sk}.${lv} item missing text key`)
				assert.equal(seen.has(key), false, `duplicate exercise in ${sk}.${lv}: ${key}`)
				seen.add(key)
				assert.ok(typeof item.explain === 'string' && item.explain.trim().length > 0, `${sk}.${lv} missing explain`)
				if (sk === 'listen' || sk === 'read') {
					assert.ok(Array.isArray(item.options) && item.options.length === 3, `${sk}.${lv} needs 3 options`)
					assert.ok(item.correct >= 0 && item.correct < item.options.length, `${sk}.${lv} invalid correct idx`)
					assert.equal(new Set(item.options).size, 3, `${sk}.${lv} duplicate options`)
				} else if (sk === 'speak') {
					assert.ok(Array.isArray(item.choices) && item.choices.length === 3, `speak.${lv} needs 3 choices`)
					assert.ok(item.correct >= 0 && item.correct < item.choices.length, `speak.${lv} invalid correct idx`)
					assert.equal(new Set(item.choices).size, 3, `speak.${lv} duplicate choices`)
				} else if (sk === 'write') {
					assert.ok(['fill', 'order', 'free'].includes(item.mode), `write.${lv} invalid mode ${item.mode}`)
					if (item.mode === 'free') assert.ok(item.minWords >= 3, `write.${lv} free minWords invalid`)
					else assert.ok(typeof item.answer === 'string' && item.answer.trim().length > 0, `write.${lv} missing answer`)
				}
			}
		}
	}
	assert.ok(total >= 120, `expected >=120 total exercises, got ${total}`)
})

test('Wave 1: scoreSpeechMatch handles exact, partial, punctuation, and empty transcripts', () => {
	const exact = scoreSpeechMatch('Ancient words, open the gate!', 'ancient words open the gate')
	assert.equal(exact.passed, true)
	assert.equal(exact.pct, 100)
	assert.equal(exact.missedWords.length, 0)

	const partial = scoreSpeechMatch('I am ready to learn ancient words.', 'i am ready learn words')
	assert.equal(partial.matchedCount, 5)
	assert.equal(partial.totalCount, 7)
	assert.equal(partial.passed, true)
	assert.deepEqual(partial.missedWords, ['to', 'ancient'])

	const fail = scoreSpeechMatch('The snowstorm starts tonight.', 'banana')
	assert.equal(fail.passed, false)
	assert.equal(fail.pct, 0)

	const empty = scoreSpeechMatch('Hello master', '')
	assert.equal(empty.passed, false)
	assert.equal(empty.matchedCount, 0)
})

test('Wave 1: computeCefrDashboard calculates zone percentages, CEFR tier, due count, and top wrong words', () => {
	const now = 1_000_000
	const zoneVocab = {
		truc_lam: [{ en: 'bamboo' }, { en: 'river' }],
		tang_kinh_cac: [{ en: 'book' }, { en: 'library' }],
		tuyet_son: [{ en: 'glacier' }, { en: 'summit' }],
		ma_vuc: [{ en: 'shadow' }, { en: 'betray' }],
		thien_gioi: [{ en: 'celestial' }, { en: 'radiant' }],
	}
	const leitnerAll = {
		bamboo: { box: 5, wrongCount: 0, nextDue: now + 50000 },
		river: { box: 2, wrongCount: 3, nextDue: now - 10 },
		book: { box: 4, wrongCount: 1, nextDue: now + 10000 },
	}
	const wrongWords = [
		{ en: 'river', vi: 'con sông', wrongCount: 3 },
		{ en: 'glacier', vi: 'sông băng', wrongCount: 5 },
	]
	const dashA2 = computeCefrDashboard({ zoneVocab, leitnerAll, wrongWords, academyStats: { streak: 4, accuracy: 82 }, nowMs: now })
	assert.equal(dashA2.cefrLevel, 'A2')
	assert.equal(dashA2.totalLearned, 3)
	assert.equal(dashA2.totalMastered, 2)
	assert.equal(dashA2.totalDue, 1)
	assert.equal(dashA2.topWrong[0].en, 'glacier')
	assert.equal(dashA2.topWrong[1].en, 'river')

	const dashB2 = computeCefrDashboard({
		zoneVocab,
		leitnerAll: { ...leitnerAll, celestial: { box: 5, wrongCount: 0, nextDue: now + 50000 } },
		wrongWords: [],
		academyStats: {},
		nowMs: now,
	})
	assert.equal(dashB2.cefrLevel, 'B2')
})
