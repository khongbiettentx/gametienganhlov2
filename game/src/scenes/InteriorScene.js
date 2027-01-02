// Scene Nội Thất 2.5D đi vào được (Wave 18 — Khách Điếm, Lò Rèn, Đại Tàng Kinh Mật Thất, Động Phủ Vô Danh, Suối Nước Nóng)
import Phaser from 'phaser'
import { getInteriorRoom } from '../world/InteriorBlueprints.js'
import worldLivingState from '../world/worldLivingState.js'
import { isTrapActiveAt, evaluateSecretPuzzleStep, SECRET_REALMS_META } from '../world/secretRealms.js'
import { isSubBossDefeated } from '../world/progressionGates.js'
import { V3_VIDEO_ROSTER, BOSS_THANH_TRUC_XA_VUONG, BOSS_NGUYET_GIAO } from '../data/monsters.js'
import { MAP_BLOCK_TEXTURES } from '../data/mapBlocks.js'
import {
	preloadHeroSpritesheets,
	resolveHeroAvatar,
	applyHeroVisualEquipment,
	addContactShadow,
	addWarmGlow,
} from './MapNavigation.js'
import { openNpcDialogue, closeNpcDialogue } from '../ui/npcDialogue.js'
import { openCraftingModal } from '../ui/craftingModal.js'
import { isAnyDomModalOpen, wasModalClosedRecently, restoreGameFocus } from '../ui/modalManager.js'
import { speak } from '../speech.js'
import leitner from '../leitner.js'
import progress from '../progress.js'
import equipment from '../equipment.js'
import audio from '../audio.js'

const OFFSET_X = 160 // Căn giữa phòng 960x640 trong canvas 1280x720
const OFFSET_Y = 40

export default class InteriorScene extends Phaser.Scene {
	constructor() {
		super('InteriorScene')
	}

	init(data) {
		this.roomId = data?.roomId || 'lkd_inn_interior'
		this.returnScene = data?.returnScene || 'LangKhoiDauScene'
		this.returnPos = data?.returnPos || { x: 1210, y: 1450 }
		this.returnWildsKey = data?.wildsKey || null
		this.spawnOverride = data?.spawn || null
		this.room = getInteriorRoom(this.roomId) || getInteriorRoom('lkd_inn_interior')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[InteriorScene] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
		preloadHeroSpritesheets(this)
		for (const p of this.room?.props || []) {
			const path = MAP_BLOCK_TEXTURES[p.tex]
			if (path && !this.textures.exists(p.tex)) {
				this.load.image(p.tex, path)
			}
		}
		if (!this.textures.exists('ow_waypoint_pad') && MAP_BLOCK_TEXTURES.ow_waypoint_pad) {
			this.load.image('ow_waypoint_pad', MAP_BLOCK_TEXTURES.ow_waypoint_pad)
		}
	}

