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

// Vùng 2 — Sơn Môn (Tranh nền pixel liền mạch 3840×2160)
export default class SonMonPreviewScene extends Phaser.Scene {
	constructor() {
		super('SonMonPreviewScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[SonMon] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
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
		const sx = this.spawnPos?.x ?? 560
		const sy = this.spawnPos?.y ?? 1620

		createScenicWorld(this, {
			zoneKey: 'son_mon',
			zoneTitle: '⛩ Sơn Môn',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			particles: { kind: 'petal', count: 20, vx: [-18, -4], vy: [16, 34] },
			glows: [
				{ x: 1410, y: 1090, r: 75, color: 0xff8c3a, alpha: 0.24 },
				{ x: 1850, y: 610, r: 100, color: 0xfef08a, alpha: 0.20 },
				{ x: 3320, y: 920, r: 155, color: 0x818cf8, alpha: 0.22 },
				{ x: 3345, y: 690, r: 115, color: 0x34d399, alpha: 0.28 },
			],
			waypoints: [
				{ name: 'Cổng Sơn Môn (Tây)', safe: true, x: 560, y: 1620, desc: 'Cổng đá Sơn Môn uy nghi & bậc thang lên đỉnh núi.' },
				{ name: 'Nội Môn & 2 Đình Kỹ Năng', safe: true, x: 1855, y: 695, desc: 'Thính Phong Đài, Diễn Võ Khẩu Đài, Lò Rèn & Trà Quán.' },
				{ name: 'Vườn Linh Thảo (Đông Nam)', safe: false, x: 3060, y: 1680, desc: 'Qua cầu gỗ phía Đông tới vườn dược liệu trên vách đá.' },
				{ name: 'Đấu Trường Thạch Khổng Lồ', safe: false, x: 3320, y: 920, desc: 'Đài Thái Cực, 4 chậu lửa & Boss Thạch Khổng Lồ!' },
			],
			portals: [
				{ id: 'sm_to_lkd', x: 315, y: 1865, radius: 96, color: 0x38bdf8, alwaysBadge: true, label: '↩ Về Làng Khởi Đầu', prompt: '[E] hoặc Click: Quay về Làng Khởi Đầu (Vùng 1)', onTrigger: () => this.goToLangKhoiDau() },
				{ id: 'sm_to_tl', x: 3345, y: 710, radius: 96, color: 0x34d399, alwaysBadge: true, label: '🎋 Sang Trúc Lâm', prompt: '[E] hoặc Click: Tiến vào Trúc Lâm (Vùng 3)', onTrigger: () => this.goToTrucLam() },
			],
		})

		spawnPixelfxLoop(this, 'brazier', 1410, 1085, { scale: 0.44 })
		spawnPixelfxLoop(this, 'waterfall', 1580, 1840, { scale: 1.35, alpha: 0.72 })
		spawnPixelfxLoop(this, 'waterfall', 2260, 1840, { scale: 1.35, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spell_charge', 3320, 920, { scale: 1.4, alpha: 0.65 })
		spawnPixelfxLoop(this, 'brazier', 2985, 735, { scale: 0.56 })
		spawnPixelfxLoop(this, 'brazier', 3100, 625, { scale: 0.56 })
		spawnPixelfxLoop(this, 'brazier', 3550, 735, { scale: 0.56 })
		spawnPixelfxLoop(this, 'brazier', 3340, 1030, { scale: 0.56 })
		spawnPixelfxLoop(this, 'sunburst', 3345, 685, { scale: 0.95, alpha: 0.72 })

		spawnActionNpc(this, {
			id: 'sm_disc_0', v3Key: 'martial', action: 'martial', name: 'Sư Huynh Kiếm Nam', x: 1620, y: 1210, flip: false, hideLabel: true,
			greet: 'Nhanh tay hơn nữa! "Balance and speed!"',
			dialog: 'Diễn võ trường là nơi rèn kiếm mỗi sớm. Nhớ nhé: "Discipline" nghĩa là kỷ luật — chìa khóa của người tu tiên!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_1', v3Key: 'martial', action: 'martial', name: 'Sư Tỷ Băng Nhi', x: 1940, y: 1210, flip: true, hideLabel: true,
			greet: 'Thế kiếm chuẩn xác! "Keep your stance!"',
			dialog: 'Đối luyện trong sân giúp tăng phản xạ. Ngoài cổng đá kia là đường chính lên đỉnh mây!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_6', v3Key: 'martial', action: 'martial', name: 'Đệ Tử Khải Nguyên', x: 1785, y: 1365, flip: false, hideLabel: true,
			greet: 'Nhất kiếm phá vạn pháp! "Aim true!"',
			dialog: 'Nếu muốn nâng cấp pháp bảo, nhớ ghé Lò Rèn hoặc nhấn [C] nhé!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_2', v3Key: 'meditator', action: 'meditate', name: 'Đạo Sĩ Minh Tâm', x: 1660, y: 690, flip: false, hideLabel: true,
			greet: 'Tĩnh tâm tụ khí… "Breathe deeply."',
			dialog: 'Ngồi thiền giúp linh khí ổn định. Từ tiếng Anh hôm nay: "Calm" — bình tĩnh trước mọi trận chiến!',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_3', v3Key: 'meditator', action: 'meditate', name: 'Đạo Sĩ Thanh Liên', x: 2050, y: 690, flip: true, hideLabel: true,
			greet: 'Tâm như chỉ thủy… "Inner peace."',
			dialog: 'Thái Cực đồ cân bằng âm dương — giống như học từ vựng và luyện chiến đấu song hành vậy.',
		})
		spawnActionNpc(this, {
			id: 'sm_disc_5', v3Key: 'sweeper', action: 'sweep', name: 'Đệ Tử Tịnh Trần', x: 760, y: 1580, flip: false, hideLabel: true,
			greet: 'Quét sạch lá đào! "Keep it tidy!"',
			dialog: 'Quảng trường trước cổng Sơn Môn rộng thênh thang. Chúc đạo hữu vạn sự hanh thông!',
		})
		spawnActionNpc(this, {
			id: 'sm_master', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân', x: 590, y: 1580,
			greet: 'Lối lên đỉnh mây phía trước! "Stay brave!"',
			dialog: 'Vượt cầu phía Đông là tới Đài Thái Cực Sơn Môn — hãy cẩn thận Thạch Khổng Lồ! "Mountain" là ngọn núi thiêng này.',
		})
		spawnActionNpc(this, {
			id: 'sm_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Sơn Môn', x: 1410, y: 1215, flip: false,
			greet: 'Thép rèn trên mây! "Strongest blade here!"',
			prompt: '[E] hoặc Click: Thợ Rèn — Mở Lò Rèn & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'sm_soup', v3Key: 'soup_chef', action: 'vendor', name: 'Bếp Chợ Sơn Môn', x: 2110, y: 1320, hideLabel: true,
			greet: 'Mì nóng giữa mây! "Warm meal here!"',
			dialog: 'Ăn bát mì nóng lấy sức leo bậc đá lên đài Thái Cực nhé! Trong tiếng Anh, "Market" là khu chợ nhộn nhịp này.',
		})
		spawnActionNpc(this, {
			id: 'sm_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Trà Đỉnh Núi', x: 2295, y: 1265,
			greet: 'Trà mây thơm mát! "Rest a moment!"',
			dialog: 'Nghỉ chân uống chén trà ấm trước khi vượt thác phía Nam nhé! "Waterfall" là dòng thác đang đổ cạnh đây.',
		})
		spawnActionNpc(this, {
			id: 'sm_mage', v3Key: 'mage', action: 'mage', name: 'Trận Sư Sơn Môn', x: 3060, y: 925, hideLabel: true,
			greet: 'Cổ ngữ trận pháp đang sáng! "Ancient rune!"',
			dialog: 'Trận pháp này phong ấn một phần sức mạnh của Thạch Khổng Lồ. Đừng quên khắc hệ bằng Cổ Ngữ nhé!',
		})

		spawnVillagePet(this, { petKey: 'pet_crane', x: 1850, y: 500, dx: 140, duration: 5000, scale: 1.08, fly: true })
		spawnVillagePet(this, { petKey: 'pet_fox', x: 1750, y: 1420, dx: 84, duration: 3800 })
		spawnAmbientSmoke(this, 1410, 1005, { color: 0x94a3b8, radius: 10, height: 64 })

		this.addInteractable({
			id: 'sm_tower_gate', x: 1850, y: 1460, radius: 96, alwaysBadge: true, label: '🗼 Tháp Luyện Đạo (50 Tầng + Vô Tận)', labelOffset: 46, labelColor: '#fef08a', ringColor: 0xa855f7,
			prompt: '[E] hoặc Click: Mở Tháp Luyện Đạo (Chọn Cổ Vật & Boss mỗi 5 tầng)',
			onTrigger: () => window.__kktvOpenModal?.('tower'),
		})

		const smWolfPack = [V3_VIDEO_ROSTER.grey_wolf, V3_VIDEO_ROSTER.grey_wolf]
		const smMonkeyPack = [V3_VIDEO_ROSTER.monkey, V3_VIDEO_ROSTER.monkey]
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 2955, y: 1260, dx: 42, scale: 0.60, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 3110, y: 1585, dx: -40, scale: 0.60, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.grey_wolf, groupObjs: smWolfPack, x: 545, y: 650, dx: 36, scale: 0.60, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 2880, y: 1740, dx: 40, scale: 0.58, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3320, y: 1785, dx: -40, scale: 0.58, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.monkey, groupObjs: smMonkeyPack, x: 3440, y: 985, dx: 36, scale: 0.58, safePos: { x: 560, y: 1620 } })
		spawnScenicPatrol(this, { zoneKey: 'son_mon', monsterObj: V3_VIDEO_ROSTER.boss_stone_golem, groupObjs: [V3_VIDEO_ROSTER.grey_wolf, V3_VIDEO_ROSTER.monkey], isBoss: true, x: 3320, y: 895, dx: 0, scale: 1.15, safePos: { x: 560, y: 1620 }, label: '👑 Thạch Khổng Lồ' })
	}

	goToLangKhoiDau() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('LangKhoiDauScene', { spawn: { x: 3440, y: 1060 } })
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('TrucLamScene', { spawn: { x: 480, y: 1200 } })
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
