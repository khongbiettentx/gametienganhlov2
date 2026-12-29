import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
	TIME_PHASES,
	ZONE_WEATHER_CYCLE,
	ZONE_SCENIC_FEATURES,
	ZONE_EXPLORATION_POINTS,
	ZONE_RESOURCE_NODES,
	NPC_SCHEDULES,
	CRAFT_RECIPES,
} from '../src/data/openWorldSystems.js'
import { WORLD_EXPANSION } from '../src/data/worldExpansion.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

test('Sơn Môn has all 8 exploration point types and all 4 resource types', () => {
	const pts = ZONE_EXPLORATION_POINTS.son_mon || []
	const types = new Set(pts.map((p) => p.type))
	for (const req of ['secret_chest', 'cave', 'ruin', 'stele_rune', 'herb', 'lost_item', 'secret_realm', 'viewpoint']) {
		assert.ok(types.has(req), `Missing exploration type ${req} in son_mon`)
	}
	assert.ok(pts.some((p) => p.nightOrFogOnly), 'Missing night/fog conditional herb in son_mon')
	const resKinds = new Set((ZONE_RESOURCE_NODES.son_mon || []).map((r) => r.kind))
	for (const rk of ['herb', 'ore', 'wood', 'fish']) {
		assert.ok(resKinds.has(rk), `Missing resource kind ${rk} in son_mon`)
	}
})

test('all 6 zones have scenic connectors, time phases, weather, exploration points and resources', () => {
	assert.equal(TIME_PHASES.length, 4)
	for (const z of ['son_mon', 'truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']) {
		assert.ok((ZONE_WEATHER_CYCLE[z] || []).length >= 2, `Weather cycle too small for ${z}`)
		assert.ok((ZONE_SCENIC_FEATURES[z]?.ponds || []).length >= 1, `Missing scenic pond for ${z}`)
		assert.ok((ZONE_EXPLORATION_POINTS[z] || []).length >= 3, `Missing exploration points for ${z}`)
		assert.ok((ZONE_RESOURCE_NODES[z] || []).length >= 2, `Missing resource nodes for ${z}`)
	}
})

test('quests include all 8 exploration/gameplay categories', () => {
	const src = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'quests.js'), 'utf8')
	for (const req of ['Khám phá', 'Điều tra', 'Giải đố', 'Thu thập', 'Hộ tống', 'Truy tìm', 'Đánh Boss', 'Cổ Ngữ']) {
		assert.ok(src.includes(`'${req}'`), `Missing quest category ${req} in quests.js`)
	}
})

test('crafting recipes cover all 4 categories and NPC schedules exist', () => {
	const tabs = new Set(CRAFT_RECIPES.map((r) => r.tab))
	for (const t of ['alchemy', 'weapon', 'armor', 'artifact']) {
		assert.ok(tabs.has(t), `Missing craft tab ${t}`)
	}
	assert.ok(Object.keys(NPC_SCHEDULES).length >= 3)
})

test('all exploration & resource points respect SAFE_ZONE_RADIUS = 420px from patrols', () => {
	for (const [z, data] of Object.entries(WORLD_EXPANSION)) {
		const patrols = data.patrolSpots || []
		for (const p of patrols) {
			for (const ep of ZONE_EXPLORATION_POINTS[z] || []) {
				const d = Math.hypot(p.x - ep.x, p.y - ep.y)
				assert.ok(d >= 420, `[${z}] patrol (${p.x},${p.y}) too close to ${ep.id} (${Math.round(d)}px < 420px)`)
			}
			for (const rn of ZONE_RESOURCE_NODES[z] || []) {
				const d = Math.hypot(p.x - rn.x, p.y - rn.y)
				assert.ok(d >= 420, `[${z}] patrol (${p.x},${p.y}) too close to ${rn.id} (${Math.round(d)}px < 420px)`)
			}
		}
	}
})
