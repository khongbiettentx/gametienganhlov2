// Điều khiển cảm ứng Mobile/Tablet (Joystick ảo + nút E / F / Shift, tự hiện khi thiết bị chạm hoặc bật trong Cài đặt)
import { isAnyDomModalOpen } from './modalManager.js'

const TOUCH_KEY = 'kktv_touch_mode_v1'

export function getTouchMode() {
	try {
		if (typeof localStorage === 'undefined') return 'auto'
		const v = localStorage.getItem(TOUCH_KEY)
		return ['auto', 'on', 'off'].includes(v) ? v : 'auto'
	} catch {
		return 'auto'
	}
}

export function setTouchMode(mode) {
	const clean = ['auto', 'on', 'off'].includes(mode) ? mode : 'auto'
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(TOUCH_KEY, clean)
	} catch { /* ignore */ }
	if (typeof window !== 'undefined' && window.__kktvSyncTouchControls) window.__kktvSyncTouchControls()
	return clean
}

export function shouldShowTouchControls() {
	const mode = getTouchMode()
	if (mode === 'on') return true
	if (mode === 'off') return false
	if (typeof window === 'undefined') return false
	return Boolean(('ontouchstart' in window) || (navigator?.maxTouchPoints || 0) > 0)
}

export function unmountMobileControls() {
	if (typeof window !== 'undefined') {
		window.__kktvTouchInput = { ix: 0, iy: 0, active: false }
	}
	if (typeof document !== 'undefined') {
		document.getElementById('kktv-touch-root')?.remove()
	}
}

export function mountRotateGuard() {
	if (typeof document === 'undefined') return
	if (document.getElementById('kktv-rotate-guard')) return
	let dismissed = false
	try { dismissed = sessionStorage.getItem('kktv_rotate_dismissed') === '1' } catch { /* ignore */ }
	const guard = document.createElement('div')
	guard.id = 'kktv-rotate-guard'
	if (dismissed) guard.classList.add('dismissed')
	guard.innerHTML = `
		<div class="rotate-card">
			<div class="rotate-ico">📱↻</div>
			<div class="rotate-title">Xoay ngang điện thoại</div>
			<div class="rotate-desc">Game thiết kế theo tỉ lệ 16:9. Hãy xoay ngang máy để khám phá 7 Thế Giới & chiến đấu đẹp nhất!</div>
			<button type="button" class="rotate-skip">Vẫn chơi dọc</button>
		</div>
	`
	guard.querySelector('.rotate-skip')?.addEventListener('click', () => {
		guard.classList.add('dismissed')
		try { sessionStorage.setItem('kktv_rotate_dismissed', '1') } catch { /* ignore */ }
	})
	document.body.appendChild(guard)
}

