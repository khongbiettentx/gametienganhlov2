// Ngân hàng từ vựng thống nhất (thuần JS — test trực tiếp bằng node --test)
// Hợp nhất: vocab.js (80 từ nền) + zoneVocab.js (408 từ theo 5 vùng) + từ tùy chỉnh
import { VOCAB, LEVELS, loadCustom } from './vocab.js'
import { ALL_ZONE_WORDS, getZoneVocab, pickSmartDistractors } from './zoneVocab.js'

export const normWord = (s) => String(s || '').trim().toLowerCase()

function mergeWordMeta(target, src) {
	if (!target.ipa && src.ipa) target.ipa = src.ipa
	if (!target.pos && src.pos) target.pos = src.pos
	if (!target.topic && src.topic) target.topic = src.topic
	if (!target.zone && src.zone) target.zone = src.zone
	if (!target.example && src.example) target.example = src.example
	if (!target.exampleVi && src.exampleVi) target.exampleVi = src.exampleVi
	return target
}

export function getAllWords(extraCustom = null) {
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
	const customList = Array.isArray(extraCustom)
		? extraCustom
		: (typeof localStorage !== 'undefined' ? loadCustom() : [])
	for (const w of customList || []) {
		const k = normWord(w?.en)
		if (!k) continue
		if (map.has(k)) {
			const existing = map.get(k)
			map.set(k, { ...existing, ...w, group: 'custom' })
		} else {
			map.set(k, { ...w, group: 'custom' })
		}
	}
	return [...map.values()]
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
		const lower = text.toLowerCase()
		const hasKw = item.keywords.some((kw) => kw && lower.includes(String(kw).toLowerCase()))
		if (!hasKw) {
			return { ok: false, reason: `Câu nên chứa ít nhất một từ khóa: ${item.keywords.slice(0, 3).join(', ')}.` }
		}
	}

	return { ok: true, wordCount: tokens.length, uniqueCount }
}
