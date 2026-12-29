import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	attachGroundQuestTrail,
	attachLivingWaterEffects,
	updateHeroDirectionalState,
	getBuildingDef,
	ZONE_FRAMING_KIT,
	addLivingWaterfall,
	addGrandPortal,
	addWarmGlow,
	createAnimatedProp,
	registerWindFlora,
	populateZoneNpcsAndSecrets,
	spawnZoneBuildingsAndExpansion,
	preloadGrandAssets,
	buildZoneExclusions,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	preloadOpenWorldAssets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
	HERO_MAP_SCALE,
} from './MapNavigation'
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager'
import { ZONE_SUBZONES, getZoneRoads, getZoneCourtyards, getZoneRivers } from '../data/subzones'
import { WORLD_EXPANSION } from '../data/worldExpansion'
import { playZoneIntroCutscene } from '../ui/cutscenes'
import { preloadHoNguyetAssets, attachHoNguyetSystem, getHoNguyetTarget } from './HoNguyetSecretModule'
import audio from '../audio'
import { HEROES } from '../characters'
import { GAME_W, GAME_H } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'

const WORLD_W = OW_WORLD_W
const WORLD_H = OW_WORLD_H
const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 }

export default class TangKinhCacScene extends Phaser.Scene {
	constructor() {
		super('TangKinhCacScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[TangKinhCac] lỗi tải asset: ${file.url}`))
		const ts = SAMPLE_ASSETS.tilesets.tang_kinh_cac_tiles
		this.load.image(ts.key, ts.path)
		preloadOpenWorldAssets(this)
		for (const key of [
			'bookshelf_ancient', 'reading_desk', 'scroll_stand', 'lantern_wood',
			'incense_burner', 'book_stack', 'bonsai_pot', 'lotus_pad', 'koi_fish', 'portal_gate',
			'tk_prop_ke_sach', 'tk_prop_ke_xoay', 'tk_prop_ban_doc', 'tk_prop_ho_sen',
			'tk_prop_den_go', 'tk_prop_lu_huong', 'tk_prop_chong_sach', 'tk_prop_thang', 'tk_prop_ruong_vang',
			'tk_str_gate_read', 'tk_str_screen', 'tk_str_gate_secret',
			'tk_str_shelf_tall', 'tk_str_shelf_arch', 'tk_str_rail_h', 'tk_str_rail_v',
			'tk_dec_bonsai_pine', 'tk_dec_bonsai_plum', 'tk_dec_bamboo_pot',
			'tk_dec_carpet_roll', 'tk_dec_book_pile', 'tk_dec_tea_table',
			'tk_dec_lantern_tall', 'tk_dec_lantern_hang', 'tk_dec_incense', 'tk_dec_courtyard_bamboo',
			'lm_wf_mossy', 'lm_rockery', 'lm_pond_koi', 'lm_tree_willow', 'lm_pergola_flower', 'lm_statue_lion', 'lm_stele_lore',
			'bamboo_pavilion', 'lm_gazebo', 'spirit_herb', 'mv_flora_banner',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		preloadGrandAssets(this, ['grand_tk_imperial_hall', 'grand_tk_water_pavilion', 'grand_tk_secret_vault', 'grand_tk_bridge'])
		preloadHeroSpritesheets(this)
		preloadHoNguyetAssets(this)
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
		this.cullables = []

		const sz = ZONE_SUBZONES.tang_kinh_cac
		const h0 = sz[0].teleport // (4704, 5824) Tiền Sảnh Thủ Thư
		const h1 = sz[1].teleport // (6400, 4544) Gian Đông Kệ Sách Cổ
		const h2 = sz[2].teleport // (6496, 5824) Gian Tây Bàn Chép Kinh
		const h3 = sz[3].teleport // (6464, 7200) Sân Trong Hồ Sen & Thác Non Bộ
		const h4 = sz[4].teleport // (8384, 5792) Tầng Mật Kinh Văn
		const kit = ZONE_FRAMING_KIT.tang_kinh_cac

		const sx = this.spawnPos?.x ?? h0.x
		const sy = this.spawnPos?.y ?? (h0.y + 112)

		// 1. ChunkManager 16K × 12K — sân gỗ chữ nhật sạch, đường trục, 2 kênh ngọc + cầu hành lang
		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'tang_kinh_cac',
			seed: 303,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'tang_kinh_cac_tiles',
			tiles: kit.tiles,
			curbColor: kit.curbColor,
			curbOuterColor: kit.curbOuterColor,
			floraKeys: [
				'tk_dec_bonsai_pine', 'tk_dec_bonsai_plum', 'tk_dec_bamboo_pot',
				'tk_dec_courtyard_bamboo', 'tk_dec_lantern_tall', 'tk_dec_book_pile',
				'lm_tree_willow', 'var_tree_maple_gold', 'var_bush_blossom',
			],
			cliffKeys: ['ow_wall_ruin', 'var_cliff_moss_a', 'var_cliff_moss_b', 'var_cliff_bamboo_rock'],
			subzones: sz,
			courtyards: getZoneCourtyards('tang_kinh_cac'),
			roads: getZoneRoads('tang_kinh_cac'),
			rivers: getZoneRivers('tang_kinh_cac'),
			exclusions: buildZoneExclusions('tang_kinh_cac'),
			ridgeLines: [],
			density: 9,
		})

		// 2. VFX pixelfx
		if (!this.anims.exists('sm_halo')) {
			this.anims.create({ key: 'sm_halo', frames: this.anims.generateFrameNames('vfx_halo', { prefix: 'halo ', start: 0, end: 34 }), frameRate: 18, repeat: -1 })
		}
		if (!this.anims.exists('sm_gate_circle')) {
			this.anims.create({ key: 'sm_gate_circle', frames: this.anims.generateFrameNames('vfx_magic-circle-cast', { prefix: 'magic-circle-cast ', start: 28, end: 72 }), frameRate: 18, repeat: -1 })
		}

		// Bụi vàng li ti theo màn hình
		if (!this.textures.exists('tkc_gold_dust')) {
			const g = this.make.graphics({ add: false })
			g.fillStyle(0xffe8a3, 1)
			g.fillCircle(2, 2, 2)
			g.generateTexture('tkc_gold_dust', 4, 4)
			g.destroy()
		}
		this.add.particles('tkc_gold_dust').setDepth(950).createEmitter({
			x: { min: 0, max: GAME_W }, y: { min: 80, max: GAME_H - 60 },
			speedX: { min: 6, max: 18 }, speedY: { min: -14, max: -4 },
			lifespan: 6000, frequency: 280, maxParticles: 24, scale: { min: 0.5, max: 1.1 }, alpha: { start: 0.55, end: 0 },
		}).setScrollFactor(0)

		// 3. Phân khu 1 (h0): Tiền Sảnh + cổng lớn 4 khung về Trúc Lâm (trên mép sân Tây)
		const gateTL = { x: sz[0].courtyard.x0 + 170, y: h0.y }
		addGrandPortal(this, { x: gateTL.x, y: gateTL.y, texKey: 'portal_grand_jade', tint: 0x6eee96, scale: 0.92, label: '🎋 Cổng về Trúc Lâm', prompt: '[E] hoặc Click: Dịch chuyển về Trúc Lâm', onTrigger: () => this.goToTrucLam() })

		// 4. Kệ sách cổ Gian Đông & Mật Thất Kinh Văn (đọc tọa độ từ WORLD_EXPANSION!)
		const bShelfN = getBuildingDef('tang_kinh_cac', 'tk_shelf_n')
		const bVault = getBuildingDef('tang_kinh_cac', 'tk_secret_vault')
		const bInk = getBuildingDef('tang_kinh_cac', 'tk_ink_shop')
		const shelves = [
			{ x: bShelfN.x, y: bShelfN.y, label: '📖 Gian Đông · Bí Kíp Cổ Bắc' },
		]
		for (const s of shelves) {
			addContactShadow(this, s.x, s.y - 4, 118, 24, s.y - 6)
			const spr = this.add.image(s.x, s.y, 'bookshelf_ancient').setOrigin(0.5, 1).setDepth(s.y)
			this.cullables.push(spr)
			this.colliders.push({ x: s.x, y: s.y - 10, hw: 50, hh: 18 })
			this.addInteractable({ id: `shelf_${s.x}_${s.y}`, x: s.x, y: s.y, radius: 110, label: s.label, prompt: '[E] hoặc Click: Đọc Bí Kíp Cổ Ngữ (Reading)', ringColor: 0x5ec8ff, sprite: spr, onTrigger: () => this.openReading() })
		}
		if (this.textures.exists('grand_tk_secret_vault')) {
			const vx = bVault.x, vy = bVault.y
			addContactShadow(this, vx, vy - 4, 340, 58, vy - 6)
			const vSpr = this.add.image(vx, vy, 'grand_tk_secret_vault').setOrigin(0.5, 1).setScale(1.12).setDepth(vy)
			this.cullables.push(vSpr)
			this.colliders.push({ x: vx, y: vy - 18, hw: 132, hh: 48 })
			this.addInteractable({ id: 'tk_vault_read', x: vx, y: vy + 88, radius: 145, label: '🏛 Mật Thất Kinh Văn', prompt: '[E] hoặc Click: Mở Cổ Thư Tầng Mật', ringColor: 0xfbbf24, sprite: vSpr, onTrigger: () => this.openReading() })
		}

		// 5. Gian Tây (h2): Bàn đọc Cổ Ngữ đối xứng hai bên trục sân
		for (const dx of [-130, 130]) {
			const dk = { x: h2.x + dx, y: h2.y - 40 }
			addContactShadow(this, dk.x, dk.y - 4, 128, 26, dk.y - 6)
			const spr = this.add.image(dk.x, dk.y, 'reading_desk').setOrigin(0.5, 1).setDepth(dk.y)
			this.cullables.push(spr)
			this.colliders.push({ x: dk.x, y: dk.y - 10, hw: 56, hh: 18 })
			this.add.sprite(dk.x, dk.y - 48, 'vfx_halo').setScale(1.05, 0.5).setAlpha(0.36).setTint(0x7fe3ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(dk.y + 1).play('sm_halo')
			this.addInteractable({ id: `desk_${dk.x}`, x: dk.x, y: dk.y, radius: 115, label: '📜 Bàn Đọc Cổ Ngữ', prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)', ringColor: 0xffd24a, sprite: spr, onTrigger: () => this.openReading() })
		}

		// 6b. Kênh Hồ Sen THẬT dưới chân Cầu Hành Lang Hồ Sen (6464, 7440) — đảm bảo 100% cầu đều có nước bên dưới!
		const brX = 6464, brY = 7440
		const canal = this.add.graphics().setDepth(4)
		canal.fillStyle(0x5b5245, 0.94)
		canal.fillRoundedRect(brX - 224, brY - 96, 448, 192, 24)
		canal.fillStyle(0x1d6870, 0.98)
		canal.fillRoundedRect(brX - 210, brY - 82, 420, 164, 18)
		canal.fillStyle(0x359191, 0.88)
		canal.fillRoundedRect(brX - 188, brY - 64, 376, 128, 14)
		this.cullables.push(canal)
		if (this.textures.exists('lotus_pad')) {
			for (const [lx, ly] of [[brX - 150, brY - 46], [brX + 152, brY + 42], [brX - 140, brY + 44], [brX + 148, brY - 44]]) {
				const p = this.add.image(lx, ly, 'lotus_pad').setOrigin(0.5, 0.5).setScale(0.76).setDepth(5)
				registerWindFlora(this, p, { mode: 'bob', baseY: ly, amp: 2.5, freq: 1.6 })
			}
		}
		if (this.textures.exists('vid_pink_lotus')) {
			for (const [lx, ly, sc] of [[brX - 168, brY - 12, 0.92], [brX + 166, brY + 10, 0.88]]) {
				const fl = this.add.image(lx, ly, 'vid_pink_lotus').setScale(sc).setDepth(5.2)
				registerWindFlora(this, fl, { mode: 'bob', baseY: ly, amp: 2.0, freq: 1.4 })
			}
		}
		this.spawnJumpingKoi(brX - 145, brY, 900)
		this.spawnJumpingKoi(brX + 145, brY, 2100)
		// Va chạm mặt nước 2 bên thân cầu (giữ lối đi trên cầu thông thoáng!)
		this.colliders.push({ x: brX - 155, y: brY, hw: 55, hh: 78, isWater: true }, { x: brX + 155, y: brY, hw: 55, hh: 78, isWater: true })

		// 6. Thác Non Bộ & Hồ Sen tự nhiên đặt NGOÀI mép Nam sân South (kèm va chạm nước isWater!)
		const wfX = 6920
		const wfY = sz[3].courtyard.y1 + 170
		addLivingWaterfall(this, { x: wfX, y: wfY, texKey: this.textures.exists('wf_grand_jade') ? 'wf_grand_jade' : 'lm_wf_mossy', scale: this.textures.exists('wf_grand_jade') ? 0.88 : 1.24, foamColor: 0xe0f2fe, wide: true, zoneKey: 'tang_kinh_cac' })
		addWarmGlow(this, h0.x + 196, h0.y - 120, 68, 0xffc86b, 0.25)
		addWarmGlow(this, h2.x, h2.y + 40, 72, 0xffc86b, 0.24)
		if (this.textures.exists('lm_pond_koi')) createAnimatedProp(this, wfX, wfY + 48, 'lm_pond_koi', { originX: 0.5, originY: 0.5, scale: 1.08, depth: 5 })
		this.spawnJumpingKoi(wfX - 28, wfY + 42, 400)
		this.spawnJumpingKoi(wfX + 28, wfY + 48, 1500)
		for (const [lx, ly] of [[wfX - 64, wfY + 24], [wfX + 64, wfY + 26], [wfX, wfY + 72]]) {
			const pad = this.add.image(lx, ly, 'lotus_pad').setOrigin(0.5, 0.6).setScale(0.85).setDepth(ly)
			registerWindFlora(this, pad, { mode: 'bob', baseY: ly, amp: 3, freq: 1.7 })
		}

		// 7. Cổng lớn 4 khung sang Tuyết Sơn (đặt gọn trên mép Đông sân East)
		const gateTS = { x: sz[4].courtyard.x1 - 170, y: h4.y }
		addGrandPortal(this, { x: gateTS.x, y: gateTS.y, texKey: 'portal_grand_gold', tint: 0x88d8ff, scale: 0.92, label: '❄ Cổng Tuyết Sơn', prompt: '[E] hoặc Click: Dịch chuyển sang Tuyết Sơn', onTrigger: () => this.goToTuyetSon() })

		// 8. Điểm nhấn trang trí bám cửa & đối xứng trên sân
		const tkDecor = [
			{ key: 'lm_statue_lion', x: h0.x - 196, y: 5624, scale: 0.9, hw: 24, hh: 12, col: true },
			{ key: 'lm_statue_lion', x: h0.x + 196, y: 5624, scale: 0.9, hw: 24, hh: 12, col: true, flip: true },
			{ key: 'tk_str_screen', x: bInk.x, y: bInk.y, scale: 1.06, hw: 90, hh: 22, col: true },
			{ key: 'tk_dec_tea_table', x: h2.x, y: h2.y + 120, scale: 0.98, hw: 36, hh: 16, col: true },
			{ key: 'tk_dec_incense', x: h0.x, y: 5668, scale: 0.96, hw: 22, hh: 12, col: true },
			{ key: 'tk_dec_bonsai_pine', x: h0.x - 216, y: 5920, scale: 0.92, hw: 26, hh: 14, col: true },
			{ key: 'tk_dec_bonsai_plum', x: h0.x + 216, y: 5920, scale: 0.92, hw: 24, hh: 14, col: true },
		]
		for (const d of tkDecor) {
			if (!this.textures.exists(d.key)) continue
			addContactShadow(this, d.x, d.y - 2, d.hw * 2.1, 16, d.y - 3)
			const spr = createAnimatedProp(this, d.x, d.y, d.key, { scale: d.scale, flipX: Boolean(d.flip), depth: d.y })
			if (d.key === 'tk_dec_lantern_tall' && spr) registerWindFlora(this, spr, { mode: 'lantern', amp: 0.04 })
			if (/bonsai/i.test(d.key) && spr) registerWindFlora(this, spr, { amp: 0.025 })
			if (d.col) this.colliders.push({ x: d.x, y: d.y - 8, hw: d.hw, hh: d.hh })
		}

		// 9. Nhân vật + Camera + HUD + Minimap + Ngự Kiếm
		const kk = resolveHeroAvatar(this)
		this.avatarCfg = kk
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		this.playerShadow = addContactShadow(this, sx, sy + 2, 48, 15, sy - 1)
		this.player = this.add.sprite(sx, sy, kk.key, 0).setOrigin(0.5, 1).setScale(HERO_MAP_SCALE).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		this.player.play(kk.anims.idle.key)
		this.playerLabel = this.add.text(sx, sy + 8, activeHero.name, { font: 'bold 14px "Noto Serif", serif', color: '#9ee7ff', backgroundColor: '#101721cc', padding: { x: 8, y: 2 } }).setOrigin(0.5, 0).setDepth(sy + 10)
		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).startFollow(this.player, true, 0.1, 0.1)

		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'tang_kinh_cac', zoneName: '📚 Tàng Kinh Các · Hồ Nguyệt' })
		this.promptText = this.add.text(GAME_W / 2, 692, '', { font: 'bold 16px "Noto Serif", serif', color: '#fff6d6', backgroundColor: '#24150cee', padding: { x: 14, y: 7 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(1005).setVisible(false).setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => { if (this.activeInteractable) this.activeInteractable.onTrigger() })
		this.noticeText = this.add.text(GAME_W / 2, 108, '', { font: 'bold 16px "Noto Serif", serif', color: '#bae6fd', backgroundColor: '#0e1722e8', padding: { x: 16, y: 8 } }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(2450).setVisible(false)

		const backBtn = this.add.text(GAME_W - 20, 12, '⛩ Về Sảnh', { font: 'bold 13px "Noto Serif", serif', color: '#ffe3a0', backgroundColor: '#1B1E2B', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true })
		backBtn.on('pointerdown', () => this.exitToLobby())

		attachSubzoneSystem(this, 'tang_kinh_cac')
		attachLivingWaterEffects(this, 'tang_kinh_cac')
		attachMapPerformanceAndSprint(this, { baseSpeed: 260, sprintMult: 1.75, swordMult: 3.5 })
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W, worldH: WORLD_H, currentKey: 'TangKinhCacScene',
			features: sz.map((s, idx) => ({
				x: s.teleport.x - 360, y: s.teleport.y - 300, w: 720, h: 600,
				color: [0xf59e0b, 0x38bdf8, 0xb45309, 0x0ea5e9, 0xef4444][idx] || 0xf59e0b, alpha: 0.45,
			})),
			portals: [
				{ x: gateTL.x, y: gateTL.y, color: 0x34d399 },
				{ x: gateTS.x, y: gateTS.y, color: 0x38bdf8 },
			],
		})

		// Mở rộng Tàng Kinh Các: 13 công trình, 11 NPC bám công trình, sân gỗ chữ nhật & vệt sáng vàng
		spawnZoneBuildingsAndExpansion(this, 'tang_kinh_cac', { colliderMode: 'center' })
		attachHoNguyetSystem(this)
		attachGroundQuestTrail(this, 'tang_kinh_cac', () => {
			const hnT = getHoNguyetTarget()
			if (hnT) return hnT
			return { x: h4.x, y: h4.y, label: 'Tầng Mật Kinh Văn' }
		})

		// Quái tuần tra chỉ đặt NGOÀI mọi khu an toàn (đã gỡ khỏi tk_east_wing!) & tại Tầng Mật
		spawnPatrolMonsters(this, 'tang_kinh_cac', WORLD_EXPANSION.tang_kinh_cac.patrolSpots)
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'tang_kinh_cac',
			npcs: [
				{ id: 'tk_an', name: 'Thủ thư An', imgKey: 'tk_npc_thuthu_s', x: h0.x + 90, y: h0.y - 35, action: 'sit_read', dialog: '📚 Thủ thư An: "Mỗi đêm mất thêm một kệ chữ. Giúp ta sắp lại sách quá hạn nhé!"', event: 'tk_overdue_done' },
				{ id: 'tk_tieu_dong', name: 'Tiểu đồng', imgKey: 'tk_npc_tieudong_s', x: h1.x - 120, y: h1.y + 20, action: 'sweep', dialog: '🕯 Tiểu đồng: "Suỵt! Đừng đánh thức những cuộn kinh cổ đang ngủ trên Tầng Mật."' },
				{ id: 'tk_lao_chep', name: 'Lão chép kinh', imgKey: 'tk_npc_laochep_s', x: h2.x + 160, y: h2.y + 20, action: 'sit_read', dialog: '🖋 Lão chép kinh: "Mang nghiên mực quý từ Gian Tây cho ta, ta đổi đồ tốt cho!"', event: 'tk_ink_done' },
				{ id: 'tk_vu', name: 'Học giả Vũ', imgKey: 'tk_npc_hocgia_s', x: h2.x - 120, y: h2.y + 90, action: 'sit_read', dialog: '📖 Học giả Vũ: "Đọc chậm thôi — nghĩa thực sự nằm trong 2 dòng câu hỏi!"', event: 'tk_read_done' },
				{ id: 'tk_ba_quet', name: 'Bà quét sân', imgKey: 'tk_npc_baquet_s', x: h1.x + 60, y: h1.y - 50, flip: true, action: 'sweep', dialog: '🧹 Bà quét sân: "Bí mật à? Kệ thứ ba ở Gian Đông biết xoay đấy… thử tìm xem!"' },
			],
			chests: [
				{ id: 'tk_chest_1', x: h1.x - 240, y: h1.y - 40, imgKey: 'tk_prop_ruong_vang', label: 'Rương Gian Đông', coins: 90, xp: 55, event: 'tk_pages_done', msg: '📦 Tìm thấy 8 Trang rơi & 90 💎!' },
				{ id: 'tk_chest_2', x: h2.x + 240, y: h2.y - 60, imgKey: 'tk_prop_ruong_vang', label: 'Rương Gian Tây', coins: 120, xp: 70, msg: '💎 Mở Rương Gian Tây! +120 💎 · +70 KN' },
				{ id: 'tk_chest_hidden', x: h1.x + 190, y: h1.y - 165, imgKey: 'tk_prop_ruong_vang', label: 'Ngách ẩn Kệ thứ ba', coins: 220, xp: 110, msg: '✨ Xoay kệ thứ ba! Nhận 220 💎 & bí kíp Cổ Ngữ.' },
			],
		})

