// Kinh nghiệm, linh thạch, trang bị và vật phẩm tiêu hao (lưu localStorage)
import skillTree from './skillTree.js'
import cultivation from './cultivation.js'

const KEY = 'kktv_rpg_v1'
export const GEAR = {
	sword: { name: '🗡 Kiếm', effect: '+3 công', max: 5 },
	armor: { name: '🛡 Giáp', effect: '+15 máu', max: 5 },
	charm: { name: '📿 Ngọc bội', effect: '+0.5s thời gian chí mạng', max: 5 },
}
export const ITEMS = {
	heal_pill: { name: '💊 Đan Hồi Máu', desc: 'Hồi 40% HP trong trận', cost: 25 },
	ward_charm: { name: '🧿 Bùa Miễn Ngã', desc: 'Đỡ 1 lần sai / Tụ ma khí', cost: 35 },
}
let d = { xp: 0, coins: 0, gear: {}, items: { heal_pill: 1, ward_charm: 1 } }
try {
	const parsed = JSON.parse(localStorage.getItem(KEY) || '{}')
	d = {
		...d,
		...parsed,
		gear: parsed.gear || {},
		items: parsed.items ? { heal_pill: 0, ward_charm: 0, ...parsed.items } : { heal_pill: 1, ward_charm: 1 },
	}
} catch {}
const save = () => {
	try {
		localStorage.setItem(KEY, JSON.stringify(d))
	} catch {}
}
const lv = (id) => d.gear[id] || 0
const level = () => Math.floor(Math.sqrt(d.xp / 100)) + 1

export default {
	lv,
	level,
	get xp() { return d.xp },
	get coins() { return d.coins },
	nextXp: () => level() ** 2 * 100,
	cost: (id) => 50 * (lv(id) + 1),
	bonus: () => {
		const rb = cultivation.getRealmBonus()
		return {
			atk: lv('sword') * 3 + Math.floor((level() - 1) / 2) + rb.atk,
			hp: lv('armor') * 15 + (level() - 1) * 2 + rb.hp,
			crit: lv('charm') * 0.5 + rb.crit * 0.05,
			realmCritPct: rb.crit,
			lvAtk: Math.floor((level() - 1) / 2),
			lvHp: (level() - 1) * 2,
		}
	},
	reward(xp, coins) {
		const prevLv = level()
		d.xp += xp
		d.coins += coins
		save()
		const newLv = level()
		if (newLv > prevLv) {
			skillTree.addPoints(newLv - prevLv)
		}
		return {
			xp,
			coins,
			leveledUp: newLv > prevLv,
			prevLv,
			newLv,
		}
	},
	spendCoins(amount = 0) {
		const cost = Math.max(0, Math.round(Number(amount || 0)))
		if (cost === 0) return true
		if (d.coins < cost) return false
		d.coins -= cost
		save()
		return true
	},
	upgrade(id) {
		const price = this.cost(id)
		if (lv(id) >= GEAR[id].max || d.coins < price) return false
		d.coins -= price
		d.gear[id] = lv(id) + 1
		save()
		return true
	},
	itemCount: (id) => d.items[id] || 0,
	buyItem(id) {
		const it = ITEMS[id]
		if (!it || d.coins < it.cost) return false
		d.coins -= it.cost
		d.items[id] = (d.items[id] || 0) + 1
		save()
		return true
	},
	useItem(id) {
		if ((d.items[id] || 0) <= 0) return false
		d.items[id]--
		save()
		return true
	},
}
