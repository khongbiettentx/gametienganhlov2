import skillTree from '../skillTree'
import progress from '../progress.js'
import equipment from '../equipment.js'
import { HEROES } from '../characters'
import { speak } from '../speech'
import { getAllWords } from '../wordBank.js'
import leitner from '../leitner.js'
import storage from '../storage.js'
import { pushModal, popModal } from './modalManager'
import { sampleWithoutReplacement, shuffleInPlace } from '../utils/algo.js'

function getAllWordsLocal() {
	return getAllWords()
}

const HERO_SCHOOL_NAMES = {
	hero_1: 'Kiếm Đạo Sơn Môn',
	hero_2: 'Phù Lục Đạo Gia',
	hero_3: 'Linh Kiếm Phi Hoa',
	hero_4: 'Cổ Ngữ Huyền Trận',
	hero_5: 'Huyền Ảnh Đao Pháp',
}

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

// Màn hình Cây Kỹ Năng [K] — bố cục cổ kính kiểu Blasphemous (mực #1B1E2B, viền #C9A24B, kem #F6EFD9)
export function renderSkillTreeModal(root, initialHeroId = 'hero_1', onClose = null) {
	root.querySelector('.skmodal')?.remove()
	const modal = h('div', 'bagmodal skmodal blasp-modal')
	let activeHeroId = initialHeroId
	let selectedNodeId = 'root'
	let statusNotice = ''

	const closeModal = () => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('skilltree')
		onClose?.()
	}

	const head = h('div', 'blasp-head')
	const title = h('h3', 'blasp-title', '🌟 CÂY KỸ NĂNG')
	const rightHead = h('div', 'blasp-head-right')
	const ptBadge = h('span', 'sk-points', '')
	const respecBtn = h('button', 'ml-top-btn', '↺ Tẩy điểm (50 💎)')
	respecBtn.addEventListener('click', () => {
		const res = skillTree.respecHero(activeHeroId, progress, 50)
		if (res.ok) {
			statusNotice = `✨ Đã tẩy điểm & hoàn lại ${res.refunded} điểm kỹ năng!`
		} else {
			statusNotice = `⚠ ${res.reason || 'Không thể tẩy điểm.'}`
		}
		draw()
	})
	const navBag = h('button', 'ml-top-btn', '🎒 Hành trang [I]')
	navBag.addEventListener('click', () => { closeModal(); window.__kktvOpenModal?.('bag') })
	const navSkill = h('button', 'ml-top-btn active', '🌟 Kỹ năng [K]')
	const navCraft = h('button', 'ml-top-btn', '⚒ Chế tạo [C]')
	navCraft.addEventListener('click', () => { closeModal(); window.__kktvOpenModal?.('craft') })
	const navMap = h('button', 'ml-top-btn', '🗺 Bản đồ [M]')
	navMap.addEventListener('click', () => { closeModal(); window.__kktvOpenModal?.('worldmap') })
	const close = h('button', 'ml-top-btn close', '✕ Đóng [Esc]')
	close.addEventListener('click', (ev) => { ev.stopPropagation(); closeModal() })
	rightHead.append(ptBadge, respecBtn, navBag, navSkill, navCraft, navMap, close)
	head.append(title, rightHead)

	const heroTabs = h('div', 'blasp-herotabs')
	const body = h('div', 'blasp-grid')

	const treePane = h('div', 'blasp-tree-pane')
	const detailPane = h('div', 'blasp-detail-pane')
	body.append(treePane, detailPane)

	const draw = () => {
		const hero = HEROES.find((x) => x.id === activeHeroId) || HEROES[0]
		const defs = skillTree.getDefs(activeHeroId)
		if (!defs.some((d) => d.id === selectedNodeId)) selectedNodeId = defs[0]?.id || 'root'
		const totalLv = defs.reduce((sum, d) => sum + skillTree.getNodeLevel(activeHeroId, d.id), 0)
		const maxTotal = defs.reduce((sum, d) => sum + d.maxLv, 0)

		title.textContent = `🌟 CÂY KỸ NĂNG · ${hero.name.toUpperCase()}`
		ptBadge.textContent = `✦ Điểm kỹ năng: ${skillTree.getPoints()}`

		heroTabs.replaceChildren()
		HEROES.forEach((hr) => {
			const unlocked = equipment.isHeroUnlocked ? equipment.isHeroUnlocked(hr.id) : true
			const b = h('button', `blasp-htab ${hr.id === activeHeroId ? 'active' : ''}`)
			const av = document.createElement('img')
			av.src = hr.image
			av.alt = hr.name
			b.append(av, h('span', null, `${unlocked ? '' : '🔒 '}${hr.name}`))
			if (!unlocked) b.style.opacity = '0.58'
			b.addEventListener('click', () => {
				activeHeroId = hr.id
				selectedNodeId = 'root'
				statusNotice = ''
				draw()
			})
			heroTabs.append(b)
		})

		// Cột trái: Sơ đồ nhánh kỹ năng dọc từ trên xuống dạng hình thoi (diamond medallion)
		treePane.replaceChildren()
		const schoolHead = h('div', 'blasp-school-head')
		schoolHead.append(
			h('div', 'blasp-school-name', HERO_SCHOOL_NAMES[activeHeroId] || hero.name),
			h('div', 'blasp-school-lv', `Cấp nhánh: ${totalLv} / ${maxTotal}`)
		)

		const board = h('div', 'blasp-board')
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		svg.setAttribute('viewBox', '0 0 480 460')
		svg.classList.add('blasp-lines')

		const posOf = (def) => ({
			x: def.col === 0 ? 102 : def.col === 1 ? 240 : 378,
			y: def.row === 0 ? 74 : def.row === 1 ? 228 : 382,
		})

		defs.forEach((def) => {
			const p2 = posOf(def)
			def.require.forEach((reqId) => {
				const rDef = defs.find((x) => x.id === reqId)
				if (!rDef) return
				const p1 = posOf(rDef)
				const active = skillTree.getNodeLevel(activeHeroId, reqId) > 0
				const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
				line.setAttribute('x1', String(p1.x))
				line.setAttribute('y1', String(p1.y))
				line.setAttribute('x2', String(p2.x))
				line.setAttribute('y2', String(p2.y))
				line.setAttribute('stroke', active ? '#C9A24B' : '#3d455c')
				line.setAttribute('stroke-width', active ? '5' : '3.5')
				line.setAttribute('stroke-linecap', 'round')
				svg.appendChild(line)
			})
		})
		board.appendChild(svg)

		defs.forEach((def) => {
			const lv = skillTree.getNodeLevel(activeHeroId, def.id)
			const canUp = skillTree.canUpgrade(activeHeroId, def.id)
			const locked = lv === 0 && def.require.length > 0 && !def.require.some((r) => skillTree.getNodeLevel(activeHeroId, r) > 0)
			const isSel = def.id === selectedNodeId
			const pos = posOf(def)

			const wrap = h('button', `blasp-node ${lv > 0 ? 'unlocked' : ''} ${canUp ? 'can-up' : ''} ${locked ? 'locked' : ''} ${isSel ? 'selected' : ''}`)
			wrap.style.left = `${(pos.x / 480) * 100}%`
			wrap.style.top = `${(pos.y / 460) * 100}%`

			const diamond = h('div', 'blasp-diamond')
			const icon = document.createElement('img')
			icon.src = def.icon
			icon.alt = def.name
			diamond.append(icon)
			if (locked) diamond.append(h('span', 'blasp-lock', '🔒'))

			const lbl = h('div', 'blasp-node-lbl', def.name)
			const lvEl = h('div', 'blasp-node-lv', `${lv}/${def.maxLv}`)
			wrap.append(diamond, lbl, lvEl)

			wrap.addEventListener('click', () => {
				selectedNodeId = def.id
				statusNotice = ''
				draw()
			})
			wrap.addEventListener('dblclick', () => {
				selectedNodeId = def.id
				if (skillTree.upgrade(activeHeroId, def.id)) {
					statusNotice = `✅ Đã nâng ${def.name} lên cấp ${skillTree.getNodeLevel(activeHeroId, def.id)}!`
					draw()
				}
			})
			board.appendChild(wrap)
		})

		treePane.append(schoolHead, board)

		// Cột phải: Minh họa lớn + khung mô tả viền vàng đồng cổ kính + nút Nâng cấp lớn
		detailPane.replaceChildren()
		const selDef = defs.find((d) => d.id === selectedNodeId) || defs[0]
		const selLv = skillTree.getNodeLevel(activeHeroId, selDef.id)
		const canUp = skillTree.canUpgrade(activeHeroId, selDef.id)
		const reqNames = selDef.require.map((r) => defs.find((x) => x.id === r)?.name || r)
		const isReqMet = selDef.require.length === 0 || selDef.require.some((r) => skillTree.getNodeLevel(activeHeroId, r) > 0)

		const artStage = h('div', 'blasp-art-stage')
		const bgHero = document.createElement('img')
		bgHero.src = hero.image
		bgHero.alt = hero.name
		bgHero.className = 'blasp-art-hero'
		const skEmblem = h('div', 'blasp-emblem')
		const skImg = document.createElement('img')
		skImg.src = selDef.icon
		skImg.alt = selDef.name
		skEmblem.append(skImg)
		const skMeta = h('div', 'blasp-art-meta')
		skMeta.append(
			h('div', 'blasp-sel-name', selDef.name),
			h('div', 'blasp-sel-tier', `${HERO_SCHOOL_NAMES[activeHeroId] || hero.name} · Cấp ${selLv}/${selDef.maxLv}`)
		)
		artStage.append(bgHero, skEmblem, skMeta)

		const descBox = h('div', 'blasp-desc-box')
		const descRule = h('div', 'blasp-desc-rule')
		const descContent = h('div', 'blasp-desc-content')
		descContent.append(
			h('div', 'blasp-eff', `Hiệu ứng: ${selDef.desc}`),
			h('div', 'blasp-lore', selDef.lore ? `“${selDef.lore}”` : 'Bí kíp gia truyền tăng cường nội lực tu tiên.')
		)
		const isQuestLocked = Boolean(selDef.questUnlock && !skillTree.isQuestSkillUnlocked(selDef.questUnlock))
		const questLockLabel = selDef.questUnlock === 'hn_palace_done' ? 'Cung Điện Dưới Trăng' : 'Bí Mật Sau Rừng Trúc'
		if (selLv >= selDef.maxLv) {
			descContent.append(h('div', 'blasp-cond ok', '✦ Kỹ năng đã tu luyện tới đỉnh phong!'))
		} else if (isQuestLocked) {
			descContent.append(h('div', 'blasp-cond warn', `🔒 Hoàn thành ${questLockLabel} để mở khóa`))
		} else if (!isReqMet) {
			descContent.append(h('div', 'blasp-cond warn', `🔒 Yêu cầu mở trước: ${reqNames.join(' hoặc ')}`))
		} else if (skillTree.getPoints() <= 0) {
			descContent.append(h('div', 'blasp-cond warn', '⚠ Chưa đủ Điểm kỹ năng — lên cấp để nhận thêm!'))
		} else {
			descContent.append(h('div', 'blasp-cond ready', `✦ Sẵn sàng nâng lên Cấp ${selLv + 1}/${selDef.maxLv} (tốn 1 điểm)`))
		}
		descBox.append(descContent, descRule)

		const upBtn = h('button', `blasp-up-btn ${canUp ? 'ready' : ''}`)
		if (selLv >= selDef.maxLv) {
			upBtn.textContent = '✓ Đã đạt cấp tối đa'
			upBtn.disabled = true
		} else if (isQuestLocked) {
			upBtn.textContent = `🔒 Cần hoàn thành ${questLockLabel}`
			upBtn.disabled = true
		} else if (!isReqMet) {
			upBtn.textContent = '🔒 Cần mở kỹ năng trước'
			upBtn.disabled = true
		} else if (skillTree.getPoints() <= 0) {
			upBtn.textContent = 'Thiếu Điểm kỹ năng'
			upBtn.disabled = true
		} else {
			upBtn.textContent = `⬆ Nâng Cấp Kỹ Năng (1 điểm)`
			upBtn.addEventListener('click', () => {
				if (skillTree.upgrade(activeHeroId, selDef.id)) {
					statusNotice = `✅ Đã nâng ${selDef.name} (${hero.name}) lên Cấp ${skillTree.getNodeLevel(activeHeroId, selDef.id)}!`
					draw()
				}
			})
		}

		const noticeEl = h('div', 'blasp-notice', statusNotice || 'Chọn một ô hình thoi bên trái để xem chi tiết nhánh kỹ năng.')
		detailPane.append(artStage, descBox, upBtn, noticeEl)
	}

	draw()
	modal.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	pushModal('skilltree', closeModal, () => modal.isConnected)
	modal.append(head, heroTabs, body)
	root.append(modal)
}

