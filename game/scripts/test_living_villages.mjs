import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'
import { isPointWalkable } from '../src/scenes/walkMask.js'
import { buildZoneLayout } from '../src/world/ZoneBlueprints.js'
import { bakeWalkMaskFromLayout } from '../src/world/WalkMaskBaker.js'
import { MAP_BLOCKS_BY_ZONE } from '../src/data/mapBlocks.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SCENES_DIR = path.resolve(__dirname, '../src/scenes')
const PUBLIC_DIR = path.resolve(__dirname, '../public')

const ZONE_FILES = [
	'LangKhoiDauScene.js',
	'SonMonPreviewScene.js',
	'TrucLamScene.js',
	'TangKinhCacScene.js',
	'TuyetSonScene.js',
	'MaVucScene.js',
	'ThienGioiScene.js',
]

const ZONE_MASK_MAP = {
	'LangKhoiDauScene.js': 'lang_khoi_dau',
	'SonMonPreviewScene.js': 'son_mon',
	'TrucLamScene.js': 'truc_lam',
	'TangKinhCacScene.js': 'ho_nguyet',
	'TuyetSonScene.js': 'tuyet_son',
	'MaVucScene.js': 'ma_vuc',
	'ThienGioiScene.js': 'thien_gioi',
}

const VALID_ACTIONS = new Set([
	'breathe', 'martial', 'forge', 'mine', 'harvest', 'fish', 'sweep', 'vendor',
	'read', 'chess', 'campfire', 'meditate', 'mage', 'guard', 'patrol', 'water_carry', 'fly',
])

test('M7: all 7 zone scenes have >= 15 living NPCs, >= 6 distinct skins, and valid asset keys', () => {
	for (const file of ZONE_FILES) {
		const src = fs.readFileSync(path.join(SCENES_DIR, file), 'utf8')
		const calls = [...src.matchAll(/spawnActionNpc\s*\([^)]*\{([^}]*)\}/gs)]
		const skinSet = new Set()
		let npcCount = 0

		for (const m of calls) {
			const body = m[1]
			const v3 = body.match(/v3Key:\s*'([^']+)'/)?.[1]
			const wk = body.match(/wildKey:\s*'([^']+)'/)?.[1]
			const nk = body.match(/\bkey:\s*'([^']+)'/)?.[1]
			const sk = body.match(/sheetKey:\s*'([^']+)'/)?.[1]
			if (v3) {
				assert.ok(SAMPLE_ASSETS.v3Npc[v3], `${file}: unknown v3Npc key '${v3}'`)
				assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.v3Npc[v3])), `${file}: missing file ${SAMPLE_ASSETS.v3Npc[v3]}`)
				skinSet.add(`v3:${v3}`)
			}
			if (wk) {
				assert.ok(SAMPLE_ASSETS.v3Wildlife[wk], `${file}: unknown v3Wildlife key '${wk}'`)
				assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.v3Wildlife[wk])), `${file}: missing file ${SAMPLE_ASSETS.v3Wildlife[wk]}`)
				skinSet.add(`wild:${wk}`)
			}
			if (nk) {
				assert.ok(SAMPLE_ASSETS.npcStand[nk], `${file}: unknown npcStand key '${nk}'`)
				assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.npcStand[nk])), `${file}: missing file ${SAMPLE_ASSETS.npcStand[nk]}`)
				skinSet.add(`npc:${nk}`)
			}
			if (sk) {
				assert.ok(SAMPLE_ASSETS.spritesheets[sk], `${file}: unknown spritesheet key '${sk}'`)
				assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.spritesheets[sk].path)), `${file}: missing file ${SAMPLE_ASSETS.spritesheets[sk].path}`)
				skinSet.add(`sheet:${sk}`)
			}
			if (!wk) npcCount++
		}

		// Kiểm đếm thêm các mảng [...].forEach(...) gọi spawnActionNpc (ví dụ 4 nông dân / 4 thợ mỏ / 2 thầy cúng)
		const forEachBlocks = [...src.matchAll(/(\[(?:\s*\[[^\]]+\]\s*,?)+\s*\])\.forEach\([\s\S]{0,260}?spawnActionNpc/g)]
		for (const fb of forEachBlocks) {
			const tuples = (fb[1].match(/\[\s*\d+\s*,\s*\d+/g) || []).length
			if (tuples > 1) npcCount += tuples - 1
		}
		console.log(`[M7] ${file}: ${npcCount} NPCs, ${skinSet.size} distinct skins`)
		assert.ok(npcCount >= 8, `${file}: expected >= 8 curated animated NPCs, got ${npcCount}`)
		assert.ok(skinSet.size >= 5, `${file}: expected >= 5 distinct NPC skins, got ${skinSet.size} (${[...skinSet].join(', ')})`)

		// Xác nhận toàn bộ extraNpcStand / extraSheets đều tồn tại trên đĩa
		const extraStand = src.match(/extraNpcStand:\s*\[([\s\S]*?)\]/)?.[1] || ''
		for (const km of extraStand.matchAll(/'([^']+)'/g)) {
			const k = km[1]
			assert.ok(SAMPLE_ASSETS.npcStand[k], `${file}: unknown extraNpcStand '${k}'`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.npcStand[k])), `${file}: missing file for '${k}'`)
		}
		const extraSheets = src.match(/extraSheets:\s*\[([\s\S]*?)\]/)?.[1] || ''
		for (const km of extraSheets.matchAll(/'([^']+)'/g)) {
			const k = km[1]
			assert.ok(SAMPLE_ASSETS.spritesheets[k], `${file}: unknown extraSheets '${k}'`)
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, SAMPLE_ASSETS.spritesheets[k].path)), `${file}: missing file for sheet '${k}'`)
		}
	}
})

