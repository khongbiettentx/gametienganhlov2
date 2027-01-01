// Bộ nướng WalkMask 16px tự động từ ZoneBlueprints (thuần JS — không import Phaser)
import { checkPathConnected } from '../scenes/walkMask.js'

function fillRect(cells, cols, rows, cellSize, rect, val) {
	const c0 = Math.max(0, Math.floor(rect.x / cellSize))
	const r0 = Math.max(0, Math.floor(rect.y / cellSize))
	const c1 = Math.min(cols - 1, Math.floor((rect.x + rect.w - 1) / cellSize))
	const r1 = Math.min(rows - 1, Math.floor((rect.y + rect.h - 1) / cellSize))
	for (let r = r0; r <= r1; r++) {
		const base = r * cols
		for (let c = c0; c <= c1; c++) {
			cells[base + c] = val
		}
	}
}

function fillDisk(cells, cols, rows, cellSize, cx, cy, radiusPx, val) {
	const cr = Math.ceil(radiusPx / cellSize)
	const c0 = Math.floor(cx / cellSize)
	const r0 = Math.floor(cy / cellSize)
	const r2 = radiusPx * radiusPx
	for (let dr = -cr; dr <= cr; dr++) {
		const rr = r0 + dr
		if (rr < 2 || rr >= rows - 2) continue
		for (let dc = -cr; dc <= cr; dc++) {
			const cc = c0 + dc
			if (cc < 2 || cc >= cols - 2) continue
			const wx = (cc + 0.5) * cellSize
			const wy = (rr + 0.5) * cellSize
			if ((wx - cx) * (wx - cx) + (wy - cy) * (wy - cy) <= r2) {
				cells[rr * cols + cc] = val
			}
		}
	}
}

function isInsideAnyRect(x, y, rects = []) {
	for (let i = 0; i < rects.length; i++) {
		const r = rects[i]
		if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return true
	}
	return false
}

export function bakeWalkMaskFromLayout(layout, keepClearPoints = []) {
	const cellSize = 16
	const worldW = layout.worldW
	const worldH = layout.worldH
	const cols = Math.ceil(worldW / cellSize)
	const rows = Math.ceil(worldH / cellSize)
	const cells = new Uint8Array(cols * rows)

	// 1. Nền mặc định đi được, viền ngoài 2 ô chặn
	cells.fill(1)
	for (let c = 0; c < cols; c++) {
		cells[c] = 0
		cells[cols + c] = 0
		cells[(rows - 1) * cols + c] = 0
		cells[(rows - 2) * cols + c] = 0
	}
	for (let r = 0; r < rows; r++) {
		const base = r * cols
		cells[base] = 0
		cells[base + 1] = 0
		cells[base + cols - 1] = 0
		cells[base + cols - 2] = 0
	}

	// 2. Chặn vách đá & sông nước
	for (const cl of layout.cliffRects || []) fillRect(cells, cols, rows, cellSize, cl, 0)
	for (const wt of layout.waterRects || []) fillRect(cells, cols, rows, cellSize, wt, 0)

	// 3. Mở đường, quảng trường và cầu (nới thêm 16px theo hướng Bắc-Nam để nối mượt bờ sông)
	for (const pl of layout.plazas || []) fillRect(cells, cols, rows, cellSize, pl, 1)
	for (const rd of layout.roads || []) fillRect(cells, cols, rows, cellSize, rd, 1)
	for (const br of layout.bridgeRects || []) {
		fillRect(cells, cols, rows, cellSize, { x: br.x, y: br.y - 16, w: br.w, h: br.h + 32 }, 1)
	}

	// 4. Chặn chân đế các công trình lớn, Skill Shrines & solidRects (dành cho map tranh vẽ)
	for (const sr of layout.solidRects || []) fillRect(cells, cols, rows, cellSize, sr, 0)
	const solidActors = [...(layout.blocks || []), ...(layout.skillShrines || [])]
	for (const b of solidActors) {
		if (!b.footprint) continue
		const tooClose = keepClearPoints.some((pt) => Math.hypot(b.x - pt.x, b.y - pt.y) < 92)
		if (tooClose) continue
		const { hw, hh, offsetY = 0 } = b.footprint
		fillRect(cells, cols, rows, cellSize, {
			x: b.x - hw,
			y: b.y + offsetY - hh,
			w: hw * 2,
			h: hh * 2,
		}, 0)
	}

	// 5. Mở vùng tròn an toàn 48px quanh mọi điểm spawn/portal/shrine/NPC/khối tương tác (nếu không chìm giữa nước)
	for (const pt of keepClearPoints) {
		if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue
		const inWater = isInsideAnyRect(pt.x, pt.y, layout.waterRects)
		const onBridge = isInsideAnyRect(pt.x, pt.y, layout.bridgeRects)
		if (inWater && !onBridge) continue
		fillDisk(cells, cols, rows, cellSize, pt.x, pt.y, 48, 1)
	}

	return {
		zone: layout.zoneKey || 'unknown',
		cellSize,
		worldW,
		worldH,
		cols,
		rows,
		cells,
	}
}

export function verifyLayoutConnectivity(mask, origin, targets = []) {
	const failed = []
	for (const t of targets) {
		if (!t) continue
		if (!checkPathConnected(mask, origin.x, origin.y, t.x, t.y)) {
			failed.push(t.id || t.label || `(${t.x},${t.y})`)
		}
	}
	return { ok: failed.length === 0, failed }
}
