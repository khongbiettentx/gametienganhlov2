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
			v3NpcKeys: ['martial', 'blacksmith', 'tea_vendor', 'soup_chef', 'mage', 'meditator', 'sweeper'],
			v3WildKeys: ['grey_wolf', 'monkey'],
			v3BossKeys: ['stone_golem'],
			extraSheets: ['su_phu'],
			extraNpcStand: [],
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

		// Tông Môn Tu Tiên — 100% NPC có hoạt ảnh thật, chia rõ 4 khu đặc trưng, 0 đứng chắn đường/đèn!
		// === KHU 1: THÁI CỰC VÕ ĐÀI (3 kiếm sinh tập võ gọn trong sân tường bao + 2 đạo sĩ ngồi thiền) ===
		spawnActionNpc(this, {
			id: 'sm_disc_0', v3Key: 'martial', action: 'martial', name: 'Sư Huynh Kiếm Nam', x: 205, y: 255, flip: false, hideLabel: true,
			greet: 'Nhanh tay hơn nữa! "Balance and speed!"',
			dialog: 'Diễn võ trường là nơi rèn kiếm mỗi sớm. Nhớ nhé: "Discipline" nghĩa là kỷ luật — chìa khóa của người tu tiên!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_1', v3Key: 'martial', action: 'martial', name: 'Sư Tỷ Băng Nhi', x: 350, y: 255, flip: true, hideLabel: true,
			greet: 'Thế kiếm chuẩn xác! "Keep your stance!"',
			dialog: 'Đối luyện trong sân giúp tăng phản xạ. Ngoài cổng đá kia là đường chính, chúng ta không bao giờ múa kiếm chắn lối đi.',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_6', v3Key: 'martial', action: 'martial', name: 'Đệ Tử Khải Nguyên', x: 280, y: 205, flip: false, hideLabel: true,
			greet: 'Nhất kiếm phá vạn pháp! "Aim true!"',
			dialog: 'Ta đứng phía Bắc sân Thái Cực luyện chiêu. Nếu muốn nâng cấp pháp bảo, nhớ ghé Lò Rèn hoặc nhấn [C] nhé!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_2', v3Key: 'meditator', action: 'meditate', name: 'Đạo Sĩ Minh Tâm', x: 215, y: 345, flip: false, hideLabel: true,
			greet: 'Tĩnh tâm tụ khí… "Breathe deeply."',
			dialog: 'Ngồi thiền giúp linh khí ổn định. Từ tiếng Anh hôm nay: "Calm" — bình tĩnh trước mọi trận chiến!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_3', v3Key: 'meditator', action: 'meditate', name: 'Đạo Sĩ Thanh Liên', x: 345, y: 345, flip: true, hideLabel: true,
			greet: 'Tâm như chỉ thủy… "Inner peace."',
			dialog: 'Thái Cực đồ cân bằng âm dương — giống như học từ vựng và luyện chiến đấu song hành vậy.',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_5', v3Key: 'sweeper', action: 'sweep', name: 'Đệ Tử Tịnh Trần', x: 555, y: 588, flip: false, hideLabel: true,
			greet: 'Quét sạch lá đào! "Keep it tidy!"',
			dialog: 'Quảng trường trước cổng Sơn Môn rộng thênh thang, ta quét xa đèn đá cho thoáng đẹp. Chúc đạo hữu vạn sự hanh thông!',
		})

		// === KHU 2: CỔNG SƠN MÔN (lối đi giữa thoáng đãng!) ===
		spawnActionNpc(this, {
			id: 'sm_master', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân', x: 545, y: 495,
			greet: 'Lối lên đỉnh mây phía trước! "Stay brave!"',
			dialog: 'Vượt qua 3 cầu treo dây gỗ kia là tới Đài Trận Pháp Sơn Môn — hãy cẩn thận Thạch Khổng Lồ! "Mountain" là ngọn núi thiêng này.',
		})

		// === KHU 3: LÒ RÈN SƠN MÔN (đúng cạnh đe rèn!) & QUẢNG TRƯỜNG CHỢ ===
		spawnActionNpc(this, {
			id: 'sm_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Sơn Môn', x: 1190, y: 362, flip: false,
			greet: 'Thép rèn trên mây! "Strongest blade here!"',
			prompt: '[E] hoặc Click: Thợ Rèn — Mở Lò Rèn & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'sm_soup', v3Key: 'soup_chef', action: 'vendor', name: 'Bếp Chợ Sơn Môn', x: 1188, y: 636, hideLabel: true,
			greet: 'Mì nóng giữa mây! "Warm meal here!"',
			dialog: 'Ăn bát mì nóng lấy sức leo bậc đá rừng thông nhé! Trong tiếng Anh, "Market" là khu chợ nhộn nhịp này.',
		})
		spawnActionNpc(this, {
			id: 'sm_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Trà Đỉnh Núi', x: 1935, y: 455,
			greet: 'Trà mây thơm mát! "Rest a moment!"',
			dialog: 'Nghỉ chân uống chén trà ấm trước khi vượt hẻm vực 3 cầu treo nhé! "Waterfall" là dòng thác đang đổ cạnh đây.',
		})

		// === KHU 4: ĐÀI TRẬN PHÁP BÁT QUÁI (Pháp sư đứng rìa ngoài vòng tròn cổ ngữ, nhường tâm cho Boss!) ===
		spawnActionNpc(this, {
			id: 'sm_mage', v3Key: 'mage', action: 'mage', name: 'Trận Sư Sơn Môn', x: 4685, y: 435, hideLabel: true,
			greet: 'Cổ ngữ trận pháp đang sáng! "Ancient rune!"',
			dialog: 'Trận pháp tím này phong ấn một phần sức mạnh của Thạch Khổng Lồ phía Đông. Đừng quên khắc hệ bằng Cổ Ngữ để thắng dễ hơn!',
		})

		// Hạc trắng, cáo linh, khói lò rèn & cờ tông môn Sơn Môn
		spawnVillagePet(this, { petKey: 'pet_crane', x: 420, y: 210, dx: 150, duration: 5000, scale: 1.08, fly: true })
		spawnVillagePet(this, { petKey: 'pet_fox', x: 1260, y: 470, dx: 84, duration: 3800 })
		spawnAmbientSmoke(this, 1120, 235, { color: 0x94a3b8, radius: 10, height: 68 })
		spawnAmbientSmoke(this, 1020, 240, { color: 0xcbd5e1, radius: 8, height: 54 })
		spawnAmbientBanner(this, 195, 315, { color: 0x1d4ed8, accent: 0xfbbf24 })
		spawnAmbientBanner(this, 560, 315, { color: 0x1d4ed8, accent: 0xfbbf24 })

		// Quái trận đông đảo (4 Sói Xám + 4 Khỉ Đá trên 3 cầu treo) & BOSS Thạch Khổng Lồ giữa TÂM Bát Quái!
		const smWolfPack = [V3_VIDEO_ROSTER.grey_wolf, V3_VIDEO_ROSTER.grey_wolf]
		const smMonkeyPack = [V3_VIDEO_ROSTER.monkey, V3_VIDEO_ROSTER.monkey]
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 2140, y: 450, dx: 42, scale: 0.56, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 2360, y: 510, dx: -40, scale: 0.54, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 2580, y: 465, dx: 42, scale: 0.56, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 2780, y: 525, dx: -38, scale: 0.54, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3376, y: 336, dx: 46, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3568, y: 432, dx: -46, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3460, y: 610, dx: 48, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3728, y: 432, dx: -40, scale: 0.52, safePos: { x: 380, y: 480 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_stone_golem, groupObjs: [V3_VIDEO_ROSTER.grey_wolf, V3_VIDEO_ROSTER.monkey], isBoss: true, x: 4855, y: 515, dx: 0, scale: 1.12, safePos: { x: 380, y: 480 }, label: '👑 Thạch Khổng Lồ' })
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
