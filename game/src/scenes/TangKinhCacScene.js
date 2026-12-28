import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	addLivingWaterfall,
	populateZoneNpcsAndSecrets,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
} from './MapNavigation'
import { playZoneIntroCutscene } from '../ui/cutscenes'
import audio from '../audio'
import { HEROES } from '../characters'
import { GAME_W, GAME_H } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import progress from '../progress'

const WORLD_W = 2560
const WORLD_H = 1200
const TILE_TOP_Y = 336
const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const BOUNDS = { minX: 48, maxX: WORLD_W - 48, minY: 380, maxY: WORLD_H - 28 }

// Bản đồ lưới 32x32 (80 cột x 27 hàng = 2560x864, phủ y = 336..1200)
// Tile IDs: 0 sàn gỗ, 1 thảm đỏ vàng, 2 viền thảm vàng, 3 viền gỗ chạm, 4 nước hồ sen, 5 bờ đá-gỗ hồ
function buildLibraryGrid() {
	const cols = 80
	const rows = 27
	const grid = []
	for (let r = 0; r < rows; r++) {
		const row = []
		for (let c = 0; c < cols; c++) {
			// Hồ sen tiểu cảnh (c = 52..65, r = 14..21 -> x = 1664..2112, y = 784..1040)
			const inPond = c >= 53 && c <= 64 && r >= 15 && r <= 20
			const pondRim = !inPond && c >= 52 && c <= 65 && r >= 14 && r <= 21
			// Trung tâm đọc Cổ Ngữ (thảm lớn c = 31..46, r = 13..21)
			const inCarpet = c >= 32 && c <= 45 && r >= 14 && r <= 20
			const carpetRim = !inCarpet && c >= 31 && c <= 46 && r >= 13 && r <= 21
			// Lối thảm dài sảnh chính (r = 15..17, c = 3..30 & c = 67..76)
			const hallPath = (r === 15 || r === 16) && ((c >= 3 && c <= 30) || (c >= 67 && c <= 76))
			const hallRim = (r === 14 || r === 17) && ((c >= 3 && c <= 30) || (c >= 67 && c <= 76))

			if (r === 0) row.push(3)
			else if (inPond) row.push(4)
			else if (pondRim) row.push(5)
			else if (inCarpet || hallPath) row.push(1)
			else if (carpetRim || hallRim) row.push(2)
			else row.push(0)
		}
		grid.push(row)
	}
	return grid
}

