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

// Vùng 4 — Hồ Nguyệt / Tàng Kinh Các (Tranh nền pixel liền mạch 3840×2160)
export default class TangKinhCacScene extends Phaser.Scene {
	constructor() {
		super('TangKinhCacScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[HoNguyet] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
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
		const sx = this.spawnPos?.x ?? 620
		const sy = this.spawnPos?.y ?? 1245

		createScenicWorld(this, {
			zoneKey: 'tang_kinh_cac',
			zoneTitle: '🌙 Hồ Nguyệt · Tàng Kinh',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			fadeColor: [8, 16, 28],
			particles: { kind: 'mote', count: 24, color: 0x67e8f9, vx: [-10, 10], vy: [-18, -5] },
			glows: [
				{ x: 1920, y: 1260, r: 145, color: 0xbae6fd, alpha: 0.16 },
				{ x: 1920, y: 540, r: 155, color: 0xffbe5c, alpha: 0.24 },
				{ x: 3280, y: 1255, r: 175, color: 0x38bdf8, alpha: 0.28 },
				{ x: 3635, y: 920, r: 120, color: 0x67e8f9, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Bến Tây & Thư Quán', safe: true, x: 620, y: 1245, desc: 'Thư quán bờ Tây & cầu Bạch Ngọc dẫn vào đảo trung tâm.' },
				{ name: 'Đại Tàng Kinh Các (Bắc)', safe: true, x: 1920, y: 740, desc: 'Tòa Đại Tàng Kinh 3 tầng, cửa Mật Thất Cổ Thư & 2 đình Đọc/Nghe.' },
				{ name: 'Quảng Trường Trăng & Bến Câu', safe: true, x: 1905, y: 1480, desc: 'Sân đá Trăng Khuyết, cầu tàu câu cá Hồ Nguyệt & hồ sen.' },
				{ name: 'Tế Đàn Nguyệt Giao (Đông)', safe: false, x: 3280, y: 1255, desc: 'Trận pháp ánh trăng, 4 chậu linh hỏa & Boss Nguyệt Giao Long!' },
			],
			portals: [
				{ id: 'hn_to_tl', x: 260, y: 1235, radius: 96, color: 0x34d399, alwaysBadge: true, label: '↩ Về Trúc Lâm', prompt: '[E] hoặc Click: Quay về Trúc Lâm (Vùng 3)', onTrigger: () => this.goToTrucLam() },
				{ id: 'hn_to_ts', x: 3635, y: 955, radius: 96, color: 0x7dd3fc, alwaysBadge: true, label: '❄️ Sang Tuyết Sơn', prompt: '[E] hoặc Click: Tiến tới Tuyết Sơn (Vùng 5)', onTrigger: () => this.goToTuyetSon() },
			],
		})

		// Hiệu ứng VFX khớp đúng từng pixel trên lưới 50px của tranh Hồ Nguyệt v4
		spawnPixelfxLoop(this, 'whirlpool', 3280, 1255, { scale: 1.45, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spirit_flame', 3105, 975, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 3440, 975, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 3105, 1445, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 3470, 1445, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 3635, 920, { scale: 0.86 })
		spawnPixelfxLoop(this, 'ripples', 1520, 1680, { scale: 1.15, alpha: 0.62 })
		spawnPixelfxLoop(this, 'ripples', 2280, 1740, { scale: 1.15, alpha: 0.62 })

		// Bến thuyền đưa qua lại giữa Bến Câu trung tâm và Tế Đàn Đông
		this.addInteractable({
			id: 'hn_boat_0', x: 1905, y: 1620, radius: 88, ringColor: 0x38bdf8,
			label: '⛵ Thuyền Sang Bờ Tây',
			prompt: '[E] hoặc Click: Chèo thuyền sang Bãi Sen Tây Nam',
			onTrigger: () => {
				this.cameras.main.flash(180, 125, 211, 252)
				this.player.setPosition(565, 1875)
				this.cameras.main.centerOn(565, 1875)
				this.showNotice('⛵ Đã cập bến Bãi Sen Tây Nam!')
			},
		})
		this.addInteractable({
			id: 'hn_boat_1', x: 2630, y: 1220, radius: 88, ringColor: 0x38bdf8,
			label: '⛵ Lối Nhanh Sang Tế Đàn',
			prompt: '[E] hoặc Click: Bước nhanh sang Tế Đàn Nguyệt Giao',
			onTrigger: () => {
				this.cameras.main.flash(180, 125, 211, 252)
				this.player.setPosition(3060, 1255)
				this.cameras.main.centerOn(3060, 1255)
				this.showNotice('🌙 Đã tới Tế Đàn Nguyệt Giao!')
			},
		})

		spawnActionNpc(this, {
			id: 'hn_thuthu', v3Key: 'calligrapher', action: 'read', name: 'Thư Sinh Mực Cổ', x: 1580, y: 1210, hideLabel: true,
			greet: 'Đêm trăng viết chữ thật đẹp! "Moonlight ink."',
			dialog: 'Đại Tàng Kinh Các này là nơi lưu giữ những vần thơ Cổ Ngữ. "Moon" là ánh trăng soi sáng cả mặt hồ đêm!',
		})
		spawnActionNpc(this, {
			id: 'hn_scholar', v3Key: 'calligrapher', action: 'read', name: 'Học Giả Đình Trăng', x: 1620, y: 740, flip: true, hideLabel: true,
			greet: 'Đọc sách dưới đèn lồng! "Read aloud!"',
			dialog: 'Muốn giỏi Reading, hãy đọc to từng câu và bấm tra nghĩa từng từ ngay trong Học Viện Studio!',
		})
		spawnActionNpc(this, {
			id: 'hn_elder', v3Key: 'chess_elder', action: 'chess', name: 'Cụ Ông Đánh Cờ', x: 2145, y: 1320, hideLabel: true,
			greet: 'Cờ vây dưới trăng! "Your turn!"',
			dialog: 'Nước cờ cũng giống học ngoại ngữ — kiên nhẫn từng bước nhỏ ("Step by step") sẽ thành đại sư.',
		})
		spawnActionNpc(this, {
			id: 'hn_sweep', v3Key: 'sweeper', action: 'sweep', name: 'Bà Quét Sân Trăng', x: 1715, y: 1365, hideLabel: true,
			greet: 'Sân đình sạch bóng! "Quiet night!"',
			dialog: 'Khách đêm ghé Bến Trăng đông lắm, chúc đạo hữu đọc thông hiểu thấu mọi cổ thư!',
		})
		spawnActionNpc(this, {
			id: 'hn_vendor', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Đêm Bến Trăng', x: 540, y: 1125,
			greet: 'Trà đêm ngắm trăng! "Warm tea?"',
			dialog: 'Mặt trăng tròn soi rõ Hồ Nguyệt — qua cầu Bạch Ngọc là tới Quảng Trường Trăng Khuyết tuyệt đẹp đó!',
		})
		spawnActionNpc(this, {
			id: 'hn_reader', v3Key: 'mage', action: 'read', name: 'Thủ Thư Tàng Kinh', x: 1920, y: 750,
			greet: 'Luyện Đọc Cổ Ngữ nào! "Open your book!"',
			prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)',
			onTrigger: () => this.openReading('read'),
		})
		spawnActionNpc(this, {
			id: 'hn_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 64, name: 'Thương Nhân Bến Trăng', x: 740, y: 1245, hideLabel: true,
			greet: 'Ngọc nguyệt & bùa chú! "Fine wares!"',
			dialog: 'Nhấn [C] nếu đạo hữu muốn chế Cổ Ngữ Quan nhé!',
		})
		spawnActionNpc(this, {
			id: 'hn_fish_2', v3Key: 'fisherman', action: 'fish', name: 'Ngư Phu Bến Thuyền', x: 1905, y: 1705, flip: true, waterDx: 0, waterDy: 70, hideLabel: true,
			greet: 'Cá chép phát sáng kìa! "Golden koi!"',
			dialog: 'Dưới mặt hồ ("Lake") có nhiều đèn hoa đăng trôi lững lờ.',
		})
		spawnActionNpc(this, {
			id: 'hn_spirit', key: 'tg_npc_giuvuon_s', action: 'mage', name: 'Thủy Linh Cô', x: 2210, y: 740, hideLabel: true,
			greet: 'Sóng hồ đang động… "Hear the water."',
			dialog: 'Mật thất Tàng Kinh phía Bắc canh giữ nhiều cổ thư quý. Hãy cẩn thận Nguyệt Giao Long trên Tế Đàn Đông!',
		})

		spawnScenicJumpingKoi(this, 1460, 1660, 400, 0.78)
		spawnScenicJumpingKoi(this, 2410, 1670, 1100, 0.76)
		spawnVillagePet(this, { petKey: 'pet_fox', x: 1980, y: 1185, dx: 70, duration: 3900 })
		spawnVillagePet(this, { petKey: 'pet_crane', x: 1840, y: 690, dx: 120, duration: 5200, scale: 1.08, fly: true })

		const hnCrabPack = [V3_VIDEO_ROSTER.lake_crab, V3_VIDEO_ROSTER.lake_crab]
		const hnWraithPack = [V3_VIDEO_ROSTER.water_wraith, V3_VIDEO_ROSTER.lake_crab]
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 465, y: 1620, dx: 36, scale: 0.62, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 645, y: 1825, dx: -36, scale: 0.62, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, groupObjs: hnCrabPack, x: 2775, y: 1925, dx: 34, scale: 0.62, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 3030, y: 1225, dx: 34, scale: 0.66, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 3180, y: 1410, dx: -34, scale: 0.66, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, groupObjs: hnWraithPack, x: 3475, y: 1120, dx: 30, scale: 0.66, safePos: { x: 620, y: 1245 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.boss_moon_dragon, groupObjs: [V3_VIDEO_ROSTER.lake_crab, V3_VIDEO_ROSTER.water_wraith], isBoss: true, x: 3280, y: 1225, dx: 0, scale: 1.18, safePos: { x: 620, y: 1245 }, label: '👑 Nguyệt Giao Long' })
	}

	openReading(tab = 'read') {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.(tab)
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TrucLamScene', { spawn: { x: 4280, y: 1450 } })
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TuyetSonScene', { spawn: { x: 640, y: 980 } })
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
