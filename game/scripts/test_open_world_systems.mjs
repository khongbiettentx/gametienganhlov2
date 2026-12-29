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
import { EQUIP_ITEM_DEFS } from '../src/equipment.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUB = path.resolve(__dirname, '..', 'public')
const ALL_ZONES = ['son_mon', 'truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']
const REQ_EXPLORATION_TYPES = ['secret_chest', 'cave', 'ruin', 'stele_rune', 'herb', 'lost_item', 'secret_realm', 'viewpoint']
const REQ_RESOURCE_KINDS = ['herb', 'ore', 'wood', 'fish']
const REQ_PHASES = ['morning', 'noon', 'afternoon', 'night']

test('all 6 zones have all 8 exploration point types, valid puzzles, and night/fog herb', () => {
	for (const z of ALL_ZONES) {
		const pts = ZONE_EXPLORATION_POINTS[z] || []
		const types = new Set(pts.map((p) => p.type))
		for (const req of REQ_EXPLORATION_TYPES) {
			assert.ok(types.has(req), `[${z}] missing exploration type ${req}`)
		}
		assert.ok(pts.some((p) => p.nightOrFogOnly), `[${z}] missing night/fog conditional herb`)
		for (const pt of pts) {
			if (pt.puzzle) {
				assert.ok(typeof pt.puzzle.q === 'string' && pt.puzzle.q.length > 0, `[${z}] ${pt.id} empty puzzle question`)
				assert.ok(Array.isArray(pt.puzzle.opts) && pt.puzzle.opts.length === 4, `[${z}] ${pt.id} puzzle must have 4 options`)
				assert.ok(pt.puzzle.answer >= 0 && pt.puzzle.answer <= 3, `[${z}] ${pt.id} invalid puzzle answer`)
			}
			if (pt.item) {
				assert.ok(EQUIP_ITEM_DEFS[pt.item[0]], `[${z}] ${pt.id} unknown item id ${pt.item[0]}`)
			}
		}
	}
})

test('all 6 zones have all 4 resource kinds, valid item ids, and rich scenic features', () => {
	assert.equal(TIME_PHASES.length, 4)
	for (const z of ALL_ZONES) {
		assert.ok((ZONE_WEATHER_CYCLE[z] || []).length >= 2, `Weather cycle too small for ${z}`)
		const sc = ZONE_SCENIC_FEATURES[z]
		assert.ok((sc?.ponds || []).length >= 2, `[${z}] needs >= 2 scenic ponds`)
		assert.ok((sc?.shortcuts || []).length >= 3, `[${z}] needs >= 3 shortcuts`)
		assert.ok((sc?.caves || []).length >= 1, `[${z}] needs >= 1 cave entrance`)
		const nodes = ZONE_RESOURCE_NODES[z] || []
		const kinds = new Set(nodes.map((r) => r.kind))
		for (const rk of REQ_RESOURCE_KINDS) {
			assert.ok(kinds.has(rk), `[${z}] missing resource kind ${rk}`)
		}
		for (const rn of nodes) {
			assert.ok(EQUIP_ITEM_DEFS[rn.item?.[0]], `[${z}] ${rn.id} unknown resource item id ${rn.item?.[0]}`)
		}
	}
})

test('quests include all 8 categories and 5-zone cave/rune events', () => {
	const src = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'quests.js'), 'utf8')
	for (const req of ['Khám phá', 'Điều tra', 'Giải đố', 'Thu thập', 'Hộ tống', 'Truy tìm', 'Đánh Boss', 'Cổ Ngữ']) {
		assert.ok(src.includes(`'${req}'`), `Missing quest category ${req} in quests.js`)
	}
	for (const ev of ['tl_cave_found', 'tl_rune_solved', 'tk_cave_found', 'ts_cave_found', 'ts_rune_solved', 'mv_cave_found', 'mv_rune_solved', 'tg_cave_found', 'tg_rune_solved']) {
		assert.ok(src.includes(`'${ev}'`), `Missing quest event ${ev} in quests.js`)
	}
})

test('crafting recipes cover 4 tabs with valid icons and item ids', () => {
	const tabs = new Set(CRAFT_RECIPES.map((r) => r.tab))
	for (const t of ['alchemy', 'weapon', 'armor', 'artifact']) {
		assert.ok(tabs.has(t), `Missing craft tab ${t}`)
	}
	const validTabs = new Set(['alchemy', 'weapon', 'armor', 'artifact'])
	for (const rec of CRAFT_RECIPES) {
		assert.ok(validTabs.has(rec.tab), `Invalid craft tab ${rec.tab} on ${rec.id}`)
		assert.ok(fs.existsSync(path.join(PUB, rec.icon)), `Missing icon file ${rec.icon} for ${rec.id}`)
		for (const c of rec.cost || []) {
			assert.ok(EQUIP_ITEM_DEFS[c.id], `Unknown cost item ${c.id} in ${rec.id}`)
		}
		if (!rec.isArtifactUpgrade) {
			assert.ok(EQUIP_ITEM_DEFS[rec.output?.id], `Unknown output item ${rec.output?.id} in ${rec.id}`)
		}
	}
})

