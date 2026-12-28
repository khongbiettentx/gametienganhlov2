// Quản lý cốt truyện chuyển sinh & hệ thống nhiệm vụ Sơn Môn (lưu localStorage)
import progress from './progress'

const KEY = 'kktv_quests_v1'

const QUEST_DEFS = [
	{
		id: 'main_1',
		zone: 'son_mon',
		type: 'Chính',
		title: 'Khởi Đầu Cổ Ngữ',
		desc: 'Ghé Bia Học Viện Cổ Ngữ hoàn thành 1 bài luyện tập.',
		event: 'daily_done',
		xp: 40,
		coins: 30,
	},
	{
		id: 'main_2',
		zone: 'son_mon',
		type: 'Chính',
		title: 'Thử Lửa Hộ Pháp',
		desc: 'Đến Cổng Vượt Ải hoặc Diễn Võ Trường đánh bại Boss Mẫu.',
		event: 'boss_trial_win',
		xp: 80,
		coins: 60,
		requires: 'main_1',
	},
	{
		id: 'side_1',
		zone: 'son_mon',
		type: 'Phụ',
		title: 'Luyện Kiếm Mỗi Ngày',
		desc: 'Ghé Đình Luyện Công đánh dấu 1 thẻ từ vựng.',
		event: 'practice_done',
		xp: 25,
		coins: 20,
	},
	{
		id: 'zone_truc_lam',
		zone: 'truc_lam',
		type: 'Chính',
		title: 'Dẹp Loạn Trúc Lâm',
		desc: 'Vượt suối gỗ, đánh bại Trúc Yêu Vương nơi cuối rừng.',
		event: 'boss_truc_lam_win',
		xp: 120,
		coins: 90,
	},
	{
		id: 'zone_tang_kinh_cac',
		zone: 'tang_kinh_cac',
		type: 'Chính',
		title: 'Giải Ấn Kinh Thư',
		desc: 'Đọc bí kíp và khuất phục Tàng Kinh Hộ Pháp.',
		event: 'boss_tang_kinh_cac_win',
		xp: 150,
		coins: 110,
	},
	{
		id: 'zone_tuyet_son',
		zone: 'tuyet_son',
		type: 'Chính',
		title: 'Vang Vọng Tuyết Sơn',
		desc: 'Luyện Thính Ngữ tại Đài Hàn Ngọc và hạ Băng Long.',
		event: 'boss_tuyet_son_win',
		xp: 180,
		coins: 130,
	},
	{
		id: 'zone_ma_vuc',
		zone: 'ma_vuc',
		type: 'Chính',
		title: 'Phá Trận Ma Vực',
		desc: 'Vượt biển dung nham, trấn áp Ma Long.',
		event: 'boss_ma_vuc_win',
		xp: 220,
		coins: 160,
	},
	{
		id: 'zone_thien_gioi',
		zone: 'thien_gioi',
		type: 'Chính',
		title: 'Phi Thăng Cổ Ngữ',
		desc: 'Khiêu chiến Cổ Ngữ Thần Long tại Thiên Đàn.',
		event: 'boss_thien_gioi_win',
		xp: 300,
		coins: 240,
	},
]
export { QUEST_DEFS }

function defaultState() {
	return {
		introSeen: false,
		status: {
			main_1: 'available',
			main_2: 'locked',
			side_1: 'available',
			zone_truc_lam: 'active',
			zone_tang_kinh_cac: 'active',
			zone_tuyet_son: 'active',
			zone_ma_vuc: 'active',
			zone_thien_gioi: 'active',
		},
	}
}

function load() {
	const base = defaultState()
	try {
		const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
		return {
			introSeen: Boolean(raw.introSeen),
			status: { ...base.status, ...(raw.status && typeof raw.status === 'object' ? raw.status : {}) },
		}
	} catch {
		return base
	}
}

let state = load()

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(state))
	} catch {
		/* bỏ qua nếu trình duyệt chặn localStorage */
	}
}

const quests = {
	isIntroSeen: () => state.introSeen,
	markIntroSeen() {
		if (state.introSeen) return
		state.introSeen = true
		save()
	},

	getStatus: (id) => state.status[id] || 'locked',

	getAll() {
		return QUEST_DEFS.map((q) => ({ ...q, status: this.getStatus(q.id) }))
	},

	getZoneActiveQuest(zoneKey) {
		const list = this.getAll().filter((q) => q.zone === zoneKey && q.status !== 'claimed' && q.status !== 'locked')
		return list.find((q) => q.status === 'ready') || list.find((q) => q.status === 'active') || list[0] || null
	},

	// Nhận tất cả nhiệm vụ đang ở trạng thái 'available'
	acceptAvailable() {
		const accepted = []
		for (const q of QUEST_DEFS) {
			if (state.status[q.id] === 'available') {
				state.status[q.id] = 'active'
				accepted.push(q)
			}
		}
		if (accepted.length) save()
		return accepted
	},

	// Ghi nhận tiến độ khi người chơi hoàn thành mục tiêu ở các chế độ
	recordEvent(eventName) {
		let changed = false
		for (const q of QUEST_DEFS) {
			if (q.event === eventName && state.status[q.id] === 'active') {
				state.status[q.id] = 'ready'
				changed = true
			}
		}
		if (changed) save()
		return changed
	},

	// Trả nhiệm vụ cho Sư phụ để nhận thưởng EXP + Linh thạch và mở khóa nhiệm vụ kế tiếp
	claimReady() {
		const claimed = []
		let totalXp = 0
		let totalCoins = 0
		for (const q of QUEST_DEFS) {
			if (state.status[q.id] === 'ready') {
				state.status[q.id] = 'claimed'
				totalXp += q.xp
				totalCoins += q.coins
				claimed.push(q)
			}
		}
		if (!claimed.length) return { claimed: [], totalXp: 0, totalCoins: 0, unlocked: [] }

		progress.reward(totalXp, totalCoins)
		const unlocked = []
		for (const q of QUEST_DEFS) {
			if (q.requires && state.status[q.id] === 'locked' && state.status[q.requires] === 'claimed') {
				state.status[q.id] = 'available'
				unlocked.push(q)
			}
		}
		save()
		return { claimed, totalXp, totalCoins, unlocked }
	},

	// Trạng thái biểu tượng trên đầu Sư phụ: 'ready' (?) | 'available' (!) | 'active' (★) | 'done' (ẩn)
	getNpcIconState() {
		const vals = Object.values(state.status)
		if (vals.includes('ready')) return 'ready'
		if (vals.includes('available')) return 'available'
		if (vals.includes('active')) return 'active'
		return 'done'
	},
}

export default quests
