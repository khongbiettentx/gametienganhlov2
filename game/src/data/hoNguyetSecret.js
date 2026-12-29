// Dữ liệu & state máy trạng thái thuần JS cho Đợt 3: "Hồ Nguyệt – Bí mật dưới mặt nước" (vùng 3: Tàng Kinh Các · Hồ Nguyệt)
// Không import Phaser để kiểm thử trực tiếp bằng node --test.

const STORAGE_KEY = 'kktv_ho_nguyet_v1'

export const MOON_RUNE_ANSWER = ['MOON', 'TIDE', 'MIRROR']

export const HO_NGUYET_SEVEN_ZONES = [
	{
		id: 'hn_7_pier',
		name: 'Bến Nguyệt',
		recLevel: 'Cấp 15–17',
		safe: true,
		x: 4704,
		y: 6220,
		activity: 'Bến thuyền, NPC & cửa hàng',
		desc: 'Bến gỗ neo thuyền dưới ánh trăng — khu an toàn gặp Ngư Ông & Thương Nhân Bến Nguyệt.',
	},
	{
		id: 'hn_7_lotus',
		name: 'Đầm Sen',
		recLevel: 'Cấp 16–18',
		safe: true,
		x: 5940,
		y: 7280,
		activity: 'Bơi nước nông & thu thập',
		desc: 'Hồ sen phát sáng xanh ngọc giàu Thủy tinh và Ngọc nguyệt.',
	},
	{
		id: 'hn_7_island',
		name: 'Đảo Trăng',
		recLevel: 'Cấp 17–19',
		safe: true,
		x: 4120,
		y: 7040,
		activity: 'Bí mật, rương & Thủy Linh Cô',
		desc: 'Đảo yên tĩnh giữa hồ chỉ sang được bằng thuyền gỗ từ Bến Nguyệt.',
	},
	{
		id: 'hn_7_waterfall',
		name: 'Thác Ngân Hà',
		recLevel: 'Cấp 18–20',
		safe: true,
		x: 6920,
		y: 7840,
		activity: 'Dòng nước đẩy tới cửa hang ngầm',
		desc: 'Thác nước lớn đổ xuống hồ tạo dòng chảy nhẹ dẫn thẳng vào Thủy Động.',
	},
	{
		id: 'hn_7_cave',
		name: 'Thủy Động',
		recLevel: 'Cấp 19–21',
		safe: false,
		x: 7180,
		y: 7860,
		activity: 'Hang ngập nước & phục kích Thủy Quỷ',
		desc: 'Hang ngầm ẩm lạnh ẩn giấu viên Nguyệt Thạch cuối cùng và bầy thủy yêu.',
	},
	{
		id: 'hn_7_palace',
		name: 'Thủy Cung Cổ',
		recLevel: 'Cấp 20–23',
		safe: true,
		x: 6020,
		y: 6860,
		activity: 'Bậc đá nổi & giải mật mã Cổ Ngữ',
		desc: 'Cung điện chìm dưới hồ — chỉ lộ lối khi 3 trụ đá ánh trăng bừng sáng ban đêm.',
	},
	{
		id: 'hn_7_heart',
		name: 'Tâm Hồ',
		recLevel: 'Cấp 22–25',
		safe: false,
		x: 7920,
		y: 7040,
		activity: 'Đấu Boss Nguyệt Giao',
		desc: 'Trung tâm linh khí Hồ Nguyệt — nơi Boss Nguyệt Giao trấn giữ Bản Đồ Tuyết Sơn.',
	},
]

export const PALACE_QUEST_STEPS = [
	{ step: 1, title: 'Tìm hiểu truyền thuyết cung điện dưới hồ', short: 'Trò chuyện Ngư Ông hoặc Học Giả Cổ Văn tại Bến Nguyệt.' },
	{ step: 2, title: 'Tìm 3 viên Nguyệt Thạch', short: 'Thu thập 3 viên Nguyệt Thạch tại Đầm Sen, Đảo Trăng và Thủy Động.' },
	{ step: 3, title: 'Kích hoạt 3 trụ đá quanh hồ ban đêm', short: 'Nhấn [L] chuyển sang buổi Tối để hiện ký hiệu và kích hoạt 3 trụ đá.' },
	{ step: 4, title: 'Tìm lối xuống Thủy Cung Cổ', short: 'Bậc đá nổi đã mở (hoặc nhận Bình Hô Hấp Thủy Linh) — tiến tới Thủy Cung Cổ.' },
	{ step: 5, title: 'Giải mật mã Cổ Ngữ', short: 'Ghép đúng thứ tự MOON → TIDE → MIRROR tại cổng Thủy Cung Cổ.' },
	{ step: 6, title: 'Đánh bại Boss Nguyệt Giao', short: 'Tiến ra Tâm Hồ (7920, 7040) đánh bại Nguyệt Giao để mở đường sang Tuyết Sơn!' },
]

