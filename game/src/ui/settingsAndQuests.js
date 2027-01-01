import audio from '../audio'
import quests from '../quests'
import storage from '../storage'
import { playIntroCutscene, playEndingCutscene, playZoneIntroCutscene, ZONE_INTRO_SCENES, storyProgress } from './cutscenes'
import { pushModal, popModal } from './modalManager'
import achievements, { collectLiveSnapshot } from '../achievements'
import progress from '../progress'
import leitner from '../leitner'
import academy from '../academy'
import { getTouchMode, setTouchMode } from './mobileControls'
import { resetOnboardingGuide } from './onboarding'

const SETTINGS_KEY = 'kktv_settings_v1'

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

export function getDefaultGraphicsQuality() {
	try {
		if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches) {
			return 'medium'
		}
	} catch { /* ignore */ }
	return 'high'
}

export function loadGameSettings() {
	try {
		const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
		const fallbackQuality = getDefaultGraphicsQuality()
		return {
			textSpeed: ['slow', 'normal', 'fast'].includes(raw.textSpeed) ? raw.textSpeed : 'normal',
			showHints: raw.showHints !== false,
			reduceShake: Boolean(raw.reduceShake),
			graphicsQuality: ['high', 'medium', 'off'].includes(raw.graphicsQuality) ? raw.graphicsQuality : fallbackQuality,
		}
	} catch {
		return { textSpeed: 'normal', showHints: true, reduceShake: false, graphicsQuality: getDefaultGraphicsQuality() }
	}
}

export function saveGameSettings(s) {
	try {
		localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
	} catch {
		/* ignore */
	}
	try {
		if (typeof window !== 'undefined') {
			window.dispatchEvent(new CustomEvent('kktv:settings-changed', { detail: { ...s } }))
		}
	} catch {
		/* ignore */
	}
}

