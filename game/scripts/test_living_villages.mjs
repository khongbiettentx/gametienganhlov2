import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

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
		assert.ok(npcCount >= 15, `${file}: expected >= 15 NPCs, got ${npcCount}`)
		assert.ok(skinSet.size >= 6, `${file}: expected >= 6 distinct NPC skins, got ${skinSet.size} (${[...skinSet].join(', ')})`)
		if (file === 'SonMonPreviewScene.js') {
			assert.ok(skinSet.size >= 10, `SonMonPreviewScene must have >= 10 distinct skins, got ${skinSet.size}`)
		}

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
