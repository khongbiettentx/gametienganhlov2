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

import trucLamSecret, {
	TRUC_LAM_SEVEN_ZONES,
	SECRET_QUEST_STEPS,
	TRUC_LAM_SECRET_LAYOUT,
	REGION_GUIDE_META,
} from '../src/data/trucLamSecret.js'
import { BOSS_THANH_TRUC_XA_VUONG } from '../src/data/monsters.js'

test('Trúc Lâm secret upgrade: 7 zones, 7 steps, rune sequence lifecycle, and Boss export', () => {
	assert.equal(TRUC_LAM_SEVEN_ZONES.length, 7)
	assert.equal(SECRET_QUEST_STEPS.length, 7)
	assert.equal(TRUC_LAM_SECRET_LAYOUT.pillars.length, 3)
	assert.equal(TRUC_LAM_SECRET_LAYOUT.npcs.length, 4)
	assert.equal(BOSS_THANH_TRUC_XA_VUONG.id, 'boss_thanh_truc_xa_vuong')

	// Full quest lifecycle 0 → 1/2 → 3 → 4 → 5 → 6 → 7 → 8
	trucLamSecret.resetForTest()
	assert.equal(trucLamSecret.getStep(), 0)
	assert.equal(trucLamSecret.acceptFromElder(), true)
	assert.equal(trucLamSecret.getStep(), 2)
	trucLamSecret.markBeastInvestigated()
	assert.equal(trucLamSecret.getStep(), 3)
	trucLamSecret.markDiscipleClueFound()
	assert.equal(trucLamSecret.getStep(), 4)
	assert.equal(trucLamSecret.solveRuneSequence(['WIND', 'WOOD', 'SPIRIT']).ok, false)
	trucLamSecret.activatePillar('wind')
	trucLamSecret.activatePillar('wood')
	trucLamSecret.activatePillar('spirit')
	assert.equal(trucLamSecret.getStep(), 5)
	assert.equal(trucLamSecret.solveRuneSequence(['SPIRIT', 'WOOD', 'WIND']).ok, false)
	assert.equal(trucLamSecret.solveRuneSequence(['WIND', 'WOOD', 'SPIRIT']).ok, true)
	assert.equal(trucLamSecret.getStep(), 6)
	trucLamSecret.markSerpentDefeated()
	assert.equal(trucLamSecret.getStep(), 7)
	assert.equal(trucLamSecret.discoverMaNguAndClaim().ok, true)
	assert.equal(trucLamSecret.isCompleted(), true)
	assert.equal(trucLamSecret.discoverMaNguAndClaim().ok, false)
	trucLamSecret.resetForTest()

	// Check zone 3 name kept as Tàng Kinh Các & exact recommended level ranges
	assert.equal(REGION_GUIDE_META.son_mon.recLevel, 'Cấp 1–5')
	assert.equal(REGION_GUIDE_META.truc_lam.recLevel, 'Cấp 5–15')
	assert.equal(REGION_GUIDE_META.tang_kinh_cac.name, 'Tàng Kinh Các')
	assert.equal(REGION_GUIDE_META.tang_kinh_cac.recLevel, 'Cấp 15–25')
	assert.equal(REGION_GUIDE_META.tuyet_son.recLevel, 'Cấp 25–35')
	assert.equal(REGION_GUIDE_META.ma_vuc.recLevel, 'Cấp 35–50')
	assert.equal(REGION_GUIDE_META.thien_gioi.recLevel, 'Cấp 50+')
})

