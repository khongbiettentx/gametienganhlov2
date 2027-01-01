// Bộ dựng bản đồ tranh vẽ toàn cảnh 2D (Painted Scenic Master) kèm lớp che mái/tán cây 2.5D trích trực tiếp từ tranh gốc
import Phaser from 'phaser'

export function renderPaintedWorld(scene, layout, mapKey, registerCullable) {
	const worldW = layout.worldW
	const worldH = layout.worldH
	if (!scene.textures.exists(mapKey)) return null

	// 1. Nền tranh chính toàn bản đồ (depth 0 — khớp 100% pixel mỹ thuật, không đường nối)
	const bg = scene.add.image(0, 0, mapKey)
		.setOrigin(0, 0)
		.setDisplaySize(worldW, worldH)
		.setDepth(0)

	// 2. Lớp mái nhà / cổng Học Viện / tán đào lớn trích bằng setCrop từ chính texture tranh (0 KB tải thêm!)
	const tex = scene.textures.get(mapKey)
	const srcImg = tex?.getSourceImage?.()
	const texW = srcImg?.width || worldW
	const texH = srcImg?.height || worldH
	const sx = texW / worldW
	const sy = texH / worldH

	const strips = layout.foregroundStrips || []
	for (const st of strips) {
		const rx = Phaser.Math.Clamp(st.x, 0, worldW)
		const ry = Phaser.Math.Clamp(st.y, 0, worldH)
		const rw = Phaser.Math.Clamp(st.w, 1, worldW - rx)
		const rh = Phaser.Math.Clamp(st.h, 1, worldH - ry)
		const cx = Math.floor(rx * sx)
		const cy = Math.floor(ry * sy)
		const cw = Math.max(1, Math.ceil(rw * sx))
		const ch = Math.max(1, Math.ceil(rh * sy))

		const over = scene.add.image(0, 0, mapKey)
			.setOrigin(0, 0)
			.setDisplaySize(worldW, worldH)
			.setCrop(cx, cy, cw, ch)
			.setDepth(st.depthY)

		if (registerCullable) {
			registerCullable(scene, {
				getX: () => rx + rw / 2,
				getY: () => ry + rh / 2,
				padX: Math.round(rw / 2) + 120,
				padY: Math.round(rh / 2) + 120,
				objs: [over],
			})
		}
		if (!scene.__canopyBlocks) scene.__canopyBlocks = []
		scene.__canopyBlocks.push({
			id: st.id || `fg_${rx}_${ry}`,
			x: rx + rw / 2,
			y: st.depthY,
			canopy: {
				w: rw,
				h: rh,
				offsetY: (ry + rh / 2) - st.depthY,
				minAlpha: st.minAlpha ?? 0.56,
			},
			minAlpha: st.minAlpha ?? 0.56,
			spr: over,
		})
	}

	return bg
}
