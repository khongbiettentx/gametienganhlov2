// Hệ thống trang trí sân chữ nhật đối xứng, đóng khung viền & vệt dẫn đường vàng mờ (học từ Khế Linh Đạo)
// Không tạo thêm ảnh sprite mới — tái sử dụng 100% tài nguyên hiện có!
import Phaser from 'phaser'
import { ZONE_SUBZONES, getZoneRoads, getZoneRivers } from '../data/subzones.js'
import { WORLD_EXPANSION } from '../data/worldExpansion.js'
import SpatialGuard, { distToSegment } from '../utils/SpatialGuard.js'
import progress from '../progress.js'
import { storyProgress } from '../ui/cutscenes.js'
import { isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js'
import { addContactShadow, addWarmGlow, createAnimatedProp, registerWindFlora } from './MapNavigation.js'

export const ZONE_FRAMING_KIT = {
	son_mon: {
		treeKey: 'sm_flora_peach',
		altTreeKey: 'sm_flora_pine',
		lanternKey: 'sm_flora_lantern',
		glowColor: 0xffc86b,
		fenceHKey: 'sm_flora_fence_h',
		fenceVKey: 'sm_flora_fence_v',
		edgeProps: ['var_stone_bench', 'sm_flora_water_jar', 'var_flower_bed', 'var_drying_rack'],
		medallionOuter: 0x2c6e68,
		medallionInner: 0xd9e8d8,
		medallionGold: 0xc9a24b,
		curbColor: 0x9b8763,
		curbOuterColor: 0x455c2e,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, water: 4, plaza: 5, moss: 6, plazaBorder: 7 },
	},
	truc_lam: {
		treeKey: 'tl_flora_bamboo_tall',
		altTreeKey: 'tl_flora_bamboo_med',
		lanternKey: 'lantern_wood',
		glowColor: 0xffd175,
		fenceHKey: 'tl_str_fence_h',
		fenceVKey: 'tl_str_fence_v',
		edgeProps: ['tl_flora_shoots', 'tl_flora_flowers', 'tl_prop_chum_vai', 'tl_flora_rock_md'],
		medallionOuter: 0x3b7a57,
		medallionInner: 0xe6efe2,
		medallionGold: 0xc9a24b,
		curbColor: 0x7a7b66,
		curbOuterColor: 0x3e592c,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, plaza: 7, plazaBorder: 0, water: 4, bank: 0, mossStone: 5, caveStone: 6 },
	},
	tang_kinh_cac: {
		treeKey: 'tk_dec_bonsai_pine',
		altTreeKey: 'tk_dec_bonsai_plum',
		lanternKey: 'tk_dec_lantern_tall',
		glowColor: 0xffb85c,
		fenceHKey: 'tk_str_rail_h',
		fenceVKey: 'tk_str_rail_v',
		edgeProps: ['tk_dec_book_pile', 'tk_dec_bamboo_pot', 'tk_dec_incense', 'tk_dec_tea_table'],
		medallionOuter: 0x7a2323,
		medallionInner: 0xf4e3b8,
		medallionGold: 0xd4a24c,
		curbColor: 0x6b4423,
		curbOuterColor: 0x3d2514,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, water: 4, indoorWood: 5, plaza: 5, moss: 6, plazaBorder: 7 },
	},
	tuyet_son: {
		treeKey: 'ts_flora_pine_tall',
		altTreeKey: 'ts_flora_pine_med',
		lanternKey: 'snow_lantern',
		glowColor: 0xffa654,
		fenceHKey: 'ts_str_fence_h',
		fenceVKey: 'ts_str_fence_v',
		edgeProps: ['ts_flora_crystals', 'ts_prop_cui_kho', 'ts_flora_snow_sm', 'ts_flora_rock_sm'],
		medallionOuter: 0x3b82a6,
		medallionInner: 0xe0f2fe,
		medallionGold: 0x94a3b8,
		curbColor: 0x8ea4b8,
		curbOuterColor: 0x475569,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, water: 4, plaza: 5, camp: 6, plazaBorder: 7 },
	},
	ma_vuc: {
		treeKey: 'mv_flora_dead_tree_1',
		altTreeKey: 'mv_flora_dead_tree_2',
		lanternKey: 'demon_brazier',
		glowColor: 0xff6b35,
		fenceHKey: 'mv_str_fence_iron',
		fenceVKey: 'mv_str_fence_bone',
		edgeProps: ['mv_flora_lava_crystal', 'mv_flora_bones', 'mv_flora_rock_sm', 'mv_flora_banner'],
		medallionOuter: 0x7f1d1d,
		medallionInner: 0x291a1c,
		medallionGold: 0xd97706,
		curbColor: 0x5c3c3c,
		curbOuterColor: 0x1f1416,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, water: 4, plaza: 5, ash: 6, plazaBorder: 7 },
	},
	thien_gioi: {
		treeKey: 'tg_flora_peach_1',
		altTreeKey: 'tg_flora_peach_2',
		lanternKey: 'palace_lantern',
		glowColor: 0xfef08a,
		fenceHKey: 'tg_str_rail_h',
		fenceVKey: 'tg_str_rail_v',
		edgeProps: ['tg_flora_flowers_1', 'tg_flora_crane_statue', 'tg_flora_flowers_2', 'tg_prop_lu_ngoc'],
		medallionOuter: 0x2e8b8b,
		medallionInner: 0xf8fafc,
		medallionGold: 0xd4a942,
		curbColor: 0xc9a24b,
		curbOuterColor: 0x8a795d,
		tiles: { base: 0, alt: 1, leaf: 2, road: 3, water: 4, plaza: 5, mist: 6, plazaBorder: 7 },
	},
}

// Nguồn sự thật duy nhất: tra tọa độ công trình từ WORLD_EXPANSION
export function getBuildingDef(zoneKey, id) {
	const list = WORLD_EXPANSION[zoneKey]?.buildings || []
	return list.find((b) => b.id === id) || null
}

function drawTaijiMedallion(scene, x, y, kit) {
	const g = scene.add.graphics().setDepth(6)
	const rx = 68
	const ry = 46
	// Bát giác viền vàng
	g.fillStyle(kit.medallionGold, 0.92)
	g.fillEllipse(x, y, rx * 2 + 12, ry * 2 + 8)
	g.fillStyle(kit.medallionOuter, 0.96)
	g.fillEllipse(x, y, rx * 2, ry * 2)
	g.lineStyle(2, kit.medallionGold, 0.95)
	g.strokeEllipse(x, y, rx * 2 - 10, ry * 2 - 8)
	// Vòng Thái Cực nhỏ bên trong
	g.fillStyle(kit.medallionInner, 0.96)
	g.fillEllipse(x, y, rx * 0.92, ry * 0.92)
	g.fillStyle(kit.medallionOuter, 0.95)
	g.slice(x, y, 22, -Math.PI / 2, Math.PI / 2, false)
	g.fillPath()
	g.fillStyle(kit.medallionInner, 0.96)
	g.fillCircle(x, y - 10, 8)
	g.fillStyle(kit.medallionOuter, 0.95)
	g.fillCircle(x, y + 10, 8)
	g.fillStyle(kit.medallionOuter, 0.95)
	g.fillCircle(x, y - 10, 3)
	g.fillStyle(kit.medallionInner, 0.96)
	g.fillCircle(x, y + 10, 3)
	if (scene.cullables) scene.cullables.push(g)
	return g
}

