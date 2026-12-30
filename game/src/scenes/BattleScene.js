import { addSakura } from '../sakura'
import applyScenery from '../scenery'
import Phaser from 'phaser'
import { BattleCameraController } from '../cameraJuice'
import { attachBattlePostFX } from '../shaders/PostFXPipelines'

import { GAME_W, GAME_H, GROUND_Y, IMAGE_KEYS, LAYERS, FOG_BANDS } from '../config'
import { AGES, currentAge } from '../ages'
import { ensureTextures } from '../utils/FallbackTextures'
import { HEROES, ENEMIES } from '../characters'
import { SAMPLE_ASSETS } from '../assetsManifest'
import BattleStageLayers from './BattleStageLayers'
import { MONSTERS, getElementMultiplier } from '../data/monsters'
import { ITEMS } from '../data/items'
import VFX, { VFX_ATLASES } from '../vfx'
import Fighter from '../Fighter'
import audio from '../audio'
import UI from '../ui'
import Game from '../game'
import { loadCustom } from '../vocab'

const ALL_CHARS = [...HEROES, ...ENEMIES]
// Danh sách file PNG có sẵn trong public/images/ do Vite truyền vào (tránh 404 console cho ảnh nền chưa thêm)
const AVAILABLE_BG = new Set(typeof __PUBLIC_IMAGES__ !== 'undefined' ? __PUBLIC_IMAGES__ : [])
const AVAILABLE_VFX = new Set(typeof __PUBLIC_VFX__ !== 'undefined' ? __PUBLIC_VFX__ : [])

export default class BattleScene extends Phaser.Scene {
	constructor() {
		super('BattleScene')
		this.layers = []
		this.fallbackKeys = new Set()
	}

	preload() {
		const label = this.add.text(640, 330, 'Đang tải… 0%', { fontSize: '30px', color: '#3a2a10' }).setOrigin(0.5)
		const bar = this.add.rectangle(340, 380, 1, 14, 0xa32525).setOrigin(0, 0.5)
		const onProgress = (p) => {
			if (label.active) label.setText(`Đang tải… ${Math.round(p * 100)}%`)
			if (bar.active) bar.width = 600 * p
		}
		this.load.on('progress', onProgress)
		this.load.once('complete', () => {
			this.load.off('progress', onProgress)
			label.destroy()
			bar.destroy()
		})
		// Thiếu file nhân vật / vfx => loaderror => bỏ qua, tự vẽ fallback ở create()
		this.load.on('loaderror', (file) => console.warn(`[assets] tải lỗi ${file.url}, dùng đồ họa fallback`))

		// Nạp ảnh nền nếu có sẵn trong public/images/
		for (const key of IMAGE_KEYS) {
			if (AVAILABLE_BG.has(key)) this.load.image(key, `images/${key}.webp`)
		}
		// Luôn nạp đủ 6 ảnh nhân vật từ public/images/ (chỉ dùng fallback nếu tải lỗi)
		for (const ch of ALL_CHARS) this.load.image(ch.id, ch.image)
		const has = new Set(__PUBLIC_POSES__)
		for (const ch of ALL_CHARS) for (let p = 0; p < 6; p++) {
			if (has.has(`${ch.id}_${p}`)) this.load.image(`${ch.id}_p${p}`, `images/poses/${ch.id}_${p}.webp`)
		}
		for (const h of HEROES) for (const age of AGES) for (let p = 0; p < 6; p++) {
			if (has.has(`${h.id}_${age}_${p}`)) this.load.image(`${h.id}_${age}_p${p}`, `images/poses/${h.id}_${age}_${p}.webp`)
		}
		for (const [mKey, mPath] of Object.entries(SAMPLE_ASSETS.monsters)) {
			this.load.image(`solo_mob_${mKey}`, mPath)
		}
		for (const group of [SAMPLE_ASSETS.v3Monsters, SAMPLE_ASSETS.v3Wildlife, SAMPLE_ASSETS.v3Bosses]) {
			for (const mPath of Object.values(group || {})) {
				const stem = mPath.split('/').pop().replace(/\.[^.]+$/, '')
				const key = `solo_mob_${stem}`
				if (!this.textures.exists(key)) this.load.image(key, mPath)
			}
		}
		// M3-M4 Pilot: Nạp spritesheet cử động thật 5 trạng thái (64x64) cho Nữ Hiệp & Ma Đao Thủ
		for (const [charKey, cfg] of Object.entries(SAMPLE_ASSETS.battleSheets || {})) {
			for (const [st, stCfg] of Object.entries(cfg.states || {})) {
				const texKey = `sheet_${charKey}_${st}`
				if (!this.textures.exists(texKey)) {
					this.load.spritesheet(texKey, stCfg.path, {
						frameWidth: cfg.frameWidth || 64,
						frameHeight: cfg.frameHeight || 64,
					})
				}
			}
		}
		for (const [zKey, aPath] of Object.entries(SAMPLE_ASSETS.arenas)) {
			this.load.image(`arena_${zKey}`, aPath)
		}
		for (const [zKey, hPath] of Object.entries(SAMPLE_ASSETS.stageHd || {})) {
			this.load.image(`stage_hd_${zKey}`, hPath)
		}
		// Preload đạo cụ PNG rời cho trung cảnh 5 layer của cả 6 vùng (không dùng 1 background dính liền)
		for (const key of [
			'son_mon_gate', 'peach_tree', 'stone_lantern',
			'bamboo_dense', 'bamboo_pavilion',
			'bookshelf_ancient', 'lantern_wood',
			'pine_snow', 'ice_crystal', 'snow_lantern',
			'broken_pillar', 'demon_brazier', 'demon_banner',
			'cloud_cluster', 'jade_pillar', 'palace_lantern',
		]) {
			if (SAMPLE_ASSETS.obstacles[key]) this.load.image(key, SAMPLE_ASSETS.obstacles[key])
		}
		this.load.image('battle_meadow_bg', 'assets/maps/arenas/battle_meadow_bg.webp')
		// M1: Đã bỏ nạp sớm 80 spritesheet quai_v2 pixel vào BattleScene (trận HD chỉ dùng ảnh HD)

		// Nạp toàn bộ sprite-sheet hiệu ứng từ public/vfx/
		for (const v of VFX_ATLASES) {
			this.load.atlas(`vfx_${v.name}`, `vfx/${v.name}.png`, `vfx/${v.name}.json`)
		}
		// Nạp có điều kiện spritesheet VFX cắt từ video AI (chỉ nạp khi file tồn tại để tránh 404)
		if (AVAILABLE_VFX.has('vfx_nguyet_giao_wave')) {
			this.load.spritesheet('vfx_nguyet_giao_wave', 'assets/vfx/vfx_nguyet_giao_wave.png', {
				frameWidth: 160,
				frameHeight: 160,
			})
		}
	}

