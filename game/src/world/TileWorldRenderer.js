// Bộ dựng địa hình Chunk 512x512 RenderTexture cho bản đồ 4800x2880 (Wave 17: Autotile bo góc hữu cơ, viền bờ, bóng vách đá & micro-props nướng sẵn 0 draw-call thừa)
import { TILE_SIZE } from './ZoneBlueprints.js'
import { ensureBiomeTileAtlas, getBiomePalette, TILE_INDEX } from './TileAtlasFactory.js'

const CHUNK_SIZE = 512

function hashTile(tx, ty) {
	let n = (tx * 73856093) ^ (ty * 19349663)
	n = ((n >> 13) ^ n) * 1274126177
	return ((n ^ (n >> 16)) >>> 0)
}

function insideRect(x, y, r) {
	return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h
}

function findStyle(x, y, list) {
	for (let i = list.length - 1; i >= 0; i--) {
		if (insideRect(x, y, list[i])) return list[i].style || 'stone'
	}
	return null
}

function inAny(x, y, list) {
	for (let i = 0; i < list.length; i++) {
		if (insideRect(x, y, list[i])) return true
	}
	return false
}

function hexNum(cssHex, fallback = 0x8b6f47) {
	if (typeof cssHex === 'string' && cssHex.startsWith('#')) return parseInt(cssHex.slice(1), 16)
	return fallback
}

