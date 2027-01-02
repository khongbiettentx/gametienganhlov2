// Hệ thống 7 Cảnh Giới Tu Tiên gắn CEFR, Độ Kiếp 4 kỹ năng, Heatmap 30 ngày & Radar 4 kỹ năng (thuần JS — không import Phaser/progress)
import { ACADEMY_BANK } from './academyData.js'

const KEY = 'kktv_cultivation_v1'

export const CULTIVATION_REALMS = [
	{ idx: 0, id: 'luyen_khi', name: 'Luyện Khí', cefr: 'A1', tier: 'basic', minLevel: 1, minWords: 0, color: '#93c5fd', aura: 0x7dd3fc, auraAlpha: 0.14, bonus: { atk: 0, hp: 0, crit: 0 }, rewardCoins: 0, rewardSkillPts: 0 },
	{ idx: 1, id: 'truc_co', name: 'Trúc Cơ', cefr: 'A2', tier: 'basic', minLevel: 3, minWords: 12, color: '#4ade80', aura: 0x4ade80, auraAlpha: 0.22, bonus: { atk: 6, hp: 35, crit: 2 }, rewardCoins: 100, rewardSkillPts: 2 },
	{ idx: 2, id: 'kim_dan', name: 'Kim Đan', cefr: 'B1', tier: 'inter', minLevel: 6, minWords: 35, color: '#fbbf24', aura: 0xfbbf24, auraAlpha: 0.28, bonus: { atk: 14, hp: 80, crit: 4 }, rewardCoins: 160, rewardSkillPts: 2 },
	{ idx: 3, id: 'nguyen_anh', name: 'Nguyên Anh', cefr: 'B1+', tier: 'inter', minLevel: 10, minWords: 70, color: '#c084fc', aura: 0xc084fc, auraAlpha: 0.34, bonus: { atk: 24, hp: 140, crit: 6 }, rewardCoins: 220, rewardSkillPts: 2 },
	{ idx: 4, id: 'hoa_than', name: 'Hóa Thần', cefr: 'B2', tier: 'adv', minLevel: 14, minWords: 115, color: '#f97316', aura: 0xf97316, auraAlpha: 0.40, bonus: { atk: 36, hp: 220, crit: 8 }, rewardCoins: 280, rewardSkillPts: 3 },
	{ idx: 5, id: 'dai_thua', name: 'Đại Thừa', cefr: 'B2+', tier: 'adv', minLevel: 18, minWords: 165, color: '#f43f5e', aura: 0xf43f5e, auraAlpha: 0.46, bonus: { atk: 50, hp: 320, crit: 10 }, rewardCoins: 340, rewardSkillPts: 3 },
	{ idx: 6, id: 'phi_thang', name: 'Phi Thăng', cefr: 'C1', tier: 'adv', minLevel: 22, minWords: 220, color: '#fef08a', aura: 0xfef08a, auraAlpha: 0.54, bonus: { atk: 68, hp: 450, crit: 14 }, rewardCoins: 500, rewardSkillPts: 4 },
]

export function todayDateStr(nowMs = Date.now()) {
	const d = new Date(nowMs)
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function defaultState() {
	return {
		realmIdx: 0,
		tribulationsPassed: 0,
		heatmap: {}, // { 'YYYY-MM-DD': count }
	}
}

function load() {
	const base = defaultState()
	try {
		if (typeof localStorage === 'undefined') return base
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {}
		const idx = Math.max(0, Math.min(CULTIVATION_REALMS.length - 1, Number(raw.realmIdx) || 0))
		return {
			realmIdx: idx,
			tribulationsPassed: Math.max(0, Number(raw.tribulationsPassed) || 0),
			heatmap: raw.heatmap && typeof raw.heatmap === 'object' ? { ...raw.heatmap } : {},
		}
	} catch {
		return base
	}
}

let state = load()

function save() {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(state))
	} catch { /* ignore */ }
}

function emitRealmChanged() {
	if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
		window.dispatchEvent(new CustomEvent('kktv:realm-changed', { detail: cultivation.getCurrentRealm() }))
	}
}

