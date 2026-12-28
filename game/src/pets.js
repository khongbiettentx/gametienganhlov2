// Hệ thống Linh Thú Đồng Hành (Pet) — lưu riêng trong kktv_pet_v1 (bảo toàn mọi khóa localStorage cũ)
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
		moveMult: 1.0,
		flyMult: 1.0,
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
		moveMult: 1.08,
		flyMult: 1.05,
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
		moveMult: 1.02,
		flyMult: 1.0,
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
		moveMult: 1.04,
		flyMult: 1.1,
		postBattleHealPct: 0,
		bonusText: 'Bay lượn khi Ngự Kiếm · +10% tốc độ bay [F]',
	},
]

function loadState() {
	try {
		const raw = localStorage.getItem(KEY)
		if (!raw) return { activePetId: 'pet_shiba' }
		const parsed = JSON.parse(raw)
		if (parsed && 'activePetId' in parsed) return parsed
	} catch { /* ignore */ }
	return { activePetId: 'pet_shiba' }
}

function saveState(st) {
	try {
		localStorage.setItem(KEY, JSON.stringify(st))
	} catch { /* ignore */ }
}

export function getAllPets() {
	return PET_DEFS
}

export function getActivePetId() {
	return loadState().activePetId
}

export function setActivePet(petIdOrNull) {
	const valid = petIdOrNull && PET_DEFS.some((p) => p.id === petIdOrNull) ? petIdOrNull : null
	saveState({ activePetId: valid })
	return valid
}

export function getActivePetDef() {
	const id = getActivePetId()
	if (!id) return null
	return PET_DEFS.find((p) => p.id === id) || null
}

export default {
	PET_DEFS,
	getAllPets,
	getActivePetId,
	setActivePet,
	getActivePetDef,
}
