// Dữ liệu & state máy trạng thái thuần JS cho nâng cấp Trúc Lâm — "Bí Mật Sau Rừng Trúc"
// Không import Phaser để kiểm thử trực tiếp bằng node --test.

const STORAGE_KEY = 'kktv_truclam_secret_v1'

export const RUNE_SEQUENCE_ANSWER = ['WIND', 'WOOD', 'SPIRIT']

export const TRUC_LAM_SEVEN_ZONES = [
	{
		id: 'tl_7_outer',
		name: 'Rừng Trúc Ngoại Vi',
		recLevel: 'Cấp 5–7',
		safe: true,
		x: 4512,
		y: 5792,
		activity: 'Làm quen khám phá & săn quái',
		desc: 'Đường rừng rộng, trúc xanh rì rào nối từ cổng Sơn Môn vào Làng Trúc.',
	},
	{
		id: 'tl_7_stream',
		name: 'Suối Thanh Tuyền',
		recLevel: 'Cấp 6–9',
		safe: true,
		x: 6496,
		y: 5824,
		activity: 'Câu cá, thu thập & sửa cầu hỏng',
		desc: 'Suối trong xanh, cầu gỗ bắc qua dòng nước và thác nhỏ có bia cổ phía sau.',
	},
	{
		id: 'tl_7_stones',
		name: 'Bãi Đá Linh',
		recLevel: 'Cấp 8–10',
		safe: true,
		x: 7920,
		y: 7320,
		activity: 'Khai thác quặng & kích hoạt cột đá',
		desc: 'Bãi đá cổ giàu linh khí và khoáng vật nằm bên bờ Đông Nam.',
	},
	{
		id: 'tl_7_shrine',
		name: 'Miếu Cổ',
		recLevel: 'Cấp 9–12',
		safe: false,
		x: 8384,
		y: 5792,
		activity: 'Giải câu đố & gặp Người Gác Miếu',
		desc: 'Miếu cổ bỏ hoang phủ rêu lưu giữ truyền thuyết về 3 cột đá Cổ Ngữ.',
	},
	{
		id: 'tl_7_deep',
		name: 'Rừng Trúc Sâu',
		recLevel: 'Cấp 10–12',
		safe: false,
		x: 6400,
		y: 4544,
		activity: 'Tìm đường tắt & bí mật',
		desc: 'Sương mù dày đặc, trúc rậm che kín lối tắt và dấu vết đệ tử mất tích.',
	},
	{
		id: 'tl_7_beast_cave',
		name: 'Hang Yêu Thú',
		recLevel: 'Cấp 11–14',
		safe: false,
		x: 6940,
		y: 7340,
		activity: 'Chiến đấu & mở rương cổ',
		desc: 'Hang động tối um nơi yêu thú tụ tập bất thường — cần điều tra ngay.',
	},
	{
		id: 'tl_7_nameless',
		name: 'Động Phủ Vô Danh',
		recLevel: 'Cấp 13–15',
		safe: true,
		x: 5220,
		y: 4780,
		activity: 'Thử thách Cổ Ngữ & Boss Xà Vương',
		desc: 'Động phủ bí mật chỉ mở khi kích hoạt đủ 3 cột đá và ghép đúng 3 mảnh chữ cổ.',
	},
]

export const SECRET_QUEST_STEPS = [
	{ step: 1, title: 'Nhận nhiệm vụ từ trưởng lão Sơn Môn', short: 'Gặp Sư phụ Huyền Chân tại Sơn Môn để nhận lệnh điều tra Trúc Lâm.' },
	{ step: 2, title: 'Điều tra yêu thú xuất hiện bất thường', short: 'Khám phá Hang Yêu Thú (6940, 7340) hoặc đánh bại 1 nhóm quái Trúc Lâm.' },
	{ step: 3, title: 'Tìm dấu vết đệ tử mất tích', short: 'Gặp Đệ tử Lạc Sơn hoặc lần theo dấu vết áo choàng tại Rừng Trúc Sâu (6260, 4440).' },
	{ step: 4, title: 'Thu thập 3 mảnh chữ cổ', short: 'Kích hoạt đủ 3 cột đá cổ (WIND · WOOD · SPIRIT) rải khắp Trúc Lâm.' },
	{ step: 5, title: 'Mở cửa Động Phủ Vô Danh', short: 'Đọc bia sau thác nước rồi ghép đúng thứ tự WIND → WOOD → SPIRIT tại cửa động (5220, 4780).' },
	{ step: 6, title: 'Đánh bại Boss Thanh Trúc Xà Vương', short: 'Tiến vào Động Phủ Vô Danh đánh bại Boss Thanh Trúc Xà Vương.' },
	{ step: 7, title: 'Phát hiện dấu vết đầu tiên của Ma Ngữ', short: 'Kiểm tra mảnh đá tím trước cửa động để nhận Ma Ngữ & phần thưởng!' },
]

