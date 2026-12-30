import { MONSTERS, ELEMENT_COUNTER } from '../data/monsters'
import { HEROES } from '../characters'
import { VOCAB, LEVELS, loadCustom, saveCustom, parseCustom } from '../vocab'
import storage from '../storage'
import { speak, speakSlow } from '../speech'
import equipment, { EQUIP_SLOTS } from '../equipment'
import skillTree from '../skillTree'
import progress from '../progress'
import pets from '../pets'
import { renderSkillTreeModal } from './progressionScreens'
import { storyProgress } from './cutscenes'
import { pushModal, popModal } from './modalManager'

const SLOT_SVGS = {
	mu: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 15c0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M2 15h20v2H2z"/><circle cx="12" cy="5.5" r="1.5"/></svg>',
	ao: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 4l4 2.5L16 4l4 3-2.5 3.5L16 9v11H8V9l-1.5 1.5L4 7z"/></svg>',
	quan: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4h12l1 16h-5l-2-9-2 9H5z"/></svg>',
	giay: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 6h6v7l6 2.5c1.5.6 2 1.5 2 3H5z"/></svg>',
	vu_khi: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 4l-9 9M14 4h5v5M5 19l4-4M7 13l4 4M4 20l2.5-2.5"/></svg>',
	nhan: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="14" r="6"/><path d="M9.5 6.5L12 4l2.5 2.5L12 8.5z"/></svg>',
	ngoc_boi: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v3"/><rect x="8" y="6" width="8" height="10" rx="4"/><path d="M12 16v5M9.5 19.5l2.5-2 2.5 2"/></svg>',
	canh: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19c-4-2-8-6-9-13 4 1 7 3 9 6 2-3 5-5 9-6-1 7-5 11-9 13z"/></svg>',
}

const ELEM_META = {
	Hỏa: { icon: '🔥', color: '#fb923c' },
	Băng: { icon: '❄️', color: '#7dd3fc' },
	Lôi: { icon: '⚡', color: '#fde047' },
	Độc: { icon: '☠️', color: '#86efac' },
	Kiếm: { icon: '⚔️', color: '#e2e8f0' },
}

const COUNTERED_BY = {
	Hỏa: 'Độc',
	Băng: 'Hỏa',
	Lôi: 'Băng',
	Độc: 'Lôi',
}

const norm = (s) => String(s || '').trim().toLowerCase()

function getCodexVocabWords() {
	const map = new Map()
	for (const L of LEVELS) {
		for (const w of VOCAB[L.id] || []) map.set(norm(w.en), { ...w, group: L.id })
	}
	for (const w of loadCustom()) map.set(norm(w.en), { ...w, group: 'custom' })
	return [...map.values()]
}

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

