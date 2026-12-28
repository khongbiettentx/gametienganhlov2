// Vẽ đồ họa tạm (thủy mặc + pixel art) bằng Canvas khi thiếu file trong public/images/
import Phaser from 'phaser'

const TW = 1024 // chiều rộng ô lặp (tileable theo chiều ngang)
const TAU = Math.PI * 2

function rng(seed) {
	let a = seed >>> 0
	return () => {
		a |= 0
		a = (a + 0x6d2b79f5) | 0
		let t = Math.imul(a ^ (a >>> 15), 1 | a)
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

function canvasTex(scene, key, w, h) {
	return scene.textures.createCanvas(key, w, h)
}

// Gọi fn tại x, x-TW, x+TW để mép trái/phải liền mạch
function wrap(fn, x, margin = 200) {
	fn(x)
	if (x < margin) fn(x + TW)
	if (x > TW - margin) fn(x - TW)
}

function leaf(ctx, x, y, len, ang, wid, color) {
	ctx.save()
	ctx.translate(x, y)
	ctx.rotate(ang)
	ctx.fillStyle = color
	ctx.beginPath()
	ctx.moveTo(0, 0)
	ctx.quadraticCurveTo(len * 0.5, -wid, len, 0)
	ctx.quadraticCurveTo(len * 0.5, wid * 0.6, 0, 0)
	ctx.fill()
	ctx.restore()
}

// Đường đỉnh núi tuần hoàn (chu kỳ nguyên) => lặp liền mạch
function ridge(x, base, comps) {
	let y = base
	for (const [k, amp, ph, ridged] of comps) {
		const s = Math.sin((TAU * k * x) / TW + ph)
		y += amp * (ridged ? -Math.abs(s) : s)
	}
	return y
}

// Viền mực 1px quanh hình pixel art để nhân vật sắc nét, không bị bệt/nhựa
function inkOutline(ctx, w, h, col = '#111319') {
	const img = ctx.getImageData(0, 0, w, h)
	const d = img.data
	const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 20
	ctx.fillStyle = col
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			if (solid(x, y)) continue
			if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
				ctx.fillRect(x, y, 1, 1)
			}
		}
	}
}

