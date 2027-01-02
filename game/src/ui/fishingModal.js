// Modal Mini-game Câu Cá Cổ Ngữ (Wave 19 — kiểu Stardew Valley + Câu hỏi thưởng 2x Cổ Ngữ)
import {
	createFishingSession,
	stepFishingSession,
	recordFishCaught,
	getFishingCollection,
	FISH_CATALOG,
} from '../fishingEngine.js'
import { pushModal, popModal } from './modalManager.js'
import { speak } from '../speech.js'
import leitner from '../leitner.js'
import progress from '../progress.js'
import audio from '../audio.js'
import { sampleWithoutReplacement, shuffleInPlace } from '../utils/algo.js'

const h = (tag, cls, text) => {
	const el = document.createElement(tag)
	if (cls) el.className = cls
	if (text != null) el.textContent = text
	return el
}

export function openFishingModal({ zoneKey = 'lang_khoi_dau', onClose = null, onReward = null } = {}) {
	document.getElementById('fishing-modal')?.remove()

	const overlay = h('div', 'fish-overlay')
	overlay.id = 'fishing-modal'
	const card = h('div', 'fish-card')

	let rafId = null
	let holding = false
	let lastTs = 0
	let session = createFishingSession(zoneKey)

	const close = () => {
		if (rafId) cancelAnimationFrame(rafId)
		window.removeEventListener('keydown', onKeyDown)
		window.removeEventListener('keyup', onKeyUp)
		overlay.remove()
		popModal('fishing')
		onClose?.()
	}

	const onKeyDown = (e) => {
		if (e.code === 'Space') { e.preventDefault(); holding = true }
		if (e.code === 'Escape') close()
	}
	const onKeyUp = (e) => {
		if (e.code === 'Space') holding = false
	}
	window.addEventListener('keydown', onKeyDown)
	window.addEventListener('keyup', onKeyUp)

	const head = h('div', 'fish-head')
	const colInfo = getFishingCollection()
	head.append(
		h('div', 'fish-title', '🎣 Câu Cá Cổ Ngữ'),
		h('span', 'fish-col-badge', `Sưu tập: ${colInfo.caughtCount}/${colInfo.totalSpecies}`)
	)
	const xBtn = h('button', 'btn alt fish-close-btn', '✕ Đóng')
	xBtn.addEventListener('click', close)
	head.append(xBtn)

	const body = h('div', 'fish-body')
	card.append(head, body)
	overlay.append(card)
	document.body.appendChild(overlay)
	pushModal('fishing', close, () => overlay.isConnected)

	const renderCaught = (caughtItem) => {
		const rec = recordFishCaught(caughtItem.id)
		const newCol = getFishingCollection()
		head.querySelector('.fish-col-badge').textContent = `Sưu tập: ${newCol.caughtCount}/${newCol.totalSpecies}`
		audio.correct?.(3)
		speak(caughtItem.en)
		leitner.record({ en: caughtItem.en, vi: caughtItem.vi, ipa: caughtItem.ipa }, true)
		progress.reward(caughtItem.xp, caughtItem.coins)
		onReward?.()

		const wrap = h('div', 'fish-result')
		wrap.append(
			h('div', 'fish-big-icon', caughtItem.icon),
			h('div', 'fish-caught-name', `${rec.isNewSpecies ? '✨ LOÀI MỚI! ' : ''}${caughtItem.name} (${caughtItem.rarity})`),
			h('div', 'fish-reward-line', `Nhận: +${caughtItem.coins} 💎 · +${caughtItem.xp} KN`),
			h('div', 'fish-word-box', `📜 Cổ Ngữ: ${caughtItem.en} ${caughtItem.ipa} = ${caughtItem.vi}`)
		)

		const bonusHost = h('div', 'fish-bonus-box')
		const distractors = sampleWithoutReplacement(FISH_CATALOG.filter((f) => f.id !== caughtItem.id), 2)
		const choices = shuffleInPlace([caughtItem, ...distractors])
		bonusHost.append(h('div', 'fish-bonus-q', `⚡ Thưởng ×2: “${caughtItem.en}” có nghĩa là gì?`))
		const chRow = h('div', 'fish-bonus-row')
		let answered = false
		choices.forEach((ch) => {
			const b = h('button', 'btn alt fish-ch-btn', ch.vi)
			b.addEventListener('click', () => {
				if (answered) return
				answered = true
				if (ch.id === caughtItem.id) {
					b.style.borderColor = '#4ade80'
					progress.reward(caughtItem.xp, caughtItem.coins)
					bonusHost.append(h('div', 'fish-bonus-ok', `🎉 Đúng rồi! Thưởng thêm +${caughtItem.coins} 💎 · +${caughtItem.xp} KN!`))
					audio.loot?.()
					onReward?.()
				} else {
					b.style.borderColor = '#f87171'
					bonusHost.append(h('div', 'fish-bonus-bad', `Đáp án đúng là: ${caughtItem.vi}`))
				}
			})
			chRow.append(b)
		})
		bonusHost.append(chRow)

		const actRow = h('div', 'fish-act-row')
		const spBtn = h('button', 'quiz-spk-btn', '🔊 Nghe lại từ')
		spBtn.addEventListener('click', () => speak(caughtItem.en))
		const againBtn = h('button', 'btn fish-again-btn', '🎣 Thả cần tiếp')
		againBtn.addEventListener('click', startRound)
		actRow.append(spBtn, againBtn)
		wrap.append(bonusHost, actRow)
		body.replaceChildren(wrap)
	}

	const renderEscaped = () => {
		audio.wrong?.()
		const wrap = h('div', 'fish-result')
		wrap.append(
			h('div', 'fish-big-icon', '💨'),
			h('div', 'fish-caught-name', 'Cá đã thoát mất rồi!'),
			h('div', 'fish-reward-line', 'Mẹo: Nhấn giữ [Space] hoặc nút Kéo Cần để giữ thanh xanh ôm lấy con cá.')
		)
		const againBtn = h('button', 'btn fish-again-btn', '🎣 Thử lại ngay')
		againBtn.addEventListener('click', startRound)
		wrap.append(againBtn)
		body.replaceChildren(wrap)
	}

	const startRound = () => {
		holding = false
		lastTs = 0
		session = createFishingSession(zoneKey)

		const arena = h('div', 'fish-arena')
		const track = h('div', 'fish-track')
		const bar = h('div', 'fish-bar')
		const fishEl = h('div', 'fish-target', session.target.icon)
		track.append(bar, fishEl)

		const progWrap = h('div', 'fish-prog-wrap')
		const progFill = h('div', 'fish-prog-fill')
		progWrap.append(progFill)

		const info = h('div', 'fish-side-info')
		info.append(
			h('div', 'fish-tip', 'Giữ thanh xanh ôm chặt biểu tượng cá tới khi cột lực đầy 100%!'),
			h('div', 'fish-rarity-hint', `Cảm giác dây: Cá ${session.target.rarity}`)
		)
		const holdBtn = h('button', 'btn fish-hold-btn', '🎣 GIỮ ĐỂ KÉO CẦN (Space)')
		const startHold = (e) => { e.preventDefault(); holding = true; holdBtn.classList.add('active') }
		const stopHold = () => { holding = false; holdBtn.classList.remove('active') }
		holdBtn.addEventListener('mousedown', startHold)
		holdBtn.addEventListener('touchstart', startHold, { passive: false })
		window.addEventListener('mouseup', stopHold)
		window.addEventListener('touchend', stopHold)
		info.append(holdBtn)

		arena.append(track, progWrap, info)
		body.replaceChildren(arena)

		const tick = (ts) => {
			if (!overlay.isConnected) return
			if (!lastTs) lastTs = ts
			const dt = (ts - lastTs) / 1000
			lastTs = ts
			stepFishingSession(session, dt, holding)
			bar.style.bottom = `${session.barY}%`
			bar.style.height = `${session.barH}%`
			fishEl.style.bottom = `${session.fishY}%`
			progFill.style.height = `${session.progress}%`
			if (session.status === 'caught') {
				renderCaught(session.target)
				return
			}
			if (session.status === 'escaped') {
				renderEscaped()
				return
			}
			rafId = requestAnimationFrame(tick)
		}
		rafId = requestAnimationFrame(tick)
	}

	startRound()
}
