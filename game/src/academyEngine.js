// Engine xử lý bài tập tương tác chuyên sâu 4 kỹ năng (Nghe · Nói · Đọc · Viết) — thuần JS, không phụ thuộc DOM/Phaser
import { scoreSpeechMatch } from './academyData.js'

const STOPWORDS = new Set([
	'the', 'and', 'for', 'that', 'this', 'with', 'from', 'your', 'into', 'have',
	'will', 'more', 'than', 'when', 'what', 'they', 'their', 'them', 'before', 'after',
	'very', 'just', 'like', 'some', 'such', 'only', 'also', 'each', 'many', 'much',
	'even', 'every', 'about', 'while', 'where', 'which', 'would', 'could', 'should',
])

const FALLBACK_DISTRACTORS = [
	'ancient', 'bridge', 'temple', 'wisdom', 'lantern', 'spirit', 'mountain', 'sword',
	'shadow', 'water', 'forest', 'harvest', 'crystal', 'calm', 'patience', 'courage',
]

function normWord(w) {
	return String(w || '').toLowerCase().replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '')
}

function deterministicShuffle(arr, seedStr = '') {
	const out = [...arr]
	let h = 2166136261
	for (let i = 0; i < seedStr.length; i++) {
		h ^= seedStr.charCodeAt(i)
		h = Math.imul(h, 16777619)
	}
	for (let i = out.length - 1; i > 0; i--) {
		h = Math.imul(h ^ (i + 7), 2654435761) >>> 0
		const j = h % (i + 1)
		const tmp = out[i]
		out[i] = out[j]
		out[j] = tmp
	}
	return out
}

