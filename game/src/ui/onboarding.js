// Hướng dẫn Tân thủ 4 bước siêu gọn (tự tiến theo hành động thật, có nút Bỏ qua & thưởng +25 💎)
import progress from '../progress.js'

const ONBOARD_KEY = 'kktv_onboard_v1'

export const ONBOARD_STEPS = [
	{ id: 'move', icon: '🏃', title: 'Di chuyển', desc: 'Dùng W/A/S/D hoặc Phím mũi tên để bước đi quanh làng.' },
	{ id: 'fly', icon: '⚔️', title: 'Ngự Kiếm & Chạy nhanh', desc: 'Giữ [Shift] chạy nhanh hoặc bấm [F] để Ngự Kiếm bay lướt!' },
	{ id: 'interact', icon: '💬', title: 'Tương tác NPC / Cổng', desc: 'Lại gần NPC hoặc cổng sáng rồi bấm [E] hoặc Click chuột.' },
	{ id: 'worldmap', icon: '🗺️', title: 'Bản Đồ 7 Thế Giới', desc: 'Nhấn [M] (hoặc nút Bản đồ) để dịch chuyển nhanh giữa 7 vùng.' },
]

function loadState() {
	try {
		if (typeof localStorage === 'undefined') return { done: true, stepIdx: 0, rewarded: true }
		const raw = JSON.parse(localStorage.getItem(ONBOARD_KEY) || '{}')
		return {
			done: Boolean(raw.done),
			stepIdx: Math.max(0, Math.min(ONBOARD_STEPS.length, Number(raw.stepIdx || 0))),
			rewarded: Boolean(raw.rewarded),
		}
	} catch {
		return { done: false, stepIdx: 0, rewarded: false }
	}
}

function saveState(st) {
	try {
		if (typeof localStorage !== 'undefined') localStorage.setItem(ONBOARD_KEY, JSON.stringify(st))
	} catch { /* ignore */ }
}

export function resetOnboardingGuide() {
	saveState({ done: false, stepIdx: 0, rewarded: false })
	if (typeof window !== 'undefined' && window.__kktvRefreshOnboard) window.__kktvRefreshOnboard()
}

export function unmountOnboardingGuide() {
	if (typeof document === 'undefined') return
	document.getElementById('kktv-onboard-card')?.remove()
}

export function mountOnboardingGuide(scene) {
	if (typeof document === 'undefined') return null
	let st = loadState()

	const existing = document.getElementById('kktv-onboard-card')
	if (existing) existing.remove()
	if (st.done) {
		window.__kktvOnboardAdvance = () => {}
		window.__kktvRefreshOnboard = () => mountOnboardingGuide(scene)
		return null
	}

	const card = document.createElement('div')
	card.id = 'kktv-onboard-card'
	card.className = 'onboard-card'
	card.addEventListener('pointerdown', (e) => e.stopPropagation())

	const render = () => {
		if (st.done) {
			card.remove()
			return
		}
		const cur = ONBOARD_STEPS[Math.min(st.stepIdx, ONBOARD_STEPS.length - 1)]
		const pct = Math.round((st.stepIdx / ONBOARD_STEPS.length) * 100)
		card.innerHTML = `
			<div class="onboard-head">
				<span>✨ Tân thủ (${st.stepIdx + 1}/${ONBOARD_STEPS.length})</span>
				<button type="button" class="onboard-skip">Bỏ qua</button>
			</div>
			<div class="onboard-step">
				<span class="onboard-ico">${cur.icon}</span>
				<div>
					<div class="onboard-title">${cur.title}</div>
					<div class="onboard-desc">${cur.desc}</div>
				</div>
			</div>
			<div class="onboard-bar"><div class="onboard-bar-fill" style="width:${pct}%"></div></div>
		`
		const skip = card.querySelector('.onboard-skip')
		skip?.addEventListener('click', (e) => {
			e.stopPropagation()
			st.done = true
			saveState(st)
			card.remove()
		})
	}

	const advance = (stepId) => {
		if (st.done) return
		const cur = ONBOARD_STEPS[st.stepIdx]
		if (!cur || cur.id !== stepId) return
		st.stepIdx++
		if (st.stepIdx >= ONBOARD_STEPS.length) {
			st.done = true
			if (!st.rewarded) {
				st.rewarded = true
				progress.reward?.(0, 25)
				scene?.showNotice?.('🎉 Hoàn thành Hướng dẫn Tân thủ! (+25 💎)')
			}
			saveState(st)
			card.remove()
			return
		}
		saveState(st)
		render()
	}

	render()
	document.body.appendChild(card)
	window.__kktvOnboardAdvance = advance
	window.__kktvRefreshOnboard = () => mountOnboardingGuide(scene)
	return card
}
