export const GAME_W = 1280
export const GAME_H = 720
export const GROUND_Y = 560 // mép trên của sàn đấu

// key ảnh nền -> file trong public/images/<key>.webp
export const IMAGE_KEYS = [
	'sky',
	'clouds',
	'mountain_far',
	'mountain_mid',
	'bamboo_back',
	'ground',
	'foreground_branch',
]

// Cấu hình các lớp parallax: tilePositionX = cameraX * scroll
// y/h: vùng hiển thị trên màn hình; depth: thứ tự vẽ
export const LAYERS = [
	{ name: 'sky', key: 'sky', scroll: 0.02, y: 0, h: 720, depth: 0 },
	{ name: 'clouds', key: 'clouds', scroll: 0.05, y: 0, h: 300, depth: 1, drift: 8 },
	{ name: 'far', key: 'mountain_far', scroll: 0.08, y: 200, h: 360, depth: 2 },
	{ name: 'mid', key: 'mountain_mid', scroll: 0.2, y: 260, h: 300, depth: 4 },
	{ name: 'bamboo', key: 'bamboo_back', scroll: 0.55, y: 0, h: 580, depth: 6 },
	{ name: 'ground', key: 'ground', scroll: 1.0, y: GROUND_Y, h: 160, depth: 8 },
	{ name: 'fg1', key: 'foreground_branch', scroll: 1.35, y: 0, h: 260, depth: 20, variant: 0 },
	{ name: 'fg2', key: 'foreground_branch', scroll: 1.6, y: 0, h: 260, depth: 21, variant: 1 },
]

// Các dải sương mù chèn giữa các lớp: càng xa càng đậm
export const FOG_BANDS = [
	{ y: 300, h: 300, alpha: 0.55, depth: 3 },
	{ y: 330, h: 280, alpha: 0.4, depth: 5 },
	{ y: 360, h: 260, alpha: 0.22, depth: 7 },
]
