import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GAME_DIR = path.resolve(__dirname, '..')
const SRC_DIR = path.join(GAME_DIR, 'src')

test('Wave 12: external ui.css extracted and Vite chunks configured', () => {
	const cssPath = path.join(SRC_DIR, 'styles/ui.css')
	assert.ok(fs.existsSync(cssPath), 'missing src/styles/ui.css')
	assert.ok(fs.statSync(cssPath).size > 40_000, 'ui.css unexpectedly small')

	const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8')
	assert.match(mainSrc, /import '\.\/styles\/ui\.css'/)

	const uiSrc = fs.readFileSync(path.join(SRC_DIR, 'ui.js'), 'utf8')
	assert.doesNotMatch(uiSrc, /UI_CSS/)

	const viteSrc = fs.readFileSync(path.join(GAME_DIR, 'vite.config.js'), 'utf8')
	for (const chunk of ['vendor-phaser', 'vendor-audio']) {
		assert.ok(viteSrc.includes(`'${chunk}'`), `vite.config.js missing chunk ${chunk}`)
	}

	const distAssetsDir = path.join(GAME_DIR, 'dist/assets')
	if (fs.existsSync(distAssetsDir)) {
		const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'))
		const graph = new Map()
		for (const file of jsFiles) {
			const code = fs.readFileSync(path.join(distAssetsDir, file), 'utf8')
			const deps = []
			for (const m of code.matchAll(/import[^;]*from"\.\/([^"]+\.js)"/g)) {
				deps.push(m[1])
			}
			graph.set(file, deps)
		}
		const state = new Map() // 0=unvisited, 1=visiting, 2=done
		const dfs = (node, trail) => {
			state.set(node, 1)
			for (const dep of graph.get(node) || []) {
				const st = state.get(dep) || 0
				assert.notEqual(st, 1, `Circular chunk import detected: ${[...trail, dep].join(' -> ')}`)
				if (st === 0) dfs(dep, [...trail, dep])
			}
			state.set(node, 2)
		}
		for (const file of jsFiles) {
			if ((state.get(file) || 0) === 0) dfs(file, [file])
		}
	}
})

test('Wave 12: BattleScene pruned, dead MapNavigation code removed, and all 8 scenes clean up loaderror', () => {
	const battleSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/BattleScene.js'), 'utf8')
	assert.doesNotMatch(battleSrc, /SAMPLE_ASSETS\.arenas/)
	assert.doesNotMatch(battleSrc, /this\.load\.image\('battle_meadow_bg'/)
	assert.doesNotMatch(battleSrc, /registerQuaiV2Anims/)

	const allScenes = [
		'BattleScene.js',
		'LangKhoiDauScene.js',
		'SonMonPreviewScene.js',
		'TrucLamScene.js',
		'TangKinhCacScene.js',
		'TuyetSonScene.js',
		'MaVucScene.js',
		'ThienGioiScene.js',
	]
	for (const f of allScenes) {
		const s = fs.readFileSync(path.join(SRC_DIR, 'scenes', f), 'utf8')
		assert.match(s, /this\.load\.off\('loaderror'/, `${f} must clean up loaderror listener on shutdown`)
	}

	const navSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	for (const dead of ['updateHeroDirectionalState', 'WATER_FX_PALETTE', 'ensureAncientRuneTexture', 'AMBIENT_MOODS']) {
		assert.equal(navSrc.includes(dead), false, `dead symbol still in MapNavigation.js: ${dead}`)
	}
})

test('Wave 12: sw.js bounded cache and D4 asset scripts exist', () => {
	const swSrc = fs.readFileSync(path.join(GAME_DIR, 'public/sw.js'), 'utf8')
	assert.match(swSrc, /kktv-v2/)
	assert.match(swSrc, /MAX_MEDIA_CACHE_ENTRIES/)
	assert.match(swSrc, /trimCache/)

	assert.ok(fs.existsSync(path.join(__dirname, 'optimize_vfx_pngs.py')))
	assert.ok(fs.existsSync(path.join(__dirname, 'compress_videos.ps1')))
})
