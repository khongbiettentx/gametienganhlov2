// Điều khiển Camera thống nhất (Trauma², Recoil hướng đòn, Nghiêng góc kịch tính, Zoom đàn hồi, Look-Ahead 7 thế giới)

function readReduceShake() {
	try {
		if (typeof localStorage === 'undefined') return false
		return Boolean(JSON.parse(localStorage.getItem('kktv_settings_v1') || '{}').reduceShake)
	} catch {
		return false
	}
}

export function stepDampedValue(current, target, lambda, dtSec) {
	const dt = Math.max(0, Math.min(0.05, Number(dtSec) || 0))
	const factor = 1 - Math.exp(-lambda * dt)
	return current + (target - current) * factor
}

// Pure-JS 2D Camera Follow solver (camera-systems skill): deadzone + eased look-ahead + exponential smoothing + zoom-aware view bounds clamp
export function stepFollowCamera2D(state, target, dtSec, cfg = {}) {
	const dt = Math.max(0, Math.min(0.05, Number(dtSec) || 0))
	const rate = Number(cfg.rate ?? 8.0)
	const leadRate = Number(cfg.leadRate ?? 9.0)
	const dzX = Math.max(0, Number(cfg.deadzoneX ?? 36))
	const dzY = Math.max(0, Number(cfg.deadzoneY ?? 24))
	const lookDistX = Number(cfg.lookAheadX ?? 64)
	const lookDistY = Number(cfg.lookAheadY ?? 20)
	const zoom = Math.max(0.5, Number(cfg.zoom ?? 1))
	const viewW = Number(cfg.viewW ?? 1280) / zoom
	const viewH = Number(cfg.viewH ?? 720) / zoom
	const worldW = Number(cfg.worldW ?? 3840)
	const worldH = Number(cfg.worldH ?? 2160)

	let focusX = Number.isFinite(state.focusX) ? state.focusX : target.x
	let focusY = Number.isFinite(state.focusY) ? state.focusY : target.y
	const dx = target.x - focusX
	const dy = target.y - focusY
	if (Math.abs(dx) > dzX) focusX += (Math.abs(dx) - dzX) * Math.sign(dx)
	if (Math.abs(dy) > dzY) focusY += (Math.abs(dy) - dzY) * Math.sign(dy)

	const vx = Number(target.vx || 0)
	const vy = Number(target.vy || 0)
	const spd = Math.hypot(vx, vy)
	const goalLeadX = spd > 12 ? (vx / spd) * lookDistX : 0
	const goalLeadY = spd > 12 ? (vy / spd) * lookDistY : 0

	const leadX = stepDampedValue(Number(state.leadX || 0), goalLeadX, leadRate, dt)
	const leadY = stepDampedValue(Number(state.leadY || 0), goalLeadY, leadRate, dt)

	const desiredX = focusX + leadX
	const desiredY = focusY + leadY
	let camX = stepDampedValue(Number.isFinite(state.camX) ? state.camX : desiredX, desiredX, rate, dt)
	let camY = stepDampedValue(Number.isFinite(state.camY) ? state.camY : desiredY, desiredY, rate, dt)

	// Clamp the visible viewport (not the centre) to the level rectangle, centering if level < view
	const halfW = viewW * 0.5
	const halfH = viewH * 0.5
	camX = worldW <= viewW ? worldW * 0.5 : Math.max(halfW, Math.min(worldW - halfW, camX))
	camY = worldH <= viewH ? worldH * 0.5 : Math.max(halfH, Math.min(worldH - halfH, camY))

	return { focusX, focusY, leadX, leadY, camX, camY }
}

export function computeTraumaOffset(trauma, timeSec, { reduceShake = false, maxOffsetPx = 16, maxTiltRad = 0.015 } = {}) {
	const clamped = Math.max(0, Math.min(1, Number(trauma) || 0))
	const scaled = reduceShake ? clamped * 0.2 : clamped
	const shake = scaled * scaled
	const t = Number(timeSec) || 0
	return {
		x: (Math.sin(t * 53.7) * Math.cos(t * 29.3) * maxOffsetPx * shake) || 0,
		y: (Math.cos(t * 61.1) * Math.sin(t * 37.9) * (maxOffsetPx * 0.72) * shake) || 0,
		rot: (reduceShake ? 0 : Math.sin(t * 41.3) * maxTiltRad * shake) || 0,
		shake: shake || 0,
	}
}

