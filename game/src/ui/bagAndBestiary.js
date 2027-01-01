import { MONSTERS, V3_VIDEO_ROSTER, ELEMENT_COUNTER } from '../data/monsters'
import { HEROES } from '../characters'
import { VOCAB, LEVELS, loadCustom, saveCustom, parseCustom } from '../vocab'
import { getAllWords } from '../wordBank.js'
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
	return getAllWords()
}

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

// =========================================================================
// 1. TÚI ĐỒ [I], ĐỘI HÌNH & LINH THÚ CƯỠI — Bố cục 3 cột Responsive Cổ Trang Tối Giản
// =========================================================================
const RARITY_ORDER = {
	'Huyền thoại': 4,
	'Sử thi': 3,
	'Hiếm': 2,
	'Thường': 1,
}

export function renderBagModal(root, onClose = null, onEquipChanged = null) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal inv-overlay')

	let activeHeroId = HEROES[0].id
	let leftMode = 'equip' // 'equip' | 'pet'
	let activeTab = 'all'
	let sortBy = 'rarity' // 'rarity' | 'power' | 'name'
	let searchQuery = ''
	let selectedItem = null
	let toastMsg = ''
	let toastTimer = null
	let onKeyDown = null

	const closeModal = () => {
		if (toastTimer) clearTimeout(toastTimer)
		if (onKeyDown && typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown)
		if (!modal.isConnected) return
		modal.remove()
		popModal('bag')
		onClose?.()
	}

	const shell = h('div', 'inv-shell')

	const topbar = h('div', 'inv-topbar')
	const brandWrap = h('div', 'inv-brand-wrap')
	const brandTitle = h('div', 'inv-brand', '🎒 Hành Trang')
	const coinsChip = h('div', 'inv-chip coin', '💎 0')
	const countChip = h('div', 'inv-chip', '0 món')
	brandWrap.append(brandTitle, coinsChip, countChip)

	const heroStrip = h('div', 'inv-hero-strip')

	const navRow = h('div', 'inv-nav-row')
	const navBag = h('button', 'inv-nav-btn active', '🎒 Túi [I]')
	const navSkill = h('button', 'inv-nav-btn', '🌟 Kỹ năng [K]')
	navSkill.addEventListener('click', () => {
		if (toastTimer) clearTimeout(toastTimer)
		if (onKeyDown && typeof window !== 'undefined') window.removeEventListener('keydown', onKeyDown)
		modal.remove()
		popModal('bag')
		renderSkillTreeModal(root, activeHeroId, onClose)
	})
	const navCraft = h('button', 'inv-nav-btn', '⚒ Chế tạo [C]')
	navCraft.addEventListener('click', () => { closeModal(); window.__kktvOpenModal?.('craft') })
	const navMap = h('button', 'inv-nav-btn', '🗺 Bản đồ [M]')
	navMap.addEventListener('click', () => { closeModal(); window.__kktvOpenModal?.('worldmap') })
	const closeBtn = h('button', 'inv-nav-btn close', '✕ [Esc]')
	closeBtn.addEventListener('click', (ev) => { ev.stopPropagation(); closeModal() })
	navRow.append(navBag, navSkill, navCraft, navMap, closeBtn)

	topbar.append(brandWrap, heroStrip, navRow)

	const toastEl = h('div', 'inv-toast hidden')
	const showToast = (msg) => {
		toastMsg = msg
		toastEl.textContent = msg
		toastEl.classList.remove('hidden')
		if (toastTimer) clearTimeout(toastTimer)
		toastTimer = setTimeout(() => {
			toastMsg = ''
			toastEl.classList.add('hidden')
		}, 2400)
	}

	const body = h('div', 'inv-body')
	const colHero = h('section', 'inv-col inv-col-hero')
	const colBag = h('section', 'inv-col inv-col-bag')
	const colDetail = h('section', 'inv-col inv-col-detail')

	const leftSwitch = h('div', 'inv-subtabs')
	const tabEquipBtn = h('button', 'inv-subtab active', '⚔ Trang bị (8)')
	const tabPetBtn = h('button', 'inv-subtab', '🐾 Linh Thú (4)')
	tabEquipBtn.addEventListener('click', () => { leftMode = 'equip'; renderAll() })
	tabPetBtn.addEventListener('click', () => { leftMode = 'pet'; renderAll() })
	leftSwitch.append(tabEquipBtn, tabPetBtn)
	const leftContent = h('div', 'inv-left-content')
	colHero.append(leftSwitch, leftContent)

	const filterTabs = h('div', 'inv-tabs')
	const toolsBar = h('div', 'inv-tools')
	const searchInput = document.createElement('input')
	searchInput.type = 'search'
	searchInput.className = 'inv-search'
	searchInput.placeholder = '🔍 Tìm vật phẩm...'
	searchInput.addEventListener('input', () => {
		searchQuery = searchInput.value.trim().toLowerCase()
		renderBagGrid()
	})
	const sortSelect = document.createElement('select')
	sortSelect.className = 'inv-sort'
	;[
		['rarity', 'Sắp xếp: Phẩm chất ↓'],
		['power', 'Sắp xếp: Lực chiến ↓'],
		['name', 'Sắp xếp: Tên A–Z'],
	].forEach(([val, label]) => {
		const opt = document.createElement('option')
		opt.value = val
		opt.textContent = label
		sortSelect.append(opt)
	})
	sortSelect.addEventListener('change', () => {
		sortBy = sortSelect.value
		renderBagGrid()
	})
	toolsBar.append(searchInput, sortSelect)
	const bagGrid = h('div', 'inv-grid')
	colBag.append(filterTabs, toolsBar, bagGrid)

	body.append(colHero, colBag, colDetail)
	shell.append(topbar, toastEl, body)

	const statLabelMap = { hp: 'HP', atk: 'Công', def: 'Thủ', crit: 'Chí mạng', spd: 'Tốc' }
	let visibleBagEntries = []

	const getFilteredSortedEntries = () => {
		const all = equipment.getBagEntries()
		const filtered = all.filter((it) => {
			if (activeTab !== 'all' && it.group !== activeTab) return false
			if (searchQuery) {
				const hay = `${it.name || ''} ${it.desc || ''} ${it.rarity || ''}`.toLowerCase()
				if (!hay.includes(searchQuery)) return false
			}
			return true
		})
		return filtered.sort((a, b) => {
			if (sortBy === 'power') {
				const d = equipment.calcItemPower(b) - equipment.calcItemPower(a)
				if (d !== 0) return d
			} else if (sortBy === 'name') {
				return String(a.name || '').localeCompare(String(b.name || ''), 'vi')
			}
			const rDiff = (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0)
			if (rDiff !== 0) return rDiff
			return equipment.calcItemPower(b) - equipment.calcItemPower(a)
		})
	}

	const renderBagGrid = () => {
		visibleBagEntries = getFilteredSortedEntries()
		bagGrid.replaceChildren()
		const curEq = equipment.getEquipped(activeHeroId)

		if (!visibleBagEntries.length) {
			bagGrid.append(h('div', 'inv-empty-state', searchQuery ? 'Không tìm thấy vật phẩm phù hợp.' : 'Nhóm này hiện chưa có vật phẩm.'))
			return
		}
		visibleBagEntries.forEach((it) => {
			const rCls = `r-${String(it.rarity || 'Thường').replace(/\s+/g, '')}`
			const isSel = selectedItem?.id === it.id && !selectedItem?.isEquipped
			const curSlotDef = it.slot ? equipment.getItemDef(curEq[it.slot]) : null
			const isUpgrade = Boolean(it.slot && equipment.calcItemPower(it) > equipment.calcItemPower(curSlotDef))

			const card = h('button', `inv-item ${rCls} ${isSel ? 'sel' : ''}`)
			if (isUpgrade) card.append(h('span', 'inv-up-badge', '↑'))
			const img = document.createElement('img')
			img.src = it.icon
			img.alt = it.name
			card.append(img, h('span', 'inv-qty', `x${it.qty}`), h('span', 'inv-item-name', it.name))
			card.title = `${it.name} (${it.rarity})${isUpgrade ? ' · Mạnh hơn đồ đang mặc!' : ''}`
			card.addEventListener('click', () => {
				selectedItem = { ...it, isEquipped: false }
				renderBagGrid()
				renderDetail()
			})
			bagGrid.append(card)
		})
	}

	const renderDetail = () => {
		colDetail.replaceChildren()
		colDetail.append(h('div', 'inv-col-head', '🔍 Chi Tiết & So Sánh'))
		if (!selectedItem) {
			colDetail.append(h('div', 'inv-det-empty', 'Chọn một vật phẩm trong Hành Trang hoặc ô Trang Bị để xem chỉ số, so sánh lực chiến và Mặc / Dùng ngay.'))
			return
		}
		const it = selectedItem
		const rCls = `r-${String(it.rarity || 'Thường').replace(/\s+/g, '')}`

		const showcase = h('div', `inv-det-showcase ${rCls}`)
		const bigImg = document.createElement('img')
		bigImg.src = it.icon
		bigImg.alt = it.name
		const meta = h('div', 'inv-det-meta')
		const badges = h('div', 'inv-det-badges')
		badges.append(h('span', `inv-rar ${rCls}`, it.rarity || 'Thường'))
		if (it.slot) {
			badges.append(h('span', 'inv-slot-tag', EQUIP_SLOTS.find((s) => s.id === it.slot)?.label || it.slot))
		}
		if (it.qty && !it.isEquipped) badges.append(h('span', 'inv-slot-tag', `x${it.qty}`))
		meta.append(h('div', 'inv-det-name', it.name), badges)
		showcase.append(bigImg, meta)
		colDetail.append(showcase)

		if (it.desc) colDetail.append(h('div', 'inv-det-desc', it.desc))

		const statList = Object.entries(it.stats || {}).filter(([, v]) => v)
		if (statList.length) {
			const box = h('div', 'inv-det-stats')
			const itemPow = equipment.calcItemPower(it)
			box.append(h('div', 'inv-det-sthead', `Chỉ số · Lực chiến ${itemPow.toLocaleString('vi-VN')}`))
			statList.forEach(([k, v]) => {
				const row = h('div', 'inv-strow')
				row.append(h('span', null, statLabelMap[k] || k), h('b', null, `+${v}${k === 'crit' ? '%' : ''}`))
				box.append(row)
			})
			colDetail.append(box)
		}

		if (it.slot && !it.isEquipped) {
			const curDef = equipment.getEquippedItemDef(activeHeroId, it.slot)
			const diff = equipment.compareItem(activeHeroId, it)
			const powDiff = equipment.calcItemPower(it) - equipment.calcItemPower(curDef)
			const cmpBox = h('div', 'inv-det-cmp')
			cmpBox.append(h('div', 'inv-det-sthead', curDef ? `So với: ${curDef.name}` : 'Ô này đang trống'))
			const powRow = h('div', 'inv-strow')
			powRow.append(
				h('span', null, 'Δ Lực chiến'),
				h('b', `inv-diff ${powDiff > 0 ? 'up' : powDiff < 0 ? 'down' : 'flat'}`, `${powDiff > 0 ? '+' : ''}${powDiff}`)
			)
			cmpBox.append(powRow)
			Object.entries(diff).filter(([, d]) => d !== 0).forEach(([k, d]) => {
				const row = h('div', 'inv-strow')
				row.append(
					h('span', null, statLabelMap[k] || k),
					h('b', `inv-diff ${d > 0 ? 'up' : 'down'}`, `${d > 0 ? '+' : ''}${d}${k === 'crit' ? '%' : ''}`)
				)
				cmpBox.append(row)
			})
			colDetail.append(cmpBox)
		}

		const acts = h('div', 'inv-det-acts')
		if (it.isEquipped) {
			const unBtn = h('button', 'inv-act-btn alt', '↩ Tháo trang bị')
			unBtn.addEventListener('click', () => {
				equipment.unequip(activeHeroId, it.equippedSlot)
				showToast(`Đã tháo ${it.name}`)
				selectedItem = null
				onEquipChanged?.()
				renderAll()
			})
			acts.append(unBtn)
		} else if (it.slot) {
			const sLbl = EQUIP_SLOTS.find((s) => s.id === it.slot)?.label || it.slot
			const eqBtn = h('button', 'inv-act-btn primary', `⚔ Mặc ngay (${sLbl})`)
			eqBtn.addEventListener('click', () => {
				equipment.equip(activeHeroId, it.id)
				showToast(`✅ Đã mặc ${it.name}!`)
				selectedItem = null
				onEquipChanged?.()
				renderAll()
			})
			acts.append(eqBtn)
		} else if (it.group === 'thuoc') {
			const useBtn = h('button', 'inv-act-btn heal', `💊 Dùng ngay (${it.name})`)
			useBtn.addEventListener('click', () => {
				const res = equipment.useBagConsumable(it.id, { progressApi: progress })
				showToast(res.msg)
				if (res.leveledUp && typeof window !== 'undefined') {
					window.__kktvCurrentScene?.__playLevelUpVfx?.()
				}
				const still = equipment.getBagCount(it.id)
				selectedItem = still > 0 ? { ...it, qty: still, isEquipped: false } : null
				onEquipChanged?.()
				renderAll()
			})
			acts.append(useBtn)
		}
		colDetail.append(acts)
	}

	const renderAll = () => {
		const hero = HEROES.find((x) => x.id === activeHeroId) || HEROES[0]
		const partyIds = equipment.getActivePartyIds()
		const allBag = equipment.getBagEntries()
		const coinsVal = typeof progress.coins === 'function' ? progress.coins() : (progress.coins ?? 0)
		coinsChip.textContent = `💎 ${Number(coinsVal).toLocaleString('vi-VN')}`
		countChip.textContent = `${allBag.length} loại đồ`

		heroStrip.replaceChildren()
		HEROES.forEach((hr) => {
			const unlocked = equipment.isHeroUnlocked ? equipment.isHeroUnlocked(hr.id) : true
			const inTeam = partyIds.includes(hr.id)
			const pill = h('button', `inv-hpill ${hr.id === activeHeroId ? 'active' : ''}`)
			const av = document.createElement('img')
			av.src = hr.image
			av.alt = hr.name
			const dot = h('span', `inv-dot ${inTeam ? 'in' : ''}`)
			dot.title = !unlocked ? 'Chưa chiêu mộ' : inTeam ? 'Đang ra trận' : 'Dự bị'
			pill.append(av, h('span', 'inv-hname', `${unlocked ? '' : '🔒 '}${hr.name}`), dot)
			if (!unlocked) pill.style.opacity = '0.55'
			pill.addEventListener('click', () => {
				activeHeroId = hr.id
				selectedItem = null
				renderAll()
			})
			heroStrip.append(pill)
		})

		tabEquipBtn.classList.toggle('active', leftMode === 'equip')
		tabPetBtn.classList.toggle('active', leftMode === 'pet')
		leftContent.replaceChildren()

		if (leftMode === 'equip') {
			const eqB = equipment.getHeroEquipBonus(activeHeroId)
			const skB = skillTree.getHeroBonus(activeHeroId)
			const pgB = progress.bonus()
			const totalHp = Math.round((hero.hp || 100) + eqB.hp + skB.hp + (pgB.hp || 0))
			const totalAtk = Math.round(((hero.attack || 20) + eqB.atk + skB.atk + (pgB.atk || 0)) * (1 + skB.atkPct))
			const totalDef = Math.round(eqB.def + skB.def)
			const totalCrit = Math.round(8 + eqB.crit + skB.crit)
			const totalSpd = Math.round((hero.speed || 100) + eqB.spd + skB.spd)
			const power = Math.round(totalHp * 3 + totalAtk * 20 + totalDef * 15 + totalCrit * 30 + totalSpd * 10)
			const inTeam = partyIds.includes(hero.id)
			const heroUnlocked = equipment.isHeroUnlocked ? equipment.isHeroUnlocked(hero.id) : true

			const portraitCard = h('div', 'inv-portrait-card')
			const pImg = document.createElement('img')
			pImg.src = hero.image
			pImg.alt = hero.name
			pImg.className = 'inv-hero-img'
			const pMeta = h('div', 'inv-hero-meta')
			const pToggle = h('button', `inv-team-btn ${inTeam ? 'in' : ''}`, !heroUnlocked ? '🔒 Chưa gia nhập' : inTeam ? '✓ Ra trận' : '+ Đưa vào đội')
			pToggle.disabled = !heroUnlocked
			pToggle.addEventListener('click', () => {
				const r = equipment.togglePartyMember(hero.id)
				if (r && r.ok === false && r.msg) showToast(`⚠ ${r.msg}`)
				onEquipChanged?.()
				renderAll()
			})
			const setSummary = eqB.activeSets?.length
				? `✨ ${eqB.activeSets.map((s) => `${s.name} (${s.equippedCount})`).join(' · ')}`
				: ''
			pMeta.append(
				h('div', 'inv-hero-title', hero.name),
				h('div', 'inv-hero-sub', `Cấp ${progress.level()} · LC ${power.toLocaleString('vi-VN')}`),
				...(setSummary ? [h('div', 'inv-hero-sub', setSummary)] : []),
				pToggle
			)
			portraitCard.append(pImg, pMeta)

			const slotsGrid = h('div', 'inv-slots-grid')
			EQUIP_SLOTS.forEach((sl) => {
				const def = equipment.getEquippedItemDef(activeHeroId, sl.id)
				const isSelSlot = selectedItem?.isEquipped && selectedItem?.equippedSlot === sl.id
				const btn = h('button', `inv-slot ${def ? `r-${def.rarity.replace(/\s+/g, '')}` : ''} ${isSelSlot ? 'sel' : ''}`)
				if (def) {
					const enhLv = equipment.getEnhanceLevel?.(def.id) || 0
					const img = document.createElement('img')
					img.src = def.icon
					img.alt = def.name
					btn.append(img, h('span', 'inv-slot-lbl', `${def.name}${enhLv > 0 ? ` +${enhLv}` : ''}`))
					btn.title = `${sl.label}: ${def.name}${enhLv > 0 ? ` +${enhLv}` : ''}`
					btn.addEventListener('click', () => {
						selectedItem = { ...def, isEquipped: true, equippedSlot: sl.id }
						renderAll()
					})
				} else {
					const fallback = h('div', 'eq-slot-svg')
					fallback.innerHTML = SLOT_SVGS[sl.id] || ''
					btn.append(fallback, h('span', 'inv-slot-empty', sl.label))
				}
				slotsGrid.append(btn)
			})

			const statsBox = h('div', 'inv-stats-compact')
			;[
				['♥ HP', totalHp],
				['⚔ Công', totalAtk],
				['🛡 Thủ', totalDef],
				['⚡ Tốc', totalSpd],
				['✦ Bạo', `${totalCrit}%`],
			].forEach(([k, v]) => {
				const cell = h('div', 'inv-scell')
				cell.append(h('span', null, k), h('b', null, String(v)))
				statsBox.append(cell)
			})

			const autoBtn = h('button', 'inv-act-btn primary full', '⚡ Mặc mạnh nhất')
			autoBtn.addEventListener('click', () => {
				const res = equipment.autoEquipBest(activeHeroId)
				if (res.changedCount > 0) {
					showToast(`⚡ Đã đổi ${res.changedCount} món · Lực chiến +${res.powerDelta}!`)
					onEquipChanged?.()
					renderAll()
				} else {
					showToast('✨ Nhân vật đã mặc bộ mạnh nhất hiện có!')
				}
			})

			leftContent.append(portraitCard, slotsGrid, statsBox, autoBtn)
		} else {
			const activePetId = pets.getActivePetId()
			const mountedNow = pets.isMounted()
			const list = h('div', 'inv-pet-list')
			pets.getAllPets().forEach((pt) => {
				const isOn = activePetId === pt.id
				const card = h('div', `inv-pet-card ${isOn ? 'active' : ''}`)
				const icon = h('div', 'inv-pet-icon')
				icon.style.backgroundImage = `url("${pt.path}")`
				const info = h('div', 'inv-pet-info')
				const evoInfo = pets.getPetEvolutionInfo?.(pt.id) || { level: 1, xp: 0, nextXp: 60, evo: { tier: 1, label: 'Ấu Thú', bonusMult: 1 } }
				info.append(
					h('div', 'inv-pet-name', `${pt.name} · Lv.${evoInfo.level}`),
					h('div', 'pet-evo-badge', `${evoInfo.evo.label} (×${evoInfo.evo.bonusMult.toFixed(2)} nội tại) · XP ${evoInfo.xp}/${evoInfo.nextXp}`),
					h('div', 'inv-pet-desc', pt.mountDesc || pt.bonusText),
					h('div', 'inv-pet-bonus', pt.bonusText)
				)
				const btns = h('div', 'inv-pet-btns')
				const feedBtn = h('button', 'inv-pet-btn', `🌿 Cho ăn (${pets.PET_FEED_COST || 25}💎)`)
				feedBtn.addEventListener('click', () => {
					if (!progress.spendCoins(pets.PET_FEED_COST || 25)) {
						showToast(`Cần ${pets.PET_FEED_COST || 25} 💎 để cho Linh Thú ăn!`)
						return
					}
					const fr = pets.feedPet(pt.id, 40)
					if (fr?.evolved) showToast(`✨ ${pt.name} TIẾN HÓA lên ${fr.evo.label} (Lv.${fr.level})!`)
					else if (fr?.leveledUp) showToast(`🎉 ${pt.name} lên cấp ${fr.level}!`)
					else showToast(`🌿 ${pt.name} +40 XP (${fr?.xp}/${fr?.nextXp}).`)
					onEquipChanged?.()
					renderAll()
				})
				btns.append(feedBtn)
				const callBtn = h('button', `inv-pet-btn ${isOn ? 'on' : ''}`, isOn ? 'Cất' : 'Gọi ra')
				callBtn.addEventListener('click', () => {
					pets.setActivePet(isOn ? null : pt.id)
					window.__kktvSyncMountState?.()
					onEquipChanged?.()
					renderAll()
				})
				btns.append(callBtn)
				if (isOn) {
					const mBtn = h('button', `inv-pet-btn mount ${mountedNow ? 'on' : ''}`, mountedNow ? '⬇ Xuống [R]' : '🐴 Cưỡi [R]')
					mBtn.addEventListener('click', () => {
						const next = pets.toggleMounted()
						window.__kktvSyncMountState?.()
						showToast(next ? `🐴 Đang cưỡi ${pt.name}!` : `Đã xuống khỏi ${pt.name}.`)
						renderAll()
					})
					btns.append(mBtn)
				}
				card.append(icon, info, btns)
				list.append(card)
			})
			leftContent.append(list, h('div', 'inv-det-desc', 'Mẹo: Ngoài bản đồ, bấm [R] hoặc nút "🐾 Cưỡi [R]" để cưỡi/xuống thú ngay!'))
		}

		const counts = {
			all: allBag.length,
			trang_bi: allBag.filter((x) => x.group === 'trang_bi').length,
			thuoc: allBag.filter((x) => x.group === 'thuoc').length,
			nguyen_lieu: allBag.filter((x) => x.group === 'nguyen_lieu').length,
			nhiem_vu: allBag.filter((x) => x.group === 'nhiem_vu').length,
		}
		filterTabs.replaceChildren()
		;[
			['all', `Tất cả (${counts.all})`],
			['trang_bi', `Trang bị (${counts.trang_bi})`],
			['thuoc', `Thuốc (${counts.thuoc})`],
			['nguyen_lieu', `N.liệu (${counts.nguyen_lieu})`],
			['nhiem_vu', `N.vụ (${counts.nhiem_vu})`],
		].forEach(([k, lbl]) => {
			const tb = h('button', `inv-tab ${activeTab === k ? 'active' : ''}`, lbl)
			tb.addEventListener('click', () => { activeTab = k; renderAll() })
			filterTabs.append(tb)
		})

		renderBagGrid()
		renderDetail()
	}

	onKeyDown = (ev) => {
		if (!modal.isConnected || document.activeElement === searchInput || !visibleBagEntries.length) return
		const curIdx = selectedItem && !selectedItem.isEquipped
			? visibleBagEntries.findIndex((x) => x.id === selectedItem.id)
			: -1
		if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(ev.key)) {
			ev.preventDefault()
			const cols = Math.max(1, Math.floor((bagGrid.clientWidth || 320) / 86))
			let nextIdx = curIdx < 0 ? 0 : curIdx
			if (ev.key === 'ArrowRight') nextIdx = Math.min(visibleBagEntries.length - 1, nextIdx + 1)
			if (ev.key === 'ArrowLeft') nextIdx = Math.max(0, nextIdx - 1)
			if (ev.key === 'ArrowDown') nextIdx = Math.min(visibleBagEntries.length - 1, nextIdx + cols)
			if (ev.key === 'ArrowUp') nextIdx = Math.max(0, nextIdx - cols)
			selectedItem = { ...visibleBagEntries[nextIdx], isEquipped: false }
			renderBagGrid()
			renderDetail()
		} else if (ev.key === 'Enter' && selectedItem) {
			const btn = colDetail.querySelector('.inv-act-btn')
			if (btn) btn.click()
		}
	}
	if (typeof window !== 'undefined') window.addEventListener('keydown', onKeyDown)

	renderAll()
	if (toastMsg) showToast(toastMsg)
	modal.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	pushModal('bag', closeModal, () => modal.isConnected)
	modal.append(shell)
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

	const allCodexMonsters = [
		...Object.values(V3_VIDEO_ROSTER || {}).filter((m) => m.zone === 'lang_khoi_dau' || m.zone === 'son_mon'),
		...MONSTERS,
	]
	const tabs = [
		['all', `Tất cả (${allCodexMonsters.length})`],
		['lang_khoi_dau', 'Làng Khởi Đầu (1–5)'],
		['son_mon', 'Sơn Môn (5–10)'],
		['truc_lam', 'Trúc Lâm (10–18)'],
		['tang_kinh_cac', 'Hồ Nguyệt (18–26)'],
		['tuyet_son', 'Tuyết Sơn (26–36)'],
		['ma_vuc', 'Ma Vực (36–48)'],
		['thien_gioi', 'Thần Giới (50+)'],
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
		const list = activeTab === 'all' ? allCodexMonsters : allCodexMonsters.filter((m) => m.zone === activeTab)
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
				(!vocabFilter || (vocabFilter === 'wrong' ? wrongSet.has(norm(w.en)) : (w.group === vocabFilter || w.zone === vocabFilter)))
		)
		let idx = rows.findIndex((w) => norm(w.en) === norm(selectedWordEn))
		if (idx < 0) {
			idx = 0
			selectedWordEn = rows[0]?.en || null
		}
		const cur = rows[idx] || null

		// Cột trái: Giữ nguyên <input> & <select> để không phá gõ dấu tiếng Việt (Telex/VNI IME)
		let ctrl = listCol.querySelector('.cx-vctrl')
		let vlist = listCol.querySelector('.cx-vlist')
		if (!ctrl || !vlist) {
			listCol.replaceChildren()
			ctrl = h('div', 'cx-vctrl')
			const search = document.createElement('input')
			search.type = 'text'
			search.className = 'cx-input'
			search.placeholder = 'Tìm Anh / Việt...'
			search.value = vocabSearch
			search.addEventListener('input', () => {
				vocabSearch = search.value
				renderVocab()
			})
			const filter = document.createElement('select')
			filter.className = 'cx-select'
			;[
				['', 'Tất cả nhóm'],
				...LEVELS.map((l) => [l.id, l.label.split(' ')[0]]),
				['truc_lam', '🎋 Trúc Lâm'],
				['tang_kinh_cac', '🌙 Hồ Nguyệt'],
				['tuyet_son', '❄️ Tuyết Sơn'],
				['ma_vuc', '🔥 Ma Vực'],
				['thien_gioi', '☁️ Thần Giới'],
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
			vlist = h('div', 'cx-vlist')
			listCol.append(ctrl, vlist)
		} else {
			const existingSel = ctrl.querySelector('.cx-select')
			if (existingSel && existingSel.value !== vocabFilter) existingSel.value = vocabFilter
			vlist.replaceChildren()
		}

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
			if (cur.example) {
				const exBox = h('div', 'cx-entry-desc', `💬 Ví dụ: ${cur.example}${cur.exampleVi ? ` — ${cur.exampleVi}` : ''}`)
				exBox.style.marginTop = '8px'
				midCol.append(exBox)
			}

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
