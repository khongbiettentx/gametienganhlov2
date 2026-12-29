// Engine bản đồ cảnh quan liền mạch 60 FPS (Scenic Map v2 — bám sát 2 video tham chiếu)
// Thay thế hoàn toàn ChunkManager 16K nặng nề bằng 1 nền panorama sắc nét + collision rect chính xác +
// wildlife động (gà, thuyền, bò yak, hạc, cá koi) + hiệu ứng môi trường nhẹ (<= 28 hạt/vùng).
import Phaser from 'phaser'
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	addWarmGlow,
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
	addContactShadow,
	safeQueueLoad,
} from './MapNavigation.js'
import { HEROES } from '../characters.js'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { MONSTERS_BY_ZONE } from '../data/monsters.js'
import { playZoneIntroCutscene } from '../ui/cutscenes.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'
import { isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js'
import { GAME_W } from '../config.js'

export const HERO_SCENIC_SCALE = 1.48
export const NPC_SCENIC_SCALE = 1.32

export function preloadScenicCommons(scene, { mapKey, mapPath, extraObstacles = [], extraNpcStand = [], extraNpcAnim = [], extraSheets = [] } = {}) {
	if (mapKey && mapPath && !scene.textures.exists(mapKey)) {
		scene.load.image(mapKey, mapPath)
	}
	preloadHeroSpritesheets(scene)
	for (const k of ['spirit_herb', 'koi_fish', 'hn_wooden_boat', 'tl_critter_ga', 'ts_prop_yak', 'vid_pink_lotus', 'ow_waypoint_pad', ...extraObstacles]) {
		const p = SAMPLE_ASSETS.obstacles?.[k]
		if (p && !scene.textures.exists(k)) scene.load.image(k, p)
	}
	for (const nk of extraNpcStand) {
		const p = SAMPLE_ASSETS.npcStand?.[nk]
		if (p && !scene.textures.exists(nk)) scene.load.image(nk, p)
	}
	for (const nk of extraNpcAnim) {
		const ac = SAMPLE_ASSETS.animatedNpcSheets?.[nk]
		if (ac?.path && !scene.textures.exists(ac.key)) {
			scene.load.spritesheet(ac.key, ac.path, { frameWidth: ac.frameWidth, frameHeight: ac.frameHeight })
		}
	}
	for (const sk of extraSheets) {
		const cfg = SAMPLE_ASSETS.spritesheets?.[sk]
		if (cfg?.path && !scene.textures.exists(cfg.key)) {
			scene.load.spritesheet(cfg.key, cfg.path, { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight })
		}
	}
	if (SAMPLE_ASSETS.pets?.pet_crane && !scene.textures.exists(SAMPLE_ASSETS.pets.pet_crane.key)) {
		scene.load.spritesheet(SAMPLE_ASSETS.pets.pet_crane.key, SAMPLE_ASSETS.pets.pet_crane.path, {
			frameWidth: SAMPLE_ASSETS.pets.pet_crane.frameWidth,
			frameHeight: SAMPLE_ASSETS.pets.pet_crane.frameHeight,
		})
	}
	if (SAMPLE_ASSETS.spritesheets?.quest_icons && !scene.textures.exists('quest_icons')) {
		scene.load.spritesheet('quest_icons', SAMPLE_ASSETS.spritesheets.quest_icons.path, { frameWidth: 32, frameHeight: 32 })
	}
	if (SAMPLE_ASSETS.items?.kiem && !scene.textures.exists('fly_sword_jade')) {
		scene.load.image('fly_sword_jade', SAMPLE_ASSETS.items.kiem)
	}
	if (!scene.textures.exists('vfx_halo')) scene.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json')
	if (!scene.textures.exists('vfx_magic-circle-cast')) scene.load.atlas('vfx_magic-circle-cast', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json')
}

export function createScenicWorld(scene, cfg) {
	const {
		zoneKey,
		zoneTitle,
		mapKey,
		worldW,
		worldH,
		spawnX,
		spawnY,
		solidRects = [],
		waterRects = [],
		bridgeRects = [],
		waypoints = [],
		portals = [],
		glows = [],
		waterfalls = [],
		particles = null,
		baseSpeed = 240,
		extraHud = '',
		fadeColor = [0, 0, 0],
	} = cfg

	const uiEl = document.getElementById('ui')
	if (uiEl) uiEl.style.display = 'none'

	scene.cameras.main.fadeIn(260, fadeColor[0], fadeColor[1], fadeColor[2])
	scene.worldW = worldW
	scene.worldH = worldH
	scene.interactables = []
	scene.cullables = []
	scene.colliders = []
	scene.isTransitioning = false
	scene.inBattle = false
	scene.__scenicWaypoints = waypoints
	scene.__scenicSolidRects = solidRects
	scene.__scenicWaterRects = waterRects
	scene.__scenicBridgeRects = bridgeRects
	scene.__activePatrols = []
	scene.__ambientParticles = []

	// 1. Nền bản đồ cảnh quan liền mạch (1 draw call duy nhất → 60 FPS tuyệt đối!)
	scene.add.image(0, 0, mapKey).setOrigin(0, 0).setDisplaySize(worldW, worldH).setDepth(0)

	// 2. Quầng sáng radial mượt cho đèn lồng / lửa trại / cổ ngữ (KHÔNG viền tròn sắc cạnh)
	for (const gl of glows) {
		addWarmGlow(scene, gl.x, gl.y, gl.r ?? 64, gl.color ?? 0xffc86b, gl.alpha ?? 0.24)
	}

	// 3. Vòng bọt nước động tại chân thác nước
	for (const wf of waterfalls) {
		const ring = scene.add
			.ellipse(wf.x, wf.y, wf.w ?? 96, wf.h ?? 34, wf.color ?? 0xe0f2fe, 0.14)
			.setStrokeStyle(2.2, wf.color ?? 0xe0f2fe, 0.72)
			.setDepth(5)
		scene.tweens.add({ targets: ring, scaleX: 1.48, scaleY: 1.38, alpha: 0, duration: 1500, repeat: -1, ease: 'Sine.out' })
	}

	// 4. Hạt môi trường nhẹ (<= 26 hạt màn hình, không gây lag)
	if (particles) {
		const count = Math.min(26, particles.count || 20)
		const kind = particles.kind || 'mote'
		for (let i = 0; i < count; i++) {
			const px = Phaser.Math.Between(0, 1280)
			const py = Phaser.Math.Between(0, 720)
			let spr
			if (kind === 'petal') {
				spr = scene.add.ellipse(px, py, Phaser.Math.Between(5, 8), Phaser.Math.Between(3, 4), i % 2 ? 0xf9a8d4 : 0xfbcfe8, 0.85)
			} else if (kind === 'leaf') {
				spr = scene.add.ellipse(px, py, 9, 3.5, i % 2 ? 0x6ee7b7 : 0xa3e635, 0.78)
			} else if (kind === 'snow') {
				spr = scene.add.circle(px, py, i % 3 === 0 ? 3 : 2, i % 2 ? 0xffffff : 0xe0f2fe, 0.8)
			} else if (kind === 'ember') {
				spr = scene.add.circle(px, py, i % 3 === 0 ? 2.5 : 1.8, i % 2 ? 0xf97316 : 0xfef08a, 0.82)
			} else {
				spr = scene.add.circle(px, py, i % 3 === 0 ? 3 : 2, particles.color ?? 0xfef08a, 0.72).setBlendMode(Phaser.BlendModes.ADD)
			}
			spr.setScrollFactor(0).setDepth(8950)
			scene.__ambientParticles.push({
				spr,
				vx: particles.vx ? Phaser.Math.FloatBetween(particles.vx[0], particles.vx[1]) : 0,
				vy: particles.vy ? Phaser.Math.FloatBetween(particles.vy[0], particles.vy[1]) : 0,
				rot: kind === 'petal' || kind === 'leaf' ? Phaser.Math.FloatBetween(-1.5, 1.5) : 0,
			})
		}
	}

	// 5. Nhân vật chính + nhãn + camera bám gọn đúng kích thước bản đồ cảnh quan
	const avatar = resolveHeroAvatar(scene)
	scene.avatarCfg = avatar
	const activeHero = HEROES.find((h) => h.id === getActiveHeroId(scene)) || HEROES[0]
	scene.playerShadow = addContactShadow(scene, spawnX, spawnY + 2, 34, 11, Math.max(4, spawnY - 2))
	scene.player = scene.add.sprite(spawnX, spawnY, avatar.key, 0).setOrigin(0.5, 1).setScale(HERO_SCENIC_SCALE).setDepth(spawnY)
	applyHeroVisualEquipment(scene, scene.player)
	if (avatar.anims?.idle?.key && scene.anims.exists(avatar.anims.idle.key)) {
		scene.player.play(avatar.anims.idle.key)
	}
	scene.playerLabel = scene.add
		.text(spawnX, spawnY + 6, activeHero.name, {
			font: 'bold 12px "Noto Serif", serif',
			color: '#9ee7ff',
			backgroundColor: 'rgba(15,23,42,0.78)',
			padding: { x: 6, y: 2 },
		})
		.setOrigin(0.5, 0)
		.setDepth(Math.max(12, spawnY + 12))

	scene.cameras.main.setBounds(0, 0, worldW, worldH).startFollow(scene.player, true, 0.12, 0.12)

	// 6. Va chạm chính xác: solidRects + waterRects (chừa bridgeRects & cho Ngự Kiếm [F] bay qua!)
	const pad = { hw: 14, hh: 9 }
	scene.overlapsCollider = (x, y) => {
		if (x < 36 || x > worldW - 36 || y < 48 || y > worldH - 24) return true
		const flying = Boolean(scene.isFlyingSword)
		if (!flying) {
			for (const r of solidRects) {
				if (x + pad.hw > r.x && x - pad.hw < r.x + r.w && y + pad.hh > r.y && y - pad.hh < r.y + r.h) return true
			}
			const onBridge = bridgeRects.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
			if (!onBridge) {
				for (const w of waterRects) {
					if (x + pad.hw > w.x && x - pad.hw < w.x + w.w && y + pad.hh > w.y && y - pad.hh < w.y + w.h) return true
				}
			}
		}
		return false
	}

	scene.moveWithCollision = (dx, dy) => {
		if (dx !== 0 && !scene.overlapsCollider(scene.player.x + dx, scene.player.y)) scene.player.x += dx
		if (dy !== 0 && !scene.overlapsCollider(scene.player.x, scene.player.y + dy)) scene.player.y += dy
	}

	// 7. Helper đăng ký tương tác gọn nhẹ (vòng sáng mảnh + nhãn hover/near + click/[E])
	scene.addInteractable = (it) => {
		if (it.ring !== false) {
			const ring = scene.add
				.ellipse(it.x, it.y + 2, it.ringW ?? 52, it.ringH ?? 18, it.ringColor ?? 0xfbbf24, 0.16)
				.setStrokeStyle(1.8, it.ringColor ?? 0xfbbf24, 0.8)
				.setDepth(6)
			it.ringObj = ring
		}
		if (it.label) {
			const tag = scene.add
				.text(it.x, it.y - (it.labelOffset ?? 86), it.label, {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '11.5px',
					fontStyle: 'bold',
					color: it.labelColor ?? '#fef3c7',
					backgroundColor: 'rgba(15,23,42,0.86)',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(Math.max(40, it.y + 26))
				.setInteractive({ useHandCursor: true })
			tag.on('pointerdown', () => {
				if (!isAnyDomModalOpen() && !wasModalClosedRecently()) it.onTrigger?.()
			})
			it.labelObj = tag
		}
		if (it.sprite) {
			it.sprite.setInteractive({ useHandCursor: true })
			it.sprite.on('pointerdown', () => {
				if (!isAnyDomModalOpen() && !wasModalClosedRecently()) it.onTrigger?.()
			})
		}
		scene.interactables.push(it)
		return it
	}

	// 8. Controls, HUD, Prompt, Notice, Minimap trực tiếp từ ảnh map thật & [M]
	scene.cursors = scene.input.keyboard.createCursorKeys()
	scene.wasd = scene.input.keyboard.addKeys('W,A,S,D')
	scene.keyE = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
	scene.keySpace = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

	scene.zoneHud = attachZoneHudAndQuestCard(scene, { zoneKey, zoneName: zoneTitle, extraLine: extraHud })
	scene.promptText = scene.add
		.text(GAME_W / 2, 646, '', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '14px',
			fontStyle: 'bold',
			color: '#fff6d6',
			backgroundColor: 'rgba(15,23,42,0.92)',
			padding: { x: 12, y: 6 },
		})
		.setOrigin(0.5, 1)
		.setScrollFactor(0)
		.setDepth(9240)
		.setVisible(false)
		.setInteractive({ useHandCursor: true })
	scene.promptText.on('pointerdown', () => scene.activeInteractable?.onTrigger?.())

	scene.noticeText = scene.add
		.text(GAME_W / 2, 114, '', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '14.5px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(15,23,42,0.90)',
			padding: { x: 14, y: 7 },
		})
		.setOrigin(0.5, 0)
		.setScrollFactor(0)
		.setDepth(9390)
		.setVisible(false)

	scene.showNotice = (msg) => {
		scene.noticeText.setText(msg).setVisible(true)
		if (scene.noticeTimer) scene.noticeTimer.remove()
		scene.noticeTimer = scene.time.delayedCall(2700, () => scene.noticeText?.setVisible(false))
	}
	scene.showBanner = scene.showNotice
	scene.showToastBanner = scene.showNotice
	scene.refreshHud = (extra = '') => scene.zoneHud?.refresh?.(extra)

	const exitBtn = scene.add
		.text(GAME_W - 20, 12, '⛩ Về Sảnh', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '13px',
			fontStyle: 'bold',
			color: '#ffe3a0',
			backgroundColor: 'rgba(27,30,43,0.94)',
			padding: { x: 10, y: 6 },
		})
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9200)
		.setInteractive({ useHandCursor: true })
	exitBtn.on('pointerdown', () => {
		if (scene.exitToLobby) scene.exitToLobby()
		else scene.scene.start('SonMonPreviewScene')
	})

	// Cổng dịch chuyển 2 chiều sắc nét trên map
	for (const pt of portals) {
		const ring = scene.add
			.ellipse(pt.x, pt.y, 76, 30, pt.color ?? 0x38bdf8, 0.24)
			.setStrokeStyle(2.4, pt.color ?? 0x38bdf8, 0.92)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(8)
		scene.tweens.add({ targets: ring, scaleX: 1.15, scaleY: 1.15, alpha: 0.45, duration: 1200, yoyo: true, repeat: -1 })
		scene.addInteractable({
			id: pt.id,
			x: pt.x,
			y: pt.y,
			radius: pt.radius ?? 76,
			label: pt.label,
			labelOffset: 44,
			labelColor: pt.labelColor ?? '#bae6fd',
			prompt: pt.prompt ?? `[E] hoặc Click: ${pt.label}`,
			ring: false,
			onTrigger: pt.onTrigger,
		})
	}

	attachMapPerformanceAndSprint(scene, { baseSpeed, sprintMult: 1.65, swordMult: 3.0 })
	attachMinimapAndWorldMap(scene, {
		worldW,
		worldH,
		currentKey: scene.scene.key,
		mapTextureKey: mapKey,
		viewBounds: { x0: 0, y0: 0, x1: worldW, y1: worldH },
		portals: portals.map((p) => ({ x: p.x, y: p.y, color: p.color ?? 0xfbbf24 })),
	})

	scene.input.keyboard.on('keydown-ESC', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently()) return
		if (scene.scene.key !== 'SonMonPreviewScene' && scene.exitToLobby) scene.exitToLobby()
	})

	playZoneIntroCutscene(zoneKey)
	scene.events.once('shutdown', () => {
		scene.noticeTimer?.remove?.()
		scene.__ambientParticles.forEach((p) => p.spr?.destroy?.())
		scene.__ambientParticles = []
	})
}

