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
	addThreeTierWaterfall,
	addGrandPortal,
	addWarmGlow,
	createAnimatedProp,
	registerWindFlora,
	spawnZoneBuildingsAndExpansion,
	populateZoneNpcsAndSecrets,
	preloadGrandAssets,
	buildZoneExclusions,
	addContactShadow,
	preloadHeroSpritesheets,
	preloadOpenWorldAssets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
	HERO_MAP_SCALE,
	NPC_MAP_SCALE,
} from './MapNavigation'
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager'
import { ZONE_SUBZONES, getZoneRoads, getZoneCourtyards, getZonePortalPlazas, getZoneRivers } from '../data/subzones'
import { HEROES } from '../characters'
import { GAME_W } from '../config'
import { SAMPLE_ASSETS } from '../assetsManifest'
import { INTRO_REINCARNATION } from '../storyData'
import quests from '../quests'
import progress from '../progress'
import storage from '../storage'
import { playIntroCutscene } from '../ui/cutscenes'
import { openNpcDialogue, closeNpcDialogue } from '../ui/npcDialogue'
import trucLamSecret from '../data/trucLamSecret'

const PLAYER_HALF_W = 18
const PLAYER_HALF_H = 10
const WORLD_W = OW_WORLD_W
const WORLD_H = OW_WORLD_H
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 }

const DIALOGUE_REINCARNATION = INTRO_REINCARNATION

// Sơn Môn Thế Giới Mở 16.384 × 12.288 px (Chunk Streaming 3×3 chunks)
export default class SonMonPreviewScene extends Phaser.Scene {
	constructor() {
		super('SonMonPreviewScene')
	}

	preload() {
		this.load.on('loaderror', (file) => console.error(`[SonMon] lỗi tải asset: ${file.url}`))
		const smTiles = SAMPLE_ASSETS.tilesets.son_mon_tiles
		this.load.image(smTiles.key, smTiles.path)
		preloadOpenWorldAssets(this)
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
			'lang_truc_sap_cho', 'mv_flora_banner', 'spirit_herb', 'koi_fish', 'lotus_pad',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		preloadGrandAssets(this, ['grand_sm_palace', 'grand_sm_pagoda', 'grand_sm_bell', 'grand_sm_bridge', 'grand_tl_teahouse'])
		if (SAMPLE_ASSETS.npcStand?.sm_npc_thoren_s) {
			this.load.image('sm_npc_thoren_s', SAMPLE_ASSETS.npcStand.sm_npc_thoren_s)
		}
		if (SAMPLE_ASSETS.animatedNpcSheets?.sm_npc_thoren_s) {
			const tc = SAMPLE_ASSETS.animatedNpcSheets.sm_npc_thoren_s
			this.load.spritesheet(tc.key, tc.path, { frameWidth: tc.frameWidth, frameHeight: tc.frameHeight })
		}
		for (const dk of [
			'sm_disc_sword1', 'sm_disc_sword2', 'sm_disc_meditate1', 'sm_disc_meditate2',
			'sm_disc_read', 'sm_disc_sweep', 'sm_disc_forge1', 'sm_disc_forge2',
		]) {
			if (SAMPLE_ASSETS.npcStand?.[dk]) this.load.image(dk, SAMPLE_ASSETS.npcStand[dk])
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
		this.cullables = []

		const sz = ZONE_SUBZONES.son_mon
		const h0 = sz[0].teleport // (4704, 5824) Quảng Trường Chính Điện
		const h1 = sz[1].teleport // (6400, 4544) Học Viện Cổ Ngữ
		const h2 = sz[2].teleport // (6496, 5824) Rèn Phường & Chợ Sơn Môn
		const h3 = sz[3].teleport // (6464, 7200) Võ Đường Luyện Công
		const h4 = sz[4].teleport // (8384, 5792) Tháp Thử Thách & Vọng Lâu
		const kit = ZONE_FRAMING_KIT.son_mon

		const sx = this.spawnPos?.x ?? h0.x
		const sy = this.spawnPos?.y ?? (h0.y + 112)

		// 1. ChunkManager 16K × 12K — sân gạch chữ nhật, đường trục liên thông, 2 sông xanh + cầu đá vòm
		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'son_mon',
			seed: 101,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'son_mon_tiles',
			tiles: kit.tiles,
			curbColor: kit.curbColor,
			curbOuterColor: kit.curbOuterColor,
			floraKeys: [
				'sm_flora_pine', 'sm_flora_peach', 'sm_flora_bamboo_tall', 'sm_flora_bamboo_low',
				'sm_flora_bush', 'sm_flora_flower_bush', 'sm_flora_grass',
				'lm_tree_cliff_pine', 'lm_tree_willow', 'lm_flower_garden',
				'var_tree_ancient_pine', 'var_tree_maple_gold', 'var_bush_blossom',
			],
			cliffKeys: ['ow_cliff_rock', 'var_cliff_moss_a', 'var_cliff_moss_b', 'var_cliff_bamboo_rock', 'var_cliff_flower_rock'],
			subzones: sz,
			courtyards: getZoneCourtyards('son_mon'),
			portalPlazas: getZonePortalPlazas('son_mon'),
			roads: getZoneRoads('son_mon'),
			rivers: getZoneRivers('son_mon'),
			exclusions: buildZoneExclusions('son_mon'),
			ridgeLines: [],
			density: 11,
		})

