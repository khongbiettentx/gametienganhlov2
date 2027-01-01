// Quản lý cốt truyện chuyển sinh & hệ thống nhiệm vụ Sơn Môn (lưu localStorage)
import progress from './progress.js'
import trucLamSecret from './data/trucLamSecret.js'
import hoNguyetSecret from './data/hoNguyetSecret.js'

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
		title: 'Miếu Trúc',
		desc: 'Thu 3 ấn trúc, vượt suối gỗ và đánh bại Trúc Yêu Vương.',
		event: 'boss_truc_lam_win',
		xp: 120,
		coins: 90,
	},
	{
		id: 'tl_main_well',
		zone: 'truc_lam',
		type: 'Chính',
		title: 'Chữ trên giếng',
		desc: 'Nói chuyện Trưởng làng Lâm và kiểm tra giếng đá rêu ở Làng Trúc.',
		event: 'tl_well_done',
		xp: 55,
		coins: 45,
	},
	{
		id: 'tl_main_paper',
		zone: 'truc_lam',
		type: 'Chính',
		title: 'Cứu thợ giấy',
		desc: 'Gặp Thợ giấy Mộc, hạ nhóm Sơn Tặc giữ Đường rừng.',
		event: 'tl_paper_done',
		xp: 75,
		coins: 60,
	},
	{
		id: 'tl_side_kite',
		zone: 'truc_lam',
		type: 'Phụ',
		title: 'Con diều của Bé Na',
		desc: 'Tìm lại chiếc diều rơi bên bờ Suối Ngọc cho Bé Na.',
		event: 'tl_kite_done',
		xp: 50,
		coins: 40,
	},
	{
		id: 'tl_side_angler',
		zone: 'truc_lam',
		type: 'Phụ',
		title: 'Câu đố Ông câu cá',
		desc: 'Ghé chòi câu Suối Ngọc trả lời đố từ chủ đề thiên nhiên.',
		event: 'tl_angler_done',
		xp: 60,
		coins: 55,
	},
	{
		id: 'zone_tang_kinh_cac',
		zone: 'tang_kinh_cac',
		type: 'Chính',
		title: 'Kệ cấm',
		desc: 'Đọc bí kíp và khuất phục Tàng Kinh Hộ Pháp.',
		event: 'boss_tang_kinh_cac_win',
		xp: 150,
		coins: 110,
	},
	{
		id: 'tk_main_pages',
		zone: 'tang_kinh_cac',
		type: 'Chính',
		title: 'Trang rơi',
		desc: 'Gom trang kinh thất lạc trong Gian Đông và Gian Tây.',
		event: 'tk_pages_done',
		xp: 75,
		coins: 60,
	},
	{
		id: 'tk_main_read',
		zone: 'tang_kinh_cac',
		type: 'Chính',
		title: 'Bài đọc thất lạc',
		desc: 'Gặp Học giả Vũ hoàn thành thử thách Đọc hiểu.',
		event: 'tk_read_done',
		xp: 90,
		coins: 70,
	},
	{
		id: 'tk_side_overdue',
		zone: 'tang_kinh_cac',
		type: 'Phụ',
		title: 'Sách quá hạn',
		desc: 'Giúp Thủ thư An sắp lại kệ sách đúng tên.',
		event: 'tk_overdue_done',
		xp: 65,
		coins: 50,
	},
	{
		id: 'tk_side_ink',
		zone: 'tang_kinh_cac',
		type: 'Phụ',
		title: 'Mực quý',
		desc: 'Mang nghiên mực quý cho Lão chép kinh.',
		event: 'tk_ink_done',
		xp: 70,
		coins: 55,
	},
	{
		id: 'zone_tuyet_son',
		zone: 'tuyet_son',
		type: 'Chính',
		title: 'Đỉnh Long',
		desc: 'Qua cầu treo, luyện Thính Ngữ và hạ Băng Long.',
		event: 'boss_tuyet_son_win',
		xp: 180,
		coins: 130,
	},
	{
		id: 'ts_main_fire',
		zone: 'tuyet_son',
		type: 'Chính',
		title: 'Lửa giữ ấm',
		desc: 'Gom củi cùng Tiều phu và thắp 3 đống lửa trại.',
		event: 'ts_fire_done',
		xp: 85,
		coins: 65,
	},
	{
		id: 'ts_main_listen',
		zone: 'tuyet_son',
		type: 'Chính',
		title: 'Giọng nói đóng băng',
		desc: 'Hoàn thành thử thách Nghe của Thợ săn câm.',
		event: 'ts_listen_done',
		xp: 95,
		coins: 75,
	},
	{
		id: 'ts_side_yak',
		zone: 'tuyet_son',
		type: 'Phụ',
		title: 'Đàn yak lạc',
		desc: 'Giúp Cô bé chăn yak tìm dấu đàn yak quanh sườn tuyết.',
		event: 'ts_yak_done',
		xp: 75,
		coins: 60,
	},
	{
		id: 'ts_side_crystal',
		zone: 'tuyet_son',
		type: 'Phụ',
		title: 'Tinh băng',
		desc: 'Thu thập tinh thể băng trên Hang băng.',
		event: 'ts_crystal_done',
		xp: 80,
		coins: 65,
	},
	{
		id: 'zone_ma_vuc',
		zone: 'ma_vuc',
		type: 'Chính',
		title: 'Điện Ma Long',
		desc: 'Phá 3 lò lửa, trấn áp Ma Long và khám phá sự thật.',
		event: 'boss_ma_vuc_win',
		xp: 220,
		coins: 160,
	},
	{
		id: 'mv_main_flip',
		zone: 'ma_vuc',
		type: 'Chính',
		title: 'Đảo nghĩa',
		desc: 'Phá Lò Đảo Nghĩa cùng Tướng lưu vong Khải.',
		event: 'mv_flip_done',
		xp: 100,
		coins: 80,
	},
	{
		id: 'mv_main_shadow',
		zone: 'ma_vuc',
		type: 'Chính',
		title: 'Người cũ của Vô Tự',
		desc: 'Theo dấu quá khứ của Ảnh Vệ trong Làng nguyền.',
		event: 'mv_shadow_done',
		xp: 110,
		coins: 90,
	},
	{
		id: 'mv_side_soul',
		zone: 'ma_vuc',
		type: 'Phụ',
		title: 'An hồn',
		desc: 'Trả di vật cho Thầy đồng giúp Hồn đứa trẻ siêu thoát.',
		event: 'mv_soul_done',
		xp: 85,
		coins: 70,
	},
	{
		id: 'mv_side_hunt',
		zone: 'ma_vuc',
		type: 'Phụ',
		title: 'Săn quái hệ Hỏa',
		desc: 'Tiêu diệt ma vật dung nham cho Thợ rèn què.',
		event: 'mv_hunt_done',
		xp: 95,
		coins: 80,
	},
	{
		id: 'zone_thien_gioi',
		zone: 'thien_gioi',
		type: 'Chính',
		title: 'Trang cuối',
		desc: 'Hạ Cổ Ngữ Thần Long 3 pha tại Đỉnh Trang Cuối.',
		event: 'boss_thien_gioi_win',
		xp: 300,
		coins: 240,
	},
	{
		id: 'tg_main_seals',
		zone: 'thien_gioi',
		type: 'Chính',
		title: 'Ba ấn trời',
		desc: 'Vượt 3 ấn Nghe – Đọc – Cổ Ngữ cùng Tiên lại Vân.',
		event: 'tg_seals_done',
		xp: 140,
		coins: 120,
	},
	{
		id: 'tg_main_book',
		zone: 'thien_gioi',
		type: 'Chính',
		title: 'Sổ của ngươi',
		desc: 'Ôn lại toàn bộ từ từng sai cùng Sử quan.',
		event: 'tg_book_done',
		xp: 150,
		coins: 130,
	},
	{
		id: 'tg_side_garden',
		zone: 'thien_gioi',
		type: 'Phụ',
		title: 'Vườn tiên',
		desc: 'Gọi đúng tên các loài hoa cùng Người giữ vườn.',
		event: 'tg_garden_done',
		xp: 110,
		coins: 95,
	},
	{
		id: 'tg_side_bond',
		zone: 'thien_gioi',
		type: 'Phụ',
		title: 'Tri kỷ',
		desc: 'Trò chuyện lần cuối với Huyền Chân trước trận quyết chiến.',
		event: 'tg_bond_done',
		xp: 120,
		coins: 100,
	},
	// 2.7. Chuỗi nhiệm vụ Khám phá đa dạng (đủ 8 kiểu: Khám phá, Điều tra, Giải đố, Thu thập, Hộ tống, Truy tìm, Đánh Boss, Cổ Ngữ)
	{
		id: 'sm_exp_cave',
		zone: 'son_mon',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Lối Hang Phía Bắc',
		desc: 'Tìm lối vào Động Phủ Sơn Môn Ẩn cạnh Hồ Sen Nhỏ.',
		event: 'sm_cave_found',
		xp: 60,
		coins: 45,
	},
	{
		id: 'sm_puz_stele',
		zone: 'son_mon',
		type: 'Giải đố',
		category: 'Giải đố',
		title: 'Mật Mã Bia Cổ Ngữ',
		desc: 'Giải câu đố tiếng Anh trên Bia Đá Cổ Ngữ Bắc.',
		event: 'sm_rune_solved',
		xp: 55,
		coins: 45,
	},
	{
		id: 'sm_col_herbs',
		zone: 'son_mon',
		type: 'Thu thập',
		category: 'Thu thập',
		title: 'Hái Thảo & Chế Tạo',
		desc: 'Thu thập tài nguyên quanh Sơn Môn và chế tạo 1 vật phẩm tại Lò [C].',
		event: 'sm_craft_done',
		xp: 50,
		coins: 40,
	},
	{
		id: 'sm_trk_lost',
		zone: 'son_mon',
		type: 'Truy tìm',
		category: 'Truy tìm',
		title: 'Ngọc Bội Thất Lạc',
		desc: 'Truy tìm chiếc Ngọc Bội rơi giữa Phố Nam và Quảng Trường.',
		event: 'sm_lost_found',
		xp: 55,
		coins: 50,
	},
	{
		id: 'sm_inv_night',
		zone: 'son_mon',
		type: 'Điều tra',
		category: 'Điều tra',
		title: 'Thảo Dược Ánh Trăng',
		desc: 'Đổi sang buổi Tối [L] hoặc Sương mù để tìm Nguyệt Lộ Thảo cạnh Hồ Sen.',
		event: 'sm_night_herb_done',
		xp: 65,
		coins: 55,
	},
	{
		id: 'sm_esc_disciple',
		zone: 'son_mon',
		type: 'Hộ tống',
		category: 'Hộ tống',
		title: 'Hộ Tống Đường Tắt',
		desc: 'Ghé Vọng Lâu kích hoạt Điểm Quan Sát mở sáng đường tắt cho đệ tử.',
		event: 'sm_viewpoint_done',
		xp: 60,
		coins: 50,
	},
	{
		id: 'tk_translate_scroll',
		zone: 'tang_kinh_cac',
		type: 'Cổ Ngữ',
		category: 'Cổ Ngữ',
		title: 'Dịch Bản Cổ Thư',
		desc: 'Dịch đúng câu khắc trên Bia Cổ Ngữ Tàng Kinh.',
		event: 'tk_translate_done',
		xp: 80,
		coins: 65,
	},
	// Nhiệm vụ Khám phá & Giải đố phủ kín 5 vùng còn lại
	{
		id: 'tl_exp_cave',
		zone: 'truc_lam',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Hang Ẩn Rừng Trúc',
		desc: 'Tìm lối vào Hang Ẩn Rừng Trúc ở mép Bắc Hồ Thanh Trúc.',
		event: 'tl_cave_found',
		xp: 75,
		coins: 60,
	},
	{
		id: 'tl_puz_stele',
		zone: 'truc_lam',
		type: 'Giải đố',
		category: 'Giải đố',
		title: 'Mật Mã Bia Trúc Lâm',
		desc: 'Giải câu đố tiếng Anh khắc trên Bia Cổ Ngữ Trúc Lâm.',
		event: 'tl_rune_solved',
		xp: 60,
		coins: 50,
	},
	{
		id: 'tk_exp_cave',
		zone: 'tang_kinh_cac',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Mật Đạo Tàng Kinh',
		desc: 'Khám phá lối mật đạo bí ẩn sau Hồ Nghiên Mực.',
		event: 'tk_cave_found',
		xp: 80,
		coins: 65,
	},
	{
		id: 'ts_exp_cave',
		zone: 'tuyet_son',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Động Băng Cổ',
		desc: 'Tìm lối vào Động Băng Cổ cạnh Hồ Băng Gương.',
		event: 'ts_cave_found',
		xp: 85,
		coins: 70,
	},
	{
		id: 'ts_puz_stele',
		zone: 'tuyet_son',
		type: 'Giải đố',
		category: 'Giải đố',
		title: 'Mật Mã Bia Tuyết Sơn',
		desc: 'Giải câu đố tiếng Anh khắc trên Bia Cổ Ngữ Tuyết Sơn.',
		event: 'ts_rune_solved',
		xp: 75,
		coins: 60,
	},
	{
		id: 'mv_exp_cave',
		zone: 'ma_vuc',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Hang Hắc Thạch',
		desc: 'Khám phá Hang Hắc Thạch phía Bắc Vũng Xích Diệm.',
		event: 'mv_cave_found',
		xp: 95,
		coins: 80,
	},
	{
		id: 'mv_puz_stele',
		zone: 'ma_vuc',
		type: 'Giải đố',
		category: 'Giải đố',
		title: 'Mật Mã Bia Ma Vực',
		desc: 'Giải câu đố tiếng Anh khắc trên Bia Cổ Ngữ Ma Vực.',
		event: 'mv_rune_solved',
		xp: 85,
		coins: 70,
	},
	{
		id: 'tg_exp_cave',
		zone: 'thien_gioi',
		type: 'Khám phá',
		category: 'Khám phá',
		title: 'Động Mây Bạch Ngọc',
		desc: 'Tìm lối vào Động Mây Bạch Ngọc giữa tầng mây sáng.',
		event: 'tg_cave_found',
		xp: 115,
		coins: 95,
	},
	{
		id: 'tl_secret_bamboo',
		zone: 'truc_lam',
		type: 'Chính',
		category: 'Khám phá',
		title: 'Bí Mật Sau Rừng Trúc',
		desc: 'Khám phá 7 tiểu khu, kích hoạt 3 cột đá cổ, mở Động Phủ Vô Danh & hạ Thanh Trúc Xà Vương.',
		event: 'tl_secret_bamboo_done',
		xp: 180,
		coins: 150,
	},
	{
		id: 'hn_moon_palace',
		zone: 'tang_kinh_cac',
		type: 'Chính',
		category: 'Giải đố',
		title: 'Cung Điện Dưới Trăng',
		desc: 'Tìm 3 Nguyệt Thạch, bật 3 trụ đá ánh trăng ban đêm, giải mật mã Thủy Cung Cổ & hạ Nguyệt Giao.',
		event: 'hn_palace_done',
		xp: 260,
		coins: 220,
	},
	{
		id: 'tg_puz_stele',
		zone: 'thien_gioi',
		type: 'Giải đố',
		category: 'Giải đố',
		title: 'Mật Mã Bia Sổ Trời',
		desc: 'Giải câu đố tiếng Anh khắc trên Bia Cổ Ngữ Sổ Trời.',
		event: 'tg_rune_solved',
		xp: 100,
		coins: 85,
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
			sm_exp_cave: 'active',
			sm_puz_stele: 'active',
			sm_col_herbs: 'active',
			sm_trk_lost: 'active',
			sm_inv_night: 'active',
			sm_esc_disciple: 'active',
			tk_translate_scroll: 'active',
			tl_exp_cave: 'active',
			tl_puz_stele: 'active',
			tl_secret_bamboo: 'active',
			hn_moon_palace: 'active',
			tk_exp_cave: 'active',
			ts_exp_cave: 'active',
			ts_puz_stele: 'active',
			mv_exp_cave: 'active',
			mv_puz_stele: 'active',
			tg_exp_cave: 'active',
			tg_puz_stele: 'active',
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

	getQuestStage(id) {
		const s = this.getStatus(id)
		if (s === 'ready' || s === 'claimed') return 'done'
		if (s === 'active') return 'active'
		return 'before'
	},

	getAll() {
		return QUEST_DEFS.map((q) => ({ ...q, category: q.category || (q.event?.includes('boss') ? 'Đánh Boss' : q.type), status: this.getStatus(q.id) }))
	},

	getZoneActiveQuest(zoneKey) {
		if (zoneKey === 'truc_lam' && !trucLamSecret.isCompleted()) {
			const info = trucLamSecret.getCurrentStepInfo()
			return {
				id: 'tl_secret_bamboo',
				zone: 'truc_lam',
				type: 'Chính',
				status: 'active',
				title: `Bí Mật Sau Rừng Trúc (Bước ${info.step}/${info.total})`,
				desc: `${info.title} — ${info.short}`,
			}
		}
		if (zoneKey === 'tang_kinh_cac' && !hoNguyetSecret.isCompleted()) {
			const info = hoNguyetSecret.getCurrentStepInfo()
			return {
				id: 'hn_moon_palace',
				zone: 'tang_kinh_cac',
				type: 'Chính',
				status: 'active',
				title: `Cung Điện Dưới Trăng (Bước ${info.step}/${info.total})`,
				desc: `${info.title} — ${info.short}`,
			}
		}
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

	// Tự động mở khóa chuỗi nhiệm vụ của vùng khi đặt chân tới vùng đó
	unlockZoneQuests(zoneKey) {
		const unlocked = []
		for (const q of QUEST_DEFS) {
			if (q.zone !== zoneKey) continue
			if (state.status[q.id] && state.status[q.id] !== 'locked') continue
			if (q.requires && state.status[q.requires] !== 'claimed') continue
			state.status[q.id] = q.id.startsWith('main_') ? 'available' : 'active'
			unlocked.push(q)
		}
		if (unlocked.length) save()
		return unlocked
	},

	acceptQuestById(id) {
		if (state.status[id] !== 'available') return false
		state.status[id] = 'active'
		save()
		return true
	},

	claimQuestById(id) {
		const q = QUEST_DEFS.find((x) => x.id === id)
		if (!q || state.status[id] !== 'ready') return { ok: false, xp: 0, coins: 0 }
		state.status[id] = 'claimed'
		progress.reward(q.xp, q.coins)
		const unlocked = []
		for (const other of QUEST_DEFS) {
			if (other.requires === id && state.status[other.id] === 'locked') {
				state.status[other.id] = 'available'
				unlocked.push(other)
			}
		}
		save()
		return { ok: true, quest: q, xp: q.xp, coins: q.coins, unlocked }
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
