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
			v3NpcKeys: ['peach_fairy', 'chess_elder', 'martial', 'mage', 'tea_vendor'],
			v3WildKeys: ['golden_guard'],
			v3BossKeys: ['golden_dragon'],
			extraSheets: ['su_phu'],
			extraNpcStand: [
				'tg_npc_van_s', 'tg_npc_hacdong_s', 'tg_npc_giuvuon_s', 'tg_npc_suquan_s',
				'vil_npc_peach_maiden_s', 'vil_npc_scholar_s', 'tk_npc_hocgia_s',
				'sm_disc_meditate1', 'sm_disc_meditate2',
			],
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
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'spell_charge', 3210, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'spell_charge', 3760, 290, { scale: 1.05 })
		spawnPixelfxLoop(this, 'fish_school', 3670, 560, { scale: 1.15, alpha: 0.85, blend: 'NORMAL' })
		spawnPixelfxLoop(this, 'storm_cloud', 4590, 285, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'spark_arc', 4570, 480, { scale: 0.95 })
		spawnPixelfxLoop(this, 'sunburst', 5385, 325, { scale: 1.45, alpha: 0.88 })

		// Chia rõ 4 tiểu khu Thần Giới — TUYỆT ĐỐI không có NPC đứng trong Hồ Cá Koi!
		// === KHU 1: VƯỜN ĐÀO & ĐÌNH BÍCH THỦY (x = 370..525, y = 455..525 — đất đá khô) ===
		spawnActionNpc(this, { id: 'tg_fairy_0', v3Key: 'peach_fairy', action: 'harvest', x: 375, y: 455, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_fairy_1', key: 'vil_npc_peach_maiden_s', action: 'harvest', x: 515, y: 455, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_van', key: 'tg_npc_van_s', action: 'patrol', dx: 110, duration: 4300, x: 410, y: 525, hideLabel: true })

		// === KHU 2: SÂN BẠCH NGỌC PHÍA NAM HỒ SEN TRÊN (x = 660..1200, y = 410..500 — hoàn toàn trên đá khô) ===
		spawnActionNpc(this, { id: 'tg_hacdong', key: 'tg_npc_hacdong_s', action: 'sweep', x: 660, y: 410, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_gardener', key: 'tg_npc_giuvuon_s', action: 'water_carry', dx: 110, duration: 4500, x: 760, y: 500, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_med_1', key: 'sm_disc_meditate1', action: 'meditate', x: 965, y: 495, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_med_2', key: 'sm_disc_meditate2', action: 'meditate', x: 1065, y: 485, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_guard_1', v3Key: 'martial', action: 'martial', x: 1200, y: 420, hideLabel: true })

		// === KHU 3: CHỢ TIÊN / PHỐ ĐÌNH NGỌC (x = 1620..2060, y = 355..620) ===
		spawnActionNpc(this, { id: 'tg_tea', v3Key: 'tea_vendor', action: 'vendor', x: 1860, y: 355, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_scholar_1', key: 'vil_npc_scholar_s', action: 'read', x: 1620, y: 465, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_elder_2', key: 'tg_npc_suquan_s', action: 'read', x: 2045, y: 465, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_elder_1', v3Key: 'chess_elder', action: 'chess', x: 1775, y: 620, name: 'Tiên Ông Kỳ Đạo', dialog: 'Thế cờ ngàn năm chưa dứt — hãy vượt 3 cầu ngọc tiến lên Nam Thiên Môn!' })
		spawnActionNpc(this, { id: 'tg_scholar_2', key: 'tk_npc_hocgia_s', action: 'patrol', dx: 115, duration: 4500, x: 1945, y: 620, hideLabel: true })

		// 4 Hạc trắng bay lượn, cáo linh ngọc, cá koi nhảy & cờ hoàng kim!
		;[[250, 240, 180], [920, 285, -160], [3440, 225, 210], [4920, 240, -140]].forEach(([cx, cy, dx]) => {
			spawnVillagePet(this, { petKey: 'pet_crane', x: cx, y: cy, dx, duration: 5200, scale: 1.16, fly: true })
		})
		spawnVillagePet(this, { petKey: 'pet_fox', x: 475, y: 605, dx: 64, duration: 3800 })
		spawnScenicJumpingKoi(this, 3660, 560, 600, 0.72)
		spawnAmbientBanner(this, 395, 485, { color: 0xb45309, accent: 0xfef08a })
		spawnAmbientBanner(this, 905, 515, { color: 0xb45309, accent: 0xfef08a })

		// === KHU 4: ĐÀI QUAN TINH & NAM THIÊN MÔN (x = 3260..5125) ===
		spawnActionNpc(this, { id: 'tg_obs_1', v3Key: 'mage', action: 'mage', name: 'Sử Quan Sổ Trời', x: 3260, y: 345, prompt: '[E] hoặc Click: Tổng Ôn Toàn Bộ Cổ Ngữ', onTrigger: () => this.openAcademyReview() })
		spawnActionNpc(this, { id: 'tg_obs_2', v3Key: 'mage', action: 'meditate', x: 3710, y: 305, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'tg_huyen_chan', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân', x: 5125, y: 515, dialog: 'Mọi hy vọng khôi phục Cổ Ngữ nay trao lại cho con — hãy đối mặt Cổ Ngữ Thần Long!' })

		// Ấn Thiên Kiếp (Vô Tận) phát sáng vàng
		const endlessAura = this.add.ellipse(5460, 520, 62, 24, 0xfbbf24, 0.34).setStrokeStyle(2, 0xfef08a, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		const endlessCore = this.add.circle(5460, 495, 13, 0xfef08a, 0.54).setStrokeStyle(2, 0xfbbf24, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(480)
		this.tweens.add({ targets: [endlessAura, endlessCore], scale: 1.2, alpha: 0.20, duration: 1200, yoyo: true, repeat: -1 })
		this.addInteractable({
			id: 'tg_endless_trial', x: 5460, y: 520, radius: 88, label: '♾ Thiên Kiếp (Vô Tận)', labelOffset: 54, labelColor: '#fef08a', ringColor: 0xfbbf24,
			prompt: '[E] hoặc Click: Khiêu chiến Thiên Kiếp (Vô Tận)',
			onTrigger: () => this.openEndless(),
		})

		// Kim Giáp Thần Binh trấn đảo sét & BOSS Cổ Ngữ Thần Long tại Sân Bát Quái!
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, x: 4520, y: 495, dx: 48, scale: 0.66, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.golden_guard, x: 4695, y: 525, dx: -44, scale: 0.66, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'thien_gioi', monsterObj: V3_VIDEO_ROSTER.boss_golden_dragon, isBoss: true, x: 5265, y: 475, dx: 20, scale: 1.18, safePos: { x: 520, y: 485 }, label: '👑 Cổ Ngữ Thần Long' })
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