export function buildSettingsScreen(root, onBackHome, onAudioSync) {
	const wrap = h('div', 'overlay hidden')
	wrap.id = 'settings'

	const card = h('div', 'panel settings-card')
	const head = h('div', 'settings-head')
	head.append(h('h2', null, '⚙️ CÀI ĐẶT HỆ THỐNG'), h('span', 'settings-sub', 'Âm thanh · Hiển thị & Điều khiển · Dữ liệu'))

	const notice = h('div', 'settings-notice hidden')

	// 1. Âm thanh
	const secAudio = h('div', 'set-sec')
	secAudio.append(h('div', 'set-title', '🔊 ÂM THANH'))

	const bgmRow = h('div', 'set-row')
	const bgmBtn = h('button', 'set-toggle', audio.isBgmEnabled() ? '🎵 Nhạc nền (BGM): Bật' : '🔇 Nhạc nền (BGM): Tắt')
	const bgmRange = document.createElement('input')
	bgmRange.type = 'range'
	bgmRange.min = '0'
	bgmRange.max = '100'
	bgmRange.value = String(Math.round(audio.getBgmVolume() * 100))
	bgmRange.className = 'set-range'
	bgmBtn.addEventListener('click', () => {
		const on = audio.toggleBgm()
		bgmBtn.textContent = on ? '🎵 Nhạc nền (BGM): Bật' : '🔇 Nhạc nền (BGM): Tắt'
		onAudioSync?.()
	})
	bgmRange.addEventListener('input', () => audio.setBgmVolume(Number(bgmRange.value) / 100))
	bgmRow.append(bgmBtn, bgmRange)

	const sfxRow = h('div', 'set-row')
	const sfxBtn = h('button', 'set-toggle', audio.isSfxEnabled() ? '⚔ Hiệu ứng (SFX): Bật' : '🔕 Hiệu ứng (SFX): Tắt')
	const sfxRange = document.createElement('input')
	sfxRange.type = 'range'
	sfxRange.min = '0'
	sfxRange.max = '100'
	sfxRange.value = String(Math.round(audio.getSfxVolume() * 100))
	sfxRange.className = 'set-range'
	sfxBtn.addEventListener('click', () => {
		const on = audio.toggleSfx()
		sfxBtn.textContent = on ? '⚔ Hiệu ứng (SFX): Bật' : '🔕 Hiệu ứng (SFX): Tắt'
		onAudioSync?.()
	})
	sfxRange.addEventListener('input', () => audio.setSfxVolume(Number(sfxRange.value) / 100))
	sfxRow.append(sfxBtn, sfxRange)
	secAudio.append(bgmRow, sfxRow)

	// 2. Hiển thị & Điều khiển
	const st = loadGameSettings()
	const secDisp = h('div', 'set-sec')
	secDisp.append(h('div', 'set-title', '🖥 HIỂN THỊ & ĐIỀU KHIỂN'))

	const fsRow = h('div', 'set-row')
	fsRow.append(h('span', 'set-lbl', 'Chế độ toàn màn hình:'))
	const fsBtn = h('button', 'set-toggle', document.fullscreenElement ? '🗗 Thoát toàn màn hình' : '⛶ Bật toàn màn hình')
	fsBtn.addEventListener('click', async () => {
		try {
			if (!document.fullscreenElement) {
				await document.documentElement.requestFullscreen?.()
			} else {
				await document.exitFullscreen?.()
			}
			fsBtn.textContent = document.fullscreenElement ? '🗗 Thoát toàn màn hình' : '⛶ Bật toàn màn hình'
		} catch {
			notice.textContent = '⚠ Trình duyệt không cho phép toàn màn hình tự động.'
			notice.classList.remove('hidden')
		}
	})
	fsRow.append(fsBtn)

	const speedRow = h('div', 'set-row')
	speedRow.append(h('span', 'set-lbl', 'Tốc độ chữ hội thoại:'))
	const speedBtns = h('div', 'set-pills')
	const speedLabels = [
		['slow', 'Chậm'],
		['normal', 'Vừa'],
		['fast', 'Nhanh'],
	]
	const syncSpeedPills = () => {
		speedBtns.querySelectorAll('button').forEach((b) => {
			b.classList.toggle('active', b.dataset.val === st.textSpeed)
		})
	}
	speedLabels.forEach(([val, lbl]) => {
		const b = h('button', 'set-pill', lbl)
		b.dataset.val = val
		b.addEventListener('click', () => {
			st.textSpeed = val
			saveGameSettings(st)
			syncSpeedPills()
		})
		speedBtns.append(b)
	})
	syncSpeedPills()
	speedRow.append(speedBtns)

	const hintRow = h('div', 'set-row')
	hintRow.append(h('span', 'set-lbl', 'Hướng dẫn phím tắt (WASD, M, E, I):'))
	const hintBtn = h('button', 'set-toggle', st.showHints ? '⌨ Hướng dẫn phím: Bật' : '⌨ Hướng dẫn phím: Tắt')
	hintBtn.addEventListener('click', () => {
		st.showHints = !st.showHints
		saveGameSettings(st)
		hintBtn.textContent = st.showHints ? '⌨ Hướng dẫn phím: Bật' : '⌨ Hướng dẫn phím: Tắt'
	})
	hintRow.append(hintBtn)
	const shakeRow = h('div', 'set-row')
	shakeRow.append(h('span', 'set-lbl', 'Giảm rung màn hình khi đánh:'))
	const shakeBtn = h('button', 'set-toggle', st.reduceShake ? '🧘 Giảm rung: Bật' : '💥 Rung màn hình: Bật')
	shakeBtn.addEventListener('click', () => {
		st.reduceShake = !st.reduceShake
		saveGameSettings(st)
		shakeBtn.textContent = st.reduceShake ? '🧘 Giảm rung: Bật' : '💥 Rung màn hình: Bật'
	})
	shakeRow.append(shakeBtn)

	const gfxRow = h('div', 'set-row')
	gfxRow.append(h('span', 'set-lbl', 'Hiệu ứng đồ họa (Shader):'))
	const gfxPills = h('div', 'set-pills')
	const syncGfxPills = () => {
		gfxPills.querySelectorAll('button').forEach((b) => {
			b.classList.toggle('active', b.dataset.val === st.graphicsQuality)
		})
	}
	;[
		['high', 'Cao'],
		['medium', 'Vừa'],
		['off', 'Tắt'],
	].forEach(([val, lbl]) => {
		const b = h('button', 'set-pill', lbl)
		b.dataset.val = val
		b.addEventListener('click', () => {
			st.graphicsQuality = val
			saveGameSettings(st)
			syncGfxPills()
		})
		gfxPills.append(b)
	})
	syncGfxPills()
	gfxRow.append(gfxPills)

	const touchRow = h('div', 'set-row')
	touchRow.append(h('span', 'set-lbl', 'Điều khiển cảm ứng (Mobile):'))
	const touchPills = h('div', 'set-pills')
	let curTouch = getTouchMode()
	const syncTouchPills = () => {
		touchPills.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.val === curTouch))
	}
	;[
		['auto', 'Tự động'],
		['on', 'Bật'],
		['off', 'Tắt'],
	].forEach(([val, lbl]) => {
		const b = h('button', 'set-pill', lbl)
		b.dataset.val = val
		b.addEventListener('click', () => {
			curTouch = setTouchMode(val)
			syncTouchPills()
		})
		touchPills.append(b)
	})
	syncTouchPills()
	touchRow.append(touchPills)

	const onboardRow = h('div', 'set-row')
	onboardRow.append(h('span', 'set-lbl', 'Hướng dẫn Tân thủ 4 bước:'))
	const onboardBtn = h('button', 'set-toggle', '❓ Xem lại Hướng dẫn Tân thủ')
	onboardBtn.addEventListener('click', () => {
		resetOnboardingGuide()
		notice.textContent = '✅ Đã bật lại Hướng dẫn Tân thủ 4 bước khi quay về bản đồ!'
		notice.classList.remove('hidden')
	})
	onboardRow.append(onboardBtn)

	const shortcutRow = h('div', 'set-row')
	shortcutRow.append(h('span', 'set-lbl', 'Bảng tra cứu phím tắt nhanh:'))
	const shortcutBtn = h('button', 'set-toggle', '⌨ Xem Bảng Phím Tắt [H]')
	shortcutBtn.addEventListener('click', () => renderShortcutsModal(root))
	shortcutRow.append(shortcutBtn)

	secDisp.append(fsRow, speedRow, hintRow, shakeRow, gfxRow, touchRow, onboardRow, shortcutRow)

	// 3. Dữ liệu
	const secData = h('div', 'set-sec')
	secData.append(h('div', 'set-title', '💾 DỮ LIỆU TIẾN TRÌNH'))
	const dataRow = h('div', 'set-row')
	const saveBtn = h('button', 'set-toggle', '💾 Lưu tiến trình')
	saveBtn.addEventListener('click', () => {
		saveGameSettings(st)
		notice.textContent = '✅ Đã lưu tiến trình và cài đặt vào trình duyệt!'
		notice.classList.remove('hidden')
	})

	const resetWrap = h('div', 'set-reset-wrap')
	const resetBtn = h('button', 'set-danger', '🗑 Đặt lại game')
	const confirmBox = h('div', 'set-confirm hidden')
	confirmBox.append(h('span', null, 'Xóa toàn bộ tiến trình?'))
	const yesBtn = h('button', 'set-danger', 'Xác nhận xóa')
	const noBtn = h('button', 'set-toggle', 'Hủy')
	yesBtn.addEventListener('click', () => {
		Object.keys(localStorage).forEach((k) => {
			if (k.startsWith('kktv_')) localStorage.removeItem(k)
		})
		window.location.reload()
	})
	noBtn.addEventListener('click', () => confirmBox.classList.add('hidden'))
	resetBtn.addEventListener('click', () => confirmBox.classList.remove('hidden'))
	confirmBox.append(yesBtn, noBtn)
	resetWrap.append(resetBtn, confirmBox)
	dataRow.append(saveBtn, resetWrap)
	// M13: Xuất / Nhập file lưu JSON an toàn (kèm saveVersion & sao lưu bản cũ)
	const ioRow = h('div', 'set-row')
	const exportBtn = h('button', 'set-toggle', '📤 Xuất file lưu (.json)')
	exportBtn.addEventListener('click', () => {
		const json = storage.exportAllSavesJson()
		const blob = new Blob([json], { type: 'application/json' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = `kiem_khach_save_v${storage.saveVersion}.json`
		a.click()
		URL.revokeObjectURL(url)
		notice.textContent = '✅ Đã xuất file lưu JSON!'
		notice.classList.remove('hidden')
	})
	const importLabel = h('label', 'set-toggle', '📥 Nhập file lưu (.json)')
	importLabel.style.cssText = 'cursor:pointer;display:inline-flex;align-items:center;justify-content:center'
	const importInput = document.createElement('input')
	importInput.type = 'file'
	importInput.accept = '.json,application/json'
	importInput.style.display = 'none'
	importInput.addEventListener('change', async () => {
		const file = importInput.files?.[0]
		if (!file) return
		const text = await file.text()
		const res = storage.importAllSavesJson(text)
		notice.textContent = res.ok ? `✅ ${res.msg}` : `⚠ ${res.msg}`
		notice.classList.remove('hidden')
		importInput.value = ''
	})
	importLabel.append(importInput)
	ioRow.append(exportBtn, importLabel)
	secData.append(dataRow, ioRow)

	const backBtn = h('button', 'btn primary set-back', '⬅ Quay lại Trang Chủ')
	backBtn.addEventListener('click', () => {
		wrap.classList.add('hidden')
		onBackHome?.()
	})

	card.append(head, notice, secAudio, secDisp, secData, backBtn)
	wrap.append(card)
	root.append(wrap)
	return wrap
}

// Mở bảng Cài Đặt ngay trong bản đồ 7 Thế Giới (cập nhật live Shader, Giảm rung, Mobile, Âm lượng)
export function openInWorldSettingsModal(root, onClose = null) {
	if (!root) return null
	const existing = root.querySelector('#inworld-settings-modal')
	if (existing) existing.remove()
	let wrap = null
	const closeModal = () => {
		if (!wrap?.isConnected) return
		wrap.remove()
		popModal('settings')
		onClose?.()
	}
	wrap = buildSettingsScreen(root, closeModal)
	wrap.id = 'inworld-settings-modal'
	wrap.classList.remove('hidden')
	wrap.style.zIndex = '9800'
	const backBtn = wrap.querySelector('.set-back')
	if (backBtn) backBtn.textContent = '✕ Đóng [Esc]'
	wrap.addEventListener('pointerdown', (e) => e.stopPropagation())
	pushModal('settings', closeModal, () => Boolean(wrap?.isConnected))
	return wrap
}

export function renderShortcutsModal(root, opts = {}) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal')
	modal.addEventListener('pointerdown', (e) => e.stopPropagation())
	const head = h('div', 'baghead')
	head.append(h('h3', null, '⌨️ BẢNG PHÍM TẮT [H]'))
	const closeModal = () => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('shortcuts')
		opts.onClose?.()
	}
	const close = h('button', 'back-sm', '✕ Đóng [Esc]')
	close.addEventListener('click', (e) => { e.stopPropagation(); closeModal() })
	pushModal('shortcuts', closeModal, () => modal.isConnected)
	head.append(close)

	const grid = h('div', 'shortcut-grid')
	const makeCol = (title, rows) => {
		const col = h('div', 'shortcut-col')
		col.append(h('div', 'shortcut-col-title', title))
		rows.forEach(([k, desc]) => {
			const r = h('div', 'shortcut-row')
			r.append(h('span', 'shortcut-key', k), h('span', null, desc))
			col.append(r)
		})
		return col
	}
	grid.append(
		makeCol('🗺 Bản đồ & Khám phá', [
			['WASD / ↑↓←→', 'Di chuyển nhân vật'],
			['Shift', 'Chạy nhanh'],
			['R', 'Cưỡi / Xuống Linh Thú'],
			['F', 'Bật / tắt Ngự Kiếm bay'],
			['E / Space', 'Tương tác NPC, cổng, rương'],
			['M', 'Bản đồ 7 Thế Giới'],
			['I', 'Hành trang & Đội hình'],
			['K', 'Cây Kỹ Năng'],
			['C', 'Lò Rèn & Đài Đan'],
			['H', 'Mở bảng phím tắt này'],
			['F2 / F3', 'Chỉnh Walkmask / FPS HUD'],
		]),
		makeCol('⚔️ Chiến đấu & Học tập', [
			['A / B / C / D', 'Chọn đáp án trắc nghiệm'],
			['1', 'Dùng Đan Hồi Máu'],
			['2', 'Dùng Bùa Miễn Ngã'],
			['R', 'Nghe lại câu tiếng Anh'],
			['Esc', 'Đóng khung hiện tại'],
			['Click NPC', 'Trò chuyện & mở tính năng'],
			['Click Cổng', 'Chuyển vùng tức thì'],
		])
	)
	modal.append(head, grid)
	root.append(modal)
}

