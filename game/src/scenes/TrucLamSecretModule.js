// Hệ thống thực cảnh nâng cấp Trúc Lâm — "Bí Mật Sau Rừng Trúc"
// 7 tiểu khu, 6 cơ chế khám phá (trúc đêm, gỗ linh, bụi trúc ẩn, cầu gỗ hỏng, bia sau thác, 3 cột đá cổ),
// 4 NPC mới (anim 4 khung), Hang Yêu Thú, Động Phủ Vô Danh & Boss Thanh Trúc Xà Vương.
import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { BOSS_THANH_TRUC_XA_VUONG, MONSTERS_BY_ZONE } from '../data/monsters.js'
import trucLamSecret, {
	RUNE_SEQUENCE_ANSWER,
	TRUC_LAM_SEVEN_ZONES,
	TRUC_LAM_SECRET_LAYOUT,
} from '../data/trucLamSecret.js'
import equipment from '../equipment.js'
import progress from '../progress.js'
import quests from '../quests.js'
import skillTree from '../skillTree.js'
import audio from '../audio.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'
import { pushModal, popModal, isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js'
import { addContactShadow, addWarmGlow, NPC_MAP_SCALE } from './MapNavigation.js'
import { playInteractFeedback } from './OpenWorldSystems.js'

const PROP_KEYS = [
	'tl_sec_cave_nameless',
	'tl_sec_cave_beast',
	'tl_sec_bridge_broken',
	'tl_sec_bridge_fixed',
	'tl_sec_bush_secret',
	'tl_sec_pillar_off',
	'tl_sec_pillar_on',
	'tl_sec_spirit_tree',
	'tl_sec_waterfall_stele',
	'tl_sec_glow_bamboo',
	'tl_sec_rune_altar',
	'tl_sec_ma_ngu_shard',
]

export function preloadTrucLamSecretAssets(scene) {
	for (const k of PROP_KEYS) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k])
		}
	}
	for (const n of TRUC_LAM_SECRET_LAYOUT.npcs) {
		if (SAMPLE_ASSETS.npcStand?.[n.key] && !scene.textures.exists(n.key)) {
			scene.load.image(n.key, SAMPLE_ASSETS.npcStand[n.key])
		}
		const animCfg = SAMPLE_ASSETS.animatedNpcSheets?.[n.key]
		if (animCfg && !scene.textures.exists(animCfg.key)) {
			scene.load.spritesheet(animCfg.key, animCfg.path, {
				frameWidth: animCfg.frameWidth,
				frameHeight: animCfg.frameHeight,
			})
		}
	}
}

function openRuneSequenceModal(onSolved) {
	document.getElementById('kktv-tl-rune-seq')?.remove()
	const el = document.createElement('div')
	el.id = 'kktv-tl-rune-seq'
	el.style.cssText = 'position:fixed;inset:0;z-index:10920;background:rgba(11,14,22,0.84);display:flex;align-items:center;justify-content:center;font-family:"Noto Serif",Georgia,serif;color:#F6EFD9;'
	const picked = []
	const close = () => {
		el.remove()
		popModal('tl_rune_seq')
	}
	const render = (msg = 'Chọn đúng thứ tự 3 mảnh chữ cổ (gợi ý trên bia sau thác nước):') => {
		el.innerHTML = `
			<div style="width:min(540px,92vw);padding:22px 24px;background:#1B1E2B;border:2.5px solid #34d399;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.7);text-align:center;">
				<div style="font-size:19px;font-weight:700;color:#6ee7b7;margin-bottom:8px;">🌀 Phong Ấn Động Phủ Vô Danh</div>
				<div style="font-size:14.5px;color:#cbd5e1;margin-bottom:14px;">${msg}</div>
				<div style="display:flex;justify-content:center;gap:10px;margin-bottom:16px;min-height:38px;">
					${[0, 1, 2].map((i) => `<span style="min-width:96px;padding:7px 10px;border-radius:8px;border:1.5px solid #C9A24B;background:#0f172a;color:#fef08a;font-weight:700;">${picked[i] || `Ô ${i + 1}`}</span>`).join('')}
				</div>
				<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
					${['SPIRIT', 'WIND', 'WOOD'].map((w) => `<button type="button" data-w="${w}" ${picked.includes(w) ? 'disabled' : ''} style="padding:10px 18px;border-radius:10px;border:1.5px solid #6ee7b7;background:${picked.includes(w) ? '#334155' : '#14532d'};color:#ecfdf5;font-size:15px;font-weight:700;cursor:pointer;">${w}</button>`).join('')}
				</div>
				<div style="margin-top:14px;display:flex;justify-content:center;gap:10px;">
					<button type="button" id="tl-seq-reset" style="padding:6px 14px;border-radius:8px;border:1px solid #C9A24B;background:#262c40;color:#fde68a;cursor:pointer;">Xếp lại</button>
					<button type="button" id="tl-seq-close" style="padding:6px 14px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;cursor:pointer;">Đóng [Esc]</button>
				</div>
			</div>
		`
		el.querySelector('#tl-seq-close').onclick = close
		el.querySelector('#tl-seq-reset').onclick = () => {
			picked.length = 0
			render()
		}
		el.querySelectorAll('button[data-w]').forEach((btn) => {
			btn.onclick = () => {
				if (picked.length >= 3) return
				picked.push(btn.dataset.w)
				if (picked.length === 3) {
					const res = trucLamSecret.solveRuneSequence(picked)
					if (res.ok) {
						audio.item?.()
						render('✨ Chính xác! WIND → WOOD → SPIRIT! Cửa Động Phủ Vô Danh đã mở!')
						setTimeout(() => { close(); onSolved?.() }, 850)
					} else {
						picked.length = 0
						render('❌ Sai thứ tự rồi! Gợi ý bia sau thác: Phong (WIND) → Mộc (WOOD) → Linh (SPIRIT).')
					}
				} else {
					render()
				}
			}
		})
	}
	pushModal('tl_rune_seq', close, () => el.isConnected)
	document.body.appendChild(el)
	render()
}

