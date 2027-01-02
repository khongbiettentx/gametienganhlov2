// Bộ tạo bài "Ôn Khẩn Cấp 3 Phút" tự phát hiện kỹ năng yếu nhất + từ hay sai + ngữ pháp (thuần JS — không import DOM/Phaser)
import { ACADEMY_BANK } from './academyData.js'
import { GRAMMAR_TOPICS } from './grammarData.js'
import { findWordByEn } from './wordBank.js'
import { normEn, shuffleInPlace, sampleWithoutReplacement } from './utils/algo.js'

const SKILL_LABELS = {
	listen: '🎧 Thính Ngữ (Nghe)',
	speak: '🗣️ Khẩu Ngữ (Nói)',
	read: '📖 Tàng Kinh (Đọc)',
	write: '✍️ Chấp Bút (Viết)',
}

const FALLBACK_WORDS = [
	{ en: 'patience', vi: 'sự kiên nhẫn' },
	{ en: 'courage', vi: 'lòng dũng cảm' },
	{ en: 'wisdom', vi: 'trí tuệ' },
	{ en: 'serenity', vi: 'sự tĩnh tại' },
	{ en: 'bridge', vi: 'cây cầu' },
]

function shuffleOptionsWithCorrect(options, correctIdx = 0, rng = Math.random) {
	const tagged = options.map((text, i) => ({ text, ok: i === correctIdx }))
	shuffleInPlace(tagged, rng)
	return {
		options: tagged.map((t) => t.text),
		correct: tagged.findIndex((t) => t.ok),
	}
}

export function detectWeakestSkill(academyStats = null) {
	const ids = ['listen', 'speak', 'read', 'write']
	let weakest = 'listen'
	let bestScore = Infinity
	for (const id of ids) {
		const s = academyStats?.skills?.[id] || { done: 0, right: 0, total: 0 }
		const acc = s.total > 0 ? s.right / s.total : 0
		const score = acc * 100 + Math.min(20, (s.done || 0) * 2)
		if (score < bestScore) {
			bestScore = score
			weakest = id
		}
	}
	return weakest
}

function makeVocabItem(w, poolAll, rng = Math.random) {
	const en = w.en || 'wisdom'
	const vi = w.vi || 'trí tuệ'
	const normTarget = normEn(vi)
	const used = new Set([normTarget])
	const distractors = []
	for (const cand of [...poolAll, ...FALLBACK_WORDS]) {
		const v = String(cand?.vi || '').trim()
		const nv = normEn(v)
		if (!v || used.has(nv)) continue
		used.add(nv)
		distractors.push(v)
		if (distractors.length >= 2) break
	}
	const mixed = shuffleOptionsWithCorrect([vi, ...distractors], 0, rng)
	return {
		kind: 'vocab',
		tag: '📕 Từ Hay Sai',
		prompt: `Nghĩa tiếng Việt của từ “${en}” là gì?`,
		audioText: en,
		options: mixed.options,
		correct: mixed.correct,
		explain: `“${en}” nghĩa là “${vi}”.`,
	}
}

function normalizeSkillItem(skillId, raw, rng = Math.random) {
	if (skillId === 'listen') {
		return {
			kind: 'skill',
			tag: '🎧 Nghe Trọng Tâm',
			prompt: 'Lắng nghe câu sau và chọn nghĩa đúng:',
			audioText: raw.phrase,
			options: [...raw.options],
			correct: raw.correct ?? 0,
			explain: raw.explain || '',
		}
	}
	if (skillId === 'speak') {
		return {
			kind: 'skill',
			tag: '🗣️ Phản Xạ Nói',
			prompt: raw.situation || `Chọn câu tiếng Anh phù hợp: “${raw.vi}”`,
			audioText: raw.phrase,
			options: [...(raw.choices || [raw.phrase])],
			correct: raw.correct ?? 0,
			explain: raw.explain || '',
		}
	}
	if (skillId === 'read') {
		return {
			kind: 'skill',
			tag: '📖 Đọc Nhanh',
			prompt: `${raw.passage}\n\n❓ ${raw.question}`,
			audioText: raw.passage,
			options: [...raw.options],
			correct: raw.correct ?? 0,
			explain: raw.explain || '',
		}
	}
	const ans = raw.answer || 'sword'
	const distr = ['temple', 'lantern', 'bridge'].filter((d) => normEn(d) !== normEn(ans))
	const mixed = shuffleOptionsWithCorrect([ans, distr[0], distr[1]], 0, rng)
	return {
		kind: 'skill',
		tag: '✍️ Chấp Bút',
		prompt: raw.prompt || 'Chọn từ tiếng Anh điền vào chỗ trống:',
		audioText: ans,
		options: mixed.options,
		correct: mixed.correct,
		explain: raw.explain || '',
	}
}