export function showLevelUpModal(root, levelUpInfo, hero) {
	if (!levelUpInfo) return
	root.querySelector('.lvlup-modal')?.remove()
	const ov = h('div', 'overlay lvlup-modal')
	const close = () => {
		if (!ov.isConnected) return
		ov.remove()
		popModal('levelup')
	}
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
	btn.addEventListener('click', close)
	card.append(badge, img, stats, btn)
	ov.append(card)
	pushModal('levelup', close, () => ov.isConnected)
	root.append(ov)
}

export function openReviveReviewModal(root, wrongWords = [], onSuccess) {
	root.querySelector('.revive-modal')?.remove()
	let pool = [...wrongWords].slice(0, 3)
	if (pool.length === 0) {
		pool = getAllWordsLocal().slice(0, 3)
	}
	const ov = h('div', 'overlay revive-modal')
	const close = () => {
		if (!ov.isConnected) return
		ov.remove()
		popModal('revive')
	}
	const card = h('div', 'pop-card lose')
	const badge = h('div', 'pop-badge lose', 'ÔN TỪ SAI HỒI SINH')
	const body = h('div', 'pop-box')
	const optsWrap = h('div', 'rev-opts')
	const msg = h('div', 'rev-msg', '')
	let idx = 0

	const renderQ = () => {
		if (idx >= pool.length) {
			close()
			onSuccess?.()
			return
		}
		const w = pool[idx]
		const distractors = sampleWithoutReplacement(
			getAllWordsLocal().filter((x) => x.en.toLowerCase() !== w.en.toLowerCase() && x.vi !== w.vi),
			3
		)
		const choices = shuffleInPlace([w, ...distractors])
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
				const ok = c.en === w.en
				storage.recordAnswer(w, ok)
				leitner.record(w, ok)
				if (ok) {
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

	const cancel = h('button', 'back-sm', 'Đóng [Esc]')
	cancel.addEventListener('click', close)
	card.append(badge, body, optsWrap, msg, cancel)
	ov.append(card)
	pushModal('revive', close, () => ov.isConnected)
	root.append(ov)
	renderQ()
}
