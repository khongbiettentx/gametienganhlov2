// Hệ thống Linh Thú Đồng Hành & Cưỡi Thú Cưng [R] — lưu riêng trong kktv_pet_v1 (tương thích ngược bản lưu cũ)
const KEY = 'kktv_pet_v1'

export const PET_DEFS = [
	{
		id: 'pet_shiba',
		name: 'Linh Khuyển',
		title: 'Shiba Hoàng Kim',
		sheetKey: 'pet_shiba_walk',
		path: 'assets/pets/pet_shiba_walk.png',
		frameWidth: 48,
		frameHeight: 48,
		frameRate: 8,
		flyMode: false,
		flyMount: false,
		moveMult: 1.0,
		flyMult: 1.0,
		mountSpeedMult: 1.48,
		mountScale: 1.62,
		riderOffsetY: -22,
		mountTrailColor: 0xfde047,
		mountDesc: 'Chạy nước đại +48% tốc độ',
		postBattleHealPct: 0,
		xpBonusPct: 0.1,
		lootDropBonus: 0,
		startSpiritBonus: 0,
		bonusText: '+10% Kinh Nghiệm chiến đấu & khám phá',
	},
	{
		id: 'pet_fox',
		name: 'Tiểu Hồ',
		title: 'Bạch Hồ Nhất Vĩ',
		sheetKey: 'pet_fox_walk',
		path: 'assets/pets/pet_fox_walk.png',
		frameWidth: 48,
		frameHeight: 48,
		frameRate: 9,
		flyMode: false,
		flyMount: false,
		moveMult: 1.08,
		flyMult: 1.05,
		mountSpeedMult: 1.62,
		mountScale: 1.62,
		riderOffsetY: -22,
		mountTrailColor: 0xbae6fd,
		mountDesc: 'Phi thân linh hồ +62% tốc độ',
		postBattleHealPct: 0,
		xpBonusPct: 0,
		lootDropBonus: 0.2,
		startSpiritBonus: 0,
		bonusText: '+8% tốc độ chạy · +20% tỉ lệ rơi đồ hiếm',
	},
	{
		id: 'pet_cat',
		name: 'Mèo Mực Thần',
		title: 'Huyền Miêu Chuông Vàng',
		sheetKey: 'pet_cat_walk',
		path: 'assets/pets/pet_cat_walk.png',
		frameWidth: 48,
		frameHeight: 48,
		frameRate: 8,
		flyMode: false,
		flyMount: false,
		moveMult: 1.02,
		flyMult: 1.0,
		mountSpeedMult: 1.52,
		mountScale: 1.58,
		riderOffsetY: -21,
		mountTrailColor: 0xc084fc,
		mountDesc: 'Bước nhẹ vô thanh +52% tốc độ',
		postBattleHealPct: 0.1,
		xpBonusPct: 0,
		lootDropBonus: 0,
		startSpiritBonus: 1,
		bonusText: '+1 Linh Khí khởi đầu trận · Hồi +10% HP sau trận',
	},
	{
		id: 'pet_crane',
		name: 'Tiểu Hạc Tiên',
		title: 'Bạch Hạc Vân Tiêu',
		sheetKey: 'pet_crane_walk',
		path: 'assets/pets/pet_crane_walk.png',
		frameWidth: 48,
		frameHeight: 48,
		frameRate: 9,
		flyMode: true,
		flyMount: true,
		moveMult: 1.04,
		flyMult: 1.15,
		mountSpeedMult: 1.58,
		mountScale: 1.72,
		riderOffsetY: -28,
		mountTrailColor: 0xe0f2fe,
		mountDesc: 'Cưỡi hạc lướt mây +58% tốc độ',
		postBattleHealPct: 0,
		xpBonusPct: 0,
		lootDropBonus: 0,
		startSpiritBonus: 0,
		bonusText: 'Bay lượn khi Ngự Kiếm · +15% tốc độ bay [F]',
	},
]

export const PET_FEED_COST = 25
export const PET_EVO_TIERS = [
	{ tier: 1, label: 'Ấu Thú', minLv: 1, bonusMult: 1.0 },
	{ tier: 2, label: 'Linh Thú', minLv: 3, bonusMult: 1.35 },
	{ tier: 3, label: 'Thần Thú', minLv: 5, bonusMult: 1.80 },
]

function resolveEvoTier(level = 1) {
	if (level >= 5) return PET_EVO_TIERS[2]
	if (level >= 3) return PET_EVO_TIERS[1]
	return PET_EVO_TIERS[0]
}

let memState = null

