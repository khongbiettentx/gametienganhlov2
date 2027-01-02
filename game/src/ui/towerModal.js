// Giao diện Tháp Luyện Đạo (50 tầng mốc + chế độ Vô Tận, Chọn 1/3 Cổ Vật Relic, Boss mỗi 5 tầng, CEFR A1 -> C1)
import towerState, { TOWER_MILESTONE_FLOORS, getTowerFloorConfig } from '../towerState.js'
import { getRelicById } from '../roguelikeRelics.js'
import progress from '../progress.js'
import equipment from '../equipment.js'
import { pushModal, popModal } from './modalManager.js'

const h = (tag, cls, text) => {
	const el = document.createElement(tag)
	if (cls) el.className = cls
	if (text != null) el.textContent = text
	return el
}

export function openTowerModal({ onStartFloor, onClose } = {}) {
	document.getElementById('tower-modal-ov')?.remove()

	const ov = h('div', 'tower-modal-ov')
	ov.id = 'tower-modal-ov'
	ov.setAttribute('role', 'dialog')
	ov.setAttribute('aria-modal', 'true')
	ov.setAttribute('aria-label', 'Tháp Luyện Đạo')

	const close = (skipOnClose = false) => {
		if (!ov.isConnected) return
		ov.remove()
		popModal('tower_modal')
		if (!skipOnClose) onClose?.()
	}

	const render = () => {
		ov.replaceChildren()
		const st = towerState.getState()
		const activeRun = st.activeRun
		const nextFloor = activeRun ? activeRun.floor : Math.max(1, Math.min(TOWER_MILESTONE_FLOORS, st.highestFloor + 1))
		const cfg = getTowerFloorConfig(nextFloor)
		const relicFx = towerState.getRelicEffects()

		const box = h('div', 'tower-modal-box')

		const head = h('div', 'tower-modal-head')
		const titleWrap = h('div')
		titleWrap.append(
			h('div', 'tower-modal-title', '🗼 Tháp Luyện Đạo · Cổ Ngữ Vô Tận'),
			h('div', 'tower-modal-sub', '50 tầng mốc + Đệ quy Vô Tận · Chọn 1/3 Cổ Vật mỗi tầng · Boss đa pha mỗi 5 tầng')
		)
		const closeBtn = h('button', 'tower-close-btn', '✕ [Esc]')
		closeBtn.type = 'button'
		closeBtn.addEventListener('click', close)
		head.append(titleWrap, closeBtn)

		// Thống kê nhanh (tabular-nums)
		const statsRow = h('div', 'tower-stats-row')
		;[
			['Kỷ lục cao nhất', st.highestFloor > 0 ? `Tầng ${st.highestFloor}` : 'Chưa leo'],
			['Tầng kế tiếp', cfg.isEndless ? `Tầng ${cfg.floor} (Vô Tận)` : `Tầng ${cfg.floor}/${TOWER_MILESTONE_FLOORS}`],
			['Độ khó Tiếng Anh', `CEFR ${cfg.cefr}`],
			['Loại tầng', cfg.isBoss ? `👑 Boss ${cfg.bossPhases} Pha` : `⚔ ${cfg.enemyCount} Địch`],
		].forEach(([k, v]) => {
			const c = h('div', 'tower-stat-pill')
			c.append(h('span', 'tower-stat-k', k), h('b', 'tower-stat-v', v))
			statsRow.append(c)
		})

		// Thẻ mô tả tầng hiện tại + phần thưởng
		const floorCard = h('div', `tower-floor-card ${cfg.isBoss ? 'is-boss' : ''}`)
		const rewardItems = (cfg.rewards.items || [])
			.map((it) => `${it.qty}x ${equipment.getItemDef?.(it.id)?.name || it.id}`)
			.join(' · ')
		floorCard.append(
			h('div', 'tower-floor-name', cfg.title),
			h('div', 'tower-floor-meta', `Phần thưởng: +${cfg.rewards.coins} 💎 · +${cfg.rewards.xp} KN${rewardItems ? ` · 🎁 ${rewardItems}` : ''}`),
			h('div', 'tower-floor-tip', cfg.isBoss
				? '⚠️ Boss tụ chiêu có vòng cảnh báo dưới chân — trả lời nhanh để Phá Khiên & phản đòn!'
				: '✨ Thắng tầng này sẽ mở Bảng Chọn 1 trong 3 Cổ Vật (Relic) cộng dồn sức mạnh suốt lượt leo!')
		)

		// Thanh lộ trình CEFR A1 -> C1
		const ladder = h('div', 'tower-cefr-ladder')
		;[
			['1–10', 'A1', nextFloor <= 10],
			['11–20', 'A2', nextFloor >= 11 && nextFloor <= 20],
			['21–35', 'B1', nextFloor >= 21 && nextFloor <= 35],
			['36–50', 'B2', nextFloor >= 36 && nextFloor <= 50],
			['51+', 'C1', nextFloor > 50],
		].forEach(([range, cefr, cur]) => {
			const seg = h('div', `tower-cefr-seg ${cur ? 'active' : ''}`)
			seg.append(h('span', null, `T${range}`), h('b', null, cefr))
			ladder.append(seg)
		})

		// Kho Cổ Vật đang cầm trong lượt leo hiện tại
		const relicsWrap = h('div', 'tower-relics-wrap')
		const owned = activeRun?.ownedRelics || []
		relicsWrap.append(h('div', 'tower-section-label', `🏺 Cổ Vật đang kích hoạt (${owned.length}) · ST ×${relicFx.dmgMult.toFixed(2)} · Chí mạng +${relicFx.critAdd}%`))
		const relicsGrid = h('div', 'tower-relics-grid')
		if (!owned.length) {
			relicsGrid.append(h('div', 'tower-relic-empty', 'Chưa có Cổ Vật — thắng tầng đầu tiên để chọn 1 trong 3 Cổ Vật!'))
		} else {
			owned.forEach((id) => {
				const r = getRelicById(id)
				if (!r) return
				const chip = h('div', 'tower-relic-chip')
				chip.title = r.desc
				chip.textContent = `${r.icon} ${r.name}`
				relicsGrid.append(chip)
			})
		}
		relicsWrap.append(relicsGrid)

		// Thanh hành động chính
		const actions = h('div', 'tower-actions-row')
		const goBtn = h('button', 'tower-primary-btn', activeRun ? `⚔ Tiếp Tục Tầng ${activeRun.floor}` : `⚔ Khiêu Chiến Tầng ${nextFloor}`)
		goBtn.type = 'button'
		goBtn.addEventListener('click', () => {
			const run = activeRun || towerState.startRun(nextFloor)
			const floorCfg = getTowerFloorConfig(run.floor)
			close(true)
			onStartFloor?.(floorCfg, run)
		})
		actions.append(goBtn)

		if (activeRun) {
			const restartBtn = h('button', 'tower-secondary-btn', '↻ Bắt Đầu Lượt Mới (Tầng 1)')
			restartBtn.type = 'button'
			restartBtn.addEventListener('click', () => {
				towerState.abandonRun()
				towerState.startRun(1)
				render()
			})
			actions.append(restartBtn)
		} else if (st.highestFloor >= 5) {
			const f1Btn = h('button', 'tower-secondary-btn', '🏛 Leo Lại Từ Tầng 1 (Cày Relic)')
			f1Btn.type = 'button'
			f1Btn.addEventListener('click', () => {
				const run = towerState.startRun(1)
				const floorCfg = getTowerFloorConfig(1)
				close(true)
				onStartFloor?.(floorCfg, run)
			})
			actions.append(f1Btn)
		}

		const footerInfo = h('div', 'tower-footer-note', `Cấp hiện tại: ${progress.level()} · Linh Thạch: ${progress.coins} 💎 · Tổng tầng đã vượt: ${st.totalClears}`)

		box.append(head, statsRow, ladder, floorCard, relicsWrap, actions, footerInfo)
		ov.append(box)
		setTimeout(() => goBtn.focus?.(), 20)
	}

	ov.addEventListener('keydown', (ev) => {
		if (ev.key !== 'Tab') return
		const focusables = [...ov.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
		if (!focusables.length) return
		const first = focusables[0]
		const last = focusables[focusables.length - 1]
		if (ev.shiftKey && document.activeElement === first) {
			ev.preventDefault()
			last.focus()
		} else if (!ev.shiftKey && document.activeElement === last) {
			ev.preventDefault()
			first.focus()
		}
	})
	ov.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	ov.addEventListener('click', (ev) => {
		if (ev.target === ov) close()
	})
	pushModal('tower_modal', close, () => ov.isConnected)
	render()
	document.body.appendChild(ov)
}
