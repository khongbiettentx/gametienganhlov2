import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
	isPointWalkable,
	checkPathConnected,
} from '../src/scenes/walkMask.js'
import { MAP_BLOCKS_BY_ZONE } from '../src/data/mapBlocks.js'
import { buildZoneLayout } from '../src/world/ZoneBlueprints.js'
import { bakeWalkMaskFromLayout } from '../src/world/WalkMaskBaker.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SCENE_DIR = path.resolve(__dirname, '../src/scenes')

const ZONE_CHECKS = [
	{ zone: 'lang_khoi_dau', blockKey: 'lang_khoi_dau', sceneFile: 'LangKhoiDauScene.js', blocked: [1180, 1745], bridge: [1880, 1740], minRatio: 0.48 },
	{ zone: 'son_mon', blockKey: 'son_mon', sceneFile: 'SonMonPreviewScene.js', blocked: [1600, 1780], bridge: [1190, 1510], minRatio: 0.30 },
	{ zone: 'truc_lam', blockKey: 'truc_lam', sceneFile: 'TrucLamScene.js', blocked: [1580, 1780], bridge: [1270, 1720], minRatio: 0.30 },
	{ zone: 'tang_kinh_cac', blockKey: 'tang_kinh_cac', sceneFile: 'TangKinhCacScene.js', blocked: [1600, 1780], bridge: [1120, 1220], minRatio: 0.30 },
	{ zone: 'tuyet_son', blockKey: 'tuyet_son', sceneFile: 'TuyetSonScene.js', blocked: [1600, 1780], bridge: [960, 1780], minRatio: 0.25 },
	{ zone: 'ma_vuc', blockKey: 'ma_vuc', sceneFile: 'MaVucScene.js', blocked: [1780, 1760], bridge: [1120, 1760], minRatio: 0.25 },
	{ zone: 'thien_gioi', blockKey: 'thien_gioi', sceneFile: 'ThienGioiScene.js', blocked: [1460, 1820], bridge: [940, 1140], minRatio: 0.25 },
]

test('M8 v4 (3840x2160): all 7 baked 16px walkmasks block water/cliffs, keep bridges open, and stay connected', () => {
	for (const z of ZONE_CHECKS) {
		const layout = buildZoneLayout(z.zone)
		const keepClear = [
			layout.spawn,
			...layout.portals,
			...layout.skillShrines.map((s) => ({ x: s.doorX, y: s.doorY })),
			...(MAP_BLOCKS_BY_ZONE[z.blockKey] || []).filter((b) => b.kind !== 'scenery'),
		]
		const mask = bakeWalkMaskFromLayout(layout, keepClear)
		assert.equal(mask.cols, Math.ceil(layout.worldW / 16), `${z.zone} cols`)
		assert.equal(mask.rows, Math.ceil(layout.worldH / 16), `${z.zone} rows`)
		assert.equal(mask.cellSize, 16, `${z.zone} cellSize`)

		let walkCount = 0
		for (let i = 0; i < mask.cells.length; i++) walkCount += mask.cells[i]
		const ratio = walkCount / mask.cells.length
		assert.ok(ratio >= z.minRatio && ratio <= 0.92, `${z.zone} walkRatio=${(ratio * 100).toFixed(1)}% out of range`)

		assert.ok(isPointWalkable(mask, layout.spawn.x, layout.spawn.y, 8, 6), `${z.zone} spawn must be walkable`)
		assert.ok(isPointWalkable(mask, z.bridge[0], z.bridge[1], 8, 6), `${z.zone} bridge deck must be walkable`)
		assert.equal(isPointWalkable(mask, z.blocked[0], z.blocked[1], 8, 6), false, `${z.zone} water hazard (${z.blocked}) must be blocked`)

		for (const pt of layout.portals) {
			assert.ok(isPointWalkable(mask, pt.x, pt.y, 8, 6), `${z.zone} portal ${pt.id} must be walkable`)
			assert.ok(checkPathConnected(mask, layout.spawn.x, layout.spawn.y, pt.x, pt.y), `${z.zone} must connect spawn to portal ${pt.id}`)
		}
	}
})

test('M8 v4 (3840x2160): 100% of interactive map blocks, shrines, NPCs, monsters, and portals are walkable & reachable', () => {
	for (const z of ZONE_CHECKS) {
		const layout = buildZoneLayout(z.zone)
		const keepClear = [
			layout.spawn,
			...layout.portals,
			...layout.skillShrines.map((s) => ({ x: s.doorX, y: s.doorY })),
			...(MAP_BLOCKS_BY_ZONE[z.blockKey] || []).filter((b) => b.kind !== 'scenery'),
		]
		const mask = bakeWalkMaskFromLayout(layout, keepClear)

		for (const b of (MAP_BLOCKS_BY_ZONE[z.blockKey] || []).filter((x) => x.kind !== 'scenery')) {
			assert.ok(isPointWalkable(mask, b.x, b.y, 8, 6), `${z.zone} block ${b.id} (${b.x},${b.y}) must be walkable`)
			assert.ok(checkPathConnected(mask, layout.spawn.x, layout.spawn.y, b.x, b.y), `${z.zone} block ${b.id} must be reachable from spawn`)
		}

		const src = fs.readFileSync(path.join(SCENE_DIR, z.sceneFile), 'utf8')
		for (const m of src.matchAll(/\{[^{}]{0,400}\bx\s*:\s*(\d+)\s*,\s*y\s*:\s*(\d+)[^{}]{0,400}\}/g)) {
			const txt = m[0]
			const x = Number(m[1])
			const y = Number(m[2])
			if (x < 40 || x > layout.worldW - 40 || y < 40 || y > layout.worldH - 40) continue
			if (!/v3Key|dialog|sheetKey|monsterObj|boss|onTrigger|portal/i.test(txt)) continue
			assert.ok(isPointWalkable(mask, x, y, 8, 6), `${z.zone} entity @ (${x},${y}) must be walkable — ${txt.slice(0, 80)}`)
			assert.ok(checkPathConnected(mask, layout.spawn.x, layout.spawn.y, x, y), `${z.zone} entity @ (${x},${y}) must be reachable from spawn`)
		}
	}
})
