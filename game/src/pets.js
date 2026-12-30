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
		bonusText: 'Trung thành đồng hành · +3% KN khám phá',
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
		bonusText: '+8% tốc độ chạy · Tăng duyên nhặt đồ',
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
		bonusText: 'Hồi +10% HP & +1 Linh Khí nhẹ sau trận thắng',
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
		flyMult: 1.1,
		mountSpeedMult: 1.58,
		mountScale: 1.72,
		riderOffsetY: -28,
		mountTrailColor: 0xe0f2fe,
		mountDesc: 'Cưỡi hạc lướt mây +58% tốc độ',
		postBattleHealPct: 0,
		bonusText: 'Bay lượn khi Ngự Kiếm · +10% tốc độ bay [F]',
	},
]

let memState = null

function loadState() {
	try {
		if (typeof localStorage === 'undefined') {
			if (!memState) memState = { activePetId: 'pet_shiba', mounted: false }
			return { ...memState }
		}
		const raw = localStorage.getItem(KEY)
		if (!raw) return { activePetId: 'pet_shiba', mounted: false }
		const parsed = JSON.parse(raw)
		if (parsed && typeof parsed === 'object') {
			return {
				activePetId: 'activePetId' in parsed ? parsed.activePetId : 'pet_shiba',
				mounted: Boolean(parsed.mounted && parsed.activePetId),
			}
		}
	} catch { /* ignore */ }
	return { activePetId: 'pet_shiba', mounted: false }
}

function saveState(st) {
	memState = { ...st }
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(st))
	} catch { /* ignore */ }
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
	saveState({ activePetId: valid, mounted: nextMounted })
	return valid
}

export function getActivePetDef() {
	const id = getActivePetId()
	if (!id) return null
	return PET_DEFS.find((p) => p.id === id) || null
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
	saveState({ activePetId, mounted: want })
	return want
}

export function toggleMounted() {
	return setMounted(!isMounted())
}

export default {
	PET_DEFS,
	computeMountedSpeed,
	getAllPets,
	getActivePetId,
	setActivePet,
	getActivePetDef,
	isMounted,
	setMounted,
	toggleMounted,
}
