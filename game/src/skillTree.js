// Cây kỹ năng theo từng nhân vật (lưu kktv_skills_v1 — không đụng dữ liệu localStorage cũ)
const KEY = 'kktv_skills_v1'

export const SKILL_NODE_DEFS = [
	{
		id: 'root',
		name: 'Đánh thường',
		row: 0,
		col: 1,
		maxLv: 3,
		require: [],
		icon: 'assets/items/kiem.png',
		desc: '+4% Công mỗi cấp',
		bonus: (lv) => ({ atkPct: lv * 0.04 }),
	},
	{
		id: 'left_mid',
		name: 'Kiếm Khí',
		row: 1,
		col: 0,
		maxLv: 3,
		require: ['root'],
		icon: 'assets/items/kiem.png',
		desc: '+6 Công & +2% Bạo kích/cấp',
		bonus: (lv) => ({ atk: lv * 6, crit: lv * 2 }),
	},
	{
		id: 'right_mid',
		name: 'Hộ Thể',
		row: 1,
		col: 2,
		maxLv: 3,
		require: ['root'],
		icon: 'assets/items/ao.png',
		desc: '+22 HP & +3 Thủ/cấp',
		bonus: (lv) => ({ hp: lv * 22, def: lv * 3 }),
	},
	{
		id: 'left_low',
		name: 'Liên Hoàn Kiếm',
		row: 2,
		col: 0,
		maxLv: 3,
		require: ['left_mid'],
		icon: 'assets/items/binh_khi.png',
		desc: '+6 Tốc độ & +4% Công/cấp',
		bonus: (lv) => ({ spd: lv * 6, atkPct: lv * 0.04 }),
	},
	{
		id: 'mid_low',
		name: 'Tụ Linh Trận',
		row: 2,
		col: 1,
		maxLv: 2,
		require: ['left_mid', 'right_mid'],
		icon: 'assets/items/bi_kip.png',
		desc: '+1 Linh Khí khởi đầu trận/cấp',
		bonus: (lv) => ({ startSpirit: lv }),
	},
	{
		id: 'right_low',
		name: 'Thiết Bích',
		row: 2,
		col: 2,
		maxLv: 3,
		require: ['right_mid'],
		icon: 'assets/items/mu.png',
		desc: '+30 HP & +5 Thủ/cấp',
		bonus: (lv) => ({ hp: lv * 30, def: lv * 5 }),
	},
]

let state = { points: 2, nodes: {} }
try {
	const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
	state = {
		points: typeof raw.points === 'number' ? raw.points : 2,
		nodes: raw.nodes && typeof raw.nodes === 'object' ? raw.nodes : {},
	}
} catch {}

const save = () => {
	try {
		localStorage.setItem(KEY, JSON.stringify(state))
	} catch {}
}

export default {
	getPoints: () => state.points,
	addPoints(n = 1) {
		state.points += Math.max(0, Math.round(n))
		save()
		return state.points
	},
	getNodeLevel(heroId, nodeId) {
		return state.nodes?.[heroId]?.[nodeId] || 0
	},
	canUpgrade(heroId, nodeId) {
		const def = SKILL_NODE_DEFS.find((d) => d.id === nodeId)
		if (!def || state.points <= 0) return false
		const cur = this.getNodeLevel(heroId, nodeId)
		if (cur >= def.maxLv) return false
		if (def.require.length > 0 && !def.require.some((req) => this.getNodeLevel(heroId, req) > 0)) return false
		return true
	},
	upgrade(heroId, nodeId) {
		if (!this.canUpgrade(heroId, nodeId)) return false
		state.points--
		state.nodes[heroId] = state.nodes[heroId] || {}
		state.nodes[heroId][nodeId] = (state.nodes[heroId][nodeId] || 0) + 1
		save()
		return true
	},
	getHeroBonus(heroId) {
		const tot = { hp: 0, atk: 0, atkPct: 0, def: 0, crit: 0, spd: 0, startSpirit: 0 }
		for (const def of SKILL_NODE_DEFS) {
			const lv = this.getNodeLevel(heroId, def.id)
			if (lv <= 0) continue
			const b = def.bonus(lv)
			tot.hp += b.hp || 0
			tot.atk += b.atk || 0
			tot.atkPct += b.atkPct || 0
			tot.def += b.def || 0
			tot.crit += b.crit || 0
			tot.spd += b.spd || 0
			tot.startSpirit += b.startSpirit || 0
		}
		return tot
	},
	getDefs: () => SKILL_NODE_DEFS,
}