function loadState() {
	try {
		if (typeof localStorage === 'undefined') {
			if (!memState) memState = { activePetId: 'pet_shiba', mounted: false, petProgress: {} }
			return { ...memState, petProgress: { ...(memState.petProgress || {}) } }
		}
		const raw = localStorage.getItem(KEY)
		if (!raw) return { activePetId: 'pet_shiba', mounted: false, petProgress: {} }
		const parsed = JSON.parse(raw)
		if (parsed && typeof parsed === 'object') {
			return {
				activePetId: 'activePetId' in parsed ? parsed.activePetId : 'pet_shiba',
				mounted: Boolean(parsed.mounted && parsed.activePetId),
				petProgress: parsed.petProgress && typeof parsed.petProgress === 'object' ? { ...parsed.petProgress } : {},
			}
		}
	} catch { /* ignore */ }
	return { activePetId: 'pet_shiba', mounted: false, petProgress: {} }
}

function saveState(st) {
	memState = { ...st, petProgress: { ...(st.petProgress || {}) } }
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(memState))
	} catch { /* ignore */ }
}

export function getPetEvolutionInfo(petId) {
	const st = loadState()
	const rec = st.petProgress?.[petId] || { level: 1, xp: 0 }
	const level = Math.max(1, Math.min(10, Number(rec.level) || 1))
	const xp = Math.max(0, Number(rec.xp) || 0)
	const nextXp = level * 60
	return { petId, level, xp, nextXp, evo: resolveEvoTier(level) }
}

export function feedPet(petId, xpGain = 40) {
	if (!petId || !PET_DEFS.some((p) => p.id === petId)) return null
	const st = loadState()
	const cur = st.petProgress?.[petId] || { level: 1, xp: 0 }
	const prevLv = Math.max(1, Number(cur.level) || 1)
	const prevTier = resolveEvoTier(prevLv).tier
	let level = prevLv
	let xp = Math.max(0, Number(cur.xp) || 0) + Math.max(1, Number(xpGain) || 40)
	while (level < 10 && xp >= level * 60) {
		xp -= level * 60
		level++
	}
	if (!st.petProgress) st.petProgress = {}
	st.petProgress[petId] = { level, xp }
	saveState(st)
	const evo = resolveEvoTier(level)
	return {
		petId,
		level,
		xp,
		nextXp: level * 60,
		evo,
		leveledUp: level > prevLv,
		evolved: evo.tier > prevTier,
	}
}

export function computeMountedSpeed(baseSpeed = 255, petDef = null, { isMounted = false, isSprinting = false, sprintMult = 1.7 } = {}) {
	const base = Number(baseSpeed) || 255
	if (isMounted) {
		const mMult = petDef?.mountSpeedMult || 1.48
		const dashBoost = isSprinting ? 1.12 : 1.0
		return Math.round(base * mMult * dashBoost)
	}
	const raw = isSprinting ? base * sprintMult : base
	return Math.round(raw * (petDef?.moveMult || 1))
}

export function getAllPets() {
	return PET_DEFS
}

export function getActivePetId() {
	return loadState().activePetId
}

export function setActivePet(petIdOrNull) {
	const cur = loadState()
	const valid = petIdOrNull && PET_DEFS.some((p) => p.id === petIdOrNull) ? petIdOrNull : null
	const nextMounted = valid ? Boolean(cur.mounted) : false
	saveState({ ...cur, activePetId: valid, mounted: nextMounted })
	return valid
}

export function getActivePetDef() {
	const id = getActivePetId()
	if (!id) return null
	const base = PET_DEFS.find((p) => p.id === id)
	if (!base) return null
	const info = getPetEvolutionInfo(id)
	const mult = info.evo.bonusMult
	return {
		...base,
		level: info.level,
		evo: info.evo,
		xpBonusPct: Number(((base.xpBonusPct || 0) * mult).toFixed(3)),
		postBattleHealPct: Number(((base.postBattleHealPct || 0) * mult).toFixed(3)),
		lootDropBonus: Number(((base.lootDropBonus || 0) * mult).toFixed(3)),
	}
}

export function isMounted() {
	const st = loadState()
	return Boolean(st.mounted && st.activePetId)
}

export function setMounted(flag) {
	const cur = loadState()
	const want = Boolean(flag)
	let activePetId = cur.activePetId
	if (want && (!activePetId || !PET_DEFS.some((p) => p.id === activePetId))) {
		activePetId = PET_DEFS[0].id
	}
	saveState({ ...cur, activePetId, mounted: want })
	return want
}

export function toggleMounted() {
	return setMounted(!isMounted())
}

export default {
	PET_DEFS,
	PET_EVO_TIERS,
	PET_FEED_COST,
	computeMountedSpeed,
	getAllPets,
	getActivePetId,
	setActivePet,
	getActivePetDef,
	getPetEvolutionInfo,
	feedPet,
	isMounted,
	setMounted,
	toggleMounted,
}