// =========================================================================
// 1. TÚI ĐỒ [I], ĐỘI HÌNH & PET — bố cục cuốn sổ mở đôi kiểu Moonlighter
// =========================================================================
export function renderBagModal(root, onClose = null, onEquipChanged = null) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal ml-overlay')

	let activeHeroId = HEROES[0].id
	let activeTab = 'all'
	let selectedItem = null

	const closeModal = () => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('bag')
		onClose?.()
	}

	const bookWrap = h('div', 'ml-book-wrap')
	const book = h('div', 'ml-book')
	const ribbon = h('div', 'ml-ribbon')
	ribbon.setAttribute('aria-hidden', 'true')

	// Cạnh trên cuốn sổ: Thanh 2 hàng — Hàng 1: Tiêu đề + Menu chuyển nhanh thống nhất; Hàng 2: 5 nhân vật đầy đủ tên
	const partyBar = h('div', 'ml-party-bar')
	const partyTop = h('div', 'ml-party-top')
	const partyTitle = h('div', 'ml-party-title', '👥 Đội hình ra trận')
	const partyList = h('div', 'ml-party-list')
	const partyActions = h('div', 'ml-party-actions')
	const navBag = h('button', 'ml-top-btn active', '🎒 Hành trang [I]')
	const navSkill = h('button', 'ml-top-btn', '🌟 Kỹ năng [K]')
	navSkill.addEventListener('click', () => {
		modal.remove()
		popModal('bag')
		renderSkillTreeModal(root, activeHeroId, onClose)
	})
	const navCraft = h('button', 'ml-top-btn', '⚒ Chế tạo [C]')
	navCraft.addEventListener('click', () => {
		closeModal()
		window.__kktvOpenModal?.('craft')
	})
	const navMap = h('button', 'ml-top-btn', '🗺 Bản đồ [M]')
	navMap.addEventListener('click', () => {
		closeModal()
		window.__kktvOpenModal?.('worldmap')
	})
	const closeBtn = h('button', 'ml-top-btn close', '✕ Đóng [Esc]')
	closeBtn.addEventListener('click', (ev) => { ev.stopPropagation(); closeModal() })
	partyActions.append(navBag, navSkill, navCraft, navMap, closeBtn)
	partyTop.append(partyTitle, partyActions)
	partyBar.append(partyTop, partyList)

	const pages = h('div', 'ml-pages')

	// Trang trái: Hành trang (5 tab lọc + lưới + chi tiết & nút Mặc/Tháo)
	const leftPage = h('div', 'ml-page ml-page-left')
	const leftHead = h('div', 'ml-page-head', '🎒 Hành Trang')
	const tabs = h('div', 'ml-tabs')
	const grid = h('div', 'ml-grid')
	const detail = h('div', 'ml-detail')
	leftPage.append(leftHead, tabs, grid, detail)

	// Trang phải: Sân khấu nhân vật + 8 ô trang bị + Linh Thú Đồng Hành (Pet)
	const rightPage = h('div', 'ml-page ml-page-right')
	const rightHead = h('div', 'ml-page-head', '⚔ Trang Bị Nhân Vật')
	const equipStage = h('div', 'ml-stage')
	const petBox = h('div', 'ml-petbox')
	rightPage.append(rightHead, equipStage, petBox)

	// Thẻ đánh dấu sách thò ra mép phải: Chỉ số & Lực chiến + so sánh tăng/giảm xanh-đỏ
	const bookmark = h('div', 'ml-bookmark')

	pages.append(leftPage, ribbon, rightPage)
	book.append(partyBar, pages)
	bookWrap.append(book, bookmark)

	const statLabelMap = { hp: 'HP', atk: 'Công', def: 'Thủ', crit: 'Chí mạng', spd: 'Tốc' }

	const renderAll = () => {
		const hero = HEROES.find((x) => x.id === activeHeroId) || HEROES[0]
		const eqB = equipment.getHeroEquipBonus(activeHeroId)
		const skB = skillTree.getHeroBonus(activeHeroId)
		const pgB = progress.bonus()
		const vis = equipment.getHeroVisual(activeHeroId)
		const partyIds = equipment.getActivePartyIds()
		partyTitle.textContent = `Đội hình (${partyIds.length}/4)`

		// Thanh chọn 5 nhân vật cạnh trên
		partyList.replaceChildren()
		HEROES.forEach((hr) => {
			const inTeam = partyIds.includes(hr.id)
			const card = h('div', `ml-pcard ${hr.id === activeHeroId ? 'active' : ''}`)
			const av = document.createElement('img')
			av.src = hr.image
			av.alt = hr.name
			const info = h('div', 'ml-pinfo')
			info.append(
				h('div', 'ml-pname', hr.name),
				h('span', `ml-ptag ${inTeam ? 'in' : 'bench'}`, inTeam ? 'Ra trận' : 'Dự bị')
			)
			const tBtn = h('button', 'ml-ptoggle', inTeam ? 'Nghỉ' : 'Chọn')
			tBtn.title = inTeam ? 'Cho vào dự bị' : 'Đưa vào đội hình 4 người'
			tBtn.addEventListener('click', (ev) => {
				ev.stopPropagation()
				equipment.togglePartyMember(hr.id)
				onEquipChanged?.()
				renderAll()
			})
			card.addEventListener('click', () => {
				activeHeroId = hr.id
				selectedItem = null
				renderAll()
			})
			card.append(av, info, tBtn)
			partyList.append(card)
		})

		// 8 ô trang bị bao quanh nhân vật (4 trái + 4 phải)
		const leftCol = h('div', 'ml-slots-col')
		const rightCol = h('div', 'ml-slots-col')
		EQUIP_SLOTS.forEach((sl) => {
			const def = equipment.getEquippedItemDef(activeHeroId, sl.id)
			const isSelSlot = selectedItem?.isEquipped && selectedItem?.equippedSlot === sl.id
			const btn = h('button', `ml-slot ${def ? `r-${def.rarity.replace(/\s+/g, '')}` : ''} ${isSelSlot ? 'sel' : ''}`)
			if (def) {
				const img = document.createElement('img')
				img.src = def.icon
				img.alt = def.name
				btn.append(img, h('span', 'ml-slot-lbl', def.name))
				btn.title = `${sl.label}: ${def.name} (Bấm để xem/tháo)`
				btn.addEventListener('click', () => {
					selectedItem = { ...def, isEquipped: true, equippedSlot: sl.id }
					renderAll()
				})
			} else {
				const fallback = h('div', 'eq-slot-svg')
				fallback.innerHTML = SLOT_SVGS[sl.id] || ''
				btn.append(fallback, h('span', 'ml-slot-empty', sl.label))
			}
			;(sl.side === 'left' ? leftCol : rightCol).append(btn)
		})

		const preview = h('div', 'ml-preview')
		const layers = equipment.getHeroEquipVisualLayers(activeHeroId)
		const pImg = document.createElement('img')
		pImg.src = hero.image
		pImg.alt = hero.name
		pImg.className = 'ml-hero-img'

		const eqStageImgs = []
		if (layers.canh) {
			const wing = document.createElement('img')
			wing.src = layers.canh.icon
			wing.alt = layers.canh.name
			wing.className = 'eq-layer-wing'
			eqStageImgs.push(wing)
		}
		if (layers.mu) {
			const hat = document.createElement('img')
			hat.src = layers.mu.icon
			hat.alt = layers.mu.name
			hat.className = 'eq-layer-hat'
			eqStageImgs.push(hat)
		}
		if (layers.vu_khi) {
			const weap = document.createElement('img')
			weap.src = layers.vu_khi.icon
			weap.alt = layers.vu_khi.name
			weap.className = 'eq-layer-weapon'
			eqStageImgs.push(weap)
		}
		if (layers.ao) {
			const arm = document.createElement('img')
			arm.src = layers.ao.icon
			arm.alt = layers.ao.name
			arm.className = 'eq-layer-armor'
			eqStageImgs.push(arm)
		}
		const portraitWrap = h('div', 'ml-portrait-wrap')
		portraitWrap.append(...eqStageImgs, pImg)
		preview.append(
			h('div', 'ml-hero-name', `${hero.name} · Cấp ${progress.level()}`),
			portraitWrap,
			h('div', 'ml-hero-gear', `${vis.armorName || 'Thường phục'} · ${vis.weaponName || 'Chưa vũ khí'}`)
		)
		equipStage.replaceChildren(leftCol, preview, rightCol)

		// Linh Thú Đồng Hành (Pet)
		const activePetId = pets.getActivePetId()
		const petHead = h('div', 'ml-pethead', '🐾 Linh Thú Đồng Hành')
		const petGrid = h('div', 'ml-petgrid')
		pets.getAllPets().forEach((pt) => {
			const isOn = activePetId === pt.id
			const card = h('button', `ml-petcard ${isOn ? 'active' : ''}`)
			card.title = `${pt.title}: ${pt.bonusText}`
			const icon = h('div', 'ml-peticon')
			icon.style.backgroundImage = `url("${pt.path}")`
			card.append(icon, h('div', 'ml-petname', pt.name), h('div', 'ml-petstate', isOn ? 'Đang theo' : 'Gọi ra'))
			card.addEventListener('click', () => {
				pets.setActivePet(isOn ? null : pt.id)
				onEquipChanged?.()
				renderAll()
			})
			petGrid.append(card)
		})
		const curPetDef = pets.getActivePetDef()
		const petHint = h('div', 'ml-pethint', curPetDef ? `${curPetDef.name}: ${curPetDef.bonusText}` : 'Đang cất linh thú — bấm để gọi ra đồng hành.')
		petBox.replaceChildren(petHead, petGrid, petHint)

		// 5 Tab lọc ba lô
		const filterDefs = [
			['all', 'Tất cả'],
			['trang_bi', 'Trang bị'],
			['thuoc', 'Thuốc'],
			['nguyen_lieu', 'Nguyên liệu'],
			['nhiem_vu', 'Nhiệm vụ'],
		]
		tabs.replaceChildren()
		filterDefs.forEach(([k, lbl]) => {
			const tb = h('button', `ml-tab ${activeTab === k ? 'active' : ''}`, lbl)
			tb.addEventListener('click', () => {
				activeTab = k
				renderAll()
			})
			tabs.append(tb)
		})

		// Lưới ba lô 5 cột
		grid.replaceChildren()
		const entries = equipment.getBagEntries().filter((it) => activeTab === 'all' || it.group === activeTab)
		entries.forEach((it) => {
			const rCls = `r-${it.rarity.replace(/\s+/g, '')}`
			const card = h('button', `ml-item ${rCls} ${selectedItem?.id === it.id && !selectedItem?.isEquipped ? 'sel' : ''}`)
			const img = document.createElement('img')
			img.src = it.icon
			img.alt = it.name
			card.append(img, h('span', 'ml-qty', `x${it.qty}`))
			card.title = `${it.name} (${it.rarity})`
			card.addEventListener('click', () => {
				selectedItem = { ...it, isEquipped: false }
				renderAll()
			})
			grid.append(card)
		})
		const pad = Math.max(0, 20 - entries.length)
		for (let i = 0; i < pad; i++) grid.append(h('div', 'ml-item empty'))

		// Thẻ đánh dấu sách thò ra mép phải: Chỉ số & Lực chiến + so sánh xanh-đỏ
		const totalHp = Math.round((hero.hp || 100) + eqB.hp + skB.hp + (pgB.hp || 0))
		const totalAtk = Math.round(((hero.attack || 20) + eqB.atk + skB.atk + (pgB.atk || 0)) * (1 + skB.atkPct))
		const totalDef = Math.round(eqB.def + skB.def)
		const totalCrit = Math.round(8 + eqB.crit + skB.crit)
		const totalSpd = Math.round((hero.speed || 100) + eqB.spd + skB.spd)
		const power = Math.round(totalHp * 3 + totalAtk * 20 + totalDef * 15 + totalCrit * 30 + totalSpd * 10)
		const cmpDiff = selectedItem?.slot && !selectedItem?.isEquipped
			? equipment.compareItem(activeHeroId, selectedItem)
			: {}

		bookmark.replaceChildren()
		const bmTop = h('div', 'ml-bm-top')
		bmTop.append(h('div', 'ml-bm-lbl', 'LỰC CHIẾN'), h('div', 'ml-bm-power', `⚔ ${power.toLocaleString('vi-VN')}`))
		bookmark.append(bmTop)
		const statRows = [
			['hp', '♥ HP', `${totalHp}`],
			['atk', '⚔ Công', `${totalAtk}`],
			['def', '🛡 Thủ', `${totalDef}`],
			['spd', '⚡ Tốc', `${totalSpd}`],
			['crit', '✦ Chí mạng', `${totalCrit}%`],
		]
		statRows.forEach(([k, label, val]) => {
			const row = h('div', 'ml-bm-stat')
			const left = h('span', 'ml-bm-slabel', label)
			const right = h('div', 'ml-bm-sval-wrap')
			right.append(h('span', 'ml-bm-sval', val))
			const d = cmpDiff[k]
			if (d) {
				right.append(h('span', `ml-bm-diff ${d > 0 ? 'up' : 'down'}`, `${d > 0 ? '+' : ''}${d}${k === 'crit' ? '%' : ''}`))
			}
			row.append(left, right)
			bookmark.append(row)
		})
		const bmNote = h('div', 'ml-bm-note', selectedItem?.slot && !selectedItem?.isEquipped ? `Đang so với: ${selectedItem.name}` : 'Chọn đồ trong ba lô để so sánh')
		bookmark.append(bmNote)

		renderDetail()
	}

	const renderDetail = () => {
		detail.replaceChildren()
		if (!selectedItem) {
			detail.append(h('div', 'ml-det-empty', 'Chọn một món đồ trong Ba lô hoặc ô Trang bị để xem chỉ số, so sánh và Mặc/Tháo.'))
			return
		}
		const it = selectedItem
		const top = h('div', 'ml-det-top')
		top.append(h('b', null, it.name), h('span', `ml-rar r-${it.rarity.replace(/\s+/g, '')}`, it.rarity))
		detail.append(top)

		const statParts = Object.entries(it.stats || {})
			.filter(([, v]) => v)
			.map(([k, v]) => `+${v}${k === 'crit' ? '%' : ''} ${statLabelMap[k] || k}`)
		detail.append(h('div', 'ml-det-desc', statParts.length ? statParts.join(' · ') : (it.desc || 'Vật phẩm tu tiên')))

		const actRow = h('div', 'ml-det-act')
		if (it.isEquipped) {
			const unBtn = h('button', 'btn alt', 'Tháo trang bị')
			unBtn.addEventListener('click', () => {
				equipment.unequip(activeHeroId, it.equippedSlot)
				selectedItem = null
				onEquipChanged?.()
				renderAll()
			})
			actRow.append(unBtn)
		} else if (it.slot) {
			const eqBtn = h('button', 'btn primary', `Mặc (${EQUIP_SLOTS.find((s) => s.id === it.slot)?.label || it.slot})`)
			eqBtn.addEventListener('click', () => {
				equipment.equip(activeHeroId, it.id)
				selectedItem = null
				onEquipChanged?.()
				renderAll()
			})
			actRow.append(eqBtn)
		}
		detail.append(actRow)
	}

	renderAll()
	modal.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	pushModal('bag', closeModal, () => modal.isConnected)
	modal.append(bookWrap)
	root.append(modal)
}

