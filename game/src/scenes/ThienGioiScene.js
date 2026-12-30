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
	spawnAmbientBanner,
	spawnScenicJumpingKoi,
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
			v3NpcKeys: ['peach_fairy', 'chess_elder', 'calligrapher', 'celestial_musician', 'celestial_guard', 'celestial_immortal', 'celestial_vendor'],
			v3WildKeys: ['golden_guard'],
			v3BossKeys: ['golden_dragon'],
			extraSheets: ['su_phu'],
			extraNpcStand: ['tg_npc_giuvuon_s'],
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
				{ id: 'tg_to_mv', x: 295, y: 530, color: 0xef4444, label: '🔥 Về Ma Vực', prompt: '[E] hoặc Click: Quay về Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
				{ id: 'tg_boss_portal', x: 5690, y: 550, radius: 92, color: 0xfef08a, label: '✨ Cổng Vạn Giới', prompt: '[E] hoặc Click: Mở Cổng Vạn Giới (Bản Đồ 7 Thế Giới)', onTrigger: () => this.__openWorldMap?.() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'spell_charge', 3210, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'spell_charge', 3760, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'fish_school', 3710, 685, { scale: 1.15, alpha: 0.85, blend: 'NORMAL' })
		spawnPixelfxLoop(this, 'storm_cloud', 4590, 285, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spark_arc', 4570, 480, { scale: 0.95 })
		spawnPixelfxLoop(this, 'sunburst', 5385, 325, { scale: 1.45, alpha: 0.88 })

		// Thần Giới — 100% NPC Tiên Cung đúng chủ đề, LỐI ĐI CHÍNH BẠCH NGỌC SẠCH 100%, 100% tương tác!
		// === KHU 1: VƯỜN ĐÀO & BÀN CỜ TIÊN (x = 385..645) ===
		spawnActionNpc(this, {
			id: 'tg_fairy_0', v3Key: 'peach_fairy', action: 'harvest', name: 'Tiên Nữ Hái Đào', x: 385, y: 495, flip: false, hideLabel: true,
			greet: 'Đào tiên chín mọng! "Sweet peach!"',
			dialog: 'Vườn đào ngàn năm nở hoa suốt bốn mùa. Trong Cổ Ngữ, "Heaven" chính là cõi Tiên Cung trên tầng mây này!',
		})
		spawnActionNpc(this, {
			id: 'tg_music', v3Key: 'celestial_musician', action: 'harvest', name: 'Tiên Nhạc Cổ Cầm', x: 630, y: 425, flip: false, hideLabel: true,
			greet: 'Khúc nhạc tiên cảnh… "Celestial melody."',
			dialog: 'Tiếng đàn giúp tâm trí thanh tịnh trước trận chiến cuối cùng. Từ tiếng Anh hôm nay: "Music" là âm nhạc.',
		})
		spawnActionNpc(this, {
			id: 'tg_elder_1', v3Key: 'chess_elder', action: 'chess', name: 'Tiên Ông Kỳ Đạo', x: 525, y: 540, flip: false,
			greet: 'Ván cờ ngàn năm! "Wise move!"',
			dialog: 'Thế cờ ngàn năm chưa dứt — hãy vượt 3 cầu ngọc tiến lên Nam Thiên Môn! "Strategy" là mưu lược.',
		})
		spawnActionNpc(this, {
			id: 'tg_elder_2', v3Key: 'chess_elder', action: 'chess', name: 'Bạch Mi Kỳ Tiên', x: 645, y: 540, flip: true, hideLabel: true,
			greet: 'Để xem nước này! "Checkmate soon!"',
			dialog: 'Lối đi bạch ngọc phía Đông thẳng tắp thông thoáng — chúng ta đánh cờ bên vườn đào cho nhã nhặn!',
		})

		// === KHU 2: CHỢ TIÊN & HÀNH LANG NGỌC (sân đá rộng thoáng, 0 NPC đứng nóc lều/cột/lan can!) ===
		spawnActionNpc(this, {
			id: 'tg_guard_1', v3Key: 'celestial_guard', action: 'guard', name: 'Thiên Binh Kim Giáp', x: 1735, y: 615, flip: false, hideLabel: true,
			greet: 'Cung nghênh đạo hữu! "Hail, hero!"',
			dialog: 'Ta trấn giữ cổng vào Chợ Mây Hoàng Kim. Người có lòng kiên định học Cổ Ngữ sẽ luôn được Thiên Cung chào đón!',
		})
		spawnActionNpc(this, {
			id: 'tg_guard_2', v3Key: 'celestial_guard', action: 'guard', name: 'Kim Giáp Thị Vệ', x: 2020, y: 445, flip: true, hideLabel: true,
			greet: 'Giữ trật tự Tiên Cung! "Stand tall!"',
			dialog: 'Qua 3 cầu ngọc là Đài Quan Tinh và Nam Thiên Môn. "Honor" nghĩa là danh dự của người tu tiên!',
		})
		spawnActionNpc(this, {
			id: 'tg_scholar_1', v3Key: 'calligrapher', action: 'read', name: 'Tiên Lại Ghi Sổ', x: 1840, y: 500, hideLabel: true,
			greet: 'Ghi danh bảng vàng! "Written in gold."',
			dialog: 'Mỗi từ tiếng Anh con thuộc lòng đều được ghi lại trên Sổ Trời. Nhấn [K] xem lại Cây Kỹ Năng trước khi vào trận cuối!',
		})
		spawnActionNpc(this, {
			id: 'tg_vendor_1', v3Key: 'celestial_vendor', action: 'vendor', name: 'Tiên Nữ Ngọc Các', x: 2060, y: 585, hideLabel: true,
			greet: 'Tiên lộ thượng phẩm! "Pure elixir!"',
			prompt: '[E] hoặc Click: Tiên Nữ Ngọc Các — Luyện Đan [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'tg_vendor_2', v3Key: 'celestial_vendor', action: 'vendor', name: 'Tiên Nữ Đan Phường', x: 2110, y: 465, flip: true, hideLabel: true,
			greet: 'Bàn đào & tiên đan! "Blossom gift!"',
			dialog: 'Chợ Mây bày bán những linh vật quý nhất tam giới. Nhớ ghé Chế Tạo [C] rèn Thiên Quang Dực nhé!',
		})

		// 4 Hạc trắng bay lượn, cáo linh ngọc, cá koi bơi ĐÚNG TRONG HỒ NGỌC & cờ hoàng kim!
		;[[250, 240, 180], [920, 285, -160], [3440, 225, 210], [4920, 240, -140]].forEach(([cx, cy, dx]) => {
			spawnVillagePet(this, { petKey: 'pet_crane', x: cx, y: cy, dx, duration: 5200, scale: 1.16, fly: true })
		})
		spawnVillagePet(this, { petKey: 'pet_fox', x: 475, y: 605, dx: 64, duration: 3800 })
		spawnScenicJumpingKoi(this, 3630, 725, 600, 0.72)
		spawnAmbientBanner(this, 395, 485, { color: 0xb45309, accent: 0xfef08a })
		spawnAmbientBanner(this, 905, 515, { color: 0xb45309, accent: 0xfef08a })

		// === KHU 4: ĐÀI QUAN TINH & NAM THIÊN MÔN (0 đứng trên lan can!) ===
		spawnActionNpc(this, {
			id: 'tg_obs_1', v3Key: 'celestial_immortal', action: 'mage', name: 'Sử Quan Sổ Trời', x: 3475, y: 535,
			greet: 'Tổng ôn Cổ Ngữ! "Review the stars."',
			prompt: '[E] hoặc Click: Tổng Ôn Toàn Bộ Cổ Ngữ',
			onTrigger: () => this.openAcademyReview(),
		})
		spawnActionNpc(this, {
			id: 'tg_obs_2', v3Key: 'celestial_immortal', action: 'mage', name: 'Tiên Nhân Quan Tinh', x: 3635, y: 225, flip: true, hideLabel: true,
			greet: 'Ánh sao dẫn lối! "Follow the stars!"',
			dialog: 'Mặt trăng và các chòm sao đang xoay quanh Cổ Ngữ Thần Long. "Star" nghĩa là ngôi sao sáng trên trời cao!',
		})
		spawnActionNpc(this, {
			id: 'tg_guard_3', v3Key: 'celestial_guard', action: 'guard', name: 'Thần Tướng Thiên Môn', x: 5040, y: 555, flip: false, hideLabel: true,
			greet: 'Nam Thiên Môn mở! "Enter the gate!"',
			dialog: 'Cổng vàng Nam Thiên Môn chỉ mở cho bậc đại thành Cổ Ngữ. Sau cánh cổng là Cổ Ngữ Thần Long!',
		})
		spawnActionNpc(this, {
			id: 'tg_huyen_chan', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân', x: 5125, y: 515,
			greet: 'Ta tin ở con! "Final battle!"',
			dialog: 'Mọi hy vọng khôi phục Cổ Ngữ nay trao lại cho con — hãy đối mặt Cổ Ngữ Thần Long!',
		})

		// Ấn Thiên Kiếp (Vô Tận) phát sáng vàng đặt gọn tại đầu cầu trước Sân Thái Cực
		const endlessAura = this.add.ellipse(5265, 515, 62, 24, 0xfbbf24, 0.34).setStrokeStyle(2, 0xfef08a, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		const endlessCore = this.add.circle(5265, 490, 13, 0xfef08a, 0.54).setStrokeStyle(2, 0xfbbf24, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(480)
		this.tweens.add({ targets: [endlessAura, endlessCore], scale: 1.2, alpha: 0.20, duration: 1200, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'tg_endless_trial', x: 5265, y: 515, radius: 88, label: '♾ Thiên Kiếp (Vô Tận)', labelOffset: 54, labelColor: '#fef08a', ringColor: 0xfbbf24,
			prompt: '[E] hoặc Click: Khiêu chiến Thiên Kiếp (Vô Tận)',
			onTrigger: () => this.openEndless(),
		})

		// Quái trận đông đảo (5 Kim Giáp Thần Binh trấn đảo sét) & BOSS Cổ Ngữ Thần Long giữa TÂM Sân Thái Cực!
		const ggPack = [V3_VIDEO_ROSTER.golden_guard, V3_VIDEO_ROSTER.golden_guard]
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 4304, y: 528, dx: 40, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 4490, y: 535, dx: -36, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 4620, y: 505, dx: 38, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 4740, y: 495, dx: -36, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 4850, y: 465, dx: 28, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.boss_golden_dragon, groupObjs: ggPack, isBoss: true, x: 5545, y: 555, dx: 0, scale: 1.24, safePos: { x: 520, y: 485 }, label: '👑 Cổ Ngữ Thần Long' })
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
