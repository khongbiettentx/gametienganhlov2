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

	setFocusZoom(zoom = 1) {
		if (this._reduceShake) {
			this.targetZoom = 1
			return
		}
		this.targetZoom = Math.max(1.0, Math.min(1.06, Number(zoom) || 1))
	}

	update(dtSec = 0.016, { vx = 0, vy = 0, isFlying = false, focusActive = false } = {}) {
		const cam = this.scene?.cameras?.main
		if (!cam) return
		const dt = Math.max(0, Math.min(0.05, dtSec))

		const maxX = isFlying ? 95 : 68
		const maxY = isFlying ? 28 : 18
		const speedRef = isFlying ? 420 : 255
		const targetOx = Math.max(-maxX, Math.min(maxX, (vx / speedRef) * maxX))
		const targetOy = Math.max(-maxY, Math.min(maxY, (vy / speedRef) * maxY))

		this.offsetX = stepDampedValue(this.offsetX, targetOx, 5.2, dt)
		this.offsetY = stepDampedValue(this.offsetY, targetOy, 5.2, dt)
		cam.setFollowOffset?.(-this.offsetX, -this.offsetY)

		const desiredZ = this._reduceShake ? 1 : (focusActive ? 1.045 : this.targetZoom)
		this.zoom = stepDampedValue(this.zoom, desiredZ, 5.8, dt)
		if (Math.abs(this.zoom - 1) < 0.0006 && desiredZ === 1) {
			this.zoom = 1
		}
		cam.setZoom(this.zoom)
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
	}

	destroy() {
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', this._onSettings)
		this.reset()
	}
}
