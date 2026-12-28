// Chủ đề hoa anh đào: cánh hoa rơi, tán hoa, sắc trời theo ải
const SKY = [0xff9ec4, 0xff8a5c, 0x5a3a9e] // ban ngày, hoàng hôn, đêm
const rnd = (a, b) => a + Math.random() * (b - a)

export function addSakura(scene) {
	const g = scene.make.graphics({ add: false })
	g.fillStyle(0xffc1da).fillEllipse(8, 6, 15, 9)
	g.fillStyle(0xffe6f0).fillEllipse(11, 6, 7, 4)
	g.generateTexture('petal', 16, 12)
	g.clear()
	// một chùm hoa 5 cánh
	g.fillStyle(0xffaecb)
	for (let i = 0; i < 5; i++) {
		const a = (i * Math.PI * 2) / 5
		g.fillCircle(16 + Math.cos(a) * 8, 16 + Math.sin(a) * 8, 7)
	}
	g.fillStyle(0xd9467e).fillCircle(16, 16, 4)
	g.generateTexture('blossom', 32, 32)
	g.destroy()

	for (const ts of scene.layers) {
		if (['far', 'mid', 'bamboo'].includes(ts.layer.name)) ts.setTint(0xffc4dc)
	}
	const tint = scene.add.rectangle(0, 0, 1280, 560, SKY[0], 0.16).setOrigin(0).setScrollFactor(0).setDepth(7.5)

	// tán hoa ở hai góc trên
	const blooms = []
	for (let i = 0; i < 110; i++) {
		const spread = Math.random() ** 1.6 * 360
		const x = i % 2 ? spread : 1280 - spread
		const y = rnd(-10, 150 * (1 - spread / 420))
		blooms.push(scene.add.image(x, y, 'blossom').setScale(rnd(0.5, 1.2)).setScrollFactor(0).setDepth(19))
	}
	const petals = []
	for (let i = 0; i < 70; i++) {
		const p = scene.add.image(rnd(0, 1280), rnd(0, 720), 'petal').setScrollFactor(0).setDepth(19).setScale(rnd(0.6, 1.4))
		p.fall = rnd(30, 80)
		p.phase = rnd(0, 6)
		petals.push(p)
	}
	let stage = 0
	scene.events.on('update', (time, delta) => {
		const dt = delta / 1000
		for (const p of petals) {
			p.setVisible(false)
			p.y += p.fall * dt
			p.x += (Math.sin(time / 700 + p.phase) * 35 - 25) * dt
			p.angle += p.fall * dt
			if (p.y > 730 || p.x < -20) p.setPosition(rnd(100, 1380), -20)
		}
		blooms.forEach((b, i) => (b.setVisible(false).angle = Math.sin(time / 900 + i) * 6))
		const now = scene.game?.stageIndex || 0
		if (now !== stage) {
			stage = now
			tint.setFillStyle(SKY[now], now === 2 ? 0.34 : 0.2)
		}
	})
}

export function lobbySakura(parent) {
	const style = document.createElement('style')
	style.textContent = '@keyframes sakura{to{transform:translate(-140px,760px) rotate(540deg)}}'
	document.head.append(style)
	for (let i = 0; i < 28; i++) {
		const p = document.createElement('i')
		p.style.cssText = `position:absolute;pointer-events:none;top:-20px;left:${rnd(0, 1400)}px;width:14px;height:10px;border-radius:80% 0;background:#ffc1da;animation:sakura ${rnd(7, 14)}s linear -${rnd(0, 14)}s infinite`
		parent.append(p)
	}
}
