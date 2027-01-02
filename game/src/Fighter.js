import { currentAge } from './ages'
// Nhân vật + State Machine cho Combat liên tục nhịp độ cao
// Trạng thái: idle | attack | crit | parry | hurt | knockdown | walk | enter | victory | defeat
import audio from './audio'
import { hexToInt } from './characters'
import { PIXELFX_TIMING } from './pixelfxTiming'

const CHAR_SCALE = 0.85
const FALLBACK_H = 120
const DASH_DIST = 260
const CAM_PAN = 64
const ELEM_BADGES = { Hỏa: '🔥', Băng: '❄️', Lôi: '⚡', Độc: '☠', Kiếm: '⚔' }

const CHAR_SHEET_MAP = {
	hero_1: 'kiem_khach',
	hero_2: 'dao_si',
	hero_3: 'nu_hiep',
	hero_4: 'phap_su',
	hero_5: 'anh_ve',
	solo_mob_v3_mob_crypt_brute: 'ma_dao_thu',
	v3_mob_crypt_brute: 'ma_dao_thu',
	solo_mob_v3_wild_boar: 'wild_boar',
	v3_wild_boar: 'wild_boar',
	solo_mob_v3_mob_bandit: 'bandit',
	v3_mob_bandit: 'bandit',
	solo_mob_v3_wild_grey_wolf: 'grey_wolf',
	v3_grey_wolf: 'grey_wolf',
	solo_mob_v3_wild_monkey: 'monkey',
	v3_monkey: 'monkey',
	solo_mob_v3_mob_bamboo_snake: 'bamboo_snake',
	v3_mob_bamboo_snake: 'bamboo_snake',
	solo_mob_v3_mob_giant_spider: 'giant_spider',
	v3_mob_giant_spider: 'giant_spider',
	solo_mob_v3_wild_lake_crab: 'lake_crab',
	v3_lake_crab: 'lake_crab',
	solo_mob_v3_wild_water_wraith: 'water_wraith',
	v3_water_wraith: 'water_wraith',
	solo_mob_v3_wild_snow_wolf: 'snow_wolf',
	v3_snow_wolf: 'snow_wolf',
	solo_mob_v3_mob_ice_golem: 'ice_golem',
	v3_mob_ice_golem: 'ice_golem',
	solo_mob_v3_mob_fire_imp: 'fire_imp',
	v3_mob_fire_imp: 'fire_imp',
	solo_mob_v3_mob_skeleton_knight: 'skeleton_knight',
	v3_mob_skeleton_knight: 'skeleton_knight',
	solo_mob_v3_wild_golden_guard: 'golden_guard',
	v3_golden_guard: 'golden_guard',
	solo_mob_v3_boss_bandit_lord: 'boss_bandit_lord',
	v3_boss_bandit_lord: 'boss_bandit_lord',
	solo_mob_v3_boss_stone_golem: 'boss_stone_golem',
	v3_boss_stone_golem: 'boss_stone_golem',
	solo_mob_v3_boss_white_tiger: 'boss_white_tiger',
	v3_boss_white_tiger: 'boss_white_tiger',
	solo_mob_v3_boss_moon_dragon: 'boss_moon_dragon',
	v3_boss_moon_dragon: 'boss_moon_dragon',
	solo_mob_v3_boss_ice_yeti: 'boss_ice_yeti',
	v3_boss_ice_yeti: 'boss_ice_yeti',
	solo_mob_v3_boss_demon_lord: 'boss_demon_lord',
	v3_boss_demon_lord: 'boss_demon_lord',
	solo_mob_v3_boss_golden_dragon: 'boss_golden_dragon',
	v3_boss_golden_dragon: 'boss_golden_dragon',
}

