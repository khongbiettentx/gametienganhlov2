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

const MAP = SAMPLE_ASSETS.scenicV3.ma_vuc

// Vùng 6 — Ma Vực (chuẩn 1:1 theo mavuc.mp4 người dùng gửi!):
// Trại Kháng Ma Kết Giới Xanh → Sông Dung Nham & 2 Cầu Đá (Hỏa Quỷ) → Pháo Đài Rực Lửa & Nghĩa Địa (Cốt Kỵ Binh, Ma Đao Thủ) → Đấu Trường 6 Trụ Đỏ (Boss Ma Vương Liệt Diễm)
export default class MaVucScene extends Phaser.Scene {
	constructor() {
		super('MaVucScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[MaVuc] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['campfire', 'brazier', 'torch', 'shadow_flames'],
			v3NpcKeys: ['blacksmith', 'mage', 'cultist', 'martial', 'miner'],
			v3MobKeys: ['fire_imp', 'skeleton_knight', 'crypt_brute'],
			v3BossKeys: ['demon_lord'],
			extraNpcStand: [
				'mv_npc_khai_s', 'mv_npc_thaydong_s', 'mv_npc_laibuon_s', 'mv_npc_hontre_s', 'mv_npc_thoren_s',
				'ts_npc_ysi_s', 'tl_npc_linhgac_s', 'sm_disc_sword1', 'sm_disc_forge2',
			],
		})
		const mdtIdle = SAMPLE_ASSETS.battleSheets?.ma_dao_thu?.states?.idle
		if (mdtIdle?.path && !this.textures.exists('sheet_ma_dao_thu_idle')) {
			this.load.spritesheet('sheet_ma_dao_thu_idle', mdtIdle.path, { frameWidth: 64, frameHeight: 64 })
		}
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 860
		const sy = this.spawnPos?.y ?? 515

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 90 },
		]
		const waterRects = []
		const bridgeRects = []

		createScenicWorld(this, {
			zoneKey: 'ma_vuc',
			zoneTitle: '🔥 Ma Vực',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			fadeColor: [24, 10, 14],
			particles: { kind: 'ember', count: 26, vx: [-14, 16], vy: [-62, -26] },
			glows: [
				{ x: 860, y: 465, r: 190, color: 0x38bdf8, alpha: 0.22 },
				{ x: 2220, y: 500, r: 140, color: 0xf97316, alpha: 0.28 },
				{ x: 5080, y: 420, r: 210, color: 0xf43f5e, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Trại Kết Giới Xanh', safe: true, x: 860, y: 515, desc: 'Vòm khiên phép thuật xanh bảo vệ lửa trại, lều dược & lò rèn.' },
				{ name: 'Sông Dung Nham & Cầu Đá', safe: false, x: 2200, y: 485, desc: 'Hai cầu đá nứt vượt thác dung nham & bầy Hỏa Quỷ tuần tra.' },
				{ name: 'Pháo Đài & Nghĩa Địa Cốt Binh', safe: false, x: 3600, y: 510, desc: 'Pháo đài rực lửa dẫn ra nghĩa địa bia mộ cổ & Cốt Kỵ Binh.' },
				{ name: 'Đấu Trường Ma Vương', safe: false, x: 4820, y: 495, desc: '6 trụ cổ ngữ đỏ phóng tia sáng & Boss Ma Vương Liệt Diễm!' },
			],
			portals: [
				{ id: 'mv_to_ts', x: 185, y: 555, color: 0x7dd3fc, label: '❄️ Về Tuyết Sơn', prompt: '[E] hoặc Click: Quay về Tuyết Sơn (Vùng 5)', onTrigger: () => this.goToTuyetSon() },
				{ id: 'mv_to_tg', x: 5625, y: 445, color: 0xfef08a, label: '✨ Lên Thần Giới', prompt: '[E] hoặc Click: Phi thăng Thần Giới (Vùng 7)', onTrigger: () => this.goToThienGioi() },
			],
		})

		// Hiệu ứng vòm khiên xanh nhấp nháy nhẹ quanh trại kháng ma (giống hệt mavuc.mp4 00:00–00:02!)
		const shieldRing = this.add.circle(860, 445, 315, 0x38bdf8, 0.06).setStrokeStyle(3.2, 0x67e8f9, 0.62).setBlendMode(Phaser.BlendModes.ADD).setDepth(720)
		this.tweens.add({ targets: shieldRing, alpha: 0.34, scale: 1.015, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' })

		// VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'campfire', 860, 440, { scale: 0.88 })
		spawnPixelfxLoop(this, 'brazier', 1020, 415, { scale: 0.72 })
		spawnPixelfxLoop(this, 'torch', 2160, 425, { scale: 0.70 })
		spawnPixelfxLoop(this, 'brazier', 3160, 275, { scale: 0.92 })
		spawnPixelfxLoop(this, 'brazier', 3855, 295, { scale: 0.85 })
		spawnPixelfxLoop(this, 'shadow_flames', 4850, 395, { scale: 0.85 })
		spawnPixelfxLoop(this, 'shadow_flames', 5310, 395, { scale: 0.85 })
		spawnPixelfxLoop(this, 'brazier', 4845, 515, { scale: 0.74 })
		spawnPixelfxLoop(this, 'brazier', 5315, 515, { scale: 0.74 })

		// Chia rõ 5 trạm trong Ma Vực (Lều Dược & Trận / Lửa Trại / Lò Rèn / Cổng Tây & Tập Kiếm / Đàn Tế Cổ Ngữ)
		// === TRẠM 1: LỀU DƯỢC & TRẬN PHÁP (y = 400..415) ===
		spawnActionNpc(this, {
			id: 'mv_mage', v3Key: 'mage', action: 'mage', name: 'Pháp Sư Giữ Khiên', x: 745, y: 415,
			dialog: 'Chúng ta đang duy trì kết giới xanh ngăn lửa dung nham! Ngoài kia là Hỏa Quỷ & Cốt Kỵ Binh.',
		})
		spawnActionNpc(this, { id: 'mv_shaman', key: 'mv_npc_thaydong_s', action: 'mage', x: 905, y: 400, flip: true, hideLabel: true })

		// === TRẠM 2: LỬA TRẠI GIỮA TRẠI (y = 475) ===
		spawnActionNpc(this, { id: 'mv_kid', key: 'mv_npc_hontre_s', action: 'mage', x: 800, y: 475, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_medic', key: 'ts_npc_ysi_s', action: 'campfire', x: 935, y: 475, flip: true, hideLabel: true })

		// === TRẠM 3: LÒ RÈN MA VỰC (Đông Bắc x = 1040..1145) ===
		spawnActionNpc(this, {
			id: 'mv_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Ma Vực', x: 1065, y: 425, flip: false,
			dialog: 'Nhấn [C] rèn thêm binh khí kháng Hỏa! Kết giới này chỉ giữ được khi còn đủ Cổ Ngữ.',
		})
		spawnActionNpc(this, { id: 'mv_subsmith', key: 'mv_npc_thoren_s', action: 'forge', x: 1145, y: 475, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_apprentice', key: 'sm_disc_forge2', action: 'vendor', x: 1040, y: 520, hideLabel: true })

		// === TRẠM 4: CỔNG TÂY, SÂN TẬP KIẾM & TUẦN TRA NAM (x = 635..935, y = 475..605) ===
		spawnActionNpc(this, {
			id: 'mv_khai', key: 'mv_npc_khai_s', action: 'guard', name: 'Tướng Khải', x: 635, y: 475,
			dialog: 'Vượt qua pháo đài và nghĩa địa cổ phía Đông sẽ đối đầu Ma Vương Liệt Diễm!',
		})
		spawnActionNpc(this, { id: 'mv_khai_aide', v3Key: 'martial', action: 'martial', x: 675, y: 540, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_spar', key: 'sm_disc_sword1', action: 'martial', x: 795, y: 540, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_vendor', key: 'mv_npc_laibuon_s', action: 'vendor', x: 935, y: 555, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_guard', key: 'tl_npc_linhgac_s', action: 'patrol', dx: 105, duration: 4200, x: 645, y: 605, hideLabel: true })
		spawnActionNpc(this, { id: 'mv_water', v3Key: 'miner', action: 'water_carry', dx: 105, duration: 4500, x: 825, y: 605, hideLabel: true })

		// Chó canh trại, khói lò rèn & cờ kháng ma
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 820, y: 580, dx: 76, duration: 3500 })
		spawnAmbientSmoke(this, 1065, 345, { color: 0x64748b, radius: 10, height: 66 })
		spawnAmbientBanner(this, 630, 415, { color: 0x991b1b, accent: 0x38bdf8 })
		spawnAmbientBanner(this, 1085, 420, { color: 0x991b1b, accent: 0x38bdf8 })

		// === TRẠM 5: ĐÀN TẾ CỔ NGỮ (x = 4930..5230) ===
		;[[4930, 520, false], [5230, 520, true]].forEach(([cx, cy, fl], i) => {
			spawnActionNpc(this, { id: `mv_cult_${i}`, v3Key: 'cultist', action: 'mage', x: cx, y: cy, flip: fl, hideLabel: true })
		})

		// Ấn Khiêu Chiến Huyết Ma Hộ Pháp (kèm chiến binh Ma Vực canh giữ)
		const trialAura = this.add.ellipse(4745, 520, 62, 22, 0xf43f5e, 0.34).setStrokeStyle(2, 0xfca5a5, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(7)
		this.tweens.add({ targets: trialAura, scaleX: 1.16, scaleY: 1.16, alpha: 0.18, duration: 1050, yoyo: true, repeat: -1 })
		if (this.textures.exists('v3_mob_crypt_brute')) {
			const guardSpr = this.add.image(4745, 520, 'v3_mob_crypt_brute').setOrigin(0.5, 1).setScale(0.68).setTint(0xff9a9a).setDepth(520)
			this.tweens.add({ targets: guardSpr, scaleY: 0.71, duration: 1200, yoyo: true, repeat: -1 })
		} else {
			console.error('[MaVuc] Thiếu texture v3_mob_crypt_brute cho Huyết Ma Hộ Pháp!')
		}
		this.addInteractable({
			id: 'mv_trial_boss', x: 4745, y: 520, radius: 92, label: '👹 Huyết Ma Hộ Pháp', labelOffset: 108, labelColor: '#fca5a5', ringColor: 0xf43f5e,
			prompt: '[E] hoặc Click: Khiêu chiến Huyết Ma Hộ Pháp',
			onTrigger: () => this.openBossChallenge(),
		})

		// Đăng ký hoạt ảnh idle 4 khung thật cho Ma Đao Thủ trên bản đồ Ma Vực (M3-M4 Pilot)
		if (this.textures.exists('sheet_ma_dao_thu_idle')) {
			this.textures.get('sheet_ma_dao_thu_idle').setFilter(Phaser.Textures.FilterMode.NEAREST)
			if (!this.anims.exists('anim_ma_dao_thu_idle')) {
				this.anims.create({
					key: 'anim_ma_dao_thu_idle',
					frames: this.anims.generateFrameNumbers('sheet_ma_dao_thu_idle', { start: 0, end: 3 }),
					frameRate: 7,
					repeat: -1,
				})
			}
		}

		// Quái vật & Boss chuẩn 1:1 mavuc.mp4 (quái đi bộ đứng canh có thói quen riêng, không trượt đất!)
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, x: 2040, y: 495, dx: 42, scale: 0.56, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, x: 2370, y: 525, dx: -40, scale: 0.56, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, x: 3280, y: 525, dx: 0, scale: 0.62, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, x: 3680, y: 560, dx: 0, scale: 0.62, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.crypt_brute, x: 4040, y: 535, dx: 0, scale: 2.2, animIdleKey: 'anim_ma_dao_thu_idle', safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.boss_demon_lord, isBoss: true, x: 5080, y: 455, dx: 0, scale: 1.18, safePos: { x: 860, y: 515 }, label: '👑 Ma Vương Liệt Diễm' })
	}

	openBossChallenge() {
		const battle = this.scene.get('BattleScene')
		this.scene.stop('MaVucScene')
		if (battle?.runWhenAwake) {
			battle.runWhenAwake(() => {
				battle.game?.ui?.h?.onStart?.('boss_trial', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'Tất cả')
			})
		} else {
			const uiEl = document.getElementById('ui')
			if (uiEl) uiEl.style.display = ''
			this.scene.wake('BattleScene')
			battle?.game?.ui?.h?.onStart?.('boss_trial', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'Tất cả')
		}
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('MaVucScene')
		this.scene.start('TuyetSonScene', { spawn: { x: 5440, y: 525 } })
	}

	goToThienGioi() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('MaVucScene')
		this.scene.start('ThienGioiScene', { spawn: { x: 380, y: 485 } })
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('MaVucScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
