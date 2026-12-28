import audio from '../audio'
import quests from '../quests'

const SETTINGS_KEY = 'kktv_settings_v1'

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

export function loadGameSettings() {
	try {
		const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
		return {
			textSpeed: ['slow', 'normal', 'fast'].includes(raw.textSpeed) ? raw.textSpeed : 'normal',
			showHints: raw.showHints !== false,
		}
	} catch {
		return { textSpeed: 'normal', showHints: true }
	}
}

export function saveGameSettings(s) {
	try {
		localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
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
	secDisp.append(fsRow, speedRow, hintRow)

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
	secData.append(dataRow)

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

export function renderQuestsModal(root) {
	const existing = root.querySelector('.bagmodal')
	if (existing) existing.remove()
	const modal = h('div', 'bagmodal')
	const head = h('div', 'baghead')
	head.append(h('h3', null, '📜 BẢNG NHIỆM VỤ SƠN MÔN'))
	const close = h('button', 'back-sm', '✕ Đóng')
	close.addEventListener('click', () => modal.remove())
	head.append(close)

	const list = h('div', 'quest-list')
	const statusLabels = {
		available: '🟡 Có thể nhận',
		active: '🔵 Đang thực hiện',
		done: '✅ Đã hoàn thành',
		locked: '🔒 Chưa mở khóa',
	}
	quests.getAll().forEach((q) => {
		const row = h('div', `quest-item st-${q.status}`)
		const top = h('div', 'quest-top')
		top.append(h('span', 'quest-type', `[${q.type}] ${q.title}`), h('span', 'quest-st', statusLabels[q.status] || q.status))
		const desc = h('div', 'quest-desc', q.desc)
		const rew = h('div', 'quest-rew', `Thưởng: +${q.xp} KN · +${q.coins} Linh thạch`)
		row.append(top, desc, rew)
		list.append(row)
	})
	modal.append(head, list)
	root.append(modal)
}
