// Hệ thống VFX Võ hiệp Thủy mặc & Pixel Art Điện ảnh (Object Pooling toàn bộ)
import Phaser from 'phaser'

import { GAME_W, GAME_H, GROUND_Y } from './config'
import { PIXELFX_TIMING } from './pixelfxTiming'
import { hexToInt } from './characters'
import audio from './audio'

const PX = 4
const MAX_GLOW_PARTS = 340
const MAX_INK_PARTS = 180
const MAX_SLASHES = 12
const MAX_TEXTS = 18
const MAX_WAVES = 6
const MAX_SWORDS = 16
const MAX_GHOSTS = 22
const MAX_FLASH = 10
const MAX_ATLAS_SPRITES = 24
const DEG = Math.PI / 180

// Toàn bộ 20 sprite-sheet atlas xuất từ patch-gg/pixelfx trong public/vfx/
export const VFX_ATLASES = Object.entries(PIXELFX_TIMING).map(([name, cfg]) => ({
	name,
	fps: cfg.fps,
	start: cfg.start,
	end: cfg.end,
	repeat: cfg.repeat,
}))

const snap = (v, g = PX) => Math.round(v / g) * g

function makeTextures(scene) {
	const T = scene.textures

	if (!T.exists('px')) {
		const t = T.createCanvas('px', 4, 4)
		t.context.fillStyle = '#fff'
		t.context.fillRect(0, 0, 4, 4)
		t.refresh()
	}

	// Giọt mực loang (dùng cho hạt bụi mực tung tóe & máu mực)
	if (!T.exists('ink_drop')) {
		const t = T.createCanvas('ink_drop', 14, 14)
		const c = t.context
		c.fillStyle = '#ffffff'
		c.beginPath()
		c.arc(7, 7, 5, 0, Math.PI * 2)
		c.fill()
		c.fillRect(2, 5, 3, 2)
		c.fillRect(9, 2, 3, 3)
		c.fillRect(9, 9, 2, 3)
		t.refresh()
	}

	// Cánh hoa đào pixel art (cho Nữ Hiệp)
	if (!T.exists('petal')) {
		const t = T.createCanvas('petal', 10, 8)
		const c = t.context
		c.fillStyle = '#ff9be0'
		c.fillRect(2, 1, 6, 6)
		c.fillRect(1, 2, 8, 4)
		c.fillStyle = '#ffd9f5'
		c.fillRect(3, 2, 4, 3)
		c.fillStyle = '#e04fb8'
		c.fillRect(2, 5, 3, 2)
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	}

	// Lá trúc rơi theo gió
	if (!T.exists('bamboo_leaf')) {
		const t = T.createCanvas('bamboo_leaf', 22, 8)
		const c = t.context
		c.fillStyle = '#ffffff'
		c.beginPath()
		c.moveTo(0, 4)
		c.quadraticCurveTo(11, 0, 22, 4)
		c.quadraticCurveTo(11, 8, 0, 4)
		c.fill()
		t.refresh()
	}

	// Đám sương mù mềm trôi lờ lững
	if (!T.exists('mist_wisp')) {
		const t = T.createCanvas('mist_wisp', 280, 96)
		const c = t.context
		for (let i = 0; i < 6; i++) {
			const cx = 65 + i * 30
			const cy = 48 + Math.sin(i * 1.4) * 12
			const r = 46 + (i % 3) * 14
			const g = c.createRadialGradient(cx, cy, 4, cx, cy, r)
			g.addColorStop(0, 'rgba(236,243,240,0.42)')
			g.addColorStop(0.55, 'rgba(224,235,232,0.18)')
			g.addColorStop(1, 'rgba(224,235,232,0)')
			c.fillStyle = g
			c.fillRect(cx - r, cy - r, r * 2, r * 2)
		}
		t.refresh()
	}

	// Linh kiếm bay (Vạn Kiếm Quy Tông)
	if (!T.exists('flying_sword')) {
		const t = T.createCanvas('flying_sword', 32, 10)
		const c = t.context
		// chuôi + đốc kiếm vàng
		c.fillStyle = '#ffe38a'
		c.fillRect(1, 4, 6, 2)
		c.fillRect(7, 2, 2, 6)
		// lưỡi kiếm sắc rực sáng
		c.fillStyle = '#7fe3ff'
		c.fillRect(9, 3, 18, 4)
		c.fillRect(27, 4, 4, 2)
		c.fillStyle = '#ffffff'
		c.fillRect(9, 4, 20, 2)
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	}

	// Sóng kiếm khí / đao khí lưỡi liềm sắc bén viền mực
	if (!T.exists('blade_wave')) {
		const W = 38
		const H = 60
		const t = T.createCanvas('blade_wave', W, H)
		const c = t.context
		for (let y = 0; y < H; y++) {
			for (let x = 0; x < W; x++) {
				const dOut = Math.hypot((x - 7) * 0.92, y - 29.5)
				const dIn = Math.hypot((x - 0) * 0.85, y - 29.5)
				if (dOut <= 28.5 && dIn > 22.5) {
					const edge = 28.5 - dOut
					const inner = dIn - 22.5
					if (inner < 2.2) c.fillStyle = '#14171f' // viền mực phía sau lưỡi
					else if (edge < 3.2) c.fillStyle = '#ffffff' // cạnh lưỡi sáng lóe
					else c.fillStyle = '#d4f3ff'
					c.fillRect(x, y, 1, 1)
				}
			}
		}
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	}

	// Vòng xoáy Thái Cực thủy mặc (Đạo Sĩ)
	if (!T.exists('taiji')) {
		const S = 112
		const R = 48
		const cx = S / 2
		const cy = S / 2
		const t = T.createCanvas('taiji', S, S)
		const c = t.context
		// hào quang vàng ngoài vòng
		const gl = c.createRadialGradient(cx, cy, R - 6, cx, cy, R + 8)
		gl.addColorStop(0, 'rgba(255,217,90,0.95)')
		gl.addColorStop(1, 'rgba(255,217,90,0)')
		c.fillStyle = gl
		c.beginPath()
		c.arc(cx, cy, R + 8, 0, Math.PI * 2)
		c.fill()
		// nửa trắng / nửa mực đen
		c.beginPath()
		c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2)
		c.fillStyle = '#f8f5e6'
		c.fill()
		c.beginPath()
		c.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5)
		c.fillStyle = '#12161e'
		c.fill()
		// 2 vòng xoáy nhỏ
		c.beginPath()
		c.arc(cx, cy - R / 2, R / 2, 0, Math.PI * 2)
		c.fillStyle = '#f8f5e6'
		c.fill()
		c.beginPath()
		c.arc(cx, cy + R / 2, R / 2, 0, Math.PI * 2)
		c.fillStyle = '#12161e'
		c.fill()
		// âm dương nhãn
		c.beginPath()
		c.arc(cx, cy - R / 2, 7, 0, Math.PI * 2)
		c.fillStyle = '#12161e'
		c.fill()
		c.beginPath()
		c.arc(cx, cy + R / 2, 7, 0, Math.PI * 2)
		c.fillStyle = '#f8f5e6'
		c.fill()
		// viền cọ mực & vàng
		c.strokeStyle = '#ffd954'
		c.lineWidth = 3
		c.beginPath()
		c.arc(cx, cy, R, 0, Math.PI * 2)
		c.stroke()
		t.refresh()
	}

	// Dải mực loang nền tên chiêu thức thư pháp
	if (!T.exists('ink_ribbon')) {
		const W = 480
		const H = 76
		const t = T.createCanvas('ink_ribbon', W, H)
		const c = t.context
		const g = c.createLinearGradient(0, 0, W, 0)
		g.addColorStop(0, 'rgba(10,12,18,0)')
		g.addColorStop(0.16, 'rgba(12,15,22,0.88)')
		g.addColorStop(0.5, 'rgba(8,10,16,0.92)')
		g.addColorStop(0.84, 'rgba(12,15,22,0.86)')
		g.addColorStop(1, 'rgba(10,12,18,0)')
		c.fillStyle = g
		// nét cọ chính hơi gồ ghề tự nhiên
		c.beginPath()
		c.moveTo(10, 38)
		c.quadraticCurveTo(120, 12, 240, 14)
		c.quadraticCurveTo(360, 10, 470, 34)
		c.quadraticCurveTo(370, 62, 240, 60)
		c.quadraticCurveTo(110, 64, 10, 38)
		c.fill()
		// vệt xước cọ khô & chấm mực
		c.fillStyle = 'rgba(14,17,24,0.7)'
		c.fillRect(42, 16, 110, 4)
		c.fillRect(320, 56, 125, 3)
		for (let i = 0; i < 16; i++) {
			const bx = 50 + (i * 27) % 380
			const by = i % 2 ? 8 + (i % 5) * 2 : 62 + (i % 4) * 2
			c.beginPath()
			c.arc(bx, by, 1.5 + (i % 3), 0, Math.PI * 2)
			c.fill()
		}
		t.refresh()
	}

	// Vòng sáng hồi máu
	if (!T.exists('heal_ring')) {
		const t = T.createCanvas('heal_ring', 140, 44)
		const c = t.context
		c.strokeStyle = '#6bff95'
		c.lineWidth = 4
		c.beginPath()
		c.ellipse(70, 22, 62, 16, 0, 0, Math.PI * 2)
		c.stroke()
		c.strokeStyle = 'rgba(220,255,230,0.9)'
		c.lineWidth = 2
		c.beginPath()
		c.ellipse(70, 22, 52, 12, 0, 0, Math.PI * 1.5)
		c.stroke()
		t.refresh()
	}
}

// Phát hiệu ứng VFX cắt từ video AI (spritesheet ngang nền đen #000000 với BlendModes.ADD).
// Nếu texture chưa được nạp, tự động dùng fallback VFX nước/ánh trăng bằng code Phaser để không báo lỗi thiếu asset.
export function playVideoVfx(scene, key, x, y, options = {}) {
	if (!scene || !scene.add) return null
	const {
		fps = 10,
		scale = 2.2,
		depth = 17.5,
		flipX = false,
		tint = null,
		alpha = 1,
		color = 0x38bdf8,
		accentColor = 0xe0f2fe,
	} = options

	if (key && scene.textures?.exists(key)) {
		const tex = scene.textures.get(key)
		const total = Math.max(1, (tex.frameTotal || 1) - 1)
		const animKey = `${key}_anim`
		if (!scene.anims.exists(animKey)) {
			scene.anims.create({
				key: animKey,
				frames: scene.anims.generateFrameNumbers(key, { start: 0, end: Math.max(0, total - 1) }),
				frameRate: fps,
				repeat: 0,
			})
		}
		const spr = scene.add
			.sprite(x, y, key, 0)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(depth)
			.setScale(scale)
			.setFlipX(flipX)
			.setAlpha(alpha)
		if (tint != null) spr.setTint(tint)
		const safeMs = Math.max(400, Math.round((total / Math.max(1, fps)) * 1000) + 180)
		const timer = scene.time?.delayedCall(safeMs, () => {
			if (spr.active) spr.destroy()
		})
		spr.once('animationcomplete', () => {
			if (timer?.remove) timer.remove()
			if (spr.active) spr.destroy()
		})
		spr.play(animKey)
		return spr
	}

	// Fallback bằng code Phaser (sóng nước & ánh trăng nền trong suốt theo BlendModes.ADD)
	const dir = flipX ? -1 : 1
	const waveG = scene.add.graphics().setPosition(x - dir * 56, y + 6).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD)
	waveG.fillStyle(color, 0.42)
	waveG.fillEllipse(0, 0, 128, 72)
	waveG.fillStyle(accentColor, 0.62)
	waveG.fillEllipse(dir * 16, -8, 86, 42)
	waveG.lineStyle(4, accentColor, 0.95)
	waveG.beginPath()
	waveG.arc(dir * 6, 6, 56, -Math.PI * 0.72, Math.PI * 0.25, false)
	waveG.strokePath()
	scene.tweens.add({
		targets: waveG,
		x: x + dir * 24,
		y: y - 6,
		scaleX: 1.55,
		scaleY: 1.38,
		alpha: 0,
		duration: 720,
		ease: 'Cubic.out',
		onComplete: () => waveG.destroy(),
	})

	// Hai vòng sóng triều lan rộng chồng lớp
	for (const [delay, r, lw, col] of [
		[0, 48, 4, accentColor],
		[110, 62, 3, color],
	]) {
		const ring = scene.add
			.ellipse(x, y + 8, r * 2, r * 0.9, col, 0.16)
			.setStrokeStyle(lw, col, 0.92)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(depth - 0.1)
			.setScale(0.45)
		scene.tweens.add({
			targets: ring,
			scaleX: 1.85,
			scaleY: 1.65,
			alpha: 0,
			delay,
			duration: 680,
			ease: 'Cubic.out',
			onComplete: () => ring.destroy(),
		})
	}

	// Vòm bọt sóng dâng cao
	const foamArc = scene.add
		.ellipse(x, y - 16, 132, 38, accentColor, 0.32)
		.setStrokeStyle(3, accentColor, 0.88)
		.setBlendMode(Phaser.BlendModes.ADD)
		.setDepth(depth + 0.1)
		.setScale(0.55)
	scene.tweens.add({
		targets: foamArc,
		y: y - 54,
		scaleX: 1.48,
		scaleY: 1.28,
		alpha: 0,
		duration: 560,
		ease: 'Sine.out',
		onComplete: () => foamArc.destroy(),
	})

	// Bổ sung vòng cổ ngữ ánh trăng từ atlas sẵn có nếu có
	if (scene.vfx?.playAtlas) {
		scene.vfx.playAtlas('magic-circle-cast', x, y + 36, {
			scale: 1.85,
			originX: 0.5,
			originY: 0.85,
			tint: 0x7dd3fc,
			depth: depth - 0.2,
			blend: Phaser.BlendModes.ADD,
			alpha: 0.72,
		})
	}
	if (scene.vfx?.burst) {
		scene.vfx.burst(x, y, 22, { color: accentColor, speed: 340, size: 1.35, g: 380, up: 140 })
	}
	return waveG
}

