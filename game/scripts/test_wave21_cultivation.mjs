import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cultivation, { CULTIVATION_REALMS, buildTribulationExam, computeSkillRadar } from '../src/cultivation.js'
import progress from '../src/progress.js'
import {
	SAVE_SLOT_COUNT,
	saveToSlot,
	listSaveSlots,
	loadFromSlot,
	deleteSaveSlot,
	exportAllSavesJson,
} from '../src/storage.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

function installMockStorage() {
	const store = new Map()
	globalThis.localStorage = {
		get length() { return store.size },
		key(i) { return [...store.keys()][i] ?? null },
		getItem(k) { return store.has(k) ? store.get(k) : null },
		setItem(k, v) { store.set(String(k), String(v)) },
		removeItem(k) { store.delete(String(k)) },
		clear() { store.clear() },
	}
	return store
}

test('Wave 21: 7 cultivation realms mapped to CEFR, breakthrough gating, and 4-bolt Tribulation exam', () => {
	cultivation.resetForTests()
	assert.equal(CULTIVATION_REALMS.length, 7)
	assert.equal(cultivation.getCurrentRealm().id, 'luyen_khi')
	assert.equal(cultivation.getCurrentRealm().cefr, 'A1')

	const notReady = cultivation.canAttemptBreakthrough({ level: 1, wordsLearned: 0 })
	assert.equal(notReady.ready, false)
	assert.equal(notReady.missingLevel, 2)
	assert.equal(notReady.missingWords, 12)

	const ready = cultivation.canAttemptBreakthrough({ level: 3, wordsLearned: 15 })
	assert.equal(ready.ready, true)
	assert.equal(ready.nextRealm.id, 'truc_co')

	const exam = buildTribulationExam(1)
	assert.equal(exam.length, 4)
	assert.deepEqual(exam.map((e) => e.skill), ['listen', 'speak', 'read', 'write'])

	const failRes = cultivation.completeBreakthrough(2, 4)
	assert.equal(failRes.ok, false)
	assert.equal(cultivation.getCurrentRealm().id, 'luyen_khi')

	let coinsGot = 0
	let ptsGot = 0
	const passRes = cultivation.completeBreakthrough(3, 4, {
		onRewardCoins: (c) => { coinsGot += c },
		onAddSkillPoints: (p) => { ptsGot += p },
	})
	assert.equal(passRes.ok, true)
	assert.equal(cultivation.getCurrentRealm().id, 'truc_co')
	assert.equal(coinsGot, 100)
	assert.equal(ptsGot, 2)

	const bonus = progress.bonus()
	assert.ok(bonus.atk >= 6, `progress.bonus().atk should include realm atk (+6), got ${bonus.atk}`)
	assert.ok(bonus.hp >= 35, `progress.bonus().hp should include realm hp (+35), got ${bonus.hp}`)
})

test('Wave 21: 30-day Study Heatmap levels and 4-axis Skill Radar', () => {
	cultivation.resetForTests()
	const now = Date.now()
	cultivation.recordDailyStudyActivity(4)
	const hm = cultivation.getStudyHeatmap30Days(now)
	assert.equal(hm.length, 30)
	assert.equal(hm[29].count, 4)
	assert.equal(hm[29].level, 2)

	const radar = computeSkillRadar({
		skills: {
			listen: { done: 10, right: 9, total: 10 },
			speak: { done: 5, right: 4, total: 5 },
			read: { done: 0, right: 0, total: 0 },
			write: { done: 2, right: 1, total: 2 },
		},
	})
	assert.equal(radar.length, 4)
	assert.ok(radar[0].score > radar[2].score)
})

test('Wave 21: 3 Save Slots save/list/load/delete without recursive slot embedding', () => {
	const store = installMockStorage()
	store.set('kktv_rpg_v1', JSON.stringify({ xp: 250, coins: 99 }))
	assert.equal(SAVE_SLOT_COUNT, 3)

	const s1 = saveToSlot(1, { realm: 'Trúc Cơ', cefr: 'A2', level: 3, coins: 99 })
	assert.equal(s1.ok, true)
	const exported = JSON.parse(exportAllSavesJson())
	assert.equal(Object.keys(exported.data).some((k) => k.startsWith('kktv_slot_')), false, 'exportAllSavesJson must exclude kktv_slot_*')

	const list = listSaveSlots()
	assert.equal(list[0].empty, false)
	assert.equal(list[0].meta.realm, 'Trúc Cơ')
	assert.equal(list[1].empty, true)

	store.set('kktv_rpg_v1', JSON.stringify({ xp: 0, coins: 0 }))
	const loaded = loadFromSlot(1)
	assert.equal(loaded.ok, true)
	assert.equal(JSON.parse(store.get('kktv_rpg_v1')).coins, 99)

	deleteSaveSlot(1)
	assert.equal(listSaveSlots()[0].empty, true)
})

test('Wave 22: static wiring checks for realm aura, HUD profile modal, and heatmap tracking', () => {
	const baseSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(baseSrc, /__realmAura/, 'ScenicMapBase must render __realmAura')
	assert.match(baseSrc, /kktv:realm-changed/, 'ScenicMapBase must refresh aura on realm change')

	const navSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(navSrc, /openCultivatorProfileModal/, 'MapNavigation must open cultivator profile modal')
	assert.match(navSrc, /kktv:realm-changed/, 'MapNavigation must react to realm change')

	const acadSrc = fs.readFileSync(path.join(SRC_DIR, 'academy.js'), 'utf8')
	assert.match(acadSrc, /recordDailyStudyActivity/, 'academy.js must log daily study activity for heatmap')

	const progSrc = fs.readFileSync(path.join(SRC_DIR, 'progress.js'), 'utf8')
	assert.match(progSrc, /getRealmBonus/, 'progress.js must add realm stat bonus')
})