// Tọa độ toàn bộ đạo cụ, NPC, cột đá & lối bí mật (cách patrolSpots >= 420px & ngoài 2 sông [5392..5552], [7456..7648])
export const TRUC_LAM_SECRET_LAYOUT = {
	namelessCave: { x: 5220, y: 4780 },
	beastCave: { x: 6940, y: 7340 },
	brokenBridge: { x: 5860, y: 6540, costItem: 'go_linh', costQty: 2 },
	secretBush: { x: 6080, y: 5060 },
	waterfallStele: { x: 7060, y: 5040 },
	discipleClue: { x: 6260, y: 4440 },
	pillars: [
		{ id: 'wind', word: 'WIND', vi: 'Phong (Gió)', x: 4220, y: 5980, hint: 'Gió thổi lay cành trúc đầu tiên.' },
		{ id: 'wood', word: 'WOOD', vi: 'Mộc (Gỗ)', x: 6420, y: 6180, hint: 'Thân trúc hút sinh khí từ suối.' },
		{ id: 'spirit', word: 'SPIRIT', vi: 'Linh (Hồn)', x: 7920, y: 6520, hint: 'Linh khí hội tụ sau cùng để mở ấn.' },
	],
	spiritTrees: [
		{ id: 'st_1', x: 4080, y: 5560 },
		{ id: 'st_2', x: 6180, y: 5460 },
		{ id: 'st_3', x: 6820, y: 5560 },
		{ id: 'st_4', x: 7940, y: 7520 },
	],
	glowBamboos: [
		{ id: 'gb_1', x: 4160, y: 6180 },
		{ id: 'gb_2', x: 5160, y: 5460 },
		{ id: 'gb_3', x: 6020, y: 5980 },
		{ id: 'gb_4', x: 6720, y: 6280 },
		{ id: 'gb_5', x: 7860, y: 6080 },
	],
	npcs: [
		{
			id: 'tl_sec_npc_lam_duoc_su',
			name: 'Lâm Dược Sư',
			role: 'Thu thập & trao đổi Linh thảo',
			x: 4290,
			y: 5960,
			key: 'tl_sec_npc_lam_duoc_su',
			animKey: 'tl_sec_npc_lam_duoc_su_anim',
		},
		{
			id: 'tl_sec_npc_lac_son',
			name: 'Đệ tử Lạc Sơn',
			role: 'Tìm đồng môn mất tích',
			x: 6330,
			y: 4460,
			key: 'tl_sec_npc_lac_son',
			animKey: 'tl_sec_npc_lac_son_anim',
		},
		{
			id: 'tl_sec_npc_gac_mieu',
			name: 'Người Gác Miếu',
			role: 'Kể chuyện & gợi ý bia đá',
			x: 8280,
			y: 5860,
			key: 'tl_sec_npc_gac_mieu',
			animKey: 'tl_sec_npc_gac_mieu_anim',
		},
		{
			id: 'tl_sec_npc_tho_san_vuong',
			name: 'Thợ Săn Vương',
			role: 'Giao nhiệm vụ săn yêu thú',
			x: 6760,
			y: 7260,
			key: 'tl_sec_npc_tho_san_vuong',
			animKey: 'tl_sec_npc_tho_san_vuong_anim',
		},
	],
}

export const REGION_GUIDE_META = {
	son_mon: { name: 'Sơn Môn', recLevel: 'Cấp 1–5', resources: 'Thảo dược nhập môn, Đá mài' },
	truc_lam: { name: 'Trúc Lâm', recLevel: 'Cấp 5–15', resources: 'Linh thảo, Gỗ linh' },
	tang_kinh_cac: { name: 'Tàng Kinh Các', recLevel: 'Cấp 15–25', resources: 'Thủy tinh, Ngọc nguyệt / Cổ thư' },
	tuyet_son: { name: 'Tuyết Sơn', recLevel: 'Cấp 25–35', resources: 'Hàn thiết, Băng tinh' },
	ma_vuc: { name: 'Ma Vực', recLevel: 'Cấp 35–50', resources: 'Ma tinh, Hồn thạch' },
	thien_gioi: { name: 'Thiên Giới', recLevel: 'Cấp 50+', resources: 'Thiên tinh, Cổ văn' },
}

