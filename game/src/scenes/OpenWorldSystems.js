// Tích hợp thực tế 2.1 (Hồ nước nhỏ/đường tắt/hang), 2.2 (phản hồi tương tác), 2.3 (8 loại điểm khám phá),
// 2.4 (lịch NPC theo buổi & thoại manh mối), 2.6 (điều kiện đêm/sương mù), 2.8 (tài nguyên thu thập)
import Phaser from 'phaser'
import { ZONE_SCENIC_FEATURES, ZONE_EXPLORATION_POINTS, ZONE_RESOURCE_NODES, NPC_SCHEDULES } from '../data/openWorldSystems.js'
import { storyProgress } from '../ui/cutscenes.js'
import { pushModal, popModal } from '../ui/modalManager.js'
import equipment from '../equipment.js'
import progress from '../progress.js'
import quests from '../quests.js'
import audio from '../audio.js'

const POINT_META = {
	secret_chest: { icon: '📦', color: 0xfde047, badge: 'Rương Bí Mật' },
	cave: { icon: '🕳', color: 0x94a3b8, badge: 'Động Phủ' },
	ruin: { icon: '🏛', color: 0xfbbf24, badge: 'Di Tích Cổ' },
	stele_rune: { icon: '📜', color: 0x7dd3fc, badge: 'Bia Cổ Ngữ' },
	herb: { icon: '🌙', color: 0x6ee7b7, badge: 'Nguyệt Lộ Thảo' },
	lost_item: { icon: '💎', color: 0xfbcfe8, badge: 'Vật Thất Lạc' },
	secret_realm: { icon: '🌀', color: 0xc084fc, badge: 'Bí Cảnh' },
	viewpoint: { icon: '🔭', color: 0x38bdf8, badge: 'Điểm Quan Sát' },
}

const RES_META = {
	herb: { icon: '🌿', color: 0x4ade80, verb: 'Hái' },
	ore: { icon: '⛏', color: 0x93c5fd, verb: 'Khai quặng' },
	wood: { icon: '🪵', color: 0xd97706, verb: 'Chặt gỗ' },
	fish: { icon: '🎣', color: 0x38bdf8, verb: 'Câu cá' },
}

export function playInteractFeedback(scene, x, y, icon = '✨', label = '') {
	if (!scene?.sys) return
	if (scene.player?.active) {
		const bsx = scene.player.scaleX
		const bsy = scene.player.scaleY
		scene.tweens.add({ targets: scene.player, scaleX: bsx * 1.1, scaleY: bsy * 0.9, duration: 95, yoyo: true, ease: 'Sine.out' })
	}
	const ring = scene.add.circle(x, y - 10, 14, 0xfde047, 0.25).setStrokeStyle(2.5, 0xfef08a, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 18)
	scene.tweens.add({ targets: ring, scale: 2.6, alpha: 0, duration: 420, ease: 'Cubic.out', onComplete: () => ring.destroy() })
	const txt = scene.add
		.text(x, y - 48, `${icon} ${label}`, {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fef08a',
			stroke: '#0f172a',
			strokeThickness: 3,
		})
		.setOrigin(0.5)
		.setDepth(y + 24)
	scene.tweens.add({ targets: txt, y: y - 92, alpha: 0, duration: 950, ease: 'Cubic.out', onComplete: () => txt.destroy() })
}

