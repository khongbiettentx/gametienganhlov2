// Hộp ôn Leitner 5 hộp (Mục 6.3 — thuần JS để test bằng node --test)
// Hộp 1: gặp lại trong trận này/trận sau (0 ngày)
// Hộp 2: 1 ngày | Hộp 3: 3 ngày | Hộp 4: 7 ngày | Hộp 5: 21 ngày
// Sai: hộp 2/3 -> về 1 | hộp 4 -> về 2 | hộp 5 -> về 3
import { normEn, sampleWithoutReplacement } from './utils/algo.js'

const DAY_MS = 24 * 60 * 60 * 1000
export const LEITNER_INTERVAL_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 21 }
const STORAGE_KEY = 'kktv_leitner_v1'

function pickWordMeta(prev, wordMeta) {
	const src = wordMeta?.en ? wordMeta : prev?.word?.en ? prev.word : null
	if (!src) return null
	const meta = { en: String(src.en).trim() }
	if (src.vi) meta.vi = String(src.vi).trim()
	if (src.ipa) meta.ipa = String(src.ipa).trim()
	return meta
}

export function nextLeitnerState(prev, isCorrect, nowMs = Date.now(), wordMeta = null) {
	const box = Math.min(5, Math.max(1, Number(prev?.box || 1)))
	const wrongCount = Number(prev?.wrongCount || 0)
	const meta = pickWordMeta(prev, wordMeta)
	if (isCorrect) {
		const nextBox = Math.min(5, box + 1)
		const out = {
			box: nextBox,
			wrongCount,
			nextDue: nowMs + LEITNER_INTERVAL_DAYS[nextBox] * DAY_MS,
			lastAt: nowMs,
		}
		if (meta) out.word = meta
		return out
	}
	const dropBox = box <= 3 ? 1 : box === 4 ? 2 : 3
	const out = {
		box: dropBox,
		wrongCount: wrongCount + 1,
		nextDue: nowMs, // quay lại sớm nhất!
		lastAt: nowMs,
	}
	if (meta) out.word = meta
	return out
}

// Trộn đề theo Mục 6.3: 60% từ của vùng, 25% từ đến hạn, 15% từ mới
export function buildMixedDeck({ zoneWords = [], allWords = [], stateMap = {}, size = 20, nowMs = Date.now(), rand = Math.random }) {
	const due = []
	const fresh = []
	for (let i = 0; i < allWords.length; i++) {
		const w = allWords[i]
		const st = stateMap[normEn(w?.en)]
		if (!st) fresh.push(w)
		else if (Number(st.nextDue || 0) <= nowMs) due.push(w)
	}

	const nZone = Math.round(size * 0.6)
	const nDue = Math.round(size * 0.25)
	const nNew = Math.max(0, size - nZone - nDue)

	const out = []
	const seen = new Set()
	const pushUnique = (list) => {
		for (let i = 0; i < list.length; i++) {
			const w = list[i]
			const k = normEn(w?.en)
			if (!k || seen.has(k)) continue
			seen.add(k)
			out.push(w)
		}
	}
	const fillFrom = (pool, need) => {
		if (need <= 0) return
		const remain = pool.filter((w) => !seen.has(normEn(w?.en)))
		pushUnique(sampleWithoutReplacement(remain, need, rand))
	}

	pushUnique(sampleWithoutReplacement(zoneWords, nZone, rand))
	pushUnique(sampleWithoutReplacement(due, nDue, rand))
	pushUnique(sampleWithoutReplacement(fresh, nNew, rand))
	if (out.length < size) fillFrom(zoneWords, size - out.length)
	if (out.length < size) fillFrom(allWords, size - out.length)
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
		const k = normEn(word?.en)
		if (!k) return null
		store[k] = nextLeitnerState(store[k], isCorrect, Date.now(), word)
		saveStore()
		return store[k]
	},
	get(en) {
		return store[normEn(en)] || { box: 1, wrongCount: 0, nextDue: 0 }
	},
	getAll() {
		return store
	},
	getDueCount(nowMs = Date.now()) {
		let count = 0
		for (const k in store) {
			if (Number(store[k]?.nextDue || 0) <= nowMs) count++
		}
		return count
	},
	buildDeck(zoneWords, allWords, size = 24) {
		return buildMixedDeck({ zoneWords, allWords, stateMap: store, size })
	},
}

export default leitner