export function buildTribulationExam(nextRealmIdx = state.realmIdx + 1) {
	const target = CULTIVATION_REALMS[Math.max(1, Math.min(CULTIVATION_REALMS.length - 1, nextRealmIdx))] || CULTIVATION_REALMS[1]
	const tier = target.tier || 'basic'
	const pick = (arr, salt = 0) => arr[(nextRealmIdx * 3 + salt) % arr.length]

	const lItem = pick(ACADEMY_BANK.listen[tier] || ACADEMY_BANK.listen.basic, 1)
	const sItem = pick(ACADEMY_BANK.speak[tier] || ACADEMY_BANK.speak.basic, 2)
	const rItem = pick(ACADEMY_BANK.read[tier] || ACADEMY_BANK.read.basic, 3)
	const wPool = ACADEMY_BANK.write[tier] || ACADEMY_BANK.write.basic
	const wItem = wPool.find((x) => x.mode === 'fill') || wPool[0]

	const makeWriteOptions = (ans) => {
		const distr = ['temple', 'shadow', 'spirit', 'mountain', 'bridge', 'lantern'].filter((d) => d !== String(ans || '').toLowerCase())
		const raw = [ans, distr[0], distr[1], distr[2]]
		const shift = (nextRealmIdx + String(ans || '').length) % raw.length
		const options = raw.map((_, i) => raw[(i + raw.length - shift) % raw.length])
		return { options, correct: shift }
	}
	const wOpts = makeWriteOptions(wItem.answer || 'wisdom')

	return [
		{
			skill: 'listen',
			icon: '🎧',
			title: 'Đạo Lôi 1 · Thính Ngữ (Nghe)',
			prompt: 'Lắng nghe câu Cổ Ngữ và chọn ý nghĩa chính xác:',
			audioText: lItem.phrase,
			options: [...lItem.options],
			correct: lItem.correct ?? 0,
			explain: lItem.explain || '',
		},
		{
			skill: 'speak',
			icon: '🗣️',
			title: 'Đạo Lôi 2 · Khẩu Ngữ (Nói)',
			prompt: sItem.situation || `Chọn câu phản hồi phù hợp: “${sItem.vi}”`,
			audioText: sItem.phrase,
			options: [...(sItem.choices || [sItem.phrase])],
			correct: sItem.correct ?? 0,
			explain: sItem.explain || '',
		},
		{
			skill: 'read',
			icon: '📖',
			title: 'Đạo Lôi 3 · Tàng Kinh (Đọc)',
			prompt: `${rItem.passage}\n\n❓ ${rItem.question}`,
			audioText: rItem.passage,
			options: [...rItem.options],
			correct: rItem.correct ?? 0,
			explain: rItem.explain || '',
		},
		{
			skill: 'write',
			icon: '✍️',
			title: 'Đạo Lôi 4 · Chấp Bút (Viết)',
			prompt: wItem.prompt || 'Chọn từ tiếng Anh phù hợp để hoàn thành câu Cổ Ngữ:',
			audioText: wItem.answer || '',
			options: wOpts.options,
			correct: wOpts.correct,
			explain: wItem.explain || '',
		},
	]
}

export function computeSkillRadar(academyStats = null) {
	const skills = [
		{ id: 'listen', label: 'Nghe' },
		{ id: 'speak', label: 'Nói' },
		{ id: 'read', label: 'Đọc' },
		{ id: 'write', label: 'Viết' },
	]
	return skills.map((sk) => {
		const s = academyStats?.skills?.[sk.id] || { done: 0, right: 0, total: 0 }
		const acc = s.total > 0 ? s.right / s.total : 0
		const vol = Math.min(1, (s.done || 0) / 10)
		const score = Math.round((acc * 0.65 + vol * 0.35) * 100)
		return { id: sk.id, label: sk.label, score: Math.max(0, Math.min(100, score)), done: s.done || 0, pct: Math.round(acc * 100) }
	})
}

const cultivation = {
	CULTIVATION_REALMS,
	getCurrentRealm() {
		return CULTIVATION_REALMS[state.realmIdx] || CULTIVATION_REALMS[0]
	},
	getNextRealm() {
		return CULTIVATION_REALMS[state.realmIdx + 1] || null
	},
	getRealmBonus() {
		const b = this.getCurrentRealm().bonus
		return { atk: b.atk || 0, hp: b.hp || 0, crit: b.crit || 0 }
	},
	getTribulationsPassed: () => state.tribulationsPassed,
	canAttemptBreakthrough({ level = 1, wordsLearned = 0 } = {}) {
		const currentRealm = this.getCurrentRealm()
		const nextRealm = this.getNextRealm()
		if (!nextRealm) {
			return { ready: false, isMax: true, currentRealm, nextRealm: null, levelOk: true, wordsOk: true, missingLevel: 0, missingWords: 0 }
		}
		const missingLevel = Math.max(0, nextRealm.minLevel - level)
		const missingWords = Math.max(0, nextRealm.minWords - wordsLearned)
		const levelOk = missingLevel === 0
		const wordsOk = missingWords === 0
		return {
			ready: levelOk && wordsOk,
			isMax: false,
			currentRealm,
			nextRealm,
			levelOk,
			wordsOk,
			missingLevel,
			missingWords,
		}
	},
	buildTribulationExam,
	completeBreakthrough(passedBolts = 0, totalBolts = 4, { onRewardCoins, onAddSkillPoints } = {}) {
		const next = this.getNextRealm()
		if (!next) return { ok: false, isMax: true, realm: this.getCurrentRealm() }
		const need = Math.ceil(totalBolts * 0.75)
		if (passedBolts < need) {
			return { ok: false, passedBolts, need, totalBolts, realm: this.getCurrentRealm() }
		}
		state.realmIdx = next.idx
		state.tribulationsPassed++
		save()
		onRewardCoins?.(next.rewardCoins || 0)
		onAddSkillPoints?.(next.rewardSkillPts || 0)
		emitRealmChanged()
		return { ok: true, passedBolts, need, totalBolts, realm: next, rewardCoins: next.rewardCoins, rewardSkillPts: next.rewardSkillPts }
	},
	recordDailyStudyActivity(delta = 1, dateKey = todayDateStr()) {
		if (!dateKey) return 0
		const next = Math.max(0, (Number(state.heatmap[dateKey]) || 0) + delta)
		state.heatmap[dateKey] = next
		// Giữ tối đa 90 ngày gần nhất tránh phình localStorage
		const keys = Object.keys(state.heatmap).sort()
		if (keys.length > 90) {
			for (let i = 0; i < keys.length - 90; i++) delete state.heatmap[keys[i]]
		}
		save()
		return next
	},
	getStudyHeatmap30Days(nowMs = Date.now()) {
		const out = []
		for (let i = 29; i >= 0; i--) {
			const dt = new Date(nowMs - i * 86400000)
			const date = todayDateStr(dt.getTime())
			const count = Number(state.heatmap[date] || 0)
			const level = count <= 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4
			out.push({ date, count, level })
		}
		return out
	},
	computeSkillRadar,
	resetForTests() {
		state = defaultState()
	},
}

export default cultivation
