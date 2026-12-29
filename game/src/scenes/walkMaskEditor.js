// Công cụ Debug & Tô Vẽ Walkable Mask trực tiếp bằng phím [F2]
import { isCellWalkable, setCellWalkable, serializeWalkMask, parseWalkMask } from './walkMask.js'

const DRAFT_PREFIX = 'kktv_walkmask_override_'

export function loadWalkMaskOverride(zoneKey) {
	try {
		const raw = localStorage.getItem(DRAFT_PREFIX + zoneKey)
		if (!raw) return null
		const parsed = JSON.parse(raw)
		return parsed && Array.isArray(parsed.grid) ? parsed : null
	} catch {
		return null
	}
}

export function attachWalkMaskEditor(scene, zoneKey, cacheMaskKey) {
	let active = false
	let brushSize = 1
	let dirty = false
	let lastScrollX = -99999
	let lastScrollY = -99999
	let currentStroke = null
	const undoStack = []
	let gfx = null
	let bar = null

	const ensureGfx = () => {
		if (gfx && gfx.active) return gfx
		gfx = scene.add.graphics().setDepth(8900).setVisible(active)
		return gfx
	}

	const redraw = () => {
		if (!active || !scene.walkMask) return
		const g = ensureGfx()
		g.clear()
		const mask = scene.walkMask
		const cs = mask.cellSize
		const cam = scene.cameras.main
		const c0 = Math.max(0, Math.floor((cam.scrollX - cs) / cs))
		const c1 = Math.min(mask.cols - 1, Math.ceil((cam.scrollX + 1280 + cs) / cs))
		const r0 = Math.max(0, Math.floor((cam.scrollY - cs) / cs))
		const r1 = Math.min(mask.rows - 1, Math.ceil((cam.scrollY + 720 + cs) / cs))

		for (let r = r0; r <= r1; r++) {
			for (let c = c0; c <= c1; c++) {
				const ok = isCellWalkable(mask, c, r)
				g.fillStyle(ok ? 0x22c55e : 0xef4444, ok ? 0.30 : 0.42)
				g.fillRect(c * cs, r * cs, cs, cs)
				g.lineStyle(1, ok ? 0x86efac : 0xfca5a5, 0.24)
				g.strokeRect(c * cs, r * cs, cs, cs)
			}
		}
		lastScrollX = Math.round(cam.scrollX)
		lastScrollY = Math.round(cam.scrollY)
		dirty = false
	}

	const buildToolbar = () => {
		document.getElementById('walkmask-editor-bar')?.remove()
		bar = document.createElement('div')
		bar.id = 'walkmask-editor-bar'
		bar.style.cssText = [
			'position:fixed', 'left:50%', 'top:54px', 'transform:translateX(-50%)',
			'z-index:9600', 'display:flex', 'align-items:center', 'gap:6px', 'flex-wrap:wrap',
			'padding:6px 10px', 'border-radius:10px',
			'background:rgba(15,23,42,0.95)', 'border:2px solid #fbbf24',
			'color:#fef3c7', 'font:700 12px "Segoe UI",Arial,sans-serif',
			'box-shadow:0 8px 24px rgba(0,0,0,0.65)', 'pointer-events:auto',
		].join(';')

		const title = document.createElement('span')
		title.textContent = `🗺 WalkMask [F2] · ${zoneKey} · Trái=Đi (Xanh) · Phải=Chặn (Đỏ)`
		bar.append(title)

		const mkBtn = (txt, bg = '#1e293b', onClick) => {
			const b = document.createElement('button')
			b.type = 'button'
			b.textContent = txt
			b.style.cssText = `padding:4px 8px;border-radius:6px;border:1.5px solid #94a3b8;background:${bg};color:#f8fafc;font:700 11.5px inherit;cursor:pointer;`
			b.addEventListener('pointerdown', (e) => e.stopPropagation())
			b.addEventListener('click', (e) => {
				e.stopPropagation()
				onClick(b)
			})
			return b
		}

		const brushBtns = []
		const syncBrushBtns = () => {
			brushBtns.forEach(({ sz, b }) => {
				b.style.borderColor = brushSize === sz ? '#fde047' : '#64748b'
				b.style.background = brushSize === sz ? '#78350f' : '#1e293b'
			})
		}
		for (const sz of [1, 2, 3]) {
			const b = mkBtn(`${sz}×${sz}`, '#1e293b', () => {
				brushSize = sz
				syncBrushBtns()
			})
			brushBtns.push({ sz, b })
			bar.append(b)
		}
		syncBrushBtns()

		bar.append(mkBtn('↩ Hoàn tác', '#334155', () => {
			const last = undoStack.pop()
			if (!last || !scene.walkMask) return
			for (const [col, row, prev] of last) {
				setCellWalkable(scene.walkMask, col, row, prev === 1)
			}
			dirty = true
			redraw()
		}))

		bar.append(mkBtn('💾 Lưu nháp', '#065f46', () => {
			if (!scene.walkMask) return
			const json = JSON.stringify(serializeWalkMask(scene.walkMask))
			try {
				localStorage.setItem(DRAFT_PREFIX + zoneKey, json)
				scene.showNotice?.(`💾 Đã lưu nháp WalkMask (${zoneKey}) vào trình duyệt!`)
			} catch (err) {
				console.error('[WalkMaskEditor] Save draft failed:', err)
			}
		}))

		bar.append(mkBtn('📥 Xuất JSON', '#1d4ed8', () => {
			if (!scene.walkMask) return
			const payload = JSON.stringify(serializeWalkMask(scene.walkMask))
			try { navigator.clipboard?.writeText?.(payload)?.catch?.(() => {}) } catch { /* ignore */ }
			const blob = new Blob([payload], { type: 'application/json' })
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `walkmask_${zoneKey}.json`
			document.body.appendChild(a)
			a.click()
			a.remove()
			setTimeout(() => URL.revokeObjectURL(url), 1000)
			scene.showNotice?.(`📥 Đã xuất walkmask_${zoneKey}.json!`)
		}))

		bar.append(mkBtn('🔄 Reset gốc', '#7f1d1d', () => {
			localStorage.removeItem(DRAFT_PREFIX + zoneKey)
			const orig = scene.cache.json.get(cacheMaskKey)
			if (orig) {
				scene.walkMask = parseWalkMask(orig)
				undoStack.length = 0
				dirty = true
				redraw()
				scene.showNotice?.(`🔄 Đã khôi phục WalkMask gốc (${zoneKey})`)
			}
		}))

		bar.append(mkBtn('✖ Đóng', '#0f172a', () => setActive(false)))
		document.body.appendChild(bar)
	}

	const paintAtPointer = (pointer) => {
		if (!active || !scene.walkMask) return
		const isLeft = pointer.leftButtonDown() || pointer.button === 0
		const isRight = pointer.rightButtonDown() || pointer.button === 2
		if (!isLeft && !isRight) return
		const walkable = !isRight
		const wp = scene.cameras.main.getWorldPoint(pointer.x, pointer.y)
		const cs = scene.walkMask.cellSize
		const baseCol = Math.floor(wp.x / cs)
		const baseRow = Math.floor(wp.y / cs)
		const half = Math.floor(brushSize / 2)
		if (!currentStroke) currentStroke = []
		let changed = false
		for (let dr = -half; dr < brushSize - half; dr++) {
			for (let dc = -half; dc < brushSize - half; dc++) {
				const c = baseCol + dc
				const r = baseRow + dr
				const prev = setCellWalkable(scene.walkMask, c, r, walkable)
				if (prev !== null && prev !== (walkable ? 1 : 0)) {
					currentStroke.push([c, r, prev])
					changed = true
				}
			}
		}
		if (changed) dirty = true
	}

	const setActive = (next) => {
		active = Boolean(next)
		scene.__walkMaskDebugActive = active
		if (active) {
			scene.input.mouse?.disableContextMenu?.()
			ensureGfx().setVisible(true)
			buildToolbar()
			dirty = true
			redraw()
		} else {
			gfx?.setVisible(false)
			bar?.remove()
			bar = null
			currentStroke = null
		}
	}

	const onToggleKey = () => setActive(!active)
	const onPointerDown = (pointer) => {
		if (!active) return
		const t = pointer.event?.target
		if (t && bar?.contains?.(t)) return
		currentStroke = []
		paintAtPointer(pointer)
		redraw()
	}
	const onPointerMove = (pointer) => {
		if (!active || !pointer.isDown) return
		const t = pointer.event?.target
		if (t && bar?.contains?.(t)) return
		paintAtPointer(pointer)
	}
	const onPointerUp = () => {
		if (currentStroke && currentStroke.length) {
			undoStack.push(currentStroke)
			if (undoStack.length > 40) undoStack.shift()
		}
		currentStroke = null
	}
	const onUpdate = () => {
		if (!active) return
		const cam = scene.cameras.main
		if (dirty || Math.abs(Math.round(cam.scrollX) - lastScrollX) > 16 || Math.abs(Math.round(cam.scrollY) - lastScrollY) > 16) {
			redraw()
		}
	}

	scene.toggleWalkMaskDebug = () => setActive(!active)
	scene.input.keyboard.on('keydown-F2', onToggleKey)
	scene.input.on('pointerdown', onPointerDown)
	scene.input.on('pointermove', onPointerMove)
	scene.input.on('pointerup', onPointerUp)
	scene.events.on('update', onUpdate)

	scene.events.once('shutdown', () => {
		scene.input.keyboard.off('keydown-F2', onToggleKey)
		scene.input.off('pointerdown', onPointerDown)
		scene.input.off('pointermove', onPointerMove)
		scene.input.off('pointerup', onPointerUp)
		scene.events.off('update', onUpdate)
		bar?.remove()
		bar = null
		gfx?.destroy?.()
		gfx = null
	})
}
