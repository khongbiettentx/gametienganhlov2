import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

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