function parseVocabMap(vocabStr) {
	const map = new Map()
	if (!vocabStr) return map
	const parts = String(vocabStr).split(/[,;]+/)
	for (const p of parts) {
		const m = p.trim().match(/^([a-zA-Z'\s-]+?)\s*\(([^)]+)\)/)
		if (!m) continue
		const phrase = m[1].trim().toLowerCase()
		const vi = m[2].trim()
		map.set(phrase, vi)
		const first = phrase.split(/\s+/)[0]
		if (first && first.length >= 3 && !map.has(first)) map.set(first, vi)
	}
	return map
}

function lookupWord(norm, wordBank) {
	if (!norm || !wordBank) return null
	if (typeof wordBank.findWord === 'function') return wordBank.findWord(norm)
	if (Array.isArray(wordBank)) return wordBank.find((w) => normWord(w?.en) === norm) || null
	return null
}

// === 1. LISTENING: Cloze điền từ vừa nghe + Dictation ghép câu ===
export function buildListenCloze(item, wordBank = null) {
	const phrase = String(item?.phrase || '').trim()
	const words = phrase.split(/\s+/).filter(Boolean)
	let bestIdx = -1
	let bestLen = 0
	for (let i = 0; i < words.length; i++) {
		const nw = normWord(words[i])
		if (nw.length >= 4 && !STOPWORDS.has(nw) && nw.length >= bestLen) {
			bestLen = nw.length
			bestIdx = i
		}
	}
	if (bestIdx < 0) bestIdx = Math.max(0, words.length - 1)

	const targetRaw = words[bestIdx] || 'word'
	const answer = normWord(targetRaw) || targetRaw.toLowerCase()
	const maskedWords = words.map((w, i) => (i === bestIdx ? w.replace(/[a-zA-Z']+/g, '_____') : w))

	const distractors = []
	const bankPool = typeof wordBank?.getAllWords === 'function' ? wordBank.getAllWords() : Array.isArray(wordBank) ? wordBank : []
	const poolWords = bankPool.map((x) => normWord(x?.en)).filter((w) => w.length >= 4 && w !== answer)
	const candidates = deterministicShuffle([...new Set([...poolWords.slice(0, 60), ...FALLBACK_DISTRACTORS])], phrase)
	for (const c of candidates) {
		if (c !== answer && !distractors.includes(c)) distractors.push(c)
		if (distractors.length >= 3) break
	}
	const choices = deterministicShuffle([answer, ...distractors], phrase + '_cloze')
	return {
		maskedPhrase: maskedWords.join(' '),
		answer,
		choices,
		targetIndex: bestIdx,
	}
}

export function buildListenDictation(item) {
	const phrase = String(item?.phrase || '').trim()
	const rawTokens = phrase.split(/\s+/).filter(Boolean)
	const expectedWords = rawTokens.map((t) => normWord(t)).filter(Boolean)
	const displayWords = rawTokens.map((t) => t.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '') || t)
	const chips = deterministicShuffle(
		displayWords.map((text, idx) => ({ id: `d_${idx}`, text, norm: normWord(text) })),
		phrase + '_dict'
	)
	const check = (selectedNorms = []) => {
		const got = selectedNorms.map((s) => normWord(s)).filter(Boolean)
		const ok = got.length === expectedWords.length && got.every((w, i) => w === expectedWords[i])
		const matchCount = expectedWords.filter((w, i) => got[i] === w).length
		return { ok, matchCount, total: expectedWords.length, expectedWords }
	}
	return { expectedWords, chips, check }
}

// === CHUNG (Listening transcript + Reading scroll): Phân tích từ tương tác bấm tra nghĩa ===
export function tokenizeInteractiveText(text, vocabStr = '', wordBank = null) {
	const vocabMap = parseVocabMap(vocabStr)
	const parts = String(text || '').split(/(\s+)/)
	return parts.map((raw) => {
		if (/^\s+$/.test(raw)) return { raw, word: '', isWord: false, isKey: false, vi: '', ipa: '' }
		const word = normWord(raw)
		if (!word) return { raw, word: '', isWord: false, isKey: false, vi: '', ipa: '' }
		const hitVocab = vocabMap.get(word) || ''
		const hitBank = lookupWord(word, wordBank)
		const vi = hitVocab || hitBank?.vi || ''
		const ipa = hitBank?.ipa || ''
		const isKey = Boolean(hitVocab || (hitBank && word.length >= 4 && !STOPWORDS.has(word)))
		return { raw, word, isWord: true, isKey, vi, ipa }
	})
}

// === 2. SPEAKING: Shadowing Studio đánh giá từng từ & xếp hạng ===
export function evaluateSpeakingAttempt(targetPhrase, transcript) {
	const base = scoreSpeechMatch(targetPhrase, transcript)
	const words = base.words.map((w) => ({
		text: w.text,
		norm: normWord(w.text),
		matched: w.matched,
	}))
	let tier = 'retry'
	if (base.pct >= 90 && base.passed) tier = 'master'
	else if (base.pct >= 75 && base.passed) tier = 'good'
	else if (base.passed) tier = 'pass'
	return { ...base, words, tier }
}

// === 3. READING: Cuộn kinh tương tác & tìm câu dẫn chứng ===
export function parseReadingStudy(item, wordBank = null) {
	const passage = String(item?.passage || '')
	const vocabStr = String(item?.vocab || '')
	const tokens = tokenizeInteractiveText(passage, vocabStr, wordBank)
	const vocabMap = parseVocabMap(vocabStr)
	const keyVocabList = [...vocabMap.entries()].map(([en, vi]) => ({
		en,
		vi,
		ipa: lookupWord(en, wordBank)?.ipa || '',
	}))

	// Tìm câu dẫn chứng trong passage (hỗ trợ đầy đủ dấu ., ?, !) dựa trên cụm trích dẫn tiếng Anh trong explain
	const explain = String(item?.explain || '')
	const quoteMatch = explain.match(/[“"]([^”"]+)[”"]/)
	const needle = quoteMatch ? quoteMatch[1].replace(/\.\.\./g, '').trim() : ''
	const sentences = (passage.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean)
	let evidence = ''
	if (needle && sentences.length) {
		const needleLow = needle.toLowerCase()
		const prefixNeedle = needleLow.slice(0, Math.min(needleLow.length, 24))
		evidence = sentences.find((s) => s.toLowerCase().includes(prefixNeedle)) || ''
		if (!evidence) {
			const needleWords = needleLow.split(/\s+/).filter((w) => w.length >= 4 && !STOPWORDS.has(w))
			let bestScore = 0
			for (const s of sentences) {
				const sLow = s.toLowerCase()
				let sc = 0
				for (const kw of needleWords) if (sLow.includes(kw)) sc++
				if (sc > bestScore) { bestScore = sc; evidence = s }
			}
		}
	}
	if (!evidence) {
		evidence = sentences[0] || passage
	}

	return { tokens, keyVocabList, evidence }
}

// === 4. WRITING: Word-Tile Builder, Letter Diff & Free-Writing Keyword Pills ===
export function buildWordTiles(item) {
	const prompt = String(item?.prompt || '')
	const answer = String(item?.answer || '').trim()
	const bracketMatch = prompt.match(/\[([^\]]+)\]/)
	const sourceWords = bracketMatch
		? bracketMatch[1].split('/').map((s) => s.trim()).filter(Boolean)
		: answer.split(/\s+/).filter(Boolean)
	const tiles = deterministicShuffle(
		sourceWords.map((text, idx) => ({ id: `wt_${idx}`, text, norm: normWord(text) })),
		answer + '_order'
	)
	const checkOrder = (selectedTexts = []) => {
		const got = selectedTexts.map((t) => normWord(t)).filter(Boolean).join(' ')
		const exp = answer.split(/\s+/).map((t) => normWord(t)).filter(Boolean).join(' ')
		return { ok: got === exp, got, expected: exp }
	}
	return { tiles, checkOrder, answer }
}

export function diffLetters(userInput, targetWord) {
	const u = String(userInput || '').trim().toLowerCase()
	const t = String(targetWord || '').trim().toLowerCase()
	const maxLen = Math.max(u.length, t.length)
	const out = []
	for (let i = 0; i < maxLen; i++) {
		const ch = u[i] || ''
		const targetCh = t[i] || ''
		const state = !ch ? 'missing' : ch === targetCh ? 'match' : 'wrong'
		out.push({ ch, targetCh, state })
	}
	return out
}

export function revealHint(targetWord, revealedCount = 1) {
	const t = String(targetWord || '').trim()
	const n = Math.max(0, Math.min(t.length, revealedCount))
	return t
		.split('')
		.map((ch, i) => (ch === ' ' ? '  ' : i < n ? ch : '_'))
		.join(' ')
}

const DEFAULT_FREE_TARGETS = {
	basic: [
		{ en: 'sword', vi: 'thanh kiếm' },
		{ en: 'learn', vi: 'học' },
		{ en: 'morning', vi: 'buổi sáng' },
		{ en: 'bridge', vi: 'cây cầu' },
	],
	inter: [
		{ en: 'practice', vi: 'luyện tập' },
		{ en: 'review', vi: 'ôn tập' },
		{ en: 'patience', vi: 'kiên nhẫn' },
		{ en: 'spirit', vi: 'tinh thần' },
	],
	adv: [
		{ en: 'consistent', vi: 'bền bỉ' },
		{ en: 'mastery', vi: 'tinh thông' },
		{ en: 'context', vi: 'ngữ cảnh' },
		{ en: 'resilient', vi: 'kiên cường' },
	],
}

export function buildFreeWritingTargets(item, level = 'basic', wordBank = null) {
	if (Array.isArray(item?.keywords) && item.keywords.length) {
		return item.keywords.slice(0, 4).map((kw) => {
			if (typeof kw === 'object') return kw
			const hit = lookupWord(normWord(kw), wordBank)
			return { en: String(kw), vi: hit?.vi || '' }
		})
	}
	return DEFAULT_FREE_TARGETS[level] || DEFAULT_FREE_TARGETS.basic
}

export function evaluateFreeWritingLive(text, targets = [], minWords = 4) {
	const tokens = String(text || '')
		.toLowerCase()
		.replace(/[^a-z'\s]/g, ' ')
		.trim()
		.split(/\s+/)
		.filter((w) => w.length >= 1)
	const tokenSet = new Set(tokens)
	const matched = []
	for (const tg of targets) {
		const nw = normWord(tg?.en || tg)
		if (nw && (tokenSet.has(nw) || tokens.some((w) => w.startsWith(nw) && nw.length >= 4))) {
			matched.push(nw)
		}
	}
	const uniqueCount = new Set(tokens.filter((w) => /[a-z]/.test(w))).size
	return {
		wordCount: tokens.length,
		uniqueCount,
		minWords,
		matchedSet: matched,
		valid: tokens.length >= minWords && uniqueCount >= Math.min(3, minWords),
	}
}
