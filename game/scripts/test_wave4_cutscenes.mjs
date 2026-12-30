import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const GAME_DIR = path.resolve(__dirname, '..')
const VIDEO_DIR = path.join(GAME_DIR, 'public/assets/video')

const EXPECTED = [
	'intro_1_study.mp4',
	'intro_2_beam.mp4',
	'intro_3_votu.mp4',
	'ending_sotroi.mp4',
]

test('Wave 4: all 4 Veo cutscene MP4s exist with valid ftyp header and >100KB size', () => {
	for (const name of EXPECTED) {
		const full = path.join(VIDEO_DIR, name)
		assert.ok(fs.existsSync(full), `missing video ${full}`)
		const buf = fs.readFileSync(full)
		assert.ok(buf.length > 100_000, `${name} unexpectedly small (${buf.length} bytes)`)
		assert.equal(buf.subarray(4, 8).toString('ascii'), 'ftyp', `${name} missing MP4 ftyp box`)
	}
})

test('Wave 4: cutscenes.js wires all 4 MP4 videos with mute toggle and safe disposal', () => {
	const src = fs.readFileSync(path.join(GAME_DIR, 'src/ui/cutscenes.js'), 'utf8')
	for (const name of EXPECTED) {
		assert.ok(src.includes(`assets/video/${name}`), `cutscenes.js missing reference to ${name}`)
	}
	assert.match(src, /attachCutsceneVideo/)
	assert.match(src, /disposeVideo/)
	assert.match(src, /cs-mute-btn/)
	assert.match(src, /stopPropagation/)
})
