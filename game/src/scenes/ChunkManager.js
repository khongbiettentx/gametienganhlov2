// Hệ thống Chunk Streaming cho Thế Giới Mở 16.384 × 12.288 px (16 × 12 = 192 chunks, mỗi chunk 1024×1024 px = 32×32 tiles)
// Tái cấu trúc theo 4 quy luật bố cục Khế Linh Đạo:
//   - Nền cỏ/đất/tuyết đồng nhất SẠCH SẼ (XÓA bỏ hoàn toàn nhiễu loang lổ vá vụn).
//   - Sân gạch/đá hình chữ nhật bo viền sắc nét (courtyards + portalPlazas) chừa lối mở tại giao điểm đường trục.
//   - Đường trục vuông góc liên thông rộng 144px (roads).
//   - Sông dọc trong xanh thẳng gọn (±10px gợn bờ) + cầu đá đối xứng bắc qua.
//   - Hàng cây/tre/đá đóng khung dày vừa phải quanh mép ngoài các sân (framing rim), không va chạm & không che lối đi.
import { addContactShadow } from './MapNavigation.js'
import { getZonePortalPlazas } from '../data/subzones.js'

export const OW_WORLD_W = 16384
export const OW_WORLD_H = 12288
export const CHUNK_SIZE = 1024
export const TILE_SIZE = 32
export const CHUNK_TILES = CHUNK_SIZE / TILE_SIZE // 32
export const CHUNKS_X = OW_WORLD_W / CHUNK_SIZE // 16
export const CHUNKS_Y = OW_WORLD_H / CHUNK_SIZE // 12
export const TOTAL_CHUNKS = CHUNKS_X * CHUNKS_Y // 192

function hashSeed(a, b, c) {
	let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0
	h = (h ^ (h >>> 13)) * 1274126177
	return (h ^ (h >>> 16)) >>> 0
}