export function decorateCourtyardFramework(scene, zoneKey) {
	const kit = ZONE_FRAMING_KIT[zoneKey] || ZONE_FRAMING_KIT.son_mon
	const subs = ZONE_SUBZONES[zoneKey] || []
	const roads = getZoneRoads(zoneKey)
	const rivers = getZoneRivers(zoneKey)
	const riverX = rivers.map((r) => ({ x: r.x, hw: r.halfW, bridgeYs: r.bridgeYs }))
	const guard = scene.spatialGuard || (scene.spatialGuard = new SpatialGuard())

	// Đặt trước vùng bảo vệ cho toàn bộ công trình để cây/đèn/hàng rào không bao giờ chạm mái/cửa
	const blds = WORLD_EXPANSION[zoneKey]?.buildings || []
	for (const b of blds) {
		guard.reserve(b.x, b.y, Math.max(82, (b.hw || 80) * 0.95), `bld_${b.id}`)
	}

	const isOnAnyRoad = (x, y, pad = 92) => {
		for (let i = 0; i < roads.length; i++) {
			const r = roads[i]
			if (distToSegment(x, y, r[0], r[1], r[2], r[3]) < pad) return true
		}
		return false
	}
	const isInAnyRiver = (x, y, pad = 42) => {
		for (const rv of riverX) {
			if (Math.abs(x - rv.x) < rv.hw + pad) return true
		}
		return false
	}

	const hasTex = (k) => Boolean(k && scene.textures.exists(k))

	// 1. Họa tiết Bát Quái/Thái Cực trung tâm sân đầu tiên đặt ĐÚNG dưới Bệ Truyền Tống (không lệch đôi!)
	if (subs[0]?.teleport) {
		drawTaijiMedallion(scene, subs[0].teleport.x, subs[0].teleport.y, kit)
	}

	// 2. Bố trí ĐỐI XỨNG hai bên cửa chính của mọi công trình chính (symFrame: true)
	for (const b of blds) {
		if (!b.symFrame) continue
		const hw = b.hw || 100
		const treeKey = hasTex(kit.treeKey) ? kit.treeKey : (hasTex(kit.altTreeKey) ? kit.altTreeKey : null)
		const lanKey = hasTex(kit.lanternKey) ? kit.lanternKey : null

		// Cặp cây điểm nhấn đối xứng hai bên mái chính
		if (treeKey) {
			for (const side of [-1, 1]) {
				const tx = b.x + side * (hw + 68)
				const ty = b.y - 12
				if (isOnAnyRoad(tx, ty, 64) || isInAnyRiver(tx, ty, 24)) continue
				if (!guard.canPlace(tx, ty, 38, 12)) continue
				const sh = addContactShadow(scene, tx, ty - 2, 76, 18, ty - 3)
				const spr = scene.add.image(tx, ty, treeKey).setOrigin(0.5, 1).setScale(0.96).setFlipX(side > 0).setDepth(ty)
				if (scene.cullables) scene.cullables.push(sh, spr)
				if (/pine|peach|bamboo|bonsai|tree/i.test(treeKey)) registerWindFlora(scene, spr, { amp: 0.026 })
				guard.reserve(tx, ty, 38, `sym_tree_${b.id}_${side}`)
			}
		}

		// Cặp đèn đá / lồng đèn / lò lửa đối xứng hai bên bậc thềm
		if (lanKey) {
			for (const side of [-1, 1]) {
				const lx = b.x + side * Math.max(82, hw - 8)
				const ly = b.y + 72
				if (isOnAnyRoad(lx, ly, 44) || isInAnyRiver(lx, ly, 20)) continue
				if (!guard.canPlace(lx, ly, 18, 10)) continue
				const sh = addContactShadow(scene, lx, ly - 2, 36, 11, ly - 3)
				const spr = createAnimatedProp(scene, lx, ly, lanKey, { scale: 0.86, depth: ly })
				if (spr && /lantern|den/i.test(lanKey)) registerWindFlora(scene, spr, { mode: 'lantern', amp: 0.036 })
				addWarmGlow(scene, lx, ly - 32, 48, kit.glowColor, 0.22)
				if (scene.cullables) scene.cullables.push(sh)
				guard.reserve(lx, ly, 18, `sym_lan_${b.id}_${side}`)
			}
		}
	}

	// 3. Hàng rào thấp & đạo cụ bám mép sân + hàng cây đóng khung ngay ngoài viền mỗi sân chữ nhật
	const edgeProps = (kit.edgeProps || []).filter(hasTex)
	const frameTrees = [kit.treeKey, kit.altTreeKey].filter(hasTex)
	const fenceH = hasTex(kit.fenceHKey) ? kit.fenceHKey : null
	const fenceV = hasTex(kit.fenceVKey) ? kit.fenceVKey : null

	for (let si = 0; si < subs.length; si++) {
		const c = subs[si].courtyard
		if (!c) continue

		// Hàng rào/lan can mép Bắc & Nam (bỏ qua đoạn đường trục chạy qua; riêng Trúc Lâm bỏ tường rào thẳng cứng; mở lối xuống Bến Nguyệt ở Hồ Nguyệt)
		if (fenceH && zoneKey !== 'truc_lam') {
			for (const edgeY of [c.y0 + 6, c.y1 - 2]) {
				for (let x = c.x0 + 96; x <= c.x1 - 96; x += 156) {
					if (zoneKey === 'tang_kinh_cac' && si === 0 && edgeY > 6200 && Math.abs(x - 4704) < 260) continue
					if (isOnAnyRoad(x, edgeY, 102) || !guard.canPlace(x, edgeY, 26, 8)) continue
					const f = scene.add.image(x, edgeY, fenceH).setOrigin(0.5, 1).setScale(0.95).setDepth(edgeY - 1)
					if (scene.cullables) scene.cullables.push(f)
					guard.reserve(x, edgeY, 22, 'fence_h')
				}
			}
		} else if (fenceH && zoneKey === 'truc_lam') {
			// Chỉ đặt vài đoạn rào tre ngắn điểm xuyết gần 4 góc (chừa thoáng toàn bộ lối đi tự nhiên)
			for (const [fx, fy] of [
				[c.x0 + 130, c.y0 + 8], [c.x1 - 130, c.y0 + 8],
				[c.x0 + 130, c.y1 - 2], [c.x1 - 130, c.y1 - 2],
			]) {
				if (isOnAnyRoad(fx, fy, 118) || !guard.canPlace(fx, fy, 28, 8)) continue
				const f = scene.add.image(fx, fy, fenceH).setOrigin(0.5, 1).setScale(0.9).setDepth(fy - 1)
				if (scene.cullables) scene.cullables.push(f)
				guard.reserve(fx, fy, 24, 'fence_h_tl')
			}
		}
		if (fenceV && zoneKey !== 'truc_lam') {
			for (const edgeX of [c.x0 + 12, c.x1 - 12]) {
				for (let y = c.y0 + 96; y <= c.y1 - 96; y += 168) {
					if (isOnAnyRoad(edgeX, y, 102) || !guard.canPlace(edgeX, y, 22, 8)) continue
					const f = scene.add.image(edgeX, y, fenceV).setOrigin(0.5, 1).setScale(0.92).setDepth(y - 1)
					if (scene.cullables) scene.cullables.push(f)
					guard.reserve(edgeX, y, 18, 'fence_v')
				}
			}
		}

		// Đạo cụ nhỏ bám 4 góc trong sân (chừa giữa sân rộng thoáng 100%!)
		if (edgeProps.length) {
			const corners = [
				{ x: c.x0 + 58, y: c.y0 + 66 },
				{ x: c.x1 - 58, y: c.y0 + 66 },
				{ x: c.x0 + 58, y: c.y1 - 44 },
				{ x: c.x1 - 58, y: c.y1 - 44 },
			]
			corners.forEach((pt, idx) => {
				if (isOnAnyRoad(pt.x, pt.y, 88) || !guard.canPlace(pt.x, pt.y, 26, 12)) return
				const pk = edgeProps[(si + idx) % edgeProps.length]
				const sh = addContactShadow(scene, pt.x, pt.y - 2, 48, 13, pt.y - 3)
				const sp = scene.add.image(pt.x, pt.y, pk).setOrigin(0.5, 1).setScale(0.9).setDepth(pt.y)
				if (scene.cullables) scene.cullables.push(sh, sp)
				guard.reserve(pt.x, pt.y, 26, 'edge_prop')
			})
		}

		// Dải cây đóng khung bên ngoài 4 viền sân (riêng Trúc Lâm phối cụm bất đối xứng kèm dương xỉ & thảm lá rụng)
		if (frameTrees.length && zoneKey === 'truc_lam') {
			const hasClump = scene.textures.exists('tl_clump_fern_flowers')
			const hasLeaf = scene.textures.exists('tl_leaf_carpet')
			const jit = (a, b) => (((Math.sin(a * 0.017 + b * 0.023 + si) * 43758.5453) % 1) + 1) % 1
			const placeClump = (cx, cy, idxSeed) => {
				const ox = (jit(cx, idxSeed) - 0.5) * 68
				const oy = (jit(cy, idxSeed + 19) - 0.5) * 48
				const tx = cx + ox
				const ty = cy + oy
				if (isOnAnyRoad(tx, ty, 118) || isInAnyRiver(tx, ty, 62) || !guard.canPlace(tx, ty, 44, 18)) return
				const tk = frameTrees[Math.floor(jit(tx, ty) * frameTrees.length)]
				const sc = 0.82 + jit(ty, tx) * 0.30
				const sh = addContactShadow(scene, tx, ty - 2, 72 * sc, 17 * sc, ty - 3)
				const sp = scene.add.image(tx, ty, tk).setOrigin(0.5, 1).setScale(sc).setFlipX(jit(tx, 7) > 0.5).setDepth(ty)
				if (scene.cullables) scene.cullables.push(sh, sp)
				registerWindFlora(scene, sp, { amp: 0.028 })
				if (hasClump && jit(tx, ty + 3) > 0.25) {
					const cs = scene.add.image(tx + (jit(ty, 5) - 0.5) * 52, ty + 10 + jit(tx, 11) * 14, 'tl_clump_fern_flowers')
						.setOrigin(0.5, 0.9).setScale(0.72 + jit(tx, 13) * 0.26).setFlipX(jit(ty, 17) > 0.5).setDepth(ty + 6)
					if (scene.cullables) scene.cullables.push(cs)
				}
				if (hasLeaf && jit(tx + 9, ty) > 0.45) {
					const lf = scene.add.image(tx + (jit(tx, 23) - 0.5) * 58, ty + 16, 'tl_leaf_carpet')
						.setOrigin(0.5, 0.5).setScale(0.78 + jit(ty, 29) * 0.32).setAlpha(0.76).setDepth(2.9)
					if (scene.cullables) scene.cullables.push(lf)
				}
				guard.reserve(tx, ty, 44, 'tl_clump_frame')
			}
			for (let x = c.x0 + 48; x <= c.x1 - 48; x += 268) {
				placeClump(x, c.y0 - 46, x * 0.1)
				placeClump(x + 28, c.y1 + 92, x * 0.1 + 7)
			}
			for (let y = c.y0 + 72; y <= c.y1 - 48; y += 276) {
				placeClump(c.x0 - 68, y, y * 0.1 + 3)
				placeClump(c.x1 + 68, y + 18, y * 0.1 + 11)
			}
		} else if (frameTrees.length) {
			const stepX = 240
			for (let x = c.x0 + 48; x <= c.x1 - 48; x += stepX) {
				for (const fy of [c.y0 - 44, c.y1 + 88]) {
					if (isOnAnyRoad(x, fy, 108) || isInAnyRiver(x, fy, 52) || !guard.canPlace(x, fy, 42, 18)) continue
					const tk = frameTrees[(Math.round(x / stepX) + si) % frameTrees.length]
					const sh = addContactShadow(scene, x, fy - 2, 74, 18, fy - 3)
					const sp = scene.add.image(x, fy, tk).setOrigin(0.5, 1).setScale(0.94).setFlipX((x % 480) === 0).setDepth(fy)
					if (scene.cullables) scene.cullables.push(sh, sp)
					if (/pine|peach|bamboo|bonsai|tree/i.test(tk)) registerWindFlora(scene, sp, { amp: 0.026 })
					guard.reserve(x, fy, 42, 'frame_tree')
				}
			}
			const stepY = 240
			for (let y = c.y0 + 72; y <= c.y1 - 48; y += stepY) {
				for (const fx of [c.x0 - 64, c.x1 + 64]) {
					if (isOnAnyRoad(fx, y, 108) || isInAnyRiver(fx, y, 52) || !guard.canPlace(fx, y, 42, 18)) continue
					const tk = frameTrees[(Math.round(y / stepY) + si + 1) % frameTrees.length]
					const sh = addContactShadow(scene, fx, y - 2, 74, 18, y - 3)
					const sp = scene.add.image(fx, y, tk).setOrigin(0.5, 1).setScale(0.94).setFlipX(fx > c.x1).setDepth(y)
					if (scene.cullables) scene.cullables.push(sh, sp)
					if (/pine|peach|bamboo|bonsai|tree/i.test(tk)) registerWindFlora(scene, sp, { amp: 0.026 })
					guard.reserve(fx, y, 42, 'frame_tree')
				}
			}
		}
	}

	// 4. Biến khoảng đất trống thừa thành 3 tiểu khu CÓ CÔNG NĂNG thật (Dược Viên, Bãi Tu Luyện, Rương Báu & Bia Cổ)
	spawnRegionalMicroZones(scene, zoneKey, guard)

	// 5. Lấp đầy các khoảng trống thành Cụm Làng / Phố Nhỏ có sức sống (nhà mới + NPC quây quần + thoại tiếng Anh)
	spawnVillageClusters(scene, zoneKey, guard)

	// 6. Lớp tiền cảnh có chiều sâu (tán đào/trúc/thông/mây sáng ở depth > player.depth, tự mờ khi lại gần!)
	attachForegroundFraming(scene, zoneKey, guard)
}

