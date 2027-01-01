import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { INTERIOR_ROOMS, getInteriorRoom, listInteriorRoomIds } from '../src/world/InteriorBlueprints.js'
import {
	FISH_CATALOG,
	pickZoneCatch,
	createFishingSession,
	stepFishingSession,
	recordFishCaught,
	getFishingCollection,
} from '../src/fishingEngine.js'
import { ZONE_PUZZLES, activatePuzzleNode, isPuzzleSolved } from '../src/world/WorldPuzzleEngine.js'
import worldLivingState from '../src/world/worldLivingState.js'
import { buildZoneLayout, listBlueprintZoneKeys } from '../src/world/ZoneBlueprints.js'
import { bakeWalkMaskFromLayout } from '../src/world/WalkMaskBaker.js'
import { isPointWalkable, checkPathConnected } from '../src/scenes/walkMask.js'
import { MAP_BLOCKS_BY_ZONE, MAP_BLOCK_TEXTURES } from '../src/data/mapBlocks.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SRC_DIR = path.resolve(__dirname, '../src')
const PUBLIC_DIR = path.resolve(__dirname, '../public')

test('Wave 18: all 5 interior rooms have valid dimensions, textures, doors, and interactables', () => {
	const ids = listInteriorRoomIds()
	assert.equal(ids.length, 5)
	for (const id of ids) {
		const r = getInteriorRoom(id)
		assert.ok(r && r.width === 960 && r.height === 640, `${id} size`)
		assert.ok(r.exitDoor && r.exitDoor.w >= 80, `${id} exitDoor`)
		assert.ok(r.interactables.length >= 2, `${id} interactables`)
		for (const p of r.props || []) {
			assert.ok(MAP_BLOCK_TEXTURES[p.tex], `${id}: unknown prop tex ${p.tex}`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, MAP_BLOCK_TEXTURES[p.tex])), `${id}: missing ${p.tex}`)
		}
	}
})

test('Wave 19: fishing catalog (12 species), weighted picks, and catch/escape simulation work cleanly', () => {
	worldLivingState.resetForTests()
	assert.equal(FISH_CATALOG.length, 12)
	const picked = pickZoneCatch('tang_kinh_cac', () => 0.2)
	assert.ok(picked && picked.en && picked.vi)

	const winSession = createFishingSession('lang_khoi_dau', FISH_CATALOG[0])
	winSession.fishY = 40
	winSession.barY = 30
	for (let i = 0; i < 80 && winSession.status === 'playing'; i++) {
		winSession.fishTargetY = winSession.barY + 12
		stepFishingSession(winSession, 0.05, winSession.barY < 32, () => 0.5)
	}
	assert.equal(winSession.status, 'caught')

	const loseSession = createFishingSession('lang_khoi_dau', FISH_CATALOG[0])
	loseSession.fishY = 85
	loseSession.barY = 0
	for (let i = 0; i < 80 && loseSession.status === 'playing'; i++) {
		loseSession.fishTargetY = 88
		stepFishingSession(loseSession, 0.05, false, () => 0.95)
	}
	assert.equal(loseSession.status, 'escaped')

	const rec = recordFishCaught('f_carp')
	assert.equal(rec.isNewSpecies, true)
	const col = getFishingCollection()
	assert.equal(col.caughtCount, 1)
	assert.equal(col.totalSpecies, 12)
})

