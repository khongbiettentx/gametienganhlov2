import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ACHIEVEMENTS, evaluateAchievements } from '../src/achievements.js'
import { resolveQuestTarget, formatDirectionLabel, normalizeQuestZone } from '../src/questCompass.js'
import { ONBOARD_STEPS } from '../src/ui/onboarding.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GAME_DIR = path.resolve(__dirname, '..')

test('Wave 3: evaluateAchievements unlocks progressively including grand_master', () => {
	assert.equal(ACHIEVEMENTS.length, 10)
	const early = evaluateAchievements({ level: 1, wordsLearned: 0 }, [])
	assert.deepEqual(early.unlockedIds, ['first_step'])

	const mid = evaluateAchievements({
		level: 3,
		wordsLearned: 15,
		wordsMastered: 22,
		academyDone: 4,
		streak: 3,
		questsClaimed: 2,
		waypointsUnlocked: 4,
		visitedSky: false,
	}, early.unlockedIds)
	assert.ok(mid.unlockedIds.includes('grand_master'), 'grand_master should unlock once >=6 others are unlocked')
	assert.ok(mid.newlyUnlocked.length >= 6)
})

test('Wave 3: resolveQuestTarget & formatDirectionLabel handle same-zone and cross-zone targets', () => {
	assert.equal(normalizeQuestZone('tang_kinh_cac'), 'ho_nguyet')
	const sameZone = resolveQuestTarget({
		zoneKey: 'lang_khoi_dau',
		activeQuest: { zone: 'son_mon', title: 'Khởi Đầu Cổ Ngữ', desc: 'Ghé Bia Học Viện Cổ Ngữ.' },
		interactables: [{ x: 1120, y: 400, label: '🎓 Học Viện Cổ Ngữ' }],
		waypoints: [],
		portals: [{ x: 5640, y: 465, label: 'Lên Sơn Môn' }],
	})
	assert.equal(sameZone.mode, 'point')
	assert.equal(sameZone.x, 1120)

	const crossZone = resolveQuestTarget({
		zoneKey: 'lang_khoi_dau',
		activeQuest: { zone: 'tuyet_son', title: 'Đỉnh Long', desc: 'Lên Tuyết Sơn.' },
		interactables: [],
		portals: [],
	})
	assert.equal(crossZone.mode, 'other_zone')
	assert.equal(crossZone.targetZone, 'tuyet_son')

	assert.match(formatDirectionLabel(240, 0), /Đông/)
	assert.match(formatDirectionLabel(0, -240), /Bắc/)
	assert.match(formatDirectionLabel(-240, 0), /Tây/)
})

test('Wave 3: onboarding has 4 steps and vite.config.js enables vendor code-splitting', () => {
	assert.equal(ONBOARD_STEPS.length, 4)
	assert.equal(new Set(ONBOARD_STEPS.map((s) => s.id)).size, 4)
	const viteCfg = fs.readFileSync(path.join(GAME_DIR, 'vite.config.js'), 'utf8')
	assert.match(viteCfg, /manualChunks/)
	assert.match(viteCfg, /vendor-phaser/)
	assert.match(viteCfg, /vendor-audio/)
})
