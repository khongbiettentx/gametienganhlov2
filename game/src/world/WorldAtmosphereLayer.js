// Lớp khí quyển động nhẹ 60 FPS cho Intel UHD 620 (pre-bake Canvas 2D: bóng mây trôi, tia sáng chéo, phản quang nước, quầng đèn đêm)
// Không import Phaser ở top-level để module thuần JS resolveAtmosphereConfig chạy trực tiếp được trong Node --test.

const BLEND_ADD = 1
const BLEND_MULTIPLY = 2

const ZONE_SUNBEAM_META = {
	lang_khoi_dau: { color: 0xffe8a3, nightColor: 0x7dd3fc, waterColor: 0xe0f2fe, nightBeam: false, baseBeams: 3, beamAlpha: 0.085, cloudAlpha: 0.095 },
	son_mon: { color: 0xffdf9e, nightColor: 0x93c5fd, waterColor: 0xe0f2fe, nightBeam: false, baseBeams: 3, beamAlpha: 0.09, cloudAlpha: 0.1 },
	truc_lam: { color: 0xd9f99d, nightColor: 0x67e8f9, waterColor: 0xbae6fd, nightBeam: false, baseBeams: 3, beamAlpha: 0.08, cloudAlpha: 0.11 },
	ho_nguyet: { color: 0x93c5fd, nightColor: 0x7dd3fc, waterColor: 0xbae6fd, nightBeam: true, baseBeams: 2, beamAlpha: 0.075, cloudAlpha: 0.07 },
	tang_kinh_cac: { color: 0x93c5fd, nightColor: 0x7dd3fc, waterColor: 0xbae6fd, nightBeam: true, baseBeams: 2, beamAlpha: 0.075, cloudAlpha: 0.07 },
	tuyet_son: { color: 0xe0f2fe, nightColor: 0xbae6fd, waterColor: 0xffffff, nightBeam: false, baseBeams: 2, beamAlpha: 0.07, cloudAlpha: 0.08 },
	ma_vuc: { color: 0xfb923c, nightColor: 0xf97316, waterColor: 0xfde047, nightBeam: false, baseBeams: 0, beamAlpha: 0, cloudAlpha: 0.065 },
	thien_gioi: { color: 0xfef08a, nightColor: 0xfef9c3, waterColor: 0xfef9c3, nightBeam: true, baseBeams: 3, beamAlpha: 0.095, cloudAlpha: 0.09 },
}

export function resolveAtmosphereConfig(zoneKey, quality = 'high', phase = 'morning') {
	const q = String(quality || 'high').toLowerCase()
	if (q === 'off') {
		return {
			enabled: false,
			cloudAlpha: 0,
			sunbeamCount: 0,
			sunbeamColor: 0xffe8a3,
			sunbeamAlpha: 0,
			waterGlintCount: 0,
			waterGlintColor: 0xe0f2fe,
			lanternBoost: 0,
		}
	}

	const key = String(zoneKey || 'lang_khoi_dau').toLowerCase()
	const meta = ZONE_SUNBEAM_META[key] || ZONE_SUNBEAM_META.lang_khoi_dau
	const p = String(phase || 'morning').toLowerCase()
	const isNight = p === 'night'
	const isSunset = p === 'sunset' || p === 'afternoon' || p === 'dusk'
	const isMedium = q === 'medium'

	let sunbeamCount = meta.baseBeams
	let sunbeamColor = meta.color
	let sunbeamAlpha = meta.beamAlpha
	let cloudAlpha = meta.cloudAlpha
	let lanternBoost = 1.0
	let waterGlintCount = isMedium ? 12 : 24

	if (isNight) {
		sunbeamCount = meta.nightBeam ? Math.min(2, meta.baseBeams) : 0
		sunbeamColor = meta.nightColor
		sunbeamAlpha = meta.nightBeam ? meta.beamAlpha * 0.72 : 0
		cloudAlpha = meta.cloudAlpha * 0.55
		lanternBoost = 1.75
	} else if (isSunset) {
		sunbeamColor = key === 'ma_vuc' ? 0xfb923c : 0xfdba74
		sunbeamAlpha = meta.beamAlpha * 0.92
		cloudAlpha = meta.cloudAlpha * 0.85
		lanternBoost = 1.35
	}

	if (isMedium) {
		sunbeamCount = 0
		sunbeamAlpha = 0
		cloudAlpha *= 0.75
	}

	return {
		enabled: true,
		cloudAlpha,
		sunbeamCount,
		sunbeamColor,
		sunbeamAlpha,
		waterGlintCount,
		waterGlintColor: meta.waterColor,
		lanternBoost,
	}
}