		// 2. Phân khu 1 (h0): Cổng Sơn Môn HD ở lối vào phía Nam sân chữ nhật
		const gateY = sz[0].courtyard.y1 - 12
		addContactShadow(this, h0.x, gateY, 220, 44, gateY - 2)
		const gate = this.add.image(h0.x, gateY, 'son_mon_gate').setOrigin(0.5, 1).setScale(1.02).setDepth(gateY)
		this.cullables.push(gate)
		this.colliders.push({ x: h0.x - 86, y: gateY - 14, hw: 30, hh: 14 }, { x: h0.x + 86, y: gateY - 14, hw: 30, hh: 14 })

		// 3. 4 Công trình trụ cột (đọc tọa độ nguồn duy nhất từ WORLD_EXPANSION!)
		const bAcad = getBuildingDef('son_mon', 'sm_academy_hall')
		const bForge = getBuildingDef('son_mon', 'sm_forge_hall')
		const bDojo = getBuildingDef('son_mon', 'sm_dojo_hall')
		const bTower = getBuildingDef('son_mon', 'sm_trial_hall')
		const placements = [
			{ key: 'sm_bld_hoc_vien', x: bAcad.x, y: bAcad.y, scale: 1.06, hw: 120, hh: 42, shW: 292 },
			{ key: 'sm_bld_ren_phuong', x: bForge.x, y: bForge.y, scale: 1.06, hw: 118, hh: 42, shW: 284 },
			{ key: 'sm_bld_vo_duong', x: bDojo.x, y: bDojo.y, scale: 1.06, hw: 130, hh: 46, shW: 306 },
			{ key: this.textures.exists('grand_sm_pagoda') ? 'grand_sm_pagoda' : 'sm_bld_dien_thu_thach', x: bTower.x, y: bTower.y, scale: 1.12, hw: 86, hh: 42, shW: 240 },
			// Lư hương đồng & cặp đèn đá đối xứng hai bên trục thềm Chính Điện
			{ key: 'sm_prop_lu_huong', x: h0.x, y: 5690, scale: 0.96, hw: 20, hh: 10, shW: 62 },
			{ key: 'sm_flora_lantern', x: h0.x - 196, y: 5710, scale: 0.92, hw: 16, hh: 10, shW: 40 },
			{ key: 'sm_flora_lantern', x: h0.x + 196, y: 5710, scale: 0.92, hw: 16, hh: 10, shW: 40 },
		]
		for (const p of placements) {
			if (!this.textures.exists(p.key)) continue
			const sh = addContactShadow(this, p.x, p.y - 2, p.shW || 84, 24, p.y - 2)
			const spr = createAnimatedProp(this, p.x, p.y, p.key, { scale: p.scale, depth: p.y })
			if (p.key === 'sm_flora_lantern') registerWindFlora(this, spr, { mode: 'lantern', amp: 0.045 })
			this.cullables.push(sh)
			this.colliders.push({ x: p.x, y: p.y - 12, hw: p.hw, hh: p.hh })
			if (p.key === 'sm_bld_hoc_vien') this.steleSprite = spr
			if (p.key === 'sm_bld_ren_phuong') this.shopSprite = spr
			if (p.key === 'sm_bld_vo_duong') this.dummySprite = spr
			if (p.key === 'grand_sm_pagoda' || p.key === 'sm_bld_dien_thu_thach') this.revengeAltarSprite = spr
		}
		// Lò rèn 4 khung cạnh hiên phải Rèn Phường (không chạm tường nhà!)
		const forgeFirePos = { x: bForge.x + 168, y: bForge.y + 8 }
		const forgeFire = createAnimatedProp(this, forgeFirePos.x, forgeFirePos.y, 'sm_prop_lo_ren', { scale: 1.0, depth: forgeFirePos.y })
		if (forgeFire) this.colliders.push({ x: forgeFirePos.x, y: forgeFirePos.y - 10, hw: 26, hh: 12 })
		this.librarySprite = this.steleSprite
		this.arenaDummySprite = this.dummySprite
		this.endlessAltarSprite = this.revengeAltarSprite