// Tất cả tọa độ đều ngoài 2 sông dọc [5392..5552], [7456..7648] và cách patrolSpots tang_kinh_cac >= 420px
export const HO_NGUYET_LAYOUT = {
	pier: { x: 4704, y: 6220 },
	pierBoat: { x: 4704, y: 6320, destX: 4180, destY: 7060 },
	islandBoat: { x: 4120, y: 7120, destX: 4704, destY: 6260 },
	palaceGate: { x: 6020, y: 6860 },
	steppingStones: { x: 6020, y: 6960 },
	waterCave: { x: 7180, y: 7860 },
	heartAltar: { x: 7920, y: 7040 },
	ambushWraith: { x: 7120, y: 7740 },
	waterCurrent: { x: 6780, y: 7800, w: 380, h: 110, pushX: 92, pushY: 16 },
	shallowZones: [
		{ id: 'hn_sw_lotus', x: 5940, y: 7280, rx: 146, ry: 88, label: 'Đầm Sen (Bơi nông)' },
		{ id: 'hn_sw_island', x: 4120, y: 7040, rx: 118, ry: 74, label: 'Ven Đảo Trăng (Bơi nông)' },
	],
	deepZone: { x: 6020, y: 6960, rx: 108, ry: 56 },
	moonStones: [
		{ id: 'ms_lotus', x: 5860, y: 7260, label: 'Nguyệt Thạch · Đầm Sen' },
		{ id: 'ms_island', x: 4040, y: 6980, label: 'Nguyệt Thạch · Đảo Trăng' },
		{ id: 'ms_cave', x: 7280, y: 7840, label: 'Nguyệt Thạch · Thủy Động' },
	],
	moonPillars: [
		{ id: 'moon', word: 'MOON', vi: 'Nguyệt (Trăng)', x: 4580, y: 6240, hint: 'Ánh trăng đầu tiên soi mặt nước.' },
		{ id: 'tide', word: 'TIDE', vi: 'Triều (Sóng)', x: 5960, y: 7140, hint: 'Thủy triều dâng lên theo vầng trăng.' },
		{ id: 'mirror', word: 'MIRROR', vi: 'Kính (Gương)', x: 6820, y: 7720, hint: 'Mặt hồ phẳng lặng phản chiếu cổng cung.' },
	],
	glowLotuses: [
		{ id: 'hl_1', x: 5840, y: 7340 },
		{ id: 'hl_2', x: 6060, y: 7320 },
		{ id: 'hl_3', x: 5940, y: 7190 },
		{ id: 'hl_4', x: 4180, y: 6960 },
	],
	ores: [
		{ id: 'hn_ore_c1', kind: 'crystal', x: 5800, y: 7220, item: ['thuy_tinh', 'Thủy Tinh', 1] },
		{ id: 'hn_ore_c2', kind: 'crystal', x: 7020, y: 7780, item: ['thuy_tinh', 'Thủy Tinh', 1] },
		{ id: 'hn_ore_j1', kind: 'moonjade', x: 6100, y: 7240, item: ['ngoc_nguyet', 'Ngọc Nguyệt', 1] },
		{ id: 'hn_ore_j2', kind: 'moonjade', x: 4060, y: 7160, item: ['ngoc_nguyet', 'Ngọc Nguyệt', 1] },
	],
	npcs: [
		{ id: 'hn_npc_ngu_ong', name: 'Ngư Ông', role: 'Dạy câu cá & kể truyền thuyết', x: 4620, y: 6200, key: 'hn_npc_ngu_ong', chat: 'Câu cá dưới moonlit lake!' },
		{ id: 'hn_npc_thuong_nhan', name: 'Thương Nhân Bến Nguyệt', role: 'Bán & đổi nguyên liệu', x: 4820, y: 6200, key: 'hn_npc_thuong_nhan', chat: 'Mua crystal & ngọc nguyệt!' },
		{ id: 'hn_npc_hoc_gia', name: 'Học Giả Cổ Văn', role: 'Giải thích ký hiệu ánh trăng', x: 4920, y: 6260, key: 'hn_npc_hoc_gia', chat: 'Chờ ban night xem trụ đá!' },
		{ id: 'hn_npc_thuy_linh_co', name: 'Thủy Linh Cô', role: 'Bảo vệ Đảo Trăng', x: 4220, y: 7000, key: 'hn_npc_thuy_linh_co', chat: 'Giữ gìn Đảo Trăng!' },
	],
}

function defaultState() {
	return {
		step: 0, // 0 = chưa nghe, 1..6 = đang làm, 7 = đã hoàn tất
		legendLearned: false,
		stones: { ms_lotus: false, ms_island: false, ms_cave: false },
		pillars: { moon: false, tide: false, mirror: false },
		divingUnlocked: false,
		palaceEntered: false,
		cipherSolved: false,
		nguyetGiaoDefeated: false,
		rewardsClaimed: false,
	}
}

