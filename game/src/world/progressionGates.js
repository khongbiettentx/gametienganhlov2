// Hệ thống Khóa Cổng Tiến Trình (Cảnh Giới Tu Luyện HOẶC Chìa Khóa Bí Cảnh) & Tiến Trình 3 Bí Cảnh Ẩn (thuần JS — không import Phaser)
import { CULTIVATION_REALMS } from '../cultivation.js'

const KEY = 'kktv_progression_gates_v1'

export const SECRET_KEYS = {
	key_mo_co_thanh_truc: {
		id: 'key_mo_co_thanh_truc',
		name: 'Chìa Khóa Mộ Cổ Thanh Trúc',
		icon: '🗝️',
		realmId: 'mo_co_thanh_truc',
		source: 'Hạ Tiểu Boss Hậu Sơn Khởi Đầu hoặc vượt Tháp tầng 5',
	},
	key_thuy_cung_ho_nguyet: {
		id: 'key_thuy_cung_ho_nguyet',
		name: 'Ngọc Ấn Thủy Cung Hồ Nguyệt',
		icon: '🌙',
		realmId: 'thuy_cung_ho_nguyet',
		source: 'Hạ Tiểu Boss Thâm Lâm Thanh Trúc hoặc giải Mộ Cổ Thanh Trúc',
	},
	key_huyen_canh_ma_hoa: {
		id: 'key_huyen_canh_ma_hoa',
		name: 'Hỏa Ấn Huyễn Cảnh Ma Hỏa',
		icon: '🔥',
		realmId: 'huyen_canh_ma_hoa',
		source: 'Hạ Tiểu Boss Băng Nguyên Tuyết Sơn hoặc vượt Thủy Cung Hồ Nguyệt',
	},
	key_thien_mon_co_an: {
		id: 'key_thien_mon_co_an',
		name: 'Thiên Môn Cổ Ấn',
		icon: '✨',
		realmId: null,
		source: 'Hoàn thành Huyễn Cảnh Ma Hỏa hoặc hạ Ma Vương Liệt Diễm',
	},
}

// Khóa cổng 7 vùng chính theo Cảnh Giới (cultivation.js) HOẶC Chìa Khóa Bí Cảnh / Hạ Boss vùng trước
export const ZONE_GATES = {
	lang_khoi_dau: {
		zoneKey: 'lang_khoi_dau',
		reqRealmIdx: 0,
		altKeyId: null,
		altBossFlag: null,
		altLevel: 1,
		guideHint: 'Đã mở sẵn',
		guideTarget: null,
	},
	son_mon: {
		zoneKey: 'son_mon',
		reqRealmIdx: 0,
		altKeyId: null,
		altBossFlag: null,
		altLevel: 1,
		guideHint: 'Đã mở sẵn',
		guideTarget: null,
	},
	truc_lam: {
		zoneKey: 'truc_lam',
		reqRealmIdx: 1, // Trúc Cơ (A2)
		altKeyId: 'key_mo_co_thanh_truc',
		altBossFlag: 'boss_son_mon_win',
		altLevel: 3,
		guideHint: 'Đạt Cảnh Giới Trúc Cơ (A2) hoặc lấy Chìa Khóa Bí Cảnh tại Hậu Sơn',
		guideTarget: { type: 'wilds', key: 'wilds_lang_khoi_dau', label: 'Đi Hậu Sơn / Độ Kiếp' },
	},
	tang_kinh_cac: {
		zoneKey: 'tang_kinh_cac',
		reqRealmIdx: 2, // Kim Đan (B1)
		altKeyId: 'key_thuy_cung_ho_nguyet',
		altBossFlag: 'boss_truc_lam_win',
		altLevel: 6,
		guideHint: 'Đạt Cảnh Giới Kim Đan (B1) hoặc hoàn thành Mộ Cổ Thanh Trúc / Hạ Boss Trúc Lâm',
		guideTarget: { type: 'wilds', key: 'wilds_truc_lam', label: 'Tới Thâm Lâm / Độ Kiếp' },
	},
	tuyet_son: {
		zoneKey: 'tuyet_son',
		reqRealmIdx: 3, // Nguyên Anh (B1+)
		altKeyId: 'key_thuy_cung_ho_nguyet',
		altBossFlag: 'boss_tang_kinh_cac_win',
		altLevel: 11,
		guideHint: 'Đạt Nguyên Anh (B1+) hoặc mở Thủy Cung Hồ Nguyệt / Hạ Boss Hồ Nguyệt',
		guideTarget: { type: 'wilds', key: 'wilds_tang_kinh_cac', label: 'Tới Đầm Sen / Độ Kiếp' },
	},
	ma_vuc: {
		zoneKey: 'ma_vuc',
		reqRealmIdx: 4, // Hóa Thần (B2)
		altKeyId: 'key_huyen_canh_ma_hoa',
		altBossFlag: 'boss_tuyet_son_win',
		altLevel: 17,
		guideHint: 'Đạt Hóa Thần (B2) hoặc lấy Hỏa Ấn Ma Hỏa / Hạ Boss Tuyết Sơn',
		guideTarget: { type: 'wilds', key: 'wilds_tuyet_son', label: 'Tới Băng Nguyên / Độ Kiếp' },
	},
	thien_gioi: {
		zoneKey: 'thien_gioi',
		reqRealmIdx: 5, // Đại Thừa (B2+)
		altKeyId: 'key_thien_mon_co_an',
		altBossFlag: 'boss_ma_vuc_win',
		altLevel: 23,
		guideHint: 'Đạt Đại Thừa (B2+) hoặc vượt Huyễn Cảnh Ma Hỏa / Hạ Boss Ma Vực',
		guideTarget: { type: 'wilds', key: 'wilds_ma_vuc', label: 'Tới Ngoại Ma Vực / Độ Kiếp' },
	},
}

