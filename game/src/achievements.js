// Hệ thống Thành Tựu & Danh Hiệu Tu Tiên (thuần JS có guard localStorage — test trực tiếp bằng node --test)

const ACH_KEY = 'kktv_achievements_v1'

export const ACHIEVEMENTS = [
	{
		id: 'first_step',
		icon: '🌱',
		title: 'Sơ Nhập Tiên Đồ',
		desc: 'Bắt đầu hành trình tại Làng Khởi Đầu.',
		rewardCoins: 15,
		check: () => true,
	},
	{
		id: 'word_seeker',
		icon: '📜',
		title: 'Tầm Tự Giả',
		desc: 'Gặp gỡ ít nhất 10 từ vựng Cổ Ngữ (Leitner).',
		rewardCoins: 25,
		check: (s) => (s.wordsLearned || 0) >= 10,
	},
	{
		id: 'vocab_sage',
		icon: '📚',
		title: 'Bác Học Cổ Ngữ',
		desc: 'Thành thạo ít nhất 20 từ vựng ở Hộp 4–5.',
		rewardCoins: 60,
		check: (s) => (s.wordsMastered || 0) >= 20,
	},
	{
		id: 'academy_disciple',
		icon: '🏯',
		title: 'Đệ Tử Học Viện',
		desc: 'Hoàn thành ít nhất 3 bài tại Học Viện Cổ Ngữ.',
		rewardCoins: 35,
		check: (s) => (s.academyDone || 0) >= 3,
	},
	{
		id: 'streak_flame',
		icon: '🔥',
		title: 'Kiên Tâm Bất Biến',
		desc: 'Duy trì chuỗi học liên tiếp từ 3 ngày trở lên.',
		rewardCoins: 50,
		check: (s) => (s.streak || 0) >= 3,
	},
	{
		id: 'combo_master',
		icon: '⚔️',
		title: 'Liên Kích Vô Song',
		desc: 'Đạt cấp độ 3 hoặc hoàn thành ít nhất 2 nhiệm vụ.',
		rewardCoins: 40,
		check: (s) => (s.level || 1) >= 3 || (s.questsClaimed || 0) >= 2,
	},
	{
		id: 'boss_slayer',
		icon: '👑',
		title: 'Trảm Yêu Sứ',
		desc: 'Hoàn thành ít nhất 5 nhiệm vụ cốt truyện/phụ.',
		rewardCoins: 65,
		check: (s) => (s.questsClaimed || 0) >= 5,
	},
	{
		id: 'realm_walker',
		icon: '🧭',
		title: 'Hành Giả Tứ Phương',
		desc: 'Mở khóa ít nhất 4 vùng/mốc dịch chuyển trên Bản Đồ.',
		rewardCoins: 45,
		check: (s) => (s.waypointsUnlocked || 0) >= 4,
	},
	{
		id: 'sky_ascended',
		icon: '✨',
		title: 'Phi Thăng Thần Giới',
		desc: 'Đặt chân lên Thần Giới (hoặc xem đoạn kết).',
		rewardCoins: 100,
		check: (s) => Boolean(s.visitedSky || s.endingSeen),
	},
	{
		id: 'grand_master',
		icon: '🐉',
		title: 'Cổ Ngữ Chí Tôn',
		desc: 'Mở khóa ít nhất 6 thành tựu khác.',
		rewardCoins: 150,
		check: (_s, unlockedOthers) => unlockedOthers >= 6,
	},
]

export function evaluateAchievements(snap = {}, alreadyUnlocked = []) {
	const prev = new Set(Array.isArray(alreadyUnlocked) ? alreadyUnlocked : [])
	const unlocked = new Set(prev)
	const newlyUnlocked = []

	for (const a of ACHIEVEMENTS) {
		if (a.id === 'grand_master') continue
		if (!unlocked.has(a.id) && a.check(snap, 0)) {
			unlocked.add(a.id)
			newlyUnlocked.push(a)
		}
	}
	const gm = ACHIEVEMENTS.find((x) => x.id === 'grand_master')
	const otherCount = [...unlocked].filter((id) => id !== 'grand_master').length
	if (gm && !unlocked.has(gm.id) && gm.check(snap, otherCount)) {
		unlocked.add(gm.id)
		newlyUnlocked.push(gm)
	}

	const items = ACHIEVEMENTS.map((a) => ({ ...a, unlocked: unlocked.has(a.id) }))
	return { newlyUnlocked, unlockedIds: [...unlocked], items }
}

