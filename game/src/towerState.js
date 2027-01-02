// Hệ thống Tháp Luyện Đạo (50 tầng mốc + chế độ Vô Tận 51+, Chọn 1/3 Cổ Vật Relic, Boss mỗi 5 tầng, CEFR A1 -> C1)
// Thuần JS — không import Phaser để kiểm thử trực tiếp bằng node --test.
import { rollRelicChoices, aggregateRelicEffects, getRelicById } from './roguelikeRelics.js'

const KEY = 'kktv_tower_v1'
export const TOWER_MILESTONE_FLOORS = 50

const TOWER_ZONES = ['truc_lam', 'tang_kinh_cac', 'tuyet_son', 'ma_vuc', 'thien_gioi']

export function getTowerCefrForFloor(floor = 1) {
	const f = Math.max(1, Math.floor(Number(floor) || 1))
	if (f <= 10) return 'A1'
	if (f <= 20) return 'A2'
	if (f <= 35) return 'B1'
	if (f <= 50) return 'B2'
	return 'C1'
}

export function getTowerFloorConfig(floor = 1) {
	const f = Math.max(1, Math.floor(Number(floor) || 1))
	const isBoss = f % 5 === 0
	const isMilestone = isBoss && f <= TOWER_MILESTONE_FLOORS
	const isEndless = f > TOWER_MILESTONE_FLOORS
	const cefr = getTowerCefrForFloor(f)
	const tierIndex = Math.min(TOWER_ZONES.length - 1, Math.floor((f - 1) / 10))
	const zoneKey = isEndless ? TOWER_ZONES[(f - 1) % TOWER_ZONES.length] : TOWER_ZONES[tierIndex]

	// Tăng độ khó mượt từ tầng 1 → 50 và đệ quy nhẹ cho tầng vô tận 51+
	const baseScale = f <= 50
		? 0.88 + (f - 1) * 0.048
		: 0.88 + 49 * 0.048 + (f - 50) * 0.075
	const enemyCount = isBoss ? 3 : Math.min(4, 2 + Math.floor((f - 1) / 12))
	const bossPhases = isBoss ? (f >= 30 ? 3 : 2) : 1

	const coins = Math.round((24 + f * 5) * (isBoss ? 2.1 : 1.0))
	const xp = Math.round((30 + f * 6) * (isBoss ? 1.9 : 1.0))
	const items = []
	if (isBoss) {
		if (f % 10 === 0) items.push({ id: 'tu_linh_dan', qty: 1 + Math.floor(f / 25) })
		else items.push({ id: 'dan_hoi_xuan', qty: 2 })
		const matByZone = {
			truc_lam: 'nl_truc_linh',
			tang_kinh_cac: 'ngoc_nguyet',
			tuyet_son: 'nl_bang_tinh',
			ma_vuc: 'nl_ma_hach',
			thien_gioi: 'nl_tien_lo',
		}
		items.push({ id: matByZone[zoneKey] || 'quang_linh_thach', qty: 2 + Math.floor(f / 15) })
	}

	const bossNames = [
		'Tháp Thủ Khởi Nguyên',
		'Hộ Pháp Thanh Trúc',
		'Nguyệt Ảnh Tháp Chủ',
		'Hàn Băng Kiếm Ma',
		'Viêm Ma Trấn Tháp',
		'Thiên Đạo Phán Quan',
	]
	const bossTitle = bossNames[Math.floor((f / 5 - 1) % bossNames.length)]
	const title = isBoss
		? `Tầng ${f} · 👑 Boss ${bossTitle}${isEndless ? ' (Vô Tận)' : ''}`
		: `Tầng ${f}${isEndless ? ' · Vô Tận' : `/${TOWER_MILESTONE_FLOORS}`} · Thí Luyện ${cefr}`

	return {
		floor: f,
		isBoss,
		isMilestone,
		isEndless,
		cefr,
		zoneKey,
		title,
		enemyCount,
		enemyScale: Number(baseScale.toFixed(3)),
		bossPhases,
		rewards: { xp, coins, items },
	}
}

function defaultState() {
	return {
		highestFloor: 0,
		totalClears: 0,
		bestRunFloor: 0,
		activeRun: null, // { floor, ownedRelics: [], pendingRelicChoices: [], startedAt }
	}
}

