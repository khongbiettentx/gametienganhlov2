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

function readImageSize(filePath) {
	const buf = fs.readFileSync(filePath)
	if (buf.readUInt32BE(0) === 0x89504e47) {
		return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }
	}
	assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${filePath} invalid RIFF/PNG`)
	assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${filePath} invalid WEBP`)
	const chunk = buf.subarray(12, 16).toString('ascii')
	if (chunk === 'VP8X') {
		return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) }
	}
	if (chunk === 'VP8L') {
		const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24]
		return { w: 1 + (b0 | ((b1 & 0x3f) << 8)), h: 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)) }
	}
	// VP8 lossy frame header
	return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff }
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
		const sz = readImageSize(full)
		assert.equal(sz.w, 1280, `${z} width mismatch`)
		assert.equal(sz.h, 720, `${z} height mismatch`)
	}
})
