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
		tiles: { base: 7, alt: 0, road: 2, plaza: 2, plazaBorder: 3, plazaCenter: 6, water: 3, bank: 5 },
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
		tiles: { base: 0, alt: 0, road: 3, plaza: 3, plazaBorder: 3, water: 4, bank: 5 },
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
		tiles: { base: 0, alt: 0, road: 3, plaza: 0, plazaBorder: 3, water: 4, bank: 5 },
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
		tiles: { base: 0, alt: 0, road: 3, plaza: 3, plazaBorder: 1, water: 4, bank: 5 },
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
		tiles: { base: 2, alt: 2, road: 4, plaza: 0, plazaBorder: 4, water: 3, bank: 0 },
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
		tiles: { base: 1, alt: 1, road: 0, plaza: 0, plazaBorder: 2, plazaCenter: 5, water: 3, bank: 0 },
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

		// Hàng rào/lan can mép Bắc & Nam (bỏ qua đoạn đường trục chạy qua)
		if (fenceH) {
			for (const edgeY of [c.y0 + 6, c.y1 - 2]) {
				for (let x = c.x0 + 96; x <= c.x1 - 96; x += 156) {
					if (isOnAnyRoad(x, edgeY, 102) || !guard.canPlace(x, edgeY, 26, 8)) continue
					const f = scene.add.image(x, edgeY, fenceH).setOrigin(0.5, 1).setScale(0.95).setDepth(edgeY - 1)
					if (scene.cullables) scene.cullables.push(f)
					guard.reserve(x, edgeY, 22, 'fence_h')
				}
			}
		}
		if (fenceV) {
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

		// Dải cây đóng khung bên ngoài 4 viền sân (khung nhìn 1280×720 luôn có tán cây/đá bao quanh!)
		if (frameTrees.length) {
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