export function mountMobileControls(scene) {
	if (typeof document === 'undefined') return null
	mountRotateGuard()
	window.__kktvTouchInput = { ix: 0, iy: 0, active: false }

	const syncVisibility = () => {
		const existing = document.getElementById('kktv-touch-root')
		if (!shouldShowTouchControls()) {
			window.__kktvTouchInput.ix = 0
			window.__kktvTouchInput.iy = 0
			window.__kktvTouchInput.active = false
			existing?.remove()
			return
		}
		if (existing) {
			existing.style.display = isAnyDomModalOpen() ? 'none' : ''
			return
		}
		const root = document.createElement('div')
		root.id = 'kktv-touch-root'
		root.className = 'touch-controls-root'
		root.innerHTML = `
			<div class="touch-quick-dock" aria-label="Menu nhanh">
				<button type="button" class="touch-qbtn" data-modal="worldmap" title="Bản đồ">🗺 M</button>
				<button type="button" class="touch-qbtn" data-modal="bag" title="Túi đồ">🎒 I</button>
				<button type="button" class="touch-qbtn" data-modal="skill" title="Kỹ năng">🌟 K</button>
				<button type="button" class="touch-qbtn" data-modal="craft" title="Rèn & Đan">⚒ C</button>
				<button type="button" class="touch-qbtn" data-modal="quests" title="Nhiệm vụ">📜 J</button>
			</div>
			<div class="touch-joy-base" id="kktv-joy-base">
				<div class="touch-joy-knob" id="kktv-joy-knob"></div>
			</div>
			<div class="touch-acts">
				<button type="button" class="touch-act-btn" data-act="interact">💬 E</button>
				<button type="button" class="touch-act-btn" data-act="mount">🐾 R</button>
				<button type="button" class="touch-act-btn" data-act="fly">⚔ F</button>
				<button type="button" class="touch-act-btn" data-act="sprint">⚡ Shift</button>
			</div>
		`
		document.body.appendChild(root)

		const base = root.querySelector('#kktv-joy-base')
		const knob = root.querySelector('#kktv-joy-knob')
		const maxR = 34
		let dragging = false
		let cx = 0
		let cy = 0

		const setKnob = (dx, dy) => {
			const dist = Math.hypot(dx, dy)
			const cl = Math.min(maxR, dist)
			const ang = Math.atan2(dy, dx)
			const ox = dist > 0 ? Math.cos(ang) * cl : 0
			const oy = dist > 0 ? Math.sin(ang) * cl : 0
			knob.style.transform = `translate(${ox}px, ${oy}px)`
			window.__kktvTouchInput.ix = ox / maxR
			window.__kktvTouchInput.iy = oy / maxR
			window.__kktvTouchInput.active = cl > 4
		}

		const resetKnob = () => {
			dragging = false
			knob.style.transform = 'translate(0px, 0px)'
			window.__kktvTouchInput.ix = 0
			window.__kktvTouchInput.iy = 0
			window.__kktvTouchInput.active = false
		}

		base.addEventListener('pointerdown', (e) => {
			e.stopPropagation()
			e.preventDefault()
			dragging = true
			const rect = base.getBoundingClientRect()
			cx = rect.left + rect.width / 2
			cy = rect.top + rect.height / 2
			base.setPointerCapture?.(e.pointerId)
			setKnob(e.clientX - cx, e.clientY - cy)
		})
		base.addEventListener('pointermove', (e) => {
			if (!dragging) return
			e.stopPropagation()
			e.preventDefault()
			setKnob(e.clientX - cx, e.clientY - cy)
		})
		base.addEventListener('pointerup', (e) => { e.stopPropagation(); resetKnob() })
		base.addEventListener('pointercancel', resetKnob)

		root.querySelectorAll('.touch-qbtn').forEach((btn) => {
			btn.addEventListener('pointerdown', (e) => {
				e.stopPropagation()
				e.preventDefault()
				const kind = btn.dataset.modal
				if (kind) window.__kktvOpenModal?.(kind)
			})
		})

		root.querySelectorAll('.touch-act-btn').forEach((btn) => {
			btn.addEventListener('pointerdown', (e) => {
				e.stopPropagation()
				e.preventDefault()
				const act = btn.dataset.act
				if (act === 'interact') scene.triggerNearestInteractable?.()
				else if (act === 'mount') {
					scene.__toggleMountPet?.()
					btn.classList.toggle('active', Boolean(scene.isMountedPet))
				} else if (act === 'fly') {
					if (typeof scene.__toggleFlyingSword === 'function') {
						scene.__toggleFlyingSword()
					} else {
						scene.isFlyingSword = !scene.isFlyingSword
						if (scene.isFlyingSword && scene.isMountedPet) scene.__toggleMountPet?.(false)
						window.__kktvOnboardAdvance?.('fly')
					}
					btn.classList.toggle('active', Boolean(scene.isFlyingSword))
				} else if (act === 'sprint') {
					scene.isSprintingToggle = !scene.isSprintingToggle
					window.__kktvOnboardAdvance?.('fly')
					btn.classList.toggle('active', Boolean(scene.isSprintingToggle))
				}
			})
		})
	}

	window.__kktvSyncTouchControls = syncVisibility
	syncVisibility()
	return syncVisibility
}
