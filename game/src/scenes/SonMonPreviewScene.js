import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	addLivingWaterfall,
	addContactShadow,
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
} from './MapNavigation'
import { HEROES } from '../characters'
import { GAME_W, GAME_H } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import { INTRO_REINCARNATION } from '../storyData'
import quests from '../quests'
import progress from '../progress'
import storage from '../storage'
import { playIntroCutscene } from '../ui/cutscenes'

const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const WORLD_W = 3840
const WORLD_H = 2160
const BOUNDS = { minX: 64, maxX: WORLD_W - 64, minY: 160, maxY: WORLD_H - 48 }

const DIALOGUE_REINCARNATION = INTRO_REINCARNATION

// Giai đoạn 3: Khu vực Sơn Môn với di chuyển, va chạm vật cản, Y-sorting, NPC Sư phụ và lối vào các chế độ
export default class SonMonPreviewScene extends Phaser.Scene {
	constructor() {
		super('SonMonPreviewScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[SonMon] lỗi tải asset: ${file.url}`))
		this.load.image('son_mon_bg', SAMPLE_ASSETS.backgrounds.son_mon_bg)
		const smTiles = SAMPLE_ASSETS.tilesets.son_mon_tiles
		this.load.image(smTiles.key, smTiles.path)
		// M1: Chỉ nạp obstacle của Sơn Môn (không nạp thừa cả 40+ ảnh vùng khác)
		for (const key of [
			'son_mon_gate', 'bamboo_dense', 'bamboo_cluster', 'stone_pillar',
			'stone_lantern', 'peach_tree', 'ancient_stele', 'scroll_stand',
			'incense_burner', 'bamboo_pavilion', 'training_dummy', 'demon_altar',
			'celestial_altar', 'portal_gate', 'demon_brazier', 'lantern_wood',
			'sm_prop_lo_ren', 'sm_prop_gia_kiem', 'sm_prop_bia_hoc_vien', 'sm_prop_lu_huong',
			'sm_bld_hoc_vien', 'sm_bld_ren_phuong', 'sm_bld_vo_duong', 'sm_bld_dien_thu_thach',
			'sm_flora_pine', 'sm_flora_peach', 'sm_flora_bamboo_tall', 'sm_flora_bamboo_low',
			'sm_flora_bush', 'sm_flora_flower_bush', 'sm_flora_grass',
			'sm_flora_rock_lg', 'sm_flora_rock_md', 'sm_flora_rock_sm',
			'sm_flora_fence_h', 'sm_flora_fence_v', 'sm_flora_lantern', 'sm_flora_water_jar',
			'lm_wf_mossy', 'lm_pond_koi', 'lm_rockery', 'lm_bridge_stone',
			'lm_tree_cliff_pine', 'lm_tree_willow', 'lm_pergola_flower', 'lm_statue_lion',
			'lm_gazebo', 'lm_stele_lore', 'lm_lantern_arch', 'lm_flower_garden',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		if (SAMPLE_ASSETS.npcStand?.sm_npc_thoren_s) {
			this.load.image('sm_npc_thoren_s', SAMPLE_ASSETS.npcStand.sm_npc_thoren_s)
		}
		for (const cfg of Object.values(SAMPLE_ASSETS.spritesheets)) {
			this.load.spritesheet(cfg.key, cfg.path, {
				frameWidth: cfg.frameWidth,
				frameHeight: cfg.frameHeight,
			})
		}
		preloadHeroSpritesheets(this)
		this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json')
		this.load.atlas('vfx_magic-circle-cast', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json')
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = 'none'

		this.dialogueLines = null
		this.dialogueIdx = 0
		this.dialogueOnClose = null
		this.colliders = []
		this.interactables = []

		// 1. Nền bản đồ 3840x2160 — đường đá nối rõ cả 5 phân khu tách rộng khắp Sơn Môn
		const cols = 120
		const rows = 68
		const mapData = Array.from({ length: rows }, (_, r) =>
			Array.from({ length: cols }, (_, c) => {
				// 1) Quảng Trường Chính Điện (c=12..28, r=12..24)
				if (c >= 12 && c <= 28 && r >= 12 && r <= 24) return 2
				// 2) Học Viện Cổ Ngữ (Tây-Nam: c=12..28, r=36..49)
				if (c >= 12 && c <= 28 && r >= 36 && r <= 49) return 2
				// 3) Rèn Phường & Chợ Sơn Môn (Giữa-Nam: c=49..67, r=36..49)
				if (c >= 49 && c <= 67 && r >= 36 && r <= 49) return 2
				// 4) Võ Đường Luyện Công (Đông-Bắc: c=52..69, r=13..25)
				if (c >= 52 && c <= 69 && r >= 13 && r <= 25) return 2
				// 5) Tháp Thử Thách & Vọng Lâu (Đông: c=86..106, r=22..40)
				if (c >= 86 && c <= 106 && r >= 22 && r <= 40) return 3
				// Đường đá/cát rộng nối thông cả 5 phân khu (tile 4 = sandy path)
				if (c >= 18 && c <= 21 && r >= 11 && r <= 44) return 4 // Chính Điện ↔ Học Viện
				if (r >= 41 && r <= 44 && c >= 18 && c <= 64) return 4 // Học Viện ↔ Rèn Phường
				if (r >= 17 && r <= 20 && c >= 18 && c <= 62) return 4 // Chính Điện ↔ Võ Đường
				if (c >= 58 && c <= 61 && r >= 17 && r <= 44) return 4 // Võ Đường ↔ Rèn Phường
				if (r >= 29 && r <= 32 && c >= 58 && c <= 98) return 4 // Đường sang Tháp Thử Thách
				return (r * 7 + c * 11) % 9 === 0 ? 1 : (r * 13 + c * 5) % 7 === 0 ? 7 : 0
			})
		)
		const map = this.make.tilemap({ data: mapData, tileWidth: 32, tileHeight: 32 })
		const tileset = map.addTilesetImage('son_mon_tiles', 'son_mon_tiles', 32, 32)
		map.createLayer(0, tileset, 0, 0).setDepth(0)

		// Cổng Sơn Môn HD + bóng đổ mềm
		addContactShadow(this, 640, 442, 220, 48, 2)
		this.add.image(640, 440, 'son_mon_gate').setOrigin(0.5, 1).setScale(1.05).setDepth(440)
		this.colliders.push({ x: 560, y: 424, hw: 34, hh: 14 }, { x: 720, y: 424, hw: 34, hh: 14 })

		// Cụm khóm trúc bao viền thoáng, không che biển tên công trình
		const bamboos = [
			{ key: 'bamboo_dense', x: 185, y: 465, scale: 1.0, flip: false, collide: true },
			{ key: 'bamboo_dense', x: 1125, y: 465, scale: 1.0, flip: true, collide: true },
			{ key: 'bamboo_cluster', x: 155, y: 780, scale: 1.08, flip: false, collide: true },
			{ key: 'bamboo_cluster', x: 1210, y: 790, scale: 1.08, flip: true, collide: true },
			{ key: 'bamboo_dense', x: 260, y: 990, scale: 0.96, flip: false, collide: true },
			{ key: 'bamboo_dense', x: 1030, y: 990, scale: 0.96, flip: true, collide: true },
		]
		for (const b of bamboos) {
			addContactShadow(this, b.x, b.y - 2, 118, 28, b.y - 2)
			this.add.image(b.x, b.y, b.key).setOrigin(0.5, 1).setScale(b.scale).setFlipX(b.flip).setDepth(b.y)
			if (b.collide) this.colliders.push({ x: b.x, y: b.y - 8, hw: 24, hh: 12 })
		}

		// 4 TÒA NHÀ MỚI phân bổ rộng ra đúng 5 phân khu khắp Sơn Môn (KHÔNG dồn 1 góc!)
		const placements = [
			// Phân khu 2 (Tây-Nam): Học Viện Đường
			{ key: 'sm_bld_hoc_vien', x: 640, y: 1340, scale: 1.05, hw: 122, hh: 44, shW: 296 },
			// Phân khu 3 (Giữa-Nam): Rèn Phường & Chợ Sơn Môn
			{ key: 'sm_bld_ren_phuong', x: 1840, y: 1340, scale: 1.05, hw: 120, hh: 42, shW: 288 },
			// Phân khu 4 (Đông-Bắc): Võ Đường Luyện Công
			{ key: 'sm_bld_vo_duong', x: 1920, y: 580, scale: 1.05, hw: 132, hh: 46, shW: 310 },
			// Phân khu 5 (Đông): Điện Thử Thách
			{ key: 'sm_bld_dien_thu_thach', x: 3060, y: 940, scale: 1.08, hw: 80, hh: 38, shW: 208 },
			// Đạo cụ nhấn đặt sát hiên từng tòa nhà
			{ key: 'sm_prop_gia_kiem', x: 2015, y: 1365, scale: 0.95, hw: 24, hh: 12, shW: 72 },
			{ key: 'sm_prop_lu_huong', x: 640, y: 548, scale: 1.0, hw: 22, hh: 10, shW: 68 },
			{ key: 'sm_flora_lantern', x: 440, y: 466, scale: 0.95, hw: 18, hh: 10, shW: 44 },
			{ key: 'sm_flora_lantern', x: 840, y: 466, scale: 0.95, hw: 18, hh: 10, shW: 44 },
			{ key: 'sm_flora_lantern', x: 2930, y: 960, scale: 0.92, hw: 16, hh: 10, shW: 40 },
			{ key: 'sm_flora_lantern', x: 3190, y: 960, scale: 0.92, hw: 16, hh: 10, shW: 40 },
			{ key: 'sm_flora_water_jar', x: 825, y: 1365, scale: 0.9, hw: 18, hh: 10, shW: 44 },
			{ key: 'sm_flora_water_jar', x: 1730, y: 615, scale: 0.9, hw: 18, hh: 10, shW: 44 },
		]
		for (const p of placements) {
			if (!this.textures.exists(p.key)) continue
			addContactShadow(this, p.x, p.y - 2, p.shW || 84, 24, p.y - 2)
			const spr = this.add.image(p.x, p.y, p.key).setOrigin(0.5, 1).setScale(p.scale).setDepth(p.y)
			this.colliders.push({ x: p.x, y: p.y - 12, hw: p.hw, hh: p.hh })
			if (p.key === 'sm_bld_hoc_vien') this.steleSprite = spr
			if (p.key === 'sm_bld_ren_phuong') this.shopSprite = spr
			if (p.key === 'sm_bld_vo_duong') this.dummySprite = spr
			if (p.key === 'sm_bld_dien_thu_thach') this.revengeAltarSprite = spr
		}
		this.librarySprite = this.steleSprite
		this.arenaDummySprite = this.dummySprite
		this.endlessAltarSprite = this.revengeAltarSprite
		// Lấp kín thảm thực vật dày thành cụm quanh sân, viền bản đồ & chân 4 tòa nhà (có bóng đổ + Y-sorting)
		const floraClusters = [
			// Rìa Bắc hai bên cổng Sơn Môn
			['sm_flora_pine', 110, 460, 1.08, true], ['sm_flora_peach', 210, 445, 0.95, true],
			['sm_flora_bamboo_tall', 165, 515, 0.92, true], ['sm_flora_bamboo_low', 260, 475, 0.85, false],
			['sm_flora_pine', 1185, 455, 1.08, true], ['sm_flora_peach', 1075, 442, 0.95, true],
			['sm_flora_bamboo_tall', 1125, 515, 0.92, true], ['sm_flora_bamboo_low', 1030, 478, 0.85, false],
			// Cụm Tây & giữa Học Viện - Rèn Phường
			['sm_flora_peach', 115, 650, 1.0, true], ['sm_flora_bush', 125, 705, 0.92, false],
			['sm_flora_flower_bush', 195, 725, 0.9, false], ['sm_flora_grass', 260, 705, 0.88, false],
			['sm_flora_rock_lg', 155, 765, 0.92, true], ['sm_flora_rock_md', 215, 780, 0.85, false],
			['sm_flora_rock_sm', 445, 645, 0.85, false], ['sm_flora_flower_bush', 475, 650, 0.78, false],
			// Cụm Đông quanh Võ Đường
			['sm_flora_pine', 1225, 650, 1.02, true], ['sm_flora_bamboo_tall', 1190, 735, 0.96, true],
			['sm_flora_bush', 1120, 720, 0.88, false], ['sm_flora_flower_bush', 910, 700, 0.82, false],
			['sm_flora_grass', 965, 720, 0.88, false], ['sm_flora_rock_md', 1055, 735, 0.85, false],
			// Hàng rào gỗ/đá bao sân & lối đi Nam
			['sm_flora_fence_h', 240, 995, 0.92, true], ['sm_flora_fence_h', 405, 995, 0.92, true],
			['sm_flora_fence_h', 875, 995, 0.92, true], ['sm_flora_fence_h', 1040, 995, 0.92, true],
			['sm_flora_fence_v', 95, 860, 0.92, true], ['sm_flora_fence_v', 1215, 860, 0.92, true],
			// Bụi hoa, cỏ cao & đá rêu rìa Nam (xóa hẳn mảng cỏ trống)
			['sm_flora_pine', 145, 1020, 1.04, true], ['sm_flora_peach', 295, 1035, 0.95, true],
			['sm_flora_bamboo_low', 465, 1025, 0.88, false], ['sm_flora_bush', 540, 1030, 0.85, false],
			['sm_flora_flower_bush', 745, 1025, 0.85, false], ['sm_flora_bamboo_low', 825, 1030, 0.88, false],
			['sm_flora_pine', 1135, 1025, 1.04, true], ['sm_flora_rock_lg', 960, 1025, 0.9, true],
			['sm_flora_grass', 595, 725, 0.72, false], ['sm_flora_grass', 715, 730, 0.72, false],
			['sm_flora_flower_bush', 815, 795, 0.78, false], ['sm_flora_rock_sm', 865, 815, 0.82, false],
			['sm_flora_bush', 475, 795, 0.78, false], ['sm_flora_grass', 490, 920, 0.75, false],
			['sm_flora_grass', 810, 925, 0.75, false], ['sm_flora_rock_md', 395, 930, 0.82, false],
		]
		for (const [k, x, y, sc, col] of floraClusters) {
			if (!this.textures.exists(k)) continue
			addContactShadow(this, x, y - 2, 74 * sc, 18 * sc, y - 3)
			this.add.image(x, y, k).setOrigin(0.5, 1).setScale(sc).setDepth(y)
			if (col) this.colliders.push({ x, y: y - 10, hw: 24 * sc, hh: 12 })
		}
		this.cranes = []

		// Hiệu ứng môi trường nhẹ từ pixelfx (vòng sáng cổng & hào quang Sư phụ)
		if (!this.anims.exists('sm_halo')) {
			this.anims.create({
				key: 'sm_halo',
				frames: this.anims.generateFrameNames('vfx_halo', { prefix: 'halo ', start: 0, end: 34 }),
				frameRate: 18,
				repeat: -1,
			})
		}
		if (!this.anims.exists('sm_gate_circle')) {
			this.anims.create({
				key: 'sm_gate_circle',
				frames: this.anims.generateFrameNames('vfx_magic-circle-cast', { prefix: 'magic-circle-cast ', start: 28, end: 72 }),
				frameRate: 18,
				repeat: -1,
			})
		}
		this.add
			.sprite(640, 426, 'vfx_magic-circle-cast')
			.setScale(0.95, 0.42)
			.setAlpha(0.36)
			.setTint(0xff8c5a)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.add
			.sprite(640, 488, 'vfx_halo')
			.setScale(1.1, 0.5)
			.setAlpha(0.35)
			.setTint(0xffd24a)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_halo')

		// Tạo animation nếu chưa có
		const kk = resolveHeroAvatar(this)
		this.avatarCfg = kk
		const sp = SAMPLE_ASSETS.spritesheets.su_phu
		if (!this.anims.exists(sp.anims.idle.key)) {
			this.anims.create({
				key: sp.anims.idle.key,
				frames: this.anims.generateFrameNumbers(sp.key, { start: sp.anims.idle.start, end: sp.anims.idle.end }),
				frameRate: sp.anims.idle.frameRate,
				repeat: sp.anims.idle.repeat,
			})
		}

		// NPC Sư phụ + Va chạm chân + Biểu tượng nhiệm vụ
		this.master = this.add.sprite(640, 495, sp.key, 0).setOrigin(0.5, 1).setScale(2).setDepth(495)
		this.master.play(sp.anims.idle.key)
		this.master.setInteractive({ useHandCursor: true })
		this.colliders.push({ x: 640, y: 488, hw: 24, hh: 12 })

		this.masterLabel = this.add
			.text(640, 504, 'Huyền Chân (Sư phụ)', {
				font: 'bold 14px "Noto Serif", serif',
				color: '#F6EFD9',
				backgroundColor: 'rgba(27,30,43,0.90)',
				padding: { x: 8, y: 3 },
			})
			.setOrigin(0.5, 0)
			.setDepth(2250)
			.setVisible(false)

		// M3 + Đợt 1: NPC Thợ rèn Sơn Môn đứng trước Rèn Phường (phân khu 3)
		const forgeKey = this.textures.exists('sm_npc_thoren_s') ? 'sm_npc_thoren_s' : sp.key
		const forgeNpc = forgeKey === 'sm_npc_thoren_s'
			? this.add.image(1840, 1410, forgeKey).setOrigin(0.5, 1).setScale(2).setDepth(1410)
			: this.add.sprite(1840, 1410, forgeKey, 0).setOrigin(0.5, 1).setScale(1.9).setDepth(1410)
		addContactShadow(this, 1840, 1412, 52, 15, 1408)
		forgeNpc.setFlipX(false).setInteractive({ useHandCursor: true })
		if (forgeKey === 'sm_npc_thoren_s') {
			this.tweens.add({ targets: forgeNpc, scaleY: 2.04, duration: 1450, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		}
		this.forgeNpc = forgeNpc
		this.forgeLabel = this.add
			.text(1840, 1292, 'Thợ rèn Sơn Môn', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#F6EFD9',
				backgroundColor: 'rgba(27,30,43,0.90)',
				padding: { x: 7, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(2250)
			.setVisible(false)
		forgeNpc.on('pointerover', () => this.forgeLabel.setVisible(true))
		forgeNpc.on('pointerout', () => {
			if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, 1840, 1410) > 140) this.forgeLabel.setVisible(false)
		})
		this.master.on('pointerover', () => this.masterLabel.setVisible(true))
		this.master.on('pointerout', () => {
			if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, 640, 495) > 140) this.masterLabel.setVisible(false)
		})
		this.addInteractable({
			id: 'blacksmith',
			x: 1840,
			y: 1410,
			radius: 105,
			prompt: '[E] hoặc Click: Thợ rèn — Trang bị & Cửa hàng',
			ringColor: 0xf97316,
			sprite: forgeNpc,
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})

		this.questIcon = this.add.sprite(640, 365, SAMPLE_ASSETS.spritesheets.quest_icons.key, 0).setScale(1.2).setDepth(900)
		this.tweens.add({
			targets: this.questIcon,
			y: 355,
			duration: 650,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		})

		// Các điểm tương tác / lối vào chế độ cũ
		this.addInteractable({
			id: 'master',
			x: 640,
			y: 495,
			radius: 120,
			prompt: '[E] hoặc Click: Nói chuyện với Sư phụ',
			ringColor: 0xffd24a,
			sprite: this.master,
			onTrigger: () => this.openMasterDialogue(),
		})
		this.addInteractable({
			id: 'gate',
			x: 640,
			y: 422,
			radius: 95,
			label: '⚔ Cổng Vượt Ải',
			prompt: '[E] hoặc Click: Vào Đấu Trường Vượt Ải',
			ringColor: 0xff7b54,
			onTrigger: () => this.exitPreview('menu'),
		})
		this.addInteractable({
			id: 'stele',
			x: 640,
			y: 1385,
			radius: 125,
			label: '🎧 Học Viện Cổ Ngữ',
			prompt: '[E] hoặc Click: Mở Học Viện Cổ Ngữ',
			ringColor: 0x64beff,
			sprite: this.steleSprite,
			onTrigger: () => this.exitPreview('daily'),
		})
		this.addInteractable({
			id: 'dummy',
			x: 1920,
			y: 635,
			radius: 125,
			label: '📜 Võ Đường Luyện Công',
			prompt: '[E] hoặc Click: Mở Thẻ Từ Vựng',
			ringColor: 0x6eee96,
			sprite: this.dummySprite,
			onTrigger: () => this.exitPreview('practice'),
		})
		this.addInteractable({
			id: 'library',
			x: 790,
			y: 1410,
			radius: 105,
			label: '📚 Sổ Từ Vựng',
			prompt: '[E] hoặc Click: Mở Tàng Kinh Các (Tra cứu / Thêm từ)',
			ringColor: 0xf59e0b,
			sprite: this.librarySprite,
			onTrigger: () => this.openDomModal((ui, done) => ui.h.onOpenLibrary ? ui.h.onOpenLibrary(done) : this.scene.get('BattleScene')?.game?.extras?.openLibrary(done)),
		})
		this.addInteractable({
			id: 'shop',
			x: 1715,
			y: 1410,
			radius: 105,
			label: '⚒ Rèn Phường & Cửa Hàng',
			prompt: '[E] hoặc Click: Nâng cấp trang bị & Mua đan dược',
			ringColor: 0xfde047,
			sprite: this.shopSprite,
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})
		this.addInteractable({
			id: 'revenge',
			x: 2985,
			y: 985,
			radius: 115,
			label: '🔥 Tế Đàn Phục Thù',
			prompt: '[E] hoặc Click: Vào Đấu Trường Phục Thù',
			ringColor: 0xff6b6b,
			sprite: this.revengeAltarSprite,
			onTrigger: () => {
				if (!storage.getWrongList().length) {
					return this.showToastBanner('Chưa có từ nào cần phục thù! Hãy đánh 1 trận hoặc sai 1 từ trước.')
				}
				const battle = this.scene.get('BattleScene')
				if (battle?.game) {
					this.exitPreview('lobby')
					battle.game.start('revenge')
				}
			},
		})
		this.addInteractable({
			id: 'endless',
			x: 3140,
			y: 985,
			radius: 115,
			label: '♾ Đài Vô Tận',
			prompt: '[E] hoặc Click: Vào chế độ Vô Tận',
			ringColor: 0xfde047,
			sprite: this.endlessAltarSprite,
			onTrigger: () => {
				const battle = this.scene.get('BattleScene')
				if (battle?.game) {
					this.exitPreview('lobby')
					battle.game.start('endless')
				}
			},
		})
		this.addInteractable({
			id: 'modes_dummy',
			x: 2070,
			y: 660,
			radius: 110,
			label: '🏯 Diễn Võ Trường',
			prompt: '[E] hoặc Click: Boss Mẫu / Thủ Thành / Ghép Cặp',
			ringColor: 0xf97316,
			sprite: this.arenaDummySprite,
			onTrigger: () => this.toggleMiniModeMenu(),
		})
		this.tangKinhCacGate = this.add.image(1260, 480, 'portal_gate').setOrigin(0.5, 1).setScale(0.9).setDepth(480)
		this.addInteractable({
			id: 'tang_kinh_cac',
			x: 1260,
			y: 485,
			radius: 105,
			label: '📚 Tàng Kinh Các',
			prompt: '[E] hoặc Click: Vào Tàng Kinh Các',
			ringColor: 0xf59e0b,
			sprite: this.tangKinhCacGate,
			onTrigger: () => {
				this.switchingMap = true
				this.scene.start('TangKinhCacScene', { from: 'SonMonPreviewScene' })
			},
		})

		// Cổng dịch chuyển sang khu vực Trúc Lâm (bên phải sân)
		this.trucLamGate = this.add.image(1172, 495, 'portal_gate').setOrigin(0.5, 1).setScale(0.82).setDepth(495)
		this.colliders.push({ x: 1172, y: 486, hw: 34, hh: 12 })
		this.addInteractable({
			id: 'truc_lam',
			x: 1172,
			y: 505,
			radius: 110,
			label: '🎋 Cổng Trúc Lâm',
			prompt: '[E] hoặc Click: Dịch chuyển sang Trúc Lâm',
			ringColor: 0x5ec8ff,
			sprite: this.trucLamGate,
			onTrigger: () => this.goToTrucLam(),
		})

		// Nhân vật đang chọn (Idle / Walk) + Camera bám theo nhân vật trong 3840x2160
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		const sx = this.spawnPos?.x ?? 540
		const sy = this.spawnPos?.y ?? 620
		this.player = this.add.sprite(sx, sy, this.avatarCfg.key, 0).setOrigin(0.5, 1).setScale(2).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		this.player.play(this.avatarCfg.anims.idle.key)
		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).startFollow(this.player, true, 0.1, 0.1)
		this.playerLabel = this.add
			.text(sx, sy + 8, activeHero.name, {
				font: 'bold 14px "Noto Serif", serif',
				color: '#9ee7ff',
				backgroundColor: '#101721cc',
				padding: { x: 8, y: 2 },
			})
			.setOrigin(0.5, 0)
			.setDepth(900)

		// Điều khiển WASD / Mũi tên + phím E tương tác
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		// HUD gọn + Thẻ nhiệm vụ thu gọn + Banner cốt truyện (Mục 2)
		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'son_mon',
			zoneName: '⛩ Sơn Môn',
		})
		this.hudText = null
		this.masterShadow = addContactShadow(this, 640, 496, 56, 16, 493)
		this.playerShadow = addContactShadow(this, sx, sy + 2, 48, 15, sy - 1)

		// Thanh thông báo ngắn gọn khi thiếu từ Phục Thù
		this.noticeToast = this.add
			.text(GAME_W / 2, 164, '', {
				font: 'bold 14px "Noto Serif", serif',
				color: '#fef08a',
				backgroundColor: '#0f172ae8',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5)
			.setScrollFactor(0)
			.setDepth(9350)
			.setVisible(false)

		// Menu chọn nhanh tại Diễn Võ Trường (Boss Mẫu / Thủ Thành / Ghép Cặp)
		this.miniMenuObjs = []
		this.buildMiniModeMenu()

		// Gợi ý tương tác nổi khi lại gần NPC / Cổng / Công trình
		this.promptText = this.add
			.text(GAME_W / 2, 686, '', {
				font: 'bold 15px "Noto Serif", serif',
				color: '#fff6d6',
				backgroundColor: '#1a2736ee',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5, 1)
			.setScrollFactor(0)
			.setDepth(9205)
			.setVisible(false)
			.setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => {
			if (!this.dialogueLines && this.activeInteractable) this.activeInteractable.onTrigger()
		})

		// Góc trên phải: Trang Chủ + Sổ Quái (hàng trên gọn gàng y=12, cách minimap y=58 một khoảng rõ)
		const homeBtn = this.add
			.text(GAME_W - 20, 12, '🏠 Trang Chủ', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#ffe3a0',
				backgroundColor: '#1B1E2B',
				padding: { x: 10, y: 6 },
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(9200)
			.setInteractive({ useHandCursor: true })
		homeBtn.on('pointerdown', () => this.goMainMenu())

		const bestBtn = this.add
			.text(GAME_W - 134, 12, '👹 Sổ Quái', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#fecaca',
				backgroundColor: '#1B1E2B',
				padding: { x: 10, y: 6 },
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(9200)
			.setInteractive({ useHandCursor: true })
		bestBtn.on('pointerdown', () => {
			this.openDomModal((ui) => ui.showBestiary100?.())
		})

		// Phân khu 5: Thác nước đổ + hồ cá koi + hòn non bộ + vọng lâu + tượng đá ở các khu tách rộng trên bản đồ 3840x2160
		addLivingWaterfall(this, { x: 3180, y: 780, texKey: 'lm_wf_mossy', scale: 1.55, foamColor: 0xe0f2fe })
		if (this.textures.exists('lm_pond_koi')) this.add.image(3180, 915, 'lm_pond_koi').setOrigin(0.5, 0.5).setScale(1.15).setDepth(12)
		if (this.textures.exists('lm_bridge_stone')) this.add.image(2860, 960, 'lm_bridge_stone').setOrigin(0.5, 1).setScale(1.1).setDepth(15)
		const scenicSpreads = [
			// Phân khu 2: Học Viện Cổ Ngữ (Tây-Nam)
			['lm_pergola_flower', 640, 1260, 1.05], ['lm_tree_willow', 420, 1460, 1.05],
			['lm_rockery', 820, 1480, 1.0], ['lm_flower_garden', 600, 1520, 1.05],
			// Phân khu 3: Rèn Phường & Chợ Sơn Môn (Giữa-Nam)
			['lm_tree_cliff_pine', 1620, 1240, 1.12], ['lm_lantern_arch', 1840, 1280, 1.05],
			['lm_statue_lion', 1730, 1490, 0.96], ['lm_statue_lion', 1960, 1490, 0.96],
			// Phân khu 4: Võ Đường Luyện Công (Đông-Bắc)
			['lm_tree_cliff_pine', 1820, 480, 1.1], ['lm_pergola_flower', 2080, 520, 1.05],
			['lm_flower_garden', 1960, 740, 1.0], ['lm_lantern_arch', 1680, 660, 1.0],
			// Phân khu 5: Tháp Thử Thách & Vọng Lâu (Đông)
			['lm_gazebo', 3060, 1180, 1.15], ['lm_tree_willow', 3320, 1020, 1.08],
			['lm_rockery', 2940, 1220, 1.05], ['lm_flower_garden', 3180, 1290, 1.1],
		]
		for (const [k, x, y, sc] of scenicSpreads) {
			if (!this.textures.exists(k)) continue
			addContactShadow(this, x, y - 2, 110 * sc, 24 * sc, y - 3)
			this.add.image(x, y, k).setOrigin(0.5, 1).setScale(sc).setDepth(y)
		}
		attachSubzoneSystem(this, 'son_mon')
		attachMapPerformanceAndSprint(this, { baseSpeed: 230, sprintMult: 1.75 })
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W,
			worldH: WORLD_H,
			currentKey: 'SonMonPreviewScene',
			features: [
				{ x: 448, y: 416, w: 384, h: 320, color: 0x94a3b8, alpha: 0.45 },
				{ x: 400, y: 1220, w: 480, h: 320, color: 0x38bdf8, alpha: 0.35 },
				{ x: 1620, y: 1220, w: 480, h: 320, color: 0xf97316, alpha: 0.35 },
				{ x: 1700, y: 480, w: 460, h: 300, color: 0x22c55e, alpha: 0.35 },
				{ x: 2920, y: 740, w: 420, h: 520, color: 0xfbbf24, alpha: 0.45 },
			],
			portals: [
				{ x: 1260, y: 485, color: 0xf59e0b },
				{ x: 1172, y: 505, color: 0x34d399 },
			],
		})

		this.buildDialogueBox()
		this.refreshQuestHud()

		// Tự động hiện Intro 5 cảnh (Mục 3.5, có tương tác câu hỏi sword & nút Bỏ qua) ở lần đầu vào Sơn Môn
		if (!quests.isIntroSeen()) {
			playIntroCutscene(() => {
				quests.markIntroSeen()
				this.refreshQuestHud()
			})
		}

		this.switchingMap = false
		this.events.once('shutdown', () => {
			if (uiEl && !this.switchingMap) uiEl.style.display = ''
		})
	}

	addInteractable(cfg) {
		const ring = this.add.ellipse(cfg.x, cfg.y + 4, 72, 24, cfg.ringColor, 0.24).setDepth(10)
		ring.setStrokeStyle(2, cfg.ringColor, 0.8)
		this.tweens.add({
			targets: ring,
			scaleX: 1.12,
			scaleY: 1.12,
			alpha: 0.45,
			duration: 950,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		})
		if (cfg.label) {
			const tag = this.add
				.text(cfg.x, cfg.id === 'gate' ? 154 : cfg.y - 124, cfg.label, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 8, y: 3 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
				.setVisible(false)
				.setInteractive({ useHandCursor: true })
			tag.on('pointerdown', () => {
				if (!this.dialogueLines) cfg.onTrigger()
			})
			cfg.labelObj = tag
			if (cfg.sprite) {
				cfg.sprite.on('pointerover', () => tag.setVisible(true))
				cfg.sprite.on('pointerout', () => {
					if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, cfg.x, cfg.y) > 160) tag.setVisible(false)
				})
			}
		}
		if (cfg.sprite) {
			cfg.sprite.setInteractive({ useHandCursor: true })
			cfg.sprite.on('pointerdown', () => {
				if (!this.dialogueLines) cfg.onTrigger()
			})
		}
		this.interactables.push(cfg)
	}

	buildDialogueBox() {
		this.dlgGroup = this.add.container(0, 0).setScrollFactor(0).setDepth(1100).setVisible(false)
		const bg = this.add.rectangle(GAME_W / 2, 608, 920, 148, 0x0e1722, 0.94).setStrokeStyle(2, 0xcfa346)
		bg.setInteractive({ useHandCursor: true })
		bg.on('pointerdown', () => this.advanceDialogue())
		this.dlgSpeaker = this.add.text(204, 548, '', {
			font: 'bold 18px "Noto Serif", serif',
			color: '#ffd24a',
		})
		this.dlgSkip = this.add
			.text(1080, 546, 'Bỏ qua ⏭', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#ffd7b8',
				backgroundColor: '#283647',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(1, 0)
			.setInteractive({ useHandCursor: true })
		this.dlgSkip.on('pointerdown', () => this.closeDialogue())

		this.dlgBody = this.add.text(204, 578, '', {
			font: '600 16px "Noto Serif", serif',
			color: '#f3e6c4',
			wordWrap: { width: 870 },
			lineSpacing: 6,
		})
		this.dlgHint = this.add
			.text(1080, 662, 'Nhấn [E] / Click để tiếp tục ▸', {
				font: 'bold 14px "Noto Serif", serif',
				color: '#9ee7ff',
			})
			.setOrigin(1, 1)
		this.dlgGroup.add([bg, this.dlgSpeaker, this.dlgSkip, this.dlgBody, this.dlgHint])
	}

	openDialogue(lines, { skippable = false, onClose = null } = {}) {
		this.dialogueLines = lines
		this.dialogueIdx = 0
		this.dialogueOnClose = onClose
		this.dlgSkip.setVisible(skippable)
		this.showDialogueLine()
	}

	closeDialogue() {
		if (!this.dialogueLines) return
		const cb = this.dialogueOnClose
		this.dialogueLines = null
		this.dialogueOnClose = null
		this.dlgGroup.setVisible(false)
		if (cb) cb()
		this.refreshQuestHud()
	}

	openMasterDialogue() {
		const res = quests.claimReady()
		if (res.claimed.length) {
			const names = res.claimed.map((q) => q.title).join(', ')
			const lines = [
				{
					speaker: 'Sư phụ Sơn Môn',
					text: `Tuyệt lắm! Đệ tử đã hoàn thành: ${names}. Nhận thưởng +${res.totalXp} Kinh nghiệm và +${res.totalCoins} Linh thạch!`,
				},
			]
			if (res.unlocked.length) {
				const next = res.unlocked[0]
				quests.acceptAvailable()
				lines.push({
					speaker: 'Sư phụ Sơn Môn',
					text: `Nhiệm vụ mới (${next.type}): “${next.title}” — ${next.desc}`,
				})
			}
			return this.openDialogue(lines)
		}

		const accepted = quests.acceptAvailable()
		if (accepted.length) {
			const listText = accepted.map((q) => `• [${q.type}] ${q.title}: ${q.desc}`).join('\n')
			return this.openDialogue([
				{
					speaker: 'Sư phụ Sơn Môn',
					text: 'Chào mừng đệ tử! Đây là các nhiệm vụ tu luyện Cổ Ngữ đầu tiên dành cho con:',
				},
				{
					speaker: 'Sư phụ Sơn Môn',
					text: listText,
				},
			])
		}

		const active = quests.getAll().filter((q) => q.status === 'active')
		if (active.length) {
			const listText = active.map((q) => `• [${q.type}] ${q.title}: ${q.desc}`).join('\n')
			return this.openDialogue([
				{
					speaker: 'Sư phụ Sơn Môn',
					text: `Đệ tử đang thực hiện:\n${listText}`,
				},
			])
		}

		return this.openDialogue([
			{
				speaker: 'Sư phụ Sơn Môn',
				text: 'Con đã hoàn thành toàn bộ thử thách hiện tại tại Sơn Môn! Hãy tiếp tục rèn luyện Cổ Ngữ mỗi ngày để chuẩn bị bước vào Trúc Lâm.',
			},
		])
	}

	showDialogueLine() {
		const line = this.dialogueLines[this.dialogueIdx]
		this.dlgSpeaker.setText(line.speaker)
		this.dlgBody.setText(line.text)
		const isLast = this.dialogueIdx >= this.dialogueLines.length - 1
		this.dlgHint.setText(isLast ? '[E] / Click để đóng ✓' : '[E] / Click để tiếp tục ▸')
		this.dlgGroup.setVisible(true)
		this.promptText.setVisible(false)
	}

	advanceDialogue() {
		if (!this.dialogueLines) return
		this.dialogueIdx++
		if (this.dialogueIdx < this.dialogueLines.length) {
			this.showDialogueLine()
			return
		}
		this.closeDialogue()
	}

	refreshQuestHud() {
		const iconState = quests.getNpcIconState()
		if (this.questIcon) {
			if (iconState === 'done') {
				this.questIcon.setVisible(false)
			} else {
				this.questIcon.setVisible(true)
				this.questIcon.setFrame(iconState === 'ready' ? 1 : iconState === 'available' ? 0 : 2)
			}
		}

		const list = quests.getAll().filter((q) => q.status !== 'locked' && q.status !== 'claimed')
		const lines = list.map((q) => {
			const mark = q.status === 'ready' ? '? [Trả Sư phụ]' : q.status === 'available' ? '! [Nhận]' : '★'
			return `${mark} [${q.type}] ${q.title}: ${q.desc}`
		})
		if (this.zoneHud) this.zoneHud.refresh()
		else if (this.hudText) {
			const summary = lines.length ? lines.join('\n') : '✓ Đã hoàn thành toàn bộ nhiệm vụ Sơn Môn!'
			this.hudText.setText(`Sơn Môn · Cấp ${progress.level()} · 💎 ${progress.coins}\n${summary}`)
		}
	}

	showToastBanner(msg) {
		if (!this.noticeToast) return
		this.noticeToast.setText(msg).setVisible(true)
		if (this.toastEvt) this.toastEvt.remove()
		this.toastEvt = this.time.delayedCall(2600, () => this.noticeToast?.setVisible(false))
	}

	openDomModal(opener) {
		const battle = this.scene.get('BattleScene')
		const ui = battle?.game?.ui
		const uiEl = document.getElementById('ui')
		if (!ui || !uiEl) return
		uiEl.style.display = ''
		;['mainmenu', 'settings', 'lobby', 'menu', 'practice', 'daily', 'hud', 'quiz', 'result'].forEach((id) => {
			document.getElementById(id)?.classList.add('hidden')
		})
		opener(ui, () => {
			uiEl.style.display = 'none'
			this.refreshQuestHud()
		})
	}

	buildMiniModeMenu() {
		const bg = this.add.rectangle(640, 360, 420, 224, 0x0b1220, 0.96).setStrokeStyle(2, 0xe6be5c).setScrollFactor(0).setDepth(9450).setVisible(false)
		const title = this.add.text(640, 276, '🏯 DIỄN VÕ TRƯỜNG', { fontFamily: '"Noto Serif", Georgia, serif', fontSize: '19px', fontStyle: 'bold', color: '#fde68a' }).setOrigin(0.5).setScrollFactor(0).setDepth(9452).setVisible(false)
		const mk = (y, label, fn) => {
			const b = this.add.text(640, y, label, { fontSize: '15px', fontStyle: 'bold', color: '#fff8dc', backgroundColor: '#1e293b', padding: { x: 24, y: 8 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9452).setInteractive({ useHandCursor: true }).setVisible(false)
			b.on('pointerdown', () => {
				this.setMiniModeVisible(false)
				fn()
			})
			return b
		}
		const b1 = mk(322, '👹 Đấu Boss Mẫu (Khiên 50%)', () => {
			const battle = this.scene.get('BattleScene')
			if (battle?.game) {
				this.exitPreview('lobby')
				battle.game.start('boss_trial')
			}
		})
		const b2 = mk(368, '🏯 Thủ Thành (Gõ từ)', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openDefense(done)))
		const b3 = mk(414, '🀄 Ghép Cặp (Lật thẻ)', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openPairs(done)))
		const close = this.add.text(830, 260, '✕', { fontSize: '16px', fontStyle: 'bold', color: '#fecaca', backgroundColor: '#7f1d1d', padding: { x: 8, y: 3 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9453).setInteractive({ useHandCursor: true }).setVisible(false)
		close.on('pointerdown', () => this.setMiniModeVisible(false))
		this.miniMenuObjs = [bg, title, b1, b2, b3, close]
		this.miniMenuOpen = false
	}

	setMiniModeVisible(vis) {
		this.miniMenuOpen = Boolean(vis)
		;(this.miniMenuObjs || []).forEach((o) => o && o.active && o.setVisible(this.miniMenuOpen))
	}

	toggleMiniModeMenu() {
		this.setMiniModeVisible(!this.miniMenuOpen)
	}

	goMainMenu() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.switchingMap = false
		this.scene.stop('SonMonPreviewScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showMainMenu?.()
	}

	overlapsCollider(x, y) {
		if (x < BOUNDS.minX || x > BOUNDS.maxX || y < BOUNDS.minY || y > BOUNDS.maxY) return true
		for (const c of this.colliders) {
			if (Math.abs(x - c.x) < PLAYER_HALF_W + c.hw && Math.abs(y - c.y) < PLAYER_HALF_H + c.hh) {
				return true
			}
		}
		return false
	}

	moveWithCollision(dx, dy) {
		if (dx !== 0 && !this.overlapsCollider(this.player.x + dx, this.player.y)) {
			this.player.x += dx
		}
		if (dy !== 0 && !this.overlapsCollider(this.player.x, this.player.y + dy)) {
			this.player.y += dy
		}
	}

	goToTrucLam() {
		this.switchingMap = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('TrucLamScene')
	}

	exitPreview(targetScreen = 'lobby') {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('SonMonPreviewScene')
		this.scene.wake('BattleScene')
		if (battle && battle.game && battle.game.ui) {
			if (targetScreen === 'menu') battle.game.ui.showMenu()
			else if (targetScreen === 'daily') battle.game.ui.showDaily()
			else if (targetScreen === 'practice') battle.game.ui.showPractice()
			else if (battle.game.backToLobby) battle.game.backToLobby()
			else battle.game.ui.showLobby()
		}
	}

	update(time, delta) {
		const dt = delta / 1000
		if (this.cranes) {
			for (const c of this.cranes) {
				c.spr.x += c.vx * dt
				c.spr.y = c.baseY + Math.sin(time * 0.0018 + c.phase) * 7
				if (c.vx > 0 && c.spr.x > GAME_W + 60) {
					c.vx = -Math.abs(c.vx)
					c.spr.setFlipX(true)
				} else if (c.vx < 0 && c.spr.x < -60) {
					c.vx = Math.abs(c.vx)
					c.spr.setFlipX(false)
				}
			}
		}

		const ePressed = Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)
		if (this.dialogueLines) {
			const idleKey = this.avatarCfg.anims.idle.key
			if (this.player.anims.currentAnim?.key !== idleKey) this.player.play(idleKey)
			if (ePressed) this.advanceDialogue()
			return
		}
		let vx = 0
		let vy = 0
		if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1
		if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1
		if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1
		if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1

		const moving = vx !== 0 || vy !== 0
		const animKey = moving
			? this.avatarCfg.anims.walk.key
			: this.avatarCfg.anims.idle.key

		if (this.player.anims.currentAnim?.key !== animKey) {
			this.player.play(animKey)
		}

		if (moving) {
			const len = Math.hypot(vx, vy)
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 220
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt)
			if (vx !== 0) this.player.setFlipX(vx < 0)
		}

		this.player.setDepth(this.player.y)
		if (this.playerShadow) this.playerShadow.setPosition(this.player.x, this.player.y + 2).setDepth(this.player.y - 1)
		this.playerLabel.setPosition(this.player.x, this.player.y + 8)
		// M3: Chỉ hiện tên NPC khi đứng gần (<= 140px) hoặc rê chuột
		if (this.masterLabel) {
			const dM = Phaser.Math.Distance.Between(this.player.x, this.player.y, 640, 495)
			this.masterLabel.setVisible(dM <= 140)
		}
		if (this.forgeLabel) {
			const dF = Phaser.Math.Distance.Between(this.player.x, this.player.y, 1840, 1410)
			this.forgeLabel.setVisible(dF <= 140)
		}

		// Tìm điểm tương tác gần nhất
		let nearest = null
		let bestDist = Infinity
		for (const item of this.interactables) {
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y)
			if (item.labelObj) item.labelObj.setVisible(d <= 165)
			if (d <= item.radius && d < bestDist) {
				bestDist = d
				nearest = item
			}
		}
		this.activeInteractable = nearest
		if (nearest) {
			this.promptText.setText(nearest.prompt).setVisible(true)
			if (ePressed) nearest.onTrigger()
		} else {
			this.promptText.setVisible(false)
		}
	}
}
