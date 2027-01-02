import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import towerState, {
	TOWER_MILESTONE_FLOORS,
	getTowerCefrForFloor,
	getTowerFloorConfig,
} from '../src/towerState.js'
import {
	WILDS_W,
	WILDS_H,
	WILDS_BLUEPRINTS,
	listWildsKeys,
	getWildsKeyForHub,
} from '../src/world/wildsBlueprints.js'
import { bakeWalkMaskFromLayout, verifyLayoutConnectivity } from '../src/world/WalkMaskBaker.js'
import { isPointWalkable } from '../src/scenes/walkMask.js'
import { MAP_BLOCK_TEXTURES } from '../src/data/mapBlocks.js'
import {
	SECRET_REALMS_META,
	SECRET_REALM_ROOMS,
	listSecretRealmIds,
	isTrapActiveAt,
	evaluateSecretPuzzleStep,
} from '../src/world/secretRealms.js'
import { getInteriorRoom } from '../src/world/InteriorBlueprints.js'
import progressionGates, {
	SECRET_KEYS,
	evaluateZoneGate,
	grantSecretKey,
	hasSecretKey,
	markSubBossDefeated,
	isSubBossDefeated,
	markSecretRealmCleared,
	isSecretRealmCleared,
} from '../src/world/progressionGates.js'
import { stepFollowCamera2D, WorldCameraController } from '../src/cameraJuice.js'
import { ensureSaveMeta, SAVE_META_KEY, SAVE_VERSION } from '../src/storage.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')
const PUBLIC_DIR = path.resolve(__dirname, '../public')

test('Đợt 2 — Tháp Luyện Đạo: sinh tầng 1→60, Boss mỗi 5 tầng, CEFR A1→C1, chọn 1/3 Relic không trùng', () => {
	towerState.resetForTests()
	assert.equal(TOWER_MILESTONE_FLOORS, 50)

	// CEFR scaling A1 -> A2 -> B1 -> B2 -> C1
	assert.equal(getTowerCefrForFloor(1), 'A1')
	assert.equal(getTowerCefrForFloor(10), 'A1')
	assert.equal(getTowerCefrForFloor(11), 'A2')
	assert.equal(getTowerCefrForFloor(20), 'A2')
	assert.equal(getTowerCefrForFloor(21), 'B1')
	assert.equal(getTowerCefrForFloor(35), 'B1')
	assert.equal(getTowerCefrForFloor(36), 'B2')
	assert.equal(getTowerCefrForFloor(50), 'B2')
	assert.equal(getTowerCefrForFloor(51), 'C1')
	assert.equal(getTowerCefrForFloor(60), 'C1')

	let prevScale = 0
	for (let f = 1; f <= 60; f++) {
		const cfg = getTowerFloorConfig(f)
		assert.equal(cfg.floor, f)
		assert.equal(cfg.isBoss, f % 5 === 0, `floor ${f} boss mismatch`)
		assert.equal(cfg.isEndless, f > 50, `floor ${f} endless mismatch`)
		assert.ok(cfg.enemyScale >= prevScale, `floor ${f} scale must not drop`)
		prevScale = cfg.enemyScale
		assert.ok(cfg.rewards.coins > 0 && cfg.rewards.xp > 0)
		if (cfg.isBoss) assert.ok(cfg.bossPhases >= 2 && cfg.rewards.items.length >= 2)
	}

	// Simulate climbing 5 floors + picking unique relics
	towerState.startRun(1)
	const pickedIds = []
	let rewardCoins = 0
	let rewardItems = 0
	for (let f = 1; f <= 5; f++) {
		const res = towerState.completeFloor(f, {
			onReward: (_xp, coins) => { rewardCoins += coins },
			onAddItem: (_id, qty) => { rewardItems += qty },
			rng: () => 0.37,
		})
		assert.equal(res.clearedFloor, f)
		assert.equal(res.nextFloor, f + 1)
		assert.equal(res.relicChoices.length, 3)
		assert.equal(new Set(res.relicChoices.map((r) => r.id)).size, 3, '3 relic choices must be distinct')
		for (const ch of res.relicChoices) {
			assert.equal(pickedIds.includes(ch.id), false, `should not re-offer already owned relic ${ch.id}`)
		}
		const chosen = res.relicChoices[0].id
		const pickRes = towerState.pickRelic(chosen)
		assert.equal(pickRes.ok, true)
		pickedIds.push(chosen)
	}
	assert.equal(towerState.getState().highestFloor, 5)
	assert.equal(towerState.getActiveRun().ownedRelics.length, 5)
	assert.ok(rewardCoins > 100 && rewardItems >= 2)
	// Edge case: invalid relic ID
	assert.equal(towerState.pickRelic('nonexistent_relic').ok, false)
	towerState.resetForTests()
})

