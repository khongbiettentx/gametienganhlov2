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
	ensureSprintDustTexture,
	safeQueueLoad,
} from './MapNavigation.js'
import { HEROES } from '../characters.js'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { MONSTERS_BY_ZONE } from '../data/monsters.js'
import { playZoneIntroCutscene } from '../ui/cutscenes.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'
import { openInWorldSettingsModal, loadGameSettings } from '../ui/settingsAndQuests.js'
import { isAnyDomModalOpen, wasModalClosedRecently, pushModal, popModal, restoreGameFocus } from '../ui/modalManager.js'
import audio, { resolveZoneFootstepSurface } from '../audio.js'
import { attachWorldPostFX } from '../shaders/PostFXPipelines.js'
import { WorldCameraController } from '../cameraJuice.js'
import equipment from '../equipment.js'
import pets from '../pets.js'
import { MAP_BLOCK_TEXTURES, getZoneMapBlocks, getBlockCollisionRects, isBehindBlockCanopy } from '../data/mapBlocks.js'
import { buildZoneLayout, SKILL_SHRINE_META } from '../world/ZoneBlueprints.js'
import { bakeWalkMaskFromLayout } from '../world/WalkMaskBaker.js'
import { renderTileWorld } from '../world/TileWorldRenderer.js'
import { renderPaintedWorld } from '../world/PaintedWorldRenderer.js'
import { attachWorldAtmosphere } from '../world/WorldAtmosphereLayer.js'
import worldLivingState from '../world/worldLivingState.js'
import { ZONE_PUZZLES, isPuzzleSolved, activatePuzzleNode } from '../world/WorldPuzzleEngine.js'
import { openFishingModal } from '../ui/fishingModal.js'
import { speak } from '../speech.js'
import cultivation from '../cultivation.js'
import { getRoleplayForNpc } from '../data/npcRoleplayData.js'

const ZONE_QUEST_PREFIX = {
	lang_khoi_dau: 'sm',
	son_mon: 'sm',
	truc_lam: 'tl',
	tang_kinh_cac: 'tk',
	tuyet_son: 'ts',
	ma_vuc: 'mv',
	thien_gioi: 'tg',
}

const MAP_BLOCKS_STORAGE_KEY = 'kktv_map_blocks_v1'
const WORLD_NEW_VFX_KEYS = ['chest_open', 'collect_burst', 'loot_beam', 'rune_portal', 'rune_circle', 'level_up']

function loadMapBlockState() {
	try {
		return JSON.parse(localStorage.getItem(MAP_BLOCKS_STORAGE_KEY) || '{}') || {}
	} catch {
		return {}
	}
}

function saveMapBlockState(st) {
	try {
		localStorage.setItem(MAP_BLOCKS_STORAGE_KEY, JSON.stringify(st))
	} catch { /* ignore */ }
}

function playWorldOneShotVfx(scene, vfxKey, x, y, { scale = 1.0, depth = 900, blend = Phaser.BlendModes.ADD } = {}) {
	const cfg = SAMPLE_ASSETS.vfxWorld?.[vfxKey]
	if (!cfg || !scene.textures.exists(cfg.key)) return null
	const animKey = `${cfg.key}_oneshot`
	if (!scene.anims.exists(animKey)) {
		const tex = scene.textures.get(cfg.key)
		const names = tex.getFrameNames().filter((n) => n !== '__BASE')
		if (!names.length) return null
		scene.anims.create({
			key: animKey,
			frames: names.map((frame) => ({ key: cfg.key, frame })),
			frameRate: cfg.fps || 26,
			repeat: 0,
		})
	}
	const sp = scene.add.sprite(x, y, cfg.key).setOrigin(0.5, 0.88).setScale(scale).setDepth(depth)
	if (blend) sp.setBlendMode(blend)
	sp.once('animationcomplete', () => sp.destroy())
	sp.play(animKey)
	return sp
}

export function spawnMapBlocks(scene, zoneKey, keepClearPoints = []) {
	const blocks = getZoneMapBlocks(zoneKey)
	if (!blocks.length) return
	if (!scene.__canopyBlocks) scene.__canopyBlocks = []
	const mapRects = getBlockCollisionRects(zoneKey, { keepClearPoints })
	scene.__blockSolidRects = [...(scene.__blockSolidRects || []), ...mapRects]
	const st = loadMapBlockState()
	const now = Date.now()
	const today = new Date().toISOString().slice(0, 10)

	for (const b of blocks) {
		if (b.kind === 'scenery' && scene.__zoneLayout?.renderMode === 'painted_scenic') continue
		const skipArtSpr = Boolean(b.paintedInArt && scene.__zoneLayout?.renderMode === 'painted_scenic')
		if (!skipArtSpr && !scene.textures.exists(b.tex)) continue
		const sc = b.scale ?? 1.25
		const sh = !skipArtSpr && b.shadow
			? addContactShadow(scene, b.x, b.y + 2, b.shadow.w, b.shadow.h, Math.max(4, b.y - 2))
			: null
		const spr = !skipArtSpr
			? scene.add.image(b.x, b.y, b.tex).setOrigin(0.5, 1).setScale(sc).setDepth(b.y)
			: null

		if (b.kind === 'scenery') {
			registerCullable(scene, { getX: () => b.x, getY: () => b.y, padX: 260, padY: 260, objs: [spr, sh].filter(Boolean) })
			if (b.canopy) {
				scene.__canopyBlocks.push({
					id: b.id,
					x: b.x,
					y: b.y,
					canopy: b.canopy,
					minAlpha: b.canopy.minAlpha ?? 0.55,
					spr,
				})
			}
			continue
		}

		// Khối tương tác: Rương báu / Mỏ khoáng / Linh thảo / Bia Cổ Ngữ
		let decoVfx = null
		const rec = st[b.id]
		const isChestOpened = b.kind === 'chest' && Boolean(rec?.opened)
		const isRespawning = (b.kind === 'ore' || b.kind === 'herb') && rec?.respawnAt && rec.respawnAt > now
		const isSteleReadToday = b.kind === 'stele' && rec?.readDate === today

		if (b.kind === 'chest') {
			spr?.setTint?.(isChestOpened ? 0x64748b : 0xfef08a)?.setAlpha?.(isChestOpened ? 0.55 : 1)
			if (!isChestOpened) {
				decoVfx = spawnPixelfxLoop(scene, 'loot_beam', b.x, b.y + 6, { scale: skipArtSpr ? 0.64 : 0.78, depth: Math.max(5, b.y - 1), alpha: 0.85 })
			}
		} else if (b.kind === 'stele') {
			decoVfx = spawnPixelfxLoop(scene, 'rune_circle', b.x, b.y + 8, { scale: skipArtSpr ? 0.78 : 0.95, depth: Math.max(4, b.y - 2), alpha: isSteleReadToday ? 0.35 : 0.82 })
		} else if (isRespawning) {
			spr?.setAlpha?.(0.28)
		}

		const iconPrefix = b.kind === 'chest' ? '📦 ' : b.kind === 'ore' ? '⛏ ' : b.kind === 'herb' ? '🌿 ' : '📜 '
		const statusLabel = isChestOpened ? `${b.label} (Đã mở)` : isRespawning ? `${b.label} (Đang hồi)` : isSteleReadToday ? `${b.label} (Đã đọc)` : `${iconPrefix}${b.label}`
		const labelColor = isChestOpened || isRespawning ? '#94a3b8' : b.kind === 'chest' ? '#fde047' : b.kind === 'stele' ? '#7dd3fc' : '#86efac'

		const it = scene.addInteractable({
			id: b.id,
			x: b.x,
			y: b.y,
			radius: 82,
			label: statusLabel,
			labelOffset: spr ? Math.round(spr.displayHeight * 0.85) + 14 : 76,
			labelColor,
			ringColor: b.kind === 'chest' ? 0xfbbf24 : b.kind === 'stele' ? 0x38bdf8 : 0x4ade80,
			ringW: skipArtSpr ? 46 : 54,
			ringH: skipArtSpr ? 15 : 18,
			sprite: spr,
			onTrigger: () => {
				const cur = loadMapBlockState()
				const curNow = Date.now()
				if (b.kind === 'chest') {
					if (cur[b.id]?.opened) {
						scene.showNotice?.(`📦 ${b.label} đã được mở trước đó.`)
						return
					}
					cur[b.id] = { opened: true, openedAt: curNow }
					saveMapBlockState(cur)
					spr?.setTint?.(0x64748b)?.setAlpha?.(0.55)
					if (decoVfx?.destroy) { decoVfx.destroy(); decoVfx = null }
					it.labelObj?.setText(`${b.label} (Đã mở)`).setColor('#94a3b8')
					playWorldOneShotVfx(scene, 'chest_open', b.x, b.y + 4, { scale: 1.1, depth: b.y + 40, blend: Phaser.BlendModes.NORMAL })
					const rw = b.reward || {}
					const petXpMult = 1 + (pets.getActivePetDef?.()?.xpBonusPct || 0)
					const grantXp = Math.round((rw.xp || 0) * petXpMult)
					const lvRes = progress.reward(grantXp, rw.coins || 0)
					storyProgress.markChestOpened?.(b.id)
					const zp = ZONE_QUEST_PREFIX[zoneKey] || 'sm'
					quests.recordEvent(`${zp}_exp_cave`)
					const names = []
					for (const item of rw.items || []) {
						equipment.addItem(item.id, item.qty || 1)
						names.push(`${item.qty || 1}x ${equipment.getItemDef?.(item.id)?.name || item.id}`)
					}
					audio.loot?.()
					if (lvRes?.leveledUp) scene.__playLevelUpVfx?.()
					scene.showNotice?.(`🎉 Mở ${b.label}: +${rw.coins || 0} 💎 · +${grantXp} KN${names.length ? ` · ${names.join(', ')}` : ''}`)
					scene.refreshHud?.()
				} else if (b.kind === 'ore' || b.kind === 'herb') {
					if (cur[b.id]?.respawnAt && cur[b.id].respawnAt > curNow) {
						const waitS = Math.ceil((cur[b.id].respawnAt - curNow) / 1000)
						scene.showNotice?.(`⏳ ${b.label} đang hồi phục (${waitS}s nữa).`)
						return
					}
					cur[b.id] = { respawnAt: curNow + (b.respawnSec || 180) * 1000 }
					saveMapBlockState(cur)
					spr?.setAlpha?.(0.28)
					it.labelObj?.setText(`${b.label} (Đang hồi)`).setColor('#94a3b8')
					playWorldOneShotVfx(scene, 'collect_burst', b.x, b.y - 12, { scale: 1.05, depth: b.y + 40 })
					const rw = b.reward || {}
					const isNight = scene.__worldPhase === 'night'
					const nightMult = isNight ? 1.5 : 1.0
					const petXpMult = 1 + (pets.getActivePetDef?.()?.xpBonusPct || 0)
					const grantXp = Math.round((rw.xp || 0) * nightMult * petXpMult)
					const grantCoins = Math.round((rw.coins || 0) * nightMult)
					const lvRes = progress.reward(grantXp, grantCoins)
					storyProgress.markResourceCollected?.(b.id)
					quests.recordEvent('sm_herbs_collected')
					const names = []
					for (const item of rw.items || []) {
						const q = item.qty || 1
						equipment.addItem(item.id, q)
						names.push(`${q}x ${equipment.getItemDef?.(item.id)?.name || item.id}`)
					}
					audio.loot?.()
					if (lvRes?.leveledUp) scene.__playLevelUpVfx?.()
					scene.showNotice?.(`${iconPrefix}${isNight ? '🌙 ' : ''}Thu thập ${b.label}: +${grantCoins} 💎 · +${grantXp} KN${isNight ? ' (Đêm +50%!)' : ''}${names.length ? ` · ${names.join(', ')}` : ''}`)
					scene.refreshHud?.()
				} else if (b.kind === 'stele') {
					const dToday = new Date().toISOString().slice(0, 10)
					const firstToday = cur[b.id]?.readDate !== dToday
					const sw = b.steleWord || { en: 'wisdom', vi: 'trí tuệ', quote: '' }
					if (firstToday) {
						cur[b.id] = { readDate: dToday }
						saveMapBlockState(cur)
						it.labelObj?.setText(`${b.label} (Đã đọc)`).setColor('#94a3b8')
						const petXpMult = 1 + (pets.getActivePetDef?.()?.xpBonusPct || 0)
						const grantXp = Math.round((b.reward?.xp || 20) * petXpMult)
						const lvRes = progress.reward(grantXp, b.reward?.coins || 15)
						storyProgress.markRuneSolved?.(b.id)
						const zp = ZONE_QUEST_PREFIX[zoneKey] || 'sm'
						quests.recordEvent(`${zp}_rune_solved`)
						quests.recordEvent('sm_puz_stele')
						leitner.record(sw, true)
						playWorldOneShotVfx(scene, 'collect_burst', b.x, b.y - 24, { scale: 1.0, depth: b.y + 40 })
						audio.correct?.(3)
						if (lvRes?.leveledUp) scene.__playLevelUpVfx?.()
						scene.showNotice?.(`📜 Cổ Ngữ “${sw.en}” (${sw.vi}) · +${b.reward?.coins || 15} 💎 +${grantXp} KN!`)
					} else {
						scene.showNotice?.(`📜 ${sw.en} = ${sw.vi} — ${sw.quote}`)
					}
					scene.refreshHud?.()
				}
			},
		})
		registerCullable(scene, { getX: () => b.x, getY: () => b.y, padX: 160, padY: 160, objs: [spr, sh, it.labelObj, it.ringObj, decoVfx].filter(Boolean) })
	}
}
import progress from '../progress.js'
import quests from '../quests.js'
import leitner from '../leitner.js'
import academy from '../academy.js'
import { storyProgress } from '../ui/cutscenes.js'
import achievements, { collectLiveSnapshot } from '../achievements.js'
import { resolveQuestTarget, formatDirectionLabel } from '../questCompass.js'
import { mountOnboardingGuide, unmountOnboardingGuide } from '../ui/onboarding.js'
import { mountMobileControls, unmountMobileControls } from '../ui/mobileControls.js'
import { GAME_W } from '../config.js'
import { parseWalkMask, isPointWalkable, slideMoveWithMask, findNearestWalkable } from './walkMask.js'
import { attachWalkMaskEditor, loadWalkMaskOverride } from './walkMaskEditor.js'

