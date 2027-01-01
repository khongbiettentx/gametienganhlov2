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
			if (Math.abs(sx) >= Math.abs(sy) && Math.abs(sx) > 0.1) {
				for (const nudge of [6, -6, 12, -12, 18, -18]) {
					if (isPointWalkable(mask, cx + sx, cy + nudge, padHw, padHh, extraBlockedFn)) {
						const ny = cy + Math.sign(nudge) * Math.min(3, Math.abs(sx))
						if (isPointWalkable(mask, cx, ny, padHw, padHh, extraBlockedFn)) {
							cy = ny
							blockedY = false
							break
						}
					}
				}
			} else if (Math.abs(sy) > 0.1) {
				for (const nudge of [6, -6, 12, -12, 18, -18]) {
					if (isPointWalkable(mask, cx + nudge, cy + sy, padHw, padHh, extraBlockedFn)) {
						const nx = cx + Math.sign(nudge) * Math.min(3, Math.abs(sy))
						if (isPointWalkable(mask, nx, cy, padHw, padHh, extraBlockedFn)) {
							cx = nx
							blockedX = false
							break
						}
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
	const s = worldToCell(mask, x0, y0)
	const g = worldToCell(mask, x1, y1)
	if (!isCellWalkable(mask, s.col, s.row) || !isCellWalkable(mask, g.col, g.row)) return false
	const visited = new Uint8Array(mask.cols * mask.rows)
	const q = [[s.col, s.row]]
	visited[s.row * mask.cols + s.col] = 1
	let qi = 0
	const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
	while (qi < q.length) {
		const [c, r] = q[qi++]
		if (c === g.col && r === g.row) return true
		for (const [dc, dr] of dirs) {
			const nc = c + dc
			const nr = r + dr
			if (!isCellWalkable(mask, nc, nr)) continue
			const idx = nr * mask.cols + nc
			if (visited[idx]) continue
			visited[idx] = 1
			q.push([nc, nr])
		}
	}
	return false
}
