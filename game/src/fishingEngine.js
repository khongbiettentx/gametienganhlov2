// Engine mini-game Câu Cá Cổ Ngữ kiểu Stardew Valley (thuần JS — không import Phaser/DOM)
import worldLivingState from './world/worldLivingState.js'

export const FISH_CATALOG = [
	{ id: 'f_carp', name: 'Cá Chép Vàng', icon: '🐟', rarity: 'Thường', zones: ['lang_khoi_dau', 'truc_lam', 'tang_kinh_cac'], coins: 15, xp: 18, speed: 16, en: 'river', ipa: '/ˈrɪvər/', vi: 'dòng sông' },
	{ id: 'f_minnow', name: 'Cá Suối Bạc', icon: '🐠', rarity: 'Thường', zones: ['lang_khoi_dau', 'truc_lam'], coins: 14, xp: 16, speed: 18, en: 'stream', ipa: '/striːm/', vi: 'dòng suối nhỏ' },
	{ id: 'f_shell', name: 'Ốc Ngọc Bờ Đá', icon: '🐚', rarity: 'Thường', zones: ['lang_khoi_dau', 'tang_kinh_cac'], coins: 16, xp: 16, speed: 14, en: 'shell', ipa: '/ʃel/', vi: 'vỏ ốc / vỏ sò' },
	{ id: 'f_bottle', name: 'Bình Cổ Thư Trôi Dạt', icon: '📜', rarity: 'Hiếm', zones: ['lang_khoi_dau', 'truc_lam', 'tang_kinh_cac', 'tuyet_son', 'thien_gioi'], coins: 26, xp: 32, speed: 20, en: 'message', ipa: '/ˈmesɪdʒ/', vi: 'thông điệp' },
	{ id: 'f_bamboo_eel', name: 'Lươn Thanh Trúc', icon: '🐍', rarity: 'Hiếm', zones: ['truc_lam', 'lang_khoi_dau'], coins: 24, xp: 26, speed: 22, en: 'bamboo', ipa: '/ˌbæmˈbuː/', vi: 'cây trúc' },
	{ id: 'f_koi', name: 'Cá Koi Hỏa Ngọc', icon: '🎏', rarity: 'Hiếm', zones: ['tang_kinh_cac', 'thien_gioi'], coins: 28, xp: 28, speed: 23, en: 'lantern', ipa: '/ˈlæntərn/', vi: 'đèn lồng' },
	{ id: 'f_frost_trout', name: 'Cá Hồi Hàn Băng', icon: '🐡', rarity: 'Hiếm', zones: ['tuyet_son'], coins: 30, xp: 32, speed: 24, en: 'frost', ipa: '/frɒst/', vi: 'sương giá' },
	{ id: 'f_moon_crab', name: 'Cua Ánh Trăng', icon: '🦀', rarity: 'Sử thi', zones: ['tang_kinh_cac', 'truc_lam'], coins: 42, xp: 45, speed: 27, en: 'tide', ipa: '/taɪd/', vi: 'thủy triều' },
	{ id: 'f_jade_turtle', name: 'Rùa Bích Ngọc', icon: '🐢', rarity: 'Sử thi', zones: ['lang_khoi_dau', 'tang_kinh_cac', 'thien_gioi'], coins: 45, xp: 48, speed: 25, en: 'patience', ipa: '/ˈpeɪʃəns/', vi: 'sự kiên nhẫn' },
	{ id: 'f_ice_pearl', name: 'Trân Châu Băng Tuyết', icon: '🫧', rarity: 'Sử thi', zones: ['tuyet_son', 'tang_kinh_cac'], coins: 48, xp: 52, speed: 28, en: 'glacier', ipa: '/ˈɡleɪʃər/', vi: 'sông băng' },
	{ id: 'f_celestial_koi', name: 'Kim Ngư Tiên Giới', icon: '🐉', rarity: 'Huyền thoại', zones: ['thien_gioi', 'tang_kinh_cac'], coins: 85, xp: 90, speed: 32, en: 'serene', ipa: '/səˈriːn/', vi: 'thanh bình' },
	{ id: 'f_rune_box', name: 'Hộp Cổ Ngữ Chìm', icon: '💎', rarity: 'Huyền thoại', zones: ['lang_khoi_dau', 'truc_lam', 'tang_kinh_cac', 'tuyet_son', 'thien_gioi'], coins: 95, xp: 100, speed: 31, en: 'treasure', ipa: '/ˈtreʒər/', vi: 'kho báu' },
]

