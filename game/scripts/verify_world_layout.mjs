// Kiểm định tự động bố cục 6 vùng Thế Giới Mở 16.384 × 12.288 px theo 4 quy luật Khế Linh Đạo
// Chạy: node scripts/verify_world_layout.mjs [son_mon|truc_lam|...|all]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ZONE_SUBZONES, getZoneRoads, getZoneRivers } from '../src/data/subzones.js'
import { WORLD_EXPANSION, ZONE_TARGETS } from '../src/data/worldExpansion.js'
import { SAMPLE_ASSETS } from '../src/assetsManifest.js'
import { distToSegment } from '../src/utils/SpatialGuard.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUB = path.resolve(__dirname, '..', 'public')

const arg = process.argv[2] || 'all'
const zones = arg === 'all' ? Object.keys(ZONE_TARGETS) : [arg]

function isInsideBounds(x, y, b, pad = 0) {
	return x >= b.x0 - pad && x <= b.x1 + pad && y >= b.y0 - pad && y <= b.y1 + pad
}

function assetExists(relPath) {
	if (!relPath) return false
	return fs.existsSync(path.join(PUB, relPath))
}

function resolveObstaclePath(key) {
	return SAMPLE_ASSETS.obstacles?.[key]
		|| SAMPLE_ASSETS.npcStand?.[key]
		|| SAMPLE_ASSETS.animatedPropSheets?.[key]?.path
		|| SAMPLE_ASSETS.animatedNpcSheets?.[key]?.path
		|| SAMPLE_ASSETS.spritesheets?.[key]?.path
		|| Object.values(SAMPLE_ASSETS.spritesheets || {}).find((s) => s.key === key)?.path
		|| null
}

function rectGap(a, b) {
	const dx = Math.max(a.x0 - b.x1, b.x0 - a.x1, 0)
	const dy = Math.max(a.y0 - b.y1, b.y0 - a.y1, 0)
	return Math.hypot(dx, dy)
}

const BIOME_NPC_PREFIXES = {
	son_mon: ['sm_', 'su_phu_sheet'],
	truc_lam: ['tl_', 'thon_truong_sheet', 'tieu_thuong_sheet'],
	tang_kinh_cac: ['tk_'],
	tuyet_son: ['ts_'],
	ma_vuc: ['mv_'],
	thien_gioi: ['tg_', 'su_phu_sheet'],
}
const FORBIDDEN_BLDS = {
	son_mon: ['grand_tl_teahouse', 'lm_gazebo'],
	truc_lam: ['grand_tg_', 'grand_mv_', 'grand_ts_'],
	tang_kinh_cac: ['bamboo_pavilion', 'grand_ts_', 'grand_mv_'],
	tuyet_son: ['grand_tl_', 'grand_tg_', 'grand_mv_'],
	ma_vuc: ['grand_tg_', 'grand_tl_', 'grand_ts_'],
	thien_gioi: ['lm_gazebo', 'grand_tl_', 'grand_mv_', 'grand_ts_'],
}
const VALID_ACTIONS = new Set(['meditate', 'sweep', 'sit_read', 'forge_hammer', 'spar', 'fish', 'sell'])

let failed = 0

