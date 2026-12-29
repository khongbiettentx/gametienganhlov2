import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUB = path.resolve(__dirname, '..', 'public')

const ZONES = ['son_mon', 'truc_lam', 'ho_nguyet', 'tuyet_son', 'ma_vuc', 'thien_gioi']
let failed = 0

for (const z of ZONES) {
	const spec = SAMPLE_ASSETS.scenicV2?.[z]
	const errs = []
	if (!spec) {
		errs.push(`Missing SAMPLE_ASSETS.scenicV2.${z}`)
	} else {
		const full = path.join(PUB, spec.path)
		if (!fs.existsSync(full)) errs.push(`Missing file: ${spec.path}`)
		else {
			const sz = fs.statSync(full).size
			if (sz < 200_000) errs.push(`Suspiciously small image (${sz} bytes): ${spec.path}`)
		}
		if (!(spec.worldW >= 1280 && spec.worldH >= 720)) errs.push(`Invalid dimensions: ${spec.worldW}x${spec.worldH}`)
	}
	if (errs.length) {
		failed++
		console.error(`❌ [${z}] FAIL:`, errs.join('; '))
	} else {
		const kb = Math.round(fs.statSync(path.join(PUB, spec.path)).size / 1024)
		console.log(`✅ [${z}] PASS — ${spec.path} (${spec.worldW}x${spec.worldH}, ${kb} KB)`)
	}
}

if (failed > 0) process.exit(1)