test('Trúc Lâm secret assets (27 PNGs) exist and all interactive coords respect rivers & SAFE_ZONE_RADIUS', () => {
	const files = [
		'assets/maps/truclam_secret/tl_sec_cave_nameless.png',
		'assets/maps/truclam_secret/tl_sec_cave_beast.png',
		'assets/maps/truclam_secret/tl_sec_bridge_broken.png',
		'assets/maps/truclam_secret/tl_sec_bridge_fixed.png',
		'assets/maps/truclam_secret/tl_sec_bush_secret.png',
		'assets/maps/truclam_secret/tl_sec_pillar_off.png',
		'assets/maps/truclam_secret/tl_sec_pillar_on.png',
		'assets/maps/truclam_secret/tl_sec_spirit_tree.png',
		'assets/maps/truclam_secret/tl_sec_waterfall_stele.png',
		'assets/maps/truclam_secret/tl_sec_glow_bamboo.png',
		'assets/maps/truclam_secret/tl_sec_rune_altar.png',
		'assets/maps/truclam_secret/tl_sec_ma_ngu_shard.png',
		'assets/npc/tl_sec_npc_lam_duoc_su.png',
		'assets/npc/anim/tl_sec_npc_lam_duoc_su_anim.png',
		'assets/npc/tl_sec_npc_lac_son.png',
		'assets/npc/anim/tl_sec_npc_lac_son_anim.png',
		'assets/npc/tl_sec_npc_gac_mieu.png',
		'assets/npc/anim/tl_sec_npc_gac_mieu_anim.png',
		'assets/npc/tl_sec_npc_tho_san_vuong.png',
		'assets/npc/anim/tl_sec_npc_tho_san_vuong_anim.png',
		'assets/monsters/tl_mob_soi_truc.png',
		'assets/monsters/tl_mob_nhen_doc.png',
		'assets/monsters/tl_mob_moc_linh.png',
		'assets/monsters/boss_thanh_truc_xa_vuong.png',
		'assets/monsters/quai_v2/truc_lam/02/di_chuyen.png',
		'assets/monsters/quai_v2/truc_lam/05/di_chuyen.png',
		'assets/monsters/quai_v2/truc_lam/08/di_chuyen.png',
	]
	for (const rel of files) {
		assert.ok(fs.existsSync(path.join(PUB, rel)), `Missing Trúc Lâm secret asset ${rel}`)
	}

	const patrols = WORLD_EXPANSION.truc_lam?.patrolSpots || []
	const pts = [
		TRUC_LAM_SECRET_LAYOUT.namelessCave,
		TRUC_LAM_SECRET_LAYOUT.beastCave,
		TRUC_LAM_SECRET_LAYOUT.brokenBridge,
		TRUC_LAM_SECRET_LAYOUT.secretBush,
		TRUC_LAM_SECRET_LAYOUT.waterfallStele,
		TRUC_LAM_SECRET_LAYOUT.discipleClue,
		...TRUC_LAM_SECRET_LAYOUT.pillars,
		...TRUC_LAM_SECRET_LAYOUT.spiritTrees,
		...TRUC_LAM_SECRET_LAYOUT.glowBamboos,
		...TRUC_LAM_SECRET_LAYOUT.npcs,
	]
	for (const pt of pts) {
		assert.ok(Math.abs(pt.x - 5472) > 80, `Point (${pt.x},${pt.y}) inside west river`)
		assert.ok(Math.abs(pt.x - 7552) > 96, `Point (${pt.x},${pt.y}) inside east river`)
		for (const p of patrols) {
			const d = Math.hypot(p.x - pt.x, p.y - pt.y)
			assert.ok(d >= 420, `Patrol (${p.x},${p.y}) too close to (${pt.x},${pt.y}): ${Math.round(d)}px < 420px`)
		}
	}
})

import hoNguyetSecret, {
	HO_NGUYET_SEVEN_ZONES,
	PALACE_QUEST_STEPS,
	HO_NGUYET_LAYOUT,
} from '../src/data/hoNguyetSecret.js'
import { BOSS_NGUYET_GIAO } from '../src/data/monsters.js'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

test('Hồ Nguyệt upgrade: 7 zones, 6 steps, night-gated pillars, cipher lifecycle, and Boss export', () => {
	assert.equal(HO_NGUYET_SEVEN_ZONES.length, 7)
	assert.equal(PALACE_QUEST_STEPS.length, 6)
	assert.equal(HO_NGUYET_LAYOUT.moonStones.length, 3)
	assert.equal(HO_NGUYET_LAYOUT.moonPillars.length, 3)
	assert.equal(HO_NGUYET_LAYOUT.npcs.length, 4)
	assert.equal(BOSS_NGUYET_GIAO.id, 'boss_nguyet_giao')

	hoNguyetSecret.resetForTest()
	assert.equal(hoNguyetSecret.getStep(), 0)
	assert.equal(hoNguyetSecret.learnLegend(), true)
	assert.equal(hoNguyetSecret.getStep(), 2)
	hoNguyetSecret.collectMoonStone('ms_lotus')
	hoNguyetSecret.collectMoonStone('ms_island')
	hoNguyetSecret.collectMoonStone('ms_cave')
	assert.equal(hoNguyetSecret.allStonesFound(), true)
	assert.equal(hoNguyetSecret.getStep(), 3)
	// Ban ngày không thể kích hoạt trụ ánh trăng
	assert.equal(hoNguyetSecret.activateMoonPillar('moon', false).reason, 'need_night')
	// Ban đêm kích hoạt được cả 3 trụ
	assert.equal(hoNguyetSecret.activateMoonPillar('moon', true).ok, true)
	assert.equal(hoNguyetSecret.activateMoonPillar('tide', true).ok, true)
	assert.equal(hoNguyetSecret.activateMoonPillar('mirror', true).ok, true)
	assert.equal(hoNguyetSecret.getStep(), 4)
	assert.equal(hoNguyetSecret.enterAncientPalace(), true)
	assert.equal(hoNguyetSecret.getStep(), 5)
	assert.equal(hoNguyetSecret.solvePalaceCipher(['MIRROR', 'MOON', 'TIDE']).ok, false)
	assert.equal(hoNguyetSecret.solvePalaceCipher(['MOON', 'TIDE', 'MIRROR']).ok, true)
	assert.equal(hoNguyetSecret.getStep(), 6)
	hoNguyetSecret.markNguyetGiaoDefeated()
	assert.equal(hoNguyetSecret.claimCompletionRewards().ok, true)
	assert.equal(hoNguyetSecret.isCompleted(), true)
	assert.equal(hoNguyetSecret.claimCompletionRewards().ok, false)
	hoNguyetSecret.resetForTest()
})