export const HERO_SCENIC_SCALE = 1.18
export const NPC_SCENIC_SCALE = 0.62
export const UNIFIED_NPC_HEIGHT = 76 // Chuẩn chiều cao người 3/4 khớp 1:1 với nhân vật chính (64 * 1.18 ≈ 75.5 px)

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
	// Tự động nạp Walkable Mask khớp với mapKey (M8)
	const v3Entry = Object.entries(SAMPLE_ASSETS.scenicV3 || {}).find(([, cfg]) => cfg.key === mapKey || cfg.path === mapPath)
	if (v3Entry) {
		const [maskZone, cfg] = v3Entry
		const cacheKey = `walkmask_${maskZone}`
		if (cfg.walkmask && !scene.cache.json.exists(cacheKey)) {
			scene.load.json(cacheKey, cfg.walkmask)
		}
	}
	preloadHeroSpritesheets(scene)

	// Nạp atlas VFX pixel-art thật xuất từ tools/pixelfx-main (+ 6 atlas khối/thế giới preload sẵn)
	for (const vk of [...new Set([...vfxKeys, ...WORLD_NEW_VFX_KEYS])]) {
		const cfg = SAMPLE_ASSETS.vfxWorld?.[vk]
		if (cfg && !scene.textures.exists(cfg.key)) {
			scene.load.atlas(cfg.key, cfg.png, cfg.json)
		}
	}
	// Preload toàn bộ texture Khối 2.5D của vùng hiện tại (mapBlocks + ZoneBlueprints 4800x2880)
	if (v3Entry) {
		const [zoneId] = v3Entry
		const bpZoneId = zoneId === 'ho_nguyet' ? 'tang_kinh_cac' : zoneId
		const blocks = getZoneMapBlocks(bpZoneId)
		for (const blk of blocks) {
			const texPath = MAP_BLOCK_TEXTURES[blk.tex]
			if (texPath && !scene.textures.exists(blk.tex)) {
				scene.load.image(blk.tex, texPath)
			}
		}
		const layout = buildZoneLayout(bpZoneId)
		if (layout) {
			for (const list of [layout.blocks || [], layout.skillShrines || []]) {
				for (const blk of list) {
					const texPath = MAP_BLOCK_TEXTURES[blk.tex]
					if (texPath && !scene.textures.exists(blk.tex)) {
						scene.load.image(blk.tex, texPath)
					}
				}
			}
		}
		for (const pTex of ['tl_sec_pillar_off', 'tl_sec_pillar_on']) {
			if (MAP_BLOCK_TEXTURES[pTex] && !scene.textures.exists(pTex)) {
				scene.load.image(pTex, MAP_BLOCK_TEXTURES[pTex])
			}
		}
	}
	// Nạp sprites V3 sạch nền #FF00FF hậu kỳ theo nb3-pixel-craft-main (+ strip động nếu có)
	for (const k of v3NpcKeys) {
		const p = SAMPLE_ASSETS.v3Npc?.[k]
		if (p && !scene.textures.exists(`v3_npc_${k}`)) scene.load.image(`v3_npc_${k}`, p)
		const ac = SAMPLE_ASSETS.v3NpcAnim?.[k]
		if (ac?.path && !scene.textures.exists(ac.key)) {
			scene.load.spritesheet(ac.key, ac.path, {
				frameWidth: ac.frameWidth || 96,
				frameHeight: ac.frameHeight || 96,
			})
		}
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
		const ac = SAMPLE_ASSETS.animatedNpcSheets?.[nk]
		if (ac?.path && !scene.textures.exists(ac.key)) {
			scene.load.spritesheet(ac.key, ac.path, { frameWidth: ac.frameWidth, frameHeight: ac.frameHeight })
		}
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
	for (const petCfg of Object.values(SAMPLE_ASSETS.pets || {})) {
		if (petCfg?.key && petCfg?.path && !scene.textures.exists(petCfg.key)) {
			scene.load.spritesheet(petCfg.key, petCfg.path, {
				frameWidth: petCfg.frameWidth || 48,
				frameHeight: petCfg.frameHeight || 48,
			})
		}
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
	const layout = buildZoneLayout(zoneKey)
	const resolvedW = layout?.worldW ?? worldW
	const resolvedH = layout?.worldH ?? worldH
	scene.worldW = resolvedW
	scene.worldH = resolvedH
	scene.__zoneLayout = layout
	scene.interactables = []
	scene.cullables = []
	scene.colliders = []
	scene.__livingNpcRoster = []
	scene.__canopyBlocks = []
	scene.__blockSolidRects = []
	scene.__cullingStats = { total: 0, visible: 0, culled: 0 }
	scene.__scenicOwnsCulling = true
	scene.__cullAccum = 999
	scene.__lastCullCamX = -99999
	scene.__lastCullCamY = -99999
	scene.__patrolReactors = []
	scene.cameras.main.roundPixels = true
	scene.isTransitioning = false
	scene.inBattle = false
	scene.__scenicWaypoints = waypoints
	scene.__scenicSolidRects = solidRects
	scene.__scenicWaterRects = layout?.waterRects || waterRects
	scene.__scenicBridgeRects = layout?.bridgeRects || bridgeRects
	scene.__ambientParticles = []
	scene.__pixelfxLoops = []

	// 1. Địa hình: bản đồ tranh vẽ liền mạch (Painted Scenic Master) HOẶC Tilemap Chunk 512x512 RenderTexture
	scene.__paintedScenic = layout?.renderMode === 'painted_scenic'
	if (layout?.renderMode === 'painted_scenic' && scene.textures.exists(mapKey)) {
		renderPaintedWorld(scene, layout, mapKey, registerCullable)
	} else if (layout) {
		renderTileWorld(scene, layout, registerCullable)
	} else {
		scene.add.image(0, 0, mapKey).setOrigin(0, 0).setDisplaySize(resolvedW, resolvedH).setDepth(0)
	}

	// 2. Quầng sáng radial mượt nhấp nháy nhẹ cho đèn lồng / lửa trại / cổ ngữ (M8)
	for (const gl of glows) {
		const gObj = addWarmGlow(scene, gl.x, gl.y, gl.r ?? 64, gl.color ?? 0xffc86b, gl.alpha ?? 0.24)
		if (gObj && typeof gObj.setAlpha === 'function') {
			const baseA = gl.alpha ?? 0.24
			scene.tweens.add({ targets: gObj, alpha: { from: baseA * 0.72, to: baseA * 1.18 }, duration: 1100 + ((gl.x * 3) % 700), yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		}
	}

	// 2b. Lớp khí quyển nhẹ 60 FPS (bóng mây trôi, tia sáng chéo, phản quang nước, quầng đèn đêm)
	scene.worldAtmosphere = attachWorldAtmosphere(scene, { zoneKey, layout, glows })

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

	// 5. Walkable Mask 16px tự nướng từ ZoneBlueprints (khớp địa hình + chân công trình lớn) + Nhân vật chính
	const maskZoneKey = zoneKey === 'tang_kinh_cac' ? 'ho_nguyet' : zoneKey
	const cacheMaskKey = `walkmask_${maskZoneKey}`
	const rawMask = loadWalkMaskOverride(maskZoneKey) || (layout ? null : scene.cache.json.get(cacheMaskKey))
	const keepClearAll = [
		{ x: spawnX, y: spawnY },
		...portals.map((p) => ({ x: p.x, y: p.y })),
		...waypoints.map((w) => ({ x: w.x, y: w.y })),
		...(layout?.skillShrines || []).map((s) => ({ x: s.doorX ?? s.x, y: s.doorY ?? (s.y + 72) })),
		...(layout?.signposts || []).map((s) => ({ x: s.x, y: s.y })),
		...(layout?.interiorDoors || []).map((d) => ({ x: d.x, y: d.y })),
		...(layout?.fishingSpots || []).map((f) => ({ x: f.x, y: f.y })),
		...(layout?.puzzleNodes || []).map((p) => ({ x: p.x, y: p.y })),
		...getZoneMapBlocks(zoneKey).filter((b) => b.kind !== 'scenery').map((b) => ({ x: b.x, y: b.y })),
	]
	scene.walkMask = layout
		? bakeWalkMaskFromLayout(layout, keepClearAll)
		: (rawMask ? parseWalkMask(rawMask) : null)
	const safeStart = scene.walkMask ? findNearestWalkable(scene.walkMask, spawnX, spawnY, 24, 8, 6) : { x: spawnX, y: spawnY }

	const avatar = resolveHeroAvatar(scene)
	scene.avatarCfg = avatar
	const activeHero = HEROES.find((h) => h.id === getActiveHeroId(scene)) || HEROES[0]
	const curRealm = cultivation.getCurrentRealm()
	scene.__realmAura = scene.add
		.ellipse(safeStart.x, safeStart.y + 3, 46 + curRealm.idx * 5, 16 + curRealm.idx * 2, curRealm.aura, curRealm.auraAlpha)
		.setStrokeStyle(1.8, curRealm.aura, Math.min(0.95, curRealm.auraAlpha + 0.35))
		.setDepth(Math.max(3, safeStart.y - 3))
	const onRealmAuraChanged = () => {
		const rm = cultivation.getCurrentRealm()
		if (!scene.__realmAura?.active) return
		scene.__realmAura.setFillStyle(rm.aura, rm.auraAlpha)
		scene.__realmAura.setStrokeStyle(1.8, rm.aura, Math.min(0.95, rm.auraAlpha + 0.35))
		scene.__realmAura.setSize(46 + rm.idx * 5, 16 + rm.idx * 2)
	}
	if (typeof window !== 'undefined') window.addEventListener('kktv:realm-changed', onRealmAuraChanged)
	scene.events.once('shutdown', () => {
		if (typeof window !== 'undefined') window.removeEventListener('kktv:realm-changed', onRealmAuraChanged)
	})
	scene.playerShadow = addContactShadow(scene, safeStart.x + 3, safeStart.y + 2, 32, 11, Math.max(4, safeStart.y - 2))
	scene.playerShadow.setAlpha(0.72)

	// Pool bụi bước chân cố định 16 sprite (0 GC trong updateScenicScene)
	const dustTintMap = {
		lang_khoi_dau: 0xdfd1b2,
		son_mon: 0xdfd1b2,
		truc_lam: 0xb7e0a8,
		ho_nguyet: 0x93c5fd,
		tang_kinh_cac: 0x93c5fd,
		tuyet_son: 0xe0f2fe,
		ma_vuc: 0xfdba74,
		thien_gioi: 0xfef9c3,
	}
	const dustTex = ensureSprintDustTexture(scene)
	const dustTint = dustTintMap[zoneKey] ?? 0xdfd1b2
	scene.__stepDustPool = Array.from({ length: 16 }, () => ({
		spr: scene.add.image(safeStart.x, safeStart.y, dustTex).setTint(dustTint).setDepth(Math.max(5, safeStart.y - 1)).setVisible(false),
		active: false,
		x: 0,
		y: 0,
		vx: 0,
		vy: 0,
		life: 0,
		maxLife: 0.32,
	}))
	scene.__stepDustIdx = 0
	scene.player = scene.add.sprite(safeStart.x, safeStart.y, avatar.key, 0).setOrigin(0.5, 1).setScale(HERO_SCENIC_SCALE).setDepth(safeStart.y)
	applyHeroVisualEquipment(scene, scene.player)
	if (avatar.anims?.idle?.key && scene.anims.exists(avatar.anims.idle.key)) {
		scene.player.play(avatar.anims.idle.key)
	}
	scene.playerLabel = scene.add
		.text(safeStart.x, safeStart.y + 6, activeHero.name, {
			font: 'bold 12px "Noto Serif", serif',
			color: '#9ee7ff',
			backgroundColor: 'rgba(15,23,42,0.8)',
			padding: { x: 6, y: 2 },
		})
		.setOrigin(0.5, 0)
		.setDepth(Math.max(12, safeStart.y + 12))

	// Danh hiệu Tu Tiên trên đầu nhân vật (0 GC, tự ẩn nếu chưa đeo)
	scene.__heroTitleText = scene.add
		.text(safeStart.x, safeStart.y - 84, '', {
			font: 'bold 11px "Noto Serif", serif',
			color: '#fde68a',
			backgroundColor: 'rgba(42,28,8,0.82)',
			padding: { x: 6, y: 2 },
		})
		.setOrigin(0.5, 1)
		.setDepth(Math.max(14, safeStart.y + 16))
		.setVisible(false)
	const refreshHeroTitle = () => {
		const eq = achievements.getEquippedTitle()
		if (eq) {
			scene.__heroTitleText?.setText?.(`「${eq.title}」`).setVisible(true)
		} else {
			scene.__heroTitleText?.setVisible?.(false)
		}
	}
	window.__kktvRefreshHeroTitle = refreshHeroTitle

	// La bàn mũi tên linh khí chỉ hướng mục tiêu nhiệm vụ (cấp phát sẵn 1 lần — 0 GC trong update)
	scene.__questCompass = scene.add
		.triangle(safeStart.x, safeStart.y, 0, -9, 16, 0, 0, 9, 0xfde047, 0.92)
		.setStrokeStyle(1.4, 0x92400e, 0.95)
		.setDepth(920)
		.setVisible(false)
	// Linh điệp dẫn đường (Guiding Wisp — zero-GC, tự hiện khi đứng yên > 2.5s hướng về mục tiêu)
	scene.__idleSec = 0
	scene.__wisp = {
		core: scene.add.circle(safeStart.x, safeStart.y - 36, 5.5, 0x6ee7b7, 0.92).setStrokeStyle(1.6, 0xfef08a, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(925).setVisible(false),
		tail1: scene.add.circle(safeStart.x, safeStart.y - 36, 3.2, 0x34d399, 0.65).setBlendMode(Phaser.BlendModes.ADD).setDepth(924).setVisible(false),
		tail2: scene.add.circle(safeStart.x, safeStart.y - 36, 2.0, 0xa7f3d0, 0.42).setBlendMode(Phaser.BlendModes.ADD).setDepth(923).setVisible(false),
		phase: 0,
	}
	scene.__questTarget = null
	scene.__compassLastCheck = 0
	scene.__onboardMovedDist = 0
	scene.__onboardMoveDone = false
	scene.__lastPx = safeStart.x
	scene.__lastPy = safeStart.y

	const refreshQuestCompass = () => {
		const q = quests.getZoneActiveQuest?.(zoneKey) || quests.getAll().find((x) => x.status === 'active' || x.status === 'available')
		const target = resolveQuestTarget({
			zoneKey,
			activeQuest: q,
			interactables: scene.interactables,
			waypoints,
			portals,
		})
		scene.__questTarget = target
		if (!target) {
			scene.__questCompass?.setVisible?.(false)
			scene.zoneHud?.setCompassText?.('')
		} else if (target.mode === 'other_zone') {
			scene.__questCompass?.setVisible?.(false)
			scene.zoneHud?.setCompassText?.(`🧭 Sang ${target.zoneLabel} (Bấm mở Bản đồ)`)
		}
	}
	scene.__refreshQuestCompass = refreshQuestCompass
	scene.triggerNearestInteractable = () => {
		if (scene.activeInteractable && !isAnyDomModalOpen() && !wasModalClosedRecently()) {
			window.__kktvOnboardAdvance?.('interact')
			scene.activeInteractable.onTrigger?.()
		}
	}

	scene.cameras.main.setBounds(0, 0, resolvedW, resolvedH)
	scene.worldPostFX = attachWorldPostFX(scene, zoneKey)
	scene.worldCamJuice = new WorldCameraController(scene)
	scene.worldCamJuice.attachFollow(scene.player, { worldW: resolvedW, worldH: resolvedH })
	scene.__scenicZoneKey = zoneKey
	scene.__footstepDist = 0

	// 6. Va chạm cứng bằng Walkable Mask (hộp chân gọn 8×6, tự do bay khi Ngự Kiếm [F] hoặc thú bay) + va chạm block 2.5D
	scene.activePatrolEntries = []
	const pad = { hw: 8, hh: 6 }
	scene.overlapsBlockRects = (x, y, hw = pad.hw, hh = pad.hh) => {
		const rects = scene.__blockSolidRects
		if (!rects || !rects.length) return false
		for (let i = 0; i < rects.length; i++) {
			const r = rects[i]
			if (x + hw > r.x && x - hw < r.x + r.w && y + hh > r.y && y - hh < r.y + r.h) return true
		}
		return false
	}
	const blockExtraCheck = (nx, ny, hw, hh) => scene.overlapsBlockRects(nx, ny, hw, hh)

	scene.overlapsCollider = (x, y) => {
		if (scene.walkMask) {
			return !isPointWalkable(scene.walkMask, x, y, pad.hw, pad.hh, blockExtraCheck)
		}
		if (x < 32 || x > worldW - 32 || y < 56 || y > worldH - 22) return true
		for (const r of solidRects) {
			if (x + pad.hw > r.x && x - pad.hw < r.x + r.w && y + pad.hh > r.y && y - pad.hh < r.y + r.h) return true
		}
		if (scene.overlapsBlockRects(x, y, pad.hw, pad.hh)) return true
		const onBridge = bridgeRects.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)
		if (!onBridge) {
			for (const w of waterRects) {
				if (x + pad.hw > w.x && x - pad.hw < w.x + w.w && y + pad.hh > w.y && y - pad.hh < w.y + w.h) return true
			}
		}
		return false
	}

	scene.moveWithCollision = (dx, dy) => {
		if (scene.isFlyingSword || scene.__isFlyingMount) {
			scene.player.x = Phaser.Math.Clamp(scene.player.x + dx, 24, worldW - 24)
			scene.player.y = Phaser.Math.Clamp(scene.player.y + dy, 32, worldH - 20)
			return
		}
		if (scene.walkMask) {
			const curInBlock = scene.overlapsBlockRects(scene.player.x, scene.player.y, pad.hw, pad.hh)
			const res = slideMoveWithMask(scene.walkMask, scene.player.x, scene.player.y, dx, dy, pad.hw, pad.hh, curInBlock ? null : blockExtraCheck)
			scene.player.x = res.x
			scene.player.y = res.y
			return
		}
		if (dx !== 0 && !scene.overlapsCollider(scene.player.x + dx, scene.player.y)) scene.player.x += dx
		if (dy !== 0 && !scene.overlapsCollider(scene.player.x, scene.player.y + dy)) scene.player.y += dy
	}

	if (import.meta.env?.DEV) attachWalkMaskEditor(scene, maskZoneKey, cacheMaskKey)
	scene.__showHints = loadGameSettings?.().showHints !== false
	const onHintSettingsChanged = (ev) => {
		const st = ev?.detail || loadGameSettings?.()
		scene.__showHints = st?.showHints !== false
	}
	if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', onHintSettingsChanged)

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
			if (scene.__paintedScenic && !it.alwaysBadge) tag.setAlpha(0)
			tag.on('pointerdown', () => {
				if (!isAnyDomModalOpen() && !wasModalClosedRecently()) it.onTrigger?.()
			})
			it.labelObj = tag
		}
		if (it.ringObj && scene.__paintedScenic && !it.alwaysBadge) it.ringObj.setAlpha(0.32)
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
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '14px',
			fontStyle: 'bold',
			color: '#fff6d6',
			backgroundColor: 'rgba(15,23,42,0.92)',
			padding: { x: 12, y: 6 },
			resolution: 2,
		})
		.setOrigin(0.5, 1)
		.setScrollFactor(0)
		.setDepth(9240)
		.setVisible(false)
		.setInteractive({ useHandCursor: true })
	scene.promptText.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return
		scene.activeInteractable?.onTrigger?.()
	})

	scene.noticeText = scene.add
		.text(GAME_W / 2, 148, '', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '14px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(15,23,42,0.92)',
			padding: { x: 14, y: 7 },
			resolution: 2,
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

	// Zero-GC pooled Proximity Greeting Bubble (tạo 1 lần duy nhất, cập nhật vị trí trong updateScenicScene)
	scene.__greetNpcs = []
	scene.__ambientBubble = {
		activeId: null,
		hideAt: 0,
		anchor: null,
		bg: scene.add.rectangle(0, 0, 180, 26, 0x141824, 0.94).setStrokeStyle(1.4, 0xc9a24b, 0.95).setOrigin(0.5, 1).setDepth(8850).setVisible(false),
		txt: scene.add.text(0, 0, '', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#fef3c7',
		}).setOrigin(0.5, 1).setDepth(8851).setVisible(false),
	}

	const exitBtn = scene.add
		.text(GAME_W - 20, 14, '⛩ Về Làng', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(20,24,36,0.94)',
			padding: { x: 14, y: 6 },
			resolution: 2,
		})
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9201)
		.setInteractive({ useHandCursor: true })
	const exitFrame = scene.add
		.rectangle(GAME_W - 20, 14, exitBtn.width, exitBtn.height, 0x141824, 0)
		.setStrokeStyle(1.5, 0xc9a24b, 0.92)
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9202)
	exitBtn.on('pointerover', () => { exitBtn.setColor('#1B1E2B').setBackgroundColor('#C9A24B') })
	exitBtn.on('pointerout', () => { exitBtn.setColor('#fde68a').setBackgroundColor('rgba(20,24,36,0.94)') })
	exitBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return
		if (scene.exitToLobby) scene.exitToLobby()
		else scene.scene.start('LangKhoiDauScene')
	})

	const settingsX = GAME_W - 20 - exitBtn.width - 10
	const settingsBtn = scene.add
		.text(settingsX, 14, '⚙️ Cài Đặt', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#e2e8f0',
			backgroundColor: 'rgba(20,24,36,0.94)',
			padding: { x: 12, y: 6 },
			resolution: 2,
		})
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9201)
		.setInteractive({ useHandCursor: true })
	scene.add
		.rectangle(settingsX, 14, settingsBtn.width, settingsBtn.height, 0x141824, 0)
		.setStrokeStyle(1.5, 0xc9a24b, 0.92)
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9202)
	settingsBtn.on('pointerover', () => { settingsBtn.setColor('#1B1E2B').setBackgroundColor('#C9A24B') })
	settingsBtn.on('pointerout', () => { settingsBtn.setColor('#e2e8f0').setBackgroundColor('rgba(20,24,36,0.94)') })
	settingsBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return
		const uiEl = document.getElementById('ui')
		if (!uiEl) return
		const prevDisplay = uiEl.style.display
		uiEl.style.display = ''
		openInWorldSettingsModal(uiEl, () => {
			if (!isAnyDomModalOpen()) uiEl.style.display = prevDisplay || 'none'
		})
	})

	// Cổng đường nối 2 chiều vật lý giữa 7 thế giới (dùng cổng Cổ Ngữ pixelfx xoay thật)
	for (const pt of portals) {
		spawnRoadExit(scene, pt)
		if (scene.textures.exists('vfx_w_rune_portal')) {
			spawnPixelfxLoop(scene, 'rune_portal', pt.x, pt.y + 8, { scale: 1.08, depth: Math.max(8, pt.y - 2), alpha: 0.92 })
		}
	}

	// Hệ thống Khối 2.5D quy mô thực từ ZoneBlueprints (nhà lớn, cổng, cây cổ thụ, 4 Học Xá 4 Kỹ Năng)
	if (layout) {
		for (const b of layout.blocks || []) {
			if (!scene.textures.exists(b.tex)) continue
			const sc = b.scale ?? 1.35
			const sh = b.shadow
				? addContactShadow(scene, b.x, b.y + 4, b.shadow.w, b.shadow.h, Math.max(4, b.y - 2))
				: null
			const spr = scene.add.image(b.x, b.y, b.tex).setOrigin(0.5, 1).setScale(sc).setDepth(b.y)
			registerCullable(scene, { getX: () => b.x, getY: () => b.y, padX: 300, padY: 300, objs: [spr, sh].filter(Boolean) })
			if (b.canopy) {
				scene.__canopyBlocks.push({
					id: b.id,
					x: b.x,
					y: b.y,
					canopy: b.canopy,
					minAlpha: b.canopy.minAlpha ?? 0.56,
					spr,
				})
			}
			if (b.footprint) {
				const tooClose = keepClearAll.some((pt) => Math.hypot(b.x - pt.x, b.y - pt.y) < 92)
				if (!tooClose) {
					const { hw, hh, offsetY = 0 } = b.footprint
					scene.__blockSolidRects.push({ id: b.id, x: b.x - hw, y: b.y + offsetY - hh, w: hw * 2, h: hh * 2 })
				}
			}
		}
		for (const shr of layout.skillShrines || []) {
			const meta = SKILL_SHRINE_META[shr.skill] || SKILL_SHRINE_META.listen
			const sc = shr.scale ?? 1.44
			const doorX = shr.doorX ?? shr.x
			const doorY = shr.doorY ?? (shr.y + 74)
			const skipSprite = Boolean(layout.paintedShrines)
			const sh = !skipSprite && shr.shadow ? addContactShadow(scene, shr.x, shr.y + 4, shr.shadow.w, shr.shadow.h, Math.max(4, shr.y - 2)) : null
			const spr = !skipSprite && scene.textures.exists(shr.tex)
				? scene.add.image(shr.x, shr.y, shr.tex).setOrigin(0.5, 1).setScale(sc).setDepth(shr.y)
				: null
			if (spr) {
				registerCullable(scene, { getX: () => shr.x, getY: () => shr.y, padX: 320, padY: 320, objs: [spr, sh].filter(Boolean) })
				if (shr.canopy) {
					scene.__canopyBlocks.push({ id: shr.id, x: shr.x, y: shr.y, canopy: shr.canopy, minAlpha: shr.canopy.minAlpha ?? 0.56, spr })
				}
			}
			if (!skipSprite && shr.footprint) {
				const { hw, hh, offsetY = 0 } = shr.footprint
				scene.__blockSolidRects.push({ id: shr.id, x: shr.x - hw, y: shr.y + offsetY - hh, w: hw * 2, h: hh * 2 })
			}
			// Helper mở Học Viện Cổ Ngữ Studio ngay trên bản đồ (giữ nguyên vị trí & hiện ngay Buff 10 phút)
			if (!scene.__openAcademyStudio) {
				scene.__openAcademyStudio = (tab = 'listen') => {
					const battle = scene.scene.get('BattleScene')
					const ui = battle?.game?.ui
					const uiEl = document.getElementById('ui')
					if (!ui || !uiEl) return
					uiEl.style.display = ''
					const closeFn = () => {
						uiEl.style.display = 'none'
						popModal('daily', scene)
						scene.refreshHud?.()
						restoreGameFocus(scene)
					}
					pushModal('daily', () => ui.closeDaily?.(), () => !ui.daily?.classList?.contains('hidden'))
					ui.showDaily?.(tab, { onClose: closeFn })
				}
			}
			const openShrine = () => scene.__openAcademyStudio?.(meta.tab)
			scene.addInteractable({
				id: shr.id,
				x: doorX,
				y: doorY,
				radius: 96,
				label: shr.label || `${meta.icon} ${meta.name}`,
				labelOffset: spr ? Math.round(spr.displayHeight * 0.92) + 46 : 96,
				labelColor: meta.labelColor,
				ringColor: shr.color ?? meta.color,
				ringW: 68,
				ringH: 24,
				sprite: spr,
				prompt: `[E] hoặc Click: Mở Học Viện — ${meta.icon} ${meta.name}`,
				onTrigger: openShrine,
			})
		}
	}

	// Gói B — Thế Giới Sống: Biển hiệu song ngữ, Cửa vào Nội Thất, Bến Câu Cá & Trụ Giải Đố Môi Trường
	if (layout) {
		// 1) Biển hiệu song ngữ ven đường
		for (const sp of layout.signposts || []) {
			const post = scene.add.rectangle(sp.x, sp.y, 7, 36, 0x5c3a21).setOrigin(0.5, 1).setDepth(sp.y)
			const board = scene.add.rectangle(sp.x, sp.y - 28, 52, 22, 0x7a4e2a).setStrokeStyle(1.5, 0xc9a24b, 0.95).setOrigin(0.5, 0.5).setDepth(sp.y + 1)
			registerCullable(scene, { getX: () => sp.x, getY: () => sp.y, padX: 140, padY: 140, objs: [post, board] })
			scene.addInteractable({
				id: sp.id,
				x: sp.x,
				y: sp.y,
				radius: 76,
				label: `🪧 ${sp.en} · ${sp.vi}`,
				labelOffset: 52,
				labelColor: '#fde68a',
				ringColor: 0xc9a24b,
				ringW: 44,
				ringH: 14,
				prompt: `[E] hoặc Click: Đọc biển song ngữ “${sp.en}”`,
				onTrigger: () => {
					speak(sp.en)
					leitner.record({ en: sp.en.toLowerCase(), vi: sp.vi, ipa: sp.ipa || '' }, true)
					const isNew = worldLivingState.markSignpostRead(sp.id)
					if (isNew) {
						progress.reward(8, 5)
						audio.correct?.(1)
						scene.showNotice?.(`🪧 ${sp.en} ${sp.ipa || ''} = ${sp.vi} — “${sp.sentence}” (+8 KN · +5 💎)`)
					} else {
						scene.showNotice?.(`🪧 ${sp.en} ${sp.ipa || ''} = ${sp.vi} — “${sp.sentence}”`)
					}
					scene.refreshHud?.()
				},
			})
		}

		// 2) Cửa bước VÀO nội thất thực (InteriorScene)
		for (const dr of layout.interiorDoors || []) {
			const glow = scene.add.ellipse(dr.x, dr.y, 68, 22, 0xfbbf24, 0.25).setStrokeStyle(2, 0xfef08a, 0.9).setDepth(Math.max(10, dr.y - 1))
			registerCullable(scene, { getX: () => dr.x, getY: () => dr.y, padX: 160, padY: 160, objs: [glow] })
			scene.addInteractable({
				id: dr.id,
				x: dr.x,
				y: dr.y,
				radius: 84,
				label: dr.label,
				labelOffset: 38,
				labelColor: '#fef08a',
				ring: false,
				prompt: `[E] hoặc Click: ${dr.label}`,
				onTrigger: () => {
					if (scene.isTransitioning) return
					scene.isTransitioning = true
					scene.scene.stop(scene.scene.key)
					scene.scene.start('InteriorScene', {
						roomId: dr.roomId,
						returnScene: scene.scene.key,
						returnPos: { x: dr.x, y: dr.y + 42 },
					})
				},
			})
		}

		// 3) Bến Câu Cá Cổ Ngữ
		for (const fs of layout.fishingSpots || []) {
			const pier = scene.add.ellipse(fs.x, fs.y, 70, 24, 0x38bdf8, 0.24).setStrokeStyle(2, 0x7dd3fc, 0.9).setDepth(Math.max(10, fs.y - 1))
			registerCullable(scene, { getX: () => fs.x, getY: () => fs.y, padX: 160, padY: 160, objs: [pier] })
			scene.addInteractable({
				id: fs.id,
				x: fs.x,
				y: fs.y,
				radius: 86,
				label: fs.label,
				labelOffset: 38,
				labelColor: '#7dd3fc',
				ring: false,
				prompt: `[E] hoặc Click: Thả cần Câu Cá Cổ Ngữ`,
				onTrigger: () => {
					openFishingModal({
						zoneKey,
						onReward: () => scene.refreshHud?.(),
						onClose: () => restoreGameFocus(scene),
					})
				},
			})
		}

		// 4) Trụ Đá / Đèn Lồng Giải Đố Môi Trường Cổ Ngữ
		const puzCfg = ZONE_PUZZLES[zoneKey]
		if (puzCfg && (layout.puzzleNodes || []).length) {
			scene.__puzzleProgress = isPuzzleSolved(zoneKey) ? [...puzCfg.answer] : []
			const nodeSprites = []
			const solvedInit = isPuzzleSolved(zoneKey)
			for (const pn of layout.puzzleNodes) {
				let spr = null
				let runePad = null
				if (scene.__paintedScenic) {
					runePad = scene.add
						.ellipse(pn.x, pn.y, 44, 18, solvedInit ? 0x22c55e : 0x8b5cf6, 0.24)
						.setStrokeStyle(2, solvedInit ? 0x86efac : 0xc4b5fd, 0.92)
						.setDepth(6)
					registerCullable(scene, { getX: () => pn.x, getY: () => pn.y, padX: 160, padY: 160, objs: [runePad] })
				} else {
					const texKey = solvedInit && scene.textures.exists('tl_sec_pillar_on') ? 'tl_sec_pillar_on' : (scene.textures.exists('tl_sec_pillar_off') ? 'tl_sec_pillar_off' : null)
					spr = texKey ? scene.add.image(pn.x, pn.y, texKey).setOrigin(0.5, 1).setScale(1.22).setDepth(pn.y) : null
					if (spr) registerCullable(scene, { getX: () => pn.x, getY: () => pn.y, padX: 180, padY: 180, objs: [spr] })
				}
				nodeSprites.push({ word: pn.word.toUpperCase(), spr, runePad })
				scene.addInteractable({
					id: pn.id,
					x: pn.x,
					y: pn.y,
					radius: 82,
					label: `${solvedInit ? '✨' : (scene.__paintedScenic ? '◈' : '🪨')} ${pn.word} · ${pn.vi}`,
					labelOffset: spr ? Math.round(spr.displayHeight * 0.85) + 18 : 34,
					labelColor: solvedInit ? '#86efac' : '#c4b5fd',
					ringColor: solvedInit ? 0x4ade80 : 0xa78bfa,
					ringW: scene.__paintedScenic ? 46 : 54,
					ringH: scene.__paintedScenic ? 16 : 18,
					sprite: spr || runePad,
					prompt: `[E] hoặc Click: Kích hoạt ấn ký “${pn.word}” (${puzCfg.title})`,
					onTrigger: () => {
						speak(pn.word.toLowerCase())
						const res = activatePuzzleNode(zoneKey, pn.word, scene.__puzzleProgress)
						scene.__puzzleProgress = res.progress
						for (const ns of nodeSprites) {
							const lit = res.status === 'solved' || res.status === 'already_solved' || res.progress.includes(ns.word)
							if (ns.runePad?.active) {
								ns.runePad.setFillStyle(lit ? 0x22c55e : 0x8b5cf6, lit ? 0.36 : 0.24)
								ns.runePad.setStrokeStyle(2.2, lit ? 0x86efac : 0xc4b5fd, 0.96)
							}
							if (ns.spr?.active && scene.textures.exists(lit ? 'tl_sec_pillar_on' : 'tl_sec_pillar_off')) {
								ns.spr.setTexture(lit ? 'tl_sec_pillar_on' : 'tl_sec_pillar_off')
							}
						}
						if (res.status === 'solved') {
							audio.loot?.()
							playWorldOneShotVfx(scene, 'level_up', pn.x, pn.y + 8, { scale: 1.25, depth: pn.y + 40 })
							const rw = res.reward || {}
							progress.reward(rw.xp || 0, rw.coins || 0)
							for (const item of rw.items || []) equipment.addItem(item.id, item.qty || 1)
							if (res.questEvent) quests.recordEvent?.(res.questEvent)
							leitner.record({ en: pn.word.toLowerCase(), vi: pn.vi, ipa: '' }, true)
							scene.showNotice?.(`${res.message} · +${rw.coins || 0} 💎 · +${rw.xp || 0} KN!`)
						} else if (res.status === 'progress') {
							audio.correct?.(2)
							playWorldOneShotVfx(scene, 'collect_burst', pn.x, pn.y - 24, { scale: 0.95, depth: pn.y + 30 })
							scene.showNotice?.(res.message)
						} else if (res.status === 'wrong') {
							audio.wrong?.()
							scene.showNotice?.(res.message)
						} else {
							scene.showNotice?.(res.message)
						}
						scene.refreshHud?.()
					},
				})
			}
		}
	}

	// Hệ thống Khối 2.5D nổi (Cảnh quan Y-sort + Canopy Fade + Rương/Khoáng/Thảo/Bia)
	const keepClearPts = [
		{ x: safeStart.x, y: safeStart.y },
		...portals.map((p) => ({ x: p.x, y: p.y })),
	]
	spawnMapBlocks(scene, zoneKey, keepClearPts)
	scene.__playLevelUpVfx = () => {
		if (!scene.player) return
		playWorldOneShotVfx(scene, 'level_up', scene.player.x, scene.player.y + 8, { scale: 1.25, depth: scene.player.y + 50 })
	}

	attachMapPerformanceAndSprint(scene, { baseSpeed, sprintMult: 1.7, swordMult: 3.1 })
	attachMinimapAndWorldMap(scene, {
		worldW: resolvedW,
		worldH: resolvedH,
		currentKey: scene.scene.key,
		mapTextureKey: (!layout || layout.renderMode === 'painted_scenic') ? mapKey : null,
		layout,
		viewBounds: { x0: 0, y0: 0, x1: resolvedW, y1: resolvedH },
		portals: portals.map((p) => ({ x: p.x, y: p.y, color: p.color ?? 0xfbbf24 })),
	})

	scene.input.keyboard.on('keydown-ESC', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently()) return
		if (scene.scene.key !== 'LangKhoiDauScene' && scene.exitToLobby) scene.exitToLobby()
	})

	playZoneIntroCutscene(zoneKey)
	quests.unlockZoneQuests?.(zoneKey)
	audio.startAmbient?.(zoneKey)
	achievements.syncAndReward(
		collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests, currentZone: zoneKey }),
		progress,
		true
	)
	refreshHeroTitle()
	scene.__refreshQuestCompass = refreshQuestCompass
	refreshQuestCompass()
	scene.time.delayedCall(120, () => {
		if (scene.sys?.isActive?.()) refreshQuestCompass()
	})
	mountOnboardingGuide(scene)
	mountMobileControls(scene)
	const onWakeAmbient = () => {
		audio.startAmbient?.(zoneKey)
		scene.worldPostFX?.syncQuality?.()
		scene.worldPostFX?.setZone?.(zoneKey)
		scene.worldAtmosphere?.syncQuality?.()
		scene.worldCamJuice?.reset?.()
		achievements.syncAndReward(
			collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests, currentZone: zoneKey }),
			progress,
			true
		)
		refreshHeroTitle()
		refreshQuestCompass()
		mountOnboardingGuide(scene)
		mountMobileControls(scene)
	}
	const onSleepUiCleanup = () => {
		unmountOnboardingGuide()
		unmountMobileControls()
	}
	scene.events.on('wake', onWakeAmbient)
	scene.events.on('sleep', onSleepUiCleanup)
	scene.events.once('shutdown', () => {
		scene.events.off('wake', onWakeAmbient)
		scene.events.off('sleep', onSleepUiCleanup)
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', onHintSettingsChanged)
		scene.worldPostFX?.detach?.()
		scene.worldAtmosphere?.destroy?.()
		scene.worldCamJuice?.destroy?.()
		if (scene.__stepDustPool) {
			scene.__stepDustPool.forEach((d) => d.spr?.destroy?.())
			scene.__stepDustPool = null
		}
		audio.stopAmbient?.()
		unmountOnboardingGuide()
		unmountMobileControls()
		if (window.__kktvRefreshHeroTitle === refreshHeroTitle) delete window.__kktvRefreshHeroTitle
		scene.noticeTimer?.remove?.()
		scene.__ambientParticles.forEach((p) => p.spr?.destroy?.())
		scene.__ambientParticles = []
		scene.__pixelfxLoops = []
		scene.cullables = []
		scene.__livingNpcRoster = []
		scene.__patrolReactors = []
		scene.__patrolBosses = []
		scene.__greetNpcs = []
		scene.__ambientBubble?.bg?.destroy?.()
		scene.__ambientBubble?.txt?.destroy?.()
		scene.__ambientBubble = null
		scene.__wisp?.core?.destroy?.()
		scene.__wisp?.tail1?.destroy?.()
		scene.__wisp?.tail2?.destroy?.()
		scene.__wisp = null
		exitFrame?.destroy?.()
	})
}

