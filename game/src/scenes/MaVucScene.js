import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnScenicNpc,
	spawnScenicPatrol,
	updateScenicScene,
} from './ScenicMapBase.js'

const MAP = SAMPLE_ASSETS.scenicV2.ma_vuc

// Ma Vực — Scenic Map v2 theo sát Clip 1 (00:20–00:26):
// Phế tích tường thành đá tối + chậu lửa & cờ rách đỏ → Cầu đá nứt vượt vực dung nham & bãi bia Cổ Ngữ nghiêng → Đấu trường Boss tròn đá đen viền vòng Cổ Ngữ đỏ phát sáng.
export default class MaVucScene extends Phaser.Scene {
	constructor() {
		super('MaVucScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[MaVuc] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['mv_npc_khai_s', 'mv_npc_thaydong_s', 'mv_npc_laibuon_s', 'mv_npc_thoren_s'],
			extraNpcAnim: ['mv_npc_khai_s', 'mv_npc_thaydong_s', 'mv_npc_laibuon_s', 'mv_npc_thoren_s'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 720
		const sy = this.spawnPos?.y ?? 530

		const solidRects = [
			{ x: 0, y: 0, w: 660, h: 240 },          // Thành cổ phía trên trái
		]
		const waterRects = [
			{ x: 1620, y: 0, w: 860, h: 920 },       // Vực dung nham sâu dưới cầu đá
			{ x: 3420, y: 0, w: 1238, h: 240 },      // Vực tím trên đấu trường Boss
			{ x: 3420, y: 690, w: 1238, h: 230 },    // Vực tím dưới đấu trường Boss
		]
		const bridgeRects = [
			{ x: 1580, y: 310, w: 960, h: 360 },     // Cầu đá nứt bắc qua khe dung nham
			{ x: 3420, y: 240, w: 1120, h: 460 },    // Hành lang & đấu trường Boss tròn
		]

		createScenicWorld(this, {
			zoneKey: 'ma_vuc',
			zoneTitle: '🔥 Ma Vực',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			fadeColor: [24, 10, 14],
			glows: [
				{ x: 645, y: 495, r: 95, color: 0xf97316, alpha: 0.25 },
				{ x: 2040, y: 590, r: 135, color: 0xff5a1f, alpha: 0.26 },
				{ x: 4160, y: 470, r: 175, color: 0xf43f5e, alpha: 0.24 },
			],
			particles: { kind: 'ember', count: 26, vx: [-14, 16], vy: [-62, -26] },
			waypoints: [
				{ name: 'Pháo Đài Đổ Nát', safe: true, x: 720, y: 530, desc: 'Tường thành vỡ, cờ rách đỏ & chậu lửa giữa tro tàn.' },
				{ name: 'Cầu Đá & Bãi Bia Cổ', safe: false, x: 2060, y: 445, desc: 'Cầu đá nứt bắc qua vực dung nham tới 5 bia Cổ Ngữ nghiêng.' },
				{ name: 'Đấu Trường Boss Tròn', safe: false, x: 3970, y: 525, desc: 'Vòng Cổ Ngữ đỏ phát sáng — Boss Ma Long & Huyết Ma Hộ Pháp!' },
			],
			portals: [
				{ id: 'mv_to_ts', x: 360, y: 575, color: 0x7dd3fc, label: '❄️ Về Tuyết Sơn', prompt: '[E] hoặc Click: Quay về Tuyết Sơn', onTrigger: () => this.goToTuyetSon() },
				{ id: 'mv_to_tg', x: 4480, y: 485, color: 0xfef08a, label: '✨ Phi thăng Thiên Giới', prompt: '[E] hoặc Click: Lên Thiên Giới', onTrigger: () => this.goToThienGioi() },
			],
		})

		spawnScenicNpc(this, {
			id: 'mv_khai', key: 'mv_npc_khai_s', name: 'Tướng Khải', x: 560, y: 560,
			dialog: 'Bọn ma tướng đảo ngược nghĩa Cổ Ngữ! Vượt cầu đá dung nham sang đấu trường tròn phía Đông nhé.',
		})
		spawnScenicNpc(this, {
			id: 'mv_smith', key: 'mv_npc_thoren_s', name: 'Thợ Rèn Ma Vực', x: 965, y: 500,
			dialog: 'Nhấn [C] rèn thêm binh khí kháng Hỏa trước khi bước lên đấu trường đỏ!',
		})
		spawnScenicNpc(this, {
			id: 'mv_shaman', key: 'mv_npc_thaydong_s', name: 'Thầy Đồng', x: 2980, y: 430,
			dialog: '5 bia đá cổ ngữ nghiêng kia vẫn lưu lại lời thề chưa bị bẻ nghĩa.',
		})

		// Đấu trường Boss tròn + Khiêu chiến Huyết Ma Hộ Pháp (kèm Ấn Ma Đỏ phát sáng)
		const trialAura = this.add.ellipse(3820, 455, 58, 22, 0xf43f5e, 0.32).setStrokeStyle(2, 0xfca5a5, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		const trialCore = this.add.circle(3820, 434, 14, 0xf43f5e, 0.52).setStrokeStyle(2, 0xfef08a, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(450)
		this.tweens.add({ targets: [trialAura, trialCore], scale: 1.18, alpha: 0.18, duration: 1050, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'mv_trial_boss', x: 3820, y: 455, radius: 92, label: '👹 Huyết Ma Hộ Pháp', labelOffset: 54, labelColor: '#fca5a5', ringColor: 0xf43f5e,
			prompt: '[E] hoặc Click: Khiêu chiến Huyết Ma Hộ Pháp',
			onTrigger: () => this.openBossChallenge(),
		})

		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterId: 'ma_vuc_m2', x: 2880, y: 505, dx: 48, safePos: { x: 720, y: 530 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterId: 'boss_ma_long', isBoss: true, x: 4160, y: 470, dx: 24, safePos: { x: 720, y: 530 }, label: '👑 Boss Ma Long' })
	}

	openBossChallenge() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('MaVucScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.h?.onStart?.('boss_trial', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all')
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('MaVucScene')
		this.scene.start('TuyetSonScene', { spawn: { x: 3980, y: 615 } })
	}

	goToThienGioi() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('MaVucScene')
		this.scene.start('ThienGioiScene')
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('MaVucScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
