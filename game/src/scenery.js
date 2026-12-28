// Không khí riêng cho từng ải: đổi màu nền và hạt hiệu ứng vẽ bằng code
const TINTS = [
	// ải 1: hoa anh đào, ải 2: độc cốc, ải 3: ma giáo
	{ all: 0xffdde8, bamboo_back: 0xffa9c6, foreground_branch: 0xff9fc0 },
	{ all: 0x9fd6a0, sky: 0x86b87a },
	{ all: 0xb47a9e, sky: 0x8a3f5c, clouds: 0x6a3a66 },
]

function textures(scene) {
	if (scene.textures.exists('fx_petal')) return
	const g = scene.make.graphics({ add: false })
	const draw = (key, w, h, fn) => {
		g.clear()
		g.fillStyle(0xffffff, 1)
		fn()
		g.generateTexture(key, w, h)
	}
	draw('fx_petal', 14, 10, () => g.fillEllipse(7, 5, 13, 8))
	draw('fx_dot', 16, 16, () => g.fillCircle(8, 8, 7))
	draw('fx_rain', 2, 22, () => g.fillRect(0, 0, 2, 22))
	g.destroy()
}

export default function applyScenery(scene, stage) {
	textures(scene)
	const s = scene.scenery || (scene.scenery = { items: [] })
	s.items.forEach((item) => item.destroy ? item.destroy() : item.remove())
	s.items = []
	// Khi đã bật hệ thống sàn đấu 5 layer rời (BattleStageLayers), KHÔNG vẽ đè 1 ảnh background dính liền bg_${stage}
	if (scene.stageLayers) {
		return
	}
	for (const layer of scene.layers) layer.setTint(TINTS[stage][layer.layer.key] || TINTS[stage].all)

	// ảnh nền riêng của từng ải, phủ lên các lớp rừng trúc (rộng hơn khung để rung/phóng không hở mép)
	const hasBg = scene.textures.exists(`bg_${stage}`)
	for (const layer of scene.layers) layer.setVisible(!hasBg)
	if (hasBg) {
		s.items.push(scene.add.image(640, 360, `bg_${stage}`).setScrollFactor(0).setDepth(8.4))
		if (s.stage !== undefined && s.stage !== stage) scene.cameras.main.fadeIn(350)
		s.stage = stage
	}

	const emit = (key, config, depth = 18) => {
		const p = scene.add.particles(key).setDepth(depth)
		p.createEmitter(config).setScrollFactor(0)
		s.items.push(p)
	}
	if (stage === 0) {
		emit('fx_petal', { x: { min: 0, max: 1500 }, y: -20, speedX: { min: -90, max: -30 }, speedY: { min: 50, max: 110 }, rotate: { start: 0, end: 360 }, lifespan: 9000, frequency: 110, scale: { min: 0.6, max: 1.2 }, tint: [0xffb7cf, 0xff8fb4, 0xffe0ea] })
	} else if (stage === 1) {
		// bong bóng khí độc và sương thấp
		emit('fx_dot', { x: { min: 0, max: 1280 }, y: { min: 600, max: 700 }, speedY: { min: -70, max: -25 }, lifespan: 4000, frequency: 160, scale: { min: 0.3, max: 0.9 }, alpha: { start: 0.7, end: 0 }, tint: 0x8dff5a, blendMode: 'ADD' })
		emit('fx_dot', { x: { min: -100, max: 1280 }, y: { min: 540, max: 620 }, speedX: { min: 10, max: 35 }, lifespan: 7000, frequency: 350, scale: { min: 8, max: 14 }, alpha: { start: 0.12, end: 0 }, tint: 0x5a9a3a }, 9)
	} else {
		// mưa, tàn lửa và sấm chớp
		emit('fx_rain', { x: { min: 0, max: 1500 }, y: -30, speedX: -180, speedY: { min: 700, max: 900 }, rotate: 12, lifespan: 1100, frequency: 15, quantity: 2, alpha: 0.4, tint: 0xb8c8ff })
		emit('fx_dot', { x: { min: 0, max: 1280 }, y: 700, speedY: { min: -120, max: -40 }, speedX: { min: -30, max: 30 }, lifespan: 3500, frequency: 200, scale: { start: 0.35, end: 0 }, tint: 0xff6a2a, blendMode: 'ADD' })
		const flash = scene.add.rectangle(0, 0, 1280, 560, 0xdfe6ff).setOrigin(0).setScrollFactor(0).setDepth(8.45).setAlpha(0)
		const bolt = scene.time.addEvent({ delay: 4500, loop: true, callback: () => scene.tweens.add({ targets: flash, alpha: { from: 0.6, to: 0 }, duration: 260 }) })
		s.items.push(flash, bolt)
	}
}