export function spawnScenicNpc(scene, npc) {
	const animCfg = SAMPLE_ASSETS.animatedNpcSheets?.[npc.key]
	const sheetCfg = SAMPLE_ASSETS.spritesheets?.[npc.sheetKey]
	let spr
	if (sheetCfg && scene.textures.exists(sheetCfg.key)) {
		const frame = sheetCfg.standFrames?.S ?? 0
		spr = scene.add.sprite(npc.x, npc.y, sheetCfg.key, frame).setOrigin(0.5, 1).setScale(npc.scale ?? NPC_SCENIC_SCALE).setDepth(npc.y)
		const idleAnim = sheetCfg.anims?.idle?.key
		if (idleAnim && scene.anims.exists(idleAnim)) spr.play(idleAnim)
	} else if (animCfg && scene.textures.exists(animCfg.key)) {
		const ak = `${animCfg.key}_scenic`
		if (!scene.anims.exists(ak)) {
			scene.anims.create({ key: ak, frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }), frameRate: animCfg.frameRate || 4, repeat: -1 })
		}
		spr = scene.add.sprite(npc.x, npc.y, animCfg.key, 0).setOrigin(0.5, 1).setScale(npc.scale ?? NPC_SCENIC_SCALE).setDepth(npc.y).play(ak)
	} else if (npc.key && scene.textures.exists(npc.key)) {
		spr = scene.add.image(npc.x, npc.y, npc.key).setOrigin(0.5, 1).setScale(npc.scale ?? NPC_SCENIC_SCALE).setDepth(npc.y)
	}
	if (spr && npc.flip) spr.setFlipX(true)
	addContactShadow(scene, npc.x, npc.y + 2, 30, 10, Math.max(4, npc.y - 2))

	const trigger = npc.onTrigger || (() => {
		const portraitPath = SAMPLE_ASSETS.npcStand?.[npc.key] || sheetCfg?.path
		openNpcDialogue({
			lines: [{
				speaker: npc.name,
				text: npc.dialog,
				portrait: portraitPath ? { src: portraitPath, isSheet: Boolean(sheetCfg), cols: sheetCfg?.key === 'su_phu_sheet' ? 4 : 8, rows: sheetCfg?.key === 'su_phu_sheet' ? 1 : 4, fx: 0, fy: 0 } : undefined,
			}],
		})
	})

	scene.addInteractable({
		id: npc.id,
		x: npc.x,
		y: npc.y,
		radius: npc.radius ?? 86,
		label: npc.name,
		labelOffset: npc.labelOffset ?? 78,
		labelColor: '#fde68a',
		prompt: npc.prompt ?? `[E] hoặc Click: ${npc.name}`,
		ringColor: npc.ringColor ?? 0xfbbf24,
		sprite: spr,
		onTrigger: trigger,
	})
	return spr
}

