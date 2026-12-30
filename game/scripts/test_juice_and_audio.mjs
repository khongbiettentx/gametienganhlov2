import test from 'node:test'
import assert from 'node:assert/strict'

import { computeTraumaOffset, stepDampedValue } from '../src/cameraJuice.js'
import { PENTATONIC_SCALE, getComboPentatonicFreq, resolveZoneFootstepSurface } from '../src/audio.js'

test('computeTraumaOffset clamps trauma, scales quadratically, and zeros tilt on reduceShake', () => {
	const z = computeTraumaOffset(0, 1.2)
	assert.equal(z.x, 0)
	assert.equal(z.y, 0)
	assert.equal(z.rot, 0)
	assert.equal(z.shake, 0)

	const low = computeTraumaOffset(0.25, 0.5)
	const high = computeTraumaOffset(0.5, 0.5)
	assert.ok(high.shake > low.shake * 3.9, 'shake must scale with trauma^2')

	const reduced = computeTraumaOffset(0.9, 0.7, { reduceShake: true })
	assert.equal(reduced.rot, 0)
	assert.ok(reduced.shake < computeTraumaOffset(0.9, 0.7).shake * 0.1)

	const over = computeTraumaOffset(5, 0.3)
	assert.equal(over.shake, 1)
})

test('stepDampedValue moves smoothly toward target and clamps dt', () => {
	const a = stepDampedValue(0, 100, 10, 0.016)
	assert.ok(a > 0 && a < 100)
	const b = stepDampedValue(0, 100, 10, 10)
	const clamped = stepDampedValue(0, 100, 10, 0.05)
	assert.equal(b, clamped, 'dt must be clamped at 0.05s')
})

test('getComboPentatonicFreq ascends monotonically and clamps safely', () => {
	assert.equal(getComboPentatonicFreq(1), PENTATONIC_SCALE[0])
	assert.equal(getComboPentatonicFreq(0), PENTATONIC_SCALE[0])
	assert.equal(getComboPentatonicFreq(-4), PENTATONIC_SCALE[0])
	for (let i = 1; i < PENTATONIC_SCALE.length; i++) {
		assert.ok(getComboPentatonicFreq(i + 1) > getComboPentatonicFreq(i))
	}
	assert.equal(getComboPentatonicFreq(99), PENTATONIC_SCALE[PENTATONIC_SCALE.length - 1])
})

test('resolveZoneFootstepSurface maps all 7 scenic zones', () => {
	assert.equal(resolveZoneFootstepSurface('lang_khoi_dau'), 'grass')
	assert.equal(resolveZoneFootstepSurface('truc_lam'), 'grass')
	assert.equal(resolveZoneFootstepSurface('son_mon'), 'stone')
	assert.equal(resolveZoneFootstepSurface('thien_gioi'), 'stone')
	assert.equal(resolveZoneFootstepSurface('tang_kinh_cac'), 'water')
	assert.equal(resolveZoneFootstepSurface('ho_nguyet'), 'water')
	assert.equal(resolveZoneFootstepSurface('tuyet_son'), 'snow')
	assert.equal(resolveZoneFootstepSurface('ma_vuc'), 'lava')
})
