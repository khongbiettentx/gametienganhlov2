// Hệ thống 7 layer parallax sàn đấu Anime HD cho cả 6 vùng (Mục 9.4 — KHÔNG dùng 1 background dính liền hay dải phẳng)
// L1: Trời (0) | L2: Mây (0.05) | L3: Núi xa (0.1) | L4: Rừng/Công trình giữa (0.3)
// L5: Mặt đất có phối cảnh thật (1.0) | L6: Cỏ/đá gần (1.0) | L7: Tiền cảnh 2 góc mép (1.15)
import Phaser from 'phaser'
import { GAME_W, GAME_H, GROUND_Y } from '../config'

const ZONE_STAGE_CFG = {
	lang_khoi_dau: {
		skyTint: 0xfff0cc,
		cloudTint: 0xfff8e6,
		farTint: 0x99b898,
		midTint: 0x8ea86c,
		groundTint: 0xc2ab7e,
		floorColor: 0x6e593d,
		floorStripe: 0x9c825a,
		sunColor: 0xffe082,
		fogColor: 0xfff3cc,
		fgTint: 0xffb7cf,
		particle: { color: [0xffd54f, 0xffe8a3, 0xffc1d8], vx: [-34, -10], vy: [20, 52], mode: 'fall', w: 9, h: 6 },
		sunbeams: true,
		waterStrip: false,
		props: [],
	},
	ho_nguyet: {
		skyTint: 0x1e3a5f,
		cloudTint: 0x475569,
		farTint: 0x334155,
		midTint: 0x1e40af,
		groundTint: 0x475569,
		floorColor: 0x1e293b,
		floorStripe: 0x38bdf8,
		sunColor: 0x7dd3fc,
		fogColor: 0x38bdf8,
		fgTint: 0x1e3a5f,
		particle: { color: [0x7dd3fc, 0xfef08a, 0xf9a8d4], vx: [-14, 14], vy: [-32, -10], mode: 'rise', w: 5, h: 5 },
		waterStrip: true,
		props: [],
	},
	son_mon: {
		skyTint: 0xffecd6,
		cloudTint: 0xfff5e4,
		farTint: 0xc8d8e4,
		midTint: 0x86a89a,
		groundTint: 0xa3a18f,
		floorColor: 0x625a4c,
		floorStripe: 0x7b7160,
		sunColor: 0xffd27d,
		fogColor: 0xfff0dd,
		fgTint: 0xffa6c9,
		particle: { color: [0xffb7cf, 0xffd6e5, 0xff91b4], vx: [-45, -18], vy: [35, 78], mode: 'fall', w: 10, h: 6 },
		waterStrip: false,
		props: [
			{ key: 'son_mon_gate', x: 640, y: 318, scale: 0.92, scroll: 0.34, sway: false },
			{ key: 'peach_tree', x: 165, y: 332, scale: 1.05, scroll: 0.42, sway: true },
			{ key: 'peach_tree', x: 1115, y: 332, scale: 1.0, flip: true, scroll: 0.42, sway: true },
			{ key: 'stone_lantern', x: 430, y: 334, scale: 0.72, scroll: 0.46, glow: 0xffd266 },
			{ key: 'stone_lantern', x: 850, y: 334, scale: 0.72, scroll: 0.46, glow: 0xffd266 },
		],
	},
	truc_lam: {
		skyTint: 0xcce8d6,
		cloudTint: 0xeaf7ef,
		farTint: 0x7ea89b,
		midTint: 0x4c7e5d,
		groundTint: 0x6c8856,
		floorColor: 0x3b5a3a,
		floorStripe: 0x4d734b,
		sunColor: 0xdff7b2,
		fogColor: 0xd8f0df,
		fgTint: 0x2c5a37,
		particle: { color: [0x6ca058, 0x8bc34a, 0xa8d672], vx: [-58, -22], vy: [30, 68], mode: 'fall', w: 14, h: 5 },
		waterStrip: true,
		props: [
			{ key: 'bamboo_pavilion', x: 640, y: 326, scale: 0.78, scroll: 0.32, sway: false },
			{ key: 'bamboo_dense', x: 120, y: 342, scale: 1.15, scroll: 0.45, sway: true },
			{ key: 'bamboo_dense', x: 310, y: 338, scale: 0.92, flip: true, scroll: 0.38, sway: true },
			{ key: 'bamboo_dense', x: 960, y: 338, scale: 0.92, scroll: 0.38, sway: true },
			{ key: 'bamboo_dense', x: 1150, y: 344, scale: 1.18, flip: true, scroll: 0.45, sway: true },
		],
	},
	tang_kinh_cac: {
		skyTint: 0x4e3524,
		cloudTint: 0x7d583d,
		farTint: 0x63412b,
		midTint: 0x734a2e,
		groundTint: 0x9b6e44,
		floorColor: 0x4d311e,
		floorStripe: 0x7c4f2e,
		sunColor: 0xffe49e,
		fogColor: 0x8f6239,
		fgTint: 0x2b180e,
		particle: { color: [0xffe8a3, 0xfbbf24, 0xfde68a], vx: [6, 18], vy: [-18, -5], mode: 'rise', w: 4, h: 4 },
		sunbeams: true,
		props: [
			{ key: 'bookshelf_ancient', x: 240, y: 336, scale: 1.12, scroll: 0.36 },
			{ key: 'bookshelf_ancient', x: 480, y: 332, scale: 1.02, scroll: 0.32 },
			{ key: 'bookshelf_ancient', x: 800, y: 332, scale: 1.02, scroll: 0.32 },
			{ key: 'bookshelf_ancient', x: 1040, y: 336, scale: 1.12, scroll: 0.36 },
			{ key: 'lantern_wood', x: 360, y: 270, scale: 0.78, scroll: 0.44, glow: 0xfbbf24, sway: true },
			{ key: 'lantern_wood', x: 920, y: 270, scale: 0.78, scroll: 0.44, glow: 0xfbbf24, sway: true },
		],
	},
	tuyet_son: {
		skyTint: 0xb7d9f2,
		cloudTint: 0xf0f9ff,
		farTint: 0x8cb8db,
		midTint: 0x628eb5,
		groundTint: 0xdbeafe,
		floorColor: 0x8aaec9,
		floorStripe: 0xb8d8ef,
		sunColor: 0xe0f2fe,
		fogColor: 0xe0f2fe,
		fgTint: 0x4b7496,
		particle: { color: [0xffffff, 0xe0f2fe, 0xbae6fd], vx: [-32, -8], vy: [42, 95], mode: 'fall', w: 6, h: 6 },
		props: [
			{ key: 'pine_snow', x: 145, y: 336, scale: 1.08, scroll: 0.4, sway: true },
			{ key: 'pine_snow', x: 1135, y: 336, scale: 1.08, flip: true, scroll: 0.4, sway: true },
			{ key: 'ice_crystal', x: 360, y: 336, scale: 0.92, scroll: 0.36, glow: 0x7dd3fc },
			{ key: 'ice_crystal', x: 920, y: 336, scale: 0.92, flip: true, scroll: 0.36, glow: 0x7dd3fc },
			{ key: 'snow_lantern', x: 640, y: 326, scale: 0.85, scroll: 0.34, glow: 0xbae6fd },
		],
	},
	ma_vuc: {
		skyTint: 0x4a1d28,
		cloudTint: 0x6e2a38,
		farTint: 0x3b1826,
		midTint: 0x4d1d24,
		groundTint: 0x5c342e,
		floorColor: 0x2b1619,
		floorStripe: 0x7c2d12,
		sunColor: 0xff6b35,
		fogColor: 0x7f1d1d,
		fgTint: 0x1c0d14,
		particle: { color: [0xf97316, 0xef4444, 0xfef08a], vx: [-16, 16], vy: [-65, -28], mode: 'rise', w: 5, h: 5 },
		lavaGlow: true,
		props: [
			{ key: 'broken_pillar', x: 185, y: 338, scale: 0.98, scroll: 0.38 },
			{ key: 'broken_pillar', x: 1095, y: 338, scale: 0.98, flip: true, scroll: 0.38 },
			{ key: 'demon_brazier', x: 385, y: 334, scale: 0.88, scroll: 0.44, glow: 0xf97316 },
			{ key: 'demon_brazier', x: 895, y: 334, scale: 0.88, scroll: 0.44, glow: 0xf97316 },
			{ key: 'demon_banner', x: 640, y: 322, scale: 0.95, scroll: 0.32, sway: true },
		],
	},
	thien_gioi: {
		skyTint: 0xd9ecff,
		cloudTint: 0xffffff,
		farTint: 0xb7d2f2,
		midTint: 0xd8c9a3,
		groundTint: 0xf5ebd2,
		floorColor: 0xb6c3d6,
		floorStripe: 0xfef3c7,
		sunColor: 0xfef08a,
		fogColor: 0xfef9c3,
		fgTint: 0xf9a8d4,
		particle: { color: [0xfde047, 0xfef9c3, 0xfbcfe8], vx: [-12, 12], vy: [-42, -16], mode: 'rise', w: 5, h: 5 },
		sunbeams: true,
		props: [
			{ key: 'cloud_cluster', x: 260, y: 295, scale: 1.25, scroll: 0.25, sway: true },
			{ key: 'cloud_cluster', x: 1020, y: 295, scale: 1.25, flip: true, scroll: 0.25, sway: true },
			{ key: 'jade_pillar', x: 165, y: 338, scale: 0.96, scroll: 0.42 },
			{ key: 'jade_pillar', x: 1115, y: 338, scale: 0.96, scroll: 0.42 },
			{ key: 'palace_lantern', x: 430, y: 300, scale: 0.78, scroll: 0.38, glow: 0xfef08a, sway: true },
			{ key: 'palace_lantern', x: 850, y: 300, scale: 0.78, scroll: 0.38, glow: 0xfef08a, sway: true },
		],
	},
}