function defaultState() {
	return {
		keys: {},
		clearedRealms: {},
		defeatedSubBosses: {},
	}
}

function loadState() {
	const base = defaultState()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
		return {
			keys: raw.keys && typeof raw.keys === 'object' ? { ...raw.keys } : {},
			clearedRealms: raw.clearedRealms && typeof raw.clearedRealms === 'object' ? { ...raw.clearedRealms } : {},
			defeatedSubBosses: raw.defeatedSubBosses && typeof raw.defeatedSubBosses === 'object' ? { ...raw.defeatedSubBosses } : {},
		}
	} catch {
		return base
	}
}

let state = loadState()

function saveState() {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(state))
	} catch { /* ignore */ }
}

function emitGateEvent() {
	if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
		window.dispatchEvent(new CustomEvent('kktv:gates-changed', { detail: { keys: getOwnedSecretKeys() } }))
	}
}

export function hasSecretKey(keyId) {
	return Boolean(keyId && state.keys[keyId])
}

export function grantSecretKey(keyId) {
	if (!keyId || !SECRET_KEYS[keyId]) return false
	const isNew = !state.keys[keyId]
	state.keys[keyId] = true
	saveState()
	if (isNew) emitGateEvent()
	return isNew
}

export function getOwnedSecretKeys() {
	return Object.keys(state.keys).filter((k) => state.keys[k])
}

export function isSecretRealmCleared(realmId) {
	return Boolean(realmId && state.clearedRealms[realmId])
}

export function markSecretRealmCleared(realmId, rewardKeyId = null) {
	if (!realmId) return false
	const isNew = !state.clearedRealms[realmId]
	state.clearedRealms[realmId] = true
	if (rewardKeyId && SECRET_KEYS[rewardKeyId]) {
		state.keys[rewardKeyId] = true
	}
	saveState()
	emitGateEvent()
	return isNew
}

export function markSubBossDefeated(subBossId, rewardKeyId = null) {
	if (!subBossId) return false
	const isNew = !state.defeatedSubBosses[subBossId]
	state.defeatedSubBosses[subBossId] = true
	if (rewardKeyId && SECRET_KEYS[rewardKeyId]) {
		state.keys[rewardKeyId] = true
	}
	saveState()
	emitGateEvent()
	return isNew
}

export function isSubBossDefeated(subBossId) {
	return Boolean(subBossId && state.defeatedSubBosses[subBossId])
}

export function evaluateZoneGate(zoneKey, { realmIdx = 0, level = 1, questRaw = '', devUnlockAll = false, legacyUnlocked = false } = {}) {
	const gate = ZONE_GATES[zoneKey]
	if (!gate || gate.reqRealmIdx <= 0) {
		return { unlocked: true, reason: 'open', shortText: 'Đã mở sẵn', gate: gate || null }
	}
	if (devUnlockAll || legacyUnlocked) {
		return { unlocked: true, reason: 'override', shortText: 'Đã mở khóa', gate }
	}
	const realmOk = realmIdx >= gate.reqRealmIdx
	const keyOk = gate.altKeyId ? hasSecretKey(gate.altKeyId) : false
	const bossOk = gate.altBossFlag ? String(questRaw || '').includes(gate.altBossFlag) : false
	const levelOk = gate.altLevel ? level >= gate.altLevel : false

	if (realmOk || keyOk || bossOk || levelOk) {
		return {
			unlocked: true,
			reason: realmOk ? 'realm' : keyOk ? 'secret_key' : bossOk ? 'boss' : 'level',
			shortText: 'Đã mở khóa',
			gate,
		}
	}

	const reqRealm = CULTIVATION_REALMS[gate.reqRealmIdx] || CULTIVATION_REALMS[1]
	const keyDef = gate.altKeyId ? SECRET_KEYS[gate.altKeyId] : null
	const shortText = `Cần ${reqRealm.name} (${reqRealm.cefr})${keyDef ? ` hoặc ${keyDef.icon} ${keyDef.name}` : ''}`
	return {
		unlocked: false,
		reason: 'locked',
		shortText,
		guideHint: gate.guideHint,
		guideTarget: gate.guideTarget,
		reqRealm,
		keyDef,
		gate,
	}
}

export function getGateShortRequirement(zoneKey) {
	const gate = ZONE_GATES[zoneKey]
	if (!gate || gate.reqRealmIdx <= 0) return 'Đã mở sẵn'
	const reqRealm = CULTIVATION_REALMS[gate.reqRealmIdx] || CULTIVATION_REALMS[1]
	const keyDef = gate.altKeyId ? SECRET_KEYS[gate.altKeyId] : null
	return `${reqRealm.name} (${reqRealm.cefr})${keyDef ? ` / ${keyDef.name}` : ''}`
}

export function resetProgressionGatesForTests() {
	state = defaultState()
	saveState()
}

export default {
	SECRET_KEYS,
	ZONE_GATES,
	hasSecretKey,
	grantSecretKey,
	getOwnedSecretKeys,
	isSecretRealmCleared,
	markSecretRealmCleared,
	markSubBossDefeated,
	isSubBossDefeated,
	evaluateZoneGate,
	getGateShortRequirement,
	resetForTests: resetProgressionGatesForTests,
}
