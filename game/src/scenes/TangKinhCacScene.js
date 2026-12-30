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
	spawnScenicJumpingKoi,
	updateScenicScene,
} from './ScenicMapBase.js'

const MAP = SAMPLE_ASSETS.scenicV3.ho_nguyet

// Vùng 4 — Hồ Nguyệt (chuẩn 1:1 theo ho nguyet.mp4):
// Phố Kênh Trăng Tròn & Thuyền Đèn → Đầm Sen Cầu Gỗ (Cua Tinh) → Thác Đôi & Đảo Liễu → Tế Đàn 8 Trụ & Vòng Xoáy (Boss Nguyệt Giao Long)
export default class TangKinhCacScene extends Phaser.Scene {
	constructor() {
		super('TangKinhCacScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[HoNguyet] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['waterfall', 'whirlpool', 'spirit_flame', 'ripples'],
			v3NpcKeys: ['fisherman', 'tea_vendor', 'mage', 'chess_elder', 'calligrapher', 'sweeper'],
			v3WildKeys: ['lake_crab', 'water_wraith'],
			v3BossKeys: ['moon_dragon'],
			extraSheets: ['tieu_thuong'],
			extraNpcStand: ['tk_npc_hocgia_s', 'tg_npc_giuvuon_s', 'tl_npc_ongcauca_s'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 490
		const sy = this.spawnPos?.y ?? 485

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 90 },
		]
		// Cho phép đi thoải mái trên toàn bộ cầu gỗ, cầu đá, đảo liễu & bến thuyền (bay Ngự Kiếm [F] qua mặt nước!)
		const waterRects = []
		const bridgeRects = []

		createScenicWorld(this, {
			zoneKey: 'tang_kinh_cac',
			zoneTitle: '🌙 Hồ Nguyệt',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			fadeColor: [8, 16, 28],
			particles: { kind: 'mote', count: 24, color: 0x67e8f9, vx: [-10, 10], vy: [-18, -5] },
			glows: [
				{ x: 560, y: 315, r: 95, color: 0xffbe5c, alpha: 0.30 },
				{ x: 2150, y: 390, r: 105, color: 0x22d3ee, alpha: 0.25 },
				{ x: 5230, y: 455, r: 175, color: 0x38bdf8, alpha: 0.32 },
			],
			waypoints: [
				{ name: 'Phố Kênh Trăng Tròn', safe: true, x: 490, y: 485, desc: 'Đình bát giác đèn ấm, Tàng Kinh Reading & thuyền gỗ đèn lồng.' },
				{ name: 'Cầu Gỗ Đầm Sen', safe: false, x: 2150, y: 460, desc: 'Cầu ván chữ thập qua đầm sen hồng & Cua Tinh bảo vệ đèn.' },
				{ name: 'Thác Đôi & Đảo Liễu', safe: true, x: 3560, y: 495, desc: 'Thác trăng bạc đôi đổ xuống quanh đảo liễu xanh rủ bóng.' },
				{ name: 'Tế Đàn 8 Trụ & Nguyệt Giao', safe: false, x: 4940, y: 505, desc: 'Vòng xoáy Tâm Hồ giữa 8 trụ cổ ngữ & Boss Nguyệt Giao Long!' },
			],
			portals: [
				{ id: 'hn_to_tl', x: 190, y: 605, color: 0x34d399, label: '🎋 Về Trúc Lâm', prompt: '[E] hoặc Click: Quay về Trúc Lâm (Vùng 3)', onTrigger: () => this.goToTrucLam() },
				{ id: 'hn_to_ts', x: 5590, y: 470, color: 0x7dd3fc, label: '❄️ Sang Tuyết Sơn', prompt: '[E] hoặc Click: Tiến tới Tuyết Sơn (Vùng 5)', onTrigger: () => this.goToTuyetSon() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'waterfall', 3390, 295, { scale: 1.5, alpha: 0.80 })
		spawnPixelfxLoop(this, 'waterfall', 3970, 310, { scale: 1.35, alpha: 0.78 })
		spawnPixelfxLoop(this, 'whirlpool', 5240, 485, { scale: 1.55, alpha: 0.86 })
		spawnPixelfxLoop(this, 'ripples', 1120, 565, { scale: 1.0, alpha: 0.65 })
		spawnPixelfxLoop(this, 'spirit_flame', 1840, 395, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 2460, 330, { scale: 0.56 })

		// Thuyền gỗ (KHÔNG chồng sprite thuyền mới lên thuyền vẽ sẵn hay cầu gỗ!)
		// Điểm bến 1: gắn đèn hoa đăng tương tác trực tiếp ngay thuyền vẽ sẵn ở Bến Trăng (1165, 575)
		const pierGlow = this.add.ellipse(1165, 575, 58, 22, 0x38bdf8, 0.24).setStrokeStyle(1.8, 0x7dd3fc, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(570)
		this.tweens.add({ targets: pierGlow, scaleX: 1.18, scaleY: 1.18, alpha: 0.14, duration: 1300, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'hn_boat_0', x: 1165, y: 575, radius: 96, ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Chèo thuyền sang Đảo Liễu Thác Đôi',
			onTrigger: () => {
				this.cameras.main.flash(180, 125, 211, 252)
				this.player.setPosition(3560, 495)
				this.cameras.main.centerOn(3560, 495)
				this.showNotice('⛵ Đã cập bến Đảo Liễu Thác Đôi!')
			},
		})
		// Điểm bến 2: 1 thuyền gỗ duy nhất thả trôi giữa vùng nước sen rộng thoáng (2335, 680 — cách xa cầu gỗ!)
		if (this.textures.exists('hn_wooden_boat')) {
			const sp = this.add.image(2335, 680, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(0.76).setDepth(680)
			this.tweens.add({ targets: sp, y: 676, duration: 1550, yoyo: true, repeat: -1 })
			this.tweens.add({ targets: sp, x: 2380, duration: 4600, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => sp.setFlipX(true), onRepeat: () => sp.setFlipX(false) })
			this.addInteractable({
				id: 'hn_boat_1', x: 2335, y: 680, radius: 96, ringColor: 0x38bdf8, sprite: sp,
				prompt: '[E] hoặc Click: Chèo thuyền sang Tế Đàn Nguyệt Giao',
				onTrigger: () => {
					this.cameras.main.flash(180, 125, 211, 252)
					this.player.setPosition(4940, 505)
					this.cameras.main.centerOn(4940, 505)
					this.showNotice('⛵ Đã cập bến Tế Đàn Nguyệt Giao!')
				},
			})
		}

		// Hồ Nguyệt Thư Các & Cờ Vây — 100% NPC có hoạt ảnh thật, tương tác được, KHÔNG đứng dưới nước/đụng thùng!
		// === KHU 1: SÂN ĐÌNH VÀNG BỜ TÂY ===
		spawnActionNpc(this, {
			id: 'hn_thuthu', v3Key: 'calligrapher', action: 'read', name: 'Thư Sinh Mực Cổ', x: 495, y: 425, hideLabel: true,
			greet: 'Đêm trăng viết chữ thật đẹp! "Moonlight ink."',
			dialog: 'Đình bát giác này là nơi lưu giữ những vần thơ Cổ Ngữ. "Moon" là ánh trăng soi sáng cả mặt hồ đêm!',
		})
		spawnActionNpc(this, {
			id: 'hn_scholar', v3Key: 'calligrapher', action: 'read', name: 'Học Giả Đình Trăng', x: 585, y: 425, flip: true, hideLabel: true,
			greet: 'Đọc sách dưới đèn lồng! "Read aloud!"',
			dialog: 'Muốn giỏi Reading, hãy đọc to từng câu và để ý từ khóa. Trong Cổ Ngữ, "Wisdom" chính là trí tuệ!',
		})
		spawnActionNpc(this, {
			id: 'hn_elder', v3Key: 'chess_elder', action: 'chess', name: 'Cụ Ông Đánh Cờ', x: 285, y: 640, hideLabel: true,
			greet: 'Cờ vây dưới trăng! "Your turn!"',
			dialog: 'Nước cờ cũng giống học ngoại ngữ — kiên nhẫn từng bước nhỏ ("Step by step") sẽ thành đại sư.',
		})
		spawnActionNpc(this, {
			id: 'hn_sweep', v3Key: 'sweeper', action: 'sweep', name: 'Bà Quét Sân Trăng', x: 535, y: 575, hideLabel: true,
			greet: 'Sân đình sạch bóng! "Quiet night!"',
			dialog: 'Khách đêm ghé Bến Trăng đông lắm, quét sạch khoảng sân thoáng trước đình để mọi người ngắm hoa đăng!',
		})

		// === KHU 2: THƯ CÁC BỜ BẮC (xuống sân đá thoáng, KHÔNG đứng trên quầy gỗ/hàng rào!) ===
		spawnActionNpc(this, {
			id: 'hn_vendor', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Đêm Bến Trăng', x: 1215, y: 415,
			greet: 'Trà đêm ngắm trăng! "Warm tea?"',
			dialog: 'Mặt trăng tròn soi rõ Thủy Cung bên kia đầm sen — ghé thuyền chèo qua cho nhanh nhé! "Lantern" là đèn lồng giấy.',
		})
		spawnActionNpc(this, {
			id: 'hn_reader', v3Key: 'mage', action: 'read', name: 'Thủ Thư Tàng Kinh', x: 1305, y: 440,
			greet: 'Luyện Đọc Cổ Ngữ nào! "Open your book!"',
			prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)',
			onTrigger: () => this.openReading(),
		})

		// === KHU 3: CẦU GỖ & BẾN THUYỀN ĐẦU HỒ SEN ===
		spawnActionNpc(this, {
			id: 'hn_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 70, name: 'Thương Nhân Bến Trăng', x: 1270, y: 485, hideLabel: true,
			greet: 'Ngọc nguyệt & bùa chú! "Fine wares!"',
			dialog: 'Ta mang mực cổ và ngọc nguyệt từ bờ bên kia về. Nhấn [C] nếu đạo hữu muốn chế Cổ Ngữ Quan nhé!',
		})
		spawnActionNpc(this, {
			id: 'hn_fish_2', v3Key: 'fisherman', action: 'fish', name: 'Ngư Phu Bến Thuyền', x: 1395, y: 490, flip: true, waterDx: -45, waterDy: 45, hideLabel: true,
			greet: 'Cá chép phát sáng kìa! "Golden koi!"',
			dialog: 'Đứng trên bến gỗ này câu cá thật tuyệt. Dưới mặt hồ ("Lake") có nhiều đèn hoa đăng trôi lững lờ.',
		})

		// === KHU 4: ĐẢO LIỄU GIỮA HỒ ===
		spawnActionNpc(this, {
			id: 'hn_spirit', key: 'tg_npc_giuvuon_s', action: 'mage', name: 'Thủy Linh Cô', x: 3460, y: 485, hideLabel: true,
			greet: 'Sóng hồ đang động… "Hear the water."',
			dialog: 'Cả 8 trụ cổ ngữ đang dẫn nước về vòng xoáy tâm hồ. Hãy giữ vững tinh thần trước Nguyệt Giao Long!',
		})
		spawnActionNpc(this, {
			id: 'hn_fish_1', key: 'tl_npc_ongcauca_s', action: 'breathe', name: 'Ngư Ông Hồ Nguyệt', x: 3570, y: 515, flip: false,
			greet: 'Đề phòng sóng nước! "Dragon ahead!"',
			dialog: 'Dưới vòng xoáy 8 trụ cổ ngữ là Nguyệt Giao Long ("Moon Dragon"). Hãy đề phòng sóng nước và dùng hệ Lôi khắc chế!',
		})

		// Cá koi nhảy, hạc trắng, cáo linh, khói quán đêm & cờ Bến Trăng
		spawnScenicJumpingKoi(this, 1340, 560, 400, 0.72)
		spawnScenicJumpingKoi(this, 2240, 540, 1200, 0.68)
		spawnScenicJumpingKoi(this, 3680, 595, 900, 0.74)
		spawnVillagePet(this, { petKey: 'pet_fox', x: 520, y: 515, dx: 76, duration: 3900 })
		spawnVillagePet(this, { petKey: 'pet_crane', x: 1080, y: 245, dx: 150, duration: 5200, scale: 1.06, fly: true })
		spawnAmbientSmoke(this, 830, 385, { color: 0xbae6fd, radius: 7, height: 48 })
		spawnAmbientBanner(this, 560, 345, { color: 0x0369a1, accent: 0x7dd3fc })

		// Quái trận đông đảo (7 đội tuần tra đầm sen & di tích) + BOSS Nguyệt Giao Long giữa TÂM vòng xoáy 8 trụ!
		const hnCrabPack = [V3_VIDEO_ROSTER.lake_crab, V3_VIDEO_ROSTER.lake_crab]
		const hnWraithPack = [V3_VIDEO_ROSTER.water_wraith, V3_VIDEO_ROSTER.lake_crab]
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 1760, y: 465, dx: 40, scale: 0.56, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 2020, y: 495, dx: -38, scale: 0.56, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 2280, y: 480, dx: 40, scale: 0.56, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 2540, y: 490, dx: -36, scale: 0.56, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 4460, y: 480, dx: 44, scale: 0.62, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 4680, y: 470, dx: -44, scale: 0.62, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 4860, y: 535, dx: 36, scale: 0.62, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.boss_moon_dragon, groupObjs: [V3_VIDEO_ROSTER.lake_crab, V3_VIDEO_ROSTER.water_wraith], isBoss: true, x: 5240, y: 505, dx: 0, scale: 1.15, safePos: { x: 490, y: 485 }, label: '👑 Nguyệt Giao Long' })
	}

	openReading() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.('read')
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TrucLamScene', { spawn: { x: 5440, y: 495 } })
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TuyetSonScene', { spawn: { x: 260, y: 520 } })
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
