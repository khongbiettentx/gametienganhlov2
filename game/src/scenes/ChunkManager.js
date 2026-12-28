// Hệ thống Chunk Streaming cho Thế Giới Mở 16.384 × 12.288 px (16 × 12 = 192 chunks, mỗi chunk 1024×1024 px = 32×32 tiles)
// Tái cấu trúc theo 4 quy luật bố cục Khế Linh Đạo:
//   - Nền cỏ/đất/tuyết đồng nhất SẠCH SẼ (XÓA bỏ hoàn toàn nhiễu loang lổ vá vụn).
//   - Sân gạch/đá hình chữ nhật bo viền sắc nét (courtyards + portalPlazas) chừa lối mở tại giao điểm đường trục.
//   - Đường trục vuông góc liên thông rộng 144px (roads).
//   - Sông dọc trong xanh thẳng gọn (±10px gợn bờ) + cầu đá đối xứng bắc qua.
//   - Hàng cây/tre/đá đóng khung dày vừa phải quanh mép ngoài các sân (framing rim), không va chạm & không che lối đi.
import { addContactShadow } from './MapNavigation.js'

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

export default class ChunkManager {
	constructor(scene, cfg) {
		this.scene = scene
		this.zoneKey = cfg.zoneKey || 'son_mon'
		this.seed = cfg.seed || 101
		this.tilesetKey = cfg.tilesetKey
		this.tiles = cfg.tiles || { base: 0, alt: 0, road: 1, plaza: 2, water: 4, bank: 5 }
		this.floraKeys = (cfg.floraKeys || []).filter((k) => scene.textures.exists(k))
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
		this.portalPlazas = cfg.portalPlazas || []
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
		// 1. Sông dọc thẳng gọn có bờ (ngắt sạch tại vị trí cầu)
		for (const river of this.rivers) {
			const rx = this.riverCenterX(river, wy)
			const distR = Math.abs(wx - rx)
			const onBridgeSpan = river.bridgeYs.some((by) => Math.abs(wy - by) <= 96)
			if (!onBridgeSpan) {
				if (distR <= river.halfW) return this.tiles.water
				if (distR <= river.halfW + 32) return this.tiles.bank
			}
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

	drawChunkOverlays(originX, originY) {
		const g = this.scene.add.graphics().setDepth(3)
		const cx0 = originX
		const cy0 = originY
		const cx1 = originX + CHUNK_SIZE
		const cy1 = originY + CHUNK_SIZE

		// A. Viền bo gọn cho từng sân gạch/đá chữ nhật (bỏ qua đoạn đường trục chạy qua)
		for (let i = 0; i < this.allPlazas.length; i++) {
			const c = this.allPlazas[i]
			if (c.x1 < cx0 - 8 || c.x0 > cx1 + 8 || c.y1 < cy0 - 8 || c.y0 > cy1 + 8) continue

			// Vẽ từng đoạn 32px để chừa sạch lối vào đường trục
			const step = 32
			// Viền Bắc & Nam
			for (const [edgeY, outDir] of [[c.y0, -1], [c.y1, 1]]) {
				if (edgeY < cy0 - 10 || edgeY > cy1 + 10) continue
				const sx = Math.max(c.x0, cx0)
				const ex = Math.min(c.x1, cx1)
				for (let x = sx; x < ex; x += step) {
					const mx = x + step * 0.5
					if (this.isOnRoad(mx, edgeY + outDir * 16, this.roadHalfW - 2)) continue
					g.fillStyle(this.curbOuterColor, 0.72)
					g.fillRect(x, edgeY + (outDir > 0 ? 0 : -4), Math.min(step, ex - x), 4)
					g.fillStyle(this.curbColor, 0.88)
					g.fillRect(x, edgeY + (outDir > 0 ? -4 : 0), Math.min(step, ex - x), 4)
				}
			}
			// Viền Tây & Đông
			for (const [edgeX, outDir] of [[c.x0, -1], [c.x1, 1]]) {
				if (edgeX < cx0 - 10 || edgeX > cx1 + 10) continue
				const sy = Math.max(c.y0, cy0)
				const ey = Math.min(c.y1, cy1)
				for (let y = sy; y < ey; y += step) {
					const my = y + step * 0.5
					if (this.isOnRoad(edgeX + outDir * 16, my, this.roadHalfW - 2)) continue
					g.fillStyle(this.curbOuterColor, 0.72)
					g.fillRect(edgeX + (outDir > 0 ? 0 : -4), y, 4, Math.min(step, ey - y))
					g.fillStyle(this.curbColor, 0.88)
					g.fillRect(edgeX + (outDir > 0 ? -4 : 0), y, 4, Math.min(step, ey - y))
				}
			}
		}

		// B. Viền mép đường trục nhẹ nhàng cho nổi khối rõ trên nền cỏ
		g.lineStyle(2, this.curbOuterColor, 0.35)
		for (let i = 0; i < this.roads.length; i++) {
			const [x1, y1, x2, y2] = this.roads[i]
			const isHoriz = Math.abs(y2 - y1) < 2
			const isVert = Math.abs(x2 - x1) < 2
			if (isHoriz) {
				const rx0 = Math.max(Math.min(x1, x2), cx0)
				const rx1 = Math.min(Math.max(x1, x2), cx1)
				if (rx1 <= rx0 || y1 + this.roadHalfW < cy0 || y1 - this.roadHalfW > cy1) continue
				for (let x = rx0; x < rx1; x += 32) {
					const mx = x + 16
					if (this.isInCourtyard(mx, y1 - this.roadHalfW - 6, 0)) continue
					g.lineBetween(x, y1 - this.roadHalfW, Math.min(rx1, x + 32), y1 - this.roadHalfW)
				}
				for (let x = rx0; x < rx1; x += 32) {
					const mx = x + 16
					if (this.isInCourtyard(mx, y1 + this.roadHalfW + 6, 0)) continue
					g.lineBetween(x, y1 + this.roadHalfW, Math.min(rx1, x + 32), y1 + this.roadHalfW)
				}
			} else if (isVert) {
				const ry0 = Math.max(Math.min(y1, y2), cy0)
				const ry1 = Math.min(Math.max(y1, y2), cy1)
				if (ry1 <= ry0 || x1 + this.roadHalfW < cx0 || x1 - this.roadHalfW > cx1) continue
				for (let y = ry0; y < ry1; y += 32) {
					const my = y + 16
					if (this.isInCourtyard(x1 - this.roadHalfW - 6, my, 0)) continue
					g.lineBetween(x1 - this.roadHalfW, y, x1 - this.roadHalfW, Math.min(ry1, y + 32))
				}
				for (let y = ry0; y < ry1; y += 32) {
					const my = y + 16
					if (this.isInCourtyard(x1 + this.roadHalfW + 6, my, 0)) continue
					g.lineBetween(x1 + this.roadHalfW, y, x1 + this.roadHalfW, Math.min(ry1, y + 32))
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

		// 3. Framing cliffs & outer border (keep away from courtyards, roads, and rivers)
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
		const eb = this.estateBounds
		if (this.cliffKeys.length) {
			for (let gy = 0; gy < 4; gy++) {
				for (let gx = 0; gx < 4; gx++) {
					const wx = originX + gx * 256 + 128 + (rng() - 0.5) * 44
					const wy = originY + gy * 256 + 128 + (rng() - 0.5) * 40
					if (wx < originX + 84 || wx > originX + CHUNK_SIZE - 84 || wy < originY + 100 || wy > originY + CHUNK_SIZE - 84) continue
					const onOuterEstateRim = (wx < eb.x0 + 180 || wx > eb.x1 - 180 || wy < eb.y0 + 180 || wy > eb.y1 - 180)
					if (!onOuterEstateRim && !this.isOnRidge(wx, wy, 90)) continue
					if (this.isInCourtyard(wx, wy, 120) || this.isOnRoad(wx, wy, 145) || this.isInRiver(wx, wy, 72) || this.isNearBridge(wx, wy, 180) || this.isExcluded(wx, wy, 80)) continue
					if (!canPlaceLocal(wx, wy, 108)) continue
					const ck = this.cliffKeys[Math.floor(rng() * this.cliffKeys.length)]
					const sc = 0.88 + rng() * 0.22
					const sh = addContactShadow(this.scene, wx, wy - 4, 152 * sc, 30 * sc, wy - 6)
					const sp = this.scene.add.image(wx, wy, ck).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					colliders.push({ x: wx, y: wy - 24, hw: 62 * sc, hh: 30 * sc })
					placed.push({ x: wx, y: wy, r: 108 * sc })
				}
			}
		}

		// 4. Tight framing flora hugging the outer rim of courtyards & roads (zero bald grass!)
		if (this.floraKeys.length) {
			const attempts = Math.max(24, Math.round(this.density * 2.6))
			const target = Math.max(10, Math.min(18, Math.round(this.density * 1.35)))
			let count = 0
			for (let a = 0; a < attempts && count < target; a++) {
				const wx = originX + 80 + rng() * (CHUNK_SIZE - 160)
				const wy = originY + 100 + rng() * (CHUNK_SIZE - 180)
				if (this.isInCourtyard(wx, wy, 48) || this.isOnRoad(wx, wy, this.roadHalfW + 32) || this.isInRiver(wx, wy, 44) || this.isNearBridge(wx, wy, 130) || this.isExcluded(wx, wy, 48)) continue
				const nearCourtyard = this.distToNearestCourtyardEdge(wx, wy) <= 380
				if (!nearCourtyard && rng() > 0.55) continue
				if (!canPlaceLocal(wx, wy, 76)) continue
				const key = this.floraKeys[Math.floor(rng() * this.floraKeys.length)]
				const sc = 0.84 + rng() * 0.24
				const isSolid = /tree|pine|bamboo_tall|banyan|rock_lg|boulder|pillar|crystals|maple/.test(key)
				const sh = addContactShadow(this.scene, wx, wy - 2, 66 * sc, 16 * sc, wy - 3)
				const sp = this.scene.add.image(wx, wy, key).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
				objects.push(sh, sp)
				if (windRe.test(key)) trackWind(sp, wx, wy)
				if (isSolid) colliders.push({ x: wx, y: wy - 12, hw: 20 * sc, hh: 10 })
				placed.push({ x: wx, y: wy, r: 78 })
				count++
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
