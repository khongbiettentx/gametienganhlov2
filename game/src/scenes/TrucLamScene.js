import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	addLivingWaterfall,
	addGrandPortal,
	addWarmGlow,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	preloadOpenWorldAssets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
} from './MapNavigation'
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager'
import { ZONE_SUBZONES, getZoneRoads } from '../data/subzones'
import { HEROES } from '../characters'
import { GAME_W } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import progress from '../progress'
import quests from '../quests'
import { storyProgress, playZoneIntroCutscene } from '../ui/cutscenes'
import { openNpcDialogue } from '../ui/npcDialogue'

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
			'lm_wf_mossy', 'lm_pond_koi', 'lm_bridge_stone',
			'lm_tree_willow', 'lm_tree_cliff_pine', 'lm_gazebo', 'lm_stele_lore', 'lm_flower_garden',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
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
		const h0 = sz[0].teleport // (2400, 6200) Làng Trúc
		const h1 = sz[1].teleport // (4800, 2800) Rừng Trúc Sâu
		const h2 = sz[2].teleport // (7600, 6200) Suối Ngọc & Thác Đổ
		const h3 = sz[3].teleport // (8600, 9500) Đầm Sương Độc
		const h4 = sz[4].teleport // (12800, 3800) Miếu Cổ Trúc Yêu Vương
		this.hubs = { h0, h1, h2, h3, h4 }

		const sx = this.spawnPos?.x ?? h0.x
		const sy = this.spawnPos?.y ?? (h0.y + 120)

		// 1. ChunkManager 16K × 12K + sông lớn (x=9800) chia đôi Đông-Tây qua 3 cầu lớn đúng giao lộ đường
		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'truc_lam',
			seed: 202,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'truc_lam_tiles',
			tiles: { base: 0, alt: 1, road: 3, plaza: 2, water: 4, bank: 5 },
			floraKeys: [
				'tl_flora_bamboo_tall', 'tl_flora_bamboo_med', 'tl_flora_banyan', 'tl_flora_fern',
				'tl_flora_shrub', 'tl_flora_flowers', 'tl_flora_mushrooms', 'tl_flora_grass',
				'tl_flora_rock_lg', 'tl_flora_rock_md', 'bamboo_dense', 'bamboo_cluster',
				'var_tree_ancient_pine', 'var_tree_maple_gold', 'var_bamboo_arch', 'var_bush_blossom',
			],
			cliffKeys: ['ow_cliff_rock', 'var_cliff_moss_a', 'var_cliff_moss_b', 'var_cliff_bamboo_rock', 'var_cliff_flower_rock'],
			subzones: sz,
			roads: getZoneRoads('truc_lam'),
			riverX: 9800,
			bridgeYs: [3425, 5185, 7871],
			ridgeLines: [
				[3600, 4400, 5800, 4400],
				[6400, 7600, 9200, 7600],
			],
			density: 16,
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

		// Đình Nghỉ Chân ở Miếu Cổ h4
		addContactShadow(this, h4.x, h4.y - 110, 224, 48, h4.y - 112)
		const pav = this.add.image(h4.x, h4.y - 110, 'bamboo_pavilion').setOrigin(0.5, 1).setScale(1.05).setDepth(h4.y - 110)
		this.cullables.push(pav)
		this.colliders.push({ x: h4.x, y: h4.y - 135, hw: 86, hh: 36 })
		this.addInteractable({
			id: 'rest_pavilion',
			x: h4.x,
			y: h4.y - 95,
			radius: 135,
			label: '🏯 Miếu Cổ Trúc Lâm',
			prompt: '[E] hoặc Click: Tĩnh tọa hồi phục tinh thần',
			ringColor: 0x9ee7ff,
			sprite: pav,
			onTrigger: () => this.showNotice('🌿 Gió trúc thổi mát rượi — tinh thần trở nên minh mẫn!'),
		})

		// Thác nước dài rộng Suối Ngọc & thắng cảnh từng phân khu
		addLivingWaterfall(this, { x: h2.x - 160, y: h2.y - 125, texKey: this.textures.exists('wf_grand_jade') ? 'wf_grand_jade' : 'lm_wf_mossy', scale: this.textures.exists('wf_grand_jade') ? 1.06 : 1.55, foamColor: 0xe0f2fe, wide: true })
		this.spawnJumpingKoi(h2.x - 160, h2.y - 15, 500)
		if (this.textures.exists('lm_pond_koi')) this.add.image(h2.x - 140, h2.y + 5, 'lm_pond_koi').setOrigin(0.5, 0.5).setScale(1.18).setDepth(12)
		if (this.textures.exists('lm_tree_willow')) this.add.image(h2.x + 210, h2.y - 80, 'lm_tree_willow').setOrigin(0.5, 1).setScale(1.08).setDepth(h2.y - 80)
		if (this.textures.exists('var_tree_maple_gold')) this.add.image(h1.x - 240, h1.y - 80, 'var_tree_maple_gold').setOrigin(0.5, 1).setScale(1.05).setDepth(h1.y - 80)
		if (this.textures.exists('lm_gazebo')) this.add.image(h3.x + 210, h3.y - 80, 'lm_gazebo').setOrigin(0.5, 1).setScale(1.05).setDepth(h3.y - 80)
		if (this.textures.exists('var_flower_bed')) this.add.image(h0.x - 280, h0.y + 240, 'var_flower_bed').setOrigin(0.5, 1).setScale(1.02).setDepth(h0.y + 240)
		if (this.textures.exists('var_stone_bench')) this.add.image(h0.x + 260, h0.y + 185, 'var_stone_bench').setOrigin(0.5, 1).setScale(0.95).setDepth(h0.y + 185)
		if (this.textures.exists('var_drying_rack')) this.add.image(h0.x - 360, h0.y - 60, 'var_drying_rack').setOrigin(0.5, 1).setScale(0.96).setDepth(h0.y - 60)
		if (this.textures.exists('var_bamboo_arch')) this.add.image(h1.x - 240, h1.y + 130, 'var_bamboo_arch').setOrigin(0.5, 1).setScale(1.04).setDepth(h1.y + 130)
		if (this.textures.exists('tl_str_gate_boss')) this.add.image(h4.x - 240, h4.y + 20, 'tl_str_gate_boss').setOrigin(0.5, 1).setScale(1.12).setDepth(h4.y + 20)

		// 4. Cổng dịch chuyển lớn 2 chiều (về Sơn Môn tại h0, sang Tàng Kinh Các tại h4)
		const gateSM = { x: h0.x - 490, y: h0.y + 60 }
		addGrandPortal(this, { x: gateSM.x, y: gateSM.y, texKey: 'portal_grand_jade', tint: 0x5ec8ff, scale: 0.96, label: '⛩ Cổng về Sơn Môn', prompt: '[E] hoặc Click: Dịch chuyển về Sơn Môn', onTrigger: () => this.goToSonMon() })

		const gateTK = { x: h4.x + 360, y: h4.y + 40 }
		addGrandPortal(this, { x: gateTK.x, y: gateTK.y, texKey: 'portal_grand_gold', tint: 0xffd24a, scale: 0.96, label: '📚 Cổng Tàng Kinh Các', prompt: '[E] hoặc Click: Tiến vào Tàng Kinh Các', onTrigger: () => this.goToTangKinhCac() })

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
		this.player = this.add.sprite(sx, sy, kk.key, 0).setOrigin(0.5, 1).setScale(2).setDepth(sy)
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
		this.promptText = this.add.text(GAME_W / 2, 692, '', { font: 'bold 16px "Noto Serif", serif', color: '#fff6d6', backgroundColor: '#1a2736ee', padding: { x: 14, y: 7 } }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(2400).setVisible(false).setInteractive({ useHandCursor: true })
		this.promptText.on('pointerdown', () => { if (this.activeInteractable) this.activeInteractable.onTrigger() })
		this.noticeText = this.add.text(GAME_W / 2, 108, '', { font: 'bold 16px "Noto Serif", serif', color: '#a8ffbe', backgroundColor: '#0e1722e8', padding: { x: 16, y: 8 } }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(2450).setVisible(false)

		const backBtn = this.add.text(GAME_W - 20, 12, '⛩ Về Sảnh', { font: 'bold 13px "Noto Serif", serif', color: '#ffe3a0', backgroundColor: '#1B1E2B', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true })
		backBtn.on('pointerdown', () => this.exitToLobby())

		attachSubzoneSystem(this, 'truc_lam')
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

		// 9. Quái tuần tra pixel walk tại đúng các khu quái & Miếu Boss
		spawnPatrolMonsters(this, 'truc_lam', [
			{ x: h1.x + 220, y: h1.y + 40, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4'] },
			{ x: h3.x - 160, y: h3.y + 90, patrolDx: -85, monsterIds: ['truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: h3.x + 260, y: h3.y - 60, patrolDx: 85, monsterIds: ['truc_lam_m4', 'truc_lam_m7', 'truc_lam_m4', 'truc_lam_m7'] },
			{ x: h4.x, y: h4.y + 160, patrolDx: 80, bossOnly: true },
		])

		playZoneIntroCutscene('truc_lam')
		this.events.once('shutdown', () => {
			if (this.noticeTimer) this.noticeTimer.remove()
			this.time?.removeAllEvents?.()
		})
	}

	buildLangTrucCorner(h0, h2) {
		// Giãn cách thoáng >= 240-350px giữa các mái nhà, giếng, xưởng giấy & sạp chợ (có sân vườn ở giữa)
		const props = [
			{ key: 'lang_truc_nha_1', x: h0.x - 190, y: h0.y - 230, sw: 296, sh: 44, col: { x: h0.x - 190, y: h0.y - 266, hw: 136, hh: 36 } },
			{ key: 'lang_truc_nha_2', x: h0.x + 280, y: h0.y - 220, sw: 308, sh: 46, col: { x: h0.x + 280, y: h0.y - 258, hw: 142, hh: 38 } },
			{ key: 'lang_truc_nha_2', x: h0.x - 420, y: h0.y + 290, flip: true, scale: 1.85, sw: 280, sh: 42, col: { x: h0.x - 420, y: h0.y + 253, hw: 128, hh: 34 } },
			{ key: 'lang_truc_nha_1', x: h0.x + 360, y: h0.y + 310, flip: true, scale: 1.85, sw: 274, sh: 42, col: { x: h0.x + 360, y: h0.y + 274, hw: 124, hh: 34 } },
			{ key: 'lang_truc_gieng', x: h0.x - 75, y: h0.y + 35, sw: 132, sh: 32, col: { x: h0.x - 75, y: h0.y + 14, hw: 56, hh: 22 } },
			{ key: 'lang_truc_sap_cho', x: h0.x + 210, y: h0.y + 60, sw: 178, sh: 34, col: { x: h0.x + 210, y: h0.y + 38, hw: 82, hh: 22 } },
			{ key: 'lantern_wood', x: h0.x - 320, y: h0.y - 160, scale: 0.9, sw: 48, sh: 16, col: { x: h0.x - 320, y: h0.y - 168, hw: 18, hh: 10 }, glow: true },
			{ key: 'lantern_wood', x: h0.x + 85, y: h0.y - 140, scale: 0.9, sw: 48, sh: 16, col: { x: h0.x + 85, y: h0.y - 148, hw: 18, hh: 10 }, glow: true },
			{ key: 'tl_prop_xuong_giay', x: h0.x - 455, y: h0.y - 180, scale: 1.05, sw: 246, sh: 40, col: { x: h0.x - 455, y: h0.y - 214, hw: 112, hh: 30 } },
			{ key: 'tl_prop_chum_vai', x: h0.x + 125, y: h0.y + 92, scale: 1.08, sw: 86, sh: 20, col: { x: h0.x + 125, y: h0.y + 84, hw: 34, hh: 12 } },
			{ key: 'tl_prop_xe_day', x: h0.x + 340, y: h0.y + 10, scale: 0.96, sw: 138, sh: 24, col: { x: h0.x + 340, y: h0.y, hw: 58, hh: 14 } },
			{ key: 'tl_prop_ruong_rau', x: h0.x - 215, y: h0.y + 225, scale: 1.25, sw: 134, sh: 28, col: { x: h0.x - 215, y: h0.y + 212, hw: 58, hh: 18 } },
			{ key: 'var_low_wood_fence', x: h0.x - 320, y: h0.y + 185, scale: 0.95, sw: 110, sh: 18, col: { x: h0.x - 320, y: h0.y + 178, hw: 44, hh: 10 } },
			{ key: 'tl_str_gate_village', x: h0.x + 480, y: h0.y - 60, scale: 1.05, sw: 112, sh: 22, col: null },
			{ key: 'tl_prop_choi_cau', x: h2.x + 120, y: h2.y - 105, scale: 1.15, sw: 172, sh: 34, col: { x: h2.x + 120, y: h2.y - 125, hw: 62, hh: 22 } },
		]
		for (const p of props) {
			if (!this.textures.exists(p.key)) continue
			const sh = addContactShadow(this, p.x, p.y - 4, p.sw, p.sh, p.y - 6)
			const spr = this.add.image(p.x, p.y, p.key).setOrigin(0.5, 1).setScale(p.scale || 2).setFlipX(Boolean(p.flip)).setDepth(p.y)
			if (p.glow) addWarmGlow(this, p.x, p.y - 48, 68, 0xffc86b, 0.25)
			this.cullables.push(sh, spr)
			if (p.col) this.colliders.push(p.col)
		}

		// Sinh vật nhỏ Làng Trúc
		for (let i = 0; i < 3; i++) {
			if (!this.textures.exists('tl_critter_ga')) break
			const gx = h0.x - 60 + i * 75
			const gy = h0.y + 135 + (i % 2) * 20
			const gSpr = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(1.15).setFlipX(i % 2 === 1).setDepth(gy)
			this.tweens.add({ targets: gSpr, y: gy - 3, duration: 520 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			this.cullables.push(gSpr)
		}
		for (let i = 0; i < 5; i++) {
			const bx = h0.x - 240 + i * 120
			const by = h0.y - 40 + (i % 2) * 90
			const bf = this.textures.exists('tl_critter_buom')
				? this.add.image(bx, by, 'tl_critter_buom').setScale(0.95).setDepth(by + 30)
				: this.add.ellipse(bx, by, 8, 5, i % 2 === 0 ? 0xfef08a : 0xbae6fd, 0.9).setDepth(by + 30)
			this.butterflies.push({ spr: bf, bx, by, ph: i * 1.15 })
		}

		this.wellPos = { x: h0.x - 75, y: h0.y + 35 }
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
			const sprite = this.add.sprite(start.x, start.y, cfg.key, cfg.standFrames.S).setOrigin(0.5, 1).setScale(2).setDepth(start.y)
			const nameTag = this.add.text(start.x, start.y - 124, spec.name, { font: 'bold 13px "Noto Serif", serif', color: '#F6EFD9', backgroundColor: 'rgba(27,30,43,0.92)', padding: { x: 7, y: 2 } }).setOrigin(0.5, 1).setDepth(start.y + 30).setVisible(false)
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

		this.anglerPos = { x: h2.x + 120, y: h2.y - 50 }
		this.paperPos = { x: h0.x - 445, y: h0.y - 115 }
		const staticNpcs = [
			{ id: 'npc_tho_giay', name: 'Thợ giấy Mộc', key: 'tl_npc_thogiay_s', x: this.paperPos.x, y: this.paperPos.y, prompt: '[E] Thợ giấy Mộc', dialog: '📜 Thợ giấy Mộc: "Giấy của ta trắng đến đáng sợ. Đám Sơn Tặc trên Đường rừng còn giữ mực cổ!"', event: 'tl_paper_done' },
			{ id: 'npc_be_na', name: 'Bé Na', key: 'tl_npc_bena_s', x: h0.x + 25, y: h0.y + 150, prompt: '[E] Bé Na', dialog: '🪁 Bé Na: "Anh tìm giúp em con diều rơi bên bờ Suối Ngọc nhé!"' },
			{ id: 'npc_be_ti', name: 'Bé Tí', key: 'tl_npc_beti_s', x: h0.x - 155, y: h0.y + 185, prompt: '[E] Bé Tí', dialog: '🤫 Bé Tí: "Suỵt! Sau bụi tre rậm ở Rừng Trúc Sâu (Tây Bắc) có một ngách hang giấu rương báu đấy!"' },
			{ id: 'npc_linh_gac', name: 'Lính gác', key: 'tl_npc_linhgac_s', x: h0.x + 420, y: h0.y - 30, prompt: '[E] Lính gác', dialog: '🛡 Lính gác: "Nhấn [F] bật Ngự Kiếm để bay nhanh sang Suối Ngọc hoặc Miếu Cổ nhé!"' },
			{ id: 'npc_lu_khach', name: 'Lữ khách', key: 'tl_npc_lukhach_s', x: h0.x + 185, y: h0.y + 215, prompt: '[E] Lữ khách', dialog: '🧳 Lữ khách: "Phía bắc Trúc Lâm là Tàng Kinh Các… nghe nói sách ở đó cũng đang trắng dần."' },
			{ id: 'npc_ong_cau_ca', name: 'Ông câu cá', key: 'tl_npc_ongcauca_s', x: this.anglerPos.x, y: this.anglerPos.y, prompt: '[E] Ông câu cá', dialog: '🎣 Ông câu cá: "Cá thì nhớ, chữ FISH thì quên… Đúng rồi! Nhớ thêm từ thiên nhiên nhé!"', event: 'tl_angler_done' },
		]
		this.staticNpcTags = []
		for (const sn of staticNpcs) {
			const texKey = this.textures.exists(sn.key) ? sn.key : 'su_phu_sheet'
			const isStandImg = texKey === sn.key
			const sh = addContactShadow(this, sn.x, sn.y - 2, 44, 14, sn.y - 1)
			const spr = isStandImg
				? this.add.image(sn.x, sn.y, texKey).setOrigin(0.5, 1).setScale(2).setDepth(sn.y)
				: this.add.sprite(sn.x, sn.y, texKey, 0).setOrigin(0.5, 1).setScale(1.9).setDepth(sn.y)
			const tag = this.add.text(sn.x, sn.y - 120, sn.name, { font: 'bold 13px "Noto Serif", serif', color: '#F6EFD9', backgroundColor: 'rgba(27,30,43,0.92)', padding: { x: 7, y: 2 } }).setOrigin(0.5, 1).setDepth(sn.y + 30).setVisible(false)
			spr.setInteractive({ useHandCursor: true })
			spr.on('pointerover', () => tag.setVisible(true))
			spr.on('pointerout', () => { if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, sn.x, sn.y) > 140) tag.setVisible(false) })
			this.cullables.push(sh, spr)
			this.staticNpcTags.push({ x: sn.x, y: sn.y, tag, spr, ph: sn.x * 0.01, baseScale: 2 })
			this.addInteractable({
				id: sn.id, x: sn.x, y: sn.y, radius: 92, prompt: sn.prompt, ringColor: 0x86efac, sprite: spr,
				onTrigger: () => {
					if (sn.event) { quests.recordEvent(sn.event); this.refreshHud() }
					openNpcDialogue({
						lines: [{
							speaker: sn.name,
							text: String(sn.dialog || '').replace(/^[^"“”]+:\s*/, '').replace(/^["“]|["”]$/g, ''),
							portrait: isStandImg ? { src: SAMPLE_ASSETS.npcStand[sn.key] } : undefined,
						}],
					})
				},
			})
		}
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
				? this.add.image(pk.x, pk.y, pk.imgKey).setOrigin(0.5, 1).setScale(pk.isChest ? 1.0 : 0.95).setDepth(pk.y)
				: this.add.text(pk.x, pk.y - 12, pk.isChest ? '📦' : '🪁', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(pk.y)
			if (!pk.isChest) this.tweens.add({ targets: spr, y: pk.y - 10, angle: 6, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			const item = {
				id: pk.id, x: pk.x, y: pk.y, radius: 78, prompt: `[E] hoặc Click: Nhặt ${pk.label}`, ringColor: 0xfde047, sprite: spr, collected: false,
				onTrigger: () => {
					if (item.collected) return
					item.collected = true
					storyProgress.markChestOpened(pk.id)
					if (pk.isChest && useImg && this.textures.exists(pk.openKey)) spr.setTexture(pk.openKey)
					else spr.destroy()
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
				npc.sprite.setScale(2, 2)
			} else {
				npc.sprite.anims.stop()
				npc.sprite.setFrame(npc.cfg.standFrames[npc.facing] ?? npc.cfg.standFrames.S)
				npc.sprite.setScale(2, 2 + Math.sin(npc.breathT * 2.8) * 0.024)
			}
			const nx = npc.sprite.x
			const ny = npc.sprite.y
			npc.sprite.setDepth(ny)
			npc.shadow.setPosition(nx, ny - 2).setDepth(ny - 1)
			npc.nameTag.setPosition(nx, ny - 124).setDepth(ny + 30).setVisible(distPlayer <= 140)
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
		if (this.chunkManager?.overlapsCollider(x, y, PLAYER_HALF_W, PLAYER_HALF_H)) return true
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
			if (vx !== 0) this.player.setFlipX(vx < 0)
		}

		this.player.setDepth(this.player.y)
		this.playerShadow.setPosition(this.player.x, this.player.y + 2).setDepth(this.player.y - 1)
		this.playerLabel.setPosition(this.player.x, this.player.y + 8).setDepth(this.player.y + 10)
		this.updateVillageNpcs(dt)

		if (this.questArrow) {
			const q = quests.getZoneActiveQuest?.('truc_lam')
			let target = null
			if (q?.id === 'tl_main_well') target = this.wellPos
			else if (q?.id === 'tl_main_paper') target = this.paperPos
			else if (q?.id === 'tl_side_kite') target = this.kitePos
			else if (q?.id === 'tl_side_angler') target = this.anglerPos
			else if (q?.id === 'zone_truc_lam') target = this.hubs?.h4
			if (target) {
				const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y)
				if (dist > 140) {
					const ang = Math.atan2(target.y - this.player.y, target.x - this.player.x)
					this.questArrow.setVisible(true).setPosition(this.player.x + Math.cos(ang) * 58, this.player.y - 54 + Math.sin(ang) * 32).setRotation(ang)
				} else this.questArrow.setVisible(false)
			} else this.questArrow.setVisible(false)
		}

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
