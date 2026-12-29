import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { V3_VIDEO_ROSTER } from '../data/monsters.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnActionNpc,
	spawnScenicPatrol,
	spawnPixelfxLoop,
	updateScenicScene,
} from './ScenicMapBase.js'

const MAP = SAMPLE_ASSETS.scenicV3.thien_gioi

// Vùng 7 — Thần Giới (chuẩn 1:1 theo than gioi.mp4):
// Vườn Đào Tiên & Bàn Cờ → Chợ Mây & 3 Cầu Vòm Bạch Ngọc → 3 Đài Quan Tinh & Hồ Cá Koi → Đảo Sét & Nam Thiên Môn + Sân Bát Quái (Boss Cổ Ngữ Thần Long)
export default class ThienGioiScene extends Phaser.Scene {
	constructor() {
		super('ThienGioiScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[ThienGioi] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['spell_charge', 'fish_school', 'storm_cloud', 'spark_arc', 'sunburst'],
			v3NpcKeys: ['peach_fairy', 'chess_elder', 'martial', 'mage'],
			v3WildKeys: ['golden_guard'],
			v3BossKeys: ['golden_dragon'],
			extraSheets: ['su_phu'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 520
		const sy = this.spawnPos?.y ?? 485

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 90 },
		]
		const waterRects = []
		const bridgeRects = []

		createScenicWorld(this, {
			zoneKey: 'thien_gioi',
			zoneTitle: '✨ Thần Giới',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			fadeColor: [255, 248, 224],
			particles: { kind: 'petal', count: 22, vx: [-18, -4], vy: [16, 36] },
			glows: [
				{ x: 640, y: 410, r: 105, color: 0xfef08a, alpha: 0.22 },
				{ x: 3560, y: 310, r: 135, color: 0xc084fc, alpha: 0.22 },
				{ x: 5400, y: 455, r: 185, color: 0xfef08a, alpha: 0.28 },
			],
			waypoints: [
				{ name: 'Vườn Đào & Bàn Cờ Tiên', safe: true, x: 520, y: 485, desc: 'Tiên nữ hái đào hồng, các tiên ông đánh cờ & hạc trắng bay lượn.' },
				{ name: 'Chợ Mây & 3 Cầu Ngọc', safe: true, x: 2040, y: 470, desc: 'Phố chợ hoàng kim nối 3 cầu vòm bạch ngọc trên biển mây.' },
				{ name: '3 Đài Quan Tinh & Hồ Cá Koi', safe: true, x: 3560, y: 495, desc: 'Đài thiên văn Cổ Ngữ xoay tròn cạnh hồ sen cá koi ngọc xanh.' },
				{ name: 'Đảo Sét & Cổ Ngữ Thần Long', safe: false, x: 5110, y: 505, desc: 'Nam Thiên Môn, Kim Giáp Thần Binh & Boss Cổ Ngữ Thần Long!' },
			],
			portals: [
				{ id: 'tg_to_mv', x: 185, y: 515, color: 0xef4444, label: '🔥 Về Ma Vực', prompt: '[E] hoặc Click: Quay về Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'spell_charge', 3210, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'spell_charge', 3760, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'fish_school', 3670, 560, { scale: 1.15, alpha: 0.85, blend: 'NORMAL' })
		spawnPixelfxLoop(this, 'storm_cloud', 4590, 285, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spark_arc', 4570, 480, { scale: 0.95 })
		spawnPixelfxLoop(this, 'sunburst', 5385, 325, { scale: 1.45, alpha: 0.88 })

		// 3 Tiên nữ hái đào hồng & 2 Tiên ông đánh cờ
		;[[405, 485, false], [555, 470, true], [665, 505, true]].forEach(([fx, fy, fl], i) => {
			spawnActionNpc(this, { id: `tg_fairy_${i}`, v3Key: 'peach_fairy', x: fx, y: fy, flip: fl, hideLabel: true, scale: 0.62 })
		})
		spawnActionNpc(this, { id: 'tg_elder_1', v3Key: 'chess_elder', x: 750, y: 455, scale: 0.62, name: 'Tiên Ông Kỳ Đạo', dialog: 'Thế cờ ngàn năm chưa dứt — hãy vượt 3 cầu ngọc tiến lên Nam Thiên Môn!' })
		spawnActionNpc(this, { id: 'tg_elder_2', v3Key: 'chess_elder', x: 870, y: 455, flip: true, hideLabel: true, scale: 0.62 })

		// 4 Chim hạc trắng đầu đỏ bay lượn trên biển mây!
		const craneKey = SAMPLE_ASSETS.pets?.pet_crane?.key
		if (craneKey && this.textures.exists(craneKey)) {
			const ca = `${craneKey}_tg_fly`
			if (!this.anims.exists(ca)) {
				this.anims.create({ key: ca, frames: this.anims.generateFrameNumbers(craneKey, { start: 0, end: 3 }), frameRate: 5, repeat: -1 })
			}
			[[250, 240, 180], [920, 285, -160], [3440, 225, 210], [4920, 240, -140]].forEach(([cx, cy, dx]) => {
				const cr = this.add.sprite(cx, cy, craneKey, 0).setOrigin(0.5, 1).setScale(1.18).setDepth(720).play(ca)
				this.tweens.add({ targets: cr, x: cx + dx, duration: 5200, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => cr.setFlipX(dx > 0), onRepeat: () => cr.setFlipX(dx < 0) })
				this.tweens.add({ targets: cr, y: cy - 16, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			})
		}

		// Pháp sư Đài Quan Tinh & Huyền Chân trước Nam Thiên Môn
		spawnActionNpc(this, { id: 'tg_obs_1', v3Key: 'mage', action: 'mage', name: 'Sử Quan Sổ Trời', x: 3310, y: 345, scale: 0.62, prompt: '[E] hoặc Click: Tổng Ôn Toàn Bộ Cổ Ngữ', onTrigger: () => this.openAcademyReview() })
		spawnActionNpc(this, { id: 'tg_obs_2', v3Key: 'mage', action: 'mage', x: 3710, y: 305, flip: true, hideLabel: true, scale: 0.60 })
		spawnActionNpc(this, { id: 'tg_huyen_chan', sheetKey: 'su_phu', name: 'Huyền Chân', x: 5055, y: 515, scale: 1.22, dialog: 'Mọi hy vọng khôi phục Cổ Ngữ nay trao lại cho con — hãy đối mặt Cổ Ngữ Thần Long!' })

		// Ấn Thiên Kiếp (Vô Tận) phát sáng vàng
		const endlessAura = this.add.ellipse(5460, 520, 62, 24, 0xfbbf24, 0.34).setStrokeStyle(2, 0xfef08a, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		const endlessCore = this.add.circle(5460, 495, 13, 0xfef08a, 0.54).setStrokeStyle(2, 0xfbbf24, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(480)
		this.tweens.add({ targets: [endlessAura, endlessCore], scale: 1.2, alpha: 0.20, duration: 1200, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'tg_endless_trial', x: 5460, y: 520, radius: 88, label: '♾ Thiên Kiếp (Vô Tận)', labelOffset: 54, labelColor: '#fef08a', ringColor: 0xfbbf24,
			prompt: '[E] hoặc Click: Khiêu chiến Thiên Kiếp (Vô Tận)',
			onTrigger: () => this.openEndless(),
		})

		// Kim Giáp Thần Binh trấn đảo sét & BOSS Cổ Ngữ Thần Long tại Sân Bát Quái!
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, x: 4520, y: 495, dx: 48, scale: 0.66, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, x: 4695, y: 525, dx: -44, scale: 0.66, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.boss_golden_dragon, isBoss: true, x: 5265, y: 475, dx: 20, scale: 1.18, safePos: { x: 520, y: 485 }, label: '👑 Cổ Ngữ Thần Long' })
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
		this.scene.start('MaVucScene', { spawn: { x: 5440, y: 445 } })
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
