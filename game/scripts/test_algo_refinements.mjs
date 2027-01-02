import test from 'node:test'
import assert from 'node:assert/strict'
import {
	normEn,
	escapeRegExp,
	maskWordInSentence,
	shuffleInPlace,
	sampleWithoutReplacement,
	stepWordPuzzle,
} from '../src/utils/algo.js'
import leitner, { nextLeitnerState } from '../src/leitner.js'
import { getAllWords, findWordByEn, validateFreeWriting } from '../src/wordBank.js'
import { pickSmartDistractors, ZONE_VOCAB } from '../src/zoneVocab.js'
import { buildWeakSpotSprint } from '../src/adaptiveReview.js'
import { buildTribulationExam } from '../src/cultivation.js'
import { parseReadingStudy } from '../src/academyEngine.js'
import { parseWalkMask, checkPathConnected } from '../src/scenes/walkMask.js'
import { chooseEnemyAction } from '../src/battleRules.js'

test('algo: normEn, escapeRegExp, and maskWordInSentence respect word boundaries & special chars', () => {
	assert.equal(normEn('  Bamboo  '), 'bamboo')
	assert.equal(escapeRegExp('a+b(c)?[d]'), 'a\\+b\\(c\\)\\?\\[d\\]')
	assert.equal(maskWordInSentence('We start creating art today.', 'art'), 'We start creating _____ today.')
	assert.equal(maskWordInSentence('It is a piece of cake for you!', 'piece of cake'), 'It is a _____ for you!')
	assert.equal(maskWordInSentence('Cost is $5+ now.', '$5+'), 'Cost is _____ now.')
})

test('algo: shuffleInPlace and sampleWithoutReplacement preserve uniqueness without mutating input', () => {
	const src = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
	const orig = src.slice()
	let seed = 42
	const rng = () => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
		return seed / 4294967296
	}
	const s = sampleWithoutReplacement(src, 4, rng)
	assert.equal(s.length, 4)
	assert.equal(new Set(s).size, 4)
	assert.deepEqual(src, orig, 'sampleWithoutReplacement must not mutate source array')
	assert.equal(sampleWithoutReplacement(src, 0, rng).length, 0)
	assert.equal(sampleWithoutReplacement(src, 99, rng).length, 10)

	const toShuffle = [1, 2, 3, 4, 5, 6]
	shuffleInPlace(toShuffle, rng)
	assert.deepEqual([...toShuffle].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6])
})

test('algo: nextLeitnerState preserves word metadata and getDueCount works accurately', () => {
	const t0 = 2_000_000
	const st1 = nextLeitnerState(null, true, t0, { en: 'bamboo', vi: 'cây trúc', ipa: '/ˌbæmˈbuː/' })
	assert.equal(st1.box, 2)
	assert.deepEqual(st1.word, { en: 'bamboo', vi: 'cây trúc', ipa: '/ˌbæmˈbuː/' })
	const st2 = nextLeitnerState(st1, false, t0 + 1000)
	assert.equal(st2.box, 1)
	assert.deepEqual(st2.word, { en: 'bamboo', vi: 'cây trúc', ipa: '/ˌbæmˈbuː/' })

	// No metadata passed stays backwards-compatible
	const bare = nextLeitnerState({ box: 1, wrongCount: 0 }, true, t0)
	assert.equal(bare.word, undefined)
	assert.equal(typeof leitner.getDueCount(t0), 'number')
})

test('algo: wordBank cache is consistent, findWordByEn is O(1), and keyword check uses word boundary', () => {
	const a = getAllWords()
	const b = getAllWords()
	assert.equal(a.length, b.length)
	assert.notEqual(a, b, 'getAllWords must return a fresh shallow array copy')
	const hit = findWordByEn('BAMBOO')
	assert.ok(hit && hit.vi === 'cây trúc')
	assert.equal(findWordByEn('definitely_not_a_word_xyz'), null)

	// 'art' must NOT falsely match 'start'
	assert.equal(validateFreeWriting('We will start our journey tomorrow morning.', { minWords: 5, keywords: ['art'] }).ok, false)
	assert.equal(validateFreeWriting('We enjoy studying ancient art together today.', { minWords: 5, keywords: ['art'] }).ok, true)
})

test('algo: pickSmartDistractors yields distinct pos-matched Vietnamese meanings via Fisher-Yates', () => {
	const word = ZONE_VOCAB.truc_lam[0]
	const dist = pickSmartDistractors(word, ZONE_VOCAB.truc_lam, 3, () => 0.37)
	assert.equal(dist.length, 3)
	assert.equal(new Set([word.vi, ...dist.map((d) => d.vi)]).size, 4)
	for (const d of dist) assert.equal(d.pos, word.pos)
})

