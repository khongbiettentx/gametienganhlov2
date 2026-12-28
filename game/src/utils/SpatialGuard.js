// Hệ thống kiểm soát không gian thuần JS — đảm bảo 0 vật thể / cây cối / công trình / cầu / bia đá chạm nhau!

export function distToSegment(px, py, x1, y1, x2, y2) {
	const dx = x2 - x1
	const dy = y2 - y1
	const lenSq = dx * dx + dy * dy
	if (lenSq < 1) return Math.hypot(px - x1, py - y1)
	let t = ((px - x1) * dx + (py - y1) * dy) / lenSq
	t = Math.max(0, Math.min(1, t))
	return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

export default class SpatialGuard {
	constructor() {
		this.items = []
	}

	clear() {
		this.items.length = 0
	}

	reserve(x, y, radius, tag = 'obj') {
		this.items.push({ x, y, radius: Math.max(8, radius), tag })
	}

	canPlace(x, y, radius, margin = 36) {
		for (let i = 0; i < this.items.length; i++) {
			const o = this.items[i]
			const minD = radius + o.radius + margin
			const dx = x - o.x
			const dy = y - o.y
			if (dx * dx + dy * dy < minD * minD) return false
		}
		return true
	}

	findCleanSpot(x, y, radius, margin = 36, maxRings = 6, step = 44) {
		if (this.canPlace(x, y, radius, margin)) return { x, y }
		for (let ring = 1; ring <= maxRings; ring++) {
			const r = ring * step
			const samples = 8 * ring
			for (let i = 0; i < samples; i++) {
				const a = (i / samples) * Math.PI * 2
				const nx = Math.round(x + Math.cos(a) * r)
				const ny = Math.round(y + Math.sin(a) * r)
				if (this.canPlace(nx, ny, radius, margin)) return { x: nx, y: ny }
			}
		}
		return null
	}

	static isNearRoad(x, y, roads = [], clearance = 165) {
		for (let i = 0; i < roads.length; i++) {
			const r = roads[i]
			if (distToSegment(x, y, r[0], r[1], r[2], r[3]) < clearance) return true
		}
		return false
	}

	static isNearRiver(x, y, riverX = null, riverHalfW = 140, bridgeYs = [], clearance = 90) {
		if (riverX == null) return false
		const sway = Math.sin(y * 0.0012) * 180
		const rx = riverX + sway
		if (Math.abs(x - rx) < riverHalfW + clearance) {
			const onBridge = bridgeYs.some((by) => Math.abs(y - by) < 220)
			if (!onBridge) return true
		}
		return false
	}
}