export function renderTileWorld(scene, layout, registerCullableFn) {
	const atlasKey = ensureBiomeTileAtlas(scene, layout.biome)
	const palette = getBiomePalette(layout.biome)
	const worldW = layout.worldW
	const worldH = layout.worldH
	const cols = Math.ceil(worldW / CHUNK_SIZE)
	const rows = Math.ceil(worldH / CHUNK_SIZE)

	const dirtCol = hexNum(palette.dirtDark, 0x70583a)
	const rimCol = hexNum(palette.waterRim, 0x9ad0e8)
	const cliffTopCol = hexNum(palette.cliffTop, 0x8f8d82)
	const groundSpeckCol = hexNum(palette.speck, 0x6ea05a)
	const bridgeDarkCol = hexNum(palette.bridgeDark, 0x5b391e)
	const foamCol = layout.biome === 'demon' ? 0xfef08a : 0xe0f2fe
	const sandCol = layout.biome === 'snow' ? 0xe6f2fa : layout.biome === 'demon' ? 0x593732 : 0xcab58a

	const chunks = []
	const glints = []

	const stamp = scene.add.image(0, 0, atlasKey, 0).setOrigin(0, 0).setVisible(false)
	const edgeG = scene.add.graphics().setVisible(false)

	for (let cy = 0; cy < rows; cy++) {
		for (let cx = 0; cx < cols; cx++) {
			const ox = cx * CHUNK_SIZE
			const oy = cy * CHUNK_SIZE
			const cw = Math.min(CHUNK_SIZE, worldW - ox)
			const ch = Math.min(CHUNK_SIZE, worldH - oy)
			const rt = scene.add.renderTexture(ox, oy, cw, ch).setOrigin(0, 0).setDepth(0)
			rt.beginDraw()

			const tilesX = Math.ceil(cw / TILE_SIZE)
			const tilesY = Math.ceil(ch / TILE_SIZE)

			for (let ly = 0; ly < tilesY; ly++) {
				const wy = oy + ly * TILE_SIZE
				const cyWorld = wy + TILE_SIZE * 0.5
				const ty = Math.floor(wy / TILE_SIZE)

				for (let lx = 0; lx < tilesX; lx++) {
					const wx = ox + lx * TILE_SIZE
					const cxWorld = wx + TILE_SIZE * 0.5
					const tx = Math.floor(wx / TILE_SIZE)

					let fIdx
					const onBridge = inAny(cxWorld, cyWorld, layout.bridgeRects || [])
					const inWater = !onBridge && inAny(cxWorld, cyWorld, layout.waterRects || [])
					const inCliff = inAny(cxWorld, cyWorld, layout.cliffRects || [])

					if (onBridge) {
						fIdx = TILE_INDEX.BRIDGE
					} else if (inCliff) {
						const belowCliff = inAny(cxWorld, cyWorld + TILE_SIZE, layout.cliffRects || [])
						fIdx = belowCliff ? TILE_INDEX.CLIFF_TOP : TILE_INDEX.CLIFF
					} else if (inWater) {
						const deep =
							inAny(cxWorld - TILE_SIZE, cyWorld, layout.waterRects || []) &&
							inAny(cxWorld + TILE_SIZE, cyWorld, layout.waterRects || []) &&
							inAny(cxWorld, cyWorld - TILE_SIZE, layout.waterRects || []) &&
							inAny(cxWorld, cyWorld + TILE_SIZE, layout.waterRects || [])
						const isRim =
							!inAny(cxWorld, cyWorld - TILE_SIZE, layout.waterRects || []) ||
							!inAny(cxWorld, cyWorld + TILE_SIZE, layout.waterRects || []) ||
							!inAny(cxWorld - TILE_SIZE, cyWorld, layout.waterRects || []) ||
							!inAny(cxWorld + TILE_SIZE, cyWorld, layout.waterRects || [])
						fIdx = deep ? TILE_INDEX.WATER_DEEP : isRim ? TILE_INDEX.WATER_RIM : TILE_INDEX.WATER
					} else {
						const plazaStyle = findStyle(cxWorld, cyWorld, layout.plazas || [])
						const roadStyle = plazaStyle || findStyle(cxWorld, cyWorld, layout.roads || [])
						if (roadStyle === 'dojo') fIdx = TILE_INDEX.DOJO
						else if (roadStyle === 'academy') fIdx = TILE_INDEX.ACADEMY
						else if (roadStyle === 'arena') fIdx = TILE_INDEX.ARENA
						else if (roadStyle === 'stone') fIdx = TILE_INDEX.STONE
						else if (roadStyle === 'dirt') fIdx = TILE_INDEX.DIRT
						else {
							const h = hashTile(tx, ty) % 100
							fIdx = h < 8 ? TILE_INDEX.GROUND_FLOWER : (h % 4)
						}
					}

					stamp.setFrame(fIdx)
					rt.batchDraw(stamp, lx * TILE_SIZE, ly * TILE_SIZE)
				}
			}

			// Lớp Autotile bo góc hữu cơ + bóng vách đá 2.5D + bọt nước + bụi cỏ/đá nhỏ nướng sẵn vào chunk
			edgeG.clear()
			for (let ly = 0; ly < tilesY; ly++) {
				const wy = oy + ly * TILE_SIZE
				const cyWorld = wy + TILE_SIZE * 0.5
				const ty = Math.floor(wy / TILE_SIZE)
				const py = ly * TILE_SIZE

				for (let lx = 0; lx < tilesX; lx++) {
					const wx = ox + lx * TILE_SIZE
					const cxWorld = wx + TILE_SIZE * 0.5
					const tx = Math.floor(wx / TILE_SIZE)
					const px = lx * TILE_SIZE
					const h = hashTile(tx, ty)

					const onBridge = inAny(cxWorld, cyWorld, layout.bridgeRects || [])
					const inWater = !onBridge && inAny(cxWorld, cyWorld, layout.waterRects || [])
					const inCliff = inAny(cxWorld, cyWorld, layout.cliffRects || [])

					if (inWater) {
						const wN = inAny(cxWorld, cyWorld - TILE_SIZE, layout.waterRects || [])
						const wS = inAny(cxWorld, cyWorld + TILE_SIZE, layout.waterRects || [])
						const wW = inAny(cxWorld - TILE_SIZE, cyWorld, layout.waterRects || [])
						const wE = inAny(cxWorld + TILE_SIZE, cyWorld, layout.waterRects || [])
						// Bờ cát/sỏi bo góc nhẹ & đường bọt nước
						if (!wN) {
							edgeG.fillStyle(sandCol, 0.72)
							edgeG.fillRect(px, py, TILE_SIZE, 6)
							edgeG.fillStyle(foamCol, 0.45)
							edgeG.fillRect(px + (h % 6), py + 6, 16, 2)
						}
						if (!wS) {
							edgeG.fillStyle(sandCol, 0.72)
							edgeG.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE, 6)
							edgeG.fillStyle(foamCol, 0.35)
							edgeG.fillRect(px + ((h >> 3) % 8), py + TILE_SIZE - 8, 14, 2)
						}
						if (!wW) {
							edgeG.fillStyle(sandCol, 0.65)
							edgeG.fillRect(px, py, 6, TILE_SIZE)
						}
						if (!wE) {
							edgeG.fillStyle(sandCol, 0.65)
							edgeG.fillRect(px + TILE_SIZE - 6, py, 6, TILE_SIZE)
						}
						// Bo góc ngoài sông/hồ tạo cảm giác hữu cơ
						if (!wN && !wW) { edgeG.fillStyle(groundSpeckCol, 0.9); edgeG.fillTriangle(px, py, px + 14, py, px, py + 14) }
						if (!wN && !wE) { edgeG.fillStyle(groundSpeckCol, 0.9); edgeG.fillTriangle(px + TILE_SIZE, py, px + TILE_SIZE - 14, py, px + TILE_SIZE, py + 14) }
						if (!wS && !wW) { edgeG.fillStyle(groundSpeckCol, 0.9); edgeG.fillTriangle(px, py + TILE_SIZE, px + 14, py + TILE_SIZE, px, py + TILE_SIZE - 14) }
						if (!wS && !wE) { edgeG.fillStyle(groundSpeckCol, 0.9); edgeG.fillTriangle(px + TILE_SIZE, py + TILE_SIZE, px + TILE_SIZE - 14, py + TILE_SIZE, px + TILE_SIZE, py + TILE_SIZE - 14) }
						continue
					}

					if (inCliff) {
						const cN = inAny(cxWorld, cyWorld - TILE_SIZE, layout.cliffRects || [])
						if (!cN) {
							edgeG.fillStyle(groundSpeckCol, 0.55)
							edgeG.fillRect(px, py, TILE_SIZE, 5)
						}
						continue
					}

					// Bóng đổ mềm phía Nam chân vách đá tạo chiều sâu 2.5D
					const hasCliffNorth = inAny(cxWorld, cyWorld - TILE_SIZE, layout.cliffRects || [])
					if (hasCliffNorth) {
						edgeG.fillStyle(0x0b1220, 0.28)
						edgeG.fillRect(px, py, TILE_SIZE, 16)
						edgeG.fillStyle(0x0b1220, 0.12)
						edgeG.fillRect(px, py + 16, TILE_SIZE, 8)
					}

					const isPaved = Boolean(findStyle(cxWorld, cyWorld, layout.plazas || []) || findStyle(cxWorld, cyWorld, layout.roads || []))
					if (!onBridge && isPaved) {
						// Viền cỏ/đất tràn nhẹ lên mép đường/quảng trường để hết vuông góc cứng
						const pN = Boolean(findStyle(cxWorld, cyWorld - TILE_SIZE, layout.plazas || []) || findStyle(cxWorld, cyWorld - TILE_SIZE, layout.roads || []))
						const pS = Boolean(findStyle(cxWorld, cyWorld + TILE_SIZE, layout.plazas || []) || findStyle(cxWorld, cyWorld + TILE_SIZE, layout.roads || []))
						const pW = Boolean(findStyle(cxWorld - TILE_SIZE, cyWorld, layout.plazas || []) || findStyle(cxWorld - TILE_SIZE, cyWorld, layout.roads || []))
						const pE = Boolean(findStyle(cxWorld + TILE_SIZE, cyWorld, layout.plazas || []) || findStyle(cxWorld + TILE_SIZE, cyWorld, layout.roads || []))
						edgeG.fillStyle(dirtCol, 0.34)
						if (!pN) edgeG.fillRect(px, py, TILE_SIZE, 4)
						if (!pS) edgeG.fillRect(px, py + TILE_SIZE - 4, TILE_SIZE, 4)
						if (!pW) edgeG.fillRect(px, py, 4, TILE_SIZE)
						if (!pE) edgeG.fillRect(px + TILE_SIZE - 4, py, 4, TILE_SIZE)
						if (!pN && !pW) { edgeG.fillStyle(groundSpeckCol, 0.55); edgeG.fillCircle(px + 2, py + 2, 6) }
						if (!pN && !pE) { edgeG.fillStyle(groundSpeckCol, 0.55); edgeG.fillCircle(px + TILE_SIZE - 2, py + 2, 6) }
						if (!pS && !pW) { edgeG.fillStyle(groundSpeckCol, 0.55); edgeG.fillCircle(px + 2, py + TILE_SIZE - 2, 6) }
						if (!pS && !pE) { edgeG.fillStyle(groundSpeckCol, 0.55); edgeG.fillCircle(px + TILE_SIZE - 2, py + TILE_SIZE - 2, 6) }
					} else if (!onBridge) {
						// Micro-props nướng sẵn: bụi cỏ, sỏi nhỏ, cụm hoa dại (0 draw-call lúc chạy)
						const roll = h % 100
						if (roll < 7) {
							const sx = px + 6 + (h % 16)
							const sy = py + 8 + ((h >> 4) % 16)
							edgeG.fillStyle(groundSpeckCol, 0.72)
							edgeG.fillCircle(sx, sy, 4)
							edgeG.fillCircle(sx + 5, sy + 1, 3)
						} else if (roll === 9 || roll === 10) {
							const sx = px + 10 + (h % 12)
							const sy = py + 10 + ((h >> 3) % 12)
							edgeG.fillStyle(cliffTopCol, 0.78)
							edgeG.fillCircle(sx, sy, 3)
							edgeG.fillCircle(sx + 4, sy + 2, 2)
						}
					}
				}
			}

			// Lan can cầu gỗ/ngọc + trụ cầu + viền quảng trường & hàng rào gỗ thấp
			for (const br of layout.bridgeRects || []) {
				if (br.x + br.w < ox || br.x > ox + cw || br.y + br.h < oy || br.y > oy + ch) continue
				edgeG.fillStyle(bridgeDarkCol, 0.95)
				edgeG.fillRect(br.x - ox, br.y - oy, 9, br.h)
				edgeG.fillRect(br.x + br.w - 9 - ox, br.y - oy, 9, br.h)
				edgeG.fillStyle(rimCol, 0.25)
				edgeG.fillRect(br.x - ox + 9, br.y - oy, 3, br.h)
				for (let py = 12; py < br.h - 10; py += 44) {
					edgeG.fillStyle(0xfef3c7, 0.35)
					edgeG.fillRect(br.x - ox + 2, br.y - oy + py, 5, 6)
					edgeG.fillRect(br.x + br.w - 7 - ox, br.y - oy + py, 5, 6)
				}
			}
			for (const pl of layout.plazas || []) {
				if (pl.x + pl.w < ox || pl.x > ox + cw || pl.y + pl.h < oy || pl.y > oy + ch) continue
				const borderCol = pl.style === 'academy' ? 0xc9a24b : pl.style === 'dojo' ? 0x8b6840 : 0x3b352c
				edgeG.lineStyle(4, borderCol, 0.56)
				edgeG.strokeRoundedRect(pl.x - ox + 2, pl.y - oy + 2, pl.w - 4, pl.h - 4, 14)
				// Trụ rào gỗ trang trí quanh sân võ/quảng trường (chừa lối đi giữa)
				if (pl.style === 'dojo' || pl.style === 'academy') {
					edgeG.fillStyle(borderCol, 0.85)
					for (let rx = pl.x + 24; rx < pl.x + pl.w - 24; rx += 64) {
						if (Math.abs(rx - (pl.x + pl.w * 0.5)) < 110) continue
						edgeG.fillRect(rx - ox, pl.y - oy, 6, 8)
						edgeG.fillRect(rx - ox, pl.y + pl.h - 8 - oy, 6, 8)
					}
				}
			}
			rt.batchDraw(edgeG, 0, 0)
			rt.endDraw()

			chunks.push(rt)
			registerCullableFn?.(scene, {
				getX: () => ox + cw * 0.5,
				getY: () => oy + ch * 0.5,
				padX: cw * 0.5 + 180,
				padY: ch * 0.5 + 180,
				objs: [rt],
			})
		}
	}

	stamp.destroy()
	edgeG.destroy()

	// Gợn sóng nước lấp lánh nhẹ trên mặt sông/hồ (culling 2D)
	const glintCol = layout.biome === 'demon' ? 0xfbbf24 : 0xe0f2fe
	for (const wt of layout.waterRects || []) {
		const count = Math.min(10, Math.max(3, Math.floor(wt.w / 240)))
		for (let i = 0; i < count; i++) {
			const gx = wt.x + 80 + ((wt.w - 160) * i) / Math.max(1, count - 1)
			const gy = wt.y + 48 + ((i * 67) % Math.max(40, wt.h - 96))
			if (inAny(gx, gy, layout.bridgeRects || [])) continue
			const g = scene.add.rectangle(gx, gy, 34, 3, glintCol, 0.34).setDepth(3)
			const tw = scene.tweens.add({
				targets: g,
				alpha: { from: 0.14, to: 0.56 },
				scaleX: { from: 0.85, to: 1.25 },
				duration: 1400 + (i * 190) % 700,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.inOut',
			})
			glints.push(g)
			registerCullableFn?.(scene, { getX: () => gx, getY: () => gy, padX: 120, padY: 120, objs: [g], tweens: [tw] })
		}
	}

	const cleanup = () => {
		for (const rt of chunks) rt?.destroy?.()
		chunks.length = 0
		for (const g of glints) g?.destroy?.()
		glints.length = 0
	}
	scene.events.once('shutdown', cleanup)

	return { chunks, glints, cleanup }
}