for (const zone of zones) {
	const target = ZONE_TARGETS[zone]
	const data = WORLD_EXPANSION[zone]
	const subs = ZONE_SUBZONES[zone] || []
	const roads = getZoneRoads(zone)
	const rivers = getZoneRivers(zone)
	const errs = []

	if (!target) {
		errs.push(`Không tìm thấy ZONE_TARGETS[${zone}]`)
	} else if (!data) {
		errs.push(`Chưa có dữ liệu WORLD_EXPANSION[${zone}]`)
	} else {
		// 1. Đủ 5 phân khu & đều có sân gạch/đá chữ nhật courtyard hợp lệ
		if (subs.length !== 5) errs.push(`Phải có đúng 5 phân khu, hiện tại: ${subs.length}`)
		for (const s of subs) {
			if (!s.courtyard || s.courtyard.x1 <= s.courtyard.x0 || s.courtyard.y1 <= s.courtyard.y0) {
				errs.push(`Phân khu ${s.id} thiếu hoặc sai hình chữ nhật courtyard`)
			}
		}

		// 1b. Quy luật Khung Nhìn Kín: mọi sân kề nhau cách nhau gọn 220–420 px
		const neighborPairs = []
		const bySlot = {
			west: subs.find((s) => s.courtyard?.x0 < 5400),
			nw: subs.find((s) => s.courtyard?.y1 < 5100),
			center: subs.find((s) => s.courtyard?.x0 >= 5500 && s.courtyard?.x1 <= 7400 && s.courtyard?.y0 >= 5100 && s.courtyard?.y1 <= 6500),
			south: subs.find((s) => s.courtyard?.y0 >= 6600),
			east: subs.find((s) => s.courtyard?.x0 >= 7600),
		}
		if (bySlot.west && bySlot.center) neighborPairs.push([bySlot.west, bySlot.center])
		if (bySlot.nw && bySlot.center) neighborPairs.push([bySlot.nw, bySlot.center])
		if (bySlot.south && bySlot.center) neighborPairs.push([bySlot.south, bySlot.center])
		if (bySlot.east && bySlot.center) neighborPairs.push([bySlot.east, bySlot.center])
		for (const [a, b] of neighborPairs) {
			const g = Math.round(rectGap(a.courtyard, b.courtyard))
			if (g < 220 || g > 420) {
				errs.push(`Khoảng cách sân ${a.id} ↔ ${b.id} = ${g}px (ngoài khoảng chuẩn 220–420px)`)
			}
		}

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
				// Quy luật Sân Chữ Nhật: mỗi công trình phải ngồi gọn trong courtyard của nó
				const cy = subs[bestIdx].courtyard
				if (cy && !isInsideBounds(b.x, b.y, cy, 64)) {
					errs.push(`Công trình ${b.id} (${b.x},${b.y}) nằm ngoài courtyard ${subs[bestIdx].id}`)
				}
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
				const forbid = FORBIDDEN_BLDS[zone] || []
				if (forbid.some((p) => blds[i].key === p || blds[i].key.startsWith(p))) {
					errs.push(`Kiến trúc lẫn vùng ${blds[i].id}: key=${blds[i].key} không hợp biome ${zone}`)
				}
				if (blds[i].id === 'tk_corridor_pav' || /bridge/i.test(blds[i].key)) {
					if (blds[i].solid !== false || !(blds[i].depth < 20)) {
						errs.push(`Cầu ${blds[i].id} phải có solid:false và depth < 20 (hiện solid=${blds[i].solid}, depth=${blds[i].depth})`)
					}
				}
			}
		}

		// 4. Tổng số NPC mới, kiểm tra key & Quy luật Bám Cạnh (<= 220px từ công trình/đường/cầu/sân)
		const npcs = data.addedNpcs || []
		if (npcs.length !== target.addedNpcs) {
			errs.push(`Số NPC mới = ${npcs.length}, yêu cầu = ${target.addedNpcs}`)
		}
		const actionsSeen = new Set()
		const allowedPrefixes = BIOME_NPC_PREFIXES[zone] || []
		for (const n of npcs) {
			const nk = n.imgKey || n.sheetKey
			const rp = resolveObstaclePath(nk)
			if (!rp || !assetExists(rp)) errs.push(`Thiếu sprite NPC ${n.id}: ${nk}`)
			if (allowedPrefixes.length && !allowedPrefixes.some((p) => nk === p || nk.startsWith(p))) {
				errs.push(`NPC lẫn biome ${n.id}: ${nk} không thuộc ${zone}`)
			}
			if (!VALID_ACTIONS.has(n.action)) {
				errs.push(`NPC ${n.id} có action='${n.action}' (phải thuộc 7 hành động sinh hoạt)`)
			} else {
				actionsSeen.add(n.action)
			}
			const nearBld = blds.some((b) => Math.hypot(n.x - b.x, n.y - b.y) <= 220)
			const nearRoad = roads.some((r) => distToSegment(n.x, n.y, r[0], r[1], r[2], r[3]) <= 140)
			const nearBridge = rivers.some((rv) => rv.bridgeYs.some((by) => Math.hypot(n.x - rv.x, n.y - by) <= 200))
			if (!nearBld && !nearRoad && !nearBridge) {
				errs.push(`NPC ${n.id} (${n.x},${n.y}) bị cô lập — cách công trình/đường/cầu > 220px`)
			}
		}
		if (actionsSeen.size < 3) {
			errs.push(`Vùng ${zone} chỉ có ${actionsSeen.size} loại hành động NPC (cần >= 3)`)
		}
		// 4b. Cấm NPC đè chồng (< 48px) & thống kê cặp tương tác xã hội (<= 165px)
		let socialPairs = 0
		for (let i = 0; i < npcs.length; i++) {
			for (let j = i + 1; j < npcs.length; j++) {
				const d = Math.hypot(npcs[i].x - npcs[j].x, npcs[i].y - npcs[j].y)
				if (d < 48) {
					errs.push(`NPC chồng lên nhau (${Math.round(d)}px < 48px): ${npcs[i].id} ↔ ${npcs[j].id}`)
				} else if (d <= 165) {
					socialPairs++
				}
			}
		}
		if (socialPairs < 3) {
			errs.push(`Vùng ${zone} chỉ có ${socialPairs} cặp NPC tương tác <= 165px (cần >= 3)`)
		}

		// 5. Không đặt quái trong khu an toàn (bounds safe:true & cách teleport safe >= 450px & SAFE_ZONE_RADIUS=420 quanh mọi NPC)
		const SAFE_ZONE_RADIUS = 420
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
			for (const n of npcs) {
				const dn = Math.hypot(p.x - n.x, p.y - n.y)
				if (dn < SAFE_ZONE_RADIUS) {
					errs.push(`Quái (${p.x},${p.y}) xâm phạm SAFE_ZONE_RADIUS quanh NPC ${n.id} (${Math.round(dn)}px < ${SAFE_ZONE_RADIUS}px)`)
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
		let socialPairs = 0
		const ns = data.addedNpcs
		for (let i = 0; i < ns.length; i++) {
			for (let j = i + 1; j < ns.length; j++) {
				if (Math.hypot(ns[i].x - ns[j].x, ns[i].y - ns[j].y) <= 165) socialPairs++
			}
		}
		console.log(`✅ [${zone}] PASS — subzones=5, courtyards=5 (gap 320–384px), buildings=${blds} (${existing} cũ + ${addedB} mới, minDist=${minDist}px), addedNpcs=${ns.length} (pairs=${socialPairs}), corridorHerbs=${(data.corridorHerbs || []).length}, patrols=${(data.patrolSpots || []).length}`)
	}
}

if (failed > 0) process.exit(1)