const GEN = {
	sky(scene) {
		const t = canvasTex(scene, 'sky', TW, 720)
		const c = t.context
		const g = c.createLinearGradient(0, 0, 0, 720)
		g.addColorStop(0, '#7c9eb2')
		g.addColorStop(0.35, '#c4d6d6')
		g.addColorStop(0.72, '#eee6ce')
		g.addColorStop(1, '#e8ddc2')
		c.fillStyle = g
		c.fillRect(0, 0, TW, 720)
		// vân giấy tuyên chỉ nhẹ
		const r = rng(42)
		for (let i = 0; i < 420; i++) {
			c.fillStyle = r() < 0.5 ? 'rgba(255,252,240,0.06)' : 'rgba(60,72,78,0.035)'
			c.fillRect(r() * TW, r() * 720, 12 + r() * 60, 1 + r() * 2)
		}
		// mặt trời thủy mặc đỏ son
		const sg = c.createRadialGradient(560, 235, 10, 560, 235, 130)
		sg.addColorStop(0, 'rgba(218,88,68,0.62)')
		sg.addColorStop(0.32, 'rgba(225,108,84,0.42)')
		sg.addColorStop(0.65, 'rgba(238,165,134,0.16)')
		sg.addColorStop(1, 'rgba(240,200,170,0)')
		c.fillStyle = sg
		c.fillRect(410, 90, 300, 300)
		t.refresh()
	},

	clouds(scene) {
		const t = canvasTex(scene, 'clouds', TW, 300)
		const c = t.context
		const r = rng(11)
		for (let i = 0; i < 9; i++) {
			const cx = r() * TW
			const cy = 40 + r() * 190
			const w = 140 + r() * 200
			const h = 18 + r() * 26
			wrap((x) => {
				for (let j = 0; j < 6; j++) {
					const ox = x + (r() - 0.5) * w
					const oy = cy + (r() - 0.5) * h
					const rr = w * (0.25 + r() * 0.2)
					const g = c.createRadialGradient(ox, oy, 0, ox, oy, rr)
					g.addColorStop(0, 'rgba(255,255,255,0.55)')
					g.addColorStop(1, 'rgba(255,255,255,0)')
					c.save()
					c.translate(ox, oy)
					c.scale(1, h / (w * 0.4))
					c.translate(-ox, -oy)
					c.fillStyle = g
					c.beginPath()
					c.arc(ox, oy, rr, 0, TAU)
					c.fill()
					c.restore()
				}
			}, cx, 300)
		}
		t.refresh()
	},

	mountain_far(scene) {
		const H = 360
		const t = canvasTex(scene, 'mountain_far', TW, H)
		const c = t.context
		const comps = [
			[2, 55, 0.4, true],
			[3, 30, 1.7, true],
			[5, 14, 2.9, false],
			[9, 5, 0.3, false],
		]
		for (let x = 0; x < TW; x++) {
			const y = ridge(x, 150, comps)
			// thân núi: nhạt dần, gần như hòa vào bầu trời
			const g = c.createLinearGradient(0, y, 0, H)
			g.addColorStop(0, 'rgba(186,203,214,0.95)')
			g.addColorStop(1, 'rgba(206,220,224,0.6)')
			c.fillStyle = g
			c.fillRect(x, y, 1, H - y)
			// tuyết phủ ở các đỉnh cao
			const snow = Math.max(0, 118 - y) * 1.6 + (y < 105 ? 10 : 0)
			if (y < 118) {
				c.fillStyle = 'rgba(250,252,252,0.92)'
				c.fillRect(x, y, 1, Math.min(snow, 50) + Math.sin(x * 0.35) * 3)
			}
		}
		t.refresh()
	},

	mountain_mid(scene) {
		const H = 300
		const t = canvasTex(scene, 'mountain_mid', TW, H)
		const c = t.context
		const comps = [
			[2, 28, 2.2, false],
			[4, 18, 0.9, true],
			[7, 8, 1.3, false],
			[13, 3, 0.1, false],
		]
		for (let x = 0; x < TW; x++) {
			const y = ridge(x, 105, comps)
			const g = c.createLinearGradient(0, y, 0, H)
			g.addColorStop(0, '#5c7a72')
			g.addColorStop(1, '#8fa9a0')
			c.fillStyle = g
			c.fillRect(x, y, 1, H - y)
		}
		// rừng thông phủ trên sườn núi
		const r = rng(5)
		for (let i = 0; i < 90; i++) {
			const x0 = Math.floor(r() * TW)
			const s = 10 + r() * 18
			wrap((x) => {
				const y = ridge(((x % TW) + TW) % TW, 105, comps) + 4 + r() * 20
				c.fillStyle = 'rgba(52,84,72,0.85)'
				c.beginPath()
				c.moveTo(x, y - s * 1.6)
				c.lineTo(x + s * 0.5, y)
				c.lineTo(x - s * 0.5, y)
				c.fill()
			}, x0, 40)
		}
		// dải sương cuối núi
		const mg = c.createLinearGradient(0, 120, 0, H)
		mg.addColorStop(0, 'rgba(232,240,236,0)')
		mg.addColorStop(1, 'rgba(232,240,236,0.8)')
		c.fillStyle = mg
		c.fillRect(0, 120, TW, H - 120)
		t.refresh()
	},

	bamboo_back(scene) {
		const H = 580
		const t = canvasTex(scene, 'bamboo_back', TW, H)
		const c = t.context
		const r = rng(77)
		const stalks = []
		for (let i = 0; i < 34; i++) stalks.push({ x: r() * TW, w: 7 + r() * 8, tone: r() })
		stalks.sort((a, b) => a.tone - b.tone)
		for (const s of stalks) {
			const dark = 0.55 + s.tone * 0.3
			const body = `rgb(${Math.round(84 * dark + 20)},${Math.round(122 * dark + 25)},${Math.round(88 * dark + 20)})`
			const joint = `rgb(${Math.round(50 * dark)},${Math.round(84 * dark)},${Math.round(58 * dark)})`
			wrap((x) => {
				c.fillStyle = body
				c.fillRect(x - s.w / 2, 0, s.w, H)
				c.fillStyle = 'rgba(255,255,255,0.18)'
				c.fillRect(x - s.w / 2, 0, s.w * 0.28, H)
				for (let y = 40 + r() * 40; y < H; y += 62 + r() * 38) {
					c.fillStyle = joint
					c.fillRect(x - s.w / 2 - 1, y, s.w + 2, 3)
					if (y > 120 && r() < 0.6) {
						const dir = r() < 0.5 ? -1 : 1
						for (let k = 0; k < 3; k++) {
							leaf(c, x, y, 40 + r() * 26, dir > 0 ? -0.5 + k * 0.45 : Math.PI + 0.5 - k * 0.45, 8, joint)
						}
					}
				}
			}, s.x, 60)
		}
		t.refresh()
	},

	ground(scene) {
		const H = 160
		const t = canvasTex(scene, 'ground', TW, H)
		const c = t.context
		const g = c.createLinearGradient(0, 0, 0, H)
		g.addColorStop(0, '#54493a')
		g.addColorStop(0.15, '#3f362b')
		g.addColorStop(1, '#1d1814')
		c.fillStyle = g
		c.fillRect(0, 0, TW, H)
		// vệt mực rêu/cỏ ở mép trên (chu kỳ nguyên)
		for (let x = 0; x < TW; x++) {
			const h = 8 + 3 * Math.sin((TAU * 8 * x) / TW) + 2 * Math.sin((TAU * 21 * x) / TW + 1)
			c.fillStyle = '#3c5238'
			c.fillRect(x, 0, 1, h)
			c.fillStyle = '#6d8a56'
			c.fillRect(x, 0, 1, 3)
		}
		const r = rng(3)
		for (let i = 0; i < 140; i++) {
			const x = 6 + r() * (TW - 30)
			const y = 22 + r() * (H - 30)
			const w = 4 + r() * 14
			c.fillStyle = r() < 0.5 ? 'rgba(20,16,12,0.5)' : 'rgba(120,104,84,0.35)'
			c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), 3)
		}
		// nét cọ mực đậm
		c.strokeStyle = 'rgba(10,8,6,0.5)'
		c.lineWidth = 2
		c.beginPath()
		c.moveTo(0, 14)
		for (let x = 0; x <= TW; x += 8) c.lineTo(x, 14 + 2 * Math.sin((TAU * 6 * x) / TW))
		c.stroke()
		t.refresh()
	},

	foreground_branch(scene, variant = 0) {
		const key = 'foreground_branch'
		const H = 260
		const t = canvasTex(scene, key, TW, H)
		const c = t.context
		const r = rng(900)
		// các cành rủ xuống từ mép trên (gốc nằm ngoài màn hình nên không lộ)
		for (let i = 0; i < 9; i++) {
			const x0 = r() * TW
			const len = 90 + r() * 140
			const sway = (r() - 0.5) * 90
			wrap((x) => {
				c.strokeStyle = 'rgba(22,42,30,0.95)'
				c.lineWidth = 4
				c.beginPath()
				c.moveTo(x, -20)
				c.quadraticCurveTo(x + sway * 0.2, len * 0.5, x + sway, len)
				c.stroke()
				for (let k = 0; k < 9; k++) {
					const f = 0.2 + (k / 9) * 0.8
					const px = x + sway * f * f
					const py = -20 + (len + 20) * f
					const side = k % 2 ? 1 : -1
					leaf(c, px, py, 55 + r() * 35, Math.PI / 2 + side * (0.5 + r() * 0.5), 11, r() < 0.5 ? '#1e3a2a' : '#2a4d34')
				}
				leaf(c, x + sway, len, 60, Math.PI / 2, 11, '#1e3a2a')
			}, x0, 160)
		}
		// mép trên đậm hơn để tán lá hòa vào khung hình
		const g = c.createLinearGradient(0, 0, 0, 60)
		g.addColorStop(0, 'rgba(14,28,20,0.85)')
		g.addColorStop(1, 'rgba(14,28,20,0)')
		c.fillStyle = g
		c.fillRect(0, 0, TW, 60)
		t.refresh()
	},

	fog(scene) {
		const t = canvasTex(scene, 'fog', 8, 256)
		const c = t.context
		const g = c.createLinearGradient(0, 0, 0, 256)
		g.addColorStop(0, 'rgba(232,240,236,0)')
		g.addColorStop(0.55, 'rgba(232,240,236,1)')
		g.addColorStop(1, 'rgba(232,240,236,0)')
		c.fillStyle = g
		c.fillRect(0, 0, 8, 256)
		t.refresh()
	},

	shadow(scene) {
		const t = canvasTex(scene, 'shadow', 128, 32)
		const c = t.context
		const g = c.createRadialGradient(64, 16, 2, 64, 16, 60)
		g.addColorStop(0, 'rgba(0,0,0,0.55)')
		g.addColorStop(1, 'rgba(0,0,0,0)')
		c.save()
		c.translate(0, 16)
		c.scale(1, 0.25)
		c.translate(0, -16)
		c.fillStyle = g
		c.fillRect(0, -40, 128, 120)
		c.restore()
		t.refresh()
	},

	// Kiếm Khách: nón lá, áo choàng trắng bay, đai xanh dương, kiếm dài (viền mực sắc nét)
	hero_1(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'hero_1', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// dải khăn choàng xanh bay sau lưng
		p(2, 13, 6, 3, '#2c68a8')
		p(0, 15, 5, 3, '#448cd4')
		p(4, 16, 4, 3, '#235287')
		// nón lá sắc nét
		p(12, 2, 8, 1, '#dfc07c')
		p(9, 3, 14, 1, '#cca55a')
		p(6, 4, 20, 1, '#b58b42')
		p(3, 5, 26, 2, '#7d5b24')
		// mặt
		p(12, 7, 8, 4, '#eac6a2')
		p(17, 8, 2, 1, '#1e1712')
		p(12, 10, 8, 1, '#c9a07a')
		// thân áo trắng + tà áo bay + bóng
		p(10, 11, 12, 18, '#f2f1e8')
		p(18, 11, 4, 18, '#c5c7be')
		p(8, 28, 15, 9, '#ecebe2')
		p(19, 28, 4, 9, '#b8bcb4')
		p(6, 31, 4, 6, '#d9dbd2')
		// đai xanh dương + tua rua
		p(10, 19, 12, 2, '#2a6bb0')
		p(9, 21, 3, 7, '#2a6bb0')
		p(10, 27, 2, 2, '#62c4ff')
		// tay
		p(8, 12, 3, 9, '#d6d6cd')
		p(21, 13, 4, 3, '#f2f1e8')
		p(24, 15, 3, 3, '#eac6a2')
		// chân + giày
		p(11, 37, 4, 8, '#323845')
		p(17, 37, 4, 8, '#323845')
		p(10, 45, 6, 3, '#16181f')
		p(17, 45, 6, 3, '#16181f')
		// kiếm dài ánh xanh
		p(26, 16, 2, 3, '#6e3f1f')
		p(25, 15, 5, 1, '#e8c456')
		for (let i = 0; i < 14; i++) p(27 + (i >> 2), 14 - i, 1, 1, '#ffffff')
		for (let i = 0; i < 14; i++) p(26 + (i >> 2), 14 - i, 1, 1, '#6ed0ff')
		inkOutline(c, W, H, '#12161f')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},

	// Đạo Sĩ: mũ đạo sĩ trâm vàng, đạo bào vàng-lam có thái cực, râu bạc, kiếm kim quang
	hero_2(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'hero_2', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// dải phất trần/lụa sau lưng
		p(3, 14, 5, 4, '#2b4f6e')
		p(1, 17, 4, 5, '#e8d08c')
		// búi tóc + mũ đạo sĩ + trâm vàng
		p(13, 1, 6, 3, '#202633')
		p(10, 2, 12, 1, '#ffd954')
		p(11, 4, 10, 2, '#2a3e59')
		p(14, 4, 4, 1, '#ffd954')
		// mặt + râu bạc
		p(12, 6, 8, 4, '#ecc6a0')
		p(17, 7, 2, 1, '#1f1812')
		p(13, 10, 6, 2, '#f0f4f7')
		p(14, 12, 4, 3, '#cfd8de')
		// đạo bào vàng nhạt viền xanh lam
		p(9, 11, 14, 18, '#ebd490')
		p(18, 11, 5, 18, '#c7ab60')
		p(8, 28, 16, 10, '#ebd490')
		p(19, 28, 5, 10, '#c7ab60')
		p(8, 36, 16, 2, '#2b4f6e')
		// vạt chéo + thái cực
		p(12, 12, 2, 8, '#284c6b')
		p(14, 14, 4, 4, '#18202c')
		p(16, 15, 2, 3, '#ffffff')
		// đai vàng đậm
		p(9, 19, 14, 2, '#b87a1a')
		p(10, 21, 3, 7, '#b87a1a')
		p(10, 27, 3, 2, '#ffd954')
		// tay áo rộng
		p(6, 12, 4, 10, '#d6bc74')
		p(22, 13, 4, 5, '#ebd490')
		p(25, 15, 2, 3, '#ecc6a0')
		// chân + giày vải
		p(11, 38, 4, 7, '#27384f')
		p(17, 38, 4, 7, '#27384f')
		p(10, 45, 6, 3, '#1a222d')
		p(17, 45, 6, 3, '#1a222d')
		// kiếm gỗ đào phát kim quang
		p(26, 16, 2, 3, '#6e3d18')
		p(24, 15, 6, 1, '#ffd954')
		for (let i = 0; i < 14; i++) p(27 + (i >> 3), 14 - i, 2, 1, i % 2 ? '#fff4b8' : '#f5b82e')
		inkOutline(c, W, H, '#161412')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},

	// Nữ Hiệp: tóc búi trâm hoa, dải lụa hồng tím bay dài, trang phục gọn nhẹ, kiếm ánh hồng tím
	hero_3(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'hero_3', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// dải lụa đào hoa bay sau lưng
		p(5, 7, 4, 2, '#e36bff')
		p(2, 9, 5, 2, '#ff7acc')
		p(0, 11, 4, 2, '#d866ff')
		p(1, 19, 6, 3, '#ff85d4')
		p(0, 22, 4, 4, '#c852e8')
		// tóc búi + trâm hoa đào
		p(12, 2, 8, 4, '#241a2e')
		p(10, 3, 3, 2, '#ff77cc')
		p(8, 5, 4, 3, '#241a2e')
		// mặt
		p(13, 6, 7, 4, '#f6d6be')
		p(17, 7, 2, 1, '#26142a')
		p(14, 10, 6, 1, '#dfb597')
		// áo giáp nhẹ hồng-tím gọn gàng
		p(11, 11, 10, 15, '#cf50ae')
		p(17, 11, 4, 15, '#993282')
		p(10, 26, 12, 10, '#7a2c8a')
		p(18, 26, 4, 10, '#541b61')
		// đai trắng + ngọc
		p(11, 18, 10, 2, '#faeefc')
		p(15, 18, 2, 2, '#ff9ef0')
		// tay
		p(8, 12, 3, 8, '#b8449a')
		p(21, 13, 4, 3, '#cf50ae')
		p(24, 15, 3, 2, '#f6d6be')
		// chân + bốt cao
		p(12, 36, 3, 9, '#2b1e36')
		p(17, 36, 3, 9, '#2b1e36')
		p(11, 45, 5, 3, '#522061')
		p(17, 45, 5, 3, '#522061')
		// kiếm mảnh ánh tím hồng
		p(26, 15, 2, 3, '#522059')
		p(25, 14, 5, 1, '#ffd954')
		for (let i = 0; i < 14; i++) p(27 + (i >> 2), 13 - i, 1, 1, '#ffe3fc')
		for (let i = 0; i < 14; i++) p(26 + (i >> 2), 13 - i, 1, 1, '#eb6bff')
		inkOutline(c, W, H, '#1b0e21')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},

	// Ải 1: Lâu La Ma Giáo — khăn bịt đầu đỏ đen, áo ngắn xám, đao cong huyết sắc
	enemy_1(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'enemy_1', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// khăn bịt đầu đỏ đen bay phất
		p(10, 4, 12, 3, '#2d2930')
		p(10, 6, 12, 2, '#b82525')
		p(5, 7, 5, 2, '#b82525')
		p(3, 9, 4, 2, '#8c1a1a')
		// mặt + khăn che miệng
		p(12, 8, 8, 3, '#d4a684')
		p(17, 8, 2, 1, '#ff5555')
		p(12, 10, 8, 2, '#2d2930')
		// áo ngắn xám đen + giáp nhẹ
		p(10, 12, 12, 16, '#433e47')
		p(18, 12, 4, 16, '#2b272f')
		p(10, 20, 12, 2, '#b82525')
		p(9, 12, 3, 3, '#6e1c1c')
		// quần + giày
		p(10, 28, 12, 9, '#2b262e')
		p(11, 37, 4, 8, '#221e24')
		p(17, 37, 4, 8, '#221e24')
		p(10, 45, 6, 3, '#110f12')
		p(17, 45, 6, 3, '#110f12')
		// tay
		p(8, 13, 3, 8, '#38333b')
		p(21, 14, 4, 3, '#433e47')
		p(24, 16, 3, 3, '#d4a684')
		// đại đao cong viền huyết quang
		p(25, 17, 2, 3, '#5c341d')
		p(24, 16, 5, 1, '#b0b8c0')
		for (let i = 0; i < 12; i++) p(25 + (i > 6 ? 1 : 0), 15 - i, 3, 1, '#d8e0e6')
		for (let i = 0; i < 12; i++) p(28 + (i > 6 ? 1 : 0), 15 - i, 1, 1, '#ff4d4d')
		inkOutline(c, W, H, '#120d10')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},

	// Ải 2: Trưởng Lão Độc Cốc — mũ trùm xanh lục, mặt nạ độc, áo choàng rách mực, trượng độc
	enemy_2(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'enemy_2', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// tà áo choàng độc bay sau
		p(3, 18, 6, 16, '#18301f')
		p(1, 25, 4, 10, '#2a5733')
		// mũ trùm nhọn xanh lục đậm
		p(12, 1, 8, 2, '#1d3b26')
		p(10, 3, 12, 4, '#244a2f')
		p(9, 7, 14, 4, '#162e1d')
		// mặt nạ tối + mắt lục phát sáng
		p(12, 7, 8, 4, '#0f1c13')
		p(16, 8, 3, 1, '#9dff66')
		p(12, 8, 2, 1, '#9dff66')
		// áo choàng độc xanh lục đậm
		p(9, 11, 14, 18, '#23422b')
		p(18, 11, 5, 18, '#15291a')
		p(8, 28, 16, 10, '#1c3623')
		p(19, 28, 5, 10, '#122417')
		// đai & hoa văn độc xanh sáng
		p(9, 19, 14, 2, '#62c936')
		p(11, 21, 3, 7, '#62c936')
		p(7, 11, 4, 3, '#3c7a26')
		p(21, 11, 4, 3, '#3c7a26')
		// tay
		p(7, 14, 3, 9, '#23422b')
		p(21, 15, 4, 3, '#23422b')
		p(24, 16, 3, 3, '#97b58d')
		// chân
		p(11, 38, 4, 7, '#142118')
		p(17, 38, 4, 7, '#142118')
		p(10, 45, 6, 3, '#0b120d')
		p(17, 45, 6, 3, '#0b120d')
		// trượng đầu ngọc độc phát sáng
		p(26, 8, 2, 40, '#3d2f22')
		p(24, 2, 6, 6, '#4db828')
		p(25, 3, 4, 4, '#ccff88')
		inkOutline(c, W, H, '#0c140e')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},

	// Ải 3: Giáo Chủ Ma Giáo — vương miện sừng vàng-đỏ, áo choàng ma khí tím rực, đại kích
	enemy_3(scene) {
		const W = 38, H = 52
		const t = canvasTex(scene, 'enemy_3', W, H)
		const c = t.context
		const p = (x, y, w, h, col) => {
			c.fillStyle = col
			c.fillRect(x + 3, y + 2, w, h)
		}
		// áo choàng đại boss phất mạnh sau lưng
		p(2, 13, 7, 24, '#241033')
		p(0, 20, 5, 16, '#52163b')
		p(1, 33, 6, 5, '#8c1d40')
		// vương miện có sừng vàng-đỏ
		p(7, 0, 2, 5, '#ffd954')
		p(23, 0, 2, 5, '#ffd954')
		p(9, 2, 14, 5, '#2b1638')
		p(13, 1, 6, 2, '#d45cff')
		p(8, 7, 16, 3, '#1a0e24')
		// mặt nạ đỏ tím + mắt phát sáng
		p(12, 7, 8, 4, '#8c1b3e')
		p(16, 8, 3, 1, '#fff066')
		p(12, 8, 2, 1, '#fff066')
		// áo choàng đen tím đỏ
		p(8, 11, 16, 18, '#2a1538')
		p(19, 11, 5, 18, '#170b21')
		p(7, 28, 18, 10, '#2a1538')
		p(20, 28, 5, 10, '#170b21')
		p(8, 19, 16, 2, '#d45cff')
		p(10, 21, 3, 8, '#b82525')
		// giáp vai lớn viền vàng
		p(6, 11, 5, 4, '#73183a')
		p(21, 11, 5, 4, '#73183a')
		p(6, 11, 5, 1, '#ffd954')
		p(21, 11, 5, 1, '#ffd954')
		// tay
		p(6, 15, 3, 8, '#361b47')
		p(22, 15, 4, 3, '#2a1538')
		p(25, 16, 3, 3, '#cfa27e')
		// chân
		p(11, 38, 4, 7, '#140a1c')
		p(17, 38, 4, 7, '#140a1c')
		p(10, 45, 6, 3, '#0b0510')
		p(17, 45, 6, 3, '#0b0510')
		// đại kích ma khí tím đỏ
		p(27, 6, 2, 42, '#4a261c')
		p(25, 1, 5, 6, '#ebd6ff')
		p(28, 0, 3, 5, '#d45cff')
		p(24, 7, 7, 2, '#ffd954')
		inkOutline(c, W, H, '#120818')
		t.refresh()
		t.setFilter(Phaser.Textures.FilterMode.NEAREST)
	},
}

// Trả về danh sách key đã được vẽ tạm
export function ensureTextures(scene, keys) {
	const generated = []
	for (const key of keys) {
		if (!scene.textures.exists(key) && GEN[key]) {
			GEN[key](scene)
			generated.push(key)
		}
	}
	for (const extra of ['fog', 'shadow']) {
		if (!scene.textures.exists(extra)) GEN[extra](scene)
	}
	return generated
}
