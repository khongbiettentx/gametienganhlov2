import skillTree from '../skillTree'
import { HEROES } from '../characters'
import { speak } from '../speech'
import { allWords } from '../library'

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

export function renderSkillTreeModal(root, initialHeroId = 'hero_1', onClose = null) {
	root.querySelector('.skmodal')?.remove()
	const modal = h('div', 'bagmodal skmodal')
	let activeHeroId = initialHeroId

	const head = h('div', 'baghead')
	const title = h('h3', null, '🌟 CÂY KỸ NĂNG TU TIÊN')
	const rightHead = h('div', null)
	rightHead.style.cssText = 'display:flex;gap:10px;align-items:center'
	const ptBadge = h('span', 'sk-points', '')
	const close = h('button', 'back-sm', '✕ Đóng')
	close.addEventListener('click', () => {
		modal.remove()
		onClose?.()
	})
	rightHead.append(ptBadge, close)
	head.append(title, rightHead)

	const heroTabs = h('div', 'bagtabs')
	const board = h('div', 'sk-board')
	const infoBar = h('div', 'sk-infobar', 'Chọn một kỹ năng để nâng cấp bằng Điểm kỹ năng.')

	const draw = () => {
		const hero = HEROES.find((x) => x.id === activeHeroId) || HEROES[0]
		title.textContent = `🌟 CÂY KỸ NĂNG: ${hero.name}`
		ptBadge.textContent = `Điểm kỹ năng: ${skillTree.getPoints()}`

		heroTabs.replaceChildren()
		HEROES.forEach((hr) => {
			const b = h('button', `bagtab ${hr.id === activeHeroId ? 'active' : ''}`, hr.name)
			b.addEventListener('click', () => {
				activeHeroId = hr.id
				draw()
			})
			heroTabs.append(b)
		})

		board.replaceChildren()
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		svg.setAttribute('viewBox', '0 0 900 390')
		svg.classList.add('sk-lines')
		const defs = skillTree.getDefs()
		const posOf = (def) => ({
			x: def.col === 0 ? 190 : def.col === 1 ? 450 : 710,
			y: def.row === 0 ? 64 : def.row === 1 ? 190 : 322,
		})
		defs.forEach((def) => {
			const p2 = posOf(def)
			def.require.forEach((reqId) => {
				const rDef = defs.find((x) => x.id === reqId)
				if (!rDef) return
				const p1 = posOf(rDef)
				const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
				line.setAttribute('x1', String(p1.x))
				line.setAttribute('y1', String(p1.y))
				line.setAttribute('x2', String(p2.x))
				line.setAttribute('y2', String(p2.y))
				line.setAttribute('stroke', skillTree.getNodeLevel(activeHeroId, reqId) > 0 ? '#facc15' : '#475569')
				line.setAttribute('stroke-width', '5')
				svg.appendChild(line)
			})
		})
		board.append(svg)

		defs.forEach((def) => {
			const lv = skillTree.getNodeLevel(activeHeroId, def.id)
			const canUp = skillTree.canUpgrade(activeHeroId, def.id)
			const pos = posOf(def)
			const node = h('button', `sk-node ${lv > 0 ? 'unlocked' : ''} ${canUp ? 'can-up' : ''}`)
			node.style.left = `${(pos.x / 900) * 100}%`
			node.style.top = `${(pos.y / 390) * 100}%`
			const img = document.createElement('img')
			img.src = def.icon
			img.alt = def.name
			const isMysteryUlt = def.row === 2 && lv === 0
			const shownDesc = isMysteryUlt
				? 'Truyền thuyết: “Khi Cổ Ngữ viên mãn, một thức này đủ chẻ đôi mây trời.”'
				: def.desc
			node.append(
				img,
				h('div', 'sk-node-name', isMysteryUlt ? '✦ Tuyệt học ẩn' : def.name),
				h('div', 'sk-node-lv', `Cấp ${lv}/${def.maxLv}`)
			)
			node.title = shownDesc
			node.addEventListener('click', () => {
				if (skillTree.upgrade(activeHeroId, def.id)) {
					infoBar.textContent = `✅ Đã nâng ${def.name} lên cấp ${skillTree.getNodeLevel(activeHeroId, def.id)} (${def.desc})`
					draw()
				} else {
					infoBar.textContent = `ℹ ${isMysteryUlt ? 'Truyền thuyết' : def.name}: ${shownDesc}`
				}
			})
			board.append(node)
		})
	}

	draw()
	modal.append(head, heroTabs, board, infoBar)
	root.append(modal)
}