function defaultState() {
	return {
		step: 0, // 0 = chưa nhận, 1..7 = đang ở bước đó, 8 = đã hoàn tất trọn bộ
		clearedBush: false,
		repairedBridge: false,
		readWaterfallStele: false,
		pillars: { wind: false, wood: false, spirit: false },
		beastInvestigated: false,
		discipleClueFound: false,
		namelessUnlocked: false,
		serpentDefeated: false,
		maNguDiscovered: false,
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

const trucLamSecret = {
	getState: () => ({ ...state, pillars: { ...state.pillars } }),
	getStep: () => state.step,
	resetForTest() {
		state = defaultState()
		saveState()
	},
	countActivePillars() {
		return Object.values(state.pillars).filter(Boolean).length
	},
	allPillarsActive() {
		return Boolean(state.pillars.wind && state.pillars.wood && state.pillars.spirit)
	},
	acceptFromElder() {
		if (state.step < 2) {
			state.step = 2
			saveState()
			return true
		}
		return false
	},
	markBeastInvestigated() {
		const changed = !state.beastInvestigated
		state.beastInvestigated = true
		if (state.step < 3) state.step = 3
		saveState()
		return changed
	},
	markDiscipleClueFound() {
		const changed = !state.discipleClueFound
		state.discipleClueFound = true
		if (state.step < 4) state.step = 4
		saveState()
		return changed
	},
	activatePillar(pillarId) {
		if (!['wind', 'wood', 'spirit'].includes(pillarId)) return { ok: false, count: this.countActivePillars() }
		const was = Boolean(state.pillars[pillarId])
		state.pillars[pillarId] = true
		const count = this.countActivePillars()
		if (state.step < 4) state.step = 4
		if (count === 3 && state.step < 5) state.step = 5
		saveState()
		return { ok: true, newly: !was, count, allDone: count === 3 }
	},
	solveRuneSequence(seq = []) {
		if (!this.allPillarsActive()) return { ok: false, reason: 'need_pillars' }
		const match =
			Array.isArray(seq) &&
			seq.length === RUNE_SEQUENCE_ANSWER.length &&
			RUNE_SEQUENCE_ANSWER.every((w, i) => String(seq[i]).toUpperCase() === w)
		if (!match) return { ok: false, reason: 'wrong_order' }
		state.namelessUnlocked = true
		if (state.step < 6) state.step = 6
		saveState()
		return { ok: true }
	},
	markSerpentDefeated() {
		state.serpentDefeated = true
		state.namelessUnlocked = true
		if (state.step < 7) state.step = 7
		saveState()
		return true
	},
	discoverMaNguAndClaim() {
		if (!state.serpentDefeated) return { ok: false, reason: 'need_boss' }
		if (state.rewardsClaimed) return { ok: false, reason: 'already_claimed' }
		state.maNguDiscovered = true
		state.rewardsClaimed = true
		state.step = 8
		saveState()
		return { ok: true }
	},
	markBushCleared() {
		if (state.clearedBush) return false
		state.clearedBush = true
		saveState()
		return true
	},
	markBridgeRepaired() {
		if (state.repairedBridge) return false
		state.repairedBridge = true
		saveState()
		return true
	},
	markWaterfallSteleRead() {
		if (state.readWaterfallStele) return false
		state.readWaterfallStele = true
		saveState()
		return true
	},
	isBushCleared: () => Boolean(state.clearedBush),
	isBridgeRepaired: () => Boolean(state.repairedBridge),
	isWaterfallSteleRead: () => Boolean(state.readWaterfallStele),
	isPillarActive: (id) => Boolean(state.pillars?.[id]),
	isNamelessUnlocked: () => Boolean(state.namelessUnlocked),
	isSerpentDefeated: () => Boolean(state.serpentDefeated),
	isMaNguDiscovered: () => Boolean(state.maNguDiscovered),
	isCompleted: () => Boolean(state.rewardsClaimed),
	getCurrentStepInfo() {
		if (state.step === 0) {
			return { step: 1, total: 7, done: false, title: SECRET_QUEST_STEPS[0].title, short: SECRET_QUEST_STEPS[0].short }
		}
		if (state.step >= 8 || state.rewardsClaimed) {
			return { step: 7, total: 7, done: true, title: 'Hoàn tất Bí Mật Sau Rừng Trúc', short: 'Đã phát hiện Ma Ngữ & mở manh mối sang Tàng Kinh Các!' }
		}
		const idx = Math.max(0, Math.min(SECRET_QUEST_STEPS.length - 1, state.step - 1))
		const info = SECRET_QUEST_STEPS[idx]
		return { step: info.step, total: 7, done: false, title: info.title, short: info.short }
	},
}

export default trucLamSecret
