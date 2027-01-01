// Sinh bộ Tileset Pixel-Art 32x32 sắc nét theo 7 biome (CanvasTexture cache dùng lại giữa các scene)
import { TILE_SIZE } from './ZoneBlueprints.js'

const BIOME_PALETTES = {
	village: {
		ground: ['#4f7a44', '#568349', '#49733f', '#5d8a4e'],
		speck: '#76a45b',
		flower: ['#f9a8d4', '#fef08a'],
		dirt: '#b08f60',
		dirtDark: '#8f7048',
		stone: '#9aa0a6',
		stoneLine: '#6e757d',
		dojo: '#c29b6c',
		dojoLine: '#8b6840',
		academy: '#c9b38c',
		academyLine: '#8a6f47',
		arena: '#a87d56',
		water: '#2b6f9b',
		waterDeep: '#1f5378',
		waterRim: '#8bc6de',
		cliff: '#6b6a64',
		cliffTop: '#8f8d82',
		bridge: '#8d5b32',
		bridgeDark: '#5b391e',
	},
	sect: {
		ground: ['#4c754a', '#537e50', '#446b42', '#5b8756'],
		speck: '#7da86f',
		flower: ['#fbcfe8', '#fde68a'],
		dirt: '#a88f6c',
		dirtDark: '#866e4e',
		stone: '#b0b5bc',
		stoneLine: '#7a828c',
		dojo: '#cbb08a',
		dojoLine: '#8e734f',
		academy: '#d6c6a3',
		academyLine: '#927e59',
		arena: '#b09a78',
		water: '#2a779e',
		waterDeep: '#1e587a',
		waterRim: '#9ad0e8',
		cliff: '#6f7378',
		cliffTop: '#969ba1',
		bridge: '#8a5934',
		bridgeDark: '#5c3a20',
	},
	bamboo: {
		ground: ['#365f3d', '#3d6944', '#315738', '#44724a'],
		speck: '#5d935f',
		flower: ['#a7f3d0', '#fde047'],
		dirt: '#8e7754',
		dirtDark: '#6e5a3e',
		stone: '#7f9387',
		stoneLine: '#56685d',
		dojo: '#9c8662',
		dojoLine: '#6e5c40',
		academy: '#9fb09c',
		academyLine: '#677865',
		arena: '#8f8368',
		water: '#1f6f78',
		waterDeep: '#154f57',
		waterRim: '#76c7c9',
		cliff: '#4c5c55',
		cliffTop: '#71847b',
		bridge: '#7a6337',
		bridgeDark: '#4f3f21',
	},
	moon_lake: {
		ground: ['#2f4961', '#35526d', '#294158', '#3c5c7a'],
		speck: '#547b9c',
		flower: ['#bae6fd', '#fef08a'],
		dirt: '#7c766e',
		dirtDark: '#5d5750',
		stone: '#8899ad',
		stoneLine: '#5b6b7d',
		dojo: '#a4b2c4',
		dojoLine: '#6d7c8f',
		academy: '#b4c0cf',
		academyLine: '#728096',
		arena: '#8892a8',
		water: '#1c4d7a',
		waterDeep: '#123659',
		waterRim: '#6eb4e6',
		cliff: '#485566',
		cliffTop: '#6c7c91',
		bridge: '#94b8c7',
		bridgeDark: '#5a7e8f',
	},
	snow: {
		ground: ['#cad8e4', '#d4e1ec', '#bfcfde', '#dde8f2'],
		speck: '#eef5fb',
		flower: ['#93c5fd', '#ffffff'],
		dirt: '#98a6b3',
		dirtDark: '#748290',
		stone: '#9fb0bf',
		stoneLine: '#6d7e8d',
		dojo: '#b5c4d1',
		dojoLine: '#7d8e9e',
		academy: '#c6d6e4',
		academyLine: '#8499ad',
		arena: '#a6b7c7',
		water: '#3a7ca5',
		waterDeep: '#24597a',
		waterRim: '#b8e0f5',
		cliff: '#6c7a89',
		cliffTop: '#b7c7d6',
		bridge: '#89a7ba',
		bridgeDark: '#567285',
	},
	demon: {
		ground: ['#3f2626', '#4a2c2c', '#362020', '#523131'],
		speck: '#703d34',
		flower: ['#f97316', '#fca5a5'],
		dirt: '#5e3c35',
		dirtDark: '#422823',
		stone: '#52474c',
		stoneLine: '#332b2f',
		dojo: '#6b423c',
		dojoLine: '#472a26',
		academy: '#694e52',
		academyLine: '#453134',
		arena: '#75382e',
		water: '#d9480f',
		waterDeep: '#9c2406',
		waterRim: '#f59e0b',
		cliff: '#2e2426',
		cliffTop: '#544042',
		bridge: '#5a433d',
		bridgeDark: '#362723',
	},
	celestial: {
		ground: ['#c9cfba', '#d4dabf', '#bfc5ae', '#dce1c8'],
		speck: '#f2e8b8',
		flower: ['#fef08a', '#fbcfe8'],
		dirt: '#d6c69c',
		dirtDark: '#b39f72',
		stone: '#d8d2bc',
		stoneLine: '#a39977',
		dojo: '#e3d6ad',
		dojoLine: '#b09e69',
		academy: '#ece2c3',
		academyLine: '#b8a46c',
		arena: '#e6cf95',
		water: '#4f9ec4',
		waterDeep: '#317699',
		waterRim: '#d9f2fa',
		cliff: '#9ea8b0',
		cliffTop: '#e3e8eb',
		bridge: '#e8dfc2',
		bridgeDark: '#b5a370',
	},
}

