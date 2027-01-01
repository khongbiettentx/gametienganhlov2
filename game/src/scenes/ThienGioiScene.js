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

// Vùng 7 — Thiên Giới (Tranh nền pixel liền mạch 3840×2160)
export default class ThienGioiScene extends Phaser.Scene {
	constructor() {
		super('ThienGioiScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[ThienGioi] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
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
		const sx = this.spawnPos?.x ?? 525
		const sy = this.spawnPos?.y ?? 1185

		createScenicWorld(this, {
			zoneKey: 'thien_gioi',
			zoneTitle: '✨ Thiên Giới',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			fadeColor: [255, 248, 224],
			particles: { kind: 'petal', count: 22, vx: [-18, -4], vy: [16, 36] },
			glows: [
				{ x: 1920, y: 1120, r: 165, color: 0xfef08a, alpha: 0.22 },
				{ x: 1920, y: 695, r: 140, color: 0xc084fc, alpha: 0.20 },
				{ x: 3320, y: 1120, r: 185, color: 0xfef08a, alpha: 0.28 },
			],
			waypoints: [
				{ name: 'Cổng Mây Tây', safe: true, x: 525, y: 1185, desc: 'Cổng Bạch Ngọc bước lên tiên cung trên biển mây.' },
				{ name: 'Quảng Trường Hạc Trắng', safe: true, x: 1920, y: 1120, desc: 'Sân cẩm thạch khắc hạc vàng, Ao Ngọc & 2 đình Nói/Đọc.' },
				{ name: 'Đại Điện Thiên Cung (Bắc)', safe: true, x: 1920, y: 760, desc: 'Cửa Thiên Thư Mật Thất & Sử Quan Sổ Trời.' },
				{ name: 'Thiên Đài Kim Long (Đông)', safe: false, x: 3320, y: 1120, desc: '4 chậu lửa vàng & Boss tối thượng Cổ Ngữ Thần Long!' },
			],
			portals: [
				{ id: 'tg_to_mv', x: 525, y: 945, radius: 96, color: 0xef4444, alwaysBadge: true, label: '↩ Về Ma Vực', prompt: '[E] hoặc Click: Quay về Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
				{ id: 'tg_to_home', x: 3630, y: 1120, radius: 96, color: 0xfef08a, alwaysBadge: true, label: '🏠 Về Làng Khởi Đầu', prompt: '[E] hoặc Click: Quay về Làng Khởi Đầu', onTrigger: () => this.exitToLobby() },
			],
		})

		spawnPixelfxLoop(this, 'spell_charge', 1920, 740, { scale: 1.0 })
		spawnPixelfxLoop(this, 'fish_school', 1920, 1880, { scale: 1.05, alpha: 0.80, blend: 'NORMAL' })
		spawnPixelfxLoop(this, 'storm_cloud', 3160, 960, { scale: 0.90, alpha: 0.65 })
		spawnPixelfxLoop(this, 'spark_arc', 3160, 1280, { scale: 0.80 })
		spawnPixelfxLoop(this, 'sunburst', 3320, 1080, { scale: 1.35, alpha: 0.78 })

		spawnActionNpc(this, {
			id: 'tg_fairy_0', v3Key: 'peach_fairy', action: 'harvest', name: 'Tiên Nữ Hái Đào', x: 1265, y: 965, flip: false, hideLabel: true,
			greet: 'Đào tiên chín mọng! "Sweet peach!"',
			dialog: 'Vườn đào ngàn năm nở hoa suốt bốn mùa. Trong Cổ Ngữ, "Heaven" chính là cõi Tiên Cung trên tầng mây này!',
		})
		spawnActionNpc(this, {
			id: 'tg_music', v3Key: 'celestial_musician', action: 'harvest', name: 'Tiên Nhạc Cổ Cầm', x: 1465, y: 965, flip: false, hideLabel: true,
			greet: 'Khúc nhạc tiên cảnh… "Celestial melody."',
			dialog: 'Tiếng đàn giúp tâm trí thanh tịnh trước trận chiến cuối cùng. Từ tiếng Anh hôm nay: "Music" là âm nhạc.',
		})
		spawnActionNpc(this, {
			id: 'tg_elder_1', v3Key: 'chess_elder', action: 'chess', name: 'Tiên Ông Kỳ Đạo', x: 1620, y: 1185, flip: false,
			greet: 'Ván cờ ngàn năm! "Wise move!"',
			dialog: 'Thế cờ ngàn năm chưa dứt — hãy tiến lên Thiên Đài phía Đông! "Strategy" là mưu lược.',
		})
		spawnActionNpc(this, {
			id: 'tg_elder_2', v3Key: 'chess_elder', action: 'chess', name: 'Bạch Mi Kỳ Tiên', x: 2220, y: 1185, flip: true, hideLabel: true,
			greet: 'Để xem nước này! "Checkmate soon!"',
			dialog: 'Lối đi bạch ngọc phía Đông thẳng tắp thông thoáng!',
		})
		spawnActionNpc(this, {
			id: 'tg_guard_1', v3Key: 'celestial_guard', action: 'guard', name: 'Thiên Binh Kim Giáp', x: 2580, y: 1120, flip: false, hideLabel: true,
			greet: 'Cung nghênh đạo hữu! "Hail, hero!"',
			dialog: 'Người có lòng kiên định học Cổ Ngữ sẽ luôn được Thiên Cung chào đón!',
		})
		spawnActionNpc(this, {
			id: 'tg_scholar_1', v3Key: 'calligrapher', action: 'read', name: 'Tiên Lại Ghi Sổ', x: 1715, y: 965, hideLabel: true,
			greet: 'Ghi danh bảng vàng! "Written in gold."',
			dialog: 'Mỗi từ tiếng Anh con thuộc lòng đều được ghi lại trên Sổ Trời. Nhấn [K] xem lại Cây Kỹ Năng trước khi vào trận cuối!',
		})
		spawnActionNpc(this, {
			id: 'tg_vendor_1', v3Key: 'celestial_vendor', action: 'vendor', name: 'Tiên Nữ Ngọc Các', x: 2145, y: 965, hideLabel: true,
			greet: 'Tiên lộ thượng phẩm! "Pure elixir!"',
			prompt: '[E] hoặc Click: Tiên Nữ Ngọc Các — Luyện Đan [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'tg_obs_1', v3Key: 'celestial_immortal', action: 'mage', name: 'Sử Quan Sổ Trời', x: 1920, y: 795,
			greet: 'Tổng ôn Cổ Ngữ! "Review the stars."',
			prompt: '[E] hoặc Click: Tổng Ôn Toàn Bộ Cổ Ngữ',
			onTrigger: () => this.openAcademyReview('read'),
		})
		spawnActionNpc(this, {
			id: 'tg_huyen_chan', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân', x: 3115, y: 1120,
			greet: 'Ta tin ở con! "Final battle!"',
			dialog: 'Mọi hy vọng khôi phục Cổ Ngữ nay trao lại cho con — hãy đối mặt Cổ Ngữ Thần Long!',
		})

		;[[1360, 820, 140], [2380, 820, -140], [2920, 960, 120]].forEach(([cx, cy, dx]) => {
			spawnVillagePet(this, { petKey: 'pet_crane', x: cx, y: cy, dx, duration: 5200, scale: 1.12, fly: true })
		})
		spawnVillagePet(this, { petKey: 'pet_fox', x: 1840, y: 1295, dx: 64, duration: 3800 })
		spawnScenicJumpingKoi(this, 1660, 1845, 600, 0.78)

		this.addInteractable({
			id: 'tg_endless_trial', x: 1920, y: 1690, radius: 92, alwaysBadge: true, label: '♾ Thiên Kiếp (Vô Tận)', labelOffset: 50, labelColor: '#fef08a', ringColor: 0xfbbf24,
			prompt: '[E] hoặc Click: Khiêu chiến Thiên Kiếp (Vô Tận)',
			onTrigger: () => this.openEndless(),
		})

		const ggPack = [V3_VIDEO_ROSTER.golden_guard, V3_VIDEO_ROSTER.golden_guard]
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 2795, y: 1120, dx: 36, scale: 0.68, safePos: { x: 525, y: 1185 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 2995, y: 1120, dx: -30, scale: 0.68, safePos: { x: 525, y: 1185 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 3205, y: 1005, dx: 32, scale: 0.68, safePos: { x: 525, y: 1185 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, groupObjs: ggPack, x: 3205, y: 1255, dx: 32, scale: 0.68, safePos: { x: 525, y: 1185 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.boss_golden_dragon, groupObjs: ggPack, isBoss: true, x: 3340, y: 1120, dx: 0, scale: 1.24, safePos: { x: 525, y: 1185 }, label: '👑 Cổ Ngữ Thần Long' })
	}

	openAcademyReview(tab = null) {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('ThienGioiScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.(tab)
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
		this.scene.start('MaVucScene', { spawn: { x: 3320, y: 580 } })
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
