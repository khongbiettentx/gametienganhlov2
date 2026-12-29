// Engine bản đồ cảnh quan liền mạch 60 FPS (Scenic Map v3 — 7 thế giới liên thông chuẩn 1:1 theo 7 video + VFX pixelfx thật)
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

export const HERO_SCENIC_SCALE = 1.18
export const NPC_SCENIC_SCALE = 0.62

export function preloadScenicCommons(
	scene,
	{
		mapKey,
		mapPath,
		vfxKeys = [],
		v3NpcKeys = [],
		v3WildKeys = [],
		v3MobKeys = [],
		v3BossKeys = [],
		extraObstacles = [],
		extraNpcStand = [],
		extraNpcAnim = [],
		extraSheets = [],
	} = {}
) {
	if (mapKey && mapPath && !scene.textures.exists(mapKey)) {
		scene.load.image(mapKey, mapPath)
	}
	preloadHeroSpritesheets(scene)

	// Nạp atlas VFX pixel-art thật xuất từ tools/pixelfx-main
	for (const vk of vfxKeys) {
		const cfg = SAMPLE_ASSETS.vfxWorld?.[vk]
		if (cfg && !scene.textures.exists(cfg.key)) {
			scene.load.atlas(cfg.key, cfg.png, cfg.json)
		}
	}
	// Nạp sprites V3 sạch nền #FF00FF hậu kỳ theo nb3-pixel-craft-main
	for (const k of v3NpcKeys) {
		const p = SAMPLE_ASSETS.v3Npc?.[k]
		if (p && !scene.textures.exists(`v3_npc_${k}`)) scene.load.image(`v3_npc_${k}`, p)
	}
	for (const k of v3WildKeys) {
		const p = SAMPLE_ASSETS.v3Wildlife?.[k]
		if (p && !scene.textures.exists(`v3_wild_${k}`)) scene.load.image(`v3_wild_${k}`, p)
	}
	for (const k of v3MobKeys) {
		const p = SAMPLE_ASSETS.v3Monsters?.[k]
		if (p && !scene.textures.exists(`v3_mob_${k}`)) scene.load.image(`v3_mob_${k}`, p)
	}
	for (const k of v3BossKeys) {
		const p = SAMPLE_ASSETS.v3Bosses?.[k]
		if (p && !scene.textures.exists(`v3_boss_${k}`)) scene.load.image(`v3_boss_${k}`, p)
	}

	// Các đạo cụ/động vật bổ sung dùng lại
	for (const k of ['spirit_herb', 'koi_fish', 'hn_wooden_boat', 'tl_critter_ga', 'ts_prop_yak', ...extraObstacles]) {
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
		baseSpeed = 255,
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
	scene.__ambientParticles = []
	scene.__pixelfxLoops = []

	// 1. Nền bản đồ cảnh quan liền mạch 4 tiểu khu (1 draw call duy nhất → 60 FPS tuyệt đối!)
	scene.add.image(0, 0, mapKey).setOrigin(0, 0).setDisplaySize(worldW, worldH).setDepth(0)

	// 2. Quầng sáng radial mượt cho đèn lồng / lửa trại / cổ ngữ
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

	// 4. Hạt môi trường nhẹ (<= 26 hạt màn hình, 0 lag)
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
				spr = scene.add.circle(px, py, i % 3 === 0 ? 2.5 : 1.8, i % 2 ? 0xf97316 : 0xfef08a, 0.85)
			} else {
				spr = scene.add.circle(px, py, i % 3 === 0 ? 3 : 2, particles.color ?? 0xfef08a, 0.75).setBlendMode(Phaser.BlendModes.ADD)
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

	// 5. Nhân vật chính + nhãn + camera bám gọn đúng kích thước panorama
	const avatar = resolveHeroAvatar(scene)
	scene.avatarCfg = avatar
	const activeHero = HEROES.find((h) => h.id === getActiveHeroId(scene)) || HEROES[0]
	scene.playerShadow = addContactShadow(scene, spawnX, spawnY + 2, 30, 10, Math.max(4, spawnY - 2))
	scene.player = scene.add.sprite(spawnX, spawnY, avatar.key, 0).setOrigin(0.5, 1).setScale(HERO_SCENIC_SCALE).setDepth(spawnY)
	applyHeroVisualEquipment(scene, scene.player)
	if (avatar.anims?.idle?.key && scene.anims.exists(avatar.anims.idle.key)) {
		scene.player.play(avatar.anims.idle.key)
	}
	scene.playerLabel = scene.add
		.text(spawnX, spawnY + 6, activeHero.name, {
			font: 'bold 12px "Noto Serif", serif',
			color: '#9ee7ff',
			backgroundColor: 'rgba(15,23,42,0.8)',
			padding: { x: 6, y: 2 },
		})
		.setOrigin(0.5, 0)
		.setDepth(Math.max(12, spawnY + 12))

	scene.cameras.main.setBounds(0, 0, worldW, worldH).startFollow(scene.player, true, 0.14, 0.14)
	scene.cameras.main.centerOn(spawnX, spawnY)

	// 6. Va chạm: solidRects + waterRects (chừa bridgeRects & cho Ngự Kiếm [F] bay qua!)
	const pad = { hw: 14, hh: 9 }
	scene.overlapsCollider = (x, y) => {
		if (x < 32 || x > worldW - 32 || y < 56 || y > worldH - 22) return true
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

	// 7. Helper đăng ký tương tác gọn nhẹ
	scene.addInteractable = (it) => {
		if (it.ring !== false) {
			const ring = scene.add
				.ellipse(it.x, it.y + 2, it.ringW ?? 48, it.ringH ?? 16, it.ringColor ?? 0xfbbf24, 0.16)
				.setStrokeStyle(1.8, it.ringColor ?? 0xfbbf24, 0.8)
				.setDepth(6)
			it.ringObj = ring
		}
		if (it.label) {
			const tag = scene.add
				.text(it.x, it.y - (it.labelOffset ?? 80), it.label, {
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
		.text(GAME_W - 20, 12, '⛩ Về Làng', {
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
		else scene.scene.start('LangKhoiDauScene')
	})

	// Cổng đường nối 2 chiều vật lý giữa 7 thế giới
	for (const pt of portals) {
		spawnRoadExit(scene, pt)
	}

	attachMapPerformanceAndSprint(scene, { baseSpeed, sprintMult: 1.7, swordMult: 3.1 })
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
		if (scene.scene.key !== 'LangKhoiDauScene' && scene.exitToLobby) scene.exitToLobby()
	})

	playZoneIntroCutscene(zoneKey)
	scene.events.once('shutdown', () => {
		scene.noticeTimer?.remove?.()
		scene.__ambientParticles.forEach((p) => p.spr?.destroy?.())
		scene.__ambientParticles = []
		scene.__pixelfxLoops = []
	})
}

// Cổng đường nối vật lý (mũi tên phát sáng & vòng cổ ngữ) giữa 2 bản đồ liền kề
export function spawnRoadExit(scene, pt) {
	const col = pt.color ?? 0x38bdf8
	const ring = scene.add
		.ellipse(pt.x, pt.y, 82, 30, col, 0.24)
		.setStrokeStyle(2.4, col, 0.94)
		.setBlendMode(Phaser.BlendModes.ADD)
		.setDepth(8)
	scene.tweens.add({ targets: ring, scaleX: 1.16, scaleY: 1.16, alpha: 0.45, duration: 1150, yoyo: true, repeat: -1 })
	scene.addInteractable({
		id: pt.id,
		x: pt.x,
		y: pt.y,
		radius: pt.radius ?? 86,
		label: pt.label,
		labelOffset: 44,
		labelColor: pt.labelColor ?? '#fef3c7',
		prompt: pt.prompt ?? `[E] hoặc Click: ${pt.label}`,
		ring: false,
		onTrigger: pt.onTrigger,
	})
}

// Phát VFX pixel-art thật từ tools/pixelfx-main (Aseprite JSON array atlas) với Camera Culling tự động
export function spawnPixelfxLoop(scene, vfxKey, x, y, { scale = 1.0, alpha = 0.92, depth = null, blend = 'ADD', originY = 0.86 } = {}) {
	const cfg = SAMPLE_ASSETS.vfxWorld?.[vfxKey]
	if (!cfg || !scene.textures.exists(cfg.key)) return null
	const animKey = `${cfg.key}_loop`
	if (!scene.anims.exists(animKey)) {
		const tex = scene.textures.get(cfg.key)
		const frameNames = tex.getFrameNames().sort((a, b) => {
			const na = parseInt((a.match(/\d+$/) || ['0'])[0], 10)
			const nb = parseInt((b.match(/\d+$/) || ['0'])[0], 10)
			return na - nb
		})
		if (!frameNames.length) return null
		scene.anims.create({
			key: animKey,
			frames: frameNames.map((fn) => ({ key: cfg.key, frame: fn })),
			frameRate: cfg.fps || 18,
			repeat: -1,
		})
	}
	const sp = scene.add
		.sprite(x, y, cfg.key)
		.setOrigin(0.5, originY)
		.setScale(scale)
		.setAlpha(alpha)
		.setDepth(depth ?? Math.max(9, y + 6))
	if (blend === 'ADD') sp.setBlendMode(Phaser.BlendModes.ADD)
	sp.play(animKey)
	scene.__pixelfxLoops?.push({ sp, x, y })
	return sp
}

// NPC sống động với hành động đặc trưng theo nb3-pixel-craft-main/references/living-motion-guide.md
export function spawnActionNpc(scene, npc) {
	const texKey = npc.v3Key ? `v3_npc_${npc.v3Key}` : npc.wildKey ? `v3_wild_${npc.wildKey}` : npc.key
	const animCfg = npc.key ? SAMPLE_ASSETS.animatedNpcSheets?.[npc.key] : null
	const sheetCfg = npc.sheetKey ? SAMPLE_ASSETS.spritesheets?.[npc.sheetKey] : null
	let spr
	const sc = npc.scale ?? (npc.v3Key || npc.wildKey ? NPC_SCENIC_SCALE : 1.15)

	if (sheetCfg && scene.textures.exists(sheetCfg.key)) {
		const frame = sheetCfg.standFrames?.S ?? 0
		spr = scene.add.sprite(npc.x, npc.y, sheetCfg.key, frame).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y)
		const idleAnim = sheetCfg.anims?.idle?.key
		if (idleAnim && scene.anims.exists(idleAnim)) spr.play(idleAnim)
	} else if (animCfg && scene.textures.exists(animCfg.key)) {
		const ak = `${animCfg.key}_scenic`
		if (!scene.anims.exists(ak)) {
			scene.anims.create({ key: ak, frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }), frameRate: animCfg.frameRate || 4, repeat: -1 })
		}
		spr = scene.add.sprite(npc.x, npc.y, animCfg.key, 0).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y).play(ak)
	} else if (texKey && scene.textures.exists(texKey)) {
		spr = scene.add.image(npc.x, npc.y, texKey).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y)
	}
	if (!spr) return null
	if (npc.flip) spr.setFlipX(true)
	const sh = addContactShadow(scene, npc.x, npc.y + 2, 26, 9, Math.max(4, npc.y - 2))

	// Gắn nhịp hành động sống theo đúng loại NPC trong 7 video
	const act = npc.action || 'breathe'
	const phase = (npc.x * 13 + npc.y * 7) % 1200
	if (act === 'martial') {
		scene.tweens.add({ targets: spr, scaleY: sc * 1.04, scaleX: sc * 0.96, angle: npc.flip ? -7 : 7, duration: 360, delay: phase, yoyo: true, repeat: -1, repeatDelay: 1700, ease: 'Cubic.out' })
	} else if (act === 'forge') {
		scene.tweens.add({ targets: spr, angle: npc.flip ? -10 : 10, scaleY: sc * 0.93, duration: 220, delay: phase, yoyo: true, repeat: -1, repeatDelay: 1100, ease: 'Expo.in' })
		const forgeSpark = () => {
			if (!scene.sys?.isActive?.()) return
			if (Math.abs(scene.cameras.main.scrollX + 640 - npc.x) < 760) {
				for (let i = 0; i < 3; i++) {
					const spk = scene.add.circle(npc.x + (npc.flip ? -14 : 14), npc.y - 28, 2.5, 0xfef08a, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(npc.y + 12)
					scene.tweens.add({ targets: spk, x: spk.x + (Math.random() - 0.5) * 34, y: spk.y - 16 - Math.random() * 18, alpha: 0, duration: 480, onComplete: () => spk.destroy() })
				}
			}
			scene.time.delayedCall(1320, forgeSpark)
		}
		scene.time.delayedCall(phase, forgeSpark)
	} else if (act === 'harvest' || act === 'mine') {
		scene.tweens.add({ targets: spr, angle: npc.flip ? -11 : 11, scaleY: sc * 0.94, duration: 310, delay: phase, yoyo: true, repeat: -1, repeatDelay: 1200, ease: 'Sine.inOut' })
		if (act === 'mine') {
			const chip = () => {
				if (!scene.sys?.isActive?.()) return
				if (Math.abs(scene.cameras.main.scrollX + 640 - npc.x) < 760) {
					const gl = scene.add.circle(npc.x + 12, npc.y - 16, 3, 0x67e8f9, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(npc.y + 12)
					scene.tweens.add({ targets: gl, x: gl.x + 16, y: gl.y - 18, alpha: 0, duration: 500, onComplete: () => gl.destroy() })
				}
				scene.time.delayedCall(1510, chip)
			}
			scene.time.delayedCall(phase, chip)
		}
	} else if (act === 'fish') {
		scene.tweens.add({ targets: spr, angle: npc.flip ? -5 : 5, duration: 1500, delay: phase, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
	} else if (act === 'mage') {
		scene.tweens.add({ targets: spr, y: npc.y - 8, duration: 1700, delay: phase, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
	} else if (act === 'patrol' && npc.dx) {
		scene.tweens.add({
			targets: [spr, sh],
			x: `+=${npc.dx}`,
			duration: npc.duration || 3600,
			delay: phase * 0.4,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
			onYoyo: () => spr.setFlipX?.(!npc.flip),
			onRepeat: () => spr.setFlipX?.(Boolean(npc.flip)),
		})
	} else if (act === 'fly' && npc.dx) {
		sh?.setAlpha?.(0.32)
		scene.tweens.add({ targets: [spr, sh], x: `+=${npc.dx}`, duration: npc.duration || 4800, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => spr.setFlipX?.(!npc.flip), onRepeat: () => spr.setFlipX?.(Boolean(npc.flip)) })
		scene.tweens.add({ targets: spr, y: npc.y - 14, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
	} else {
		scene.tweens.add({ targets: spr, scaleY: sc * 1.03, duration: 1700, delay: phase, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
	}

	if (!npc.dialog && !npc.onTrigger) return spr

	const trigger = npc.onTrigger || (() => {
		const portraitPath = (npc.v3Key && SAMPLE_ASSETS.v3Npc?.[npc.v3Key]) || (npc.key && SAMPLE_ASSETS.npcStand?.[npc.key]) || sheetCfg?.path
		openNpcDialogue({
			lines: [{
				speaker: npc.name,
				text: npc.dialog,
				portrait: portraitPath ? { src: portraitPath, isSheet: Boolean(sheetCfg), cols: sheetCfg?.key === 'su_phu_sheet' ? 4 : 8, rows: sheetCfg?.key === 'su_phu_sheet' ? 1 : 4, fx: 0, fy: 0 } : undefined,
			}],
		})
	})

	scene.addInteractable({
		id: npc.id || `npc_${npc.x}_${npc.y}`,
		x: npc.x,
		y: npc.y,
		radius: npc.radius ?? 86,
		label: npc.hideLabel ? '' : npc.name,
		labelOffset: npc.labelOffset ?? 72,
		labelColor: '#fde68a',
		prompt: npc.prompt ?? `[E] hoặc Click: ${npc.name}`,
		ringColor: npc.ringColor ?? 0xfbbf24,
		ring: npc.ring ?? !npc.hideLabel,
		sprite: spr,
		onTrigger: trigger,
	})
	return spr
}

// Giữ tương thích ngược cho tên hàm cũ
export const spawnScenicNpc = spawnActionNpc

// Suy luận thói quen đứng canh ngoài bản đồ cho từng loài (M4 — cấm trượt đất với quái chưa có hoạt ảnh bước)
function inferMonsterHabit(mon, isBoss) {
	if (isBoss) return 'boss'
	const id = String(mon?.id || '').toLowerCase()
	if (/(wraith|fire_imp|slime|bat|spirit|ghost)/.test(id)) return 'float'
	if (/(snake|spider|crab|plant)/.test(id)) return 'ambush'
	if (/(boar|wolf|monkey|tiger|hound)/.test(id)) return 'beast'
	return 'guard'
}

export function spawnScenicPatrol(scene, { zoneKey, monsterId, monsterObj = null, isBoss = false, x, y, dx = 0, scale = null, label = null, safePos = null, groupIds = [], animIdleKey = null, habit = null }) {
	const pool = MONSTERS_BY_ZONE[zoneKey] || []
	const mon = monsterObj || pool.find((m) => m.id === monsterId) || (isBoss ? pool.find((m) => m.isBoss) : pool[0])
	if (!mon) return null
	const bossFlag = isBoss || Boolean(mon.isBoss)
	const behavior = habit || inferMonsterHabit(mon, bossFlag)

	const enterBattleScene = () => {
		const battle = scene.scene.get('BattleScene')
		if (!battle?.game) {
			scene.isTransitioning = false
			return
		}
		const group = [mon, ...groupIds.map((id) => pool.find((m) => m.id === id)).filter(Boolean)]
		scene.scene.sleep(scene.scene.key)
		const finishStart = () => {
			try {
				battle.game.startSoloMonster(mon, scene.scene.key, {
					group,
					returnPos: { x: scene.player.x, y: scene.player.y },
					safePos: safePos || { x: scene.player.x, y: scene.player.y },
				})
			} catch (err) {
				console.error('[ScenicMap] launchBattle error', err)
			} finally {
				scene.isTransitioning = false
			}
		}
		if (battle.runWhenAwake) {
			battle.runWhenAwake(finishStart)
		} else {
			const uiEl = document.getElementById('ui')
			if (uiEl) uiEl.style.display = ''
			scene.cameras?.main?.resetFX?.()
			scene.scene.wake('BattleScene')
			scene.scene.bringToTop('BattleScene')
			setTimeout(finishStart, 30)
		}
	}

	let mobSpr = null
	let mobBaseScale = 1
	const launchBattle = () => {
		if (scene.isTransitioning || isAnyDomModalOpen() || wasModalClosedRecently()) return
		scene.isTransitioning = true
		if (mobSpr?.active && scene.player) {
			const faceLeft = scene.player.x < mobSpr.x
			mobSpr.setFlipX(faceLeft)
			const alertMark = scene.add
				.text(mobSpr.x, mobSpr.y - (bossFlag ? 148 : 96), '!', {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: bossFlag ? '34px' : '28px',
					fontStyle: 'bold',
					color: '#fef08a',
					stroke: '#991b1b',
					strokeThickness: 6,
				})
				.setOrigin(0.5, 1)
				.setDepth(mobSpr.y + 40)
			const lungeDx = faceLeft ? -22 : 22
			scene.tweens.add({ targets: alertMark, y: alertMark.y - 14, scale: 1.25, duration: 130, ease: 'Back.out' })
			scene.tweens.add({
				targets: mobSpr,
				x: mobSpr.x + lungeDx,
				y: mobSpr.y - 16,
				scaleY: mobBaseScale * 1.08,
				duration: 140,
				yoyo: true,
				ease: 'Cubic.out',
			})
			scene.cameras?.main?.flash?.(100, 255, 255, 255)
			scene.time.delayedCall(210, () => {
				alertMark?.destroy?.()
				enterBattleScene()
			})
			return
		}
		enterBattleScene()
	}

	const texKey = `scenic_mon_${mon.id}`
	const makeVisual = () => {
		if (!scene.sys) return
		const useAnimIdle = Boolean(animIdleKey && scene.anims.exists(animIdleKey))
		const idleTexKey = useAnimIdle ? animIdleKey.replace(/^anim_/, 'sheet_') : texKey
		const sc = useAnimIdle ? (scale ?? (bossFlag ? 2.6 : 2.1)) : (scale ?? (bossFlag ? 1.05 : 0.56))
		mobBaseScale = sc
		let spr
		if (useAnimIdle && scene.textures.exists(idleTexKey)) {
			spr = scene.add.sprite(x, y, idleTexKey, 0).setOrigin(0.5, 1).setScale(sc).setDepth(y)
			spr.play(animIdleKey)
		} else if (scene.textures.exists(texKey)) {
			spr = scene.add.image(x, y, texKey).setOrigin(0.5, 1).setScale(sc).setDepth(y)
		} else {
			console.error(`[ScenicMap] Thiếu texture cho quái ${mon.name} (${texKey})`)
			spr = scene.add.circle(x, y - 22, bossFlag ? 30 : 18, bossFlag ? 0xef4444 : 0xf97316, 0.9).setDepth(y)
		}
		mobSpr = spr
		const shW = bossFlag ? 82 : 44
		const shH = bossFlag ? 22 : 13
		const sh = addContactShadow(scene, x, y + 2, shW, shH, Math.max(4, y - 2))
		sh.setAlpha(0.72)
		const tag = scene.add
			.text(x, y - (bossFlag ? 128 : (useAnimIdle ? 116 : 74)), label || `${bossFlag ? '👑 ' : '⚔ '}${mon.name}`, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: bossFlag ? '12.5px' : '11.5px',
				fontStyle: 'bold',
				color: bossFlag ? '#fef08a' : '#fecaca',
				backgroundColor: bossFlag ? 'rgba(127,29,29,0.94)' : 'rgba(15,23,42,0.88)',
				padding: { x: 8, y: 2 },
			})
			.setOrigin(0.5, 1)
			.setDepth(y + 18)

		const it = scene.addInteractable({
			id: `patrol_${mon.id}_${x}`,
			x,
			y,
			radius: bossFlag ? 104 : 82,
			prompt: `[E] hoặc Click: Khiêu chiến ${mon.name}`,
			ringColor: bossFlag ? 0xef4444 : 0xf97316,
			ringW: bossFlag ? 74 : 48,
			ringH: bossFlag ? 24 : 16,
			sprite: spr,
			onTrigger: launchBattle,
		})

		// Thói quen chờ sẵn riêng từng loài (KHÔNG trượt ngang bằng tween cho quái đi bộ!)
		const phase = (x * 17 + y * 13) % 1400
		let perked = false
		if (behavior === 'boss') {
			scene.tweens.add({ targets: spr, scaleY: sc * 1.035, duration: 1550, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		} else if (behavior === 'float') {
			// Chỉ sinh vật bay/lơ lửng mới được di chuyển nhẹ; bóng dưới đất co giãn ngược nhịp bay
			scene.tweens.add({
				targets: spr,
				y: y - 12,
				duration: 1350,
				delay: phase * 0.5,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
				onUpdate: () => {
					const lift = Math.max(0, y - spr.y)
					sh.setScale(Math.max(0.62, 1 - lift * 0.025))
					sh.setAlpha(Math.max(0.32, 0.72 - lift * 0.024))
				},
			})
			if (Math.abs(dx) > 0) {
				scene.tweens.add({
					targets: [spr, sh, tag, it.ringObj].filter(Boolean),
					x: `+=${dx}`,
					duration: 3200,
					yoyo: true,
					repeat: -1,
					ease: 'Sine.inOut',
					onUpdate: () => { it.x = spr.x },
					onYoyo: () => spr.setFlipX?.(true),
					onRepeat: () => spr.setFlipX?.(false),
				})
			}
		} else if (behavior === 'ambush') {
			spr.setScale(sc * 1.04, sc * 0.84)
			scene.tweens.add({ targets: spr, scaleY: sc * 0.90, duration: 1450, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		} else if (behavior === 'beast') {
			scene.tweens.add({ targets: spr, scaleY: sc * 0.95, scaleX: sc * 1.03, duration: 1700, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		} else {
			// 'guard': đứng canh nghiêm trang, thỉnh thoảng quay mặt trái/phải
			if (!useAnimIdle) {
				scene.tweens.add({ targets: spr, scaleY: sc * 1.028, duration: 1500, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			}
			const lookTimer = scene.time.addEvent({
				delay: 3200 + (phase % 900),
				loop: true,
				callback: () => {
					if (!spr.active || scene.isTransitioning) return
					spr.setFlipX(!spr.flipX)
				},
			})
			scene.events.once('shutdown', () => lookTimer.remove())
		}

		// Phản ứng khi người chơi tới gần: bật dậy / cảnh giác
		const reactFn = () => {
			if (!spr.active || !scene.player || scene.isTransitioning) return
			const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, spr.x, spr.y)
			const triggerDist = behavior === 'boss' ? 230 : 185
			if (d <= triggerDist && !perked) {
				perked = true
				spr.setFlipX(scene.player.x < spr.x)
				if (behavior === 'ambush' || behavior === 'beast' || behavior === 'boss') {
					scene.tweens.add({ targets: spr, scaleY: sc * 1.08, scaleX: sc * 0.96, duration: 160, yoyo: true, ease: 'Back.out' })
				}
			} else if (d > triggerDist + 60 && perked) {
				perked = false
			}
		}
		if (!scene.__patrolReactors) scene.__patrolReactors = []
		scene.__patrolReactors.push(reactFn)
	}

	if (animIdleKey && scene.anims.exists(animIdleKey)) {
		makeVisual()
	} else if (mon.sprite && !scene.textures.exists(texKey)) {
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
	// Camera Culling cho toàn bộ vòng lặp VFX pixelfx
	const cx0 = (scene.cameras?.main?.scrollX ?? 0) - 240
	const cx1 = cx0 + 1760
	for (const fx of scene.__pixelfxLoops || []) {
		const vis = fx.x >= cx0 && fx.x <= cx1
		if (fx.sp.visible !== vis) fx.sp.setVisible(vis)
	}
	if (scene.isTransitioning || !scene.player) return

	let ix = 0, iy = 0
	if (!isAnyDomModalOpen()) {
		if (scene.cursors?.left?.isDown || scene.wasd?.A?.isDown) ix -= 1
		if (scene.cursors?.right?.isDown || scene.wasd?.D?.isDown) ix += 1
		if (scene.cursors?.up?.isDown || scene.wasd?.W?.isDown) iy -= 1
		if (scene.cursors?.down?.isDown || scene.wasd?.S?.isDown) iy += 1
	}

	const baseSpd = scene.baseMoveSpeed || 255
	const spd = scene.getMoveSpeed ? scene.getMoveSpeed() : baseSpd
	const len = Math.hypot(ix, iy)
	const targetVx = len > 0 ? (ix / len) * spd : 0
	const targetVy = len > 0 ? (iy / len) * spd : 0
	const accel = len > 0 ? Math.min(1, dt * 14) : Math.min(1, dt * 18)
	scene.__moveVx = (scene.__moveVx || 0) + (targetVx - (scene.__moveVx || 0)) * accel
	scene.__moveVy = (scene.__moveVy || 0) + (targetVy - (scene.__moveVy || 0)) * accel
	if (Math.abs(scene.__moveVx) < 4) scene.__moveVx = 0
	if (Math.abs(scene.__moveVy) < 4) scene.__moveVy = 0

	const curSpd = Math.hypot(scene.__moveVx, scene.__moveVy)
	if (curSpd > 8) {
		scene.moveWithCollision(scene.__moveVx * dt, scene.__moveVy * dt)
		if (Math.abs(scene.__moveVx) > 6) scene.player.setFlipX(scene.__moveVx < 0)
		scene.heroDirAngle = Math.atan2(scene.__moveVy, scene.__moveVx)
		const wk = scene.avatarCfg?.anims?.walk?.key
		if (wk && scene.player.anims?.currentAnim?.key !== wk && scene.anims.exists(wk)) scene.player.play(wk)
		if (scene.player.anims) scene.player.anims.timeScale = Phaser.Math.Clamp(curSpd / baseSpd, 0.75, 1.85)
		// Bụi chân nhẹ khi chạy nhanh (Shift)
		if (curSpd > baseSpd * 1.25 && !scene.isFlyingSword) {
			scene.__footDustT = (scene.__footDustT || 0) + dt
			if (scene.__footDustT > 0.14) {
				scene.__footDustT = 0
				const puff = scene.add.circle(scene.player.x + (Math.random() - 0.5) * 14, scene.player.y - 2, 3.2, 0xe7dfd0, 0.55).setDepth(Math.max(4, scene.player.y - 3))
				scene.tweens.add({ targets: puff, y: puff.y - 8, alpha: 0, scale: 1.7, duration: 280, onComplete: () => puff.destroy() })
			}
		}
	} else {
		const ik = scene.avatarCfg?.anims?.idle?.key
		if (ik && scene.player.anims?.currentAnim?.key !== ik && scene.anims.exists(ik)) scene.player.play(ik)
		if (scene.player.anims) scene.player.anims.timeScale = 1
	}

	if (scene.__patrolReactors?.length) {
		for (const rf of scene.__patrolReactors) rf()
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
