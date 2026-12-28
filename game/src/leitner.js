// Hộp ôn Leitner 5 hộp (Mục 6.3 — thuần JS để test bằng node --test)
// Hộp 1: gặp lại trong trận này/trận sau (0 ngày)
// Hộp 2: 1 ngày | Hộp 3: 3 ngày | Hộp 4: 7 ngày | Hộp 5: 21 ngày
// Sai: hộp 2/3 -> về 1 | hộp 4 -> về 2 | hộp 5 -> về 3

const DAY_MS = 24 * 60 * 60 * 1000
export const LEITNER_INTERVAL_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 }
const STORAGE_KEY = 'kktv_leitner_v1'

export function nextLeitnerState(prev, isCorrect, nowMs = Date.now()) {
	const box = Math.min(5, Math.max(1, Number(prev?.box || 1)))
	const wrongCount = Number(prev?.wrongCount || 0)
	if (isCorrect) {
		const nextBox = Math.min(5, box + 1)
		return {
			box: nextBox,
			wrongCount,
			nextDue: nowMs + LEITNER_INTERVAL_DAYS[nextBox] * DAY_MS,
			lastAt: nowMs,
		}
	}
	const dropBox = box <= 3 ? 1 : box === 4 ? 2 : 3
	return {
		box: dropBox,
		wrongCount: wrongCount + 1,
		nextDue: nowMs, // quay lại sớm nhất!
		lastAt: nowMs,
	}
}

// Trộn đề theo Mục 6.3: 60% từ của vùng, 25% từ đến hạn, 15% từ mới
export function buildMixedDeck({ zoneWords = [], allWords = [], stateMap = {}, size = 20, nowMs = Date.now(), rand = Math.random }) {
	const norm = (w) => String(w?.en || '').trim().toLowerCase()
	const due = allWords.filter((w) => {
		const st = stateMap[norm(w)]
		return st && Number(st.nextDue || 0) <= nowMs
	})
	const fresh = allWords.filter((w) => !stateMap[norm(w)])

	const pickN = (arr, n) => {
		const copy = [...arr]
		for (let i = copy.length - 1; i > 0; i--) {
			const j = Math.floor(rand() * (i + 1))
			;[copy[i], copy[j]] = [copy[j], copy[i]]
		}
		return copy.slice(0, n)
	}

	const nZone = Math.round(size * 0.6)
	const nDue = Math.round(size * 0.25)
	const nNew = Math.max(0, size - nZone - nDue)

	const out = []
	const seen = new Set()
	const pushUnique = (list) => {
		for (const w of list) {
			const k = norm(w)
			if (!k || seen.has(k)) continue
			seen.add(k)
			out.push(w)
		}
	}
	pushUnique(pickN(zoneWords, nZone))
	pushUnique(pickN(due, nDue))
	pushUnique(pickN(fresh, nNew))
	if (out.length < size) {
		const remainZone = zoneWords.filter((w) => !seen.has(norm(w)))
		pushUnique(pickN(remainZone, size - out.length))
	}
	if (out.length < size) {
		const remainAll = allWords.filter((w) => !seen.has(norm(w)))
		pushUnique(pickN(remainAll, size - out.length))
	}
	return out
}

function loadStore() {
	try {
		const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
		return raw && typeof raw === 'object' ? raw : {}
	} catch {
		return {}
	}
}

let store = typeof localStorage !== 'undefined' ? loadStore() : {}

function saveStore() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
	} catch { /* ignore */ }
}

const leitner = {
	record(word, isCorrect) {
		const k = String(word?.en || '').trim().toLowerCase()
		if (!k) return null
		store[k] = nextLeitnerState(store[k], isCorrect)
		saveStore()
		return store[k]
	},
	get(en) {
		return store[String(en || '').trim().toLowerCase()] || { box: 1, wrongCount: 0, nextDue: 0 }
	},
	getAll() {
		return store
	},
	getDueCount(nowMs = Date.now()) {
		return Object.values(store).filter((s) => Number(s?.nextDue || 0) <= nowMs).length
	},
	buildDeck(zoneWords, allWords, size = 24) {
		return buildMixedDeck({ zoneWords, allWords, stateMap: store, size })
	},
}

export default leitner