export function renderAchievementsModal(root, onTitleChanged = null, opts = {}) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal')
	modal.addEventListener('pointerdown', (e) => e.stopPropagation())
	const head = h('div', 'baghead')
	head.append(h('h3', null, '🏆 THÀNH TỰU & DANH HIỆU TU TIÊN'))
	const closeModal = (isSwitching = false) => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('achievements')
		if (!isSwitching) opts.onClose?.()
	}
	const close = h('button', 'back-sm', '✕ Đóng [Esc]')
	close.addEventListener('click', (e) => { e.stopPropagation(); closeModal(false) })
	pushModal('achievements', () => closeModal(false), () => modal.isConnected)
	head.append(close)

	const navRow = h('div', 'bagtabs')
	const qBtn = h('button', 'bagtab', '📜 Bảng Nhiệm Vụ')
	qBtn.addEventListener('click', () => {
		closeModal(true)
		renderQuestsModal(root, { onClose: opts.onClose, onTitleChanged })
	})
	const aBtn = h('button', 'bagtab active', '🏆 Thành Tựu & Danh Hiệu')
	navRow.append(qBtn, aBtn)

	const grid = h('div', 'ach-grid')
	const draw = () => {
		grid.replaceChildren()
		const eq = achievements.getEquippedTitle()
		achievements.getItems().forEach((item) => {
			const card = h('div', `ach-card${item.unlocked ? ' unlocked' : ''}`)
			const ico = h('div', 'ach-card-ico', item.icon)
			const body = h('div', 'ach-card-body')
			body.append(
				h('div', 'ach-card-title', `${item.unlocked ? '「' + item.title + '」' : item.title}`),
				h('div', 'ach-card-desc', item.desc),
				h('div', 'ach-card-rew', item.unlocked ? `✅ Đã mở khóa · +${item.rewardCoins} 💎` : `🔒 Thưởng: +${item.rewardCoins} 💎`)
			)
			const isEq = eq?.id === item.id
			const btn = h('button', `ach-equip-btn${isEq ? ' active' : ''}`, !item.unlocked ? 'Chưa mở' : isEq ? 'Đang đeo' : 'Đeo danh hiệu')
			btn.disabled = !item.unlocked
			btn.addEventListener('click', () => {
				const next = achievements.setEquippedTitle(isEq ? '' : item.id)
				onTitleChanged?.(next)
				window.__kktvRefreshHeroTitle?.()
				draw()
			})
			card.append(ico, body, btn)
			grid.append(card)
		})
	}
	draw()
	modal.append(head, navRow, grid)
	root.append(modal)
}