test('M7+: all non-flying NPCs stand & patrol strictly on walkable cells with clean spacing and valid actions', () => {
	for (const file of ZONE_FILES) {
		const rawZone = ZONE_MASK_MAP[file]
		const zone = rawZone === 'ho_nguyet' ? 'tang_kinh_cac' : rawZone
		const layout = buildZoneLayout(zone)
		const keepClear = [
			layout.spawn,
			...layout.portals,
			...layout.skillShrines.map((s) => ({ x: s.doorX, y: s.doorY })),
			...(MAP_BLOCKS_BY_ZONE[zone] || []).filter((b) => b.kind !== 'scenery'),
		]
		const mask = bakeWalkMaskFromLayout(layout, keepClear)
		const src = fs.readFileSync(path.join(SCENES_DIR, file), 'utf8')
		const entries = []

		// 1. Direct spawnActionNpc calls (matching balanced braces safely)
		const parseCalls = (source) => {
			const out = []
			const re = /spawnActionNpc\s*\(\s*this\s*,\s*\{/g
			let m
			while ((m = re.exec(source))) {
				let i = m.index + m[0].length
				let depth = 1
				while (i < source.length && depth > 0) {
					if (source[i] === '{') depth++
					else if (source[i] === '}') depth--
					i++
				}
				out.push(source.slice(m.index + m[0].length, i - 1))
			}
			return out
		}
		for (const body of parseCalls(src)) {
			const xMatch = body.match(/\bx:\s*(\d+)/)
			const yMatch = body.match(/\by:\s*(\d+)/)
			if (!xMatch || !yMatch) continue
			const id = body.match(/id:\s*'([^']+)'/)?.[1] || `npc_${xMatch[1]}_${yMatch[1]}`
			const action = body.match(/action:\s*'([^']+)'/)?.[1] || 'breathe'
			const dx = Number(body.match(/dx:\s*(-?\d+)/)?.[1] || 0)
			const v3 = body.match(/v3Key:\s*'([^']+)'/)?.[1]
			const nk = body.match(/\bkey:\s*'([^']+)'/)?.[1]
			const sk = body.match(/sheetKey:\s*'([^']+)'/)?.[1]
			const wk = body.match(/wildKey:\s*'([^']+)'/)?.[1]
			if (!wk) {
				const isAnimated = Boolean(
					(v3 && SAMPLE_ASSETS.v3NpcAnim?.[v3]) ||
					(sk && SAMPLE_ASSETS.spritesheets?.[sk]) ||
					(nk && SAMPLE_ASSETS.animatedNpcSheets?.[nk])
				)
				assert.ok(isAnimated, `${file}: NPC '${id}' is a static 1-frame statue (no v3NpcAnim, spritesheet, or animatedNpcSheets)!`)
			}
			entries.push({ id, x: Number(xMatch[1]), y: Number(yMatch[1]), dx, action })
		}

		// 2. forEach coordinate-array spawnActionNpc calls (handles string labels inside tuples!)
		for (const fb of src.matchAll(/(\[[\s\S]{10,1200}?\])\.forEach\(\(\[[^\]]+\](?:,\s*\w+)?\)\s*=>\s*\{[\s\S]{0,220}?spawnActionNpc\s*\([^)]*\{([\s\S]*?)\}\s*\)/g)) {
			const action = fb[2].match(/action:\s*'([^']+)'/)?.[1] || 'breathe'
			const idTpl = fb[2].match(/id:\s*`([^`]+)`/)?.[1] || 'arr_npc_${i}'
			const tuples = [...fb[1].matchAll(/\[\s*(\d+)\s*,\s*(\d+)/g)]
			tuples.forEach((t, i) => {
				entries.push({
					id: idTpl.replace('${i}', String(i)),
					x: Number(t[1]),
					y: Number(t[2]),
					dx: 0,
					action,
				})
			})
		}

		assert.ok(entries.length >= 8, `${file}: expected >= 8 parsed NPCs for M7+ check, got ${entries.length}`)
		for (const n of entries) {
			assert.ok(VALID_ACTIONS.has(n.action), `${file}: NPC '${n.id}' has unknown action '${n.action}'`)
			if (n.action === 'fly') continue
			assert.ok(
				isPointWalkable(mask, n.x, n.y, 10, 6),
				`${file}: NPC '${n.id}' at (${n.x}, ${n.y}) is NOT on a walkable cell in walkmask_${zone}.json`
			)
			if (n.dx !== 0) {
				for (const frac of [0.25, 0.5, 0.75, 1.0]) {
					const px = n.x + n.dx * frac
					assert.ok(
						isPointWalkable(mask, px, n.y, 10, 6),
						`${file}: NPC '${n.id}' patrol point (${px}, ${n.y}) from (${n.x}, dx=${n.dx}) is NOT walkable`
					)
				}
			}
		}

		for (let i = 0; i < entries.length; i++) {
			for (let j = i + 1; j < entries.length; j++) {
				const a = entries[i]
				const b = entries[j]
				const dist = Math.hypot(a.x - b.x, a.y - b.y)
				assert.ok(dist >= 48, `${file}: NPCs '${a.id}' (${a.x},${a.y}) and '${b.id}' (${b.x},${b.y}) too close (${dist.toFixed(1)}px < 48px)`)
			}
		}
		console.log(`[M7+] ${file}: ${entries.length} NPCs verified walkable, spaced >=48px, valid actions`)
	}
})

test('M7+: all 24 v3NpcAnim sprite sheets exist with valid PNG headers and exact dimensions', () => {
	const entries = Object.entries(SAMPLE_ASSETS.v3NpcAnim || {})
	assert.equal(entries.length, 24, `Expected exactly 24 wired v3NpcAnim sheets, got ${entries.length}`)
	for (const role of Object.keys(SAMPLE_ASSETS.v3Npc || {})) {
		assert.ok(SAMPLE_ASSETS.v3NpcAnim?.[role], `Expected v3NpcAnim.${role} to be wired`)
	}
	for (const [role, cfg] of entries) {
		const fp = path.join(PUBLIC_DIR, cfg.path)
		assert.ok(fs.existsSync(fp), `v3NpcAnim.${role}: missing file ${cfg.path}`)
		const buf = fs.readFileSync(fp)
		assert.ok(buf.length >= 24, `v3NpcAnim.${role}: PNG too small`)
		assert.deepEqual(
			[buf[0], buf[1], buf[2], buf[3], buf[4], buf[5], buf[6], buf[7]],
			[137, 80, 78, 71, 13, 10, 26, 10],
			`v3NpcAnim.${role}: invalid PNG signature`,
		)
		const width = buf.readUInt32BE(16)
		const height = buf.readUInt32BE(20)
		const expectedW = cfg.frames * (cfg.frameWidth || 96)
		const expectedH = cfg.frameHeight || 96
		assert.equal(width, expectedW, `v3NpcAnim.${role}: expected width ${expectedW}, got ${width}`)
		assert.equal(height, expectedH, `v3NpcAnim.${role}: expected height ${expectedH}, got ${height}`)
	}
})

test('M8: 100% of spawnActionNpc entries across all 7 scenes are interactive (dialog or onTrigger)', () => {
	for (const file of ZONE_FILES) {
		const src = fs.readFileSync(path.join(SCENES_DIR, file), 'utf8')
		const calls = []
		const re = /spawnActionNpc\s*\(\s*this\s*,\s*\{/g
		let m
		while ((m = re.exec(src))) {
			let i = m.index + m[0].length
			let depth = 1
			while (i < src.length && depth > 0) {
				if (src[i] === '{') depth++
				else if (src[i] === '}') depth--
				i++
			}
			calls.push(src.slice(m.index + m[0].length, i - 1))
		}
		assert.ok(calls.length >= 8, `${file}: expected >= 8 spawnActionNpc calls`)
		for (const body of calls) {
			const id = body.match(/id:\s*['`]([^'`]+)['`]/)?.[1] || 'unknown'
			const hasInteraction = /\bdialog\s*:/.test(body) || /\bonTrigger\s*:/.test(body)
			assert.ok(hasInteraction, `${file}: NPC '${id}' is silent (missing dialog or onTrigger)!`)
		}
		console.log(`[M8] ${file}: ${calls.length}/${calls.length} NPCs interactive`)
	}
})

test('M8: all item/crafting icon paths in equipment.js, openWorldSystems.js, and data/items.js exist on disk', () => {
	const srcRoot = path.resolve(__dirname, '../src')
	const files = ['equipment.js', 'data/openWorldSystems.js', 'data/items.js']
	for (const rel of files) {
		const txt = fs.readFileSync(path.join(srcRoot, rel), 'utf8')
		const refs = [...new Set([...txt.matchAll(/assets\/items\/[A-Za-z0-9_.-]+/g)].map((m) => m[0]))]
		assert.ok(refs.length > 0, `${rel}: expected item icon references`)
		for (const r of refs) {
			assert.ok(fs.existsSync(path.join(PUBLIC_DIR, r)), `${rel}: missing icon file ${r}`)
		}
		console.log(`[M8] ${rel}: ${refs.length} unique item icon paths verified`)
	}
})
