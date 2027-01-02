// Engine Giải Đố Môi Trường Cổ Ngữ trên bản đồ (thuần JS — không import Phaser)
import worldLivingState from './worldLivingState.js'
import { stepWordPuzzle } from '../utils/algo.js'

export const ZONE_PUZZLES = {
	lang_khoi_dau: {
		type: 'sequence',
		title: 'Trận 3 Trụ Sinh Trưởng',
		hint: 'Kích hoạt đúng thứ tự quá trình lớn lên của cây: Hạt → Mầm → Cây.',
		answer: ['SEED', 'SPROUT', 'TREE'],
		questEvent: null,
		reward: { coins: 75, xp: 80, items: [{ id: 'tu_linh_dan', qty: 1 }] },
	},
	son_mon: {
		type: 'antonym',
		title: 'Đèn Lồng Trái Nghĩa Sơn Môn',
		hint: 'Thắp đúng cặp 2 từ TRÁI NGHĨA trong 4 đèn lồng!',
		answer: ['BEGIN', 'END'],
		questEvent: null,
		reward: { coins: 85, xp: 90, items: [{ id: 'dan_hoi_xuan', qty: 2 }] },
	},
	truc_lam: {
		type: 'sequence',
		title: '3 Trụ Cổ Ngữ Động Vô Danh',
		hint: 'Gió lay trúc, trúc sinh linh: Phong → Mộc → Linh.',
		answer: ['WIND', 'WOOD', 'SPIRIT'],
		questEvent: 'tl_secret_done',
		reward: { coins: 110, xp: 120, items: [{ id: 'nl_truc_linh', qty: 3 }] },
	},
	tang_kinh_cac: {
		type: 'sequence',
		title: '3 Trụ Ánh Trăng Hồ Nguyệt',
		hint: 'Ánh trăng gọi thủy triều soi gương nước: Trăng → Triều → Gương.',
		answer: ['MOON', 'TIDE', 'MIRROR'],
		questEvent: 'hn_palace_done',
		reward: { coins: 130, xp: 140, items: [{ id: 'tinh_the_co_ngu', qty: 2 }] },
	},
	tuyet_son: {
		type: 'antonym',
		title: 'Đèn Lồng Băng Hỏa Tuyết Sơn',
		hint: 'Chọn đúng cặp 2 từ TRÁI NGHĨA về nhiệt độ!',
		answer: ['FIRE', 'ICE'],
		questEvent: null,
		reward: { coins: 130, xp: 135, items: [{ id: 'nl_bang_tinh', qty: 3 }] },
	},
	ma_vuc: {
		type: 'antonym',
		title: 'Đèn Lồng Quang Ám Ma Vực',
		hint: 'Thắp đúng cặp 2 từ TRÁI NGHĨA đối lập ánh sáng!',
		answer: ['LIGHT', 'SHADOW'],
		questEvent: null,
		reward: { coins: 150, xp: 160, items: [{ id: 'nl_ma_hach', qty: 2 }] },
	},
	thien_gioi: {
		type: 'antonym',
		title: 'Đèn Lồng Thiên Địa Tiên Cung',
		hint: 'Thắp đúng cặp 2 từ TRÁI NGHĨA giữa trời và đất!',
		answer: ['EARTH', 'HEAVEN'],
		questEvent: null,
		reward: { coins: 180, xp: 200, items: [{ id: 'tu_linh_dan', qty: 2 }] },
	},
}

export function isPuzzleSolved(zoneKey) {
	return worldLivingState.isPuzzleSolved(zoneKey)
}

export function markPuzzleSolved(zoneKey) {
	return worldLivingState.markPuzzleSolved(zoneKey)
}

export function activatePuzzleNode(zoneKey, rawWord, progressList = []) {
	const cfg = ZONE_PUZZLES[zoneKey]
	const res = stepWordPuzzle(cfg, rawWord, progressList, Boolean(cfg && isPuzzleSolved(zoneKey)))
	if (res.status === 'solved' && cfg) {
		markPuzzleSolved(zoneKey)
		return { ...res, reward: cfg.reward, questEvent: cfg.questEvent }
	}
	return res
}