export function getTrucLamSecretTarget() {
	const st = trucLamSecret.getState()
	if (st.step === 0) return null
	if (st.step === 2) return { x: TRUC_LAM_SECRET_LAYOUT.beastCave.x, y: TRUC_LAM_SECRET_LAYOUT.beastCave.y, label: 'Hang Yêu Thú' }
	if (st.step === 3) return { x: TRUC_LAM_SECRET_LAYOUT.discipleClue.x, y: TRUC_LAM_SECRET_LAYOUT.discipleClue.y, label: 'Dấu vết đệ tử mất tích' }
	if (st.step === 4) {
		const nextP = TRUC_LAM_SECRET_LAYOUT.pillars.find((p) => !st.pillars[p.id])
		if (nextP) return { x: nextP.x, y: nextP.y, label: `Cột đá cổ (${nextP.word})` }
	}
	if (st.step >= 5 && st.step <= 7) return { x: TRUC_LAM_SECRET_LAYOUT.namelessCave.x, y: TRUC_LAM_SECRET_LAYOUT.namelessCave.y, label: 'Động Phủ Vô Danh' }
	return null
}

function addZoneSign(scene, x, y, text, color = '#fef3c7', depth = null) {
	const t = scene.add
		.text(x, y, text, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color,
			backgroundColor: 'rgba(15, 23, 42, 0.88)',
			padding: { x: 8, y: 3 },
		})
		.setOrigin(0.5, 1)
		.setDepth(depth ?? (y + 18))
	scene.cullables?.push?.(t)
	return t
}

