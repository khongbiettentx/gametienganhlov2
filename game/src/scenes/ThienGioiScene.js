import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnScenicNpc,
	spawnScenicPatrol,
	spawnScenicJumpingKoi,
	updateScenicScene,
} from './ScenicMapBase.js'

const MAP = SAMPLE_ASSETS.scenicV2.thien_gioi

// Thiên Giới — Scenic Map v2 theo sát Clip 2 (00:12–00:18):
// Sân đá cẩm thạch đào tiên & hạc trắng đi dạo → Cầu vòm ngọc xanh bắc qua biển mây & hồ cá koi → 4 trụ Cổ Ngữ vàng & cổng Thiên Cung rực sáng.
export default class ThienGioiScene extends Phaser.Scene {
	constructor() {
		super('ThienGioiScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[ThienGioi] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['tg_npc_van_s', 'tg_npc_hacdong_s', 'tg_npc_giuvuon_s', 'tg_npc_suquan_s'],
			extraNpcAnim: ['tg_npc_van_s', 'tg_npc_hacdong_s', 'tg_npc_giuvuon_s', 'tg_npc_suquan_s'],
			extraSheets: ['su_phu'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 660
		const sy = this.spawnPos?.y ?? 520

		const solidRects = [
			{ x: 0, y: 0, w: 4600, h: 120 },         // Rìa mây trên
		]
		const waterRects = [
			{ x: 1740, y: 0, w: 1020, h: 920 },      // Biển mây & hồ cá koi dưới cầu ngọc
		]
		const bridgeRects = [
			{ x: 1680, y: 310, w: 1120, h: 320 },    // Cầu vòm ngọc xanh
		]

		createScenicWorld(this, {
			zoneKey: 'thien_gioi',
			zoneTitle: '✨ Thiên Giới',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			fadeColor: [255, 248, 224],
			glows: [
				{ x: 640, y: 460, r: 95, color: 0xfef08a, alpha: 0.22 },
				{ x: 2260, y: 440, r: 105, color: 0x67e8f9, alpha: 0.20 },
				{ x: 3440, y: 470, r: 90, color: 0xfbbf24, alpha: 0.28 },
				{ x: 4040, y: 360, r: 175, color: 0xfef08a, alpha: 0.26 },
			],
			particles: { kind: 'petal', count: 22, vx: [-18, -4], vy: [16, 36] },
			waypoints: [
				{ name: 'Vườn Đào Bạch Ngọc', safe: true, x: 660, y: 520, desc: 'Sân đá cẩm thạch đào tiên & đàn hạc trắng dạo bước.' },
				{ name: 'Cầu Ngọc Hồ Cá Koi', safe: true, x: 2240, y: 445, desc: 'Cầu vòm ngọc xanh bắc qua biển mây và hồ sen cá koi.' },
				{ name: 'Thiên Cung & Bát Quái', safe: false, x: 3920, y: 515, desc: '4 trụ Cổ Ngữ vàng dẫn thẳng lên cổng Thiên Cung rực sáng!' },
			],
			portals: [
				{ id: 'tg_to_mv', x: 395, y: 585, color: 0xef4444, label: '🔥 Về Ma Vực', prompt: '[E] hoặc Click: Quay về Ma Vực', onTrigger: () => this.goToMaVuc() },
			],
		})

		// 3 chim hạc trắng đầu đỏ đi dạo thanh thoát trên sân cẩm thạch!
		const craneKey = SAMPLE_ASSETS.pets?.pet_crane?.key
		if (craneKey && this.textures.exists(craneKey)) {
			const ca = `${craneKey}_tg_walk`
			if (!this.anims.exists(ca)) {
				this.anims.create({ key: ca, frames: this.anims.generateFrameNumbers(craneKey, { start: 0, end: 3 }), frameRate: 5, repeat: -1 })
			}
			[
				[520, 485, 110],
				[790, 565, -90],
				[3940, 495, 76],
			].forEach(([cx, cy, dx]) => {
				const cr = this.add.sprite(cx, cy, craneKey, 0).setOrigin(0.5, 1).setScale(1.18).setDepth(cy).play(ca)
				this.tweens.add({
					targets: cr, x: cx + dx, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.inOut',
					onYoyo: () => cr.setFlipX(dx > 0), onRepeat: () => cr.setFlipX(dx < 0),
				})
			})
		}

		// Cá koi nhảy trong hồ ngọc xanh bên dưới cầu vòm ngọc
		spawnScenicJumpingKoi(this, 2120, 625, 300, 0.72)
		spawnScenicJumpingKoi(this, 2410, 650, 1400, 0.70)

		// NPCs & Tương tác Tổng Ôn Cổ Ngữ
		spawnScenicNpc(this, {
			id: 'tg_van', key: 'tg_npc_van_s', name: 'Tiên Lại Vân', x: 960, y: 495,
			dialog: 'Chào mừng lên Thiên Giới! Vượt qua Cầu Ngọc qua 4 trụ Cổ Ngữ vàng là tới Đại Điện Thiên Cung.',
		})
		spawnScenicNpc(this, {
			id: 'tg_su_quan', key: 'tg_npc_suquan_s', name: 'Sử Quan Sổ Trời', x: 3780, y: 505,
			prompt: '[E] hoặc Click: Tổng Ôn Toàn Bộ Cổ Ngữ',
			onTrigger: () => this.openAcademyReview(),
		})
		spawnScenicNpc(this, {
			id: 'tg_huyen_chan', sheetKey: 'su_phu', name: 'Huyền Chân', x: 4040, y: 390,
			dialog: 'Mọi hy vọng khôi phục Cổ Ngữ nay trao lại cho con — hãy đối mặt Cổ Ngữ Thần Long!',
		})

		const endlessAura = this.add.ellipse(4310, 485, 62, 24, 0xfbbf24, 0.30).setStrokeStyle(2, 0xfef08a, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		const endlessCore = this.add.circle(4310, 462, 13, 0xfef08a, 0.50).setStrokeStyle(2, 0xfbbf24, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(480)
		this.tweens.add({ targets: [endlessAura, endlessCore], scale: 1.2, alpha: 0.20, duration: 1200, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'tg_endless_trial', x: 4310, y: 485, radius: 88, label: '♾ Thiên Kiếp (Vô Tận)', labelOffset: 52, labelColor: '#fef08a', ringColor: 0xfbbf24,
			prompt: '[E] hoặc Click: Khiêu chiến Thiên Kiếp (Vô Tận)',
			onTrigger: () => this.openEndless(),
		})

		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterId: 'boss_co_ngu_than_long', isBoss: true, x: 4155, y: 520, dx: 24, safePos: { x: 660, y: 520 }, label: '👑 Cổ Ngữ Thần Long' })
	}

	openAcademyReview() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('ThienGioiScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.()
	}

	openEndless() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('ThienGioiScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.h?.onStart?.('endless', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all')
	}

	goToMaVuc() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('ThienGioiScene')
		this.scene.start('MaVucScene', { spawn: { x: 4150, y: 490 } })
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('ThienGioiScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