// =========================================================================
// 2. SỔ QUÁI & SỔ TỪ VỰNG — Bách Khoa Toàn Thư kiểu Wargroove Codex
// =========================================================================
export function renderBestiaryModal(root, onChallenge = null, opts = {}) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal codex-modal')

	const onClose = opts.onClose || null
	const onVocabChange = opts.onVocabChange || null
	let activeTab = opts.initialTab || 'all'
	let selectedMonsterId = null
	let selectedWordEn = null
	let vocabSearch = ''
	let vocabFilter = ''
	let vocabInputDraft = ''

	const closeModal = () => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('codex')
		onClose?.()
	}

	const topBar = h('div', 'cx-topbar')
	const brand = h('div', 'cx-brand', '📖 BÁCH KHOA CỔ NGỮ')
	const tabRow = h('div', 'cx-tabs')
	const closeBtn = h('button', 'cx-close', '✕ Đóng [Esc]')
	closeBtn.addEventListener('click', closeModal)
	topBar.append(brand, tabRow, closeBtn)

	const body = h('div', 'cx-body')
	const listCol = h('div', 'cx-list-col')
	const midCol = h('div', 'cx-mid-col')
	const rightCol = h('div', 'cx-right-col')
	body.append(listCol, midCol, rightCol)

	const tabs = [
		['all', 'Tất cả (100)'],
		['truc_lam', 'Trúc Lâm (5–15 · Linh thảo, Gỗ linh)'],
		['tang_kinh_cac', 'Tàng Kinh Các (15–25 · Thủy tinh, Ngọc nguyệt)'],
		['tuyet_son', 'Tuyết Sơn (25–35 · Hàn thiết, Băng tinh)'],
		['ma_vuc', 'Ma Vực (35–50 · Ma tinh, Hồn thạch)'],
		['thien_gioi', 'Thiên Giới (50+ · Thiên tinh, Cổ văn)'],
		['vocab', '📚 Sổ Từ Vựng'],
	]

	const renderTabs = () => {
		tabRow.replaceChildren()
		tabs.forEach(([k, lbl]) => {
			const b = h('button', `cx-tab ${activeTab === k ? 'active' : ''}`, lbl)
			b.addEventListener('click', () => {
				activeTab = k
				renderContent()
			})
			tabRow.append(b)
		})
	}

	const buildElementChart = (elem) => {
		const box = h('div', 'cx-elem-box')
		box.append(h('div', 'cx-elem-title', 'VÒNG KHẮC HỆ (×1.3 SÁT THƯƠNG)'))
		const ring = h('div', 'cx-elem-ring')
		;['Hỏa', 'Băng', 'Lôi', 'Độc'].forEach((el, idx) => {
			const meta = ELEM_META[el]
			const isSelf = el === elem
			const isWeakTo = elem && COUNTERED_BY[elem] === el
			const isStrongVs = elem && ELEMENT_COUNTER[elem] === el
			const cls = isSelf ? 'self' : isWeakTo ? 'weak' : isStrongVs ? 'strong' : ''
			const chip = h('span', `cx-el-chip ${cls}`, `${meta.icon} ${el}`)
			ring.append(chip)
			if (idx < 3) ring.append(h('span', 'cx-el-arrow', '>'))
		})
		box.append(ring)
		if (elem === 'Kiếm') {
			box.append(h('div', 'cx-elem-note', '⚔️ Kiếm là hệ trung lập — không bị khắc chế và không khắc hệ.'))
		} else {
			const strong = ELEMENT_COUNTER[elem]
			const weak = COUNTERED_BY[elem]
			box.append(
				h('div', 'cx-elem-note', `Khắc: ${ELEM_META[strong]?.icon || ''} ${strong} (+30%) · Bị khắc bởi: ${ELEM_META[weak]?.icon || ''} ${weak} (+30%)`)
			)
		}
		return box
	}

	const renderMonsters = () => {
		const list = activeTab === 'all' ? MONSTERS : MONSTERS.filter((m) => m.zone === activeTab)
		if (!list.length) return
		let idx = list.findIndex((m) => m.id === selectedMonsterId)
		if (idx < 0) {
			// Ưu tiên chọn con đã gặp đầu tiên nếu có
			const seenIdx = list.findIndex((m) => storyProgress.isMonsterSeen(m.id) || storyProgress.isMonsterSeen(m.name))
			idx = seenIdx >= 0 ? seenIdx : 0
			selectedMonsterId = list[idx].id
		}
		const m = list[idx]
		const seen = storyProgress.isMonsterSeen(m.id) || storyProgress.isMonsterSeen(m.name)

		// Cột trái: Danh sách dọc có icon nhỏ
		listCol.replaceChildren()
		const listWrap = h('div', 'cx-vlist')
		list.forEach((it) => {
			const itSeen = storyProgress.isMonsterSeen(it.id) || storyProgress.isMonsterSeen(it.name)
			const row = h('button', `cx-vrow ${it.id === m.id ? 'active' : ''}`)
			const im = document.createElement('img')
			im.src = it.hdSprite || it.sprite
			im.alt = itSeen ? it.name : '???'
			if (!itSeen) im.style.filter = 'brightness(0) opacity(0.55)'
			const txt = h('div', 'cx-vrow-txt')
			txt.append(
				h('div', 'cx-vrow-name', `${it.isBoss ? '👑 ' : ''}${itSeen ? it.name : '???'}`),
				h('div', 'cx-vrow-sub', `${ELEM_META[it.element]?.icon || ''} ${it.element} · ${it.zoneName}`)
			)
			row.append(im, txt)
			row.addEventListener('click', () => {
				selectedMonsterId = it.id
				renderMonsters()
			})
			listWrap.append(row)
		})
		listCol.append(listWrap)

		// Cột giữa: Mô tả & chỉ số + nút Khiêu chiến + điều hướng mục X/Y
		midCol.replaceChildren()
		const title = h('div', 'cx-entry-title', `${m.isBoss ? '👑 ' : ''}${seen ? m.name : '??? — Chưa chạm trán'}`)
		const tags = h('div', 'cx-entry-tags')
		tags.append(
			h('span', 'cx-badge zone', `📍 ${m.zoneName}`),
			h('span', 'cx-badge elem', `${ELEM_META[m.element]?.icon || ''} Hệ ${m.element}`),
			h('span', `cx-badge ${m.isBoss ? 'boss' : 'normal'}`, m.isBoss ? 'BOSS TRẤN GIỮ' : `Cấp ${m.tier}`)
		)

		const desc = h(
			'div',
			'cx-entry-desc',
			seen
				? m.isBoss
					? `${m.name} trấn giữ ấn ký Cổ Ngữ tại ${m.zoneName}. Khi máu giảm xuống dưới 50%, Boss sẽ dựng Khiên Cổ Ngữ giảm 70% sát thương — hãy trả lời đúng câu hỏi phá khiên để lật ngược thế trận!`
					: `Loài yêu vật sinh sống tại ${m.zoneName}, thường xuất hiện theo nhóm tuần tra. Tận dụng chiêu khắc hệ ${COUNTERED_BY[m.element] || 'Kiếm'} để gây thêm 30% sát thương và giữ chuỗi đúng 3 câu liên tiếp để hồi thêm Linh Khí.`
				: `Thông tin về loài yêu vật này tại ${m.zoneName} vẫn còn chìm trong sương mù. Hãy tiến vào vùng đất tương ứng để chạm trán và ghi chép vào Bách Khoa!`
		)

		const stats = h('div', 'cx-stat-grid')
		stats.append(
			h('div', 'cx-stat-cell', seen ? `♥ Sinh lực (HP): ${m.hp}` : '♥ Sinh lực (HP): ???'),
			h('div', 'cx-stat-cell', seen ? `⚔ Tấn công: ${m.attack}` : '⚔ Tấn công: ???'),
			h('div', 'cx-stat-cell', seen ? `⚡ Tốc độ: ${m.speed}` : '⚡ Tốc độ: ???'),
			h('div', 'cx-stat-cell', seen ? `✨ Tuyệt chiêu: ${m.skillName}` : '✨ Tuyệt chiêu: ???'),
			h('div', 'cx-stat-cell', `⭐ Thưởng: +${m.expReward} KN`),
			h('div', 'cx-stat-cell', `💎 Linh thạch: +${m.stoneReward}`)
		)

		const actRow = h('div', 'cx-act-row')
		if (seen && onChallenge) {
			const fightBtn = h('button', 'btn primary cx-fight-btn', `⚔ Khiêu Chiến ${m.name}`)
			fightBtn.addEventListener('click', () => {
				closeModal()
				onChallenge(m)
			})
			actRow.append(fightBtn)
		}

		const navRow = h('div', 'cx-nav-row')
		const prevBtn = h('button', 'cx-nav-btn', '◀ Trước')
		prevBtn.addEventListener('click', () => {
			selectedMonsterId = list[(idx - 1 + list.length) % list.length].id
			renderMonsters()
		})
		const nextBtn = h('button', 'cx-nav-btn', 'Sau ▶')
		nextBtn.addEventListener('click', () => {
			selectedMonsterId = list[(idx + 1) % list.length].id
			renderMonsters()
		})
		navRow.append(prevBtn, h('span', 'cx-nav-count', `Mục ${idx + 1} / ${list.length}`), nextBtn)

		midCol.append(title, tags, desc, stats, actRow, navRow)

		// Cột phải: Sprite lớn đứng trên nền địa hình thật + biểu tượng khắc hệ
		rightCol.replaceChildren()
		const stage = h('div', 'cx-stage')
		stage.style.backgroundImage = `linear-gradient(180deg, rgba(16,19,30,0.22), rgba(16,19,30,0.72)), url("assets/maps/backgrounds/${m.zone}_bg.webp")`
		const ground = h('div', 'cx-stage-ground')
		const sp = document.createElement('img')
		sp.src = m.hdSprite || m.sprite
		sp.alt = seen ? m.name : '???'
		sp.className = `cx-stage-sprite ${seen ? '' : 'silhouette'} ${m.isBoss ? 'boss' : ''}`
		stage.append(ground, sp)
		if (!seen) stage.append(h('div', 'cx-sil-mark', '?'))
		stage.append(h('div', 'cx-stage-cap', m.zoneName))
		rightCol.append(stage, buildElementChart(m.element))
	}

	const renderVocab = () => {
		const all = getCodexVocabWords()
		const q = norm(vocabSearch)
		const wrongSet = new Set(storage.getWrongList().map((w) => norm(w.en)))
		const rows = all.filter(
			(w) =>
				(!q || norm(w.en).includes(q) || norm(w.vi).includes(q)) &&
				(!vocabFilter || (vocabFilter === 'wrong' ? wrongSet.has(norm(w.en)) : w.group === vocabFilter))
		)
		let idx = rows.findIndex((w) => norm(w.en) === norm(selectedWordEn))
		if (idx < 0) {
			idx = 0
			selectedWordEn = rows[0]?.en || null
		}
		const cur = rows[idx] || null

		// Cột trái: Tìm kiếm + Lọc + Danh sách dọc từ vựng
		listCol.replaceChildren()
		const ctrl = h('div', 'cx-vctrl')
		const search = document.createElement('input')
		search.type = 'text'
		search.className = 'cx-input'
		search.placeholder = 'Tìm Anh / Việt...'
		search.value = vocabSearch
		search.addEventListener('input', () => {
			vocabSearch = search.value
			renderVocab()
			const nextIn = listCol.querySelector('.cx-input')
			if (nextIn) {
				nextIn.focus()
				nextIn.setSelectionRange(nextIn.value.length, nextIn.value.length)
			}
		})
		const filter = document.createElement('select')
		filter.className = 'cx-select'
		;[
			['', 'Tất cả nhóm'],
			...LEVELS.map((l) => [l.id, l.label.split(' ')[0]]),
			['custom', 'Từ của bạn'],
			['wrong', 'Hay sai'],
		].forEach(([val, lbl]) => {
			const op = document.createElement('option')
			op.value = val
			op.textContent = lbl
			if (val === vocabFilter) op.selected = true
			filter.append(op)
		})
		filter.addEventListener('change', () => {
			vocabFilter = filter.value
			renderVocab()
		})
		ctrl.append(search, filter)

		const vlist = h('div', 'cx-vlist')
		rows.slice(0, 120).forEach((w) => {
			const isMast = storage.isMastered(w.en)
			const isWr = wrongSet.has(norm(w.en))
			const row = h('button', `cx-vrow ${cur && norm(w.en) === norm(cur.en) ? 'active' : ''}`)
			const icon = h('span', 'cx-wicon', isMast ? '✅' : isWr ? '🔥' : '📖')
			const txt = h('div', 'cx-vrow-txt')
			txt.append(h('div', 'cx-vrow-name', w.en), h('div', 'cx-vrow-sub', w.vi))
			row.append(icon, txt)
			row.addEventListener('click', () => {
				selectedWordEn = w.en
				renderVocab()
			})
			vlist.append(row)
		})
		listCol.append(ctrl, vlist)

		// Cột giữa: Chi tiết từ + thêm/sửa/xóa từ của bạn
		midCol.replaceChildren()
		if (cur) {
			const st = storage.getWordStats(cur.en)
			const wordHead = h('div', 'cx-entry-title', cur.en)
			const subRow = h('div', 'cx-entry-tags')
			if (cur.ipa) subRow.append(h('span', 'cx-badge elem', cur.ipa))
			if (cur.pos) subRow.append(h('span', 'cx-badge zone', cur.pos))
			subRow.append(h('span', 'cx-badge normal', cur.group === 'custom' ? 'Từ của bạn' : cur.group))
			const spBtn = h('button', 'cx-speak-btn', '🔊 Nghe phát âm')
			spBtn.addEventListener('click', () => speak(cur.en))
			const spSlowBtn = h('button', 'cx-speak-btn', '🐢 0.7x')
			spSlowBtn.addEventListener('click', () => speakSlow(cur.en))
			subRow.append(spBtn, spSlowBtn)

			const meaning = h('div', 'cx-word-vi', `Nghĩa: ${cur.vi}`)
			const statLine = h('div', 'cx-stat-grid')
			statLine.append(
				h('div', 'cx-stat-cell', `✅ Đúng: ${st.right}`),
				h('div', 'cx-stat-cell', `❌ Sai: ${st.wrong}`),
				h('div', 'cx-stat-cell', storage.isMastered(cur.en) ? '🌟 Đã thành thạo' : '📖 Đang tu luyện')
			)
			midCol.append(wordHead, subRow, meaning, statLine)

			if (cur.group === 'custom') {
				const cRow = h('div', 'cx-act-row')
				const editBtn = h('button', 'cx-nav-btn', '✏ Sửa từ này')
				editBtn.addEventListener('click', () => {
					vocabInputDraft = `${cur.en} - ${cur.vi}`
					renderVocab()
				})
				const delBtn = h('button', 'cx-nav-btn danger', '🗑 Xóa từ')
				delBtn.addEventListener('click', () => {
					const next = loadCustom().filter((c) => norm(c.en) !== norm(cur.en))
					saveCustom(next)
					onVocabChange?.(next)
					selectedWordEn = null
					renderVocab()
				})
				cRow.append(editBtn, delBtn)
				midCol.append(cRow)
			}
		} else {
			midCol.append(h('div', 'cx-entry-desc', 'Không tìm thấy từ phù hợp với bộ lọc hiện tại.'))
		}

		// Form thêm / sửa từ nhanh (giữ đủ tính năng của Tàng Kinh Các cũ)
		const addForm = h('div', 'cx-add-form')
		const addIn = document.createElement('input')
		addIn.type = 'text'
		addIn.className = 'cx-input'
		addIn.placeholder = 'Thêm / sửa: English - Tiếng Việt'
		addIn.value = vocabInputDraft
		addIn.addEventListener('input', () => { vocabInputDraft = addIn.value })
		const saveBtn = h('button', 'btn primary cx-save-btn', 'Lưu từ')
		saveBtn.addEventListener('click', () => {
			const [w] = parseCustom(addIn.value).words
			if (!w) {
				addIn.style.borderColor = '#f87171'
				return
			}
			const next = [...loadCustom().filter((c) => norm(c.en) !== norm(w.en)), w]
			saveCustom(next)
			onVocabChange?.(next)
			vocabInputDraft = ''
			selectedWordEn = w.en
			renderVocab()
		})
		addForm.append(addIn, saveBtn)
		midCol.append(addForm)

		// Cột phải: Thẻ Cổ Ngữ trên nền Tàng Kinh Các
		rightCol.replaceChildren()
		const stage = h('div', 'cx-stage cx-vocab-stage')
		stage.style.backgroundImage = 'linear-gradient(180deg, rgba(16,19,30,0.45), rgba(16,19,30,0.88)), url("assets/maps/backgrounds/tang_kinh_cac_bg.webp")'
		stage.append(
			h('div', 'cx-vglyph', cur ? cur.en : 'Cổ Ngữ'),
			h('div', 'cx-vglyph-sub', cur ? cur.vi : `${all.length} từ đang lưu giữ`),
			h('div', 'cx-stage-cap', `Tàng Kinh Các · ${rows.length} mục`)
		)
		const tipBox = h('div', 'cx-elem-box')
		tipBox.append(
			h('div', 'cx-elem-title', 'MẸO TU LUYỆN TỪ VỰNG'),
			h('div', 'cx-elem-note', 'Bấm 🔊 Nghe phát âm để rèn phản xạ nghe, hoặc thêm từ riêng theo dạng "English - Tiếng Việt" để dùng ngay trong trận đấu!')
		)
		rightCol.append(stage, tipBox)
	}

	const renderContent = () => {
		renderTabs()
		if (activeTab === 'vocab') renderVocab()
		else renderMonsters()
	}

	renderContent()
	pushModal('codex', closeModal, () => modal.isConnected)
	modal.append(topBar, body)
	root.append(modal)
}
