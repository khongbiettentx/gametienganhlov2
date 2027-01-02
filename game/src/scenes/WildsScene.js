// Cảnh Vùng Hoang Dã Mở Rộng 5120x3072 (Chunk 512x512 RenderTexture qua TileWorldRenderer + WorldAtmosphereLayer)
import Phaser from 'phaser'
import { getWildsBlueprint } from '../world/wildsBlueprints.js'
import { MAP_BLOCK_TEXTURES } from '../data/mapBlocks.js'
import { V3_VIDEO_ROSTER } from '../data/monsters.js'
import { renderTileWorld } from '../world/TileWorldRenderer.js'
import { bakeWalkMaskFromLayout } from '../world/WalkMaskBaker.js'
import { attachWorldAtmosphere } from '../world/WorldAtmosphereLayer.js'
import { attachWorldPostFX } from '../shaders/PostFXPipelines.js'
import { WorldCameraController } from '../cameraJuice.js'
import { isPointWalkable, slideMoveWithMask, findNearestWalkable } from './walkMask.js'
import {
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	getActiveHeroId,
	applyHeroVisualEquipment,
	addContactShadow,
	addWarmGlow,
	attachMapPerformanceAndSprint,
	attachZoneHudAndQuestCard,
	attachMinimapAndWorldMap,
	attachAmbientLighting,
	ensureSprintDustTexture,
	getZoneGateStatus,
} from './MapNavigation.js'
import {
	registerCullable,
	spawnRoadExit,
	spawnScenicPatrol,
	updateScenicScene,
	HERO_SCENIC_SCALE,
} from './ScenicMapBase.js'
import { HEROES } from '../characters.js'
import progress from '../progress.js'
import equipment from '../equipment.js'
import leitner from '../leitner.js'
import pets from '../pets.js'
import audio from '../audio.js'
import cultivation from '../cultivation.js'
import { loadGameSettings } from '../ui/settingsAndQuests.js'
import { isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js'
import { GAME_W } from '../config.js'
import { hasSecretKey, SECRET_KEYS, isSubBossDefeated } from '../world/progressionGates.js'
import { SECRET_REALMS_META } from '../world/secretRealms.js'

const WILDS_NODES_KEY = 'kktv_wilds_nodes_v1'

function loadNodeState() {
	try {
		return JSON.parse(localStorage.getItem(WILDS_NODES_KEY) || '{}') || {}
	} catch {
		return {}
	}
}

function saveNodeState(st) {
	try {
		localStorage.setItem(WILDS_NODES_KEY, JSON.stringify(st))
	} catch { /* ignore */ }
}

export default class WildsScene extends Phaser.Scene {
	constructor() {
		super('WildsScene')
	}

	init(data) {
		this.wildsKey = data?.wildsKey || 'wilds_lang_khoi_dau'
		this.layout = getWildsBlueprint(this.wildsKey) || getWildsBlueprint('wilds_lang_khoi_dau')
		this.spawnPos = data?.spawn || null
		this.returnSceneOverride = data?.returnScene || null
		this.returnPosOverride = data?.returnPos || null
	}

	preload() {
		const onLoadErr = (f) => console.error(`[WildsScene] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))

		preloadHeroSpritesheets(this)

		// Preload mọi texture khối/node của vùng hoang dã này
		const layout = this.layout
		const texKeys = new Set(['spirit_herb', 'lm_crystal_boulder', 'ow_waypoint_pad'])
		for (const b of layout.blocks || []) if (b.tex) texKeys.add(b.tex)
		for (const r of layout.resourceNodes || []) if (r.tex) texKeys.add(r.tex)
		for (const c of layout.rareChests || []) if (c.tex) texKeys.add(c.tex)
		if (layout.runeAltar?.tex) texKeys.add(layout.runeAltar.tex)

		for (const k of texKeys) {
			const p = MAP_BLOCK_TEXTURES[k]
			if (p && !this.textures.exists(k)) this.load.image(k, p)
		}
	}

	create() {
		const layout = this.layout
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = 'none'

		this.cameras.main.fadeIn(240, 0, 0, 0)
		this.cameras.main.roundPixels = true
		this.worldW = layout.worldW
		this.worldH = layout.worldH
		this.__zoneLayout = layout
		this.__scenicZoneKey = layout.hubZoneKey
		this.__paintedScenic = false
		this.interactables = []
		this.cullables = []
		this.__canopyBlocks = []
		this.__blockSolidRects = []
		this.__patrolReactors = []
		this.__patrolBosses = []
		this.__ambientParticles = []
		this.__pixelfxLoops = []
		this.__greetNpcs = []
		this.__cullingStats = { total: 0, visible: 0, culled: 0 }
		this.__scenicOwnsCulling = true
		this.__cullAccum = 999
		this.__lastCullCamX = -99999
		this.__lastCullCamY = -99999
		this.isTransitioning = false
		this.inBattle = false
		this.__scenicWaypoints = layout.waypoints || []
		this.activePatrolEntries = []

		// 1. Dựng địa hình 5120x3072 qua TileWorldRenderer (CHUNK_SIZE = 512 RenderTexture)
		renderTileWorld(this, layout, registerCullable)

		// 2. Ánh sáng ấm + lớp khí quyển 60 FPS đồng bộ với Hub v4
		for (const gl of layout.glows || []) {
			addWarmGlow(this, gl.x, gl.y, gl.r ?? 88, gl.color ?? 0xffc86b, gl.alpha ?? 0.25)
		}
		this.worldAtmosphere = attachWorldAtmosphere(this, {
			zoneKey: layout.hubZoneKey,
			layout,
			glows: layout.glows || [],
		})

		// 3. Tự nướng WalkMask 16px từ Wilds Blueprint
		const spawnRaw = this.spawnPos || layout.spawn
		const keepClear = [
			spawnRaw,
			...(layout.portals || []),
			...(layout.resourceNodes || []),
			...(layout.rareChests || []),
			...(layout.patrols || []),
			layout.runeAltar,
			layout.subBoss,
		].filter(Boolean)
		this.walkMask = bakeWalkMaskFromLayout(layout, keepClear)
		const safeStart = findNearestWalkable(this.walkMask, spawnRaw.x, spawnRaw.y, 24, 8, 6)

		// 4. Nhân vật chính + bóng đổ + hào quang cảnh giới + bụi bước chân pool 16
		const avatar = resolveHeroAvatar(this)
		this.avatarCfg = avatar
		const activeHero = HEROES.find((h) => h.id === getActiveHeroId(this)) || HEROES[0]
		const curRealm = cultivation.getCurrentRealm()
		this.__realmAura = this.add
			.ellipse(safeStart.x, safeStart.y + 3, 46 + curRealm.idx * 5, 16 + curRealm.idx * 2, curRealm.aura, curRealm.auraAlpha)
			.setStrokeStyle(1.8, curRealm.aura, Math.min(0.95, curRealm.auraAlpha + 0.35))
			.setDepth(Math.max(3, safeStart.y - 3))
		this.playerShadow = addContactShadow(this, safeStart.x + 3, safeStart.y + 2, 32, 11, Math.max(4, safeStart.y - 2))
		this.playerShadow.setAlpha(0.72)

		const dustTex = ensureSprintDustTexture(this)
		this.__stepDustPool = Array.from({ length: 16 }, () => ({
			spr: this.add.image(safeStart.x, safeStart.y, dustTex).setTint(0xdfd1b2).setDepth(Math.max(5, safeStart.y - 1)).setVisible(false),
			active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.32,
		}))
		this.__stepDustIdx = 0

		this.player = this.add.sprite(safeStart.x, safeStart.y, avatar.key, 0).setOrigin(0.5, 1).setScale(HERO_SCENIC_SCALE).setDepth(safeStart.y)
		applyHeroVisualEquipment(this, this.player)
		if (avatar.anims?.idle?.key && this.anims.exists(avatar.anims.idle.key)) this.player.play(avatar.anims.idle.key)
		this.playerLabel = this.add
			.text(safeStart.x, safeStart.y + 6, activeHero.name, {
				font: 'bold 12px "Noto Serif", serif',
				color: '#9ee7ff',
				backgroundColor: 'rgba(15,23,42,0.8)',
				padding: { x: 6, y: 2 },
			})
			.setOrigin(0.5, 0)
			.setDepth(Math.max(12, safeStart.y + 12))

		// Camera (độc lập FPS qua stepFollowCamera2D + deadzone + look-ahead + view clamp) & PostFX
		this.cameras.main.setBounds(0, 0, layout.worldW, layout.worldH)
		this.worldPostFX = attachWorldPostFX(this, layout.hubZoneKey)
		this.worldCamJuice = new WorldCameraController(this)
		this.worldCamJuice.attachFollow(this.player, { worldW: layout.worldW, worldH: layout.worldH })
		this.__footstepDist = 0

		// Linh điệp dẫn đường (Guiding Wisp — zero-GC, kích hoạt sau 2.5s đứng yên hướng về Tiểu Boss / Bí Cảnh)
		this.__idleSec = 0
		this.__wisp = {
			core: this.add.circle(safeStart.x, safeStart.y - 36, 5.5, 0x6ee7b7, 0.92).setStrokeStyle(1.6, 0xfef08a, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(925).setVisible(false),
			tail1: this.add.circle(safeStart.x, safeStart.y - 36, 3.2, 0x34d399, 0.65).setBlendMode(Phaser.BlendModes.ADD).setDepth(924).setVisible(false),
			tail2: this.add.circle(safeStart.x, safeStart.y - 36, 2.0, 0xa7f3d0, 0.42).setBlendMode(Phaser.BlendModes.ADD).setDepth(923).setVisible(false),
			phase: 0,
		}
		const secretPt = (layout.portals || []).find((p) => p.secretRealmId)
		if (layout.subBoss && !isSubBossDefeated(layout.subBoss.id)) {
			this.__questTarget = { mode: 'point', x: layout.subBoss.x, y: layout.subBoss.y, label: layout.subBoss.name }
		} else if (secretPt) {
			this.__questTarget = { mode: 'point', x: secretPt.x, y: secretPt.y, label: secretPt.label }
		} else if (layout.rareChests?.[0]) {
			this.__questTarget = { mode: 'point', x: layout.rareChests[0].x, y: layout.rareChests[0].y, label: layout.rareChests[0].label }
		} else {
			this.__questTarget = null
		}

		// Va chạm dùng WalkMask + khối cây/đạo cụ
		const pad = { hw: 8, hh: 6 }
		this.overlapsBlockRects = (x, y, hw = pad.hw, hh = pad.hh) => {
			for (let i = 0; i < this.__blockSolidRects.length; i++) {
				const r = this.__blockSolidRects[i]
				if (x + hw > r.x && x - hw < r.x + r.w && y + hh > r.y && y - hh < r.y + r.h) return true
			}
			return false
		}
		const blockCheck = (nx, ny, hw, hh) => this.overlapsBlockRects(nx, ny, hw, hh)
		this.overlapsCollider = (x, y) => !isPointWalkable(this.walkMask, x, y, pad.hw, pad.hh, blockCheck)
		this.moveWithCollision = (dx, dy) => {
			if (this.isFlyingSword || this.__isFlyingMount) {
				this.player.x = Phaser.Math.Clamp(this.player.x + dx, 24, this.worldW - 24)
				this.player.y = Phaser.Math.Clamp(this.player.y + dy, 32, this.worldH - 20)
				return
			}
			const curInBlock = this.overlapsBlockRects(this.player.x, this.player.y, pad.hw, pad.hh)
			const res = slideMoveWithMask(this.walkMask, this.player.x, this.player.y, dx, dy, pad.hw, pad.hh, curInBlock ? null : blockCheck)
			this.player.x = res.x
			this.player.y = res.y
		}

		// Helper addInteractable
		this.addInteractable = (it) => {
			if (it.ring !== false) {
				it.ringObj = this.add
					.ellipse(it.x, it.y + 2, it.ringW ?? 52, it.ringH ?? 18, it.ringColor ?? 0xfbbf24, 0.2)
					.setStrokeStyle(1.8, it.ringColor ?? 0xfbbf24, 0.85)
					.setDepth(6)
			}
			if (it.label) {
				const tag = this.add
					.text(it.x, it.y - (it.labelOffset ?? 80), it.label, {
						fontFamily: '"Noto Serif", Georgia, serif',
						fontSize: '11.5px',
						fontStyle: 'bold',
						color: it.labelColor ?? '#fef3c7',
						backgroundColor: 'rgba(15,23,42,0.88)',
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
			this.interactables.push(it)
			return it
		}

		// 5. Dựng các khối cây / đèn / tế đàn Y-sorted + Canopy Fade
		for (const b of layout.blocks || []) {
			if (!this.textures.exists(b.tex)) continue
			const sh = b.shadow ? addContactShadow(this, b.x, b.y + 4, b.shadow.w, b.shadow.h, Math.max(4, b.y - 2)) : null
			const spr = this.add.image(b.x, b.y, b.tex).setOrigin(0.5, 1).setScale(b.scale || 1.3).setDepth(b.y)
			registerCullable(this, { getX: () => b.x, getY: () => b.y, padX: 280, padY: 280, objs: [spr, sh].filter(Boolean) })
			if (b.canopy) {
				this.__canopyBlocks.push({ id: b.id, x: b.x, y: b.y, canopy: b.canopy, minAlpha: b.canopy.minAlpha ?? 0.56, spr })
			}
			if (b.footprint) {
				const nearClear = keepClear.some((pt) => Math.hypot(b.x - pt.x, b.y - pt.y) < 92)
				if (!nearClear) {
					this.__blockSolidRects.push({
						id: b.id,
						x: b.x - b.footprint.hw,
						y: b.y + (b.footprint.offsetY || 0) - b.footprint.hh,
						w: b.footprint.hw * 2,
						h: b.footprint.hh * 2,
					})
				}
			}
		}

		// 6. Cổng quay về Hub, cổng sang vùng kế, và cổng vào Bí Cảnh Ẩn (nếu có)
		for (const pt of layout.portals || []) {
			spawnRoadExit(this, {
				...pt,
				onTrigger: () => this.handlePortal(pt),
			})
		}

		// 7. Mỏ khoáng & Linh thảo hồi lại + Rương hiếm + Tế Đàn Cổ Ngữ
		this.spawnWildsNodes(layout)

		// 8. Quái tuần tra + Tiểu Boss giữ Chìa Khóa Bí Cảnh
		this.spawnWildsCombatants(layout, safeStart)

		// 9. Controls, HUD, Prompt, Notice, Sprint/Fly & Minimap
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)

		const envTag = layout.envMechanic ? layout.envMechanic.label : `CEFR ${layout.cefr}`
		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: layout.hubZoneKey,
			zoneName: layout.title,
			extraLine: envTag,
		})
		this.refreshHud = (extra = '') => this.zoneHud?.refresh?.(extra || envTag)

		this.promptText = this.add
			.text(GAME_W / 2, 646, '', {
				fontFamily: '"Segoe UI", system-ui, sans-serif',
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
		this.promptText.on('pointerdown', () => {
			if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) this.activeInteractable?.onTrigger?.()
		})

		this.noticeText = this.add
			.text(GAME_W / 2, 148, '', {
				fontFamily: '"Segoe UI", system-ui, sans-serif',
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
		this.showNotice = (msg) => {
			this.noticeText.setText(msg).setVisible(true)
			this.noticeTimer?.remove?.()
			this.noticeTimer = this.time.delayedCall(2900, () => this.noticeText?.setVisible(false))
		}

		// Cơ chế môi trường theo vùng (lạnh Tuyết Sơn -12% đi bộ, linh khí Thiên Giới +12%)
		let baseSpeed = 275
		if (layout.envMechanic?.id === 'cold') baseSpeed = 242
		else if (layout.envMechanic?.id === 'spirit_surge') baseSpeed = 308

		this.__showHints = loadGameSettings?.().showHints !== false
		attachAmbientLighting(this, layout.hubZoneKey)
		attachMapPerformanceAndSprint(this, { baseSpeed, sprintMult: 1.72, swordMult: 3.15 })
		attachMinimapAndWorldMap(this, {
			worldW: layout.worldW,
			worldH: layout.worldH,
			currentKey: layout.hubSceneKey,
			layout,
			viewBounds: { x0: 0, y0: 0, x1: layout.worldW, y1: layout.worldH },
			portals: (layout.portals || []).map((p) => ({ x: p.x, y: p.y, color: p.color ?? 0xfbbf24 })),
		})

		// Nút quay nhanh về Thành/Làng gốc góc trên phải
		const backBtn = this.add
			.text(GAME_W - 20, 14, '↩ Về Thành Chính', {
				fontFamily: '"Segoe UI", system-ui, sans-serif',
				fontSize: '12.5px',
				fontStyle: 'bold',
				color: '#fde68a',
				backgroundColor: 'rgba(20,24,36,0.94)',
				padding: { x: 14, y: 6 },
				resolution: 2,
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(9205)
			.setInteractive({ useHandCursor: true })
		backBtn.on('pointerdown', () => {
			if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) this.returnToHub()
		})

		if (layout.envMechanic?.desc) {
			this.time.delayedCall(600, () => this.showNotice(`${layout.envMechanic.label}: ${layout.envMechanic.desc}`))
		}

		audio.startAmbient?.(layout.hubZoneKey)
		this.events.on('wake', () => {
			audio.startAmbient?.(layout.hubZoneKey)
			this.worldPostFX?.syncQuality?.()
			this.worldAtmosphere?.syncQuality?.()
			this.worldCamJuice?.reset?.()
			this.refreshHud()
		})
		this.events.once('shutdown', () => {
			this.worldPostFX?.detach?.()
			this.worldAtmosphere?.destroy?.()
			this.worldCamJuice?.destroy?.()
			this.noticeTimer?.remove?.()
			this.__stepDustPool?.forEach((d) => d.spr?.destroy?.())
			this.__stepDustPool = null
			this.__wisp?.core?.destroy?.()
			this.__wisp?.tail1?.destroy?.()
			this.__wisp?.tail2?.destroy?.()
			this.__wisp = null
			audio.stopAmbient?.()
		})
	}

	spawnWildsNodes(layout) {
		const st = loadNodeState()
		const now = Date.now()
		const heatBonus = layout.envMechanic?.id === 'heat' ? 1.2 : 1.0

		const allNodes = [...(layout.resourceNodes || []), ...(layout.rareChests || [])]
		for (const nd of allNodes) {
			const spr = this.textures.exists(nd.tex)
				? this.add.image(nd.x, nd.y, nd.tex).setOrigin(0.5, 1).setScale(nd.kind === 'chest' ? 1.05 : 1.18).setDepth(nd.y)
				: null
			const rec = st[nd.id]
			const respawning = Boolean(rec?.respawnAt && rec.respawnAt > now)
			if (respawning) spr?.setAlpha?.(0.3)

			const prefix = nd.kind === 'chest' ? '📦 ' : nd.kind === 'ore' ? '⛏ ' : '🌿 '
			const it = this.addInteractable({
				id: nd.id,
				x: nd.x,
				y: nd.y,
				radius: 86,
				label: respawning ? `${nd.label} (Đang hồi)` : `${prefix}${nd.label}`,
				labelOffset: 78,
				labelColor: respawning ? '#94a3b8' : nd.kind === 'chest' ? '#fde047' : '#86efac',
				ringColor: nd.kind === 'chest' ? 0xfbbf24 : 0x4ade80,
				sprite: spr,
				onTrigger: () => {
					const cur = loadNodeState()
					const curNow = Date.now()
					if (cur[nd.id]?.respawnAt && cur[nd.id].respawnAt > curNow) {
						const waitS = Math.ceil((cur[nd.id].respawnAt - curNow) / 1000)
						this.showNotice(`⏳ ${nd.label} hồi lại sau ${waitS}s.`)
						return
					}
					cur[nd.id] = { respawnAt: curNow + (nd.respawnSec || 180) * 1000 }
					saveNodeState(cur)
					spr?.setAlpha?.(0.3)
					it.labelObj?.setText(`${nd.label} (Đang hồi)`).setColor('#94a3b8')
					const petXp = 1 + (pets.getActivePetDef?.()?.xpBonusPct || 0)
					const grantCoins = Math.round((nd.reward?.coins || 20) * heatBonus)
					const grantXp = Math.round((nd.reward?.xp || 20) * petXp)
					progress.reward(grantXp, grantCoins)
					const names = []
					for (const item of nd.reward?.items || []) {
						equipment.addItem(item.id, item.qty || 1)
						names.push(`${item.qty || 1}x ${equipment.getItemDef?.(item.id)?.name || item.id}`)
					}
					audio.loot?.()
					this.showNotice(`${prefix}Thu thập ${nd.label}: +${grantCoins} 💎 · +${grantXp} KN${names.length ? ` · ${names.join(', ')}` : ''}`)
					this.refreshHud()
				},
			})
			registerCullable(this, { getX: () => nd.x, getY: () => nd.y, padX: 160, padY: 160, objs: [spr, it.labelObj, it.ringObj].filter(Boolean) })
		}

		if (layout.runeAltar) {
			const al = layout.runeAltar
			const today = new Date().toISOString().slice(0, 10)
			const readToday = st[al.id]?.readDate === today
			const it = this.addInteractable({
				id: al.id,
				x: al.x,
				y: al.y,
				radius: 90,
				label: readToday ? `${al.label} (Đã lĩnh ngộ)` : `📜 ${al.label}`,
				labelOffset: 82,
				labelColor: readToday ? '#94a3b8' : '#7dd3fc',
				ringColor: 0x38bdf8,
				onTrigger: () => {
					const cur = loadNodeState()
					const sw = al.steleWord || { en: 'frontier', vi: 'hoang dã', quote: '' }
					if (cur[al.id]?.readDate !== today) {
						cur[al.id] = { readDate: today }
						saveNodeState(cur)
						it.labelObj?.setText(`${al.label} (Đã lĩnh ngộ)`).setColor('#94a3b8')
						progress.reward(al.reward?.xp || 45, al.reward?.coins || 35)
						leitner.record(sw, true)
						audio.correct?.(3)
						this.showNotice(`📜 Tế Đàn Cổ Ngữ “${sw.en}” (${sw.vi}) · +${al.reward?.coins || 35} 💎 +${al.reward?.xp || 45} KN!`)
					} else {
						this.showNotice(`📜 ${sw.en} = ${sw.vi} — ${sw.quote}`)
					}
					this.refreshHud()
				},
			})
			registerCullable(this, { getX: () => al.x, getY: () => al.y, padX: 160, padY: 160, objs: [it.labelObj, it.ringObj].filter(Boolean) })
		}
	}

	spawnWildsCombatants(layout, safeStart) {
		for (const p of layout.patrols || []) {
			const mob = V3_VIDEO_ROSTER[p.mobKey] || V3_VIDEO_ROSTER.bandit
			spawnScenicPatrol(this, {
				zoneKey: layout.hubZoneKey,
				monsterObj: mob,
				groupObjs: [mob],
				x: p.x,
				y: p.y,
				dx: p.dx || 0,
				scale: 0.64,
				safePos: safeStart,
			})
		}

		if (layout.subBoss) {
			const sb = layout.subBoss
			const baseBoss = V3_VIDEO_ROSTER[sb.mobKey] || V3_VIDEO_ROSTER.boss_bandit_lord
			const subBossObj = {
				...baseBoss,
				id: sb.id,
				name: sb.name,
				zone: sb.zoneKey || layout.hubZoneKey,
				isBoss: true,
				hp: Math.round((baseBoss.hp || 350) * 0.92),
				wildsSubBossId: sb.id,
				rewardSecretKey: sb.rewardKey,
			}
			const defeated = isSubBossDefeated(sb.id)
			spawnScenicPatrol(this, {
				zoneKey: sb.zoneKey || layout.hubZoneKey,
				monsterObj: subBossObj,
				isBoss: true,
				x: sb.x,
				y: sb.y,
				dx: 0,
				scale: 1.08,
				safePos: safeStart,
				label: defeated ? `👑 ${sb.name} (Đã hạ)` : `👑 ${sb.name}`,
			})
		}
	}

	handlePortal(pt) {
		if (this.isTransitioning) return
		if (pt.secretRealmId) {
			const meta = SECRET_REALMS_META[pt.secretRealmId]
			const reqKey = pt.requiredKey || meta?.requiredKey
			if (reqKey && !hasSecretKey(reqKey)) {
				const keyInfo = SECRET_KEYS[reqKey]
				this.showNotice(`🔒 Cần ${keyInfo?.icon || '🗝️'} ${keyInfo?.name || reqKey} để vào ${meta?.name || 'Bí Cảnh'}! (${keyInfo?.source || 'Hạ Tiểu Boss Hoang Dã'})`)
				return
			}
			this.isTransitioning = true
			this.scene.stop('WildsScene')
			this.scene.start('InteriorScene', {
				roomId: pt.entryRoomId || meta?.entryRoomId,
				returnScene: 'WildsScene',
				returnPos: { x: pt.x, y: pt.y - 64 },
				wildsKey: this.wildsKey,
			})
			return
		}
		const targetScene = pt.targetScene || this.layout.hubSceneKey
		const sceneToZone = {
			LangKhoiDauScene: 'lang_khoi_dau',
			SonMonPreviewScene: 'son_mon',
			TrucLamScene: 'truc_lam',
			TangKinhCacScene: 'tang_kinh_cac',
			TuyetSonScene: 'tuyet_son',
			MaVucScene: 'ma_vuc',
			ThienGioiScene: 'thien_gioi',
		}
		const targetZone = sceneToZone[targetScene]
		if (targetZone && targetZone !== this.layout.hubZoneKey) {
			const gate = getZoneGateStatus(targetZone)
			if (!gate.unlocked) {
				this.showNotice(`🔒 Chưa mở khóa vùng này: ${gate.shortText}`)
				return
			}
		}
		this.isTransitioning = true
		this.scene.stop('WildsScene')
		this.scene.start(targetScene, {
			spawn: pt.targetSpawn || null,
		})
	}

	returnToHub() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('WildsScene')
		this.scene.start(this.returnSceneOverride || this.layout.hubSceneKey, {
			spawn: this.returnPosOverride || this.layout.portals?.[0]?.targetSpawn || null,
		})
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
