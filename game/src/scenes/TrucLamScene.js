import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	addLivingWaterfall,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
} from './MapNavigation'
import { HEROES } from '../characters'
import { GAME_W, GAME_H } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import progress from '../progress'
import quests from '../quests'
import { storyProgress, playZoneIntroCutscene } from '../ui/cutscenes'

const WORLD_W = 3840
const WORLD_H = 2160
const TILE_TOP_Y = 336
const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const BOUNDS = { minX: 48, maxX: WORLD_W - 48, minY: 368, maxY: WORLD_H - 28 }

// Bản đồ lưới 32x32 (120 cột x 57 hàng = 3840x1824, phủ y = 336..2160 — >3x3 màn hình)
// Tile IDs: 0 cỏ lá trúc, 1 cỏ hoa, 2 đất, 3 đá lát rêu, 4 nước, 5 bờ cỏ-nước, 6 mép cỏ trên cùng
function buildTrucLamGrid() {
	const cols = 120
	const rows = 57
	const grid = []
	for (let r = 0; r < rows; r++) {
		const row = []
		for (let c = 0; c < cols; c++) {
			const streamCenter = 60 + Math.round(Math.sin(r * 0.14) * 3)
			const isBank = c === streamCenter - 2 || c === streamCenter + 2
			const isWater = c >= streamCenter - 1 && c <= streamCenter + 1
			if (r === 0) {
				row.push(isWater ? 4 : isBank ? 5 : 6)
			} else if (isWater) {
				row.push(4)
			} else if (isBank) {
				row.push(5)
			} else {
				const mainLower = (r === 23 || r === 24) && c >= 3 && c <= 115
				const upperBranch = (r === 9 || r === 10) && c >= 18 && c <= 86
				const southBranch = (r === 42 || r === 43) && c >= 16 && c <= 96
				const vertLeft = (c === 18 || c === 19) && r >= 10 && r <= 42
				const vertRight = (c === 85 || c === 86) && r >= 10 && r <= 42
				const pavilionPlaza = c >= 72 && c <= 82 && r >= 16 && r <= 22
				const villageStonePath =
					(c >= 20 && c <= 22 && r >= 34 && r <= 35) ||
					(c >= 30 && c <= 31 && r >= 25 && r <= 29) ||
					(c >= 29 && c <= 33 && r >= 33 && r <= 37)
				const villageYard = c >= 21 && c <= 41 && r >= 28 && r <= 40

				if (mainLower || upperBranch || southBranch || vertLeft || vertRight || pavilionPlaza || villageStonePath) {
					row.push(3)
				} else if (villageYard) {
					row.push(2)
				} else {
					const nearPath =
						((r === 22 || r === 25) && c >= 3 && c <= 115) ||
						((r === 8 || r === 11) && c >= 18 && c <= 86) ||
						((r === 41 || r === 44) && c >= 16 && c <= 96)
					if (nearPath) row.push(2)
					else row.push((r * 11 + c * 17) % 13 === 0 ? 1 : 0)
				}
			}
		}
		grid.push(row)
	}
	return grid
}

