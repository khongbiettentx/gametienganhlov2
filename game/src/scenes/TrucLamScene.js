import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { V3_VIDEO_ROSTER } from '../data/monsters.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnActionNpc,
	spawnScenicPatrol,
	spawnPixelfxLoop,
	spawnVillagePet,
	spawnAmbientSmoke,
	spawnAmbientBanner,
	updateScenicScene,
} from './ScenicMapBase.js'
import progress from '../progress.js'

const MAP = SAMPLE_ASSETS.scenicV3.truc_lam

// Vùng 3 — Trúc Lâm (Tranh nền pixel liền mạch 3840×2160)
export default class TrucLamScene extends Phaser.Scene {
	constructor() {
		super('TrucLamScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[TrucLam] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['waterfall', 'spirit_flame', 'ripples'],
			v3NpcKeys: ['herbalist', 'fisherman', 'mage', 'farmer'],
			v3WildKeys: ['panda'],
			v3MobKeys: ['bamboo_snake', 'giant_spider'],
			v3BossKeys: ['white_tiger'],
			extraSheets: ['tieu_thuong'],
			extraNpcStand: [
				'tl_npc_ongcauca_s', 'tl_sec_npc_lam_duoc_su', 'tl_sec_npc_lac_son', 'tl_sec_npc_gac_mieu', 'tl_sec_npc_tho_san_vuong',
			],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		this.herbsCollected = 0
		const sx = this.spawnPos?.x ?? 480
		const sy = this.spawnPos?.y ?? 1200

		createScenicWorld(this, {
			zoneKey: 'truc_lam',
			zoneTitle: '🎋 Trúc Lâm',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			extraHud: '🌿 0/5',
			particles: { kind: 'leaf', count: 22, vx: [-34, -10], vy: [20, 44] },
			glows: [
				{ x: 1925, y: 710, r: 105, color: 0x6ee7b7, alpha: 0.20 },
				{ x: 3260, y: 1020, r: 155, color: 0x22d3ee, alpha: 0.22 },
				{ x: 3585, y: 720, r: 120, color: 0x93c5fd, alpha: 0.28 },
			],
			waypoints: [
				{ name: 'Làng Nhà Sàn & Guồng Nước', safe: true, x: 480, y: 1200, desc: 'Nhà sàn tre, sạp thảo dược & đàn gấu trúc.' },
				{ name: 'Sân Đá & 2 Đình Học (Trung Tâm)', safe: true, x: 1920, y: 1180, desc: 'Đọc & Viết tại Tàng Trúc Kinh Các & Thư Quán.' },
				{ name: 'Động Phủ Vô Danh (Bắc)', safe: false, x: 1925, y: 780, desc: 'Hang đá bí mật & Bia Thác Xanh phía Đông Bắc.' },
				{ name: 'Đàn Tế Bạch Hổ (Đông)', safe: false, x: 3260, y: 1020, desc: 'Bãi đá cổ phát sáng & Boss Bạch Hổ Linh Vương!' },
			],
			portals: [
				{ id: 'tl_to_sm', x: 285, y: 1185, radius: 96, color: 0xfbbf24, alwaysBadge: true, label: '↩ Về Sơn Môn', prompt: '[E] hoặc Click: Quay về Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
				{ id: 'tl_to_hn', x: 3585, y: 745, radius: 96, color: 0x38bdf8, alwaysBadge: true, label: '🌙 Sang Hồ Nguyệt', prompt: '[E] hoặc Click: Tiến tới Hồ Nguyệt (Vùng 4)', onTrigger: () => this.goToHoNguyet() },
			],
		})

		spawnPixelfxLoop(this, 'ripples', 1120, 860, { scale: 1.0, alpha: 0.65 })
		spawnPixelfxLoop(this, 'ripples', 1925, 1930, { scale: 1.15, alpha: 0.65 })
		spawnPixelfxLoop(this, 'spirit_flame', 3585, 705, { scale: 0.88 })

		if (this.textures.exists('tl_critter_ga')) {
			[[460, 1025, false], [510, 1035, true], [545, 1015, false], [485, 1055, true]].forEach(([gx, gy, fl], idx) => {
				const ch = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(1.05).setFlipX(fl).setDepth(gy)
				this.tweens.add({ targets: ch, y: gy - 4, duration: 520 + idx * 100, yoyo: true, repeat: -1 })
			})
		}

		spawnActionNpc(this, {
			id: 'tl_panda_1', wildKey: 'panda', action: 'breathe', name: 'Gấu Trúc Nhỏ', x: 760, y: 1120, scale: 0.72, hideLabel: true,
			greet: 'Gặm măng trúc… *munch munch*',
			dialog: 'Chú gấu trúc tròn xoe đang thong thả nhai măng non! Từ tiếng Anh hôm nay: "Bamboo" là cây trúc xanh.',
		})
		spawnActionNpc(this, {
			id: 'tl_panda_2', wildKey: 'panda', action: 'breathe', name: 'Gấu Trúc Rừng Sâu', x: 1785, y: 1085, flip: true, scale: 0.70, hideLabel: true,
			greet: 'Trúc non ngọt quá! "So peaceful!"',
			dialog: 'Đừng quên hái 5 Linh Thảo dọc lối mòn rừng trúc để nhận thưởng nhé!',
		})
		spawnVillagePet(this, { petKey: 'pet_cat', x: 645, y: 1165, dx: 54, duration: 4000 })
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 860, y: 1215, dx: 52, duration: 3700 })

		spawnActionNpc(this, {
			id: 'tl_lac_son', key: 'tl_sec_npc_lac_son', action: 'guard', name: 'Lạc Sơn (Canh Bến)', x: 545, y: 1185, hideLabel: true,
			greet: 'Bến trúc yên bình! "Watch your step."',
			dialog: 'Phía Bắc có Động Phủ Vô Danh, phía Đông là Đàn Tế Bạch Hổ. "Forest" là khu rừng!',
		})
		spawnActionNpc(this, {
			id: 'tl_herb_npc', v3Key: 'herbalist', action: 'harvest', name: 'Lâm Dược Sư', x: 665, y: 985,
			greet: 'Linh thảo tươi mới hái! "Fresh herbs!"',
			dialog: 'Hái 5 Linh Thảo dọc lối mòn lấy thêm Linh thạch nhé. "Herb" nghĩa là thảo dược.',
		})
		spawnActionNpc(this, {
			id: 'tl_sec_duoc', key: 'tl_sec_npc_lam_duoc_su', action: 'harvest', name: 'Phụ Tá Dược Liệu', x: 835, y: 985, hideLabel: true,
			greet: 'Nồi thuốc đang sôi! "Brewing potion…"',
			prompt: '[E] hoặc Click: Mở Luyện Đan & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'tl_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 80, name: 'Tiểu Thương Trúc Lâm', x: 1580, y: 1410, hideLabel: true,
			greet: 'Thuốc giải độc đây! "Need supplies?"',
			dialog: 'Lối phía Đông có nhiều rắn độc và nhện khổng lồ — hãy mang đủ Hồi Xuân Đan ("Potion") nhé!',
		})
		spawnActionNpc(this, {
			id: 'tl_farmer', v3Key: 'farmer', action: 'harvest', name: 'Nông Phu Rừng Trúc', x: 1185, y: 1995, hideLabel: true,
			greet: 'Gom măng rừng thôi! "Busy morning!"',
			dialog: 'Măng trúc ở đây ngon nhất vùng! Từ tiếng Anh hôm nay: "Path" nghĩa là lối mòn đi xuyên rừng.',
		})
		spawnActionNpc(this, {
			id: 'tl_hunter', key: 'tl_sec_npc_tho_san_vuong', action: 'patrol', dx: 55, name: 'Thợ Săn Vương', x: 1865, y: 890, hideLabel: true,
			greet: 'Coi chừng rắn lục! "Eyes open!"',
			dialog: 'Phía Bắc là Động Phủ Vô Danh ẩn giấu nhiều bí mật. Chúc đạo hữu "Good luck!"',
		})
		spawnActionNpc(this, {
			id: 'tl_fish_1', key: 'tl_npc_ongcauca_s', action: 'fish', name: 'Ông Câu Cá', x: 1925, y: 1795, flip: false, waterDx: 0, waterDy: 75,
			greet: 'Sắp sang Hồ Nguyệt rồi! "East ahead!"',
			dialog: 'Suối ngọc mát lạnh — qua bãi đá Bạch Hổ phía Đông là tới Hồ Nguyệt dưới ánh trăng!',
		})
		spawnActionNpc(this, {
			id: 'tl_mage', v3Key: 'mage', action: 'meditate', name: 'Người Gác Miếu', x: 2940, y: 1020,
			greet: 'Cẩn thận Bạch Hổ! "Be ready!"',
			dialog: 'Cổ ngữ đang phong ấn Bạch Hổ Linh Vương — hãy chuẩn bị thật kỹ trước khi khiêu chiến!',
		})

		// 5 bụi Linh Thảo thu thập trên bản đồ 3840×2160
		;[[945, 1345], [1425, 1140], [2180, 1980], [2310, 795], [2725, 1310]].forEach(([hx, hy], idx) => {
			if (!this.textures.exists('spirit_herb')) return
			const sp = this.add.image(hx, hy, 'spirit_herb').setOrigin(0.5, 1).setScale(1.08).setDepth(hy)
			this.tweens.add({ targets: sp, y: hy - 5, duration: 950 + idx * 100, yoyo: true, repeat: -1 })
			const item = {
				id: `tl_herb_${idx}`, x: hx, y: hy, radius: 74, ringColor: 0x4ade80, sprite: sp, collected: false,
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

		const tlSnakePack = [V3_VIDEO_ROSTER.bamboo_snake, V3_VIDEO_ROSTER.bamboo_snake]
		const tlSpiderPack = [V3_VIDEO_ROSTER.giant_spider, V3_VIDEO_ROSTER.bamboo_snake]
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2645, y: 1295, dx: 40, scale: 0.62, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2885, y: 1225, dx: -38, scale: 0.60, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 1580, y: 1995, dx: 42, scale: 0.60, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 3060, y: 585, dx: 36, scale: 0.68, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 3085, y: 1220, dx: -36, scale: 0.68, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 2740, y: 1990, dx: 38, scale: 0.68, safePos: { x: 480, y: 1200 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_white_tiger, groupObjs: [V3_VIDEO_ROSTER.bamboo_snake, V3_VIDEO_ROSTER.giant_spider], isBoss: true, x: 3260, y: 1005, dx: 0, scale: 1.15, safePos: { x: 480, y: 1200 }, label: '👑 Bạch Hổ Linh Vương' })
	}

	goToSonMon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('SonMonPreviewScene', { spawn: { x: 3180, y: 740 } })
	}

	goToHoNguyet() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('TangKinhCacScene', { spawn: { x: 620, y: 1245 } })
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