export class BattleCameraController {
	constructor(scene) {
		this.scene = scene
		this.trauma = 0
		this.recoilX = 0
		this.panOffsetX = 0
		this.targetPanOffsetX = 0
		this.tiltRad = 0
		this.targetTiltRad = 0
		this.zoom = 1
		this.targetZoom = 1
		this.zoomHoldMs = 0
		this.tiltHoldMs = 0
		this.elapsed = 0
		this.baseScrollX = 0
		this._appliedScrollX = null
		this._appliedScrollY = 0
		this._reduceShake = readReduceShake()

		this._onSettings = (ev) => {
			this._reduceShake = Boolean(ev?.detail?.reduceShake)
			if (this._reduceShake) {
				this.targetTiltRad = 0
				this.tiltRad = 0
				this.targetZoom = Math.min(this.targetZoom, 1.02)
			}
		}
		if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', this._onSettings)
		scene?.events?.once('shutdown', () => this.destroy())
	}

	setBaseScrollX(x) {
		this.baseScrollX = Number(x) || 0
	}

	setPanOffset(dx) {
		this.targetPanOffsetX = Math.max(-96, Math.min(96, Number(dx) || 0))
	}

	addTrauma(amount = 0.25, { dirX = 0, tilt = 0 } = {}) {
		const a = Math.max(0, Number(amount) || 0)
		this.trauma = Math.min(1, this.trauma + (this._reduceShake ? a * 0.22 : a))
		if (dirX) {
			const recoilAmp = this._reduceShake ? 4 : 18
			this.recoilX = Math.max(-28, Math.min(28, this.recoilX + Math.sign(dirX) * recoilAmp * Math.min(1, a + 0.35)))
		}
		if (tilt && !this._reduceShake) {
			this.targetTiltRad = Math.max(-0.018, Math.min(0.018, tilt))
			this.tiltHoldMs = Math.max(this.tiltHoldMs, 170)
		}
	}

	pulseZoom(zoom = 1.05, holdMs = 140) {
		const maxZ = this._reduceShake ? 1.02 : 1.18
		const clamped = Math.max(1.0, Math.min(maxZ, Number(zoom) || 1))
		if (clamped >= this.targetZoom || this.zoomHoldMs <= 0) {
			this.targetZoom = clamped
			this.zoomHoldMs = Math.max(this.zoomHoldMs, holdMs)
		}
	}

