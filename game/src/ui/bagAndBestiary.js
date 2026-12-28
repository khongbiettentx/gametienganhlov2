import { MONSTERS } from '../data/monsters'
import { HEROES } from '../characters'
import equipment, { EQUIP_SLOTS } from '../equipment'
import skillTree from '../skillTree'
import progress from '../progress'
import pets from '../pets'
import { renderSkillTreeModal } from './progressionScreens'
import { storyProgress } from './cutscenes'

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

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

export function renderBagModal(root, onClose = null, onEquipChanged = null) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal equip-modal')

	let activeHeroId = HEROES[0].id
	let activeTab = 'all'
	let selectedItem = null

	const head = h('div', 'baghead')
	head.append(h('h3', null, '👥 ĐỘI HÌNH · NHÂN VẬT & TÚI ĐỒ (8 Ô TRANG BỊ)'))
	const close = h('button', 'back-sm', '✕ Đóng [Esc]')
	close.addEventListener('click', () => {
		modal.remove()
		onClose?.()
	})
	head.append(close)

	const body = h('div', 'eq-layout')
	// Cột trái: Thanh chọn Đội hình 5 nhân vật (Đang ra trận / Dự bị + đổi 4 người ra trận)
	const navCol = h('div', 'eq-navcol')
	const navTitle = h('div', 'eq-col-title', 'Đội hình (4/5)')
	const partyList = h('div', 'eq-party-list')
	const navSkill = h('button', 'eq-navbtn', '🌟 Cây Kỹ Năng [K]')
	navSkill.addEventListener('click', () => {
		modal.remove()
		renderSkillTreeModal(root, activeHeroId, onClose)
	})
	navCol.append(navTitle, partyList, navSkill)

	// Cột giữa: sân khấu nhân vật lớn + 8 ô trang bị + chỉ số & lực chiến + Linh Thú (Pet)
	const charCol = h('div', 'eq-charcol')
	const equipStage = h('div', 'eq-stage')
	const statsBox = h('div', 'eq-statsbox')
	const petBox = h('div', 'eq-petbox')
	charCol.append(equipStage, statsBox, petBox)

	// Cột phải: Ba lô + 5 tab lọc + lưới + khung chi tiết so sánh
	const bagCol = h('div', 'eq-bagcol')
	const tabs = h('div', 'bagtabs')
	const grid = h('div', 'eq-grid')
	const detail = h('div', 'eq-detail')
	bagCol.append(tabs, grid, detail)

	const statLabelMap = { hp: 'HP', atk: 'Công', def: 'Thủ', crit: 'Chí mạng', spd: 'Tốc' }

	const renderAll = () => {
		const hero = HEROES.find((x) => x.id === activeHeroId) || HEROES[0]
		const eqB = equipment.getHeroEquipBonus(activeHeroId)
		const skB = skillTree.getHeroBonus(activeHeroId)
		const pgB = progress.bonus()
		const vis = equipment.getHeroVisual(activeHeroId)
		const partyIds = equipment.getActivePartyIds()
		navTitle.textContent = `Đội hình (${partyIds.length}/4 ra trận)`

		// Cột trái: 5 thẻ nhân vật (chọn xem đồ riêng hoặc hoán đổi vào đội hình 4 người)
		partyList.replaceChildren()
		HEROES.forEach((hr) => {
			const inTeam = partyIds.includes(hr.id)
			const card = h('div', `eq-pcard ${hr.id === activeHeroId ? 'active' : ''}`)
			const av = document.createElement('img')
			av.src = hr.image
			av.alt = hr.name
			const info = h('div', 'eq-pinfo')
			info.append(
				h('div', 'eq-pname', hr.name),
				h('div', 'eq-pmeta', `Cấp ${progress.level()}`),
				h('span', `eq-ptag ${inTeam ? 'in' : 'bench'}`, inTeam ? 'Đang ra trận' : 'Dự bị')
			)
			const tBtn = h('button', 'eq-ptoggle', inTeam ? 'Cho nghỉ' : 'Ra trận')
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

		// 8 ô trang bị xung quanh nhân vật
		const leftCol = h('div', 'eq-slots-col')
		const rightCol = h('div', 'eq-slots-col')
		EQUIP_SLOTS.forEach((sl) => {
			const def = equipment.getEquippedItemDef(activeHeroId, sl.id)
			const btn = h('button', `eq-slot ${def ? `r-${def.rarity.replace(/\s+/g, '')}` : ''}`)
			if (def) {
				const img = document.createElement('img')
				img.src = def.icon
				img.alt = def.name
				btn.append(img, h('span', 'eq-slot-lbl', def.name))
				btn.title = `${sl.label}: ${def.name} (Bấm để tháo)`
				btn.addEventListener('click', () => {
					selectedItem = { ...def, isEquipped: true, equippedSlot: sl.id }
					renderDetail()
				})
			} else {
				const icon = document.createElement('img')
				icon.src = `assets/ui/slot_${sl.id}.png`
				icon.alt = sl.label
				icon.className = 'eq-slot-svg'
				icon.style.cssText = 'width:32px;height:32px;opacity:0.62;object-fit:contain;'
				icon.onerror = () => {
					const fallback = h('div', 'eq-slot-svg')
					fallback.innerHTML = SLOT_SVGS[sl.id] || ''
					icon.replaceWith(fallback)
				}
				btn.append(icon, h('span', 'eq-slot-empty', sl.label))
			}
			;(sl.side === 'left' ? leftCol : rightCol).append(btn)
		})

		const preview = h('div', 'eq-preview')
		preview.style.position = 'relative'
		const layers = equipment.getHeroEquipVisualLayers(activeHeroId)
		const pImg = document.createElement('img')
		pImg.src = hero.image
		pImg.alt = hero.name
		pImg.style.cssText = 'filter:none;position:relative;z-index:2;' // KHÔNG nhuộm màu đè mặt/tóc!

		// 4 lớp ngoại hình thật tách rời phản hồi tức thì khi Mặc/Tháo (Cánh, Mũ, Vũ khí, Áo)
		const eqStageImgs = []
		if (layers.canh) {
			const wing = document.createElement('img')
			wing.src = layers.canh.icon
			wing.alt = layers.canh.name
			wing.title = `Cánh: ${layers.canh.name}`
			wing.className = 'eq-layer-wing'
			eqStageImgs.push(wing)
		}
		if (layers.mu) {
			const hat = document.createElement('img')
			hat.src = layers.mu.icon
			hat.alt = layers.mu.name
			hat.title = `Mũ: ${layers.mu.name}`
			hat.className = 'eq-layer-hat'
			eqStageImgs.push(hat)
		}
		if (layers.vu_khi) {
			const weap = document.createElement('img')
			weap.src = layers.vu_khi.icon
			weap.alt = layers.vu_khi.name
			weap.title = `Vũ khí: ${layers.vu_khi.name}`
			weap.className = 'eq-layer-weapon'
			eqStageImgs.push(weap)
		}
		if (layers.ao) {
			const arm = document.createElement('img')
			arm.src = layers.ao.icon
			arm.alt = layers.ao.name
			arm.title = `Áo: ${layers.ao.name}`
			arm.className = 'eq-layer-armor'
			eqStageImgs.push(arm)
		}
		const portraitWrap = h('div', 'eq-portrait-wrap')
		portraitWrap.append(...eqStageImgs, pImg)
		preview.append(
			h('div', 'eq-preview-hero', `${hero.name} · Cấp ${progress.level()}`),
			h('div', 'eq-preview-sub', hero.desc || ''),
			portraitWrap,
			h('div', 'eq-prev-note', `${vis.armorName || 'Thường phục'} · ${vis.weaponName || 'Chưa cầm vũ khí'}`)
		)
		equipStage.replaceChildren(leftCol, preview, rightCol)

		// Chỉ số tổng hợp
		const totalHp = Math.round((hero.hp || 100) + eqB.hp + skB.hp + (pgB.hp || 0))
		const totalAtk = Math.round(((hero.attack || 20) + eqB.atk + skB.atk + (pgB.atk || 0)) * (1 + skB.atkPct))
		const totalDef = Math.round(eqB.def + skB.def)
		const totalCrit = Math.round(8 + eqB.crit + skB.crit)
		const totalSpd = Math.round((hero.speed || 100) + eqB.spd + skB.spd)
		const power = Math.round(totalHp * 3 + totalAtk * 20 + totalDef * 15 + totalCrit * 30 + totalSpd * 10)
		statsBox.replaceChildren(
			h('div', 'eq-power', `⚔ Lực chiến ${power.toLocaleString('vi-VN')}`),
			h('div', 'eq-statline', `HP ${totalHp} · Công ${totalAtk} · Thủ ${totalDef} · Tốc ${totalSpd} · Chí mạng ${totalCrit}%`)
		)

		// Linh Thú Đồng Hành (Pet) — lưu kktv_pet_v1, gọi/cất trực tiếp
		const activePetId = pets.getActivePetId()
		const petHead = h('div', 'eq-pethead', '🐾 Linh Thú Đồng Hành')
		const petGrid = h('div', 'eq-petgrid')
		pets.getAllPets().forEach((pt) => {
			const isOn = activePetId === pt.id
			const card = h('button', `eq-petcard ${isOn ? 'active' : ''}`)
			card.title = `${pt.title}: ${pt.bonusText}`
			const icon = h('div', 'eq-peticon')
			icon.style.backgroundImage = `url("${pt.path}")`
			card.append(icon, h('div', 'eq-petname', pt.name), h('div', 'eq-petstate', isOn ? 'Đang theo' : 'Gọi ra'))
			card.addEventListener('click', () => {
				pets.setActivePet(isOn ? null : pt.id)
				onEquipChanged?.()
				renderAll()
			})
			petGrid.append(card)
		})
		const curPetDef = pets.getActivePetDef()
		const petHint = h('div', 'eq-pethint', curPetDef ? `${curPetDef.name}: ${curPetDef.bonusText}` : 'Đang cất linh thú — bấm để gọi ra đồng hành.')
		petBox.replaceChildren(petHead, petGrid, petHint)

		// 5 Tabs lọc ba lô (Tất cả, Trang bị, Thuốc, Nguyên liệu, Nhiệm vụ)
		const filterDefs = [
			['all', 'Tất cả'],
			['trang_bi', 'Trang bị'],
			['thuoc', 'Thuốc'],
			['nguyen_lieu', 'Nguyên liệu'],
			['nhiem_vu', 'Nhiệm vụ'],
		]
		tabs.replaceChildren()
		filterDefs.forEach(([k, lbl]) => {
			const tb = h('button', `bagtab ${activeTab === k ? 'active' : ''}`, lbl)
			tb.addEventListener('click', () => {
				activeTab = k
				renderAll()
			})
			tabs.append(tb)
		})

		// Lưới ba lô
		grid.replaceChildren()
		const entries = equipment.getBagEntries().filter((it) => activeTab === 'all' || it.group === activeTab)
		entries.forEach((it) => {
			const rCls = `r-${it.rarity.replace(/\s+/g, '')}`
			const card = h('button', `eq-item ${rCls} ${selectedItem?.id === it.id && !selectedItem?.isEquipped ? 'sel' : ''}`)
			const img = document.createElement('img')
			img.src = it.icon
			img.alt = it.name
			card.append(img, h('span', 'eq-qty', `x${it.qty}`))
			card.title = `${it.name} (${it.rarity})`
			card.addEventListener('click', () => {
				selectedItem = { ...it, isEquipped: false }
				renderAll()
			})
			grid.append(card)
		})
		// Ô trống giữ bố cục 6 cột giống mẫu man_tui_do.png
		const pad = Math.max(0, 24 - entries.length)
		for (let i = 0; i < pad; i++) grid.append(h('div', 'eq-item empty'))

		renderDetail()
	}

	const renderDetail = () => {
		detail.replaceChildren()
		if (!selectedItem) {
			detail.append(h('div', 'eq-det-empty', 'Bấm vào một món đồ trong Ba lô hoặc ô Trang bị để xem chỉ số, so sánh và Mặc/Tháo.'))
			return
		}
		const it = selectedItem
		const top = h('div', 'eq-det-top')
		top.append(h('b', null, it.name), h('span', `eq-rar r-${it.rarity.replace(/\s+/g, '')}`, it.rarity))
		detail.append(top)

		const statParts = Object.entries(it.stats || {})
			.filter(([, v]) => v)
			.map(([k, v]) => `+${v} ${statLabelMap[k] || k}`)
		detail.append(h('div', 'eq-det-desc', statParts.length ? statParts.join(' · ') : (it.desc || 'Vật phẩm tu tiên')))

		if (it.slot && !it.isEquipped) {
			const diff = equipment.compareItem(activeHeroId, it)
			const cmpLine = h('div', 'eq-det-cmp')
			let anyDiff = false
			Object.entries(diff).forEach(([k, v]) => {
				if (!v) return
				anyDiff = true
				const sp = h('span', v > 0 ? 'cmp-up' : 'cmp-down', `${statLabelMap[k]} ${v > 0 ? '+' : ''}${v}`)
				cmpLine.append(sp)
			})
			if (anyDiff) detail.append(cmpLine)
		}

		const actRow = h('div', 'eq-det-act')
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
	const onEsc = (ev) => {
		if (ev.key === 'Escape' && modal.isConnected) {
			window.removeEventListener('keydown', onEsc)
			modal.remove()
			onClose?.()
		}
	}
	window.addEventListener('keydown', onEsc)
	body.append(navCol, charCol, bagCol)
	modal.append(head, body)
	root.append(modal)
}

export function renderBestiaryModal(root, onChallenge) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal')
	const head = h('div', 'baghead')
	head.append(h('h3', null, '👹 SỔ QUÁI VẬT & 5 BOSS (100 LOÀI · Click để Khiêu Chiến)'))
	const close = h('button', 'back-sm', '✕ Đóng')
	close.addEventListener('click', () => modal.remove())
	head.append(close)

	const tabs = h('div', 'bagtabs')
	const grid = h('div', 'baggrid')
	const zones = [
		['all', 'Tất cả (100)'],
		['truc_lam', 'Trúc Lâm'],
		['tang_kinh_cac', 'Tàng Kinh Các'],
		['tuyet_son', 'Tuyết Sơn'],
		['ma_vuc', 'Ma Vực'],
		['thien_gioi', 'Thiên Giới'],
	]
	const render = (z) => {
		grid.replaceChildren()
		const list = z === 'all' ? MONSTERS : MONSTERS.filter((m) => m.zone === z)
		list.forEach((m) => {
			// M5b / Ch.16: Quái chưa từng gặp hiện bóng đen ???; boss vẫn giữ khung truyền thuyết
			const seen = storyProgress.isMonsterSeen(m.id) || storyProgress.isMonsterSeen(m.name)
			const card = h('div', `bagcard ${seen ? 'clickable' : ''} ${m.isBoss ? 'r-Huyềnthoại' : 'r-Hiếm'}`)
			const img = h('img')
			img.src = m.hdSprite || m.sprite
			img.alt = seen ? m.name : '???'
			if (!seen) img.style.filter = 'brightness(0) opacity(0.55)'
			const info = h('div', 'baginfo')
			if (seen) {
				info.append(
					h('div', 'bagname', `${m.isBoss ? '👑 ' : ''}${m.name}`),
					h('div', 'bagmeta', `${m.zoneName} · [${m.element}] · HP ${m.hp} · ATK ${m.attack}`)
				)
				if (onChallenge) {
					card.title = `Khiêu chiến ${m.name}`
					card.addEventListener('click', () => {
						modal.remove()
						onChallenge(m)
					})
				}
			} else {
				info.append(
					h('div', 'bagname', `${m.isBoss ? '👑 ' : ''}???`),
					h('div', 'bagmeta', `${m.zoneName} · Chưa chạm trán — vào vùng để khám phá`)
				)
			}
			card.append(img, info)
			grid.append(card)
		})
	}
	zones.forEach(([k, lbl], idx) => {
		const tb = h('button', `bagtab ${idx === 0 ? 'active' : ''}`, lbl)
		tb.addEventListener('click', () => {
			tabs.querySelectorAll('.bagtab').forEach((b) => b.classList.remove('active'))
			tb.classList.add('active')
			render(k)
		})
		tabs.append(tb)
	})
	render('all')
	modal.append(head, tabs, grid)
	root.append(modal)
}