export default class VFX {
	constructor(scene) {
		this.scene = scene
		makeTextures(scene)

		// --- pool hạt phát sáng (ADD blend) ---
		this.freeGlow = []
		this.parts = []
		for (let i = 0; i < MAX_GLOW_PARTS; i++) {
			this.freeGlow.push(scene.add.image(0, 0, 'px').setDepth(15).setVisible(false).setBlendMode(Phaser.BlendModes.ADD))
		}

		// --- pool hạt mực / cánh hoa / bụi đất (NORMAL blend) ---
		this.freeInk = []
		for (let i = 0; i < MAX_INK_PARTS; i++) {
			this.freeInk.push(scene.add.image(0, 0, 'ink_drop').setDepth(12.5).setVisible(false))
		}

		// --- pool nét chém mực ---
		this.freeSlashes = []
		this.slashes = []
		for (let i = 0; i < MAX_SLASHES; i++) {
			this.freeSlashes.push(scene.add.graphics().setDepth(14).setVisible(false))
		}

		// --- pool chữ nổi ---
		this.freeTexts = []
		for (let i = 0; i < MAX_TEXTS; i++) {
			this.freeTexts.push(
				scene.add
					.text(0, 0, '', { fontFamily: '"Srisakdi", "Charm", Georgia, serif', fontSize: '36px' })
					.setOrigin(0.5)
					.setDepth(18)
					.setVisible(false)
			)
		}

		// --- pool kiếm khí lưỡi liềm ---
		this.freeWaves = []
		for (let i = 0; i < MAX_WAVES; i++) {
			this.freeWaves.push(scene.add.image(0, 0, 'blade_wave').setDepth(14.5).setVisible(false))
		}

		// --- pool linh kiếm bay (Vạn Kiếm Quy Tông) ---
		this.freeSwords = []
		for (let i = 0; i < MAX_SWORDS; i++) {
			this.freeSwords.push(scene.add.image(0, 0, 'flying_sword').setDepth(14.5).setVisible(false))
		}

		// --- pool tàn ảnh nhân vật (Ghosting / Afterimage) ---
		this.freeGhosts = []
		for (let i = 0; i < MAX_GHOSTS; i++) {
			this.freeGhosts.push(scene.add.image(0, 0, 'px').setOrigin(0.5, 1).setDepth(9.8).setVisible(false))
		}

		// --- pool chớp va chạm ---
		this.freeFlash = []
		for (let i = 0; i < MAX_FLASH; i++) {
			this.freeFlash.push(scene.add.image(0, 0, 'px').setDepth(16).setVisible(false).setBlendMode(Phaser.BlendModes.ADD))
		}

		// --- pool sprite chạy hiệu ứng atlas từ public/vfx/ ---
		this.freeAtlas = []
		for (let i = 0; i < MAX_ATLAS_SPRITES; i++) {
			this.freeAtlas.push(scene.add.sprite(0, 0, 'px').setDepth(15.5).setVisible(false))
		}
		this.registerAtlasAnims()

		// Dải mực thư pháp cho tên chiêu thức
		this.skillRibbon = scene.add.image(0, 0, 'ink_ribbon').setDepth(17.5).setVisible(false)
		// Biểu tượng Thái Cực tái sử dụng
		this.taijiImg = scene.add.image(0, 0, 'taiji').setDepth(13.5).setVisible(false)

		// Lớp tối / xám thủy mặc khi Crit (nằm dưới nhân vật)
		this.dark = scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b0d12).setOrigin(0).setScrollFactor(0).setDepth(9.4).setAlpha(0)
		// Lớp chớp sáng môi trường theo màu chiêu thức
		this.flashOverlay = scene.add
			.rectangle(0, 0, GAME_W, GAME_H, 0xffffff)
			.setOrigin(0)
			.setScrollFactor(0)
			.setDepth(24)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setAlpha(0)
		// Graphics cho vệt chém rạch toàn màn hình (Crit Slash Flash)
		this.screenSlashGfx = scene.add.graphics().setScrollFactor(0).setDepth(25).setVisible(false)

