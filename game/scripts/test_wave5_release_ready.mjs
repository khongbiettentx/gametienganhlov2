import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GAME_DIR = path.resolve(__dirname, '..')
const ROOT_DIR = path.resolve(GAME_DIR, '..')
const PUBLIC_DIR = path.join(GAME_DIR, 'public')

const ZONE_VIDEOS = [
	'zone_lang_khoi_dau.mp4',
	'zone_son_mon.mp4',
	'zone_truc_lam.mp4',
	'zone_ho_nguyet.mp4',
	'zone_tuyet_son.mp4',
	'zone_ma_vuc.mp4',
	'zone_thien_gioi.mp4',
]

test('Wave 5: all scenic/stage/bg/ui large assets are valid WebP files', () => {
	const paths = [
		...Object.values(SAMPLE_ASSETS.scenicV3).map((v) => v.path),
		...Object.values(SAMPLE_ASSETS.stageHd),
		...Object.values(SAMPLE_ASSETS.backgrounds || {}),
		SAMPLE_ASSETS.ui.world_map_scroll,
		SAMPLE_ASSETS.ui.cg_intro_study,
		SAMPLE_ASSETS.ui.cg_intro_beam,
		SAMPLE_ASSETS.ui.cg_intro_votu,
		SAMPLE_ASSETS.ui.cg_ending_sotroi,
		'assets/ui/main_menu_moon_bg.webp',
		'assets/ui/char_select_bg.webp',
	].filter(Boolean)
	for (const rel of paths) {
		assert.ok(rel.endsWith('.webp'), `expected .webp for ${rel}`)
		const full = path.join(PUBLIC_DIR, rel)
		assert.ok(fs.existsSync(full), `missing webp ${full}`)
		const buf = fs.readFileSync(full)
		assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${rel} invalid RIFF`)
		assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${rel} invalid WEBP`)
	}
})

test('Wave 5: all 7 zone intro MP4s exist with valid ftyp header and are wired in cutscenes.js', () => {
	const src = fs.readFileSync(path.join(GAME_DIR, 'src/ui/cutscenes.js'), 'utf8')
	for (const v of ZONE_VIDEOS) {
		const full = path.join(PUBLIC_DIR, 'assets/video', v)
		assert.ok(fs.existsSync(full), `missing video ${full}`)
		const buf = fs.readFileSync(full)
		assert.ok(buf.length > 100_000, `${v} too small`)
		assert.equal(buf.subarray(4, 8).toString('ascii'), 'ftyp', `${v} missing ftyp`)
		assert.ok(src.includes(`assets/video/${v}`), `cutscenes.js missing ${v}`)
	}
})

test('Wave 5: release files (favicon, PWA icons, manifest, sw, README, deploy configs) exist', () => {
	const mustExist = [
		path.join(PUBLIC_DIR, 'favicon.png'),
		path.join(PUBLIC_DIR, 'icon-192.png'),
		path.join(PUBLIC_DIR, 'icon-512.png'),
		path.join(PUBLIC_DIR, 'manifest.webmanifest'),
		path.join(PUBLIC_DIR, 'sw.js'),
		path.join(ROOT_DIR, 'README.md'),
		path.join(ROOT_DIR, 'vercel.json'),
		path.join(ROOT_DIR, '.github/workflows/deploy-pages.yml'),
	]
	for (const p of mustExist) {
		assert.ok(fs.existsSync(p), `missing release file: ${p}`)
	}
})
