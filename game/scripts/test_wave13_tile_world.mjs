import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildZoneLayout, listBlueprintZoneKeys, WORLD_W, WORLD_H } from '../src/world/ZoneBlueprints.js'
import { bakeWalkMaskFromLayout, verifyLayoutConnectivity } from '../src/world/WalkMaskBaker.js'
import { MAP_BLOCK_TEXTURES, getZoneMapBlocks } from '../src/data/mapBlocks.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, '../public')

test('Wave 13: all 7 ZoneBlueprints are 4800x2880 with large real blocks and Skill Shrines', () => {
	const zones = listBlueprintZoneKeys()
	assert.deepEqual(
		zones.sort(),
		['lang_khoi_dau', 'ma_vuc', 'son_mon', 'tang_kinh_cac', 'thien_gioi', 'truc_lam', 'tuyet_son']
	)

	const coveredSkills = new Set()
	for (const z of zones) {
		const layout = buildZoneLayout(z)
		const isPainted = layout.renderMode === 'painted_scenic'
		if (isPainted) {
			assert.equal(layout.worldW, 3840, `${z} painted worldW`)
			assert.equal(layout.worldH, 2160, `${z} painted worldH`)
			const mapFile = z === 'tang_kinh_cac' ? 'map_ho_nguyet_v4.webp' : `map_${z}_v4.webp`
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, 'assets/maps/scenic_v4', mapFile)), `${z} painted master webp missing: ${mapFile}`)
			assert.ok((layout.foregroundStrips || []).length >= 4, `${z} expected >= 4 foregroundStrips`)
			for (const fsStrip of layout.foregroundStrips) {
				assert.ok(fsStrip.x >= 0 && fsStrip.y >= 0 && fsStrip.x + fsStrip.w <= layout.worldW && fsStrip.y + fsStrip.h <= layout.worldH, `${fsStrip.id} out of bounds`)
			}
		} else {
			assert.equal(layout.worldW, WORLD_W, `${z} worldW`)
			assert.equal(layout.worldH, WORLD_H, `${z} worldH`)
			assert.ok(layout.blocks.length >= 20, `${z} expected >= 20 real architectural/nature blocks, got ${layout.blocks.length}`)
		}
		assert.ok(layout.skillShrines.length >= 2, `${z} expected >= 2 Skill Shrines`)
		if (z === 'lang_khoi_dau') {
			assert.equal(layout.skillShrines.length, 4, 'lang_khoi_dau must host all 4 Skill Shrines')
		}
		for (const sh of layout.skillShrines) {
			coveredSkills.add(sh.skill)
			assert.ok(sh.scale >= 1.35, `${sh.id} scale must be architectural (>=1.35), got ${sh.scale}`)
			assert.ok(MAP_BLOCK_TEXTURES[sh.tex], `Missing texture key for shrine ${sh.id}: ${sh.tex}`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, MAP_BLOCK_TEXTURES[sh.tex])), `Missing file for ${sh.tex}`)
		}
		for (const b of layout.blocks) {
			assert.ok(b.scale >= 1.15, `${b.id} scale too small (${b.scale})`)
			assert.ok(MAP_BLOCK_TEXTURES[b.tex], `Missing texture key for block ${b.id}: ${b.tex}`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, MAP_BLOCK_TEXTURES[b.tex])), `Missing file for ${b.tex}`)
		}
	}
	assert.deepEqual([...coveredSkills].sort(), ['listen', 'read', 'speak', 'write'])
})

test('Wave 13: auto-baked 16px walkmasks are sized accurately and BFS-connected to all portals, shrines, and interactive blocks', () => {
	for (const z of listBlueprintZoneKeys()) {
		const layout = buildZoneLayout(z)
		const interBlocks = getZoneMapBlocks(z).filter((b) => b.kind !== 'scenery')
		const shrineDoors = layout.skillShrines.map((s) => ({ id: s.id, x: s.doorX, y: s.doorY }))
		const keepClear = [
			layout.spawn,
			...layout.portals,
			...shrineDoors,
			...interBlocks,
		]
		const mask = bakeWalkMaskFromLayout(layout, keepClear)
		assert.equal(mask.cols, Math.ceil(layout.worldW / 16), `${z} cols`)
		assert.equal(mask.rows, Math.ceil(layout.worldH / 16), `${z} rows`)
		assert.equal(mask.cellSize, 16, `${z} cellSize`)

		const res = verifyLayoutConnectivity(mask, layout.spawn, [
			...layout.portals,
			...shrineDoors,
			...interBlocks,
		])
		assert.equal(res.ok, true, `${z} disconnected targets: ${res.failed.join(', ')}`)
	}
})