test('Hồ Nguyệt assets resolve cleanly on disk and all coords avoid rivers & SAFE_ZONE_RADIUS', () => {
	const obsKeys = [
		'hn_pier_ben_nguyet', 'hn_palace_gate', 'hn_water_cave',
		'hn_moon_pillar_day', 'hn_moon_pillar_night', 'hn_glow_lotus',
		'hn_moon_stone', 'hn_ore_crystal', 'hn_ore_moonjade',
		'hn_stepping_stones', 'hn_heart_altar',
	]
	for (const k of obsKeys) {
		const rel = SAMPLE_ASSETS.obstacles[k]
		assert.ok(rel && fs.existsSync(path.join(PUB, rel)), `Missing Hồ Nguyệt obstacle ${k}: ${rel}`)
	}
	for (const n of HO_NGUYET_LAYOUT.npcs) {
		const rel = SAMPLE_ASSETS.npcStand[n.key]
		const anim = SAMPLE_ASSETS.animatedNpcSheets[n.key]?.path
		assert.ok(rel && fs.existsSync(path.join(PUB, rel)), `Missing Hồ Nguyệt NPC ${n.key}`)
		assert.ok(anim && fs.existsSync(path.join(PUB, anim)), `Missing Hồ Nguyệt NPC anim ${n.key}`)
	}
	for (const mk of ['hn_mob_thuy_linh', 'hn_mob_thuy_xa', 'hn_mob_thuy_quy', 'boss_nguyet_giao']) {
		const rel = SAMPLE_ASSETS.monsters[mk]
		assert.ok(rel && fs.existsSync(path.join(PUB, rel)), `Missing Hồ Nguyệt monster ${mk}: ${rel}`)
	}

	const patrols = WORLD_EXPANSION.tang_kinh_cac?.patrolSpots || []
	const pts = [
		HO_NGUYET_LAYOUT.pier,
		HO_NGUYET_LAYOUT.pierBoat,
		HO_NGUYET_LAYOUT.islandBoat,
		HO_NGUYET_LAYOUT.palaceGate,
		HO_NGUYET_LAYOUT.steppingStones,
		HO_NGUYET_LAYOUT.waterCave,
		HO_NGUYET_LAYOUT.heartAltar,
		HO_NGUYET_LAYOUT.ambushWraith,
		...HO_NGUYET_LAYOUT.moonStones,
		...HO_NGUYET_LAYOUT.moonPillars,
		...HO_NGUYET_LAYOUT.glowLotuses,
		...HO_NGUYET_LAYOUT.ores,
		...HO_NGUYET_LAYOUT.npcs,
	]
	for (const pt of pts) {
		assert.ok(Math.abs(pt.x - 5472) > 80, `Point (${pt.x},${pt.y}) inside west river`)
		assert.ok(Math.abs(pt.x - 7552) > 96, `Point (${pt.x},${pt.y}) inside east river`)
		for (const p of patrols) {
			const d = Math.hypot(p.x - pt.x, p.y - pt.y)
			assert.ok(d >= 420, `Patrol (${p.x},${p.y}) too close to (${pt.x},${pt.y}): ${Math.round(d)}px < 420px`)
		}
	}
})