function openRunePuzzleModal(point, onSolved) {
	document.getElementById('kktv-rune-modal')?.remove()
	const puz = point.puzzle
	if (!puz) { onSolved?.(); return }
	const el = document.createElement('div')
	el.id = 'kktv-rune-modal'
	el.style.cssText = 'position:fixed;inset:0;z-index:10900;background:rgba(11,14,22,0.8);display:flex;align-items:center;justify-content:center;font-family:"Noto Serif",Georgia,serif;color:#F6EFD9;'
	const close = () => {
		el.remove()
		popModal('rune_puzzle')
	}
	el.innerHTML = `
		<div style="width:min(520px,92vw);padding:22px 24px;background:#1B1E2B;border:2.5px solid #C9A24B;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.68);text-align:center;">
			<div style="font-size:18px;font-weight:700;color:#7dd3fc;margin-bottom:8px;">📜 ${point.label}</div>
			<div style="font-size:16px;margin-bottom:14px;line-height:1.45;">${puz.q}</div>
			<div id="rp-opts" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
				${puz.opts.map((o, idx) => `<button type="button" data-idx="${idx}" style="padding:10px 12px;border-radius:10px;border:1.5px solid #C9A24B;background:#262c40;color:#F6EFD9;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;">${o}</button>`).join('')}
			</div>
			<div id="rp-fb" style="margin-top:12px;min-height:20px;font-size:13.5px;color:#fde68a;"></div>
			<button type="button" id="rp-close" style="margin-top:12px;padding:6px 14px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;cursor:pointer;">Đóng [Esc]</button>
		</div>
	`
	el.querySelector('#rp-close').onclick = close
	const fb = el.querySelector('#rp-fb')
	el.querySelectorAll('#rp-opts button').forEach((btn) => {
		btn.onclick = () => {
			if (Number(btn.dataset.idx) === puz.answer) {
				btn.style.background = '#14532d'
				btn.style.borderColor = '#86efac'
				fb.textContent = '✨ Chính xác! Cổ Ngữ đã bừng sáng!'
				setTimeout(() => { close(); onSolved?.() }, 700)
			} else {
				btn.style.background = '#7f1d1d'
				fb.textContent = 'Chưa đúng rồi — thử chọn nghĩa khác nhé!'
			}
		}
	})
	pushModal('rune_puzzle', close, () => el.isConnected)
	document.body.appendChild(el)
}

