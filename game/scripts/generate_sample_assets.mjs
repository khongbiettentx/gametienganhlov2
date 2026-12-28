// Script tạo bộ asset Pixel Art mẫu (PNG nền trong suốt, kích thước chuẩn) cho Giai đoạn 2:
// - Sơn Môn background (1280x720)
// - Vật cản Sơn Môn (64x64 / 96x96)
// - Kiếm Khách spritesheet (256x128: 4 frame Idle + 4 frame Walk, 64x64/frame)
// - NPC Sư phụ spritesheet (256x64: 4 frame Idle, 64x64/frame)
// - Biểu tượng nhiệm vụ (96x32: 3 frame 32x32)
// Chạy 1 lần: node scripts/generate_sample_assets.mjs

import fs from 'fs'
import path from 'path'
import zlib from 'zlib'

const ROOT = path.resolve('public/assets')

function crc32(buf) {
	let c = 0xffffffff
	for (let i = 0; i < buf.length; i++) {
		c ^= buf[i]
		for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0)
	}
	return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
	const len = Buffer.alloc(4)
	len.writeUInt32BE(data.length, 0)
	const t = Buffer.from(type, 'ascii')
	const crcBuf = Buffer.concat([t, data])
	const crc = Buffer.alloc(4)
	crc.writeUInt32BE(crc32(crcBuf), 0)
	return Buffer.concat([len, t, data, crc])
}

function encodePNG(width, height, rgba) {
	const raw = Buffer.alloc((width * 4 + 1) * height)
	for (let y = 0; y < height; y++) {
		const rowStart = y * (width * 4 + 1)
		raw[rowStart] = 0
		rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4)
	}
	const ihdr = Buffer.alloc(13)
	ihdr.writeUInt32BE(width, 0)
	ihdr.writeUInt32BE(height, 4)
	ihdr[8] = 8 // bit depth
	ihdr[9] = 6 // RGBA
	ihdr[10] = 0
	ihdr[11] = 0
	ihdr[12] = 0

	const idat = zlib.deflateSync(raw, { level: 6 })
	return Buffer.concat([
		Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
		chunk('IHDR', ihdr),
		chunk('IDAT', idat),
		chunk('IEND', Buffer.alloc(0)),
	])
}

function createCanvas(w, h) {
	const buf = Buffer.alloc(w * h * 4, 0)
	const hex = (c) => {
		const n = parseInt(c.replace('#', ''), 16)
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]
	}
	const px = (x, y, color, a = 255) => {
		x = Math.round(x)
		y = Math.round(y)
		if (x < 0 || y < 0 || x >= w || y >= h) return
		const [r, g, b] = Array.isArray(color) ? color : hex(color)
		const idx = (y * w + x) * 4
		if (a >= 255) {
			buf[idx] = r
			buf[idx + 1] = g
			buf[idx + 2] = b
			buf[idx + 3] = 255
		} else if (a > 0) {
			const sa = a / 255
			const da = buf[idx + 3] / 255
			const oa = sa + da * (1 - sa)
			if (oa > 0) {
				buf[idx] = Math.round((r * sa + buf[idx] * da * (1 - sa)) / oa)
				buf[idx + 1] = Math.round((g * sa + buf[idx + 1] * da * (1 - sa)) / oa)
				buf[idx + 2] = Math.round((b * sa + buf[idx + 2] * da * (1 - sa)) / oa)
				buf[idx + 3] = Math.round(oa * 255)
			}
		}
	}
	const rect = (x, y, rw, rh, color, a = 255) => {
		for (let yy = y; yy < y + rh; yy++) {
			for (let xx = x; xx < x + rw; xx++) px(xx, yy, color, a)
		}
	}
	const circle = (cx, cy, r, color, a = 255) => {
		for (let yy = cy - r; yy <= cy + r; yy++) {
			for (let xx = cx - r; xx <= cx + r; xx++) {
				if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) px(xx, yy, color, a)
			}
		}
	}
	return { w, h, buf, px, rect, circle }
}

function savePNG(relPath, canvas) {
	const full = path.join(ROOT, relPath)
	fs.mkdirSync(path.dirname(full), { recursive: true })
	fs.writeFileSync(full, encodePNG(canvas.w, canvas.h, canvas.buf))
	console.log('Created:', relPath)
}

