// Bộ tạo bài "Ôn Khẩn Cấp 3 Phút" tự phát hiện kỹ năng yếu nhất + từ hay sai + ngữ pháp (thuần JS — không import DOM/Phaser)
import { ACADEMY_BANK } from './academyData.js'
import { GRAMMAR_TOPICS } from './grammarData.js'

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

function makeVocabItem(w, poolAll) {
	const en = w.en || 'wisdom'
	const vi = w.vi || 'trí tuệ'
	const distractors = poolAll
		.map((x) => x.vi)
		.filter((v) => v && v !== vi)
		.slice(0, 6)
	while (distractors.length < 2) distractors.push(FALLBACK_WORDS[distractors.length].vi)
	const opts = [vi, distractors[0], distractors[1]]
	return {
		kind: 'vocab',
		tag: '📕 Từ Hay Sai',
		prompt: `Nghĩa tiếng Việt của từ “${en}” là gì?`,
		audioText: en,
		options: opts,
		correct: 0,
		explain: `“${en}” nghĩa là “${vi}”.`,
	}
}

function normalizeSkillItem(skillId, raw) {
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
	const distr = ['temple', 'lantern', 'bridge'].filter((d) => d !== ans)
	return {
		kind: 'skill',
		tag: '✍️ Chấp Bút',
		prompt: raw.prompt || 'Chọn từ tiếng Anh điền vào chỗ trống:',
		audioText: ans,
		options: [ans, distr[0], distr[1]],
		correct: 0,
		explain: raw.explain || '',
	}
}

export function buildWeakSpotSprint({ academyStats = null, wrongWords = [], leitnerAll = {}, grammarMastered = {} } = {}) {
	const weakestSkill = detectWeakestSkill(academyStats)
	const items = []

	// 1. 2 từ hay sai / đến hạn (hoặc fallback từ vựng cốt lõi)
	const dueList = Object.entries(leitnerAll || {})
		.filter(([, st]) => Number(st?.nextDue || 0) <= Date.now())
		.map(([k, st]) => ({ en: st?.word?.en || k, vi: st?.word?.vi || k }))
	const vocabSource = [...(wrongWords || []), ...dueList, ...FALLBACK_WORDS]
	const seen = new Set()
	const pickedVocab = []
	for (const w of vocabSource) {
		const k = String(w?.en || '').trim().toLowerCase()
		if (!k || seen.has(k) || !w?.vi) continue
		seen.add(k)
		pickedVocab.push({ en: w.en, vi: w.vi })
		if (pickedVocab.length >= 2) break
	}
	const distrPool = [...vocabSource, ...FALLBACK_WORDS]
	for (const w of pickedVocab) items.push(makeVocabItem(w, distrPool))

	// 2. 2 bài từ kỹ năng yếu nhất
	const pool = ACADEMY_BANK[weakestSkill]?.basic || ACADEMY_BANK.listen.basic
	const wPool = weakestSkill === 'write' ? pool.filter((x) => x.mode === 'fill') : pool
	const srcPool = wPool.length >= 2 ? wPool : pool
	items.push(normalizeSkillItem(weakestSkill, srcPool[0]))
	items.push(normalizeSkillItem(weakestSkill, srcPool[1 % srcPool.length]))

	// 3. 1 bài ngữ pháp chưa thành thạo
	const unmastered = GRAMMAR_TOPICS.find((t) => !grammarMastered?.[t.id]) || GRAMMAR_TOPICS[0]
	const drill = unmastered.drills[0]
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
