import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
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
			'bamboo_pavilion',
			'lang_truc_nha_1',
			'lang_truc_nha_2',
			'lang_truc_gieng',
			'lang_truc_sap_cho',
			'wooden_bridge',
			'spirit_herb',
			'koi_fish',
			'portal_gate',
		]) {
			this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		for (const npcKey of ['thon_truong', 'tieu_thuong']) {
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
			addContactShadow(this, bx, by - 6, 196, 36, 12)
			this.add.image(bx, by, 'wooden_bridge').setOrigin(0.5, 1).setScale(1.26).setDepth(14)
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

		// 6b. Góc Làng Trúc (4 props + 2 NPC 4 hướng chuẩn nb3-pixel-craft, scale 2 khớp Hero)
		this.buildLangTrucCorner()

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
			.text(GAME_W - 20, 16, '⛩ Về Sảnh Sơn Môn', {
				font: 'bold 17px "Noto Serif", serif',
				color: '#ffe3a0',
				backgroundColor: '#1c2836',
				padding: { x: 14, y: 8 },
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(2400)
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
		// Nhóm quái tuần tra khớp 1:1 bản pixel map ↔ bản HD trong trận (3–4 con mỗi nhóm)
		spawnPatrolMonsters(this, 'truc_lam', [
			{ x: 960, y: 1080, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4'] },
			{ x: 1320, y: 680, patrolDx: -70, monsterIds: ['truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 1450, y: 1420, patrolDx: 75, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: 2560, y: 1120, patrolDx: 65, bossOnly: true },
		])

		this.events.once('shutdown', () => {
			if (this.noticeTimer) this.noticeTimer.remove()
			this.time?.removeAllEvents?.()
		})
	}

	buildLangTrucCorner() {
		// 2 nhà trúc/tranh, 1 giếng đá rêu, 1 sạp chợ mái vải (collider sát chân tường để đi ra sau Y-sorting)
		const props = [
			{ key: 'lang_truc_nha_1', x: 840, y: 1420, sw: 296, sh: 44, col: { x: 840, y: 1384, hw: 136, hh: 36 } },
			{ key: 'lang_truc_nha_2', x: 1190, y: 1428, sw: 308, sh: 46, col: { x: 1190, y: 1390, hw: 142, hh: 38 } },
			{ key: 'lang_truc_gieng', x: 820, y: 1585, sw: 132, sh: 32, col: { x: 820, y: 1564, hw: 56, hh: 22 } },
			{ key: 'lang_truc_sap_cho', x: 1180, y: 1582, sw: 178, sh: 34, col: { x: 1180, y: 1560, hw: 82, hh: 22 } },
		]
		for (const p of props) {
			addContactShadow(this, p.x, p.y - 4, p.sw, p.sh, p.y - 6)
			this.add.image(p.x, p.y, p.key).setOrigin(0.5, 1).setScale(2).setDepth(p.y)
			this.colliders.push(p.col)
		}

		// Tương tác giếng đá Làng Trúc
		this.addInteractable({
			id: 'lang_truc_well',
			x: 820,
			y: 1585,
			radius: 108,
			prompt: '[E] hoặc Click: Múc nước giếng Làng Trúc',
			ringColor: 0x67e8f9,
			onTrigger: () => this.showNotice('💧 Nước giếng đá rêu mát lạnh, mang theo hương trúc dịu nhẹ!'),
		})

		// Đăng ký animation 4 hướng cho 2 NPC (topdown4: S, E, N, W)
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

		const npcSpecs = [
			{
				id: 'npc_thon_truong',
				cfgKey: 'thon_truong',
				name: 'Thôn Trưởng',
				waypoints: [
					{ x: 905, y: 1518 },
					{ x: 1085, y: 1518 },
				],
				speed: 58,
				pauseSec: 2.6,
				phase: 0,
				prompt: '[E] hoặc Click: Trò chuyện cùng Thôn Trưởng Làng Trúc',
				dialog: '🧓 Thôn Trưởng: "Trúc Lâm gần đây yêu khí dâng cao — hãy cẩn trọng khi đi qua cầu gỗ về phía đông!"',
			},
			{
				id: 'npc_tieu_thuong',
				cfgKey: 'tieu_thuong',
				name: 'Tiểu Thương',
				waypoints: [
					{ x: 1075, y: 1622 },
					{ x: 1275, y: 1622 },
				],
				speed: 52,
				pauseSec: 2.8,
				phase: 1.7,
				prompt: '[E] hoặc Click: Ghé sạp Tiểu Thương Chợ Trúc',
				dialog: '🧺 Tiểu Thương: "Măng tươi, trà xanh và linh thảo Làng Trúc mới hái sáng nay — mời đạo hữu dừng chân!"',
			},
		]

		for (const spec of npcSpecs) {
			const cfg = SAMPLE_ASSETS.spritesheets[spec.cfgKey]
			const start = spec.waypoints[0]
			const shadow = addContactShadow(this, start.x, start.y - 2, 48, 15, start.y - 1)
			const sprite = this.add
				.sprite(start.x, start.y, cfg.key, cfg.standFrames.S)
				.setOrigin(0.5, 1)
				.setScale(2)
				.setDepth(start.y)
			const nameTag = this.add
				.text(start.x, start.y - 124, spec.name, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#fff4cf',
					backgroundColor: '#131d14cc',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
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
			this.villageNpcs.push({
				...spec,
				cfg,
				sprite,
				shadow,
				nameTag,
				interactable,
				wpIdx: 1,
				waitTimer: 1.1,
				facing: 'S',
				breathT: spec.phase,
			})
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
			npc.nameTag.setPosition(nx, ny - 124)
			npc.interactable.x = nx
			npc.interactable.y = ny
			if (npc.interactable.ring) npc.interactable.ring.setPosition(nx, ny + 2)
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