export function buildWeakSpotSprint({ academyStats = null, wrongWords = [], leitnerAll = {}, grammarMastered = {}, rng = Math.random } = {}) {
	const weakestSkill = detectWeakestSkill(academyStats)
	const items = []
	const now = Date.now()

	// 1. 2 từ hay sai / đến hạn (tra bổ sung nghĩa từ wordBank nếu bản lưu Leitner cũ thiếu vi)
	const dueList = []
	for (const [k, st] of Object.entries(leitnerAll || {})) {
		if (Number(st?.nextDue || 0) > now) continue
		const bankHit = !st?.word?.vi ? findWordByEn(k) : null
		const en = st?.word?.en || bankHit?.en || k
		const vi = st?.word?.vi || bankHit?.vi || ''
		if (vi) dueList.push({ en, vi })
	}
	const vocabSource = [...(wrongWords || []), ...dueList, ...FALLBACK_WORDS]
	const seen = new Set()
	const pickedVocab = []
	for (const w of vocabSource) {
		const k = normEn(w?.en)
		if (!k || seen.has(k) || !w?.vi) continue
		seen.add(k)
		pickedVocab.push({ en: w.en, vi: w.vi })
		if (pickedVocab.length >= 2) break
	}
	const distrPool = [...vocabSource, ...FALLBACK_WORDS]
	for (const w of pickedVocab) items.push(makeVocabItem(w, distrPool, rng))

	// 2. 2 bài từ kỹ năng yếu nhất (chọn ngẫu nhiên không lặp để mỗi lượt ôn đều mới)
	const pool = ACADEMY_BANK[weakestSkill]?.basic || ACADEMY_BANK.listen.basic
	const wPool = weakestSkill === 'write' ? pool.filter((x) => x.mode === 'fill') : pool
	const srcPool = wPool.length >= 2 ? wPool : pool
	const pickedSkills = sampleWithoutReplacement(srcPool, Math.min(2, srcPool.length), rng)
	for (const sRaw of pickedSkills) items.push(normalizeSkillItem(weakestSkill, sRaw, rng))
	if (pickedSkills.length < 2 && srcPool.length > 0) {
		items.push(normalizeSkillItem(weakestSkill, srcPool[0], rng))
	}

	// 3. 1 bài ngữ pháp chưa thành thạo (chọn bài luyện ngẫu nhiên trong chuyên đề)
	const unmastered = GRAMMAR_TOPICS.find((t) => !grammarMastered?.[t.id]) || GRAMMAR_TOPICS[0]
	const drillIdx = Math.floor(rng() * unmastered.drills.length) % unmastered.drills.length
	const drill = unmastered.drills[drillIdx]
	items.push({
		kind: 'grammar',
		tag: `📘 Ngữ Pháp (${unmastered.cefr})`,
		prompt: `${unmastered.title}:\n${drill.prompt}`,
		audioText: '',
		options: [...drill.options],
		correct: drill.correct,
		explain: drill.explain,
	})

	return {
		weakestSkill,
		weakestLabel: SKILL_LABELS[weakestSkill] || SKILL_LABELS.listen,
		items,
	}
}
