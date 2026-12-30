import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
	parseWalkMask,
	isPointWalkable,
	slideMoveWithMask,
	serializeWalkMask,
	checkPathConnected,
	setCellWalkable,
} from '../src/scenes/walkMask.js'
import { MAP_BLOCKS_BY_ZONE } from '../src/data/mapBlocks.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MAP_DIR = path.resolve(__dirname, '../public/assets/maps/scenic_v3')
const SCENE_DIR = path.resolve(__dirname, '../src/scenes')

const ZONE_CHECKS = [
	{
		zone: 'lang_khoi_dau', blockKey: 'lang_khoi_dau', sceneFile: 'LangKhoiDauScene.js',
		spawn: [720, 430], portal: [5640, 465], extraPortals: [[5210, 330]],
		blocked: [1980, 440], openCheck: [1800, 620], bridge: [2200, 490], minRatio: 0.45,
	},
	{
		zone: 'son_mon', blockKey: 'son_mon', sceneFile: 'SonMonPreviewScene.js',
		spawn: [380, 480], portal: [5545, 570],
		blocked: [3560, 300], bridge: [3560, 425], minRatio: 0.48,
	},
	{
		zone: 'truc_lam', blockKey: 'truc_lam', sceneFile: 'TrucLamScene.js',
		spawn: [690, 545], portal: [5525, 520],
		blocked: [3600, 220], bridge: [3600, 545], minRatio: 0.45,
	},
	{
		zone: 'ho_nguyet', blockKey: 'tang_kinh_cac', sceneFile: 'TangKinhCacScene.js',
		spawn: [490, 485], portal: [5590, 470],
		blocked: [2200, 260], bridge: [2200, 464], minRatio: 0.26,
	},
	{
		zone: 'tuyet_son', blockKey: 'tuyet_son', sceneFile: 'TuyetSonScene.js',
		spawn: [520, 485], portal: [5505, 525],
		blocked: [2350, 180], bridge: [2350, 510], minRatio: 0.42,
	},
	{
		zone: 'ma_vuc', blockKey: 'ma_vuc', sceneFile: 'MaVucScene.js',
		spawn: [860, 515], portal: [5635, 455],
		blocked: [2200, 200], bridge: [2200, 330], minRatio: 0.36,
	},
	{
		zone: 'thien_gioi', blockKey: 'thien_gioi', sceneFile: 'ThienGioiScene.js',
		spawn: [520, 485], portal: [5690, 550],
		blocked: [2500, 190], bridge: [2500, 465], minRatio: 0.38,
	},
]

test('M8 v3: all 7 16x16 walkmasks load cleanly, block hazards, keep bridges open, and stay connected', () => {
	for (const z of ZONE_CHECKS) {
		const p = path.join(MAP_DIR, `walkmask_${z.zone}.json`)
		assert.ok(fs.existsSync(p), `missing ${p}`)
		const json = JSON.parse(fs.readFileSync(p, 'utf8'))
		const mask = parseWalkMask(json)
		assert.equal(mask.cols, 363, `${z.zone} cols`)
		assert.equal(mask.rows, 54, `${z.zone} rows`)
		assert.equal(mask.cellSize, 16, `${z.zone} cellSize`)

		let walkCount = 0
		for (let i = 0; i < mask.cells.length; i++) walkCount += mask.cells[i]
		const ratio = walkCount / mask.cells.length
		assert.ok(ratio >= z.minRatio && ratio <= 0.85, `${z.zone} walkRatio=${(ratio * 100).toFixed(1)}% out of range [${z.minRatio * 100}%, 85%]`)

		assert.ok(isPointWalkable(mask, z.spawn[0], z.spawn[1], 8, 6), `${z.zone} spawn must be walkable`)
		assert.ok(isPointWalkable(mask, z.portal[0], z.portal[1], 8, 6), `${z.zone} portal must be walkable`)
		assert.ok(isPointWalkable(mask, z.bridge[0], z.bridge[1], 8, 6), `${z.zone} bridge deck must be walkable`)
		assert.equal(isPointWalkable(mask, z.blocked[0], z.blocked[1], 8, 6), false, `${z.zone} hazard (${z.blocked}) must be blocked!`)
		if (z.openCheck) {
			assert.ok(isPointWalkable(mask, z.openCheck[0], z.openCheck[1], 8, 6), `${z.zone} open ground (${z.openCheck}) must be walkable!`)
		}
		assert.ok(checkPathConnected(mask, z.spawn[0], z.spawn[1], z.portal[0], z.portal[1]), `${z.zone} must connect spawn to portal via bridges`)
		for (const ep of (z.extraPortals || [])) {
			assert.ok(isPointWalkable(mask, ep[0], ep[1], 8, 6), `${z.zone} extra portal (${ep}) must be walkable`)
			assert.ok(checkPathConnected(mask, z.spawn[0], z.spawn[1], ep[0], ep[1]), `${z.zone} must connect spawn to extra portal (${ep})`)
		}
		const ser = serializeWalkMask(mask)
		assert.deepEqual(ser.grid, json.grid)
	}
})