test('Đợt 2 & 3 — 7 Vùng Hoang Dã 5120×3072: kích thước chuẩn, texture tồn tại, WalkMask 16px & BFS 100% thông suốt', () => {
	const keys = listWildsKeys()
	assert.equal(keys.length, 7, 'Must have all 7 Wilds zones')
	assert.equal(WILDS_W, 5120)
	assert.equal(WILDS_H, 3072)
	assert.equal(getWildsKeyForHub('lang_khoi_dau'), 'wilds_lang_khoi_dau')
	assert.equal(getWildsKeyForHub('thien_gioi'), 'wilds_thien_gioi')

	for (const k of keys) {
		const bp = WILDS_BLUEPRINTS[k]
		assert.equal(bp.worldW, 5120, `${k} worldW`)
		assert.equal(bp.worldH, 3072, `${k} worldH`)
		assert.equal(bp.renderMode, 'tile_chunks', `${k} must use TileWorldRenderer chunks`)
		const hubPortal = bp.portals.find((p) => p.id === `${k}_to_hub`)
		assert.ok(hubPortal && !hubPortal.label.includes(bp.hubZoneKey.replace(/_/g, ' ')), `${k} return portal must use accented Vietnamese label, got: ${hubPortal?.label}`)

		for (const b of bp.blocks) {
			assert.ok(MAP_BLOCK_TEXTURES[b.tex], `${k} missing MAP_BLOCK_TEXTURES key: ${b.tex}`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, MAP_BLOCK_TEXTURES[b.tex])), `${k} missing asset file for ${b.tex}`)
		}

		const targets = [
			...bp.portals,
			...bp.resourceNodes,
			...bp.rareChests,
			bp.runeAltar,
			...bp.patrols,
			bp.subBoss,
		].filter(Boolean)

		const mask = bakeWalkMaskFromLayout(bp, [bp.spawn, ...targets])
		assert.equal(mask.cols, 320, `${k} cols = 5120/16`)
		assert.equal(mask.rows, 192, `${k} rows = 3072/16`)
		assert.ok(isPointWalkable(mask, bp.spawn.x, bp.spawn.y, 8, 6), `${k} spawn walkable`)
		// Water at (900, 2050) must be blocked; West bridge at (1740, 2050) must be walkable
		assert.equal(isPointWalkable(mask, 900, 2050, 8, 6), false, `${k} river must block walking`)
		assert.equal(isPointWalkable(mask, 1740, 2050, 8, 6), true, `${k} bridge must be walkable`)

		const conn = verifyLayoutConnectivity(mask, bp.spawn, targets)
		assert.equal(conn.ok, true, `${k} disconnected targets: ${conn.failed.join(', ')}`)
	}
})

test('Đợt 3 — 3 Bí Cảnh Ẩn Nhiều Phòng: 9 phòng liên thông, bẫy sàn theo chu kỳ & giải Cổ Ngữ mở cửa', () => {
	const realmIds = listSecretRealmIds()
	assert.deepEqual(realmIds.sort(), ['huyen_canh_ma_hoa', 'mo_co_thanh_truc', 'thuy_cung_ho_nguyet'])
	assert.equal(Object.keys(SECRET_REALM_ROOMS).length, 9)

	for (const rid of realmIds) {
		const meta = SECRET_REALMS_META[rid]
		assert.equal(meta.rooms.length, 3)
		for (const roomId of meta.rooms) {
			const room = getInteriorRoom(roomId)
			assert.ok(room, `InteriorBlueprints.getInteriorRoom must resolve ${roomId}`)
			for (const door of room.roomDoors || []) {
				assert.ok(getInteriorRoom(door.targetRoomId), `Broken roomDoor target: ${door.targetRoomId}`)
			}
		}
	}

	// Trap cycle edge cases
	const spike = SECRET_REALM_ROOMS.sr_mo_co_thanh_truc_1.traps[0]
	assert.equal(isTrapActiveAt(spike, 100), true)
	assert.equal(isTrapActiveAt(spike, 1500), false)
	assert.equal(isTrapActiveAt(null, 100), false)

	// Sequence puzzle (Mộ Cổ Thanh Trúc: WIND -> BAMBOO -> JADE)
	const seqPuz = SECRET_REALM_ROOMS.sr_mo_co_thanh_truc_2.puzzle
	let r = evaluateSecretPuzzleStep(seqPuz, 'BAMBOO', [])
	assert.equal(r.status, 'wrong')
	r = evaluateSecretPuzzleStep(seqPuz, 'WIND', [])
	assert.equal(r.status, 'progress')
	r = evaluateSecretPuzzleStep(seqPuz, 'BAMBOO', r.progress)
	assert.equal(r.status, 'progress')
	r = evaluateSecretPuzzleStep(seqPuz, 'JADE', r.progress)
	assert.equal(r.status, 'solved')

	// Antonym puzzle (Thủy Cung Hồ Nguyệt: BRIGHT <-> DARK)
	const antPuz = SECRET_REALM_ROOMS.sr_thuy_cung_ho_nguyet_1.puzzle
	let a = evaluateSecretPuzzleStep(antPuz, 'CALM', [])
	assert.equal(a.status, 'wrong')
	a = evaluateSecretPuzzleStep(antPuz, 'DARK', [])
	assert.equal(a.status, 'progress')
	a = evaluateSecretPuzzleStep(antPuz, 'BRIGHT', a.progress)
	assert.equal(a.status, 'solved')
})