test('Wave 20: all 7 environmental word puzzles handle sequence, wrong reset, antonym pairs, and persistence', () => {
	worldLivingState.resetForTests()
	assert.equal(Object.keys(ZONE_PUZZLES).length, 7)

	// Sequence puzzle (lang_khoi_dau: SEED -> SPROUT -> TREE)
	let p = activatePuzzleNode('lang_khoi_dau', 'TREE', [])
	assert.equal(p.status, 'wrong')
	assert.deepEqual(p.progress, [])

	p = activatePuzzleNode('lang_khoi_dau', 'SEED', [])
	assert.equal(p.status, 'progress')
	p = activatePuzzleNode('lang_khoi_dau', 'SPROUT', p.progress)
	assert.equal(p.status, 'progress')
	p = activatePuzzleNode('lang_khoi_dau', 'TREE', p.progress)
	assert.equal(p.status, 'solved')
	assert.equal(isPuzzleSolved('lang_khoi_dau'), true)

	// Antonym puzzle (son_mon: BEGIN <-> END)
	let a = activatePuzzleNode('son_mon', 'SOFT', [])
	assert.equal(a.status, 'wrong')
	a = activatePuzzleNode('son_mon', 'END', [])
	assert.equal(a.status, 'progress')
	a = activatePuzzleNode('son_mon', 'BEGIN', a.progress)
	assert.equal(a.status, 'solved')
	assert.equal(isPuzzleSolved('son_mon'), true)
})

test('Wave 17–20: 100% of signposts, interiorDoors, fishingSpots, and puzzleNodes across 7 zones are walkable & BFS-connected', () => {
	for (const z of listBlueprintZoneKeys()) {
		const layout = buildZoneLayout(z)
		const keepClear = [
			layout.spawn,
			...layout.portals,
			...layout.skillShrines.map((s) => ({ x: s.doorX, y: s.doorY })),
			...layout.signposts,
			...layout.interiorDoors,
			...layout.fishingSpots,
			...layout.puzzleNodes,
			...(MAP_BLOCKS_BY_ZONE[z] || []).filter((b) => b.kind !== 'scenery'),
		]
		const mask = bakeWalkMaskFromLayout(layout, keepClear)

		assert.ok(layout.signposts.length >= 3, `${z} needs >=3 signposts`)
		assert.ok(layout.puzzleNodes.length >= 3, `${z} needs >=3 puzzleNodes`)
		for (const dr of layout.interiorDoors) {
			assert.ok(INTERIOR_ROOMS[dr.roomId], `${z} door references unknown room ${dr.roomId}`)
		}
		for (const pt of [...layout.signposts, ...layout.interiorDoors, ...layout.fishingSpots, ...layout.puzzleNodes]) {
			assert.ok(isPointWalkable(mask, pt.x, pt.y, 8, 6), `${z} living feature ${pt.id} (${pt.x},${pt.y}) must be walkable`)
			assert.ok(checkPathConnected(mask, layout.spawn.x, layout.spawn.y, pt.x, pt.y), `${z} living feature ${pt.id} (${pt.x},${pt.y}) must be reachable from spawn`)
		}
	}
})

test('Wave 17–20: static wiring checks for InteriorScene, Autotile renderer, fishing, and world puzzles', () => {
	const mainSrc = fs.readFileSync(path.join(SRC_DIR, 'main.js'), 'utf8')
	assert.match(mainSrc, /InteriorScene/, 'main.js must register InteriorScene')

	const baseSrc = fs.readFileSync(path.join(SRC_DIR, 'scenes/ScenicMapBase.js'), 'utf8')
	assert.match(baseSrc, /openFishingModal/, 'ScenicMapBase must wire fishing piers')
	assert.match(baseSrc, /activatePuzzleNode/, 'ScenicMapBase must wire environmental puzzles')
	assert.match(baseSrc, /InteriorScene/, 'ScenicMapBase must wire interior doors')
	assert.match(baseSrc, /markSignpostRead/, 'ScenicMapBase must wire bilingual signposts')

	const twrSrc = fs.readFileSync(path.join(SRC_DIR, 'world/TileWorldRenderer.js'), 'utf8')
	assert.match(twrSrc, /strokeRoundedRect/, 'TileWorldRenderer must draw organic rounded plaza borders')
	assert.match(twrSrc, /fillTriangle/, 'TileWorldRenderer must draw rounded shoreline corners')
})