function loadState() {
	const base = defaultState()
	try {
		const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
		if (!raw || typeof raw !== 'object') return base
		return {
			...base,
			...raw,
			stones: { ...base.stones, ...(raw.stones && typeof raw.stones === 'object' ? raw.stones : {}) },
			pillars: { ...base.pillars, ...(raw.pillars && typeof raw.pillars === 'object' ? raw.pillars : {}) },
		}
	} catch {
		return base
	}
}

let state = loadState()
function saveState() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
	} catch { /* ignore in Node tests */ }
}

const hoNguyetSecret = {
	getState: () => ({ ...state, stones: { ...state.stones }, pillars: { ...state.pillars } }),
	getStep: () => state.step,
	resetForTest() {
		state = defaultState()
		saveState()
	},
	countStones: () => Object.values(state.stones).filter(Boolean).length,
	allStonesFound: () => Boolean(state.stones.ms_lotus && state.stones.ms_island && state.stones.ms_cave),
	countPillars: () => Object.values(state.pillars).filter(Boolean).length,
	allPillarsActive: () => Boolean(state.pillars.moon && state.pillars.tide && state.pillars.mirror),
	learnLegend() {
		const newly = !state.legendLearned
		state.legendLearned = true
		if (state.step < 2) state.step = 2
		saveState()
		return newly
	},
	collectMoonStone(id) {
		if (!['ms_lotus', 'ms_island', 'ms_cave'].includes(id)) return { ok: false, count: this.countStones() }
		const newly = !state.stones[id]
		state.stones[id] = true
		const count = this.countStones()
		if (state.step < 2) state.step = 2
		if (count === 3 && state.step < 3) state.step = 3
		saveState()
		return { ok: true, newly, count, allDone: count === 3 }
	},
	activateMoonPillar(pillarId, isNight = false) {
		if (!['moon', 'tide', 'mirror'].includes(pillarId)) return { ok: false, reason: 'invalid' }
		if (!isNight && !state.pillars[pillarId]) return { ok: false, reason: 'need_night' }
		const newly = !state.pillars[pillarId]
		state.pillars[pillarId] = true
		const count = this.countPillars()
		if (state.step < 3) state.step = 3
		if (count === 3 && state.step < 4) state.step = 4
		saveState()
		return { ok: true, newly, count, allDone: count === 3 }
	},
	unlockDiving() {
		const newly = !state.divingUnlocked
		state.divingUnlocked = true
		saveState()
		return newly
	},
	canEnterDeepOrPalace() {
		return Boolean(state.divingUnlocked || this.allPillarsActive())
	},
	enterAncientPalace() {
		if (!this.canEnterDeepOrPalace()) return false
		state.palaceEntered = true
		if (state.step < 5) state.step = 5
		saveState()
		return true
	},
	solvePalaceCipher(seq = []) {
		if (!this.allPillarsActive()) return { ok: false, reason: 'need_pillars' }
		const ok =
			Array.isArray(seq) &&
			seq.length === MOON_RUNE_ANSWER.length &&
			MOON_RUNE_ANSWER.every((w, i) => String(seq[i]).toUpperCase() === w)
		if (!ok) return { ok: false, reason: 'wrong_order' }
		state.palaceEntered = true
		state.cipherSolved = true
		if (state.step < 6) state.step = 6
		saveState()
		return { ok: true }
	},
	markNguyetGiaoDefeated() {
		state.nguyetGiaoDefeated = true
		state.palaceEntered = true
		state.cipherSolved = true
		if (state.step < 6) state.step = 6
		saveState()
		return true
	},
	claimCompletionRewards() {
		if (!state.nguyetGiaoDefeated) return { ok: false, reason: 'need_boss' }
		if (state.rewardsClaimed) return { ok: false, reason: 'already_claimed' }
		state.rewardsClaimed = true
		state.step = 7
		saveState()
		return { ok: true }
	},
	isStoneCollected: (id) => Boolean(state.stones?.[id]),
	isPillarActive: (id) => Boolean(state.pillars?.[id]),
	isDivingUnlocked: () => Boolean(state.divingUnlocked),
	isCipherSolved: () => Boolean(state.cipherSolved),
	isBossDefeated: () => Boolean(state.nguyetGiaoDefeated),
	isCompleted: () => Boolean(state.rewardsClaimed),
	getCurrentStepInfo() {
		if (state.step === 0) return { step: 1, total: 6, done: false, title: PALACE_QUEST_STEPS[0].title, short: PALACE_QUEST_STEPS[0].short }
		if (state.step >= 7 || state.rewardsClaimed) {
			return { step: 6, total: 6, done: true, title: 'Hoàn tất Cung Điện Dưới Trăng', short: 'Đã hạ Nguyệt Giao & nhận Bản Đồ Tuyết Sơn!' }
		}
		const idx = Math.max(0, Math.min(PALACE_QUEST_STEPS.length - 1, state.step - 1))
		const info = PALACE_QUEST_STEPS[idx]
		return { step: info.step, total: 6, done: false, title: info.title, short: info.short }
	},
}

export default hoNguyetSecret