	create() {
		const r = this.room
		this.isExiting = false
		this.cameras.main.fadeIn(220, 0, 0, 0)
		this.cameras.main.setBackgroundColor('#0b0e16')

		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = 'none'

		// Nền phòng lát gạch/gỗ caro ấm áp
		const g = this.add.graphics().setDepth(0)
		g.fillStyle(r.wallColor, 1)
		g.fillRect(OFFSET_X, OFFSET_Y, r.width, r.wallH)
		const ts = 48
		for (let y = r.wallH; y < r.height; y += ts) {
			for (let x = 0; x < r.width; x += ts) {
				const alt = ((Math.floor(x / ts) + Math.floor(y / ts)) % 2) === 0
				g.fillStyle(alt ? r.floorColor : r.floorAlt, 1)
				g.fillRect(OFFSET_X + x, OFFSET_Y + y, ts, ts)
			}
		}
		// Hồ suối nước nóng nếu có
		if (r.poolRect) {
			const pr = r.poolRect
			g.fillStyle(0x2a8ab8, 0.92)
			g.fillRoundedRect(OFFSET_X + pr.x, OFFSET_Y + pr.y, pr.w, pr.h, 24)
			g.lineStyle(5, 0x93c5fd, 0.85)
			g.strokeRoundedRect(OFFSET_X + pr.x, OFFSET_Y + pr.y, pr.w, pr.h, 24)
		}
		// Khung viền & thảm cửa ra
		g.lineStyle(6, r.trimColor, 0.96)
		g.strokeRect(OFFSET_X, OFFSET_Y, r.width, r.height)
		g.lineStyle(3, r.trimColor, 0.65)
		g.lineBetween(OFFSET_X, OFFSET_Y + r.wallH, OFFSET_X + r.width, OFFSET_Y + r.wallH)

		const d = r.exitDoor
		g.fillStyle(0x991b1b, 0.92)
		g.fillRoundedRect(OFFSET_X + d.x, OFFSET_Y + d.y, d.w, d.h, 8)
		g.lineStyle(2, 0xfef08a, 0.9)
		g.strokeRoundedRect(OFFSET_X + d.x, OFFSET_Y + d.y, d.w, d.h, 8)

		this.add.text(OFFSET_X + r.width / 2, OFFSET_Y + 34, r.title, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '22px',
			fontStyle: 'bold',
			color: '#fef3c7',
		}).setOrigin(0.5).setDepth(1200)