export function renderQuestsModal(root, opts = {}) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal')
	modal.addEventListener('pointerdown', (e) => e.stopPropagation())
	const head = h('div', 'baghead')
	head.append(h('h3', null, '📜 BẢNG NHIỆM VỤ SƠN MÔN'))
	const closeModal = (isSwitching = false) => {
		if (!modal.isConnected) return
		modal.remove()
		popModal('quests')
		if (!isSwitching) opts.onClose?.()
	}
	const close = h('button', 'back-sm', '✕ Đóng [Esc]')
	close.addEventListener('click', (e) => { e.stopPropagation(); closeModal(false) })
	pushModal('quests', () => closeModal(false), () => modal.isConnected)
	head.append(close)

	const switchRow = h('div', 'bagtabs')
	const qTab = h('button', 'bagtab active', '📜 Nhiệm Vụ')
	const aTab = h('button', 'bagtab', '🏆 Thành Tựu & Danh Hiệu')
	aTab.addEventListener('click', () => {
		closeModal(true)
		renderAchievementsModal(root, opts.onTitleChanged, { onClose: opts.onClose })
	})
	switchRow.append(qTab, aTab)

	const list = h('div', 'quest-list')
	const statusLabels = {
		available: '🟡 Có thể nhận',
		active: '🔵 Đang thực hiện',
		ready: '🎁 Sẵn sàng trả',
		done: '✅ Đã hoàn thành',
		claimed: '✅ Đã nhận thưởng',
		locked: '🔒 Chưa mở khóa',
	}
	const renderRows = () => {
		list.replaceChildren()
		quests.getAll().forEach((q) => {
			const row = h('div', `quest-item st-${q.status}`)
			const top = h('div', 'quest-top')
			top.append(h('span', 'quest-type', `[${q.type}] ${q.title}`), h('span', 'quest-st', statusLabels[q.status] || q.status))
			const desc = h('div', 'quest-desc', q.desc)
			const rew = h('div', 'quest-rew', `Thưởng: +${q.xp} KN · +${q.coins} Linh thạch`)
			row.append(top, desc, rew)
			if (q.status === 'ready') {
				const claimBtn = h('button', 'ach-equip-btn active', '🎁 Nhận thưởng ngay')
				claimBtn.style.marginTop = '6px'
				claimBtn.addEventListener('click', (ev) => {
					ev.stopPropagation()
					const res = quests.claimQuestById(q.id)
					if (res.ok) {
						audio.item?.()
						achievements.syncAndReward(
							collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests }),
							progress,
							true
						)
						window.__kktvCurrentScene?.refreshHud?.()
						renderRows()
					}
				})
				row.append(claimBtn)
			} else if (q.status === 'available') {
				const accBtn = h('button', 'ach-equip-btn', '✔ Nhận nhiệm vụ')
				accBtn.style.marginTop = '6px'
				accBtn.addEventListener('click', (ev) => {
					ev.stopPropagation()
					if (quests.acceptQuestById(q.id)) {
						window.__kktvCurrentScene?.refreshHud?.()
						renderRows()
					}
				})
				row.append(accBtn)
			}
			list.append(row)
		})
	}
	renderRows()
	const replayRow = h('div', 'bagtabs')
	const introBtn = h('button', 'bagtab', '🎬 Xem lại Intro 5 cảnh')
	introBtn.addEventListener('click', () => playIntroCutscene(null, { forceReplay: true }))
	const endBtn = h('button', 'bagtab', '🎬 Xem lại Kết thúc')
	endBtn.addEventListener('click', () => playEndingCutscene({}))
	replayRow.append(introBtn, endBtn)
	Object.entries(ZONE_INTRO_SCENES).forEach(([zKey, info]) => {
		const zb = h('button', 'bagtab', `🎞 ${info.title.split('·')[1]?.trim() || zKey}`)
		zb.addEventListener('click', () => playZoneIntroCutscene(zKey, null, { forceReplay: true }))
		replayRow.append(zb)
	})
	modal.append(head, switchRow, replayRow, list)
	root.append(modal)
}