function addMicroSign(scene, x, y, label) {
	const tag = scene.add
		.text(x, y, label, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#fef3c7',
			backgroundColor: 'rgba(27, 30, 43, 0.90)',
			padding: { x: 8, y: 3 },
		})
		.setOrigin(0.5, 1)
		.setDepth(Math.max(12, y))
	if (scene.cullables) scene.cullables.push(tag)
	return tag
}

export function spawnRegionalMicroZones(scene, zoneKey, guard) {
	const kit = ZONE_FRAMING_KIT[zoneKey] || ZONE_FRAMING_KIT.son_mon
	const hasTex = (k) => Boolean(k && scene.textures.exists(k))
	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg)
		else if (scene.showBanner) scene.showBanner(msg)
		else if (scene.showToastBanner) scene.showToastBanner(msg)
	}

	// A. 🌿 Dược Viên (cụm 4 Linh Thảo hái được dọc bờ Tây → Bắc)
	const gx = zoneKey === 'truc_lam' ? 4160 : 4192
	const gy = zoneKey === 'truc_lam' ? 4700 : 4820
	if (!guard || guard.canPlace(gx, gy, 110, 10)) {
		const gBg = scene.add.graphics().setDepth(4)
		gBg.fillStyle(kit.curbOuterColor, 0.85)
		gBg.fillRoundedRect(gx - 122, gy - 72, 244, 144, 12)
		gBg.fillStyle(kit.medallionOuter, 0.34)
		gBg.fillRoundedRect(gx - 114, gy - 64, 228, 128, 10)
		gBg.lineStyle(2, kit.medallionGold, 0.72)
		gBg.strokeRoundedRect(gx - 114, gy - 64, 228, 128, 10)
		if (scene.cullables) scene.cullables.push(gBg)
		addMicroSign(scene, gx, gy - 78, '🌿 Dược Viên')
		if (hasTex('spirit_herb')) {
			[[-62, -20], [62, -20], [-62, 34], [62, 34]].forEach(([ox, oy], idx) => {
				const hx = gx + ox
				const hy = gy + oy
				const spr = scene.add.image(hx, hy, 'spirit_herb').setOrigin(0.5, 1).setScale(1.04).setDepth(hy).setInteractive({ useHandCursor: true })
				registerWindFlora(scene, spr, { mode: 'bob', baseY: hy, amp: 3.5, freq: 2.0 + idx * 0.2 })
				if (scene.cullables) scene.cullables.push(spr)
				let picked = false
				const pick = () => {
					if (picked || isAnyDomModalOpen() || wasModalClosedRecently()) return
					picked = true
					spr.destroy()
					progress.reward(12, 12)
					scene.zoneHud?.refresh?.()
					notify('🌿 Thu hoạch Dược Viên! +12 KN · +12 💎')
				}
				spr.on('pointerdown', pick)
				scene.interactables?.push?.({ id: `mz_herb_${zoneKey}_${idx}`, x: hx, y: hy, radius: 74, label: '[E] Hái Linh Thảo', prompt: '[E] hoặc Click: Thu hoạch Linh Thảo Dược Viên', callback: pick, onTrigger: pick, target: spr })
			})
		}
		guard?.reserve?.(gx, gy, 128, 'mz_herb_garden')
	}

	// B. 🧘 Bãi Tu Luyện (vòng tĩnh tọa linh khí bên bờ Đông Nam)
	const mx = 8040
	const my = 7200
	if (!guard || guard.canPlace(mx, my, 96, 10)) {
		const mBg = scene.add.graphics().setDepth(5)
		mBg.fillStyle(kit.medallionGold, 0.85)
		mBg.fillEllipse(mx, my, 152, 92)
		mBg.fillStyle(kit.medallionOuter, 0.92)
		mBg.fillEllipse(mx, my, 136, 78)
		mBg.lineStyle(2, kit.medallionInner, 0.72)
		mBg.strokeEllipse(mx, my, 96, 54)
		if (scene.cullables) scene.cullables.push(mBg)
		addMicroSign(scene, mx, my - 58, '🧘 Bãi Tu Luyện')
		if (hasTex(kit.lanternKey)) {
			for (const side of [-1, 1]) {
				const lx = mx + side * 88
				const ly = my - 12
				const lSpr = createAnimatedProp(scene, lx, ly, kit.lanternKey, { scale: 0.78, depth: ly })
				if (lSpr && /lantern|den/i.test(kit.lanternKey)) registerWindFlora(scene, lSpr, { mode: 'lantern', amp: 0.035 })
				addWarmGlow(scene, lx, ly - 26, 44, kit.glowColor, 0.2)
			}
		}
		let lastMed = 0
		const meditate = () => {
			if (isAnyDomModalOpen() || wasModalClosedRecently()) return
			const now = Date.now()
			if (now - lastMed < 15000) {
				notify('🧘 Tâm thần đang thư thái — chờ chút nữa để tĩnh tọa tiếp nhé!')
				return
			}
			lastMed = now
			progress.reward(15, 8)
			scene.zoneHud?.refresh?.()
			notify('🧘 Tĩnh tọa tại Bãi Tu Luyện! +15 KN · +8 💎')
		}
		const padZone = scene.add.ellipse(mx, my, 120, 68, 0x7dd3fc, 0.06).setDepth(6).setInteractive({ useHandCursor: true })
		padZone.on('pointerdown', meditate)
		scene.interactables?.push?.({ id: `mz_med_${zoneKey}`, x: mx, y: my, radius: 98, label: '[E] Tĩnh tọa Tu Luyện', prompt: '[E] hoặc Click: Tĩnh tọa tại Bãi Tu Luyện (+15 KN)', callback: meditate, onTrigger: meditate, target: padZone })
		guard?.reserve?.(mx, my, 108, 'mz_meditate')
	}

	// C. 📦 Rương Báu & Bia Cổ (bờ Đông Bắc sau cầu Bắc)
	const cx = 8040
	const cy = 4544
	const chestId = `mz_secret_${zoneKey}`
	if (!guard || guard.canPlace(cx, cy, 88, 10)) {
		const cBg = scene.add.graphics().setDepth(4)
		cBg.fillStyle(kit.curbColor, 0.88)
		cBg.fillRoundedRect(cx - 92, cy - 52, 184, 104, 10)
		cBg.fillStyle(kit.medallionInner, 0.22)
		cBg.fillRoundedRect(cx - 84, cy - 44, 168, 88, 8)
		if (scene.cullables) scene.cullables.push(cBg)
		addMicroSign(scene, cx, cy - 62, '📦 Báu Vật Cổ Ngữ')
		if (!storyProgress.isChestOpened(chestId)) {
			const cKey = zoneKey === 'tuyet_son' ? 'ts_prop_ruong_bang' : zoneKey === 'ma_vuc' ? 'mv_prop_ruong_ma' : zoneKey === 'thien_gioi' ? 'tg_prop_ruong_tien' : zoneKey === 'tang_kinh_cac' ? 'tk_prop_ruong_vang' : 'tl_prop_ruong_dong'
			const spr = hasTex(cKey)
				? createAnimatedProp(scene, cx - 28, cy + 12, cKey, { scale: 1.0, depth: cy + 12 })
				: scene.add.text(cx - 28, cy + 12, '📦', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(cy + 12)
			spr?.setInteractive?.({ useHandCursor: true })
			let opened = false
			const open = () => {
				if (opened || isAnyDomModalOpen() || wasModalClosedRecently()) return
				opened = true
				storyProgress.markChestOpened(chestId)
				spr?.destroy?.()
				progress.reward(55, 95)
				scene.zoneHud?.refresh?.()
				notify('📦 Mở Rương Báu Cổ Ngữ! +95 💎 · +55 KN')
			}
			spr?.on?.('pointerdown', open)
			scene.interactables?.push?.({ id: chestId, x: cx - 28, y: cy + 12, radius: 82, label: '[E] Mở Rương Báu', prompt: '[E] hoặc Click: Mở Rương Báu Cổ Ngữ', callback: open, onTrigger: open, target: spr })
		}
		if (hasTex('lm_stele_lore')) {
			const st = scene.add.image(cx + 42, cy + 10, 'lm_stele_lore').setOrigin(0.5, 1).setScale(0.76).setDepth(cy + 10).setInteractive({ useHandCursor: true })
			st.on('pointerdown', () => notify('📜 Bia Cổ: “Mỗi khu đất trống đều ẩn chứa cơ duyên cho kẻ biết khám phá!”'))
			if (scene.cullables) scene.cullables.push(st)
		}
		guard?.reserve?.(cx, cy, 96, 'mz_treasure')
	}
}