export default class TrucLamScene extends Phaser.Scene {
	constructor() {
		super('TrucLamScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[TrucLam] lỗi tải asset: ${file.url}`))
		this.load.image('truc_lam_bg', SAMPLE_ASSETS.backgrounds.truc_lam_bg)
		const ts = SAMPLE_ASSETS.tilesets.truc_lam_tiles
		this.load.image(ts.key, ts.path)
		for (const key of [
			'bamboo_dense',
			'bamboo_cluster',
			'bamboo_pavilion',
			'lang_truc_nha_1',
			'lang_truc_nha_2',
			'lang_truc_gieng',
			'lang_truc_sap_cho',
			'lantern_wood',
			'incense_burner',
			'ancient_stele',
			'wooden_bridge',
			'spirit_herb',
			'koi_fish',
			'portal_gate',
			'tl_prop_xuong_giay',
			'tl_prop_choi_cau',
			'tl_prop_rao_tre',
			'tl_prop_bien_den',
			'tl_prop_chum_vai',
			'tl_prop_xe_day',
			'tl_prop_ruong_rau',
			'tl_prop_ruong_dong',
			'tl_prop_ruong_mo',
			'tl_prop_bia_vo',
			'tl_prop_lau_say',
			'tl_prop_dieu',
			'tl_critter_ga',
			'tl_critter_buom',
			'tl_str_gate_village',
			'tl_str_gate_monster',
			'tl_str_gate_boss',
			'tl_str_fence_h',
			'tl_str_fence_v',
			'tl_str_fence_corner',
			'tl_str_bridge_v2',
			'tl_flora_bamboo_tall',
			'tl_flora_bamboo_med',
			'tl_flora_shoots',
			'tl_flora_banyan',
			'tl_flora_stump',
			'tl_flora_fern',
			'tl_flora_shrub',
			'tl_flora_flowers',
			'tl_flora_mushrooms',
			'tl_flora_reeds',
			'tl_flora_grass',
			'tl_flora_rock_lg',
			'tl_flora_rock_md',
			'tl_flora_pebbles',
			'lm_wf_mossy', 'lm_pond_koi', 'lm_bridge_stone',
			'lm_tree_willow', 'lm_tree_cliff_pine', 'lm_gazebo', 'lm_stele_lore', 'lm_flower_garden',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		for (const npcKey of [
			'tl_npc_thogiay_s',
			'tl_npc_ongcauca_s',
			'tl_npc_bena_s',
			'tl_npc_beti_s',
			'tl_npc_linhgac_s',
			'tl_npc_lukhach_s',
		]) {
			if (SAMPLE_ASSETS.npcStand?.[npcKey]) this.load.image(npcKey, SAMPLE_ASSETS.npcStand[npcKey])
		}
		for (const npcKey of ['thon_truong', 'tieu_thuong', 'su_phu']) {
			const cfg = SAMPLE_ASSETS.spritesheets[npcKey]
			this.load.spritesheet(cfg.key, cfg.path, { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight })
		}
		preloadHeroSpritesheets(this)
		this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json')
		this.load.atlas('vfx_magic-circle-cast', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json')
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		this.cameras.main.fadeIn(320, 0, 0, 0)
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = 'none'

		this.colliders = []
		this.interactables = []
		this.villageNpcs = []
		this.cullables = []
		this.herbsCollected = 0
		this.totalHerbs = 9

		// 1. Nền rừng trúc parallax 2 chiều (1280*1.38=1766px x 720*1.38=994px -> cuộn 3200x1200 không lộ viền)
		this.add
			.image(0, 0, 'truc_lam_bg')
			.setOrigin(0, 0)
			.setScale(1.38)
			.setScrollFactor(0.2, 0.15)
			.setDepth(0)

		// 2. Lớp mặt đất Tilemap 32x32 (100x27 = 3200x864, từ y=336..1200)
		const ts = SAMPLE_ASSETS.tilesets.truc_lam_tiles
		const map = this.make.tilemap({ data: buildTrucLamGrid(), tileWidth: ts.tileWidth, tileHeight: ts.tileHeight })
		const tileset = map.addTilesetImage(ts.key, ts.key, ts.tileWidth, ts.tileHeight, 0, 0)
		map.createLayer(0, tileset, 0, TILE_TOP_Y).setDepth(2)

		// 3. Suối uốn tự nhiên (tính chính xác tâm suối theo hàm sóng của grid) + 3 cầu gỗ khớp khít mép hai bờ
		const streamCenterAt = (worldY) => {
			const r = (worldY - TILE_TOP_Y) / 32
			return (60 + Math.round(Math.sin(r * 0.14) * 3)) * 32 + 16
		}
		const bridgeYs = [668, 1118, 1726]
		// Collider bám theo từng đoạn suối giữa 3 cầu gỗ (chặn bờ tự nhiên, mở rộng tại cầu)
		for (let y = 390; y < 2110; y += 72) {
			if (bridgeYs.some((by) => Math.abs(y - (by - 24)) < 54)) continue
			this.colliders.push({ x: streamCenterAt(y), y, hw: 56, hh: 38 })
		}
		for (const by of bridgeYs) {
			const bx = streamCenterAt(by)
			const brKey = this.textures.exists('tl_str_bridge_v2') ? 'tl_str_bridge_v2' : 'wooden_bridge'
			addContactShadow(this, bx, by - 6, 196, 36, 12)
			this.add.image(bx, by, brKey).setOrigin(0.5, 1).setScale(brKey === 'tl_str_bridge_v2' ? 1.48 : 1.26).setDepth(14)
		}
		// Cá chép nhảy & gợn sóng trong suối Trúc Lâm
		this.spawnJumpingKoi(streamCenterAt(860) + 8, 860, 500)
		this.spawnJumpingKoi(streamCenterAt(1420) - 8, 1420, 1800)

		// 4. Hiệu ứng pixelfx (halo & magic-circle-cast)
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

		// 5. Đình nghỉ chân giữa rừng (x=2300, y=680) + bóng đổ mềm
		addContactShadow(this, 2300, 678, 224, 48, 678)
		const pav = this.add.image(2300, 680, 'bamboo_pavilion').setOrigin(0.5, 1).setScale(1.05).setDepth(680)
		this.colliders.push({ x: 2300, y: 650, hw: 86, hh: 36 })
		this.add
			.sprite(2300, 684, 'vfx_halo')
			.setScale(1.3, 0.55)
			.setAlpha(0.32)
			.setTint(0x9ee7ff)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_halo')
		this.addInteractable({
			id: 'rest_pavilion',
			x: 2300,
			y: 695,
			radius: 135,
			label: '🏯 Đình Nghỉ Chân',
			prompt: '[E] hoặc Click: Tĩnh tọa hồi phục tinh thần tại Đình',
			ringColor: 0x9ee7ff,
			sprite: pav,
			onTrigger: () => this.showNotice('🌿 Gió trúc thổi mát rượi — tinh thần Kiếm Khách trở nên minh mẫn!'),
		})

		// 6. Bụi trúc rậm rải theo các nhánh + bóng đổ + Y-sorting
		const bamboos = [
			// Khu khởi đầu & đường dưới
			{ x: 220, y: 650, scale: 0.95, flip: false },
			{ x: 430, y: 660, scale: 0.9, flip: true },
			{ x: 460, y: 1020, scale: 0.98, flip: false },
			{ x: 960, y: 1010, scale: 0.96, flip: true },
			{ x: 1360, y: 1020, scale: 0.95, flip: false },
			// Nhánh trên (Rừng trúc sâu)
			{ x: 820, y: 420, scale: 0.96, flip: false },
			{ x: 1120, y: 415, scale: 1.0, flip: true },
			{ x: 1440, y: 425, scale: 0.95, flip: false },
			{ x: 1040, y: 675, scale: 0.94, flip: true },
			{ x: 1420, y: 685, scale: 0.96, flip: false },
			// Bên phải suối & quanh Đình
			{ x: 1960, y: 435, scale: 0.95, flip: true },
			{ x: 2020, y: 1020, scale: 0.96, flip: false },
			{ x: 2560, y: 480, scale: 0.98, flip: false },
			{ x: 2620, y: 1025, scale: 0.95, flip: true },
			{ x: 2860, y: 640, scale: 0.94, flip: false },
		]
		for (const b of bamboos) {
			const sh = addContactShadow(this, b.x, b.y - 2, 118, 28, b.y - 2)
			const spr = this.add.image(b.x, b.y, 'bamboo_dense').setOrigin(0.5, 1).setScale(b.scale).setFlipX(b.flip).setDepth(b.y)
			this.cullables.push(sh, spr)
			this.colliders.push({ x: b.x, y: b.y - 10, hw: 34, hh: 14 })
		}

		// 6b. Góc Làng Trúc (4 nhà, cụm đạo cụ, 8 NPC, bướm, 3 rương, ngách ẩn, 3 ấn trúc, diều Bé Na)
		this.butterflies = []
		this.buildLangTrucCorner()
		this.buildChestsAndSecrets()
		// Intro vùng lần đầu (M5b / Chương 16)
		playZoneIntroCutscene('truc_lam')

		// 7. Lá trúc rơi nhẹ theo gió (gắn camera)
		if (!this.textures.exists('tl_bamboo_leaf')) {
			const g = this.make.graphics({ add: false })
			g.fillStyle(0xffffff, 1)
			g.fillEllipse(8, 3, 14, 5)
			g.generateTexture('tl_bamboo_leaf', 16, 6)
			g.destroy()
		}
		this.add
			.particles('tl_bamboo_leaf')
			.setDepth(950)
			.createEmitter({
				x: { min: 0, max: GAME_W + 180 },
				y: -16,
				speedX: { min: -55, max: -20 },
				speedY: { min: 28, max: 62 },
				rotate: { start: 0, end: 240 },
				lifespan: 9500,
				frequency: 360,
				maxParticles: 34,
				scale: { min: 0.65, max: 1.05 },
				alpha: { start: 0.72, end: 0.15 },
				tint: [0x6ca058, 0x86b86e, 0xa8ad68],
			})
			.setScrollFactor(0)

		// 8. Cổng dịch chuyển hai chiều (Sơn Môn x=120 <-> Tàng Kinh Các x=3020)
		this.add.ellipse(120, 846, 108, 22, 0x09160a, 0.3).setDepth(11)
		const gateLeft = this.add.image(120, 848, 'portal_gate').setOrigin(0.5, 1).setScale(0.95).setDepth(848)
		this.colliders.push({ x: 120, y: 838, hw: 34, hh: 12 })
		this.add
			.sprite(120, 854, 'vfx_magic-circle-cast')
			.setScale(0.75, 0.35)
			.setAlpha(0.4)
			.setTint(0x5ec8ff)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.addInteractable({
			id: 'to_son_mon',
			x: 120,
			y: 848,
			radius: 115,
			label: '⛩ Cổng về Sơn Môn',
			prompt: '[E] hoặc Click: Dịch chuyển về Sơn Môn',
			ringColor: 0x5ec8ff,
			sprite: gateLeft,
			onTrigger: () => this.goToSonMon(),
		})

		this.add.ellipse(3020, 844, 108, 22, 0x09160a, 0.3).setDepth(11)
		const gateRight = this.add.image(3020, 846, 'portal_gate').setOrigin(0.5, 1).setScale(0.95).setDepth(846)
		this.colliders.push({ x: 3020, y: 836, hw: 34, hh: 12 })
		this.add
			.sprite(3020, 852, 'vfx_magic-circle-cast')
			.setScale(0.75, 0.35)
			.setAlpha(0.4)
			.setTint(0xffd24a)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.addInteractable({
			id: 'to_tang_kinh_cac',
			x: 3020,
			y: 846,
			radius: 115,
			label: '📚 Cổng Tàng Kinh Các',
			prompt: '[E] hoặc Click: Tiến vào Tàng Kinh Các',
			ringColor: 0xffd24a,
			sprite: gateRight,
			onTrigger: () => this.goToTangKinhCac(),
		})

		// 9. 9 bụi Linh Thảo (nhánh chính + nhánh trên rừng trúc sâu + quanh đình nghỉ chân)
		const herbSpots = [
			{ id: 'herb_1', x: 360, y: 830 },
			{ id: 'herb_2', x: 660, y: 720 },
			{ id: 'herb_3', x: 900, y: 505 }, // nhánh trên
			{ id: 'herb_4', x: 1250, y: 500 }, // nhánh trên
			{ id: 'herb_5', x: 1550, y: 515 }, // nhánh trên
			{ id: 'herb_6', x: 1200, y: 845 }, // nhánh dưới
			{ id: 'herb_7', x: 1920, y: 540 }, // sau cầu trên
			{ id: 'herb_8', x: 2450, y: 740 }, // cạnh đình nghỉ chân
			{ id: 'herb_9', x: 2740, y: 835 }, // gần cổng Tàng Kinh Các
		]
		for (const hb of herbSpots) {
			const spr = this.add.image(hb.x, hb.y, 'spirit_herb').setOrigin(0.5, 1).setDepth(hb.y)
			this.tweens.add({ targets: spr, y: hb.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			const item = {
				id: hb.id,
				x: hb.x,
				y: hb.y,
				radius: 78,
				prompt: '[E] hoặc Click: Thu thập Linh Thảo (+10 KN, +10 💎)',
				ringColor: 0x6eee96,
				sprite: spr,
				collected: false,
				onTrigger: () => {
					if (item.collected) return
					item.collected = true
					spr.destroy()
					if (item.ring) item.ring.destroy()
					this.herbsCollected++
					progress.reward(10, 10)
					this.refreshHud()
					this.showNotice(`🌿 Đã thu thập Linh Thảo (${this.herbsCollected}/${this.totalHerbs})! +10 KN · +10 💎`)
				},
			}
			this.addInteractable(item)
		}

		const kk = resolveHeroAvatar(this)
		this.avatarCfg = kk
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		const sx = this.spawnPos?.x ?? 260
		const sy = this.spawnPos?.y ?? 1080
		this.playerShadow = addContactShadow(this, sx, sy + 2, 48, 15, sy - 1)
		this.player = this.add.sprite(sx, sy, kk.key, 0).setOrigin(0.5, 1).setScale(2).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		this.player.play(kk.anims.idle.key)
		this.playerLabel = this.add
			.text(sx, sy + 8, activeHero.name, {
				font: 'bold 14px "Noto Serif", serif',
				color: '#9ee7ff',
				backgroundColor: '#101721cc',
				padding: { x: 8, y: 2 },
			})
			.setOrigin(0.5, 0)
			.setDepth(2250)

		// Mũi tên chỉ đường tới mục tiêu nhiệm vụ hiện tại (M5)
		this.questArrow = this.add
			.text(sx, sy - 134, '➤', {
				fontSize: '20px',
				fontStyle: 'bold',
				color: '#fef08a',
				stroke: '#1B1E2B',
				strokeThickness: 4,
			})
			.setOrigin(0.5)
			.setDepth(2300)
			.setVisible(false)

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H)
		this.cameras.main.startFollow(this.player, true, 0.1, 0.1)

		// 11. Điều khiển & HUD cố định màn hình (setScrollFactor(0))
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'truc_lam',
			zoneName: '🎋 Trúc Lâm',
			extraLine: `🌿 ${this.herbsCollected}/${this.totalHerbs}`,
		})
		this.hudText = null

		this.promptText = this.add
			.text(GAME_W / 2, 692, '', {
				font: 'bold 16px "Noto Serif", serif',
				color: '#fff6d6',
				backgroundColor: '#1a2736ee',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5, 1)
			.setScrollFactor(0)
			.setDepth(2400)
			.setVisible(false)
			.setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => {
			if (this.activeInteractable) this.activeInteractable.onTrigger()
		})

		this.noticeText = this.add
			.text(GAME_W / 2, 108, '', {
				font: 'bold 16px "Noto Serif", serif',
				color: '#a8ffbe',
				backgroundColor: '#0e1722e8',
				padding: { x: 16, y: 8 },
			})
			.setOrigin(0.5, 0)
			.setScrollFactor(0)
			.setDepth(2450)
			.setVisible(false)

		const backBtn = this.add
			.text(GAME_W - 20, 12, '⛩ Về Sảnh', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#ffe3a0',
				backgroundColor: '#1B1E2B',
				padding: { x: 10, y: 6 },
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(9200)
			.setInteractive({ useHandCursor: true })
		backBtn.on('pointerdown', () => this.exitToLobby())
		attachMapPerformanceAndSprint(this, { baseSpeed: 260, sprintMult: 1.75 })
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W,
			worldH: WORLD_H,
			currentKey: 'TrucLamScene',
			features: [
				{ x: 672, y: 1232, w: 672, h: 416, color: 0xd4a55a, alpha: 0.45 }, // Làng Trúc
				{ x: 1850, y: 336, w: 140, h: 1824, color: 0x0ea5e9, alpha: 0.85 }, // suối
				{ x: 1820, y: 615, w: 200, h: 72, color: 0xb45309, alpha: 0.95 }, // cầu 1
				{ x: 1820, y: 1065, w: 200, h: 72, color: 0xb45309, alpha: 0.95 }, // cầu 2
				{ x: 1820, y: 1675, w: 200, h: 72, color: 0xb45309, alpha: 0.95 }, // cầu 3
			],
			portals: [
				{ x: 120, y: 848, color: 0xfbbf24 },
				{ x: 3020, y: 846, color: 0xf59e0b },
			],
		})
		// 6c. Cổng tách khu Làng Trúc / Bãi Quái / Miếu Boss + Thảm thực vật rừng trúc dày
		const gatesAndFences = [
			['tl_str_gate_village', 880, 1345, 1.05, 32],
			['tl_str_gate_monster', 1425, 1118, 1.05, 32],
			['tl_str_gate_boss', 2365, 1125, 1.12, 34],
			['tl_str_fence_h', 625, 1345, 0.92, 18],
			['tl_str_fence_h', 715, 1345, 0.92, 18],
			['tl_str_fence_h', 1045, 1345, 0.92, 18],
			['tl_str_fence_h', 1135, 1345, 0.92, 18],
			['tl_str_fence_h', 1295, 1345, 0.92, 18],
			['tl_str_fence_v', 1395, 1465, 0.92, 18],
			['tl_str_fence_v', 1395, 1555, 0.92, 18],
			['tl_str_fence_corner', 1395, 1365, 0.92, 18],
		]
		for (const [k, x, y, sc, hh] of gatesAndFences) {
			if (!this.textures.exists(k)) continue
			addContactShadow(this, x, y - 2, 112 * sc, 22, y - 4)
			const spr = this.add.image(x, y, k).setOrigin(0.5, 1).setScale(sc).setDepth(y)
			this.cullables.push(spr)
			if (k.includes('fence')) this.colliders.push({ x, y: y - 10, hw: 34, hh })
		}
		const forestFlora = [
			['tl_flora_banyan', 360, 1280, 1.06, true], ['tl_flora_bamboo_tall', 450, 1255, 0.98, true],
			['tl_flora_bamboo_med', 310, 1510, 0.95, true], ['tl_flora_shoots', 385, 1560, 0.85, false],
			['tl_flora_fern', 490, 1580, 0.82, false], ['tl_flora_flowers', 760, 1690, 0.85, false],
			['tl_flora_mushrooms', 1040, 1745, 0.82, false], ['tl_flora_stump', 1265, 1745, 0.88, true],
			['tl_flora_shrub', 1525, 1310, 0.92, true], ['tl_flora_bamboo_tall', 1595, 1245, 1.0, true],
			['tl_flora_fern', 1480, 965, 0.85, false], ['tl_flora_grass', 1580, 985, 0.85, false],
			['tl_flora_rock_lg', 1640, 920, 0.95, true], ['tl_flora_rock_md', 1715, 955, 0.85, false],
			['tl_flora_reeds', 1785, 860, 0.92, false], ['tl_flora_reeds', 1795, 1210, 0.92, false],
			['tl_flora_pebbles', 1765, 1290, 0.85, false], ['tl_flora_reeds', 1800, 1540, 0.92, false],
			['tl_flora_banyan', 2140, 1020, 1.08, true], ['tl_flora_bamboo_tall', 2220, 1045, 1.0, true],
			['tl_flora_mushrooms', 2430, 1210, 0.88, false], ['tl_flora_rock_lg', 2480, 1020, 0.96, true],
			['tl_flora_flowers', 2560, 1230, 0.88, false], ['tl_flora_shrub', 2740, 1050, 0.92, true],
			['tl_flora_bamboo_tall', 2840, 1180, 1.02, true], ['tl_flora_grass', 2690, 1210, 0.85, false],
			['tl_flora_bamboo_med', 680, 820, 0.96, true], ['tl_flora_shrub', 780, 845, 0.88, false],
			['tl_flora_flowers', 890, 920, 0.84, false], ['tl_flora_grass', 1020, 895, 0.84, false],
			['tl_flora_stump', 1180, 865, 0.88, true], ['tl_flora_rock_md', 1240, 915, 0.88, false],
		]
		for (const [k, x, y, sc, col] of forestFlora) {
			if (!this.textures.exists(k)) continue
			const sh = addContactShadow(this, x, y - 2, 72 * sc, 18 * sc, y - 3)
			const spr = this.add.image(x, y, k).setOrigin(0.5, 1).setScale(sc).setDepth(y)
			this.cullables.push(sh, spr)
			if (col) this.colliders.push({ x, y: y - 10, hw: 24 * sc, hh: 12 })
		}

		// Danh lam thắng cảnh Suối Ngọc & Thác Đổ + biến thể cây chống lặp giữa 5 phân khu Trúc Lâm
		addLivingWaterfall(this, { x: streamCenterAt(520), y: 540, texKey: 'lm_wf_mossy', scale: 1.5, foamColor: 0xe0f2fe })
		if (this.textures.exists('lm_tree_willow')) this.add.image(1700, 1215, 'lm_tree_willow').setOrigin(0.5, 1).setScale(1.08).setDepth(1215)
		if (this.textures.exists('lm_tree_cliff_pine')) this.add.image(1020, 620, 'lm_tree_cliff_pine').setOrigin(0.5, 1).setScale(1.06).setDepth(620)
		if (this.textures.exists('lm_gazebo')) this.add.image(2520, 1520, 'lm_gazebo').setOrigin(0.5, 1).setScale(1.02).setDepth(1520)
		if (this.textures.exists('lm_flower_garden')) this.add.image(880, 1650, 'lm_flower_garden').setOrigin(0.5, 1).setScale(1.05).setDepth(1650)
		if (this.textures.exists('lm_pond_koi')) this.add.image(2440, 1680, 'lm_pond_koi').setOrigin(0.5, 0.5).setScale(1.0).setDepth(12)
		attachSubzoneSystem(this, 'truc_lam')
		// Nhóm quái tuần tra TÁCH RIÊNG qua cổng Bãi Quái & Miếu Trúc Yêu Vương (KHÔNG sát làng an toàn!)
		spawnPatrolMonsters(this, 'truc_lam', [
			{ x: 1580, y: 1080, patrolDx: 75, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4'] },
			{ x: 1320, y: 680, patrolDx: -70, monsterIds: ['truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 2140, y: 1460, patrolDx: 75, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 2660, y: 1120, patrolDx: 65, bossOnly: true },
		])

		this.events.once('shutdown', () => {
			if (this.noticeTimer) this.noticeTimer.remove()
			this.time?.removeAllEvents?.()
		})
	}

	buildLangTrucCorner() {
		// 4 nhà (2 cặp nhà trúc/tranh đối xứng hợp lý) + 12+ đạo cụ xếp theo cụm (không rải đều)
		const props = [
			{ key: 'lang_truc_nha_1', x: 840, y: 1420, sw: 296, sh: 44, col: { x: 840, y: 1384, hw: 136, hh: 36 } },
			{ key: 'lang_truc_nha_2', x: 1190, y: 1428, sw: 308, sh: 46, col: { x: 1190, y: 1390, hw: 142, hh: 38 } },
			{ key: 'lang_truc_nha_2', x: 520, y: 1425, flip: true, scale: 1.85, sw: 280, sh: 42, col: { x: 520, y: 1388, hw: 128, hh: 34 } },
			{ key: 'lang_truc_nha_1', x: 540, y: 1710, flip: true, scale: 1.85, sw: 274, sh: 42, col: { x: 540, y: 1674, hw: 124, hh: 34 } },
			{ key: 'lang_truc_gieng', x: 820, y: 1585, sw: 132, sh: 32, col: { x: 820, y: 1564, hw: 56, hh: 22 } },
			{ key: 'lang_truc_sap_cho', x: 1180, y: 1582, sw: 178, sh: 34, col: { x: 1180, y: 1560, hw: 82, hh: 22 } },
			{ key: 'lantern_wood', x: 705, y: 1455, scale: 0.9, sw: 48, sh: 16, col: { x: 705, y: 1448, hw: 18, hh: 10 } },
			{ key: 'lantern_wood', x: 1020, y: 1455, scale: 0.9, sw: 48, sh: 16, col: { x: 1020, y: 1448, hw: 18, hh: 10 } },
			{ key: 'lantern_wood', x: 1345, y: 1455, scale: 0.9, sw: 48, sh: 16, col: { x: 1345, y: 1448, hw: 18, hh: 10 } },
			{ key: 'ancient_stele', x: 720, y: 1615, scale: 0.72, sw: 64, sh: 18, col: { x: 720, y: 1606, hw: 20, hh: 10 } },
			{ key: 'incense_burner', x: 960, y: 1465, scale: 0.76, sw: 60, sh: 18, col: { x: 960, y: 1456, hw: 20, hh: 10 } },
			{ key: 'bamboo_cluster', x: 420, y: 1540, scale: 0.92, sw: 108, sh: 24, col: { x: 420, y: 1530, hw: 28, hh: 12 } },
			{ key: 'bamboo_cluster', x: 1365, y: 1650, scale: 0.92, sw: 108, sh: 24, col: { x: 1365, y: 1640, hw: 28, hh: 12 } },
			{ key: 'tl_prop_choi_cau', x: 1715, y: 1125, scale: 1.15, sw: 172, sh: 34, col: { x: 1715, y: 1105, hw: 62, hh: 22 } }, // chòi câu Suối Ngọc
			// Đợt 1 — Xưởng giấy Mộc + cụm đạo cụ Làng Trúc vẽ qua Flow
			{ key: 'tl_prop_xuong_giay', x: 645, y: 1418, scale: 1.05, sw: 246, sh: 40, col: { x: 645, y: 1384, hw: 112, hh: 30 } },
			{ key: 'tl_prop_rao_tre', x: 750, y: 1472, scale: 0.92, sw: 128, sh: 20, col: { x: 750, y: 1464, hw: 54, hh: 10 } },
			{ key: 'tl_prop_bien_den', x: 960, y: 1388, scale: 1.0, sw: 54, sh: 16, col: { x: 960, y: 1382, hw: 18, hh: 10 } },
			{ key: 'tl_prop_chum_vai', x: 1085, y: 1582, scale: 1.08, sw: 86, sh: 20, col: { x: 1085, y: 1574, hw: 34, hh: 12 } },
			{ key: 'tl_prop_xe_day', x: 1285, y: 1525, scale: 0.96, sw: 138, sh: 24, col: { x: 1285, y: 1516, hw: 58, hh: 14 } },
			{ key: 'tl_prop_ruong_rau', x: 640, y: 1632, scale: 1.25, sw: 134, sh: 28, col: { x: 640, y: 1620, hw: 58, hh: 18 } },
			{ key: 'tl_prop_bia_vo', x: 1110, y: 472, scale: 1.08, sw: 54, sh: 16, col: { x: 1110, y: 465, hw: 20, hh: 10 } },
			{ key: 'tl_prop_lau_say', x: 1795, y: 1020, scale: 1.05, sw: 88, sh: 16, col: null },
			{ key: 'tl_prop_lau_say', x: 1805, y: 1320, scale: 1.0, flip: true, sw: 84, sh: 16, col: null },
			{ key: 'tl_prop_lau_say', x: 1795, y: 1620, scale: 1.08, sw: 90, sh: 16, col: null },
		]
		for (const p of props) {
			if (!this.textures.exists(p.key)) continue
			const sh = addContactShadow(this, p.x, p.y - 4, p.sw, p.sh, p.y - 6)
			const spr = this.add.image(p.x, p.y, p.key).setOrigin(0.5, 1).setScale(p.scale || 2).setFlipX(Boolean(p.flip)).setDepth(p.y)
			this.cullables.push(sh, spr)
			if (p.col) this.colliders.push(p.col)
		}

		// Sinh vật nhỏ Làng Trúc: 3 gà mổ thóc + 5 bướm bay nhẹ (Flow sprites)
		const chickenSpots = [{ x: 895, y: 1638 }, { x: 930, y: 1618 }, { x: 1245, y: 1658 }]
		for (let i = 0; i < chickenSpots.length; i++) {
			const cs = chickenSpots[i]
			if (!this.textures.exists('tl_critter_ga')) break
			const gSpr = this.add.image(cs.x, cs.y, 'tl_critter_ga').setOrigin(0.5, 1).setScale(1.15).setFlipX(i % 2 === 1).setDepth(cs.y)
			this.tweens.add({ targets: gSpr, y: cs.y - 3, duration: 520 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.cullables.push(gSpr)
		}
		for (let i = 0; i < 5; i++) {
			const bx = 680 + i * 165
			const by = 1460 + (i % 2) * 110
			const bf = this.textures.exists('tl_critter_buom')
				? this.add.image(bx, by, 'tl_critter_buom').setScale(0.95).setDepth(2100)
				: this.add.ellipse(bx, by, 8, 5, i % 2 === 0 ? 0xfef08a : 0xbae6fd, 0.9).setDepth(2100)
			this.butterflies.push({ spr: bf, bx, by, ph: i * 1.15 })
		}

		// Tương tác giếng đá Làng Trúc (hoàn thành "Chữ trên giếng")
		this.addInteractable({
			id: 'lang_truc_well',
			x: 820,
			y: 1585,
			radius: 108,
			prompt: '[E] hoặc Click: Đọc chữ cổ trên thành giếng',
			ringColor: 0x67e8f9,
			onTrigger: () => {
				quests.recordEvent('tl_well_done')
				this.refreshHud()
				this.showNotice('💧 Chữ "WELL" hiện rõ trên thành giếng đá rêu! Đã ghi nhận nhiệm vụ Chữ trên giếng.')
			},
		})

		// Đăng ký animation 4 hướng cho 2 NPC (topdown4: S, E, N, W) + su_phu
		for (const npcKey of ['thon_truong', 'tieu_thuong']) {
			const cfg = SAMPLE_ASSETS.spritesheets[npcKey]
			for (const anim of Object.values(cfg.anims)) {
				if (!this.anims.exists(anim.key)) {
					this.anims.create({
						key: anim.key,
						frames: this.anims.generateFrameNumbers(cfg.key, { start: anim.start, end: anim.end }),
						frameRate: anim.frameRate,
						repeat: anim.repeat,
					})
				}
			}
		}

		// Đủ 8 NPC Làng Trúc (2 NPC đi lại có sheet riêng + 6 NPC đứng đúng vị trí vai trò theo Mục 4.3)
		const movingSpecs = [
			{
				id: 'npc_thon_truong',
				cfgKey: 'thon_truong',
				name: 'Trưởng làng Lâm',
				waypoints: [{ x: 905, y: 1518 }, { x: 1085, y: 1518 }],
				speed: 58,
				pauseSec: 2.6,
				phase: 0,
				prompt: '[E] hoặc Click: Trò chuyện Trưởng làng Lâm',
				dialog: '🧓 Trưởng làng Lâm: "Cả làng không gọi nổi tên cái giếng nữa… hãy chạm vào thành giếng xem!"',
			},
			{
				id: 'npc_tieu_thuong',
				cfgKey: 'tieu_thuong',
				name: 'Tiểu thương Hạnh',
				waypoints: [{ x: 1075, y: 1622 }, { x: 1275, y: 1622 }],
				speed: 52,
				pauseSec: 2.8,
				phase: 1.7,
				prompt: '[E] hoặc Click: Ghé sạp Tiểu thương Hạnh',
				dialog: '🧺 Tiểu thương Hạnh: "Mua thuốc đi đạo hữu, kẻo ta lại quên mất giá mất!"',
			},
		]

		for (const spec of movingSpecs) {
			const cfg = SAMPLE_ASSETS.spritesheets[spec.cfgKey]
			const start = spec.waypoints[0]
			const shadow = addContactShadow(this, start.x, start.y - 2, 48, 15, start.y - 1)
			const sprite = this.add.sprite(start.x, start.y, cfg.key, cfg.standFrames.S).setOrigin(0.5, 1).setScale(2).setDepth(start.y)
			const nameTag = this.add
				.text(start.x, start.y - 124, spec.name, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
				.setVisible(false)
			const interactable = {
				id: spec.id,
				x: start.x,
				y: start.y,
				radius: 96,
				prompt: spec.prompt,
				ringColor: 0xfbbf24,
				sprite,
				onTrigger: () => this.showNotice(spec.dialog),
			}
			this.addInteractable(interactable)
			this.villageNpcs.push({ ...spec, cfg, sprite, shadow, nameTag, interactable, wpIdx: 1, waitTimer: 1.1, facing: 'S', breathT: spec.phase })
		}

		// 6 NPC phụ riêng biệt vẽ qua Flow (đủ 8/8 NPC Làng Trúc không trùng sprite!)
		const staticNpcs = [
			{ id: 'npc_tho_giay', name: 'Thợ giấy Mộc', key: 'tl_npc_thogiay_s', x: 640, y: 1470, flip: false, scale: 2, prompt: '[E] Thợ giấy Mộc', dialog: '📜 Thợ giấy Mộc: "Giấy của ta trắng đến đáng sợ. Đám Sơn Tặc trên Đường rừng còn giữ mực cổ!"', event: 'tl_paper_done' },
			{ id: 'npc_be_na', name: 'Bé Na', key: 'tl_npc_bena_s', x: 960, y: 1650, flip: false, scale: 2, prompt: '[E] Bé Na', dialog: '🪁 Bé Na: "Anh tìm giúp em con diều rơi bên bờ Suối Ngọc nhé!"' },
			{ id: 'npc_be_ti', name: 'Bé Tí', key: 'tl_npc_beti_s', x: 740, y: 1690, flip: false, scale: 2, prompt: '[E] Bé Tí', dialog: '🤫 Bé Tí: "Suỵt! Sau bụi tre rậm phía bắc rừng có một ngách hang giấu rương báu đấy!"' },
			{ id: 'npc_linh_gac', name: 'Lính gác', key: 'tl_npc_linhgac_s', x: 1365, y: 1435, flip: false, scale: 2, prompt: '[E] Lính gác', dialog: '🛡 Lính gác: "Chưa đủ sức thì đừng vào sâu Đầm sương nhé — quái hệ Độc rất rát!"' },
			{ id: 'npc_lu_khach', name: 'Lữ khách', key: 'tl_npc_lukhach_s', x: 1090, y: 1710, flip: false, scale: 2, prompt: '[E] Lữ khách', dialog: '🧳 Lữ khách: "Phía bắc Trúc Lâm là Tàng Kinh Các… nghe nói sách ở đó cũng đang trắng dần."' },
			{ id: 'npc_ong_cau_ca', name: 'Ông câu cá', key: 'tl_npc_ongcauca_s', x: 1715, y: 1165, flip: false, scale: 2, prompt: '[E] Ông câu cá', dialog: '🎣 Ông câu cá: "Cá thì nhớ, chữ FISH thì quên… Đúng rồi! Nhớ thêm từ thiên nhiên nhé!"', event: 'tl_angler_done' },
		]
		this.staticNpcTags = []
		for (const sn of staticNpcs) {
			const texKey = this.textures.exists(sn.key) ? sn.key : 'su_phu_sheet'
			const isStandImg = texKey === sn.key
			const sh = addContactShadow(this, sn.x, sn.y - 2, 44, 14, sn.y - 1)
			const spr = isStandImg
				? this.add.image(sn.x, sn.y, texKey).setOrigin(0.5, 1).setScale(sn.scale || 2).setFlipX(Boolean(sn.flip)).setDepth(sn.y)
				: this.add.sprite(sn.x, sn.y, texKey, 0).setOrigin(0.5, 1).setScale(sn.scale || 1.9).setFlipX(Boolean(sn.flip)).setDepth(sn.y)
			const tag = this.add
				.text(sn.x, sn.y - 120, sn.name, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
				.setVisible(false)
			spr.setInteractive({ useHandCursor: true })
			spr.on('pointerover', () => tag.setVisible(true))
			spr.on('pointerout', () => {
				if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, sn.x, sn.y) > 140) tag.setVisible(false)
			})
			this.cullables.push(sh, spr)
			this.staticNpcTags.push({ x: sn.x, y: sn.y, tag, spr, ph: sn.x * 0.01, baseScale: sn.scale || 2 })
			this.addInteractable({
				id: sn.id,
				x: sn.x,
				y: sn.y,
				radius: 92,
				prompt: sn.prompt,
				ringColor: 0x86efac,
				sprite: spr,
				onTrigger: () => {
					if (sn.event) {
						quests.recordEvent(sn.event)
						this.refreshHud()
					}
					this.showNotice(sn.dialog)
				},
			})
		}
	}

	buildChestsAndSecrets() {
		// 3 rương kho báu (dùng sprite rương đóng/mở vẽ qua Flow, lưu localStorage) + Diều Bé Na
		const pickups = [
			{ id: 'tl_chest_1', x: 1520, y: 940, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Đường rừng', coins: 65, xp: 35, msg: '📦 Mở Rương Đường rừng! +65 💎 · +35 KN' },
			{ id: 'tl_chest_2', x: 2510, y: 1580, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Đầm sương', coins: 110, xp: 55, msg: '💎 Mở Rương hiếm Đầm sương! +110 💎 · +55 KN' },
			{ id: 'tl_chest_hidden', x: 1140, y: 495, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Ngách ẩn', coins: 180, xp: 90, msg: '✨ Tìm ra Ngách ẩn sau bụi tre! +180 💎 · +90 KN' },
			{ id: 'tl_kite', x: 1790, y: 1460, imgKey: 'tl_prop_dieu', isChest: false, label: 'Con diều của Bé Na', coins: 40, xp: 50, event: 'tl_kite_done', msg: '🪁 Đã tìm thấy Con diều bên bờ Suối Ngọc! Hoàn thành nhiệm vụ Bé Na.' },
		]
		for (const pk of pickups) {
			const opened = storyProgress.isChestOpened(pk.id)
			if (opened) {
				if (pk.isChest && this.textures.exists(pk.openKey)) {
					addContactShadow(this, pk.x, pk.y - 2, 54, 15, pk.y - 3)
					this.add.image(pk.x, pk.y, pk.openKey).setOrigin(0.5, 1).setScale(1.0).setDepth(pk.y)
				}
				continue
			}
			const useImg = this.textures.exists(pk.imgKey)
			addContactShadow(this, pk.x, pk.y - 2, 54, 15, pk.y - 3)
			const spr = useImg
				? this.add.image(pk.x, pk.y, pk.imgKey).setOrigin(0.5, 1).setScale(pk.isChest ? 1.0 : 0.95).setDepth(pk.y)
				: this.add.text(pk.x, pk.y - 12, pk.isChest ? '📦' : '🪁', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(pk.y)
			if (!pk.isChest) {
				this.tweens.add({ targets: spr, y: pk.y - 10, angle: 6, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			}
			const item = {
				id: pk.id,
				x: pk.x,
				y: pk.y,
				radius: 78,
				prompt: `[E] hoặc Click: Nhặt ${pk.label}`,
				ringColor: 0xfde047,
				sprite: spr,
				collected: false,
				onTrigger: () => {
					if (item.collected) return
					item.collected = true
					storyProgress.markChestOpened(pk.id)
					if (pk.isChest && useImg && this.textures.exists(pk.openKey)) {
						spr.setTexture(pk.openKey)
					} else {
						spr.destroy()
					}
					item.ring?.destroy()
					progress.reward(pk.xp, pk.coins)
					if (pk.event) quests.recordEvent(pk.event)
					this.refreshHud()
					this.showNotice(pk.msg)
				},
			}
			this.addInteractable(item)
		}
	}

	updateVillageNpcs(dt) {
		if (!this.villageNpcs?.length) return
		for (const npc of this.villageNpcs) {
			npc.breathT += dt
			const sx = npc.sprite.x
			const sy = npc.sprite.y
			const distPlayer = Phaser.Math.Distance.Between(this.player.x, this.player.y, sx, sy)
			let moving = false

			if (distPlayer <= 95) {
				// Dừng lại quay mặt về phía người chơi (ưu tiên S / E / W)
				const pdx = this.player.x - sx
				const pdy = this.player.y - sy
				if (Math.abs(pdx) > Math.abs(pdy) * 1.1) npc.facing = pdx >= 0 ? 'E' : 'W'
				else npc.facing = 'S'
			} else if (npc.waitTimer > 0) {
				npc.waitTimer -= dt
				npc.facing = 'S'
			} else {
				const target = npc.waypoints[npc.wpIdx]
				const dx = target.x - sx
				const dy = target.y - sy
				const dist = Math.hypot(dx, dy)
				if (dist <= 4) {
					npc.sprite.setPosition(target.x, target.y)
					npc.wpIdx = (npc.wpIdx + 1) % npc.waypoints.length
					npc.waitTimer = npc.pauseSec
					npc.facing = 'S'
				} else {
					const step = Math.min(dist, npc.speed * dt)
					npc.sprite.setPosition(sx + (dx / dist) * step, sy + (dy / dist) * step)
					if (Math.abs(dx) >= Math.abs(dy)) npc.facing = dx >= 0 ? 'E' : 'W'
					else npc.facing = dy >= 0 ? 'S' : 'N'
					moving = true
				}
			}

			if (moving) {
				const animKey = npc.cfg.anims[`walk_${npc.facing}`].key
				if (npc.sprite.anims.currentAnim?.key !== animKey) npc.sprite.play(animKey)
				npc.sprite.setScale(2, 2)
			} else {
				npc.sprite.anims.stop()
				const standFrame = npc.cfg.standFrames[npc.facing] ?? npc.cfg.standFrames.S
				npc.sprite.setFrame(standFrame)
				// Nhịp thở nhẹ khi đứng (Living Motion Guide: f2 + breathing)
				npc.sprite.setScale(2, 2 + Math.sin(npc.breathT * 2.8) * 0.024)
			}

			const nx = npc.sprite.x
			const ny = npc.sprite.y
			npc.sprite.setDepth(ny)
			npc.shadow.setPosition(nx, ny - 2).setDepth(ny - 1)
			npc.nameTag.setPosition(nx, ny - 124).setVisible(distPlayer <= 140)
			npc.interactable.x = nx
			npc.interactable.y = ny
			if (npc.interactable.ring) npc.interactable.ring.setPosition(nx, ny + 2)
		}
		if (this.staticNpcTags) {
			for (const s of this.staticNpcTags) {
				const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.x, s.y)
				s.tag.setVisible(d <= 140)
				s.spr.setScale(s.baseScale, s.baseScale + Math.sin(performance.now() * 0.0028 + s.ph) * 0.02)
			}
		}
		if (this.butterflies) {
			const t = performance.now() * 0.001
			for (const b of this.butterflies) {
				b.spr.setPosition(b.bx + Math.sin(t * 1.4 + b.ph) * 34, b.by + Math.cos(t * 2.1 + b.ph) * 18)
			}
		}
	}

	addInteractable(cfg) {
		const ring = this.add.ellipse(cfg.x, cfg.y + 2, 64, 20, cfg.ringColor, 0.22).setDepth(10)
		ring.setStrokeStyle(2, cfg.ringColor, 0.8)
		cfg.ring = ring
		if (cfg.label) {
			const tag = this.add
				.text(cfg.x, cfg.y - (cfg.id === 'rest_pavilion' ? 215 : 142), cfg.label, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#e8f4ff',
					backgroundColor: '#0e1621cc',
					padding: { x: 7, y: 3 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
				.setInteractive({ useHandCursor: true })
			tag.on('pointerdown', () => cfg.onTrigger())
		}
		if (cfg.sprite) {
			cfg.sprite.setInteractive({ useHandCursor: true })
			cfg.sprite.on('pointerdown', () => cfg.onTrigger())
		}
		this.interactables.push(cfg)
	}

	refreshHud() {
		if (this.zoneHud) this.zoneHud.refresh(`🌿 ${this.herbsCollected}/${this.totalHerbs}`)
		else if (this.hudText) this.hudText.setText(`Trúc Lâm · 🌿 ${this.herbsCollected}/${this.totalHerbs}`)
	}

	showNotice(msg) {
		this.noticeText.setText(msg).setVisible(true)
		if (this.noticeTimer) this.noticeTimer.remove()
		this.noticeTimer = this.time.delayedCall(2600, () => this.noticeText.setVisible(false))
	}

	spawnJumpingKoi(x, y, initialDelay = 400) {
		const koi = this.add.image(x, y, 'koi_fish').setOrigin(0.5, 0.5).setScale(0.75).setAlpha(0).setDepth(y + 10)
		const splash = (sx, sy) => {
			const ring = this.add.ellipse(sx, sy + 6, 22, 8, 0xffffff, 0).setDepth(sy + 4)
			ring.setStrokeStyle(2, 0xd8f8ff, 0.75)
			this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 2.4, alpha: 0, duration: 750, ease: 'Cubic.out', onComplete: () => ring.destroy() })
		}
		const jumpOnce = () => {
			if (!this.scene.isActive('TrucLamScene')) return
			const dir = Math.random() < 0.5 ? 1 : -1
			koi.setPosition(x - dir * 16, y + 6).setFlipX(dir < 0).setAngle(-dir * 25).setAlpha(1)
			splash(x - dir * 16, y)
			this.tweens.add({
				targets: koi,
				x: x + dir * 16,
				angle: dir * 35,
				duration: 780,
				ease: 'Linear',
				onComplete: () => {
					koi.setAlpha(0)
					splash(x + dir * 16, y)
					this.time.delayedCall(2200 + Math.random() * 2400, jumpOnce)
				},
			})
			this.tweens.add({ targets: koi, y: y - 46, duration: 390, yoyo: true, ease: 'Sine.out' })
		}
		this.time.delayedCall(initialDelay, jumpOnce)
	}

	overlapsCollider(x, y) {
		if (x < BOUNDS.minX || x > BOUNDS.maxX || y < BOUNDS.minY || y > BOUNDS.maxY) return true
		for (const c of this.colliders) {
			if (Math.abs(x - c.x) < PLAYER_HALF_W + c.hw && Math.abs(y - c.y) < PLAYER_HALF_H + c.hh) return true
		}
		return false
	}

	moveWithCollision(dx, dy) {
		if (dx !== 0 && !this.overlapsCollider(this.player.x + dx, this.player.y)) this.player.x += dx
		if (dy !== 0 && !this.overlapsCollider(this.player.x, this.player.y + dy)) this.player.y += dy
	}

	goToSonMon() {
		this.scene.stop('TrucLamScene')
		this.scene.start('SonMonPreviewScene')
	}

	goToTangKinhCac() {
		this.scene.stop('TrucLamScene')
		this.scene.start('TangKinhCacScene')
	}

	exitToLobby() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TrucLamScene')
		this.scene.wake('BattleScene')
		if (battle?.game?.backToLobby) battle.game.backToLobby()
		else if (battle?.game?.ui?.showLobby) battle.game.ui.showLobby()
	}

	update(_, delta) {
		const dt = delta / 1000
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
		if (this.player.anims.currentAnim?.key !== animKey) this.player.play(animKey)

		if (moving) {
			const len = Math.hypot(vx, vy)
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 260
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt)
			if (vx !== 0) this.player.setFlipX(vx < 0)
		}

		this.player.setDepth(this.player.y)
		this.playerShadow.setPosition(this.player.x, this.player.y - 2).setDepth(this.player.y - 1)
		this.playerLabel.setPosition(this.player.x, this.player.y + 8)
		this.updateVillageNpcs(dt)
		if (this.questArrow) {
			const q = quests.getZoneActiveQuest?.('truc_lam')
			let target = null
			if (q?.id === 'tl_main_well') target = { x: 820, y: 1585 }
			else if (q?.id === 'tl_main_paper') target = { x: 640, y: 1470 }
			else if (q?.id === 'tl_side_kite') target = { x: 1790, y: 1460 }
			else if (q?.id === 'tl_side_angler') target = { x: 1715, y: 1165 }
			else if (q?.id === 'zone_truc_lam') target = { x: 2560, y: 1120 }
			if (target) {
				const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y)
				if (dist > 140) {
					const ang = Math.atan2(target.y - this.player.y, target.x - this.player.x)
					this.questArrow
						.setVisible(true)
						.setPosition(this.player.x + Math.cos(ang) * 58, this.player.y - 54 + Math.sin(ang) * 32)
						.setRotation(ang)
				} else {
					this.questArrow.setVisible(false)
				}
			} else {
				this.questArrow.setVisible(false)
			}
		}

		let nearest = null
		let bestDist = Infinity
		for (const item of this.interactables) {
			if (item.collected) continue
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y)
			if (d <= item.radius && d < bestDist) {
				bestDist = d
				nearest = item
			}
		}
		this.activeInteractable = nearest
		const ePressed = Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)
		if (nearest) {
			this.promptText.setText(nearest.prompt).setVisible(true)
			if (ePressed) nearest.onTrigger()
		} else {
			this.promptText.setVisible(false)
		}
	}
}