		// 4. Hiệu ứng pixelfx tại cổng Chính Điện & Huyền Chân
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
			.sprite(h0.x, 5580, 'vfx_magic-circle-cast')
			.setScale(0.95, 0.42)
			.setAlpha(0.32)
			.setTint(0xff8c5a)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_gate_circle')
		this.add
			.sprite(h0.x, 5608, 'vfx_halo')
			.setScale(1.05, 0.48)
			.setAlpha(0.32)
			.setTint(0xffd24a)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(12)
			.play('sm_halo')

		// 5. NPC Huyền Chân (trước bậc thềm Chính Điện) & Thợ rèn (trước cửa Rèn Phường)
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

		this.masterPos = { x: h0.x, y: 5608 }
		this.master = this.add.sprite(this.masterPos.x, this.masterPos.y, sp.key, 0).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(this.masterPos.y)
		this.master.play(sp.anims.idle.key)
		this.master.setInteractive({ useHandCursor: true })
		this.colliders.push({ x: this.masterPos.x, y: this.masterPos.y - 6, hw: 24, hh: 12 })
		this.masterLabel = this.add
			.text(this.masterPos.x, this.masterPos.y + 8, 'Huyền Chân (Sư phụ)', {
				font: 'bold 14px "Noto Serif", serif',
				color: '#F6EFD9',
				backgroundColor: 'rgba(27,30,43,0.90)',
				padding: { x: 8, y: 3 },
			})
			.setOrigin(0.5, 0)
			.setDepth(this.masterPos.y + 20)
			.setVisible(false)
		this.masterShadow = addContactShadow(this, this.masterPos.x, this.masterPos.y + 2, 56, 16, this.masterPos.y - 2)
		this.master.on('pointerover', () => this.masterLabel.setVisible(true))
		this.master.on('pointerout', () => {
			if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.masterPos.x, this.masterPos.y) > 140) this.masterLabel.setVisible(false)
		})

		this.forgePos = { x: bForge.x, y: bForge.y + 88 }
		const thorenAnim = SAMPLE_ASSETS.animatedNpcSheets?.sm_npc_thoren_s
		let forgeNpc
		if (thorenAnim && this.textures.exists(thorenAnim.key)) {
			const ak = `${thorenAnim.key}_idle`
			if (!this.anims.exists(ak)) {
				this.anims.create({
					key: ak,
					frames: this.anims.generateFrameNumbers(thorenAnim.key, { start: 0, end: 3 }),
					frameRate: thorenAnim.frameRate || 6,
					repeat: -1,
				})
			}
			forgeNpc = this.add.sprite(this.forgePos.x, this.forgePos.y, thorenAnim.key, 0).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(this.forgePos.y)
			forgeNpc.play(ak)
			this.cullableAnims?.push?.(forgeNpc)
		} else {
			const forgeKey = this.textures.exists('sm_npc_thoren_s') ? 'sm_npc_thoren_s' : sp.key
			forgeNpc = forgeKey === 'sm_npc_thoren_s'
				? this.add.image(this.forgePos.x, this.forgePos.y, forgeKey).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(this.forgePos.y)
				: this.add.sprite(this.forgePos.x, this.forgePos.y, forgeKey, 0).setOrigin(0.5, 1).setScale(NPC_MAP_SCALE).setDepth(this.forgePos.y)
		}
		addContactShadow(this, this.forgePos.x, this.forgePos.y + 2, 52, 15, this.forgePos.y - 2)
		forgeNpc.setInteractive({ useHandCursor: true })
		this.forgeNpc = forgeNpc
		this.forgeLabel = this.add
			.text(this.forgePos.x, this.forgePos.y - 118, 'Thợ rèn Sơn Môn', {
				font: 'bold 13px "Noto Serif", serif',
				color: '#F6EFD9',
				backgroundColor: 'rgba(27,30,43,0.90)',
				padding: { x: 7, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(this.forgePos.y + 20)
			.setVisible(false)
		forgeNpc.on('pointerover', () => this.forgeLabel.setVisible(true))
		forgeNpc.on('pointerout', () => {
			if (this.player && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.forgePos.x, this.forgePos.y) > 140) this.forgeLabel.setVisible(false)
		})

		this.questIcon = this.add.sprite(this.masterPos.x, this.masterPos.y - 130, SAMPLE_ASSETS.spritesheets.quest_icons.key, 0).setScale(1.2).setDepth(this.masterPos.y + 40)
		this.tweens.add({ targets: this.questIcon, y: this.masterPos.y - 140, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' })

		// 6. Các điểm tương tác / lối vào chế độ khắp 5 phân khu
		this.addInteractable({
			id: 'blacksmith',
			x: this.forgePos.x,
			y: this.forgePos.y,
			radius: 105,
			prompt: '[E] hoặc Click: Thợ rèn — Trang bị & Cửa hàng',
			ringColor: 0xf97316,
			sprite: forgeNpc,
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})
		this.addInteractable({
			id: 'master',
			x: this.masterPos.x,
			y: this.masterPos.y,
			radius: 120,
			prompt: '[E] hoặc Click: Nói chuyện với Sư phụ Huyền Chân',
			ringColor: 0xffd24a,
			sprite: this.master,
			onTrigger: () => this.openMasterDialogue(),
		})
		this.addInteractable({
			id: 'gate',
			x: h0.x,
			y: gateY,
			radius: 95,
			label: '⚔ Cổng Vượt Ải',
			prompt: '[E] hoặc Click: Vào Đấu Trường Vượt Ải',
			ringColor: 0xff7b54,
			onTrigger: () => this.exitPreview('menu'),
		})
		this.addInteractable({
			id: 'stele',
			x: bAcad.x,
			y: bAcad.y + 88,
			radius: 120,
			label: '🎧 Học Viện Cổ Ngữ',
			prompt: '[E] hoặc Click: Mở Học Viện Cổ Ngữ',
			ringColor: 0x64beff,
			sprite: this.steleSprite,
			onTrigger: () => this.exitPreview('daily'),
		})
		this.addInteractable({
			id: 'library',
			x: bAcad.x + 150,
			y: bAcad.y + 88,
			radius: 100,
			label: '📚 Sổ Từ Vựng',
			prompt: '[E] hoặc Click: Mở Sổ Từ Vựng',
			ringColor: 0xf59e0b,
			onTrigger: () => this.openDomModal((ui, done) => ui.h.onOpenLibrary ? ui.h.onOpenLibrary(done) : this.scene.get('BattleScene')?.game?.extras?.openLibrary(done)),
		})
		this.addInteractable({
			id: 'shop',
			x: bForge.x - 140,
			y: bForge.y + 88,
			radius: 100,
			label: '⚒ Rèn Phường & Cửa Hàng',
			prompt: '[E] hoặc Click: Nâng cấp trang bị & Mua đan dược',
			ringColor: 0xfde047,
			sprite: this.shopSprite,
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})
		this.addInteractable({
			id: 'dummy',
			x: bDojo.x,
			y: bDojo.y + 92,
			radius: 120,
			label: '📜 Võ Đường Luyện Công',
			prompt: '[E] hoặc Click: Mở Thẻ Từ Vựng',
			ringColor: 0x6eee96,
			sprite: this.dummySprite,
			onTrigger: () => this.exitPreview('practice'),
		})
		this.addInteractable({
			id: 'modes_dummy',
			x: bDojo.x + 160,
			y: bDojo.y + 92,
			radius: 105,
			label: '🏯 Diễn Võ Trường',
			prompt: '[E] hoặc Click: Boss Mẫu / Thủ Thành / Ghép Cặp',
			ringColor: 0xf97316,
			sprite: this.arenaDummySprite,
			onTrigger: () => this.toggleMiniModeMenu(),
		})
		this.addInteractable({
			id: 'revenge',
			x: bTower.x - 95,
			y: bTower.y + 88,
			radius: 110,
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
			x: bTower.x + 95,
			y: bTower.y + 88,
			radius: 110,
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

		// Cổng dịch chuyển lớn nằm gọn trên 2 ô sân phụ nối trực tiếp trục đường!
		const tlGatePos = { x: 4704, y: 6880 }
		const tkGatePos = { x: 4352, y: 4544 }
		this.trucLamGate = addGrandPortal(this, {
			x: tlGatePos.x, y: tlGatePos.y,
			texKey: 'portal_grand_jade', tint: 0x34d399, scale: 0.96,
			label: '🎋 Cổng Trúc Lâm',
			prompt: '[E] hoặc Click: Dịch chuyển sang Trúc Lâm',
			onTrigger: () => this.goToTrucLam(),
		})
		this.tangKinhCacGate = addGrandPortal(this, {
			x: tkGatePos.x, y: tkGatePos.y,
			texKey: 'portal_grand_gold', tint: 0xfbbf24, scale: 0.96,
			label: '📚 Tàng Kinh Các',
			prompt: '[E] hoặc Click: Vào Tàng Kinh Các',
			onTrigger: () => {
				this.switchingMap = true
				this.scene.start('TangKinhCacScene', { from: 'SonMonPreviewScene' })
			},
		})

		// 6b. 8 Sư huynh đệ / Đệ tử nội môn Sơn Môn (bám chặt bậc thềm Chính Điện, Học Viện, Rèn Phường, Võ Đường!)
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'son_mon',
			npcs: [
				{ id: 'sm_d_med1', name: 'Đệ tử Minh Tâm', imgKey: 'sm_disc_meditate1', x: h0.x - 160, y: 5624, action: 'meditate', dialog: '🧘 Minh Tâm: "Tâm tĩnh như nước giếng cổ, mỗi từ Cổ Ngữ tự khắc sâu vào trí nhớ."' },
				{ id: 'sm_d_med2', name: 'Đệ tử Thanh Liên', imgKey: 'sm_disc_meditate2', x: h0.x + 160, y: 5624, action: 'meditate', dialog: '🧘 Thanh Liên: "Hít thở đều — linh khí quanh Chính Điện đang tụ lại rất mạnh!"' },
				{ id: 'sm_d_sweep', name: 'Sư huynh Tịnh Trần', imgKey: 'sm_disc_sweep', x: h0.x - 216, y: 5952, action: 'sweep', dialog: '🧹 Tịnh Trần: "Quét sạch lá tùng mỗi sáng, lòng nhẹ tựa mây bay! Đệ nhớ giữ sân sạch nhé."' },
				{ id: 'sm_d_read', name: 'Sư tỷ Nhã Khanh', imgKey: 'sm_disc_read', x: bAcad.x - 110, y: bAcad.y + 88, action: 'sit_read', dialog: '📜 Nhã Khanh: "Ta đang chép lại bảng từ vựng mới của Trúc Lâm. Đọc kỹ ví dụ là nhớ lâu nhất!"' },
				{ id: 'sm_d_forge1', name: 'Đệ tử Thiết Hầu', imgKey: 'sm_disc_forge1', x: bForge.x - 96, y: bForge.y + 88, action: 'forge_hammer', dialog: '⚒ Thiết Hầu: "Thanh kiếm này vừa rèn xong! Đem đi thử lửa với đám quái Trúc Lâm đi!"' },
				{ id: 'sm_d_forge2', name: 'Đệ tử Lục Phong', imgKey: 'sm_disc_forge2', x: bForge.x + 108, y: bForge.y + 88, flip: true, action: 'sell', dialog: '🤝 Lục Phong: "Mặc thêm đồ ở Túi đồ [I] nhớ chọn cả Linh Thú (Pet) đi cùng nhé!"' },
				{ id: 'sm_d_sw1', name: 'Sư huynh Kiếm Nam', imgKey: 'sm_disc_sword1', x: bDojo.x - 84, y: bDojo.y + 112, action: 'spar', dialog: '⚔ Kiếm Nam: "Xuất chiêu gọn, giữ nhịp chắc! Đúng 3 câu liên tiếp được thưởng +1 Linh Khí!"' },
				{ id: 'sm_d_sw2', name: 'Sư tỷ Băng Nhi', imgKey: 'sm_disc_sword2', x: bDojo.x + 84, y: bDojo.y + 112, flip: true, action: 'spar', dialog: '🥋 Băng Nhi: "Thế thủ vững mới phản kích chuẩn! Tới Võ Đường luyện thêm cùng bọn ta nào!"' },
			],
		})

		// 7. Nhân vật + Camera bám mượt trên 16.384 × 12.288 (hero cao nhỉnh hơn NPC thường!)
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		this.player = this.add.sprite(sx, sy, this.avatarCfg.key, 0).setOrigin(0.5, 1).setScale(HERO_MAP_SCALE).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		this.player.play(this.avatarCfg.anims.idle.key)
		this.playerShadow = addContactShadow(this, sx, sy + 2, 48, 15, sy - 1)
		this.playerLabel = this.add
			.text(sx, sy + 8, activeHero.name, {
				font: 'bold 14px "Noto Serif", serif',
				color: '#9ee7ff',
				backgroundColor: '#101721cc',
				padding: { x: 8, y: 2 },
			})
			.setOrigin(0.5, 0)
			.setDepth(sy + 10)
		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).startFollow(this.player, true, 0.1, 0.1)

		// 8. Thác 3 tầng hùng vĩ + vách đá & hồ nước tự nhiên ĐẶT NGOÀI mép Đông sân Tháp Thử Thách (KHÔNG đặt trên gạch!)
		const wfX = sz[4].courtyard.x1 + 240
		const wfY = h4.y - 40
		addThreeTierWaterfall(this, { x: wfX, y: wfY, texKey: this.textures.exists('wf_grand_jade') ? 'wf_grand_jade' : 'lm_wf_mossy', scale: this.textures.exists('wf_grand_jade') ? 0.92 : 1.35, zoneKey: 'son_mon' })
		if (this.textures.exists('lm_pond_koi')) createAnimatedProp(this, wfX, wfY + 56, 'lm_pond_koi', { originX: 0.5, originY: 0.5, scale: 1.15, depth: 5 })
		addWarmGlow(this, h0.x - 196, 5675, 64, 0xffc86b, 0.24)
		addWarmGlow(this, h0.x + 196, 5675, 64, 0xffc86b, 0.24)
		addWarmGlow(this, forgeFirePos.x, forgeFirePos.y - 24, 86, 0xff7a33, 0.28)
		// 8b. Bố cục chuẩn video tham chiếu cho Sơn Môn: sân tập võ, bậc đá Chính Điện, góc sạp trà, hồ cá koi & hoa sen bên cầu
		this.buildVideoRefSonMonDetails(h0)

		// Mở rộng Sơn Môn: 18 công trình (3+4+6+3+2), 21 NPC bám công trình, sân gạch chữ nhật & hàng cây đóng khung
		spawnZoneBuildingsAndExpansion(this, 'son_mon', { colliderMode: 'center' })

		// Chỉ dẫn đường đi kiểu vệt sáng vàng mờ trên mặt đất (tự qua cầu khi khác bờ sông, tắt khi <= 120px)
		attachGroundQuestTrail(this, 'son_mon', () => {
			const q = quests.getZoneActiveQuest?.('son_mon')
			if (q?.status === 'ready') return { x: this.masterPos.x, y: this.masterPos.y, label: 'Sư phụ Huyền Chân' }
			if (q?.id === 'main_1') return { x: bAcad.x, y: bAcad.y + 88, label: 'Học Viện Cổ Ngữ' }
			if (q?.id === 'main_2' || q?.id === 'side_1') return { x: bDojo.x, y: bDojo.y + 92, label: 'Võ Đường Luyện Công' }
			return { x: tlGatePos.x, y: tlGatePos.y, label: 'Cổng Trúc Lâm' }
		})

		// 9. Điều khiển + HUD + Minimap + Chạy nhanh / Ngự Kiếm [F]
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'son_mon', zoneName: '⛩ Sơn Môn' })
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

		this.miniMenuObjs = []
		this.buildMiniModeMenu()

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
		bestBtn.on('pointerdown', () => this.openDomModal((ui, done) => ui.showBestiary100?.(done)))

		attachSubzoneSystem(this, 'son_mon')
		attachLivingWaterEffects(this, 'son_mon')
		attachMapPerformanceAndSprint(this, { baseSpeed: 245, sprintMult: 1.75, swordMult: 3.5 })
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W,
			worldH: WORLD_H,
			currentKey: 'SonMonPreviewScene',
			features: sz.map((s, idx) => ({
				x: s.teleport.x - 360,
				y: s.teleport.y - 300,
				w: 720,
				h: 600,
				color: [0x94a3b8, 0x38bdf8, 0xf97316, 0x22c55e, 0xfbbf24][idx] || 0x94a3b8,
				alpha: 0.48,
			})),
			portals: [
				{ x: tlGatePos.x, y: tlGatePos.y, color: 0x34d399 },
				{ x: tkGatePos.x, y: tkGatePos.y, color: 0xf59e0b },
			],
		})

		this.buildDialogueBox()
		this.refreshQuestHud()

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

	buildVideoRefSonMonDetails(h0) {
		// 1. Sân tập võ chữ nhật viền đá tại khu làng dưới (nằm giữa Bệ Truyền Tống & Cổng Sơn Môn)
		const ty = h0.y + 106
		const yard = this.add.graphics().setDepth(4)
		yard.fillStyle(0x6e6a5c, 0.90)
		yard.fillRoundedRect(h0.x - 134, ty - 62, 268, 124, 10)
		yard.fillStyle(0xb99d72, 0.92)
		yard.fillRoundedRect(h0.x - 122, ty - 50, 244, 100, 6)
		yard.lineStyle(2, 0x8f744f, 0.65)
		yard.strokeRoundedRect(h0.x - 110, ty - 38, 220, 76, 4)
		// Đường viền đá lát & hoa văn vòng tròn tâm sân võ
		yard.lineStyle(2, 0xd4c8ae, 0.55)
		yard.strokeCircle(h0.x, ty, 28)
		this.cullables.push(yard)
		if (this.textures.exists('sm_prop_gia_kiem')) {
			const wr = this.add.image(h0.x - 114, ty - 42, 'sm_prop_gia_kiem').setOrigin(0.5, 1).setScale(0.84).setDepth(ty - 42)
			this.cullables.push(wr)
		}

		// 2. Bậc thang đá đồ sộ dẫn lên Chính Điện phía Bắc + cặp đào hồng đối xứng & sương núi
		const stairs = this.add.graphics().setDepth(4.5)
		for (let i = 0; i < 6; i++) {
			const sy = 5648 - i * 16
			const sw = 196 - i * 8
			stairs.fillStyle(i % 2 === 0 ? 0xa39b88 : 0xb5ad9a, 0.94)
			stairs.fillRect(h0.x - sw / 2, sy, sw, 14)
			stairs.fillStyle(0x6b6557, 0.78)
			stairs.fillRect(h0.x - sw / 2, sy + 12, sw, 3)
		}
		this.cullables.push(stairs)
		const peachKey = this.textures.exists('sm_flora_peach') ? 'sm_flora_peach' : 'peach_tree'
		if (this.textures.exists(peachKey)) {
			for (const [px, py, fl] of [[h0.x - 244, 5580, false], [h0.x + 244, 5580, true]]) {
				addContactShadow(this, px, py - 2, 86, 22, py - 3)
				const pt = this.add.image(px, py, peachKey).setOrigin(0.5, 1).setScale(1.16).setFlipX(fl).setDepth(py)
				registerWindFlora(this, pt, { amp: 0.024 })
				this.cullables.push(pt)
			}
		}

		// 3. Góc sạp trà & bàn ghế nhỏ phía phải sân dưới
		if (this.textures.exists('vid_sm_tea_table')) {
			const tx = h0.x + 248, ty2 = h0.y + 114
			addContactShadow(this, tx, ty2 - 2, 84, 22, ty2 - 3)
			const tt = this.add.image(tx, ty2, 'vid_sm_tea_table').setOrigin(0.5, 1).setScale(1.0).setDepth(ty2)
			this.colliders.push({ x: tx, y: ty2 - 12, hw: 44, hh: 18 })
			addWarmGlow(this, tx, ty2 - 26, 48, 0xffc86b, 0.18)
			this.cullables.push(tt)
		}

		// 4. Hoa sen hồng & cá chép koi bơi nhảy quanh cầu vòm gỗ trên dòng sông uốn cong
		const bridgePts = [
			{ x: 5472 + Math.sin(5824 * 0.0020) * 16 + Math.sin(5824 * 0.0046) * 7, y: 5824 },
			{ x: 5472 + Math.sin(4544 * 0.0020) * 16 + Math.sin(4544 * 0.0046) * 7, y: 4544 },
			{ x: 7552 + Math.sin(5824 * 0.0020) * 16 + Math.sin(5824 * 0.0046) * 7, y: 5824 },
		]
		for (const bp of bridgePts) {
			if (this.textures.exists('vid_pink_lotus')) {
				for (const [ox, oy, sc] of [[-46, -126, 0.92], [44, -148, 0.84], [-34, 134, 0.88], [52, 118, 0.80]]) {
					const lt = this.add.image(bp.x + ox, bp.y + oy, 'vid_pink_lotus').setScale(sc).setDepth(4.2)
					registerWindFlora(this, lt, { mode: 'bob', baseY: bp.y + oy, amp: 2.2, freq: 1.5 })
					this.cullables.push(lt)
				}
			}
			if (this.textures.exists('koi_fish')) {
				for (const [ox, oy, delay] of [[-24, -158, 300], [28, 152, 1400]]) {
					const koi = this.add.image(bp.x + ox, bp.y + oy, 'koi_fish').setScale(0.76).setAlpha(0).setDepth(bp.y + oy + 8)
					const jump = () => {
						if (!this.scene.isActive('SonMonPreviewScene')) return
						const dir = Math.random() < 0.5 ? 1 : -1
						koi.setPosition(bp.x + ox - dir * 18, bp.y + oy + 4).setFlipX(dir < 0).setAngle(-dir * 20).setAlpha(1)
						this.tweens.add({
							targets: koi, x: bp.x + ox + dir * 18, angle: dir * 28, duration: 760,
							onComplete: () => { koi.setAlpha(0); this.time.delayedCall(2600 + Math.random() * 2000, jump) },
						})
						this.tweens.add({ targets: koi, y: bp.y + oy - 36, duration: 380, yoyo: true, ease: 'Sine.out' })
					}
					this.time.delayedCall(delay, jump)
				}
			}
		}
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
				.text(cfg.x, cfg.y - 124, cfg.label, {
					font: 'bold 13px "Noto Serif", serif',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 8, y: 3 },
				})
				.setOrigin(0.5, 1)
				.setDepth(cfg.y + 30)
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
		// Khung thoại NPC dùng DOM Celeste (npcDialogue.js)
		this.dialogueLines = null
	}

	openDialogue(lines, { skippable = false, onClose = null } = {}) {
		this.dialogueLines = lines
		this.dialogueOnClose = onClose
		this.promptText?.setVisible(false)
		openNpcDialogue({
			lines,
			skippable,
			onDone: () => {
				const cb = this.dialogueOnClose
				this.dialogueLines = null
				this.dialogueOnClose = null
				if (cb) cb()
				this.refreshQuestHud()
			},
		})
	}

	closeDialogue() {
		if (!this.dialogueLines) return
		closeNpcDialogue()
	}

	openMasterDialogue() {
		if (trucLamSecret.getStep() === 0) {
			trucLamSecret.acceptFromElder()
			this.refreshQuestHud()
			return this.openDialogue([
				{ speaker: 'Sư phụ Huyền Chân', text: 'Gần đây yêu thú xuất hiện bất thường tại Trúc Lâm (Cấp 5–15), vài đệ tử đi hái thuốc đã mất tích.' },
				{ speaker: 'Sư phụ Huyền Chân', text: 'Ta giao nhiệm vụ chính “Bí Mật Sau Rừng Trúc” (Bước 1/7 xong)! Hãy sang Trúc Lâm điều tra Hang Yêu Thú nhé!' },
			])
		}
		const res = quests.claimReady()
		if (res.claimed.length) {
			const names = res.claimed.map((q) => q.title).join(', ')
			const lines = [{ speaker: 'Sư phụ Sơn Môn', text: `Tuyệt lắm! Đệ tử đã hoàn thành: ${names}. Nhận thưởng +${res.totalXp} Kinh nghiệm và +${res.totalCoins} Linh thạch!` }]
			if (res.unlocked.length) {
				const next = res.unlocked[0]
				quests.acceptAvailable()
				lines.push({ speaker: 'Sư phụ Sơn Môn', text: `Nhiệm vụ mới (${next.type}): “${next.title}” — ${next.desc}` })
			}
			return this.openDialogue(lines)
		}
		const accepted = quests.acceptAvailable()
		if (accepted.length) {
			return this.openDialogue([
				{ speaker: 'Sư phụ Sơn Môn', text: 'Chào mừng đệ tử! Đây là các nhiệm vụ tu luyện Cổ Ngữ đầu tiên dành cho con:' },
				{ speaker: 'Sư phụ Sơn Môn', text: accepted.map((q) => `• [${q.type}] ${q.title}: ${q.desc}`).join('\n') },
			])
		}
		const active = quests.getAll().filter((q) => q.status === 'active')
		if (active.length) {
			return this.openDialogue([{ speaker: 'Sư phụ Sơn Môn', text: `Đệ tử đang thực hiện:\n${active.map((q) => `• [${q.type}] ${q.title}: ${q.desc}`).join('\n')}` }])
		}
		return this.openDialogue([{ speaker: 'Sư phụ Sơn Môn', text: 'Con đã hoàn thành toàn bộ thử thách hiện tại tại Sơn Môn! Hãy bước vào Trúc Lâm để tiếp tục hành trình.' }])
	}

	showDialogueLine() {}

	advanceDialogue() {}

	refreshQuestHud() {
		const iconState = quests.getNpcIconState()
		if (this.questIcon) {
			if (iconState === 'done') this.questIcon.setVisible(false)
			else {
				this.questIcon.setVisible(true)
				this.questIcon.setFrame(iconState === 'ready' ? 1 : iconState === 'available' ? 0 : 2)
			}
		}
		if (this.zoneHud) this.zoneHud.refresh()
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
			b.on('pointerdown', () => { this.setMiniModeVisible(false); fn() })
			return b
		}
		const b1 = mk(322, '👹 Đấu Boss Mẫu (Khiên 50%)', () => {
			const battle = this.scene.get('BattleScene')
			if (battle?.game) { this.exitPreview('lobby'); battle.game.start('boss_trial') }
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
		if (battle?.game?.ui) {
			if (targetScreen === 'menu') battle.game.ui.showMenu()
			else if (targetScreen === 'daily') battle.game.ui.showDaily()
			else if (targetScreen === 'practice') battle.game.ui.showPractice()
			else if (battle.game.backToLobby) battle.game.backToLobby()
			else battle.game.ui.showLobby()
		}
	}

	update(_, delta) {
		const dt = Math.min(delta, 100) / 1000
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
		const animKey = moving ? this.avatarCfg.anims.walk.key : this.avatarCfg.anims.idle.key
		if (this.player.anims.currentAnim?.key !== animKey) this.player.play(animKey)

		if (moving) {
			const len = Math.hypot(vx, vy)
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 245
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt)
		}

		updateHeroDirectionalState(this, vx, vy, performance.now())
		if (this.masterLabel && this.masterPos) {
			this.masterLabel.setVisible(Phaser.Math.Distance.Between(this.player.x, this.player.y, this.masterPos.x, this.masterPos.y) <= 140)
		}
		if (this.forgeLabel && this.forgePos) {
			this.forgeLabel.setVisible(Phaser.Math.Distance.Between(this.player.x, this.player.y, this.forgePos.x, this.forgePos.y) <= 140)
		}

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
