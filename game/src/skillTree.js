// Cây kỹ năng riêng 100% cho từng nhân vật (giữ nguyên node ID & khóa kktv_skills_v1 cũ)
const KEY = 'kktv_skills_v1'

const QUEST_SKILL_BAMBOO = {
	id: 'tl_bamboo_secret',
	name: 'Thanh Trúc Tâm Pháp',
	row: 1,
	col: 1,
	maxLv: 2,
	require: ['root'],
	questUnlock: 'tl_secret_done',
	icon: 'assets/items/flow_icon_herb_bamboo.png',
	desc: '+10 Công, +25 HP & +4% Chí mạng/cấp (Mở từ Bí Mật Sau Rừng Trúc)',
	lore: 'Tâm pháp ẩn trong Động Phủ Vô Danh sau Rừng Trúc.',
	bonus: (lv) => ({ atk: lv * 10, hp: lv * 25, crit: lv * 4 }),
}

const QUEST_SKILL_WATER_BIND = {
	id: 'hn_water_bind',
	name: 'Hàn Thủy Trói Buộc',
	row: 0,
	col: 2,
	maxLv: 2,
	require: ['root'],
	questUnlock: 'hn_palace_done',
	icon: 'assets/items/flow_icon_potion_blue.png',
	desc: '+12 Tốc độ, +8 Thủ & +6% Chí mạng/cấp — Khống chế làm chậm địch (Mở từ Cung Điện Dưới Trăng)',
	lore: 'Tuyệt học Thủy Cung Cổ khóa chặt bước chân ma vật bằng hàn triều ánh trăng.',
	bonus: (lv) => ({ spd: lv * 12, def: lv * 8, crit: lv * 6 }),
}

