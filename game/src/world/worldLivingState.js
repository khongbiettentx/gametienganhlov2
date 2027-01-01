// Lưu trữ thống nhất cho Gói B — Thế Giới Sống (biển hiệu song ngữ, rương nội thất, câu cá, giải đố môi trường)
// Thuần JS có guard localStorage để chạy trực tiếp trong node --test

const KEY = 'kktv_world_living_v1'

function defaultState() {
	return {
		signpostsRead: {},
		interiorChests: {},
		fishCaught: {},
		puzzlesSolved: {},
	}
}

function load() {
	const base = defaultState()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
		return {
			signpostsRead: raw.signpostsRead && typeof raw.signpostsRead === 'object' ? { ...raw.signpostsRead } : {},
			interiorChests: raw.interiorChests && typeof raw.interiorChests === 'object' ? { ...raw.interiorChests } : {},
			fishCaught: raw.fishCaught && typeof raw.fishCaught === 'object' ? { ...raw.fishCaught } : {},
			puzzlesSolved: raw.puzzlesSolved && typeof raw.puzzlesSolved === 'object' ? { ...raw.puzzlesSolved } : {},
		}
	} catch {
		return base
	}
}

let state = load()

function save() {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(state))
	} catch { /* ignore */ }
}

const worldLivingState = {
	isSignpostRead: (id) => Boolean(state.signpostsRead[id]),
	markSignpostRead(id) {
		const isNew = !state.signpostsRead[id]
		state.signpostsRead[id] = true
		save()
		return isNew
	},
	isInteriorChestOpened: (id) => Boolean(state.interiorChests[id]),
	markInteriorChestOpened(id) {
		const isNew = !state.interiorChests[id]
		state.interiorChests[id] = true
		save()
		return isNew
	},
	recordFish(fishId) {
		const prev = Number(state.fishCaught[fishId] || 0)
		state.fishCaught[fishId] = prev + 1
		save()
		return { isNewSpecies: prev === 0, count: state.fishCaught[fishId] }
	},
	getFishCollection: () => ({ ...state.fishCaught }),
	isPuzzleSolved: (zoneKey) => Boolean(state.puzzlesSolved[zoneKey]),
	markPuzzleSolved(zoneKey) {
		const isNew = !state.puzzlesSolved[zoneKey]
		state.puzzlesSolved[zoneKey] = true
		save()
		return isNew
	},
	resetForTests() {
		state = defaultState()
	},
}

export default worldLivingState
