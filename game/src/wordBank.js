// Ngân hàng từ vựng thống nhất (thuần JS — test trực tiếp bằng node --test)
// Hợp nhất: vocab.js (80 từ nền) + zoneVocab.js (408 từ theo 5 vùng) + từ tùy chỉnh
import { VOCAB, LEVELS, loadCustom } from './vocab.js'
import { ALL_ZONE_WORDS, getZoneVocab, pickSmartDistractors } from './zoneVocab.js'
import { normEn, escapeRegExp } from './utils/algo.js'

export const normWord = normEn

function mergeWordMeta(target, src) {
	if (!target.ipa && src.ipa) target.ipa = src.ipa
	if (!target.pos && src.pos) target.pos = src.pos
	if (!target.topic && src.topic) target.topic = src.topic
	if (!target.zone && src.zone) target.zone = src.zone
	if (!target.example && src.example) target.example = src.example
	if (!target.exampleVi && src.exampleVi) target.exampleVi = src.exampleVi
	return target
}

let BASE_WORD_MAP = null
let BASE_WORDS_CACHE = null
let cachedCustomRaw = null
let cachedMergedAll = null

function ensureBaseCache() {
	if (BASE_WORDS_CACHE) return
	const map = new Map()
	for (const L of LEVELS) {
		for (const w of VOCAB[L.id] || []) {
			const k = normWord(w?.en)
			if (!k) continue
			map.set(k, { ...w, group: L.id })
		}
	}
	for (const w of ALL_ZONE_WORDS) {
		const k = normWord(w?.en)
		if (!k) continue
		if (map.has(k)) {
			mergeWordMeta(map.get(k), w)
		} else {
			map.set(k, { ...w, group: w.zone || 'truc_lam' })
		}
	}
	BASE_WORD_MAP = map
	BASE_WORDS_CACHE = [...map.values()]
}

function mergeWithCustom(customList) {
	ensureBaseCache()
	if (!customList || !customList.length) return BASE_WORDS_CACHE.slice()
	const map = new Map()
	for (const [k, v] of BASE_WORD_MAP.entries()) map.set(k, v)
	for (const w of customList) {
		const k = normWord(w?.en)
		if (!k) continue
		if (map.has(k)) {
			map.set(k, { ...map.get(k), ...w, group: 'custom' })
		} else {
			map.set(k, { ...w, group: 'custom' })
		}
	}
	return [...map.values()]
}

export function findWordByEn(en) {
	ensureBaseCache()
	return BASE_WORD_MAP.get(normWord(en)) || null
}

export function getAllWords(extraCustom = null) {
	ensureBaseCache()
	if (Array.isArray(extraCustom)) return mergeWithCustom(extraCustom)
	if (typeof localStorage === 'undefined') return BASE_WORDS_CACHE.slice()
	let rawStr = ''
	try { rawStr = localStorage.getItem('kktv_custom_vocab') || '' } catch { rawStr = '' }
	if (cachedMergedAll && rawStr === cachedCustomRaw) return cachedMergedAll.slice()
	const customList = loadCustom()
	cachedCustomRaw = rawStr
	cachedMergedAll = mergeWithCustom(customList)
	return cachedMergedAll.slice()
}

export function getZoneWords(zoneKey) {
	return getZoneVocab(zoneKey)
}

export function getExampleSentence(word, legacyMap = null) {
	if (!word) return ''
	const direct = String(word.example || '').trim()
	if (direct) return direct
	if (legacyMap && word.en) {
		const hit = legacyMap[word.en] || legacyMap[normWord(word.en)]
		if (hit) return String(hit).trim()
	}
	return ''
}

export function getSmartDistractors(word, pool = null, count = 3) {
	return pickSmartDistractors(word, pool || getAllWords(), count)
}

// Kiểm tra chất lượng bài viết tự do (chống spam ký tự đơn / lặp từ vô nghĩa)
export function validateFreeWriting(rawText, item = {}) {
	const minWords = Math.max(3, Number(item?.minWords || 5))
	const text = String(rawText || '').trim()
	const tokens = (text.match(/[a-zA-Z]+(?:'[a-zA-Z]+)?/g) || []).map((t) => t.toLowerCase())

	if (tokens.length < minWords) {
		return { ok: false, reason: `Câu cần ít nhất ${minWords} từ tiếng Anh hợp lệ.` }
	}

	const badSingleCount = tokens.filter((t) => t.length === 1 && t !== 'a' && t !== 'i').length
	if (badSingleCount > 1 || badSingleCount >= tokens.length * 0.4) {
		return { ok: false, reason: 'Hãy viết các từ tiếng Anh có nghĩa (không spam ký tự đơn).' }
	}

	let runLen = 1
	for (let i = 1; i < tokens.length; i++) {
		if (tokens[i] === tokens[i - 1]) {
			runLen++
			if (runLen >= 3) {
				return { ok: false, reason: 'Không lặp lại một từ liên tiếp quá nhiều lần.' }
			}
		} else {
			runLen = 1
		}
	}

	const uniqueCount = new Set(tokens).size
	if (uniqueCount < Math.ceil(minWords * 0.6)) {
		return { ok: false, reason: `Câu cần đa dạng từ vựng hơn (ít nhất ${Math.ceil(minWords * 0.6)} từ khác nhau).` }
	}

	if (Array.isArray(item?.keywords) && item.keywords.length > 0) {
		const hasKw = item.keywords.some((kw) => {
			const clean = String(kw || '').trim()
			if (!clean) return false
			return new RegExp(`\\b${escapeRegExp(clean)}\\b`, 'i').test(text)
		})
		if (!hasKw) {
			return { ok: false, reason: `Câu nên chứa ít nhất một từ khóa: ${item.keywords.slice(0, 3).join(', ')}.` }
		}
	}

	return { ok: true, wordCount: tokens.length, uniqueCount }
}