export function registerCullable(scene, entry) {
	if (!scene.cullables) scene.cullables = []
	entry.lastVis = null
	scene.cullables.push(entry)
	return entry
}

// Thú nuôi làng (Shiba, Cáo, Mèo, Hạc) — có bóng đổ, đi lại/bay mượt, camera culling
export function spawnVillagePet(scene, { petKey, x, y, dx = 70, scale = 0.96, duration = 3800, fly = false } = {}) {
	const cfg = SAMPLE_ASSETS.pets?.[petKey]
	if (!cfg || !scene.textures.exists(cfg.key)) return null
	scene.textures.get(cfg.key).setFilter(Phaser.Textures.FilterMode.NEAREST)
	const ak = `${cfg.key}_village_loop`
	if (!scene.anims.exists(ak)) {
		scene.anims.create({
			key: ak,
			frames: scene.anims.generateFrameNumbers(cfg.key, { start: 0, end: 3 }),
			frameRate: fly ? 6 : 7,
			repeat: -1,
		})
	}
	const sh = addContactShadow(scene, x + 3, y + 2, fly ? 22 : 24, fly ? 7 : 8, Math.max(4, y - 2))
	sh.setAlpha(fly ? 0.30 : 0.62)
	const spr = scene.add.sprite(x, y, cfg.key, 0).setOrigin(0.5, 1).setScale(scale).setDepth(fly ? 720 : y).play(ak)
	const tweens = []
	if (Math.abs(dx) > 0) {
		tweens.push(scene.tweens.add({
			targets: [spr, sh],
			x: `+=${dx}`,
			duration,
			delay: (x * 7 + y * 5) % 900,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
			onYoyo: () => spr.setFlipX(dx > 0),
			onRepeat: () => spr.setFlipX(dx < 0),
		}))
	}
	if (fly) {
		tweens.push(scene.tweens.add({ targets: spr, y: y - 16, duration: 1650, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
	}
	registerCullable(scene, { getX: () => spr.x, getY: () => spr.y, padX: 120, padY: 120, objs: [spr, sh], tweens, sprites: [spr] })
	return spr
}

// Khói bếp / ống khói / lò rèn nhẹ nhàng, chỉ sinh hạt khi đang trong khung camera
export function spawnAmbientSmoke(scene, x, y, { color = 0xe2e8f0, radius = 8, height = 56 } = {}) {
	const timer = scene.time.addEvent({
		delay: 920 + ((x * 3) % 340),
		loop: true,
		callback: () => {
			if (!scene.sys?.isActive?.()) return
			const cx = (scene.cameras?.main?.scrollX ?? 0) + 640
			const cy = (scene.cameras?.main?.scrollY ?? 0) + 360
			if (Math.abs(cx - x) > 760 || Math.abs(cy - y) > 480) return
			const puff = scene.add.circle(x + (Math.random() - 0.5) * 6, y, radius * (0.7 + Math.random() * 0.4), color, 0.36).setDepth(Math.max(18, y + 36))
			scene.tweens.add({
				targets: puff,
				x: puff.x + 12 + Math.random() * 12,
				y: y - height - Math.random() * 14,
				scale: 2.1,
				alpha: 0,
				duration: 2100,
				ease: 'Sine.out',
				onComplete: () => puff.destroy(),
			})
		},
	})
	registerCullable(scene, { x, y, padX: 120, padY: 120, timers: [timer] })
	return timer
}

// Cờ / phướn bay trong gió (gọn nhẹ, camera culling)
export function spawnAmbientBanner(scene, x, y, { color = 0xdc2626, accent = 0xfbbf24, h = 44 } = {}) {
	const pole = scene.add.rectangle(x, y, 4, h, 0x5c3a21).setOrigin(0.5, 1).setStrokeStyle(1, 0x29180d, 0.9).setDepth(Math.max(12, y + 3))
	const flag = scene.add.rectangle(x + 2, y - h + 4, 22, 14, color).setOrigin(0, 0).setStrokeStyle(1.4, accent, 0.95).setDepth(Math.max(13, y + 4))
	const tw = scene.tweens.add({
		targets: flag,
		scaleX: 0.78,
		angle: 6,
		duration: 720 + ((x * 5) % 280),
		yoyo: true,
		repeat: -1,
		ease: 'Sine.inOut',
	})
	registerCullable(scene, { x, y, padX: 120, padY: 120, objs: [pole, flag], tweens: [tw] })
	return { pole, flag }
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

// NPC sống động với chuẩn tỉ lệ 3/4 thống nhất, hành động riêng không cấp phát bộ nhớ & camera culling (M7+)
export function spawnActionNpc(scene, npc) {
	const texKey = npc.v3Key ? `v3_npc_${npc.v3Key}` : npc.wildKey ? `v3_wild_${npc.wildKey}` : npc.key
	const animCfg = npc.key ? SAMPLE_ASSETS.animatedNpcSheets?.[npc.key] : null
	const v3AnimCfg = npc.v3Key ? SAMPLE_ASSETS.v3NpcAnim?.[npc.v3Key] : null
	const sheetCfg = npc.sheetKey ? SAMPLE_ASSETS.spritesheets?.[npc.sheetKey] : null
	let spr
	let sc = npc.scale
	let isRealV3Anim = false

	if (sheetCfg && scene.textures.exists(sheetCfg.key)) {
		scene.textures.get(sheetCfg.key).setFilter(Phaser.Textures.FilterMode.NEAREST)
		for (const ac of Object.values(sheetCfg.anims || {})) {
			if (ac?.key && !scene.anims.exists(ac.key)) {
				scene.anims.create({
					key: ac.key,
					frames: scene.anims.generateFrameNumbers(sheetCfg.key, { start: ac.start, end: ac.end }),
					frameRate: ac.frameRate || 8,
					repeat: ac.repeat ?? -1,
				})
			}
		}
		sc = sc ?? Number((UNIFIED_NPC_HEIGHT / Math.max(32, sheetCfg.frameHeight || 64)).toFixed(3))
		const frame = sheetCfg.standFrames?.S ?? 0
		spr = scene.add.sprite(npc.x, npc.y, sheetCfg.key, frame).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y)
		const idleAnim = sheetCfg.anims?.idle?.key
		if (idleAnim && scene.anims.exists(idleAnim)) spr.play(idleAnim)
	} else if (v3AnimCfg && scene.textures.exists(v3AnimCfg.key)) {
		scene.textures.get(v3AnimCfg.key).setFilter(Phaser.Textures.FilterMode.NEAREST)
		const ak = `${v3AnimCfg.key}_scenic`
		if (!scene.anims.exists(ak)) {
			scene.anims.create({
				key: ak,
				frames: scene.anims.generateFrameNumbers(v3AnimCfg.key, { start: 0, end: Math.max(0, (v3AnimCfg.frames || 4) - 1) }),
				frameRate: v3AnimCfg.frameRate || 6,
				repeat: -1,
			})
		}
		sc = sc ?? Number((UNIFIED_NPC_HEIGHT / Math.max(32, v3AnimCfg.frameHeight || 96)).toFixed(3))
		spr = scene.add.sprite(npc.x, npc.y, v3AnimCfg.key, 0).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y).play(ak)
		isRealV3Anim = true
	} else if (animCfg && scene.textures.exists(animCfg.key)) {
		scene.textures.get(animCfg.key).setFilter(Phaser.Textures.FilterMode.NEAREST)
		const ak = `${animCfg.key}_scenic`
		if (!scene.anims.exists(ak)) {
			scene.anims.create({ key: ak, frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }), frameRate: animCfg.frameRate || 4, repeat: -1 })
		}
		sc = sc ?? Number((UNIFIED_NPC_HEIGHT / Math.max(32, animCfg.frameHeight || 64)).toFixed(3))
		spr = scene.add.sprite(npc.x, npc.y, animCfg.key, 0).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y).play(ak)
	} else if (texKey && scene.textures.exists(texKey)) {
		const tex = scene.textures.get(texKey)
		const imgH = tex.getSourceImage?.()?.height || 64
		if (imgH <= 68) tex.setFilter(Phaser.Textures.FilterMode.NEAREST)
		sc = sc ?? Number((UNIFIED_NPC_HEIGHT / Math.max(32, imgH)).toFixed(3))
		spr = scene.add.image(npc.x, npc.y, texKey).setOrigin(0.5, 1).setScale(sc).setDepth(npc.y)
	}
	if (!spr) return null
	if (npc.flip) spr.setFlipX(true)
	// Bóng tiếp xúc lệch nhẹ xuống-phải theo chuẩn hướng sáng trên-trái toàn game
	const sh = addContactShadow(scene, npc.x + 3, npc.y + 2, 26, 9, Math.max(4, npc.y - 2))
	sh.setAlpha(0.65)

	const act = npc.action || 'breathe'
	const phase = (npc.x * 13 + npc.y * 7) % 1200
	const naturalLeft = npc.key === 'sm_disc_sword1' || npc.v3Key === 'chess_elder'
	const dir = npc.strikeDir ?? (naturalLeft ? (npc.flip ? 1 : -1) : (npc.flip ? -1 : 1))
	const v3CycleMs = isRealV3Anim ? Math.round(((v3AnimCfg.frames || 4) / (v3AnimCfg.frameRate || 6)) * 1000) : 0
	const tweens = []
	const timers = []
	const cullObjs = [spr, sh]

	// Đăng ký tương tác TRƯỚC khi tạo tween di chuyển để ring/label & hit-position đồng bộ cùng NPC tuần tra!
	let inter = null
	if (npc.dialog || npc.onTrigger) {
		const npcTrackId = npc.id || npc.name || `npc_${npc.x}_${npc.y}`
		if (!scene.__actionNpcIds) scene.__actionNpcIds = []
		if (!scene.__actionNpcIds.includes(npcTrackId)) scene.__actionNpcIds.push(npcTrackId)
		const baseTrigger = npc.onTrigger || (() => {
			const portraitPath = (npc.v3Key && (SAMPLE_ASSETS.v3Npc?.[npc.v3Key] || SAMPLE_ASSETS.v3NpcAnim?.[npc.v3Key]?.path)) || (npc.key && SAMPLE_ASSETS.npcStand?.[npc.key]) || sheetCfg?.path
			const isV3AnimFallback = Boolean(npc.v3Key && !SAMPLE_ASSETS.v3Npc?.[npc.v3Key] && SAMPLE_ASSETS.v3NpcAnim?.[npc.v3Key]?.path)
			const portraitSpec = portraitPath ? {
				src: portraitPath,
				isSheet: Boolean(sheetCfg || isV3AnimFallback),
				cols: isV3AnimFallback ? (SAMPLE_ASSETS.v3NpcAnim[npc.v3Key].frames || 4) : (sheetCfg?.key === 'su_phu_sheet' ? 4 : 8),
				rows: isV3AnimFallback || sheetCfg?.key === 'su_phu_sheet' ? 1 : 4,
				fx: 0,
				fy: 0,
			} : undefined
			const rp = getRoleplayForNpc(npc.id, npc.v3Key)
			const dlgLines = [{
				speaker: npc.name || 'Nhân vật',
				text: npc.dialog,
				portrait: portraitSpec,
			}]
			if (rp) {
				dlgLines.push({
					speaker: npc.name || 'Nhân vật',
					text: `“${rp.npcEn}”\n(${rp.npcVi})\n— ${rp.situation}`,
					portrait: portraitSpec,
					choices: rp.choices.map((ch) => ({
						label: ch.en,
						sub: ch.vi,
						onSelect: (appendLines) => {
							speak(ch.en)
							let bonusNote = ''
							if (ch.ok) {
								audio.correct?.(2)
								leitner.record(rp.enWord, true)
								const isNew = worldLivingState.markSignpostRead(`rp_${npcTrackId}`)
								if (isNew && ch.reward) {
									progress.reward(ch.reward.xp || 0, ch.reward.coins || 0)
									bonusNote = `\n(+${ch.reward.coins || 0} 💎 · +${ch.reward.xp || 0} KN · Đã lưu từ “${rp.enWord.en}”)`
									scene.refreshHud?.()
								}
							} else {
								audio.wrong?.()
							}
							appendLines([{
								speaker: npc.name || 'Nhân vật',
								text: `${ch.ok ? '✓ ' : '✗ '}${ch.reply}${bonusNote}`,
								portrait: portraitSpec,
							}])
						},
					})),
				})
			}
			openNpcDialogue({ lines: dlgLines })
		})
		const trigger = () => {
			storyProgress.markNpcMet?.(npcTrackId)
			baseTrigger()
		}
		inter = scene.addInteractable({
			id: npc.id || `npc_${npc.x}_${npc.y}`,
			x: npc.x,
			y: npc.y,
			radius: npc.radius ?? 88,
			label: npc.hideLabel ? '' : npc.name,
			labelOffset: npc.labelOffset ?? 84,
			labelColor: '#fde68a',
			prompt: npc.prompt ?? `[E] hoặc Click: ${npc.name || 'Nói chuyện'}`,
			ringColor: npc.ringColor ?? 0xfbbf24,
			ring: npc.ring ?? !npc.hideLabel,
			sprite: spr,
			onTrigger: trigger,
		})
		if (inter.ringObj) cullObjs.push(inter.ringObj)
		if (inter.labelObj) cullObjs.push(inter.labelObj)
	}
	// Đăng ký bong bóng chào hỏi tự động (Proximity Greeting Bubble, 0 GC)
	const greetText = npc.greet || (npc.dialog && npc.name ? `${npc.name}: "${String(npc.dialog).slice(0, 38)}${String(npc.dialog).length > 38 ? '…' : ''}"` : '')
	if (greetText && scene.__greetNpcs) {
		scene.__greetNpcs.push({
			id: npc.id || `npc_${npc.x}_${npc.y}`,
			getX: () => spr.x,
			getY: () => spr.y,
			text: greetText.length > 48 ? greetText.slice(0, 47) + '…' : greetText,
			nextAllowed: 0,
		})
	}

	if (act === 'martial') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				x: npc.x + 10 * dir,
				angle: 9 * dir,
				scaleX: sc * 1.05,
				scaleY: sc * 0.96,
				duration: 240,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 1250,
				ease: 'Cubic.out',
			}))
			tweens.push(scene.tweens.add({
				targets: sh,
				x: npc.x + 3 + 8 * dir,
				duration: 240,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 1250,
				ease: 'Cubic.out',
			}))
		}
		const slash = scene.add
			.arc(npc.x + (isRealV3Anim ? 26 : 22) * dir, npc.y - 34, 22, dir > 0 ? -70 : 110, dir > 0 ? 60 : 240, false, 0xe0f2fe, 0)
			.setStrokeStyle(3.2, 0xbae6fd, 0.95)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 12)
			.setAlpha(0)
			.setScale(0.75)
		cullObjs.push(slash)
		tweens.push(scene.tweens.add({
			targets: slash,
			alpha: { from: 0.95, to: 0 },
			scale: { from: 0.85, to: 1.25 },
			x: npc.x + (isRealV3Anim ? 34 : 30) * dir,
			duration: isRealV3Anim ? 210 : 260,
			delay: isRealV3Anim ? Math.round(v3CycleMs * 0.5) : phase + 110,
			repeat: -1,
			repeatDelay: isRealV3Anim ? Math.max(100, v3CycleMs - 210) : 1470,
			ease: 'Cubic.out',
		}))
	} else if (act === 'forge') {
		if (isRealV3Anim) {
			const anvilGlow = scene.add
				.ellipse(npc.x + 20 * dir, npc.y - 6, 26, 12, 0xf97316, 0.32)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(npc.y + 10)
				.setAlpha(0)
			cullObjs.push(anvilGlow)
			tweens.push(scene.tweens.add({
				targets: anvilGlow,
				alpha: { from: 0.72, to: 0 },
				scale: { from: 1.18, to: 0.85 },
				duration: 240,
				delay: Math.round(v3CycleMs * (4 / 6)),
				repeat: -1,
				repeatDelay: Math.max(100, v3CycleMs - 240),
				ease: 'Cubic.out',
			}))
		} else {
			tweens.push(scene.tweens.add({
				targets: spr,
				angle: 14 * dir,
				scaleY: sc * 0.91,
				scaleX: sc * 1.05,
				duration: 200,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 980,
				ease: 'Expo.in',
			}))
			const anvilGlow = scene.add
				.ellipse(npc.x + 17 * dir, npc.y - 24, 28, 14, 0xf97316, 0.22)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(npc.y + 10)
				.setAlpha(0.1)
			cullObjs.push(anvilGlow)
			tweens.push(scene.tweens.add({
				targets: anvilGlow,
				alpha: { from: 0.65, to: 0.08 },
				scale: { from: 1.2, to: 0.82 },
				duration: 380,
				delay: phase + 170,
				repeat: -1,
				repeatDelay: 1000,
				ease: 'Cubic.out',
			}))
			const sparkOffsets = [[18, -28], [-12, -32], [6, -38]]
			for (let i = 0; i < 3; i++) {
				const [ox, oy] = sparkOffsets[i]
				const sx0 = npc.x + 16 * dir
				const sy0 = npc.y - 26
				const spk = scene.add
					.circle(sx0, sy0, 2.4 - i * 0.25, i % 2 === 0 ? 0xfef08a : 0xfb923c, 0.95)
					.setBlendMode(Phaser.BlendModes.ADD)
					.setDepth(npc.y + 12)
					.setAlpha(0)
				cullObjs.push(spk)
				tweens.push(scene.tweens.add({
					targets: spk,
					x: { from: sx0, to: sx0 + ox * dir },
					y: { from: sy0, to: sy0 + oy },
					alpha: { from: 1, to: 0 },
					duration: 380 + i * 45,
					delay: phase + 170,
					repeat: -1,
					repeatDelay: 1000 - i * 45,
					ease: 'Cubic.out',
				}))
			}
		}
	} else if (act === 'mine') {
		if (isRealV3Anim) {
			const strikeGlow = scene.add
				.ellipse(npc.x + 22 * dir, npc.y - 6, 22, 11, 0x67e8f9, 0.4)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(npc.y + 11)
				.setAlpha(0)
			cullObjs.push(strikeGlow)
			tweens.push(scene.tweens.add({
				targets: strikeGlow,
				alpha: { from: 0.85, to: 0 },
				scale: { from: 0.9, to: 1.3 },
				duration: 240,
				delay: Math.round(v3CycleMs * (4 / 6)),
				repeat: -1,
				repeatDelay: Math.max(100, v3CycleMs - 240),
				ease: 'Cubic.out',
			}))
		} else {
			tweens.push(scene.tweens.add({
				targets: spr,
				angle: 13 * dir,
				x: npc.x + 5 * dir,
				scaleY: sc * 0.93,
				duration: 250,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 1050,
				ease: 'Expo.in',
			}))
			const glintOffsets = [[18, -24], [24, -10], [8, -32]]
			for (let i = 0; i < 3; i++) {
				const [ox, oy] = glintOffsets[i]
				const gx0 = npc.x + 18 * dir
				const gy0 = npc.y - 22
				const gl = scene.add
					.circle(gx0, gy0, 2.6 - i * 0.3, i === 1 ? 0xbae6fd : 0x67e8f9, 0.95)
					.setBlendMode(Phaser.BlendModes.ADD)
					.setDepth(npc.y + 12)
					.setAlpha(0)
				cullObjs.push(gl)
				tweens.push(scene.tweens.add({
					targets: gl,
					x: { from: gx0, to: gx0 + ox * dir },
					y: { from: gy0, to: gy0 + oy },
					alpha: { from: 0.95, to: 0 },
					duration: 420 + i * 40,
					delay: phase + 210,
					repeat: -1,
					repeatDelay: 1130 - i * 40,
					ease: 'Cubic.out',
				}))
			}
		}
	} else if (act === 'harvest') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				angle: 13 * dir,
				scaleY: sc * 0.92,
				x: npc.x + 4 * dir,
				duration: 360,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 820,
				ease: 'Sine.inOut',
			}))
		}
		if (npc.v3Key === 'peach_fairy') {
			for (let i = 0; i < 2; i++) {
				const px0 = npc.x + (12 + i * 4) * dir
				const py0 = npc.y - 34 - i * 6
				const petal = scene.add
					.ellipse(px0, py0, 5.2, 3.0, i === 0 ? 0xf9a8d4 : 0xfbcfe8, 0.88)
					.setDepth(npc.y + 11)
					.setAlpha(0)
				cullObjs.push(petal)
				tweens.push(scene.tweens.add({
					targets: petal,
					x: { from: px0, to: px0 + (i === 0 ? 12 : -8) * dir },
					y: { from: py0, to: py0 - 18 },
					angle: { from: 0, to: 80 * (i === 0 ? 1 : -1) },
					alpha: { from: 0.9, to: 0 },
					duration: 1150,
					delay: phase + i * 480,
					repeat: -1,
					ease: 'Sine.out',
				}))
			}
		} else {
			const isHerbal = npc.v3Key === 'herbalist' || npc.v3Key === 'demon_alchemist'
			const isMusic = npc.v3Key === 'celestial_musician'
			const isWood = npc.v3Key === 'woodcutter'
			const isHay = npc.v3Key === 'yak_herder'
			for (let i = 0; i < 2; i++) {
				const lx0 = npc.x + (isRealV3Anim ? 18 : 12 + i * 6) * dir
				const ly0 = npc.y - (isMusic ? 36 + i * 6 : isHerbal ? 26 + i * 4 : isRealV3Anim ? 16 : 12 + i * 6)
				const col = isHerbal ? (i === 0 ? 0x4ade80 : 0x86efac) : isMusic ? (i === 0 ? 0xfef08a : 0xfbbf24) : isWood ? (i === 0 ? 0xfde68a : 0xd97706) : isHay ? 0xfacc15 : (i === 0 ? 0xfde047 : 0x86efac)
				const leaf = scene.add
					.ellipse(lx0, ly0, isHerbal || isMusic ? 4.2 : 5.5, isHerbal || isMusic ? 4.2 : 2.8, col, 0.88)
					.setDepth(npc.y + 11)
					.setAlpha(0)
				if (isHerbal || isMusic) leaf.setBlendMode(Phaser.BlendModes.ADD)
				cullObjs.push(leaf)
				tweens.push(scene.tweens.add({
					targets: leaf,
					x: { from: lx0, to: lx0 + (10 + i * 6) * dir },
					y: { from: ly0, to: ly0 - 20 },
					angle: { from: 0, to: (isHerbal || isMusic ? 0 : 90 * dir) },
					alpha: { from: 0.9, to: 0 },
					duration: isRealV3Anim ? (isWood ? 300 : 520) : 720,
					delay: isRealV3Anim ? Math.round(v3CycleMs * (isWood ? 4 / 6 : 0.5)) + i * 80 : phase + 220 + i * 160,
					repeat: -1,
					repeatDelay: isRealV3Anim ? Math.max(100, v3CycleMs - (isWood ? 300 : 520)) : 820,
					ease: 'Sine.out',
				}))
			}
		}
	} else if (act === 'fish') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				angle: 5 * dir,
				duration: 1400,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const bx = npc.x + (npc.waterDx ?? 32 * dir)
		const by = npc.y + (npc.waterDy ?? 10)
		const ripple = scene.add
			.ellipse(bx, by, 14, 5, 0xe0f2fe, 0)
			.setStrokeStyle(1.4, 0xbae6fd, 0.78)
			.setDepth(Math.max(5, by - 1))
		const bobber = scene.add
			.circle(bx, by - 1, 2.8, 0xef4444, 0.95)
			.setStrokeStyle(1, 0xffffff, 0.9)
			.setDepth(Math.max(6, by))
		cullObjs.push(ripple, bobber)
		tweens.push(scene.tweens.add({
			targets: ripple,
			scaleX: { from: 0.65, to: 2.2 },
			scaleY: { from: 0.65, to: 2.0 },
			alpha: { from: 0.85, to: 0 },
			duration: 1550,
			delay: phase % 900,
			repeat: -1,
			ease: 'Sine.out',
		}))
		tweens.push(scene.tweens.add({
			targets: bobber,
			y: by + 2.5,
			duration: 850,
			delay: phase % 700,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'sweep') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				x: npc.x + 8 * dir,
				angle: 8 * dir,
				duration: 620,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		for (let i = 0; i < 2; i++) {
			const dx0 = npc.x + (isRealV3Anim ? 16 + i * 5 : 10 + i * 7) * dir
			const dy0 = npc.y - 2 - i * 2
			const puff = scene.add
				.circle(dx0, dy0, 3.6 + i * 0.8, 0xe5e7eb, 0.48)
				.setDepth(Math.max(6, npc.y - 1))
				.setAlpha(0)
			cullObjs.push(puff)
			tweens.push(scene.tweens.add({
				targets: puff,
				x: { from: dx0, to: dx0 + 14 * dir },
				y: { from: dy0, to: dy0 - 9 },
				scale: { from: 0.7, to: 1.45 },
				alpha: { from: 0.46, to: 0 },
				duration: isRealV3Anim ? 360 : 620,
				delay: isRealV3Anim ? Math.round(v3CycleMs * 0.5) + i * 80 : phase + i * 280,
				repeat: -1,
				repeatDelay: isRealV3Anim ? Math.max(100, v3CycleMs - 360) : 620,
				ease: 'Sine.out',
			}))
		}
	} else if (act === 'vendor') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 1.04,
				angle: 3.5 * dir,
				duration: 1200,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		for (let i = 0; i < 2; i++) {
			const sx0 = npc.x + (isRealV3Anim ? 16 + i * 5 : 11 + i * 6) * dir
			const sy0 = npc.y - (isRealV3Anim ? 36 + i * 4 : 34 + i * 5)
			const steam = scene.add
				.ellipse(sx0, sy0, 5 + i, 3.2, 0xfef3c7, 0.52)
				.setDepth(npc.y + 11)
				.setAlpha(0)
			cullObjs.push(steam)
			tweens.push(scene.tweens.add({
				targets: steam,
				y: { from: sy0, to: sy0 - 18 },
				x: { from: sx0, to: sx0 + (i === 0 ? 4 : -4) },
				scaleX: { from: 0.85, to: 1.45 },
				alpha: { from: 0.55, to: 0 },
				duration: 1350,
				delay: phase + i * 650,
				repeat: -1,
				ease: 'Sine.out',
			}))
		}
	} else if (act === 'read') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 0.985,
				angle: 2.5 * dir,
				duration: 1700,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const glyph = scene.add
			.circle(npc.x + (isRealV3Anim ? 16 : 12) * dir, npc.y - (isRealV3Anim ? 40 : 38), 2.8, 0xfde68a, 0.85)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 12)
		cullObjs.push(glyph)
		tweens.push(scene.tweens.add({
			targets: glyph,
			y: npc.y - 46,
			alpha: { from: 0.25, to: 0.92 },
			scale: { from: 0.8, to: 1.25 },
			duration: 1450,
			delay: phase % 800,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'chess') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				angle: 4.5 * dir,
				scaleY: sc * 0.97,
				duration: 900,
				delay: phase,
				yoyo: true,
				repeat: -1,
				repeatDelay: 1200,
				ease: 'Sine.inOut',
			}))
		}
		const focusDot = scene.add
			.circle(npc.x + (isRealV3Anim ? 16 : 14) * dir, npc.y - (isRealV3Anim ? 18 : 26), 2.6, 0xfef08a, 0.85)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 12)
		cullObjs.push(focusDot)
		tweens.push(scene.tweens.add({
			targets: focusDot,
			y: npc.y - (isRealV3Anim ? 24 : 32),
			alpha: { from: 0.2, to: 0.9 },
			duration: 1050,
			delay: phase % 700,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'campfire') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 0.955,
				scaleX: sc * 1.025,
				duration: 1350,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const fireBounce = scene.add
			.ellipse(npc.x + 10 * dir, npc.y - 16, 30, 18, 0xfb923c, 0.2)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 8)
		cullObjs.push(fireBounce)
		tweens.push(scene.tweens.add({
			targets: fireBounce,
			alpha: { from: 0.12, to: 0.28 },
			scale: { from: 0.92, to: 1.1 },
			duration: 980,
			delay: phase % 600,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'meditate') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 1.03,
				duration: 1650,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const aura = scene.add
			.ellipse(npc.x, npc.y + 1, 44, 15, 0x38bdf8, 0.12)
			.setStrokeStyle(1.6, 0x7dd3fc, 0.72)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(Math.max(5, npc.y - 1))
		const qi = scene.add
			.circle(npc.x, npc.y - 18, 2.8, 0xbae6fd, 0.85)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 12)
		cullObjs.push(aura, qi)
		tweens.push(scene.tweens.add({
			targets: aura,
			scaleX: { from: 0.9, to: 1.2 },
			scaleY: { from: 0.9, to: 1.16 },
			alpha: { from: 0.4, to: 0.9 },
			duration: 1650,
			delay: phase,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
		tweens.push(scene.tweens.add({
			targets: qi,
			y: { from: npc.y - 16, to: npc.y - 54 },
			alpha: { from: 0.85, to: 0 },
			duration: 1850,
			delay: phase,
			repeat: -1,
			ease: 'Sine.out',
		}))
	} else if (act === 'mage') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				y: npc.y - 8,
				duration: 1550,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
			tweens.push(scene.tweens.add({
				targets: sh,
				scaleX: 0.84,
				alpha: 0.45,
				duration: 1550,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const isCultist = npc.v3Key === 'cultist'
		const isImmortal = npc.v3Key === 'celestial_immortal'
		const isWarden = npc.v3Key === 'demon_warden'
		const fillCol = isCultist ? 0xa855f7 : isImmortal ? 0xfbbf24 : isWarden ? 0x06b6d4 : 0x818cf8
		const strokeCol = isCultist ? 0xf43f5e : isImmortal ? 0xfef08a : isWarden ? 0x67e8f9 : 0x67e8f9
		const halo = scene.add
			.ellipse(npc.x, npc.y + 1, isImmortal ? 46 : 40, isImmortal ? 16 : 14, fillCol, 0.14)
			.setStrokeStyle(1.6, strokeCol, 0.78)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(Math.max(5, npc.y - 1))
		cullObjs.push(halo)
		tweens.push(scene.tweens.add({
			targets: halo,
			scaleX: { from: 0.88, to: 1.22 },
			scaleY: { from: 0.88, to: 1.16 },
			alpha: { from: 0.45, to: 0.92 },
			duration: 1550,
			delay: phase,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'guard') {
		if (!isRealV3Anim) {
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 1.022,
				duration: 1850,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
		}
		const glintColor = npc.v3Key === 'demon_guard' ? 0xfb923c : 0xfef08a
		const glint = scene.add
			.circle(npc.x + 12 * dir, npc.y - 54, 2.7, glintColor, 0.92)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(npc.y + 12)
			.setAlpha(0)
		cullObjs.push(glint)
		tweens.push(scene.tweens.add({
			targets: glint,
			alpha: { from: 0, to: 0.95 },
			scale: { from: 0.5, to: 1.35 },
			duration: 340,
			delay: phase + 900,
			yoyo: true,
			repeat: -1,
			repeatDelay: 2200,
			ease: 'Sine.inOut',
		}))
	} else if (act === 'patrol' || act === 'water_carry') {
		const walkDx = npc.dx ?? 88
		const walkE = sheetCfg?.anims?.walk_E?.key
		const walkW = sheetCfg?.anims?.walk_W?.key
		const hasWalkAnims = Boolean(walkDx && walkE && walkW && scene.anims.exists(walkE) && scene.anims.exists(walkW))
		if (hasWalkAnims) {
			spr.play(walkDx >= 0 ? walkE : walkW)
			const moveTargets = [spr, sh]
			if (inter?.ringObj) moveTargets.push(inter.ringObj)
			if (inter?.labelObj) moveTargets.push(inter.labelObj)
			tweens.push(scene.tweens.add({
				targets: moveTargets,
				x: `+=${walkDx}`,
				duration: Math.max(2200, Math.round((Math.abs(walkDx) / 34) * 1000)),
				hold: 550,
				delay: phase * 0.4,
				yoyo: true,
				repeat: -1,
				ease: 'Linear',
				onUpdate: () => {
					if (inter) inter.x = spr.x
				},
				onYoyo: () => spr.play(walkDx >= 0 ? walkW : walkE),
				onRepeat: () => spr.play(walkDx >= 0 ? walkE : walkW),
			}))
		} else if (act === 'water_carry') {
			// Không trượt đất hoặc nhún nhảy với sprite tĩnh — dùng nhịp thở & 2 giọt nước lấp lánh (0 GC)
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 1.024,
				scaleX: sc * 1.014,
				duration: 1450,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
			for (let i = 0; i < 2; i++) {
				const dx0 = npc.x + (i === 0 ? -9 : 9)
				const dy0 = npc.y - 30 - i * 4
				const drop = scene.add
					.circle(dx0, dy0, 2.2, i === 0 ? 0xbae6fd : 0x7dd3fc, 0.72)
					.setBlendMode(Phaser.BlendModes.ADD)
					.setDepth(npc.y + 11)
					.setAlpha(0)
				cullObjs.push(drop)
				tweens.push(scene.tweens.add({
					targets: drop,
					y: { from: dy0, to: dy0 - 16 },
					alpha: { from: 0.72, to: 0 },
					duration: 1250 + i * 200,
					delay: phase + i * 520,
					repeat: -1,
					ease: 'Sine.out',
				}))
			}
		} else {
			// Tuần tra tại chỗ mượt: thở nhẹ + quay đầu nhìn quanh định kỳ (không trượt chân)
			tweens.push(scene.tweens.add({
				targets: spr,
				scaleY: sc * 1.028,
				duration: 1550,
				delay: phase,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			}))
			timers.push(scene.time.addEvent({
				delay: 3200 + (phase % 900),
				loop: true,
				callback: () => {
					if (spr?.active) spr.setFlipX(!spr.flipX)
				},
			}))
		}
	} else if (act === 'fly' && npc.dx) {
		sh?.setAlpha?.(0.32)
		const moveTargets = [spr, sh]
		if (inter?.ringObj) moveTargets.push(inter.ringObj)
		if (inter?.labelObj) moveTargets.push(inter.labelObj)
		tweens.push(scene.tweens.add({
			targets: moveTargets,
			x: `+=${npc.dx}`,
			duration: npc.duration || 4800,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
			onUpdate: () => {
				if (inter) inter.x = spr.x
			},
			onYoyo: () => spr.setFlipX?.(!npc.flip),
			onRepeat: () => spr.setFlipX?.(Boolean(npc.flip)),
		}))
		tweens.push(scene.tweens.add({ targets: spr, y: npc.y - 14, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
	} else if (!isRealV3Anim) {
		tweens.push(scene.tweens.add({ targets: spr, scaleY: sc * 1.03, duration: 1650, delay: phase, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
	}

	if (!scene.__livingNpcRoster) scene.__livingNpcRoster = []
	scene.__livingNpcRoster.push({ id: npc.id || `npc_${npc.x}_${npc.y}`, skin: texKey || sheetCfg?.key || animCfg?.key || 'unknown', action: act, x: npc.x, y: npc.y })
	registerCullable(scene, { getX: () => spr.x, getY: () => spr.y, padX: 160, padY: 160, objs: cullObjs, tweens, sprites: [spr], timers })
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

export function spawnScenicPatrol(scene, { zoneKey, monsterId, monsterObj = null, isBoss = false, x, y, dx = 0, scale = null, label = null, safePos = null, groupIds = [], groupObjs = [], animIdleKey = null, habit = null }) {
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
		let extra = []
		if (groupObjs?.length) {
			extra = groupObjs.filter(Boolean).map((m, i) => ({ ...m, id: `${m.id || 'mob'}_g${i + 1}` }))
		} else if (groupIds?.length) {
			extra = groupIds.map((id) => pool.find((m) => m.id === id)).filter(Boolean)
		} else if (bossFlag) {
			extra = pool.filter((m) => !m.isBoss).slice(0, 2).map((m, i) => ({ ...m, id: `${m.id}_g${i + 1}` }))
		} else {
			extra = [
				{ ...mon, id: `${mon.id || 'mob'}_g1` },
				{ ...mon, id: `${mon.id || 'mob'}_g2` },
			]
		}
		const group = [mon, ...extra].slice(0, 4)
		audio.stopAmbient?.()
		unmountMobileControls()
		scene.scene.sleep(scene.scene.key)
		const finishStart = () => {
			try {
				battle.game.startSoloMonster(mon, scene.scene.key, {
					group,
					returnPos: { x: scene.player.x, y: scene.player.y },
					safePos: safePos || { x: scene.player.x, y: scene.player.y },
					wildsKey: scene.wildsKey || null,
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
		scene.worldCamJuice?.reset?.()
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
		if (!scene.activePatrolEntries) scene.activePatrolEntries = []
		scene.activePatrolEntries.push({ active: true, spr, isBoss: bossFlag })
		if (bossFlag) {
			scene.__patrolBosses = scene.__patrolBosses || []
			scene.__patrolBosses.push(spr)
		}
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
			radius: bossFlag ? 120 : 104,
			alwaysBadge: bossFlag,
			prompt: `[E] hoặc Click: Khiêu chiến ${mon.name}`,
			ringColor: bossFlag ? 0xef4444 : 0xf97316,
			ringW: bossFlag ? 74 : 48,
			ringH: bossFlag ? 24 : 16,
			sprite: spr,
			onTrigger: launchBattle,
		})

		// Thói quen chờ sẵn riêng từng loài (KHÔNG trượt ngang bằng tween cho quái đi bộ!)
		const patrolTweens = []
		const phase = (x * 17 + y * 13) % 1400
		let perked = false
		if (behavior === 'boss') {
			patrolTweens.push(scene.tweens.add({ targets: spr, scaleY: sc * 1.035, duration: 1550, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
		} else if (behavior === 'float') {
			// Chỉ sinh vật bay/lơ lửng mới được di chuyển nhẹ; bóng dưới đất co giãn ngược nhịp bay
			patrolTweens.push(scene.tweens.add({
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
			}))
			if (Math.abs(dx) > 0) {
				patrolTweens.push(scene.tweens.add({
					targets: [spr, sh, tag, it.ringObj].filter(Boolean),
					x: `+=${dx}`,
					duration: 3200,
					yoyo: true,
					repeat: -1,
					ease: 'Sine.inOut',
					onUpdate: () => { it.x = spr.x },
					onYoyo: () => spr.setFlipX?.(true),
					onRepeat: () => spr.setFlipX?.(false),
				}))
			}
		} else if (behavior === 'ambush') {
			spr.setScale(sc * 1.04, sc * 0.84)
			patrolTweens.push(scene.tweens.add({ targets: spr, scaleY: sc * 0.90, duration: 1450, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
		} else if (behavior === 'beast') {
			patrolTweens.push(scene.tweens.add({ targets: spr, scaleY: sc * 0.95, scaleX: sc * 1.03, duration: 1700, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
		} else {
			// 'guard': đứng canh nghiêm trang, thỉnh thoảng quay mặt trái/phải
			if (!useAnimIdle) {
				patrolTweens.push(scene.tweens.add({ targets: spr, scaleY: sc * 1.028, duration: 1500, delay: phase * 0.5, yoyo: true, repeat: -1, ease: 'Sine.inOut' }))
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
			it.x = spr.x
			it.y = spr.y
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
		registerCullable(scene, {
			getX: () => spr.x,
			getY: () => spr.y,
			padX: 160,
			padY: 160,
			objs: [spr, sh, tag, it.ringObj].filter(Boolean),
			sprites: useAnimIdle ? [spr] : [],
			tweens: patrolTweens,
		})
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
		const vw = scene.cameras?.main?.worldView
		if (vw && (x < vw.x - 120 || x > vw.right + 120)) {
			scene.time.delayedCall(2600 + Math.random() * 2000, jumpOnce)
			return
		}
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
	// Camera Culling 2 chiều (X + Y, tiết lưu 90ms hoặc cuộn >= 28px — giữ 60 FPS ổn định, 0 GC)
	scene.__cullAccum = (scene.__cullAccum || 0) + (dt * 1000)
	const curCamX = Math.round(scene.cameras?.main?.scrollX ?? 0)
	const curCamY = Math.round(scene.cameras?.main?.scrollY ?? 0)
	if (
		scene.__cullAccum >= 90 ||
		Math.abs(curCamX - (scene.__lastCullCamX ?? -99999)) >= 28 ||
		Math.abs(curCamY - (scene.__lastCullCamY ?? -99999)) >= 28
	) {
		scene.__cullAccum = 0
		scene.__lastCullCamX = curCamX
		scene.__lastCullCamY = curCamY
		const camCx = curCamX + 640
		const camCy = curCamY + 360
		const halfW = 860
		const halfH = 560
		let cullTotal = 0
		let cullVis = 0
		for (const fx of scene.__pixelfxLoops || []) {
			cullTotal++
			const vis = Math.abs(fx.x - camCx) <= halfW && Math.abs((fx.y ?? camCy) - camCy) <= halfH
			if (vis) cullVis++
			if (fx.sp.visible !== vis) {
				fx.sp.setVisible(vis)
				if (vis) fx.sp.anims?.resume?.()
				else fx.sp.anims?.pause?.()
			}
		}
		for (const c of scene.cullables || []) {
			cullTotal++
			const wx = c.getX ? c.getX() : c.x
			const wy = c.getY ? c.getY() : c.y
			const px = c.padX ?? 0
			const py = c.padY ?? 0
			const vis = Math.abs(wx - camCx) <= halfW + px && (wy === undefined || Math.abs(wy - camCy) <= halfH + py)
			if (vis) cullVis++
			if (c.lastVis !== vis) {
				c.lastVis = vis
				if (c.objs) {
					for (const o of c.objs) {
						if (o && o.active !== false && typeof o.setVisible === 'function') o.setVisible(vis)
					}
				}
				if (c.tweens) {
					for (const tw of c.tweens) {
						if (!tw) continue
						if (vis) tw.resume?.()
						else tw.pause?.()
					}
				}
				if (c.sprites) {
					for (const sp of c.sprites) {
						if (!sp || !sp.anims) continue
						if (vis) sp.anims.resume?.()
						else sp.anims.pause?.()
					}
				}
				if (c.timers) {
					for (const tm of c.timers) {
						if (tm) tm.paused = !vis
					}
				}
			}
		}
		scene.__cullingStats = { total: cullTotal, visible: cullVis, culled: cullTotal - cullVis }
	}
	if (scene.isTransitioning || !scene.player) return

	let ix = 0, iy = 0
	if (!isAnyDomModalOpen()) {
		if (scene.cursors?.left?.isDown || scene.wasd?.A?.isDown) ix -= 1
		if (scene.cursors?.right?.isDown || scene.wasd?.D?.isDown) ix += 1
		if (scene.cursors?.up?.isDown || scene.wasd?.W?.isDown) iy -= 1
		if (scene.cursors?.down?.isDown || scene.wasd?.S?.isDown) iy += 1
		const ti = window.__kktvTouchInput
		if (ti && ti.active) {
			ix += ti.ix
			iy += ti.iy
		}
	}
	if (scene.shiftKey?.isDown) {
		window.__kktvOnboardAdvance?.('fly')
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
		scene.__idleSec = 0
		scene.moveWithCollision(scene.__moveVx * dt, scene.__moveVy * dt)
		if (Math.abs(scene.__moveVx) > 6) scene.player.setFlipX(scene.__moveVx < 0)
		scene.heroDirAngle = Math.atan2(scene.__moveVy, scene.__moveVx)
		const wk = scene.avatarCfg?.anims?.walk?.key
		const ik = scene.avatarCfg?.anims?.idle?.key
		if (scene.isMountedPet || scene.isFlyingSword) {
			// Khi cưỡi thú hoặc Ngự Kiếm: giữ tư thế đứng/ngồi yên, không vung chân bước
			if (ik && scene.player.anims?.currentAnim?.key !== ik && scene.anims.exists(ik)) scene.player.play(ik)
			if (scene.player.anims) scene.player.anims.timeScale = 0.65
		} else {
			if (wk && scene.player.anims?.currentAnim?.key !== wk && scene.anims.exists(wk)) scene.player.play(wk)
			if (scene.player.anims) scene.player.anims.timeScale = Phaser.Math.Clamp(curSpd / baseSpd, 0.75, 1.85)
		}
		// Tiếng bước chân + bụi bước chân theo địa hình 7 vùng khi đi bộ hoặc cưỡi thú chạy đất (tắt khi bay)
		const isAirborne = Boolean(scene.isFlyingSword || scene.__isFlyingMount)
		if (!isAirborne && curSpd > 22) {
			const stride = scene.isMountedPet ? 44 : 56
			scene.__footstepDist = (scene.__footstepDist || 0) + curSpd * dt
			if (scene.__footstepDist >= stride) {
				scene.__footstepDist = 0
				audio.footstep?.(resolveZoneFootstepSurface(scene.__scenicZoneKey))
				const pool = scene.__stepDustPool
				if (pool && pool.length) {
					const d = pool[scene.__stepDustIdx % pool.length]
					scene.__stepDustIdx = (scene.__stepDustIdx + 1) % pool.length
					const inv = 1 / Math.max(1, curSpd)
					d.active = true
					d.life = 0
					d.maxLife = scene.isMountedPet ? 0.36 : 0.32
					d.x = scene.player.x - scene.__moveVx * inv * 6
					d.y = scene.player.y - 2
					d.vx = -scene.__moveVx * 0.14
					d.vy = -14 - (scene.__stepDustIdx % 3) * 4
					d.spr.setPosition(d.x, d.y).setScale(scene.isMountedPet ? 0.95 : 0.72).setAlpha(0.58).setDepth(Math.max(4, scene.player.y - 1)).setVisible(true)
				}
			}
		}
	} else {
		scene.__idleSec = (scene.__idleSec || 0) + dt
		const ik = scene.avatarCfg?.anims?.idle?.key
		if (ik && scene.player.anims?.currentAnim?.key !== ik && scene.anims.exists(ik)) scene.player.play(ik)
		if (scene.player.anims) scene.player.anims.timeScale = 1
		scene.__footstepDist = 36
	}

	// Cập nhật pool bụi bước chân (0 GC)
	if (scene.__stepDustPool) {
		const pool = scene.__stepDustPool
		for (let i = 0; i < pool.length; i++) {
			const d = pool[i]
			if (!d.active) continue
			d.life += dt
			if (d.life >= d.maxLife) {
				d.active = false
				d.spr.setVisible(false)
				continue
			}
			const k = d.life / d.maxLife
			d.x += d.vx * dt
			d.y += d.vy * dt
			d.spr.setPosition(d.x, d.y).setScale(0.72 + k * 0.65).setAlpha((1 - k) * 0.56)
		}
	}

	// Làm mờ tán cây / mái nhà 2.5D mượt mà khi nhân vật đi ra phía sau khối (0 GC)
	if (scene.__canopyBlocks?.length) {
		const fadeRate = Math.min(1, dt * 8.5)
		for (const b of scene.__canopyBlocks) {
			if (!b.spr?.active) continue
			const targetA = isBehindBlockCanopy(scene.player.x, scene.player.y, b) ? b.minAlpha : 1.0
			if (Math.abs(b.spr.alpha - targetA) > 0.008) {
				b.spr.alpha += (targetA - b.spr.alpha) * fadeRate
			} else {
				b.spr.alpha = targetA
			}
		}
	}

	// Camera Look-Ahead mượt + focus zoom nhẹ khi nói chuyện NPC / đứng gần Boss
	if (scene.worldCamJuice && !scene.isTransitioning) {
		const modalOpen = isAnyDomModalOpen()
		let nearBoss = false
		if (!modalOpen && scene.__patrolBosses?.length) {
			const px = scene.player.x
			const py = scene.player.y
			nearBoss = scene.__patrolBosses.some((b) => {
				if (!b?.active) return false
				const dx = px - b.x
				const dy = py - b.y
				return dx * dx + dy * dy < 260 * 260
			})
		}
		scene.worldCamJuice.update(dt, {
			vx: scene.__moveVx || 0,
			vy: scene.__moveVy || 0,
			isFlying: Boolean(scene.isFlyingSword || scene.isMountedPet),
			focusActive: !modalOpen && nearBoss,
		})
	}

	if (scene.__patrolReactors?.length) {
		for (const rf of scene.__patrolReactors) rf()
	}

	if (!scene.isFlyingSword && !scene.isMountedPet) {
		scene.player.setOrigin(0.5, 1)
		scene.player.setDepth(scene.player.y)
	}
	scene.__realmAura?.setPosition?.(scene.player.x, scene.player.y + 3).setDepth(Math.max(3, scene.player.y - 3))
	if (scene.playerShadow) {
		const phase = scene.__worldPhase || 'morning'
		const shOffX = phase === 'sunset' || phase === 'afternoon' ? 6 : phase === 'night' ? 1 : 3
		const isAir = Boolean(scene.isFlyingSword || scene.__isFlyingMount)
		const walkPulse = !isAir && curSpd > 12 ? Math.sin((scene.__footstepDist || 0) * 0.11) * 0.05 : 0
		const shScaleX = (isAir ? 0.62 : 1.0) + walkPulse
		const shScaleY = isAir ? 0.56 : 1.0
		scene.playerShadow.setPosition(scene.player.x + shOffX, scene.player.y + 2).setScale(shScaleX, shScaleY).setAlpha(isAir ? 0.36 : (phase === 'night' ? 0.58 : 0.72)).setDepth(Math.max(4, scene.player.y - 2))
	}
	scene.playerLabel?.setPosition?.(scene.player.x, scene.player.y + 6).setDepth(Math.max(12, scene.player.y + 12))
	scene.__heroTitleText?.setPosition?.(scene.player.x, scene.player.y - 84).setDepth(Math.max(14, scene.player.y + 16))
	if (!scene.__onboardMoveDone) {
		const stepDist = Math.hypot(scene.player.x - scene.__lastPx, scene.player.y - scene.__lastPy)
		scene.__lastPx = scene.player.x
		scene.__lastPy = scene.player.y
		scene.__onboardMovedDist += stepDist
		if (scene.__onboardMovedDist >= 90) {
			scene.__onboardMoveDone = true
			window.__kktvOnboardAdvance?.('move')
		}
	}
	const qt = scene.__questTarget
	const qc = scene.__questCompass
	if (qc && qt && qt.mode === 'point' && !isAnyDomModalOpen()) {
		const dx = qt.x - scene.player.x
		const dy = qt.y - scene.player.y
		const dist = Math.hypot(dx, dy)
		if (dist > 120) {
			const ang = Math.atan2(dy, dx)
			qc.setPosition(scene.player.x + Math.cos(ang) * 48, scene.player.y - 28 + Math.sin(ang) * 34)
			qc.setRotation(ang)
			qc.setVisible(true)
			const nowC = scene.time?.now || performance.now()
			if (nowC - scene.__compassLastCheck >= 280) {
				scene.__compassLastCheck = nowC
				scene.zoneHud?.setCompassText?.(`🧭 ${qt.label} (${formatDirectionLabel(dx, dy)})`)
			}
		} else {
			qc.setVisible(false)
			const nowC = scene.time?.now || performance.now()
			if (nowC - scene.__compassLastCheck >= 280) {
				scene.__compassLastCheck = nowC
				scene.zoneHud?.setCompassText?.(`📍 Đã tới gần: ${qt.label}`)
			}
		}
	} else if (qc) {
		qc.setVisible(false)
	}

	// Linh điệp dẫn đường (Guiding Wisp — zero-GC, kích hoạt khi đứng yên > 2.5s và còn mục tiêu)
	const wisp = scene.__wisp
	if (wisp && wisp.core?.active) {
		const showWisp = (scene.__idleSec || 0) > 2.5 && qt && qt.mode === 'point' && !isAnyDomModalOpen()
		if (showWisp) {
			const wdx = qt.x - scene.player.x
			const wdy = qt.y - scene.player.y
			const wDist = Math.hypot(wdx, wdy)
			if (wDist > 120) {
				wisp.phase = (wisp.phase + dt * 3.4) % (Math.PI * 2)
				const ang = Math.atan2(wdy, wdx)
				const reach = 42 + ((wisp.phase / (Math.PI * 2)) * 54)
				const sway = Math.sin(wisp.phase * 2) * 10
				const perpX = -Math.sin(ang) * sway
				const perpY = Math.cos(ang) * sway
				const cx = scene.player.x + Math.cos(ang) * reach + perpX
				const cy = scene.player.y - 38 + Math.sin(ang) * reach + perpY
				const alphaW = Math.min(1, ((scene.__idleSec - 2.5) / 0.6)) * (0.72 + 0.25 * Math.sin(wisp.phase * 2))
				wisp.core.setPosition(cx, cy).setAlpha(alphaW).setVisible(true)
				wisp.tail1.setPosition(cx - Math.cos(ang) * 12, cy - Math.sin(ang) * 12).setAlpha(alphaW * 0.65).setVisible(true)
				wisp.tail2.setPosition(cx - Math.cos(ang) * 23, cy - Math.sin(ang) * 23).setAlpha(alphaW * 0.38).setVisible(true)
			} else {
				wisp.core.setVisible(false)
				wisp.tail1.setVisible(false)
				wisp.tail2.setVisible(false)
			}
		} else if (wisp.core.visible) {
			wisp.core.setVisible(false)
			wisp.tail1.setVisible(false)
			wisp.tail2.setVisible(false)
		}
	}

	// Bong bóng chào hỏi tự động (Proximity Greeting Bubble — 0 GC, cooldown 12s/NPC)
	const bub = scene.__ambientBubble
	if (bub && scene.__greetNpcs?.length) {
		const nowMs = scene.time?.now || performance.now()
		if (bub.activeId && nowMs >= bub.hideAt) {
			bub.activeId = null
			bub.anchor = null
			bub.bg.setVisible(false)
			bub.txt.setVisible(false)
		}
		if (bub.activeId && bub.anchor) {
			const bx = bub.anchor.getX()
			const by = bub.anchor.getY() - 80
			bub.bg.setPosition(bx, by)
			bub.txt.setPosition(bx, by - 5)
		} else if (!isAnyDomModalOpen()) {
			let near = null
			let nearD2 = 132 * 132
			const px = scene.player.x
			const py = scene.player.y
			for (let i = 0; i < scene.__greetNpcs.length; i++) {
				const gn = scene.__greetNpcs[i]
				if (nowMs < gn.nextAllowed) continue
				const dx = px - gn.getX()
				const dy = py - gn.getY()
				const d2 = dx * dx + dy * dy
				if (d2 < nearD2) { nearD2 = d2; near = gn }
			}
			if (near) {
				near.nextAllowed = nowMs + 12000
				bub.activeId = near.id
				bub.anchor = near
				bub.hideAt = nowMs + 2500
				bub.txt.setText(near.text)
				const bw = Math.max(96, Math.round(bub.txt.width + 18))
				bub.bg.setSize(bw, 26).updateDisplayOrigin?.()
				const bx = near.getX()
				const by = near.getY() - 80
				bub.bg.setPosition(bx, by).setVisible(true)
				bub.txt.setPosition(bx, by - 5).setVisible(true)
			}
		}
	}

	// Proximity Labels mượt (0-allocation) cho map tranh vẽ: ẩn chữ rườm rà khi ở xa, hiện rõ khi lại gần
	if (scene.__paintedScenic && scene.interactables?.length) {
		const fadeStep = Math.min(1, dt * 8)
		const px = scene.player.x
		const py = scene.player.y
		for (let i = 0; i < scene.interactables.length; i++) {
			const it = scene.interactables[i]
			if (!it || it.alwaysBadge || !it.labelObj?.active) continue
			const dx = px - it.x
			const dy = py - it.y
			const d2 = dx * dx + dy * dy
			const targetA = d2 <= 210 * 210 ? 1 : d2 >= 290 * 290 ? 0 : (1 - (Math.sqrt(d2) - 210) / 80)
			if (Math.abs(it.labelObj.alpha - targetA) > 0.01) {
				it.labelObj.alpha += (targetA - it.labelObj.alpha) * fadeStep
			} else {
				it.labelObj.alpha = targetA
			}
			if (it.ringObj?.active) {
				const rt = 0.28 + targetA * 0.62
				it.ringObj.alpha += (rt - it.ringObj.alpha) * fadeStep
				const nearPulse = d2 <= 220 * 220 ? (1.03 + 0.06 * Math.sin(((scene.time?.now || 0) * 0.0055) + i)) : 1
				it.ringObj.setScale(nearPulse)
			}
		}
	}

	// Tương tác gần nhất ([E] / [Space]) — dùng bình phương khoảng cách để tránh sqrt mỗi frame
	let best = null, bestD2 = Infinity
	const pIx = scene.player.x
	const pIy = scene.player.y
	for (let i = 0; i < scene.interactables.length; i++) {
		const it = scene.interactables[i]
		if (it.collected) continue
		const r = it.radius ?? 86
		const dx = pIx - it.x
		const dy = pIy - it.y
		const d2 = dx * dx + dy * dy
		if (d2 <= r * r && d2 < bestD2) { bestD2 = d2; best = it }
	}
	scene.activeInteractable = best
	if (best) {
		scene.promptText.setText(best.prompt || best.label).setVisible(scene.__showHints !== false)
		if ((Phaser.Input.Keyboard.JustDown(scene.keyE) || Phaser.Input.Keyboard.JustDown(scene.keySpace)) && !isAnyDomModalOpen() && !wasModalClosedRecently()) {
			window.__kktvOnboardAdvance?.('interact')
			best.onTrigger?.()
		}
	} else {
		scene.promptText.setVisible(false)
	}
}
