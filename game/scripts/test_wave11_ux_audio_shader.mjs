import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolveAtmosphereConfig } from '../src/world/WorldAtmosphereLayer.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('Wave 11: audio routes ambient through ambientBus, uses 5s pink noise, Howl.fade, and visibility-safe timer', () => {
	const audioSrc = fs.readFileSync(path.join(SRC_DIR, 'audio.js'), 'utf8')
	assert.match(audioSrc, /ambientBus = ctx\.createGain\(\)/)
	assert.match(audioSrc, /ambientBus\.connect\(compressor \|\| ctx\.destination\)/)
	assert.match(audioSrc, /ctx\.sampleRate \* 5/)
	assert.match(audioSrc, /activeHowl\.fade\(/)
	assert.match(audioSrc, /document\.hidden/)
	const motifFn = audioSrc.match(/function playAmbientMotif[\s\S]*?\n\}/)
	assert.ok(motifFn && !/\.connect\(ctx\.destination\)/.test(motifFn[0]), 'playAmbientMotif must not bypass ambientBus')
	const startAmb = audioSrc.match(/startAmbient\(zoneKey\)[\s\S]*?stopAmbient\(\)/)
	assert.ok(startAmb && !/\.connect\(c\.destination\)/.test(startAmb[0]), 'startAmbient must not bypass ambientBus')
	assert.ok(startAmb && !/setInterval\(/.test(startAmb[0]), 'startAmbient should use setTimeout instead of setInterval')
})

test('Wave 11: mobile quick-dock and responsive modal CSS are present', () => {
	const mobileSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/mobileControls.js'), 'utf8')
	assert.match(mobileSrc, /touch-quick-dock/)
	for (const m of ['worldmap', 'bag', 'skill', 'craft', 'quests']) {
		assert.match(mobileSrc, new RegExp(`data-modal="${m}"`))
	}
	const stylesSrc = fs.readFileSync(path.join(SRC_DIR, 'styles/ui.css'), 'utf8')
	assert.match(stylesSrc, /@media \(max-width:900px\)/)
	assert.match(stylesSrc, /\.touch-quick-dock/)
})

test('Wave 11: textSpeed typewriter, showHints, F2/F3 gating, culling, and Day/Night shader sync', () => {
	const dlgSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/npcDialogue.js'), 'utf8')
	assert.match(dlgSrc, /loadGameSettings/)
	assert.match(dlgSrc, /textSpeed/)
	assert.match(dlgSrc, /isTyping/)

	const scenicSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(scenicSrc, /if \(import\.meta\.env\?\.DEV\) attachWalkMaskEditor/)
	assert.match(scenicSrc, /scene\.__showHints/)
	assert.match(scenicSrc, /focusActive:\s*!modalOpen && nearBoss/)
	assert.match(scenicSrc, /tweens:\s*patrolTweens/)
	assert.match(scenicSrc, /worldView/)

	const mapNavSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(mapNavSrc, /fpsVisible = Boolean\(import\.meta\.env\?\.DEV\)/)
	assert.match(mapNavSrc, /lang_khoi_dau:\s*\{ wash:/)
	assert.match(mapNavSrc, /worldPostFX\?\.setTimePhase/)
	assert.match(mapNavSrc, /if \(kind === 'quests'\)/)

	const fxSrc = fs.readFileSync(path.join(SRC_DIR, 'shaders/PostFXPipelines.js'), 'utf8')
	assert.match(fxSrc, /uniform float uNightFactor/)
	assert.match(fxSrc, /resolveTimePhaseNightFactor/)
	assert.match(fxSrc, /setTimePhase\(phaseKey\)/)

	const battleShaderBlock = fxSrc.match(/const BATTLE_FRAG_SHADER = `([\s\S]*?)`/)
	assert.ok(battleShaderBlock, 'BATTLE_FRAG_SHADER must exist')
	assert.match(battleShaderBlock[1], /uniform float uNightFactor;/, 'BATTLE_FRAG_SHADER must declare uNightFactor uniform')
	const battlePipeBlock = fxSrc.match(/class BattlePostFXPipeline[\s\S]*?onPreRender\(\) \{([\s\S]*?)\n\t\}/)
	assert.ok(battlePipeBlock, 'BattlePostFXPipeline.onPreRender must exist')
	assert.match(battlePipeBlock[1], /this\.set1f\('uNightFactor',\s*this\._nightFactor\)/, 'BattlePostFXPipeline must upload uNightFactor')
})

test('Wave 1 (Đợt 1): resolveAtmosphereConfig scales cleanly across high/medium/off and day/sunset/night', () => {
	const off = resolveAtmosphereConfig('lang_khoi_dau', 'off', 'morning')
	assert.equal(off.enabled, false)
	assert.equal(off.sunbeamCount, 0)
	assert.equal(off.waterGlintCount, 0)

	const med = resolveAtmosphereConfig('lang_khoi_dau', 'medium', 'morning')
	assert.equal(med.enabled, true)
	assert.equal(med.sunbeamCount, 0)
	assert.equal(med.waterGlintCount, 12)

	const highDay = resolveAtmosphereConfig('truc_lam', 'high', 'morning')
	assert.equal(highDay.enabled, true)
	assert.equal(highDay.sunbeamCount, 3)
	assert.equal(highDay.waterGlintCount, 24)
	assert.equal(highDay.lanternBoost, 1.0)

	const highSunset = resolveAtmosphereConfig('son_mon', 'high', 'sunset')
	assert.ok(highSunset.lanternBoost > 1.2)
	assert.equal(highSunset.sunbeamColor, 0xfdba74)

	const highNight = resolveAtmosphereConfig('truc_lam', 'high', 'night')
	assert.equal(highNight.sunbeamCount, 0)
	assert.equal(highNight.lanternBoost, 1.75)

	const moonNight = resolveAtmosphereConfig('ho_nguyet', 'high', 'night')
	assert.ok(moonNight.sunbeamCount > 0, 'Ho Nguyet keeps soft moonlight beams at night')
})

test('Wave 11: 7-zone canonical names and Bestiary coverage', () => {
	const bagSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/bagAndBestiary.js'), 'utf8')
	for (const z of ['Làng Khởi Đầu', 'Sơn Môn', 'Trúc Lâm', 'Hồ Nguyệt', 'Tuyết Sơn', 'Ma Vực', 'Thần Giới']) {
		assert.ok(bagSrc.includes(z), `Bestiary missing zone tab: ${z}`)
	}
	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.doesNotMatch(uiSrc, /6 Bản Đồ/)
	assert.match(uiSrc, /7 Thế Giới/)

	const csSrc = fs.readFileSync(path.join(SRC_DIR, 'ui/cutscenes.js'), 'utf8')
	assert.doesNotMatch(csSrc, /6 vùng trời đất/)
	assert.match(csSrc, /7 thế giới Cổ Ngữ/)
})