function readSettingsSafe() {
	try {
		if (typeof localStorage === 'undefined') return { graphicsQuality: 'high', reduceShake: false }
		const raw = JSON.parse(localStorage.getItem('kktv_settings_v1') || '{}') || {}
		return {
			graphicsQuality: raw.graphicsQuality || 'high',
			reduceShake: Boolean(raw.reduceShake),
		}
	} catch {
		return { graphicsQuality: 'high', reduceShake: false }
	}
}

function ensureAtmosphereTextures(scene) {
	const T = scene?.textures
	if (!T || typeof T.exists !== 'function' || typeof T.createCanvas !== 'function') return false

	// 1. Bóng mây mềm 256×256 hữu cơ (tileSprite MULTIPLY)
	if (!T.exists('atm_cloud_shadow_256')) {
		const tex = T.createCanvas('atm_cloud_shadow_256', 256, 256)
		const ctx = tex.context
		ctx.fillStyle = '#ffffff'
		ctx.fillRect(0, 0, 256, 256)
		const blobs = [
			[44, 52, 68, 0.34],
			[168, 42, 74, 0.28],
			[112, 138, 86, 0.36],
			[222, 178, 66, 0.30],
			[26, 210, 62, 0.28],
		]
		for (const [cx, cy, r, a] of blobs) {
			for (const ox of [-256, 0, 256]) {
				for (const oy of [-256, 0, 256]) {
					const g = ctx.createRadialGradient(cx + ox, cy + oy, r * 0.1, cx + ox, cy + oy, r)
					g.addColorStop(0, `rgba(26, 36, 56, ${a})`)
					g.addColorStop(0.55, `rgba(38, 52, 76, ${a * 0.45})`)
					g.addColorStop(1, 'rgba(255, 255, 255, 0)')
					ctx.fillStyle = g
					ctx.beginPath()
					ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2)
					ctx.fill()
				}
			}
		}
		tex.refresh()
	}

	// 2. Tia sáng xiên mềm 160×512 (god rays ADD)
	if (!T.exists('atm_sunbeam_shaft')) {
		const tex = T.createCanvas('atm_sunbeam_shaft', 160, 512)
		const ctx = tex.context
		ctx.clearRect(0, 0, 160, 512)
		const vGrad = ctx.createLinearGradient(0, 0, 0, 512)
		vGrad.addColorStop(0, 'rgba(255,255,255,0.68)')
		vGrad.addColorStop(0.45, 'rgba(255,255,255,0.34)')
		vGrad.addColorStop(1, 'rgba(255,255,255,0)')
		ctx.fillStyle = vGrad
		ctx.beginPath()
		ctx.moveTo(46, 0)
		ctx.lineTo(114, 0)
		ctx.lineTo(156, 512)
		ctx.lineTo(4, 512)
		ctx.closePath()
		ctx.fill()
		const hMask = ctx.createLinearGradient(0, 0, 160, 0)
		hMask.addColorStop(0, 'rgba(255,255,255,0)')
		hMask.addColorStop(0.25, 'rgba(255,255,255,0.9)')
		hMask.addColorStop(0.5, 'rgba(255,255,255,1)')
		hMask.addColorStop(0.75, 'rgba(255,255,255,0.9)')
		hMask.addColorStop(1, 'rgba(255,255,255,0)')
		ctx.globalCompositeOperation = 'destination-in'
		ctx.fillStyle = hMask
		ctx.fillRect(0, 0, 160, 512)
		ctx.globalCompositeOperation = 'source-over'
		tex.refresh()
	}

	// 3. Vệt phản quang mặt nước mềm 48×10
	if (!T.exists('atm_water_glint')) {
		const tex = T.createCanvas('atm_water_glint', 48, 10)
		const ctx = tex.context
		const g = ctx.createRadialGradient(24, 5, 1, 24, 5, 22)
		g.addColorStop(0, 'rgba(255,255,255,0.95)')
		g.addColorStop(0.5, 'rgba(255,255,255,0.45)')
		g.addColorStop(1, 'rgba(255,255,255,0)')
		ctx.fillStyle = g
		ctx.save()
		ctx.scale(1, 0.28)
		ctx.beginPath()
		ctx.arc(24, 18, 22, 0, Math.PI * 2)
		ctx.fill()
		ctx.restore()
		tex.refresh()
	}

	// 4. Quầng sáng ấm mặt đất cho đèn lồng/cổng/lửa trại 128×128
	if (!T.exists('atm_lantern_pool')) {
		const tex = T.createCanvas('atm_lantern_pool', 128, 128)
		const ctx = tex.context
		const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
		g.addColorStop(0, 'rgba(255,244,214,0.85)')
		g.addColorStop(0.35, 'rgba(255,212,130,0.42)')
		g.addColorStop(0.7, 'rgba(255,176,82,0.12)')
		g.addColorStop(1, 'rgba(255,160,64,0)')
		ctx.fillStyle = g
		ctx.fillRect(0, 0, 128, 128)
		tex.refresh()
	}

	return true
}