		this.add.text(OFFSET_X + d.x + d.w / 2, OFFSET_Y + d.y - 10, d.label || '🚪 Ra ngoài [E / Esc]', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(15,23,42,0.88)',
			padding: { x: 8, y: 3 },
		}).setOrigin(0.5, 1).setDepth(1200)

		// Cửa nối giữa các phòng Bí Cảnh nhiều phòng (Phòng 1 -> 2 -> 3)
		this.roomDoorObjs = []
		for (const rd of r.roomDoors || []) {
			const unlocked = !rd.lockedByPuzzle || worldLivingState.isPuzzleSolved(rd.lockedByPuzzle)
			const doorRect = this.add
				.rectangle(OFFSET_X + rd.x + rd.w / 2, OFFSET_Y + rd.y + rd.h / 2, rd.w, rd.h, unlocked ? 0x166534 : 0x7f1d1d, 0.92)
				.setStrokeStyle(2, unlocked ? 0x86efac : 0xfca5a5, 0.95)
				.setDepth(12)
			const doorLbl = this.add
				.text(OFFSET_X + rd.x + rd.w / 2, OFFSET_Y + rd.y + rd.h + 8, unlocked ? rd.label.replace(/\s*\([^)]*\)\s*$/, '') : `🔒 ${rd.label}`, {
					fontFamily: '"Segoe UI", sans-serif',
					fontSize: '11.5px',
					fontStyle: 'bold',
					color: unlocked ? '#bbf7d0' : '#fecaca',
					backgroundColor: 'rgba(15,23,42,0.88)',
					padding: { x: 8, y: 3 },
				})
				.setOrigin(0.5, 0)
				.setDepth(1200)
			this.roomDoorObjs.push({ def: rd, rect: doorRect, lbl: doorLbl, unlocked })
		}

		// Bẫy sàn động (Chông / Nhiệt dung nham) trong Bí Cảnh nhiều phòng
		this.trapObjs = []
		this.trapCooldownUntil = 0
		for (const tr of r.traps || []) {
			const isHeat = tr.kind === 'heat'
			const baseCol = isHeat ? 0x7c2d12 : 0x334155
			const strokeCol = isHeat ? 0xf97316 : 0x94a3b8
			const rect = this.add
				.rectangle(OFFSET_X + tr.x + tr.w / 2, OFFSET_Y + tr.y + tr.h / 2, tr.w, tr.h, baseCol, 0.48)
				.setStrokeStyle(2, strokeCol, 0.85)
				.setDepth(9)
			const icon = this.add
				.text(OFFSET_X + tr.x + tr.w / 2, OFFSET_Y + tr.y + tr.h / 2, isHeat ? '🔥' : '▲▲▲', {
					fontSize: '16px',
					fontStyle: 'bold',
					color: isHeat ? '#fdba74' : '#e2e8f0',
				})
				.setOrigin(0.5)
				.setDepth(10)
			this.trapObjs.push({ def: tr, rect, icon, isHeat })
		}

		// Bệ dịch chuyển trong Thủy Cung Hồ Nguyệt
		this.teleportCooldownUntil = 0
		for (const tp of r.teleportPads || []) {
			const wx = OFFSET_X + tp.x
			const wy = OFFSET_Y + tp.y
			this.add.ellipse(wx, wy, 64, 24, 0x38bdf8, 0.34).setStrokeStyle(2.2, 0xbae6fd, 0.96).setDepth(10)
			this.add.text(wx, wy - 24, tp.label, {
				fontFamily: '"Segoe UI", sans-serif',
				fontSize: '11px',
				fontStyle: 'bold',
				color: '#bae6fd',
				backgroundColor: 'rgba(15,23,42,0.88)',
				padding: { x: 6, y: 2 },
			}).setOrigin(0.5, 1).setDepth(1200)
		}

		// Ánh đèn ấm
		for (const gl of r.glows || []) {
			addWarmGlow(this, OFFSET_X + gl.x, OFFSET_Y + gl.y, gl.r, gl.color, gl.alpha)
		}

		// Đạo cụ Y-sorted
		for (const p of r.props || []) {
			if (!this.textures.exists(p.tex)) continue
			const wx = OFFSET_X + p.x
			const wy = OFFSET_Y + p.y
			addContactShadow(this, wx, wy + 2, 68 * (p.scale || 1), 18, Math.max(4, wy - 2))
			this.add.image(wx, wy, p.tex).setOrigin(0.5, 1).setScale(p.scale || 1).setDepth(wy)
		}

		// Các điểm tương tác (NPC, Cổ thư, Lò rèn, Rương nội thất, Trụ Cổ Ngữ Bí Cảnh, Tiểu Boss Phòng 3)
		this.interactables = []
		this.secretPuzzleProgress = r.puzzle && worldLivingState.isPuzzleSolved(r.puzzle.id) ? [...r.puzzle.answer] : []
		this.secretPuzzleNodes = []
		if (r.puzzle) {
			const solvedInit = worldLivingState.isPuzzleSolved(r.puzzle.id)
			for (const pn of r.puzzle.nodes || []) {
				const wx = OFFSET_X + pn.x
				const wy = OFFSET_Y + pn.y
				const pad = this.add.ellipse(wx, wy + 2, 54, 20, solvedInit ? 0x22c55e : 0x8b5cf6, 0.32).setStrokeStyle(2.2, solvedInit ? 0x86efac : 0xc4b5fd, 0.95).setDepth(10)
				const lbl = this.add.text(wx, wy - 36, `${solvedInit ? '✨' : '◈'} ${pn.word} · ${pn.vi}`, {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '12px',
					fontStyle: 'bold',
					color: solvedInit ? '#86efac' : '#ddd6fe',
					backgroundColor: 'rgba(15,23,42,0.9)',
					padding: { x: 8, y: 3 },
				}).setOrigin(0.5, 1).setDepth(Math.max(42, wy + 24)).setInteractive({ useHandCursor: true })
				const nodeRec = { word: pn.word.toUpperCase(), vi: pn.vi || '', pad, lbl }
				this.secretPuzzleNodes.push(nodeRec)
				const trigger = () => this.handleSecretPuzzleNode(r.puzzle, pn)
				lbl.on('pointerdown', () => { if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) trigger() })
				this.interactables.push({ id: pn.id, kind: 'secret_puzzle', label: `Ấn ký ${pn.word}`, wx, wy, trigger, lbl })
			}
		}

		if (r.subBoss) {
			const sb = r.subBoss
			const wx = OFFSET_X + sb.x
			const wy = OFFSET_Y + sb.y
			const defeated = isSubBossDefeated(sb.id)
			const ring = this.add.ellipse(wx, wy + 4, 86, 28, defeated ? 0x475569 : 0xef4444, 0.28).setStrokeStyle(2.4, defeated ? 0x94a3b8 : 0xfca5a5, 0.95).setDepth(10)
			const badge = this.add.circle(wx, wy - 36, 26, defeated ? 0x475569 : 0x991b1b, 0.92).setStrokeStyle(2.5, 0xfef08a, 0.95).setDepth(wy)
			const icon = this.add.text(wx, wy - 36, defeated ? '✓' : '👹', { fontSize: '24px' }).setOrigin(0.5).setDepth(wy + 1)
			const lbl = this.add.text(wx, wy - 72, defeated ? `${sb.label} (Đã hạ)` : sb.label, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: '12.5px',
				fontStyle: 'bold',
				color: defeated ? '#94a3b8' : '#fef08a',
				backgroundColor: defeated ? 'rgba(15,23,42,0.85)' : 'rgba(127,29,29,0.92)',
				padding: { x: 9, y: 3 },
			}).setOrigin(0.5, 1).setDepth(Math.max(46, wy + 30)).setInteractive({ useHandCursor: true })
			const trigger = () => this.triggerSecretSubBoss(sb)
			lbl.on('pointerdown', () => { if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) trigger() })
			badge.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) trigger() })
			this.interactables.push({ id: sb.id, kind: 'sub_boss', label: defeated ? `${sb.label} (Tái đấu)` : `Khiêu chiến ${sb.label}`, wx, wy, trigger, lbl, ring, icon })
		}

		for (const it of r.interactables || []) {
			const wx = OFFSET_X + it.x
			const wy = OFFSET_Y + it.y
			const opened = it.kind === 'chest' && worldLivingState.isInteriorChestOpened(it.id)
			const lockedByBoss = Boolean(it.kind === 'chest' && it.requiresSubBoss && !isSubBossDefeated(it.requiresSubBoss))
			const ringCol = it.kind === 'chest' ? (opened ? 0x64748b : lockedByBoss ? 0xef4444 : 0xfbbf24) : it.kind === 'craft' ? 0xf97316 : 0x38bdf8
			this.add.ellipse(wx, wy + 2, 54, 18, ringCol, 0.22).setStrokeStyle(2, ringCol, 0.9).setDepth(8)
			if (it.kind === 'chest' && this.textures.exists('ow_waypoint_pad')) {
				const sp = this.add.image(wx, wy, 'ow_waypoint_pad').setOrigin(0.5, 1).setScale(0.76).setDepth(wy)
				if (opened || lockedByBoss) sp.setTint(0x64748b).setAlpha(0.55)
				it._spr = sp
			}
			const labelTxt = opened ? `${it.label} (Đã mở)` : lockedByBoss ? `🔒 ${it.label} (Hạ Thủ Mộ)` : it.label
			const lbl = this.add.text(wx, wy - 58, labelTxt, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: '12px',
				fontStyle: 'bold',
				color: opened ? '#94a3b8' : lockedByBoss ? '#fca5a5' : '#fef3c7',
				backgroundColor: 'rgba(15,23,42,0.88)',
				padding: { x: 8, y: 3 },
			}).setOrigin(0.5, 1).setDepth(Math.max(40, wy + 30)).setInteractive({ useHandCursor: true })
			const trigger = () => this.handleInteract(it, lbl)
			lbl.on('pointerdown', () => {
				if (!isAnyDomModalOpen() && !wasModalClosedRecently(200)) trigger()
			})
			this.interactables.push({ ...it, wx, wy, trigger, lbl })
		}

		// Nhân vật chính
		const avatar = resolveHeroAvatar(this)
		this.avatarCfg = avatar
		const startPt = this.spawnOverride || r.spawn
		const sx = OFFSET_X + startPt.x
		const sy = OFFSET_Y + startPt.y
		this.playerShadow = addContactShadow(this, sx, sy + 2, 34, 11, Math.max(4, sy - 2))
		this.player = this.add.sprite(sx, sy, avatar.key, 0).setOrigin(0.5, 1).setScale(1.25).setDepth(sy)
		applyHeroVisualEquipment(this, this.player)
		if (avatar.anims?.idle?.key && this.anims.exists(avatar.anims.idle.key)) this.player.play(avatar.anims.idle.key)

		// Prompt & Notice
		this.promptText = this.add.text(640, 692, '', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '14px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(15,23,42,0.92)',
			padding: { x: 14, y: 6 },
		}).setOrigin(0.5, 1).setDepth(9200).setVisible(false)

		this.noticeText = this.add.text(640, 18, '', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '14px',
			fontStyle: 'bold',
			color: '#86efac',
			backgroundColor: 'rgba(15,23,42,0.92)',
			padding: { x: 14, y: 6 },
		}).setOrigin(0.5, 0).setDepth(9201).setVisible(false)

		this.showNotice = (msg) => {
			this.noticeText.setText(msg).setVisible(true)
			this.noticeTimer?.remove?.()
			this.noticeTimer = this.time.delayedCall(2600, () => this.noticeText?.setVisible(false))
		}

		// Phím bấm
		this.cursors = this.input.keyboard.createCursorKeys()
		this.wasd = this.input.keyboard.addKeys('W,A,S,D')
		this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E)
		this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
		this.keyEsc = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
		this.keyC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C)

		this.events.once('shutdown', () => {
			this.noticeTimer?.remove?.()
			closeNpcDialogue()
			this.interactables = []
			this.roomDoorObjs = []
			this.trapObjs = []
			this.secretPuzzleNodes = []
		})
	}

	handleInteract(it, lbl) {
		if (it.kind === 'craft') {
			const uiEl = document.getElementById('ui')
			if (uiEl) uiEl.style.display = ''
			openCraftingModal(document.getElementById('ui') || document.body, {
				initialTab: 'weapon',
				onClose: () => {
					if (uiEl) uiEl.style.display = 'none'
					restoreGameFocus(this)
				},
			})
			return
		}
		if (it.kind === 'chest') {
			if (it.requiresSubBoss && !isSubBossDefeated(it.requiresSubBoss)) {
				this.showNotice('🔒 Hãy đánh bại Tiểu Boss trong điện để mở khóa rương báu này!')
				return
			}
			if (worldLivingState.isInteriorChestOpened(it.id)) {
				this.showNotice(`📦 ${it.label} đã được mở trước đó.`)
				return
			}
			worldLivingState.markInteriorChestOpened(it.id)
			it._spr?.setTint?.(0x64748b)?.setAlpha?.(0.55)
			lbl?.setText?.(`${it.label} (Đã mở)`)?.setColor?.('#94a3b8')
			const rw = it.reward || {}
			progress.reward(rw.xp || 0, rw.coins || 0)
			for (const item of rw.items || []) equipment.addItem(item.id, item.qty || 1)
			audio.loot?.()
			this.showNotice(`🎉 Mở ${it.label}: +${rw.coins || 0} 💎 · +${rw.xp || 0} KN!`)
			return
		}
		if (it.enWord) {
			speak(it.enWord.en)
			leitner.record(it.enWord, true)
		}
		openNpcDialogue({
			lines: [{ speaker: it.speaker || it.label, text: it.dialog || '' }],
			onDone: () => {
				if (it.reward && !worldLivingState.isSignpostRead(it.id)) {
					worldLivingState.markSignpostRead(it.id)
					progress.reward(it.reward.xp || 0, it.reward.coins || 0)
					this.showNotice(`✨ Học từ “${it.enWord?.en || ''}” · +${it.reward.coins || 0} 💎 · +${it.reward.xp || 0} KN!`)
				}
			},
		})
	}

	handleSecretPuzzleNode(puzzle, pn) {
		speak(pn.word.toLowerCase())
		const already = worldLivingState.isPuzzleSolved(puzzle.id)
		const res = evaluateSecretPuzzleStep(puzzle, pn.word, this.secretPuzzleProgress, already)
		this.secretPuzzleProgress = res.progress
		if (res.status === 'solved') {
			worldLivingState.markPuzzleSolved(puzzle.id)
			audio.loot?.()
			progress.reward(45, 50)
			for (const rdObj of this.roomDoorObjs || []) {
				if (rdObj.def.lockedByPuzzle === puzzle.id) {
					rdObj.unlocked = true
					rdObj.rect.setFillStyle(0x166534, 0.92).setStrokeStyle(2, 0x86efac, 0.95)
					rdObj.lbl.setText(rdObj.def.label.replace(/\s*\([^)]*\)\s*$/, '')).setColor('#bbf7d0')
				}
			}
		} else if (res.status === 'progress') {
			audio.correct?.(2)
		} else if (res.status === 'wrong') {
			audio.wrong?.()
		}
		for (const ns of this.secretPuzzleNodes || []) {
			const lit = res.status === 'solved' || res.status === 'already_solved' || res.progress.includes(ns.word)
			ns.pad?.setFillStyle(lit ? 0x22c55e : 0x8b5cf6, lit ? 0.42 : 0.32).setStrokeStyle(2.2, lit ? 0x86efac : 0xc4b5fd, 0.95)
			ns.lbl?.setText?.(`${lit ? '✨' : '◈'} ${ns.word}${ns.vi ? ` · ${ns.vi}` : ''}`)?.setColor?.(lit ? '#86efac' : '#ddd6fe')
		}
		this.showNotice(res.message)
	}

	triggerSecretSubBoss(sb) {
		if (this.isExiting) return
		const battle = this.scene.get('BattleScene')
		if (!battle?.game) return
		const baseMon =
			sb.monsterKey === 'boss_thanh_truc_xa_vuong' ? BOSS_THANH_TRUC_XA_VUONG
			: sb.monsterKey === 'boss_nguyet_giao' ? BOSS_NGUYET_GIAO
			: V3_VIDEO_ROSTER[sb.monsterKey] || V3_VIDEO_ROSTER.boss_demon_lord
		const bossObj = {
			...baseMon,
			id: sb.id,
			name: sb.label.replace(/^👑\s*/, ''),
			zone: sb.zoneKey || baseMon?.zone || 'truc_lam',
			isBoss: true,
			wildsSubBossId: sb.id,
			secretRealmId: this.room.realmId || null,
			rewardSecretKey: sb.rewardKey || SECRET_REALMS_META[this.room.realmId]?.rewardKey || null,
		}
		this.isExiting = true
		const curRoomData = {
			roomId: this.roomId,
			returnScene: this.returnScene,
			returnPos: this.returnPos,
			wildsKey: this.returnWildsKey,
			spawn: { x: Math.round(this.player.x - OFFSET_X), y: Math.round(this.player.y - OFFSET_Y) },
		}
		this.scene.stop('InteriorScene')
		const launch = () => {
			battle.game.startSoloMonster(bossObj, 'InteriorScene', {
				returnPos: curRoomData.spawn,
				safePos: this.room.spawn,
				interiorData: curRoomData,
			})
		}
		if (battle.runWhenAwake) battle.runWhenAwake(launch)
		else {
			const uiEl = document.getElementById('ui')
			if (uiEl) uiEl.style.display = ''
			this.scene.wake('BattleScene')
			this.scene.bringToTop('BattleScene')
			setTimeout(launch, 30)
		}
	}

	enterConnectedRoom(targetRoomId, targetSpawn) {
		if (this.isExiting || !targetRoomId) return
		this.isExiting = true
		closeNpcDialogue()
		this.scene.restart({
			roomId: targetRoomId,
			returnScene: this.returnScene,
			returnPos: this.returnPos,
			wildsKey: this.returnWildsKey,
			spawn: targetSpawn || null,
		})
	}

	exitInterior() {
		if (this.isExiting) return
		if (this.room.exitDoor?.targetRoomId) {
			this.enterConnectedRoom(this.room.exitDoor.targetRoomId, this.room.exitDoor.targetSpawn)
			return
		}
		this.isExiting = true
		closeNpcDialogue()
		this.scene.stop('InteriorScene')
		const startData = { spawn: this.returnPos }
		if (this.returnScene === 'WildsScene' && this.returnWildsKey) startData.wildsKey = this.returnWildsKey
		this.scene.start(this.returnScene, startData)
	}

	isBlocked(wx, wy) {
		const r = this.room
		const lx = wx - OFFSET_X
		const ly = wy - OFFSET_Y
		if (lx < 28 || lx > r.width - 28 || ly < r.wallH + 16 || ly > r.height - 16) return true
		for (const c of r.colliders || []) {
			if (lx + 10 > c.x && lx - 10 < c.x + c.w && ly + 8 > c.y && ly - 8 < c.y + c.h) return true
		}
		return false
	}

	update(_time, delta) {
		if (this.isExiting || !this.player || isAnyDomModalOpen()) return
		const dt = Math.min(delta, 50) / 1000
		let ix = 0, iy = 0
		if (this.cursors.left.isDown || this.wasd.A.isDown) ix -= 1
		if (this.cursors.right.isDown || this.wasd.D.isDown) ix += 1
		if (this.cursors.up.isDown || this.wasd.W.isDown) iy -= 1
		if (this.cursors.down.isDown || this.wasd.S.isDown) iy += 1

		const len = Math.hypot(ix, iy)
		if (len > 0) {
			const spd = 235
			const dx = (ix / len) * spd * dt
			const dy = (iy / len) * spd * dt
			if (!this.isBlocked(this.player.x + dx, this.player.y)) this.player.x += dx
			if (!this.isBlocked(this.player.x, this.player.y + dy)) this.player.y += dy
			if (Math.abs(ix) > 0) this.player.setFlipX(ix < 0)
			const wk = this.avatarCfg?.anims?.walk?.key
			if (wk && this.player.anims?.currentAnim?.key !== wk && this.anims.exists(wk)) this.player.play(wk)
		} else {
			const ik = this.avatarCfg?.anims?.idle?.key
			if (ik && this.player.anims?.currentAnim?.key !== ik && this.anims.exists(ik)) this.player.play(ik)
		}

		this.player.setDepth(this.player.y)
		this.playerShadow?.setPosition(this.player.x, this.player.y + 2).setDepth(Math.max(4, this.player.y - 2))

		// Tự ra ngoài nếu nhấn Esc
		if (Phaser.Input.Keyboard.JustDown(this.keyEsc) && !wasModalClosedRecently(200)) {
			this.exitInterior()
			return
		}
		if (Phaser.Input.Keyboard.JustDown(this.keyC) && this.room.id === 'lkd_forge_interior') {
			const forgeIt = this.interactables.find((x) => x.kind === 'craft')
			if (forgeIt) forgeIt.trigger()
			return
		}

		// Cập nhật bẫy sàn động (Chông / Nhiệt) + đẩy lùi an toàn nếu bước vào lúc bẫy kích hoạt
		const lxNow = this.player.x - OFFSET_X
		const lyNow = this.player.y - OFFSET_Y
		for (const tr of this.trapObjs || []) {
			const active = isTrapActiveAt(tr.def, _time || performance.now())
			tr.rect.setFillStyle(active ? (tr.isHeat ? 0xea580c : 0xdc2626) : (tr.isHeat ? 0x451a03 : 0x1e293b), active ? 0.82 : 0.36)
			tr.icon.setAlpha(active ? 1 : 0.35)
			if (
				active &&
				(_time || 0) >= this.trapCooldownUntil &&
				lxNow >= tr.def.x && lxNow <= tr.def.x + tr.def.w &&
				lyNow >= tr.def.y && lyNow <= tr.def.y + tr.def.h
			) {
				this.trapCooldownUntil = (_time || 0) + 900
				const knockY = Math.min(OFFSET_Y + this.room.height - 46, this.player.y + 52)
				if (!this.isBlocked(this.player.x, knockY)) this.player.y = knockY
				this.cameras.main.shake(120, 0.006)
				audio.wrong?.()
				this.showNotice(tr.isHeat ? '🔥 Cẩn thận luồng nhiệt Ma Hỏa! Chờ tắt rồi bước qua!' : '⚠️ Dính bẫy chông! Chờ chông hạ xuống rồi đi qua!')
			}
		}

		// Kiểm tra cửa nối sang phòng tiếp theo & bệ dịch chuyển
		const d = this.room.exitDoor
		const lx = this.player.x - OFFSET_X
		const ly = this.player.y - OFFSET_Y
		const nearExit = lx >= d.x - 10 && lx <= d.x + d.w + 10 && ly >= d.y - 28 && ly <= d.y + d.h + 10
		let nearRoomDoor = null
		for (const rdObj of this.roomDoorObjs || []) {
			const rd = rdObj.def
			if (lx >= rd.x - 14 && lx <= rd.x + rd.w + 14 && ly >= rd.y - 10 && ly <= rd.y + rd.h + 36) {
				nearRoomDoor = rdObj
				break
			}
		}
		let nearTeleport = null
		for (const tp of this.room.teleportPads || []) {
			const tdx = lx - tp.x
			const tdy = ly - tp.y
			if (tdx * tdx + tdy * tdy <= 44 * 44) {
				nearTeleport = tp
				break
			}
		}

		let best = null
		let bestD2 = Infinity
		for (const it of this.interactables) {
			const idx = this.player.x - it.wx
			const idy = this.player.y - it.wy
			const d2 = idx * idx + idy * idy
			if (d2 <= 84 * 84 && d2 < bestD2) { bestD2 = d2; best = it }
		}

		if (best) {
			this.promptText.setText(`[E] hoặc Click: ${best.label}`).setVisible(true)
			if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
				best.trigger()
			}
		} else if (nearTeleport) {
			this.promptText.setText(`[E] Kích hoạt ${nearTeleport.label}`).setVisible(true)
			if ((Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) && (_time || 0) >= this.teleportCooldownUntil) {
				this.teleportCooldownUntil = (_time || 0) + 600
				this.player.setPosition(OFFSET_X + nearTeleport.toX, OFFSET_Y + nearTeleport.toY)
				this.cameras.main.flash(140, 125, 211, 252)
				audio.item?.()
				this.showNotice('🌀 Dịch chuyển qua mặt hồ Thủy Cung!')
			}
		} else if (nearRoomDoor) {
			if (nearRoomDoor.unlocked) {
				this.promptText.setText(`[E] ${nearRoomDoor.def.label.replace(/\s*\([^)]*\)\s*$/, '')}`).setVisible(true)
				if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
					this.enterConnectedRoom(nearRoomDoor.def.targetRoomId, nearRoomDoor.def.targetSpawn)
				}
			} else {
				this.promptText.setText(`🔒 ${nearRoomDoor.def.label}`).setVisible(true)
			}
		} else if (nearExit) {
			this.promptText.setText(`[E] hoặc [Esc]: ${d.label || 'Bước ra ngoài bản đồ'}`).setVisible(true)
			if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
				this.exitInterior()
			}
		} else {
			this.promptText.setVisible(false)
		}
	}
}