function hash2(a, b) {
	let n = (a * 374761393 + b * 668265263) | 0
	n = (n ^ (n >> 13)) * 1274126177
	return ((n ^ (n >> 16)) >>> 0) / 4294967295
}

export function getBiomePalette(biome) {
	return BIOME_PALETTES[biome] || BIOME_PALETTES.village
}

// Tạo các tile 32x32 trong một strip atlas ngang (16 cột × 1 hàng)
export const TILE_INDEX = {
	GROUND_0: 0,
	GROUND_1: 1,
	GROUND_2: 2,
	GROUND_3: 3,
	DIRT: 4,
	STONE: 5,
	DOJO: 6,
	ACADEMY: 7,
	ARENA: 8,
	WATER: 9,
	WATER_DEEP: 10,
	WATER_RIM: 11,
	CLIFF: 12,
	CLIFF_TOP: 13,
	BRIDGE: 14,
	GROUND_FLOWER: 15,
}

export function ensureBiomeTileAtlas(scene, biome) {
	const key = `tile_atlas_${biome}`
	if (scene.textures.exists(key)) return key

	const p = getBiomePalette(biome)
	const count = 16
	const canvas = document.createElement('canvas')
	canvas.width = TILE_SIZE * count
	canvas.height = TILE_SIZE
	const ctx = canvas.getContext('2d')

	const fillTile = (idx, bg) => {
		ctx.fillStyle = bg
		ctx.fillRect(idx * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE)
	}
	const addPixelSpecks = (idx, color, density = 14, seed = 1, alpha = 0.55) => {
		ctx.save()
		ctx.globalAlpha = alpha
		ctx.fillStyle = color
		const x0 = idx * TILE_SIZE
		for (let i = 0; i < density; i++) {
			const px = Math.floor(hash2(i + seed, idx * 17) * (TILE_SIZE - 2))
			const py = Math.floor(hash2(idx * 31, i + seed * 3) * (TILE_SIZE - 2))
			ctx.fillRect(x0 + px, py, 2, 2)
		}
		ctx.restore()
	}

	// 0..3: Cỏ/sàn nền 4 biến thể
	for (let i = 0; i < 4; i++) {
		fillTile(i, p.ground[i])
		addPixelSpecks(i, p.speck, 10 + i * 3, i + 11, 0.45)
		addPixelSpecks(i, p.ground[(i + 2) % 4], 8, i + 41, 0.65)
	}
	// 4: Đường đất
	fillTile(4, p.dirt)
	addPixelSpecks(4, p.dirtDark, 18, 91, 0.55)
	addPixelSpecks(4, p.ground[0], 5, 97, 0.25)

	// 5: Đường lát đá cổ (flagstone)
	fillTile(5, p.stone)
	ctx.strokeStyle = p.stoneLine
	ctx.lineWidth = 2
	ctx.strokeRect(5 * TILE_SIZE + 1, 1, 14, 14)
	ctx.strokeRect(5 * TILE_SIZE + 17, 1, 14, 14)
	ctx.strokeRect(5 * TILE_SIZE + 9, 17, 16, 14)
	addPixelSpecks(5, '#ffffff', 6, 113, 0.14)

	// 6: Sân võ đường
	fillTile(6, p.dojo)
	ctx.strokeStyle = p.dojoLine
	ctx.lineWidth = 1.5
	ctx.strokeRect(6 * TILE_SIZE + 1, 1, TILE_SIZE - 2, TILE_SIZE - 2)
	addPixelSpecks(6, '#fff8e1', 5, 131, 0.18)

	// 7: Sân Học Viện Cổ Ngữ (lát ngọc/gạch sáng)
	fillTile(7, p.academy)
	ctx.strokeStyle = p.academyLine
	ctx.lineWidth = 2
	ctx.strokeRect(7 * TILE_SIZE + 2, 2, TILE_SIZE - 4, TILE_SIZE - 4)
	ctx.fillStyle = p.academyLine
	ctx.globalAlpha = 0.25
	ctx.fillRect(7 * TILE_SIZE + 14, 14, 4, 4)
	ctx.globalAlpha = 1

	// 8: Đấu trường Boss
	fillTile(8, p.arena)
	ctx.strokeStyle = p.dirtDark
	ctx.lineWidth = 1.5
	ctx.strokeRect(8 * TILE_SIZE + 1, 1, 15, 30)
	addPixelSpecks(8, '#2b1a14', 10, 157, 0.28)

	// 9..11: Nước / dung nham + bờ
	fillTile(9, p.water)
	ctx.fillStyle = p.waterRim
	ctx.globalAlpha = 0.28
	ctx.fillRect(9 * TILE_SIZE + 4, 8, 10, 2)
	ctx.fillRect(9 * TILE_SIZE + 16, 20, 12, 2)
	ctx.globalAlpha = 1

	fillTile(10, p.waterDeep)
	ctx.fillStyle = p.water
	ctx.globalAlpha = 0.35
	ctx.fillRect(10 * TILE_SIZE + 6, 12, 12, 2)
	ctx.fillRect(10 * TILE_SIZE + 14, 24, 9, 2)
	ctx.globalAlpha = 1

	fillTile(11, p.waterRim)
	addPixelSpecks(11, p.water, 12, 193, 0.45)

	// 12..13: Vách đá & mặt đỉnh vách đá
	fillTile(12, p.cliff)
	ctx.fillStyle = '#000000'
	ctx.globalAlpha = 0.22
	ctx.fillRect(12 * TILE_SIZE, 10, TILE_SIZE, 3)
	ctx.fillRect(12 * TILE_SIZE, 22, TILE_SIZE, 3)
	ctx.globalAlpha = 1
	addPixelSpecks(12, p.cliffTop, 10, 211, 0.32)

	fillTile(13, p.cliffTop)
	addPixelSpecks(13, p.cliff, 14, 223, 0.45)

	// 14: Ván cầu gỗ/ngọc
	fillTile(14, p.bridge)
	ctx.fillStyle = p.bridgeDark
	for (let py = 0; py < TILE_SIZE; py += 8) {
		ctx.fillRect(14 * TILE_SIZE, py, TILE_SIZE, 2)
	}
	addPixelSpecks(14, '#fef3c7', 5, 251, 0.14)

	// 15: Cỏ có hoa dại
	fillTile(15, p.ground[1])
	addPixelSpecks(15, p.speck, 10, 271, 0.45)
	ctx.fillStyle = p.flower[0]
	ctx.fillRect(15 * TILE_SIZE + 7, 8, 4, 4)
	ctx.fillStyle = p.flower[1]
	ctx.fillRect(15 * TILE_SIZE + 20, 18, 4, 4)
	ctx.fillRect(15 * TILE_SIZE + 8, 9, 2, 2)

	scene.textures.addCanvas(key, canvas)
	// Cắt thành 16 frame theo TILE_SIZE
	const tex = scene.textures.get(key)
	for (let i = 0; i < count; i++) {
		tex.add(i, 0, i * TILE_SIZE, 0, TILE_SIZE, TILE_SIZE)
	}
	return key
}