export function attachTrucLamSecretSystem(scene) {
	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg)
		scene.zoneHud?.refresh?.()
	}
	const addSecretInteractable = (cfg) => {
		if (scene.addInteractable) scene.addInteractable(cfg)
		else scene.interactables?.push?.(cfg)
	}
	const launchBattleGroup = (leadMonster, extraIds = [], patrolId = null) => {
		const battle = scene.scene.get('BattleScene')
		if (!battle?.game) {
			notify('⚠ Chưa khởi tạo được trận chiến!')
			return
		}
		const pool = MONSTERS_BY_ZONE.truc_lam || []
		const group = [
			leadMonster,
			...extraIds.map((id) => pool.find((m) => m.id === id)).filter(Boolean),
		]
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		scene.cameras?.main?.resetFX?.()
		scene.scene.sleep(scene.scene.key)
		scene.scene.wake('BattleScene')
		scene.scene.bringToTop('BattleScene')
		setTimeout(() => {
			try {
				battle.game.startSoloMonster(leadMonster, scene.scene.key, {
					group,
					patrolId,
					returnPos: { x: scene.player.x, y: scene.player.y },
					safePos: { x: 4512, y: 5920 },
				})
			} catch (err) {
				console.error('[TrucLamSecret] launchBattleGroup error', err)
			}
		}, 0)
	}

	// 1. Nhãn hiện trường cho đủ 7 tiểu khu Trúc Lâm (nhấc cao hơn mái hang để không bị đè chữ!)
	TRUC_LAM_SEVEN_ZONES.forEach((z, idx) => {
		const isCave = z.id === 'tl_7_beast_cave' || z.id === 'tl_7_nameless'
		const yOff = isCave ? 228 : 122
		addZoneSign(scene, z.x, z.y - yOff, `${idx + 1}. ${z.name} (${z.recLevel})`, z.safe ? '#bbf7d0' : '#fde68a', z.y + 45)
	})

	// 2. 5 khóm trúc phát sáng vào ban đêm (hoặc sương mù)
	const glowNodes = []
	for (const gb of TRUC_LAM_SECRET_LAYOUT.glowBamboos) {
		const hasTex = scene.textures.exists('tl_sec_glow_bamboo')
		const sh = addContactShadow(scene, gb.x, gb.y - 2, 76, 18, gb.y - 3)
		const spr = hasTex
			? scene.add.image(gb.x, gb.y, 'tl_sec_glow_bamboo').setOrigin(0.5, 1).setScale(0.95).setDepth(gb.y)
			: scene.add.text(gb.x, gb.y - 20, '🎋', { fontSize: '30px' }).setOrigin(0.5, 1).setDepth(gb.y)
		const halo = scene.add.circle(gb.x, gb.y - 54, 48, 0x34d399, 0.24).setBlendMode(Phaser.BlendModes.ADD).setDepth(gb.y - 1).setVisible(false)
		scene.tweens.add({ targets: halo, scale: 1.25, alpha: 0.42, duration: 1500, yoyo: true, repeat: -1 })
		scene.cullables?.push?.(sh, spr, halo)
		let ready = true
		const harvest = () => {
			if (!ready) return
			ready = false
			equipment.addItem('nl_truc_linh', 1)
			progress.reward(12, 8)
			playInteractFeedback(scene, gb.x, gb.y, '✨', '+1 Trúc Linh')
			notify('✨ Thu hái Linh thảo từ Trúc Phát Sáng! +1 Trúc Linh · +12 KN')
			spr.setAlpha(0.5)
			scene.time.delayedCall(25000, () => {
				if (!scene.sys?.isActive()) return
				ready = true
				spr.setAlpha(1)
			})
		}
		addSecretInteractable({
			id: gb.id, x: gb.x, y: gb.y, radius: 78, ringColor: 0x34d399, sprite: spr,
			prompt: '[E] hoặc Click: Hái Linh thảo trên Trúc Phát Sáng',
			onTrigger: harvest,
		})
		glowNodes.push({ halo, spr })
	}
	const applyNightGlow = ({ phase, weather } = {}) => {
		const active = phase === 'night' || weather === 'fog'
		for (const g of glowNodes) {
			g.halo.setVisible(active)
			if (g.spr?.setTint) {
				if (active) g.spr.setTint(0x6ee7b7)
				else g.spr.clearTint()
			}
		}
	}
	scene.events.on('world-time-weather', applyNightGlow)
	scene.events.once('shutdown', () => scene.events.off('world-time-weather', applyNightGlow))
	applyNightGlow({ phase: scene.__worldPhase || 'morning', weather: scene.__worldWeather || 'sunny' })

	// 3. 4 cây Gỗ Linh chặt được bằng [E]
	for (const st of TRUC_LAM_SECRET_LAYOUT.spiritTrees) {
		const hasTex = scene.textures.exists('tl_sec_spirit_tree')
		const sh = addContactShadow(scene, st.x, st.y - 2, 92, 22, st.y - 3)
		const spr = hasTex
			? scene.add.image(st.x, st.y, 'tl_sec_spirit_tree').setOrigin(0.5, 1).setScale(0.96).setDepth(st.y)
			: scene.add.text(st.x, st.y - 24, '🌳', { fontSize: '36px' }).setOrigin(0.5, 1).setDepth(st.y)
		scene.cullables?.push?.(sh, spr)
		let ready = true
		const chop = () => {
			if (!ready) {
				notify('🪵 Cây Gỗ Linh đang hồi linh khí, quay lại sau nhé!')
				return
			}
			ready = false
			equipment.addItem('go_linh', 1)
			progress.reward(14, 10)
			audio.item?.()
			playInteractFeedback(scene, st.x, st.y, '🪵', '+1 Gỗ Linh')
			scene.tweens.add({ targets: spr, angle: 5, duration: 70, yoyo: true, repeat: 2 })
			spr.setAlpha(0.55)
			notify('🪵 Đã chặt được +1 Gỗ Linh! (Dùng sửa Cầu Gỗ Hỏng hoặc chế tạo [C])')
			scene.time.delayedCall(25000, () => {
				if (!scene.sys?.isActive()) return
				ready = true
				spr.setAlpha(1)
			})
		}
		addSecretInteractable({
			id: `tl_tree_${st.id}`, x: st.x, y: st.y, radius: 92, ringColor: 0xfacc15, sprite: spr,
			prompt: '[E] hoặc Click: Chặt cây Gỗ Linh (+1 Gỗ Linh)',
			onTrigger: chop,
		})
	}

	// 4. Lối đi bị bụi trúc che khuất
	const bush = TRUC_LAM_SECRET_LAYOUT.secretBush
	if (!trucLamSecret.isBushCleared()) {
		const bSpr = scene.textures.exists('tl_sec_bush_secret')
			? scene.add.image(bush.x, bush.y, 'tl_sec_bush_secret').setOrigin(0.5, 1).setScale(1.12).setDepth(bush.y)
			: scene.add.text(bush.x, bush.y - 16, '🎋', { fontSize: '36px' }).setOrigin(0.5, 1).setDepth(bush.y)
		const bCol = { x: bush.x, y: bush.y - 18, hw: 58, hh: 24 }
		scene.colliders.push(bCol)
		scene.cullables?.push?.(bSpr)
		const bTag = addZoneSign(scene, bush.x, bush.y - 102, 'Bụi Trúc Che Lối Ẩn', '#fde68a')
		const clearItem = {
			id: 'tl_secret_bush', x: bush.x, y: bush.y, radius: 96, ringColor: 0x4ade80, sprite: bSpr, collected: false,
			prompt: '[E] hoặc Click: Gạt / Chặt bụi trúc mở lối tắt bí mật',
			onTrigger: () => {
				if (clearItem.collected) return
				clearItem.collected = true
				trucLamSecret.markBushCleared()
				const idx = scene.colliders.indexOf(bCol)
				if (idx >= 0) scene.colliders.splice(idx, 1)
				bSpr.destroy()
				bTag.destroy()
				clearItem.ring?.destroy()
				equipment.addItem('nl_truc_linh', 1)
				playInteractFeedback(scene, bush.x, bush.y, '⚔', 'Mở lối tắt!')
				notify('🎋 Đã mở lối tắt ẩn sau bụi trúc! Nhận +1 Trúc Linh.')
			},
		}
		addSecretInteractable(clearItem)
	}

	// 5. Cầu gỗ hỏng (cần nộp 2 Gỗ Linh để sửa xong mới đi bộ qua) — bắc ngang dòng suối cong THẬT!
	const br = TRUC_LAM_SECRET_LAYOUT.brokenBridge
	// Vẽ suối nhánh uốn cong chảy thật dưới chân cầu (x=5770..5950, y=6280..6800) kèm bờ sỏi, lau sậy & va chạm nước
	const creekG = scene.add.graphics().setDepth(3.2)
	const creekPts = []
	for (let cy = 6260; cy <= 6820; cy += 24) {
		const t = (cy - 6540) / 280
		const cx = br.x + t * 86 + Math.sin(cy * 0.015) * 14
		creekPts.push({ x: cx, y: cy })
	}
	const strokePoly = (w, col, a) => {
		creekG.lineStyle(w, col, a)
		creekG.beginPath()
		creekG.moveTo(creekPts[0].x, creekPts[0].y)
		for (let i = 1; i < creekPts.length; i++) creekG.lineTo(creekPts[i].x, creekPts[i].y)
		creekG.strokePath()
	}
	strokePoly(156, 0x465e3f, 0.42)
	strokePoly(126, 0x5c5340, 0.78)
	strokePoly(102, 0x429694, 0.94)
	strokePoly(70, 0x266c73, 0.95)
	strokePoly(20, 0x7fd4cf, 0.34)
	for (let i = 1; i < creekPts.length - 1; i++) {
		const pt = creekPts[i]
		for (const side of [-1, 1]) {
			creekG.fillStyle(i % 2 ? 0x8d958b : 0x687169, 0.88)
			creekG.fillEllipse(pt.x + side * (56 + (i % 3) * 4), pt.y, 9, 6)
		}
	}
	scene.cullables?.push?.(creekG)
	const cReedKey = scene.textures.exists('tl_clump_reeds_pebbles') ? 'tl_clump_reeds_pebbles' : (scene.textures.exists('tl_flora_reeds') ? 'tl_flora_reeds' : null)
	if (cReedKey) {
		for (const [rx, ry, sc, fl] of [
			[br.x - 102, br.y - 118, 0.82, false],
			[br.x + 48, br.y - 134, 0.78, true],
			[br.x - 24, br.y + 122, 0.84, true],
			[br.x + 114, br.y + 108, 0.80, false],
		]) {
			const rs = scene.add.image(rx, ry, cReedKey).setOrigin(0.5, 0.9).setScale(sc).setFlipX(fl).setDepth(ry)
			scene.cullables?.push?.(rs)
		}
	}
	// Va chạm nước thật hai đầu Bắc/Nam của suối (giữ đúng lòng cầu walkable khi đã sửa!)
	for (const pt of creekPts) {
		if (Math.abs(pt.y - br.y) > 48 && pt.y >= 6310 && pt.y <= 6770) {
			scene.colliders.push({ x: pt.x, y: pt.y, hw: 44, hh: 14, isWater: true })
		}
	}
	const brKey = trucLamSecret.isBridgeRepaired() ? 'tl_sec_bridge_fixed' : 'tl_sec_bridge_broken'
	const brSpr = scene.textures.exists(brKey)
		? scene.add.image(br.x, br.y, brKey).setOrigin(0.5, 0.5).setScale(1.06).setDepth(8)
		: scene.add.rectangle(br.x, br.y, 140, 56, 0x78350f, 0.9).setDepth(8)
	const brTag = addZoneSign(scene, br.x, br.y - 54, trucLamSecret.isBridgeRepaired() ? '✓ Cầu Gỗ Đã Sửa' : '⚠ Cầu Gỗ Hỏng (2 Gỗ Linh)', trucLamSecret.isBridgeRepaired() ? '#86efac' : '#fca5a5')
	let brCol = null
	if (!trucLamSecret.isBridgeRepaired()) {
		brCol = { x: br.x, y: br.y, hw: 72, hh: 28 }
		scene.colliders.push(brCol)
	}
	const repairItem = {
		id: 'tl_broken_bridge', x: br.x, y: br.y, radius: 112, ringColor: 0xf59e0b, sprite: brSpr, collected: trucLamSecret.isBridgeRepaired(),
		prompt: `[E] hoặc Click: Sửa Cầu Gỗ Hỏng (cần ${br.costQty} Gỗ Linh)`,
		onTrigger: () => {
			if (trucLamSecret.isBridgeRepaired()) {
				notify('✓ Cầu gỗ đã sửa chắc chắn, có thể đi bộ qua!')
				return
			}
			const have = equipment.getBagCount?.('go_linh') || 0
			if (have < br.costQty) {
				notify(`⚠ Cần ${br.costQty} Gỗ Linh để sửa cầu (đang có ${have}/${br.costQty}) — chặt Cây Gỗ Linh quanh rừng!`)
				return
			}
			equipment.consumeItems([{ id: 'go_linh', qty: br.costQty }])
			trucLamSecret.markBridgeRepaired()
			repairItem.collected = true
			if (brCol) {
				const idx = scene.colliders.indexOf(brCol)
				if (idx >= 0) scene.colliders.splice(idx, 1)
			}
			if (scene.textures.exists('tl_sec_bridge_fixed')) brSpr.setTexture('tl_sec_bridge_fixed')
			brTag.setText('✓ Cầu Gỗ Đã Sửa').setColor('#86efac')
			repairItem.ring?.destroy()
			progress.reward(35, 30)
			audio.item?.()
			playInteractFeedback(scene, br.x, br.y, '🛠', 'Đã sửa cầu!')
			notify('🛠 Đã sửa xong Cầu Gỗ bằng 2 Gỗ Linh! +35 KN · +30 💎')
		},
	}
	addSecretInteractable(repairItem)

	// 6. Bia đá cổ sau thác nước (manh mối thứ tự ghép chữ cổ)
	const ws = TRUC_LAM_SECRET_LAYOUT.waterfallStele
	const wsBank = scene.add.graphics().setDepth(3.4)
	wsBank.fillStyle(0x465e3f, 0.45); wsBank.fillEllipse(ws.x, ws.y + 12, 230, 88)
	wsBank.fillStyle(0x5c5340, 0.72); wsBank.fillEllipse(ws.x, ws.y + 14, 188, 66)
	wsBank.fillStyle(0x3a8d8f, 0.88); wsBank.fillEllipse(ws.x, ws.y + 18, 152, 48)
	scene.cullables?.push?.(wsBank)
	if (cReedKey) {
		for (const [rx, ry, fl] of [[ws.x - 86, ws.y + 22, false], [ws.x + 88, ws.y + 18, true]]) {
			const rs = scene.add.image(rx, ry, cReedKey).setOrigin(0.5, 0.9).setScale(0.76).setFlipX(fl).setDepth(ry)
			scene.cullables?.push?.(rs)
		}
	}
	const wsSpr = scene.textures.exists('tl_sec_waterfall_stele')
		? scene.add.image(ws.x, ws.y, 'tl_sec_waterfall_stele').setOrigin(0.5, 1).setScale(1.0).setDepth(ws.y)
		: scene.add.text(ws.x, ws.y - 20, '📜', { fontSize: '30px' }).setOrigin(0.5, 1).setDepth(ws.y)
	addZoneSign(scene, ws.x, ws.y - 122, '📜 Bia Cổ Sau Thác', '#7dd3fc')
	addSecretInteractable({
		id: 'tl_waterfall_stele', x: ws.x, y: ws.y, radius: 96, ringColor: 0x38bdf8, sprite: wsSpr,
		prompt: '[E] hoặc Click: Đọc Bia Đá Cổ sau thác nước',
		onTrigger: () => {
			trucLamSecret.markWaterfallSteleRead()
			openNpcDialogue({
				lines: [
					{ speaker: 'Bia Đá Cổ Sau Thác', text: '“Khi 3 cột đá bừng sáng, hãy ghép 3 mảnh chữ cổ theo đúng thứ tự sinh linh:' },
					{ speaker: 'Bia Đá Cổ Sau Thác', text: '1. WIND (Phong)  →  2. WOOD (Mộc)  →  3. SPIRIT (Linh) để mở Động Phủ Vô Danh!”' },
				],
			})
		},
	})

	// 7. 3 Cột đá cổ (tắt → sáng)
	TRUC_LAM_SECRET_LAYOUT.pillars.forEach((p) => {
		const isOn = trucLamSecret.isPillarActive(p.id)
		const pSpr = scene.textures.exists(isOn ? 'tl_sec_pillar_on' : 'tl_sec_pillar_off')
			? scene.add.image(p.x, p.y, isOn ? 'tl_sec_pillar_on' : 'tl_sec_pillar_off').setOrigin(0.5, 1).setScale(1.02).setDepth(p.y)
			: scene.add.text(p.x, p.y - 20, isOn ? '🔵' : '⚪', { fontSize: '30px' }).setOrigin(0.5, 1).setDepth(p.y)
		const pTag = addZoneSign(scene, p.x, p.y - 128, isOn ? `✓ Cột ${p.word}` : `Cột Đá: ${p.word}`, isOn ? '#6ee7b7' : '#cbd5e1')
		if (isOn) addWarmGlow(scene, p.x, p.y - 54, 48, 0x34d399, 0.28)
		addSecretInteractable({
			id: `tl_pillar_${p.id}`, x: p.x, y: p.y, radius: 96, ringColor: 0x34d399, sprite: pSpr,
			prompt: `[E] hoặc Click: Kích hoạt Cột Đá Cổ (${p.word})`,
			onTrigger: () => {
				const res = trucLamSecret.activatePillar(p.id)
				if (res.newly) {
					if (scene.textures.exists('tl_sec_pillar_on')) pSpr.setTexture('tl_sec_pillar_on')
					pTag.setText(`✓ Cột ${p.word}`).setColor('#6ee7b7')
					addWarmGlow(scene, p.x, p.y - 54, 48, 0x34d399, 0.28)
					progress.reward(30, 25)
					audio.item?.()
					playInteractFeedback(scene, p.x, p.y, '🔮', `Mảnh ${p.word}`)
					notify(`🔮 Đã kích hoạt Cột ${p.word} (${p.vi}) [${res.count}/3]!${res.allDone ? ' Tới Động Phủ Vô Danh ghép chữ!' : ''}`)
				} else {
					notify(`✓ Cột ${p.word} đã sáng (${res.count}/3). ${p.hint}`)
				}
			},
		})
	})

	// 8. Dấu vết đệ tử mất tích (Bước 3)
	const dc = TRUC_LAM_SECRET_LAYOUT.discipleClue
	const dcSpr = scene.add.text(dc.x, dc.y - 10, '🧣', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(dc.y)
	addZoneSign(scene, dc.x, dc.y - 44, 'Dấu vết đệ tử mất tích', '#fbcfe8')
	addSecretInteractable({
		id: 'tl_disciple_clue', x: dc.x, y: dc.y, radius: 88, ringColor: 0xf472b6, sprite: dcSpr,
		prompt: '[E] hoặc Click: Kiểm tra mảnh áo đệ tử mất tích',
		onTrigger: () => {
			const newly = trucLamSecret.markDiscipleClueFound()
			if (newly) {
				progress.reward(35, 30)
				playInteractFeedback(scene, dc.x, dc.y, '🔍', 'Manh mối!')
			}
			openNpcDialogue({
				lines: [
					{ speaker: 'Dấu Vết Đệ Tử', text: 'Một mảnh áo xanh trắng vương lại cạnh dấu chân sói, bên cạnh ghi vội: “3 cột đá cổ... WIND... WOOD... SPIRIT...”' },
					{ speaker: 'Ghi Chú', text: 'Bước 3/7 hoàn tất! Hãy thu thập đủ 3 mảnh chữ cổ từ 3 cột đá trong rừng.' },
				],
			})
		},
	})

	// 9. Cửa Hang Yêu Thú (Bước 2 + khiêu chiến Nhện Độc / Mộc Linh)
	const bc = TRUC_LAM_SECRET_LAYOUT.beastCave
	const bcSpr = scene.textures.exists('tl_sec_cave_beast')
		? scene.add.image(bc.x, bc.y, 'tl_sec_cave_beast').setOrigin(0.5, 1).setScale(1.0).setDepth(bc.y)
		: scene.add.text(bc.x, bc.y - 24, '🕳', { fontSize: '36px' }).setOrigin(0.5, 1).setDepth(bc.y)
	scene.colliders.push({ x: bc.x, y: bc.y - 24, hw: 76, hh: 30 })
	// Lối đá bước & 2 trụ đá Cổ Ngữ phát sáng xanh ngọc hai bên cửa Hang Yêu Thú + bụi trúc che nửa
	const bcG = scene.add.graphics().setDepth(3.6)
	for (let i = 0; i < 4; i++) {
		bcG.fillStyle(i % 2 ? 0x7c867f : 0x67726b, 0.82)
		bcG.fillEllipse(bc.x + (i % 2 ? -8 : 10), bc.y + 22 + i * 24, 34 - i * 2, 16)
	}
	scene.cullables?.push?.(bcG)
	if (scene.textures.exists('tl_sec_pillar_on')) {
		for (const side of [-1, 1]) {
			const px = bc.x + side * 114, py = bc.y + 34
			const pil = scene.add.image(px, py, 'tl_sec_pillar_on').setOrigin(0.5, 1).setScale(0.92).setDepth(py)
			addWarmGlow(scene, px, py - 52, 48, 0x34d399, 0.34)
			scene.cullables?.push?.(pil)
		}
	}
	const caveClumpKey = scene.textures.exists('tl_clump_fern_flowers') ? 'tl_clump_fern_flowers' : (scene.textures.exists('tl_flora_fern') ? 'tl_flora_fern' : null)
	if (caveClumpKey) {
		for (const side of [-1, 1]) {
			const fc = scene.add.image(bc.x + side * 78, bc.y + 6, caveClumpKey).setOrigin(0.5, 0.9).setScale(0.92).setFlipX(side > 0).setDepth(bc.y + 8)
			scene.cullables?.push?.(fc)
		}
	}
	addZoneSign(scene, bc.x, bc.y - 196, '🕳 Hang Yêu Thú (Cấp 11–14)', '#fca5a5', bc.y + 42)
	addSecretInteractable({
		id: 'tl_beast_cave', x: bc.x, y: bc.y + 52, radius: 112, ringColor: 0xef4444, sprite: bcSpr,
		prompt: '[E] hoặc Click: Điều tra Hang Yêu Thú (Sói Trúc · Nhện Độc · Mộc Linh)',
		onTrigger: () => {
			trucLamSecret.markBeastInvestigated()
			const wolf = (MONSTERS_BY_ZONE.truc_lam || []).find((m) => m.id === 'truc_lam_m2')
			openNpcDialogue({
				lines: [
					{ speaker: 'Hang Yêu Thú', text: 'Cửa hang nồng nặc mùi độc khí và vết móng vuốt của Sói Trúc & Nhện Độc!' },
					{ speaker: 'Thợ Săn Vương', text: 'Đã ghi nhận manh mối Bước 2/7! Đóng thoại để giao chiến với bầy yêu thú canh hang.' },
				],
				onClose: () => {
					if (wolf) launchBattleGroup(wolf, ['truc_lam_m5', 'truc_lam_m8'], 'tl_beast_cave_pack')
				},
			})
		},
	})

	// 10. Động Phủ Vô Danh + Bệ ghép 3 mảnh chữ cổ + Boss Thanh Trúc Xà Vương + Dấu vết Ma Ngữ
	const nc = TRUC_LAM_SECRET_LAYOUT.namelessCave
	const ncSpr = scene.textures.exists('tl_sec_cave_nameless')
		? scene.add.image(nc.x, nc.y, 'tl_sec_cave_nameless').setOrigin(0.5, 1).setScale(1.0).setDepth(nc.y)
		: scene.add.text(nc.x, nc.y - 24, '⛩', { fontSize: '38px' }).setOrigin(0.5, 1).setDepth(nc.y)
	scene.colliders.push({ x: nc.x, y: nc.y - 24, hw: 80, hh: 32 })
	// Lối đá bước & 2 trụ đá Cổ Ngữ phát sáng xanh ngọc hai bên cửa Động Phủ Vô Danh + bụi trúc che nửa
	const ncG = scene.add.graphics().setDepth(3.6)
	for (let i = 0; i < 4; i++) {
		ncG.fillStyle(i % 2 ? 0x7c867f : 0x67726b, 0.84)
		ncG.fillEllipse(nc.x + (i % 2 ? 8 : -8), nc.y + 22 + i * 24, 36 - i * 2, 16)
	}
	scene.cullables?.push?.(ncG)
	if (scene.textures.exists('tl_sec_pillar_on')) {
		for (const side of [-1, 1]) {
			const px = nc.x + side * 124, py = nc.y + 38
			const pil = scene.add.image(px, py, 'tl_sec_pillar_on').setOrigin(0.5, 1).setScale(0.95).setDepth(py)
			addWarmGlow(scene, px, py - 56, 52, 0x34d399, 0.36)
			scene.cullables?.push?.(pil)
		}
	}
	if (scene.textures.exists('tl_flora_bamboo_tall')) {
		for (const side of [-1, 1]) {
			const bm = scene.add.image(nc.x + side * 158, nc.y + 18, 'tl_flora_bamboo_tall').setOrigin(0.5, 1).setScale(1.06).setFlipX(side > 0).setDepth(nc.y + 18)
			scene.cullables?.push?.(bm)
		}
	}
	if (caveClumpKey) {
		for (const side of [-1, 1]) {
			const fc = scene.add.image(nc.x + side * 82, nc.y + 6, caveClumpKey).setOrigin(0.5, 0.9).setScale(0.92).setFlipX(side > 0).setDepth(nc.y + 8)
			scene.cullables?.push?.(fc)
		}
	}
	if (scene.textures.exists('tl_sec_rune_altar')) {
		scene.add.image(nc.x - 116, nc.y + 42, 'tl_sec_rune_altar').setOrigin(0.5, 1).setScale(0.76).setDepth(nc.y + 38)
	}
	const maNguSpr = scene.textures.exists('tl_sec_ma_ngu_shard')
		? scene.add.image(nc.x + 118, nc.y + 46, 'tl_sec_ma_ngu_shard').setOrigin(0.5, 1).setScale(0.84).setDepth(nc.y + 44).setVisible(trucLamSecret.isSerpentDefeated())
		: scene.add.text(nc.x + 118, nc.y + 20, '🔮', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(nc.y + 44).setVisible(trucLamSecret.isSerpentDefeated())
	addZoneSign(scene, nc.x, nc.y - 198, '🌀 Động Phủ Vô Danh (Cấp 13–15)', '#6ee7b7', nc.y + 42)

	const handleNamelessCave = () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently()) return
		if (!trucLamSecret.allPillarsActive()) {
			notify(`🔒 Còn thiếu ${3 - trucLamSecret.countActivePillars()} cột đá cổ chưa sáng! Hãy tìm đủ 3 cột (WIND · WOOD · SPIRIT).`)
			return
		}
		if (!trucLamSecret.isNamelessUnlocked()) {
			openRuneSequenceModal(() => {
				progress.reward(50, 40)
				playInteractFeedback(scene, nc.x, nc.y, '🌀', 'Đã mở Động Phủ!')
				notify('🌀 Phong Ấn Động Phủ Vô Danh đã mở! Nhấn [E] lần nữa để khiêu chiến Thanh Trúc Xà Vương!')
			})
			return
		}
		if (!trucLamSecret.isSerpentDefeated()) {
			openNpcDialogue({
				lines: [
					{ speaker: 'Thanh Trúc Xà Vương', text: 'Kẻ nào dám phá giải Cổ Ngữ, đánh thức giấc ngủ của ta giữa rừng trúc?!' },
					{ speaker: 'Nhắc nhở', text: 'Coi chừng chiêu Dây Leo & Độc Khí! Chuẩn bị giao chiến ngay!' },
				],
				onClose: () => launchBattleGroup(BOSS_THANH_TRUC_XA_VUONG, ['truc_lam_m5', 'truc_lam_m8'], null),
			})
			return
		}
		maNguSpr.setVisible(true)
		const claim = trucLamSecret.discoverMaNguAndClaim()
		if (claim.ok) {
			equipment.addItem('nl_truc_linh', 5)
			equipment.addItem('go_linh', 3)
			equipment.addItem('kiem_thanh_truc', 1)
			equipment.addItem('manh_co_ngu_1', 1)
			skillTree.unlockQuestSkill('tl_secret_done', 'hero_1', 'tl_bamboo_secret')
			quests.recordEvent('tl_secret_bamboo_done')
			progress.reward(150, 140)
			audio.item?.()
			playInteractFeedback(scene, nc.x, nc.y, '✨', 'Phát hiện Ma Ngữ!')
			openNpcDialogue({
				lines: [
					{ speaker: 'Mảnh Đá Ma Ngữ', text: 'Một luồng khí tím đen tỏa ra — đây là dấu vết đầu tiên của MA NGỮ đang làm mục ruỗng Cổ Ngữ!' },
					{ speaker: 'Hoàn tất Bí Mật Sau Rừng Trúc!', text: 'Nhận thưởng: +5 Trúc Linh, +3 Gỗ Linh, Thanh Trúc Kiếm, Mảnh Cổ Ngữ Đầu Tiên & mở khóa kỹ năng mới “Thanh Trúc Tâm Pháp” [K]!' },
					{ speaker: 'Móc dẫn vùng mới', text: 'Hãy mang mảnh Ma Ngữ này tới Tàng Kinh Các (Cấp 15–25) để tra cứu nguồn gốc!' },
				],
			})
		} else {
			notify('✓ Đã hoàn tất Bí Mật Sau Rừng Trúc — hãy tiếp tục hành trình tới Tàng Kinh Các!')
		}
	}
	addSecretInteractable({
		id: 'tl_nameless_cave', x: nc.x, y: nc.y + 52, radius: 122, ringColor: 0x34d399, sprite: ncSpr,
		prompt: '[E] hoặc Click: Tương tác Động Phủ Vô Danh',
		onTrigger: handleNamelessCave,
	})

	// 11. 4 NPC vai trò rõ ràng (anim 4 khung thở/nghề nghiệp, scale ngang Kiếm Khách)
	for (const npc of TRUC_LAM_SECRET_LAYOUT.npcs) {
		const animCfg = SAMPLE_ASSETS.animatedNpcSheets?.[npc.key]
		const useAnim = animCfg && scene.textures.exists(animCfg.key)
		const texKey = useAnim ? animCfg.key : npc.key
		if (!scene.textures.exists(texKey)) continue
		const sh = addContactShadow(scene, npc.x, npc.y - 2, 44, 13, npc.y - 1)
		const spr = scene.add.sprite(npc.x, npc.y, texKey, 0).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(npc.y)
		if (useAnim) {
			const ak = `${animCfg.key}_play`
			if (!scene.anims.exists(ak)) {
				scene.anims.create({
					key: ak,
					frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }),
					frameRate: animCfg.frameRate || 4,
					repeat: -1,
				})
			}
			spr.play(ak)
		}
		const tag = addZoneSign(scene, npc.x, npc.y - 108, `${npc.name}`, '#fef08a')
		scene.cullables?.push?.(sh, spr)

		const talk = () => {
			if (isAnyDomModalOpen() || wasModalClosedRecently()) return
			const step = trucLamSecret.getStep()
			const portrait = SAMPLE_ASSETS.npcStand?.[npc.key] ? { src: SAMPLE_ASSETS.npcStand[npc.key] } : undefined
			if (npc.id === 'tl_sec_npc_lam_duoc_su') {
				const herbs = equipment.getBagCount?.('nl_truc_linh') || 0
				if (herbs >= 2) {
					equipment.consumeItems([{ id: 'nl_truc_linh', qty: 2 }])
					equipment.addItem('dan_hoi_xuan', 1)
					progress.reward(20, 15)
					playInteractFeedback(scene, npc.x, npc.y, '🧪', '+1 Hồi Xuân Đan')
					openNpcDialogue({
						lines: [{ speaker: npc.name, text: 'Cảm ơn ngươi mang 2 Trúc Linh tới! Ta đổi tặng ngươi 1 Hồi Xuân Đan cùng +20 KN nhé.', portrait }],
					})
				} else {
					openNpcDialogue({
						lines: [{ speaker: npc.name, text: `Ta chuyên thu mua & đổi Linh thảo. Đang có ${herbs}/2 Trúc Linh — mang đủ 2 nhánh quay lại ta đổi thuốc cho!`, portrait }],
					})
				}
				return
			}
			if (npc.id === 'tl_sec_npc_lac_son') {
				if (step < 4 && trucLamSecret.markDiscipleClueFound()) progress.reward(30, 20)
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: step < 5 ? 'Đồng môn của ta lạc vào Rừng Trúc Sâu… gần chỗ (6260, 4440) có mảnh áo và nhắc đến 3 cột đá cổ!' : 'Động Phủ Vô Danh đã hé mở — cẩn trọng với Thanh Trúc Xà Vương nhé!', portrait }],
				})
				return
			}
			if (npc.id === 'tl_sec_npc_gac_mieu') {
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: 'Tấm bia đá cổ sau thác Suối Thanh Tuyền ghi lại thứ tự kích hoạt: WIND → WOOD → SPIRIT. Đừng ghép sai nhé!', portrait }],
				})
				return
			}
			openNpcDialogue({
				lines: [{ speaker: npc.name, text: step < 3 ? 'Dạo này Sói Trúc, Nhện Độc và Mộc Linh tụ tập bất thường quanh Hang Yêu Thú (6940, 7340)!' : 'Ngươi quả có gan lớn! Hạ xong Thanh Trúc Xà Vương thì mang tin về cho ta.', portrait }],
			})
		}
		addSecretInteractable({
			id: npc.id, x: npc.x, y: npc.y, radius: 92, ringColor: 0xfbbf24, sprite: spr,
			prompt: `[E] hoặc Click: Trò chuyện ${npc.name} (${npc.role})`,
			onTrigger: talk,
		})
	}
}
