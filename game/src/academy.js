// Ngân hàng câu hỏi 4 kỹ năng (Listening, Speaking, Reading, Writing) & thống kê tiến độ Học Viện Cổ Ngữ
import progress from './progress'
import quests from './quests'
export { ACADEMY_LEVELS, ACADEMY_BANK, CEFR_ZONES, scoreSpeechMatch, computeCefrDashboard } from './academyData'

const KEY = 'kktv_academy_v1'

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
		return {
			streak: Number(raw.streak) || 0,
			lastStudyDate: String(raw.lastStudyDate || ''),
			dailyDay: String(raw.dailyDay || ''),
			dailyDone: Array.isArray(raw.dailyDone) ? raw.dailyDone : [],
			skills,
		}
	} catch {
		return base
	}
}

let data = load()

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(data))
	} catch {
		/* bỏ qua nếu localStorage bị chặn */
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
		if (isCorrect) s.right++
		save()
	},

	completeSkill(skillId) {
		const today = todayStr()
		const s = data.skills[skillId]
		if (s) s.done++

		// Cập nhật chuỗi ngày học liên tiếp (streak)
		if (data.lastStudyDate !== today) {
			data.streak = data.lastStudyDate === prevDayStr(today) ? data.streak + 1 : 1
			data.lastStudyDate = today
		}

		const doneList = this.getDailyDone()
		const firstToday = !doneList.includes(skillId)
		let xp = 10
		let coins = 5
		if (firstToday) {
			doneList.push(skillId)
			xp = 25
			coins = 20
		}
		progress.reward(xp, coins)
		quests.recordEvent('daily_done')
		save()
		return { firstToday, xp, coins, streak: data.streak }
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
			accuracy,
			totalDone,
			totalRight,
			totalAttempts,
			skills: data.skills,
			dailyDone: this.getDailyDone(),
		}
	},
}

export default academy
