// Hệ thống Chunk Streaming cho Thế Giới Mở 16.384 × 12.288 px (16 × 12 = 192 chunks, mỗi chunk 1024×1024 px = 32×32 tiles)
// Chỉ khởi tạo & hiển thị 3×3 chunks quanh camera người chơi; tự hủy chunk xa để giữ FPS >= 45–60 và RAM thấp.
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

function valueNoise2D(x, y, seed) {
	const ix = Math.floor(x)
	const iy = Math.floor(y)
	const fx = x - ix
	const fy = y - iy
	const u = fx * fx * (3 - 2 * fx)
	const v = fy * fy * (3 - 2 * fy)
	const n = (gx, gy) => (hashSeed(seed, gx, gy) % 1000) / 1000
	const a = n(ix, iy)
	const b = n(ix + 1, iy)
	const c = n(ix, iy + 1)
	const d = n(ix + 1, iy + 1)
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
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
		this.roads = cfg.roads || [] // [[x1, y1, x2, y2], ...]
		this.riverX = cfg.riverX ?? null // Optional wide vertical river dividing West/East
		this.riverHalfW = cfg.riverHalfW ?? 140
		this.bridgeYs = cfg.bridgeYs || []
		this.ridgeLines = cfg.ridgeLines || [] // [[x1, y1, x2, y2], ...] mountain cliff walls
		this.density = cfg.density ?? 12 // objects per chunk
		this.activeChunks = new Map()
		this.lastCx = -999
		this.lastCy = -999
		this.activeCount = 0

		// Ensure tileset texture loaded
		this.onUpdate = () => this.updateForTarget(scene.player || scene.cameras.main.midPoint)
		scene.events.on('update', this.onUpdate)
		scene.events.once('shutdown', () => this.destroy())
		this.updateForTarget(cfg.initialPos || scene.player || { x: 2400, y: 6200 }, true)
	}

	isOnRoad(wx, wy, pad = 115) {
		for (const r of this.roads) {
			if (distToSegment(wx, wy, r[0], r[1], r[2], r[3]) <= pad) return true
		}
		return false
	}

	isInPlaza(wx, wy, pad = 420) {
		for (const sz of this.subzones) {
			const tx = sz.teleport?.x
			const ty = sz.teleport?.y
			if (tx != null && Math.hypot(wx - tx, wy - ty) <= pad) return true
		}
		return false
	}

	isOnBridge(wx, wy) {
		if (this.riverX == null) return false
		const sway = Math.sin(wy * 0.0012) * 180
		if (Math.abs(wx - (this.riverX + sway)) > this.riverHalfW + 100) return false
		return this.bridgeYs.some((by) => Math.abs(wy - by) <= 170)
	}

	isInRiver(wx, wy) {
		if (this.riverX == null) return false
		const sway = Math.sin(wy * 0.0012) * 180
		const rx = this.riverX + sway
		if (Math.abs(wx - rx) <= this.riverHalfW) {
			return !this.bridgeYs.some((by) => Math.abs(wy - by) <= 170)
		}
		return false
	}

	isOnRidge(wx, wy, pad = 95) {
		if (this.isOnRoad(wx, wy, 200) || this.isInPlaza(wx, wy, 480)) return false
		for (const rg of this.ridgeLines) {
			if (distToSegment(wx, wy, rg[0], rg[1], rg[2], rg[3]) <= pad) return true
		}
		return false
	}

	getTileIdAt(wx, wy) {
		// 1. Subzone plaza (organic rounded radius + soft feathering)
		for (const sz of this.subzones) {
			const tx = sz.teleport?.x
			const ty = sz.teleport?.y
			if (tx != null) {
				const d = Math.hypot(wx - tx, wy - ty)
				const edgeNoise = (valueNoise2D(wx * 0.0085, wy * 0.0085, this.seed + 7) - 0.5) * 110
				if (d < 345 + edgeNoise) {
					const innerNoise = valueNoise2D(wx * 0.022, wy * 0.022, this.seed + 19)
					if (innerNoise > 0.78 && this.tiles.alt != null) return this.tiles.alt
					return this.tiles.plaza
				}
			}
		}
		// 2. River with smooth curved bank
		if (this.riverX != null) {
			const sway = Math.sin(wy * 0.0012) * 180
			const distR = Math.abs(wx - (this.riverX + sway))
			if (!this.bridgeYs.some((by) => Math.abs(wy - by) <= 170)) {
				if (distR <= this.riverHalfW) return this.tiles.water
				if (distR <= this.riverHalfW + 56) return this.tiles.bank
			}
		}
		// 3. Paved roads/trails with subtle worn edges
		if (this.isOnRoad(wx, wy, 96)) {
			const rn = valueNoise2D(wx * 0.018, wy * 0.018, this.seed + 31)
			if (rn > 0.8 && this.tiles.alt2 != null) return this.tiles.alt2
			return this.tiles.road
		}
		// 4. Multi-octave organic biome noise (breaks tile grid repetition!)
		const n1 = valueNoise2D(wx * 0.0042, wy * 0.0042, this.seed)
		const n2 = valueNoise2D(wx * 0.015, wy * 0.015, this.seed + 97)
		const n = n1 * 0.68 + n2 * 0.32
		if (n > 0.62) return this.tiles.alt
		if (this.tiles.alt3 != null && n < 0.22) return this.tiles.alt3
		if (this.tiles.alt2 != null && n < 0.36) return this.tiles.alt2
		return this.tiles.base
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
				amp: 0.025 + ((Math.abs(Math.round(wx + wy)) % 5) * 0.006),
				freq: 1.35 + ((Math.abs(Math.round(wx * 3)) % 6) * 0.17),
				phase: wx * 0.013 + wy * 0.007,
				mode: 'sway',
			}
			windItems.push(item)
			this.scene.windFlora.push(item)
		}

		// 1. Tilemap layer 32x32
		const grid = Array.from({ length: CHUNK_TILES }, (_, r) =>
			Array.from({ length: CHUNK_TILES }, (_, c) => this.getTileIdAt(originX + c * TILE_SIZE + 16, originY + r * TILE_SIZE + 16))
		)
		const map = this.scene.make.tilemap({ data: grid, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE })
		const ts = map.addTilesetImage(this.tilesetKey, this.tilesetKey, TILE_SIZE, TILE_SIZE, 0, 0)
		const layer = map.createLayer(0, ts, originX, originY).setDepth(2)
		objects.push(layer)

		// 2. Organic mountain cliff ridges separating subzones (varied cliffKeys, scale, flipX & companion foliage)
		const rng = mulberry32(hashSeed(this.seed, cx, cy))
		if (this.cliffKeys.length) {
			for (let gy = 0; gy < 4; gy++) {
				for (let gx = 0; gx < 4; gx++) {
					const wx = originX + gx * 256 + 128 + (rng() - 0.5) * 115
					const wy = originY + gy * 256 + 128 + (rng() - 0.5) * 105
					if (!this.isOnRidge(wx, wy, 95)) continue
					if (this.isInRiver(wx, wy)) continue
					const ck = this.cliffKeys[Math.floor(rng() * this.cliffKeys.length)]
					const sc = 0.88 + rng() * 0.42
					const sh = addContactShadow(this.scene, wx, wy - 4, 168 * sc, 34 * sc, wy - 6)
					const sp = this.scene.add.image(wx, wy, ck).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					colliders.push({ x: wx, y: wy - 26, hw: 68 * sc, hh: 34 * sc })
					if (this.floraKeys.length && rng() > 0.48) {
						const fk = this.floraKeys[Math.floor(rng() * this.floraKeys.length)]
						const fx = wx + (rng() - 0.5) * 130
						const fy = wy + 18 + rng() * 44
						const fsc = 0.8 + rng() * 0.28
						const fsp = this.scene.add.image(fx, fy, fk).setOrigin(0.5, 1).setScale(fsc).setFlipX(rng() > 0.5).setDepth(fy)
						objects.push(fsp)
						if (windRe.test(fk)) trackWind(fsp, fx, fy)
					}
				}
			}
		}

		// 3. Varied border cliffs around 16K x 12K perimeter
		if (this.cliffKeys.length && (cx === 0 || cx === CHUNKS_X - 1 || cy === 0 || cy === CHUNKS_Y - 1)) {
			for (let k = 0; k < 4; k++) {
				const bx = (cx === 0 ? originX + 80 : cx === CHUNKS_X - 1 ? originX + CHUNK_SIZE - 80 : originX + k * 256 + 128) + (rng() - 0.5) * 40
				const by = (cy === 0 ? originY + 120 : cy === CHUNKS_Y - 1 ? originY + CHUNK_SIZE - 60 : originY + k * 256 + 128) + (rng() - 0.5) * 32
				const ck = this.cliffKeys[Math.floor(rng() * this.cliffKeys.length)]
				const sp = this.scene.add.image(bx, by, ck).setOrigin(0.5, 1).setScale(1.12 + rng() * 0.34).setFlipX(rng() > 0.5).setDepth(by)
				objects.push(sp)
			}
		}

		// 4. River collision segments (leaving bridges open!)
		if (this.riverX != null) {
			for (let ry = originY + 48; ry < originY + CHUNK_SIZE; ry += 96) {
				const sway = Math.sin(ry * 0.0012) * 180
				const rx = this.riverX + sway
				if (rx >= originX - this.riverHalfW && rx <= originX + CHUNK_SIZE + this.riverHalfW) {
					if (!this.bridgeYs.some((by) => Math.abs(ry - by) <= 170)) {
						colliders.push({ x: rx, y: ry, hw: this.riverHalfW - 14, hh: 48 })
					}
				}
			}
		}

		// 5. Natural clustered biome groves (2-3 varied sprites per cluster, scale 0.85-1.15, flipX)
		if (this.floraKeys.length) {
			const clusters = Math.max(4, Math.round(this.density * 0.52))
			for (let cl = 0; cl < clusters; cl++) {
				const cxp = originX + 90 + rng() * (CHUNK_SIZE - 180)
				const cyp = originY + 110 + rng() * (CHUNK_SIZE - 170)
				if (this.isOnRoad(cxp, cyp, 165) || this.isInPlaza(cxp, cyp, 500) || this.isInRiver(cxp, cyp) || this.isOnRidge(cxp, cyp, 130)) continue
				const members = 2 + (rng() > 0.45 ? 1 : 0)
				for (let m = 0; m < members; m++) {
					const wx = cxp + (rng() - 0.5) * 145
					const wy = cyp + (rng() - 0.5) * 95
					if (this.isOnRoad(wx, wy, 140) || this.isInPlaza(wx, wy, 460) || this.isInRiver(wx, wy)) continue
					const key = this.floraKeys[Math.floor(rng() * this.floraKeys.length)]
					const sc = 0.84 + rng() * 0.32
					const isSolid = /tree|pine|bamboo_tall|banyan|rock_lg|boulder|pillar|crystals|maple/.test(key)
					const sh = addContactShadow(this.scene, wx, wy - 2, 74 * sc, 18 * sc, wy - 3)
					const sp = this.scene.add.image(wx, wy, key).setOrigin(0.5, 1).setScale(sc).setFlipX(rng() > 0.5).setDepth(wy)
					objects.push(sh, sp)
					if (windRe.test(key)) trackWind(sp, wx, wy)
					if (isSolid) colliders.push({ x: wx, y: wy - 12, hw: 24 * sc, hh: 12 })
				}
			}
		}

		// 6. Grand bridges placed cleanly at exact river crossings inside chunk
		if (this.riverX != null && this.scene.textures.exists('ow_bridge_grand')) {
			for (const by of this.bridgeYs) {
				const rx = this.riverX + Math.sin(by * 0.0012) * 180
				if (rx >= originX - 80 && rx <= originX + CHUNK_SIZE + 80 && by >= originY - 80 && by <= originY + CHUNK_SIZE + 80) {
					const br = this.scene.add.image(rx, by, 'ow_bridge_grand').setOrigin(0.5, 0.5).setScale(2.1).setDepth(6)
					objects.push(br)
				}
			}
		}

		// 7. Road signposts near intersections/mid-roads
		if (this.scene.textures.exists('ow_signpost') && rng() > 0.55) {
			for (const r of this.roads) {
				const mx = (r[0] + r[2]) * 0.5
				const my = (r[1] + r[3]) * 0.5
				if (mx >= originX + 80 && mx <= originX + CHUNK_SIZE - 80 && my >= originY + 80 && my <= originY + CHUNK_SIZE - 80) {
					const sp = this.scene.add.image(mx + 125, my - 40, 'ow_signpost').setOrigin(0.5, 1).setScale(0.95).setDepth(my - 40)
					objects.push(sp)
					break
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

	overlapsCollider(x, y, hw = 18, hh = 10) {
		const cx = Math.floor(x / CHUNK_SIZE)
		const cy = Math.floor(y / CHUNK_SIZE)
		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				const ch = this.activeChunks.get(`${cx + dx}_${cy + dy}`)
				if (!ch) continue
				for (const c of ch.colliders) {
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
