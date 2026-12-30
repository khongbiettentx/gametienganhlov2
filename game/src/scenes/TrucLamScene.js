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
				{ id: 'tl_to_sm', x: 225, y: 635, color: 0xfbbf24, label: '⛩ Về Sơn Môn', prompt: '[E] hoặc Click: Quay về Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
				{ id: 'tl_to_hn', x: 5525, y: 520, color: 0x38bdf8, label: '🌙 Tới Hồ Nguyệt', prompt: '[E] hoặc Click: Tiến tới Hồ Nguyệt (Vùng 4)', onTrigger: () => this.goToHoNguyet() },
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

		// 4 gà sống động đứng đúng trên nền rơm vàng trong chuồng rào gỗ
		if (this.textures.exists('tl_critter_ga')) {
			[[835, 715, false], [875, 702, true], [918, 728, false], [865, 738, true]].forEach(([gx, gy, fl], idx) => {
				const ch = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(0.95).setFlipX(fl).setDepth(gy)
				this.tweens.add({ targets: ch, y: gy - 4, duration: 520 + idx * 100, yoyo: true, repeat: -1 })
				this.tweens.add({ targets: ch, x: gx + (fl ? -8 : 8), duration: 2200 + idx * 240, yoyo: true, repeat: -1, onYoyo: () => ch.setFlipX(!fl), onRepeat: () => ch.setFlipX(fl) })
			})
		}

		// 2 chú gấu trúc dễ thương gặm măng + thú nuôi làng + khói bếp + cờ (sạch đá/thùng gỗ!)
		spawnActionNpc(this, {
			id: 'tl_panda_1', wildKey: 'panda', action: 'breathe', name: 'Gấu Trúc Nhỏ', x: 1140, y: 640, scale: 0.68, hideLabel: true,
			greet: 'Gặm măng trúc… *munch munch*',
			dialog: 'Chú gấu trúc tròn xoe đang thong thả nhai măng non! Từ tiếng Anh hôm nay: "Bamboo" là cây trúc xanh.',
		})
		spawnActionNpc(this, {
			id: 'tl_panda_2', wildKey: 'panda', action: 'breathe', name: 'Gấu Trúc Rừng Sâu', x: 1840, y: 435, flip: true, scale: 0.64, hideLabel: true,
			greet: 'Trúc non ngọt quá! "So peaceful!"',
			dialog: 'Chú gấu trúc này thích nằm nghỉ ngay lối vào rừng trúc. Đừng quên hái 5 Linh Thảo để nhận thưởng nhé!',
		})
		spawnVillagePet(this, { petKey: 'pet_cat', x: 760, y: 515, dx: 54, duration: 4000 })
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 765, y: 635, dx: 58, duration: 3700 })
		spawnAmbientSmoke(this, 690, 395, { color: 0xe2e8f0, radius: 8, height: 54 })
		spawnAmbientSmoke(this, 875, 360, { color: 0xf1f5f9, radius: 7, height: 48 })
		spawnAmbientBanner(this, 590, 480, { color: 0x0f766e, accent: 0x6ee7b7 })

		// Rừng Trúc Dược Sư & Bến Câu — 100% NPC có hoạt ảnh thật & tương tác được!
		// === KHU 1: BẾN THUYỀN ===
		spawnActionNpc(this, {
			id: 'tl_lac_son', key: 'tl_sec_npc_lac_son', action: 'guard', name: 'Lạc Sơn (Canh Bến)', x: 548, y: 520, hideLabel: true,
			greet: 'Bến trúc yên bình! "Watch your step."',
			dialog: 'Ta trông coi bến nhà sàn này. Phía Đông là rừng trúc sâu nhiều rắn lục — trong tiếng Anh, "Forest" là khu rừng!',
		})

		// === KHU 2: LỀU DƯỢC SƯ & CHỢ TRÚC (cách sạch ghế gỗ & giỏ tre!) ===
		spawnActionNpc(this, {
			id: 'tl_herb_npc', v3Key: 'herbalist', action: 'harvest', name: 'Lâm Dược Sư', x: 810, y: 445,
			greet: 'Linh thảo tươi mới hái! "Fresh herbs!"',
			dialog: 'Ta đang giã linh thảo rừng trúc! Hái 5 Linh Thảo dọc lối mòn lấy thêm Linh thạch nhé. "Herb" nghĩa là thảo dược.',
		})
		spawnActionNpc(this, {
			id: 'tl_sec_duoc', key: 'tl_sec_npc_lam_duoc_su', action: 'harvest', name: 'Phụ Tá Dược Liệu', x: 995, y: 465, hideLabel: true,
			greet: 'Nồi thuốc đang sôi! "Brewing potion…"',
			prompt: '[E] hoặc Click: Mở Luyện Đan & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'tl_herb_2', v3Key: 'herbalist', action: 'harvest', name: 'Dược Đồng Thanh', x: 795, y: 545, flip: false, hideLabel: true,
			greet: 'Hương trúc dịu mát! "Healing scent."',
			dialog: 'Phơi thảo dược ngoài nắng giúp giữ linh khí lâu hơn. Nhớ nhấn [I] kiểm tra thuốc trước khi đánh Boss!',
		})
		spawnActionNpc(this, {
			id: 'tl_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 125, name: 'Tiểu Thương Trúc Lâm', x: 925, y: 535, hideLabel: true,
			greet: 'Thuốc giải độc đây! "Need supplies?"',
			dialog: 'Lối phía Đông có nhiều rắn độc và nhện khổng lồ — hãy mang đủ Hồi Xuân Đan ("Potion") nhé!',
		})

		// === KHU 3: ĐƯỜNG RỪNG TRÚC ===
		spawnActionNpc(this, {
			id: 'tl_farmer', v3Key: 'farmer', action: 'harvest', name: 'Nông Phu Rừng Trúc', x: 1185, y: 475, hideLabel: true,
			greet: 'Gom măng rừng thôi! "Busy morning!"',
			dialog: 'Măng trúc ở đây ngon nhất vùng! Từ tiếng Anh hôm nay: "Path" nghĩa là lối mòn đi xuyên rừng.',
		})
		spawnActionNpc(this, {
			id: 'tl_hunter', key: 'tl_sec_npc_tho_san_vuong', action: 'patrol', name: 'Thợ Săn Vương', x: 1325, y: 470, hideLabel: true,
			greet: 'Coi chừng rắn lục! "Eyes open!"',
			dialog: 'Ta canh giữ ngã ba đèn trúc. Rắn lục thường ẩn trong bụi ven đường — chúc đạo hữu "Good luck!"',
		})

		// === KHU 4: BẾN CÂU THÁC ĐÔI (cầu gỗ, phao câu rơi đúng mặt nước xanh) ===
		spawnActionNpc(this, {
			id: 'tl_fish_2', v3Key: 'fisherman', action: 'fish', name: 'Lão Ngư Thác Đôi', x: 3450, y: 590, flip: true, waterDx: -55, waterDy: 10, hideLabel: true,
			greet: 'Nước suối trong vắt! "Crystal clear!"',
			dialog: 'Câu cá dưới chân thác đôi giúp lòng tĩnh lặng. Nhớ nhé: "Stream" là dòng suối nhỏ, "Fish" là con cá!',
		})
		spawnActionNpc(this, {
			id: 'tl_fish_1', key: 'tl_npc_ongcauca_s', action: 'fish', name: 'Ông Câu Cá', x: 3505, y: 600, flip: false, waterDx: 55, waterDy: -10,
			greet: 'Sắp sang Hồ Nguyệt rồi! "East ahead!"',
			dialog: 'Suối ngọc mát lạnh — qua hang mạng nhện phía Đông là tới Hồ Nguyệt dưới ánh trăng!',
		})

		// === KHU 5: CỬA CỔ MIẾU RỪNG SÂU (x = 4740..4900, y = 540) ===
		spawnActionNpc(this, {
			id: 'tl_gac_mieu', key: 'tl_sec_npc_gac_mieu', action: 'mage', name: 'Hộ Vệ Cổ Miếu', x: 4745, y: 540, hideLabel: true,
			greet: 'Phong ấn còn vững! "Ancient seal."',
			dialog: 'Hang mạng nhện này dẫn thẳng tới tế đàn Bạch Hổ Linh Vương. Hãy sẵn sàng trước khi bước qua 6 trụ lửa xanh!',
		})
		spawnActionNpc(this, {
			id: 'tl_mage', v3Key: 'mage', action: 'meditate', name: 'Người Gác Miếu', x: 4880, y: 540,
			greet: 'Cẩn thận Bạch Hổ! "Be ready!"',
			dialog: '6 trụ linh hỏa đang phong ấn Bạch Hổ Linh Vương — hãy chuẩn bị thật kỹ trước khi khiêu chiến! "Tiger" là chúa tể nơi đây.',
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

		// Quái trận đông đảo (4 Rắn Lục + 3 Nhện Khổng Lồ) & BOSS Bạch Hổ Linh Vương giữa TÂM Đàn Tế 6 Trụ!
		const tlSnakePack = [V3_VIDEO_ROSTER.bamboo_snake, V3_VIDEO_ROSTER.bamboo_snake]
		const tlSpiderPack = [V3_VIDEO_ROSTER.giant_spider, V3_VIDEO_ROSTER.bamboo_snake]
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2020, y: 520, dx: 44, scale: 0.56, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2280, y: 485, dx: -44, scale: 0.54, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2560, y: 515, dx: 42, scale: 0.56, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bamboo_snake, groupObjs: tlSnakePack, x: 2840, y: 480, dx: -40, scale: 0.54, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 4320, y: 485, dx: 38, scale: 0.64, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 4560, y: 368, dx: -36, scale: 0.64, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.giant_spider, groupObjs: tlSpiderPack, x: 4670, y: 535, dx: 36, scale: 0.66, safePos: { x: 690, y: 545 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_white_tiger, groupObjs: [V3_VIDEO_ROSTER.bamboo_snake, V3_VIDEO_ROSTER.giant_spider], isBoss: true, x: 5110, y: 425, dx: 0, scale: 1.12, safePos: { x: 690, y: 545 }, label: '👑 Bạch Hổ Linh Vương' })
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