function mulberry32(seed) {
	let s = seed >>> 0
	return () => {
		s = (s + 0x6d2b79f5) | 0
		let t = Math.imul(s ^ (s >>> 15), 1 | s)
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

function distToSegment(px, py, x1, y1, x2, y2) {
	const dx = x2 - x1
	const dy = y2 - y1
	const lenSq = dx * dx + dy * dy
	if (lenSq < 1) return Math.hypot(px - x1, py - y1)
	let t = ((px - x1) * dx + (py - y1) * dy) / lenSq
	t = Math.max(0, Math.min(1, t))
	return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

const ZONE_GROUND_FLORA = {
	son_mon: { edgeGrass: [0x587a3d, 0x6f964e], flowers: [0xfef08a, 0xfbcfe8, 0xffffff], moss: 0x4d6b3c, feather: 0x6e8554 },
	truc_lam: { edgeGrass: [0x3d6e42, 0x528a54], flowers: [0xfde68a, 0xe9d5ff, 0xf0fdf4], moss: 0x2d5434, feather: 0x4a7048 },
	tang_kinh_cac: { edgeGrass: [0x7c5b34, 0x997343], flowers: [0xfde68a, 0xfed7aa, 0xfef9c3], moss: 0x5e4228, feather: 0x735233 },
	tuyet_son: { edgeGrass: [0xb8d4e8, 0xdbeafe], flowers: [0xe0f2fe, 0xffffff, 0xc7d2fe], moss: 0x64748b, feather: 0x94a3b8 },
	ma_vuc: { edgeGrass: [0x5c2b29, 0x7c2d12], flowers: [0xfb923c, 0xf87171, 0xc084fc], moss: 0x3b1f22, feather: 0x4a2525 },
	thien_gioi: { edgeGrass: [0xcbe5da, 0xe2efe9], flowers: [0xfbcfe8, 0xfef08a, 0xffffff], moss: 0x86a89c, feather: 0x9ec2b8 },
}

export default class ChunkManager {
	constructor(scene, cfg) {
		this.scene = scene
		this.zoneKey = cfg.zoneKey || 'son_mon'
		this.seed = cfg.seed || 101
		this.tilesetKey = cfg.tilesetKey
		this.tiles = cfg.tiles || { base: 0, alt: 0, road: 1, plaza: 2, water: 4, bank: 5 }
		this.floraKeys = (cfg.floraKeys || []).filter((k) => scene.textures.exists(k) && !/rock|pillar|crystal|pebble|boulder|bones|snow_lg|snow_md/i.test(k))
		const rawCliffs = Array.isArray(cfg.cliffKeys) && cfg.cliffKeys.length ? cfg.cliffKeys : (cfg.cliffKey ? [cfg.cliffKey] : [])
		this.cliffKeys = rawCliffs.filter((k) => scene.textures.exists(k))
		this.cliffKey = this.cliffKeys[0] || null
		this.subzones = cfg.subzones || []
		this.courtyards = (cfg.courtyards && cfg.courtyards.length)
			? cfg.courtyards
			: this.subzones.filter((s) => s.courtyard).map((s, idx) => ({
				id: s.id,
				...s.courtyard,
				medallion: idx === 0 && s.teleport ? { x: s.teleport.x, y: s.teleport.y } : null,
			}))
		this.portalPlazas = (cfg.portalPlazas && cfg.portalPlazas.length) ? cfg.portalPlazas : getZonePortalPlazas(this.zoneKey)
		this.allPlazas = [...this.courtyards, ...this.portalPlazas]
		this.roads = cfg.roads || [] // [[x1, y1, x2, y2], ...]
		this.roadHalfW = cfg.roadHalfW ?? 72 // 144px wide avenue
		this.estateBounds = cfg.estateBounds || { x0: 3456, y0: 3648, x1: 9344, y1: 8000 }
		this.curbColor = cfg.curbColor ?? 0x8a795d
		this.curbOuterColor = cfg.curbOuterColor ?? 0x4b5c34

		// Support multi-river array (backward compatible with legacy single riverX)
		if (Array.isArray(cfg.rivers) && cfg.rivers.length) {
			this.rivers = cfg.rivers.map((r) => ({
				x: r.x,
				halfW: r.halfW ?? 88,
				bridgeYs: r.bridgeYs || [],
				bridgeKey: (r.bridgeKey && scene.textures.exists(r.bridgeKey)) ? r.bridgeKey : 'ow_bridge_grand',
				bridgeScale: r.bridgeScale ?? 1.08,
				bridgeLanternKey: (r.bridgeLanternKey && scene.textures.exists(r.bridgeLanternKey)) ? r.bridgeLanternKey : null,
				waterStyle: r.waterStyle || 'tile',
			}))
		} else if (cfg.riverX != null) {
			this.rivers = [{
				x: cfg.riverX,
				halfW: cfg.riverHalfW ?? 110,
				bridgeYs: cfg.bridgeYs || [],
				bridgeKey: (cfg.bridgeKey && scene.textures.exists(cfg.bridgeKey)) ? cfg.bridgeKey : 'ow_bridge_grand',
				bridgeScale: cfg.bridgeScale ?? 1.35,
				bridgeLanternKey: (cfg.bridgeLanternKey && scene.textures.exists(cfg.bridgeLanternKey)) ? cfg.bridgeLanternKey : null,
				waterStyle: cfg.waterStyle || 'tile',
			}]
		} else {
			this.rivers = []
		}

		this.exclusions = Array.isArray(cfg.exclusions) ? cfg.exclusions : []
		this.ridgeLines = cfg.ridgeLines || []
		this.density = cfg.density ?? 12
		this.activeChunks = new Map()
		this.lastCx = -999
		this.lastCy = -999
		this.activeCount = 0

		this.onUpdate = () => this.updateForTarget(scene.player || scene.cameras.main.midPoint)
		scene.events.on('update', this.onUpdate)
		scene.events.once('shutdown', () => this.destroy())
		this.updateForTarget(cfg.initialPos || scene.player || { x: 4704, y: 5824 }, true)
	}

	riverCenterX(river, wy) {
		if (this.zoneKey === 'truc_lam') {
			return river.x + Math.sin(wy * 0.0020) * 16 + Math.sin(wy * 0.0046) * 7
		}
		return river.x + Math.sin(wy * 0.0022) * 10
	}

	isOnRoad(wx, wy, pad = null) {
		const p = pad ?? this.roadHalfW
		for (let i = 0; i < this.roads.length; i++) {
			const r = this.roads[i]
			if (distToSegment(wx, wy, r[0], r[1], r[2], r[3]) <= p) return true
		}
		return false
	}

	isInCourtyard(wx, wy, pad = 0) {
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (wx >= c.x0 - pad && wx <= c.x1 + pad && wy >= c.y0 - pad && wy <= c.y1 + pad) return true
		}
		return false
	}

	distToNearestCourtyardEdge(wx, wy) {
		let best = Infinity
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			const dx = Math.max(c.x0 - wx, 0, wx - c.x1)
			const dy = Math.max(c.y0 - wy, 0, wy - c.y1)
			const d = Math.hypot(dx, dy)
			if (d < best) best = d
		}
		return best
	}

	distOutsideEstate(wx, wy) {
		const b = this.estateBounds
		const dx = Math.max(b.x0 - wx, 0, wx - b.x1)
		const dy = Math.max(b.y0 - wy, 0, wy - b.y1)
		return Math.hypot(dx, dy)
	}

	isInPlaza(wx, wy, pad = 420) {
		if (this.allPlazas.length) return this.isInCourtyard(wx, wy, Math.min(pad, 64))
		for (const sz of this.subzones) {
			const tx = sz.teleport?.x
			const ty = sz.teleport?.y
			if (tx != null && Math.hypot(wx - tx, wy - ty) <= pad) return true
		}
		return false
	}

	isOnBridge(wx, wy) {
		for (const river of this.rivers) {
			const rx = this.riverCenterX(river, wy)
			if (Math.abs(wx - rx) <= river.halfW + 76 && river.bridgeYs.some((by) => Math.abs(wy - by) <= 56)) {
				return true
			}
		}
		return false
	}

	isInRiver(wx, wy, extra = 0) {
		for (const river of this.rivers) {
			const rx = this.riverCenterX(river, wy)
			if (Math.abs(wx - rx) <= river.halfW + extra) {
				if (!river.bridgeYs.some((by) => Math.abs(wy - by) <= 44)) return true
			}
		}
		return false
	}

	isBlockedByRiver(x, y, hw = 18, hh = 10) {
		for (const river of this.rivers) {
			const rx = this.riverCenterX(river, y)
			if (Math.abs(x - rx) < river.halfW + hw) {
				const onBridge = river.bridgeYs.some((by) => Math.abs(y - by) <= 48 - Math.min(8, hh * 0.4))
				if (!onBridge) return true
			}
		}
		return false
	}

	isNearBridge(wx, wy, pad = 160) {
		for (const river of this.rivers) {
			for (const by of river.bridgeYs) {
				const rx = this.riverCenterX(river, by)
				if (Math.abs(wx - rx) <= river.halfW + pad && Math.abs(wy - by) <= 176) return true
			}
		}
		return false
	}

	isExcluded(wx, wy, extra = 64) {
		for (let i = 0; i < this.exclusions.length; i++) {
			const ex = this.exclusions[i]
			const r = (ex.r || 90) + extra
			const dx = wx - ex.x
			const dy = wy - ex.y
			if (dx * dx + dy * dy < r * r) return true
		}
		return false
	}

	isOnRidge(wx, wy, pad = 80) {
		if (this.isOnRoad(wx, wy, 130) || this.isInCourtyard(wx, wy, 90) || this.isNearBridge(wx, wy, 180) || this.isExcluded(wx, wy, 90)) return false
		for (const rg of this.ridgeLines) {
			if (distToSegment(wx, wy, rg[0], rg[1], rg[2], rg[3]) <= pad) return true
		}
		return false
	}

	getTileIdAt(wx, wy) {
		if (this.zoneKey === 'truc_lam') {
			// 1. Nền tile chỉ dùng 3 sắc độ cỏ rêu/lá trúc đồng điệu (0, 1, 2) + nước 4 lùi sâu bên trong dải bờ cong vẽ mượt
			//    => XÓA 100% mọi vết bậc thang/đường cắt 32×32 cứng trên toàn bản đồ Trúc Lâm!
			for (const river of this.rivers) {
				const rx = this.riverCenterX(river, wy)
				const modHw = river.halfW + Math.sin(wy * 0.009) * 10 + Math.cos(wy * 0.019) * 5
				if (Math.abs(wx - rx) <= Math.max(24, modHw - 12)) return this.tiles.water
			}
			const f1 = Math.sin(wx * 0.0045 + wy * 0.0031) * Math.cos(wy * 0.0042 - wx * 0.0023)
			const f2 = (hashSeed(this.seed + 31, Math.floor(wx / 64), Math.floor(wy / 64)) % 100) / 100
			if (f1 > 0.28 || (f1 > 0.08 && f2 > 0.68)) return this.tiles.leaf ?? 2
			if (f1 < -0.18 || f2 < 0.34) return this.tiles.alt ?? 1
			return this.tiles.base
		}

		// 1. Sông dọc thẳng gọn có bờ — LUÔN chảy liên tục NGAY DƯỚI mọi cây cầu (không ngắt nước dưới cầu!)
		for (const river of this.rivers) {
			const rx = this.riverCenterX(river, wy)
			const distR = Math.abs(wx - rx)
			if (distR <= river.halfW) return this.tiles.water
			if (distR <= river.halfW + 32) return this.tiles.bank
		}

		// 2. Sân gạch/đá hình chữ nhật bo viền sắc nét (chừa ô trống tại giao điểm đường trục)
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (wx >= c.x0 && wx <= c.x1 && wy >= c.y0 && wy <= c.y1) {
				if (c.medallion && this.tiles.plazaCenter != null) {
					if (Math.abs(wx - c.medallion.x) <= 48 && Math.abs(wy - c.medallion.y) <= 48) {
						return this.tiles.plazaCenter
					}
				}
				const onRim = (wx - c.x0 < 32 || c.x1 - wx < 32 || wy - c.y0 < 32 || c.y1 - wy < 32)
				if (onRim && this.tiles.plazaBorder != null && !this.isOnRoad(wx, wy, this.roadHalfW - 4)) {
					return this.tiles.plazaBorder
				}
				return this.tiles.plaza
			}
		}

		// 3. Đường trục vuông góc liền mạch (rộng 144px, không đứt đoạn, không nhiễu lỗ)
		if (this.isOnRoad(wx, wy, this.roadHalfW)) {
			return this.tiles.road
		}

		// 4. Nền cỏ / đất / tuyết đồng nhất SẠCH SẼ (không vá vụn)
		return this.tiles.base
	}

	drawTrucLamOrganicOverlays(originX, originY) {
		const g = this.scene.add.graphics().setDepth(2.6)
		const cx0 = originX
		const cy0 = originY
		const cx1 = originX + CHUNK_SIZE
		const cy1 = originY + CHUNK_SIZE
		const rng = mulberry32(hashSeed(this.seed + 8821, originX >> 10, originY >> 10))

		// 1. Mảng rêu đậm, đất ẩm, thảm lá trúc rụng & đá cuội nhỏ theo cụm
		for (let i = 0; i < 36; i++) {
			const bx = cx0 + 32 + rng() * (CHUNK_SIZE - 64)
			const by = cy0 + 32 + rng() * (CHUNK_SIZE - 64)
			if (this.isInRiver(bx, by, 38)) continue
			const kind = rng()
			if (kind < 0.36) {
				// Mảng đất ẩm & rêu xanh ngọc dịu
				const rx = 28 + rng() * 34
				const ry = 18 + rng() * 20
				g.fillStyle(rng() < 0.5 ? 0x3b5741 : 0x5c5340, 0.20 + rng() * 0.14)
				g.fillEllipse(bx, by, rx * 2, ry * 2)
			} else if (kind < 0.72) {
				// Cụm lá trúc rụng vàng-lục
				const n = 5 + Math.floor(rng() * 6)
				for (let k = 0; k < n; k++) {
					const lx = bx + (rng() - 0.5) * 58
					const ly = by + (rng() - 0.5) * 34
					g.fillStyle(k % 2 ? 0xa59a5c : 0x86814d, 0.62)
					g.fillEllipse(lx, ly, 6 + rng() * 4, 2.5)
				}
			} else {
				// Cụm cỏ mềm + đá cuội + hoa dại vàng/trắng
				for (let k = 0; k < 4; k++) {
					g.fillStyle(k % 2 ? 0x4b7048 : 0x628a58, 0.54)
					g.fillRect(bx + (rng() - 0.5) * 38, by + (rng() - 0.5) * 24, 3, 5 + rng() * 3)
				}
				if (rng() < 0.62) {
					const fc = rng() < 0.5 ? 0xfef08a : 0xf8faf0
					g.fillStyle(fc, 0.84)
					g.fillCircle(bx + (rng() - 0.5) * 26, by + (rng() - 0.5) * 16, 2.1)
				}
				if (rng() < 0.45) {
					g.fillStyle(0x7c857d, 0.75)
					g.fillEllipse(bx + (rng() - 0.5) * 22, by + (rng() - 0.5) * 14, 6, 4)
				}
			}
		}

		// 1b. Sân làng/phân khu đất nện ấm bo tròn viền mờ (4 lớp feathered alpha, KHÔNG cắt ô 32×32!)
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (c.x1 < cx0 - 80 || c.x0 > cx1 + 80 || c.y1 < cy0 - 80 || c.y0 > cy1 + 80) continue
			const w = c.x1 - c.x0
			const h = c.y1 - c.y0
			const passes = [
				{ inset: -16, rad: 112, col: 0x5b6a48, a: 0.22 },
				{ inset: 12, rad: 100, col: 0x756c4e, a: 0.38 },
				{ inset: 38, rad: 88, col: 0x8c7c5d, a: 0.62 },
				{ inset: 66, rad: 76, col: 0x9b8a6a, a: 0.42 },
			]
			for (const p of passes) {
				const rw = Math.max(40, w - p.inset * 2)
				const rh = Math.max(40, h - p.inset * 2)
				g.fillStyle(p.col, p.a)
				g.fillRoundedRect(c.x0 + p.inset, c.y0 + p.inset, rw, rh, Math.min(p.rad, rw * 0.45, rh * 0.45))
			}
			// Bụi rêu, đá cuội & lá rụng mềm rải quanh viền sân
			for (let k = 0; k < 22; k++) {
				const side = k % 4
				const sx = side < 2 ? c.x0 + 28 + rng() * Math.max(10, w - 56) : (side === 2 ? c.x0 + 18 + rng() * 32 : c.x1 - 50 + rng() * 32)
				const sy = side >= 2 ? c.y0 + 28 + rng() * Math.max(10, h - 56) : (side === 0 ? c.y0 + 16 + rng() * 30 : c.y1 - 46 + rng() * 30)
				if (sx < cx0 - 20 || sx > cx1 + 20 || sy < cy0 - 20 || sy > cy1 + 20) continue
				g.fillStyle(k % 3 === 0 ? 0x4e7048 : (k % 3 === 1 ? 0x7f887d : 0xa59a5c), 0.44)
				g.fillEllipse(sx, sy, 14 + rng() * 14, 8 + rng() * 7)
			}
		}

		// 2. Đường mòn đất uốn lượn viền mờ (feathered alpha) nối 7 tiểu khu Trúc Lâm — XÓA đường cắt vuông!
		const trailSegs = [
			...this.roads,
			[4512, 5792, 5860, 6540], // Ngoại Vi → Cầu gỗ hỏng
			[5860, 6540, 6464, 7200], // Cầu gỗ hỏng → Đầm Sương
			[6496, 5824, 6940, 7340], // Suối Thanh Tuyền → Hang Yêu Thú
			[6464, 7200, 7920, 7320], // Đầm Sương → Bãi Đá Linh
			[7920, 7320, 8384, 5792], // Bãi Đá Linh → Miếu Cổ
			[6400, 4544, 5220, 4780], // Rừng Trúc Sâu → Động Phủ Vô Danh
			[4512, 5792, 5220, 4780], // Ngoại Vi → Động Phủ Vô Danh
		]
		for (let si = 0; si < trailSegs.length; si++) {
			const [x1, y1, x2, y2] = trailSegs[si]
			const minX = Math.min(x1, x2) - 160
			const maxX = Math.max(x1, x2) + 160
			const minY = Math.min(y1, y2) - 160
			const maxY = Math.max(y1, y2) + 160
			if (maxX < cx0 || minX > cx1 || maxY < cy0 || minY > cy1) continue
			const dx = x2 - x1
			const dy = y2 - y1
			const len = Math.max(1, Math.hypot(dx, dy))
			const nx = -dy / len
			const ny = dx / len
			const steps = Math.max(8, Math.ceil(len / 72))
			const pts = []
			for (let k = 0; k <= steps; k++) {
				const t = k / steps
				const bx = x1 + dx * t
				const by = y1 + dy * t
				// Giảm độ uốn gần cầu để đi đúng tâm cầu!
				let taper = Math.sin(t * Math.PI)
				for (const rv of this.rivers) {
					if (Math.abs(bx - rv.x) < rv.halfW + 130) taper *= 0.15
				}
				const sway = (Math.sin(t * Math.PI * 2 + si * 1.7) * 18 + Math.cos(t * Math.PI * 3 + si * 0.9) * 9) * taper
				pts.push({ x: bx + nx * sway, y: by + ny * sway })
			}
			const strokeW = (w, col, a) => {
				g.lineStyle(w, col, a)
				g.beginPath()
				g.moveTo(pts[0].x, pts[0].y)
				for (let k = 1; k < pts.length; k++) g.lineTo(pts[k].x, pts[k].y)
				g.strokePath()
			}
			const isMain = si < this.roads.length
			strokeW(isMain ? 142 : 96, 0x4b6342, 0.22)
			strokeW(isMain ? 114 : 74, 0x6d6148, 0.42)
			strokeW(isMain ? 86 : 52, 0x8d7b5c, 0.78)
			strokeW(isMain ? 52 : 30, 0xa2906f, 0.54)
			// Cỏ, lá rụng & đá cuội nhỏ mọc chen mép đường mòn
			for (let k = 1; k < pts.length; k++) {
				const p = pts[k]
				if (p.x < cx0 - 60 || p.x > cx1 + 60 || p.y < cy0 - 60 || p.y > cy1 + 60) continue
				if (this.isInRiver(p.x, p.y, 18)) continue
				const edgeOff = (isMain ? 48 : 30)
				for (const side of [-1, 1]) {
					const ex = p.x + nx * side * (edgeOff + (rng() - 0.5) * 16)
					const ey = p.y + ny * side * (edgeOff + (rng() - 0.5) * 16)
					g.fillStyle(rng() < 0.6 ? 0x486e46 : 0x648b58, 0.66)
					g.fillRect(ex, ey, 4, 5)
					if (rng() < 0.4) {
						g.fillStyle(0xa69b5c, 0.64)
						g.fillEllipse(ex + (rng() - 0.5) * 10, ey + (rng() - 0.5) * 8, 6, 2.5)
					}
				}
			}
		}

		// 3. Viền mềm hữu cơ quanh sân làng (xóa hẳn góc vuông cứng!)
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (c.x1 < cx0 - 48 || c.x0 > cx1 + 48 || c.y1 < cy0 - 48 || c.y0 > cy1 + 48) continue
			for (let x = Math.max(c.x0, cx0); x <= Math.min(c.x1, cx1); x += 44) {
				for (const ey of [c.y0 + 18, c.y1 - 18]) {
					if (ey < cy0 - 40 || ey > cy1 + 40) continue
					g.fillStyle(rng() < 0.5 ? 0x526e49 : 0x73684d, 0.30)
					g.fillEllipse(x + (rng() - 0.5) * 18, ey + (rng() - 0.5) * 14, 54, 28)
				}
			}
		}

		// 4. Bờ suối cong tự nhiên kèm sỏi cuội, đất ẩm, bọt nước & lau sậy — che phủ hoàn toàn mép tile 4!
		for (const river of this.rivers) {
			if (river.x + river.halfW + 92 < cx0 || river.x - river.halfW - 92 > cx1) continue
			for (let wy = cy0; wy < cy1; wy += 16) {
				const rx = this.riverCenterX(river, wy)
				const hw = river.halfW + Math.sin(wy * 0.009) * 10 + Math.cos(wy * 0.019) * 5
				// Vai cỏ rêu ẩm mờ dần ngoài cùng
				g.fillStyle(0x465e3f, 0.34)
				g.fillRect(rx - hw - 44, wy, 46, 18)
				g.fillRect(rx + hw - 2, wy, 46, 18)
				g.fillStyle(0x465e3f, 0.62)
				g.fillRect(rx - hw - 26, wy, 28, 18)
				g.fillRect(rx + hw - 2, wy, 28, 18)
				// Viền đất ẩm tối
				g.fillStyle(0x5c5340, 0.86)
				g.fillRect(rx - hw - 14, wy, 18, 18)
				g.fillRect(rx + hw - 4, wy, 18, 18)
				// Nước nông xanh ngọc & nước sâu trung tâm
				g.fillStyle(0x429694, 0.96)
				g.fillRect(rx - hw + 2, wy, hw * 2 - 4, 18)
				g.fillStyle(0x266a70, 0.94)
				g.fillRect(rx - hw + 22, wy, Math.max(24, hw * 2 - 44), 18)
				// Vệt sóng nhẹ theo dòng
				if (((Math.floor(wy / 16) + Math.floor(rx / 18)) % 4) === 0) {
					g.fillStyle(0x88ded7, 0.42)
					g.fillRect(rx - hw * 0.45, wy + 5, hw * 0.65, 3)
				}
				// Sỏi cuội rải dọc mép nước (không đè lên lòng cầu)
				if (wy % 32 === 0 && !river.bridgeYs.some((by) => Math.abs(wy - by) < 58)) {
					g.fillStyle(rng() < 0.5 ? 0x8f978d : 0x677068, 0.92)
					g.fillEllipse(rx - hw - 6 + rng() * 6, wy + 8, 8 + rng() * 4, 5)
					g.fillEllipse(rx + hw + 2 + rng() * 6, wy + 8, 8 + rng() * 4, 5)
					if (rng() < 0.55) {
						g.fillStyle(0x3f6e40, 0.84)
						g.fillRect(rx - hw - 10, wy, 4, 10)
						g.fillRect(rx + hw + 8, wy, 4, 10)
					}
				}
			}
		}

		// 5. Điểm nhấn sinh cảnh: Hang Yêu Thú, Động Phủ Vô Danh (5 lớp feathered alpha mềm) & Bãi Đá Linh (4 lớp đá rêu)
		const cavePools = [
			{ x: 6940, y: 7340, rx: 225, ry: 158 },
			{ x: 5220, y: 4780, rx: 245, ry: 170 },
		]
		for (const cp of cavePools) {
			if (cp.x + cp.rx * 1.65 < cx0 || cp.x - cp.rx * 1.65 > cx1 || cp.y + cp.ry * 1.65 < cy0 || cp.y - cp.ry * 1.65 > cy1) continue
			for (const [sc, col, a] of [
				[1.55, 0x222c2b, 0.14],
				[1.32, 0x1e2827, 0.22],
				[1.10, 0x1b2424, 0.32],
				[0.90, 0x192121, 0.44],
				[0.72, 0x161d1d, 0.56],
			]) {
				g.fillStyle(col, a)
				g.fillEllipse(cp.x, cp.y, cp.rx * 2 * sc, cp.ry * 2 * sc)
			}
			for (let k = 0; k < 20; k++) {
				const ang = (k / 20) * Math.PI * 2 + 0.3
				const rad = 68 + (k % 4) * 38
				const mx = cp.x + Math.cos(ang) * rad
				const my = cp.y + Math.sin(ang) * rad * 0.7
				if (mx < cx0 || mx > cx1 || my < cy0 || my > cy1) continue
				g.fillStyle(k % 2 ? 0x34d399 : 0x5eead4, 0.34 + (k % 3) * 0.06)
				g.fillCircle(mx, my, 3.2 + (k % 3) * 1.4)
			}
		}
		if (7920 + 400 >= cx0 && 7920 - 400 <= cx1 && 7320 + 300 >= cy0 && 7320 - 300 <= cy1) {
			for (const [rx, ry, col, a] of [
				[380, 260, 0x4d5a52, 0.18],
				[315, 215, 0x55635a, 0.30],
				[252, 174, 0x5b685f, 0.42],
				[190, 130, 0x627067, 0.50],
			]) {
				g.fillStyle(col, a)
				g.fillEllipse(7920, 7320, rx * 2, ry * 2)
			}
			// Đá phiến rêu bất đối xứng & vòng cổ ngữ mờ
			for (let k = 0; k < 14; k++) {
				const ang = (k / 14) * Math.PI * 2 + 0.4
				const sx = 7920 + Math.cos(ang) * (135 + (k % 3) * 52)
				const sy = 7320 + Math.sin(ang) * (95 + (k % 2) * 36)
				g.fillStyle(k % 2 ? 0x6c7770 : 0x4e5c54, 0.62)
				g.fillEllipse(sx, sy, 34 + (k % 3) * 12, 20 + (k % 2) * 8)
			}
			g.lineStyle(3.5, 0x738279, 0.34)
			g.strokeEllipse(7920, 7320, 390, 256)
		}

		return g
	}

	drawChunkOverlays(originX, originY) {
		if (this.zoneKey === 'truc_lam') return this.drawTrucLamOrganicOverlays(originX, originY)
		const g = this.scene.add.graphics().setDepth(3)
		const cx0 = originX
		const cy0 = originY
		const cx1 = originX + CHUNK_SIZE
		const cy1 = originY + CHUNK_SIZE
		const gf = ZONE_GROUND_FLORA[this.zoneKey] || ZONE_GROUND_FLORA.son_mon
		const rng = mulberry32(hashSeed(this.seed + 7919, originX >> 10, originY >> 10))

		// A. Viền mờ/loang tự nhiên (feathered alpha edge) + cỏ/rêu chen mép quanh từng sân gạch/đá (xóa đường cắt cứng!)
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (c.x1 < cx0 - 24 || c.x0 > cx1 + 24 || c.y1 < cy0 - 24 || c.y0 > cy1 + 24) continue

			const step = 32
			// Viền Bắc & Nam
			for (const [edgeY, outDir] of [[c.y0, -1], [c.y1, 1]]) {
				if (edgeY < cy0 - 20 || edgeY > cy1 + 20) continue
				const sx = Math.max(c.x0, cx0)
				const ex = Math.min(c.x1, cx1)
				for (let x = sx; x < ex; x += step) {
					const mx = x + step * 0.5
					if (this.isOnRoad(mx, edgeY + outDir * 16, this.roadHalfW - 2)) continue
					const segW = Math.min(step, ex - x)
					// 3 lớp loang alpha mềm hòa sân đá vào nền cỏ/tuyết/đất
					g.fillStyle(gf.feather, 0.34)
					g.fillRect(x, edgeY + (outDir > 0 ? -4 : 0), segW, 5)
					g.fillStyle(gf.feather, 0.18)
					g.fillRect(x, edgeY + (outDir > 0 ? 1 : -6), segW, 6)
					g.fillStyle(gf.feather, 0.08)
					g.fillRect(x, edgeY + (outDir > 0 ? 7 : -14), segW, 8)
					// Cỏ rêu mọc chen mép đá tự nhiên
					for (let k = 0; k < 3; k++) {
						const gx = x + rng() * segW
						const gy = edgeY + outDir * (-2 + rng() * 10)
						g.fillStyle(rng() > 0.4 ? gf.edgeGrass[0] : gf.moss, 0.62)
						g.fillRect(gx, gy, 3 + rng() * 3, 2 + rng() * 3)
					}
					if (rng() < 0.28) {
						g.fillStyle(gf.flowers[Math.floor(rng() * gf.flowers.length)], 0.85)
						g.fillCircle(x + rng() * segW, edgeY + outDir * (4 + rng() * 8), 2.2)
					}
				}
			}
			// Viền Tây & Đông
			for (const [edgeX, outDir] of [[c.x0, -1], [c.x1, 1]]) {
				if (edgeX < cx0 - 20 || edgeX > cx1 + 20) continue
				const sy = Math.max(c.y0, cy0)
				const ey = Math.min(c.y1, cy1)
				for (let y = sy; y < ey; y += step) {
					const my = y + step * 0.5
					if (this.isOnRoad(edgeX + outDir * 16, my, this.roadHalfW - 2)) continue
					const segH = Math.min(step, ey - y)
					g.fillStyle(gf.feather, 0.34)
					g.fillRect(edgeX + (outDir > 0 ? -4 : 0), y, 5, segH)
					g.fillStyle(gf.feather, 0.18)
					g.fillRect(edgeX + (outDir > 0 ? 1 : -6), y, 6, segH)
					g.fillStyle(gf.feather, 0.08)
					g.fillRect(edgeX + (outDir > 0 ? 7 : -14), y, 8, segH)
					for (let k = 0; k < 3; k++) {
						const gx = edgeX + outDir * (-2 + rng() * 10)
						const gy = y + rng() * segH
						g.fillStyle(rng() > 0.4 ? gf.edgeGrass[1] : gf.moss, 0.62)
						g.fillRect(gx, gy, 2 + rng() * 3, 3 + rng() * 3)
					}
				}
			}
		}

		// B. Viền loang mềm + cỏ mọc chen hai bên mép đường trục (bỏ đường kẻ cứng!)
		for (let i = 0; i < this.roads.length; i++) {
			const [x1, y1, x2, y2] = this.roads[i]
			const isHoriz = Math.abs(y2 - y1) < 2
			const isVert = Math.abs(x2 - x1) < 2
			if (isHoriz) {
				const rx0 = Math.max(Math.min(x1, x2), cx0)
				const rx1 = Math.min(Math.max(x1, x2), cx1)
				if (rx1 <= rx0 || y1 + this.roadHalfW + 18 < cy0 || y1 - this.roadHalfW - 18 > cy1) continue
				for (const side of [-1, 1]) {
					const ey = y1 + side * this.roadHalfW
					for (let x = rx0; x < rx1; x += 32) {
						const mx = x + 16
						if (this.isInCourtyard(mx, ey + side * 6, 0)) continue
						const sw = Math.min(32, rx1 - x)
						g.fillStyle(gf.feather, 0.24)
						g.fillRect(x, ey + (side > 0 ? -3 : -1), sw, 4)
						g.fillStyle(gf.feather, 0.11)
						g.fillRect(x, ey + (side > 0 ? 1 : -9), sw, 8)
						if (rng() < 0.72) {
							g.fillStyle(gf.edgeGrass[Math.floor(rng() * gf.edgeGrass.length)], 0.56)
							g.fillRect(x + rng() * sw, ey + side * (rng() * 8), 4, 3)
						}
						if (rng() < 0.24) {
							g.fillStyle(gf.flowers[Math.floor(rng() * gf.flowers.length)], 0.85)
							g.fillCircle(x + rng() * sw, ey + side * (6 + rng() * 10), 2.1)
						}
					}
				}
			} else if (isVert) {
				const ry0 = Math.max(Math.min(y1, y2), cy0)
				const ry1 = Math.min(Math.max(y1, y2), cy1)
				if (ry1 <= ry0 || x1 + this.roadHalfW + 18 < cx0 || x1 - this.roadHalfW - 18 > cx1) continue
				for (const side of [-1, 1]) {
					const ex = x1 + side * this.roadHalfW
					for (let y = ry0; y < ry1; y += 32) {
						const my = y + 16
						if (this.isInCourtyard(ex + side * 6, my, 0)) continue
						const sh = Math.min(32, ry1 - y)
						g.fillStyle(gf.feather, 0.24)
						g.fillRect(ex + (side > 0 ? -3 : -1), y, 4, sh)
						g.fillStyle(gf.feather, 0.11)
						g.fillRect(ex + (side > 0 ? 1 : -9), y, 8, sh)
						if (rng() < 0.72) {
							g.fillStyle(gf.edgeGrass[Math.floor(rng() * gf.edgeGrass.length)], 0.56)
							g.fillRect(ex + side * (rng() * 8), y + rng() * sh, 3, 4)
						}
					}
				}
			}
		}

		// B2. Cụm thảm cỏ cao thấp, bụi hoa dại & lá rụng tự nhiên trên bãi đất ngoài đường/sân
		for (let cl = 0; cl < 26; cl++) {
			const bx = cx0 + 40 + rng() * (CHUNK_SIZE - 80)
			const by = cy0 + 40 + rng() * (CHUNK_SIZE - 80)
			if (this.isInCourtyard(bx, by, 14) || this.isOnRoad(bx, by, this.roadHalfW + 14) || this.isInRiver(bx, by, 38)) continue
			// Cụm cỏ mềm
			const blades = 5 + Math.floor(rng() * 5)
			for (let b = 0; b < blades; b++) {
				const ox = (rng() - 0.5) * 44
				const oy = (rng() - 0.5) * 30
				g.fillStyle(gf.edgeGrass[b % gf.edgeGrass.length], 0.42 + rng() * 0.28)
				g.fillRect(bx + ox, by + oy, 3, 5 + rng() * 4)
			}
			// Bụi hoa dại theo cụm màu vùng
			if (rng() < 0.65) {
				const fcol = gf.flowers[Math.floor(rng() * gf.flowers.length)]
				const dots = 2 + Math.floor(rng() * 4)
				for (let d = 0; d < dots; d++) {
					g.fillStyle(fcol, 0.86)
					g.fillCircle(bx + (rng() - 0.5) * 36, by + (rng() - 0.5) * 24, 2.0 + rng() * 1.1)
				}
			}
		}

		// C. Sông nước xanh pixel-art (giống ảnh mẫu Khế Linh Đạo) cho Sơn Môn (tileset không có tile nước xanh)
		for (const river of this.rivers) {
			if (river.waterStyle !== 'blue_river') continue
			if (river.x + river.halfW + 48 < cx0 || river.x - river.halfW - 48 > cx1) continue
			for (let wy = cy0; wy < cy1; wy += 16) {
				const rx = this.riverCenterX(river, wy)
				const hw = river.halfW
				// Bờ đá kè xanh xám hai bên
				g.fillStyle(0x4b5563, 0.92)
				g.fillRect(rx - hw - 18, wy, 18, 16)
				g.fillRect(rx + hw, wy, 18, 16)
				g.fillStyle(0x78716c, 0.85)
				g.fillRect(rx - hw - 12, wy + 2, 10, 12)
				g.fillRect(rx + hw + 2, wy + 2, 10, 12)
				// Mép bọt nước trắng sát bờ
				g.fillStyle(0xbae6fd, 0.65)
				g.fillRect(rx - hw, wy, 6, 16)
				g.fillRect(rx + hw - 6, wy, 6, 16)
				// Thân nước xanh lam sâu
				g.fillStyle(0x2e86c1, 0.98)
				g.fillRect(rx - hw + 6, wy, hw * 2 - 12, 16)
				// Dải sóng sáng ngang (tạo cảm giác nước chảy pixel)
				const band = (Math.floor(wy / 16) + Math.floor(rx / 32)) % 4
				if (band === 0) {
					g.fillStyle(0x5dade2, 0.85)
					g.fillRect(rx - hw + 18, wy + 4, hw * 0.8, 5)
				} else if (band === 2) {
					g.fillStyle(0x5dade2, 0.78)
					g.fillRect(rx + 6, wy + 6, hw * 0.68, 4)
				}
				if (band === 1 && (wy % 64 === 16)) {
					g.fillStyle(0xdbf0ff, 0.7)
					g.fillRect(rx - hw * 0.35, wy + 8, 22, 3)
				}
			}
		}

		return g
	}

	loadChunk(cx, cy) {
		const key = `${cx}_${cy}`
		if (this.activeChunks.has(key)) return
		if (cx < 0 || cy < 0 || cx >= CHUNKS_X || cy >= CHUNKS_Y) return

		const originX = cx * CHUNK_SIZE
		const originY = cy * CHUNK_SIZE
		const objects = []
		const colliders = []
		const windItems = []
		if (!this.scene.windFlora) this.scene.windFlora = []
		const windRe = /pine|peach|bamboo|bush|flower|grass|fern|shrub|reeds|willow|maple|banner/i
		const trackWind = (spr, wx, wy) => {
			const item = {
				spr,
				x: wx,
				y: wy,
				baseRot: spr.rotation || 0,
				baseSx: spr.scaleX || 1,
				baseSy: spr.scaleY || 1,
				amp: 0.022 + ((Math.abs(Math.round(wx + wy)) % 5) * 0.005),
				freq: 1.35 + ((Math.abs(Math.round(wx * 3)) % 6) * 0.16),
				phase: wx * 0.013 + wy * 0.007,
				mode: 'sway',
			}
			windItems.push(item)
			this.scene.windFlora.push(item)
		}

		// 1. Tilemap layer 32×32
		const grid = Array.from({ length: CHUNK_TILES }, (_, r) =>
			Array.from({ length: CHUNK_TILES }, (_, c) => this.getTileIdAt(originX + c * TILE_SIZE + 16, originY + r * TILE_SIZE + 16))
		)
		const map = this.scene.make.tilemap({ data: grid, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE })
		const ts = map.addTilesetImage(this.tilesetKey, this.tilesetKey, TILE_SIZE, TILE_SIZE, 0, 0)
		const layer = map.createLayer(0, ts, originX, originY).setDepth(2)
		objects.push(layer)

		// 1b. Graphics overlays (viền sân gạch chữ nhật + mép đường + nước sông xanh pixel)
		const ov = this.drawChunkOverlays(originX, originY)
		objects.push(ov)

		// 2. River collision segments (chặn đứng mọi lối xuống nước; chỉ chừa mặt cầu ±44px & cho bay Ngự Kiếm [F] xuyên!)
		for (const river of this.rivers) {
			for (let ry = originY + 16; ry < originY + CHUNK_SIZE; ry += 32) {
				const rx = this.riverCenterX(river, ry)
				if (rx >= originX - river.halfW - 24 && rx <= originX + CHUNK_SIZE + river.halfW + 24) {
					if (!river.bridgeYs.some((by) => Math.abs(ry - by) <= 44)) {
						colliders.push({ x: rx, y: ry, hw: river.halfW + 4, hh: 16, isWater: true })
					}
				}
			}
		}

		// 3. Vách núi CHỈ đặt ở mép biên map 16K×12K (CẤM rải mỏm đá lổn nhổn giữa bãi đất!)
		const placed = []
		const canPlaceLocal = (wx, wy, r) => {
			for (let i = 0; i < placed.length; i++) {
				const p = placed[i]
				const minD = r + p.r
				const dx = wx - p.x
				const dy = wy - p.y
				if (dx * dx + dy * dy < minD * minD) return false
			}
			return true
		}
		const rng = mulberry32(hashSeed(this.seed, cx, cy))
		// 3. Vành đai vách núi tự nhiên ngay ngoài estateBounds (không chỉ tận rìa 16K) bao bọc thung lũng ấm áp
		if (this.cliffKeys.length) {
			let cliffCount = 0
			for (let gy = 0; gy < 4 && cliffCount < 12; gy++) {
				for (let gx = 0; gx < 4 && cliffCount < 12; gx++) {
					const wx = originX + gx * 256 + 128 + (rng() - 0.5) * 48
					const wy = originY + gy * 256 + 128 + (rng() - 0.5) * 44
					if (wx < originX + 84 || wx > originX + CHUNK_SIZE - 84 || wy < originY + 100 || wy > originY + CHUNK_SIZE - 84) continue
					if (this.distOutsideEstate(wx, wy) < 240) continue
					if (this.isOnRoad(wx, wy, 120) || this.isInRiver(wx, wy, 80) || this.isExcluded(wx, wy, 90)) continue
					if (!canPlaceLocal(wx, wy, 118)) continue
					const ck = this.cliffKeys[Math.floor(rng() * this.cliffKeys.length)]
					const sc = 0.92 + rng() * 0.22
					const sh = addContactShadow(this.scene, wx, wy - 4, 152 * sc, 30 * sc, wy - 6)
					const sp = this.scene.add.image(wx, wy, ck).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					colliders.push({ x: wx, y: wy - 24, hw: 62 * sc, hh: 30 * sc })
					placed.push({ x: wx, y: wy, r: 118 * sc })
					cliffCount++
				}
			}
		}

		// 4. Rừng cây/tre/hoa tự nhiên phủ đều mọi hành lang, ven sông & giữa các phân khu (riêng Trúc Lâm phối 3 lớp bất đối xứng!)
		if (this.floraKeys.length) {
			if (this.zoneKey === 'truc_lam') {
				const companions = ['tl_clump_fern_flowers', 'tl_flora_fern', 'tl_flora_flowers', 'tl_flora_shoots', 'tl_flora_grass'].filter((k) => this.scene.textures.exists(k))
				const hasLeaf = this.scene.textures.exists('tl_leaf_carpet')
				const hasReeds = this.scene.textures.exists('tl_clump_reeds_pebbles') || this.scene.textures.exists('tl_flora_reeds')
				const reedKey = this.scene.textures.exists('tl_clump_reeds_pebbles') ? 'tl_clump_reeds_pebbles' : 'tl_flora_reeds'
				const attempts = 62
				const target = 24
				let count = 0
				for (let a = 0; a < attempts && count < target; a++) {
					const wx = originX + 64 + rng() * (CHUNK_SIZE - 128)
					const wy = originY + 84 + rng() * (CHUNK_SIZE - 156)
					if (this.isInCourtyard(wx, wy, 56) || this.isOnRoad(wx, wy, this.roadHalfW + 36) || this.isInRiver(wx, wy, 54) || this.isNearBridge(wx, wy, 145) || this.isExcluded(wx, wy, 64)) continue
					if (Math.hypot(wx - 6940, wy - 7340) < 190 || Math.hypot(wx - 5220, wy - 4780) < 200) continue
					const minSpacing = 92
					if (!canPlaceLocal(wx, wy, minSpacing)) continue
					const key = this.floraKeys[Math.floor(rng() * this.floraKeys.length)]
					const sc = 0.84 + rng() * 0.28
					const isSolid = /tree|pine|bamboo_tall|banyan|maple/.test(key)
					const sh = addContactShadow(this.scene, wx, wy - 2, 66 * sc, 16 * sc, wy - 3)
					const sp = this.scene.add.image(wx, wy, key).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					if (windRe.test(key)) trackWind(sp, wx, wy)
					if (isSolid) colliders.push({ x: wx, y: wy - 12, hw: 20 * sc, hh: 10 })
					// Lớp phụ bất đối xứng: dương xỉ / hoa dại / măng tre + thảm lá trúc rụng dưới gốc
					if (companions.length && rng() < 0.82) {
						const ck = companions[Math.floor(rng() * companions.length)]
						const ox = (rng() < 0.5 ? -1 : 1) * (28 + rng() * 34)
						const oy = 6 + rng() * 20
						const cs = this.scene.add.image(wx + ox, wy + oy, ck).setOrigin(0.5, 0.92).setScale(0.72 + rng() * 0.28).setFlipX(rng() > 0.5).setDepth(wy + oy)
						objects.push(cs)
						trackWind(cs, wx + ox, wy + oy)
					}
					if (hasLeaf && rng() < 0.52) {
						const lf = this.scene.add.image(wx + (rng() - 0.5) * 48, wy + 12, 'tl_leaf_carpet').setOrigin(0.5, 0.5).setScale(0.76 + rng() * 0.34).setAlpha(0.74).setDepth(2.9)
						objects.push(lf)
					}
					placed.push({ x: wx, y: wy, r: minSpacing })
					count++
				}
				// Bụi lau sậy mọc tự nhiên dọc bờ suối cong (tránh mặt cầu ±95px!)
				if (hasReeds) {
					for (const river of this.rivers) {
						for (let ry = originY + 48; ry < originY + CHUNK_SIZE - 48; ry += 168) {
							const rx = this.riverCenterX(river, ry)
							if (rx < originX - 180 || rx > originX + CHUNK_SIZE + 180) continue
							if (river.bridgeYs.some((by) => Math.abs(ry - by) < 98)) continue
							const hw = river.halfW + Math.sin(ry * 0.009) * 10 + Math.cos(ry * 0.019) * 5
							const side = rng() < 0.5 ? -1 : 1
							const px = rx + side * (hw + 14 + rng() * 14)
							if (px < originX + 20 || px > originX + CHUNK_SIZE - 20) continue
							const rs = this.scene.add.image(px, ry, reedKey).setOrigin(0.5, 0.9).setScale(0.76 + rng() * 0.22).setFlipX(side > 0).setDepth(ry)
							objects.push(rs)
							trackWind(rs, px, ry)
						}
					}
				}
			} else {
				const attempts = 56
				const target = Math.max(20, Math.min(26, Math.round(this.density * 1.9)))
				let count = 0
				for (let a = 0; a < attempts && count < target; a++) {
					const wx = originX + 64 + rng() * (CHUNK_SIZE - 128)
					const wy = originY + 84 + rng() * (CHUNK_SIZE - 156)
					if (this.isInCourtyard(wx, wy, 56) || this.isOnRoad(wx, wy, this.roadHalfW + 38) || this.isInRiver(wx, wy, 52) || this.isNearBridge(wx, wy, 140) || this.isExcluded(wx, wy, 64)) continue
					const minSpacing = this.distOutsideEstate(wx, wy) > 0 ? 96 : 88
					if (!canPlaceLocal(wx, wy, minSpacing)) continue
					const key = this.floraKeys[Math.floor(rng() * this.floraKeys.length)]
					const sc = 0.86 + rng() * 0.22
					const isSolid = /tree|pine|bamboo_tall|banyan|maple/.test(key)
					const sh = addContactShadow(this.scene, wx, wy - 2, 66 * sc, 16 * sc, wy - 3)
					const sp = this.scene.add.image(wx, wy, key).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					if (windRe.test(key)) trackWind(sp, wx, wy)
					if (isSolid) colliders.push({ x: wx, y: wy - 12, hw: 20 * sc, hh: 10 })
					placed.push({ x: wx, y: wy, r: minSpacing })
					count++
				}
			}
		}

		// 5. Bridges spanning every river crossing inside this chunk (symmetrical corner lanterns!)
		for (const river of this.rivers) {
			if (!this.scene.textures.exists(river.bridgeKey)) continue
			for (const by of river.bridgeYs) {
				const rx = this.riverCenterX(river, by)
				if (rx >= originX - 96 && rx <= originX + CHUNK_SIZE + 96 && by >= originY - 96 && by <= originY + CHUNK_SIZE + 96) {
					const br = this.scene.add.image(rx, by, river.bridgeKey).setOrigin(0.5, 0.5).setScale(river.bridgeScale).setDepth(8)
					objects.push(br)
					if (river.bridgeLanternKey) {
						for (const lx of [rx - river.halfW - 44, rx + river.halfW + 44]) {
							for (const ly of [by - 78, by + 78]) {
								const ln = this.scene.add.image(lx, ly, river.bridgeLanternKey).setOrigin(0.5, 1).setScale(0.82).setDepth(ly)
								objects.push(ln)
							}
						}
					}
				}
			}
		}

		// 6. Crisp road signpost near the West-Center bridge entrance (only once inside estate)
		if (this.scene.textures.exists('ow_signpost')) {
			const spx = 5340
			const spy = 5712
			if (spx >= originX && spx < originX + CHUNK_SIZE && spy >= originY && spy < originY + CHUNK_SIZE) {
				if (!this.isExcluded(spx, spy, 28)) {
					const sp = this.scene.add.image(spx, spy, 'ow_signpost').setOrigin(0.5, 1).setScale(0.92).setDepth(spy)
					objects.push(sp)
				}
			}
		}

		this.activeChunks.set(key, { cx, cy, map, objects, colliders, windItems })
	}

	unloadChunk(key) {
		const ch = this.activeChunks.get(key)
		if (!ch) return
		if (ch.windItems?.length && this.scene.windFlora?.length) {
			const drop = new Set(ch.windItems)
			this.scene.windFlora = this.scene.windFlora.filter((it) => !drop.has(it))
		}
		for (const o of ch.objects) {
			if (o && o.active && o.destroy) o.destroy()
		}
		if (ch.map?.destroy) ch.map.destroy()
		this.activeChunks.delete(key)
	}

	updateForTarget(target, force = false) {
		if (!target) return
		const cx = Math.max(0, Math.min(CHUNKS_X - 1, Math.floor(target.x / CHUNK_SIZE)))
		const cy = Math.max(0, Math.min(CHUNKS_Y - 1, Math.floor(target.y / CHUNK_SIZE)))
		if (!force && cx === this.lastCx && cy === this.lastCy) return
		this.lastCx = cx
		this.lastCy = cy

		const keep = new Set()
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const ncx = cx + dx
				const ncy = cy + dy
				if (ncx < 0 || ncy < 0 || ncx >= CHUNKS_X || ncy >= CHUNKS_Y) continue
				const k = `${ncx}_${ncy}`
				keep.add(k)
				if (!this.activeChunks.has(k)) this.loadChunk(ncx, ncy)
			}
		}
		for (const k of [...this.activeChunks.keys()]) {
			if (!keep.has(k)) this.unloadChunk(k)
		}
		this.activeCount = this.activeChunks.size
	}

	overlapsCollider(x, y, hw = 18, hh = 10, opts = {}) {
		if (!opts?.ignoreWater && this.isBlockedByRiver(x, y, hw, hh)) return true
		const cx = Math.floor(x / CHUNK_SIZE)
		const cy = Math.floor(y / CHUNK_SIZE)
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const ch = this.activeChunks.get(`${cx + dx}_${cy + dy}`)
				if (!ch) continue
				for (const c of ch.colliders) {
					if (opts?.ignoreWater && c.isWater) continue
					if (Math.abs(x - c.x) < hw + c.hw && Math.abs(y - c.y) < hh + c.hh) return true
				}
			}
		}
		return false
	}

	getStats() {
		return {
			cx: this.lastCx,
			cy: this.lastCy,
			activeCount: this.activeCount,
			totalChunks: TOTAL_CHUNKS,
		}
	}

	destroy() {
		this.scene.events.off('update', this.onUpdate)
		for (const k of [...this.activeChunks.keys()]) this.unloadChunk(k)
	}
}