export default class TangKinhCacScene extends Phaser.Scene {
	constructor() {
		super('TangKinhCacScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[TangKinhCac] lỗi tải asset: ${file.url}`))
		this.load.image('tang_kinh_cac_bg', SAMPLE_ASSETS.backgrounds.tang_kinh_cac_bg)
		const ts = SAMPLE_ASSETS.tilesets.tang_kinh_cac_tiles
		this.load.image(ts.key, ts.path)
		for (const key of [
			'bookshelf_ancient',
			'reading_desk',
			'scroll_stand',
			'lantern_wood',
			'incense_burner',
			'book_stack',
			'bonsai_pot',
			'lotus_pad',
			'koi_fish',
			'portal_gate',
			'tk_prop_ke_sach',
			'tk_prop_ke_xoay',
			'tk_prop_ban_doc',
			'tk_prop_ho_sen',
			'tk_prop_den_go',
			'tk_prop_lu_huong',
			'tk_prop_chong_sach',
			'tk_prop_thang',
			'tk_prop_ruong_vang',
			'tk_str_gate_read', 'tk_str_screen', 'tk_str_gate_secret',
			'tk_str_shelf_tall', 'tk_str_shelf_arch', 'tk_str_rail_h', 'tk_str_rail_v',
			'tk_dec_bonsai_pine', 'tk_dec_bonsai_plum', 'tk_dec_bamboo_pot',
			'tk_dec_carpet_roll', 'tk_dec_book_pile', 'tk_dec_tea_table',
			'tk_dec_lantern_tall', 'tk_dec_lantern_hang', 'tk_dec_incense', 'tk_dec_courtyard_bamboo',
			'lm_wf_mossy', 'lm_rockery', 'lm_pond_koi', 'lm_tree_willow', 'lm_pergola_flower', 'lm_statue_lion', 'lm_stele_lore',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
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

		this.colliders = []
		this.interactables = []

		// 1. Nền thư viện gỗ parallax 2 chiều (1280*1.38=1766px x 720*1.38=994px)
		this.add
			.image(0, 0, 'tang_kinh_cac_bg')
			.setOrigin(0, 0)
			.setScale(1.38)
			.setScrollFactor(0.2, 0.15)
			.setDepth(0)

		// 2. Sàn gỗ, thảm cổ trang & hồ sen Tilemap 32x32 (80x27 = 2560x864, từ y=336..1200)
		const ts = SAMPLE_ASSETS.tilesets.tang_kinh_cac_tiles
		const map = this.make.tilemap({ data: buildLibraryGrid(), tileWidth: ts.tileWidth, tileHeight: ts.tileHeight })
		const tileset = map.addTilesetImage(ts.key, ts.key, ts.tileWidth, ts.tileHeight, 0, 0)
		map.createLayer(0, tileset, 0, TILE_TOP_Y).setDepth(2)

		// Va chạm hồ sen tiểu cảnh (x=1664..2112, y=784..1040)
		this.colliders.push({ x: 1888, y: 912, hw: 205, hh: 112 })

		// 3. Hiệu ứng pixelfx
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

		// 4. Tia nắng vàng xiên qua cửa sổ thư viện + Bụi vàng li ti
		for (const bx of [480, 1180, 1920]) {
			const beam = this.add.polygon(bx, 180, [0, 0, 140, 0, 320, 520, 120, 520], 0xffe49e, 0.08).setDepth(8).setBlendMode(Phaser.BlendModes.ADD)
			this.tweens.add({ targets: beam, alpha: 0.14, duration: 2800, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		}
		if (!this.textures.exists('tkc_gold_dust')) {
			const g = this.make.graphics({ add: false })
			g.fillStyle(0xffe8a3, 1)
			g.fillCircle(2, 2, 2)
			g.generateTexture('tkc_gold_dust', 4, 4)
			g.destroy()
		}
		this.add
			.particles('tkc_gold_dust')
			.setDepth(950)
			.createEmitter({
				x: { min: 0, max: GAME_W },
				y: { min: 80, max: GAME_H - 60 },
				speedX: { min: 6, max: 18 },
				speedY: { min: -14, max: -4 },
				lifespan: 6000,
				frequency: 260,
				maxParticles: 28,
				scale: { min: 0.5, max: 1.1 },
				alpha: { start: 0.55, end: 0 },
			})
			.setScrollFactor(0)

		// 5. Gian Đông (Cơ Bản) & Gian Tây (Nâng Cao): Kệ bí kíp cổ
		const shelves = [
			{ x: 520, y: 515, label: '📖 Gian Đông · Bí Kíp Cơ Bản' },
			{ x: 780, y: 515, label: '📖 Kệ Bí Kíp Cổ' },
			{ x: 1040, y: 515, label: '📖 Kệ Bí Kíp Cổ' },
			{ x: 1560, y: 515, label: '📖 Gian Tây · Bí Kíp Nâng Cao' },
			{ x: 1820, y: 515, label: '📖 Kệ Bí Kíp Nâng Cao' },
			{ x: 2080, y: 515, label: '📖 Kệ Bí Kíp Cổ' },
		]
		for (const s of shelves) {
			this.add.ellipse(s.x, s.y - 4, 118, 24, 0x0b0604, 0.34).setDepth(s.y - 1)
			const spr = this.add.image(s.x, s.y, 'bookshelf_ancient').setOrigin(0.5, 1).setDepth(s.y)
			this.colliders.push({ x: s.x, y: s.y - 10, hw: 50, hh: 18 })
			this.addInteractable({
				id: `shelf_${s.x}`,
				x: s.x,
				y: s.y,
				radius: 110,
				label: s.label,
				prompt: '[E] hoặc Click: Đọc Bí Kíp Cổ Ngữ (Reading)',
				ringColor: 0x5ec8ff,
				sprite: spr,
				onTrigger: () => this.openReading(),
			})
		}

		// 6. Trung tâm đọc Cổ Ngữ (thảm đỏ tròn/lớn x=1040..1460, y=680..980): Bàn đọc + Giá cuộn kinh
		const desks = [
			{ x: 1140, y: 830 },
			{ x: 1360, y: 830 },
		]
		for (const dk of desks) {
			this.add.ellipse(dk.x, dk.y - 4, 128, 26, 0x0b0604, 0.34).setDepth(dk.y - 1)
			const spr = this.add.image(dk.x, dk.y, 'reading_desk').setOrigin(0.5, 1).setDepth(dk.y)
			this.colliders.push({ x: dk.x, y: dk.y - 10, hw: 56, hh: 18 })
			this.add
				.sprite(dk.x, dk.y - 48, 'vfx_halo')
				.setScale(1.05, 0.5)
				.setAlpha(0.36)
				.setTint(0x7fe3ff)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(dk.y + 1)
				.play('sm_halo')
			this.addInteractable({
				id: `desk_${dk.x}`,
				x: dk.x,
				y: dk.y,
				radius: 115,
				label: '📜 Bàn Đọc Cổ Ngữ',
				prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)',
				ringColor: 0xffd24a,
				sprite: spr,
				onTrigger: () => this.openReading(),
			})
		}

		for (const sx of [960, 1520]) {
			this.add.ellipse(sx, 710, 96, 20, 0x0b0604, 0.3).setDepth(708)
			this.add.image(sx, 712, 'scroll_stand').setOrigin(0.5, 1).setDepth(712)
			this.colliders.push({ x: sx, y: 702, hw: 44, hh: 16 })
		}

		// 7. Bộ chi tiết nhỏ chống trống trải: đèn lồng gỗ, lư hương đồng (khói nhẹ), chồng sách, bonsai
		const lanterns = [
			{ x: 340, y: 540 },
			{ x: 1250, y: 520 },
			{ x: 2240, y: 540 },
			{ x: 960, y: 1020 },
			{ x: 1520, y: 1020 },
		]
		for (const lt of lanterns) {
			this.add.ellipse(lt.x, lt.y - 2, 58, 16, 0x0b0604, 0.3).setDepth(lt.y - 1)
			this.add.image(lt.x, lt.y, 'lantern_wood').setOrigin(0.5, 1).setDepth(lt.y)
			const glow = this.add.circle(lt.x, lt.y - 54, 42, 0xffcf70, 0.22).setDepth(lt.y + 1).setBlendMode(Phaser.BlendModes.ADD)
			this.tweens.add({ targets: glow, alpha: 0.38, scale: 1.12, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.colliders.push({ x: lt.x, y: lt.y - 6, hw: 24, hh: 12 })
		}

		// Lư hương đồng + khói hương mờ bay lên
		if (!this.textures.exists('tkc_smoke')) {
			const g = this.make.graphics({ add: false })
			g.fillStyle(0xe6ecf2, 1)
			g.fillCircle(6, 6, 5)
			g.generateTexture('tkc_smoke', 12, 12)
			g.destroy()
		}
		for (const ib of [
			{ x: 1250, y: 745 },
			{ x: 640, y: 980 },
		]) {
			this.add.ellipse(ib.x, ib.y - 2, 60, 16, 0x0b0604, 0.32).setDepth(ib.y - 1)
			this.add.image(ib.x, ib.y, 'incense_burner').setOrigin(0.5, 1).setDepth(ib.y)
			this.colliders.push({ x: ib.x, y: ib.y - 6, hw: 26, hh: 12 })
			this.add
				.particles('tkc_smoke')
				.setDepth(ib.y + 2)
				.createEmitter({
					x: { min: ib.x - 8, max: ib.x + 8 },
					y: ib.y - 64,
					speedX: { min: -8, max: 8 },
					speedY: { min: -28, max: -14 },
					lifespan: 2400,
					frequency: 280,
					scale: { start: 0.45, end: 1.3 },
					alpha: { start: 0.32, end: 0 },
				})
		}

		// Chồng sách cổ & chậu bonsai
		for (const bs of [
			{ x: 420, y: 920 },
			{ x: 1080, y: 960 },
			{ x: 1420, y: 955 },
			{ x: 2180, y: 940 },
		]) {
			this.add.ellipse(bs.x, bs.y - 2, 56, 14, 0x0b0604, 0.28).setDepth(bs.y - 1)
			this.add.image(bs.x, bs.y, 'book_stack').setOrigin(0.5, 1).setDepth(bs.y)
		}
		for (const bp of [
			{ x: 280, y: 740 },
			{ x: 1610, y: 690 },
			{ x: 2220, y: 740 },
		]) {
			this.add.ellipse(bp.x, bp.y - 2, 68, 16, 0x0b0604, 0.3).setDepth(bp.y - 1)
			this.add.image(bp.x, bp.y, 'bonsai_pot').setOrigin(0.5, 1).setDepth(bp.y)
			this.colliders.push({ x: bp.x, y: bp.y - 6, hw: 28, hh: 12 })
		}

		// 8. Hồ sen tiểu cảnh: lá sen hoa sen + cá chép nhảy tạo gợn sóng
		const lotuses = [
			{ x: 1760, y: 880 },
			{ x: 1960, y: 860 },
			{ x: 1860, y: 960 },
			{ x: 2020, y: 955 },
		]
		for (const lt of lotuses) {
			const pad = this.add.image(lt.x, lt.y, 'lotus_pad').setOrigin(0.5, 0.6).setScale(0.9).setDepth(lt.y)
			this.tweens.add({ targets: pad, y: lt.y + 3, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		}
		this.spawnJumpingKoi(1820, 910)
		this.spawnJumpingKoi(1980, 915, 1600)

		// 9. Cổng dịch chuyển hai chiều (Trúc Lâm x=120 <-> Tuyết Sơn x=2420)
		this.add.ellipse(120, 846, 108, 22, 0x0b0604, 0.32).setDepth(11)
		const gateLeft = this.add.image(120, 848, 'portal_gate').setOrigin(0.5, 1).setScale(0.95).setDepth(848)
		this.colliders.push({ x: 120, y: 838, hw: 34, hh: 12 })
		this.add
			.sprite(120, 854, 'vfx_magic-circle-cast')
			.setScale(0.75, 0.35)
			.setAlpha(0.42)
			.setTint(0x6eee96)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.addInteractable({
			id: 'to_truc_lam',
			x: 120,
			y: 848,
			radius: 115,
			label: '🎋 Cổng về Trúc Lâm',
			prompt: '[E] hoặc Click: Dịch chuyển về Trúc Lâm',
			ringColor: 0x6eee96,
			sprite: gateLeft,
			onTrigger: () => this.goToTrucLam(),
		})

		this.add.ellipse(2420, 844, 108, 22, 0x0b0604, 0.32).setDepth(11)
		const gateRight = this.add.image(2420, 846, 'portal_gate').setOrigin(0.5, 1).setScale(0.95).setDepth(846)
		this.colliders.push({ x: 2420, y: 836, hw: 34, hh: 12 })
		this.add
			.sprite(2420, 852, 'vfx_magic-circle-cast')
			.setScale(0.75, 0.35)
			.setAlpha(0.42)
			.setTint(0x88d8ff)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.addInteractable({
			id: 'to_tuyet_son',
			x: 2420,
			y: 846,
			radius: 115,
			label: '❄ Cổng Tuyết Sơn',
			prompt: '[E] hoặc Click: Dịch chuyển sang Tuyết Sơn',
			ringColor: 0x88d8ff,
			sprite: gateRight,
			onTrigger: () => this.goToTuyetSon(),
		})

		// 10. Kiếm Khách + Camera bám theo nhân vật (2560x1200)
		const kk = resolveHeroAvatar(this)
		this.avatarCfg = kk
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		const sx = this.spawnPos?.x ?? 240
		const sy = this.spawnPos?.y ?? 840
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
			.setDepth(900)

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H)
		this.cameras.main.startFollow(this.player, true, 0.1, 0.1)

		// 11. HUD cố định
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'tang_kinh_cac',
			zoneName: '📚 Tàng Kinh Các',
		})
		this.hudText = null

		this.promptText = this.add
			.text(GAME_W / 2, 692, '', {
				font: 'bold 16px "Noto Serif", serif',
				color: '#fff6d6',
				backgroundColor: '#24150cee',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5, 1)
			.setScrollFactor(0)
			.setDepth(1005)
			.setVisible(false)
			.setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => {
			if (this.activeInteractable) this.activeInteractable.onTrigger()
		})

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
			worldW: 2560,
			worldH: 1200,
			currentKey: 'TangKinhCacScene',
			portals: [
				{ x: 140, y: 615, color: 0x34d399 },
				{ x: 2420, y: 615, color: 0x38bdf8 },
			],
		})
		// Tách khu bằng cổng đọc sách, vách bình phong lớn & cửa mật đạo Tầng Mật (Boss)
		spawnPatrolMonsters(this, 'tang_kinh_cac', [
			{ x: 1680, y: 650, patrolDx: 60 },
			{ x: 1960, y: 720, patrolDx: -60 },
			{ x: 2290, y: 640, patrolDx: 50, bossOnly: true },
		])
		// M9 + Refresh B: Kiến trúc trong nhà + trang trí dày đặc + 5 NPC riêng
		const tkDecor = [
			{ key: 'tk_str_gate_read', x: 560, y: 830, scale: 1.0, hw: 24, hh: 12 },
			{ key: 'tk_str_screen', x: 1470, y: 745, scale: 1.05, hw: 92, hh: 22 },
			{ key: 'tk_str_gate_secret', x: 2145, y: 645, scale: 1.0, hw: 26, hh: 14 },
			{ key: 'tk_str_shelf_tall', x: 645, y: 515, scale: 1.0, hw: 52, hh: 18 },
			{ key: 'tk_str_shelf_arch', x: 910, y: 515, scale: 1.0, hw: 56, hh: 18 },
			{ key: 'tk_str_shelf_arch', x: 1680, y: 515, scale: 1.0, hw: 56, hh: 18 },
			{ key: 'tk_str_shelf_tall', x: 1955, y: 515, scale: 1.0, hw: 52, hh: 18 },
			{ key: 'tk_str_rail_h', x: 860, y: 995, scale: 0.95, hw: 80, hh: 14 },
			{ key: 'tk_str_rail_h', x: 1640, y: 995, scale: 0.95, hw: 80, hh: 14 },
			{ key: 'tk_str_rail_v', x: 1470, y: 915, scale: 0.95, hw: 14, hh: 28 },
			{ key: 'tk_dec_bonsai_pine', x: 460, y: 640, scale: 0.95, hw: 28, hh: 14 },
			{ key: 'tk_dec_bonsai_plum', x: 1090, y: 735, scale: 0.95, hw: 26, hh: 14 },
			{ key: 'tk_dec_bonsai_plum', x: 1410, y: 735, scale: 0.95, hw: 26, hh: 14 },
			{ key: 'tk_dec_bamboo_pot', x: 350, y: 930, scale: 0.95, hw: 22, hh: 12 },
			{ key: 'tk_dec_courtyard_bamboo', x: 2150, y: 950, scale: 0.95, hw: 28, hh: 14 },
			{ key: 'tk_dec_tea_table', x: 1250, y: 885, scale: 1.0, hw: 38, hh: 16 },
			{ key: 'tk_dec_carpet_roll', x: 760, y: 790, scale: 0.88, hw: 26, hh: 12 },
			{ key: 'tk_dec_book_pile', x: 1030, y: 935, scale: 0.92, hw: 26, hh: 12 },
			{ key: 'tk_dec_book_pile', x: 1580, y: 915, scale: 0.92, hw: 26, hh: 12 },
			{ key: 'tk_dec_lantern_tall', x: 455, y: 840, scale: 0.95, hw: 16, hh: 10 },
			{ key: 'tk_dec_lantern_hang', x: 1180, y: 655, scale: 0.95, hw: 16, hh: 10 },
			{ key: 'tk_dec_lantern_hang', x: 1320, y: 655, scale: 0.95, hw: 16, hh: 10 },
			{ key: 'tk_dec_incense', x: 1250, y: 985, scale: 0.98, hw: 24, hh: 12 },
			{ key: 'tk_prop_ke_xoay', x: 1080, y: 505, scale: 1.0, hw: 44, hh: 18 },
			{ key: 'tk_prop_ho_sen', x: 1250, y: 650, scale: 1.15, hw: 48, hh: 22 },
		]
		for (const d of tkDecor) {
			if (!this.textures.exists(d.key)) continue
			addContactShadow(this, d.x, d.y - 2, d.hw * 2.1, 16, d.y - 3)
			this.add.image(d.x, d.y, d.key).setOrigin(0.5, 1).setScale(d.scale).setDepth(d.y)
			if (d.key !== 'tk_str_gate_read' && d.key !== 'tk_str_gate_secret') {
				this.colliders.push({ x: d.x, y: d.y - 8, hw: d.hw, hh: d.hh })
			}
		}
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'tang_kinh_cac',
			npcs: [
				{ id: 'tk_an', name: 'Thủ thư An', imgKey: 'tk_npc_thuthu_s', x: 340, y: 650, dialog: '📚 Thủ thư An: "Mỗi đêm mất thêm một kệ chữ. Giúp ta sắp lại sách quá hạn nhé!"', event: 'tk_overdue_done' },
				{ id: 'tk_tieu_dong', name: 'Tiểu đồng', imgKey: 'tk_npc_tieudong_s', x: 640, y: 610, dialog: '🕯 Tiểu đồng: "Suỵt! Đừng đánh thức những cuộn kinh cổ đang ngủ trên tầng mật."' },
				{ id: 'tk_lao_chep', name: 'Lão chép kinh', imgKey: 'tk_npc_laochep_s', x: 1510, y: 615, dialog: '🖋 Lão chép kinh: "Mang nghiên mực quý từ Gian Tây cho ta, ta đổi đồ tốt cho!"', event: 'tk_ink_done' },
				{ id: 'tk_vu', name: 'Học giả Vũ', imgKey: 'tk_npc_hocgia_s', x: 1250, y: 920, dialog: '📖 Học giả Vũ: "Đọc chậm thôi — nghĩa thực sự nằm trong 2 dòng câu hỏi!"', event: 'tk_read_done' },
				{ id: 'tk_ba_quet', name: 'Bà quét sân', imgKey: 'tk_npc_baquet_s', x: 960, y: 555, flip: true, dialog: '🧹 Bà quét sân: "Bí mật à? Kệ thứ ba ở Gian Đông biết xoay đấy… thử tìm xem!"' },
			],
			chests: [
				{ id: 'tk_chest_1', x: 780, y: 560, imgKey: 'tk_prop_ruong_vang', label: 'Rương Gian Đông', coins: 90, xp: 55, event: 'tk_pages_done', msg: '📦 Tìm thấy 8 Trang rơi & 90 💎!' },
				{ id: 'tk_chest_2', x: 2040, y: 560, imgKey: 'tk_prop_ruong_vang', label: 'Rương Gian Tây', coins: 120, xp: 70, msg: '💎 Mở Rương Gian Tây! +120 💎 · +70 KN' },
				{ id: 'tk_chest_hidden', x: 1080, y: 470, imgKey: 'tk_prop_ruong_vang', label: 'Ngách ẩn Kệ thứ ba', coins: 220, xp: 110, msg: '✨ Xoay kệ thứ ba! Nhận 220 💎 & bí kíp Cổ Ngữ.' },
			],
		})
		// Sân Trong Hồ Sen & Thác Non Bộ sống động + biến thể cảnh quan
		addLivingWaterfall(this, { x: 1890, y: 805, texKey: 'lm_wf_mossy', scale: 1.15, foamColor: 0xe0f2fe })
		if (this.textures.exists('lm_rockery')) this.add.image(1760, 880, 'lm_rockery').setOrigin(0.5, 1).setScale(1.0).setDepth(880)
		if (this.textures.exists('lm_tree_willow')) this.add.image(2040, 920, 'lm_tree_willow').setOrigin(0.5, 1).setScale(0.95).setDepth(920)
		if (this.textures.exists('lm_statue_lion')) {
			this.add.image(490, 740, 'lm_statue_lion').setOrigin(0.5, 1).setScale(0.88).setDepth(740)
			this.add.image(625, 740, 'lm_statue_lion').setOrigin(0.5, 1).setScale(0.88).setFlipX(true).setDepth(740)
		}
		if (this.textures.exists('lm_pergola_flower')) this.add.image(1180, 995, 'lm_pergola_flower').setOrigin(0.5, 1).setScale(0.9).setDepth(995)
		attachSubzoneSystem(this, 'tang_kinh_cac')
		audio.playBgm('tang_kinh_cac')
		playZoneIntroCutscene('tang_kinh_cac')
	}

	spawnJumpingKoi(x, y, initialDelay = 400) {
		const koi = this.add.image(x, y, 'koi_fish').setOrigin(0.5, 0.5).setScale(0.75).setAlpha(0).setDepth(y + 10)
		const splash = (sx, sy) => {
			const ring = this.add.ellipse(sx, sy + 6, 22, 8, 0xffffff, 0).setDepth(sy + 4)
			ring.setStrokeStyle(2, 0xd8f8ff, 0.75)
			this.tweens.add({
				targets: ring,
				scaleX: 2.6,
				scaleY: 2.4,
				alpha: 0,
				duration: 750,
				ease: 'Cubic.out',
				onComplete: () => ring.destroy(),
			})
		}
		const jumpOnce = () => {
			if (!this.scene.isActive('TangKinhCacScene')) return
			const dir = Math.random() < 0.5 ? 1 : -1
			koi.setPosition(x - dir * 18, y + 6).setFlipX(dir < 0).setAngle(-dir * 25).setAlpha(1)
			splash(x - dir * 18, y)
			this.tweens.add({
				targets: koi,
				x: x + dir * 18,
				angle: dir * 35,
				duration: 780,
				ease: 'Linear',
				onComplete: () => {
					koi.setAlpha(0)
					splash(x + dir * 18, y)
					this.time.delayedCall(2200 + Math.random() * 2400, jumpOnce)
				},
			})
			this.tweens.add({
				targets: koi,
				y: y - 46,
				duration: 390,
				yoyo: true,
				ease: 'Sine.out',
			})
		}
		this.time.delayedCall(initialDelay, jumpOnce)
	}

	addInteractable(cfg) {
		const ring = this.add.ellipse(cfg.x, cfg.y + 2, 72, 22, cfg.ringColor, 0.2).setDepth(10)
		ring.setStrokeStyle(2, cfg.ringColor, 0.8)
		if (cfg.label) {
			const tag = this.add
				.text(cfg.x, cfg.y - (cfg.id.startsWith('desk_') ? 112 : 172), cfg.label, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#fff2d6',
					backgroundColor: '#180e08cc',
					padding: { x: 7, y: 3 },
				})
				.setOrigin(0.5, 1)
				.setDepth(900)
				.setInteractive({ useHandCursor: true })
			tag.on('pointerdown', () => cfg.onTrigger())
		}
		if (cfg.sprite) {
			cfg.sprite.setInteractive({ useHandCursor: true })
			cfg.sprite.on('pointerdown', () => cfg.onTrigger())
		}
		this.interactables.push(cfg)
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

	openReading() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		if (battle && battle.game && battle.game.ui) {
			battle.game.ui.showDaily('read')
		}
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TrucLamScene')
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TuyetSonScene')
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		if (battle?.game?.backToLobby) battle.game.backToLobby()
		else if (battle?.game?.ui?.showLobby) battle.game.ui.showLobby()
		else this.scene.start('SonMonPreviewScene')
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

		let nearest = null
		let bestDist = Infinity
		for (const item of this.interactables) {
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
