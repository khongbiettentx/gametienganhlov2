// Hệ thống thực cảnh Đợt 3: "Hồ Nguyệt – Bí mật dưới mặt nước" (tích hợp vào TangKinhCacScene)
import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { BOSS_NGUYET_GIAO, MONSTERS_BY_ZONE } from '../data/monsters.js'
import hoNguyetSecret, {
	HO_NGUYET_SEVEN_ZONES,
	HO_NGUYET_LAYOUT,
} from '../data/hoNguyetSecret.js'
import equipment from '../equipment.js'
import progress from '../progress.js'
import audio from '../audio.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'
import { pushModal, popModal, isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js'
import { addContactShadow, addWarmGlow, NPC_MAP_SCALE } from './MapNavigation.js'
import { playInteractFeedback } from './OpenWorldSystems.js'

const PROP_KEYS = [
	'hn_pier_ben_nguyet',
	'hn_wooden_boat',
	'hn_palace_gate',
	'hn_water_cave',
	'hn_moon_pillar_day',
	'hn_moon_pillar_night',
	'hn_glow_lotus',
	'hn_moon_stone',
	'hn_ore_crystal',
	'hn_ore_moonjade',
	'hn_stepping_stones',
	'hn_heart_altar',
]

export function preloadHoNguyetAssets(scene) {
	for (const k of PROP_KEYS) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k])
		}
	}
	for (const n of HO_NGUYET_LAYOUT.npcs) {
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

function addSign(scene, x, y, text, color = '#bae6fd') {
	const t = scene.add
		.text(x, y, text, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color,
			backgroundColor: 'rgba(12, 24, 42, 0.88)',
			padding: { x: 8, y: 3 },
		})
		.setOrigin(0.5, 1)
		.setDepth(y + 18)
	scene.cullables?.push?.(t)
	return t
}

function openPalaceCipherModal(onSolved) {
	document.getElementById('kktv-hn-cipher')?.remove()
	const el = document.createElement('div')
	el.id = 'kktv-hn-cipher'
	el.style.cssText = 'position:fixed;inset:0;z-index:10930;background:rgba(8,14,28,0.85);display:flex;align-items:center;justify-content:center;font-family:"Noto Serif",Georgia,serif;color:#F6EFD9;'
	const picked = []
	const close = () => {
		el.remove()
		popModal('hn_cipher')
	}
	const render = (msg = 'Ghép đúng thứ tự 3 ký hiệu ánh trăng hiện trên mặt hồ ban đêm:') => {
		el.innerHTML = `
			<div style="width:min(540px,92vw);padding:22px 24px;background:#111d33;border:2.5px solid #38bdf8;border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,0.72);text-align:center;">
				<div style="font-size:19px;font-weight:700;color:#7dd3fc;margin-bottom:8px;">🌙 Mật Mã Thủy Cung Cổ</div>
				<div style="font-size:14.5px;color:#e0f2fe;margin-bottom:14px;">${msg}</div>
				<div style="display:flex;justify-content:center;gap:10px;margin-bottom:16px;min-height:38px;">
					${[0, 1, 2].map((i) => `<span style="min-width:96px;padding:7px 10px;border-radius:8px;border:1.5px solid #C9A24B;background:#0f172a;color:#fef08a;font-weight:700;">${picked[i] || `Ấn ${i + 1}`}</span>`).join('')}
				</div>
				<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
					${['MIRROR', 'MOON', 'TIDE'].map((w) => `<button type="button" data-w="${w}" ${picked.includes(w) ? 'disabled' : ''} style="padding:10px 18px;border-radius:10px;border:1.5px solid #7dd3fc;background:${picked.includes(w) ? '#334155' : '#0c4a6e'};color:#f0f9ff;font-size:15px;font-weight:700;cursor:pointer;">${w}</button>`).join('')}
				</div>
				<div style="margin-top:14px;display:flex;justify-content:center;gap:10px;">
					<button type="button" id="hn-seq-reset" style="padding:6px 14px;border-radius:8px;border:1px solid #C9A24B;background:#1e293b;color:#fde68a;cursor:pointer;">Xếp lại</button>
					<button type="button" id="hn-seq-close" style="padding:6px 14px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;cursor:pointer;">Đóng [Esc]</button>
				</div>
			</div>
		`
		el.querySelector('#hn-seq-close').onclick = close
		el.querySelector('#hn-seq-reset').onclick = () => { picked.length = 0; render() }
		el.querySelectorAll('button[data-w]').forEach((btn) => {
			btn.onclick = () => {
				if (picked.length >= 3) return
				picked.push(btn.dataset.w)
				if (picked.length === 3) {
					const res = hoNguyetSecret.solvePalaceCipher(picked)
					if (res.ok) {
						audio.item?.()
						render('✨ Chính xác! MOON → TIDE → MIRROR! Đã mở ấn tiến vào Tâm Hồ!')
						setTimeout(() => { close(); onSolved?.() }, 850)
					} else {
						picked.length = 0
						render('❌ Sai thứ tự rồi! Gợi ý Học Giả: Trăng (MOON) → Triều (TIDE) → Gương (MIRROR).')
					}
				} else {
					render()
				}
			}
		})
	}
	pushModal('hn_cipher', close, () => el.isConnected)
	document.body.appendChild(el)
	render()
}

