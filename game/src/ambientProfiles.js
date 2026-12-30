// Hồ sơ âm thanh môi trường (Ambient) thuần JS cho cả 7 thế giới (dùng Web Audio API trong audio.js)

export const AMBIENT_PROFILES = {
	lang_khoi_dau: {
		label: 'Suối làng & chim sớm',
		bed: { filterType: 'bandpass', freq: 520, q: 0.7, gain: 0.055, lfoRate: 0.22, lfoDepth: 140 },
		motif: { kind: 'bird', intervalMs: 5200, notes: [1320, 1568, 1760], gain: 0.032 },
	},
	son_mon: {
		label: 'Gió núi & chuông chùa xa',
		bed: { filterType: 'lowpass', freq: 380, q: 1.0, gain: 0.06, lfoRate: 0.14, lfoDepth: 120 },
		motif: { kind: 'bell', intervalMs: 7600, notes: [293.66, 329.63, 220], gain: 0.05 },
	},
	truc_lam: {
		label: 'Rừng trúc xào xạc & dòng suối',
		bed: { filterType: 'bandpass', freq: 760, q: 1.1, gain: 0.055, lfoRate: 0.28, lfoDepth: 220 },
		motif: { kind: 'water', intervalMs: 4200, notes: [523.25, 659.25, 783.99], gain: 0.03 },
	},
	ho_nguyet: {
		label: 'Mặt hồ đêm & chuông ngọc',
		bed: { filterType: 'lowpass', freq: 340, q: 0.9, gain: 0.05, lfoRate: 0.18, lfoDepth: 95 },
		motif: { kind: 'chime', intervalMs: 6200, notes: [587.33, 880, 1046.5, 783.99], gain: 0.038 },
	},
	tuyet_son: {
		label: 'Gió tuyết rít & pha lê băng',
		bed: { filterType: 'bandpass', freq: 1180, q: 2.2, gain: 0.055, lfoRate: 0.17, lfoDepth: 420 },
		motif: { kind: 'wind_ice', intervalMs: 5800, notes: [1174.66, 1567.98, 2093], gain: 0.032 },
	},
	ma_vuc: {
		label: 'Lửa dung nham âm ỉ & trống trầm',
		bed: { filterType: 'lowpass', freq: 210, q: 1.6, gain: 0.075, lfoRate: 0.31, lfoDepth: 70 },
		motif: { kind: 'ember', intervalMs: 4600, notes: [110, 130.81, 98], gain: 0.048 },
	},
	thien_gioi: {
		label: 'Biển mây & cầm tiên ngũ cung',
		bed: { filterType: 'bandpass', freq: 640, q: 0.65, gain: 0.042, lfoRate: 0.12, lfoDepth: 150 },
		motif: { kind: 'celestial', intervalMs: 5400, notes: [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5], gain: 0.042 },
	},
}

export function resolveAmbientZone(zoneKey = 'lang_khoi_dau') {
	const z = String(zoneKey || '').toLowerCase()
	if (z === 'tang_kinh_cac') return 'ho_nguyet'
	return AMBIENT_PROFILES[z] ? z : 'lang_khoi_dau'
}
