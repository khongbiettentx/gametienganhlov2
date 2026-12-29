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

function ensureHoNguyetAmbientTextures(scene) {
	if (!scene.textures.exists('hn_water_mist')) {
		const t = scene.textures.createCanvas('hn_water_mist', 180, 48)
		const c = t.context
		const g = c.createRadialGradient(90, 24, 6, 90, 24, 86)
		g.addColorStop(0, 'rgba(186,230,253,0.42)')
		g.addColorStop(0.55, 'rgba(125,211,252,0.18)')
		g.addColorStop(1, 'rgba(125,211,252,0)')
		c.fillStyle = g
		c.fillRect(0, 0, 180, 48)
		t.refresh()
	}
	if (!scene.textures.exists('hn_firefly_dot')) {
		const t = scene.textures.createCanvas('hn_firefly_dot', 14, 14)
		const c = t.context
		const g = c.createRadialGradient(7, 7, 1, 7, 7, 6.5)
		g.addColorStop(0, 'rgba(224,242,254,1)')
		g.addColorStop(0.45, 'rgba(94,234,212,0.85)')
		g.addColorStop(1, 'rgba(56,189,248,0)')
		c.fillStyle = g
		c.fillRect(0, 0, 14, 14)
		t.refresh()
	}
}

function isNearWaterSurface(px, py, pad = 0) {
	for (const z of HO_NGUYET_LAYOUT.shallowZones) {
		const dx = (px - z.x) / (z.rx + pad)
		const dy = (py - z.y) / (z.ry + pad)
		if (dx * dx + dy * dy <= 1) return true
	}
	const ha = HO_NGUYET_LAYOUT.heartAltar
	const hdx = (px - ha.x) / (210 + pad)
	const hdy = (py - ha.y) / (125 + pad)
	if (hdx * hdx + hdy * hdy <= 1) return true
	const wc = HO_NGUYET_LAYOUT.waterCurrent
	if (Math.abs(px - wc.x) <= wc.w / 2 + pad && Math.abs(py - wc.y) <= wc.h / 2 + pad) return true
	const pier = HO_NGUYET_LAYOUT.pier
	if (pad > 0 && Math.hypot(px - pier.x, py - (pier.y + 42)) <= 110 + pad) return true
	// Hai dòng sông dọc của TangKinhCacScene: [5392..5552], [7456..7648]
	const sway = Math.sin(py * 0.0022) * 10
	if (Math.abs(px - (5472 + sway)) <= 80 + pad) return true
	if (Math.abs(px - (7552 + sway)) <= 96 + pad) return true
	return false
}

