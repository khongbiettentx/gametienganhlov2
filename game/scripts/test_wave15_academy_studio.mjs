import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
	buildListenCloze,
	buildListenDictation,
	tokenizeInteractiveText,
	evaluateSpeakingAttempt,
	parseReadingStudy,
	buildWordTiles,
	diffLetters,
	revealHint,
	buildFreeWritingTargets,
	evaluateFreeWritingLive,
} from '../src/academyEngine.js'
import academy, { ACADEMY_BUFF_META } from '../src/academy.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('Wave 15: Listening Cloze, Dictation, and interactive transcript token lookup', () => {
	const item = { phrase: 'The ancient sword is on the stone table.' }
	const cloze = buildListenCloze(item, [{ en: 'temple', vi: 'đền' }, { en: 'bridge', vi: 'cây cầu' }])
	assert.ok(cloze.maskedPhrase.includes('_____'), 'maskedPhrase must contain blank')
	assert.equal(cloze.choices.length, 4, 'must provide 4 choices')
	assert.ok(cloze.choices.includes(cloze.answer), 'choices must contain answer')

	const dict = buildListenDictation(item)
	assert.equal(dict.expectedWords.length, 8)
	assert.equal(dict.chips.length, 8)
	assert.equal(dict.check(dict.expectedWords).ok, true)
	assert.equal(dict.check(['wrong']).ok, false)

	const toks = tokenizeInteractiveText('Ancient words open the gate.', 'ancient (cổ xưa), gate (cánh cổng)', null)
	const ancientTok = toks.find((t) => t.word === 'ancient')
	assert.equal(ancientTok?.isKey, true)
	assert.equal(ancientTok?.vi, 'cổ xưa')
})

test('Wave 15: Speaking evaluation tiers and missed word reporting', () => {
	const perfect = evaluateSpeakingAttempt('I am ready to learn.', 'i am ready to learn')
	assert.equal(perfect.passed, true)
	assert.equal(perfect.tier, 'master')
	assert.equal(perfect.missedWords.length, 0)

	const retry = evaluateSpeakingAttempt('I am ready to learn.', 'hello world')
	assert.equal(retry.passed, false)
	assert.equal(retry.tier, 'retry')
	assert.ok(retry.missedWords.length >= 3)
})

test('Wave 15: Reading interactive study parses key vocab and evidence highlight', () => {
	const item = {
		passage: 'Scholars used it to record medicine and astronomy. Warriors trained every morning.',
		vocab: 'scholars (học giả), astronomy (thiên văn học)',
		explain: 'Đoạn văn nói: “record medicine and astronomy”.',
	}
	const study = parseReadingStudy(item, null)
	assert.ok(study.tokens.some((t) => t.word === 'scholars' && t.isKey && t.vi === 'học giả'))
	assert.ok(study.evidence.toLowerCase().includes('medicine'), 'evidence sentence should match explain quote')
})

test('Wave 15: Writing Word-Tile builder, letter diff, hint reveal, and live free-writing keywords', () => {
	const orderItem = {
		mode: 'order',
		prompt: 'Sắp xếp: [ gate / open / the / ancient / words ]',
		answer: 'ancient words open the gate',
	}
	const wt = buildWordTiles(orderItem)
	assert.equal(wt.tiles.length, 5)
	assert.equal(wt.checkOrder(['ancient', 'words', 'open', 'the', 'gate']).ok, true)
	assert.equal(wt.checkOrder(['gate', 'open']).ok, false)

	const diff = diffLetters('swrod', 'sword')
	assert.equal(diff[0].state, 'match')
	assert.equal(diff[2].state, 'wrong')
	assert.equal(revealHint('sword', 2), 's w _ _ _')

	const targets = buildFreeWritingTargets({}, 'basic', null)
	assert.ok(targets.length >= 3)
	const live = evaluateFreeWritingLive('I learn sword skills every morning on the bridge.', targets, 4)
	assert.equal(live.valid, true)
	assert.ok(live.matchedSet.includes('sword'))
	assert.ok(live.matchedSet.includes('learn'))
})

test('Wave 15: Academy 10-minute 4-Skill Buffs and combo multiplier work cleanly', () => {
	assert.equal(Object.keys(ACADEMY_BUFF_META).length, 4)
	const now = Date.now()
	academy.grantSkillBuff('listen', 60_000, now)
	academy.grantSkillBuff('speak', 60_000, now)
	academy.grantSkillBuff('read', 60_000, now)
	academy.grantSkillBuff('write', 60_000, now)
	const active = academy.getActiveBuffs(now + 1000)
	assert.equal(active.list.length, 4)
	assert.ok(active.xpMult > 1.14)
	assert.ok(active.skillDmgMult > 1.14)
	assert.ok(active.critBonus >= 0.09)
	assert.equal(active.quizTimeBonus, 2)
	assert.ok(active.shieldBreakMult > 1.19)

	const expired = academy.getActiveBuffs(now + 120_000)
	assert.equal(expired.list.length, 0)
	assert.equal(expired.xpMult, 1)

	const rw = academy.completeSkill('read', { combo: 3 })
	assert.equal(rw.comboMult, 1.5)
	assert.equal(rw.buff?.id, 'read')
})

test('Wave 15: UI, Game combat buffs, ScenicMapBase shrine overlay, and MapNavigation buff pill are wired', () => {
	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.match(uiSrc, /createAcademyStudio/, 'ui.js must import/use createAcademyStudio')
	assert.match(uiSrc, /closeDaily\(\)/, 'ui.js must implement closeDaily()')

	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /academy\.getActiveBuffs\(\)/, 'game.js must apply academy active buffs')
	assert.match(gameSrc, /shieldBreakMult/, 'game.js must apply writing buff to shield break')
	assert.match(gameSrc, /skillDmgMult/, 'game.js must apply speaking buff to skill damage')
	assert.match(gameSrc, /quizTimeBonus/, 'game.js must apply reading buff to quiz timer')
	assert.match(gameSrc, /xpMult/, 'game.js must apply listening buff to XP gain')

	const baseSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(baseSrc, /__openAcademyStudio/, 'ScenicMapBase must open Academy Studio in-world from Skill Shrines')

	const navSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(navSrc, /kktv:academy-buff-changed/, 'MapNavigation must react to buff updates')
})
