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
import progress from '../progress.js'

const MAP = SAMPLE_ASSETS.scenicV3.truc_lam

// Vùng 3 — Trúc Lâm (chuẩn 1:1 theo truc lam.mp4):
// Làng Nhà Sàn Tre & Chuồng Gà + Gấu Trúc → Ngã Ba Đèn Trúc (Rắn Lục) → 3 Cầu Đá Rêu & Thác Đôi → Động Mạng Nhện & 6 Trụ Xanh (Boss Bạch Hổ Linh Vương)
export default class TrucLamScene extends Phaser.Scene {
	constructor() {
		super('TrucLamScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[TrucLam] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['waterfall', 'spirit_flame', 'ripples'],
			v3NpcKeys: ['tea_vendor', 'fisherman', 'mage'],
			v3WildKeys: ['panda'],
			v3MobKeys: ['bamboo_snake', 'giant_spider'],
			v3BossKeys: ['white_tiger'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		this.herbsCollected = 0
		const sx = this.spawnPos?.x ?? 690
		const sy = this.spawnPos?.y ?? 545

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 100 },
		]
		const waterRects = [
			{ x: 60, y: 200, w: 720, h: 360 }, // Ao sen nhà sàn (chừa bến gỗ)
		]
		const bridgeRects = [
			{ x: 180, y: 240, w: 520, h: 240 },
		]

		createScenicWorld(this, {
			zoneKey: 'truc_lam',
			zoneTitle: '🎋 Trúc Lâm',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			extraHud: '🌿 0/5',
			particles: { kind: 'leaf', count: 22, vx: [-34, -10], vy: [20, 44] },
			glows: [
				{ x: 2260, y: 360, r: 95, color: 0xfef08a, alpha: 0.24 },
				{ x: 5110, y: 400, r: 165, color: 0x22d3ee, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Làng Nhà Sàn & Chuồng Gà', safe: true, x: 690, y: 545, desc: 'Nhà sàn tre, sạp thảo dược, chuồng gà & đàn gấu trúc ăn tre.' },
				{ name: 'Ngã Ba Đèn Trúc', safe: false, x: 2150, y: 470, desc: 'Ánh nắng xuyên rừng trúc & rắn lục bò dọc lối mòn.' },
				{ name: '3 Cầu Đá & Thác Đôi', safe: true, x: 3540, y: 520, desc: 'Suối ngọc xanh, 3 cầu đá rêu phong, thác đôi & ông câu cá.' },
				{ name: 'Động Nhện & Bạch Hổ Linh Vương', safe: false, x: 4860, y: 515, desc: 'Hang mạng nhện tối, 6 trụ lửa xanh & Boss Bạch Hổ Linh Vương!' },
			],
			portals: [
				{ id: 'tl_to_sm', x: 145, y: 585, color: 0xfbbf24, label: '⛩ Về Sơn Môn', prompt: '[E] hoặc Click: Quay về Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
				{ id: 'tl_to_hn', x: 5625, y: 495, color: 0x38bdf8, label: '🌙 Tới Hồ Nguyệt', prompt: '[E] hoặc Click: Tiến tới Hồ Nguyệt (Vùng 4)', onTrigger: () => this.goToHoNguyet() },
			],
		})

		// VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'waterfall', 3920, 410, { scale: 1.5, alpha: 0.80 })
		spawnPixelfxLoop(this, 'waterfall', 3695, 575, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'ripples', 3480, 560, { scale: 1.0, alpha: 0.65 })
		// 6 trụ lửa xanh ngọc quanh tế đàn Bạch Hổ Linh Vương
		;[[4910, 385], [5010, 345], [5160, 345], [5270, 385], [4960, 475], [5215, 475]].forEach(([fx, fy]) => {
			spawnPixelfxLoop(this, 'spirit_flame', fx, fy, { scale: 0.68 })
		})

		// 4 gà sống động trong chuồng rào gỗ
		if (this.textures.exists('tl_critter_ga')) {
			[[945, 675, false], [985, 655, true], [1025, 682, false], [975, 700, true]].forEach(([gx, gy, fl], idx) => {
				const ch = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(0.95).setFlipX(fl).setDepth(gy)
				this.tweens.add({ targets: ch, y: gy - 4, duration: 520 + idx * 100, yoyo: true, repeat: -1 })
				this.tweens.add({ targets: ch, x: gx + (fl ? -8 : 8), duration: 2200 + idx * 240, yoyo: true, repeat: -1, onYoyo: () => ch.setFlipX(!fl), onRepeat: () => ch.setFlipX(fl) })
			})
		}

		// 2 chú gấu trúc dễ thương gặm măng!
		spawnActionNpc(this, { id: 'tl_panda_1', wildKey: 'panda', x: 1175, y: 550, scale: 0.68, hideLabel: true })
		spawnActionNpc(this, { id: 'tl_panda_2', wildKey: 'panda', x: 1850, y: 420, flip: true, scale: 0.64, hideLabel: true })

		// NPC sống động
		spawnActionNpc(this, {
			id: 'tl_herb_npc', v3Key: 'tea_vendor', name: 'Lâm Dược Sư', x: 865, y: 430, scale: 0.64,
			dialog: 'Trà thảo dược rừng trúc thơm lừng! Hái 5 Linh Thảo dọc lối mòn lấy thêm Linh thạch nhé.',
		})
		spawnActionNpc(this, {
			id: 'tl_fish_1', v3Key: 'fisherman', action: 'fish', name: 'Ông Câu Cá', x: 3540, y: 575, scale: 0.62,
			dialog: 'Suối ngọc mát lạnh — qua hang mạng nhện phía Đông là tới Hồ Nguyệt dưới ánh trăng!',
		})
		spawnActionNpc(this, {
			id: 'tl_mage', v3Key: 'mage', action: 'mage', name: 'Người Gác Miếu', x: 4725, y: 540, scale: 0.62,
			dialog: '6 trụ linh hỏa đang phong ấn Bạch Hổ Linh Vương — hãy chuẩn bị thật kỹ trước khi khiêu chiến!',
		})

		// 5 bụi Linh Thảo thu thập
		;[[565, 650], [1690, 505], [2710, 440], [3290, 415], [4280, 520]].forEach(([hx, hy], idx) => {
			if (!this.textures.exists('spirit_herb')) return
			const sp = this.add.image(hx, hy, 'spirit_herb').setOrigin(0.5, 1).setScale(0.88).setDepth(hy)
			this.tweens.add({ targets: sp, y: hy - 5, duration: 950 + idx * 100, yoyo: true, repeat: -1 })
			const item = {
				id: `tl_herb_${idx}`, x: hx, y: hy, radius: 66, ringColor: 0x4ade80, sprite: sp, collected: false,
				prompt: '[E] hoặc Click: Hái Linh Thảo (+15 KN, +12 💎)',
				onTrigger: () => {
					if (item.collected) return
					item.collected = true; sp.destroy(); item.ringObj?.destroy?.()
					this.herbsCollected++; progress.reward(15, 12)
					this.refreshHud(`🌿 ${this.herbsCollected}/5`)
					this.showNotice(`🌿 Hái được Linh Thảo (${this.herbsCollected}/5)! +15 KN · +12 💎`)
				},
			}
			this.addInteractable(item)
		})

		// Quái vật & Boss theo đúng video truc lam.mp4
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, x: 2150, y: 545, dx: 58, scale: 0.56, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, x: 2560, y: 500, dx: -54, scale: 0.54, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, x: 4530, y: 465, dx: 48, scale: 0.66, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_white_tiger, isBoss: true, x: 5110, y: 455, dx: 26, scale: 1.05, safePos: { x: 690, y: 545 }, label: '👑 Bạch Hổ Linh Vương' })
	}

	goToSonMon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('SonMonPreviewScene', { spawn: { x: 5440, y: 540 } })
	}

	goToHoNguyet() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('TangKinhCacScene', { spawn: { x: 280, y: 520 } })
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TrucLamScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