export default class Fighter {
	constructor(scene, vfx, { char, x, feetY, dir, slotIndex = 0 }) {
		this.scene = scene
		this.vfx = vfx
		this.dir = dir // +1: phe ta (quay phải), -1: phe địch (quay trái)
		this.slotIndex = slotIndex
		this.homeX = x
		this.feetY = feetY
		this.state = null
		this.actionId = 0
		this.retreatTimer = null
		this.idleTween = null

		this.shadow = scene.add.image(x, feetY - 2, 'shadow').setDepth(9).setScale(1.45).setAlpha(0.72)
		// Hào quang xanh bạc dưới chân Boss Nguyệt Giao (chỉ bật riêng cho Nguyệt Giao)
		this.isMoonBoss = false
		this.bossAuraOuter = scene.add.ellipse(x, feetY + 2, 168, 44, 0x38bdf8, 0.24).setStrokeStyle(2.5, 0xe0f2fe, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.82).setVisible(false)
		this.bossAuraInner = scene.add.ellipse(x, feetY + 2, 108, 26, 0xe0f2fe, 0.30).setStrokeStyle(1.8, 0x7dd3fc, 0.92).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.86).setVisible(false)
		scene.tweens.add({ targets: this.bossAuraOuter, scaleX: 1.12, scaleY: 1.16, alpha: 0.38, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		scene.tweens.add({ targets: this.bossAuraInner, scaleX: 0.92, scaleY: 0.90, alpha: 0.45, duration: 860, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		this.sprite = scene.add.sprite(x, feetY, char.id).setOrigin(0.5, 1).setDepth(Math.round(feetY / 10))
		// Mũi tên chọn mục tiêu (chỉ hiện trên quái đang được nhắm) & vòng sáng chân lượt đánh
		this.targetArrow = scene.add
			.text(x, feetY - 140, '▼', { fontSize: '20px', fontStyle: 'bold', color: '#fef08a', stroke: '#0f172a', strokeThickness: 4 })
			.setOrigin(0.5)
			.setDepth(24)
			.setVisible(false)
		scene.tweens.add({ targets: this.targetArrow, y: feetY - 130, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		this.turnRing = scene.add.ellipse(x, feetY + 2, 74, 22, 0x38bdf8, 0.25).setStrokeStyle(2.5, 0x7dd3fc, 0.95).setDepth(8.9).setVisible(false)
		this.comboAuraRing = scene.add.ellipse(x, feetY + 3, 96, 28, 0x38bdf8, 0.0).setStrokeStyle(2.6, 0x38bdf8, 0.85).setBlendMode(Phaser.BlendModes.ADD).setDepth(8.75).setVisible(false)
		this.comboAuraLevel = 0
		this.comboAuraTween = null
		this.shieldGlow = scene.add.circle(x, feetY - 62, 62, 0xfbbf24, 0.14).setStrokeStyle(3, 0xfde047, 0.85).setDepth(21).setVisible(false)
		// Thanh HP gọn + vệt tụt trễ (lag bar) + biểu tượng hệ dưới chân mỗi đơn vị (depth 60+ để không bao giờ bị sprite hàng trước che)
		const barW = 100
		this.elemBadge = scene.add.text(x - barW / 2 - 12, feetY + 14, '⚔', { fontSize: '12px', backgroundColor: 'rgba(15,23,42,0.92)', padding: { x: 2, y: 1 } }).setOrigin(0.5).setDepth(62)
		this.hpBg = scene.add.rectangle(x + 8, feetY + 14, barW + 4, 13, 0x0f172a, 0.92).setStrokeStyle(1.5, 0xd97706, 0.95).setDepth(60)
		this.hpLagFill = scene.add.rectangle(x + 8 - barW / 2, feetY + 14, barW, 9, 0xfef08a, 0.92).setOrigin(0, 0.5).setDepth(60.5)
		this.hpFill = scene.add.rectangle(x + 8 - barW / 2, feetY + 14, barW, 9, dir < 0 ? 0x22c55e : 0xef4444, 1).setOrigin(0, 0.5).setDepth(61)
		this._hpLagTween = null
		this.hpLabel = scene.add.text(x + 8, feetY + 14, '', { fontSize: '9px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5).setDepth(62)
		this.nameTag = scene.add.text(x, feetY + 28, '', { fontSize: '12px', fontStyle: 'bold', color: '#F6EFD9', backgroundColor: 'rgba(27,30,43,0.92)', padding: { x: 6, y: 2 } }).setOrigin(0.5, 0).setDepth(64).setVisible(false)
		this.sprite.on('pointerover', () => { if (this.nameTag && this.sprite.visible) this.nameTag.setVisible(true) })
		this.sprite.on('pointerout', () => { if (this.nameTag && !this._isSelected && !this._isActiveTurn) this.nameTag.setVisible(false) })
		this.hpBarW = barW
		this.setCharacter(char)
	}

	setCharacter(char) {
		this.actionId++
		this.char = char
		this.name = char.name
		this.skillName = char.skillName
		this.skills = char.skills || [{ name: char.skillName, fx: 'double-slash', color: char.vfxColor }]
		this.skillColor = char.vfxColor
		this.tint = hexToInt(char.vfxColor)
		// M3-M4 Pilot: Gắn sprite sheet cử động thật 5 trạng thái nếu nhân vật đã có bộ sheet
		const mappedPrefix = CHAR_SHEET_MAP[char.id] || CHAR_SHEET_MAP[char.catalogId] || null
		this.sheetPrefix = mappedPrefix && this.scene.textures.exists(`sheet_${mappedPrefix}_idle`) ? mappedPrefix : null
		this.v2Prefix = null
		if (this.sprite.anims) this.sprite.anims.stop()

		let targetH = char.isBoss ? 172 : 120
		if (this.sheetPrefix) {
			const idleTex = `sheet_${this.sheetPrefix}_idle`
			this.sprite.setTexture(idleTex, 0).setOrigin(0.5, 60 / 64).setAlpha(1).setAngle(0).clearTint().setDepth(Math.round(this.feetY / 10))
			targetH = char.isBoss ? 220 : 148
			this.baseScale = targetH / Math.max(1, this.sprite.height)
			// Toàn bộ sprite sheet pilot đều vẽ hướng PHẢI: phe ta (dir=-1) lật sang TRÁI, phe địch (dir=+1) quay PHẢI
			this.sprite.setFlipX(this.dir < 0)
			this.posed = false
		} else {
			if (!this.scene.textures.exists(char.id)) {
				console.error(`[Fighter] Thiếu texture "${char.id}" cho "${char.name}" (path=${char.hdSprite || char.sprite || 'none'})`)
			}
			const texKey = this.scene.textures.exists(char.id) ? char.id : (this.dir < 0 ? 'hero_1' : char.id)
			this.sprite.setTexture(texKey).setOrigin(0.5, 1).setAlpha(1).setAngle(0).clearTint().setDepth(Math.round(this.feetY / 10))
			this.baseScale = targetH / Math.max(1, this.sprite.height)
			// Phe ta ở bên phải (dir=-1) quay mặt sang trái; Phe địch ở bên trái (dir=+1) quay mặt sang phải
			const shouldFlip = this.dir < 0 ? !char.faceLeft : Boolean(char.flipX)
			this.sprite.setFlipX(shouldFlip)
			const aged = `${texKey}_${currentAge()}`
			this.poseKey = this.scene.textures.exists(`${aged}_p0`) ? aged : texKey
			this.posed = !char.soloSprite && [0, 1, 2, 3, 4, 5].every((p) => this.scene.textures.exists(`${texKey}_p${p}`))
			if (this.posed) {
				const idleH = this.scene.textures.get(`${texKey}_p0`).getSourceImage().height
				this.baseScale = targetH / Math.max(1, idleH)
			}
		}
		if (this.elemBadge) this.elemBadge.setText(ELEM_BADGES[char.element] || '⚔')
		if (this.nameTag) this.nameTag.setText(char.isBoss ? `👑 ${char.name}` : char.name)
		if (this.targetArrow) this.targetArrow.y = this.feetY - targetH - 18
		if (this.shieldGlow) this.shieldGlow.setVisible(false).setPosition(this.homeX, this.feetY - targetH * 0.5).setRadius(targetH * 0.48)
		this.isMoonBoss = Boolean(
			char?.catalogId === 'boss_nguyet_giao' ||
			char?.id === 'solo_mob_boss_nguyet_giao' ||
			/nguyệt giao/i.test(char?.name || '')
		)
		if (this.bossAuraOuter) this.bossAuraOuter.setVisible(this.isMoonBoss && this.sprite.visible).setPosition(this.homeX, this.feetY + 2)
		if (this.bossAuraInner) this.bossAuraInner.setVisible(this.isMoonBoss && this.sprite.visible).setPosition(this.homeX, this.feetY + 2)
		this.setState('idle')
	}

	// đổi ảnh tư thế: 0 thủ, 1 chém, 2 trúng đòn, 3 đang ngã, 4 nằm, 5 chống dậy
	pose(p) {
		if (!this.posed) return
		this.sprite.setTexture(`${this.poseKey}_p${p}`).setOrigin(0.5, 1).setFlipX(this.dir < 0)
	}

	setUnitHp(hp, maxHp) {
		if (!this.hpFill || !this.hpLabel) return
		const ratio = Math.max(0, Math.min(1, maxHp > 0 ? hp / maxHp : 0))
		const newW = Math.max(0, Math.round(this.hpBarW * ratio))
		const oldW = this.hpFill.width
		this.hpFill.width = newW
		if (this.hpLagFill) {
			if (this._hpLagTween) {
				this._hpLagTween.stop()
				this._hpLagTween = null
			}
			if (newW < oldW && this.scene?.tweens) {
				this._hpLagTween = this.scene.tweens.add({
					targets: this.hpLagFill,
					width: newW,
					delay: 140,
					duration: 380,
					ease: 'Cubic.out',
					onComplete: () => { this._hpLagTween = null },
				})
			} else {
				this.hpLagFill.width = newW
			}
		}
		this.hpLabel.setText(`${Math.max(0, Math.round(hp))}/${Math.round(maxHp)}`)
	}

	setComboAura(streak = 0) {
		if (!this.comboAuraRing) return
		const lv = streak >= 8 ? 3 : streak >= 5 ? 2 : streak >= 3 ? 1 : 0
		if (lv === 0) {
			this.comboAuraLevel = 0
			if (this.comboAuraTween) {
				this.comboAuraTween.stop()
				this.comboAuraTween.remove()
				this.comboAuraTween = null
			}
			this.comboAuraRing.setVisible(false)
			return
		}
		const cfg = lv === 3
			? { fill: 0xf97316, stroke: 0xfde047, alpha: 0.42, baseAlpha: 0.62, dur: 460, sc: 1.18 }
			: lv === 2
				? { fill: 0xfacc15, stroke: 0xfef08a, alpha: 0.28, baseAlpha: 0.48, dur: 640, sc: 1.13 }
				: { fill: 0x38bdf8, stroke: 0xbae6fd, alpha: 0.18, baseAlpha: 0.30, dur: 820, sc: 1.09 }
		this.comboAuraRing
			.setPosition(this.homeX, this.feetY + 3)
			.setFillStyle(cfg.fill, cfg.alpha)
			.setStrokeStyle(lv === 3 ? 3 : 2.4, cfg.stroke, 0.92)
			.setVisible(this.sprite.visible)
		if (this.comboAuraLevel !== lv) {
			this.comboAuraLevel = lv
			if (this.comboAuraTween) {
				this.comboAuraTween.stop()
				this.comboAuraTween.remove()
			}
			this.comboAuraRing.setScale(1).setAlpha(cfg.baseAlpha)
			this.comboAuraTween = this.scene.tweens.add({
				targets: this.comboAuraRing,
				scaleX: cfg.sc,
				scaleY: cfg.sc * 1.04,
				alpha: cfg.baseAlpha + 0.22,
				duration: cfg.dur,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			})
		}
		if (lv === 3 && this.vfx?.burst && Math.random() < 0.35) {
			this.vfx.burst(this.homeX, this.feetY - 12, 3, { color: 0xfb923c, speed: 95, life: 0.35, up: 70, g: -60 })
		}
	}

	setUnitSpirit(sp, max = 9) {
		if (this.spiritLabel) this.spiritLabel.setText(`⚡ ${sp}/${max}`)
	}

	setSelected(sel) {
		this._isSelected = Boolean(sel)
		if (this.hpBg) this.hpBg.setStrokeStyle(sel ? 2.5 : 1.5, sel ? 0xfef08a : 0xC9A24B, 1)
		if (this.targetArrow) this.targetArrow.setVisible(Boolean(sel && this.sprite.visible))
		if (this.nameTag) this.nameTag.setVisible(Boolean((this._isSelected || this._isActiveTurn) && this.sprite.visible))
	}

	setActiveTurn(active) {
		this._isActiveTurn = Boolean(active)
		if (this.hpBg) this.hpBg.setStrokeStyle(active ? 2.5 : 1.5, active ? 0x38bdf8 : 0xC9A24B, 1)
		if (this.turnRing) this.turnRing.setVisible(Boolean(active && this.sprite.visible))
		if (this.nameTag) this.nameTag.setVisible(Boolean((this._isSelected || this._isActiveTurn) && this.sprite.visible))
	}

	setShielded(on) {
		if (this.shieldGlow) this.shieldGlow.setVisible(Boolean(on && this.sprite.visible))
	}

	setTelegraphDanger(on) {
		if (!on) {
			if (this.telegraphTween) {
				this.telegraphTween.stop()
				this.telegraphTween.remove()
				this.telegraphTween = null
			}
			if (this.telegraphRing) this.telegraphRing.setVisible(false)
			if (this.telegraphLabel) this.telegraphLabel.setVisible(false)
			return
		}
		if (!this.telegraphRing) {
			this.telegraphRing = this.scene.add
				.ellipse(this.homeX, this.feetY + 4, 128, 38, 0xef4444, 0.28)
				.setStrokeStyle(3, 0xfca5a5, 0.98)
				.setDepth(8.8)
		}
		if (!this.telegraphLabel) {
			this.telegraphLabel = this.scene.add
				.text(this.homeX, this.feetY - 156, '⚠ NGUY HIỂM!', {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '15px',
					fontStyle: 'bold',
					color: '#fee2e2',
					stroke: '#7f1d1d',
					strokeThickness: 4,
				})
				.setOrigin(0.5)
				.setDepth(19)
		}
		this.telegraphRing.setPosition(this.homeX, this.feetY + 4).setVisible(true).setAlpha(0.95).setScale(1)
		this.telegraphLabel.setPosition(this.homeX, this.feetY - this.charHeight - 36).setVisible(true).setAlpha(1)
		if (this.telegraphTween) {
			this.telegraphTween.stop()
			this.telegraphTween.remove()
		}
		this.telegraphTween = this.scene.tweens.add({
			targets: [this.telegraphRing, this.telegraphLabel],
			alpha: 0.45,
			duration: 360,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		})
	}

	// Vòng tụ chiêu dưới chân Boss/quái (gợi ý người chơi trả lời nhanh để Đỡ Đòn/Parry)
	setTelegraphing(active) {
		if (!active) {
			if (this.bossChargeTween) {
				this.bossChargeTween.stop()
				this.bossChargeTween.remove()
				this.bossChargeTween = null
			}
			if (this.bossChargeRing) this.bossChargeRing.setVisible(false)
			if (this.bossChargeTag) this.bossChargeTag.setVisible(false)
			return
		}
		if (!this.bossChargeRing) {
			this.bossChargeRing = this.scene.add
				.ellipse(this.homeX, this.feetY + 3, 148, 42, 0xf97316, 0.20)
				.setStrokeStyle(3, 0xef4444, 0.96)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(8.92)
		}
		if (!this.bossChargeTag) {
			this.bossChargeTag = this.scene.add
				.text(this.homeX, this.feetY - this.charHeight - 40, '⚠️ TỤ CHIÊU', {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '13px',
					fontStyle: 'bold',
					color: '#fef08a',
					backgroundColor: 'rgba(127, 29, 29, 0.90)',
					padding: { x: 6, y: 2 },
				})
				.setOrigin(0.5)
				.setDepth(65)
		}
		this.bossChargeRing.setPosition(this.homeX, this.feetY + 3).setVisible(this.sprite.visible)
		this.bossChargeTag.setPosition(this.homeX, this.feetY - this.charHeight - 40).setAlpha(1).setVisible(this.sprite.visible)
		if (!this.bossChargeTween) {
			this.bossChargeRing.setScale(1).setAlpha(0.95)
			this.bossChargeTween = this.scene.tweens.add({
				targets: this.bossChargeRing,
				scaleX: 1.18,
				scaleY: 1.22,
				alpha: 0.42,
				duration: 420,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			})
		}
	}

	setEquipVisual({ auraColor = null } = {}) {
		this.equipTint = null
		this.sprite.clearTint()
		if (this.turnRing && auraColor) this.turnRing.setStrokeStyle(2.8, auraColor, 0.98)
		this._clearEquipSprites()
	}

	_clearEquipSprites() {
		if (!this._eqLayers) return
		for (const l of this._eqLayers) l.sp?.destroy?.()
		this._eqLayers = []
	}

	setHomeX(x) {
		this.homeX = x
		this.sprite.x = x
		this.shadow.x = x
		if (this.elemBadge) this.elemBadge.x = x - this.hpBarW / 2 - 12
		if (this.hpBg) this.hpBg.x = x + 8
		if (this.hpLagFill) this.hpLagFill.x = x + 8 - this.hpBarW / 2
		if (this.hpFill) this.hpFill.x = x + 8 - this.hpBarW / 2
		if (this.comboAuraRing) this.comboAuraRing.x = x
		if (this.hpLabel) this.hpLabel.x = x + 8
		if (this.nameTag) this.nameTag.x = x
		if (this.targetArrow) this.targetArrow.x = x
		if (this.turnRing) this.turnRing.x = x
		if (this.shieldGlow) this.shieldGlow.x = x
		if (this.bossAuraOuter) this.bossAuraOuter.x = x
		if (this.bossAuraInner) this.bossAuraInner.x = x
		if (this.telegraphRing) this.telegraphRing.x = x
		if (this.telegraphLabel) this.telegraphLabel.x = x
		if (this.bossChargeRing) this.bossChargeRing.x = x
		if (this.bossChargeTag) this.bossChargeTag.x = x
	}

	// ---------- tiện ích ----------
	tw(targets, props, duration, ease = 'Linear') {
		return new Promise((res) => {
			let settled = false
			let timer = null
			const done = () => {
				if (settled) return
				settled = true
				if (timer?.remove) timer.remove()
				res()
			}
			timer = this.scene.time?.delayedCall(Math.max(1500, duration * 3), done)
			this.scene.tweens.add({ targets, ...props, duration, ease, onComplete: done, onStop: done })
		})
	}
	wait(ms) {
		return new Promise((res) => this.scene.time.delayedCall(ms, res))
	}
	get charHeight() {
		return this.sprite.height * this.baseScale
	}
	get centerY() {
		return this.feetY - this.charHeight * 0.5
	}
	get isDown() {
		return this.state === 'knockdown'
	}

	clearTimers() {
		if (this.fxTimer) {
			this.fxTimer.remove()
			this.fxTimer = null
		}
		if (this.retreatTimer) {
			this.retreatTimer.remove()
			this.retreatTimer = null
		}
	}

	// ---------- state machine ----------
	setState(next) {
		const s = this.sprite
		if (this.idleTween) {
			this.idleTween.stop()
			this.idleTween.remove()
			this.idleTween = null
		}
		this.scene.tweens.killTweensOf(s)
		this.clearTimers()
		s.clearTint()
		this.state = next
		this.pose({ attack: 1, crit: 1, parry: 1, hurt: 2, knockdown: 2, defeat: 2 }[next] ?? 0)
		if (next === 'idle') this.enterIdle()
	}

	enterIdle() {
		const s = this.sprite
		s.setPosition(this.homeX, this.feetY).setAngle(0).setScale(this.baseScale).setAlpha(1)
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_idle`)) {
			s.setOrigin(0.5, 60 / 64).setFlipX(this.dir < 0).play(`anim_${this.sheetPrefix}_idle`, true)
			return
		}
		if (this.v2Prefix && this.scene.anims.exists(`${this.v2Prefix}_di_chuyen`)) {
			s.play(`${this.v2Prefix}_di_chuyen`)
			return
		}
		// Idle chuẩn JRPG: nhún thở nhẹ lệch pha giữa từng đơn vị
		const phaseDur = 900 + (this.slotIndex % 4) * 95
		const phaseDelay = (this.slotIndex % 5) * 190
		this.idleTween = this.scene.tweens.add({
			targets: s,
			scaleY: this.baseScale * 1.032,
			scaleX: this.baseScale * 0.986,
			y: this.feetY - 2.6,
			duration: phaseDur,
			delay: phaseDelay,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		})
	}

	// Bay theo cung, xoay quanh TÂM thân người (sprite vốn có gốc ở bàn chân)
	arc(token, to, lift, duration, ease = 'Linear') {
		const s = this.sprite
		const half = this.charHeight / 2
		const r0 = Phaser.Math.DegToRad(s.angle)
		const from = { x: s.x + Math.sin(r0) * half, y: s.y - Math.cos(r0) * half, a: s.angle }
		const r1 = Phaser.Math.DegToRad(to.a)
		const end = { x: to.x + Math.sin(r1) * half, y: to.y - Math.cos(r1) * half }
		return new Promise((res) => {
			let settled = false
			let timer = null
			const done = () => {
				if (settled) return
				settled = true
				if (timer?.remove) timer.remove()
				res()
			}
			timer = this.scene.time?.delayedCall(Math.max(1500, duration * 3), done)
			this.scene.tweens.addCounter({
				from: 0, to: 1, duration, ease,
				onUpdate: (tw) => {
					if (this.actionId !== token) return
					const t = tw.getValue()
					const ang = from.a + (to.a - from.a) * t
					const r = Phaser.Math.DegToRad(ang)
					const cx = from.x + (end.x - from.x) * t
					const cy = from.y + (end.y - from.y) * t - lift * 4 * t * (1 - t)
					s.setAngle(ang).setPosition(cx - Math.sin(r) * half, cy + Math.cos(r) * half)
				},
				onComplete: done,
				onStop: done,
			})
		})
	}

	// Bật dậy: chống người rồi lộn lên
	async getUp(token) {
		const s = this.sprite
		if (this.posed) {
			this.pose(5)
			s.setPosition(this.homeX - this.dir * 30, this.feetY).setAngle(0).setScale(this.baseScale)
			await new Promise((r) => this.scene.time.delayedCall(this.weak ? 380 : 150, r))
			if (this.actionId !== token) return
		}
		this.vfx.groundDust(s.x, this.feetY, this.dir, 10)
		this.vfx.afterimage(s, this.tint, 0.4, 200)
		await this.arc(token, { x: this.homeX, y: this.feetY, a: 0 }, 75, this.weak ? 420 : 230, 'Sine.inOut')
		if (this.actionId !== token) return
		this.vfx.groundDust(s.x, this.feetY, this.dir, 6)
		const bs = this.baseScale
		await this.tw(s, { scaleX: bs * 1.12, scaleY: bs * 0.86 }, this.weak ? 140 : 60, 'Sine.out')
	}

	// Chạy khinh công sang khu vực mới khi vượt ải
	async walkTo(newHomeX, duration = 1350) {
		this.actionId++
		this.setState('walk')
		const s = this.sprite
		s.setAngle(this.dir * 10).setScale(this.baseScale).setAlpha(1)
		const hop = this.scene.tweens.add({
			targets: s,
			y: this.feetY - 18,
			duration: 160,
			yoyo: true,
			repeat: -1,
			ease: 'Sine.inOut',
		})
		const dustEvt = this.scene.time.addEvent({
			delay: 180,
			repeat: 6,
			callback: () => {
				this.vfx.groundDust(s.x - this.dir * 16, this.feetY, this.dir, 5)
				this.vfx.afterimage(s, this.tint, 0.3, 200)
			},
		})
		await this.tw(s, { x: newHomeX }, duration, 'Sine.inOut')
		hop.stop()
		dustEvt.remove()
		this.homeX = newHomeX
		this.setState('idle')
	}

	// Boss mới phóng từ mép phải xuống sàn đấu kèm bụi đất
	async enterFrom(startX, targetHomeX, duration = 500) {
		this.actionId++
		this.homeX = targetHomeX
		this.setState('enter')
		const s = this.sprite
		s.setPosition(startX, this.feetY - 50).setAngle(-12).setScale(this.baseScale).setAlpha(1)
		const ghostEvt = this.scene.time.addEvent({
			delay: 85,
			repeat: 4,
			callback: () => this.vfx.afterimage(s, this.tint, 0.4, 200),
		})
		await Promise.all([
			this.tw(s, { x: targetHomeX, angle: 0 }, duration, 'Cubic.out'),
			this.tw(s, { y: this.feetY }, duration, 'Bounce.out'),
		])
		ghostEvt.remove()
		this.vfx.groundDust(targetHomeX, this.feetY, -1, 10)
		this.vfx.shake(0.004, 110)
		this.setState('idle')
	}

	// ---------- Tấn công nhịp độ cao (hỗ trợ nối Combo 1 -> 2 -> 3 & Đỡ đòn Parry) ----------
	async attack(target, { damage = 20, crit = false, skill, parry = false, knockdown = false, guarded = false, onHit } = {}) {
		if (this.state === 'victory' || this.state === 'defeat') return
		const wasDown = this.state === 'knockdown'
		const token = ++this.actionId
		this.setState(parry ? 'parry' : crit ? 'crit' : 'attack')

		const s = this.sprite
		const cam = this.scene.cameras.main
		const dir = this.dir
		const bs = this.baseScale
		const move = skill || this.skills[0]
		const moveColor = move.color || this.skillColor
		const moveTint = hexToInt(moveColor)
		const timing = PIXELFX_TIMING[move.fx] || PIXELFX_TIMING['double-slash']

		// Nếu vừa bị ngã -> bật dậy thật nhanh rồi chuyển sang tư thế chém
		if (wasDown) {
			await this.getUp(token)
			if (this.actionId !== token) return
			this.pose(1)
		}

		// Nếu Đỡ Đòn (Parry): dựng khiên divine-shield + tiếng keng phản đòn
		if (parry) {
			audio.parry()
			this.vfx.parryShield(s.x, this.feetY, dir)
			await this.wait(150)
			if (this.actionId !== token) return
		}

		// 1) Anticipation (lấy đà lùi nhẹ + nén thân trước khi lao)
		const alreadyForward = Math.abs(s.x - this.homeX) > 120
		if (!alreadyForward) {
			audio.whoosh()
			this.vfx.groundDust(s.x, this.feetY, -dir, 6)
			await this.tw(
				s,
				{ x: this.homeX - dir * 26, scaleX: bs * 1.12, scaleY: bs * 0.88, angle: -dir * 9 },
				110,
				'Cubic.out'
			)
			if (this.actionId !== token) return
		}

		// Chữ chiêu thức thư pháp/manga hiện nhanh cạnh nhân vật
		const calloutX = Phaser.Math.Clamp(s.x + dir * 110, cam.scrollX + 330, cam.scrollX + 950)
		this.vfx.skillName(calloutX, this.feetY - this.charHeight - 42, move.name, moveColor, dir, move.tag || '')

		// 2) Dash (lao nhanh tới trước bằng Expo.out kèm dư ảnh)
		const closeStyle = move.style === 'melee' || move.style === 'flurry' || move.style === 'ultimate'
		const targetDashX = closeStyle
			? target.homeX - dir * 165
			: this.homeX + dir * DASH_DIST
		const dashDur = alreadyForward ? 95 : 135
		const baseCamX = this.scene.game?.stageCamX ?? 0
		if (this.scene.camJuice) {
			this.scene.camJuice.setPanOffset(dir * CAM_PAN * 0.85)
		} else {
			this.tw(cam, { scrollX: baseCamX + dir * CAM_PAN }, 140, 'Cubic.out')
		}
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_walk`)) {
			s.play(`anim_${this.sheetPrefix}_walk`, true)
		}
		// Zoom camera nhẹ khi tung chiêu lớn / Tuyệt kỹ (M4 + CameraJuice thống nhất)
		const isZoomMove = crit || move.style === 'ultimate' || parry
		if (isZoomMove) {
			if (this.scene.camJuice) {
				this.scene.camJuice.pulseZoom(crit || move.style === 'ultimate' ? 1.075 : 1.045, 210)
			} else if (cam.zoomTo) {
				cam.zoomTo(crit || move.style === 'ultimate' ? 1.07 : 1.04, 180, 'Sine.easeOut', true)
			}
		}

		let lastGhost = 0
		await new Promise((resolve) => {
			let settled = false
			let timer = null
			const done = () => {
				if (settled) return
				settled = true
				if (timer?.remove) timer.remove()
				resolve()
			}
			timer = this.scene.time?.delayedCall(Math.max(1500, dashDur * 3), done)
			this.scene.tweens.add({
				targets: s,
				x: targetDashX,
				scaleX: bs * 1.15,
				scaleY: bs * 0.9,
				angle: dir * 16,
				duration: dashDur,
				ease: 'Expo.out',
				onUpdate: (tw) => {
					if (tw.elapsed - lastGhost > 28) {
						lastGhost = tw.elapsed
						this.vfx.afterimage(s, moveTint, crit || parry ? 0.64 : 0.45, 220)
					}
				},
				onComplete: done,
				onStop: done,
			})
		})
		if (this.actionId !== token) return

		// 3) Vung chiêu + phản lực + phối lớp SFX nguyên tố
		audio.slash(crit || move.style === 'ultimate')
		audio.elementalLayer?.(move.elemKey || this.char?.element)
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_attack`)) {
			s.play(`anim_${this.sheetPrefix}_attack`, true)
		} else if (this.v2Prefix && this.scene.anims.exists(`${this.v2Prefix}_danh`)) {
			s.play(`${this.v2Prefix}_danh`)
			this.vfx.playAtlas('magic-circle-cast', s.x, this.feetY + 4, { scale: 1.4, originX: 0.5, originY: 0.7, tint: moveTint, depth: 9.5 })
			this.vfx.playAtlas('double-slash', target.sprite.x, target.centerY, { scale: 1.3, tint: moveTint, depth: 16 })
		}
		this.tw(s, { angle: dir * 22, scaleX: bs * 1.16, scaleY: bs * 0.88, y: this.feetY - 10 }, 65, 'Cubic.out').then(() => {
			if (this.actionId === token) {
				this.tw(s, { angle: -dir * 4, scaleX: bs * 0.96, scaleY: bs * 1.03, y: this.feetY }, 95, 'Back.out')
			}
		})

		// 4) Phát đúng hiệu ứng pixelfx theo bộ chiêu thức
		const usedTiming = await this.vfx.playSkillMove(move, this, target, { crit: crit || move.style === 'ultimate' })
		if (this.actionId !== token) return

		// 5) Đòn trúng đích: Hitstop đồng bộ pixelfx + Trauma Camera + PostFX Shockwave/Chroma
		const isBig = crit || move.style === 'ultimate' || parry
		if (crit || parry) {
			audio.critFlash()
			this.vfx.critSlashFlash(moveTint)
		}
		if (this.scene.camJuice) {
			this.scene.camJuice.addTrauma(isBig ? 0.68 : 0.34, {
				dirX: dir,
				tilt: isBig ? dir * 0.013 : 0,
			})
		}
		if (this.scene.battlePostFX && (isBig || move.style === 'ranged' || move.style === 'aoe')) {
			const cx = Phaser.Math.Clamp((target.sprite.x - (cam.scrollX || 0)) / 1280, 0.08, 0.92)
			const cy = Phaser.Math.Clamp((target.centerY || target.feetY - 60) / 720, 0.08, 0.92)
			this.scene.battlePostFX.triggerImpact({
				chroma: isBig ? 0.85 : 0.32,
				shockAmp: isBig ? 0.014 : 0.0055,
				cx,
				cy,
			})
		}
		this.vfx.hitstop(isBig ? Math.max(125, usedTiming.hitstopMs) : usedTiming.hitstopMs)
		this.vfx.shake(
			isBig ? Math.max(0.015, usedTiming.shakeAmp) : usedTiming.shakeAmp,
			isBig ? Math.max(240, usedTiming.shakeMs) : usedTiming.shakeMs
		)

		if (knockdown) {
			target.knockdown(damage, { from: dir, color: moveTint, guarded })
		} else {
			target.hit(damage, { crit: isBig, from: dir, color: moveTint, knockup: move.style === 'ultimate' || move.fx === 'lightning-strike', guarded })
		}
		if (onHit) onHit()
		if (this.dir < 0) this.flurry(token, target, damage, move, moveTint, isBig)

		// 6) Chờ ngắn (có thể bị ngắt ngay bởi combo tiếp theo!), nếu người chơi ngưng mới khinh công lùi về
		const retreatDelay = this.dir < 0 ? 900 : 280
		this.retreatTimer = this.scene.time.delayedCall(retreatDelay, async () => {
			if (this.actionId !== token) return
			await this.retreatToHome(token)
		})
	}

	// Chuỗi đòn đuổi: chém chéo, nổ tia, vòng khí; tuyệt kỹ thêm cột sáng
	flurry(token, target, damage, move, color, big) {
		const vfx = this.vfx
		const hits = big ? 6 : 3
		const modes = ['diag_up', 'diag_down']
		for (let i = 0; i < hits; i++) {
			this.scene.time.delayedCall(70 + i * 75, () => {
				if (this.actionId !== token) return
				const x = target.sprite.x + Phaser.Math.Between(-45, 45)
				const y = target.centerY + Phaser.Math.Between(-60, 50)
				vfx.slash(x, y, { dir: this.dir, crit: big, color: i % 2 ? 0xffffff : color, mode: modes[i % 2], scale: 0.8 + i * 0.12 })
				vfx.impact(x, y, { crit: false, color, dir: this.dir })
				vfx.burst(x, y, 10, { color, speed: 380, life: 0.35 })
				vfx.playAtlas('hit-spark', x, y, { scale: 1.6, originX: 0.5, originY: 0.5, tint: color, depth: 17 })
				audio.slash(false)
			})
		}
		if (!big) return
		this.scene.time.delayedCall(120, () => {
			if (this.actionId !== token) return
			const add = Phaser.BlendModes.ADD
			vfx.playAtlas('magic-circle-cast', target.sprite.x, target.feetY + 10, { scale: 2.2, originX: 0.5, originY: 0.7, tint: color, depth: 9.5, blend: add })
			vfx.playAtlas('holy-pillar', target.sprite.x, target.feetY + 8, { scale: 2.4, originX: 0.5, originY: 0.9, tint: color, depth: 16, blend: add })
			vfx.shake(0.018, 260)
		})
	}

	async retreatToHome(token) {
		const s = this.sprite
		const bs = this.baseScale
		const cam = this.scene.cameras.main
		const baseCamX = this.scene.game?.stageCamX ?? 0
		if (this.scene.camJuice) {
			this.scene.camJuice.setPanOffset(0)
		} else {
			if (cam.zoomTo) cam.zoomTo(1, 220, 'Sine.easeInOut', true)
			this.tw(cam, { scrollX: baseCamX }, 250, 'Cubic.inOut')
		}
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_walk`)) {
			s.setFlipX(this.dir > 0).play(`anim_${this.sheetPrefix}_walk`, true)
		}
		this.vfx.afterimage(s, this.tint, 0.34, 180)
		this.tw(s, { y: this.feetY - 30 }, 120, 'Sine.out').then(() => {
			if (this.actionId === token) this.tw(s, { y: this.feetY }, 130, 'Sine.in')
		})
		await this.tw(s, { x: this.homeX, angle: -this.dir * 6, scaleX: bs, scaleY: bs }, 250, 'Cubic.inOut')
		if (this.actionId !== token) return
		await this.tw(s, { scaleX: bs * 1.06, scaleY: bs * 0.94, angle: 0 }, 55, 'Sine.out')
		if (this.actionId !== token) return
		await this.tw(s, { scaleX: bs, scaleY: bs }, 65, 'Sine.inOut')
		if (this.actionId !== token) return
		this.vfx.groundDust(this.homeX, this.feetY, -this.dir, 5)
		if (this.sheetPrefix) s.setFlipX(this.dir < 0)
		this.setState('idle')
	}

	// ---------- Hurt (Hit-stop ~50ms + chớp trắng 1-2 nhịp + giật lùi + rung camera nhẹ) ----------
	hit(damage, { crit = false, from = 1, color = 0xfff2a0, knockup = false, guarded = false } = {}) {
		if (this.state === 'victory' || this.state === 'defeat') return
		const token = ++this.actionId
		this.setTelegraphing(false)
		this.setState('hurt')
		const s = this.sprite
		const bs = this.baseScale
		s.setPosition(this.homeX, this.feetY).setAngle(0).setScale(bs)
		const x = s.x
		const cy = this.centerY

		audio.hit(crit)
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_hit`)) {
			s.play(`anim_${this.sheetPrefix}_hit`, true)
		}
		this.vfx.hitstop(crit ? 80 : 65)
		this.vfx.impact(x - from * 14, cy, { crit, color, dir: from })
		this.vfx.playAtlas('hit-spark', x, cy, { scale: crit ? 1.8 : 1.45, tint: color, depth: 17 })
		this.vfx.shake(crit ? 0.01 : 0.0045, crit ? 150 : 95)
		this.vfx.inkSplash(x, cy, crit ? 16 : 9, { color: 0x99121a, accent: 0x0c0e14, speed: crit ? 420 : 290, size: 0.85, dir: from })
		this.vfx.damage(x, this.feetY - this.charHeight - 10, damage, crit)
		if (guarded) this.vfx.skillName(x, this.feetY - this.charHeight - 44, '🛡️ Đỡ đòn (-50%)', '#93c5fd', -from, 'PHÒNG THỦ')

		// Chớp trắng 1-2 nhịp sắc nét chuẩn JRPG
		s.setTintFill(0xffffff)
		this.scene.time.delayedCall(55, () => {
			if (this.actionId !== token) return
			s.clearTint()
			if (crit) {
				this.scene.time.delayedCall(45, () => {
					if (this.actionId !== token) return
					s.setTintFill(0xffffff)
					this.scene.time.delayedCall(45, () => {
						if (this.actionId === token) s.clearTint()
					})
				})
			}
		})

		const kb = from * (crit ? 42 : knockup ? 36 : 24)
		const lift = knockup ? 48 : crit ? 22 : 10
		this.tw(s, { y: this.feetY - lift }, 75, 'Expo.out').then(() => {
			if (this.actionId === token && this.state === 'hurt') this.tw(s, { y: this.feetY }, 165, 'Bounce.out')
		})
		this.scene.tweens.add({
			targets: s,
			x: this.homeX + kb,
			angle: from * (crit ? 18 : 11),
			scaleX: bs * 0.9,
			scaleY: bs * 1.09,
			duration: 75,
			ease: 'Expo.out',
			onComplete: () => {
				if (this.actionId !== token || this.state !== 'hurt') return
				this.scene.tweens.add({
					targets: s,
					x: this.homeX,
					angle: 0,
					scaleX: bs,
					scaleY: bs,
					duration: 170,
					ease: 'Sine.out',
					onComplete: () => {
						if (this.actionId === token && this.state === 'hurt') {
							this.vfx.groundDust(this.homeX, this.feetY, from, 4)
							this.setState('idle')
						}
					},
				})
			},
		})
	}

	// ---------- Knockdown: bị đánh văng ngã xuống sàn rồi tự đứng dậy ----------
	async knockdown(damage, { from = -1, color = 0xff5555, guarded = false } = {}) {
		if (this.state === 'victory' || this.state === 'defeat') return
		const token = ++this.actionId
		this.setTelegraphing(false)
		this.setState('knockdown')
		const s = this.sprite
		if (this.v2Prefix && this.scene.anims.exists(`${this.v2Prefix}_trung_don`)) {
			s.play(`${this.v2Prefix}_trung_don`)
		}
		const x = s.x
		const cy = this.centerY

		audio.hit(true)
		this.vfx.impact(x - from * 12, cy, { crit: false, color, dir: from })
		this.vfx.playAtlas('hit-spark', x, cy, { scale: 1.6, tint: color, depth: 17 })
		this.vfx.shake(0.012, 180)
		this.vfx.inkSplash(x, cy, 16, { color: 0x99121a, accent: 0x0c0e14, speed: 400, size: 0.95, dir: from })
		this.vfx.damage(x, this.feetY - this.charHeight - 10, damage, false)
		if (guarded) this.vfx.skillName(x, this.feetY - this.charHeight - 44, '🛡️ Đỡ đòn (-50%)', '#93c5fd', -from, 'PHÒNG THỦ')

		// Chớp đỏ trắng
		let n = 0
		s.setTintFill(0xff2222)
		this.fxTimer = this.scene.time.addEvent({
			delay: 48,
			repeat: 4,
			callback: () => {
				n++
				if (n >= 5) return s.clearTint()
				s.setTintFill(n % 2 ? 0xffffff : 0xff2222)
			},
		})

		await this.fall(token, from, Phaser.Math.Clamp(damage / 18, 0.7, 1.45))
		if (this.actionId !== token || this.state !== 'knockdown') return
		await this.wait(350)
		if (this.actionId !== token || this.state !== 'knockdown') return
		await this.getUp(token)
		if (this.actionId === token && this.state === 'knockdown') this.setState('idle')
	}

	async fallPosed(token, from, power) {
		const s = this.sprite
		const bs = this.baseScale
		s.setScale(bs)
		await this.arc(token, { x: s.x + from * 18, y: this.feetY, a: from * 8 }, 0, 110, 'Cubic.out')
		if (this.actionId !== token) return
		this.pose(3)
		await this.arc(token, { x: this.homeX + from * 45 * power, y: this.feetY - 8, a: from * 10 }, 95 * power, 340 * Math.sqrt(power))
		if (this.actionId !== token) return
		this.pose(4)
		s.setAngle(0).setScale(bs * 1.05, bs * 0.92)
		audio.knockdown()
		this.vfx.shake(0.012 * power, 180)
		this.vfx.crack(s.x, this.feetY, power)
		this.vfx.groundDust(s.x, this.feetY, from, 16)
		await this.arc(token, { x: s.x + from * 25, y: this.feetY + 6, a: 0 }, 18 * power, 180)
		if (this.actionId === token) s.setScale(bs)
	}

	async fall(token, from, power = 1) {
		const s = this.sprite
		const bs = this.baseScale
		const flat = from * 90
		const groundY = this.feetY - s.width * bs * 0.22
		const x0 = this.homeX - from * (100 - 30 * power)
		if (this.posed) return this.fallPosed(token, from, power)
		s.setScale(bs)
		// 1) khựng người vì trúng đòn
		await this.arc(token, { x: s.x + from * 14, y: this.feetY - 6, a: from * 18 }, 0, 80, 'Cubic.out')
		if (this.actionId !== token) return
		// 2) văng lên, ngả lưng  3) đập đất  4) nảy  5) trượt rồi nằm im
		// thời gian bay suy ra từ độ cao và trọng lực (px/s²)
		const air = (h) => Math.sqrt((8 * h) / 7500) * 1000
		const hops = [[0, flat, 90], [24, flat * 0.93, 30], [38, flat, 8]].map(([dx, a, h]) => [x0 + from * dx * power, a, h * power, air(h * power)])
		for (const [k, [x, a, lift, ms]] of hops.entries()) {
			await this.arc(token, { x, y: groundY, a }, lift, ms)
			if (this.actionId !== token) return
			if (k === 0) {
				audio.knockdown()
				this.vfx.shake(0.012 * power, 180)
				this.vfx.crack(x + from * 90, this.feetY, power)
				s.setScale(bs * 1.04, bs * 0.94)
			} else s.setScale(bs)
			this.vfx.groundDust(x + from * 70, this.feetY, from, k ? 6 : 16)
		}
	}

	// ---------- Victory: vung kiếm lên trời phát sáng ----------
	async victory() {
		this.actionId++
		this.setState('victory')
		const s = this.sprite
		const dir = this.dir
		audio.correct()
		this.vfx.victoryBeam(s.x, this.feetY, this.tint)
		await this.tw(s, { y: this.feetY - 58, angle: -dir * 12, scaleY: this.baseScale * 1.1, scaleX: this.baseScale * 0.94 }, 230, 'Cubic.out')
		await this.tw(s, { y: this.feetY, scaleY: this.baseScale, scaleX: this.baseScale, angle: -dir * 8 }, 220, 'Bounce.out')
		if (this.state !== 'victory') return
		this.vfx.groundDust(s.x, this.feetY, dir, 7)
		this.scene.tweens.add({ targets: s, y: this.feetY - 8, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
		this.fxTimer = this.scene.time.addEvent({
			delay: 160,
			loop: true,
			callback: () => this.vfx.motes(s.x + dir * 24, this.feetY - this.charHeight * 0.9, 3, { color: this.tint, spread: 95 }),
		})
	}

	// ---------- Defeat: nghiêng/hạ thấp, mờ dần kèm hiệu ứng tan biến ----------
	async defeat(deathVfx = 'dark_smoke') {
		const token = ++this.actionId
		this.setTelegraphDanger(false)
		this.setTelegraphing(false)
		this.setState('defeat')
		const s = this.sprite
		const bs = this.baseScale
		audio.wrong()
		if (this.vfx?.playDeathVfx) this.vfx.playDeathVfx(s.x, this.feetY, this.centerY, deathVfx, this.tint)
		if (this.sheetPrefix && this.scene.anims.exists(`anim_${this.sheetPrefix}_death`)) {
			s.setAlpha(1).setAngle(0).setScale(bs).play(`anim_${this.sheetPrefix}_death`, true)
			this.vfx.motes(s.x, this.centerY, 12, { color: this.tint, spread: 70 })
			this.vfx.groundDust(s.x, this.feetY, -this.dir, 8)
			this.vfx.shake(0.006, 120)
			await this.wait(720)
			if (this.actionId !== token) return
			await this.tw(s, { alpha: 0 }, 320, 'Sine.in')
			if (this.actionId !== token) return
			this.setVisible(false)
			return
		}
		s.setTintFill(0xffffff)
		this.scene.time.delayedCall(65, () => {
			if (this.actionId === token) s.clearTint()
		})
		this.vfx.playAtlas('halo', s.x, this.feetY, { scale: 1.1, alpha: 0.72, depth: 15 })
		this.vfx.motes(s.x, this.centerY, 14, { color: this.tint, spread: 80 })
		this.vfx.groundDust(s.x, this.feetY, -this.dir, 8)
		this.vfx.shake(0.006, 120)
		await this.tw(
			s,
			{
				angle: -this.dir * 38,
				y: this.feetY + 14,
				x: this.homeX - this.dir * 18,
				scaleY: bs * 0.72,
				alpha: 0,
			},
			520,
			'Cubic.in'
		)
		if (this.actionId !== token) return
		this.setVisible(false)
	}

	reset() {
		this.actionId++
		this.setTelegraphDanger(false)
		this.setTelegraphing(false)
		this.setState('idle')
	}

	setVisible(visible) {
		this.sprite.setVisible(visible)
		this.shadow.setVisible(visible)
		if (this.elemBadge) this.elemBadge.setVisible(visible)
		if (this.hpBg) this.hpBg.setVisible(visible)
		if (this.hpLagFill) this.hpLagFill.setVisible(visible)
		if (this.hpFill) this.hpFill.setVisible(visible)
		if (this.hpLabel) this.hpLabel.setVisible(visible)
		if (this.nameTag) this.nameTag.setVisible(visible)
		if (this._eqLayers) this._eqLayers.forEach((l) => l.sp?.setVisible(visible))
		if (!visible) {
			if (this.targetArrow) this.targetArrow.setVisible(false)
			if (this.turnRing) this.turnRing.setVisible(false)
			if (this.comboAuraRing) this.comboAuraRing.setVisible(false)
			if (this.shieldGlow) this.shieldGlow.setVisible(false)
			if (this.bossAuraOuter) this.bossAuraOuter.setVisible(false)
			if (this.bossAuraInner) this.bossAuraInner.setVisible(false)
			this.setTelegraphDanger(false)
			this.setTelegraphing(false)
		} else {
			if (this.comboAuraRing && this.comboAuraLevel > 0) this.comboAuraRing.setVisible(true)
			if (this.bossAuraOuter) this.bossAuraOuter.setVisible(Boolean(this.isMoonBoss))
			if (this.bossAuraInner) this.bossAuraInner.setVisible(Boolean(this.isMoonBoss))
		}
	}

	update() {
		if (this.state === 'idle' && this.sheetPrefix && Math.abs(this.sprite.scaleX - this.baseScale) > 0.01) {
			this.sprite.setScale(this.baseScale)
		}
		const r = Phaser.Math.DegToRad(this.sprite.angle)
		this.shadow.x = this.sprite.x + Math.sin(r) * this.charHeight * 0.5
		const lift = Math.max(0, this.feetY - this.sprite.y)
		this.shadow.setScale(Math.max(0.55, 1.45 - lift * 0.008)).setAlpha(Math.max(0.24, 0.72 - lift * 0.005))
		if (this.isMoonBoss && this.bossAuraOuter && this.bossAuraInner && this.sprite.visible) {
			this.bossAuraOuter.setPosition(this.sprite.x, this.feetY + 2)
			this.bossAuraInner.setPosition(this.sprite.x, this.feetY + 2)
		}
		if (this._eqLayers?.length) {
			for (const l of this._eqLayers) {
				if (!l.sp?.active) continue
				l.sp.setPosition(this.sprite.x + l.dx, this.sprite.y + l.dy)
			}
		}
	}
}
