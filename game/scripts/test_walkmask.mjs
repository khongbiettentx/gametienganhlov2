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

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MAP_DIR = path.resolve(__dirname, '../public/assets/maps/scenic_v3')

const ZONE_CHECKS = [
	{ zone: 'lang_khoi_dau', spawn: [720, 430], portal: [5640, 465], extraPortals: [[5210, 330]], blocked: [1800, 620], bridge: [2200, 490] },
	{ zone: 'son_mon', spawn: [380, 480], portal: [5545, 570], blocked: [3560, 300], bridge: [3560, 425] },
	{ zone: 'truc_lam', spawn: [690, 545], portal: [5525, 520], blocked: [3600, 220], bridge: [3600, 545] },
	{ zone: 'ho_nguyet', spawn: [490, 485], portal: [5590, 470], blocked: [2200, 260], bridge: [2200, 464] },
	{ zone: 'tuyet_son', spawn: [520, 485], portal: [5505, 525], blocked: [2350, 180], bridge: [2350, 510] },
	{ zone: 'ma_vuc', spawn: [860, 515], portal: [5635, 455], blocked: [2200, 200], bridge: [2200, 368] },
	{ zone: 'thien_gioi', spawn: [520, 485], portal: [5690, 550], blocked: [2500, 190], bridge: [2500, 480] },
]

test('M8: all 7 walkmasks load cleanly, block hazards, keep bridges open, and stay connected', () => {
	for (const z of ZONE_CHECKS) {
		const p = path.join(MAP_DIR, `walkmask_${z.zone}.json`)
		assert.ok(fs.existsSync(p), `missing ${p}`)
		const json = JSON.parse(fs.readFileSync(p, 'utf8'))
		const mask = parseWalkMask(json)
		assert.equal(mask.cols, 182)
		assert.equal(mask.rows, 27)
		assert.equal(mask.cellSize, 32)
		assert.ok(isPointWalkable(mask, z.spawn[0], z.spawn[1]), `${z.zone} spawn must be walkable`)
		assert.ok(isPointWalkable(mask, z.portal[0], z.portal[1]), `${z.zone} portal must be walkable`)
		assert.ok(isPointWalkable(mask, z.bridge[0], z.bridge[1]), `${z.zone} bridge deck must be walkable`)
		assert.equal(isPointWalkable(mask, z.blocked[0], z.blocked[1]), false, `${z.zone} hazard (${z.blocked}) must be blocked!`)
		assert.ok(checkPathConnected(mask, z.spawn[0], z.spawn[1], z.portal[0], z.portal[1]), `${z.zone} must connect spawn to portal via bridges`)
		for (const ep of (z.extraPortals || [])) {
			assert.ok(isPointWalkable(mask, ep[0], ep[1]), `${z.zone} extra portal (${ep}) must be walkable`)
			assert.ok(checkPathConnected(mask, z.spawn[0], z.spawn[1], ep[0], ep[1]), `${z.zone} must connect spawn to extra portal (${ep})`)
		}
		const ser = serializeWalkMask(mask)
		assert.deepEqual(ser.grid, json.grid)
	}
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
	// Bay Ngự Kiếm tốc độ rất lớn (dx = +96px xuyên qua cột 5 rộng 32px) -> PHẢI bị chặn bên trái tường!
	const res = slideMoveWithMask(mask, 128, 160, 96, 36, 12, 8)
	assert.ok(res.x < 160, `high-speed move tunneled through blocked wall: x=${res.x}`)
	assert.ok(res.y > 160, `expected smooth vertical slide along wall, got y=${res.y}`)
	assert.equal(res.blockedX, true)
	// Edit helper smoke test
	assert.equal(setCellWalkable(mask, 5, 5, true), 0)
	assert.equal(isPointWalkable(mask, 176, 176), true)
})