	create() {
		this.monstersDb = MONSTERS
		this.itemsDb = ITEMS
		this.getElementMultiplier = getElementMultiplier
		this.spirit = 2
		this.maxSpirit = 6
		this.guardActive = false
		this.bossShieldActive = false
		const allKeys = [...IMAGE_KEYS, ...ALL_CHARS.map((c) => c.id)]
		const fallback = ensureTextures(this, allKeys)
		this.fallbackKeys = new Set(fallback)
		const charFallbacks = ALL_CHARS.map((c) => c.id).filter((id) => this.fallbackKeys.has(id))
		if (charFallbacks.length) {
			console.warn(`[assets] nhân vật dùng fallback: ${charFallbacks.join(', ')}`)
		}

		this.buildLayers()
		this.registerBattleSheetAnims()
		this.registerQuaiV2Anims()
		this.stageLayers = new BattleStageLayers(this)
		this.stageLayers.setZone('truc_lam')
		this.zoneBackdrop = this.add
			.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x163022, 1)
			.setDepth(8.6)
			.setScrollFactor(0)
			.setVisible(false)
		this.meadowBg = this.add
			.image(GAME_W / 2, GAME_H / 2, 'battle_meadow_bg')
			.setDisplaySize(GAME_W, GAME_H)
			.setDepth(8.8)
			.setScrollFactor(0)
			.setVisible(false)
		this.arenaPlatform = this.add
			.image(GAME_W / 2, 415, 'arena_truc_lam')
			.setDepth(8.5)
			.setScale(0.88)
			.setScrollFactor(0)
			.setVisible(false)
		this.vfx = new VFX(this)
		this.camJuice = new BattleCameraController(this)
		this.battlePostFX = attachBattlePostFX(this)
		this.buildFighters()
		this.buildGame()
		addSakura(this)
		applyScenery(this, 0)
		this.events.on('wake', () => {
			if (this.cameras?.main) {
				this.cameras.main.resetFX?.()
				this.cameras.main.setAlpha?.(1)
			}
			this.camJuice?.reset()
			this.battlePostFX?.syncQuality()
			this.battlePostFX?.reset()
			audio.setLowHpTension?.(false)
		})
		this.events.on('sleep', () => {
			this.camJuice?.reset()
			this.battlePostFX?.reset()
			audio.setLowHpTension?.(false)
		})
		this.events.once('shutdown', () => {
			this.camJuice?.destroy()
			this.battlePostFX?.detach()
			audio.setLowHpTension?.(false)
		})
		// mở khóa âm thanh ở lần chạm đầu tiên
		this.input.once('pointerdown', () => audio.unlock())
	}

	buildLayers() {
		for (const L of LAYERS) {
			const ts = this.add.tileSprite(-40, L.name === 'sky' ? -30 : L.y, GAME_W + 80, L.name === 'sky' ? L.h + 60 : L.name === 'ground' ? L.h + 30 : L.h, L.key).setOrigin(0, 0).setScrollFactor(0).setDepth(L.depth)
			// ảnh thật có thể khác kích thước: co theo chiều cao vùng hiển thị
			const frame = this.textures.get(L.key).getSourceImage()
			if (frame.height !== L.h && L.name !== 'sky') {
				const s = L.h / frame.height
				ts.setTileScale(s, s)
			}
			if (L.variant === 1) {
				ts.setAlpha(0.85)
				ts.tileOffset = 300
			}
			ts.layer = L
			this.layers.push(ts)
		}
	}

	buildFog() {
		for (const f of FOG_BANDS) {
			this.add.image(0, f.y, 'fog').setOrigin(0, 0).setDisplaySize(GAME_W, f.h).setAlpha(f.alpha).setScrollFactor(0).setDepth(f.depth)
		}
	}

	// Lấy ảnh xem trước cho thẻ chọn tướng (dùng ảnh thật từ public/images/, fallback nếu lỗi)
	getHeroPreviews() {
		const previews = {}
		for (const hero of HEROES) {
			if (this.fallbackKeys.has(hero.id)) {
				const src = this.textures.get(hero.id)?.getSourceImage()
				previews[hero.id] = src && typeof src.toDataURL === 'function' ? src.toDataURL() : hero.image
			} else {
				previews[hero.id] = hero.image
			}
		}
		// ảnh xem trước đổi theo độ tuổi hiện tại
		const has = new Set(__PUBLIC_POSES__)
		for (const hero of HEROES) {
			const base = previews[hero.id]
			Object.defineProperty(previews, hero.id, {
				get: () => (has.has(`${hero.id}_${currentAge()}_0`) ? `images/poses/${hero.id}_${currentAge()}_0.webp` : base),
			})
		}
		return previews
	}

	registerBattleSheetAnims() {
		for (const [charKey, cfg] of Object.entries(SAMPLE_ASSETS.battleSheets || {})) {
			for (const [st, stCfg] of Object.entries(cfg.states || {})) {
				const texKey = `sheet_${charKey}_${st}`
				const animKey = `anim_${charKey}_${st}`
				if (!this.textures.exists(texKey)) continue
				this.textures.get(texKey).setFilter(Phaser.Textures.FilterMode.NEAREST)
				if (!this.anims.exists(animKey)) {
					this.anims.create({
						key: animKey,
						frames: this.anims.generateFrameNumbers(texKey, {
							start: 0,
							end: Math.max(0, (stCfg.frames || 1) - 1),
						}),
						frameRate: stCfg.fps || 10,
						repeat: stCfg.repeat ?? 0,
					})
				}
			}
		}
	}

	registerQuaiV2Anims() {
		// Chỉ đăng ký khi texture đã thực sự được nạp (không nạp thừa 80 sheet pixel trong trận HD)
		const manifest = this.cache.json.get('quai_v2_manifest')
		if (!manifest) return
		const monsters = manifest?.monsters || {}
		for (const id of Object.keys(SAMPLE_ASSETS.quaiV2.truc_lam)) {
			const mAnims = monsters[id]?.anims || {}
			for (const [st, def] of [
				['di_chuyen', { frames: 4, frameRate: 8, repeat: -1 }],
				['danh', { frames: 4, frameRate: 10, repeat: 0 }],
				['trung_don', { frames: 3, frameRate: 9, repeat: 0 }],
				['chet', { frames: 4, frameRate: 8, repeat: 0 }],
			]) {
				const animKey = `qv2_tl_${id}_${st}`
				const texKey = animKey
				if (!this.anims.exists(animKey) && this.textures.exists(texKey)) {
					const cfg = mAnims[st] || def
					this.anims.create({
						key: animKey,
						frames: this.anims.generateFrameNumbers(texKey, { start: 0, end: (cfg.frames || def.frames) - 1 }),
						frameRate: cfg.frameRate || def.frameRate,
						repeat: cfg.repeat ?? def.repeat,
					})
				}
			}
		}
	}

	runWhenAwake(fn) {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		this.cameras?.main?.resetFX?.()
		this.cameras?.main?.setAlpha?.(1)
		if (this.tweens) this.tweens.timeScale = 1
		if (this.time) this.time.timeScale = 1
		this.scene.bringToTop('BattleScene')

		let ran = false
		const exec = () => {
			if (ran) return
			ran = true
			if (this.tweens) this.tweens.timeScale = 1
			if (this.time) this.time.timeScale = 1
			try {
				fn?.()
			} catch (err) {
				console.error('[BattleScene] runWhenAwake lỗi:', err)
			}
		}

		if (this.scene.isSleeping('BattleScene')) {
			this.events.once('wake', exec)
			this.scene.wake('BattleScene')
			setTimeout(exec, 60)
		} else {
			exec()
		}
	}

	setArenaZone(zone) {
		try {
			this.stageLayers?.setZone(zone || 'truc_lam')
			if (this.meadowBg) this.meadowBg.setVisible(false)
			if (this.zoneBackdrop) this.zoneBackdrop.setVisible(false)
		} catch (err) {
			console.error(`[BattleScene] setArenaZone(${zone}) lỗi, dùng nền dự phòng:`, err)
			if (this.zoneBackdrop) this.zoneBackdrop.setVisible(true)
		}
	}

	setFightersVisible(visible) {
		// Luôn dùng hệ thống 5 layer có chiều sâu thay vì 1 tấm ảnh background dính liền
		if (this.zoneBackdrop) this.zoneBackdrop.setVisible(false)
		if (this.meadowBg) this.meadowBg.setVisible(false)
		if (this.arenaPlatform) this.arenaPlatform.setVisible(false)
		try {
			this.stageLayers?.setVisible(visible)
		} catch (err) {
			console.error('[BattleScene] stageLayers.setVisible lỗi, bật nền dự phòng:', err)
			if (visible && this.zoneBackdrop) this.zoneBackdrop.setVisible(true)
		}
		if (!visible) {
			;(this.heroUnits || []).forEach((u) => u.setVisible(false))
			;(this.enemyUnits || []).forEach((u) => u.setVisible(false))
		} else {
			;(this.heroUnits || []).forEach((u, i) => u.setVisible(i < (this.game?.party?.length || 1)))
			;(this.enemyUnits || []).forEach((u, i) => u.setVisible(i < (this.game?.enemies?.length || 1)))
		}
	}

	buildGame() {
		const ui = new UI(
			{
				onSelectHero: (heroId) => this.game.selectHero(heroId),
				onStart: (lv, heroId, topic) => {
					audio.unlock()
					this.game.start(lv, heroId, topic)
				},
				onCustomPlay: (text) => {
					audio.unlock()
					return this.game.playCustom(text)
				},
				onAnswer: (i) => this.game.answer(i),
				onUseItem: (id) => this.game.useItem(id),
				onSpiritAction: (actionId) => this.game.triggerSpiritAction(actionId),
				onToggleAuto: () => this.game.toggleAuto(),
				onToggleSpeed: () => this.game.toggleSpeed(),
				onBreakShield: () => this.game.startShieldBreak(),
				onFlee: () => this.game.fleeBattle(),
				onUltimate: () => this.game.triggerUltimate(),
				onReplay: () => this.game.start(this.game.level, this.game.heroData.id),
				onMenu: () => this.game.backToMenu(),
				onLobby: () => this.game.backToLobby(),
				onSoloMonster: (monster) => {
					audio.unlock()
					const worldKeys = ['LangKhoiDauScene', 'SonMonPreviewScene', 'TrucLamScene', 'TangKinhCacScene', 'TuyetSonScene', 'MaVucScene', 'ThienGioiScene']
					let activeWorld = null
					for (const sk of worldKeys) {
						if (this.scene.isActive(sk)) {
							activeWorld = sk
							this.scene.stop(sk)
						} else if (this.scene.isSleeping(sk)) {
							this.scene.stop(sk)
						}
					}
					this.runWhenAwake(() => {
						this.game.startSoloMonster(monster, activeWorld, {})
					})
				},
				onReturnMap: (sceneKey, opts) => {
					document.activeElement?.blur?.()
					if (this.tweens) this.tweens.timeScale = 1
					if (this.time) this.time.timeScale = 1
					this.cameras?.main?.resetFX?.()
					const uiEl = document.getElementById('ui')
					if (uiEl) uiEl.style.display = 'none'
					if (this.game?.ui) {
						this.game.ui.hud?.classList.add('hidden')
						this.game.ui.quiz?.classList.add('hidden')
						this.game.ui.result?.classList.add('hidden')
						this.game.ui.hideToast?.()
						this.game.ui.hideBanner?.()
					}
					this.setFightersVisible(false)
					if (this.scene.isActive(sceneKey) || this.scene.isSleeping(sceneKey)) {
						this.scene.stop(sceneKey)
					}
					this.scene.sleep('BattleScene')
					this.scene.launch(sceneKey, opts || {})
				},
				onExploreSonMon: () => {
					document.activeElement?.blur?.()
					const uiEl = document.getElementById('ui')
					if (uiEl) uiEl.style.display = 'none'
					this.setFightersVisible(false)
					for (const sk of ['LangKhoiDauScene', 'SonMonPreviewScene', 'TrucLamScene', 'TangKinhCacScene', 'TuyetSonScene', 'MaVucScene', 'ThienGioiScene']) {
						if (this.scene.isActive(sk) || this.scene.isSleeping(sk)) this.scene.stop(sk)
					}
					this.scene.sleep('BattleScene')
					this.scene.launch('LangKhoiDauScene')
				},
				onScreenChange: (screen) => this.setFightersVisible(screen === 'battle'),
			},
			{ customCount: loadCustom().length, heroPreviews: this.getHeroPreviews() }
		)
		this.game = new Game(this, ui)
		// Mở đầu ở Sảnh/Trang chủ -> ẩn các nhân vật chiến đấu
		this.setFightersVisible(false)
	}

	buildFighters() {
		// Quái bên trái, Ta bên phải — xếp so le rộng thoáng để tên và thanh máu KHÔNG bao giờ đè nhau (M4)
		const heroSlots = [
			{ x: 780, y: 274 },
			{ x: 1005, y: 312 },
			{ x: 805, y: 492 },
			{ x: 965, y: 468 },
		]
		const enemySlots = [
			{ x: 420, y: 320 },
			{ x: 215, y: 350 },
			{ x: 445, y: 472 },
			{ x: 240, y: 502 },
			{ x: 332, y: 408 },
		]
		this.heroUnits = heroSlots.map((pos, i) => {
			const hData = HEROES[i % HEROES.length]
			return new Fighter(this, this.vfx, { char: hData, x: pos.x, feetY: pos.y, dir: -1, slotIndex: i })
		})
		this.enemyUnits = enemySlots.map((pos, idx) => {
			const f = new Fighter(this, this.vfx, { char: ENEMIES[0], x: pos.x, feetY: pos.y, dir: 1, slotIndex: idx + 4 })
			f.sprite.setInteractive({ useHandCursor: true })
			f.sprite.on('pointerdown', () => this.game?.selectTarget?.(idx))
			return f
		})
		this.hero = this.heroUnits[0]
		this.enemy = this.enemyUnits[0]
	}

	update(time, delta) {
		if (!this.cameras?.main || !this.vfx || !this.game) return
		this.camJuice?.update(Math.min(delta, 50) / 1000, this.game?.stageCamX ?? 0)
		const camX = this.cameras.main.scrollX
		for (const ts of this.layers) {
			const L = ts.layer
			ts.tilePositionX = camX * L.scroll + (ts.tileOffset || 0) + (L.drift ? (time / 1000) * L.drift : 0)
		}
		this.stageLayers?.update(camX, time)
		this.vfx.update(delta, time)
		;(this.heroUnits || []).forEach((u) => u.update())
		;(this.enemyUnits || []).forEach((u) => u.update())
		this.game.update(delta)
	}
}
