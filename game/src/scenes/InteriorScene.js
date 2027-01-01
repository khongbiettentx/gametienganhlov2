// Scene Nội Thất 2.5D đi vào được (Wave 18 — Khách Điếm, Lò Rèn, Đại Tàng Kinh Mật Thất, Động Phủ Vô Danh, Suối Nước Nóng)
import Phaser from 'phaser'
import { getInteriorRoom } from '../world/InteriorBlueprints.js'
import worldLivingState from '../world/worldLivingState.js'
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
		}).setOrigin(0.5).setDepth(50)

		this.add.text(OFFSET_X + d.x + d.w / 2, OFFSET_Y + d.y - 10, '🚪 Ra ngoài [E / Esc]', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(15,23,42,0.88)',
			padding: { x: 8, y: 3 },
		}).setOrigin(0.5, 1).setDepth(55)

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

		// Các điểm tương tác (NPC, Cổ thư, Lò rèn, Rương nội thất)
		this.interactables = []
		for (const it of r.interactables || []) {
			const wx = OFFSET_X + it.x
			const wy = OFFSET_Y + it.y
			const opened = it.kind === 'chest' && worldLivingState.isInteriorChestOpened(it.id)
			const ringCol = it.kind === 'chest' ? (opened ? 0x64748b : 0xfbbf24) : it.kind === 'craft' ? 0xf97316 : 0x38bdf8
			this.add.ellipse(wx, wy + 2, 54, 18, ringCol, 0.22).setStrokeStyle(2, ringCol, 0.9).setDepth(8)
			if (it.kind === 'chest' && this.textures.exists('ow_waypoint_pad')) {
				const sp = this.add.image(wx, wy, 'ow_waypoint_pad').setOrigin(0.5, 1).setScale(0.76).setDepth(wy)
				if (opened) sp.setTint(0x64748b).setAlpha(0.55)
				it._spr = sp
			}
			const lbl = this.add.text(wx, wy - 58, opened ? `${it.label} (Đã mở)` : it.label, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: '12px',
				fontStyle: 'bold',
				color: opened ? '#94a3b8' : '#fef3c7',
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
		const sx = OFFSET_X + r.spawn.x
		const sy = OFFSET_Y + r.spawn.y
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

	exitInterior() {
		if (this.isExiting) return
		this.isExiting = true
		closeNpcDialogue()
		this.scene.stop('InteriorScene')
		this.scene.start(this.returnScene, { spawn: this.returnPos })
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

		// Kiểm tra cửa ra
		const d = this.room.exitDoor
		const lx = this.player.x - OFFSET_X
		const ly = this.player.y - OFFSET_Y
		const nearExit = lx >= d.x - 10 && lx <= d.x + d.w + 10 && ly >= d.y - 28 && ly <= d.y + d.h + 10

		let best = null
		let bestD = Infinity
		for (const it of this.interactables) {
			const dist = Math.hypot(this.player.x - it.wx, this.player.y - it.wy)
			if (dist <= 84 && dist < bestD) { bestD = dist; best = it }
		}

		if (best) {
			this.promptText.setText(`[E] hoặc Click: ${best.label}`).setVisible(true)
			if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
				best.trigger()
			}
		} else if (nearExit) {
			this.promptText.setText('[E] hoặc [Esc]: Bước ra ngoài bản đồ').setVisible(true)
			if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
				this.exitInterior()
			}
		} else {
			this.promptText.setVisible(false)
		}
	}
}
