import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { TOEIC_LEVELS, TOEIC_BANK } from '../src/toeicData.js'
import toeicProgress, {
	recordToeicAttempt,
	getLevelSummary,
} from '../src/toeicProgress.js'
import {
	buildListenCloze,
	buildListenDictation,
	evaluateSpeakingAttempt,
	parseReadingStudy,
	buildWordTiles,
	evaluateFreeWritingLive,
} from '../src/academyEngine.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('TOEIC Bank: đúng 4 trình độ × 4 kỹ năng × 5 bài = 80 bài đủ trường dữ liệu & tương thích academyEngine', () => {
	assert.deepEqual(TOEIC_LEVELS.map((l) => l.id), ['t350', 't550', 't700', 't850'])

	const skills = ['listen', 'speak', 'read', 'write']
	let total = 0
	const correctDist = { listen: new Set(), speak: new Set(), read: new Set() }

	for (const sk of skills) {
		for (const lv of TOEIC_LEVELS) {
			const list = TOEIC_BANK[sk]?.[lv.id]
			assert.ok(Array.isArray(list), `Missing TOEIC_BANK.${sk}.${lv.id}`)
			assert.equal(list.length, 5, `TOEIC_BANK.${sk}.${lv.id} must have 5 items, got ${list.length}`)
			for (const [idx, item] of list.entries()) {
				total++
				assert.ok(item.part && item.part.length >= 4, `${sk}.${lv.id}[${idx}] missing part`)
				assert.ok(item.explain && item.explain.length >= 8, `${sk}.${lv.id}[${idx}] missing explain`)
				if (sk === 'listen') {
					assert.ok(item.phrase && item.phrase.split(/\s+/).length >= 5)
					assert.ok(Array.isArray(item.options) && item.options.length >= 3)
					assert.ok(item.correct >= 0 && item.correct < item.options.length)
					correctDist.listen.add(item.correct)
					const cz = buildListenCloze(item, null)
					assert.ok(cz.maskedPhrase.includes('_____') && cz.choices.includes(cz.answer))
					const dt = buildListenDictation(item)
					assert.equal(dt.check(dt.expectedWords).ok, true)
				} else if (sk === 'speak') {
					assert.ok(item.phrase && item.sample && item.prompt && item.hint)
					assert.ok(Array.isArray(item.choices) && item.choices.length >= 3)
					assert.ok(item.correct >= 0 && item.correct < item.choices.length)
					correctDist.speak.add(item.correct)
					const ev = evaluateSpeakingAttempt(item.phrase, item.phrase)
					assert.equal(ev.passed, true)
				} else if (sk === 'read') {
					assert.ok(item.passage && item.question)
					assert.ok(Array.isArray(item.options) && item.options.length === 4)
					assert.ok(item.correct >= 0 && item.correct < 4)
					correctDist.read.add(item.correct)
					const study = parseReadingStudy(item, null)
					assert.ok(study.tokens.length > 0)
				} else if (sk === 'write') {
					assert.ok(['fill', 'order', 'free'].includes(item.mode))
					assert.ok(item.prompt && item.answer && item.hint)
					if (item.mode === 'order') {
						const wt = buildWordTiles(item)
						assert.equal(wt.checkOrder(item.answer.split(/\s+/)).ok, true)
					} else if (item.mode === 'free') {
						assert.ok(Array.isArray(item.keywords) && item.keywords.length >= 3, `${lv.id} free writing must provide TOEIC keywords`)
						const live = evaluateFreeWritingLive(item.answer, item.keywords, item.minWords || 4)
						assert.equal(live.valid, true)
					}
				}
			}
		}
	}
	assert.equal(total, 80, `Expected exactly 80 TOEIC items, got ${total}`)
	assert.ok(correctDist.listen.size >= 3, 'TOEIC listen correct answers must be distributed across choices (not all index 0)')
	assert.ok(correctDist.speak.size >= 3, 'TOEIC speak correct answers must be distributed across choices (not all index 0)')
	assert.ok(correctDist.read.size >= 4, 'TOEIC read correct answers must be distributed across A/B/C/D (not all index 0)')
})

test('TOEIC Progress: ghi nhận lượt luyện tập & tính tiến độ 4 trình độ', () => {
	toeicProgress.resetForTests()
	recordToeicAttempt('t350', 'listen', true)
	recordToeicAttempt('t350', 'listen', true)
	recordToeicAttempt('t350', 'read', false)
	recordToeicAttempt('t700', 'write', true)

	const summary = getLevelSummary()
	assert.equal(summary.length, 4)
	const s350 = summary.find((x) => x.level === 't350')
	assert.equal(s350.done, 3)
	assert.equal(s350.right, 2)
	assert.equal(s350.accuracy, 67)
	const s700 = summary.find((x) => x.level === 't700')
	assert.equal(s700.done, 1)
	assert.equal(s700.accuracy, 100)
	toeicProgress.resetForTests()
})

test('TOEIC Academy Studio wiring & no external Drive URLs remain', () => {
	const studioSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/academyStudio.js'), 'utf8')
	assert.match(studioSrc, /acad-track-switch/, 'Must render track switcher')
	assert.match(studioSrc, /TOEIC_BANK/, 'Must integrate TOEIC_BANK')
	assert.match(studioSrc, /toeicProgress\.recordToeicAttempt/, 'Must record TOEIC attempts')
	assert.doesNotMatch(studioSrc, /TOEIC_DRIVE_CATALOG|Tài Liệu Drive|renderDriveTab/, 'Drive tab must be removed')

	const walkJs = (dir) => {
		const out = []
		for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
			const full = path.join(dir, ent.name)
			if (ent.isDirectory()) out.push(...walkJs(full))
			else if (ent.name.endsWith('.js')) out.push(full)
		}
		return out
	}
	for (const f of walkJs(SRC_DIR)) {
		const src = fs.readFileSync(f, 'utf8')
		assert.doesNotMatch(src, /drive\.google\.com|docs\.google\.com/, `External Drive/Docs URL found in ${f}`)
	}
})