	update(dtSec = 0.016, baseScrollXOverride = null) {
		const cam = this.scene?.cameras?.main
		if (!cam) return
		const dt = Math.max(0, Math.min(0.05, dtSec))
		this.elapsed += dt

		if (typeof baseScrollXOverride === 'number' && !Number.isNaN(baseScrollXOverride)) {
			this.baseScrollX = baseScrollXOverride
		}

		// Decay trauma & timers
		this.trauma = Math.max(0, this.trauma - dt * 2.25)
		if (this.zoomHoldMs > 0) {
			this.zoomHoldMs -= dt * 1000
			if (this.zoomHoldMs <= 0) {
				this.zoomHoldMs = 0
				this.targetZoom = 1
			}
		}
		if (this.tiltHoldMs > 0) {
			this.tiltHoldMs -= dt * 1000
			if (this.tiltHoldMs <= 0) {
				this.tiltHoldMs = 0
				this.targetTiltRad = 0
			}
		}

		// Smooth damped motion
		this.zoom = stepDampedValue(this.zoom, this.targetZoom, this.targetZoom > this.zoom ? 14 : 7.5, dt)
		this.recoilX = stepDampedValue(this.recoilX, 0, 11.5, dt)
		this.panOffsetX = stepDampedValue(this.panOffsetX, this.targetPanOffsetX, 9.5, dt)
		this.tiltRad = stepDampedValue(this.tiltRad, this._reduceShake ? 0 : this.targetTiltRad, 11, dt)

		const sh = computeTraumaOffset(this.trauma, this.elapsed, {
			reduceShake: this._reduceShake,
			maxOffsetPx: 16,
			maxTiltRad: 0.012,
		})

		if (Math.abs(this.zoom - 1) < 0.0005 && this.targetZoom === 1) {
			this.zoom = 1
		}
		cam.setZoom(this.zoom)
		cam.rotation = this._reduceShake ? 0 : (this.tiltRad + sh.rot)

		// Chi ghi scrollX/Y khi co lech de khong can tro tween khac
		const totalOffsetX = this.panOffsetX + this.recoilX + sh.x
		const totalOffsetY = sh.y
		const hasActiveOffset =
			Math.abs(totalOffsetX) > 0.05 ||
			Math.abs(totalOffsetY) > 0.05 ||
			this._appliedScrollX !== null

		if (hasActiveOffset) {
			cam.scrollX = this.baseScrollX + totalOffsetX
			cam.scrollY = totalOffsetY
			if (Math.abs(totalOffsetX) <= 0.05 && Math.abs(totalOffsetY) <= 0.05) {
				cam.scrollX = this.baseScrollX
				cam.scrollY = 0
				this._appliedScrollX = null
				this._appliedScrollY = 0
			} else {
				this._appliedScrollX = cam.scrollX
				this._appliedScrollY = cam.scrollY
			}
		}
	}

	reset() {
		this.trauma = 0
		this.recoilX = 0
		this.panOffsetX = 0
		this.targetPanOffsetX = 0
		this.tiltRad = 0
		this.targetTiltRad = 0
		this.zoom = 1
		this.targetZoom = 1
		this.zoomHoldMs = 0
		this.tiltHoldMs = 0
		this._appliedScrollX = null
		this._appliedScrollY = 0
		const cam = this.scene?.cameras?.main
		if (cam) {
			cam.zoomEffect?.reset?.()
			cam.shakeEffect?.reset?.()
			cam.setZoom(1)
			cam.rotation = 0
			cam.scrollY = 0
			cam.scrollX = this.baseScrollX
		}
	}

	destroy() {
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', this._onSettings)
		this.reset()
	}
}

export class WorldCameraController {
	constructor(scene) {
		this.scene = scene
		this.offsetX = 0
		this.offsetY = 0
		this.zoom = 1
		this.targetZoom = 1
		this.followTarget = null
		this.followCfg = null
		this.followState = { focusX: NaN, focusY: NaN, leadX: 0, leadY: 0, camX: NaN, camY: NaN }
		this._reduceShake = readReduceShake()

		this._onSettings = (ev) => {
			this._reduceShake = Boolean(ev?.detail?.reduceShake)
			if (this._reduceShake) {
				this.targetZoom = 1
				this.zoom = 1
			}
		}
		if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', this._onSettings)
		scene?.events?.once('shutdown', () => this.destroy())
	}

