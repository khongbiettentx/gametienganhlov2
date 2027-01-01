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

// Vùng 6 — Ma Vực (Tranh nền pixel liền mạch 3840×2160)
export default class MaVucScene extends Phaser.Scene {
	constructor() {
		super('MaVucScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[MaVuc] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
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
		const sx = this.spawnPos?.x ?? 600
		const sy = this.spawnPos?.y ?? 885

		createScenicWorld(this, {
			zoneKey: 'ma_vuc',
			zoneTitle: '🔥 Ma Vực',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			fadeColor: [24, 10, 14],
			particles: { kind: 'ember', count: 26, vx: [-14, 16], vy: [-62, -26] },
			glows: [
				{ x: 585, y: 840, r: 210, color: 0x38bdf8, alpha: 0.22 },
				{ x: 1895, y: 1090, r: 95, color: 0xf97316, alpha: 0.26 },
				{ x: 3205, y: 1055, r: 195, color: 0xf43f5e, alpha: 0.24 },
				{ x: 3495, y: 515, r: 125, color: 0xfef08a, alpha: 0.28 },
			],
			waypoints: [
				{ name: 'Trại Kết Giới Pha Lê (Tây)', safe: true, x: 600, y: 885, desc: 'Vòng pha lê xanh bảo vệ lửa trại an toàn.' },
				{ name: 'Lò Rèn & 2 Điện Bazan', safe: true, x: 1895, y: 1320, desc: 'Huyết Ma Bút Đàn, U Minh Thính Điện & Lò Rèn Ma Vực.' },
				{ name: 'Sông Dung Nham & Cầu Đá (Nam)', safe: false, x: 1920, y: 1990, desc: '2 cầu đá cổ vượt dòng sông dung nham đỏ rực.' },
				{ name: 'Đấu Trường Ma Vương (Đông)', safe: false, x: 3205, y: 1055, desc: 'Đài cổ ngữ dung nham & Boss Ma Vương Liệt Diễm!' },
			],
			portals: [
				{ id: 'mv_to_ts', x: 355, y: 880, radius: 96, color: 0x7dd3fc, alwaysBadge: true, label: '↩ Về Tuyết Sơn', prompt: '[E] hoặc Click: Quay về Tuyết Sơn (Vùng 5)', onTrigger: () => this.goToTuyetSon() },
				{ id: 'mv_to_tg', x: 3495, y: 550, radius: 96, color: 0xfef08a, alwaysBadge: true, label: '✨ Lên Thiên Giới', prompt: '[E] hoặc Click: Phi thăng Thiên Giới (Vùng 7)', onTrigger: () => this.goToThienGioi() },
			],
		})

		const shieldRing = this.add.circle(585, 840, 290, 0x38bdf8, 0.05).setStrokeStyle(3.0, 0x67e8f9, 0.55).setBlendMode(Phaser.BlendModes.ADD).setDepth(1480)
		this.tweens.add({ targets: shieldRing, alpha: 0.28, scale: 1.015, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' })

		spawnPixelfxLoop(this, 'campfire', 585, 835, { scale: 0.78 })
		spawnPixelfxLoop(this, 'brazier', 1895, 1110, { scale: 0.52 })
		spawnPixelfxLoop(this, 'shadow_flames', 3130, 560, { scale: 0.62 })
		spawnPixelfxLoop(this, 'shadow_flames', 3690, 770, { scale: 0.62 })
		spawnPixelfxLoop(this, 'brazier', 3440, 1385, { scale: 0.62 })

		spawnActionNpc(this, {
			id: 'mv_mage', v3Key: 'demon_warden', action: 'mage', name: 'Pháp Sư Giữ Khiên', x: 425, y: 795,
			greet: 'Giữ vững kết giới! "Hold the shield!"',
			dialog: 'Chúng ta đang duy trì kết giới xanh ngăn lửa dung nham! "Shield" nghĩa là tấm khiên hộ vệ.',
		})
		spawnActionNpc(this, {
			id: 'mv_warden_2', v3Key: 'demon_warden', action: 'mage', name: 'Trấn Giới Sư', x: 755, y: 795, flip: true, hideLabel: true,
			greet: 'Linh lực không được tắt! "Channel power!"',
			dialog: 'Nhớ chuẩn bị đan hồi máu trước khi bước ra khỏi trại kháng ma!',
		})
		spawnActionNpc(this, {
			id: 'mv_alch_1', v3Key: 'demon_alchemist', action: 'harvest', name: 'Đan Sư Ma Vực', x: 1580, y: 1295, flip: false, hideLabel: true,
			greet: 'Đan kháng Hỏa đây! "Fire elixir!"',
			prompt: '[E] hoặc Click: Đan Sư Ma Vực — Luyện Đan [C]',
			onTrigger: () => this.__openCraftingModal?.('alchemy'),
		})
		spawnActionNpc(this, {
			id: 'mv_vendor', key: 'mv_npc_laibuon_s', action: 'vendor', name: 'Thương Nhân Kháng Ma', x: 1735, y: 1320, hideLabel: true,
			greet: 'Hàng hiếm vùng lửa! "Rare wares!"',
			dialog: 'Ở Ma Vực ("Demon Realm"), Huyết Ma Hạch quý hơn vàng! Ghé Lò Rèn cạnh đây để chế Huyết Ma Đao nhé.',
		})
		spawnActionNpc(this, {
			id: 'mv_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Ma Vực', x: 1895, y: 1265, flip: false,
			greet: 'Lửa ma rèn thần binh! "Forge the blade!"',
			prompt: '[E] hoặc Click: Thợ Rèn Ma Vực — Rèn Vũ Khí [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'mv_khai', v3Key: 'demon_guard', action: 'guard', name: 'Tướng Khải', x: 1240, y: 1320, flip: false,
			greet: 'Sẵn sàng nghênh chiến! "Stand firm!"',
			dialog: 'Vượt qua khe dung nham phía Đông sẽ đối đầu Ma Vương Liệt Diễm! "Courage" là lòng dũng cảm.',
		})
		spawnActionNpc(this, {
			id: 'mv_guard_2', v3Key: 'demon_guard', action: 'guard', name: 'Hắc Giáp Vệ Sĩ', x: 2075, y: 1320, flip: true, hideLabel: true,
			greet: 'Cẩn thận dung nham! "Watch for lava!"',
			dialog: 'Phía Nam là sông lửa ("Lava") — hãy đi qua cầu đá hoặc Ngự Kiếm [F] nhé!',
		})
		;[
			[2910, 1085, false, 'Hắc Y Tế Sư Tây', 'Lửa đen đang thức tỉnh Ma Vương Liệt Diễm! Hãy dùng Cổ Ngữ để phá giải sát khí.'],
			[3520, 1085, true, 'Hắc Y Tế Sư Đông', 'Lửa đen bùng cháy rồi — "Shadow" nghĩa là bóng tối. Hãy thắp sáng lại hy vọng!'],
		].forEach(([cx, cy, fl, cname, cdlg], i) => {
			spawnActionNpc(this, {
				id: `mv_cult_${i}`, v3Key: 'cultist', action: 'mage', name: cname, x: cx, y: cy, flip: fl, hideLabel: true,
				greet: 'Nghi lễ bắt đầu… "Dark flame!"',
				dialog: cdlg,
			})
		})

		spawnVillagePet(this, { petKey: 'pet_shiba', x: 585, y: 970, dx: 64, duration: 3500 })
		spawnAmbientSmoke(this, 1895, 1020, { color: 0x64748b, radius: 10, height: 64 })

		this.addInteractable({
			id: 'mv_trial_boss', x: 1935, y: 585, radius: 92, label: '👹 Huyết Ma Hộ Pháp (Bắc)', labelOffset: 62, labelColor: '#fca5a5', ringColor: 0xf43f5e,
			prompt: '[E] hoặc Click: Khiêu chiến Huyết Ma Hộ Pháp',
			onTrigger: () => this.openBossChallenge(),
		})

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

		const mvImpPack = [V3_VIDEO_ROSTER.fire_imp, V3_VIDEO_ROSTER.fire_imp]
		const mvSkPack = [V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.fire_imp]
		const mvBrutePack = [V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.crypt_brute]
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, groupObjs: mvImpPack, x: 1410, y: 1995, dx: 42, scale: 0.62, safePos: { x: 600, y: 885 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.fire_imp, groupObjs: mvImpPack, x: 2220, y: 1995, dx: -40, scale: 0.62, safePos: { x: 600, y: 885 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, groupObjs: mvSkPack, x: 2740, y: 1125, dx: 0, scale: 0.68, safePos: { x: 600, y: 885 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.skeleton_knight, groupObjs: mvSkPack, x: 3040, y: 1275, dx: 0, scale: 0.68, safePos: { x: 600, y: 885 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.crypt_brute, groupObjs: mvBrutePack, x: 3340, y: 830, dx: 0, scale: 2.15, animIdleKey: 'anim_ma_dao_thu_idle', safePos: { x: 600, y: 885 } })
		spawnScenicPatrol(this, { zoneKey: 'ma_vuc', monsterObj: V3_VIDEO_ROSTER.boss_demon_lord, groupObjs: [V3_VIDEO_ROSTER.fire_imp, V3_VIDEO_ROSTER.skeleton_knight, V3_VIDEO_ROSTER.crypt_brute], isBoss: true, x: 3205, y: 1040, dx: 0, scale: 1.22, safePos: { x: 600, y: 885 }, label: '👑 Ma Vương Liệt Diễm' })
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
		this.scene.start('TuyetSonScene', { spawn: { x: 3420, y: 1185 } })
	}

	goToThienGioi() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('MaVucScene')
		this.scene.start('ThienGioiScene', { spawn: { x: 525, y: 1185 } })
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
