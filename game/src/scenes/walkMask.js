// Hệ thống Walkable Mask thuần (không import Phaser — kiểm thử trực tiếp được bằng node --test)

export function parseWalkMask(json) {
	if (!json || !Array.isArray(json.grid) || !json.grid.length) return null
	const cellSize = Number(json.cellSize || 32)
	const rows = Number(json.rows || json.grid.length)
	const cols = Number(json.cols || json.grid[0].length)
	const worldW = Number(json.worldW || cols * cellSize)
	const worldH = Number(json.worldH || rows * cellSize)
	const cells = new Uint8Array(cols * rows)
	for (let r = 0; r < rows; r++) {
		const rowStr = json.grid[r] || ''
		const base = r * cols
		for (let c = 0; c < cols; c++) {
			cells[base + c] = rowStr[c] === '1' ? 1 : 0
		}
	}
	return {
		zone: String(json.zone || 'unknown'),
		cellSize,
		worldW,
		worldH,
		cols,
		rows,
		cells,
	}
}

export function worldToCell(mask, x, y) {
	return {
		col: Math.floor(x / mask.cellSize),
		row: Math.floor(y / mask.cellSize),
	}
}

export function isCellWalkable(mask, col, row) {
	if (!mask) return true
	if (col < 0 || col >= mask.cols || row < 0 || row >= mask.rows) return false
	return mask.cells[row * mask.cols + col] === 1
}

export function setCellWalkable(mask, col, row, walkable) {
	if (!mask || col < 0 || col >= mask.cols || row < 0 || row >= mask.rows) return null
	const idx = row * mask.cols + col
	const prev = mask.cells[idx]
	mask.cells[idx] = walkable ? 1 : 0
	return prev
}

export function isPointWalkable(mask, x, y, padHw = 8, padHh = 6, extraBlockedFn = null) {
	if (!mask) return !(extraBlockedFn && extraBlockedFn(x, y, padHw, padHh))
	if (x - padHw < 12 || x + padHw > mask.worldW - 12 || y - padHh < 16 || y + padHh > mask.worldH - 12) return false
	if (extraBlockedFn && extraBlockedFn(x, y, padHw, padHh)) return false
	const cs = mask.cellSize
	return (
		isCellWalkable(mask, Math.floor(x / cs), Math.floor(y / cs)) &&
		isCellWalkable(mask, Math.floor((x - padHw) / cs), Math.floor((y - padHh) / cs)) &&
		isCellWalkable(mask, Math.floor((x + padHw) / cs), Math.floor((y - padHh) / cs)) &&
		isCellWalkable(mask, Math.floor((x - padHw) / cs), Math.floor((y + padHh) / cs)) &&
		isCellWalkable(mask, Math.floor((x + padHw) / cs), Math.floor((y + padHh) / cs))
	)
}

// Sub-step sliding collision: ngăn xuyên mép cầu/lan can ngay cả khi chạy Shift hoặc Ngự Kiếm [F] tốc độ cao
const NUDGE_OFFSETS = [6, -6, 12, -12, 18, -18]

export function slideMoveWithMask(mask, x, y, dx, dy, padHw = 8, padHh = 6, extraBlockedFn = null) {
	if (!mask) return { x: x + dx, y: y + dy, blockedX: false, blockedY: false }
	const maxDist = Math.max(Math.abs(dx), Math.abs(dy))
	if (maxDist < 0.001) return { x, y, blockedX: false, blockedY: false }

	const maxStep = 6
	const steps = Math.max(1, Math.ceil(maxDist / maxStep))
	const sx = dx / steps
	const sy = dy / steps
	let cx = x
	let cy = y
	let blockedX = false
	let blockedY = false

	for (let i = 0; i < steps; i++) {
		if (isPointWalkable(mask, cx + sx, cy + sy, padHw, padHh, extraBlockedFn)) {
			cx += sx
			cy += sy
			continue
		}
		let moved = false
		if (Math.abs(sx) > 0.01 && isPointWalkable(mask, cx + sx, cy, padHw, padHh, extraBlockedFn)) {
			cx += sx
			moved = true
		} else if (Math.abs(sx) > 0.01) {
			blockedX = true
		}
		if (Math.abs(sy) > 0.01 && isPointWalkable(mask, cx, cy + sy, padHw, padHh, extraBlockedFn)) {
			cy += sy
			moved = true
		} else if (Math.abs(sy) > 0.01) {
			blockedY = true
		}
		// Trượt nhẹ khi chạm mép góc/cầu hẹp để đi chéo mượt không bị khựng chết
		if (!moved) {
			const horiz = Math.abs(sx) >= Math.abs(sy)
			const primary = horiz ? sx : sy
			if (Math.abs(primary) > 0.1) {
				const stepAmt = Math.min(3, Math.abs(primary))
				for (let ni = 0; ni < NUDGE_OFFSETS.length; ni++) {
					const nudge = NUDGE_OFFSETS[ni]
					const tx = horiz ? cx + sx : cx + nudge
					const ty = horiz ? cy + nudge : cy + sy
					if (!isPointWalkable(mask, tx, ty, padHw, padHh, extraBlockedFn)) continue
					const nx = horiz ? cx : cx + Math.sign(nudge) * stepAmt
					const ny = horiz ? cy + Math.sign(nudge) * stepAmt : cy
					if (isPointWalkable(mask, nx, ny, padHw, padHh, extraBlockedFn)) {
						cx = nx
						cy = ny
						if (horiz) blockedY = false
						else blockedX = false
						break
					}
				}
			}
		}
	}
	return { x: cx, y: cy, blockedX, blockedY }
}