export const HERO_SKILL_TREES = {
	hero_1: [
		{ id: 'root', name: 'Kiếm Pháp Nhập Môn', row: 0, col: 1, maxLv: 3, require: [], icon: 'assets/items/flow_icon_sword_steel.png', desc: '+4% Công mỗi cấp', lore: 'Khởi thức căn bản của Sơn Môn kiếm đạo, lấy tĩnh chế động.', bonus: (lv) => ({ atkPct: lv * 0.04 }) },
		QUEST_SKILL_WATER_BIND,
		{ id: 'left_mid', name: 'Kiếm Khí', row: 1, col: 0, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_sword_bamboo.png', desc: '+6 Công & +2% Chí mạng/cấp', lore: 'Ngưng tụ linh khí nơi lưỡi kiếm thành tia sắc lạnh.', bonus: (lv) => ({ atk: lv * 6, crit: lv * 2 }) },
		QUEST_SKILL_BAMBOO,
		{ id: 'right_mid', name: 'Linh Giáp Hộ Thể', row: 1, col: 2, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_armor_bamboo.png', desc: '+22 HP & +3 Thủ/cấp', lore: 'Kiếm ý xoay tròn hộ thân, hóa giải sát thương địch.', bonus: (lv) => ({ hp: lv * 22, def: lv * 3 }) },
		{ id: 'left_low', name: 'Song Kiếm Hợp Bích', row: 2, col: 0, maxLv: 3, require: ['left_mid'], icon: 'assets/items/flow_icon_sword_frost.png', desc: '+6 Tốc độ & +4% Công/cấp', lore: 'Hai đường kiếm giao thoa chớp nhoáng khó phòng bị.', bonus: (lv) => ({ spd: lv * 6, atkPct: lv * 0.04 }) },
		{ id: 'mid_low', name: 'Vạn Kiếm Quy Tông', row: 2, col: 1, maxLv: 2, require: ['left_mid', 'right_mid'], icon: 'assets/items/flow_icon_scroll_bamboo.png', desc: '+1 Linh Khí khởi đầu/cấp', lore: 'Mười ngàn hư ảnh kiếm hội tụ trong một hơi thở.', bonus: (lv) => ({ startSpirit: lv }) },
		{ id: 'right_low', name: 'Thiên Ngoại Phi Tiên', row: 2, col: 2, maxLv: 3, require: ['right_mid'], icon: 'assets/items/flow_icon_armor_celestial.png', desc: '+30 HP & +5 Thủ/cấp', lore: 'Tuyệt kiếm vô ảnh chẻ đôi biển mây.', bonus: (lv) => ({ hp: lv * 30, def: lv * 5 }) },
	],
	hero_2: [
		{ id: 'root', name: 'Phù Chú Nhập Môn', row: 0, col: 1, maxLv: 3, require: [], icon: 'assets/items/flow_icon_talisman_yellow.png', desc: '+4% Công mỗi cấp', lore: 'Dẫn linh khí vào lá bùa đạo gia, khai mở trận pháp.', bonus: (lv) => ({ atkPct: lv * 0.04 }) },
		{ id: 'left_mid', name: 'Bùa Lôi', row: 1, col: 0, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_talisman_crimson.png', desc: '+6 Công & +2% Chí mạng/cấp', lore: 'Chu sa vẽ lôi ấn, phóng tia sét đánh tan tà khí.', bonus: (lv) => ({ atk: lv * 6, crit: lv * 2 }) },
		{ id: 'right_mid', name: 'Hộ Thể', row: 1, col: 2, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_robe_linen.png', desc: '+26 HP & +4 Thủ/cấp', lore: 'Lá bùa Kim Quang quấn quanh thân, vững như bàn thạch.', bonus: (lv) => ({ hp: lv * 26, def: lv * 4 }) },
		{ id: 'left_low', name: 'Bát Quái Tru Tà', row: 2, col: 0, maxLv: 3, require: ['left_mid'], icon: 'assets/items/flow_icon_book_rune.png', desc: '+5 Tốc độ & +5% Công/cấp', lore: 'Bát quái luân chuyển khóa chặt bước tiến ma vật.', bonus: (lv) => ({ spd: lv * 5, atkPct: lv * 0.05 }) },
		{ id: 'mid_low', name: 'Thái Cực Hộ Tâm', row: 2, col: 1, maxLv: 2, require: ['left_mid', 'right_mid'], icon: 'assets/items/flow_icon_jade_pendant.png', desc: '+1 Linh Khí khởi đầu/cấp', lore: 'Âm dương điều hòa, linh lực dâng trào ngay đầu trận.', bonus: (lv) => ({ startSpirit: lv }) },
		{ id: 'right_low', name: 'Cửu Tiêu Thần Lôi', row: 2, col: 2, maxLv: 3, require: ['right_mid'], icon: 'assets/items/flow_icon_orb_dragon.png', desc: '+32 HP & +5 Thủ/cấp', lore: 'Triệu hồi chín tầng thiên lôi tru tà.', bonus: (lv) => ({ hp: lv * 32, def: lv * 5 }) },
	],
	hero_3: [
		{ id: 'root', name: 'Linh Bộ Nhập Môn', row: 0, col: 1, maxLv: 3, require: [], icon: 'assets/items/flow_icon_sword_bamboo.png', desc: '+4% Công mỗi cấp', lore: 'Thân pháp uyển chuyển như liễu gió, xuất đoản kiếm chớp nhoáng.', bonus: (lv) => ({ atkPct: lv * 0.04 }) },
		{ id: 'left_mid', name: 'Ảnh Bộ', row: 1, col: 0, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_herb_bamboo.png', desc: '+5 Công & +3% Chí mạng/cấp', lore: 'Lướt qua bóng địch, nhắm thẳng sơ hở chí mạng.', bonus: (lv) => ({ atk: lv * 5, crit: lv * 3 }) },
		{ id: 'right_mid', name: 'Khinh Công', row: 1, col: 2, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_lotus_snow.png', desc: '+18 HP & +5 Tốc độ/cấp', lore: 'Đạp tuyết vô ngân, rút ngắn thời gian chờ lượt (TU).', bonus: (lv) => ({ hp: lv * 18, spd: lv * 5 }) },
		{ id: 'left_low', name: 'Liên Hoàn Đoản Kiếm', row: 2, col: 0, maxLv: 3, require: ['left_mid'], icon: 'assets/items/flow_icon_sword_frost.png', desc: '+4% Chí mạng & +4% Công/cấp', lore: 'Ba đường kiếm liên hoàn không cho kẻ thù kịp trở tay.', bonus: (lv) => ({ crit: lv * 4, atkPct: lv * 0.04 }) },
		{ id: 'mid_low', name: 'Lăng Ba Vi Bộ', row: 2, col: 1, maxLv: 2, require: ['left_mid', 'right_mid'], icon: 'assets/items/flow_icon_pill_jade.png', desc: '+1 Linh Khí khởi đầu/cấp', lore: 'Bước chân nhẹ tựa cánh hoa, tích tụ linh khí từ sớm.', bonus: (lv) => ({ startSpirit: lv }) },
		{ id: 'right_low', name: 'Vạn Hoa Tuyệt Sát', row: 2, col: 2, maxLv: 3, require: ['right_mid'], icon: 'assets/items/flow_icon_pill_gold.png', desc: '+24 HP & +7 Công/cấp', lore: 'Trăm cánh hoa bay cuốn sạch ma chướng.', bonus: (lv) => ({ hp: lv * 24, atk: lv * 7 }) },
	],
	hero_4: [
		{ id: 'root', name: 'Cổ Ngữ Khai Tâm', row: 0, col: 1, maxLv: 3, require: [], icon: 'assets/items/flow_icon_gem_spirit.png', desc: '+4% Công mỗi cấp', lore: 'Khắc ấn Cổ Ngữ lên tâm thức, khuếch đại uy lực pháp thuật.', bonus: (lv) => ({ atkPct: lv * 0.04 }) },
		{ id: 'left_mid', name: 'Cổ Ngữ Tinh Cầu', row: 1, col: 0, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_potion_blue.png', desc: '+7 Công & +2% Chí mạng/cấp', lore: 'Quả cầu ánh sáng xoay vần những ký tự cổ bị lãng quên.', bonus: (lv) => ({ atk: lv * 7, crit: lv * 2 }) },
		{ id: 'right_mid', name: 'Pháp Thuẫn', row: 1, col: 2, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_cloak_frost.png', desc: '+24 HP & +4 Thủ/cấp', lore: 'Màn chắn cổ văn bao bọc toàn thân khỏi hàn khí.', bonus: (lv) => ({ hp: lv * 24, def: lv * 4 }) },
		{ id: 'left_low', name: 'Hàn Băng Cổ Trận', row: 2, col: 0, maxLv: 3, require: ['left_mid'], icon: 'assets/items/flow_icon_lotus_snow.png', desc: '+5 Tốc độ & +5% Công/cấp', lore: 'Gọi sương tuyết đóng băng đội hình ma vật.', bonus: (lv) => ({ spd: lv * 5, atkPct: lv * 0.05 }) },
		{ id: 'mid_low', name: 'Tụ Linh Trận', row: 2, col: 1, maxLv: 2, require: ['left_mid', 'right_mid'], icon: 'assets/items/flow_icon_inkstone.png', desc: '+1 Linh Khí khởi đầu/cấp', lore: 'Vẽ vòng tụ linh hấp thu tinh hoa đất trời ngay khi khai chiến.', bonus: (lv) => ({ startSpirit: lv }) },
		{ id: 'right_low', name: 'Cửu Thiên Huyền Trận', row: 2, col: 2, maxLv: 3, require: ['right_mid'], icon: 'assets/items/flow_icon_book_rune.png', desc: '+28 HP & +5 Thủ/cấp', lore: 'Trận đồ Cổ Ngữ khóa chặt càn khôn.', bonus: (lv) => ({ hp: lv * 28, def: lv * 5 }) },
	],
	hero_5: [
		{ id: 'root', name: 'Ảnh Đao Nhập Môn', row: 0, col: 1, maxLv: 3, require: [], icon: 'assets/items/flow_icon_glaive_flame.png', desc: '+4% Công mỗi cấp', lore: 'Ra đòn từ bóng tối hiểm hóc khó lường.', bonus: (lv) => ({ atkPct: lv * 0.04 }) },
		{ id: 'left_mid', name: 'Ám Ảnh Kích', row: 1, col: 0, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_ore_lava.png', desc: '+7 Công & +3% Chí mạng/cấp', lore: 'Tàn ảnh áp sát trong chớp mắt, bạo phát sát thương cao.', bonus: (lv) => ({ atk: lv * 7, crit: lv * 3 }) },
		{ id: 'right_mid', name: 'Ẩn Thân Bộ', row: 1, col: 2, maxLv: 3, require: ['root'], icon: 'assets/items/flow_icon_ingot_star.png', desc: '+18 HP & +6 Tốc độ/cấp', lore: 'Ẩn mình vào màn sương đêm, đi trước đối thủ một bước.', bonus: (lv) => ({ hp: lv * 18, spd: lv * 6 }) },
		{ id: 'left_low', name: 'Phi Đao Đoạt Hồn', row: 2, col: 0, maxLv: 3, require: ['left_mid'], icon: 'assets/items/flow_icon_talisman_crimson.png', desc: '+4% Chí mạng & +5% Công/cấp', lore: 'Phi đao đỏ rực xuyên qua phòng tuyến đối địch.', bonus: (lv) => ({ crit: lv * 4, atkPct: lv * 0.05 }) },
		{ id: 'mid_low', name: 'Huyết Nguyệt Trảm', row: 2, col: 1, maxLv: 2, require: ['left_mid', 'right_mid'], icon: 'assets/items/flow_icon_elixir_red.png', desc: '+1 Linh Khí khởi đầu/cấp', lore: 'Hấp thu ánh trăng máu, sẵn sàng tuyệt kỹ từ đầu trận.', bonus: (lv) => ({ startSpirit: lv }) },
		{ id: 'right_low', name: 'Vô Ảnh Tuyệt Mệnh', row: 2, col: 2, maxLv: 3, require: ['right_mid'], icon: 'assets/items/flow_icon_orb_dragon.png', desc: '+26 HP & +8 Công/cấp', lore: 'Một đao bóng tối định đoạt sinh tử.', bonus: (lv) => ({ hp: lv * 26, atk: lv * 8 }) },
	],
}

export const SKILL_NODE_DEFS = HERO_SKILL_TREES.hero_1

let state = { points: 2, nodes: {}, unlockedQuestSkills: {} }
try {
	const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
	state = {
		points: typeof raw.points === 'number' ? raw.points : 2,
		nodes: raw.nodes && typeof raw.nodes === 'object' ? raw.nodes : {},
		unlockedQuestSkills: raw.unlockedQuestSkills && typeof raw.unlockedQuestSkills === 'object' ? raw.unlockedQuestSkills : {},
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
	isQuestSkillUnlocked(key) {
		return Boolean(state.unlockedQuestSkills?.[key])
	},
	unlockQuestSkill(key, grantHeroId = 'hero_1', nodeId = 'tl_bamboo_secret') {
		state.unlockedQuestSkills = state.unlockedQuestSkills || {}
		const firstTime = !state.unlockedQuestSkills[key]
		state.unlockedQuestSkills[key] = true
		if (firstTime) {
			state.points += 1
			if (grantHeroId && nodeId) {
				state.nodes[grantHeroId] = state.nodes[grantHeroId] || {}
				if (!state.nodes[grantHeroId][nodeId]) state.nodes[grantHeroId][nodeId] = 1
			}
		}
		save()
		return firstTime
	},
	getDefs: (heroId = 'hero_1') => HERO_SKILL_TREES[heroId] || HERO_SKILL_TREES.hero_1,
	getNodeLevel(heroId, nodeId) {
		return state.nodes?.[heroId]?.[nodeId] || 0
	},
	canUpgrade(heroId, nodeId) {
		const def = this.getDefs(heroId).find((d) => d.id === nodeId)
		if (!def || state.points <= 0) return false
		if (def.questUnlock && !this.isQuestSkillUnlocked(def.questUnlock)) return false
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
	respecHero(heroId, progressApi = null, costCoins = 50) {
		const defs = this.getDefs(heroId)
		const hNodes = state.nodes?.[heroId] || {}
		let refunded = 0
		const nextMap = {}
		for (const def of defs) {
			const cur = Number(hNodes[def.id] || 0)
			if (cur <= 0) continue
			const keepBase = def.questUnlock && this.isQuestSkillUnlocked(def.questUnlock) ? 1 : 0
			refunded += Math.max(0, cur - keepBase)
			if (keepBase > 0) nextMap[def.id] = keepBase
		}
		if (refunded <= 0) {
			return { ok: false, refunded: 0, reason: 'Tướng này chưa phân bổ điểm kỹ năng nào.' }
		}
		if (progressApi?.spendCoins && costCoins > 0 && !progressApi.spendCoins(costCoins)) {
			return { ok: false, refunded: 0, reason: `Cần ${costCoins} 💎 Linh Thạch để tẩy điểm.` }
		}
		state.nodes[heroId] = nextMap
		state.points += refunded
		save()
		return { ok: true, refunded, points: state.points }
	},
	getHeroBonus(heroId) {
		const tot = { hp: 0, atk: 0, atkPct: 0, def: 0, crit: 0, spd: 0, startSpirit: 0 }
		for (const def of this.getDefs(heroId)) {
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
}