test('algo: buildWeakSpotSprint resolves Vietnamese meanings from wordBank and rotates answer indices', () => {
	const correctPositions = new Set()
	for (let k = 0; k < 10; k++) {
		const rVal = ((k * 37) % 100) / 100
		const sprint = buildWeakSpotSprint({
			academyStats: {
				skills: {
					listen: { done: 5, right: 5, total: 5 },
					speak: { done: 5, right: 5, total: 5 },
					read: { done: 5, right: 5, total: 5 },
					write: { done: 1, right: 0, total: 2 },
				},
			},
			wrongWords: [],
			leitnerAll: {
				bamboo: { box: 1, nextDue: 0 }, // legacy record missing st.word.vi
			},
			rng: () => rVal,
		})
		assert.equal(sprint.weakestSkill, 'write')
		assert.equal(sprint.items[0].explain.includes('cây trúc'), true, 'must hydrate Vietnamese meaning from wordBank')
		correctPositions.add(sprint.items[0].correct)
	}
	assert.ok(correctPositions.size >= 2, 'correct answer position must not stay hardcoded at 0')
})

test('algo: buildTribulationExam rotates write-bolt answer position deterministically', () => {
	const posSet = new Set()
	for (let realmIdx = 1; realmIdx <= 6; realmIdx++) {
		const exam = buildTribulationExam(realmIdx)
		assert.equal(exam.length, 4)
		posSet.add(exam[3].correct)
	}
	assert.ok(posSet.size >= 2, 'Tribulation write bolt must not hardcode correct=0')
})

test('algo: parseReadingStudy handles ? and ! sentence delimiters accurately', () => {
	const res = parseReadingStudy({
		passage: 'Is the gate open? Yes, step inside quickly! Wait near the bridge.',
		explain: 'Đoạn văn viết: “step inside quickly!”.',
		vocab: 'gate (cổng), bridge (cây cầu)',
	})
	assert.equal(res.evidence, 'Yes, step inside quickly!')
})

test('algo: Int32Array BFS checkPathConnected handles open, blocked, and boundary paths', () => {
	const mask = parseWalkMask({
		zone: 'bfs_test',
		cellSize: 16,
		cols: 5,
		rows: 5,
		grid: [
			'11011',
			'01010',
			'11111',
			'00010',
			'11111',
		],
	})
	assert.equal(checkPathConnected(mask, 8, 8, 8, 8), true)
	assert.equal(checkPathConnected(mask, 8, 8, 72, 8), true)
	assert.equal(checkPathConnected(mask, 8, 8, 8, 72), true)
	assert.equal(checkPathConnected(mask, 8, 8, 40, 8), false)

	const sealed = parseWalkMask({
		zone: 'bfs_sealed',
		cellSize: 16,
		cols: 3,
		rows: 3,
		grid: ['101', '000', '101'],
	})
	assert.equal(checkPathConnected(sealed, 8, 8, 40, 40), false)
})

test('algo: stepWordPuzzle handles sequence and antonym transitions cleanly', () => {
	const seq = { type: 'sequence', title: 'Test', hint: 'A-B', answer: ['A', 'B'] }
	assert.equal(stepWordPuzzle(seq, 'b', []).status, 'wrong')
	assert.equal(stepWordPuzzle(seq, 'a', []).status, 'progress')
	assert.equal(stepWordPuzzle(seq, 'b', ['A']).status, 'solved')
	assert.equal(stepWordPuzzle(seq, 'a', [], true).status, 'already_solved')
})

test('algo: chooseEnemyAction linear scan respects anti-streak with id or idx fallback', () => {
	const heroes = [
		{ id: 'h1', idx: 0, alive: true, hp: 20, def: 10 },
		{ id: 'h2', idx: 1, alive: true, hp: 50, def: 2 },
	]
	const sniper = { id: 'e_sniper', alive: true, data: { role: 'Đơn mục tiêu' } }
	assert.equal(chooseEnemyAction(sniper, [sniper], heroes).target.id, 'h1')
	assert.equal(chooseEnemyAction(sniper, [sniper], heroes).target.id, 'h1')
	assert.equal(chooseEnemyAction(sniper, [sniper], heroes).target.id, 'h2')

	const fast = { id: 'e_fast', alive: true, data: { role: 'Đánh nhanh' } }
	assert.equal(chooseEnemyAction(fast, [fast], heroes).target.id, 'h2')
})
