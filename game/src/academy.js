// Ngân hàng câu hỏi 4 kỹ năng (Listening, Speaking, Reading, Writing), thống kê tiến độ & Buff Tu Luyện Học Viện
import progress from './progress.js'
import quests from './quests.js'
import cultivation from './cultivation.js'
export { ACADEMY_LEVELS, ACADEMY_BANK, CEFR_ZONES, scoreSpeechMatch, computeCefrDashboard } from './academyData.js'

const KEY = 'kktv_academy_v1'
const BUFF_DURATION_MS = 10 * 60 * 1000 // 10 phút
export const STREAK_FREEZE_COST = 40
export const MAX_STREAK_FREEZES = 3

export const ACADEMY_BUFF_META = {
	listen: { id: 'listen', name: 'Thính Giác Minh Mẫn', icon: '🎧', desc: '+15% KN nhận được (10 phút)', xpMult: 1.15 },
	speak: { id: 'speak', name: 'Khẩu Quyết Uy Nghi', icon: '🗣️', desc: '+15% Sát thương Kỹ năng (10 phút)', skillDmgMult: 1.15 },
	read: { id: 'read', name: 'Minh Tâm Kiến Tính', icon: '📖', desc: '+10% Chí mạng & +2s Trả lời (10 phút)', critBonus: 0.10, quizTimeBonus: 2 },
	write: { id: 'write', name: 'Bút Pháp Phá Trận', icon: '✍️', desc: '+20% ST Phá Khiên Boss (10 phút)', shieldBreakMult: 1.20 },
}