		// Khởi tạo môi trường thủy mặc động: lá trúc rơi + sương mù trôi
		this.initAtmosphere()
		this.hitstopTimer = null
	}

	// Hit-freeze / hitstop đồng bộ theo dữ liệu stop (ms) của pixelfx (dùng CameraJuice để không xung đột zoom)
	hitstop(ms = 90) {
		const dur = Math.max(0, Math.min(165, ms))
		if (dur < 20) return
		clearTimeout(this.hitstopTimer)
		const cam = this.scene.cameras.main
		this.scene.tweens.timeScale = 0.06
		this.scene.anims.globalTimeScale = 0.06
		if (this.scene.camJuice) {
			this.scene.camJuice.pulseZoom(1.035, dur + 40)
		} else if (cam) {
			cam.setZoom(1.028)
		}
		this.hitstopTimer = setTimeout(() => {
			if (!this.scene || !this.scene.sys || !this.scene.sys.isActive()) return
			this.scene.tweens.timeScale = 1
			this.scene.anims.globalTimeScale = 1
			if (!this.scene.camJuice && cam) cam.setZoom(1)
			this.hitstopTimer = null
		}, dur)
	}

	// vết nứt nơi đập đất, mờ dần
	crack(x, y, power = 1) {
		const g = this.scene.add.graphics({ x, y }).setDepth(8.5)
		g.lineStyle(3, 0x1a120c, 0.8)
		for (let i = 0; i < 9; i++) {
			const a = (i / 9) * Math.PI * 2
			const len = Phaser.Math.Between(30, 75) * power
			g.lineBetween(0, 0, Math.cos(a) * len * 0.5 + Phaser.Math.Between(-8, 8), Math.sin(a) * len * 0.1)
			g.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.22)
			g.strokePath()
		}
		this.scene.tweens.add({ targets: g, alpha: 0, delay: 900, duration: 700, onComplete: () => g.destroy() })
	}

	// đòn kết liễu: làm chậm + phóng camera (chạy sau hitstop; Boss finisher đậm chất anime)
	slowmo(ms = 800, { isBossFinisher = false } = {}) {
		const dur = isBossFinisher ? Math.max(ms, 950) : ms
		const scaleK = isBossFinisher ? 0.22 : 0.3
		const zoomTarget = isBossFinisher ? 1.15 : 1.12
		const set = (k, zoom) => {
			if (!this.scene || !this.scene.sys?.isActive?.()) return
			this.scene.tweens.timeScale = this.scene.anims.globalTimeScale = this.scene.time.timeScale = k
			if (this.scene.camJuice) {
				if (zoom > 1) this.scene.camJuice.pulseZoom(zoom, dur - 60)
			} else {
				this.scene.cameras.main.zoomTo(zoom, 160, 'Sine.easeOut', true)
			}
		}
		clearTimeout(this.slowTimer)
		this.slowTimer = setTimeout(() => {
			set(scaleK, zoomTarget)
			if (isBossFinisher) {
				this.screenFlash(0xfde047, 0.34, 280)
				this.scene.battlePostFX?.triggerImpact?.({ chroma: 1.0, shockAmp: 0.018, cx: 0.35, cy: 0.5 })
			}
			this.slowTimer = setTimeout(() => set(1, 1), dur)
		}, isBossFinisher ? 130 : 170)
	}

	// Đòn chí mạng / Tuyệt kỹ: hitstop ngắn + zoom mượt + chớp màn + rung camera (tôn trọng reduceShake)
	ultimateZoomImpact(x, y, { isUlt = false, color = 0xfde047 } = {}) {
		this.hitstop(isUlt ? 115 : 70)
		this.screenFlash(color, isUlt ? 0.32 : 0.16, isUlt ? 240 : 140)
		this.shake(isUlt ? 0.017 : 0.009, isUlt ? 260 : 160)
		this.burst(x, y, isUlt ? 26 : 14, { color, speed: isUlt ? 460 : 310, size: isUlt ? 1.5 : 1.1, g: 240, up: 90 })
		const cam = this.scene?.cameras?.main
		const cx = cam ? Phaser.Math.Clamp((x - (cam.scrollX || 0)) / 1280, 0.08, 0.92) : 0.5
		const cy = Phaser.Math.Clamp(y / 720, 0.08, 0.92)
		this.scene.battlePostFX?.triggerImpact?.({
			chroma: isUlt ? 0.95 : 0.45,
			shockAmp: isUlt ? 0.016 : 0.008,
			cx,
			cy,
		})
		if (this.scene.camJuice) {
			this.scene.camJuice.pulseZoom(isUlt ? 1.12 : 1.06, isUlt ? 290 : 190)
			this.scene.camJuice.addTrauma(isUlt ? 0.78 : 0.42, { tilt: isUlt ? 0.014 : 0.007 })
			return
		}
		let reduceShake = false
		try {
			reduceShake = Boolean(JSON.parse(localStorage.getItem('kktv_settings_v1') || '{}').reduceShake)
		} catch { /* ignore */ }
		if (reduceShake || !cam) return
		clearTimeout(this.ultZoomTimer)
		try {
			cam.zoomTo(isUlt ? 1.12 : 1.06, 120, 'Sine.easeOut', true)
			this.ultZoomTimer = setTimeout(() => {
				if (!this.scene || !this.scene.sys || !this.scene.sys.isActive()) return
				try {
					this.scene.cameras?.main?.zoomTo(1, 220, 'Sine.easeInOut', true)
				} catch { /* ignore */ }
				this.ultZoomTimer = null
			}, isUlt ? 260 : 180)
		} catch { /* ignore */ }
	}

	clearHitstop() {
		clearTimeout(this.slowTimer)
		clearTimeout(this.ultZoomTimer)
		this.ultZoomTimer = null
		if (this.scene?.time) this.scene.time.timeScale = 1
		clearTimeout(this.hitstopTimer)
		this.hitstopTimer = null
		if (this.scene && this.scene.tweens) this.scene.tweens.timeScale = 1
		if (this.scene && this.scene.anims) this.scene.anims.globalTimeScale = 1
		if (this.scene?.camJuice) {
			this.scene.camJuice.reset()
		} else {
			this.scene?.cameras?.main?.zoomEffect?.reset?.()
			if (this.scene && this.scene.cameras?.main) this.scene.cameras.main.setZoom(1)
		}
		this.scene?.battlePostFX?.reset?.()
	}

	// Khiên chắn đỡ đòn (Parry) dùng holy/divine-shield + tia X vàng kim impacts/parry
	parryShield(x, feetY, dir = 1) {
		const meta = PIXELFX_TIMING['divine-shield']
		this.playAtlas('divine-shield', x + dir * 10, feetY + 4, {
			scale: 2.9,
			originX: meta.originX,
			originY: meta.originY,
			depth: 16.2,
			blend: Phaser.BlendModes.ADD,
		})
		const pm = PIXELFX_TIMING['parry-clash']
		if (pm && this.scene.textures.exists('vfx_parry-clash')) {
			this.playAtlas('parry-clash', x + dir * 32, feetY - 62, {
				flipX: dir < 0,
				scale: 1.9,
				originX: pm.originX,
				originY: pm.originY,
				depth: 17,
				blend: Phaser.BlendModes.ADD,
			})
		} else {
			this.playAtlas('hit-spark', x + dir * 28, feetY - 82, {
				scale: 2.0,
				originX: 0.5,
				originY: 0.5,
				tint: 0xffe680,
				depth: 16.5,
				blend: Phaser.BlendModes.ADD,
			})
		}
		this.burst(x + dir * 35, feetY - 100, 26, { color: 0xffe680, speed: 480, life: 0.45, size: 1.5 })
		this.screenFlash(0xffe680, 0.24, 180)
		this.hitstop(meta.hitstopMs)
		this.shake(meta.shakeAmp, meta.shakeMs)
		this.skillName(x + dir * 45, feetY - 245, 'ĐỠ ĐÒN PHẢN CÔNG!', '#ffe680', dir, '🛡 PARRY!')
	}

	// Phát đúng chiêu thức pixelfx của từng Tướng & Boss (trả về Promise ở thời điểm trúng đòn)
	async playSkillMove(skill, attacker, target, { crit = false } = {}) {
		const fx = skill?.fx || 'double-slash'
		const meta = PIXELFX_TIMING[fx] || PIXELFX_TIMING['double-slash']
		const tint = hexToInt(skill?.color || attacker.skillColor)
		const dir = attacker.dir
		const ax = attacker.sprite.x
		const ay = attacker.centerY - 8
		const tx = target.sprite.x
		const ty = target.centerY
		const tFeet = target.feetY
		const wait = (ms) => new Promise((r) => this.scene.time.delayedCall(ms, r))

		if (fx === 'energy-disc') {
			// Kiếm Khách Combo 2: Vạn Kiếm Quy Tông + đĩa kiếm khí bay sang mục tiêu
			await this.swordBarrage(ax, ay, tx, ty, { dir, crit, tint })
		} else if (fx === 'dash-strike') {
			// Kiếm Khách Tuyệt kỹ: Nhất Kiếm Đoạt Hồn (moves/dash-strike)
			this.playAtlas('dash-strike', tx - dir * 55, tFeet + 8, {
				flipX: dir < 0,
				scale: crit ? 2.45 : 2.15,
				originX: meta.originX,
				originY: meta.originY,
				tint: 0xdcf4ff,
				depth: 16,
			})
			this.slash(tx, ty, { dir, crit: true, color: 0xffd34a, mode: 'diag_down', scale: 1.2 })
			await wait(meta.hitMs)
		} else if (fx === 'double-slash') {
			// Kiếm Khách Combo 1: Song Kiếm Hợp Bích (melee/double-slash tông xanh)
			this.playAtlas('double-slash', tx - dir * 20, ty, {
				flipX: dir < 0,
				scale: crit ? 2.35 : 2.0,
				originX: 0.5,
				originY: 0.5,
				tint,
				depth: 16,
			})
			this.slash(tx - dir * 25, ty, { dir, crit, color: tint, mode: 'diag_up', scale: 1.0 })
			await wait(meta.hitMs)
		} else if (fx === 'heal-aoe') {
			// Đạo Sĩ Combo 1: Thái Cực Hộ Thể (holy/halo + holy/heal-aoe + Thái Cực)
			this.playAtlas('halo', attacker.sprite.x, attacker.feetY - attacker.charHeight + 12, {
				scale: 2.3,
				originX: 0.5,
				originY: 0.5,
				depth: 15.8,
				blend: Phaser.BlendModes.ADD,
			})
			this.playAtlas('heal-aoe', tx, tFeet + 6, {
				scale: crit ? 1.85 : 1.55,
				originX: meta.originX,
				originY: meta.originY,
				tint: 0xffe680,
				depth: 15.5,
				blend: Phaser.BlendModes.ADD,
			})
			await this.flyDisc(ax + dir * 55, ay, tx - dir * 15, ty, { dir, crit, tint: 0xffd34a })
		} else if (fx === 'magic-circle-cast') {
			// Trận pháp nguyên tố (arcane/magic-circle-cast: tôn trọng màu nguyên tố skill.color)
			this.playAtlas('magic-circle-cast', tx, tFeet + 10, {
				scale: crit ? 1.8 : 1.55,
				originX: meta.originX,
				originY: meta.originY,
				tint: tint || 0xfff0a8,
				depth: 15.8,
				blend: Phaser.BlendModes.ADD,
			})
			this.burst(ax + dir * 40, ay, 14, { color: tint || 0xffe680, speed: 260, life: 0.32 })
			await wait(meta.hitMs)
		} else if (fx === 'lightning-strike') {
			// Đạo Sĩ Tuyệt kỹ: Cửu Tiêu Thần Lôi (lightning/lightning-strike)
			this.playAtlas('lightning-strike', tx, tFeet + 10, {
				scale: crit ? 1.95 : 1.7,
				originX: meta.originX,
				originY: meta.originY,
				tint: 0xfff4b0,
				depth: 16.4,
				blend: Phaser.BlendModes.ADD,
			})
			this.screenFlash(0xfff4b0, 0.28, 220)
			await wait(meta.hitMs)
		} else if (fx === 'leaf-storm') {
			// Nữ Hiệp Combo 1: Lăng Ba Vi Bộ (nature/leaf-storm tông hồng/tím + cánh hoa đào)
			this.playAtlas('leaf-storm', tx, tFeet + 4, {
				flipX: dir < 0,
				scale: crit ? 2.25 : 1.95,
				originX: meta.originX,
				originY: meta.originY,
				tint: 0xff9be8,
				depth: 15.8,
			})
			this.petals(tx, ty, 14, { dir, spread: 110, speed: 220 })
			await wait(meta.hitMs)
		} else if (fx === 'dagger-flurry') {
			// Nữ Hiệp Combo 2: Liên Hoàn Đoản Kiếm (melee/dagger-flurry tông hồng tím)
			this.playAtlas('dagger-flurry', tx - dir * 35, tFeet - 16, {
				flipX: dir < 0,
				scale: crit ? 2.5 : 2.15,
				originX: meta.originX,
				originY: meta.originY,
				tint: 0xf48aff,
				depth: 16.2,
			})
			this.petals(tx, ty, 12, { dir, spread: 90, speed: 250 })
			await wait(meta.hitMs)
		} else if (fx === 'crit-hit') {
			// Nữ Hiệp Tuyệt kỹ: Hoa Vũ Tuyệt Sát (double-slash + impacts/crit-hit hồng tím)
			this.playAtlas('double-slash', tx, ty, { flipX: dir < 0, scale: 2.3, tint: 0xff7ae0, depth: 15.8 })
			this.playAtlas('crit-hit', tx, ty, { flipX: dir < 0, scale: 2.5, tint: 0xffa6f6, depth: 16.4 })
			this.petals(tx, ty, 20, { dir, spread: 130, speed: 280 })
			await wait(meta.hitMs)
		} else if (fx === 'heavy-cleave') {
			// Chém nặng / Tối thượng: melee/heavy-cleave bổ xuống sàn
			this.playAtlas('heavy-cleave', tx - dir * 30, tFeet + 6, {
				flipX: dir < 0,
				scale: crit ? 2.45 : 2.2,
				originX: meta.originX,
				originY: meta.originY,
				tint: tint !== 0xff5c4a ? tint : null,
				depth: 16,
			})
			if (skill?.extraFx) {
				const em = PIXELFX_TIMING[skill.extraFx] || meta
				this.playAtlas(skill.extraFx, tx, tFeet + 10, {
					scale: 1.9,
					originX: em.originX,
					originY: em.originY,
					tint: tint || 0xfff4b0,
					depth: 16.5,
					blend: Phaser.BlendModes.ADD,
				})
				this.screenFlash(tint || 0xfff4b0, 0.28, 220)
			}
			await wait(meta.hitMs)
		} else if (fx === 'fire-ring') {
			// Boss: fire/fire-ring bùng cháy dưới chân mục tiêu
			this.playAtlas('fire-ring', tx, tFeet + 10, {
				scale: 1.75,
				originX: meta.originX,
				originY: meta.originY,
				depth: 15.6,
				blend: Phaser.BlendModes.ADD,
			})
			await wait(meta.hitMs)
		} else if (fx === 'poison-cloud') {
			// Boss Trưởng Lão: nature/poison-cloud
			await this.flyDisc(ax + dir * 55, ay, tx - dir * 15, ty, { dir, crit, tint })
			this.playAtlas('poison-cloud', tx, tFeet + 8, {
				scale: 1.4,
				originX: meta.originX,
				originY: meta.originY,
				depth: 15.4,
			})
		} else if (fx === 'dark-explosion') {
			// Boss: shadow/dark-explosion
			this.playAtlas('dark-explosion', tx, tFeet + 10, {
				scale: 1.75,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.2,
			})
			this.inkSplash(tx, ty, 20, { color: 0x0b0712, accent: tint, speed: 420, size: 1.1, dir })
			await wait(meta.hitMs)
		} else if (fx === 'ice-lance' || fx === 'fireball') {
			const isIce = fx === 'ice-lance'
			const sp = this.playAtlas(fx, ax + dir * 48, ay, {
				flipX: dir < 0,
				scale: isIce ? 1.85 : 1.7,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.2,
				blend: Phaser.BlendModes.ADD,
			})
			if (sp) {
				await new Promise((r) => {
					let settled = false
					const done = () => { if (!settled) { settled = true; r() } }
					this.scene.tweens.add({ targets: sp, x: tx, y: ty, duration: meta.hitMs || 210, ease: 'Cubic.in', onComplete: done, onStop: done })
				})
			} else {
				await wait(meta.hitMs)
			}
			this.burst(tx, ty, 16, { color: isIce ? 0x9bdcff : 0xffae35, speed: 320, life: 0.35 })
		} else if (fx === 'ice-spikes' || fx === 'frost-nova' || fx === 'ice-shatter') {
			this.playAtlas(fx, fx === 'ice-spikes' ? attacker.sprite.x + dir * 55 : tx, tFeet + 8, {
				flipX: dir < 0,
				scale: fx === 'frost-nova' ? (crit ? 2.05 : 1.78) : (crit ? 1.95 : 1.65),
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.1,
				blend: Phaser.BlendModes.ADD,
			})
			this.screenFlash(0x9bdcff, 0.22, 170)
			if (skill?.extraFx && PIXELFX_TIMING[skill.extraFx]) {
				const em = PIXELFX_TIMING[skill.extraFx]
				this.playAtlas(skill.extraFx, tx, tFeet + 10, { scale: 1.7, originX: em.originX, originY: em.originY, depth: 16.4, blend: Phaser.BlendModes.ADD })
			}
			await wait(meta.hitMs)
		} else if (fx === 'flame-pillar' || fx === 'meteor' || fx === 'earth-spike') {
			this.playAtlas(fx, tx, tFeet + 10, {
				flipX: dir < 0,
				scale: fx === 'flame-pillar' ? 1.75 : 1.68,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.3,
				blend: fx === 'earth-spike' ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD,
			})
			this.crack(tx, tFeet + 6, crit ? 1.3 : 1.0)
			if (fx !== 'earth-spike') this.screenFlash(0xffae35, 0.28, 220)
			if (skill?.extraFx && PIXELFX_TIMING[skill.extraFx]) {
				const em = PIXELFX_TIMING[skill.extraFx]
				this.playAtlas(skill.extraFx, tx, tFeet + 8, { scale: 1.55, originX: em.originX, originY: em.originY, depth: 15.6, blend: Phaser.BlendModes.ADD })
			}
			await wait(meta.hitMs)
		} else if (fx === 'chain-lightning' || fx === 'thunderclap') {
			this.playAtlas(fx, fx === 'chain-lightning' ? ax + dir * 32 : tx, tFeet + 8, {
				flipX: dir < 0,
				scale: fx === 'thunderclap' ? 1.85 : 1.75,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.4,
				blend: Phaser.BlendModes.ADD,
			})
			this.screenFlash(0xdbeafe, 0.24, 180)
			await wait(meta.hitMs)
		} else if (fx === 'resurrection') {
			this.playAtlas('resurrection', attacker.sprite.x, attacker.feetY + 8, {
				scale: 2.0,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.4,
				blend: Phaser.BlendModes.ADD,
			})
			this.screenFlash(0xfffbe6, 0.28, 240)
			await wait(meta.hitMs)
		} else if (fx === 'spin-slash' || fx === 'thrust' || fx === 'scythe-reap' || fx === 'claw-swipe' || fx === 'life-steal') {
			this.playAtlas(fx, fx === 'life-steal' ? ax + dir * 18 : tx - dir * 24, tFeet + 8, {
				flipX: dir < 0,
				scale: crit ? 2.15 : 1.88,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16.2,
				blend: fx === 'scythe-reap' ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD,
			})
			if (skill?.extraFx && PIXELFX_TIMING[skill.extraFx]) {
				const em = PIXELFX_TIMING[skill.extraFx]
				this.playAtlas(skill.extraFx, tx, tFeet + 10, { scale: 1.72, originX: em.originX, originY: em.originY, depth: 16.5, blend: Phaser.BlendModes.ADD })
			}
			await wait(meta.hitMs)
		} else if (fx === 'fire-tornado') {
			// Boss Giáo Chủ: fire/fire-tornado lao xoáy sang mục tiêu
			const sp = this.playAtlas('fire-tornado', ax + dir * 70, tFeet + 6, {
				scale: 1.85,
				originX: meta.originX,
				originY: meta.originY,
				depth: 16,
				blend: Phaser.BlendModes.ADD,
			})
			if (sp) {
				await new Promise((r) => {
					let settled = false
					const done = () => { if (!settled) { settled = true; r() } }
					this.scene.tweens.add({ targets: sp, x: tx, duration: 240, ease: 'Cubic.in', onComplete: done, onStop: done })
				})
			} else {
				await wait(meta.hitMs)
			}
		} else {
			await this.flyDisc(ax + dir * 55, ay, tx - dir * 15, ty, { dir, crit, tint })
		}
		return meta
	}

	get activeParticles() {
		return this.parts.length
	}

	// =========================================================================
	// 0. PHÁT HIỆU ỨNG SPRITE-SHEET TỪ public/vfx/ (CÓ POOLING & ANCHOR CHUẨN)
	// =========================================================================
	registerAtlasAnims() {
		for (const def of VFX_ATLASES) {
			const texKey = `vfx_${def.name}`
			const animKey = `anim_vfx_${def.name}`
			if (!this.scene.textures.exists(texKey) || this.scene.anims.exists(animKey)) continue
			const names = this.scene.textures
				.get(texKey)
				.getFrameNames()
				.filter((f) => f !== '__BASE')
				.sort((a, b) => {
					const na = parseInt(a.split(' ').pop(), 10)
					const nb = parseInt(b.split(' ').pop(), 10)
					return (isNaN(na) ? 0 : na) - (isNaN(nb) ? 0 : nb)
				})
			if (!names.length) continue
			const start = def.start ?? 0
			const end = def.end != null ? Math.min(def.end, names.length - 1) : names.length - 1
			const slice = names.slice(start, end + 1)
			this.scene.anims.create({
				key: animKey,
				frames: slice.map((frame) => ({ key: texKey, frame })),
				frameRate: def.fps || 30,
				repeat: def.repeat ?? 0,
			})
		}
	}

	// Phát 1 hiệu ứng atlas tại đúng tọa độ (x, y) và tự trả sprite về pool khi xong
	playAtlas(
		name,
		x,
		y,
		{ flipX = false, scale = 1.8, originX = 0.5, originY = 0.5, tint = null, depth = 15.5, blend = Phaser.BlendModes.NORMAL, alpha = 1 } = {}
	) {
		const animKey = `anim_vfx_${name}`
		if (!this.scene.anims.exists(animKey)) return null
		const sp = this.freeAtlas.pop()
		if (!sp) return null
		sp.setVisible(true)
			.setPosition(x, y)
			.setOrigin(originX, originY)
			.setFlipX(flipX)
			.setScale(Math.min(scale, 1.9)) // chặn phóng quá to gây vỡ hạt, che nhân vật
			.setAngle(0)
			.setAlpha(alpha)
			.setDepth(depth)
			.setBlendMode(blend)
		if (tint != null) sp.setTint(tint)
		else sp.clearTint()
		sp.off('animationcomplete')
		sp.once('animationcomplete', () => {
			sp.setVisible(false).stop()
			this.freeAtlas.push(sp)
		})
		sp.play(animKey)
		return sp
	}

	// Ủy quyền phát VFX cắt từ video AI (có fallback bằng code Phaser khi thiếu file .png)
	playVideoVfx(key, x, y, options = {}) {
		return playVideoVfx(this.scene, key, x, y, options)
	}

	// Đĩa năng lượng (energy-disc) bay từ người đánh sang mục tiêu
	flyDisc(x0, y0, x1, y1, { dir = 1, crit = false, tint = null } = {}) {
		const animKey = 'anim_vfx_energy-disc'
		if (!this.scene.anims.exists(animKey)) {
			return this.wave(x0, y0, x1, y1, { dir, crit, tint: tint ?? 0xffffff })
		}
		return new Promise((resolve) => {
			const sp = this.freeAtlas.pop()
			if (!sp) return resolve()
			sp.setVisible(true)
				.setPosition(x0, y0)
				.setOrigin(0.5, 0.5)
				.setFlipX(dir < 0)
				.setScale(crit ? 2.5 : 1.9)
				.setAngle(0)
				.setAlpha(1)
				.setDepth(15.5)
				.setBlendMode(Phaser.BlendModes.ADD)
			if (tint != null) sp.setTint(tint)
			else sp.clearTint()
			sp.off('animationcomplete')
			sp.play(animKey)
			let last = 0
			let settled = false
			const finish = () => {
				if (settled) return
				settled = true
				sp.setVisible(false).stop()
				this.freeAtlas.push(sp)
				resolve()
			}
			this.scene.tweens.add({
				targets: sp,
				x: x1,
				y: y1,
				duration: crit ? 310 : 265,
				ease: 'Cubic.in',
				onUpdate: (tw) => {
					if (tw.elapsed - last > 22) {
						last = tw.elapsed
						this.emit(sp.x - dir * 28, sp.y + (Math.random() - 0.5) * 32, {
							vx: -dir * (60 + Math.random() * 100),
							vy: (Math.random() - 0.5) * 50,
							life: 0.25,
							size: 1.1,
							color: tint ?? 0x7fe3ff,
						})
					}
				},
				onComplete: finish,
				onStop: finish,
			})
		})
	}

	// =========================================================================
	// 1. MÔI TRƯỜNG THỦY MẶC ĐỘNG (Lá trúc rơi + Sương mù trôi)
	// =========================================================================
	initAtmosphere() {
		this.leaves = []
		const leafColors = [0x4c7a42, 0x679955, 0x3a6134, 0xc9a954, 0x9e8240]
		for (let i = 0; i < 24; i++) {
			const fg = i % 4 === 0
			const im = this.scene.add
				.image(Math.random() * GAME_W, Math.random() * GAME_H, 'bamboo_leaf')
				.setScrollFactor(0)
				.setDepth(fg ? 19 : 7.5)
				.setTint(leafColors[i % leafColors.length])
				.setAlpha(fg ? 0.72 : 0.52)
			const sc = fg ? 0.9 + Math.random() * 0.55 : 0.55 + Math.random() * 0.4
			im.setScale(sc)
			this.leaves.push({
				im,
				baseScale: sc,
				vx: -28 - Math.random() * 38,
				vy: 24 + Math.random() * 36,
				swayAmp: 18 + Math.random() * 28,
				swayFreq: 1.2 + Math.random() * 1.8,
				spin: (Math.random() - 0.5) * 2.4,
				phase: Math.random() * Math.PI * 2,
			})
		}

		// M4: Bỏ hẳn dải sương trắng ngang sàn đấu để nhân vật & sàn đấu sắc nét
		this.mists = []
	}

	updateAtmosphere(dt, timeSec) {
		for (const l of this.leaves) {
			l.im.x += (l.vx + Math.sin(timeSec * l.swayFreq + l.phase) * l.swayAmp) * dt
			l.im.y += l.vy * dt
			l.im.rotation += l.spin * dt
			// hiệu ứng lật cánh lá theo gió
			l.im.scaleY = l.baseScale * (0.35 + 0.65 * Math.abs(Math.cos(timeSec * l.swayFreq * 1.3 + l.phase)))
			if (l.im.y > GAME_H + 24 || l.im.x < -40) {
				l.im.x = Math.random() * (GAME_W + 240)
				l.im.y = -20 - Math.random() * 40
			}
		}
		for (const m of this.mists) {
			m.im.x += m.vx * dt
			m.im.setAlpha(m.baseAlpha * (0.78 + 0.22 * Math.sin(timeSec * 0.6 + m.phase)))
			if (m.im.x < -280) m.im.x = GAME_W + 260
		}
	}

	// =========================================================================
	// 2. HỆ THỐNG HẠT (SÁNG + MỰC LOANG + HOA ĐÀO + BỤI ĐẤT)
	// =========================================================================
	emit(x, y, o) {
		const isInk = o.kind === 'ink' || o.kind === 'petal' || o.kind === 'dust'
		const pool = isInk ? this.freeInk : this.freeGlow
		const im = pool.pop()
		if (!im) return null
		const tex = o.kind === 'petal' ? 'petal' : isInk ? 'ink_drop' : 'px'
		const p = {
			im,
			pool,
			x,
			y,
			vx: o.vx || 0,
			vy: o.vy || 0,
			g: o.g || 0,
			drag: o.drag || 0,
			life: o.life || 0.45,
			max: o.life || 0.45,
			size: o.size || 1,
			shrink: o.shrink !== false,
			spin: o.spin || 0,
			sway: o.sway || 0,
			phase: Math.random() * Math.PI * 2,
			snapPx: !isInk,
		}
		im.setTexture(tex)
			.setVisible(true)
			.setAlpha(o.alpha ?? 1)
			.setScale(p.size)
			.setRotation(o.rot || 0)
			.setDepth(o.depth ?? (isInk ? 12.5 : 15))
			.setPosition(p.snapPx ? snap(x) : x, p.snapPx ? snap(y) : y)
		if (o.color != null) im.setTint(o.color)
		else im.clearTint()
		this.parts.push(p)
		return p
	}

	burst(x, y, n, { color = 0xfff2a0, speed = 420, life = 0.48, size = 1.3, g = 720, up = 0 } = {}) {
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2
			const s = speed * (0.3 + Math.random() * 0.75)
			this.emit(x, y, {
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - up,
				g,
				drag: 1.4,
				life: life * (0.55 + Math.random() * 0.65),
				size: size * (0.7 + Math.random() * 0.9),
				color: Math.random() < 0.32 ? 0xffffff : color,
			})
		}
	}

	// Bụi mực tung tóe (ink splash particles)
	inkSplash(x, y, n, { color = 0x10131a, accent = null, speed = 360, life = 0.55, size = 0.9, dir = 0 } = {}) {
		for (let i = 0; i < n; i++) {
			const baseA = dir ? (dir > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.9 : Math.random() * Math.PI * 2
			const s = speed * (0.28 + Math.random() * 0.85)
			const col = accent && Math.random() < 0.38 ? accent : color
			this.emit(x, y, {
				kind: 'ink',
				vx: Math.cos(baseA) * s,
				vy: Math.sin(baseA) * s - 90,
				g: 680,
				drag: 1.6,
				life: life * (0.55 + Math.random() * 0.65),
				size: size * (0.45 + Math.random() * 0.9),
				color: col,
				alpha: 0.92,
				spin: (Math.random() - 0.5) * 6,
				depth: 13.8,
			})
		}
	}

	// Cánh hoa đào bay theo đường chém (Nữ Hiệp)
	petals(x, y, n, { dir = 1, spread = 110, speed = 180 } = {}) {
		for (let i = 0; i < n; i++) {
			this.emit(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, {
				kind: 'petal',
				vx: dir * (40 + Math.random() * speed) + (Math.random() - 0.5) * 90,
				vy: -40 - Math.random() * 90,
				g: 95,
				drag: 0.9,
				life: 0.85 + Math.random() * 0.65,
				size: 1.2 + Math.random() * 0.9,
				sway: 65,
				spin: (Math.random() - 0.5) * 7,
				shrink: false,
				depth: 15.2,
			})
		}
	}

	// Bụi gió dưới chân khi lao tới / tiếp đất
	groundDust(x, y, dir = 1, n = 8) {
		for (let i = 0; i < n; i++) {
			this.emit(x + (Math.random() - 0.5) * 28, y - Math.random() * 10, {
				kind: 'dust',
				vx: -dir * (60 + Math.random() * 140) + (Math.random() - 0.5) * 40,
				vy: -25 - Math.random() * 70,
				g: 80,
				drag: 2.5,
				life: 0.35 + Math.random() * 0.25,
				size: 0.8 + Math.random() * 1.1,
				color: 0xd8d1be,
				alpha: 0.62,
				depth: 11,
			})
		}
	}

	motes(x, y, n, { color = 0xffe38a, spread = 70, life = 1.0 } = {}) {
		for (let i = 0; i < n; i++) {
			this.emit(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread, {
				vx: (Math.random() - 0.5) * 35,
				vy: -55 - Math.random() * 110,
				g: -12,
				life: life * (0.6 + Math.random() * 0.7),
				size: 0.8 + Math.random() * 0.9,
				color,
			})
		}
	}

	// Tàn ảnh nhân vật (Ghosting / Afterimage)
	afterimage(sprite, tint = 0x9fe8ff, alpha = 0.5, dur = 280) {
		const g = this.freeGhosts.pop()
		if (!g) return
		g.setTexture(sprite.texture.key)
			.setPosition(sprite.x, sprite.y)
			.setScale(sprite.scaleX, sprite.scaleY)
			.setFlipX(sprite.flipX)
			.setAngle(sprite.angle)
			.setTint(tint)
			.setAlpha(alpha)
			.setVisible(true)
		this.scene.tweens.add({
			targets: g,
			alpha: 0,
			duration: dur,
			ease: 'Cubic.out',
			onComplete: () => {
				g.setVisible(false)
				this.freeGhosts.push(g)
			},
		})
	}

	// =========================================================================
	// 3. ĐƯỜNG CHÉM MỰC (INK SLASH TRAIL, KÉO DÀI ~0.3s)
	// =========================================================================
	slash(x, y, { dir = 1, crit = false, color = 0x9fe8ff, mode = 'diag_down', scale = 1 } = {}) {
		const g = this.freeSlashes.pop()
		if (!g) return
		let a0 = -132 * DEG
		let a1 = 58 * DEG
		let rx = (crit ? 155 : 112) * scale
		let ry = (crit ? 132 : 98) * scale
		if (mode === 'diag_up') {
			a0 = 128 * DEG
			a1 = -58 * DEG
		} else if (mode === 'horiz') {
			a0 = -75 * DEG
			a1 = 75 * DEG
			rx *= 1.25
			ry *= 0.58
		}
		const s = {
			g,
			x,
			y,
			dir,
			color,
			t: 0,
			dur: crit ? 0.16 : 0.13, // vung nhanh sắc lẹm
			fade: 0.3, // tàn ảnh kéo dài 0.3s
			rx,
			ry,
			thick: (crit ? 48 : 30) * scale,
			a0,
			a1,
			lastTip: 0,
		}
		g.setVisible(true).setAlpha(1)
		this.slashes.push(s)
	}

	drawSlash(s, p) {
		const g = s.g
		g.clear()
		const steps = 42
		const tailMin = Math.max(0, p - 0.85)
		for (let i = 0; i <= steps; i++) {
			const t = i / steps
			if (t > p) break
			if (t < tailMin * 0.3) continue
			const age = p - t
			const alpha = Phaser.Math.Clamp(1 - age * 1.18, 0, 1)
			const a = s.a0 + (s.a1 - s.a0) * t
			const px = s.x + s.dir * s.rx * Math.cos(a)
			const py = s.y + s.ry * Math.sin(a)
			const profile = Math.sin(Math.PI * Phaser.Math.Clamp(t * 0.94 + 0.03, 0, 1))
			const th = s.thick * profile

			// 1) Nét mực đen bên ngoài (brush stroke có độ rách tự nhiên)
			const inkW = Math.max(PX, snap(th * 1.32))
			const jitter = Math.sin(i * 2.7) * 4
			g.fillStyle(0x0b0e14, alpha * 0.78)
			g.fillRect(snap(px - inkW / 2 - s.dir * 6), snap(py - inkW / 2 + jitter), inkW, inkW)

			// 2) Hào quang màu chiêu thức
			const outer = Math.max(PX, snap(th * 0.95))
			g.fillStyle(s.color, alpha * 0.92)
			g.fillRect(snap(px - outer / 2), snap(py - outer / 2), outer, outer)

			// 3) Lõi lưỡi kiếm trắng lóe sắc bén
			const inner = Math.max(PX, snap(th * 0.36))
			g.fillStyle(0xffffff, alpha)
			g.fillRect(snap(px - inner / 2 + s.dir * 3), snap(py - inner / 2), inner, inner)
		}
		// Bắn giọt mực & tia sáng dọc mũi kiếm đang vung
		if (p < 1 && p - s.lastTip > 0.16) {
			s.lastTip = p
			const a = s.a0 + (s.a1 - s.a0) * p
			const tipX = s.x + s.dir * s.rx * Math.cos(a)
			const tipY = s.y + s.ry * Math.sin(a)
			this.emit(tipX, tipY, {
				kind: 'ink',
				vx: s.dir * (80 + Math.random() * 120),
				vy: (Math.random() - 0.5) * 140,
				g: 520,
				life: 0.35,
				size: 0.55 + Math.random() * 0.45,
				color: 0x0d1018,
				alpha: 0.85,
			})
			this.emit(tipX, tipY, {
				vx: s.dir * (100 + Math.random() * 140),
				vy: (Math.random() - 0.5) * 120,
				life: 0.25,
				size: 1.1,
				color: s.color,
			})
		}
	}

	// =========================================================================
	// 4. CHIÊU THỨC ĐẶC TRƯNG TỪNG NHÂN VẬT
	// =========================================================================

	// Kiếm Khách: Vạn Kiếm Quy Tông — trận linh kiếm xanh/vàng bay vun vút + sóng kiếm rạch màn hình
	async swordBarrage(x0, y0, x1, y1, { dir = 1, crit = false, tint = 0x5ec8ff } = {}) {
		const count = crit ? 11 : 7
		const flights = []
		for (let i = 0; i < count; i++) {
			const sw = this.freeSwords.pop()
			if (!sw) continue
			const fanX = x0 - dir * (30 + (i % 3) * 34)
			const fanY = y0 - 95 + (i / Math.max(1, count - 1)) * 185 + (Math.random() - 0.5) * 18
			const gold = i % 3 === 0
			const col = gold ? 0xffe38a : tint
			const sc = crit ? 2.5 : 2.0
			sw.setVisible(true)
				.setPosition(fanX, fanY)
				.setScale(0.2)
				.setFlipX(dir < 0)
				.setTint(col)
				.setAngle(dir * ((fanY - y0) * -0.06))
				.setAlpha(0)
			// hiện linh kiếm xoay tụ khí rồi phóng vun vút
			const delay = i * 32
			flights.push(
				new Promise((resolve) => {
					let settled = false
					const finish = () => {
						if (settled) return
						settled = true
						this.burst(sw.x, sw.y, 4, { color: col, speed: 240, life: 0.25, size: 1.0 })
						sw.setVisible(false)
						this.freeSwords.push(sw)
						resolve()
					}
					this.scene.tweens.add({
						targets: sw,
						scaleX: sc,
						scaleY: sc,
						alpha: 1,
						duration: 110,
						delay,
						ease: 'Back.out',
						onStop: finish,
						onComplete: () => {
							const tgtY = y1 + (Math.random() - 0.5) * 110
							let last = 0
							this.scene.tweens.add({
								targets: sw,
								x: x1 + dir * 24,
								y: tgtY,
								duration: 195 + (i % 3) * 24,
								ease: 'Cubic.in',
								onUpdate: (tw) => {
									if (tw.elapsed - last > 28) {
										last = tw.elapsed
										this.emit(sw.x - dir * 18, sw.y, {
											vx: -dir * 80,
											vy: (Math.random() - 0.5) * 30,
											life: 0.22,
											size: 1.0,
											color: col,
										})
									}
								},
								onComplete: finish,
								onStop: finish,
							})
						},
					})
				})
			)
		}
		// Sóng lưỡi kiếm + đĩa năng lượng từ public/vfx bay kèm ở giữa trận kiếm
		flights.push(this.flyDisc(x0 + dir * 65, y0, x1 - dir * 18, y1, { dir, crit, tint }))
		await Promise.all(flights)
	}

	// Đạo Sĩ: Thái Cực Kiếm Pháp — vòng xoáy Thái Cực + cột thánh quang (holy-pillar) giáng xuống mục tiêu
	async taiChiBlast(x0, y0, x1, y1, { dir = 1, crit = false, tint = 0xffd34a, targetFeetY = y1 + 100 } = {}) {
		const tj = this.taijiImg
		this.scene.tweens.killTweensOf(tj)
		tj.setVisible(true).setPosition(x0 + dir * 35, y0).setScale(0.25).setAlpha(0.95).setAngle(0)

		// Vòng Thái Cực nở ra và xoay mạnh kèm hạt mực + kim quang quay quanh
		await new Promise((resolve) => {
			let last = 0
			this.scene.tweens.add({
				targets: tj,
				scale: crit ? 1.55 : 1.25,
				angle: dir * 340,
				duration: 280,
				ease: 'Cubic.out',
				onUpdate: (tw) => {
					if (tw.elapsed - last > 30) {
						last = tw.elapsed
						const a = Math.random() * Math.PI * 2
						const r = 56
						this.emit(tj.x + Math.cos(a) * r, tj.y + Math.sin(a) * r, {
							kind: Math.random() < 0.5 ? 'ink' : 'glow',
							vx: -Math.sin(a) * 140 * dir,
							vy: Math.cos(a) * 140 * dir,
							life: 0.35,
							size: 0.9,
							color: Math.random() < 0.5 ? 0x10131a : tint,
						})
					}
				},
				onComplete: resolve,
			})
		})

		// Phóng vòng Thái Cực + sóng kim quang đánh bật đối thủ
		await new Promise((resolve) => {
			let last = 0
			this.scene.tweens.add({
				targets: tj,
				x: x1 - dir * 25,
				y: y1,
				angle: tj.angle + dir * 420,
				duration: crit ? 320 : 280,
				ease: 'Cubic.in',
				onUpdate: (tw) => {
					if (tw.elapsed - last > 18) {
						last = tw.elapsed
						for (let k = 0; k < 2; k++) {
							this.emit(tj.x - dir * 18, tj.y + (Math.random() - 0.5) * 65, {
								kind: k === 0 ? 'ink' : 'glow',
								vx: -dir * (70 + Math.random() * 120),
								vy: (Math.random() - 0.5) * 90,
								life: 0.32,
								size: k === 0 ? 0.75 : 1.25,
								color: k === 0 ? 0x11151d : tint,
							})
						}
					}
				},
				onComplete: () => {
					// Bùng nổ vòng Thái Cực + cột ánh sáng giáng xuống đúng vị trí mục tiêu
					this.playAtlas('holy-pillar', x1, targetFeetY + 8, {
						scale: crit ? 1.85 : 1.5,
						originX: 0.5,
						originY: 0.94,
						tint: 0xffe699,
						depth: 15.5,
						blend: Phaser.BlendModes.ADD,
					})
					this.scene.tweens.add({
						targets: tj,
						scale: crit ? 2.4 : 1.9,
						alpha: 0,
						duration: 240,
						ease: 'Cubic.out',
						onComplete: () => tj.setVisible(false),
					})
					resolve()
				},
			})
		})
	}

	// Nữ Hiệp: Lăng Ba Vi Bộ — lốc lá đào (leaf-storm) + liên hoàn chém chéo (double-slash) ngay mục tiêu
	async petalFlurry(tx, ty, { dir = 1, crit = false, tint = 0xf078ff, sprite = null, targetFeetY = ty + 100 } = {}) {
		this.playAtlas('leaf-storm', tx, targetFeetY + 4, {
			flipX: dir < 0,
			scale: crit ? 2.1 : 1.75,
			originX: 0.5,
			originY: 0.88,
			tint: 0xffb8f0,
			depth: 14.2,
		})
		this.playAtlas('double-slash', tx, ty, {
			flipX: dir < 0,
			scale: crit ? 2.35 : 1.9,
			originX: 0.5,
			originY: 0.5,
			depth: 16,
		})
		const hits = crit ? 3 : 2
		const modes = ['diag_down', 'diag_up', 'horiz', 'diag_down']
		for (let i = 0; i < hits; i++) {
			const ox = (Math.random() - 0.5) * 56
			const oy = (Math.random() - 0.5) * 54
			this.slash(tx + ox, ty + oy, {
				dir: i % 2 === 0 ? dir : -dir,
				crit: crit && i === hits - 1,
				color: i % 2 === 0 ? tint : 0xff9be0,
				mode: modes[i % modes.length],
				scale: i === hits - 1 ? 1.15 : 0.85,
			})
			this.petals(tx + ox, ty + oy, crit ? 9 : 6, { dir, spread: 90, speed: 220 })
			this.burst(tx + ox, ty + oy, 7, { color: tint, speed: 300, life: 0.3 })
			if (sprite) {
				// tàn ảnh chớp quanh đối thủ
				const prevX = sprite.x
				sprite.x = tx + (i % 2 === 0 ? -dir * 95 : dir * 95)
				this.afterimage(sprite, tint, 0.55, 260)
				sprite.x = prevX
			}
			await new Promise((r) => this.scene.time.delayedCall(95, r))
		}
	}

	// Boss: hiệu ứng đặc trưng từ public/vfx theo từng ải (đao khí / độc vân / ma trận)
	async demonicWave(x0, y0, x1, y1, { dir = -1, crit = false, tint = 0xff5555, bossId = 'enemy_1', targetFeetY = y1 + 100 } = {}) {
		// Tụ ma khí đen + màu chiêu cuộn trào quanh Boss
		this.inkSplash(x0, y0, 18, { color: 0x0b0710, accent: tint, speed: 260, life: 0.48, size: 1.15 })
		this.burst(x0, y0, 14, { color: tint, speed: 240, life: 0.35 })
		if (bossId === 'enemy_3') {
			// Giáo Chủ: chém kép ma khí + triệu hồi pháp trận cột ma quang tại mục tiêu
			this.playAtlas('double-slash', x0 + dir * 70, y0, { flipX: dir < 0, scale: 2.0, tint })
			this.playAtlas('magic-circle-cast', x1, targetFeetY + 10, {
				scale: 1.65,
				originX: 0.5,
				originY: 0.92,
				depth: 15.5,
				blend: Phaser.BlendModes.ADD,
			})
			await new Promise((r) => this.scene.time.delayedCall(200, r))
			await this.flyDisc(x0 + dir * 65, y0, x1 - dir * 18, y1, { dir, crit, tint })
		} else if (bossId === 'enemy_2') {
			// Trưởng Lão Độc Cốc: phóng độc cầu + đám mây độc (poison-cloud) bùng dưới chân mục tiêu
			this.slash(x0 + dir * 65, y0, { dir, crit, color: tint, mode: 'horiz', scale: 1.0 })
			await this.flyDisc(x0 + dir * 65, y0, x1 - dir * 18, y1, { dir, crit, tint })
			this.playAtlas('poison-cloud', x1, targetFeetY + 8, {
				scale: 1.35,
				originX: 0.5,
				originY: 0.9,
				depth: 15.2,
			})
		} else {
			// Lâu La Ma Giáo: chém huyết đao (sword-slash) tại người đánh + đao khí bay sang mục tiêu
			this.playAtlas('sword-slash', x0 + dir * 75, y0 - 8, { flipX: dir < 0, scale: 2.0, tint })
			await new Promise((r) => this.scene.time.delayedCall(90, r))
			await this.flyDisc(x0 + dir * 65, y0, x1 - dir * 18, y1, { dir, crit, tint })
		}
	}

	// Sóng kiếm khí / đao khí tổng quát
	wave(x0, y0, x1, y1, { dir = 1, crit = false, tint = 0xffffff, darkTrail = false, scaleBoost = 1 } = {}) {
		return new Promise((resolve) => {
			const im = this.freeWaves.pop()
			if (!im) return resolve()
			const sc = (crit ? 4.2 : 3.0) * scaleBoost
			im.setVisible(true).setPosition(x0, y0).setScale(sc).setFlipX(dir < 0).setTint(tint).setAlpha(1)
			let lastEmit = 0
			const obj = { k: 0 }
			let settled = false
			const finish = () => {
				if (settled) return
				settled = true
				im.setVisible(false)
				this.freeWaves.push(im)
				resolve()
			}
			this.scene.tweens.add({
				targets: obj,
				k: 1,
				duration: crit ? 320 : 270,
				ease: 'Cubic.in',
				onUpdate: (tw) => {
					im.x = snap(x0 + (x1 - x0) * obj.k)
					im.y = snap(y0 + (y1 - y0) * obj.k)
					const now = tw.elapsed
					if (now - lastEmit > 16) {
						lastEmit = now
						for (let i = 0; i < (crit ? 3 : 2); i++) {
							this.emit(im.x - dir * 14 * sc * 0.45, im.y + (Math.random() - 0.5) * 32 * sc * 0.65, {
								vx: -dir * (60 + Math.random() * 140),
								vy: (Math.random() - 0.5) * 70,
								life: 0.28 + Math.random() * 0.18,
								size: 1.0 + Math.random() * 0.9,
								color: Math.random() < 0.35 ? 0xffffff : tint,
							})
						}
						if (darkTrail || Math.random() < 0.65) {
							this.emit(im.x - dir * 16, im.y + (Math.random() - 0.5) * 90, {
								kind: 'ink',
								vx: -dir * (50 + Math.random() * 90),
								vy: (Math.random() - 0.5) * 80,
								g: 160,
								life: 0.34,
								size: darkTrail ? 0.95 : 0.6,
								color: darkTrail ? 0x0c0812 : 0x10141c,
								alpha: darkTrail ? 0.88 : 0.65,
							})
						}
					}
				},
				onComplete: finish,
				onStop: finish,
			})
		})
	}

	// =========================================================================
	// 5. VA CHẠM, CRIT STRIKE & CHỚP MÔI TRƯỜNG
	// =========================================================================
	impact(x, y, { crit = false, color = 0xfff2a0, dir = 1 } = {}) {
		// Sprite-sheet va chạm từ public/vfx/ ngay trên mục tiêu (crit-hit khi chí mạng, hit-spark khi thường)
		if (crit) {
			this.playAtlas('crit-hit', x, y, { flipX: dir < 0, scale: 2.25, originX: 0.5, originY: 0.5, depth: 16.5 })
		} else {
			this.playAtlas('hit-spark', x, y, { flipX: dir < 0, scale: 2.1, originX: 0.3, originY: 0.45, depth: 16.5 })
		}
		// Tia lửa chém chéo X sắc bén ngay điểm trúng
		this.impactCross(x, y, crit ? 140 : 88, color)
		// Hạt bụi mực tung tóe + tia lửa rực sáng
		this.inkSplash(x, y, crit ? 26 : 14, { color: 0x0d1016, accent: color, speed: crit ? 520 : 340, size: crit ? 1.15 : 0.85, dir })
		this.burst(x, y, crit ? 42 : 20, { color, speed: crit ? 620 : 420, size: crit ? 1.7 : 1.25 })
		this.motes(x, y, crit ? 22 : 9, { color: 0xffffff, spread: crit ? 130 : 70, life: 0.8 })
		// Chớp sáng hình thoi
		const f = this.freeFlash.pop()
		if (f) {
			const big = crit ? 165 : 92
			f.setVisible(true).setPosition(x, y).setTint(color).setAlpha(1).setAngle(45).setScale(big / 8)
			this.scene.tweens.add({
				targets: f,
				scale: big / 2.8,
				alpha: 0,
				duration: crit ? 260 : 170,
				ease: 'Cubic.out',
				onComplete: () => {
					f.setVisible(false)
					this.freeFlash.push(f)
				},
			})
		}
		// Chớp sáng môi trường đồng bộ màu chiêu thức
		this.screenFlash(color, crit ? 0.28 : 0.13, crit ? 240 : 140)
	}

	// Hai vệt chém chéo sắc lẹm lóe tại điểm va chạm
	impactCross(x, y, len, color) {
		for (const ang of [-38, 38]) {
			const f = this.freeFlash.pop()
			if (!f) break
			f.setVisible(true)
				.setPosition(x, y)
				.setTint(ang < 0 ? 0xffffff : color)
				.setAlpha(1)
				.setAngle(ang)
				.setScale(len / 4, 2.2)
			this.scene.tweens.add({
				targets: f,
				scaleX: (len * 1.45) / 4,
				scaleY: 0.15,
				alpha: 0,
				duration: 180,
				ease: 'Cubic.out',
				onComplete: () => {
					f.setVisible(false)
					this.freeFlash.push(f)
				},
			})
		}
	}

	// Crit Strike: màn hình chuyển tối/xám 0.15s + vệt chém chéo rực sáng toàn màn hình + rung bần bật
	async critSlashFlash(color = 0xffd34a) {
		this.darken(true, 0.58)
		const g = this.screenSlashGfx
		g.clear().setVisible(true).setAlpha(1)
		// Vệt chém chéo rạch qua toàn bộ khung 1280x720
		const drawCut = (w) => {
			g.clear()
			g.lineStyle(w * 2.2, 0x0a0d12, 0.85)
			g.beginPath()
			g.moveTo(-40, GAME_H - 90)
			g.lineTo(GAME_W + 40, 80)
			g.strokePath()
			g.lineStyle(w * 1.25, color, 0.95)
			g.beginPath()
			g.moveTo(-40, GAME_H - 90)
			g.lineTo(GAME_W + 40, 80)
			g.strokePath()
			g.lineStyle(w * 0.45, 0xffffff, 1)
			g.beginPath()
			g.moveTo(-40, GAME_H - 90)
			g.lineTo(GAME_W + 40, 80)
			g.strokePath()
		}
		drawCut(26)
		this.shake(0.024, 380)
		this.screenFlash(color, 0.34, 220)
		let reduceShake = false
		try {
			reduceShake = Boolean(JSON.parse(localStorage.getItem('kktv_settings_v1') || '{}').reduceShake)
		} catch { /* ignore */ }
		if (!reduceShake && this.scene.textures.exists('vfx_impact-frame')) {
			const camX0 = this.scene.cameras.main.scrollX || 0
			this.playAtlas('impact-frame', camX0 + GAME_W / 2, GAME_H / 2, {
				scale: 4.05,
				originX: 0.5,
				originY: 0.5,
				alpha: 0.34,
				depth: 29,
			})
		}
		// Nổ bụi rực lửa dọc đường chém
		const camX = this.scene.cameras.main.scrollX
		for (let i = 0; i < 6; i++) {
			const f = 0.15 + i * 0.14
			this.burst(camX + GAME_W * f, GAME_H - 90 - (GAME_H - 170) * f, 6, { color: 0xff9b38, speed: 340, life: 0.45, size: 1.5 })
		}
		const obj = { w: 26, a: 1 }
		this.scene.tweens.add({
			targets: obj,
			w: 2,
			a: 0,
			duration: 280,
			ease: 'Cubic.out',
			onUpdate: () => {
				drawCut(obj.w)
				g.setAlpha(obj.a)
			},
			onComplete: () => g.clear().setVisible(false),
		})
		await new Promise((r) => this.scene.time.delayedCall(150, r))
		this.darken(false)
	}

	screenFlash(color = 0xffffff, alpha = 0.16, dur = 160) {
		this.scene.tweens.killTweensOf(this.flashOverlay)
		this.flashOverlay.setFillStyle(color).setAlpha(alpha)
		this.scene.tweens.add({ targets: this.flashOverlay, alpha: 0, duration: dur, ease: 'Cubic.out' })
	}

	// =========================================================================
	// 6. SỐ SÁT THƯƠNG SPRING-BOUNCE + TÊN CHIÊU THỨC THƯ PHÁP
	// =========================================================================
	damage(x, y, value, crit = false, badge = '') {
		const t = this.freeTexts.pop()
		if (!t) return
		const tilt = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 6)
		const endColor = crit ? '#ffd34a' : '#ff3c3c'
		const size = crit ? 74 : 48
		const textLabel = badge ? `${badge}\n-${value}${crit ? '!' : ''}` : `-${value}${crit ? '!' : ''}`
		t.setText(textLabel)
			.setAlign('center')
			.setFontFamily('"Noto Serif", Georgia, serif')
			.setFontStyle('bold italic')
			.setFontSize(size)
			.setColor('#ffffff') // bắt đầu bằng trắng rực rồi chuyển sang vàng/đỏ
			.setStroke('#180608', crit ? 10 : 7)
			.setShadow(3, 4, '#000000', 4, true, true)
			.setPosition(x + (Math.random() - 0.5) * 34, y)
			.setAngle(tilt)
			.setAlpha(1)
			.setScale(0.2)
			.setVisible(true)

		// Spring bounce pop (nảy to overshoot rồi thu về có lực)
		this.scene.tweens.add({
			targets: t,
			scale: crit ? 1.32 : 1.12,
			duration: 135,
			ease: 'Back.out',
			onComplete: () => {
				this.scene.tweens.add({ targets: t, scale: 1.0, duration: 220, ease: 'Bounce.out' })
			},
		})
		// Chuyển màu từ trắng rực -> vàng/đỏ rực
		this.scene.time.delayedCall(90, () => {
			if (t.visible) t.setColor(crit ? '#fff1a6' : '#ff9a76')
		})
		this.scene.time.delayedCall(190, () => {
			if (t.visible) t.setColor(endColor)
		})
		// Quỹ đạo parabol nảy có gia tốc trọng trường (chuẩn JRPG)
		const x0 = x + (Math.random() - 0.5) * 28
		const vx = (Math.random() - 0.5) * (crit ? 140 : 100)
		const vy0 = -(crit ? 340 : 255)
		const gravity = 940
		this.scene.tweens.addCounter({
			from: 0,
			to: 0.78,
			duration: 780,
			onUpdate: (tw) => {
				if (!t.visible) return
				const elapsed = tw.getValue()
				t.x = x0 + vx * elapsed
				t.y = y + vy0 * elapsed + 0.5 * gravity * elapsed * elapsed
			},
			onComplete: () => {
				t.setVisible(false).setAngle(0).setShadow(0, 0)
				this.freeTexts.push(t)
			},
		})
		this.scene.tweens.add({
			targets: t,
			alpha: 0,
			delay: 460,
			duration: 320,
		})
	}

	// Chữ chiêu thức kiểu thư pháp/manga hiện nhanh cạnh nhân vật
	skillName(x, y, name, color = '#ffe9a6', dir = 1, tag = '') {
		const t = this.freeTexts.pop()
		if (!t) return
		const startX = x - dir * 85
		const endX = x + dir * 14
		const tilt = dir * -4
		const label = tag ? `${tag} · ${name}` : name

		// Dải mực loang trượt theo phía sau chữ
		const rib = this.skillRibbon
		this.scene.tweens.killTweensOf(rib)
		rib.setVisible(true).setPosition(startX, y).setAngle(tilt).setScale(0.45, 0.78).setAlpha(0)
		this.scene.tweens.add({
			targets: rib,
			x: endX,
			scaleX: 1.0,
			scaleY: 0.92,
			alpha: 0.88,
			duration: 140,
			ease: 'Cubic.out',
			onComplete: () => {
				this.scene.tweens.add({
					targets: rib,
					x: endX + dir * 32,
					alpha: 0,
					delay: 420,
					duration: 240,
					onComplete: () => rib.setVisible(false),
				})
			},
		})
		this.inkSplash(endX, y, 6, { color: 0x10141c, speed: 140, life: 0.35, size: 0.55, dir })

		t.setText(label)
			.setFontFamily('"Srisakdi", "Charm", "Noto Serif", Georgia, serif')
			.setFontStyle('bold')
			.setFontSize(tag === 'TUYỆT KỸ!' || tag === '🛡 PARRY!' ? 40 : 34)
			.setColor('#ffffff')
			.setStroke('#0b0d12', 8)
			.setShadow(0, 0, color, 14, true, true)
			.setPosition(startX, y)
			.setAngle(tilt)
			.setAlpha(0)
			.setScale(0.65)
			.setVisible(true)

		this.scene.tweens.add({
			targets: t,
			x: endX,
			scale: 1.08,
			alpha: 1,
			duration: 140,
			ease: 'Back.out',
			onComplete: () => {
				t.setColor(color)
				this.scene.tweens.add({
					targets: t,
					x: endX + dir * 28,
					scale: 1.0,
					alpha: 0,
					delay: 420,
					duration: 240,
					onComplete: () => {
						t.setVisible(false).setAngle(0).setShadow(0, 0)
						this.freeTexts.push(t)
					},
				})
			},
		})
	}

	// =========================================================================
	// 7. VÒNG XOÁY HỒI MÁU & HÀO QUANG CHIẾN THẮNG
	// =========================================================================
	heal(x, feetY, value) {
		// Sprite-sheet heal từ public/vfx/ (frame 35-57: hạt sáng & đài hoa không dính bóng mẫu) ngay chân tướng
		this.playAtlas('heal', x, feetY + 6, {
			scale: 2.35,
			originX: 0.5,
			originY: 0.92,
			tint: 0x7bffa2,
			depth: 15.5,
			blend: Phaser.BlendModes.ADD,
		})
		// Vòng xoáy hồi máu mượt mà rực lục bay từ chân lên
		for (let i = 0; i < 3; i++) {
			const ring = this.scene.add
				.image(x, feetY - 12, 'heal_ring')
				.setDepth(13.5)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setScale(0.45)
				.setAlpha(0)
			this.scene.tweens.add({
				targets: ring,
				y: feetY - 195,
				scaleX: 1.35,
				scaleY: 1.15,
				alpha: { from: 0.95, to: 0 },
				delay: i * 140,
				duration: 760,
				ease: 'Cubic.out',
				onComplete: () => ring.destroy(),
			})
		}
		// Hạt lục xoắn ốc bay lên
		for (let i = 0; i < 24; i++) {
			const ang = (i / 24) * Math.PI * 2
			this.emit(x + Math.cos(ang) * 52, feetY - 15 - Math.random() * 140, {
				vx: -Math.sin(ang) * 55,
				vy: -90 - Math.random() * 110,
				g: -20,
				life: 0.8 + Math.random() * 0.45,
				size: 1.1 + Math.random() * 0.8,
				color: i % 3 === 0 ? 0xffffff : 0x5be37d,
			})
		}
		this.screenFlash(0x5be37d, 0.14, 240)
		const t = this.freeTexts.pop()
		if (!t) return
		t.setText(`+${value} HP`)
			.setFontFamily('"Noto Serif", Georgia, serif')
			.setFontStyle('bold')
			.setFontSize(42)
			.setColor('#6bff95')
			.setStroke('#0a2914', 7)
			.setShadow(0, 0, '#5be37d', 10, true, true)
			.setPosition(x, feetY - 210)
			.setScale(0.4)
			.setAlpha(1)
			.setVisible(true)
		this.scene.tweens.add({ targets: t, scale: 1.1, duration: 220, ease: 'Back.out' })
		this.scene.tweens.add({ targets: t, y: feetY - 300, duration: 1050, ease: 'Cubic.out' })
		this.scene.tweens.add({
			targets: t,
			alpha: 0,
			delay: 550,
			duration: 500,
			onComplete: () => {
				t.setVisible(false).setShadow(0, 0)
				this.freeTexts.push(t)
			},
		})
	}

	// Luồng kiếm quang chiếu thẳng lên trời khi chiến thắng (kết hợp holy-pillar từ public/vfx)
	victoryBeam(x, feetY, color = 0xffd954) {
		this.playAtlas('holy-pillar', x, feetY + 8, {
			scale: 1.65,
			originX: 0.5,
			originY: 0.94,
			tint: color,
			depth: 13.2,
			blend: Phaser.BlendModes.ADD,
		})
		const beam = this.scene.add
			.rectangle(x, feetY - 120, 34, 460, color)
			.setOrigin(0.5, 0.75)
			.setDepth(13)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setAlpha(0.85)
		this.scene.tweens.add({
			targets: beam,
			scaleX: 2.8,
			alpha: 0,
			duration: 620,
			ease: 'Cubic.out',
			onComplete: () => beam.destroy(),
		})
		this.burst(x, feetY - 140, 22, { color, speed: 340, life: 0.7, size: 1.4, g: 180, up: 120 })
	}

	// =========================================================================
	// 8. M5 & M6: VFX RIÊNG THEO 9 LOÀI QUÁI, HIỆU ỨNG CHẾT, PHÁ KHIÊN & 5 TƯỚNG
	// =========================================================================
	playMonsterCombatFx(attackerFighter, targetFighter, combatFx = {}) {
		const arch = combatFx?.archetype || 'blade'
		const sfxKind = combatFx?.sfx || arch
		const tint = hexToInt(combatFx?.color || '#dc2626')
		const ax = attackerFighter?.sprite?.x ?? 380
		const ay = attackerFighter?.centerY ?? 380
		const tx = targetFighter?.sprite?.x ?? 900
		const tFeet = targetFighter?.feetY ?? 480
		const ty = targetFighter?.centerY ?? (tFeet - 60)
		const dir = attackerFighter?.dir ?? 1

		if (audio?.monsterSfx) audio.monsterSfx(sfxKind)

		switch (arch) {
			case 'boar': {
				this.playAtlas('dash-strike', tx - dir * 18, tFeet + 4, { flipX: dir < 0, scale: 1.65, tint: 0xc28554, depth: 16.2 })
				this.groundDust(tx, tFeet, dir, 12)
				this.burst(tx, ty + 18, 16, { color: 0xa16207, speed: 310, size: 1.25, g: 580, up: 90 })
				break
			}
			case 'blade': {
				this.playAtlas('heavy-cleave', tx - dir * 12, tFeet + 4, { flipX: dir < 0, scale: 1.7, tint: 0xdc2626, depth: 16.2 })
				this.slash(tx, ty, { dir, crit: false, color: 0xe5e7eb, mode: 'diag_down', scale: 0.95 })
				this.playAtlas('hit-spark', tx, ty, { scale: 1.5, tint: 0xfef08a, depth: 16.6 })
				this.burst(tx, ty, 14, { color: 0xfde047, speed: 340, size: 1.15 })
				break
			}
			case 'claw': {
				this.slash(tx - 10, ty - 14, { dir, crit: false, color: 0xbae6fd, mode: 'diag_down', scale: 0.85 })
				this.slash(tx + 12, ty + 6, { dir, crit: false, color: 0xffffff, mode: 'diag_up', scale: 0.85 })
				this.burst(tx, ty, 16, { color: 0xe0f2fe, speed: 330, size: 1.2, g: 240 })
				this.groundDust(tx, tFeet, dir, 7)
				break
			}
			case 'slam': {
				this.playAtlas('heavy-cleave', tx, tFeet + 4, { scale: 1.65, tint: 0xd6b27c, depth: 16 })
				const wave = this.scene.add.ellipse(tx, tFeet + 2, 72, 22, 0xa8a29e, 0.22).setStrokeStyle(3, 0xfef3c7, 0.9).setDepth(15.5)
				this.scene.tweens.add({ targets: wave, scaleX: 2.1, scaleY: 1.7, alpha: 0, duration: 420, ease: 'Cubic.out', onComplete: () => wave.destroy() })
				for (let i = 0; i < 8; i++) {
					const r = this.scene.add.rectangle(tx + (Math.random() - 0.5) * 44, tFeet - 8, 8, 8, i % 2 ? 0x78716c : 0xd6d3d1).setDepth(16.4)
					this.scene.tweens.add({
						targets: r,
						x: r.x + (Math.random() - 0.5) * 110,
						y: tFeet - 42 - Math.random() * 48,
						angle: 180 + Math.random() * 180,
						alpha: 0,
						duration: 460,
						ease: 'Cubic.out',
						onComplete: () => r.destroy(),
					})
				}
				this.shake(0.009, 170)
				break
			}
			case 'venom': {
				this.flyDisc(ax + dir * 28, ay, tx, ty, { dir, crit: false, tint: 0x84cc16 })
				this.playAtlas('poison-cloud', tx, tFeet + 6, { scale: 1.45, originX: 0.5, originY: 0.9, tint: 0x4ade80, depth: 16.2 })
				this.scene.time.delayedCall(260, () => {
					this.playAtlas('poison-cloud', tx + 8, tFeet + 4, { scale: 1.15, originX: 0.5, originY: 0.9, tint: 0xa855f7, depth: 16.1, alpha: 0.8 })
				})
				this.motes(tx, ty, 12, { color: 0x84cc16, spread: 64, life: 0.8 })
				break
			}
			case 'water': {
				const isNguyet = /nguyệt giao/i.test(attackerFighter?.nameTag?.text || '')
				if (isNguyet) {
					this.playVideoVfx('vfx_nguyet_giao_wave', tx, tFeet - 48, { scale: 1.85, depth: 16.8, tint: 0xe0f2fe, fps: 10 })
				} else {
					this.flyDisc(ax + dir * 28, ay, tx, ty, { dir, crit: false, tint: 0x2dd4bf })
				}
				for (const [delay, w] of [[0, 66], [110, 90]]) {
					const ring = this.scene.add.ellipse(tx, tFeet + 2, w, 24, 0x2dd4bf, 0.16).setStrokeStyle(2.5, 0x99f6e4, 0.92).setDepth(15.6).setScale(0.5)
					this.scene.tweens.add({ targets: ring, scaleX: 1.85, scaleY: 1.65, alpha: 0, delay, duration: 480, ease: 'Cubic.out', onComplete: () => ring.destroy() })
				}
				this.burst(tx, ty, 16, { color: 0x5eead4, speed: 290, size: 1.15, g: 380, up: 120 })
				break
			}
			case 'ice': {
				this.playAtlas('dagger-flurry', tx, ty, { flipX: dir < 0, scale: 1.65, tint: 0x7dd3fc, depth: 16.2 })
				for (const [ox, ang] of [[-22, -16], [0, 0], [22, 16]]) {
					const shard = this.scene.add.triangle(tx + ox, tFeet - 6, 0, 44, 10, 0, 20, 44, 0xbae6fd, 0.9).setStrokeStyle(1.8, 0x0284c7, 0.95).setAngle(ang).setDepth(16.6)
					this.scene.tweens.add({ targets: shard, y: tFeet - 38, scaleY: 1.15, alpha: 0, duration: 540, ease: 'Cubic.out', onComplete: () => shard.destroy() })
				}
				this.burst(tx, ty, 14, { color: 0xbae6fd, speed: 300, size: 1.15 })
				break
			}
			case 'fire': {
				this.playAtlas('fire-ring', tx, tFeet + 8, { scale: 1.55, originX: 0.5, originY: 0.92, tint: 0xf97316, depth: 16.2, blend: Phaser.BlendModes.ADD })
				this.motes(tx, tFeet - 16, 14, { color: 0xfb923c, spread: 72, life: 0.75 })
				this.burst(tx, ty, 16, { color: 0xfde047, speed: 340, size: 1.25 })
				break
			}
			case 'thunder': {
				this.playAtlas('lightning-strike', tx, tFeet + 6, { scale: 1.75, originX: 0.5, originY: 0.94, tint: 0xfef08a, depth: 16.5, blend: Phaser.BlendModes.ADD })
				this.playAtlas('magic-circle-cast', tx, tFeet + 8, { scale: 1.25, originX: 0.5, originY: 0.85, tint: 0xfbbf24, depth: 15.6, blend: Phaser.BlendModes.ADD })
				this.burst(tx, ty - 14, 16, { color: 0xfde047, speed: 360, size: 1.2 })
				break
			}
			default:
				this.playAtlas('hit-spark', tx, ty, { scale: 1.5, tint, depth: 16.4 })
		}
	}

	playDeathVfx(x, feetY, centerY, deathVfx = 'dark_smoke', tint = 0xffffff) {
		switch (deathVfx) {
			case 'crystal_shatter':
				this.burst(x, centerY, 22, { color: 0x7dd3fc, speed: 380, size: 1.3 })
				this.motes(x, centerY, 12, { color: 0xe0f2fe, spread: 70, life: 0.8 })
				break
			case 'ember_ash':
				this.playAtlas('fire-ring', x, feetY + 4, { scale: 1.15, tint: 0xf97316, depth: 15.4, blend: Phaser.BlendModes.ADD })
				this.motes(x, centerY, 18, { color: 0xfb923c, spread: 80, life: 0.9 })
				this.inkSplash(x, centerY, 10, { color: 0x374151, speed: 180, size: 0.7 })
				break
			case 'water_bubbles': {
				const ring = this.scene.add.ellipse(x, feetY + 2, 74, 24, 0x2dd4bf, 0.2).setStrokeStyle(2.5, 0x99f6e4, 0.9).setDepth(15.2)
				this.scene.tweens.add({ targets: ring, scaleX: 1.8, scaleY: 1.6, alpha: 0, duration: 480, onComplete: () => ring.destroy() })
				this.motes(x, centerY, 16, { color: 0x5eead4, spread: 72, life: 0.85 })
				break
			}
			case 'gold_sparks':
				this.playAtlas('holy-pillar', x, feetY + 6, { scale: 1.25, originX: 0.5, originY: 0.94, tint: 0xfde047, depth: 15.6, blend: Phaser.BlendModes.ADD })
				this.burst(x, centerY, 20, { color: 0xfef08a, speed: 350, size: 1.3 })
				break
			case 'poison_mist':
				this.playAtlas('poison-cloud', x, feetY + 4, { scale: 1.3, originX: 0.5, originY: 0.9, tint: 0x4ade80, depth: 15.4 })
				this.motes(x, centerY, 14, { color: 0xa3e635, spread: 75, life: 0.9 })
				break
			case 'rock_shards':
			case 'dust_burst':
			case 'frost_dust':
				this.groundDust(x, feetY, 1, 14)
				this.burst(x, centerY, 16, { color: deathVfx === 'frost_dust' ? 0xe0f2fe : 0xa8a29e, speed: 290, size: 1.15, g: 520 })
				break
			case 'dark_smoke':
			default:
				this.playAtlas('dark-explosion', x, feetY + 2, { scale: 1.3, originX: 0.5, originY: 0.85, depth: 15.6 })
				this.inkSplash(x, centerY, 14, { color: 0x111827, accent: tint, speed: 260, size: 0.9 })
				break
		}
	}

	shieldShatter(x, feetY, centerY) {
		audio.shieldBreak?.()
		this.hitstop(110)
		this.shake(0.016, 260)
		this.playAtlas('divine-shield', x, centerY, { scale: 1.9, tint: 0xfde047, depth: 18, blend: Phaser.BlendModes.ADD })
		this.playAtlas('crit-hit', x, centerY, { scale: 1.85, tint: 0xfef08a, depth: 18.2 })
		this.burst(x, centerY, 28, { color: 0xfde047, speed: 460, size: 1.4, g: 480, up: 130 })
		this.skillName(x, feetY - 165, '💥 PHÁ VỠ KHIÊN!', '#fde047', 1, 'CỔ NGỮ')
	}

	playHeroSkillVfx(heroId, skill, attackerFighter, primaryTargetFighter, targetUnits = [], partyUnits = []) {
		if (!skill) return
		const ax = attackerFighter?.sprite?.x ?? 900
		const ay = attackerFighter?.centerY ?? 380
		const aFeet = attackerFighter?.feetY ?? 480
		const tx = primaryTargetFighter?.sprite?.x ?? 380
		const ty = primaryTargetFighter?.centerY ?? 380
		const tFeet = primaryTargetFighter?.feetY ?? 480
		const dir = attackerFighter?.dir ?? -1
		const targets = targetUnits.length ? targetUnits : (primaryTargetFighter ? [{ fighter: primaryTargetFighter }] : [])

		if (skill.sfx && typeof audio[skill.sfx] === 'function') {
			audio[skill.sfx]()
		}

		// Đạo Sĩ: hỗ trợ khiên/hồi máu
		if (skill.id === 'ds_c2') {
			this.playAtlas('magic-circle-cast', ax, aFeet + 8, { scale: 1.65, originX: 0.5, originY: 0.85, tint: 0xffe680, depth: 14, blend: Phaser.BlendModes.ADD })
			for (const u of partyUnits) {
				if (!u?.alive || !u.fighter) continue
				this.playAtlas('divine-shield', u.fighter.sprite.x, u.fighter.feetY + 2, { scale: 1.35, originX: 0.5, originY: 0.88, tint: 0xfde68a, depth: 16.2, blend: Phaser.BlendModes.ADD })
			}
			return
		}
		if (skill.id === 'ds_ult') {
			for (const u of partyUnits) {
				if (!u?.alive || !u.fighter) continue
				this.playAtlas('heal-aoe', u.fighter.sprite.x, u.fighter.feetY + 4, { scale: 1.35, originX: 0.5, originY: 0.88, tint: 0x6bff95, depth: 16, blend: Phaser.BlendModes.ADD })
			}
			return
		}

		// Kiếm Khách
		if (skill.id === 'kk_c1') {
			this.slash(tx, ty - 10, { dir, crit: false, color: 0xe2f4ff, mode: 'diag_down', scale: 0.95 })
			this.scene.time.delayedCall(90, () => {
				this.slash(tx, ty + 6, { dir: -dir, crit: false, color: 0xffffff, mode: 'diag_up', scale: 0.95 })
			})
			return
		}
		if (skill.id === 'kk_c2') {
			for (const u of targets) {
				if (!u?.fighter) continue
				this.swordBarrage(ax, ay - 30, u.fighter.sprite.x, u.fighter.centerY, { dir, crit: false, tint: 0x7fe3ff })
			}
			return
		}
		if (skill.id === 'kk_c3') {
			this.darken(true, 0.56)
			this.critSlashFlash(0xffffff)
			this.scene.time.delayedCall(190, () => this.darken(false))
			return
		}
		if (skill.id === 'kk_ult') {
			this.playAtlas('holy-pillar', tx, tFeet + 8, { scale: 1.85, originX: 0.5, originY: 0.94, tint: 0xffd34a, depth: 16.5, blend: Phaser.BlendModes.ADD })
			return
		}

		// Nữ Hiệp (Băng)
		if (skill.id === 'nh_c1') {
			this.petals(tx, ty, 12, { dir, spread: 90, speed: 210 })
			this.playAtlas('leaf-storm', tx, tFeet + 4, { flipX: dir < 0, scale: 1.55, originX: 0.5, originY: 0.88, tint: 0xbae6fd, depth: 16.2 })
			return
		}
		if (skill.id === 'nh_c2' || skill.id === 'nh_ult') {
			for (const u of targets) {
				if (!u?.fighter) continue
				this.playAtlas('dagger-flurry', u.fighter.sprite.x, u.fighter.centerY, { flipX: dir < 0, scale: 1.55, tint: 0x7dd3fc, depth: 16.3 })
				this.burst(u.fighter.sprite.x, u.fighter.centerY, 10, { color: 0xbae6fd, speed: 260, size: 1.05 })
			}
			if (skill.id === 'nh_ult') {
				this.playAtlas('magic-circle-cast', tx, tFeet + 8, { scale: 1.75, tint: 0xa5f3fc, depth: 15.6, blend: Phaser.BlendModes.ADD })
			}
			return
		}
		if (skill.id === 'nh_c3') {
			this.playAtlas('magic-circle-cast', tx, tFeet + 8, { scale: 1.55, originX: 0.5, originY: 0.88, tint: 0xe0f2fe, depth: 16.2, blend: Phaser.BlendModes.ADD })
			this.playAtlas('crit-hit', tx, ty, { scale: 1.7, tint: 0x7dd3fc, depth: 16.5 })
			this.burst(tx, ty, 20, { color: 0xe0f2fe, speed: 340, size: 1.2 })
			return
		}

		// Đạo Sĩ (Lôi)
		if (skill.id === 'ds_c1') {
			this.flyDisc(ax, ay, tx, ty, { dir, crit: false, tint: 0xfde047 })
			this.playAtlas('lightning-strike', tx, tFeet + 6, { scale: 1.5, originX: 0.5, originY: 0.94, tint: 0xfef08a, depth: 16.4, blend: Phaser.BlendModes.ADD })
			return
		}
		if (skill.id === 'ds_c3') {
			targets.forEach((u, i) => {
				if (!u?.fighter) return
				this.scene.time.delayedCall(i * 95, () => {
					this.playAtlas('lightning-strike', u.fighter.sprite.x, u.fighter.feetY + 6, { scale: i === 0 ? 1.85 : 1.35, originX: 0.5, originY: 0.94, tint: 0xfde047, depth: 16.5, blend: Phaser.BlendModes.ADD })
				})
			})
			return
		}

		// Pháp Sư Cổ Ngữ (Hỏa)
		if (skill.id === 'ps_c1') {
			this.flyDisc(ax, ay, tx, ty, { dir, crit: false, tint: 0xfb923c })
			this.motes(tx, ty, 12, { color: 0xf97316, spread: 64, life: 0.7 })
			return
		}
		if (skill.id === 'ps_c2' || skill.id === 'ps_ult') {
			if (skill.id === 'ps_ult') {
				this.playAtlas('magic-circle-cast', tx, tFeet - 110, { scale: 1.75, tint: 0xfbbf24, depth: 16.8, blend: Phaser.BlendModes.ADD })
			}
			for (const u of targets) {
				if (!u?.fighter) continue
				this.playAtlas('fire-ring', u.fighter.sprite.x, u.fighter.feetY + 8, { scale: 1.45, originX: 0.5, originY: 0.92, tint: 0xf97316, depth: 16, blend: Phaser.BlendModes.ADD })
			}
			return
		}
		if (skill.id === 'ps_c3') {
			this.playAtlas('fire-tornado', tx, tFeet + 6, { scale: 1.75, originX: 0.5, originY: 0.9, tint: 0xef4444, depth: 16.5, blend: Phaser.BlendModes.ADD })
			return
		}

		// Ảnh Vệ (Độc)
		if (skill.id === 'av_c1') {
			this.playAtlas('dagger-flurry', tx, ty, { flipX: dir < 0, scale: 1.5, tint: 0xa3e635, depth: 16.2 })
			this.playAtlas('poison-cloud', tx, tFeet + 4, { scale: 1.25, originX: 0.5, originY: 0.9, tint: 0xa855f7, depth: 16.1 })
			return
		}
		if (skill.id === 'av_c2') {
			if (attackerFighter?.sprite) this.afterimage(attackerFighter.sprite, 0xc084fc, 0.75, 280)
			this.playAtlas('dash-strike', tx, tFeet + 4, { flipX: dir < 0, scale: 1.65, tint: 0xc084fc, depth: 16.4 })
			return
		}
		if (skill.id === 'av_c3') {
			for (let i = 0; i < 5; i++) {
				this.scene.time.delayedCall(i * 55, () => {
					this.slash(tx + (Math.random() - 0.5) * 36, ty + (Math.random() - 0.5) * 34, { dir: i % 2 ? -dir : dir, crit: i === 4, color: i % 2 ? 0xa855f7 : 0x4ade80, mode: i % 2 ? 'diag_up' : 'diag_down', scale: 0.85 })
				})
			}
			this.playAtlas('poison-cloud', tx, tFeet + 4, { scale: 1.45, tint: 0xa855f7, depth: 16.3 })
			return
		}
		if (skill.id === 'av_ult') {
			this.playAtlas('dark-explosion', tx, tFeet + 4, { scale: 1.75, originX: 0.5, originY: 0.88, tint: 0x9333ea, depth: 16.4 })
			this.playAtlas('crit-hit', tx, ty, { scale: 1.75, tint: 0xc084fc, depth: 16.6 })
		}
	}

	// ---------- camera ----------
	shake(strength = 0.005, dur = 140) {
		if (this.scene.camJuice) {
			this.scene.camJuice.addTrauma(Phaser.Math.Clamp(strength * 38, 0.12, 0.95))
			return
		}
		try {
			const s = JSON.parse(localStorage.getItem('kktv_settings_v1') || '{}')
			if (s.reduceShake) return
		} catch { /* ignore */ }
		this.scene.cameras.main.shake(dur, strength)
	}

	darken(on, alpha = 0.45) {
		this.scene.tweens.killTweensOf(this.dark)
		this.scene.tweens.add({ targets: this.dark, alpha: on ? alpha : 0, duration: on ? 120 : 280 })
	}

	// ---------- cập nhật mỗi frame ----------
	update(delta, timeMs = 0) {
		const dt = Math.min(delta, 50) / 1000
		const timeSec = timeMs / 1000

		this.updateAtmosphere(dt, timeSec)

		for (let i = this.parts.length - 1; i >= 0; i--) {
			const p = this.parts[i]
			p.life -= dt
			if (p.life <= 0) {
				p.im.setVisible(false)
				p.pool.push(p.im)
				this.parts[i] = this.parts[this.parts.length - 1]
				this.parts.pop()
				continue
			}
			if (p.drag) {
				const d = Math.max(0, 1 - p.drag * dt)
				p.vx *= d
				p.vy *= d
			}
			p.vy += p.g * dt
			p.x += (p.vx + (p.sway ? Math.sin(timeSec * 5 + p.phase) * p.sway : 0)) * dt
			p.y += p.vy * dt
			const k = p.life / p.max
			p.im.setPosition(p.snapPx ? snap(p.x) : p.x, p.snapPx ? snap(p.y) : p.y).setAlpha(Math.min(1, k * 1.5))
			if (p.spin) p.im.rotation += p.spin * dt
			if (p.shrink) p.im.setScale(Math.max(0.22, p.size * (0.35 + 0.65 * k)))
		}

		for (let i = this.slashes.length - 1; i >= 0; i--) {
			const s = this.slashes[i]
			s.t += dt
			if (s.t < s.dur) {
				this.drawSlash(s, s.t / s.dur)
			} else {
				if (!s.done) {
					this.drawSlash(s, 1)
					s.done = true
				}
				const f = (s.t - s.dur) / s.fade
				if (f >= 1) {
					s.g.clear().setVisible(false)
					this.freeSlashes.push(s.g)
					this.slashes.splice(i, 1)
				} else {
					s.g.setAlpha((1 - f) * (1 - f))
				}
			}
		}
	}
}