// 1. Kiếm Khách Spritesheet: 256x128 (4x2 frames of 64x64)
// Row 0: Idle (0..3), Row 1: Walk (0..3)
function makeKiemKhachSheet() {
	const c = createCanvas(256, 128)
	const drawHeroFrame = (ox, oy, { bob = 0, legL = 0, legR = 0, armSwing = 0, cape = 0, swordAngle = 0 }) => {
		// Bóng chân
		c.rect(ox + 22, oy + 56, 20, 3, '#000000', 100)
		// Áo choàng bay nhẹ
		c.rect(ox + 18 - cape, oy + 26 + bob, 10, 22, '#1e3c68')
		c.rect(ox + 16 - cape, oy + 32 + bob, 6, 16, '#152a4a')
		// Chân trái & chân phải
		c.rect(ox + 25 + legL, oy + 44, 5, 12, '#1d2432')
		c.rect(ox + 33 + legR, oy + 44, 5, 12, '#1d2432')
		c.rect(ox + 24 + legL, oy + 53, 6, 4, '#4a3525')
		c.rect(ox + 33 + legR, oy + 53, 6, 4, '#4a3525')
		// Thân võ phục xanh-trắng + đai vàng
		c.rect(ox + 24, oy + 26 + bob, 16, 19, '#dce7f5')
		c.rect(ox + 26, oy + 27 + bob, 12, 16, '#2a568f')
		c.rect(ox + 24, oy + 39 + bob, 16, 3, '#e0b34c') // đai lưng
		// Tay + kiếm
		c.rect(ox + 38 + armSwing, oy + 28 + bob, 5, 11, '#2a568f')
		c.rect(ox + 39 + armSwing, oy + 37 + bob, 4, 4, '#f5cfa8')
		// Thanh kiếm (nghiêng theo swordAngle)
		for (let i = 0; i < 18; i++) {
			const sx = ox + 41 + armSwing + Math.round(i * 0.65)
			const sy = oy + 37 + bob - Math.round(i * (0.75 + swordAngle * 0.15))
			c.rect(sx, sy, 2, 2, i < 3 ? '#e5b84b' : '#9ee7ff')
		}
		// Đầu & tóc buộc đuôi ngựa
		c.rect(ox + 25, oy + 12 + bob, 14, 14, '#f5cfa8')
		c.rect(ox + 24, oy + 9 + bob, 16, 6, '#1a202c')
		c.rect(ox + 23, oy + 12 + bob, 4, 8, '#1a202c')
		// Băng trán xanh + đuôi tóc bay
		c.rect(ox + 24, oy + 14 + bob, 15, 2, '#5ec8ff')
		c.rect(ox + 18 - cape, oy + 13 + bob, 6, 4, '#1a202c')
		// Mắt
		c.rect(ox + 34, oy + 18 + bob, 2, 3, '#1a202c')
	}

	// Row 0: Idle 4 frames (thở nhẹ + áo choàng lay)
	const idleCfg = [
		{ bob: 0, cape: 0, swordAngle: 0 },
		{ bob: -1, cape: 1, swordAngle: 0.2 },
		{ bob: -1, cape: 2, swordAngle: 0.3 },
		{ bob: 0, cape: 1, swordAngle: 0.1 },
	]
	idleCfg.forEach((cfg, i) => drawHeroFrame(i * 64, 0, cfg))

	// Row 1: Walk 4 frames (bước chân + vung tay + nhún)
	const walkCfg = [
		{ bob: -1, legL: -4, legR: 4, armSwing: 2, cape: 2, swordAngle: 0.4 },
		{ bob: 0, legL: -1, legR: 1, armSwing: 0, cape: 1, swordAngle: 0.1 },
		{ bob: -1, legL: 4, legR: -4, armSwing: -2, cape: 3, swordAngle: -0.2 },
		{ bob: 0, legL: 1, legR: -1, armSwing: 0, cape: 1, swordAngle: 0.1 },
	]
	walkCfg.forEach((cfg, i) => drawHeroFrame(i * 64, 64, cfg))

	savePNG('characters/spritesheets/kiem_khach_sheet.png', c)
}

