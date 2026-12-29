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
			v3NpcKeys: ['fisherman', 'tea_vendor', 'mage', 'chess_elder'],
			v3WildKeys: ['lake_crab', 'water_wraith'],
			v3BossKeys: ['moon_dragon'],
			extraSheets: ['tieu_thuong'],
			extraNpcStand: [
				'tk_npc_thuthu_s', 'tk_npc_tieudong_s', 'tk_npc_laochep_s', 'tk_npc_hocgia_s', 'tk_npc_baquet_s',
				'vil_npc_scholar_s', 'vil_npc_peach_maiden_s', 'vil_npc_soup_vendor_s', 'vil_npc_peddler_s',
				'hn_npc_thuy_linh_co',
			],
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
				{ id: 'hn_to_ts', x: 5625, y: 455, color: 0x7dd3fc, label: '❄️ Sang Tuyết Sơn', prompt: '[E] hoặc Click: Tiến tới Tuyết Sơn (Vùng 5)', onTrigger: () => this.goToTuyetSon() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'waterfall', 3390, 295, { scale: 1.5, alpha: 0.80 })
		spawnPixelfxLoop(this, 'waterfall', 3970, 310, { scale: 1.35, alpha: 0.78 })
		spawnPixelfxLoop(this, 'whirlpool', 5240, 485, { scale: 1.55, alpha: 0.86 })
		spawnPixelfxLoop(this, 'ripples', 1120, 565, { scale: 1.0, alpha: 0.65 })
		spawnPixelfxLoop(this, 'spirit_flame', 1840, 395, { scale: 0.56 })
		spawnPixelfxLoop(this, 'spirit_flame', 2460, 330, { scale: 0.56 })

		// Thuyền gỗ lướt trên kênh trăng & đầm sen (kèm chèo sang Đảo Liễu nhanh!)
		if (this.textures.exists('hn_wooden_boat')) {
			[
				{ x: 1120, y: 565, dx: 70, sc: 0.86, destX: 3560, destY: 495, dest: 'Đảo Liễu Thác Đôi' },
				{ x: 2560, y: 545, dx: -65, sc: 0.82, destX: 4940, destY: 505, dest: 'Tế Đàn Nguyệt Giao' },
			].forEach((b, idx) => {
				const sp = this.add.image(b.x, b.y, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(b.sc).setDepth(b.y)
				this.tweens.add({ targets: sp, y: b.y - 4, duration: 1400 + idx * 240, yoyo: true, repeat: -1 })
				this.tweens.add({ targets: sp, x: b.x + b.dx, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => sp.setFlipX(true), onRepeat: () => sp.setFlipX(false) })
				this.addInteractable({
					id: `hn_boat_${idx}`, x: b.x, y: b.y, radius: 96, ringColor: 0x38bdf8, sprite: sp,
					prompt: `[E] hoặc Click: Chèo thuyền sang ${b.dest}`,
					onTrigger: () => {
						this.cameras.main.flash(180, 125, 211, 252)
						this.player.setPosition(b.destX, b.destY)
						this.cameras.main.centerOn(b.destX, b.destY)
						this.showNotice(`⛵ Đã cập bến ${b.dest}!`)
					},
				})
			})
		}

		// 16 NPC sống động Phố Kênh Trăng Tròn & Đảo Liễu (12+ ngoại hình riêng, M7)
		spawnActionNpc(this, {
			id: 'hn_reader', v3Key: 'mage', action: 'read', name: 'Thủ Thư Tàng Kinh', x: 560, y: 420,
			prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)',
			onTrigger: () => this.openReading(),
		})
		spawnActionNpc(this, { id: 'hn_thuthu', key: 'tk_npc_thuthu_s', action: 'read', x: 425, y: 430, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_tieudong', key: 'tk_npc_tieudong_s', action: 'sweep', x: 645, y: 455, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_laochep', key: 'tk_npc_laochep_s', action: 'read', x: 485, y: 385, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_hocgia', key: 'tk_npc_hocgia_s', action: 'read', x: 705, y: 420, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_baquet', key: 'tk_npc_baquet_s', action: 'sweep', x: 380, y: 505, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_scholar', key: 'vil_npc_scholar_s', action: 'read', x: 760, y: 490, hideLabel: true })
		spawnActionNpc(this, {
			id: 'hn_vendor', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Đêm Bến Trăng', x: 830, y: 465,
			dialog: 'Mặt trăng tròn soi rõ Thủy Cung bên kia đầm sen — ghé thuyền chèo qua cho nhanh nhé!',
		})
		spawnActionNpc(this, { id: 'hn_soup', key: 'vil_npc_soup_vendor_s', action: 'vendor', x: 930, y: 455, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_peddler', key: 'vil_npc_peddler_s', action: 'patrol', dx: 82, duration: 4200, x: 620, y: 525, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_water', key: 'vil_npc_peach_maiden_s', action: 'water_carry', dx: 105, duration: 4500, x: 1040, y: 470, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: -85, duration: 4400, x: 880, y: 520, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_elder', v3Key: 'chess_elder', action: 'breathe', x: 315, y: 465, hideLabel: true })
		spawnActionNpc(this, { id: 'hn_spirit', key: 'hn_npc_thuy_linh_co', action: 'mage', x: 3440, y: 485, hideLabel: true })
		spawnActionNpc(this, {
			id: 'hn_fish_1', v3Key: 'fisherman', action: 'fish', name: 'Ngư Ông Hồ Nguyệt', x: 3550, y: 635,
			dialog: 'Dưới vòng xoáy 8 trụ cổ ngữ là Nguyệt Giao Long. Hãy đề phòng sóng nước!',
		})
		spawnActionNpc(this, { id: 'hn_fish_2', v3Key: 'fisherman', action: 'fish', x: 1210, y: 540, flip: true, hideLabel: true })

		// Cá koi nhảy, hạc trắng, cáo linh, khói quán đêm & cờ Bến Trăng
		spawnScenicJumpingKoi(this, 1340, 560, 400, 0.72)
		spawnScenicJumpingKoi(this, 2240, 540, 1200, 0.68)
		spawnScenicJumpingKoi(this, 3680, 595, 900, 0.74)
		spawnVillagePet(this, { petKey: 'pet_fox', x: 520, y: 515, dx: 76, duration: 3900 })
		spawnVillagePet(this, { petKey: 'pet_crane', x: 1080, y: 245, dx: 150, duration: 5200, scale: 1.06, fly: true })
		spawnAmbientSmoke(this, 830, 385, { color: 0xbae6fd, radius: 7, height: 48 })
		spawnAmbientBanner(this, 560, 345, { color: 0x0369a1, accent: 0x7dd3fc })

		// Quái vật & Boss đúng video ho nguyet.mp4
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, x: 1860, y: 505, dx: 48, scale: 0.58, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.lake_crab, x: 2420, y: 485, dx: -44, scale: 0.56, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.water_wraith, x: 4680, y: 470, dx: 52, scale: 0.64, safePos: { x: 490, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tang_kinh_cac', monsterObj: V3_VIDEO_ROSTER.boss_moon_dragon, isBoss: true, x: 5240, y: 420, dx: 28, scale: 1.08, safePos: { x: 490, y: 485 }, label: '👑 Nguyệt Giao Long' })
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
