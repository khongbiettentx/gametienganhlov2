// Quản lý tiến độ luyện thi TOEIC 4 kỹ năng (thuần JS — localStorage: kktv_toeic_progress_v1)

const KEY = 'kktv_toeic_progress_v1'
const LEVELS = ['t350', 't550', 't700', 't850']
const SKILLS = ['listen', 'speak', 'read', 'write']

function makeEmptyStats() {
	const out = {}
	for (const lv of LEVELS) {
		out[lv] = {
			done: 0,
			right: 0,
			bySkill: {
				listen: { done: 0, right: 0 },
				speak: { done: 0, right: 0 },
				read: { done: 0, right: 0 },
				write: { done: 0, right: 0 },
			},
		}
	}
	return out
}

function defaultState() {
	return {
		doneLessons: [],
		stats: makeEmptyStats(),
	}
}

function loadState() {
	const base = defaultState()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
		const doneLessons = Array.isArray(raw.doneLessons) ? [...new Set(raw.doneLessons.map(String))] : []
		const stats = makeEmptyStats()
		if (raw.stats && typeof raw.stats === 'object') {
			for (const lv of LEVELS) {
				if (!raw.stats[lv]) continue
				stats[lv].done = Math.max(0, Number(raw.stats[lv].done) || 0)
				stats[lv].right = Math.max(0, Number(raw.stats[lv].right) || 0)
				for (const sk of SKILLS) {
					if (!raw.stats[lv].bySkill?.[sk]) continue
					stats[lv].bySkill[sk] = {
						done: Math.max(0, Number(raw.stats[lv].bySkill[sk].done) || 0),
						right: Math.max(0, Number(raw.stats[lv].bySkill[sk].right) || 0),
					}
				}
			}
		}
		return { doneLessons, stats }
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

export function isLessonDone(id) {
	return state.doneLessons.includes(String(id || ''))
}

export function toggleLessonDone(id) {
	const key = String(id || '')
	if (!key) return false
	const idx = state.doneLessons.indexOf(key)
	let nowDone
	if (idx >= 0) {
		state.doneLessons.splice(idx, 1)
		nowDone = false
	} else {
		state.doneLessons.push(key)
		nowDone = true
	}
	saveState()
	return nowDone
}

export function getDoneLessons() {
	return [...state.doneLessons]
}

export function recordToeicAttempt(level, skill, isRight) {
	const lv = LEVELS.includes(level) ? level : 't350'
	const sk = SKILLS.includes(skill) ? skill : 'listen'
	const bucket = state.stats[lv]
	bucket.done++
	if (isRight) bucket.right++
	bucket.bySkill[sk].done++
	if (isRight) bucket.bySkill[sk].right++
	saveState()
	return { ...bucket }
}

export function getLevelSummary() {
	return LEVELS.map((lv) => {
		const s = state.stats[lv] || { done: 0, right: 0 }
		const pct = s.done > 0 ? Math.round((s.right / s.done) * 100) : 0
		return {
			level: lv,
			done: s.done,
			right: s.right,
			accuracy: pct,
			bySkill: { ...s.bySkill },
		}
	})
}

export function getToeicProgressState() {
	return {
		doneLessons: [...state.doneLessons],
		summary: getLevelSummary(),
	}
}

export function resetToeicProgressForTests() {
	state = defaultState()
	saveState()
}

export default {
	isLessonDone,
	toggleLessonDone,
	getDoneLessons,
	recordToeicAttempt,
	getLevelSummary,
	getToeicProgressState,
	resetForTests: resetToeicProgressForTests,
}