const RARITY_WEIGHT = {
	'Thường': 48,
	'Hiếm': 32,
	'Sử thi': 14,
	'Huyền thoại': 6,
}

export function pickZoneCatch(zoneKey = 'lang_khoi_dau', rng = Math.random) {
	const pool = FISH_CATALOG.filter((f) => f.zones.includes(zoneKey))
	const candidates = pool.length ? pool : FISH_CATALOG
	const totalWeight = candidates.reduce((sum, f) => sum + (RARITY_WEIGHT[f.rarity] || 10), 0)
	let roll = Math.max(0, Math.min(0.99999, rng())) * totalWeight
	for (const f of candidates) {
		roll -= RARITY_WEIGHT[f.rarity] || 10
		if (roll <= 0) return f
	}
	return candidates[0]
}

export function createFishingSession(zoneKey = 'lang_khoi_dau', catchItem = null) {
	const target = catchItem || pickZoneCatch(zoneKey)
	return {
		zoneKey,
		target,
		barY: 36,       // Đáy thanh xanh người chơi (0..76)
		barH: 24,       // Độ cao thanh xanh
		barVel: 0,
		fishY: 46,      // Vị trí cá (0..92)
		fishTargetY: 62,
		fishTimer: 0.7,
		progress: 30,   // 0..100 (>=100 câu trúng, <=0 tuột)
		elapsed: 0,
		status: 'playing',
	}
}

export function stepFishingSession(session, dtSec = 0.016, isHolding = false, rng = Math.random) {
	if (!session || session.status !== 'playing') return session
	const dt = Math.max(0.001, Math.min(0.05, dtSec))
	session.elapsed += dt

	// Thanh bắt cá: giữ nút để nâng lên, thả để hạ xuống
	const accel = isHolding ? 92 : -84
	session.barVel = Math.max(-52, Math.min(52, session.barVel + accel * dt))
	session.barY += session.barVel * dt
	if (session.barY < 0) { session.barY = 0; session.barVel = Math.max(0, session.barVel * -0.25) }
	if (session.barY > 100 - session.barH) { session.barY = 100 - session.barH; session.barVel = Math.min(0, session.barVel * -0.25) }

	// Chuyển động mượt của cá theo tốc độ độ hiếm
	session.fishTimer -= dt
	if (session.fishTimer <= 0) {
		session.fishTargetY = 6 + rng() * 82
		session.fishTimer = 0.65 + rng() * 0.9
	}
	const diff = session.fishTargetY - session.fishY
	const maxStep = (session.target?.speed || 18) * dt * 1.45
	session.fishY += Math.max(-maxStep, Math.min(maxStep, diff * dt * 2.6))
	session.fishY = Math.max(0, Math.min(92, session.fishY))

	// Kiểm tra chồng lấp
	const fishCenter = session.fishY + 4
	const inZone = fishCenter >= session.barY && fishCenter <= session.barY + session.barH
	if (inZone) {
		session.progress = Math.min(100, session.progress + dt * 34)
	} else {
		session.progress = Math.max(0, session.progress - dt * 16)
	}

	if (session.progress >= 100) session.status = 'caught'
	else if (session.progress <= 0) session.status = 'escaped'
	return session
}

export function recordFishCaught(fishId) {
	return worldLivingState.recordFish(fishId)
}

export function getFishingCollection() {
	const map = worldLivingState.getFishCollection()
	const caughtIds = Object.keys(map).filter((k) => map[k] > 0)
	return { caughtMap: map, caughtCount: caughtIds.length, totalSpecies: FISH_CATALOG.length }
}
