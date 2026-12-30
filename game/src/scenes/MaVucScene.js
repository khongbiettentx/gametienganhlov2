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
			v3NpcKeys: ['blacksmith', 'cultist', 'demon_alchemist', 'demon_guard', 'demon_warden'],
			v3MobKeys: ['fire_imp', 'skeleton_knight', 'crypt_brute'],
			v3BossKeys: ['demon_lord'],
			extraNpcStand: ['mv_npc_laibuon_s'],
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
				{ id: 'mv_to_tg', x: 5635, y: 455, color: 0xfef08a, label: '✨ Lên Thần Giới', prompt: '[E] hoặc Click: Phi thăng Thần Giới (Vùng 7)', onTrigger: () => this.goToThienGioi() },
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

		// Trại Khiên Kháng Ma & Đàn Tế — 100% NPC Ma Vực đúng chủ đề & tương tác được!
		// === TRẠM 1: VÒM KHIÊN & LỀU LUYỆN ĐAN ===
		spawnActionNpc(this, {
			id: 'mv_mage', v3Key: 'demon_warden', action: 'mage', name: 'Pháp Sư Giữ Khiên', x: 825, y: 485,
			greet: 'Giữ vững kết giới! "Hold the shield!"',
			dialog: 'Chúng ta đang duy trì kết giới xanh ngăn lửa dung nham! Ngoài kia là Hỏa Quỷ & Cốt Kỵ Binh. "Shield" nghĩa là tấm khiên hộ vệ.',
		})
		spawnActionNpc(this, {
			id: 'mv_warden_2', v3Key: 'demon_warden', action: 'mage', name: 'Trấn Giới Sư', x: 945, y: 490, flip: true, hideLabel: true,
			greet: 'Linh lực không được tắt! "Channel power!"',
			dialog: 'Hai chúng ta phối hợp giữ mái vòm lam này suốt đêm ngày. Nhớ chuẩn bị đan hồi máu trước khi bước ra khỏi trại!',
		})
		spawnActionNpc(this, {
			id: 'mv_alch_1', v3Key: 'demon_alchemist', action: 'harvest', name: 'Đan Sư Ma Vực', x: 900, y: 418, flip: false, hideLabel: true,
			greet: 'Đan kháng Hỏa đây! "Fire elixir!"',
			prompt: '[E] hoặc Click: Đan Sư Ma Vực — Luyện Đan [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'mv_vendor', key: 'mv_npc_laibuon_s', action: 'vendor', name: 'Thương Nhân Kháng Ma', x: 940, y: 548, hideLabel: true,
			greet: 'Hàng hiếm vùng lửa! "Rare wares!"',
			dialog: 'Ở Ma Vực ("Demon Realm"), Huyết Ma Hạch quý hơn vàng! Ghé Lò Rèn cạnh đây để chế Huyết Ma Đao nhé.',
		})

		// === TRẠM 2: LÒ RÈN & HẮC GIÁP CHIẾN SĨ CANH TRẠI ===
		spawnActionNpc(this, {
			id: 'mv_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Ma Vực', x: 1035, y: 440, flip: false,
			greet: 'Lửa ma rèn thần binh! "Forge the blade!"',
			prompt: '[E] hoặc Click: Thợ Rèn Ma Vực — Rèn Vũ Khí [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'mv_khai', v3Key: 'demon_guard', action: 'guard', name: 'Tướng Khải', x: 735, y: 535, flip: false,
			greet: 'Sẵn sàng nghênh chiến! "Stand firm!"',
			dialog: 'Vượt qua pháo đài và nghĩa địa cổ phía Đông sẽ đối đầu Ma Vương Liệt Diễm! "Courage" là lòng dũng cảm.',
		})
		spawnActionNpc(this, {
			id: 'mv_guard_2', v3Key: 'demon_guard', action: 'guard', name: 'Hắc Giáp Vệ Sĩ', x: 800, y: 545, flip: true, hideLabel: true,
			greet: 'Cẩn thận dung nham! "Watch for lava!"',
			dialog: 'Bên kia sông lửa ("Lava") là pháo đài bị thiêu rụi và Cốt Kỵ Binh. Đừng để bị bất ngờ nhé!',
		})

		// Chó canh trại, khói lò rèn & cờ kháng ma
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 820, y: 580, dx: 76, duration: 3500 })
		spawnAmbientSmoke(this, 1065, 345, { color: 0x64748b, radius: 10, height: 66 })
		spawnAmbientBanner(this, 630, 415, { color: 0x991b1b, accent: 0x38bdf8 })
		spawnAmbientBanner(this, 1085, 420, { color: 0x991b1b, accent: 0x38bdf8 })

		// === TRẠM 5: ĐÀN TẾ CỔ NGỮ (2 tế sư đứng đối xứng hai bên rìa vòng phép đỏ!) ===
		;[
			[4860, 525, false, 'Hắc Y Tế Sư Tây', '6 trụ đỏ đang thức tỉnh Ma Vương Liệt Diễm! Hãy dùng Cổ Ngữ để phá giải sát khí.'],
			[5225, 525, true, 'Hắc Y Tế Sư Đông', 'Lửa đen bùng cháy rồi — "Shadow" nghĩa là bóng tối. Hãy thắp sáng lại hy vọng!'],
		].forEach(([cx, cy, fl, cname, cdlg], i) => {
			spawnActionNpc(this, {
				id: `mv_cult_${i}`, v3Key: 'cultist', action: 'mage', name: cname, x: cx, y: cy, flip: fl, hideLabel: true,
				greet: 'Nghi lễ bắt đầu… "Dark flame!"',
				dialog: cdlg,
			})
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

		// Quái trận đông đảo (3 Hỏa Quỷ + 3 Cốt Kỵ Binh + 2 Ma Đao Thủ) & BOSS Ma Vương Liệt Diễm giữa TÂM Ngũ Mang Tinh đỏ!
		const mvImpPack = [V3_VIDEO_ROSTER.fire_imp, V3_VIDEO_ROSTER.fire_imp]
		const mvSkPack = [V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.fire_imp]
		const mvBrutePack = [V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.crypt_brute]
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, groupObjs: mvImpPack, x: 1940, y: 485, dx: 38, scale: 0.56, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, groupObjs: mvImpPack, x: 2180, y: 525, dx: -36, scale: 0.56, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, groupObjs: mvImpPack, x: 2440, y: 490, dx: 36, scale: 0.56, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, groupObjs: mvSkPack, x: 3220, y: 515, dx: 0, scale: 0.62, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, groupObjs: mvSkPack, x: 3520, y: 545, dx: 0, scale: 0.62, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, groupObjs: mvSkPack, x: 3780, y: 505, dx: 0, scale: 0.62, safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.crypt_brute, groupObjs: mvBrutePack, x: 4016, y: 496, dx: 0, scale: 2.2, animIdleKey: 'anim_ma_dao_thu_idle', safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.crypt_brute, groupObjs: mvBrutePack, x: 4120, y: 460, dx: 0, scale: 2.15, animIdleKey: 'anim_ma_dao_thu_idle', safePos: { x: 860, y: 515 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.boss_demon_lord, groupObjs: [V3_VIDEO_ROSTER.fire_imp, V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.crypt_brute], isBoss: true, x: 5040, y: 465, dx: 0, scale: 1.24, safePos: { x: 860, y: 515 }, label: '👑 Ma Vương Liệt Diễm' })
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