test('Đợt 4 — Khóa Cổng Cảnh Giới & Chìa Khóa Bí Cảnh (progressionGates.js)', () => {
	progressionGates.resetForTests()
	assert.equal(Object.keys(SECRET_KEYS).length, 4)

	// Làng Khởi Đầu & Sơn Môn luôn mở
	assert.equal(evaluateZoneGate('lang_khoi_dau', { realmIdx: 0, level: 1 }).unlocked, true)
	assert.equal(evaluateZoneGate('son_mon', { realmIdx: 0, level: 1 }).unlocked, true)

	// Trúc Lâm khóa khi Luyện Khí cấp 1 chưa có chìa khóa
	const locked = evaluateZoneGate('truc_lam', { realmIdx: 0, level: 1 })
	assert.equal(locked.unlocked, false)
	assert.ok(locked.shortText.includes('Trúc Cơ'))

	// Mở bằng Cảnh Giới Trúc Cơ
	assert.equal(evaluateZoneGate('truc_lam', { realmIdx: 1, level: 1 }).unlocked, true)

	// Hoặc mở bằng Chìa Khóa Bí Cảnh
	assert.equal(hasSecretKey('key_mo_co_thanh_truc'), false)
	assert.equal(grantSecretKey('key_mo_co_thanh_truc'), true)
	assert.equal(hasSecretKey('key_mo_co_thanh_truc'), true)
	const unlockedByKey = evaluateZoneGate('truc_lam', { realmIdx: 0, level: 1 })
	assert.equal(unlockedByKey.unlocked, true)
	assert.equal(unlockedByKey.reason, 'secret_key')

	// Sub-boss & Secret realm clear persistence
	markSubBossDefeated('wb_hau_son_tuong', 'key_thuy_cung_ho_nguyet')
	assert.equal(isSubBossDefeated('wb_hau_son_tuong'), true)
	assert.equal(hasSecretKey('key_thuy_cung_ho_nguyet'), true)
	markSecretRealmCleared('mo_co_thanh_truc')
	assert.equal(isSecretRealmCleared('mo_co_thanh_truc'), true)

	// Regression: brand-new save must NOT be misclassified as legacy v1 (which bypassed all gates!)
	const mem = new Map()
	const prevLs = globalThis.localStorage
	globalThis.localStorage = {
		getItem: (k) => (mem.has(k) ? mem.get(k) : null),
		setItem: (k, v) => mem.set(String(k), String(v)),
		removeItem: (k) => mem.delete(String(k)),
		clear: () => mem.clear(),
	}
	try {
		ensureSaveMeta()
		const freshMeta = JSON.parse(globalThis.localStorage.getItem(SAVE_META_KEY))
		assert.equal(freshMeta.previousVersion, SAVE_VERSION, 'Fresh save must NOT set previousVersion=1')
		mem.clear()
		globalThis.localStorage.setItem('kktv_rpg_v1', '{"xp":10}')
		ensureSaveMeta()
		const legacyMeta = JSON.parse(globalThis.localStorage.getItem(SAVE_META_KEY))
		assert.equal(legacyMeta.previousVersion, 1, 'Actual pre-v2 save must preserve previousVersion=1')
	} finally {
		globalThis.localStorage = prevLs
	}

	// Regression: WildsScene shortcut portals must enforce progression gates & Tower must use CEFR deck
	const wildsSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/WildsScene.js'), 'utf8')
	assert.match(wildsSrc, /getZoneGateStatus/, 'WildsScene handlePortal must enforce zone progression gates')
	assert.match(wildsSrc, /attachAmbientLighting/, 'WildsScene must sync day/night ambient lighting')
	assert.match(wildsSrc, /attachFollow/, 'WildsScene must use frame-rate-independent camera follow')

	const gameSrc = fs.readFileSync(path.join(SRC_DIR, 'game.js'), 'utf8')
	assert.match(gameSrc, /this\.level === 'tower'[\s\S]{0,120}this\.words/, 'nextQuestion() must pull from CEFR-scaled this.words in tower mode')
	assert.match(gameSrc, /this\.towerFloorCfg = getTowerFloorConfig\(nextFloor\)\s*this\.deck = \[\]/, 'nextStage() must reset deck on floor transition')

	progressionGates.resetForTests()
})