test('every zone has >= 3 non-patrolling NPC schedules with 4 phases and clues', () => {
	for (const z of ALL_ZONES) {
		const added = WORLD_EXPANSION[z]?.addedNpcs || []
		const byId = new Map(added.map((n) => [n.id, n]))
		let count = 0
		for (const [npcId, sch] of Object.entries(NPC_SCHEDULES)) {
			const npc = byId.get(npcId)
			if (!npc) continue
			count++
			assert.ok(!npc.patrol, `[${z}] scheduled NPC ${npcId} must not have patrol`)
			for (const ph of REQ_PHASES) {
				assert.ok(sch[ph] && typeof sch[ph].note === 'string', `[${z}] ${npcId} missing phase ${ph}`)
			}
			assert.ok(typeof sch.clue === 'string' && sch.clue.length > 0, `[${z}] ${npcId} missing clue`)
		}
		assert.ok(count >= 3, `[${z}] needs >= 3 scheduled NPCs, got ${count}`)
	}
})

test('all exploration & resource points have unique ids, avoid rivers/buildings, and respect SAFE_ZONE_RADIUS = 420px', () => {
	const seenIds = new Set()
	for (const z of ALL_ZONES) {
		const patrols = WORLD_EXPANSION[z]?.patrolSpots || []
		const buildings = WORLD_EXPANSION[z]?.buildings || []
		const allPts = [
			...(ZONE_EXPLORATION_POINTS[z] || []),
			...(ZONE_RESOURCE_NODES[z] || []),
		]
		for (const pt of allPts) {
			assert.ok(!seenIds.has(pt.id), `Duplicate id ${pt.id}`)
			seenIds.add(pt.id)
			// Avoid West river [5392..5552] and East river [7456..7648]
			assert.ok(Math.abs(pt.x - 5472) > 80, `[${z}] ${pt.id} (${pt.x},${pt.y}) inside west river`)
			assert.ok(Math.abs(pt.x - 7552) > 96, `[${z}] ${pt.id} (${pt.x},${pt.y}) inside east river`)
			// Avoid overlapping building centers
			for (const b of buildings) {
				const db = Math.hypot(pt.x - b.x, pt.y - b.y)
				assert.ok(db >= 110, `[${z}] ${pt.id} (${pt.x},${pt.y}) overlaps building ${b.id} (${Math.round(db)}px < 110px)`)
			}
			// Respect SAFE_ZONE_RADIUS from patrols
			for (const p of patrols) {
				const d = Math.hypot(p.x - pt.x, p.y - pt.y)
				assert.ok(d >= 420, `[${z}] patrol (${p.x},${p.y}) too close to ${pt.id} (${Math.round(d)}px < 420px)`)
			}
		}
	}
})

test('expansion pack assets (8 buildings, 4 NPCs, 4 HD monsters + 4 map walk strips) exist on disk', () => {
	const files = [
		'assets/maps/villages/vil_mv_forge_stall.png',
		'assets/maps/villages/vil_mv_basalt_house.png',
		'assets/maps/villages/vil_tg_jade_tea.png',
		'assets/maps/villages/vil_tg_crane_pav.png',
		'assets/maps/villages/vil_sm_inn.png',
		'assets/maps/villages/vil_tl_watermill.png',
		'assets/maps/villages/vil_tk_scroll_shop.png',
		'assets/maps/villages/vil_ts_hotspring_hut.png',
		'assets/npc/vil_npc_peddler_s.png',
		'assets/npc/vil_npc_scholar_s.png',
		'assets/npc/vil_npc_soup_vendor_s.png',
		'assets/npc/vil_npc_peach_maiden_s.png',
		'assets/monsters/ink_slime.png',
		'assets/monsters/snow_yeti.png',
		'assets/monsters/lava_hound.png',
		'assets/monsters/cloud_kirin.png',
		'assets/monsters/quai_v2/tang_kinh_cac/02/di_chuyen.png',
		'assets/monsters/quai_v2/tuyet_son/02/di_chuyen.png',
		'assets/monsters/quai_v2/ma_vuc/02/di_chuyen.png',
		'assets/monsters/quai_v2/thien_gioi/02/di_chuyen.png',
	]
	for (const rel of files) {
		assert.ok(fs.existsSync(path.join(PUB, rel)), `Missing expansion asset ${rel}`)
	}
})