const VILLAGE_CLUSTER_SPECS = {
	son_mon: {
		structures: [
			{ x: 4720, y: 4224, key: 'vil_sm_teahouse', scale: 1.0, hw: 84, hh: 34, label: 'Trà Quán Phố Bắc', dialog: 'Ngồi nhâm nhi trà sen và ôn 3 từ vựng mới mỗi sáng.' },
			{ x: 5040, y: 4224, key: 'sm_bld_hoc_vien', scale: 0.78, hw: 86, hh: 32, label: 'Tiệm Thuốc Phố Bắc', dialog: 'Bán thảo dược và đan dược hồi sức cho đệ tử mới nhập môn.' },
			{ x: 4720, y: 4620, key: 'lang_truc_sap_cho', scale: 1.72, hw: 72, hh: 22, label: 'Sạp Đèn Lồng', dialog: 'Đèn lồng giấy vẽ chữ Cổ Ngữ treo rực rỡ khắp dãy phố.' },
			{ x: 5040, y: 4620, key: 'sm_bld_ren_phuong', scale: 0.76, hw: 84, hh: 32, label: 'Kho Lương Sơn Môn', dialog: 'Chứa lương thực và vật tư cho toàn bộ nội môn.', smoke: { ox: -22, oy: -98 } },
			{ x: 4144, y: 6864, key: 'lang_truc_nha_1', scale: 0.88, hw: 108, hh: 32, label: 'Nhà Đệ Tử Phố Nam', dialog: 'Khu nhà ở ấm cúng nối liền Cổng Trúc Lâm.', smoke: { ox: 28, oy: -102 } },
			{ x: 4320, y: 7216, key: 'lang_truc_sap_cho', scale: 1.72, hw: 72, hh: 22, label: 'Quầy Hàng Rong Nam', dialog: 'Bánh bao nóng và cuộn ghi chú từ vựng tiện mang theo!' },
			// Cụm Đông Bắc & Đông Nam Sơn Môn (lấp kín rìa Đông!)
			{ x: 8620, y: 4272, key: 'vil_sm_inn', scale: 0.98, hw: 94, hh: 36, label: 'Khách Trọ Đông Bắc', dialog: 'Khách trọ 2 tầng ngói ngọc đón lữ khách nghỉ chân ngắm thác.' },
			{ x: 8880, y: 4612, key: 'lang_truc_sap_cho', scale: 1.7, hw: 70, hh: 22, label: 'Sạp Trà Đông Bắc', dialog: 'Trà nóng & bánh ngọt tiếp sức trước khi vào Bí Cảnh!' },
			{ x: 8620, y: 6864, key: 'vil_sm_inn', scale: 0.94, flip: true, hw: 92, hh: 36, label: 'Quán Nghỉ Đông Nam', dialog: 'Quán nghỉ ấm cúng cạnh Bãi Tu Luyện phía Nam.' },
			{ x: 8880, y: 7200, key: 'vil_sm_teahouse', scale: 0.92, hw: 80, hh: 32, label: 'Trà Hiên Đông Nam', dialog: 'Ngồi thưởng trà nghe tiếng thác đổ vang vọng.' },
		],
		npcs: [
			{ x: 4676, y: 4312, key: 'sm_disc_read', name: 'Cô bán trà', chat: ['Uống tea ấm rồi học tiếp!', 'Thơm quá đi! ♪'], dialog: 'Trà quán Phố Bắc lúc nào cũng đông vui!' },
			{ x: 4764, y: 4312, key: 'sm_disc_sweep', name: 'Người bán hàng rong', flip: true, dialog: 'Hàng rong đủ món từ bánh ngọt tới đá mài kiếm!' },
			{ x: 4996, y: 4692, key: 'sm_disc_forge1', name: 'Thợ xây Sơn Môn', chat: ['Xây thêm town mới rộng quá!', 'Đẹp như tranh! !'], dialog: 'Bọn ta vừa dựng xong Phố Bắc và Phố Nam khang trang!' },
			{ x: 5084, y: 4692, key: 'sm_disc_meditate1', name: 'Trẻ nhỏ Sơn Môn', flip: true, dialog: 'Con thích ngắm đèn lồng treo dọc phố lắm!' },
			{ x: 4100, y: 6956, key: 'sm_disc_read', name: 'Đệ tử Phố Nam 1', chat: ['Đi street này xuống Trúc Lâm!', 'Rất tiện luôn! ♪'], dialog: 'Phố Nam sáng đèn suốt đêm để đón khách qua lại.' },
			{ x: 4188, y: 6956, key: 'sm_disc_sword2', name: 'Đệ tử Phố Nam 2', flip: true, dialog: 'Từ đây rẽ phải là tới ngay Cổng Trúc Lâm.' },
			{ x: 8576, y: 4364, key: 'vil_npc_peddler_s', name: 'Người bán rong Đông', chat: ['Ghé inn nghỉ chân nào!', 'Đủ mọi món ngon! ♪'], dialog: 'Khách trọ Đông Bắc lúc nào cũng sáng đèn đón đạo hữu!' },
			{ x: 8668, y: 4364, key: 'vil_npc_scholar_s', name: 'Học sĩ du phương', flip: true, dialog: 'Ta đang chép lại những Cổ Ngữ mới học trên đường ngao du.' },
			{ x: 8576, y: 6956, key: 'vil_npc_soup_vendor_s', name: 'Cô bán canh Đông Nam', chat: ['Hot soup ấm bụng lắm!', 'Uống khỏe ngay! !'], dialog: 'Ăn bát canh nóng rồi ghé Bãi Tu Luyện tĩnh tọa nhé.' },
			{ x: 8668, y: 6956, key: 'vil_npc_peach_maiden_s', name: 'Tiên cô hái đào', flip: true, dialog: 'Gió từ phía thác thổi qua dễ chịu quá!' },
		],
		innerProps: [
			{ x: 4380, y: 5600, key: 'var_flower_bed', scale: 0.9 },
			{ x: 5028, y: 5600, key: 'var_flower_bed', scale: 0.9 },
		],
	},
	truc_lam: {
		structures: [
			{ x: 4688, y: 4224, key: 'vil_tl_stilt_house', scale: 0.98, hw: 86, hh: 34, label: 'Nhà Sàn Tre Bắc', dialog: 'Nhà sàn dựng cao trên cọc tre đón gió rừng mát rượi.' },
			{ x: 5024, y: 4224, key: 'tl_prop_xuong_giay', scale: 0.92, hw: 94, hh: 28, label: 'Lò Đan Lát Tre', dialog: 'Đan rổ rá, nón lá và giỏ đựng Linh Thảo cho cả làng.', smoke: { ox: 0, oy: -82 } },
			{ x: 4464, y: 6880, key: 'grand_tl_teahouse', scale: 0.9, hw: 90, hh: 34, label: 'Quán Chè Làng Trúc', dialog: 'Chè xanh nấu nước suối ngọt thanh giải mệt sau khi săn quái.' },
			{ x: 4928, y: 6880, key: 'tl_prop_choi_cau', scale: 1.05, hw: 60, hh: 22, label: 'Chòi Phơi Giấy', dialog: 'Phơi giấy dó làm từ vỏ tre non để chép kinh Cổ Ngữ.' },
			// Cụm Đông Bắc & Đông Nam Trúc Lâm
			{ x: 8620, y: 4272, key: 'vil_tl_watermill', scale: 0.98, hw: 90, hh: 34, label: 'Cối Xay Nước Tre', dialog: 'Bánh xe nước quay đều giã bột tre làm giấy dó.' },
			{ x: 8880, y: 4612, key: 'vil_tl_stilt_house', scale: 0.88, hw: 76, hh: 30, label: 'Nhà Canh Bờ Đông', dialog: 'Canh giữ tuyến rừng Đông Bắc dẫn vào Bí Cảnh Thanh Trúc.' },
			{ x: 8620, y: 6864, key: 'vil_tl_watermill', scale: 0.94, flip: true, hw: 88, hh: 34, label: 'Xưởng Tre Đông Nam', dialog: 'Nơi đan rổ tre và trữ gỗ tùng của Làng Trúc.' },
			{ x: 8880, y: 7200, key: 'lang_truc_sap_cho', scale: 1.7, hw: 70, hh: 22, label: 'Sạp Măng Đông Nam', dialog: 'Măng non tươi hái mỗi sáng thơm giòn ngọt lịm!' },
		],
		npcs: [
			{ x: 4644, y: 4312, key: 'tl_npc_bena_s', name: 'Cô dệt chiếu', chat: ['Dệt mat bằng tre non nè!', 'Khéo tay quá! ♪'], dialog: 'Chiếu tre Làng Trúc nằm cực kỳ mát lưng.' },
			{ x: 4732, y: 4312, key: 'tl_npc_linhgac_s', name: 'Tiều phu rừng tre', flip: true, dialog: 'Chặt tre già chừa măng non, rừng mới xanh mãi!' },
			{ x: 4420, y: 6968, key: 'tl_npc_thogiay_s', name: 'Bà bán chè', chat: ['Mời chén green tea nhé!', 'Mát lòng lắm! !'], dialog: 'Ghé quán chè nghỉ chân trước khi sang Đầm Sương nhé.' },
			{ x: 4508, y: 6968, key: 'tl_npc_beti_s', name: 'Trẻ phơi giấy', flip: true, dialog: 'Giấy khô rồi, chuẩn bị đóng thành sách mới thôi!' },
			{ x: 8576, y: 4364, key: 'vil_npc_peddler_s', name: 'Thương nhân tre', chat: ['Mua bamboo shoots nào!', 'Tươi ngon lắm! ♪'], dialog: 'Cối xay nước này chạy êm cả ngày lẫn đêm.' },
			{ x: 8668, y: 4364, key: 'vil_npc_scholar_s', name: 'Khách tìm giấy dó', flip: true, dialog: 'Giấy dó Trúc Lâm viết chữ Cổ Ngữ bền trăm năm.' },
			{ x: 8576, y: 6956, key: 'tl_npc_lukhach_s', name: 'Lữ khách Đông Nam', chat: ['Forest đẹp thanh bình quá!', 'Mát rượi luôn! !'], dialog: 'Đi thêm chút về phía Bắc là tới Miếu Cổ Trúc Yêu Vương.' },
			{ x: 8668, y: 6956, key: 'vil_npc_soup_vendor_s', name: 'Người bán súp măng', flip: true, dialog: 'Canh măng rừng nóng hổi giúp hồi lực thật nhanh!' },
		],
		innerProps: [
			{ x: 4220, y: 5180, key: 'tl_prop_chum_vai', scale: 0.95 },
			{ x: 4800, y: 5180, key: 'tl_prop_chum_vai', scale: 0.95 },
		],
	},
	tang_kinh_cac: {
		structures: [
			{ x: 4688, y: 4224, key: 'bookshelf_ancient', scale: 1.08, hw: 56, hh: 22, label: 'Sạp Sách Cổ Bắc', dialog: 'Bày bán bản chép tay và từ điển Cổ Ngữ bỏ túi.' },
			{ x: 5024, y: 4224, key: 'grand_tk_water_pavilion', scale: 0.88, hw: 88, hh: 34, label: 'Đình Uống Trà Đọc Sách', dialog: 'Không gian yên tĩnh nhâm nhi trà nóng bên trang sách.' },
			{ x: 4464, y: 6880, key: 'vil_tk_reading_pav', scale: 0.96, hw: 88, hh: 34, label: 'Hành Lang Đọc Kinh', dialog: 'Hành lang mái gỗ ấm ánh đèn giúp đọc rõ từng dòng chữ.' },
			{ x: 4928, y: 6880, key: 'tk_str_desk', scale: 1.25, hw: 56, hh: 22, label: 'Bàn Mài Mực Nam', dialog: 'Mài mực thông tuyết thơm dịu lan tỏa khắp gian Nam.' },
			// Cụm Đông Bắc & Đông Nam Tàng Kinh Các
			{ x: 8620, y: 4272, key: 'vil_tk_scroll_shop', scale: 0.98, hw: 90, hh: 34, label: 'Tiệm Đóng Cuộn Kinh', dialog: 'Khâu gáy và đóng cuộn lại những bộ cổ thư quý giá.' },
			{ x: 8880, y: 4612, key: 'vil_tk_reading_pav', scale: 0.88, hw: 80, hh: 32, label: 'Thư Hiên Đông Bắc', dialog: 'Nơi đọc nhanh từ vựng trước khi tiến vào Mật Thất.' },
			{ x: 8620, y: 6864, key: 'vil_tk_scroll_shop', scale: 0.94, flip: true, hw: 88, hh: 34, label: 'Kho Cổ Bản Đông Nam', dialog: 'Bảo quản bản thảo cổ bằng gỗ trầm thơm.' },
			{ x: 8880, y: 7200, key: 'vil_tk_reading_pav', scale: 0.88, hw: 80, hh: 32, label: 'Gian Đọc Đông Nam', dialog: 'Yên tĩnh tuyệt đối cho người luyện kỹ năng Reading.' },
		],
		npcs: [
			{ x: 4644, y: 4304, key: 'tk_npc_hocgia_s', name: 'Thư sinh Bắc', chat: ['Đọc chapter mới chưa?', 'Hay lắm luôn! ♪'], dialog: 'Sạp sách cổ ở đây có nhiều bản hiếm lắm!' },
			{ x: 4732, y: 4304, key: 'tk_npc_baquet_s', name: 'Lão giữ đèn', flip: true, dialog: 'Ta châm dầu đèn mỗi tối để thư sinh đọc không mỏi mắt.' },
			{ x: 4420, y: 6968, key: 'tk_npc_laochep_s', name: 'Thư sinh Nam', chat: ['Luyện writing mỗi ngày!', 'Chữ đẹp hẳn ra! !'], dialog: 'Hành lang đọc kinh này yên tĩnh tuyệt đối.' },
			{ x: 4508, y: 6968, key: 'tk_npc_tieudong_s', name: 'Tiểu đồng mài mực', flip: true, dialog: 'Mực đen nhánh viết lên giấy dó cực kỳ sắc nét!' },
			{ x: 8576, y: 4364, key: 'vil_npc_scholar_s', name: 'Nghiên cứu sinh', chat: ['Đọc ancient scroll nào!', 'Rất sâu sắc! ♪'], dialog: 'Tiệm đóng cuộn kinh này có cả sách ngữ pháp nâng cao.' },
			{ x: 8668, y: 4364, key: 'tk_npc_thuthu_s', name: 'Phụ tá thủ thư', flip: true, dialog: 'Trả sách đúng chỗ giúp giữ vạn quyển kinh không thất lạc!' },
			{ x: 8576, y: 6956, key: 'vil_npc_peddler_s', name: 'Người bán bút lông', chat: ['Mua fine brush đi!', 'Viết êm tay lắm! !'], dialog: 'Bút lông sói và mực thông là đôi bạn thân của thư sinh.' },
			{ x: 8668, y: 6956, key: 'tk_npc_hocgia_s', name: 'Độc giả Đông Nam', flip: true, dialog: 'Đọc xong nhớ nhấn [C] chế Cổ Ngữ Quan nhé.' },
		],
		innerProps: [
			{ x: 6400, y: 4448, key: 'tk_str_desk', scale: 1.2 },
			{ x: 6400, y: 4860, key: 'tk_dec_tea_table', scale: 1.0 },
			{ x: 6160, y: 5824, key: 'bookshelf_ancient', scale: 0.95 },
			{ x: 6832, y: 5824, key: 'bookshelf_ancient', scale: 0.95 },
		],
	},
	tuyet_son: {
		structures: [
			{ x: 4688, y: 4224, key: 'vil_ts_log_cabin', scale: 1.0, hw: 88, hh: 34, label: 'Nhà Gỗ Ống Khói Bắc', dialog: 'Lò sưởi củi thông bập bùng sưởi ấm cả góc bản làng tuyết.', smoke: { ox: 46, oy: -162, color: 0xf1f5f9 } },
			{ x: 5040, y: 4224, key: 'ts_str_tent', scale: 0.98, hw: 82, hh: 34, label: 'Lều Thợ Săn Tuyết', dialog: 'Thợ săn kiểm tra bẫy tuyết và chia sẻ kinh nghiệm tránh bão.' },
			{ x: 4688, y: 4592, key: 'ts_prop_lua_trai', scale: 1.1, hw: 34, hh: 18, label: 'Lửa Trại Chung Bản', dialog: 'Ngọn lửa chung ấm áp giữa đêm đông Tuyết Sơn.', anim: true },
			{ x: 4464, y: 6880, key: 'lang_truc_sap_cho', scale: 1.72, hw: 72, hh: 22, label: 'Quầy Áo Lông Yak', dialog: 'Áo lông dày giữ ấm cơ thể trước cái rét thấu xương.' },
			{ x: 4928, y: 6880, key: 'vil_ts_log_cabin', scale: 0.96, hw: 86, hh: 34, label: 'Quán Canh Nóng Nam', dialog: 'Bát canh gừng nóng hổi giúp hồi phục thể lực tức thì!', smoke: { ox: 44, oy: -156, color: 0xf1f5f9 } },
			// Cụm Đông Bắc & Đông Nam Tuyết Sơn
			{ x: 8620, y: 4272, key: 'vil_ts_hotspring_hut', scale: 0.98, hw: 90, hh: 34, label: 'Nhà Suối Nước Nóng', dialog: 'Hơi nước ấm bốc lên tan biến cái rét vùng băng tuyết!', smoke: { ox: 26, oy: -135, color: 0xf1f5f9 } },
			{ x: 8880, y: 4612, key: 'ts_prop_lua_trai', scale: 1.1, hw: 34, hh: 18, label: 'Lửa Trại Đông Bắc', dialog: 'Sưởi ấm tay trước khi thám hiểm Bí Cảnh Băng Tâm.', anim: true },
			{ x: 8620, y: 6864, key: 'vil_ts_hotspring_hut', scale: 0.94, flip: true, hw: 88, hh: 34, label: 'Trạm Tắm Khoáng Tuyết', dialog: 'Ngâm khoáng nóng hồi phục sức bền sau trận đánh dài!', smoke: { ox: -22, oy: -130, color: 0xf1f5f9 } },
			{ x: 8880, y: 7200, key: 'vil_ts_log_cabin', scale: 0.88, hw: 78, hh: 30, label: 'Nhà Nghỉ Đông Nam', dialog: 'Cửa gỗ dày chắn gió tuyết rất ấm áp.' },
		],
		npcs: [
			{ x: 4644, y: 4312, key: 'ts_npc_tieuphu_s', name: 'Thợ mỏ pha lê', chat: ['Sưởi bên warm fire nào!', 'Ấm quá đi! ♪'], dialog: 'Có nhà gỗ ống khói này, mùa đông chẳng còn lạnh nữa!' },
			{ x: 4732, y: 4312, key: 'ts_npc_thosan_s', name: 'Thợ săn bản tuyết', flip: true, dialog: 'Mọi người quây quần quanh lửa trại chung vui như hội!' },
			{ x: 4420, y: 6968, key: 'ts_npc_ysi_s', name: 'Người bán canh nóng', chat: ['Hot soup đây, mời dùng!', 'Ngon tuyệt vời! !'], dialog: 'Uống bát canh nóng rồi hẵng lên Cầu Treo nhé!' },
			{ x: 4508, y: 6968, key: 'ts_npc_cobeyak_s', name: 'Cô bé chăn yak', flip: true, dialog: 'Đàn yak cũng thích sưởi gần quán canh lắm!' },
			{ x: 8576, y: 4364, key: 'vil_npc_soup_vendor_s', name: 'Chủ quán canh tuyết', chat: ['Warm hot spring!', 'Ấm sực người! ♪'], dialog: 'Vào suối nước nóng thư giãn rồi hẵng đánh Băng Long nhé!' },
			{ x: 8668, y: 4364, key: 'ts_npc_doitruong_s', name: 'Đội phó trại Đông', flip: true, dialog: 'Cẩn thận Người Tuyết mới xuất hiện quanh sườn núi!' },
			{ x: 8576, y: 6956, key: 'vil_npc_peddler_s', name: 'Người bán củi khô', chat: ['Dry wood ấm lắm!', 'Cháy cả đêm! !'], dialog: 'Ta vừa chở củi từ sườn thông sang Trạm Tắm.' },
			{ x: 8668, y: 6956, key: 'ts_npc_ysi_s', name: 'Y sư suối khoáng', flip: true, dialog: 'Nước khoáng ở đây có hơi ấm từ lòng đất.' },
		],
		innerProps: [
			{ x: 4704, y: 5720, key: 'ts_prop_lua_trai', scale: 1.0, anim: true },
			{ x: 4420, y: 5824, key: 'ts_prop_yak', scale: 0.95 },
			{ x: 6496, y: 5620, key: 'ts_prop_cui_kho', scale: 0.95 },
		],
	},
	ma_vuc: {
		structures: [
			{ x: 4688, y: 4224, key: 'vil_mv_forge_stall', scale: 0.98, hw: 88, hh: 34, label: 'Quán Đèn Dầu & Lò Rèn', dialog: 'Lò rèn hắc diện thạch rực lửa dầu giữa vùng tro tàn Ma Vực.', smoke: { ox: 0, oy: -98, color: 0xc2b2b8 } },
			{ x: 5024, y: 4224, key: 'mv_str_forge', scale: 0.98, hw: 74, hh: 32, label: 'Lò Rèn Hắc Thạch', dialog: 'Rèn giáp kháng Hỏa từ hắc diện thạch.' },
			{ x: 4464, y: 6880, key: 'vil_mv_basalt_house', scale: 0.98, hw: 86, hh: 34, label: 'Nhà Đá Nứt Đuốc Sáng', dialog: 'Dân lưu vong dựng lại mái ấm bằng đá bazan bên ngọn đuốc sáng.' },
			{ x: 4928, y: 6880, key: 'mv_str_camp', scale: 0.98, flip: true, hw: 86, hh: 34, label: 'Lều Lính Gác Nam', dialog: 'Canh giữ tuyến đường nối Lò Đảo Nghĩa và Đồng Dung Nham.' },
			// Cụm Đông Bắc & Đông Nam Ma Vực
			{ x: 8620, y: 4272, key: 'vil_mv_forge_stall', scale: 0.94, flip: true, hw: 86, hh: 34, label: 'Trạm Rèn Tiền Tuyến', dialog: 'Sửa kiếm và rèn Huyết Ma Đao ngay trước Điện Ma Long!' },
			{ x: 8880, y: 4612, key: 'demon_brazier', scale: 0.95, hw: 34, hh: 18, label: 'Đài Lửa Đông Bắc', dialog: 'Ánh lửa soi sáng tuyến đường vào Bí Cảnh Luyện Hồn.', anim: true },
			{ x: 8620, y: 6864, key: 'vil_mv_basalt_house', scale: 0.94, flip: true, hw: 86, hh: 34, label: 'Trại Bazan Đông Nam', dialog: 'Nơi nghỉ ngơi kín gió cho thợ mỏ dung nham.' },
			{ x: 8880, y: 7200, key: 'vil_mv_forge_stall', scale: 0.88, hw: 82, hh: 32, label: 'Sạp Đá Lửa Đông Nam', dialog: 'Trao đổi Huyết Ma Hạch & Huyền Thiết quý giá.' },
		],
		npcs: [
			{ x: 4644, y: 4312, key: 'mv_npc_thoren_s', name: 'Phu mỏ hắc thạch', chat: ['Rèn iron blade mới thôi!', 'Lửa mạnh lắm! ⚔'], dialog: 'Hắc thạch luyện cùng lửa ma tạo nên thép cực bền.' },
			{ x: 4732, y: 4312, key: 'mv_npc_laibuon_s', name: 'Kẻ đổi đồ Bắc', flip: true, dialog: 'Ai có mảnh Cổ Ngữ hay khoáng thạch đều đổi được hết!' },
			{ x: 4420, y: 6968, key: 'mv_npc_khai_s', name: 'Lính lưu vong Nam', chat: ['Giữ vững torch sáng nhé!', 'Không lùi bước! !'], dialog: 'Có ánh đuốc thì oán khí không dám lại gần.' },
			{ x: 4508, y: 6968, key: 'mv_npc_thaydong_s', name: 'Thầy thuốc Ma Vực', flip: true, dialog: 'Chuẩn bị sẵn Đan Hồi Xuân trước khi vào Điện Ma Long!' },
			{ x: 8576, y: 4364, key: 'vil_npc_soup_vendor_s', name: 'Bà bán nước mát', chat: ['Stay cool near lava!', 'Uống mát đi! ♪'], dialog: 'Dung nham nóng lắm, uống chút nước giải nhiệt nhé!' },
			{ x: 8668, y: 4364, key: 'mv_npc_thoren_s', name: 'Thợ rèn tiền tuyến', flip: true, dialog: 'Cẩn thận Chó Săn Dung Nham vừa xuất hiện ở vùng Đông!' },
			{ x: 8576, y: 6956, key: 'vil_npc_peddler_s', name: 'Thương nhân tro tàn', chat: ['Sell rare ore!', 'Giá tốt lắm! !'], dialog: 'Ta mua đủ loại khoáng thạch hắc diện.' },
			{ x: 8668, y: 6956, key: 'mv_npc_hontre_s', name: 'Linh hồn gác đá', flip: true, dialog: 'Ánh đuốc bazan giúp giữ tâm sáng giữa Ma Vực.' },
		],
		innerProps: [
			{ x: 4704, y: 5620, key: 'demon_brazier', scale: 0.85, anim: true },
			{ x: 6496, y: 5980, key: 'demon_brazier', scale: 0.85, anim: true },
		],
	},
	thien_gioi: {
		structures: [
			{ x: 4688, y: 4224, key: 'vil_tg_jade_tea', scale: 0.98, hw: 88, hh: 34, label: 'Đình Bạch Ngọc Bắc', dialog: 'Đình trà bạch ngọc viền vàng tinh khôi giữa biển mây Thiên Giới.' },
			{ x: 5024, y: 4224, key: 'grand_tg_water_pavilion', scale: 0.86, hw: 88, hh: 34, label: 'Quầy Tiên Trà Bắc', dialog: 'Thưởng trà tiên hương đào nghìn năm.' },
			{ x: 4464, y: 6880, key: 'vil_tg_crane_pav', scale: 0.98, hw: 88, hh: 34, label: 'Gác Hạc Đưa Thư', dialog: 'Gác hạc mái vàng đưa tin khắp cửu thiên.' },
			{ x: 4928, y: 6880, key: 'lm_pergola_flower', scale: 1.0, hw: 52, hh: 24, label: 'Hiên Treo Lồng Đèn Mây', dialog: 'Hoa đào rủ xuống hiên ngọc rực rỡ sắc xuân.' },
			// Cụm Đông Bắc & Đông Nam Thiên Giới
			{ x: 8620, y: 4272, key: 'vil_tg_crane_pav', scale: 0.94, flip: true, hw: 86, hh: 34, label: 'Đình Hạc Đông Bắc', dialog: 'Cổng dừng chân của sứ giả trời trước Đại Điện Trang Cuối.' },
			{ x: 8880, y: 4612, key: 'vil_tg_jade_tea', scale: 0.88, hw: 82, hh: 32, label: 'Quán Tiên Lộ Đông Bắc', dialog: 'Phục hồi linh lực bằng Cửu Thiên Tiên Lộ.' },
			{ x: 8620, y: 6864, key: 'vil_tg_jade_tea', scale: 0.94, flip: true, hw: 86, hh: 34, label: 'Trà Điện Đông Nam', dialog: 'Thưởng trà mây ngắm ánh kim quang rực rỡ.' },
			{ x: 8880, y: 7200, key: 'vil_tg_crane_pav', scale: 0.88, hw: 82, hh: 32, label: 'Lầu Canh Sao Đông Nam', dialog: 'Ngắm nhìn dải ngân hà lấp lánh dưới chân.' },
		],
		npcs: [
			{ x: 4644, y: 4312, key: 'tg_npc_giuvuon_s', name: 'Tiên nữ hái đào', chat: ['Hoa peach nở đẹp quá!', 'Thơm ngát trời mây! ♪'], dialog: 'Đào tiên chín mọng chỉ dành cho người giữ vững Cổ Ngữ.' },
			{ x: 4732, y: 4312, key: 'tg_npc_hacdong_s', name: 'Tiểu đồng đưa thư', flip: true, dialog: 'Ta đưa tin thắng lợi khắp các tầng mây!' },
			{ x: 4420, y: 6968, key: 'tg_npc_van_s', name: 'Tiên trà sư', chat: ['Mời chén celestial tea!', 'Thanh tịnh quá! ♪'], dialog: 'Uống trà tiên giúp đầu óc sáng suốt trước trận quyết chiến.' },
			{ x: 4508, y: 6968, key: 'tg_npc_suquan_s', name: 'Sử quan Gác Hạc', flip: true, dialog: 'Mọi chiến công của kiếm khách đều ghi vào Sổ Trời.' },
			{ x: 8576, y: 4364, key: 'vil_npc_peach_maiden_s', name: 'Tiên cô Bạch Ngọc', chat: ['Golden peach ngọt lắm!', 'Linh khí tràn đầy! ♪'], dialog: 'Kỳ Lân Mây đã thức giấc gần Đại Điện Trang Cuối.' },
			{ x: 8668, y: 4364, key: 'vil_npc_scholar_s', name: 'Tiên lại chép sử', flip: true, dialog: 'Hãy giữ vững mọi Cổ Ngữ đã học suốt hành trình!' },
			{ x: 8576, y: 6956, key: 'vil_npc_peach_maiden_s', name: 'Sứ giả Đào Tiên', chat: ['Reach for the sky!', 'Chiến thắng đang chờ! !'], dialog: 'Đứng trên Lầu Canh Sao thấy cả lục địa dưới chân.' },
			{ x: 8668, y: 6956, key: 'tg_npc_hacdong_s', name: 'Hạc đồng Đông Nam', flip: true, dialog: 'Cần nghỉ thì ghé Trà Điện bên cạnh nhé!' },
		],
		innerProps: [
			{ x: 4704, y: 5620, key: 'tg_flora_crane_statue', scale: 0.9 },
			{ x: 6496, y: 5824, key: 'tg_prop_lu_ngoc', scale: 0.9 },
		],
	},
}