export function attachOpenWorldSystems(scene, zoneKey, guard) {
	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg)
		else if (scene.showBanner) scene.showBanner(msg)
		else if (scene.showToastBanner) scene.showToastBanner(msg)
	}
	const scenic = ZONE_SCENIC_FEATURES[zoneKey]
	if (scenic) {
		const g = scene.add.graphics().setDepth(3.1)
		// Đường mòn đất phụ uốn lượn nối tắt (viền mềm mờ)
		for (const sc of scenic.shortcuts || []) {
			const pts = sc.points || []
			if (pts.length < 2) continue
			g.lineStyle(54, 0x8b7355, 0.22)
			g.beginPath(); g.moveTo(pts[0][0], pts[0][1])
			for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1])
			g.strokePath()
			g.lineStyle(32, 0xc9b48a, 0.62)
			g.beginPath(); g.moveTo(pts[0][0], pts[0][1])
			for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1])
			g.strokePath()
		}
		// Hồ nước tự nhiên giữa các phân khu (nhiều thùy uốn cong cho CẢ 6 vùng + sóng nhẹ + collider isWater)
		for (const pd of scenic.ponds || []) {
			const pG = scene.add.graphics().setDepth(3.5)
			const lobes = [
				[0, 0, pd.rx, pd.ry],
				[-pd.rx * 0.42, pd.ry * 0.14, pd.rx * 0.62, pd.ry * 0.78],
				[pd.rx * 0.44, -pd.ry * 0.12, pd.rx * 0.58, pd.ry * 0.74],
			]
			const deepMap = {
				son_mon: [0x3c9193, 0x236a73, 0xa8e8e0, 0x4c6b3d],
				truc_lam: [0x429694, 0x286e75, 0x9ee6e0, 0x465e3f],
				tang_kinh_cac: [0x1f596f, 0x102e42, 0x7dd3fc, 0x26463b],
				tuyet_son: [0x3b86b5, 0x1c4566, 0xbae6fd, 0x7c93aa],
				ma_vuc: [0xe8590c, 0xfd7e14, 0xffe066, 0x2a1a1d],
				thien_gioi: [0x5bc4bf, 0x2f8e94, 0xe0fcf8, 0xf2ebda],
			}
			const [shallowCol, deepCol, hiCol, outerCol] = deepMap[zoneKey] || deepMap.son_mon
			pG.fillStyle(outerCol, 0.48)
			for (const [ox, oy, rx, ry] of lobes) pG.fillEllipse(pd.x + ox, pd.y + oy, rx * 2 + 44, ry * 2 + 34)
			pG.fillStyle(pd.bank, 0.82)
			for (const [ox, oy, rx, ry] of lobes) pG.fillEllipse(pd.x + ox, pd.y + oy, rx * 2 + 20, ry * 2 + 16)
			pG.fillStyle(shallowCol, 0.94)
			for (const [ox, oy, rx, ry] of lobes) pG.fillEllipse(pd.x + ox, pd.y + oy, rx * 2 + 2, ry * 2 + 2)
			pG.fillStyle(deepCol, 0.95)
			for (const [ox, oy, rx, ry] of lobes) pG.fillEllipse(pd.x + ox, pd.y + oy + 2, rx * 1.56, ry * 1.48)
			pG.fillStyle(hiCol, 0.28)
			pG.fillEllipse(pd.x - pd.rx * 0.18, pd.y - pd.ry * 0.22, pd.rx * 0.92, pd.ry * 0.34)
			// Sỏi cuội / tuyết / hắc thạch / mây viền bờ
			for (let k = 0; k < 14; k++) {
				const ang = (k / 14) * Math.PI * 2 + 0.2
				const sx = pd.x + Math.cos(ang) * (pd.rx + 10)
				const sy = pd.y + Math.sin(ang) * (pd.ry + 6)
				const pebCol = zoneKey === 'thien_gioi' ? 0xfffdf5 : zoneKey === 'tuyet_son' ? 0xe0f2fe : zoneKey === 'ma_vuc' ? 0x4b3332 : (k % 2 ? 0x8b9389 : 0x677068)
				pG.fillStyle(pebCol, 0.9)
				pG.fillEllipse(sx, sy, 9 + (k % 3) * 3, 5 + (k % 2) * 2)
			}
			// Hoa sen hồng trên mặt hồ Sơn Môn / Hồ Nguyệt / Thiên Giới
			if ((zoneKey === 'son_mon' || zoneKey === 'tang_kinh_cac' || zoneKey === 'thien_gioi') && scene.textures.exists('vid_pink_lotus')) {
				for (const [lx, ly, sc] of [[-pd.rx * 0.32, pd.ry * 0.18, 0.85], [pd.rx * 0.28, -pd.ry * 0.2, 0.78]]) {
					const fl = scene.add.image(pd.x + lx, pd.y + ly, 'vid_pink_lotus').setScale(sc).setDepth(3.9)
					scene.cullables?.push?.(fl)
				}
			}
			if (zoneKey === 'truc_lam') {
				const reedKey = scene.textures.exists('tl_clump_reeds_pebbles') ? 'tl_clump_reeds_pebbles' : (scene.textures.exists('tl_flora_reeds') ? 'tl_flora_reeds' : null)
				if (reedKey) {
					for (const [rxOff, ryOff, sc, fl] of [
						[-pd.rx * 0.86, -pd.ry * 0.56, 0.84, false],
						[pd.rx * 0.88, -pd.ry * 0.42, 0.80, true],
						[-pd.rx * 0.72, pd.ry * 0.72, 0.76, true],
						[pd.rx * 0.78, pd.ry * 0.66, 0.82, false],
					]) {
						const rs = scene.add.image(pd.x + rxOff, pd.y + ryOff, reedKey).setOrigin(0.5, 0.9).setScale(sc).setFlipX(fl).setDepth(pd.y + ryOff)
						scene.cullables?.push?.(rs)
					}
				}
			}
			scene.colliders?.push?.({ x: pd.x, y: pd.y, hw: pd.rx * 0.78, hh: pd.ry * 0.72, isWater: true })
			guard?.reserve?.(pd.x, pd.y, Math.max(pd.rx, pd.ry) + 12, pd.id)
			const rip = scene.add.ellipse(pd.x, pd.y, pd.rx * 0.7, pd.ry * 0.45, hiCol, 0.1).setStrokeStyle(1.5, hiCol, 0.55).setDepth(3.8)
			scene.tweens.add({ targets: rip, scaleX: 1.5, scaleY: 1.4, alpha: 0, duration: 2400, repeat: -1 })
		}
		scene.events.once('shutdown', () => g.destroy())
	}

	// 2.3. Đặt đủ 8 loại điểm Khám phá & Bí mật (kèm điều kiện đêm/sương mù!)
	const points = ZONE_EXPLORATION_POINTS[zoneKey] || []
	const conditionalNodes = []
	scene.__explorationMarkers = []
	for (const pt of points) {
		const meta = POINT_META[pt.type] || POINT_META.secret_chest
		const isPointDone = () =>
			(pt.type === 'secret_chest' && (storyProgress.isChestOpened(pt.id) || storyProgress.isSecretDiscovered(pt.id))) ||
			((pt.type === 'stele_rune' || pt.type === 'ruin') && storyProgress.isRuneSolved(pt.id)) ||
			(pt.type === 'viewpoint' && storyProgress.isViewpointActivated(pt.id)) ||
			(pt.type === 'lost_item' && storyProgress.isLostItemFound(pt.id)) ||
			((pt.type === 'cave' || pt.type === 'secret_realm') && storyProgress.isSecretDiscovered(pt.id))
		const alreadyDone = isPointDone()

		const aura = scene.add.circle(pt.x, pt.y - 16, 26, meta.color, 0.22).setStrokeStyle(2, meta.color, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(pt.y - 1)
		scene.tweens.add({ targets: aura, scale: 1.24, alpha: 0.42, duration: 1350, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		const ico = scene.add.text(pt.x, pt.y - 18, meta.icon, { fontSize: '26px' }).setOrigin(0.5).setDepth(pt.y + 2).setInteractive({ useHandCursor: true })
		const tag = scene.add
			.text(pt.x, pt.y - 48, pt.label, {
				fontFamily: '"Segoe UI", sans-serif',
				fontSize: '10.5px',
				fontStyle: 'bold',
				color: '#fef3c7',
				backgroundColor: 'rgba(15, 23, 42, 0.88)',
				padding: { x: 6, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(pt.y + 4)

		if (alreadyDone) {
			aura.setAlpha(0.08)
			ico.setAlpha(0.45)
			tag.setText(`✓ ${pt.label}`)
		}
		if (scene.cullables) scene.cullables.push(aura, ico, tag)
		scene.__explorationMarkers.push({ id: pt.id, x: pt.x, y: pt.y, type: pt.type, color: meta.color })
		if (pt.nightOrFogOnly) {
			conditionalNodes.push({ pt, aura, ico, tag, active: false })
		}

		const trigger = () => {
			if (pt.nightOrFogOnly && !conditionalNodes.find((c) => c.pt.id === pt.id)?.active) {
				notify('🌙 Nguyệt Lộ Thảo chỉ hiện vào buổi Tối [L] hoặc khi có Sương mù!')
				return
			}
			if (isPointDone() && pt.type !== 'viewpoint' && pt.type !== 'cave') {
				notify(`✓ Đã khám phá: ${pt.label}`)
				return
			}
			const finishReward = () => {
				playInteractFeedback(scene, pt.x, pt.y, meta.icon, pt.label)
				audio.item?.()
				if (pt.item) equipment.addItem(pt.item[0], pt.item[2] || 1)
				if (pt.rewardXp || pt.rewardCoins) progress.reward(pt.rewardXp || 0, pt.rewardCoins || 0)
				if (pt.event) quests.recordEvent(pt.event)
				if (pt.type === 'secret_chest') { storyProgress.markChestOpened(pt.id); storyProgress.markSecretDiscovered(pt.id) }
				else if (pt.type === 'stele_rune' || pt.type === 'ruin') storyProgress.markRuneSolved(pt.id)
				else if (pt.type === 'viewpoint') {
					storyProgress.markViewpointActivated(pt.id)
					if (zoneKey === 'son_mon') quests.recordEvent('sm_viewpoint_done')
					scene.cameras?.main?.flash?.(180, 125, 211, 252)
				} else if (pt.type === 'lost_item') storyProgress.markLostItemFound(pt.id)
				else if (pt.type === 'herb') storyProgress.markResourceCollected(pt.id)
				else storyProgress.markSecretDiscovered(pt.id)
				tag.setText(`✓ ${pt.label}`)
				ico.setAlpha(0.5)
				aura.setAlpha(0.1)
				const extra = pt.item ? ` +${pt.item[2] || 1} ${pt.item[1]}` : ''
				const clue = pt.clue ? ` | ${pt.clue}` : ''
				notify(`${meta.icon} ${pt.label}: +${pt.rewardXp || 0} KN · +${pt.rewardCoins || 0} 💎${extra}${clue}`)
			}
			if (pt.puzzle && !storyProgress.isRuneSolved(pt.id)) {
				openRunePuzzleModal(pt, finishReward)
			} else {
				finishReward()
			}
		}
		ico.on('pointerdown', trigger)
		scene.interactables?.push?.({
			id: pt.id, x: pt.x, y: pt.y, radius: 92,
			label: `[E] ${pt.label}`,
			prompt: `[E] hoặc Click: ${meta.badge} — ${pt.label}`,
			callback: trigger, onTrigger: trigger, target: ico,
		})
	}

	// 2.8. Điểm thu thập tài nguyên thật (herb, ore, wood, fish — tự hồi sau 25s)
	const resources = ZONE_RESOURCE_NODES[zoneKey] || []
	for (const rn of resources) {
		const rm = RES_META[rn.kind] || RES_META.herb
		const ring = scene.add.circle(rn.x, rn.y - 6, 18, rm.color, 0.16).setStrokeStyle(1.6, rm.color, 0.72).setDepth(rn.y - 1)
		const ico = scene.add.text(rn.x, rn.y - 12, rm.icon, { fontSize: '21px' }).setOrigin(0.5).setDepth(rn.y + 1).setInteractive({ useHandCursor: true })
		const tag = scene.add
			.text(rn.x, rn.y - 34, `${rm.verb}: ${rn.item[1]}`, {
				fontSize: '10px',
				fontStyle: 'bold',
				color: '#e2e8f0',
				backgroundColor: 'rgba(15, 23, 42, 0.80)',
				padding: { x: 4, y: 1 },
			})
			.setOrigin(0.5, 1)
			.setDepth(rn.y + 2)
		if (scene.cullables) scene.cullables.push(ring, ico, tag)
		let ready = true
		const gather = () => {
			if (!ready) return
			ready = false
			equipment.addItem(rn.item[0], rn.item[2] || 1)
			progress.reward(8, 6)
			storyProgress.markResourceCollected(rn.id)
			playInteractFeedback(scene, rn.x, rn.y, rm.icon, `+${rn.item[2] || 1} ${rn.item[1]}`)
			notify(`${rm.icon} Thu được +${rn.item[2] || 1} ${rn.item[1]}! (Nhấn [C] để Chế tạo)`)
			ico.setVisible(false); ring.setVisible(false); tag.setVisible(false)
			scene.time.delayedCall(25000, () => {
				if (!scene.sys?.isActive()) return
				ready = true
				ico.setVisible(true); ring.setVisible(true); tag.setVisible(true)
			})
		}
		ico.on('pointerdown', gather)
		scene.interactables?.push?.({
			id: rn.id, x: rn.x, y: rn.y, radius: 78,
			label: `[E] ${rm.verb} ${rn.item[1]}`,
			prompt: `[E] hoặc Click: ${rm.verb} ${rn.item[1]}`,
			callback: gather, onTrigger: gather, target: ico,
		})
	}

	// 2.6. Cập nhật ẩn/hiện tài nguyên & sự kiện theo Ngày/Đêm & Thời tiết
	const applyTimeWeather = ({ phase, weather } = {}) => {
		const isNight = phase === 'night'
		const isFog = weather === 'fog'
		for (const cn of conditionalNodes) {
			const show = Boolean(isNight || isFog)
			cn.active = show
			cn.aura.setVisible(show)
			cn.ico.setVisible(show)
			cn.tag.setVisible(show)
		}
		// 2.4. Dịch nhẹ NPC chủ chốt theo lịch sinh hoạt buổi
		const entries = scene.__npcEntries || []
		for (const e of entries) {
			const sch = NPC_SCHEDULES[e.id]?.[phase]
			if (!sch || !e.spr?.active || e.patrol) continue
			if (e.__homeX == null) { e.__homeX = e.x; e.__homeY = e.y }
			const tx = e.__homeX + sch.dx
			const ty = e.__homeY + sch.dy
			scene.tweens.add({ targets: e.spr, x: tx, y: ty, duration: 900, ease: 'Sine.inOut' })
			if (e.sh) scene.tweens.add({ targets: e.sh, x: tx, y: ty + 2, duration: 900, ease: 'Sine.inOut' })
			e.x = tx; e.y = ty
		}
	}
	scene.events.on('world-time-weather', applyTimeWeather)
	scene.events.once('shutdown', () => scene.events.off('world-time-weather', applyTimeWeather))
	applyTimeWeather({ phase: scene.__worldPhase || 'morning', weather: scene.__worldWeather || 'sunny' })

	// 2.4. Hook thoại NPC động theo tiến trình nhiệm vụ & manh mối bí mật
	scene.__getNpcDynamicDialog = (npc) => {
		storyProgress.markNpcMet(npc.id)
		const base = npc.dialog || ''
		const sch = NPC_SCHEDULES[npc.id]
		const phase = scene.__worldPhase || 'morning'
		const actNote = sch?.[phase]?.note ? `\n[${sch[phase].note}]` : ''
		const clue = sch?.clue ? `\n💡 ${sch.clue}` : ''
		const schHint = sch?.questHint && quests.getQuestStage(sch.questHint.questId) !== 'done'
			? `\n📜 Nhiệm vụ: ${sch.questHint.text}`
			: ''
		const qHint = schHint || (quests.getQuestStage('sm_lost_found') === 'done' ? '' : (npc.id === 'sm_add_01' ? '\n📜 Nhiệm vụ: Hãy tìm giúp Ngọc Bội Thất Lạc giữa Phố Nam và Quảng Trường!' : ''))
		return `${base}${actNote}${clue}${qHint}`
	}
}