// Pool particle & ánh trăng nhẹ cho riêng Hồ Nguyệt — 100% Camera Culling để giữ FPS mượt
function attachHoNguyetAmbientVfx(scene) {
	ensureHoNguyetAmbientTextures(scene)

	const inCam = (cam, x, y, pad = 120) => {
		const v = cam.worldView
		return x >= v.x - pad && x <= v.x + v.width + pad && y >= v.y - pad && y <= v.y + v.height + pad
	}

	// Pool 1: Gợn sóng lấp lánh trên Đầm Sen, Ven Đảo Trăng & Tâm Hồ
	const basins = [
		{ x: 5940, y: 7280, rx: 132, ry: 74 }, // Đầm Sen
		{ x: 4120, y: 7040, rx: 102, ry: 60 }, // Ven Đảo Trăng
		{ x: 7920, y: 7040, rx: 196, ry: 112 }, // Tâm Hồ
		{ x: 6780, y: 7800, rx: 165, ry: 44 }, // Dòng nước đẩy Thác Ngân Hà
	]
	const waveBars = []
	const waveGlints = []
	for (let i = 0; i < 16; i++) {
		const b = basins[i % basins.length]
		const ang = (i * 2.399) % (Math.PI * 2)
		const rad = 0.25 + ((i * 37) % 68) / 100
		const ax = b.x + Math.cos(ang) * b.rx * rad
		const ay = b.y + Math.sin(ang) * b.ry * rad
		const bar = scene.add
			.rectangle(ax, ay, 22 + (i % 3) * 10, 3, i % 2 ? 0x7dd3fc : 0xe0f2fe, 0.42)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(4.2)
			.setVisible(false)
		waveBars.push({ spr: bar, ax, ay, ph: i * 0.9, drift: 10 + (i % 3) * 4 })
	}
	for (let i = 0; i < 12; i++) {
		const b = basins[i % basins.length]
		const ang = (i * 1.9 + 0.6) % (Math.PI * 2)
		const rad = 0.18 + ((i * 53) % 72) / 100
		const ax = b.x + Math.cos(ang) * b.rx * rad
		const ay = b.y + Math.sin(ang) * b.ry * rad
		const dot = scene.add
			.circle(ax, ay, 2.2 + (i % 2) * 0.9, 0xe0f2fe, 0.78)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(4.3)
			.setVisible(false)
		waveGlints.push({ spr: dot, ax, ay, ph: i * 1.37 })
	}

	// Pool 2: 12 vòng sóng loang tái sử dụng (bơi / chạy sát bờ / Ngự Kiếm lướt qua nước)
	const ripplePool = []
	for (let i = 0; i < 12; i++) {
		const r = scene.add
			.ellipse(0, 0, 24, 9, 0xbae6fd, 0.14)
			.setStrokeStyle(1.8, 0xe0f2fe, 0.8)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(4.5)
			.setVisible(false)
		ripplePool.push({ spr: r, active: false, t: 0, dur: 0.6, maxScale: 2.3, x: 0, y: 0 })
	}
	const spawnRipple = (x, y, { maxScale = 2.3, dur = 0.62, color = 0xe0f2fe, alpha = 0.82 } = {}) => {
		const slot = ripplePool.find((s) => !s.active) || ripplePool[0]
		slot.active = true
		slot.t = 0
		slot.dur = dur
		slot.maxScale = maxScale
		slot.x = x
		slot.y = y
		slot.spr
			.setPosition(x, y)
			.setScale(0.65)
			.setStrokeStyle(1.8, color, alpha)
			.setAlpha(alpha)
			.setDepth(Math.max(4.4, y - 2))
			.setVisible(true)
	}

	// Pool 3: Đom đóm xanh ngọc ban đêm (ẩn hoàn toàn ban ngày & ngoài camera)
	const fireflyAnchors = [
		{ x: 4704, y: 6220 },
		{ x: 5940, y: 7260 },
		{ x: 4120, y: 7020 },
		{ x: 6020, y: 6880 },
		{ x: 7920, y: 7020 },
		{ x: 6920, y: 7800 },
	]
	const fireflies = []
	for (let i = 0; i < 24; i++) {
		const an = fireflyAnchors[i % fireflyAnchors.length]
		const ax = an.x + (((i * 73) % 240) - 120)
		const ay = an.y + (((i * 59) % 160) - 96)
		const sp = scene.add
			.image(ax, ay, 'hn_firefly_dot')
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(940)
			.setScale(0.75 + (i % 3) * 0.28)
			.setVisible(false)
		fireflies.push({ spr: sp, ax, ay, ph: i * 1.13, rx: 14 + (i % 4) * 5, ry: 8 + (i % 3) * 4 })
	}

	// Pool 4: Tia phản sáng mảnh từ 3 trụ đá ánh trăng (chỉ hiện ban đêm, cull theo vị trí trụ)
	const pillarRays = []
	for (const mp of HO_NGUYET_LAYOUT.moonPillars) {
		const rays = []
		for (let k = -1; k <= 1; k++) {
			const ray = scene.add
				.rectangle(mp.x + k * 14, mp.y - 62, k === 0 ? 5 : 3, k === 0 ? 152 : 122, k === 0 ? 0xe0f2fe : 0x7dd3fc, 0.28)
				.setOrigin(0.5, 0.85)
				.setAngle(k * 12)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(mp.y + 4)
				.setVisible(false)
			rays.push({ spr: ray, k })
		}
		const reflect = scene.add
			.ellipse(mp.x, mp.y + 8, 92, 18, 0x7dd3fc, 0.24)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(4.4)
			.setVisible(false)
		pillarRays.push({ mp, rays, reflect })
	}

	// Pool 5: Sương mỏng trôi chậm ngang mặt nước ban đêm
	const mistAnchors = [
		{ x: 5940, y: 7260 }, { x: 5940, y: 7330 },
		{ x: 4120, y: 7030 }, { x: 4120, y: 7090 },
		{ x: 6020, y: 6930 }, { x: 6920, y: 7820 },
		{ x: 7920, y: 6990 }, { x: 7920, y: 7075 },
		{ x: 4704, y: 6290 }, { x: 7180, y: 7860 },
	]
	const mists = mistAnchors.map((a, i) => {
		const sp = scene.add
			.image(a.x, a.y, 'hn_water_mist')
			.setAlpha(0.18)
			.setScale(1.15 + (i % 3) * 0.28, 0.9 + (i % 2) * 0.2)
			.setDepth(880)
			.setVisible(false)
		return { spr: sp, ax: a.x, ay: a.y, spd: 8 + (i % 3) * 4, span: 110 + (i % 2) * 45, ph: i * 1.4 }
	})

	let isNight = (scene.__worldPhase || 'morning') === 'night'
	const onPhase = ({ phase } = {}) => {
		isNight = phase === 'night'
	}
	scene.events.on('world-time-weather', onPhase)

	const onTick = (time, delta) => {
		const cam = scene.cameras?.main
		if (!cam) return
		const t = (time || 0) * 0.001
		const dt = Math.min(delta || 16, 100) / 1000

		for (let i = 0; i < waveBars.length; i++) {
			const b = waveBars[i]
			const vis = inCam(cam, b.ax, b.ay, 120)
			if (!vis) {
				if (b.spr.visible) b.spr.setVisible(false)
				continue
			}
			const x = b.ax + Math.sin(t * 1.1 + b.ph) * b.drift
			const a = (isNight ? 0.42 : 0.28) + Math.sin(t * 2.2 + b.ph) * 0.14
			b.spr.setPosition(x, b.ay).setAlpha(Math.max(0.08, a)).setVisible(true)
		}

		for (let i = 0; i < waveGlints.length; i++) {
			const gl = waveGlints[i]
			if (!inCam(cam, gl.ax, gl.ay, 110)) {
				if (gl.spr.visible) gl.spr.setVisible(false)
				continue
			}
			const pulse = Math.max(0, Math.sin(t * 3.4 + gl.ph))
			const show = pulse > 0.18
			gl.spr.setVisible(show)
			if (show) {
				gl.spr.setAlpha(pulse * (isNight ? 0.92 : 0.68)).setScale(0.6 + pulse * 0.65)
			}
		}

		for (let i = 0; i < ripplePool.length; i++) {
			const r = ripplePool[i]
			if (!r.active) continue
			r.t += dt
			if (r.t >= r.dur) {
				r.active = false
				r.spr.setVisible(false)
				continue
			}
			if (!inCam(cam, r.x, r.y, 110)) {
				r.spr.setVisible(false)
				continue
			}
			const k = r.t / r.dur
			r.spr.setScale(0.65 + (r.maxScale - 0.65) * k).setAlpha((1 - k) * 0.78).setVisible(true)
		}

		for (let i = 0; i < fireflies.length; i++) {
			const f = fireflies[i]
			if (!isNight || !inCam(cam, f.ax, f.ay, 110)) {
				if (f.spr.visible) f.spr.setVisible(false)
				continue
			}
			const fx = f.ax + Math.sin(t * 0.9 + f.ph) * f.rx
			const fy = f.ay + Math.cos(t * 1.25 + f.ph * 1.3) * f.ry
			const a = 0.25 + 0.7 * Math.max(0, Math.sin(t * 2.6 + f.ph))
			f.spr.setPosition(fx, fy).setAlpha(a).setVisible(true)
		}

		for (let i = 0; i < pillarRays.length; i++) {
			const p = pillarRays[i]
			const vis = isNight && inCam(cam, p.mp.x, p.mp.y, 190)
			if (!vis) {
				if (p.reflect.visible) p.reflect.setVisible(false)
				for (const r of p.rays) if (r.spr.visible) r.spr.setVisible(false)
				continue
			}
			const active = hoNguyetSecret.isPillarActive(p.mp.id)
			const baseA = active ? 0.42 : 0.22
			for (const r of p.rays) {
				const pulse = 0.75 + Math.sin(t * 2.2 + i + r.k * 0.9) * 0.25
				r.spr.setAlpha(baseA * pulse).setVisible(true)
			}
			p.reflect.setAlpha(baseA * (0.7 + Math.sin(t * 2.8 + i) * 0.25)).setScale(0.92 + Math.sin(t * 1.9 + i) * 0.08, 1).setVisible(true)
		}

		for (let i = 0; i < mists.length; i++) {
			const m = mists[i]
			if (!isNight || !inCam(cam, m.ax, m.ay, 240)) {
				if (m.spr.visible) m.spr.setVisible(false)
				continue
			}
			const mx = m.ax + Math.sin(t * 0.24 + m.ph) * m.span
			const a = 0.14 + Math.sin(t * 0.65 + m.ph) * 0.06
			m.spr.setPosition(mx, m.ay).setAlpha(Math.max(0.06, a)).setVisible(true)
		}
	}

	scene.events.on('update', onTick)
	scene.events.once('shutdown', () => {
		scene.events.off('update', onTick)
		scene.events.off('world-time-weather', onPhase)
		waveBars.forEach((b) => b.spr.destroy())
		waveGlints.forEach((g) => g.spr.destroy())
		ripplePool.forEach((r) => r.spr.destroy())
		fireflies.forEach((f) => f.spr.destroy())
		pillarRays.forEach((p) => { p.rays.forEach((r) => r.spr.destroy()); p.reflect.destroy() })
		mists.forEach((m) => m.spr.destroy())
	})

	return { spawnRipple }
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

	// 2. Hồ Nguyệt xanh sẫm uốn cong nhiều thùy tự nhiên (Bến Nguyệt, Đầm Sen, Đảo Trăng, Tâm Hồ) + hoa sen hồng & sương mỏng
	const swGraphics = scene.add.graphics().setDepth(3.6)
	const drawCurvedBasin = (cx, cy, rx, ry) => {
		const lobes = [
			[0, 0, rx, ry],
			[-rx * 0.44, ry * 0.16, rx * 0.64, ry * 0.8],
			[rx * 0.46, -ry * 0.14, rx * 0.6, ry * 0.76],
		]
		swGraphics.fillStyle(0x26463b, 0.52)
		for (const [ox, oy, lr, ly] of lobes) swGraphics.fillEllipse(cx + ox, cy + oy, lr * 2 + 44, ly * 2 + 34)
		swGraphics.fillStyle(0x3f544a, 0.84)
		for (const [ox, oy, lr, ly] of lobes) swGraphics.fillEllipse(cx + ox, cy + oy, lr * 2 + 20, ly * 2 + 16)
		swGraphics.fillStyle(0x1f596f, 0.96)
		for (const [ox, oy, lr, ly] of lobes) swGraphics.fillEllipse(cx + ox, cy + oy, lr * 2 + 2, ly * 2 + 2)
		swGraphics.fillStyle(0x102e42, 0.96)
		for (const [ox, oy, lr, ly] of lobes) swGraphics.fillEllipse(cx + ox, cy + oy + 3, lr * 1.58, ly * 1.48)
		swGraphics.fillStyle(0x7dd3fc, 0.16)
		swGraphics.fillEllipse(cx - rx * 0.2, cy - ry * 0.22, rx * 0.95, ry * 0.34)
	}
	for (const sz of HO_NGUYET_LAYOUT.shallowZones) {
		drawCurvedBasin(sz.x, sz.y, sz.rx + 18, sz.ry + 14)
	}
	// Mặt hồ lớn quanh Tâm Hồ
	drawCurvedBasin(HO_NGUYET_LAYOUT.heartAltar.x, HO_NGUYET_LAYOUT.heartAltar.y, 198, 126)

	// Đảo đá tròn nhỏ giữa Đảo Trăng (r ≈ 92px) nổi giữa mặt nước tối + bóng phản chiếu 3 trụ đá cổ ngữ
	const isl = HO_NGUYET_LAYOUT.shallowZones[1]
	if (isl) {
		swGraphics.fillStyle(0x2d4e43, 0.92)
		swGraphics.fillEllipse(isl.x, isl.y, 184, 108)
		swGraphics.fillStyle(0x476856, 0.92)
		swGraphics.fillEllipse(isl.x, isl.y - 4, 154, 86)
		swGraphics.fillStyle(0x6b7c72, 0.88)
		swGraphics.fillEllipse(isl.x, isl.y - 6, 114, 62)
		if (scene.textures.exists('hn_moon_pillar_night')) {
			for (const [ox, oy, sc] of [[-48, -20, 0.56], [0, -34, 0.64], [48, -20, 0.56]]) {
				const px = isl.x + ox, py = isl.y + oy
				// Bóng phản chiếu ngược mờ xanh ngọc trên mặt nước
				const ref = scene.add.image(px, py + 24, 'hn_moon_pillar_night')
					.setOrigin(0.5, 0)
					.setScale(sc, sc * 0.68)
					.setFlipY(true)
					.setTint(0x67e8f9)
					.setAlpha(0.32)
					.setBlendMode(Phaser.BlendModes.ADD)
					.setDepth(3.9)
				const pTop = scene.add.image(px, py, 'hn_moon_pillar_night')
					.setOrigin(0.5, 1)
					.setScale(sc)
					.setDepth(py + 6)
				addWarmGlow(scene, px, py - 24, 34, 0x38bdf8, 0.30)
				scene.cullables?.push?.(ref, pTop)
			}
		}
	}

	// Dòng nước đẩy nhẹ ở Thác Ngân Hà dẫn tới cửa Thủy Động + vòng bọt trắng đồng tâm
	const wc = HO_NGUYET_LAYOUT.waterCurrent
	swGraphics.fillStyle(0x1b526e, 0.85)
	swGraphics.fillRoundedRect(wc.x - wc.w / 2, wc.y - wc.h / 2, wc.w, wc.h, 36)
	swGraphics.fillStyle(0x7dd3fc, 0.25)
	swGraphics.fillRoundedRect(wc.x - wc.w / 2 + 18, wc.y - wc.h / 2 + 14, wc.w - 36, wc.h - 28, 28)
	const wfFoam = scene.add.ellipse(wc.x + 88, wc.y + 8, 96, 34, 0xe0f2fe, 0.14).setStrokeStyle(2.5, 0xe0f2fe, 0.72).setDepth(4.1)
	scene.tweens.add({ targets: wfFoam, scaleX: 1.45, scaleY: 1.38, alpha: 0, duration: 1500, repeat: -1 })
	addSign(scene, wc.x, wc.y - wc.h / 2 - 8, '🌊 Thác Ngân Hà → Thủy Động', '#7dd3fc')
	scene.cullables?.push?.(swGraphics, wfFoam)

	for (const hl of HO_NGUYET_LAYOUT.glowLotuses) {
		const lk = scene.textures.exists('vid_pink_lotus') ? 'vid_pink_lotus' : 'hn_glow_lotus'
		if (!scene.textures.exists(lk)) continue
		const sp = scene.add.image(hl.x, hl.y, lk).setOrigin(0.5, 0.75).setScale(lk === 'vid_pink_lotus' ? 1.05 : 0.84).setDepth(hl.y)
		addWarmGlow(scene, hl.x, hl.y - 16, 36, 0x67e8f9, 0.22)
		scene.tweens.add({ targets: sp, y: hl.y - 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		scene.cullables?.push?.(sp)
	}

	// 3. Bến Nguyệt (đình gỗ đèn ấm bên trái + cầu tàu gỗ + 3–4 thuyền gỗ neo dọc bờ nước tối)
	const pier = HO_NGUYET_LAYOUT.pier
	const pierWater = scene.add.graphics().setDepth(3.5)
	pierWater.fillStyle(0x26463b, 0.56); pierWater.fillEllipse(pier.x + 12, pier.y + 84, 380, 178)
	pierWater.fillStyle(0x1f596f, 0.94); pierWater.fillEllipse(pier.x + 12, pier.y + 88, 336, 148)
	pierWater.fillStyle(0x102e42, 0.95); pierWater.fillEllipse(pier.x + 18, pier.y + 92, 268, 112)
	scene.cullables?.push?.(pierWater)
	if (scene.textures.exists('tk_dec_lantern_tall')) {
		for (const side of [-1, 1]) {
			const lx = pier.x + side * 88, ly = pier.y + 8
			const ln = scene.add.image(lx, ly, 'tk_dec_lantern_tall').setOrigin(0.5, 1).setScale(0.88).setDepth(ly)
			addWarmGlow(scene, lx, ly - 52, 54, 0xffbe5c, 0.32)
			scene.cullables?.push?.(ln)
		}
	}
	if (scene.textures.exists('hn_pier_ben_nguyet')) {
		addContactShadow(scene, pier.x, pier.y + 4, 192, 34, 4)
		scene.add.image(pier.x, pier.y, 'hn_pier_ben_nguyet').setOrigin(0.5, 0.65).setScale(1.0).setDepth(9)
	}
	// 2 thuyền gỗ phụ neo gần bến tăng sinh khí đúng video tham chiếu
	if (scene.textures.exists('hn_wooden_boat')) {
		for (const [bx, by, sc, fl] of [[pier.x + 106, pier.y + 96, 0.86, true], [pier.x - 104, pier.y + 104, 0.82, false]]) {
			const mb = scene.add.image(bx, by, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(sc).setFlipX(fl).setDepth(by)
			scene.tweens.add({ targets: mb, y: by - 4, duration: 1500 + (fl ? 250 : 0), yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			scene.cullables?.push?.(mb)
		}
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
		// Bóng phản chiếu ánh sáng ngược dưới trụ đá Cổ Ngữ trên mặt hồ
		const refl = scene.textures.exists('hn_moon_pillar_night')
			? scene.add.image(mp.x, mp.y + 6, 'hn_moon_pillar_night').setOrigin(0.5, 0).setScale(0.95, 0.56).setFlipY(true).setTint(0x7dd3fc).setAlpha(active ? 0.34 : 0.14).setBlendMode(Phaser.BlendModes.ADD).setDepth(3.9)
			: null
		const tag = addSign(scene, mp.x, mp.y - 122, active ? `✓ Trụ ${mp.word}` : `Trụ Đá Ánh Trăng`, active ? '#7dd3fc' : '#cbd5e1')
		const glow = scene.add.circle(mp.x, mp.y - 54, 42, 0x38bdf8, 0.25).setBlendMode(Phaser.BlendModes.ADD).setDepth(mp.y - 1).setVisible(active)
		pillarNodes.push({ mp, spr, tag, glow, refl })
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
			n.refl?.setAlpha(lit ? 0.36 : 0.12)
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

	// 11. Hiệu ứng môi trường thủy vực liên tục (Camera Culling) + vòng sóng loang pool
	const ambientVfx = attachHoNguyetAmbientVfx(scene)

	// 12. Vòng update thủy vực: bơi nước nông, sóng bờ/Ngự Kiếm, dòng nước đẩy, phục kích Thủy Quỷ & bong bóng thoại NPC
	const swimBadge = scene.add
		.text(640, 646, '🏊 Đang bơi nước nông', { fontFamily: '"Noto Serif", serif', fontSize: '13px', fontStyle: 'bold', color: '#e0f2fe', backgroundColor: 'rgba(12,74,110,0.88)', padding: { x: 10, y: 4 } })
		.setOrigin(0.5, 1)
		.setScrollFactor(0)
		.setDepth(9170)
		.setVisible(false)
	let rippleCd = 0
	let bubbleCd = 6
	let lastPx = scene.player?.x ?? 0
	let lastPy = scene.player?.y ?? 0
	scene.__hoNguyetUpdate = (dt) => {
		if (!scene.player) return
		const px = scene.player.x
		const py = scene.player.y
		const moved = Math.hypot(px - lastPx, py - lastPy) > 0.5
		lastPx = px
		lastPy = py
		const inShallow = !scene.isFlyingSword && HO_NGUYET_LAYOUT.shallowZones.some((z) => {
			const dx = (px - z.x) / z.rx
			const dy = (py - z.y) / z.ry
			return dx * dx + dy * dy <= 1
		})
		const flyingOverWater = Boolean(scene.isFlyingSword) && isNearWaterSurface(px, py, 16)
		const nearShore = !inShallow && !scene.isFlyingSword && moved && isNearWaterSurface(px, py, 68)
		swimBadge.setVisible(inShallow)
		rippleCd -= dt
		if (rippleCd <= 0) {
			if (flyingOverWater && moved) {
				rippleCd = 0.18
				ambientVfx.spawnRipple(px, py + 8, { maxScale: 2.9, dur: 0.52, color: 0x7dd3fc, alpha: 0.9 })
				ambientVfx.spawnRipple(px, py + 8, { maxScale: 1.9, dur: 0.36, color: 0xe0f2fe, alpha: 0.86 })
			} else if (inShallow) {
				rippleCd = 0.34
				ambientVfx.spawnRipple(px, py + 2, { maxScale: 2.25, dur: 0.6, color: 0xe0f2fe, alpha: 0.78 })
			} else if (nearShore) {
				rippleCd = 0.42
				ambientVfx.spawnRipple(px, py + 6, { maxScale: 1.75, dur: 0.55, color: 0x7dd3fc, alpha: 0.55 })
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