// 2. NPC Sư Phụ Spritesheet: 256x64 (4 frames Idle, 64x64/frame)
function makeSuPhuSheet() {
	const c = createCanvas(256, 64)
	const bobs = [0, -1, -1, 0]
	bobs.forEach((bob, i) => {
		const ox = i * 64
		c.rect(ox + 20, 56, 24, 3, '#000000', 100)
		// Áo đạo bào dài màu ngọc-vàng
		c.rect(ox + 21, 26 + bob, 22, 29, '#234b46')
		c.rect(ox + 25, 27 + bob, 14, 27, '#e8dec2')
		c.rect(ox + 22, 37 + bob, 20, 3, '#d4a33b')
		// Gậy trúc / phất trần bên phải
		c.rect(ox + 44, 18 + bob, 3, 38, '#9c7338')
		c.circle(ox + 45, 16 + bob, 3, '#fff0c2')
		// Đầu, tóc búi cao & râu trắng
		c.rect(ox + 25, 12 + bob, 14, 14, '#f0c69d')
		c.rect(ox + 25, 9 + bob, 14, 5, '#d9e2ec')
		c.rect(ox + 29, 4 + bob, 6, 6, '#d9e2ec') // búi tóc
		c.rect(ox + 28, 22 + bob, 8, 9, '#eef4f8') // râu dài
		c.rect(ox + 28, 17 + bob, 2, 2, '#1f2933')
		c.rect(ox + 34, 17 + bob, 2, 2, '#1f2933')
	})
	savePNG('npc/su_phu_sheet.png', c)
}

// 3. Biểu tượng nhiệm vụ: 96x32 (3 frames 32x32: '!', '?', '★')
function makeQuestIcons() {
	const c = createCanvas(96, 32)
	// Frame 0: '!' vàng (nhiệm vụ mới)
	c.circle(16, 16, 12, '#3a2208')
	c.circle(16, 16, 10, '#ffd24a')
	c.rect(14, 8, 4, 10, '#4a2500')
	c.rect(14, 20, 4, 4, '#4a2500')
	// Frame 1: '?' xanh ngọc (trả nhiệm vụ)
	c.circle(48, 16, 12, '#0b2d38')
	c.circle(48, 16, 10, '#5be3ff')
	c.rect(45, 9, 6, 3, '#08303e')
	c.rect(49, 12, 3, 4, '#08303e')
	c.rect(46, 15, 4, 3, '#08303e')
	c.rect(46, 20, 4, 3, '#08303e')
	// Frame 2: '★' vàng kim (đang theo dõi)
	c.circle(80, 16, 12, '#381e06')
	c.circle(80, 16, 10, '#ff9f43')
	c.rect(78, 9, 4, 14, '#fff8db')
	c.rect(73, 14, 14, 4, '#fff8db')
	savePNG('ui/icons/quest_icons.png', c)
}

