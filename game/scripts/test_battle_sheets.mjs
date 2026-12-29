import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, '../public')
const FIGHTER_PATH = path.resolve(__dirname, '../src/Fighter.js')
const REQUIRED_STATES = ['idle', 'walk', 'attack', 'hit', 'death']

function readPngSize(filePath) {
	const buf = fs.readFileSync(filePath)
	assert.ok(buf.length >= 24, `PNG too small: ${filePath}`)
	assert.deepEqual(
		[buf[0], buf[1], buf[2], buf[3], buf[4], buf[5], buf[6], buf[7]],
		[137, 80, 78, 71, 13, 10, 26, 10],
		`Invalid PNG signature: ${filePath}`,
	)
	const width = buf.readUInt32BE(16)
	const height = buf.readUInt32BE(20)
	return { width, height }
}

test('battleSheets: all registered units have 5 valid PNG strips with exact dimensions', () => {
	const sheets = SAMPLE_ASSETS.battleSheets || {}
	const keys = Object.keys(sheets)
	assert.equal(keys.length, 26, `Expected exactly 26 battleSheet units, got ${keys.length}`)

	let totalPngs = 0
	for (const key of keys) {
		const cfg = sheets[key]
		const fw = cfg.frameWidth
		const fh = cfg.frameHeight
		assert.ok(fw > 0 && fh > 0, `${key}: invalid frame size ${fw}x${fh}`)
		for (const st of REQUIRED_STATES) {
			const stCfg = cfg.states?.[st]
			assert.ok(stCfg, `${key}: missing state "${st}"`)
			const fullPath = path.join(PUBLIC_DIR, stCfg.path)
			assert.ok(fs.existsSync(fullPath), `${key}/${st}: missing file ${fullPath}`)
			const { width, height } = readPngSize(fullPath)
			assert.equal(width, stCfg.frames * fw, `${key}/${st}: expected width ${stCfg.frames * fw}, got ${width}`)
			assert.equal(height, fh, `${key}/${st}: expected height ${fh}, got ${height}`)
			totalPngs++
		}
	}
	assert.equal(totalPngs, 130, `Expected 130 total PNG strips (26x5), got ${totalPngs}`)
})

test('battleSheets: Fighter.js maps every battleSheet key and scales by sprite.height', () => {
	const fighterSrc = fs.readFileSync(FIGHTER_PATH, 'utf8')
	const mapMatch = fighterSrc.match(/const CHAR_SHEET_MAP = \{([\s\S]*?)\}/)
	assert.ok(mapMatch, 'Fighter.js must define CHAR_SHEET_MAP')
	const mapBody = mapMatch[1]

	for (const key of Object.keys(SAMPLE_ASSETS.battleSheets || {})) {
		assert.match(mapBody, new RegExp(`['"]${key}['"]`), `CHAR_SHEET_MAP must reference "${key}"`)
	}

	assert.match(
		fighterSrc,
		/this\.baseScale\s*=\s*targetH\s*\/\s*Math\.max\(1,\s*this\.sprite\.height\)/,
		'Fighter.js must scale battle sheets using sprite.height (not hardcoded / 64)',
	)
})