		audio.playBgm('tang_kinh_cac')
		playZoneIntroCutscene('tang_kinh_cac')
	}

	spawnJumpingKoi(x, y, initialDelay = 400) {
		const koi = this.add.image(x, y, 'koi_fish').setOrigin(0.5, 0.5).setScale(0.75).setAlpha(0).setDepth(y + 10)
		const splash = (sx, sy) => {
			const ring = this.add.ellipse(sx, sy + 6, 22, 8, 0xffffff, 0).setDepth(sy + 4)
			ring.setStrokeStyle(2, 0xd8f8ff, 0.75)
			this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 2.4, alpha: 0, duration: 750, ease: 'Cubic.out', onComplete: () => ring.destroy() })
		}
		const jumpOnce = () => {
			if (!this.scene.isActive('TangKinhCacScene')) return
			const dir = Math.random() < 0.5 ? 1 : -1
			koi.setPosition(x - dir * 18, y + 6).setFlipX(dir < 0).setAngle(-dir * 25).setAlpha(1)
			splash(x - dir * 18, y)
			this.tweens.add({
				targets: koi, x: x + dir * 18, angle: dir * 35, duration: 780, ease: 'Linear',
				onComplete: () => { koi.setAlpha(0); splash(x + dir * 18, y); this.time.delayedCall(2200 + Math.random() * 2400, jumpOnce) },
			})
			this.tweens.add({ targets: koi, y: y - 46, duration: 390, yoyo: true, ease: 'Sine.out' })
		}
		this.time.delayedCall(initialDelay, jumpOnce)
	}

	addInteractable(cfg) {
		const ring = this.add.ellipse(cfg.x, cfg.y + 2, 72, 22, cfg.ringColor, 0.2).setDepth(10)
		ring.setStrokeStyle(2, cfg.ringColor, 0.8)
		if (cfg.label) {
			const tag = this.add.text(cfg.x, cfg.y - (cfg.id.startsWith('desk_') ? 112 : 172), cfg.label, { font: 'bold 13px "Noto Serif", serif', color: '#fff2d6', backgroundColor: '#180e08cc', padding: { x: 7, y: 3 } }).setOrigin(0.5, 1).setDepth(cfg.y + 30).setVisible(false).setInteractive({ useHandCursor: true })
			tag.on('pointerdown', () => cfg.onTrigger())
			cfg.labelObj = tag
			if (cfg.sprite) {
				cfg.sprite.on('pointerover', () => tag.setVisible(true))
				cfg.sprite.on('pointerout', () => { if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, cfg.x, cfg.y) > 165) tag.setVisible(false) })
			}
		}
		if (cfg.sprite) {
			cfg.sprite.setInteractive({ useHandCursor: true })
			cfg.sprite.on('pointerdown', () => cfg.onTrigger())
		}
		this.interactables.push(cfg)
	}

	overlapsCollider(x, y) {
		if (x < BOUNDS.minX || x > BOUNDS.maxX || y < BOUNDS.minY || y > BOUNDS.maxY) return true
		const ignoreWater = Boolean(this.isFlyingSword)
		if (this.chunkManager?.overlapsCollider(x, y, PLAYER_HALF_W, PLAYER_HALF_H, { ignoreWater })) return true
		for (const c of this.colliders) {
			if (ignoreWater && c.isWater) continue
			if (Math.abs(x - c.x) < PLAYER_HALF_W + c.hw && Math.abs(y - c.y) < PLAYER_HALF_H + c.hh) return true
		}
		return false
	}

	moveWithCollision(dx, dy) {
		if (dx !== 0 && !this.overlapsCollider(this.player.x + dx, this.player.y)) this.player.x += dx
		if (dy !== 0 && !this.overlapsCollider(this.player.x, this.player.y + dy)) this.player.y += dy
	}

	showNotice(msg) {
		if (!this.noticeText) return
		this.noticeText.setText(msg).setVisible(true)
		if (this.noticeTimer) this.noticeTimer.remove()
		this.noticeTimer = this.time.delayedCall(2600, () => this.noticeText?.setVisible(false))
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
		const dt = Math.min(delta, 100) / 1000
		let vx = 0
		let vy = 0
		if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1
		if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1
		if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1
		if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1

		const moving = vx !== 0 || vy !== 0
		const animKey = moving ? this.avatarCfg.anims.walk.key : this.avatarCfg.anims.idle.key
		if (this.player.anims.currentAnim?.key !== animKey) this.player.play(animKey)

		if (moving) {
			const len = Math.hypot(vx, vy)
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 260
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt)
		}

		updateHeroDirectionalState(this, vx, vy, performance.now())
		this.__hoNguyetUpdate?.(dt)

		let nearest = null
		let bestDist = Infinity
		for (const item of this.interactables) {
			if (item.collected) continue
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y)
			if (item.labelObj) item.labelObj.setVisible(d <= 165)
			if (d <= item.radius && d < bestDist) { bestDist = d; nearest = item }
		}
		this.activeInteractable = nearest
		const ePressed = Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)
		if (nearest) {
			this.promptText.setText(nearest.prompt).setVisible(true)
			if (ePressed) nearest.onTrigger()
		} else this.promptText.setVisible(false)
	}
}