export default class BattleStageLayers {
	constructor(scene) {
		this.scene = scene
		this.visible = false
		this.zone = 'truc_lam'
		this.usingHdStage = false
		this.dynamicObjs = []
		this.propEntries = []
		this.emitter = null
		this.hdStageImg = scene.add.image(GAME_W / 2, GAME_H / 2, '__DEFAULT').setScrollFactor(0).setDepth(7.4).setVisible(false)
		this.sunHalo = scene.add.circle(640, 175, 110, 0xffe49e, 0.24).setScrollFactor(0).setDepth(1.2).setBlendMode(Phaser.BlendModes.ADD).setVisible(false)
		// Layer 4: Mặt sàn đấu 2.5D tách rời hoàn toàn khỏi lớp trời & trung cảnh
		this.floorBase = scene.add.rectangle(GAME_W / 2, 480, GAME_W + 120, 480, 0x3b5a3a, 1).setScrollFactor(0).setDepth(7.6).setVisible(false)
		this.floorBandG = scene.add.graphics().setScrollFactor(0).setDepth(7.8).setVisible(false)
		this.waterBand = scene.add.rectangle(GAME_W / 2, 344, GAME_W + 120, 26, 0x38bdf8, 0.38).setScrollFactor(0).setDepth(7.9).setVisible(false)
		// Lớp phủ dịu nền sàn đấu để nhân vật & VFX nổi bật rõ nét (M4)
		this.dimScrim = scene.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W + 60, GAME_H + 60, 0x090d16, 0.26).setScrollFactor(0).setDepth(8.2).setVisible(false)
	}

	clearDynamic() {
		this.dynamicObjs.forEach((o) => o && o.destroy && o.destroy())
		this.dynamicObjs = []
		this.propEntries = []
		this.emitter = null
	}

	setZone(zoneKey) {
		this.zone = ZONE_STAGE_CFG[zoneKey] ? zoneKey : 'truc_lam'
		const cfg = ZONE_STAGE_CFG[this.zone]
		const scene = this.scene
		const hdKey = `stage_hd_${this.zone}`
		this.usingHdStage = scene.textures.exists(hdKey)
		if (this.usingHdStage) {
			this.hdStageImg.setTexture(hdKey).setDisplaySize(GAME_W * 1.05, GAME_H * 1.05).setPosition(GAME_W / 2, GAME_H / 2).setVisible(this.visible)
		} else {
			this.hdStageImg.setVisible(false)
		}

		// Đổi tint 5 layer parallax gốc có sẵn trong BattleScene
		for (const ts of scene.layers || []) {
			const name = ts.layer?.name
			if (this.usingHdStage) {
				ts.setVisible(false)
				continue
			}
			if (name === 'sky') ts.setTint(cfg.skyTint)
			else if (name === 'clouds') ts.setTint(cfg.cloudTint)
			else if (name === 'far') ts.setTint(cfg.farTint)
			else if (name === 'mid') ts.setTint(cfg.midTint)
			else if (name === 'bamboo') ts.setVisible(this.visible && (this.zone === 'truc_lam' || this.zone === 'son_mon')).setTint(this.zone === 'son_mon' ? 0xf3b8cf : 0x7aa874)
			else if (name === 'ground') ts.setTint(cfg.groundTint)
			else if (name === 'fg1' || name === 'fg2') ts.setTint(cfg.fgTint).setDepth(24)
		}

		this.sunHalo.setFillStyle(cfg.sunColor, 0.22).setVisible(this.visible && !this.usingHdStage)
		this.floorBase.setFillStyle(cfg.floorColor, 1).setVisible(this.visible && !this.usingHdStage)
		this.floorBandG.clear()
		this.floorBandG.setVisible(this.visible && !this.usingHdStage)
		// L5: Vẽ phối cảnh mặt đất thật (khi chưa có ảnh HD stage)
		const hy = 296
		const by = GAME_H
		const vpX = GAME_W / 2
		for (let i = 0; i < 6; i++) {
			const y0 = hy + i * 72
			this.floorBandG.fillStyle(i % 2 === 0 ? cfg.floorColor : cfg.floorStripe, 0.14 + i * 0.03)
			this.floorBandG.fillRect(0, y0, GAME_W, 72)
		}
		this.floorBandG.lineStyle(2, cfg.floorStripe, 0.34)
		for (let k = -5; k <= 5; k++) {
			const topX = vpX + k * 78
			const botX = vpX + k * 235
			this.floorBandG.lineBetween(topX, hy, botX, by)
		}
		const perspRows = [308, 326, 352, 386, 430, 488, 560, 650]
		perspRows.forEach((ry, idx) => {
			this.floorBandG.lineStyle(idx > 4 ? 2.5 : 1.5, cfg.floorStripe, 0.22 + idx * 0.04)
			this.floorBandG.lineBetween(0, ry, GAME_W, ry)
		})
		this.floorBandG.fillStyle(0xffffff, 0.05)
		this.floorBandG.fillEllipse(GAME_W / 2, 430, 980, 210)
		this.waterBand.setVisible(this.visible && !this.usingHdStage && Boolean(cfg.waterStrip))

		// L7: Tiền cảnh 2 góc mép (strictly x < 110 / x > 1170 — KHÔNG bao giờ che quái hoặc nhân vật)
		this.clearDynamic()
		for (const side of [-1, 1]) {
			const fx = side < 0 ? 32 : GAME_W - 32
			const frameTri = scene.add
				.ellipse(fx, GAME_H - 36, 155, 210, cfg.fgTint, 0.62)
				.setScrollFactor(0)
				.setDepth(24.2)
				.setVisible(this.visible)
			scene.tweens.add({ targets: frameTri, x: fx + side * 6, duration: 2900, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.dynamicObjs.push(frameTri)
		}

		// Tia nắng xiên hoặc ánh dung nham
		if (cfg.sunbeams) {
			for (const bx of [320, 680, 980]) {
				const beam = scene.add.polygon(bx, 180, [0, 0, 95, 0, 240, 420, 80, 420], cfg.sunColor, 0.08).setScrollFactor(0).setDepth(6.2).setBlendMode(Phaser.BlendModes.ADD).setVisible(this.visible)
				scene.tweens.add({ targets: beam, alpha: 0.14, duration: 2800, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
				this.dynamicObjs.push(beam)
			}
		}
		if (cfg.lavaGlow) {
			const lava = scene.add.rectangle(GAME_W / 2, 326, GAME_W + 80, 34, 0xf97316, 0.22).setScrollFactor(0).setDepth(6.4).setBlendMode(Phaser.BlendModes.ADD).setVisible(this.visible)
			scene.tweens.add({ targets: lava, alpha: 0.38, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.dynamicObjs.push(lava)
		}

		// Layer 3: Các đạo cụ / công trình rời của đúng vùng đặt ở trung cảnh (bỏ khi dùng HD Stage đã có sẵn kiến trúc)
		if (!this.usingHdStage) for (const p of cfg.props) {
			if (!scene.textures.exists(p.key)) continue
			const img = scene.add
				.image(p.x, p.y, p.key)
				.setOrigin(0.5, 1)
				.setScale(p.scale || 1)
				.setFlipX(Boolean(p.flip))
				.setScrollFactor(0)
				.setDepth(5.6 + (p.scroll || 0.35))
				.setVisible(this.visible)
			this.dynamicObjs.push(img)
			this.propEntries.push({ img, baseX: p.x, scroll: p.scroll || 0.35, sway: Boolean(p.sway), phase: p.x * 0.01 })
			if (p.glow) {
				const gl = scene.add.circle(p.x, p.y - 68, 42, p.glow, 0.22).setScrollFactor(0).setDepth(5.9 + (p.scroll || 0.35)).setBlendMode(Phaser.BlendModes.ADD).setVisible(this.visible)
				scene.tweens.add({ targets: gl, alpha: 0.4, scale: 1.15, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
				this.dynamicObjs.push(gl)
				this.propEntries.push({ img: gl, baseX: p.x, scroll: p.scroll || 0.35, sway: false, phase: 0 })
			}
		}

		// L7: Khi dùng HD stage, thêm tia nắng động lên trên tranh nền (tránh trùng nếu cfg.sunbeams đã bật)
		if (this.usingHdStage && !cfg.sunbeams) {
			for (const bx of [260, 620, 960]) {
				const beam = scene.add.polygon(bx, 180, [0, 0, 88, 0, 230, 420, 75, 420], cfg.sunColor, 0.07).setScrollFactor(0).setDepth(7.9).setBlendMode(Phaser.BlendModes.ADD).setVisible(this.visible)
				scene.tweens.add({ targets: beam, alpha: 0.13, duration: 2900, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
				this.dynamicObjs.push(beam)
			}
		}
		// Layer 5: Hạt chuyển động tiền cảnh riêng cho từng vùng
		if (!scene.textures.exists('stage_pt_dot')) {
			const g = scene.make.graphics({ add: false })
			g.fillStyle(0xffffff, 1)
			g.fillEllipse(7, 5, 12, 8)
			g.generateTexture('stage_pt_dot', 14, 10)
			g.destroy()
		}
		const pCfg = cfg.particle
		const pSys = scene.add.particles('stage_pt_dot').setDepth(24.5).setVisible(this.visible)
		const emitter = pSys.createEmitter({
			x: { min: 0, max: GAME_W + 120 },
			y: pCfg.mode === 'rise' ? GAME_H + 10 : -16,
			speedX: { min: pCfg.vx[0], max: pCfg.vx[1] },
			speedY: { min: pCfg.vy[0], max: pCfg.vy[1] },
			rotate: pCfg.mode === 'fall' ? { start: 0, end: 260 } : 0,
			lifespan: 9000,
			frequency: 190,
			scale: { min: pCfg.w / 18, max: pCfg.w / 10 },
			alpha: { start: 0.78, end: 0.08 },
			tint: pCfg.color,
			blendMode: pCfg.mode === 'rise' ? 'ADD' : 'NORMAL',
		})
		emitter.setScrollFactor(0)
		this.dynamicObjs.push(pSys)
		this.emitter = pSys
	}

	setVisible(vis) {
		this.visible = Boolean(vis)
		const cfg = ZONE_STAGE_CFG[this.zone] || ZONE_STAGE_CFG.truc_lam
		this.hdStageImg.setVisible(this.visible && this.usingHdStage)
		for (const ts of this.scene.layers || []) {
			if (this.usingHdStage) {
				ts.setVisible(false)
				continue
			}
			const name = ts.layer?.name
			if (name === 'bamboo') ts.setVisible(this.visible && (this.zone === 'truc_lam' || this.zone === 'son_mon'))
			else ts.setVisible(this.visible)
		}
		this.sunHalo.setVisible(this.visible && !this.usingHdStage)
		this.floorBase.setVisible(this.visible && !this.usingHdStage)
		this.floorBandG.setVisible(this.visible && !this.usingHdStage)
		this.waterBand.setVisible(this.visible && !this.usingHdStage && Boolean(cfg.waterStrip))
		this.dimScrim.setVisible(this.visible)
		this.dynamicObjs.forEach((o) => o && o.setVisible && o.setVisible(this.visible))
	}

	update(camX = 0, time = 0) {
		if (!this.visible) return
		const swayCam = Math.sin(time * 0.00055) * 14
		const effCam = camX + swayCam
		if (this.usingHdStage && this.hdStageImg.visible) {
			this.hdStageImg.x = GAME_W / 2 - effCam * 0.08
			this.hdStageImg.y = GAME_H / 2 + Math.sin(time * 0.0007) * 3
		}
		for (const pe of this.propEntries) {
			if (!pe.img?.active) continue
			pe.img.x = pe.baseX - effCam * pe.scroll
			if (pe.sway) {
				pe.img.setAngle(Math.sin(time * 0.0014 + pe.phase) * 1.4)
			}
		}
		if (this.waterBand.visible) {
			this.waterBand.alpha = 0.28 + Math.sin(time * 0.003) * 0.09
		}
	}
}
