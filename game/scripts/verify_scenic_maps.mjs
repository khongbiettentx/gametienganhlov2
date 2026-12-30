import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'
import { PIXELFX_TIMING } from '../src/pixelfxTiming.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC = path.resolve(__dirname, '../public')

let fails = 0

console.log('=== Scenic V3 — 7 Panoramas ===')
for (const [zone, cfg] of Object.entries(SAMPLE_ASSETS.scenicV3 || {})) {
	const full = path.join(PUBLIC, cfg.path)
	if (!fs.existsSync(full)) {
		console.error(`❌ [scenicV3.${zone}] MISSING: ${full}`)
		fails++
		continue
	}
	const kb = Math.round(fs.statSync(full).size / 1024)
	console.log(`✅ [${zone}] PASS — ${cfg.path} (${cfg.worldW}x${cfg.worldH}, ${kb} KB)`)
}

console.log('\n=== V3 Sprites (NPC / Wildlife / Monsters / Bosses) ===')
for (const group of ['v3Npc', 'v3Wildlife', 'v3Monsters', 'v3Bosses']) {
	const entries = Object.entries(SAMPLE_ASSETS[group] || {})
	let ok = 0
	for (const [k, rel] of entries) {
		const full = path.join(PUBLIC, rel)
		if (!fs.existsSync(full)) {
			console.error(`❌ [${group}.${k}] MISSING: ${rel}`)
			fails++
		} else {
			ok++
		}
	}
	console.log(`✅ [${group}] ${ok}/${entries.length} PNGs verified`)
}

console.log('\n=== Pixelfx World VFX Atlases ===')
const vfxEntries = Object.entries(SAMPLE_ASSETS.vfxWorld || {})
let vfxOk = 0
for (const [k, cfg] of vfxEntries) {
	const pngOk = fs.existsSync(path.join(PUBLIC, cfg.png))
	const jsonOk = fs.existsSync(path.join(PUBLIC, cfg.json))
	if (!pngOk || !jsonOk) {
		console.error(`❌ [vfxWorld.${k}] MISSING png=${pngOk} json=${jsonOk}`)
		fails++
	} else {
		vfxOk++
	}
}
console.log(`✅ [vfxWorld] ${vfxOk}/${vfxEntries.length} atlases verified`)

console.log('\n=== Pixelfx Battle VFX Atlases ===')
const bfxKeys = Object.keys(PIXELFX_TIMING || {})
let bfxOk = 0
for (const k of bfxKeys) {
	const pngOk = fs.existsSync(path.join(PUBLIC, `vfx/${k}.png`))
	const jsonOk = fs.existsSync(path.join(PUBLIC, `vfx/${k}.json`))
	if (!pngOk || !jsonOk) {
		console.error(`❌ [vfxBattle.${k}] MISSING png=${pngOk} json=${jsonOk}`)
		fails++
	} else {
		bfxOk++
	}
}
console.log(`✅ [vfxBattle] ${bfxOk}/${bfxKeys.length} atlases verified`)

if (fails > 0) {
	console.error(`\nTOTAL FAILS: ${fails}`)
	process.exit(1)
}
console.log('\n🎉 ALL SCENIC V3 ASSETS VERIFIED!')
