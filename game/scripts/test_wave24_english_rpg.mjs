import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GRAMMAR_TOPICS, getGrammarTopic, checkGrammarAnswer } from '../src/grammarData.js'
import { buildWeakSpotSprint, detectWeakestSkill } from '../src/adaptiveReview.js'
import { NPC_ROLEPLAY_SCENARIOS, getRoleplayForNpc } from '../src/data/npcRoleplayData.js'
import academy, { MAX_STREAK_FREEZES, STREAK_FREEZE_COST } from '../src/academy.js'
import progress from '../src/progress.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('Wave 24: Grammar Codex has 8 core topics x 3 drills (24 total) and checks answers accurately', () => {
	assert.equal(GRAMMAR_TOPICS.length, 8)
	let totalDrills = 0
	for (const t of GRAMMAR_TOPICS) {
		assert.ok(t.formula && t.tip && t.examples.length >= 2)
		assert.equal(t.drills.length, 3, `${t.id} should have 3 drills`)
		totalDrills += t.drills.length
		assert.equal(checkGrammarAnswer(t.id, 0, t.drills[0].correct).ok, true)
		assert.equal(checkGrammarAnswer(t.id, 0, (t.drills[0].correct + 1) % t.drills[0].options.length).ok, false)
	}
	assert.equal(totalDrills, 24)
	assert.ok(getGrammarTopic('conditionals'))
})

test('Wave 24: Adaptive 3-minute sprint detects weakest skill and generates 5 valid items', () => {
	const stats = {
		skills: {
			listen: { done: 8, right: 8, total: 8 },
			speak: { done: 4, right: 1, total: 4 },
			read: { done: 6, right: 5, total: 6 },
			write: { done: 5, right: 4, total: 5 },
		},
	}
	assert.equal(detectWeakestSkill(stats), 'speak')
	const sprint = buildWeakSpotSprint({
		academyStats: stats,
		wrongWords: [{ en: 'serenity', vi: 'sự tĩnh tại' }],
		grammarMastered: { present_simple: true },
	})
	assert.equal(sprint.weakestSkill, 'speak')
	assert.equal(sprint.items.length, 5)
	for (const it of sprint.items) {
		assert.ok(it.prompt && it.options.length >= 2 && Number.isInteger(it.correct))
	}
})

test('Wave 24: Streak Freeze buys, caps at 3, and saves streak after missing 1 day', () => {
	academy._setStateForTests({
		streak: 5,
		lastStudyDate: '2026-12-29',
		streakFreezes: 0,
	})
	progress.reward(0, STREAK_FREEZE_COST * 2)
	const b1 = academy.buyStreakFreeze()
	assert.equal(b1.ok, true)
	assert.equal(academy.getStreakFreezes(), 1)
	assert.equal(MAX_STREAK_FREEZES, 3)

	const res = academy.completeSkill('listen', { todayOverride: '2026-12-31' })
	assert.equal(res.freezeUsed, true)
	assert.equal(res.streak, 6)
	assert.equal(academy.getStreakFreezes(), 0)

	assert.equal(academy.markGrammarMastered('present_simple'), true)
	assert.equal(academy.markGrammarMastered('present_simple'), false)
	assert.equal(academy.getStats().grammarMasteredCount, 1)
})

test('Wave 25: 10 NPC English roleplay scenarios resolve by v3Key/npcId with 3 choices each', () => {
	assert.equal(NPC_ROLEPLAY_SCENARIOS.length, 10)
	for (const sc of NPC_ROLEPLAY_SCENARIOS) {
		assert.equal(sc.choices.length, 3)
		assert.equal(sc.choices.filter((c) => c.ok).length, 1)
		assert.ok(sc.enWord?.en && sc.enWord?.vi)
	}
	assert.equal(getRoleplayForNpc('lkd_tea', 'tea_vendor')?.id, 'rp_tea_vendor')
	assert.equal(getRoleplayForNpc('sm_smith', 'blacksmith')?.id, 'rp_blacksmith')
	assert.equal(getRoleplayForNpc('unknown_npc', 'unknown_key'), null)
})

test('Wave 25: static wiring checks for branching dialogue, roleplay hook, grammar, and sprint tabs', () => {
	const dlgSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/npcDialogue.js'), 'utf8')
	assert.match(dlgSrc, /celeste-choices/, 'npcDialogue must render branching choices')

	const baseSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(baseSrc, /getRoleplayForNpc/, 'ScenicMapBase must attach NPC roleplay choices')

	const studioSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/academyStudio.js'), 'utf8')
	assert.match(studioSrc, /buyStreakFreeze/, 'academyStudio must expose Streak Freeze button')
	assert.match(studioSrc, /renderGrammarTab/, 'academyStudio must render Grammar tab')
	assert.match(studioSrc, /renderSprintTab/, 'academyStudio must render 3-minute Sprint tab')
})