export function spawnVillageClusters(scene, zoneKey, guard) {
	const spec = VILLAGE_CLUSTER_SPECS[zoneKey]
	if (!spec) return
	const kit = ZONE_FRAMING_KIT[zoneKey] || ZONE_FRAMING_KIT.son_mon
	const hasTex = (k) => Boolean(k && scene.textures.exists(k))
	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg)
		else if (scene.showBanner) scene.showBanner(msg)
		else if (scene.showToastBanner) scene.showToastBanner(msg)
	}

	for (const st of spec.structures || []) {
		if (!hasTex(st.key)) continue
		const sc = st.scale || 1
		const sh = addContactShadow(scene, st.x, st.y - 2, (st.hw || 84) * 2.1, (st.hh || 32) * 1.4, st.y - 4)
		const spr = st.anim
			? createAnimatedProp(scene, st.x, st.y, st.key, { scale: sc, depth: st.y })
			: scene.add.image(st.x, st.y, st.key).setOrigin(0.5, 1).setScale(sc).setFlipX(Boolean(st.flip)).setDepth(st.y)
		if (scene.cullables) scene.cullables.push(sh, spr)
		if (st.smoke && scene.addChimneySmoke) {
			scene.addChimneySmoke(st.x + st.smoke.ox, st.y + st.smoke.oy, st.smoke.color || 0xe2e8f0)
		}
		if (st.anim) addWarmGlow(scene, st.x, st.y - 26, 62, kit.glowColor || 0xf97316, 0.28)
		else if (hasTex(kit.lanternKey)) {
			const lx = st.x + (st.hw || 72) + 12
			const ly = st.y + 12
			if (guard.canPlace(lx, ly, 16, 8)) {
				const ln = createAnimatedProp(scene, lx, ly, kit.lanternKey, { scale: 0.72, depth: ly })
				if (ln && /lantern|den/i.test(kit.lanternKey)) registerWindFlora(scene, ln, { mode: 'lantern', amp: 0.036 })
				addWarmGlow(scene, lx, ly - 24, 46, kit.glowColor || 0xffb85c, 0.22)
				guard.reserve(lx, ly, 16, `vil_lan_${st.label}`)
			}
		}
		const tag = addMicroSign(scene, st.x, st.y - 118 * sc, st.label)
		if (st.hw && st.hh && st.label) {
			scene.addObstacle?.(st.x, st.y, st.hw, st.hh)
			guard.reserve(st.x, st.y, Math.max(st.hw, 48), `vil_${st.label}`)
		}
		if (scene.registerInteractable) {
			scene.registerInteractable(spr, st.x, st.y + 18, 96, st.label, () => notify(`🏘 ${st.label}: ${st.dialog}`), tag)
		}
	}

	for (const ip of spec.innerProps || []) {
		if (!hasTex(ip.key) || !guard.canPlace(ip.x, ip.y, 26, 12)) continue
		const sh = addContactShadow(scene, ip.x, ip.y - 2, 48, 14, ip.y - 3)
		const spr = ip.anim
			? createAnimatedProp(scene, ip.x, ip.y, ip.key, { scale: ip.scale || 1, depth: ip.y })
			: scene.add.image(ip.x, ip.y, ip.key).setOrigin(0.5, 1).setScale(ip.scale || 1).setDepth(ip.y)
		if (ip.anim) addWarmGlow(scene, ip.x, ip.y - 26, 56, kit.glowColor || 0xf97316, 0.25)
		if (scene.cullables) scene.cullables.push(sh, spr)
		guard.reserve(ip.x, ip.y, 26, `inner_${ip.key}`)
	}

	const vNpcs = []
	for (const vn of spec.npcs || []) {
		if (!hasTex(vn.key)) continue
		const sh = addContactShadow(scene, vn.x, vn.y - 2, 42, 12, vn.y - 3)
		const spr = scene.add.sprite(vn.x, vn.y, vn.key, 0).setOrigin(0.5, 1).setScale(1.85).setFlipX(Boolean(vn.flip)).setDepth(vn.y)
		const tag = scene.add
			.text(vn.x, vn.y - 98, vn.name, {
				fontFamily: '"Segoe UI", sans-serif',
				fontSize: '10.5px',
				fontStyle: 'bold',
				color: '#fef3c7',
				backgroundColor: 'rgba(15, 23, 42, 0.84)',
				padding: { x: 5, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(vn.y + 4)
		if (scene.cullables) scene.cullables.push(sh, spr, tag)
		if (scene.registerInteractable) {
			scene.registerInteractable(spr, vn.x, vn.y, 82, vn.name, () => notify(`💬 ${vn.name}: "${vn.dialog}"`), tag)
		}
		vNpcs.push({ ...vn, spr, sh, tag })
	}

	if (vNpcs.length) {
		let chatCd = 5.5
		let bubbleCount = 0
		const onVilTick = (_t, delta) => {
			if (!scene.player) return
			const dt = Math.min(delta || 16, 60) / 1000
			const v = scene.cameras?.main?.worldView
			chatCd -= dt
			if (chatCd <= 0 && bubbleCount === 0) {
				chatCd = 7 + Math.random() * 5
				const speaker = vNpcs.find((n) => n.chat && n.spr.visible && (!v || Phaser.Geom.Rectangle.Contains(v, n.spr.x, n.spr.y)))
				if (speaker?.chat) {
					bubbleCount++
					const b = scene.add
						.text(speaker.spr.x, speaker.spr.y - 114, speaker.chat[0], {
							fontFamily: '"Segoe UI", sans-serif',
							fontSize: '11px',
							fontStyle: 'bold',
							color: '#1b1e2b',
							backgroundColor: 'rgba(254, 249, 195, 0.96)',
							padding: { x: 6, y: 2 },
						})
						.setOrigin(0.5, 1)
						.setDepth(speaker.spr.y + 40)
					scene.time.delayedCall(2200, () => {
						if (b.active) b.destroy()
						bubbleCount = Math.max(0, bubbleCount - 1)
					})
				}
			}
			for (const n of vNpcs) {
				if (!n.spr?.active) continue
				const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, n.spr.x, n.spr.y)
				if (d <= 96) n.spr.setFlipX(scene.player.x < n.spr.x)
				else n.spr.setFlipX(Boolean(n.flip))
			}
		}
		scene.events.on('update', onVilTick)
		scene.events.once('shutdown', () => scene.events.off('update', onVilTick))
	}
}

const FOREGROUND_FRAMING_SPECS = {
	son_mon: { keys: ['sm_flora_peach', 'peach_tree'], scale: 1.08, tint: 0xffd6e5 },
	truc_lam: { keys: ['tl_fg_canopy_a', 'tl_fg_canopy_b', 'tl_flora_bamboo_tall'], scale: 1.24, tint: 0xb7e4c7 },
	tang_kinh_cac: { keys: ['tk_dec_bonsai_plum', 'tk_dec_bonsai_pine'], scale: 1.02, tint: 0xfde68a },
	tuyet_son: { keys: ['ts_flora_pine_tall', 'pine_snow'], scale: 1.1, tint: 0xe0f2fe },
	ma_vuc: { keys: ['mv_flora_dead_tree_1', 'mv_flora_dead_tree_2'], scale: 1.06, tint: 0xfca5a5 },
	thien_gioi: { keys: ['cloud_cluster', 'tg_flora_peach_1'], scale: 1.18, tint: 0xfef9c3 },
}

export function attachForegroundFraming(scene, zoneKey, guard) {
	const spec = FOREGROUND_FRAMING_SPECS[zoneKey] || FOREGROUND_FRAMING_SPECS.son_mon
	const keys = spec.keys.filter((k) => scene.textures.exists(k))
	if (!keys.length) return
	const subs = ZONE_SUBZONES[zoneKey] || []
	const roads = getZoneRoads(zoneKey)
	const rivers = getZoneRivers(zoneKey)
	const isOnAnyRoad = (x, y, pad = 74) => roads.some((r) => distToSegment(x, y, r[0], r[1], r[2], r[3]) <= pad)
	const isInAnyRiver = (x, y, pad = 48) => rivers.some((rv) => Math.abs(x - rv.x) < rv.halfW + pad)

	const fgList = []
	for (let si = 0; si < subs.length; si++) {
		const c = subs[si].courtyard
		if (!c) continue
		// Đặt tán tiền cảnh ở 2 góc dưới mỗi sân để tạo khung nhìn sâu kiểu indie atmospheric
		const spots = zoneKey === 'truc_lam'
			? [
				{ x: c.x0 + 36, y: c.y1 + 68, k: 'tl_fg_canopy_a', fl: false },
				{ x: c.x1 - 36, y: c.y1 + 68, k: 'tl_fg_canopy_b', fl: false },
				{ x: (c.x0 + c.x1) * 0.5 - 248, y: c.y1 + 88, k: 'tl_fg_canopy_a', fl: false },
				{ x: (c.x0 + c.x1) * 0.5 + 248, y: c.y1 + 88, k: 'tl_fg_canopy_b', fl: false },
			]
			: [
				{ x: c.x0 + 48, y: c.y1 + 54 },
				{ x: c.x1 - 48, y: c.y1 + 54 },
				{ x: (c.x0 + c.x1) * 0.5 - 240, y: c.y1 + 66 },
				{ x: (c.x0 + c.x1) * 0.5 + 240, y: c.y1 + 66 },
			]
		spots.forEach((pt, idx) => {
			if (isOnAnyRoad(pt.x, pt.y, 92) || isInAnyRiver(pt.x, pt.y, 56)) return
			if (zoneKey !== 'truc_lam' && guard && !guard.canPlace(pt.x, pt.y, 34, 8)) return
			const key = (pt.k && scene.textures.exists(pt.k)) ? pt.k : keys[(si + idx) % keys.length]
			const spr = scene.add
				.image(pt.x, pt.y, key)
				.setOrigin(0.5, 0.92)
				.setScale(spec.scale)
				.setFlipX(pt.fl ?? idx % 2 === 1)
				.setTint(spec.tint)
				.setAlpha(0.92)
				.setDepth(zoneKey === 'truc_lam' ? 8600 : pt.y + 260)
			if (scene.cullables) scene.cullables.push(spr)
			if (/pine|peach|bamboo|bonsai|tree|canopy/i.test(key)) registerWindFlora(scene, spr, { amp: 0.026 })
			fgList.push(spr)
		})
	}
	if (zoneKey === 'truc_lam') {
		// Thêm tán trúc tiền cảnh ở các điểm nhấn phụ (Bãi Đá Linh, Hang Yêu Thú, Động Phủ Vô Danh)
		const extraFg = [
			[7810, 7440, 'tl_fg_canopy_a'], [8040, 7440, 'tl_fg_canopy_b'],
			[6810, 7450, 'tl_fg_canopy_a'], [7070, 7450, 'tl_fg_canopy_b'],
			[5090, 4910, 'tl_fg_canopy_a'], [5350, 4910, 'tl_fg_canopy_b'],
		]
		for (const [ex, ey, ek] of extraFg) {
			if (!scene.textures.exists(ek)) continue
			const spr = scene.add.image(ex, ey, ek).setOrigin(0.5, 0.92).setScale(1.18).setTint(spec.tint).setAlpha(0.9).setDepth(8600)
			if (scene.cullables) scene.cullables.push(spr)
			registerWindFlora(scene, spr, { amp: 0.026 })
			fgList.push(spr)
		}
	}
	if (!fgList.length) return
	let acc = 0
	const fadeDist = zoneKey === 'truc_lam' ? 155 : 145
	const minAlpha = zoneKey === 'truc_lam' ? 0.24 : 0.30
	const onFgTick = (_t, delta) => {
		if (!scene.player) return
		acc += delta || 16
		if (acc < 80) return
		acc = 0
		const px = scene.player.x
		const py = scene.player.y
		for (let i = 0; i < fgList.length; i++) {
			const spr = fgList[i]
			if (!spr?.active || !spr.visible) continue
			const d = Math.hypot(px - spr.x, py - (spr.y - 44))
			const targetAlpha = d <= fadeDist ? minAlpha : 0.92
			if (Math.abs(spr.alpha - targetAlpha) > 0.02) {
				spr.setAlpha(spr.alpha + (targetAlpha - spr.alpha) * 0.28)
			}
		}
	}
	scene.events.on('update', onFgTick)
	scene.events.once('shutdown', () => scene.events.off('update', onFgTick))
}

// Chỉ dẫn đường đi kiểu vệt sáng vàng mờ (chấm sáng + mũi tên + nhãn khoảng cách nhỏ)
// Tự đổi hướng qua cầu khi ở khác bờ sông; tự tắt khi lại gần <= 120px!
export function attachGroundQuestTrail(scene, zoneKey, getTargetFn) {
	const rivers = getZoneRivers(zoneKey)
	const DOT_COUNT = 9
	const DOT_STEP = 44
	const dots = []
	for (let i = 0; i < DOT_COUNT; i++) {
		const outer = scene.add.circle(0, 0, 5.8 - i * 0.25, 0x5c3b09, 0.72).setDepth(15).setVisible(false)
		const inner = scene.add.circle(0, 0, 3.6 - i * 0.16, 0xfde047, 0.92 - i * 0.06).setDepth(16).setVisible(false)
		dots.push({ outer, inner })
	}
	const arrow = scene.add
		.text(0, 0, '➤', {
			fontSize: '18px',
			fontStyle: 'bold',
			color: '#fef08a',
			stroke: '#5c3b09',
			strokeThickness: 4,
		})
		.setOrigin(0.5)
		.setDepth(17)
		.setVisible(false)

	const labelPill = scene.add
		.text(640, 622, '', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fef3c7',
			backgroundColor: 'rgba(38, 25, 10, 0.90)',
			padding: { x: 11, y: 4 },
		})
		.setOrigin(0.5, 1)
		.setScrollFactor(0)
		.setDepth(9180)
		.setVisible(false)

	const hideAll = () => {
		for (const d of dots) { d.outer.setVisible(false); d.inner.setVisible(false) }
		arrow.setVisible(false)
		labelPill.setVisible(false)
	}

	const pickWaypoint = (px, py, tx, ty) => {
		// Nếu người chơi & mục tiêu khác bờ sông, dẫn tới cây cầu gần nhất trước!
		for (const rv of rivers) {
			const cross = (px < rv.x && tx > rv.x) || (px > rv.x && tx < rv.x)
			if (cross && rv.bridgeYs.length) {
				let bestY = rv.bridgeYs[0]
				let bestD = Infinity
				for (const by of rv.bridgeYs) {
					const d = Math.abs(py - by) + Math.abs(ty - by) * 0.45
					if (d < bestD) { bestD = d; bestY = by }
				}
				if (Math.hypot(px - rv.x, py - bestY) > 130) {
					return { x: rv.x, y: bestY, viaBridge: true }
				}
			}
		}
		return { x: tx, y: ty, viaBridge: false }
	}

	const onTick = (time) => {
		if (!scene.player) return hideAll()
		const target = typeof getTargetFn === 'function' ? getTargetFn() : null
		if (!target || target.x == null || target.y == null) return hideAll()
		const px = scene.player.x
		const py = scene.player.y - 6
		const totalDist = Math.hypot(target.x - px, target.y - py)
		if (totalDist <= 120) return hideAll()

		const wp = pickWaypoint(px, py, target.x, target.y)
		const dx = wp.x - px
		const dy = wp.y - py
		const segDist = Math.hypot(dx, dy)
		if (segDist <= 16) return hideAll()
		const ux = dx / segDist
		const uy = dy / segDist
		const t = (time || 0) * 0.004
		const pulse = ((time || 0) * 0.032) % DOT_STEP

		for (let i = 0; i < DOT_COUNT; i++) {
			const distAlong = 36 + i * DOT_STEP + pulse
			if (distAlong >= Math.min(segDist - 12, totalDist - 12)) {
				dots[i].outer.setVisible(false)
				dots[i].inner.setVisible(false)
				continue
			}
			const bx = px + ux * distAlong
			const by = py + uy * distAlong
			const a = Math.max(0.25, 0.92 - i * 0.08 + Math.sin(t - i * 0.7) * 0.12)
			dots[i].outer.setPosition(bx, by).setAlpha(a * 0.85).setVisible(true)
			dots[i].inner.setPosition(bx, by).setAlpha(a).setVisible(true)
		}

		const arrowDist = Math.min(segDist - 24, 158)
		const ax = px + ux * Math.max(58, arrowDist)
		const ay = py + uy * Math.max(58, arrowDist)
		arrow.setPosition(ax, ay).setRotation(Math.atan2(dy, dx)).setAlpha(0.88 + Math.sin(t * 1.4) * 0.12).setVisible(true)

		const meters = Math.max(1, Math.round(totalDist / 32))
		const nm = target.label || 'Mục tiêu'
		labelPill.setText(`✦ Theo vệt vàng tới ${nm} · ${meters} ô`).setVisible(true)
	}

	scene.events.on('update', onTick)
	scene.events.once('shutdown', () => {
		scene.events.off('update', onTick)
		hideAll()
		for (const d of dots) { d.outer.destroy(); d.inner.destroy() }
		arrow.destroy()
		labelPill.destroy()
	})
}