export function spawnScenicPatrol(scene, { zoneKey, monsterId, isBoss = false, x, y, dx = 54, label = null, safePos = null, groupIds = [] }) {
	const pool = MONSTERS_BY_ZONE[zoneKey] || []
	const mon = pool.find((m) => m.id === monsterId) || (isBoss ? pool.find((m) => m.isBoss) : pool[0])
	if (!mon) return null

	const launchBattle = () => {
		if (scene.isTransitioning || isAnyDomModalOpen() || wasModalClosedRecently()) return
		const battle = scene.scene.get('BattleScene')
		if (!battle?.game) return
		scene.isTransitioning = true
		const group = [mon, ...groupIds.map((id) => pool.find((m) => m.id === id)).filter(Boolean)]
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		scene.cameras?.main?.resetFX?.()
		scene.scene.sleep(scene.scene.key)
		scene.scene.wake('BattleScene')
		scene.scene.bringToTop('BattleScene')
		setTimeout(() => {
			try {
				battle.game.startSoloMonster(mon, scene.scene.key, {
					group,
					returnPos: { x: scene.player.x, y: scene.player.y },
					safePos: safePos || { x: scene.player.x, y: scene.player.y },
				})
			} catch (err) {
				console.error('[ScenicMap] launchBattle error', err)
			}
			scene.isTransitioning = false
		}, 0)
	}

	const texKey = `scenic_mon_${mon.id}`
	const fallbackKey = isBoss ? 0xef4444 : 0xf97316
	const makeVisual = () => {
		if (!scene.sys) return
		const sc = isBoss ? 0.56 : 0.36
		const spr = scene.textures.exists(texKey)
			? scene.add.image(x, y, texKey).setOrigin(0.5, 1).setScale(sc).setDepth(y)
			: scene.add.circle(x, y - 22, isBoss ? 28 : 18, fallbackKey, 0.9).setDepth(y)
		const sh = addContactShadow(scene, x, y + 2, isBoss ? 68 : 42, isBoss ? 18 : 12, Math.max(4, y - 2))
		const tag = scene.add
			.text(x, y - (isBoss ? 108 : 74), label || `${isBoss ? '👑 ' : '⚔ '}${mon.name}`, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: '11.5px',
				fontStyle: 'bold',
				color: isBoss ? '#fef08a' : '#fecaca',
				backgroundColor: isBoss ? 'rgba(127,29,29,0.92)' : 'rgba(15,23,42,0.88)',
				padding: { x: 7, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(y + 18)
		const it = scene.addInteractable({
			id: `patrol_${mon.id}_${x}`,
			x,
			y,
			radius: isBoss ? 96 : 82,
			prompt: `[E] hoặc Click: Khiêu chiến ${mon.name}`,
			ringColor: isBoss ? 0xef4444 : 0xf97316,
			sprite: spr,
			onTrigger: launchBattle,
		})
		if (dx > 0) {
			scene.tweens.add({
				targets: [spr, sh, tag, it.ringObj].filter(Boolean),
				x: `+=${dx}`,
				duration: 2800,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
				onUpdate: () => { it.x = spr.x },
				onYoyo: () => spr.setFlipX?.(true),
				onRepeat: () => spr.setFlipX?.(false),
			})
		}
	}

	if (mon.sprite && !scene.textures.exists(texKey)) {
		scene.load.image(texKey, mon.sprite)
		safeQueueLoad(scene, makeVisual)
	} else {
		makeVisual()
	}
	return mon
}

export function spawnScenicJumpingKoi(scene, x, y, delay = 400, scale = 0.68) {
	if (!scene.textures.exists('koi_fish')) return
	const koi = scene.add.image(x, y, 'koi_fish').setOrigin(0.5).setScale(scale).setAlpha(0).setDepth(y + 12)
	const splash = (sx, sy) => {
		const ring = scene.add.ellipse(sx, sy + 4, 20, 8, 0xffffff, 0).setStrokeStyle(1.8, 0xd8f8ff, 0.8).setDepth(5)
		scene.tweens.add({ targets: ring, scaleX: 2.2, scaleY: 2.0, alpha: 0, duration: 680, ease: 'Cubic.out', onComplete: () => ring.destroy() })
	}
	const jumpOnce = () => {
		if (!scene.sys?.isActive?.()) return
		const dir = Math.random() < 0.5 ? 1 : -1
		koi.setPosition(x - dir * 16, y + 4).setFlipX(dir < 0).setAngle(-dir * 22).setAlpha(1)
		splash(x - dir * 16, y)
		scene.tweens.add({
			targets: koi,
			x: x + dir * 16,
			angle: dir * 32,
			duration: 740,
			onComplete: () => {
				koi.setAlpha(0)
				splash(x + dir * 16, y)
				scene.time.delayedCall(2200 + Math.random() * 2400, jumpOnce)
			},
		})
		scene.tweens.add({ targets: koi, y: y - 34, duration: 370, yoyo: true, ease: 'Sine.out' })
	}
	scene.time.delayedCall(delay, jumpOnce)
}

export function updateScenicScene(scene, delta) {
	const dt = Math.min(delta, 50) / 1000
	for (const p of scene.__ambientParticles || []) {
		p.spr.x += p.vx * dt
		p.spr.y += p.vy * dt
		if (p.rot) p.spr.rotation += p.rot * dt
		if (p.spr.y > 730) { p.spr.y = -10; p.spr.x = Phaser.Math.Between(0, 1280) }
		if (p.spr.y < -12) { p.spr.y = 730; p.spr.x = Phaser.Math.Between(0, 1280) }
		if (p.spr.x < -12) p.spr.x = 1290
		if (p.spr.x > 1290) p.spr.x = -10
	}
	if (scene.isTransitioning || !scene.player) return

	let vx = 0, vy = 0
	if (!isAnyDomModalOpen()) {
		if (scene.cursors?.left?.isDown || scene.wasd?.A?.isDown) vx -= 1
		if (scene.cursors?.right?.isDown || scene.wasd?.D?.isDown) vx += 1
		if (scene.cursors?.up?.isDown || scene.wasd?.W?.isDown) vy -= 1
		if (scene.cursors?.down?.isDown || scene.wasd?.S?.isDown) vy += 1
	}

	if (vx !== 0 || vy !== 0) {
		const len = Math.hypot(vx, vy)
		const spd = scene.getMoveSpeed ? scene.getMoveSpeed() : 240
		scene.moveWithCollision((vx / len) * spd * dt, (vy / len) * spd * dt)
		if (vx !== 0) scene.player.setFlipX(vx < 0)
		scene.heroDirAngle = Math.atan2(vy, vx)
		const wk = scene.avatarCfg?.anims?.walk?.key
		if (wk && scene.player.anims?.currentAnim?.key !== wk && scene.anims.exists(wk)) scene.player.play(wk)
	} else {
		const ik = scene.avatarCfg?.anims?.idle?.key
		if (ik && scene.player.anims?.currentAnim?.key !== ik && scene.anims.exists(ik)) scene.player.play(ik)
	}

	if (!scene.isFlyingSword) {
		scene.player.setOrigin(0.5, 1)
		scene.player.setDepth(scene.player.y)
	}
	scene.playerShadow?.setPosition?.(scene.player.x, scene.player.y + 2).setDepth(Math.max(4, scene.player.y - 2))
	scene.playerLabel?.setPosition?.(scene.player.x, scene.player.y + 6).setDepth(Math.max(12, scene.player.y + 12))

	// Tương tác gần nhất ([E] / [Space])
	let best = null, bestD = Infinity
	for (const it of scene.interactables) {
		if (it.collected) continue
		const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, it.x, it.y)
		if (d <= (it.radius ?? 86) && d < bestD) { bestD = d; best = it }
	}
	scene.activeInteractable = best
	if (best) {
		scene.promptText.setText(best.prompt || best.label).setVisible(true)
		if ((Phaser.Input.Keyboard.JustDown(scene.keyE) || Phaser.Input.Keyboard.JustDown(scene.keySpace)) && !isAnyDomModalOpen() && !wasModalClosedRecently()) {
			best.onTrigger?.()
		}
	} else {
		scene.promptText.setVisible(false)
	}
}