export function attachWorldAtmosphere(scene, { zoneKey, layout, glows = [] } = {}) {
	const noop = {
		syncQuality() {},
		setTimePhase() {},
		destroy() {},
	}
	if (!scene?.add || !ensureAtmosphereTextures(scene)) return noop

	let currentPhase = scene.__worldPhase || 'morning'
	let currentSettings = readSettingsSafe()
	let cfg = resolveAtmosphereConfig(zoneKey, currentSettings.graphicsQuality, currentPhase)
	let destroyed = false

	// 1. Bóng mây trôi chéo (1 tileSprite duy nhất — chi phí GPU cực thấp)
	const cloudLayer = scene.add.tileSprite(0, 0, 1344, 784, 'atm_cloud_shadow_256')
		.setOrigin(0, 0)
		.setScrollFactor(0)
		.setTileScale(3.6, 3.6)
		.setBlendMode(BLEND_MULTIPLY)
		.setDepth(8930)
		.setAlpha(cfg.enabled ? cfg.cloudAlpha : 0)
		.setVisible(cfg.enabled && cfg.cloudAlpha > 0.005)

	// 2. Tia sáng xiên (tối đa 3 chùm pre-bake)
	const beamPositions = [
		{ x: 220, y: -60, angle: -24, scaleX: 1.55, scaleY: 1.65, ph: 0.2 },
		{ x: 590, y: -80, angle: -22, scaleX: 1.85, scaleY: 1.75, ph: 1.9 },
		{ x: 960, y: -70, angle: -26, scaleX: 1.45, scaleY: 1.55, ph: 3.4 },
	]
	const beams = beamPositions.map((bp) => {
		const spr = scene.add.image(bp.x, bp.y, 'atm_sunbeam_shaft')
			.setOrigin(0.5, 0)
			.setScrollFactor(0.18)
			.setAngle(bp.angle)
			.setScale(bp.scaleX, bp.scaleY)
			.setBlendMode(BLEND_ADD)
			.setDepth(8935)
			.setVisible(false)
		return { spr, baseX: bp.x, ph: bp.ph }
	})

	// 3. Phản quang mặt nước động dọc theo đúng layout.waterRects (pool tối đa 24 sprite)
	const waterRects = (layout?.waterRects || []).filter((r) => r && r.w > 24 && r.h > 18)
	const glints = []
	if (waterRects.length > 0) {
		const totalArea = waterRects.reduce((acc, r) => acc + r.w * r.h, 0) || 1
		let remaining = 24
		waterRects.forEach((rect, rIdx) => {
			if (remaining <= 0) return
			const share = rIdx === waterRects.length - 1
				? remaining
				: Math.max(2, Math.min(remaining, Math.round((rect.w * rect.h / totalArea) * 24)))
			remaining -= share
			for (let i = 0; i < share; i++) {
				const rx = rect.x + ((i * 97 + rIdx * 53) % Math.max(16, Math.round(rect.w - 24))) + 12
				const ry = rect.y + ((i * 41 + rIdx * 29) % Math.max(10, Math.round(rect.h - 14))) + 7
				const spr = scene.add.image(rx, ry, 'atm_water_glint')
					.setBlendMode(BLEND_ADD)
					.setDepth(6)
					.setScale(0.65 + (i % 4) * 0.24, 0.8 + (i % 2) * 0.3)
					.setAlpha(0)
					.setVisible(false)
				glints.push({
					spr,
					rect,
					x: rx,
					y: ry,
					spd: 14 + (i % 4) * 5,
					ph: i * 1.13 + rIdx * 0.7,
				})
			}
		})
	}

	// 4. Vùng sáng ấm mặt đất tại các điểm glows chính (tối đa 14 điểm)
	const lanternPools = (glows || []).slice(0, 14).map((gl, idx) => {
		const r = gl.r ?? 68
		const baseA = Math.min(0.28, (gl.alpha ?? 0.22) * 0.92)
		const spr = scene.add.image(gl.x, gl.y + 16, 'atm_lantern_pool')
			.setTint(gl.color ?? 0xffc86b)
			.setDisplaySize(r * 2.5, r * 1.75)
			.setBlendMode(BLEND_ADD)
			.setDepth(7)
			.setAlpha(baseA)
			.setVisible(false)
		return { spr, baseA, ph: idx * 0.95 }
	})

	const applyConfig = () => {
		if (destroyed) return
		cfg = resolveAtmosphereConfig(zoneKey, currentSettings.graphicsQuality, currentPhase)
		cloudLayer.setVisible(cfg.enabled && cfg.cloudAlpha > 0.005).setAlpha(cfg.cloudAlpha)

		for (let i = 0; i < beams.length; i++) {
			const show = cfg.enabled && i < cfg.sunbeamCount && cfg.sunbeamAlpha > 0.005
			beams[i].spr.setVisible(show).setTint(cfg.sunbeamColor).setAlpha(cfg.sunbeamAlpha)
		}

		for (let i = 0; i < glints.length; i++) {
			const show = cfg.enabled && i < cfg.waterGlintCount
			glints[i].spr.setVisible(show).setTint(cfg.waterGlintColor)
		}

		for (let i = 0; i < lanternPools.length; i++) {
			const lp = lanternPools[i]
			const show = cfg.enabled
			lp.spr.setVisible(show).setAlpha(Math.min(0.56, lp.baseA * cfg.lanternBoost))
		}
	}

	const onTick = (time, delta) => {
		if (destroyed || !cfg.enabled) return
		const dt = Math.min(delta || 16, 60) / 1000
		const t = (time || 0) * 0.001
		const cam = scene.cameras?.main
		const camX = cam?.scrollX || 0
		const camY = cam?.scrollY || 0

		// 1. Trôi bóng mây mượt chéo góc + đồng bộ nhẹ theo camera
		if (cloudLayer.visible) {
			cloudLayer.tilePositionX = (t * 9.5 + camX * 0.09) % 256
			cloudLayer.tilePositionY = (t * 4.2 + camY * 0.09) % 256
		}

		// 2. Tia sáng đung đưa nhẹ
		for (let i = 0; i < beams.length; i++) {
			const b = beams[i]
			if (!b.spr.visible) continue
			b.spr.x = b.baseX + Math.sin(t * 0.35 + b.ph) * 20
			b.spr.setAlpha(cfg.sunbeamAlpha * (0.82 + 0.18 * Math.sin(t * 0.65 + b.ph)))
		}

		// 3. Phản quang nước trôi & lấp lánh (chỉ cập nhật sprite nằm trong tầm nhìn camera)
		if (glints.length) {
			const minX = camX - 80
			const maxX = camX + 1360
			const minY = camY - 60
			const maxY = camY + 780
			for (let i = 0; i < glints.length && i < cfg.waterGlintCount; i++) {
				const g = glints[i]
				g.x += g.spd * dt
				if (g.x > g.rect.x + g.rect.w - 10) g.x = g.rect.x + 10
				if (g.x < minX || g.x > maxX || g.y < minY || g.y > maxY) {
					if (g.spr.alpha !== 0) g.spr.setAlpha(0)
					continue
				}
				const shimmer = Math.max(0, Math.sin(t * 2.4 + g.ph))
				g.spr.x = g.x
				g.spr.setAlpha(0.12 + shimmer * 0.38)
			}
		}

		// 4. Quầng đèn lồng thở ấm áp theo giờ ngày/đêm
		for (let i = 0; i < lanternPools.length; i++) {
			const lp = lanternPools[i]
			if (!lp.spr.visible) continue
			const breathe = 0.88 + 0.12 * Math.sin(t * 2.1 + lp.ph)
			lp.spr.setAlpha(Math.min(0.58, lp.baseA * cfg.lanternBoost * breathe))
		}
	}

	const onTimeWeather = (payload) => {
		if (payload?.phase) {
			currentPhase = payload.phase
			applyConfig()
		}
	}
	const onSettings = (ev) => {
		currentSettings = ev?.detail ? {
			graphicsQuality: ev.detail.graphicsQuality || 'high',
			reduceShake: Boolean(ev.detail.reduceShake),
		} : readSettingsSafe()
		applyConfig()
	}

	applyConfig()
	scene.events?.on?.('update', onTick)
	scene.events?.on?.('world-time-weather', onTimeWeather)
	if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', onSettings)

	const destroy = () => {
		if (destroyed) return
		destroyed = true
		scene.events?.off?.('update', onTick)
		scene.events?.off?.('world-time-weather', onTimeWeather)
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', onSettings)
		cloudLayer.destroy?.()
		beams.forEach((b) => b.spr?.destroy?.())
		glints.forEach((g) => g.spr?.destroy?.())
		lanternPools.forEach((lp) => lp.spr?.destroy?.())
	}
	scene.events?.once?.('shutdown', destroy)

	return {
		syncQuality(override) {
			currentSettings = override || readSettingsSafe()
			applyConfig()
		},
		setTimePhase(phaseKey) {
			currentPhase = phaseKey || 'morning'
			applyConfig()
		},
		destroy,
	}
}
