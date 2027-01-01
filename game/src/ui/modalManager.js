// Quản lý ngăn xếp cửa sổ DOM (LIFO) để phím Esc luôn đóng đúng cửa sổ trên cùng
// và khôi phục focus/phím về Phaser canvas (sửa lỗi kẹt phím L/WASD sau khi đóng modal).

const modalStack = []
let escHooked = false
let lastModalEscTs = 0
let registeredGame = null

const FALLBACK_SELECTORS = [
	'.bagmodal',
	'.skmodal',
	'.codex-modal',
	'#worldmap-modal',
	'#npc-dialogue-modal',
	'#kktv-cutscene',
	'#sm-mode-menu',
	'.story-dlg',
	'.lvlup-modal',
	'.revive-modal',
]

export function registerPhaserGame(game) {
	if (game) registeredGame = game
}

export function restoreGameFocus(sceneOrGame = null) {
	try {
		const ae = document.activeElement
		if (ae && typeof ae.blur === 'function' && ae !== document.body) {
			ae.blur()
		}
	} catch { /* ignore */ }

	try {
		const game = sceneOrGame?.game || sceneOrGame?.scene?.game || registeredGame || null
		if (game?.scene?.scenes) {
			for (const s of game.scene.scenes) {
				if (s?.sys?.isActive?.()) {
					s.input?.keyboard?.resetKeys?.()
				}
			}
		} else if (sceneOrGame?.input?.keyboard?.resetKeys) {
			sceneOrGame.input.keyboard.resetKeys()
		}
		const canvas = game?.canvas || document.querySelector('#app canvas')
		if (canvas) {
			if (!canvas.hasAttribute('tabindex')) canvas.setAttribute('tabindex', '-1')
			canvas.focus?.({ preventScroll: true })
		}
	} catch { /* ignore */ }
}

export function isAnyDomModalOpen() {
	if (modalStack.length > 0) return true
	for (const sel of FALLBACK_SELECTORS) {
		const el = document.querySelector(sel)
		if (el && el.isConnected) return true
	}
	return false
}

export function wasModalClosedRecently(ms = 240) {
	return performance.now() - lastModalEscTs < ms
}

function onGlobalEsc(ev) {
	if (ev.key !== 'Escape') return
	// Lọc các phần tử không còn gắn trong DOM
	while (modalStack.length > 0 && modalStack[modalStack.length - 1].isOpen && !modalStack[modalStack.length - 1].isOpen()) {
		modalStack.pop()
	}
	if (modalStack.length === 0) return
	const top = modalStack.pop()
	ev.preventDefault()
	ev.stopImmediatePropagation()
	lastModalEscTs = performance.now()
	try {
		top.closeFn?.()
	} catch (err) {
		console.error('[modalManager] close error:', err)
	}
	try { window.__kktvSyncTouchControls?.() } catch { /* ignore */ }
	restoreGameFocus()
}

function ensureEscHook() {
	if (escHooked) return
	escHooked = true
	window.addEventListener('keydown', onGlobalEsc, true)
}

export function pushModal(id, closeFn, isOpen = null) {
	ensureEscHook()
	const idx = modalStack.findIndex((m) => m.id === id)
	if (idx >= 0) modalStack.splice(idx, 1)
	modalStack.push({ id, closeFn, isOpen })
	try { window.__kktvSyncTouchControls?.() } catch { /* ignore */ }
}

export function popModal(id, sceneOrGame = null) {
	lastModalEscTs = performance.now()
	const idx = modalStack.findIndex((m) => m.id === id)
	if (idx >= 0) modalStack.splice(idx, 1)
	try { window.__kktvSyncTouchControls?.() } catch { /* ignore */ }
	restoreGameFocus(sceneOrGame)
	if (typeof queueMicrotask === 'function') {
		queueMicrotask(() => restoreGameFocus(sceneOrGame))
	}
}