export function getHoNguyetTarget() {
	const st = hoNguyetSecret.getState()
	if (st.step <= 1) return { x: HO_NGUYET_LAYOUT.pier.x, y: HO_NGUYET_LAYOUT.pier.y, label: 'Bến Nguyệt (Ngư Ông)' }
	if (st.step === 2) {
		const ms = HO_NGUYET_LAYOUT.moonStones.find((s) => !st.stones[s.id])
		if (ms) return { x: ms.x, y: ms.y, label: ms.label }
	}
	if (st.step === 3) {
		const mp = HO_NGUYET_LAYOUT.moonPillars.find((p) => !st.pillars[p.id])
		if (mp) return { x: mp.x, y: mp.y, label: `Trụ đá (${mp.word}) — Bật Đêm [L]` }
	}
	if (st.step === 4 || st.step === 5) return { x: HO_NGUYET_LAYOUT.palaceGate.x, y: HO_NGUYET_LAYOUT.palaceGate.y, label: 'Thủy Cung Cổ' }
	if (st.step === 6) return { x: HO_NGUYET_LAYOUT.heartAltar.x, y: HO_NGUYET_LAYOUT.heartAltar.y, label: 'Tâm Hồ (Boss Nguyệt Giao)' }
	return null
}

export function attachHoNguyetSystem(scene) {
	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg)
		scene.zoneHud?.refresh?.()
	}
	const addInt = (cfg) => {
		if (scene.addInteractable) scene.addInteractable(cfg)
		else scene.interactables?.push?.(cfg)
	}
	const launchBattleGroup = (leadMonster, extraIds = [], patrolId = null) => {
		const battle = scene.scene.get('BattleScene')
		if (!battle?.game) { notify('⚠ Chưa khởi tạo được trận chiến!'); return }
		const pool = MONSTERS_BY_ZONE.tang_kinh_cac || []
		const group = [leadMonster, ...extraIds.map((id) => pool.find((m) => m.id === id)).filter(Boolean)]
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
					safePos: { x: 4704, y: 5936 },
				})
			} catch (err) {
				console.error('[HoNguyet] launchBattleGroup error', err)
			}
		}, 0)
	}

	// 1. Biển nhãn hiện trường cho 7 tiểu khu Hồ Nguyệt
	HO_NGUYET_SEVEN_ZONES.forEach((z, idx) => {
		addSign(scene, z.x, z.y - 118, `${idx + 1}. ${z.name} (${z.recLevel})`, z.safe ? '#bae6fd' : '#fde68a')
	})

	// 2. Vùng nước nông bơi được + cụm sen phát sáng
	const swGraphics = scene.add.graphics().setDepth(3.6)
	for (const sz of HO_NGUYET_LAYOUT.shallowZones) {
		swGraphics.fillStyle(0x0ea5e9, 0.36)
		swGraphics.fillEllipse(sz.x, sz.y, sz.rx * 2, sz.ry * 2)
		swGraphics.lineStyle(2, 0x7dd3fc, 0.65)
		swGraphics.strokeEllipse(sz.x, sz.y, sz.rx * 2 - 4, sz.ry * 2 - 4)
	}
	// Dòng nước đẩy nhẹ ở Thác Ngân Hà dẫn tới cửa Thủy Động
	const wc = HO_NGUYET_LAYOUT.waterCurrent
	swGraphics.fillStyle(0x38bdf8, 0.30)
	swGraphics.fillRoundedRect(wc.x - wc.w / 2, wc.y - wc.h / 2, wc.w, wc.h, 24)
	addSign(scene, wc.x, wc.y - wc.h / 2 - 8, '🌊 Dòng Nước Đẩy → Thủy Động', '#7dd3fc')
	scene.cullables?.push?.(swGraphics)

	for (const hl of HO_NGUYET_LAYOUT.glowLotuses) {
		if (!scene.textures.exists('hn_glow_lotus')) continue
		const sp = scene.add.image(hl.x, hl.y, 'hn_glow_lotus').setOrigin(0.5, 0.85).setScale(0.84).setDepth(hl.y)
		addWarmGlow(scene, hl.x, hl.y - 24, 40, 0x67e8f9, 0.25)
		scene.tweens.add({ targets: sp, y: hl.y - 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		scene.cullables?.push?.(sp)
	}

	// 3. Bến Nguyệt & Thuyền gỗ 2 chiều (Bến Nguyệt ↔ Đảo Trăng)
	const pier = HO_NGUYET_LAYOUT.pier
	if (scene.textures.exists('hn_pier_ben_nguyet')) {
		addContactShadow(scene, pier.x, pier.y + 4, 192, 34, 4)
		scene.add.image(pier.x, pier.y, 'hn_pier_ben_nguyet').setOrigin(0.5, 0.65).setScale(1.0).setDepth(9)
	}
	const makeBoat = (id, b, label) => {
		const spr = scene.textures.exists('hn_wooden_boat')
			? scene.add.image(b.x, b.y, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(0.95).setDepth(b.y)
			: scene.add.text(b.x, b.y - 12, '⛵', { fontSize: '30px' }).setOrigin(0.5).setDepth(b.y)
		scene.tweens.add({ targets: spr, y: b.y - 4, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		addInt({
			id, x: b.x, y: b.y, radius: 108, ringColor: 0x38bdf8, sprite: spr,
			prompt: `[E] hoặc Click: Chèo thuyền sang ${label}`,
			onTrigger: () => {
				scene.cameras?.main?.flash?.(180, 186, 230, 253)
				scene.player.setPosition(b.destX, b.destY)
				playInteractFeedback(scene, b.destX, b.destY, '⛵', `Tới ${label}`)
				notify(`⛵ Đã cập bến ${label}!`)
			},
		})
	}
	makeBoat('hn_boat_pier', HO_NGUYET_LAYOUT.pierBoat, 'Đảo Trăng')
	makeBoat('hn_boat_island', HO_NGUYET_LAYOUT.islandBoat, 'Bến Nguyệt')

	// 4. Mỏ Thủy tinh & Ngọc nguyệt
	for (const ore of HO_NGUYET_LAYOUT.ores) {
		const tex = ore.kind === 'crystal' ? 'hn_ore_crystal' : 'hn_ore_moonjade'
		const spr = scene.textures.exists(tex)
			? scene.add.image(ore.x, ore.y, tex).setOrigin(0.5, 1).setScale(0.86).setDepth(ore.y)
			: scene.add.text(ore.x, ore.y - 16, ore.kind === 'crystal' ? '💎' : '🔮', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(ore.y)
		scene.cullables?.push?.(spr)
		let ready = true
		addInt({
			id: ore.id, x: ore.x, y: ore.y, radius: 80, ringColor: ore.kind === 'crystal' ? 0x38bdf8 : 0x6ee7b7, sprite: spr,
			prompt: `[E] hoặc Click: Khai thác ${ore.item[1]}`,
			onTrigger: () => {
				if (!ready) { notify('⏳ Mỏ đang ngưng tụ linh khí, quay lại sau nhé!'); return }
				ready = false
				equipment.addItem(ore.item[0], ore.item[2])
				progress.reward(18, 14)
				audio.item?.()
				playInteractFeedback(scene, ore.x, ore.y, ore.kind === 'crystal' ? '💎' : '🌙', `+${ore.item[2]} ${ore.item[1]}`)
				notify(`✓ Thu được +${ore.item[2]} ${ore.item[1]}!`)
				spr.setAlpha(0.45)
				scene.time.delayedCall(25000, () => {
					if (!scene.sys?.isActive()) return
					ready = true
					spr.setAlpha(1)
				})
			},
		})
	}

	// 5. 3 viên Nguyệt Thạch (Bước 2)
	for (const ms of HO_NGUYET_LAYOUT.moonStones) {
		if (hoNguyetSecret.isStoneCollected(ms.id)) continue
		const spr = scene.textures.exists('hn_moon_stone')
			? scene.add.image(ms.x, ms.y, 'hn_moon_stone').setOrigin(0.5, 1).setScale(0.82).setDepth(ms.y)
			: scene.add.text(ms.x, ms.y - 14, '🌙', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(ms.y)
		scene.tweens.add({ targets: spr, y: ms.y - 8, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		const item = {
			id: ms.id, x: ms.x, y: ms.y, radius: 84, ringColor: 0xe0f2fe, sprite: spr, collected: false,
			prompt: `[E] hoặc Click: Nhặt ${ms.label}`,
			onTrigger: () => {
				if (item.collected) return
				item.collected = true
				const res = hoNguyetSecret.collectMoonStone(ms.id)
				equipment.addItem('nguyet_thach', 1)
				progress.reward(40, 35)
				audio.item?.()
				playInteractFeedback(scene, ms.x, ms.y, '🌙', `Nguyệt Thạch (${res.count}/3)`)
				spr.destroy()
				item.ring?.destroy()
				notify(`🌙 Đã nhặt ${ms.label} [${res.count}/3]!${res.allDone ? ' Nhấn [L] chuyển buổi Tối để kích hoạt 3 trụ đá!' : ''}`)
			},
		}
		addInt(item)
	}

	// 6. 3 Trụ đá ánh trăng (tắt ban ngày / sáng ký hiệu ban đêm — Bước 3)
	const pillarNodes = []
	for (const mp of HO_NGUYET_LAYOUT.moonPillars) {
		const active = hoNguyetSecret.isPillarActive(mp.id)
		const spr = scene.textures.exists(active ? 'hn_moon_pillar_night' : 'hn_moon_pillar_day')
			? scene.add.image(mp.x, mp.y, active ? 'hn_moon_pillar_night' : 'hn_moon_pillar_day').setOrigin(0.5, 1).setScale(1.0).setDepth(mp.y)
			: scene.add.text(mp.x, mp.y - 20, active ? '🌕' : '🌑', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(mp.y)
		const tag = addSign(scene, mp.x, mp.y - 122, active ? `✓ Trụ ${mp.word}` : `Trụ Đá Ánh Trăng`, active ? '#7dd3fc' : '#cbd5e1')
		const glow = scene.add.circle(mp.x, mp.y - 54, 42, 0x38bdf8, 0.25).setBlendMode(Phaser.BlendModes.ADD).setDepth(mp.y - 1).setVisible(active)
		pillarNodes.push({ mp, spr, tag, glow })
		addInt({
			id: `hn_pil_${mp.id}`, x: mp.x, y: mp.y, radius: 96, ringColor: 0x38bdf8, sprite: spr,
			prompt: `[E] hoặc Click: Kích hoạt Trụ Đá Ánh Trăng (${mp.word})`,
			onTrigger: () => {
				const isNight = (scene.__worldPhase || 'morning') === 'night'
				const res = hoNguyetSecret.activateMoonPillar(mp.id, isNight)
				if (!res.ok && res.reason === 'need_night') {
					notify('☀ Trụ đá đang ngủ vào ban ngày — nhấn [L] đổi sang buổi Tối để ánh trăng hiện ký hiệu!')
					return
				}
				if (res.newly) {
					if (scene.textures.exists('hn_moon_pillar_night')) spr.setTexture('hn_moon_pillar_night')
					tag.setText(`✓ Trụ ${mp.word}`).setColor('#7dd3fc')
					glow.setVisible(true)
					progress.reward(45, 35)
					audio.item?.()
					playInteractFeedback(scene, mp.x, mp.y, '🌕', mp.word)
					notify(`🌕 Kích hoạt Trụ ${mp.word} (${mp.vi}) [${res.count}/3]!${res.allDone ? ' Bậc đá vào Thủy Cung Cổ đã nổi lên!' : ''}`)
					updatePalaceAccess?.()
				} else {
					notify(`✓ Trụ ${mp.word} đã sáng (${res.count}/3). ${mp.hint}`)
				}
			},
		})
	}
	const applyMoonlight = ({ phase } = {}) => {
		const isNight = phase === 'night'
		for (const n of pillarNodes) {
			const done = hoNguyetSecret.isPillarActive(n.mp.id)
			const lit = done || isNight
			if (scene.textures.exists(lit ? 'hn_moon_pillar_night' : 'hn_moon_pillar_day')) {
				n.spr.setTexture(lit ? 'hn_moon_pillar_night' : 'hn_moon_pillar_day')
			}
			n.glow.setVisible(lit)
			n.tag.setText(done ? `✓ Trụ ${n.mp.word}` : isNight ? `🌕 Ký hiệu: ${n.mp.word}` : 'Trụ Đá Ánh Trăng')
		}
	}
	scene.events.on('world-time-weather', applyMoonlight)
	scene.events.once('shutdown', () => scene.events.off('world-time-weather', applyMoonlight))
	applyMoonlight({ phase: scene.__worldPhase || 'morning' })

	// 7. Vùng nước sâu & Bậc đá nổi dẫn xuống Thủy Cung Cổ (Bước 4 & 5)
	const stPos = HO_NGUYET_LAYOUT.steppingStones
	const stSpr = scene.textures.exists('hn_stepping_stones')
		? scene.add.image(stPos.x, stPos.y, 'hn_stepping_stones').setOrigin(0.5, 0.5).setScale(1.0).setDepth(7)
		: scene.add.ellipse(stPos.x, stPos.y, 130, 56, 0x7dd3fc, 0.45).setDepth(7)
	let stCol = null
	const updatePalaceAccess = () => {
		const open = hoNguyetSecret.canEnterDeepOrPalace()
		stSpr.setAlpha(open ? 1.0 : 0.30)
		if (!open && !stCol) {
			stCol = { x: stPos.x, y: stPos.y, hw: 58, hh: 24 }
			scene.colliders.push(stCol)
		} else if (open && stCol) {
			const idx = scene.colliders.indexOf(stCol)
			if (idx >= 0) scene.colliders.splice(idx, 1)
			stCol = null
		}
	}
	updatePalaceAccess()

	const pg = HO_NGUYET_LAYOUT.palaceGate
	const pgSpr = scene.textures.exists('hn_palace_gate')
		? scene.add.image(pg.x, pg.y, 'hn_palace_gate').setOrigin(0.5, 1).setScale(1.0).setDepth(pg.y)
		: scene.add.text(pg.x, pg.y - 20, '🏛', { fontSize: '36px' }).setOrigin(0.5, 1).setDepth(pg.y)
	addSign(scene, pg.x, pg.y - 178, '🏛 Thủy Cung Cổ (Giải Mật Mã)', '#7dd3fc')
	addInt({
		id: 'hn_palace_gate', x: pg.x, y: pg.y + 42, radius: 122, ringColor: 0x38bdf8, sprite: pgSpr,
		prompt: '[E] hoặc Click: Tiến vào Thủy Cung Cổ',
		onTrigger: () => {
			if (!hoNguyetSecret.canEnterDeepOrPalace()) {
				notify('🌊 Vùng nước sâu đang chặn lối! Kích hoạt đủ 3 trụ đá ánh trăng ban đêm [L] hoặc gặp Thủy Linh Cô mở khóa lặn.')
				return
			}
			hoNguyetSecret.enterAncientPalace()
			if (!hoNguyetSecret.allPillarsActive()) {
				notify(`🔒 Cần kích hoạt đủ 3 trụ đá ánh trăng (${hoNguyetSecret.countPillars()}/3) để giải mật mã Thủy Cung!`)
				return
			}
			if (hoNguyetSecret.isCipherSolved()) {
				notify('✓ Mật mã MOON → TIDE → MIRROR đã giải! Tiến ra Tâm Hồ (7920, 7040) đánh bại Nguyệt Giao!')
				return
			}
			openPalaceCipherModal(() => {
				progress.reward(70, 60)
				playInteractFeedback(scene, pg.x, pg.y, '🌙', 'Mở ấn Tâm Hồ!')
				notify('✨ Đã giải mật mã Thủy Cung Cổ! Boss Nguyệt Giao đang chờ tại Tâm Hồ (7920, 7040)!')
			})
		},
	})

	// 8. Thủy Động & phục kích Thủy Quỷ trồi lên dưới nước
	const wcave = HO_NGUYET_LAYOUT.waterCave
	if (scene.textures.exists('hn_water_cave')) {
		scene.add.image(wcave.x, wcave.y, 'hn_water_cave').setOrigin(0.5, 1).setScale(1.0).setDepth(wcave.y)
		scene.colliders.push({ x: wcave.x, y: wcave.y - 24, hw: 74, hh: 28 })
	}
	const amb = HO_NGUYET_LAYOUT.ambushWraith
	const wraithTex = scene.textures.exists('hn_mob_thuy_quy') ? 'hn_mob_thuy_quy' : null
	const wraithSpr = wraithTex
		? scene.add.image(amb.x, amb.y, wraithTex).setOrigin(0.5, 1).setScale(0.68).setAlpha(0.18).setDepth(amb.y)
		: scene.add.text(amb.x, amb.y - 16, '👻', { fontSize: '30px' }).setOrigin(0.5, 1).setAlpha(0.25).setDepth(amb.y)
	let emerged = false
	addInt({
		id: 'hn_ambush_wraith', x: amb.x, y: amb.y, radius: 96, ringColor: 0x6366f1, sprite: wraithSpr,
		prompt: '[E] hoặc Click: Khiêu chiến Thủy Quỷ (Thủy Quỷ · Thủy Xà · Thủy Linh)',
		onTrigger: () => {
			const w = (MONSTERS_BY_ZONE.tang_kinh_cac || []).find((m) => m.id === 'tang_kinh_cac_m8')
			if (w) launchBattleGroup(w, ['tang_kinh_cac_m5', 'tang_kinh_cac_m2'], 'hn_wraith_ambush')
		},
	})

	// 9. Tâm Hồ — Đài đấu Boss Nguyệt Giao (Bước 6)
	const ha = HO_NGUYET_LAYOUT.heartAltar
	const haSpr = scene.textures.exists('hn_heart_altar')
		? scene.add.image(ha.x, ha.y, 'hn_heart_altar').setOrigin(0.5, 0.85).setScale(1.0).setDepth(ha.y - 10)
		: scene.add.circle(ha.x, ha.y, 48, 0x38bdf8, 0.3).setDepth(ha.y - 10)
	addWarmGlow(scene, ha.x, ha.y - 24, 68, 0x7dd3fc, 0.28)
	addSign(scene, ha.x, ha.y - 132, '🐉 Tâm Hồ · Boss Nguyệt Giao (Cấp 22–25)', '#fef08a')
	addInt({
		id: 'hn_boss_nguyet_giao', x: ha.x, y: ha.y, radius: 132, ringColor: 0x38bdf8, sprite: haSpr,
		prompt: '[E] hoặc Click: Khiêu chiến Boss Nguyệt Giao',
		onTrigger: () => {
			if (hoNguyetSecret.isCompleted()) {
				notify('✓ Bạn đã hạ Nguyệt Giao và nhận Bản Đồ Tuyết Sơn! Có thể tiến sang Tuyết Sơn.')
				return
			}
			openNpcDialogue({
				lines: [
					{ speaker: 'Nguyệt Giao', text: 'Ánh trăng và sóng hồ đều thuộc về ta! Kẻ nào dám xâm phạm Tâm Hồ?!' },
					{ speaker: 'Gợi ý chiến đấu', text: 'Cẩn thận sóng diện rộng & ảo ảnh hệ Băng (khắc bằng Hỏa +30%)!' },
				],
				onClose: () => launchBattleGroup(BOSS_NGUYET_GIAO, ['tang_kinh_cac_m2', 'tang_kinh_cac_m5'], null),
			})
		},
	})

	// 10. 4 NPC mới (anim 4 khung, bong bóng thoại định kỳ, đổi thoại theo tiến trình)
	const npcSprites = []
	for (const npc of HO_NGUYET_LAYOUT.npcs) {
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
		addSign(scene, npc.x, npc.y - 108, npc.name, '#fef08a')
		scene.cullables?.push?.(sh, spr)
		npcSprites.push({ npc, spr })

		const talk = () => {
			if (isAnyDomModalOpen() || wasModalClosedRecently()) return
			const portrait = SAMPLE_ASSETS.npcStand?.[npc.key] ? { src: SAMPLE_ASSETS.npcStand[npc.key] } : undefined
			if (npc.id === 'hn_npc_ngu_ong') {
				const newly = hoNguyetSecret.learnLegend()
				if (newly) progress.reward(25, 20)
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: 'Dưới đáy Hồ Nguyệt có Thủy Cung Cổ. Nhấn [E] lên thuyền gỗ ở Bến Nguyệt để sang Đảo Trăng và tìm 3 viên Nguyệt Thạch!', portrait }],
				})
				return
			}
			if (npc.id === 'hn_npc_hoc_gia') {
				const newly = hoNguyetSecret.learnLegend()
				if (newly) progress.reward(25, 20)
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: 'Ban đêm [L], ánh trăng chiếu lên 3 trụ đá sẽ lộ ký hiệu. Thứ tự mở Thủy Cung là: MOON → TIDE → MIRROR!', portrait }],
				})
				return
			}
			if (npc.id === 'hn_npc_thuy_linh_co') {
				const first = hoNguyetSecret.unlockDiving()
				updatePalaceAccess()
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: first ? 'Ta trao ngươi Bình Hô Hấp Thủy Linh — giờ ngươi có thể bước qua vùng nước sâu tới Thủy Cung Cổ!' : 'Ta luôn canh giữ Đảo Trăng. Đừng quên nhặt Nguyệt Thạch cạnh bờ nước nhé!', portrait }],
				})
				return
			}
			const have = equipment.getBagCount?.('thuy_tinh') || 0
			if (have >= 2) {
				equipment.consumeItems([{ id: 'thuy_tinh', qty: 2 }])
				equipment.addItem('dan_hoi_xuan', 1)
				progress.reward(25, 20)
				playInteractFeedback(scene, npc.x, npc.y, '🧪', '+1 Hồi Xuân Đan')
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: 'Cảm ơn 2 viên Thủy Tinh! Tặng ngươi 1 Hồi Xuân Đan & +25 KN.', portrait }],
				})
			} else {
				openNpcDialogue({
					lines: [{ speaker: npc.name, text: `Ta thu mua Thủy Tinh & Ngọc Nguyệt tại Bến Nguyệt (${have}/2 Thủy Tinh để đổi Hồi Xuân Đan).`, portrait }],
				})
			}
		}
		addInt({
			id: npc.id, x: npc.x, y: npc.y, radius: 92, ringColor: 0xfbbf24, sprite: spr,
			prompt: `[E] hoặc Click: Trò chuyện ${npc.name} (${npc.role})`,
			onTrigger: talk,
		})
	}

	// 11. Vòng update thủy vực: bơi nước nông, dòng nước đẩy, phục kích Thủy Quỷ & bong bóng thoại NPC
	const swimBadge = scene.add
		.text(640, 646, '🏊 Đang bơi nước nông', { fontFamily: '"Noto Serif", serif', fontSize: '13px', fontStyle: 'bold', color: '#e0f2fe', backgroundColor: 'rgba(12,74,110,0.88)', padding: { x: 10, y: 4 } })
		.setOrigin(0.5, 1)
		.setScrollFactor(0)
		.setDepth(9170)
		.setVisible(false)
	let rippleCd = 0
	let bubbleCd = 6
	scene.__hoNguyetUpdate = (dt) => {
		if (!scene.player) return
		const px = scene.player.x
		const py = scene.player.y
		const inShallow = !scene.isFlyingSword && HO_NGUYET_LAYOUT.shallowZones.some((z) => {
			const dx = (px - z.x) / z.rx
			const dy = (py - z.y) / z.ry
			return dx * dx + dy * dy <= 1
		})
		swimBadge.setVisible(inShallow)
		if (inShallow) {
			rippleCd -= dt
			if (rippleCd <= 0) {
				rippleCd = 0.45
				const rip = scene.add.ellipse(px, py + 2, 24, 9, 0xbae6fd, 0.14).setStrokeStyle(1.6, 0xe0f2fe, 0.72).setDepth(py - 1)
				scene.tweens.add({ targets: rip, scaleX: 2.2, scaleY: 2.0, alpha: 0, duration: 600, onComplete: () => rip.destroy() })
			}
		}
		if (!scene.isFlyingSword && Math.abs(px - wc.x) <= wc.w / 2 && Math.abs(py - wc.y) <= wc.h / 2) {
			scene.moveWithCollision?.(wc.pushX * dt, wc.pushY * dt)
		}
		if (!emerged && Math.hypot(px - amb.x, py - amb.y) <= 155) {
			emerged = true
			scene.tweens.add({ targets: wraithSpr, alpha: 1, y: amb.y - 8, duration: 350, ease: 'Back.out' })
			notify('❗ Thủy Quỷ bất ngờ trồi lên từ mặt nước! Nhấn [E] để nghênh chiến!')
		}
		bubbleCd -= dt
		if (bubbleCd <= 0 && npcSprites.length) {
			bubbleCd = 9
			const pick = npcSprites[Math.floor(Math.random() * npcSprites.length)]
			if (pick?.spr?.visible) {
				const b = scene.add
					.text(pick.spr.x, pick.spr.y - 134, pick.npc.chat, { fontSize: '11px', fontStyle: 'bold', color: '#0f172a', backgroundColor: 'rgba(224,242,254,0.95)', padding: { x: 6, y: 2 } })
					.setOrigin(0.5, 1)
					.setDepth(pick.spr.y + 42)
				scene.time.delayedCall(2200, () => b.active && b.destroy())
			}
		}
	}
}