export function findNearestWalkable(mask, x, y, maxRadiusCells = 24, padHw = 8, padHh = 6) {
	if (!mask || isPointWalkable(mask, x, y, padHw, padHh)) return { x, y }
	const { col, row } = worldToCell(mask, x, y)
	const cs = mask.cellSize
	for (let r = 1; r <= maxRadiusCells; r++) {
		for (let dr = -r; dr <= r; dr++) {
			for (let dc = -r; dc <= r; dc++) {
				if (Math.abs(dr) !== r && Math.abs(dc) !== r) continue
				const nx = (col + dc + 0.5) * cs
				const ny = (row + dr + 0.5) * cs
				if (isPointWalkable(mask, nx, ny, padHw, padHh)) return { x: nx, y: ny }
			}
		}
	}
	return { x, y }
}

export function serializeWalkMask(mask) {
	const grid = []
	for (let r = 0; r < mask.rows; r++) {
		let line = ''
		const base = r * mask.cols
		for (let c = 0; c < mask.cols; c++) {
			line += mask.cells[base + c] === 1 ? '1' : '0'
		}
		grid.push(line)
	}
	return {
		zone: mask.zone,
		cellSize: mask.cellSize,
		worldW: mask.worldW,
		worldH: mask.worldH,
		cols: mask.cols,
		rows: mask.rows,
		grid,
	}
}

export function checkPathConnected(mask, x0, y0, x1, y1) {
	if (!mask) return true
	const cols = mask.cols
	const rows = mask.rows
	const s = worldToCell(mask, x0, y0)
	const g = worldToCell(mask, x1, y1)
	if (!isCellWalkable(mask, s.col, s.row) || !isCellWalkable(mask, g.col, g.row)) return false
	const startIdx = s.row * cols + s.col
	const goalIdx = g.row * cols + g.col
	if (startIdx === goalIdx) return true

	const cells = mask.cells
	const total = cols * rows
	const visited = new Uint8Array(total)
	const queue = new Int32Array(total)
	let head = 0
	let tail = 0
	visited[startIdx] = 1
	queue[tail++] = startIdx

	while (head < tail) {
		const idx = queue[head++]
		const c = idx % cols
		const r = (idx - c) / cols

		if (c + 1 < cols) {
			const ni = idx + 1
			if (cells[ni] === 1 && !visited[ni]) {
				if (ni === goalIdx) return true
				visited[ni] = 1
				queue[tail++] = ni
			}
		}
		if (c > 0) {
			const ni = idx - 1
			if (cells[ni] === 1 && !visited[ni]) {
				if (ni === goalIdx) return true
				visited[ni] = 1
				queue[tail++] = ni
			}
		}
		if (r + 1 < rows) {
			const ni = idx + cols
			if (cells[ni] === 1 && !visited[ni]) {
				if (ni === goalIdx) return true
				visited[ni] = 1
				queue[tail++] = ni
			}
		}
		if (r > 0) {
			const ni = idx - cols
			if (cells[ni] === 1 && !visited[ni]) {
				if (ni === goalIdx) return true
				visited[ni] = 1
				queue[tail++] = ni
			}
		}
	}
	return false
}