const todayStr = () => {
	const d = new Date()
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const prevDayStr = (day) => {
	const [y, m, d] = day.split('-').map(Number)
	const dt = new Date(y, m - 1, d)
	dt.setDate(dt.getDate() - 1)
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`
}

function defaultData() {
	return {
		streak: 0,
		lastStudyDate: '',
		dailyDay: '',
		dailyDone: [],
		streakFreezes: 0,
		grammarMastered: {},
		buffs: { listen: 0, speak: 0, read: 0, write: 0 },
		skills: {
			listen: { done: 0, right: 0, total: 0 },
			speak: { done: 0, right: 0, total: 0 },
			read: { done: 0, right: 0, total: 0 },
			write: { done: 0, right: 0, total: 0 },
		},
	}
}

function load() {
	const base = defaultData()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
		const skills = { ...base.skills }
		for (const k of Object.keys(skills)) {
			if (raw.skills && raw.skills[k]) {
				skills[k] = {
					done: Number(raw.skills[k].done) || 0,
					right: Number(raw.skills[k].right) || 0,
					total: Number(raw.skills[k].total) || 0,
				}
			}
		}
		const buffs = { ...base.buffs }
		if (raw.buffs && typeof raw.buffs === 'object') {
			for (const k of Object.keys(buffs)) buffs[k] = Number(raw.buffs[k]) || 0
		}
		return {
			streak: Number(raw.streak) || 0,
			lastStudyDate: String(raw.lastStudyDate || ''),
			dailyDay: String(raw.dailyDay || ''),
			dailyDone: Array.isArray(raw.dailyDone) ? raw.dailyDone : [],
			streakFreezes: Math.max(0, Math.min(MAX_STREAK_FREEZES, Number(raw.streakFreezes) || 0)),
			grammarMastered: raw.grammarMastered && typeof raw.grammarMastered === 'object' ? { ...raw.grammarMastered } : {},
			buffs,
			skills,
		}
	} catch {
		return base
	}
}

let data = load()

function save() {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(data))
	} catch {
		/* bỏ qua nếu localStorage bị chặn */
	}
}

function emitBuffChanged() {
	if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
		window.dispatchEvent(new CustomEvent('kktv:academy-buff-changed', { detail: academy.getActiveBuffs() }))
	}
}

const academy = {
	getDailyDone() {
		const today = todayStr()
		if (data.dailyDay !== today) {
			data.dailyDay = today
			data.dailyDone = []
			save()
		}
		return data.dailyDone
	},

	recordAttempt(skillId, isCorrect) {
		const s = data.skills[skillId]
		if (!s) return
		s.total++
		if (isCorrect) {
			s.right++
			cultivation.recordDailyStudyActivity(1)
		}
		save()
	},

	grantSkillBuff(skillId, durationMs = BUFF_DURATION_MS, nowMs = Date.now()) {
		if (!ACADEMY_BUFF_META[skillId]) return 0
		if (!data.buffs) data.buffs = { listen: 0, speak: 0, read: 0, write: 0 }
		const expiresAt = nowMs + durationMs
		data.buffs[skillId] = expiresAt
		save()
		emitBuffChanged()
		return expiresAt
	},

	getActiveBuffs(nowMs = Date.now()) {
		const list = []
		let xpMult = 1
		let skillDmgMult = 1
		let critBonus = 0
		let quizTimeBonus = 0
		let shieldBreakMult = 1
		for (const [id, meta] of Object.entries(ACADEMY_BUFF_META)) {
			const exp = Number(data.buffs?.[id] || 0)
			if (exp > nowMs) {
				list.push({ ...meta, expiresAt: exp, remainSec: Math.ceil((exp - nowMs) / 1000) })
				if (meta.xpMult) xpMult *= meta.xpMult
				if (meta.skillDmgMult) skillDmgMult *= meta.skillDmgMult
				if (meta.critBonus) critBonus += meta.critBonus
				if (meta.quizTimeBonus) quizTimeBonus += meta.quizTimeBonus
				if (meta.shieldBreakMult) shieldBreakMult *= meta.shieldBreakMult
			}
		}
		return { list, xpMult, skillDmgMult, critBonus, quizTimeBonus, shieldBreakMult }
	},

	getStreakFreezes() {
		return Number(data.streakFreezes || 0)
	},

	buyStreakFreeze() {
		if ((data.streakFreezes || 0) >= MAX_STREAK_FREEZES) {
			return { ok: false, freezes: data.streakFreezes, msg: `Đã giữ tối đa ${MAX_STREAK_FREEZES} bùa bảo vệ chuỗi.` }
		}
		if (!progress.spendCoins(STREAK_FREEZE_COST)) {
			return { ok: false, freezes: data.streakFreezes || 0, msg: `Cần ${STREAK_FREEZE_COST} 💎 để mua Bùa Giữ Chuỗi.` }
		}
		data.streakFreezes = (data.streakFreezes || 0) + 1
		save()
		return { ok: true, freezes: data.streakFreezes, msg: `🧊 Đã mua Bùa Giữ Chuỗi (${data.streakFreezes}/${MAX_STREAK_FREEZES})!` }
	},

	markGrammarMastered(topicId) {
		if (!topicId) return false
		if (!data.grammarMastered) data.grammarMastered = {}
		const isNew = !data.grammarMastered[topicId]
		data.grammarMastered[topicId] = true
		save()
		return isNew
	},

	getGrammarMastered() {
		return { ...(data.grammarMastered || {}) }
	},

	completeSkill(skillId, opts = {}) {
		const today = opts?.todayOverride || todayStr()
		const s = data.skills[skillId]
		if (s) s.done++

		let freezeUsed = false
		if (data.lastStudyDate !== today) {
			const yday = prevDayStr(today)
			const twoDaysAgo = prevDayStr(yday)
			if (data.lastStudyDate === yday) {
				data.streak = (data.streak || 0) + 1
			} else if (data.lastStudyDate === twoDaysAgo && (data.streakFreezes || 0) > 0) {
				data.streakFreezes -= 1
				data.streak = Math.max(1, data.streak || 0) + 1
				freezeUsed = true
			} else {
				data.streak = 1
			}
			data.lastStudyDate = today
		}

		const doneList = this.getDailyDone()
		const firstToday = !doneList.includes(skillId)
		const combo = Math.max(1, Number(opts?.combo || 1))
		const comboMult = Math.min(2.0, 1 + (combo - 1) * 0.25)
		let baseXp = 12
		let baseCoins = 6
		if (firstToday) {
			doneList.push(skillId)
			baseXp = 25
			baseCoins = 20
		}
		const xp = Math.round(baseXp * comboMult)
		const coins = Math.round(baseCoins * comboMult)
		const buffExpiresAt = this.grantSkillBuff(skillId)
		progress.reward(xp, coins)
		quests.recordEvent('daily_done')
		cultivation.recordDailyStudyActivity(1)
		save()
		return { firstToday, xp, coins, comboMult, streak: data.streak, freezeUsed, buff: ACADEMY_BUFF_META[skillId] || null, buffExpiresAt }
	},

	getStats() {
		let totalRight = 0
		let totalAttempts = 0
		let totalDone = 0
		for (const s of Object.values(data.skills)) {
			totalRight += s.right
			totalAttempts += s.total
			totalDone += s.done
		}
		const accuracy = totalAttempts > 0 ? Math.round((totalRight / totalAttempts) * 100) : 0
		return {
			streak: data.streak,
			streakFreezes: Number(data.streakFreezes || 0),
			grammarMasteredCount: Object.keys(data.grammarMastered || {}).length,
			accuracy,
			totalDone,
			totalRight,
			totalAttempts,
			skills: data.skills,
			dailyDone: this.getDailyDone(),
			buffs: this.getActiveBuffs(),
		}
	},

	_setStateForTests(patch = {}) {
		data = { ...defaultData(), ...patch }
	},
}

export default academy
