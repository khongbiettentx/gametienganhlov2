import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import {
	MAP_BLOCK_TEXTURES,
	MAP_BLOCKS_BY_ZONE,
	getBlockCollisionRects,
	isBehindBlockCanopy,
	validateMapBlocks,
} from '../src/data/mapBlocks.js'
import { calcItemPower, default as equipment } from '../src/equipment.js'
import { buildZoneLayout } from '../src/world/ZoneBlueprints.js'
import { PET_DEFS, computeMountedSpeed, setMounted, isMounted, toggleMounted, setActivePet } from '../src/pets.js'

const GAME_ROOT = path.resolve(import.meta.dirname || path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const PUBLIC_DIR = path.join(GAME_ROOT, 'public')

const REQUIRED_ZONES = ['lang_khoi_dau', 'son_mon', 'truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']

test('all 7 zones have valid map blocks with existing PNGs and valid bounds', () => {
	for (const zone of REQUIRED_ZONES) {
		const layout = buildZoneLayout(zone)
		const res = validateMapBlocks(zone, { worldW: layout?.worldW || 4800, worldH: layout?.worldH || 2880 })
		assert.equal(res.ok, true, `Zone ${zone} failed: ${res.issues.join('; ')}`)
		assert.ok(res.count >= 8, `Zone ${zone} should have >= 8 blocks, got ${res.count}`)
		const blocks = MAP_BLOCKS_BY_ZONE[zone]
		const kinds = new Set(blocks.map((b) => b.kind))
		assert.ok(kinds.has('scenery'), `Zone ${zone} missing scenery blocks`)
		assert.ok(kinds.has('chest'), `Zone ${zone} missing chest block`)
		assert.ok(kinds.has('stele'), `Zone ${zone} missing stele block`)
	}
	for (const [k, rel] of Object.entries(MAP_BLOCK_TEXTURES)) {
		const abs = path.join(PUBLIC_DIR, rel)
		assert.ok(fs.existsSync(abs), `Missing texture file for "${k}": ${abs}`)
	}
})

test('isBehindBlockCanopy and getBlockCollisionRects work accurately', () => {
	const block = { id: 't1', x: 500, y: 400, footprint: { hw: 20, hh: 10, offsetY: -5 }, canopy: { w: 100, h: 120, offsetY: -30 } }
	assert.equal(isBehindBlockCanopy(500, 320, block), true)
	assert.equal(isBehindBlockCanopy(500, 405, block), false)
	assert.equal(isBehindBlockCanopy(700, 320, block), false)

	const rects = getBlockCollisionRects('lang_khoi_dau', { keepClearPoints: [{ x: 560, y: 1220 }] })
	assert.equal(rects.some((r) => r.id === 'lkd_blk_peach_w'), false, 'must skip block too close to keep-clear point')
})

test('calcItemPower, autoEquipBest, and useBagConsumable preserve bag integrity', () => {
	assert.equal(calcItemPower({ stats: { atk: 10, hp: 20 } }), 230)
	assert.equal(calcItemPower(null), 0)

	const heroId = 'hero_1'
	equipment.addItem('kiem_hoang_long', 1)
	const beforeCount = equipment.getBagCount('kiem_hoang_long')
	assert.ok(beforeCount >= 1)

	const eqRes = equipment.autoEquipBest(heroId)
	assert.ok(eqRes.changedCount >= 1)
	assert.ok(eqRes.powerDelta > 0)
	assert.equal(equipment.getEquippedItemDef(heroId, 'vu_khi')?.id, 'kiem_hoang_long')

	equipment.addItem('tu_linh_dan', 1)
	const pillBefore = equipment.getBagCount('tu_linh_dan')
	let gainedXp = 0
	const useRes = equipment.useBagConsumable('tu_linh_dan', { progressApi: { reward: (xp) => { gainedXp += xp; return { leveledUp: false } } } })
	assert.equal(useRes.ok, true)
	assert.equal(gainedXp, 25)
	assert.equal(equipment.getBagCount('tu_linh_dan'), pillBefore - 1)
})

test('pet mount speed calculation and state transitions', () => {
	const fox = PET_DEFS.find((p) => p.id === 'pet_fox')
	const base = 255
	const walk = computeMountedSpeed(base, fox, { isMounted: false, isSprinting: false })
	const mounted = computeMountedSpeed(base, fox, { isMounted: true, isSprinting: false })
	const mountedDash = computeMountedSpeed(base, fox, { isMounted: true, isSprinting: true })
	assert.ok(mounted > walk * 1.45, 'mounted speed should significantly exceed walk speed')
	assert.ok(mountedDash > mounted, 'sprint while mounted should boost speed further')

	setActivePet(null)
	assert.equal(isMounted(), false)
	assert.equal(setMounted(true), true)
	assert.equal(isMounted(), true)
	assert.equal(toggleMounted(), false)
	assert.equal(isMounted(), false)
})