	// Gắn bộ bám mục tiêu 2D độc lập FPS (1 - exp(-rate * dt), deadzone, look-ahead, clamp theo khung nhìn)
	attachFollow(target, { worldW = 3840, worldH = 2160, viewW = 1280, viewH = 720, deadzoneX = 32, deadzoneY = 22, rate = 8.5, leadRate = 7.2 } = {}) {
		this.followTarget = target || null
		this.followCfg = { worldW, worldH, viewW, viewH, deadzoneX, deadzoneY, rate, leadRate }
		const cam = this.scene?.cameras?.main
		cam?.stopFollow?.()
		if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
			this.snapToTarget(target.x, target.y)
		}
	}

	setFocusZoom(zoom = 1) {
		if (this._reduceShake) {
			this.targetZoom = 1
			return
		}
		this.targetZoom = Math.max(1.0, Math.min(1.06, Number(zoom) || 1))
	}

	// Hard-cut sau khi teleport / dịch chuyển để không bị hiệu ứng "bắn ná" (slingshot)
	snapToTarget(x, y) {
		this.offsetX = 0
		this.offsetY = 0
		const cam = this.scene?.cameras?.main
		const sx = Number.isFinite(x) ? x : this.followTarget?.x
		const sy = Number.isFinite(y) ? y : this.followTarget?.y
		if (Number.isFinite(sx) && Number.isFinite(sy)) {
			if (this.followCfg) {
				const st = stepFollowCamera2D(
					{ focusX: sx, focusY: sy, leadX: 0, leadY: 0, camX: sx, camY: sy },
					{ x: sx, y: sy, vx: 0, vy: 0 },
					0,
					{ ...this.followCfg, zoom: this.zoom, lookAheadX: 0, lookAheadY: 0 }
				)
				this.followState = st
				cam?.centerOn?.(st.camX, st.camY)
			} else {
				this.followState = { focusX: sx, focusY: sy, leadX: 0, leadY: 0, camX: sx, camY: sy }
				cam?.setFollowOffset?.(0, 0)
				cam?.centerOn?.(sx, sy)
			}
		} else {
			cam?.setFollowOffset?.(0, 0)
		}
	}

	update(dtSec = 0.016, { vx = 0, vy = 0, isFlying = false, focusActive = false } = {}) {
		const cam = this.scene?.cameras?.main
		if (!cam) return
		const dt = Math.max(0, Math.min(0.05, dtSec))

		const desiredZ = this._reduceShake ? 1 : (focusActive ? 1.042 : this.targetZoom)
		this.zoom = stepDampedValue(this.zoom, desiredZ, 5.8, dt)
		if (Math.abs(this.zoom - 1) < 0.0006 && desiredZ === 1) {
			this.zoom = 1
		}
		cam.setZoom(this.zoom)

		// Tắt look-ahead nếu bật Giảm rung để chống say màn hình
		const maxX = this._reduceShake ? 0 : (isFlying ? 92 : 64)
		const maxY = this._reduceShake ? 0 : (isFlying ? 26 : 18)

		if (this.followTarget && this.followCfg && Number.isFinite(this.followTarget.x) && Number.isFinite(this.followTarget.y)) {
			const next = stepFollowCamera2D(
				this.followState,
				{ x: this.followTarget.x, y: this.followTarget.y, vx, vy },
				dt,
				{
					...this.followCfg,
					viewW: cam.width || this.followCfg.viewW || 1280,
					viewH: cam.height || this.followCfg.viewH || 720,
					zoom: this.zoom,
					lookAheadX: maxX,
					lookAheadY: maxY,
				}
			)
			this.followState = next
			this.offsetX = next.leadX
			this.offsetY = next.leadY
			cam.centerOn?.(next.camX, next.camY)
			return
		}

		// Fallback nếu scene vẫn dùng Phaser startFollow
		const speedRef = isFlying ? 420 : 255
		const deadSpeed = 16
		const targetOx = Math.abs(vx) > deadSpeed ? Math.max(-maxX, Math.min(maxX, (vx / speedRef) * maxX)) : 0
		const targetOy = Math.abs(vy) > deadSpeed ? Math.max(-maxY, Math.min(maxY, (vy / speedRef) * maxY)) : 0

		this.offsetX = stepDampedValue(this.offsetX, targetOx, 6.2, dt)
		this.offsetY = stepDampedValue(this.offsetY, targetOy, 6.2, dt)
		cam.setFollowOffset?.(-this.offsetX, -this.offsetY)
	}

	reset() {
		this.offsetX = 0
		this.offsetY = 0
		this.zoom = 1
		this.targetZoom = 1
		const cam = this.scene?.cameras?.main
		if (cam) {
			cam.setFollowOffset?.(0, 0)
			cam.setZoom(1)
			cam.rotation = 0
		}
		if (this.followTarget && Number.isFinite(this.followTarget.x) && Number.isFinite(this.followTarget.y)) {
			this.snapToTarget(this.followTarget.x, this.followTarget.y)
		}
	}

	destroy() {
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', this._onSettings)
		this.followTarget = null
		this.followCfg = null
		this.reset()
	}
}
