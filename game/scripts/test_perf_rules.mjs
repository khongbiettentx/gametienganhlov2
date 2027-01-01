import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')

test('M9: main.js enables roundPixels and ScenicMapBase has zero per-frame allocations in update()', () => {
	const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8')
	assert.match(mainSrc, /roundPixels:\s*true/, 'main.js must enable roundPixels: true')

	const baseSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(baseSrc, /cameras\.main\.roundPixels\s*=\s*true/, 'ScenicMapBase must round camera pixels')
	const updBody = baseSrc.slice(baseSrc.indexOf('export function updateScenicScene'))
	assert.ok(!/scene\.add\./.test(updBody), 'updateScenicScene must not allocate Phaser objects')
	assert.ok(!/\.tweens\.add\(/.test(updBody), 'updateScenicScene must not create tweens')
})

test('M9: MapNavigation uses zero-alloc dust pool, rolling maxMs HUD, and all 7 scenes pass delta', () => {
	const navSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/MapNavigation.js'), 'utf8')
	assert.match(navSrc, /freeDust\.pop\(\)/, 'spawnDust must reuse pooled sprites')
	assert.match(navSrc, /new Float32Array\(180\)/, 'must track rolling 180-frame times')
	assert.match(navSrc, /Max:\s*\$\{maxMs\.toFixed\(1\)\}ms/, 'HUD must display rolling Max ms')
	assert.match(navSrc, /let fpsVisible = (?:true|Boolean\(import\.meta\.env\?\.DEV\))/, 'FPS HUD must default to DEV visibility')

	const scenes = [
		'LangKhoiDauScene.js',
		'SonMonPreviewScene.js',
		'TrucLamScene.js',
		'TangKinhCacScene.js',
		'TuyetSonScene.js',
		'MaVucScene.js',
		'ThienGioiScene.js',
	]
	for (const f of scenes) {
		const s = fs.readFileSync(path.join(SRC_DIR, 'scenes', f), 'utf8')
		assert.match(s, /updateScenicScene\(this,\s*delta\)/, `${f} must pass delta into updateScenicScene`)
	}
})
