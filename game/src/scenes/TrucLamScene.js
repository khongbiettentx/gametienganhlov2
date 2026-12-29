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
	registerCullableEmitter,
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
	NPC_MAP_SCALE,
} from './MapNavigation'
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager'
import { ZONE_SUBZONES, getZoneRoads, getZoneCourtyards, getZoneRivers } from '../data/subzones'
import { WORLD_EXPANSION } from '../data/worldExpansion'
import { HEROES } from '../characters'
import { GAME_W } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import progress from '../progress'
import quests from '../quests'
import { storyProgress, playZoneIntroCutscene } from '../ui/cutscenes'
import { openNpcDialogue } from '../ui/npcDialogue'
import { preloadTrucLamSecretAssets, attachTrucLamSecretSystem, getTrucLamSecretTarget } from './TrucLamSecretModule'

const WORLD_W = OW_WORLD_W
const WORLD_H = OW_WORLD_H
const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 }

export default class TrucLamScene extends Phaser.Scene {
	constructor() {
		super('TrucLamScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[TrucLam] lỗi tải asset: ${file.url}`))
		const ts = SAMPLE_ASSETS.tilesets.truc_lam_tiles
		this.load.image(ts.key, ts.path)
		preloadOpenWorldAssets(this)
		for (const key of [
			'bamboo_dense', 'bamboo_cluster', 'bamboo_pavilion',
			'lang_truc_nha_1', 'lang_truc_nha_2', 'lang_truc_gieng', 'lang_truc_sap_cho',
			'lantern_wood', 'incense_burner', 'ancient_stele', 'wooden_bridge', 'spirit_herb', 'koi_fish', 'portal_gate',
			'tl_prop_xuong_giay', 'tl_prop_choi_cau', 'tl_prop_rao_tre', 'tl_prop_bien_den',
			'tl_prop_chum_vai', 'tl_prop_xe_day', 'tl_prop_ruong_rau', 'tl_prop_ruong_dong', 'tl_prop_ruong_mo',
			'tl_prop_bia_vo', 'tl_prop_lau_say', 'tl_prop_dieu', 'tl_critter_ga', 'tl_critter_buom',
			'tl_str_gate_village', 'tl_str_gate_monster', 'tl_str_gate_boss',
			'tl_str_fence_h', 'tl_str_fence_v', 'tl_str_fence_corner', 'tl_str_bridge_v2',
			'tl_flora_bamboo_tall', 'tl_flora_bamboo_med', 'tl_flora_shoots', 'tl_flora_banyan',
			'tl_flora_stump', 'tl_flora_fern', 'tl_flora_shrub', 'tl_flora_flowers',
			'tl_flora_mushrooms', 'tl_flora_reeds', 'tl_flora_grass', 'tl_flora_rock_lg', 'tl_flora_rock_md', 'tl_flora_pebbles',
			'tl_fg_canopy_a', 'tl_fg_canopy_b', 'tl_clump_fern_flowers', 'tl_clump_reeds_pebbles', 'tl_leaf_carpet',
			'lm_wf_mossy', 'lm_pond_koi', 'lm_bridge_stone',
			'lm_tree_willow', 'lm_tree_cliff_pine', 'lm_gazebo', 'lm_stele_lore', 'lm_flower_garden',
			'mv_flora_banner',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		preloadGrandAssets(this, ['grand_tl_shrine', 'grand_tl_teahouse', 'grand_tl_stilt_house', 'grand_tl_bridge'])
		for (const npcKey of [
			'tl_npc_thogiay_s', 'tl_npc_ongcauca_s', 'tl_npc_bena_s',
			'tl_npc_beti_s', 'tl_npc_linhgac_s', 'tl_npc_lukhach_s',
		]) {
			if (SAMPLE_ASSETS.npcStand?.[npcKey]) this.load.image(npcKey, SAMPLE_ASSETS.npcStand[npcKey])
		}
		for (const npcKey of ['thon_truong', 'tieu_thuong', 'su_phu']) {
			const cfg = SAMPLE_ASSETS.spritesheets[npcKey]
			this.load.spritesheet(cfg.key, cfg.path, { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight })
		}
		preloadHeroSpritesheets(this)
		preloadTrucLamSecretAssets(this)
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
		this.butterflies = []
		this.herbsCollected = 0
		this.totalHerbs = 9

		const sz = ZONE_SUBZONES.truc_lam
		const h0 = sz[0].teleport // (4512, 5792) Làng Trúc
		const h1 = sz[1].teleport // (6400, 4544) Rừng Trúc Sâu
		const h2 = sz[2].teleport // (6496, 5824) Suối Ngọc & Thác Đổ
		const h3 = sz[3].teleport // (6464, 7200) Đầm Sương Độc
		const h4 = sz[4].teleport // (8384, 5792) Miếu Cổ Trúc Yêu Vương
		const kit = ZONE_FRAMING_KIT.truc_lam
		this.hubs = { h0, h1, h2, h3, h4 }

		const sx = this.spawnPos?.x ?? h0.x
		const sy = this.spawnPos?.y ?? (h0.y + 128)

		// 1. ChunkManager 16K × 12K — sân gạch chữ nhật sạch, đường trục liên thông, 2 sông ngọc + cầu tre
		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'truc_lam',
			seed: 202,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'truc_lam_tiles',
			tiles: kit.tiles,
			curbColor: kit.curbColor,
			curbOuterColor: kit.curbOuterColor,
			floraKeys: [
				'tl_flora_bamboo_tall', 'tl_flora_bamboo_med', 'tl_flora_banyan', 'tl_flora_fern',
				'tl_flora_shrub', 'tl_flora_flowers', 'tl_flora_mushrooms', 'tl_flora_grass',
				'tl_clump_fern_flowers', 'bamboo_dense', 'bamboo_cluster',
				'var_bamboo_arch', 'var_bush_blossom',
			],
			cliffKeys: ['ow_cliff_rock', 'var_cliff_moss_a', 'var_cliff_moss_b', 'var_cliff_bamboo_rock', 'var_cliff_flower_rock'],
			subzones: sz,
			courtyards: getZoneCourtyards('truc_lam'),
			roads: getZoneRoads('truc_lam'),
			rivers: getZoneRivers('truc_lam'),
			exclusions: buildZoneExclusions('truc_lam'),
			ridgeLines: [],
			density: 11,
		})

		// 2. VFX pixelfx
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

		// 3. Làng Trúc (h0), Rừng Trúc Sâu (h1), Suối Ngọc (h2), Đầm Sương (h3), Miếu Boss (h4)
		this.buildLangTrucCorner(h0, h2)
		this.buildChestsAndSecrets(h1, h2, h3, h4)

		// Miếu Cổ Trúc Yêu Vương nguy nga phủ rêu ở h4 (đọc tọa độ từ WORLD_EXPANSION!)
		const bShrine = getBuildingDef('truc_lam', 'tl_boss_shrine')
		const shrineKey = this.textures.exists('grand_tl_shrine') ? 'grand_tl_shrine' : 'bamboo_pavilion'
		addContactShadow(this, bShrine.x, bShrine.y - 2, 290, 54, bShrine.y - 4)
		const pav = this.add.image(bShrine.x, bShrine.y, shrineKey).setOrigin(0.5, 1).setScale(1.12).setDepth(bShrine.y)
		this.cullables.push(pav)
		this.colliders.push({ x: bShrine.x, y: bShrine.y - 24, hw: 118, hh: 46 })
		this.addInteractable({
			id: 'rest_pavilion',
			x: bShrine.x,
			y: bShrine.y + 88,
			radius: 140,
			label: '🏯 Miếu Cổ Trúc Yêu Vương',
			prompt: '[E] hoặc Click: Tĩnh tọa hồi phục tinh thần',
			ringColor: 0x9ee7ff,
			sprite: pav,
			onTrigger: () => this.showNotice('🌿 Gió trúc thổi mát rượi — tinh thần trở nên minh mẫn!'),
		})

		// Thác nước Suối Ngọc tự nhiên (vách đá + hồ rêu) đặt NGOÀI mép Bắc sân Center (trên nền cỏ!)
		const wfX = 7060
		const wfY = sz[2].courtyard.y0 - 150
		addLivingWaterfall(this, { x: wfX, y: wfY, texKey: this.textures.exists('wf_grand_jade') ? 'wf_grand_jade' : 'lm_wf_mossy', scale: this.textures.exists('wf_grand_jade') ? 0.88 : 1.32, foamColor: 0xe0f2fe, wide: true, zoneKey: 'truc_lam' })
		this.spawnJumpingKoi(wfX, wfY + 42, 500)
		if (this.textures.exists('lm_pond_koi')) createAnimatedProp(this, wfX, wfY + 48, 'lm_pond_koi', { originX: 0.5, originY: 0.5, scale: 1.05, depth: 5 })

		// 4. Cổng dịch chuyển lớn 2 chiều đặt gọn trong sân Làng Trúc (tách xa 8 mái nhà!) & Miếu Cổ
		const gateSM = { x: h0.x + 220, y: h0.y - 256 }
		addGrandPortal(this, { x: gateSM.x, y: gateSM.y, texKey: 'portal_grand_jade', tint: 0x5ec8ff, scale: 0.92, label: '⛩ Cổng về Sơn Môn', prompt: '[E] hoặc Click: Dịch chuyển về Sơn Môn', onTrigger: () => this.goToSonMon() })

		const gateTK = { x: sz[4].courtyard.x1 - 180, y: h4.y }
		addGrandPortal(this, { x: gateTK.x, y: gateTK.y, texKey: 'portal_grand_gold', tint: 0xffd24a, scale: 0.92, label: '📚 Cổng Tàng Kinh Các', prompt: '[E] hoặc Click: Tiến vào Tàng Kinh Các', onTrigger: () => this.goToTangKinhCac() })

		// 5. 9 bụi Linh Thảo trải khắp Rừng Trúc Sâu, Suối Ngọc & Đầm Sương
		const herbSpots = [
			{ id: 'herb_1', x: h0.x + 310, y: h0.y - 180 },
			{ id: 'herb_2', x: h1.x - 120, y: h1.y + 150 },
			{ id: 'herb_3', x: h1.x + 150, y: h1.y - 120 },
			{ id: 'herb_4', x: h1.x + 260, y: h1.y + 80 },
			{ id: 'herb_5', x: h2.x + 240, y: h2.y - 160 },
			{ id: 'herb_6', x: h2.x + 210, y: h2.y + 180 },
			{ id: 'herb_7', x: h3.x - 180, y: h3.y - 140 },
			{ id: 'herb_8', x: h3.x + 110, y: h3.y + 140 },
			{ id: 'herb_9', x: h4.x - 140, y: h4.y + 190 },
		]
		for (const hb of herbSpots) {
			const spr = this.add.image(hb.x, hb.y, 'spirit_herb').setOrigin(0.5, 1).setDepth(hb.y)
			this.tweens.add({ targets: spr, y: hb.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.cullables.push(spr)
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
					item.ring?.destroy()
					this.herbsCollected++
					progress.reward(10, 10)
					this.refreshHud()
					this.showNotice(`🌿 Đã thu thập Linh Thảo (${this.herbsCollected}/${this.totalHerbs})! +10 KN · +10 💎`)
				},
			}
			this.addInteractable(item)
		}

		// 6. Lá trúc rơi nhẹ theo gió
		if (!this.textures.exists('tl_bamboo_leaf')) {
			const g = this.make.graphics({ add: false })
			g.fillStyle(0xffffff, 1)
			g.fillEllipse(8, 3, 14, 5)
			g.generateTexture('tl_bamboo_leaf', 16, 6)
			g.destroy()
		}
		this.add.particles('tl_bamboo_leaf').setDepth(950).createEmitter({
			x: { min: 0, max: GAME_W + 180 },
			y: -16,
			speedX: { min: -55, max: -20 },
			speedY: { min: 28, max: 62 },
			rotate: { start: 0, end: 240 },
			lifespan: 9500,
			frequency: 360,
			maxParticles: 28,
			scale: { min: 0.65, max: 1.05 },
			alpha: { start: 0.72, end: 0.15 },
			tint: [0x6ca058, 0x86b86e, 0xa8ad68],
		}).setScrollFactor(0)

		// 7. Nhân vật + Camera bám 16K
		const kk = resolveHeroAvatar(this)
		this.avatarCfg = kk
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		this.playerShadow = addContactShadow(this, sx, sy + 2, 48, 15, sy - 1)
		this.player = this.add.sprite(sx, sy, kk.key, 0).setOrigin(0.5, 1).setScale(HERO_MAP_SCALE).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		this.player.play(kk.anims.idle.key)
		this.playerLabel = this.add.text(sx, sy + 8, activeHero.name, { font: 'bold 14px "Noto Serif", serif', color: '#9ee7ff', backgroundColor: '#101721cc', padding: { x: 8, y: 2 } }).setOrigin(0.5, 0).setDepth(sy + 10)
		this.questArrow = this.add.text(sx, sy - 134, '➤', { fontSize: '20px', fontStyle: 'bold', color: '#fef08a', stroke: '#1B1E2B', strokeThickness: 4 }).setOrigin(0.5).setDepth(2300).setVisible(false)

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).startFollow(this.player, true, 0.1, 0.1)

		// 8. Controls + HUD + Minimap + Sprint / Ngự Kiếm
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'truc_lam', zoneName: '🎋 Trúc Lâm', extraLine: `🌿 ${this.herbsCollected}/${this.totalHerbs}` })
		this.promptText = this.add.text(GAME_W / 2, 646, '', { font: 'bold 14px "Noto Serif", serif', color: '#fff6d6', backgroundColor: '#1a2736ee', padding: { x: 12, y: 6 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(2400).setVisible(false).setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => { if (this.activeInteractable) this.activeInteractable.onTrigger() })
		this.noticeText = this.add.text(GAME_W / 2, 108, '', { font: 'bold 16px "Noto Serif", serif', color: '#a8ffbe', backgroundColor: '#0e1722e8', padding: { x: 16, y: 8 } }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(2450).setVisible(false)

		const backBtn = this.add.text(GAME_W - 20, 12, '⛩ Về Sảnh', { font: 'bold 13px "Noto Serif", serif', color: '#ffe3a0', backgroundColor: '#1B1E2B', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true })
		backBtn.on('pointerdown', () => this.exitToLobby())

		attachSubzoneSystem(this, 'truc_lam')
		attachLivingWaterEffects(this, 'truc_lam')
		attachMapPerformanceAndSprint(this, { baseSpeed: 260, sprintMult: 1.75, swordMult: 3.5 })
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W,
			worldH: WORLD_H,
			currentKey: 'TrucLamScene',
			features: [
				...sz.map((s, idx) => ({
					x: s.teleport.x - 360,
					y: s.teleport.y - 300,
					w: 720,
					h: 600,
					color: [0xd4a55a, 0x22c55e, 0x0ea5e9, 0x8b5cf6, 0xef4444][idx] || 0x22c55e,
					alpha: 0.45,
				})),
				{ x: 9660, y: 0, w: 280, h: WORLD_H, color: 0x0ea5e9, alpha: 0.72 },
			],
			portals: [
				{ x: gateSM.x, y: gateSM.y, color: 0xfbbf24 },
				{ x: gateTK.x, y: gateTK.y, color: 0xf59e0b },
			],
		})

		// 9. Mở rộng Trúc Lâm: 15 công trình, 12 NPC bám công trình, sân gạch chữ nhật & hàng cây đóng khung
		spawnZoneBuildingsAndExpansion(this, 'truc_lam', { colliderMode: 'center' })

		// 9b. Hệ thống "Bí Mật Sau Rừng Trúc": 7 tiểu khu, 6 cơ chế, 4 NPC mới, Hang Yêu Thú & Động Phủ Vô Danh
		attachTrucLamSecretSystem(this)

		// Chỉ dẫn đường đi kiểu vệt sáng vàng mờ trên mặt đất (ưu tiên chuỗi Bí Mật Sau Rừng Trúc!)
		attachGroundQuestTrail(this, 'truc_lam', () => {
			const secT = getTrucLamSecretTarget()
			if (secT) return secT
			const q = quests.getZoneActiveQuest?.('truc_lam')
			if (q?.id === 'tl_main_well') return { x: this.wellPos.x, y: this.wellPos.y, label: 'Giếng cổ Làng Trúc' }
			if (q?.id === 'tl_main_paper') return { x: this.paperPos.x, y: this.paperPos.y, label: 'Thợ giấy Mộc' }
			if (q?.id === 'tl_side_kite') return { x: this.kitePos.x, y: this.kitePos.y, label: 'Con diều Bé Na' }
			if (q?.id === 'tl_side_angler') return { x: this.anglerPos.x, y: this.anglerPos.y, label: 'Ông câu cá' }
			if (q?.id === 'zone_truc_lam') return { x: this.hubs.h4.x, y: this.hubs.h4.y, label: 'Miếu Cổ Trúc Yêu Vương' }
			return { x: this.wellPos.x, y: this.wellPos.y, label: 'Giếng cổ Làng Trúc' }
		})

		// 10. Quái tuần tra pixel walk ngoài khu an toàn (rải cả khoảng giữa các phân khu & Miếu Boss)
		spawnPatrolMonsters(this, 'truc_lam', WORLD_EXPANSION.truc_lam.patrolSpots)

		playZoneIntroCutscene('truc_lam')
		this.events.once('shutdown', () => {
			if (this.noticeTimer) this.noticeTimer.remove()
			this.time?.removeAllEvents?.()
		})
	}

	buildLangTrucCorner(h0, h2) {
		// 8 ngôi nhà Làng Trúc xếp vòng bát giác đối xứng trên sân gạch West (đọc từ WORLD_EXPANSION!)
		const b1 = getBuildingDef('truc_lam', 'tl_house_1')
		const b2 = getBuildingDef('truc_lam', 'tl_house_2')
		const bPaper = getBuildingDef('truc_lam', 'tl_paper_shop')
		const b3 = getBuildingDef('truc_lam', 'tl_house_3')
		const b4 = getBuildingDef('truc_lam', 'tl_house_4')
		const bFish = getBuildingDef('truc_lam', 'tl_fishing_hut')
		const props = [
			{ key: 'lang_truc_nha_1', x: b1.x, y: b1.y, sw: 288, sh: 42, col: { x: b1.x, y: b1.y - 32, hw: 132, hh: 34 } },
			{ key: 'lang_truc_nha_2', x: b2.x, y: b2.y, sw: 296, sh: 44, col: { x: b2.x, y: b2.y - 34, hw: 136, hh: 36 } },
			{ key: 'tl_prop_xuong_giay', x: bPaper.x, y: bPaper.y, scale: 1.04, sw: 242, sh: 38, col: { x: bPaper.x, y: bPaper.y - 30, hw: 110, hh: 28 } },
			{ key: 'lang_truc_nha_1', x: b3.x, y: b3.y, flip: true, sw: 288, sh: 42, col: { x: b3.x, y: b3.y - 32, hw: 132, hh: 34 } },
			{ key: 'lang_truc_nha_2', x: b4.x, y: b4.y, flip: true, sw: 296, sh: 44, col: { x: b4.x, y: b4.y - 34, hw: 136, hh: 36 } },
			{ key: 'lang_truc_gieng', x: h0.x - 192, y: h0.y + 44, sw: 132, sh: 32, col: { x: h0.x - 192, y: h0.y + 24, hw: 54, hh: 22 } },
			{ key: 'lantern_wood', x: h0.x - 168, y: h0.y - 160, scale: 0.9, sw: 48, sh: 16, col: { x: h0.x - 168, y: h0.y - 168, hw: 18, hh: 10 }, glow: true },
			{ key: 'lantern_wood', x: h0.x + 168, y: h0.y - 160, scale: 0.9, sw: 48, sh: 16, col: { x: h0.x + 168, y: h0.y - 168, hw: 18, hh: 10 }, glow: true },
			{ key: 'tl_prop_choi_cau', x: bFish.x, y: bFish.y, scale: 1.15, sw: 172, sh: 34, col: { x: bFish.x, y: bFish.y - 18, hw: 62, hh: 22 } },
		]
		for (const p of props) {
			if (!this.textures.exists(p.key)) continue
			const sh = addContactShadow(this, p.x, p.y - 4, p.sw, p.sh, p.y - 6)
			const spr = createAnimatedProp(this, p.x, p.y, p.key, { scale: p.scale || 2, flipX: Boolean(p.flip), depth: p.y })
			if (p.glow) addWarmGlow(this, p.x, p.y - 48, 68, 0xffc86b, 0.25)
			if (p.key === 'lantern_wood' && spr) registerWindFlora(this, spr, { mode: 'lantern', amp: 0.04 })
			this.cullables.push(sh)
			if (p.col) this.colliders.push(p.col)
		}

		// Sinh vật nhỏ Làng Trúc: Chuồng gà có hàng rào gỗ cạnh đường đất + bướm bay
		const coopX = h0.x + 155, coopY = h0.y + 156
		const coopG = this.add.graphics().setDepth(4.2)
		coopG.fillStyle(0x9f855c, 0.72)
		coopG.fillRoundedRect(coopX - 78, coopY - 38, 156, 76, 18)
		coopG.lineStyle(5, 0x6b4728, 0.92)
		coopG.strokeRoundedRect(coopX - 76, coopY - 36, 152, 72, 16)
		// Cọc rào gỗ dọc viền chuồng
		for (let i = 0; i <= 5; i++) {
			const px = coopX - 72 + i * 28.8
			coopG.fillStyle(0x875c34, 1)
			coopG.fillRect(px - 3, coopY - 44, 6, 14)
			coopG.fillRect(px - 3, coopY + 30, 6, 14)
		}
		this.cullables.push(coopG)
		for (let i = 0; i < 4; i++) {
			if (!this.textures.exists('tl_critter_ga')) break
			const gx = coopX - 48 + i * 32
			const gy = coopY - 6 + (i % 2) * 20
			const gSpr = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(1.12).setFlipX(i % 2 === 1).setDepth(gy)
			this.tweens.add({ targets: gSpr, y: gy - 3, duration: 500 + i * 85, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.cullables.push(gSpr)
		}
		// Thác nước nhỏ chảy vào suối xanh phía Bắc cầu đá vòm (x=5472, y=5585) + lá sen & đom đóm
		const sfX = 5472 + Math.sin(5585 * 0.0020) * 16 + Math.sin(5585 * 0.0046) * 7
		const sfY = 5585
		if (this.textures.exists('lm_wf_mossy')) {
			addLivingWaterfall(this, { x: sfX, y: sfY, texKey: 'lm_wf_mossy', scale: 0.92, foamColor: 0xd8f8ff, zoneKey: 'truc_lam' })
		}
		if (this.textures.exists('lotus_pad')) {
			for (const [lx, ly] of [[sfX - 28, sfY + 86], [sfX + 32, sfY + 112], [sfX - 18, 5940]]) {
				const lp = this.add.image(lx, ly, 'lotus_pad').setScale(0.72).setDepth(4.2)
				this.cullables.push(lp)
			}
		}
		for (let i = 0; i < 8; i++) {
			const fx = sfX + (i % 2 === 0 ? -1 : 1) * (36 + (i * 19) % 44)
			const fy = 5620 + i * 48
			const ff = this.add.circle(fx, fy, 3.2, 0xd9f99d, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(fy + 20)
			this.tweens.add({ targets: ff, alpha: 0.2, y: fy - 16, duration: 1300 + i * 160, yoyo: true, repeat: -1 })
			this.cullables.push(ff)
		}
		for (let i = 0; i < 5; i++) {
			const bx = h0.x - 240 + i * 120
			const by = h0.y - 40 + (i % 2) * 90
			const bf = this.textures.exists('tl_critter_buom')
				? this.add.image(bx, by, 'tl_critter_buom').setScale(0.95).setDepth(by + 30)
				: this.add.ellipse(bx, by, 8, 5, i % 2 === 0 ? 0xfef08a : 0xbae6fd, 0.9).setDepth(by + 30)
			this.butterflies.push({ spr: bf, bx, by, ph: i * 1.15 })
		}

		this.wellPos = { x: h0.x - 108, y: h0.y + 44 }
		this.addInteractable({
			id: 'lang_truc_well',
			x: this.wellPos.x,
			y: this.wellPos.y,
			radius: 108,
			prompt: '[E] hoặc Click: Đọc chữ cổ trên thành giếng',
			ringColor: 0x67e8f9,
			onTrigger: () => {
				quests.recordEvent('tl_well_done')
				this.refreshHud()
				this.showNotice('💧 Chữ "WELL" hiện rõ trên thành giếng đá rêu! Đã ghi nhận nhiệm vụ Chữ trên giếng.')
			},
		})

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

		const movingSpecs = [
			{
				id: 'npc_thon_truong', cfgKey: 'thon_truong', name: 'Trưởng làng Lâm',
				waypoints: [{ x: h0.x - 10, y: h0.y - 60 }, { x: h0.x + 165, y: h0.y - 60 }],
				speed: 58, pauseSec: 2.6, phase: 0,
				prompt: '[E] hoặc Click: Trò chuyện Trưởng làng Lâm',
				dialog: '🧓 Trưởng làng Lâm: "Cả làng không gọi nổi tên cái giếng nữa… hãy chạm vào thành giếng xem!"',
			},
			{
				id: 'npc_tieu_thuong', cfgKey: 'tieu_thuong', name: 'Tiểu thương Hạnh',
				waypoints: [{ x: h0.x + 120, y: h0.y + 115 }, { x: h0.x + 315, y: h0.y + 115 }],
				speed: 52, pauseSec: 2.8, phase: 1.7,
				prompt: '[E] hoặc Click: Ghé sạp Tiểu thương Hạnh',
				dialog: '🧺 Tiểu thương Hạnh: "Mua thuốc đi đạo hữu, kẻo ta lại quên mất giá mất!"',
			},
		]
		for (const spec of movingSpecs) {
			const cfg = SAMPLE_ASSETS.spritesheets[spec.cfgKey]
			const start = spec.waypoints[0]
			const shadow = addContactShadow(this, start.x, start.y - 2, 48, 15, start.y - 1)
			const sprite = this.add.sprite(start.x, start.y, cfg.key, cfg.standFrames.S).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(start.y)
			const nameTag = this.add.text(start.x, start.y - 108, spec.name, { font: 'bold 13px "Noto Serif", serif', color: '#F6EFD9', backgroundColor: 'rgba(27,30,43,0.92)', padding: { x: 7, y: 2 } }).setOrigin(0.5, 1).setDepth(start.y + 30).setVisible(false)
			const interactable = {
				id: spec.id,
				x: start.x,
				y: start.y,
				radius: 96,
				prompt: spec.prompt,
				ringColor: 0xfbbf24,
				sprite,
				onTrigger: () => openNpcDialogue({
					lines: [{
						speaker: spec.name,
						text: String(spec.dialog || '').replace(/^[^"“”]+:\s*/, '').replace(/^["“]|["”]$/g, ''),
						portrait: { src: cfg.path, isSheet: true, cols: 8, rows: 4, fx: 2, fy: 0 },
					}],
				}),
			}
			this.addInteractable(interactable)
			this.villageNpcs.push({ ...spec, cfg, sprite, shadow, nameTag, interactable, wpIdx: 1, waitTimer: 1.1, facing: 'S', breathT: spec.phase })
		}

		this.anglerPos = { x: bFish.x, y: bFish.y + 88 }
		this.paperPos = { x: bPaper.x, y: bPaper.y + 88 }
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'truc_lam',
			npcs: [
				{ id: 'npc_tho_giay', name: 'Thợ giấy Mộc', imgKey: 'tl_npc_thogiay_s', x: this.paperPos.x, y: this.paperPos.y, action: 'sit_read', dialog: '📜 Thợ giấy Mộc: "Giấy của ta trắng đến đáng sợ. Đám Sơn Tặc trên Đường rừng còn giữ mực cổ!"', event: 'tl_paper_done' },
				{ id: 'npc_be_na', name: 'Bé Na', imgKey: 'tl_npc_bena_s', x: h0.x + 64, y: h0.y + 112, action: 'sweep', dialog: '🪁 Bé Na: "Anh tìm giúp em con diều rơi bên bờ Suối Ngọc nhé!"' },
				{ id: 'npc_be_ti', name: 'Bé Tí', imgKey: 'tl_npc_beti_s', x: h0.x - 108, y: h0.y + 112, action: 'sit_read', dialog: '🤫 Bé Tí: "Suỵt! Sau bụi tre rậm ở Rừng Trúc Sâu (Bắc) có một ngách hang giấu rương báu đấy!"' },
				{ id: 'npc_linh_gac', name: 'Lính gác', imgKey: 'tl_npc_linhgac_s', x: h0.x + 360, y: h0.y, action: 'spar', dialog: '🛡 Lính gác: "Nhấn [F] bật Ngự Kiếm để bay nhanh sang Suối Ngọc hoặc Miếu Cổ nhé!"' },
				{ id: 'npc_lu_khach', name: 'Lữ khách', imgKey: 'tl_npc_lukhach_s', x: h0.x + 192, y: h0.y + 148, action: 'sell', dialog: '🧳 Lữ khách: "Phía bắc Trúc Lâm là Tàng Kinh Các… nghe nói sách ở đó cũng đang trắng dần."' },
				{ id: 'npc_ong_cau_ca', name: 'Ông câu cá', imgKey: 'tl_npc_ongcauca_s', x: this.anglerPos.x, y: this.anglerPos.y, action: 'fish', dialog: '🎣 Ông câu cá: "Cá thì nhớ, chữ FISH thì quên… Đúng rồi! Nhớ thêm từ thiên nhiên nhé!"', event: 'tl_angler_done' },
			],
		})
		this.staticNpcTags = []
	}

	buildChestsAndSecrets(h1, h2, h3, h4) {
		this.kitePos = { x: h2.x + 150, y: h2.y + 80 }
		const pickups = [
			{ id: 'tl_chest_1', x: h4.x - 160, y: h4.y - 40, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Miếu Cổ', coins: 65, xp: 35, msg: '📦 Mở Rương Miếu Cổ! +65 💎 · +35 KN' },
			{ id: 'tl_chest_2', x: h3.x + 180, y: h3.y + 120, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Đầm sương', coins: 110, xp: 55, msg: '💎 Mở Rương hiếm Đầm sương! +110 💎 · +55 KN' },
			{ id: 'tl_chest_hidden', x: h1.x - 210, y: h1.y - 160, imgKey: 'tl_prop_ruong_dong', openKey: 'tl_prop_ruong_mo', isChest: true, label: 'Rương Ngách ẩn', coins: 180, xp: 90, msg: '✨ Tìm ra Ngách ẩn Rừng Trúc Sâu! +180 💎 · +90 KN' },
			{ id: 'tl_kite', x: this.kitePos.x, y: this.kitePos.y, imgKey: 'tl_prop_dieu', isChest: false, label: 'Con diều của Bé Na', coins: 40, xp: 50, event: 'tl_kite_done', msg: '🪁 Đã tìm thấy Con diều bên bờ Suối Ngọc! Hoàn thành nhiệm vụ Bé Na.' },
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
				? createAnimatedProp(this, pk.x, pk.y, pk.imgKey, { scale: pk.isChest ? 1.0 : 0.95, depth: pk.y })
				: this.add.text(pk.x, pk.y - 12, pk.isChest ? '📦' : '🪁', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(pk.y)
			if (!pk.isChest && spr) registerWindFlora(this, spr, { mode: 'banner', amp: 0.08 })
			const item = {
				id: pk.id, x: pk.x, y: pk.y, radius: 78, prompt: `[E] hoặc Click: Nhặt ${pk.label}`, ringColor: 0xfde047, sprite: spr, collected: false,
				onTrigger: () => {
					if (item.collected) return
					item.collected = true
					storyProgress.markChestOpened(pk.id)
					if (pk.isChest && useImg && this.textures.exists(pk.openKey)) { spr?.anims?.stop?.(); spr?.setTexture?.(pk.openKey) }
					else spr?.destroy?.()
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
				const pdx = this.player.x - sx
				const pdy = this.player.y - sy
				npc.facing = Math.abs(pdx) > Math.abs(pdy) * 1.1 ? (pdx >= 0 ? 'E' : 'W') : 'S'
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
					npc.facing = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'E' : 'W') : (dy >= 0 ? 'S' : 'N')
					moving = true
				}
			}
			if (moving) {
				const animKey = npc.cfg.anims[`walk_${npc.facing}`].key
				if (npc.sprite.anims.currentAnim?.key !== animKey) npc.sprite.play(animKey)
				npc.sprite.setScale(NPC_MAP_SCALE, NPC_MAP_SCALE)
			} else {
				npc.sprite.anims.stop()
				npc.sprite.setFrame(npc.cfg.standFrames[npc.facing] ?? npc.cfg.standFrames.S)
				npc.sprite.setScale(NPC_MAP_SCALE, NPC_MAP_SCALE + Math.sin(npc.breathT * 2.8) * 0.022)
			}
			const nx = npc.sprite.x
			const ny = npc.sprite.y
			npc.sprite.setDepth(ny)
			npc.shadow.setPosition(nx, ny - 2).setDepth(ny - 1)
			npc.nameTag.setPosition(nx, ny - 108).setDepth(ny + 30).setVisible(distPlayer <= 140)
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
			const tag = this.add.text(cfg.x, cfg.y - (cfg.id === 'rest_pavilion' ? 215 : 142), cfg.label, { font: 'bold 13px "Noto Serif", serif', color: '#e8f4ff', backgroundColor: '#0e1621cc', padding: { x: 7, y: 3 } }).setOrigin(0.5, 1).setDepth(cfg.y + 30).setVisible(false).setInteractive({ useHandCursor: true })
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

	refreshHud() {
		if (this.zoneHud) this.zoneHud.refresh(`🌿 ${this.herbsCollected}/${this.totalHerbs}`)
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
				targets: koi, x: x + dir * 16, angle: dir * 35, duration: 780, ease: 'Linear',
				onComplete: () => { koi.setAlpha(0); splash(x + dir * 16, y); this.time.delayedCall(2200 + Math.random() * 2400, jumpOnce) },
			})
			this.tweens.add({ targets: koi, y: y - 46, duration: 390, yoyo: true, ease: 'Sine.out' })
		}
		this.time.delayedCall(initialDelay, jumpOnce)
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
		this.updateVillageNpcs(dt)

		if (this.questArrow) this.questArrow.setVisible(false)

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