export function showLevelUpModal(root, levelUpInfo, hero) {
	if (!levelUpInfo) return
	root.querySelector('.lvlup-modal')?.remove()
	const ov = h('div', 'overlay lvlup-modal')
	const card = h('div', 'pop-card purple')
	const badge = h('div', 'pop-badge purple', `LÊN CẤP ${levelUpInfo.newLv}`)
	const img = document.createElement('img')
	img.src = hero?.image || 'images/hero_1.webp'
	img.className = 'pop-hero'
	const stats = h('div', 'pop-box')
	stats.append(
		h('div', null, `HP +${levelUpInfo.hp}   Công +${levelUpInfo.atk}   Thủ +${levelUpInfo.def}`),
		h('div', null, `⭐ +${levelUpInfo.skillPoints} Điểm kỹ năng · Mở khóa: ${levelUpInfo.unlockedSkill}`)
	)
	const btn = h('button', 'pop-btn purple', 'Nhận')
	btn.addEventListener('click', () => ov.remove())
	card.append(badge, img, stats, btn)
	ov.append(card)
	root.append(ov)
}

export function openReviveReviewModal(root, wrongWords = [], onSuccess) {
	root.querySelector('.revive-modal')?.remove()
	let pool = [...wrongWords].slice(0, 3)
	if (pool.length === 0) {
		pool = allWords().slice(0, 3)
	}
	const ov = h('div', 'overlay revive-modal')
	const card = h('div', 'pop-card lose')
	const badge = h('div', 'pop-badge lose', 'ÔN TỪ SAI HỒI SINH')
	const body = h('div', 'pop-box')
	const optsWrap = h('div', 'rev-opts')
	const msg = h('div', 'rev-msg', '')
	let idx = 0

	const renderQ = () => {
		if (idx >= pool.length) {
			ov.remove()
			onSuccess?.()
			return
		}
		const w = pool[idx]
		const distractors = allWords()
			.filter((x) => x.en.toLowerCase() !== w.en.toLowerCase() && x.vi !== w.vi)
			.sort(() => Math.random() - 0.5)
			.slice(0, 3)
		const choices = [w, ...distractors].sort(() => Math.random() - 0.5)
		body.replaceChildren(
			h('div', 'rev-step', `Câu ${idx + 1}/${pool.length}`),
			h('div', 'rev-word', `“${w.en}” nghĩa là gì?`),
			h('div', 'rev-ipa', w.ipa || '')
		)
		const sp = h('button', 'back-sm', '🔊 Nghe')
		sp.addEventListener('click', () => speak(w.en))
		body.append(sp)
		optsWrap.replaceChildren()
		choices.forEach((c) => {
			const b = h('button', 'rev-opt', c.vi)
			b.addEventListener('click', () => {
				if (c.en === w.en) {
					msg.textContent = '✅ Chính xác!'
					idx++
					setTimeout(renderQ, 280)
				} else {
					msg.textContent = `❌ Chưa đúng! “${w.en}” nghĩa là “${w.vi}”. Chọn lại nhé!`
				}
			})
			optsWrap.append(b)
		})
	}

	const cancel = h('button', 'back-sm', 'Đóng')
	cancel.addEventListener('click', () => ov.remove())
	card.append(badge, body, optsWrap, msg, cancel)
	ov.append(card)
	root.append(ov)
	renderQ()
}
