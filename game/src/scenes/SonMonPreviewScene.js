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

const MAP = SAMPLE_ASSETS.scenicV3.son_mon

// Vùng 2 — Sơn Môn (chuẩn 1:1 theo son mon_.mp4):
// Sân Bát Quái & Lò Rèn → Bậc Thang Rừng Thông (Sói Xám) → 3 Cầu Treo Hẻm Núi & Thác (Khỉ Đá) → Trận Pháp & Cổng Cổ Ngữ (Boss Thạch Khổng Lồ)
export default class SonMonPreviewScene extends Phaser.Scene {
	constructor() {
		super('SonMonPreviewScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[SonMon] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['brazier', 'waterfall', 'spell_charge', 'sunburst'],
			v3NpcKeys: ['martial', 'blacksmith', 'tea_vendor', 'mage'],
			v3WildKeys: ['grey_wolf', 'monkey'],
			v3BossKeys: ['stone_golem'],
			extraSheets: ['su_phu'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 380
		const sy = this.spawnPos?.y ?? 480

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 95 },
		]
		const waterRects = [
			{ x: 3250, y: 200, w: 690, h: 660 }, // Hẻm núi thác sâu (chừa 3 cầu treo)
		]
		const bridgeRects = [
			{ x: 3220, y: 225, w: 720, h: 120 }, // Cầu treo trên
			{ x: 3220, y: 390, w: 720, h: 115 }, // Cầu treo giữa
			{ x: 3220, y: 545, w: 720, h: 120 }, // Cầu treo dưới
		]

		createScenicWorld(this, {
			zoneKey: 'son_mon',
			zoneTitle: '⛩ Sơn Môn',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			particles: { kind: 'petal', count: 20, vx: [-18, -4], vy: [16, 34] },
			glows: [
				{ x: 4860, y: 500, r: 125, color: 0x818cf8, alpha: 0.28 },
				{ x: 4990, y: 295, r: 120, color: 0xfef08a, alpha: 0.30 },
				{ x: 5290, y: 325, r: 120, color: 0xfef08a, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Sân Bát Quái & Võ Đường', safe: true, x: 380, y: 480, desc: 'Đệ tử luyện kiếm quanh sân Bát Quái, lò rèn & sạp trà Sơn Môn.' },
				{ name: 'Bậc Đá Rừng Thông', safe: false, x: 2060, y: 480, desc: 'Cầu vòm gỗ bên thác suối & đàn sói xám tuần tra.' },
				{ name: 'Hẻm Núi 3 Cầu Treo', safe: false, x: 3560, y: 445, desc: '3 cầu treo dây gỗ bắc qua thác nước nhiều tầng & đàn khỉ.' },
				{ name: 'Trận Pháp & Thạch Khổng Lồ', safe: false, x: 4880, y: 505, desc: 'Đỉnh núi mây, 2 trụ ánh sáng vàng & Boss Thạch Khổng Lồ!' },
			],
			portals: [
				{ id: 'sm_to_lkd', x: 145, y: 560, color: 0xfbbf24, label: '🏡 Về Làng Khởi Đầu', prompt: '[E] hoặc Click: Quay về Làng Khởi Đầu (Vùng 1)', onTrigger: () => this.goToLangKhoiDau() },
				{ id: 'sm_to_tl', x: 5620, y: 540, color: 0x34d399, label: '🎋 Sang Trúc Lâm', prompt: '[E] hoặc Click: Tiến vào Trúc Lâm (Vùng 3)', onTrigger: () => this.goToTrucLam() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'brazier', 1120, 275, { scale: 0.72 })
		spawnPixelfxLoop(this, 'waterfall', 3010, 415, { scale: 1.55, alpha: 0.78 })
		spawnPixelfxLoop(this, 'waterfall', 2210, 560, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spell_charge', 4855, 495, { scale: 1.45, alpha: 0.85 })
		spawnPixelfxLoop(this, 'sunburst', 4990, 260, { scale: 1.15, alpha: 0.85 })
		spawnPixelfxLoop(this, 'sunburst', 5290, 290, { scale: 1.15, alpha: 0.85 })

		// 7 đệ tử luyện kiếm quanh sân Bát Quái
		;[
			[220, 295, false], [355, 295, true], [290, 345, false], [420, 345, true], [215, 405, false], [360, 405, true], [485, 365, true],
		].forEach(([dx, dy, fl], i) => {
			spawnActionNpc(this, { id: `sm_disc_${i}`, v3Key: 'martial', action: 'martial', x: dx, y: dy, flip: fl, hideLabel: true, scale: 0.56 })
		})

		// Thợ rèn, Sư phụ & Chủ quán trà
		spawnActionNpc(this, {
			id: 'sm_master', sheetKey: 'su_phu', name: 'Huyền Chân', x: 650, y: 455, scale: 1.22,
			dialog: 'Vượt qua 3 cầu treo dây gỗ kia là tới Đài Trận Pháp Sơn Môn — hãy cẩn thận Thạch Khổng Lồ!',
		})
		spawnActionNpc(this, {
			id: 'sm_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Sơn Môn', x: 1120, y: 315, scale: 0.66,
			prompt: '[E] hoặc Click: Thợ Rèn — Cửa Hàng & Trang Bị',
			onTrigger: () => {
				const battle = this.scene.get('BattleScene')
				const uiEl = document.getElementById('ui')
				if (uiEl) uiEl.style.display = ''
				this.scene.pause()
				battle?.game?.extras?.openShop?.(() => { if (uiEl) uiEl.style.display = 'none'; this.scene.resume() })
			},
		})
		spawnActionNpc(this, {
			id: 'sm_tea', v3Key: 'tea_vendor', name: 'Quán Trà Đỉnh Núi', x: 1860, y: 495, scale: 0.60,
			dialog: 'Nghỉ chân uống chén trà ấm trước khi vượt hẻm vực 3 cầu treo nhé!',
		})

		// Thú hoang & Boss đúng video son mon_.mp4
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, x: 2255, y: 455, dx: 48, scale: 0.56, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, x: 2510, y: 520, dx: -44, scale: 0.54, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, x: 3545, y: 295, dx: 58, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, x: 3595, y: 455, dx: -62, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, x: 3535, y: 610, dx: 52, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_stone_golem, isBoss: true, x: 5150, y: 455, dx: 26, scale: 1.05, safePos: { x: 380, y: 480 }, label: '👑 Thạch Khổng Lồ' })
	}

	goToLangKhoiDau() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('LangKhoiDauScene', { spawn: { x: 5460, y: 465 } })
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('TrucLamScene', { spawn: { x: 240, y: 540 } })
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('SonMonPreviewScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