function loadState() {
	const base = defaultState()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
		const activeRun = raw.activeRun && typeof raw.activeRun === 'object'
			? {
				floor: Math.max(1, Number(raw.activeRun.floor) || 1),
				ownedRelics: Array.isArray(raw.activeRun.ownedRelics) ? [...raw.activeRun.ownedRelics] : [],
				pendingRelicChoices: Array.isArray(raw.activeRun.pendingRelicChoices) ? [...raw.activeRun.pendingRelicChoices] : [],
				startedAt: Number(raw.activeRun.startedAt) || Date.now(),
			}
			: null
		return {
			highestFloor: Math.max(0, Number(raw.highestFloor) || 0),
			totalClears: Math.max(0, Number(raw.totalClears) || 0),
			bestRunFloor: Math.max(0, Number(raw.bestRunFloor) || 0),
			activeRun,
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

const towerState = {
	TOWER_MILESTONE_FLOORS,
	getTowerCefrForFloor,
	getTowerFloorConfig,

	getState() {
		return {
			highestFloor: state.highestFloor,
			totalClears: state.totalClears,
			bestRunFloor: state.bestRunFloor,
			activeRun: state.activeRun ? {
				...state.activeRun,
				ownedRelics: [...state.activeRun.ownedRelics],
				pendingRelicChoices: [...(state.activeRun.pendingRelicChoices || [])],
			} : null,
		}
	},

	getActiveRun() {
		return state.activeRun ? { ...state.activeRun, ownedRelics: [...state.activeRun.ownedRelics] } : null
	},

	startRun(startFloor = 1) {
		const f = Math.max(1, Math.floor(Number(startFloor) || 1))
		state.activeRun = {
			floor: f,
			ownedRelics: [],
			pendingRelicChoices: [],
			startedAt: Date.now(),
		}
		saveState()
		return this.getActiveRun()
	},

	abandonRun() {
		state.activeRun = null
		saveState()
	},

	rollFloorRelics(rng = Math.random) {
		const owned = state.activeRun?.ownedRelics || []
		const choices = rollRelicChoices(owned, 3, rng)
		if (state.activeRun) {
			state.activeRun.pendingRelicChoices = choices.map((c) => c.id)
			saveState()
		}
		return choices
	},

	pickRelic(relicId) {
		if (!state.activeRun) return { ok: false, reason: 'no_run' }
		const relic = getRelicById(relicId)
		if (!relic) return { ok: false, reason: 'invalid_relic' }
		if (!state.activeRun.ownedRelics.includes(relicId)) {
			state.activeRun.ownedRelics.push(relicId)
		}
		state.activeRun.pendingRelicChoices = []
		saveState()
		return { ok: true, relic, ownedRelics: [...state.activeRun.ownedRelics] }
	},

	completeFloor(floorCleared, { onReward, onAddItem, rng = Math.random } = {}) {
		const f = Math.max(1, Math.floor(Number(floorCleared) || state.activeRun?.floor || 1))
		const cfg = getTowerFloorConfig(f)
		const firstClear = f > state.highestFloor
		if (firstClear) state.highestFloor = f
		if (f > state.bestRunFloor) state.bestRunFloor = f
		state.totalClears++

		const relicFx = aggregateRelicEffects(state.activeRun?.ownedRelics || [])
		const coins = Math.round(cfg.rewards.coins * (relicFx.coinMult || 1) * (firstClear ? 1.35 : 1.0))
		const xp = Math.round(cfg.rewards.xp * (firstClear ? 1.25 : 1.0))

		onReward?.(xp, coins)
		for (const it of cfg.rewards.items || []) {
			onAddItem?.(it.id, it.qty || 1)
		}

		if (!state.activeRun) {
			state.activeRun = { floor: f + 1, ownedRelics: [], pendingRelicChoices: [], startedAt: Date.now() }
		} else {
			state.activeRun.floor = f + 1
		}
		const relicChoices = this.rollFloorRelics(rng)
		saveState()
		return {
			clearedFloor: f,
			nextFloor: f + 1,
			firstClear,
			isBoss: cfg.isBoss,
			xp,
			coins,
			items: cfg.rewards.items,
			relicChoices,
		}
	},

	getRelicEffects() {
		return aggregateRelicEffects(state.activeRun?.ownedRelics || [])
	},

	resetForTests() {
		state = defaultState()
		saveState()
	},
}

export default towerState