// 4. Vật cản Sơn Môn (transparent PNGs)
function makeObstacles() {
	// Trụ đá cổng Sơn Môn (64x96)
	const p = createCanvas(64, 96)
	p.rect(12, 86, 40, 8, '#000000', 90)
	p.rect(14, 72, 36, 18, '#5a6675')
	p.rect(18, 18, 28, 56, '#788696')
	p.rect(22, 22, 8, 48, '#95a5b8')
	p.rect(12, 10, 40, 10, '#465260')
	p.rect(16, 4, 32, 8, '#667587')
	savePNG('maps/areas/stone_pillar.png', p)

	// Bia đá Cổ Ngữ (64x80)
	const s = createCanvas(64, 80)
	s.rect(12, 70, 40, 7, '#000000', 90)
	s.rect(14, 60, 36, 14, '#4c5763')
	s.rect(18, 16, 28, 46, '#6d7a88')
	s.rect(22, 12, 20, 6, '#8493a3')
	// chữ Cổ Ngữ phát sáng xanh
	s.rect(24, 24, 16, 3, '#72e3ff')
	s.rect(26, 32, 12, 3, '#72e3ff')
	s.rect(24, 40, 16, 3, '#72e3ff')
	s.rect(28, 48, 8, 3, '#72e3ff')
	savePNG('maps/areas/ancient_stele.png', s)

	// Hình nhân gỗ luyện kiếm (64x80)
	const d = createCanvas(64, 80)
	d.rect(18, 70, 28, 6, '#000000', 90)
	d.rect(28, 44, 8, 28, '#6e4726')
	d.rect(16, 32, 32, 6, '#8d5b32')
	d.rect(22, 24, 20, 24, '#a66d3f')
	d.circle(32, 16, 8, '#c48652')
	d.rect(22, 36, 20, 4, '#d94848') // dải vải đỏ
	savePNG('maps/areas/training_dummy.png', d)

	// Đèn đá Sơn Môn (48x72)
	const l = createCanvas(48, 72)
	l.rect(12, 62, 24, 6, '#000000', 90)
	l.rect(16, 52, 16, 12, '#5c6672')
	l.rect(20, 32, 8, 22, '#737f8e')
	l.rect(14, 16, 20, 16, '#48525e')
	l.rect(18, 20, 12, 10, '#ffd670') // ánh đèn ấm
	l.rect(10, 10, 28, 7, '#3d4652')
	l.rect(18, 5, 12, 5, '#5c6672')
	savePNG('maps/areas/stone_lantern.png', l)
}

// 5. Nền khu vực Sơn Môn mẫu (1280x720) - Pixel Art phong cách Wuxia
function makeSonMonBg() {
	const w = 1280, h = 720
	const c = createCanvas(w, h)
	// Trời chuyển sắc bình minh nhẹ
	for (let y = 0; y < 380; y++) {
		const t = y / 380
		const r = Math.round(28 + t * 54)
		const g = Math.round(46 + t * 78)
		const b = Math.round(74 + t * 70)
		c.rect(0, y, w, 1, [r, g, b, 255])
	}
	// Núi xa
	for (let x = 0; x < w; x += 4) {
		const mh = 130 + Math.round(Math.sin(x * 0.006) * 55 + Math.cos(x * 0.015) * 28)
		c.rect(x, 380 - mh, 4, mh, '#36526d')
	}
	// Núi gần + sương mù
	for (let x = 0; x < w; x += 4) {
		const mh = 80 + Math.round(Math.cos(x * 0.009 + 1) * 35)
		c.rect(x, 400 - mh, 4, mh, '#283d52')
	}
	c.rect(0, 355, w, 45, '#b8d4e0', 48)
	// Tường thành & Cổng Sơn Môn ở giữa xa
	c.rect(0, 340, w, 52, '#414d5c')
	c.rect(520, 230, 240, 162, '#2d3745')
	c.rect(545, 255, 190, 137, '#1d2530')
	// Mái ngói cong cổng Sơn Môn
	c.rect(485, 210, 310, 24, '#7e2a2a')
	c.rect(510, 192, 260, 20, '#993636')
	c.rect(555, 176, 170, 18, '#b54545')
	// Sân đá Sơn Môn (y: 392..720)
	c.rect(0, 392, w, 328, '#4e5966')
	for (let y = 400; y < 720; y += 36) {
		c.rect(0, y, w, 2, '#3a4450')
		for (let x = (y % 72 === 0 ? 0 : 40); x < w; x += 80) {
			c.rect(x, y, 2, 36, '#3a4450')
		}
	}
	// Đường lát đá sáng dẫn từ cổng xuống giữa sân
	c.rect(540, 392, 200, 328, '#667484')
	for (let y = 410; y < 720; y += 44) c.rect(545, y, 190, 3, '#4c5765')
	// Khóm trúc hai bên rìa sân
	for (const bx of [45, 85, 130, 1140, 1185, 1225]) {
		c.rect(bx, 220, 10, 190, '#3e6e42')
		c.rect(bx - 16, 230, 42, 16, '#589452')
		c.rect(bx - 12, 265, 36, 14, '#4c8248')
	}
	savePNG('maps/backgrounds/son_mon_bg.png', c)
}

makeKiemKhachSheet()
makeSuPhuSheet()
makeQuestIcons()
makeObstacles()
makeSonMonBg()