test('M8 v3: 100% of interactive map blocks, NPCs, monsters, and portals are walkable & reachable from spawn', () => {
	let totalBlocks = 0
	let totalEntities = 0
	for (const z of ZONE_CHECKS) {
		const mask = parseWalkMask(JSON.parse(fs.readFileSync(path.join(MAP_DIR, `walkmask_${z.zone}.json`), 'utf8')))
		const blocks = (MAP_BLOCKS_BY_ZONE[z.blockKey] || []).filter((b) => b.kind !== 'scenery')
		for (const b of blocks) {
			totalBlocks++
			assert.ok(
				isPointWalkable(mask, b.x, b.y, 8, 6),
				`${z.zone} block ${b.id} (${b.x},${b.y}) must be walkable`
			)
			assert.ok(
				checkPathConnected(mask, z.spawn[0], z.spawn[1], b.x, b.y),
				`${z.zone} block ${b.id} (${b.x},${b.y}) must be reachable from spawn`
			)
		}

		const src = fs.readFileSync(path.join(SCENE_DIR, z.sceneFile), 'utf8')
		for (const m of src.matchAll(/\{[^{}]{0,400}\bx\s*:\s*(\d+)\s*,\s*y\s*:\s*(\d+)[^{}]{0,400}\}/g)) {
			const txt = m[0]
			const x = Number(m[1])
			const y = Number(m[2])
			if (x < 20 || x > 5780 || y < 20 || y > 850) continue
			if (!/v3Key|dialog|sheetKey|monsterId|boss|behavior|onTrigger|portal|Sang |Về /i.test(txt)) continue
			totalEntities++
			assert.ok(
				isPointWalkable(mask, x, y, 8, 6),
				`${z.zone} entity @ (${x},${y}) must be walkable`
			)
			assert.ok(
				checkPathConnected(mask, z.spawn[0], z.spawn[1], x, y),
				`${z.zone} entity @ (${x},${y}) must be reachable from spawn`
			)
		}
	}
	assert.equal(totalBlocks, 28, `expected 28 interactive blocks across 7 zones, got ${totalBlocks}`)
	assert.ok(totalEntities >= 80, `expected >= 80 scene entities checked, got ${totalEntities}`)
})

test('M8: sliding collision prevents tunneling through 1-cell railings even at high Ngự Kiếm speed', () => {
	const json = {
		zone: 'test',
		cellSize: 32,
		worldW: 320,
		worldH: 320,
		cols: 10,
		rows: 10,
		grid: [
			'0000000000',
			'0111101110',
			'0111101110',
			'0111101110',
			'0111101110',
			'0111101110',
			'0111101110',
			'0111101110',
			'0111101110',
			'0000000000',
		],
	}
	const mask = parseWalkMask(json)
	// Bay tốc độ rất lớn (dx = +96px xuyên qua cột 5 rộng 32px) -> PHẢI bị chặn bên trái tường!
	const res = slideMoveWithMask(mask, 128, 160, 96, 36, 8, 6)
	assert.ok(res.x < 160, `high-speed move tunneled through blocked wall: x=${res.x}`)
	assert.ok(res.y > 160, `expected smooth vertical slide along wall, got y=${res.y}`)
	assert.equal(res.blockedX, true)
	// Edit helper smoke test
	assert.equal(setCellWalkable(mask, 5, 5, true), 0)
	assert.equal(isPointWalkable(mask, 176, 176), true)
})
