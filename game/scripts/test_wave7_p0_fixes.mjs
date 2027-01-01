import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Lightweight localStorage mock for Node test runner
const mem = new Map()
globalThis.localStorage = {
	get length() { return mem.size },
	key: (i) => Array.from(mem.keys())[i] ?? null,
	getItem: (k) => (mem.has(k) ? mem.get(k) : null),
	setItem: (k, v) => { mem.set(String(k), String(v)) },
	removeItem: (k) => { mem.delete(String(k)) },
	clear: () => { mem.clear() },
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

const { exportAllSavesJson, importAllSavesJson } = await import('../src/storage.js')
const { default: progress } = await import('../src/progress.js')
const { default: skillTree } = await import('../src/skillTree.js')
const { parseWalkMask, slideMoveWithMask, isPointWalkable } = await import('../src/scenes/walkMask.js')

test('Wave 7: export/import saves preserves all kktv_* keys and skips backups', () => {
	mem.clear()
	const sampleKeys = [
		'kktv_rpg_v1',
		'kktv_pet_v1',
		'kktv_achievements_v1',
		'kktv_custom_vocab',
		'kktv_truclam_secret_v1',
		'kktv_ho_nguyet_v1',
		'kktv_audio_v1',
		'kktv_onboard_v1',
		'kktv_touch_mode_v1',
		'kktv_map_blocks_v1',
	]
	for (const k of sampleKeys) {
		localStorage.setItem(k, JSON.stringify({ key: k }))
	}
	localStorage.setItem('kktv_rpg_v1_corrupt_backup', '{bad')
	localStorage.setItem('kktv_import_backup_v1', '{}')
	localStorage.setItem('unrelated_key', 'skip_me')

	const json = exportAllSavesJson()
	const parsed = JSON.parse(json)
	for (const k of sampleKeys) {
		assert.ok(k in parsed.data, `export must include ${k}`)
	}
	assert.equal('kktv_rpg_v1_corrupt_backup' in parsed.data, false)
	assert.equal('kktv_import_backup_v1' in parsed.data, false)
	assert.equal('unrelated_key' in parsed.data, false)

	mem.clear()
	const res = importAllSavesJson(json)
	assert.equal(res.ok, true)
	for (const k of sampleKeys) {
		assert.equal(localStorage.getItem(k), JSON.stringify({ key: k }))
	}
	assert.equal(localStorage.getItem('kktv_rpg_v1_corrupt_backup'), null)
})

test('Wave 7: progress.reward awards skill points automatically on level-up', () => {
	const ptsBefore = skillTree.getPoints?.() ?? 0
	const prevLv = progress.level()
	const xpNeeded = progress.nextXp() - progress.xp
	const lvRes = progress.reward(Math.max(100, xpNeeded), 10)
	assert.equal(lvRes.leveledUp, true)
	assert.ok(lvRes.newLv > prevLv)
	const ptsAfter = skillTree.getPoints?.() ?? 0
	assert.equal(ptsAfter - ptsBefore, lvRes.newLv - lvRes.prevLv)
	const bonus = progress.bonus()
	assert.equal(typeof bonus.lvHp, 'number')
	assert.equal(typeof bonus.lvAtk, 'number')
})

test('Wave 7: slideMoveWithMask respects extraBlockedFn for 2.5D map blocks', () => {
	const cols = 40
	const rows = 20
	const grid = Array.from({ length: rows }, () => '1'.repeat(cols))
	const mask = parseWalkMask({ zone: 'test', cellSize: 16, cols, rows, grid })
	const solid = { x: 200, y: 120, w: 60, h: 40 }
	const blockedFn = (x, y, hw, hh) => x + hw > solid.x && x - hw < solid.x + solid.w && y + hh > solid.y && y - hh < solid.y + solid.h

	assert.equal(isPointWalkable(mask, 230, 140, 8, 6, blockedFn), false)
	assert.equal(isPointWalkable(mask, 160, 140, 8, 6, blockedFn), true)
	const moved = slideMoveWithMask(mask, 180, 140, 60, 0, 8, 6, blockedFn)
	assert.ok(moved.x + 8 <= solid.x + 0.5, `player should stop before block (got x=${moved.x})`)
})

test('Wave 7: regression checks for boss triggers, HUD spacing, mobile fly, modalManager, and IME', () => {
	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /soloMonster\?\.catalogId/)
	assert.match(gameSrc, /v3_boss_white_tiger/)
	assert.match(gameSrc, /v3_boss_moon_dragon/)
	assert.match(gameSrc, /unlockQuestSkill\('tl_secret_done', 'hero_1', 'tl_bamboo_secret'\)/)
	assert.match(gameSrc, /unit\.poisonTurns = 0/)
	assert.match(gameSrc, /const isFastCrit =/)

	const extrasSrc = fs.readFileSync(path.join(SRC_DIR, 'extras.js'), 'utf8')
	assert.match(extrasSrc, /game\.q\?\.audioText/)

	const mapNavSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(mapNavSrc, /scene\.__toggleFlyingSword = toggleFlyingSword/)
	const mountMatch = mapNavSrc.match(/mountBtn\s*=\s*scene\.add[\s\S]{0,60}?\.text\((\d+),\s*693/)
	const timeMatch = mapNavSrc.match(/const btn = scene\.add[\s\S]{0,60}?\.text\((\d+),\s*693,\s*TIME_PHASES/)
	assert.ok(mountMatch && timeMatch)
	assert.ok(Number(mountMatch[1]) - Number(timeMatch[1]) >= 120, `mountBtn (${mountMatch[1]}) and timeBtn (${timeMatch[1]}) must be well separated`)

	const mobileSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/mobileControls.js'), 'utf8')
	assert.match(mobileSrc, /__toggleFlyingSword/)

	const modalSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/modalManager.js'), 'utf8')
	assert.match(modalSrc, /#sm-mode-menu/)
	assert.match(modalSrc, /__kktvSyncTouchControls/)

	const settingsSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/settingsAndQuests.js'), 'utf8')
	assert.match(settingsSrc, /closeModal\(true\)/)

	const bagSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/bagAndBestiary.js'), 'utf8')
	assert.doesNotMatch(bagSrc, /listCol\.querySelector\('\.cx-input'\)/)

	const lkdSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/LangKhoiDauScene.js'), 'utf8')
	const smSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/SonMonPreviewScene.js'), 'utf8')
	assert.match(lkdSrc, /zoneKey: 'lang_khoi_dau'/)
	assert.match(lkdSrc, /pushModal\('sm_mode_menu'/)
	assert.match(smSrc, /zoneKey: 'son_mon'/)
})