function loadState() {
	try {
		if (typeof localStorage === 'undefined') return { unlocked: [], equippedTitleId: '' }
		const raw = JSON.parse(localStorage.getItem(ACH_KEY) || '{}')
		return {
			unlocked: Array.isArray(raw.unlocked) ? raw.unlocked : [],
			equippedTitleId: typeof raw.equippedTitleId === 'string' ? raw.equippedTitleId : '',
		}
	} catch {
		return { unlocked: [], equippedTitleId: '' }
	}
}

let state = loadState()

function saveState() {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(ACH_KEY, JSON.stringify(state))
	} catch { /* ignore */ }
}

export function showAchievementToast(ach) {
	if (typeof document === 'undefined' || !ach) return
	const existing = document.getElementById('kktv-ach-toast')
	if (existing) existing.remove()
	const el = document.createElement('div')
	el.id = 'kktv-ach-toast'
	el.className = 'ach-toast'
	el.innerHTML = `<div class="ach-toast-icon">${ach.icon || '🏆'}</div><div><div class="ach-toast-kicker">THÀNH TỰU MỚI · +${ach.rewardCoins || 0} 💎</div><div class="ach-toast-title">「${ach.title}」</div></div>`
	document.body.appendChild(el)
	setTimeout(() => {
		el.classList.add('out')
		setTimeout(() => el.remove(), 350)
	}, 3600)
}

export function collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests, currentZone = '' } = {}) {
	const lAll = leitner?.getAll?.() || {}
	const lVals = Object.values(lAll)
	const wordsLearned = lVals.length
	const wordsMastered = lVals.filter((x) => Number(x?.box || 1) >= 4).length
	const aSt = academy?.getStats?.() || {}
	const sp = storyProgress?.get?.() || {}
	const wpCount = Object.values(sp.unlockedWaypoints || {}).filter(Boolean).length
	const qAll = quests?.getAll?.() || []
	const questsClaimed = qAll.filter((q) => q.status === 'claimed').length
	const visitedSky = currentZone === 'thien_gioi' || Boolean(sp.unlockedWaypoints?.thien_gioi) || Boolean(sp.visitedSubzones?.thien_gioi)
	return {
		level: progress?.level?.() || 1,
		wordsLearned,
		wordsMastered,
		academyDone: aSt.totalDone || 0,
		streak: aSt.streak || 0,
		questsClaimed,
		waypointsUnlocked: wpCount,
		visitedSky,
		endingSeen: Boolean(sp.endingSeen),
	}
}

const achievements = {
	getState: () => ({ unlocked: [...state.unlocked], equippedTitleId: state.equippedTitleId }),
	getItems: () => ACHIEVEMENTS.map((a) => ({ ...a, unlocked: state.unlocked.includes(a.id) })),
	getEquippedTitle() {
		if (!state.equippedTitleId) return null
		if (!state.unlocked.includes(state.equippedTitleId)) return null
		return ACHIEVEMENTS.find((a) => a.id === state.equippedTitleId) || null
	},
	setEquippedTitle(id) {
		if (!id) {
			state.equippedTitleId = ''
			saveState()
			return null
		}
		if (!state.unlocked.includes(id)) return null
		state.equippedTitleId = id
		saveState()
		return ACHIEVEMENTS.find((a) => a.id === id) || null
	},
	syncAndReward(snapshot, progressMod = null, toast = true) {
		const res = evaluateAchievements(snapshot, state.unlocked)
		if (res.newlyUnlocked.length > 0) {
			state.unlocked = res.unlockedIds
			let coins = 0
			for (const a of res.newlyUnlocked) coins += Number(a.rewardCoins || 0)
			if (!state.equippedTitleId && res.newlyUnlocked[0]) {
				state.equippedTitleId = res.newlyUnlocked[0].id
			}
			saveState()
			if (coins > 0 && progressMod?.reward) progressMod.reward(0, coins)
			if (toast && res.newlyUnlocked[0]) showAchievementToast(res.newlyUnlocked[0])
		}
		return res
	},
}

export default achievements