test('Camera-Systems, Shader-Programming & UI 60 FPS checks', () => {
	// Frame-rate independence test per camera-systems/SKILL.md: target moves at 300 px/s for 2s at 30 FPS vs 144 FPS
	const runSim = (dt) => {
		let st = { focusX: 640, focusY: 500, leadX: 0, leadY: 0, camX: 640, camY: 500 }
		let tx = 640
		const steps = Math.round(2.0 / dt)
		for (let i = 0; i < steps; i++) {
			tx += 300 * dt
			st = stepFollowCamera2D(st, { x: tx, y: 500, vx: 300, vy: 0 }, dt, {
				rate: 8.0, leadRate: 9.0, deadzoneX: 0, deadzoneY: 0, lookAheadX: 0, lookAheadY: 0, worldW: 5120, worldH: 3072,
			})
		}
		return tx - st.camX
	}
	const lag30 = runSim(1 / 30)
	const lag144 = runSim(1 / 144)
	assert.ok(Math.abs(lag30 - lag144) < 6, `Camera follow must be frame-rate independent (30fps lag=${lag30.toFixed(1)}, 144fps lag=${lag144.toFixed(1)})`)

	// Deadzone ignores micro-jitter & view bounds clamping accounts for zoom
	const dzRes = stepFollowCamera2D(
		{ focusX: 1000, focusY: 1000, leadX: 0, leadY: 0, camX: 1000, camY: 1000 },
		{ x: 1010, y: 1008, vx: 5, vy: 4 },
		1 / 60,
		{ deadzoneX: 36, deadzoneY: 24, worldW: 5120, worldH: 3072 }
	)
	assert.equal(dzRes.focusX, 1000)
	assert.equal(dzRes.focusY, 1000)

	const clamped = stepFollowCamera2D(
		{ focusX: 0, focusY: 0, leadX: 0, leadY: 0, camX: 0, camY: 0 },
		{ x: 20, y: 20, vx: -100, vy: -100 },
		1 / 60,
		{ zoom: 1.0, viewW: 1280, viewH: 720, worldW: 5120, worldH: 3072 }
	)
	assert.equal(clamped.camX, 640, 'Camera must clamp viewport edge, never peeking past x=0')
	assert.equal(clamped.camY, 360, 'Camera must clamp viewport edge, never peeking past y=0')

	// WorldCameraController must actually drive Phaser camera via stepFollowCamera2D (not dead code)
	let centered = null
	const mockCam = {
		width: 1280,
		height: 720,
		stopFollow() {},
		setFollowOffset() {},
		setZoom() {},
		centerOn(x, y) { centered = { x, y } },
	}
	const mockCtrl = new WorldCameraController({ cameras: { main: mockCam }, events: { once() {} } })
	const playerStub = { x: 1000, y: 800 }
	mockCtrl.attachFollow(playerStub, { worldW: 5120, worldH: 3072 })
	playerStub.x = 1200
	mockCtrl.update(1 / 60, { vx: 260, vy: 0 })
	assert.ok(centered && centered.x > 1000 && centered.x < 1280, 'WorldCameraController must follow target smoothly via stepFollowCamera2D')
	mockCtrl.snapToTarget(4000, 2000)
	assert.deepEqual(centered, { x: 4000, y: 2000 }, 'snapToTarget must hard-cut without slingshot')
	mockCtrl.destroy()

	// Shader hygiene (shader-programming/SKILL.md): highp float + wrapped uTime + no reversed smoothstep
	const shaderSrc = fs.readFileSync(path.join(SRC_DIR, 'shaders/PostFXPipelines.js'), 'utf8')
	assert.match(shaderSrc, /precision highp float;/, 'Shaders should use highp float for UV/time stability')
	assert.match(shaderSrc, /%\s*3600\.0/, 'uTime should wrap cleanly to prevent precision drift')

	// UI 60 FPS hygiene: no heavy backdrop-filter blur, tabular-nums & focus-visible present
	const cssSrc = fs.readFileSync(path.join(SRC_DIR, 'styles/ui.css'), 'utf8')
	assert.equal(/backdrop-filter\s*:/.test(cssSrc), false, 'ui.css must not use heavy backdrop-filter blur on Intel UHD 620')
	assert.match(cssSrc, /font-variant-numeric:\s*tabular-nums/, 'ui.css must use tabular-nums for numeric HUD counters')
	assert.match(cssSrc, /:focus-visible/, 'ui.css must style keyboard/gamepad focus-visible')
})
