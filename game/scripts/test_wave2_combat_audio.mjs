import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeComboMultiplier, computeDamage } from '../src/battleRules.js'
import { AMBIENT_PROFILES, resolveAmbientZone } from '../src/ambientProfiles.js'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, '../public')

function readPngSize(filePath) {
	const buf = fs.readFileSync(filePath)
	assert.equal(buf.readUInt32BE(0), 0x89504e47, `${filePath} invalid PNG magic`)
	return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }
}

test('Wave 2: computeComboMultiplier scales 1.0 -> 1.4 and computeDamage multiplies cleanly', () => {
	assert.equal(computeComboMultiplier(0), 1.0)
	assert.equal(computeComboMultiplier(1), 1.0)
	assert.equal(computeComboMultiplier(2), 1.1)
	assert.equal(computeComboMultiplier(3), 1.2)
	assert.equal(computeComboMultiplier(4), 1.3)
	assert.equal(computeComboMultiplier(7), 1.4)

	const base = computeDamage({ atk: 100, mult: 1.0, def: 0 })
	const boosted = computeDamage({ atk: 100, mult: 1.0, def: 0, comboMult: 1.4 })
	assert.equal(base.damage, 100)
	assert.equal(boosted.damage, 140)
	assert.equal(boosted.comboMult, 1.4)
})

test('Wave 2: AMBIENT_PROFILES covers all 7 distinct scenic zones', () => {
	const expected = ['lang_khoi_dau', 'son_mon', 'truc_lam', 'ho_nguyet', 'tuyet_son', 'ma_vuc', 'thien_gioi']
	for (const z of expected) {
		const p = AMBIENT_PROFILES[z]
		assert.ok(p, `missing ambient profile ${z}`)
		assert.ok(p.bed?.freq > 0 && p.bed?.gain > 0, `invalid bed for ${z}`)
		assert.ok(Array.isArray(p.motif?.notes) && p.motif.notes.length >= 2, `invalid motif for ${z}`)
	}
	assert.equal(resolveAmbientZone('tang_kinh_cac'), 'ho_nguyet')
	assert.equal(resolveAmbientZone('unknown_zone'), 'lang_khoi_dau')
})

test('Wave 2: all 8 HD battle stages exist with valid 1280x720 PNG dimensions', () => {
	const expected = ['lang_khoi_dau', 'son_mon', 'truc_lam', 'ho_nguyet', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']
	for (const z of expected) {
		const rel = SAMPLE_ASSETS.stageHd[z]
		assert.ok(rel, `missing stageHd entry for ${z}`)
		const full = path.join(PUBLIC_DIR, rel)
		assert.ok(fs.existsSync(full), `missing stage file ${full}`)
		const sz = readPngSize(full)
		assert.equal(sz.w, 1280, `${z} width mismatch`)
		assert.equal(sz.h, 720, `${z} height mismatch`)
	}
})
