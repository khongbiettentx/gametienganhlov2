// Kiểm định tự động bố cục 6 vùng Thế Giới Mở 16.384 × 12.288 px
// Chạy: node scripts/verify_world_layout.mjs [son_mon|truc_lam|...|all]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ZONE_SUBZONES } from '../src/data/subzones.js'
import { WORLD_EXPANSION, ZONE_TARGETS } from '../src/data/worldExpansion.js'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUB = path.resolve(__dirname, '..', 'public')

const arg = process.argv[2] || 'all'
const zones = arg === 'all' ? Object.keys(ZONE_TARGETS) : [arg]

function isInsideBounds(x, y, b) {
	return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1
}

function assetExists(relPath) {
	if (!relPath) return false
	return fs.existsSync(path.join(PUB, relPath))
}

function resolveObstaclePath(key) {
	return SAMPLE_ASSETS.obstacles?.[key] || SAMPLE_ASSETS.npcStand?.[key] || SAMPLE_ASSETS.animatedPropSheets?.[key]?.path || SAMPLE_ASSETS.animatedNpcSheets?.[key]?.path || SAMPLE_ASSETS.spritesheets?.[key]?.path || null
}

let failed = 0

for (const zone of zones) {
	const target = ZONE_TARGETS[zone]
	const data = WORLD_EXPANSION[zone]
	const subs = ZONE_SUBZONES[zone] || []
	const errs = []

	if (!target) {
		errs.push(`Không tìm thấy ZONE_TARGETS[${zone}]`)
	} else if (!data) {
		errs.push(`Chưa có dữ liệu WORLD_EXPANSION[${zone}]`)
	} else {
		// 1. Đủ 5 phân khu
		if (subs.length !== 5) errs.push(`Phải có đúng 5 phân khu, hiện tại: ${subs.length}`)

		// 2. Tổng công trình & số công trình từng phân khu
		const blds = data.buildings || []
		if (blds.length !== target.buildings) {
			errs.push(`Số công trình = ${blds.length}, yêu cầu = ${target.buildings}`)
		}
		if (Array.isArray(target.perSubzone)) {
			const counts = subs.map(() => 0)
			for (const b of blds) {
				let bestIdx = 0
				let bestD = Infinity
				for (let si = 0; si < subs.length; si++) {
					const t = subs[si].teleport
					const d = Math.hypot(b.x - t.x, b.y - t.y)
					if (d < bestD) { bestD = d; bestIdx = si }
				}
				counts[bestIdx]++
			}
			for (let si = 0; si < subs.length; si++) {
				if (counts[si] !== target.perSubzone[si]) {
					errs.push(`Phân khu ${subs[si].id} có ${counts[si]} công trình, sơ đồ yêu cầu ${target.perSubzone[si]}`)
				}
			}
		}

		// 3. Khoảng cách Euclidean >= 420px giữa mọi cặp công trình (0 chạm mái/bóng!)
		for (let i = 0; i < blds.length; i++) {
			for (let j = i + 1; j < blds.length; j++) {
				const a = blds[i]
				const b = blds[j]
				const d = Math.hypot(a.x - b.x, a.y - b.y)
				if (d < 420) {
					errs.push(`Công trình quá gần (${Math.round(d)}px < 420px): ${a.id} (${a.x},${a.y}) ↔ ${b.id} (${b.x},${b.y})`)
				}
			}
			if (subs[0]?.teleport) {
				const dt = Math.hypot(blds[i].x - subs[0].teleport.x, blds[i].y - subs[0].teleport.y)
				if (dt < 220) {
					errs.push(`Công trình ${blds[i].id} quá sát Bệ Truyền Tống (${Math.round(dt)}px < 220px)`)
				}
			}
			if (blds[i].key) {
				const rp = resolveObstaclePath(blds[i].key)
				if (!rp || !assetExists(rp)) errs.push(`Thiếu ảnh công trình ${blds[i].id}: key=${blds[i].key}`)
			}
		}

		// 4. Tổng số NPC mới & kiểm tra key + patrol
		const npcs = data.addedNpcs || []
		if (npcs.length !== target.addedNpcs) {
			errs.push(`Số NPC mới = ${npcs.length}, yêu cầu = ${target.addedNpcs}`)
		}
		for (const n of npcs) {
			const rp = resolveObstaclePath(n.imgKey || n.sheetKey)
			if (!rp || !assetExists(rp)) errs.push(`Thiếu sprite NPC ${n.id}: ${n.imgKey || n.sheetKey}`)
		}

		// 5. Không đặt quái trong khu an toàn (bounds safe:true & cách teleport safe >= 450px)
		const safeSubs = subs.filter((s) => s.safe)
		for (const p of data.patrolSpots || []) {
			for (const ss of safeSubs) {
				if (isInsideBounds(p.x, p.y, ss.bounds)) {
					errs.push(`Quái (${p.x},${p.y}) nằm trong bounds khu an toàn ${ss.id} (${ss.name})`)
				}
				const dt = Math.hypot(p.x - ss.teleport.x, p.y - ss.teleport.y)
				if (dt < 450) {
					errs.push(`Quái (${p.x},${p.y}) quá gần điểm an toàn ${ss.id} (${Math.round(dt)}px < 450px)`)
				}
			}
		}

		// 6. Kiểm tra file anim (nếu có khai báo)
		for (const [ak, cfg] of Object.entries(SAMPLE_ASSETS.animatedPropSheets || {})) {
			if (!assetExists(cfg.path)) errs.push(`Thiếu animatedPropSheet ${ak}: ${cfg.path}`)
		}
		for (const [ak, cfg] of Object.entries(SAMPLE_ASSETS.animatedNpcSheets || {})) {
			if (!assetExists(cfg.path)) errs.push(`Thiếu animatedNpcSheet ${ak}: ${cfg.path}`)
		}
	}

	if (errs.length) {
		failed++
		console.error(`❌ [${zone}] FAIL (${errs.length} lỗi):`)
		for (const e of errs) console.error(`   - ${e}`)
	} else {
		const blds = data.buildings.length
		const existing = data.buildings.filter((b) => b.existing).length
		const addedB = blds - existing
		const minDist = (() => {
			let md = Infinity
			const bs = data.buildings
			for (let i = 0; i < bs.length; i++) {
				for (let j = i + 1; j < bs.length; j++) {
					md = Math.min(md, Math.hypot(bs[i].x - bs[j].x, bs[i].y - bs[j].y))
				}
			}
			return Number.isFinite(md) ? Math.round(md) : 0
		})()
		console.log(`✅ [${zone}] PASS — subzones=5, buildings=${blds} (${existing} cũ + ${addedB} mới, minDist=${minDist}px), addedNpcs=${data.addedNpcs.length}, corridorHerbs=${(data.corridorHerbs || []).length}, patrols=${(data.patrolSpots || []).length}`)
	}
}

if (failed > 0) process.exit(1)
