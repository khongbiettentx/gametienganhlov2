// Học Viện Cổ Ngữ Studio — Giao diện học 4 kỹ năng chuyên sâu (Nghe · Nói · Đọc · Viết · Bảng CEFR)
import academy, { ACADEMY_LEVELS, ACADEMY_BANK, ACADEMY_BUFF_META, STREAK_FREEZE_COST, MAX_STREAK_FREEZES, computeCefrDashboard } from '../academy.js'
import { TOEIC_LEVELS, TOEIC_BANK } from '../toeicData.js'
import toeicProgress from '../toeicProgress.js'
import { GRAMMAR_TOPICS, checkGrammarAnswer } from '../grammarData.js'
import { buildWeakSpotSprint } from '../adaptiveReview.js'
import progress from '../progress.js'
import {
	buildListenCloze,
	buildListenDictation,
	tokenizeInteractiveText,
	evaluateSpeakingAttempt,
	parseReadingStudy,
	buildWordTiles,
	diffLetters,
	revealHint,
	buildFreeWritingTargets,
	evaluateFreeWritingLive,
} from '../academyEngine.js'
import { getAllWords, validateFreeWriting } from '../wordBank.js'

const wordBankIndex = new Map()
const getWordBankAdapter = () => {
	if (!wordBankIndex.size) {
		for (const w of getAllWords() || []) {
			const k = String(w?.en || '').trim().toLowerCase()
			if (k && !wordBankIndex.has(k)) wordBankIndex.set(k, w)
		}
	}
	return {
		getAllWords,
		findWord: (n) => wordBankIndex.get(String(n || '').trim().toLowerCase()) || null,
		validateFreeWriting,
	}
}
const wordBank = getWordBankAdapter()
import leitner from '../leitner.js'
import storage from '../storage.js'
import { ZONE_VOCAB } from '../zoneVocab.js'
import { speak, speakSlow } from '../speech.js'
import audio from '../audio.js'

const h = (tag, cls, text) => {
	const el = document.createElement(tag)
	if (cls) el.className = cls
	if (text != null) el.textContent = text
	return el
}

const fmtSec = (sec) => {
	const m = Math.floor(sec / 60)
	const s = sec % 60
	return `${m}:${String(s).padStart(2, '0')}`
}

export function createAcademyStudio({ onClose, renderQuickWrongDrill }) {
	const root = h('div', 'screen modal hidden acad-studio-overlay')
	root.id = 'daily'

	const state = {
		track: 'classic', // classic | toeic
		tab: 'listen',
		level: 'basic',
		toeicLevel: 't350',
		listenMode: 'mcq', // mcq | cloze | dict
		speakMode: 'shadow', // shadow | dialogue
		listenRate: 1.0,
		listenPlays: 0,
		combo: 1,
		activeRec: null,
		poolCursor: { listen: 0, speak: 0, read: 0, write: 0 },
		popoverEl: null,
	}

	const stopMic = () => {
		if (state.activeRec) {
			try { state.activeRec.stop() } catch { /* ignore */ }
			state.activeRec = null
		}
	}

	const closePopover = () => {
		if (state.popoverEl) {
			state.popoverEl.remove()
			state.popoverEl = null
		}
	}

	const shell = h('div', 'acad-studio-shell')
	const header = h('div', 'acad-studio-head')
	const titleWrap = h('div', 'acad-studio-title-wrap')
	titleWrap.append(
		h('div', 'acad-studio-title', '🎓 Học Viện Cổ Ngữ Studio'),
		h('div', 'acad-studio-sub', 'Tu luyện 4 kỹ năng Cổ Ngữ & TOEIC (0–850+) — hoàn thành nhận Buff 10 phút, EXP & Linh Thạch')
	)
	const trackSwitch = h('div', 'acad-track-switch')
	const btnTrackClassic = h('button', 'acad-track-btn sel', '🏯 Cổ Ngữ (A1–C1)')
	btnTrackClassic.type = 'button'
	const btnTrackToeic = h('button', 'acad-track-btn', '🎯 Luyện Thi TOEIC (0–850+)')
	btnTrackToeic.type = 'button'
	const setTrack = (nextTrack) => {
		if (state.track === nextTrack) return
		stopMic()
		closePopover()
		state.track = nextTrack
		state.poolCursor = { listen: 0, speak: 0, read: 0, write: 0 }
		btnTrackClassic.classList.toggle('sel', nextTrack === 'classic')
		btnTrackToeic.classList.toggle('sel', nextTrack === 'toeic')
		renderActiveTab()
	}
	btnTrackClassic.addEventListener('click', () => setTrack('classic'))
	btnTrackToeic.addEventListener('click', () => setTrack('toeic'))
	trackSwitch.append(btnTrackClassic, btnTrackToeic)

	const closeBtn = h('button', 'btn alt acad-close-btn', '✕ Đóng')
	closeBtn.type = 'button'
	closeBtn.addEventListener('click', () => {
		stopMic()
		closePopover()
		onClose?.()
	})
	header.append(titleWrap, trackSwitch, closeBtn)

	const metricsBar = h('div', 'acad-metrics-bar')
	const tabsBar = h('div', 'acad-tabs-bar')
	const buffBar = h('div', 'acad-buff-bar')
	const stage = h('div', 'acad-stage')

	shell.append(header, metricsBar, buffBar, tabsBar, stage)
	root.append(shell)

	root.addEventListener('click', (ev) => {
		if (state.popoverEl && !ev.target.closest('.acad-word-pop') && !ev.target.closest('.acad-tok-word')) {
			closePopover()
		}
	})

	const showWordPopover = (anchorEl, token) => {
		closePopover()
		const pop = h('div', 'acad-word-pop')
		const wTitle = h('div', 'acad-pop-title')
		wTitle.append(h('b', null, token.word), token.ipa ? h('span', 'acad-pop-ipa', token.ipa) : document.createTextNode(''))
		const meaning = h('div', 'acad-pop-vi', token.vi || 'Từ vựng tiếng Anh — nhấn Nghe để luyện phát âm.')
		const row = h('div', 'acad-pop-actions')
		const bListen = h('button', 'quiz-spk-btn', '🔊 Nghe')
		bListen.addEventListener('click', () => speak(token.word))
		const bSlow = h('button', 'quiz-spk-btn', '🐢 0.7x')
		bSlow.addEventListener('click', () => speakSlow(token.word))
		const bSave = h('button', 'quiz-spk-btn acad-save-btn', '⭐ Lưu Sổ Từ')
		bSave.addEventListener('click', () => {
			leitner.record({ en: token.word, vi: token.vi || token.word, ipa: token.ipa || '' }, false)
			bSave.textContent = '✓ Đã lưu SRS'
			bSave.disabled = true
			audio.correct?.(1)
		})
		row.append(bListen, bSlow, bSave)
		pop.append(wTitle, meaning, row)
		shell.append(pop)
		const shellRect = shell.getBoundingClientRect()
		const ancRect = anchorEl.getBoundingClientRect()
		const left = Math.max(12, Math.min(shellRect.width - 260, ancRect.left - shellRect.left))
		const top = Math.max(12, Math.min(shellRect.height - 130, ancRect.bottom - shellRect.top + 8))
		pop.style.left = `${left}px`
		pop.style.top = `${top}px`
		state.popoverEl = pop
	}

	const renderInteractiveTokens = (container, tokens, evidence = '') => {
		container.replaceChildren()
		const evNorm = evidence ? evidence.trim().toLowerCase() : ''
		const fullText = tokens.map((t) => t.raw).join('')
		const evStart = evNorm ? fullText.toLowerCase().indexOf(evNorm) : -1
		const evEnd = evStart >= 0 ? evStart + evNorm.length : -1
		let cursor = 0

		tokens.forEach((tok) => {
			const len = tok.raw.length
			const inEvidence = evStart >= 0 && cursor >= evStart && cursor + len <= evEnd
			cursor += len
			if (!tok.isWord) {
				const sp = document.createTextNode(tok.raw)
				if (inEvidence) {
					const m = h('mark', 'acad-evidence')
					m.append(sp)
					container.append(m)
				} else {
					container.append(sp)
				}
				return
			}
			const span = h('span', `acad-tok-word ${tok.isKey ? 'is-key' : ''} ${inEvidence ? 'acad-evidence' : ''}`, tok.raw)
			span.title = tok.vi ? `${tok.word}: ${tok.vi}` : 'Nhấn để nghe & lưu Sổ Từ'
			span.addEventListener('click', (ev) => {
				ev.stopPropagation()
				speak(tok.word)
				showWordPopover(span, tok)
			})
			container.append(span)
		})
	}

	const getCurrentItem = (skill) => {
		const isToeic = state.track === 'toeic'
		const pool = isToeic
			? (TOEIC_BANK[skill]?.[state.toeicLevel] || TOEIC_BANK[skill]?.t350 || [])
			: (ACADEMY_BANK[skill]?.[state.level] || ACADEMY_BANK[skill]?.basic || [])
		if (!pool.length) return null
		const idx = state.poolCursor[skill] % pool.length
		return { item: pool[idx], idx, total: pool.length }
	}

	const advanceCursor = (skill) => {
		state.poolCursor[skill] = (state.poolCursor[skill] || 0) + 1
	}

	const refreshChrome = () => {
		const st = academy.getStats()
		const dash = computeCefrDashboard({
			zoneVocab: ZONE_VOCAB,
			leitnerAll: leitner.getAll(),
			wrongWords: storage.getWrongList(),
			academyStats: st,
		})

		metricsBar.replaceChildren()
		const pills = [
			['CEFR', dash.cefrLevel, 'is-gold'],
			['Hôm nay', `${st.dailyDone.length}/4 môn`, ''],
			['Chuỗi', `🔥 ${st.streak} ngày`, ''],
			['Combo', `⚡ ×${state.combo}`, state.combo >= 3 ? 'is-emerald' : ''],
			['Chính xác', `${st.accuracy}%`, ''],
		]
		pills.forEach(([k, v, cls]) => {
			const p = h('div', `acad-metric-pill ${cls}`)
			p.append(h('span', 'acad-m-k', k), h('b', 'acad-m-v', v))
			metricsBar.append(p)
		})

		const freezePill = h('button', 'acad-freeze-btn', `🧊 Giữ chuỗi ${st.streakFreezes || 0}/${MAX_STREAK_FREEZES} (+${STREAK_FREEZE_COST}💎)`)
		freezePill.title = 'Tự động giữ chuỗi học khi lỡ nghỉ 1 ngày'
		freezePill.addEventListener('click', () => {
			const res = academy.buyStreakFreeze()
			freezePill.textContent = res.ok ? `✓ ${res.freezes}/${MAX_STREAK_FREEZES}` : res.msg
			setTimeout(() => refreshChrome(), 1200)
		})
		metricsBar.append(freezePill)

		const lvlWrap = h('div', 'acad-lvl-pills')
		if (state.track === 'toeic') {
			TOEIC_LEVELS.forEach((lv) => {
				const b = h('button', `acad-lvl-btn ${state.toeicLevel === lv.id ? 'sel' : ''}`, lv.short)
				b.title = lv.label
				b.addEventListener('click', () => {
					stopMic()
					closePopover()
					state.toeicLevel = lv.id
					state.poolCursor = { listen: 0, speak: 0, read: 0, write: 0 }
					renderActiveTab()
				})
				lvlWrap.append(b)
			})
		} else {
			ACADEMY_LEVELS.forEach((lv) => {
				const b = h('button', `acad-lvl-btn ${state.level === lv.id ? 'sel' : ''}`, lv.id === 'basic' ? 'A1–A2' : lv.id === 'inter' ? 'B1' : 'B2–C1')
				b.title = lv.label
				b.addEventListener('click', () => {
					stopMic()
					closePopover()
					state.level = lv.id
					renderActiveTab()
				})
				lvlWrap.append(b)
			})
		}
		metricsBar.append(lvlWrap)

		buffBar.replaceChildren()
		const active = academy.getActiveBuffs()
		if (!active.list.length) {
			buffBar.append(h('span', 'acad-buff-hint', '✨ Hoàn thành 1 bài kỹ năng để kích hoạt Buff Tu Luyện 10 phút (+KN, +ST, +Chí mạng, +Phá khiên Boss)'))
		} else {
			active.list.forEach((bf) => {
				const tag = h('span', 'acad-buff-pill', `${bf.icon} ${bf.name} (${fmtSec(bf.remainSec)})`)
				tag.title = bf.desc
				buffBar.append(tag)
			})
		}

		tabsBar.replaceChildren()
		const tabs = [
			['listen', '🎧 Thính Ngữ'],
			['speak', '🗣️ Khẩu Ngữ'],
			['read', '📖 Tàng Kinh'],
			['write', '✍️ Chấp Bút'],
			['grammar', '📘 Ngữ Pháp'],
			['sprint', '⚡ Ôn 3 Phút'],
			['cefr', '📊 Bảng CEFR'],
		]
		tabs.forEach(([id, label]) => {
			const doneToday = st.dailyDone.includes(id)
			const btn = h('button', `acad-tab-btn ${state.tab === id ? 'sel' : ''} ${doneToday ? 'is-done' : ''}`, doneToday ? `${label} ✓` : label)
			btn.addEventListener('click', () => {
				stopMic()
				closePopover()
				state.tab = id
				renderActiveTab()
			})
			tabsBar.append(btn)
		})
	}

	const makeFinishBanner = (skill, ok, explainText, onNext) => {
		const box = h('div', `acad-result-banner ${ok ? 'ok' : 'bad'}`)
		let rewardLine = ''
		if (ok) {
			const rw = academy.completeSkill(skill, { combo: state.combo })
			state.combo = Math.min(5, state.combo + 1)
			const bfTxt = rw.buff ? ` · Buff ${rw.buff.icon} ${rw.buff.name} (10p)` : ''
			rewardLine = ` · +${rw.xp} KN · +${rw.coins} 💎 (×${rw.comboMult.toFixed(2)})${bfTxt}`
			audio.correct?.(state.combo)
		} else {
			state.combo = 1
			audio.wrong?.()
		}
		academy.recordAttempt(skill, ok)
		if (state.track === 'toeic') {
			toeicProgress.recordToeicAttempt(state.toeicLevel, skill, ok)
		}
		box.append(
			h('div', 'acad-res-title', `${ok ? '✓ Chính xác!' : '✗ Chưa đúng rồi — thử lại hoặc xem giải thích'}${rewardLine}`),
			explainText ? h('div', 'acad-res-explain', explainText) : document.createTextNode('')
		)
		const nextBtn = h('button', 'btn acad-next-btn', 'Bài tiếp theo ▶')
		nextBtn.addEventListener('click', () => {
			closePopover()
			advanceCursor(skill)
			onNext()
		})
		box.append(nextBtn)
		refreshChrome()
		return box
	}

	// === TAB 1: LISTENING STUDIO ===
	const renderListenTab = () => {
		const cur = getCurrentItem('listen')
		if (!cur) return
		const { item, idx, total } = cur
		state.listenPlays = 0

		const wrap = h('div', 'acad-card-body')
		const topRow = h('div', 'acad-submode-row')
		;[
			['mcq', 'Nghe Hiểu'],
			['cloze', 'Điền Khuyết'],
			['dict', 'Nghe Chép Câu'],
		].forEach(([m, lbl]) => {
			const b = h('button', `acad-pill-btn ${state.listenMode === m ? 'sel' : ''}`, lbl)
			b.addEventListener('click', () => { state.listenMode = m; renderListenTab() })
			topRow.append(b)
		})
		if (item.part) topRow.append(h('span', 'toeic-part-badge', `🎯 TOEIC ${item.part}`))
		topRow.append(h('span', 'acad-counter', `Bài ${idx + 1}/${total}`))

		// Player với 12 thanh equalizer động
		const player = h('div', 'acad-audio-player')
		const eq = h('div', 'acad-eq')
		for (let i = 0; i < 12; i++) {
			const bar = h('span', 'acad-eq-bar')
			bar.style.animationDelay = `${i * 0.08}s`
			eq.append(bar)
		}
		const playBtn = h('button', 'btn acad-play-btn', '🔊 Phát Cổ Ngữ')
		const playCount = h('span', 'acad-play-count', 'Đã nghe: 0 lần')
		const doSpeak = (rate = state.listenRate) => {
			state.listenPlays++
			playCount.textContent = `Đã nghe: ${state.listenPlays} lần`
			eq.classList.add('is-playing')
			speak(item.phrase, {
				rate,
				onStart: () => eq.classList.add('is-playing'),
				onEnd: () => eq.classList.remove('is-playing'),
			})
			setTimeout(() => eq.classList.remove('is-playing'), 5500)
		}
		playBtn.addEventListener('click', () => doSpeak(state.listenRate))

		const rateRow = h('div', 'acad-rate-row')
		;[0.7, 0.85, 1.0].forEach((r) => {
			const rb = h('button', `acad-pill-btn ${state.listenRate === r ? 'sel' : ''}`, `${r}x`)
			rb.addEventListener('click', () => { state.listenRate = r; doSpeak(r); rateRow.querySelectorAll('button').forEach((x) => x.classList.remove('sel')); rb.classList.add('sel') })
			rateRow.append(rb)
		})
		player.append(playBtn, eq, rateRow, playCount)

		const workArea = h('div', 'acad-work-area')
		const transcriptHost = h('div', 'acad-transcript-box hidden')
		const resultHost = h('div')
		let answered = false

		const revealTranscript = () => {
			transcriptHost.classList.remove('hidden')
			transcriptHost.append(h('div', 'acad-t-label', '📝 Transcript tương tác (bấm từ bất kỳ để nghe & lưu Sổ Từ):'))
			const line = h('div', 'acad-t-text')
			renderInteractiveTokens(line, tokenizeInteractiveText(item.phrase, '', wordBank))
			transcriptHost.append(line)
		}

		const finish = (ok) => {
			if (answered) return
			answered = true
			revealTranscript()
			resultHost.append(makeFinishBanner('listen', ok, item.explain, renderListenTab))
		}

		if (state.listenMode === 'mcq') {
			workArea.append(h('div', 'acad-prompt', 'Nghe kỹ câu trên rồi chọn nghĩa tiếng Việt chính xác:'))
			const opts = h('div', 'acad-opts-grid')
			item.options.forEach((opt, i) => {
				const ob = h('button', 'acad-opt-btn', opt)
				ob.addEventListener('click', () => {
					if (answered) return
					ob.classList.add(i === item.correct ? 'ok' : 'bad')
					finish(i === item.correct)
				})
				opts.append(ob)
			})
			workArea.append(opts)
		} else if (state.listenMode === 'cloze') {
			const cz = buildListenCloze(item, wordBank)
			workArea.append(
				h('div', 'acad-prompt', 'Nghe và chọn từ còn thiếu trong câu:'),
				h('div', 'acad-cloze-text', cz.maskedPhrase)
			)
			const opts = h('div', 'acad-opts-grid two')
			cz.choices.forEach((ch) => {
				const ob = h('button', 'acad-opt-btn', ch)
				ob.addEventListener('click', () => {
					if (answered) return
					const ok = ch === cz.answer
					ob.classList.add(ok ? 'ok' : 'bad')
					finish(ok)
				})
				opts.append(ob)
			})
			workArea.append(opts)
		} else {
			const dict = buildListenDictation(item)
			const selected = []
			const tray = h('div', 'acad-tile-tray')
			const bank = h('div', 'acad-tile-bank')
			const renderDict = () => {
				tray.replaceChildren()
				if (!selected.length) tray.append(h('span', 'acad-tray-ph', 'Bấm thẻ từ bên dưới theo đúng thứ tự nghe được...'))
				selected.forEach((s, si) => {
					const t = h('button', 'acad-tile in-tray', s.text)
					t.addEventListener('click', () => { if (!answered) { selected.splice(si, 1); renderDict() } })
					tray.append(t)
				})
				bank.replaceChildren()
				dict.chips.forEach((c) => {
					const used = selected.some((x) => x.id === c.id)
					const b = h('button', `acad-tile ${used ? 'is-used' : ''}`, c.text)
					b.disabled = used || answered
					b.addEventListener('click', () => { selected.push(c); renderDict() })
					bank.append(b)
				})
			}
			const checkBtn = h('button', 'btn acad-check-btn', '✓ Kiểm tra câu vừa nghe')
			checkBtn.addEventListener('click', () => {
				if (answered || !selected.length) return
				const r = dict.check(selected.map((s) => s.norm))
				finish(r.ok)
			})
			const clearBtn = h('button', 'btn alt acad-mini-btn', '↻ Xếp lại')
			clearBtn.addEventListener('click', () => { if (!answered) { selected.length = 0; renderDict() } })
			const actionRow = h('div', 'acad-action-row')
			actionRow.append(checkBtn, clearBtn)
			renderDict()
			workArea.append(h('div', 'acad-prompt', 'Nghe và ghép lại trọn vẹn câu tiếng Anh:'), tray, bank, actionRow)
		}

		wrap.append(topRow, player, workArea, transcriptHost, resultHost)
		stage.replaceChildren(wrap)
		setTimeout(() => doSpeak(state.listenRate), 160)
	}

	// === TAB 2: SPEAKING SHADOWING STUDIO ===
	const renderSpeakTab = () => {
		const cur = getCurrentItem('speak')
		if (!cur) return
		const { item, idx, total } = cur

		const wrap = h('div', 'acad-card-body')
		const topRow = h('div', 'acad-submode-row')
		;[
			['shadow', '🎙 Shadowing Mic'],
			['dialogue', '💬 Phản Xạ Tình Huống'],
		].forEach(([m, lbl]) => {
			const b = h('button', `acad-pill-btn ${state.speakMode === m ? 'sel' : ''}`, lbl)
			b.addEventListener('click', () => { stopMic(); state.speakMode = m; renderSpeakTab() })
			topRow.append(b)
		})
		if (item.part) topRow.append(h('span', 'toeic-part-badge', `🎯 TOEIC ${item.part}`))
		topRow.append(h('span', 'acad-counter', `Bài ${idx + 1}/${total}`))

		const resultHost = h('div')
		let answered = false

		if (state.speakMode === 'shadow') {
			const targetCard = h('div', 'acad-speak-card')
			targetCard.append(
				h('div', 'acad-speak-phrase', item.phrase),
				h('div', 'acad-speak-vi', item.vi || '')
			)
			const listenRow = h('div', 'acad-action-row')
			const bHear = h('button', 'quiz-spk-btn', '🔊 1. Nghe mẫu 1.0x')
			bHear.addEventListener('click', () => speak(item.phrase, { rate: 0.95 }))
			const bSlow = h('button', 'quiz-spk-btn', '🐢 Nghe chậm 0.7x')
			bSlow.addEventListener('click', () => speakSlow(item.phrase))
			listenRow.append(bHear, bSlow)

			const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
			const micBtn = h('button', 'btn acad-mic-btn', SR ? '🎙 2. Bấm để đọc theo' : '⚠️ Trình duyệt không hỗ trợ Mic — chuyển sang Phản Xạ')
			const liveText = h('div', 'acad-live-transcript', 'Chữ bạn đọc sẽ hiển thị tại đây...')
			const diffHost = h('div', 'acad-speak-diff')

			const renderEvaluation = (transcript) => {
				const ev = evaluateSpeakingAttempt(item.phrase, transcript)
				diffHost.replaceChildren()
				const gauge = h('div', `acad-gauge ${ev.passed ? 'ok' : 'bad'}`)
				gauge.style.setProperty('--pct', String(ev.pct))
				gauge.append(h('span', null, `${ev.pct}%`))
				const wordsBox = h('div', 'acad-diff-words')
				ev.words.forEach((w) => {
					const chip = h('button', `acad-diff-chip ${w.matched ? 'ok' : 'bad'}`, w.text)
					chip.title = w.matched ? 'Phát âm khớp!' : 'Bấm để nghe riêng từ này chậm'
					chip.addEventListener('click', () => speakSlow(w.norm || w.text))
					wordsBox.append(chip)
				})
				const tip = h('div', 'acad-diff-tip', ev.missedWords.length ? '💡 Bấm vào từ màu đỏ để nghe lại phát âm chậm từng từ rồi đọc lại.' : '🌟 Tuyệt vời! Phát âm chuẩn toàn bộ câu!')
				diffHost.append(gauge, wordsBox, tip)
				if (!answered && ev.passed) {
					answered = true
					resultHost.append(makeFinishBanner('speak', true, item.explain, renderSpeakTab))
				}
			}

			micBtn.addEventListener('click', () => {
				if (!SR) { state.speakMode = 'dialogue'; renderSpeakTab(); return }
				if (state.activeRec) { stopMic(); return }
				const rec = new SR()
				rec.lang = 'en-US'
				rec.interimResults = true
				state.activeRec = rec
				micBtn.classList.add('recording')
				micBtn.textContent = '⏺ Đang nghe... (bấm để dừng)'
				rec.onresult = (e) => {
					let txt = ''
					for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + ' '
					liveText.textContent = `“${txt.trim()}”`
					if (e.results[e.results.length - 1].isFinal) renderEvaluation(txt.trim())
				}
				rec.onerror = () => {
					liveText.textContent = 'Không nhận được giọng nói — kiểm tra micro hoặc chuyển sang chế độ Phản Xạ Tình Huống.'
				}
				rec.onend = () => {
					state.activeRec = null
					micBtn.classList.remove('recording')
					micBtn.textContent = '🎙 2. Đọc lại'
				}
				try { rec.start() } catch { state.activeRec = null }
			})

			wrap.append(topRow, targetCard, listenRow, micBtn, liveText, diffHost, resultHost)
		} else {
			const sitBox = h('div', 'acad-prompt', item.situation || 'Chọn câu phản hồi tiếng Anh phù hợp nhất:')
			const opts = h('div', 'acad-opts-grid')
			;(item.choices || [item.phrase]).forEach((ch, i) => {
				const ob = h('button', 'acad-opt-btn', ch)
				ob.addEventListener('click', () => {
					if (answered) return
					answered = true
					speak(ch)
					const ok = i === (item.correct || 0)
					ob.classList.add(ok ? 'ok' : 'bad')
					resultHost.append(makeFinishBanner('speak', ok, item.explain, renderSpeakTab))
				})
				opts.append(ob)
			})
			wrap.append(topRow, sitBox, opts, resultHost)
		}

		stage.replaceChildren(wrap)
	}

	// === TAB 3: READING SCROLL STUDIO ===
	const renderReadTab = () => {
		const cur = getCurrentItem('read')
		if (!cur) return
		const { item, idx, total } = cur
		const study = parseReadingStudy(item, wordBank)

		const wrap = h('div', 'acad-card-body')
		const topRow = h('div', 'acad-submode-row')
		topRow.append(h('span', 'acad-pill-btn sel', '📜 Cuộn Kinh Tương Tác'))
		if (item.part) topRow.append(h('span', 'toeic-part-badge', `🎯 TOEIC ${item.part}`))
		topRow.append(h('span', 'acad-counter', `Bài ${idx + 1}/${total}`))

		const ctrlRow = h('div', 'acad-action-row')
		const bReadAll = h('button', 'quiz-spk-btn', '🔊 Đọc cả đoạn (1.0x)')
		bReadAll.addEventListener('click', () => speak(item.passage, { rate: 0.92 }))
		const bReadSlow = h('button', 'quiz-spk-btn', '🐢 Đọc chậm (0.7x)')
		bReadSlow.addEventListener('click', () => speakSlow(item.passage))
		let showHint = true
		const vocabHintBox = h('div', 'acad-vocab-hint', `Gợi ý từ mới: ${item.vocab || ''}`)
		const bHint = h('button', 'quiz-spk-btn', '👁 Ẩn/Hiện gợi ý')
		bHint.addEventListener('click', () => { showHint = !showHint; vocabHintBox.style.display = showHint ? '' : 'none' })
		ctrlRow.append(bReadAll, bReadSlow, bHint)

		const scrollBox = h('div', 'acad-reading-scroll')
		renderInteractiveTokens(scrollBox, study.tokens)
		const tip = h('div', 'acad-inline-tip', '💡 Bấm vào từ gạch chân vàng bất kỳ trong đoạn văn để xem IPA, nghĩa, nghe phát âm & lưu vào Sổ Từ (SRS).')

		const qBox = h('div', 'acad-prompt', item.question)
		const opts = h('div', 'acad-opts-grid')
		const resultHost = h('div')
		let answered = false
		item.options.forEach((opt, i) => {
			const ob = h('button', 'acad-opt-btn', opt)
			ob.addEventListener('click', () => {
				if (answered) return
				answered = true
				const ok = i === item.correct
				ob.classList.add(ok ? 'ok' : 'bad')
				renderInteractiveTokens(scrollBox, study.tokens, study.evidence)
				resultHost.append(makeFinishBanner('read', ok, item.explain, renderReadTab))
			})
			opts.append(ob)
		})

		wrap.append(topRow, ctrlRow, scrollBox, tip, vocabHintBox, qBox, opts, resultHost)
		stage.replaceChildren(wrap)
	}

	// === TAB 4: WRITING STUDIO ===
	const renderWriteTab = () => {
		const cur = getCurrentItem('write')
		if (!cur) return
		const { item, idx, total } = cur

		const wrap = h('div', 'acad-card-body')
		const modeLbl = item.mode === 'order' ? '🧩 Ghép Câu Thẻ Từ' : item.mode === 'fill' ? '🔤 Điền Khuyết Khớp Từng Chữ' : '✍️ Viết Tự Do Từ Khóa'
		const topRow = h('div', 'acad-submode-row')
		topRow.append(h('span', 'acad-pill-btn sel', modeLbl))
		if (item.part) topRow.append(h('span', 'toeic-part-badge', `🎯 TOEIC ${item.part}`))
		topRow.append(h('span', 'acad-counter', `Bài ${idx + 1}/${total}`))

		const promptBox = h('div', 'acad-prompt', item.prompt)
		const hintBox = h('div', 'acad-vocab-hint', item.hint || '')
		const resultHost = h('div')
		let answered = false

		if (item.mode === 'order') {
			const wt = buildWordTiles(item)
			const selected = []
			let revealCount = 0
			const tray = h('div', 'acad-tile-tray')
			const bank = h('div', 'acad-tile-bank')
			const renderOrder = () => {
				tray.replaceChildren()
				if (!selected.length) tray.append(h('span', 'acad-tray-ph', 'Bấm thẻ từ bên dưới để lắp thành câu hoàn chỉnh...'))
				selected.forEach((s, si) => {
					const t = h('button', 'acad-tile in-tray', s.text)
					t.addEventListener('click', () => { if (!answered) { selected.splice(si, 1); renderOrder() } })
					tray.append(t)
				})
				bank.replaceChildren()
				wt.tiles.forEach((c) => {
					const used = selected.some((x) => x.id === c.id)
					const b = h('button', `acad-tile ${used ? 'is-used' : ''}`, c.text)
					b.disabled = used || answered
					b.addEventListener('click', () => { selected.push(c); renderOrder() })
					bank.append(b)
				})
			}
			const act = h('div', 'acad-action-row')
			const checkBtn = h('button', 'btn acad-check-btn', '✓ Kiểm tra câu')
			checkBtn.addEventListener('click', () => {
				if (answered || !selected.length) return
				answered = true
				const r = wt.checkOrder(selected.map((x) => x.text))
				if (r.ok) speak(item.answer)
				resultHost.append(makeFinishBanner('write', r.ok, item.explain, renderWriteTab))
			})
			const undoBtn = h('button', 'btn alt acad-mini-btn', '↶ Hoàn tác')
			undoBtn.addEventListener('click', () => { if (!answered) { selected.pop(); renderOrder() } })
			const clearBtn = h('button', 'btn alt acad-mini-btn', '✕ Xóa')
			clearBtn.addEventListener('click', () => { if (!answered) { selected.length = 0; renderOrder() } })
			const tipBtn = h('button', 'quiz-spk-btn', '💡 Gợi ý 1 từ')
			tipBtn.addEventListener('click', () => {
				if (answered) return
				const expWords = wt.answer.split(/\s+/)
				if (revealCount < expWords.length) {
					const nextNorm = expWords[revealCount].toLowerCase().replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '')
					const matchTile = wt.tiles.find((t) => t.norm === nextNorm && !selected.some((s) => s.id === t.id))
					if (matchTile) { selected.push(matchTile); revealCount++; renderOrder() }
				}
			})
			act.append(checkBtn, undoBtn, clearBtn, tipBtn)
			renderOrder()
			wrap.append(topRow, promptBox, hintBox, tray, bank, act, resultHost)
		} else if (item.mode === 'fill') {
			let hintLen = 1
			const target = String(item.answer || '')
			const slotDisp = h('div', 'acad-letter-slots', revealHint(target, hintLen))
			const input = h('input', 'acad-write-input')
			input.type = 'text'
			input.placeholder = 'Gõ từ tiếng Anh còn thiếu...'
			const diffRow = h('div', 'acad-letter-diff')
			const act = h('div', 'acad-action-row')
			const checkBtn = h('button', 'btn acad-check-btn', '✓ Kiểm tra')
			const hintBtn = h('button', 'quiz-spk-btn', '💡 Mở thêm 1 chữ')
			hintBtn.addEventListener('click', () => {
				hintLen = Math.min(target.length, hintLen + 1)
				slotDisp.textContent = revealHint(target, hintLen)
			})
			const doCheck = () => {
				if (answered) return
				const val = input.value.trim().toLowerCase()
				if (!val) return
				const accepted = [target.toLowerCase(), ...(item.altAnswers || []).map((a) => a.toLowerCase())]
				const ok = accepted.includes(val)
				diffRow.replaceChildren()
				diffLetters(val, target).forEach((d) => {
					diffRow.append(h('span', `acad-diff-ch ${d.state}`, d.ch || d.targetCh || '_'))
				})
				if (ok) {
					answered = true
					speak(target)
					resultHost.append(makeFinishBanner('write', true, item.explain, renderWriteTab))
				} else {
					state.combo = 1
					academy.recordAttempt('write', false)
					if (state.track === 'toeic') toeicProgress.recordToeicAttempt(state.toeicLevel, 'write', false)
					audio.wrong?.()
					refreshChrome()
				}
			}
			checkBtn.addEventListener('click', doCheck)
			input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doCheck() })
			act.append(checkBtn, hintBtn)
			wrap.append(topRow, promptBox, slotDisp, input, diffRow, hintBox, act, resultHost)
		} else {
			const minWords = item.minWords || 4
			const fallbackLvl = state.track === 'toeic'
				? (state.toeicLevel === 't350' ? 'basic' : state.toeicLevel === 't550' || state.toeicLevel === 't700' ? 'inter' : 'adv')
				: state.level
			const targets = buildFreeWritingTargets(item, fallbackLvl, wordBank)
			const pillRow = h('div', 'acad-kw-row')
			const pillEls = targets.map((tg) => {
				const el = h('span', 'acad-kw-pill', `${tg.en}${tg.vi ? ` (${tg.vi})` : ''}`)
				pillRow.append(el)
				return { en: tg.en.toLowerCase(), el }
			})
			const ta = h('textarea', 'acad-write-textarea')
			ta.rows = 3
			ta.placeholder = `Viết câu tiếng Anh tối thiểu ${minWords} từ (dùng các từ khóa gợi ý để đạt điểm tối đa)...`
			const meter = h('div', 'acad-word-meter', `0 / ${minWords} từ`)
			ta.addEventListener('input', () => {
				const ev = evaluateFreeWritingLive(ta.value, targets, minWords)
				meter.textContent = `${ev.wordCount} / ${minWords} từ ${ev.valid ? '✓ Đạt độ dài' : ''}`
				meter.classList.toggle('ok', ev.valid)
				pillEls.forEach(({ en, el }) => {
					el.classList.toggle('hit', ev.matchedSet.includes(en))
				})
			})
			const checkBtn = h('button', 'btn acad-check-btn', '✓ Nộp câu tự viết')
			checkBtn.addEventListener('click', () => {
				if (answered) return
				const ev = evaluateFreeWritingLive(ta.value, targets, minWords)
				const ok = validateFreeWriting(ta.value, { minWords }).ok
				if (ok) {
					answered = true
					speak(ta.value)
					const bonusNote = ev.matchedSet.length ? ` · Đã dùng ${ev.matchedSet.length}/${targets.length} từ khóa gợi ý!` : ''
					resultHost.append(makeFinishBanner('write', true, `${item.explain || ''}${bonusNote}`, renderWriteTab))
				} else {
					meter.textContent = `Cần tối thiểu ${minWords} từ tiếng Anh khác nhau!`
					meter.classList.remove('ok')
					audio.wrong?.()
				}
			})
			wrap.append(topRow, promptBox, h('div', 'acad-inline-tip', '🎯 Thẻ từ khóa gợi ý (tự sáng xanh khi bạn dùng trong câu):'), pillRow, ta, meter, checkBtn, resultHost)
		}

		stage.replaceChildren(wrap)
	}

	// === TAB 5: CEFR DASHBOARD ===
	const renderCefrTab = () => {
		const dash = computeCefrDashboard({
			zoneVocab: ZONE_VOCAB,
			leitnerAll: leitner.getAll(),
			wrongWords: storage.getWrongList(),
			academyStats: academy.getStats(),
		})
		const wrap = h('div', 'cefr-wrap')
		const heroRow = h('div', 'cefr-hero-row')
		;[
			[dash.cefrLevel, 'Trình độ CEFR ước tính'],
			[`${dash.totalLearned}`, `Từ đã gặp (Thành thạo: ${dash.totalMastered})`],
			[`${dash.totalDue}`, 'Từ đến hạn ôn (Leitner)'],
			[`${dash.streak} ngày`, `Chuỗi học · Chính xác ${dash.accuracy}%`],
		].forEach(([val, lbl]) => {
			const c = h('div', 'cefr-stat-card')
			c.append(h('div', 'cefr-stat-val', val), h('div', 'cefr-stat-lbl', lbl))
			heroRow.append(c)
		})
		wrap.append(heroRow)

		const grid = h('div', 'cefr-grid')
		const left = h('div', 'cefr-box')
		left.append(h('div', 'cefr-box-title', '🗺 Tiến độ Từ vựng 5 Vùng CEFR'))
		dash.zones.forEach((z) => {
			const row = h('div', 'cefr-zone-row')
			const meta = h('div', 'cefr-zone-meta')
			meta.append(h('span', null, `${z.label} (${z.cefr})`), h('span', null, `${z.learned}/${z.total} · ${z.pct}%`))
			const bar = h('div', 'cefr-bar')
			const fill = h('div', 'cefr-bar-fill')
			fill.style.width = `${Math.max(0, Math.min(100, z.pct))}%`
			bar.append(fill)
			row.append(meta, bar)
			left.append(row)
		})

		const right = h('div', 'cefr-box')
		const rHead = h('div', 'cefr-box-title')
		rHead.append(h('span', null, `📕 Từ Hay Sai (${dash.wrongCount})`))
		const drillHost = h('div')
		if (dash.topWrong.length && typeof renderQuickWrongDrill === 'function') {
			const dBtn = h('button', 'quiz-spk-btn', '⚡ Ôn nhanh')
			dBtn.addEventListener('click', () => renderQuickWrongDrill(drillHost, dash.topWrong))
			rHead.append(dBtn)
		}
		right.append(rHead)
		const wList = h('div', 'wrong-drill-list')
		if (!dash.topWrong.length) {
			wList.append(h('div', null, '🎉 Chưa có từ hay sai nào. Hãy tiếp tục luyện tập nhé!'))
		} else {
			dash.topWrong.forEach((w) => {
				const it = h('div', 'wrong-drill-item')
				const txt = h('div')
				txt.innerHTML = `<b>${w.en}</b> ${w.vi ? `— ${w.vi}` : ''}`
				const b1 = h('button', 'quiz-spk-btn', '🔊')
				b1.addEventListener('click', () => speak(w.en))
				it.append(txt, b1)
				wList.append(it)
			})
		}
		right.append(wList, drillHost)
		grid.append(left, right)
		wrap.append(grid)

		const toeicBox = h('div', 'cefr-box')
		toeicBox.append(h('div', 'cefr-box-title', '🎯 Tiến độ Luyện Thi TOEIC (0–850+ · 80 bài 4 kỹ năng)'))
		const toeicSummaryRow = h('div', 'toeic-summary-row')
		const summaries = toeicProgress.getLevelSummary()
		TOEIC_LEVELS.forEach((lv) => {
			const s = summaries.find((x) => x.level === lv.id) || { done: 0, right: 0, accuracy: 0 }
			const pill = h('div', 'toeic-sum-pill')
			pill.append(
				h('span', 'toeic-sum-lv', `TOEIC ${lv.short}`),
				h('b', null, `${s.done} lượt · ${s.accuracy}% đúng`)
			)
			toeicSummaryRow.append(pill)
		})
		toeicBox.append(toeicSummaryRow)
		wrap.append(toeicBox)

		stage.replaceChildren(wrap)
	}

	// === TAB 5: GRAMMAR CODEX (8 chuyên đề × 3 bài luyện) ===
	let selectedGrammarId = GRAMMAR_TOPICS[0].id
	const renderGrammarTab = () => {
		const mastered = academy.getGrammarMastered()
		const topic = GRAMMAR_TOPICS.find((t) => t.id === selectedGrammarId) || GRAMMAR_TOPICS[0]
		const wrap = h('div', 'acad-card-body')
		const chips = h('div', 'acad-grammar-chips')
		GRAMMAR_TOPICS.forEach((t) => {
			const b = h('button', `acad-pill-btn ${t.id === topic.id ? 'sel' : ''} ${mastered[t.id] ? 'is-ok' : ''}`, `${mastered[t.id] ? '✓ ' : ''}${t.cefr} · ${t.title.split('(')[0].trim()}`)
			b.addEventListener('click', () => { selectedGrammarId = t.id; renderGrammarTab() })
			chips.append(b)
		})

		const card = h('div', 'acad-grammar-card')
		card.append(
			h('div', 'acad-prompt', `📘 ${topic.title} (${topic.cefr})`),
			h('div', 'acad-grammar-formula', `Công thức: ${topic.formula}`),
			h('div', 'acad-inline-tip', `💡 ${topic.tip}`)
		)
		const exList = h('div', 'acad-grammar-examples')
		topic.examples.forEach((ex) => {
			const row = h('div', 'acad-grammar-ex')
			const sb = h('button', 'quiz-spk-btn', '🔊')
			sb.addEventListener('click', () => speak(ex.en))
			row.append(sb, h('span', null, `${ex.en} — ${ex.vi}`))
			exList.append(row)
		})
		card.append(exList)

		let passedCount = 0
		let doneCount = 0
		const drillHost = h('div', 'acad-grammar-drills')
		const doneBanner = h('div')
		topic.drills.forEach((dr, di) => {
			const box = h('div', 'acad-grammar-drill')
			box.append(h('div', 'acad-gd-q', `${di + 1}. ${dr.prompt}`))
			const row = h('div', 'acad-action-row')
			let answered = false
			dr.options.forEach((opt, oi) => {
				const ob = h('button', 'acad-opt-btn', opt)
				ob.addEventListener('click', () => {
					if (answered) return
					answered = true
					doneCount++
					const res = checkGrammarAnswer(topic.id, di, oi)
					if (res.ok) { passedCount++; ob.classList.add('ok'); audio.correct?.(2) }
					else { ob.classList.add('bad'); audio.wrong?.() }
					box.append(h('div', 'acad-res-explain', `${res.ok ? '✓ ' : '✗ '}${res.explain}`))
					if (doneCount === topic.drills.length && passedCount >= 2) {
						const isNew = academy.markGrammarMastered(topic.id)
						if (isNew) progress.reward(25, 20)
						doneBanner.replaceChildren(h('div', 'acad-result-banner ok', `🎉 Đã nắm vững ${topic.title}! (${passedCount}/${topic.drills.length})${isNew ? ' · +25 KN · +20 💎' : ''}`))
						audio.loot?.()
						refreshChrome()
					}
				})
				row.append(ob)
			})
			box.append(row)
			drillHost.append(box)
		})

		wrap.append(chips, card, drillHost, doneBanner)
		stage.replaceChildren(wrap)
	}

	// === TAB 6: ADAPTIVE 3-MINUTE WEAK-SPOT SPRINT ===
	const renderSprintTab = () => {
		const sprint = buildWeakSpotSprint({
			academyStats: academy.getStats(),
			wrongWords: storage.getWrongList(),
			leitnerAll: leitner.getAll(),
			grammarMastered: academy.getGrammarMastered(),
		})
		let idx = 0
		let score = 0

		const renderStep = () => {
			if (idx >= sprint.items.length) {
				progress.reward(45, 35)
				academy.completeSkill(sprint.weakestSkill, { combo: Math.max(1, score) })
				audio.loot?.()
				const wrap = h('div', 'acad-result-banner ok')
				wrap.append(
					h('div', 'acad-res-title', `⚡ Hoàn tất Ôn Khẩn Cấp 3 Phút: ${score}/${sprint.items.length} câu đúng!`),
					h('div', 'acad-res-explain', 'Thưởng hoàn thành: +45 KN · +35 💎 · Đã kích hoạt Buff kỹ năng yếu nhất!'),
					(() => {
						const ag = h('button', 'btn acad-next-btn', '↻ Luyện lượt mới')
						ag.addEventListener('click', renderSprintTab)
						return ag
					})()
				)
				refreshChrome()
				stage.replaceChildren(wrap)
				return
			}
			const it = sprint.items[idx]
			const wrap = h('div', 'acad-card-body')
			const headRow = h('div', 'acad-submode-row')
			headRow.append(
				h('span', 'acad-pill-btn sel', `Kỹ năng cần ưu tiên: ${sprint.weakestLabel}`),
				h('span', 'acad-counter', `Câu ${idx + 1}/${sprint.items.length}`)
			)
			const qBox = h('div', 'acad-prompt', `${it.tag} — ${it.prompt}`)
			wrap.append(headRow, qBox)
			if (it.audioText) {
				const sb = h('button', 'quiz-spk-btn', '🔊 Nghe phát âm')
				sb.addEventListener('click', () => speak(it.audioText))
				wrap.append(sb)
			}
			const opts = h('div', 'acad-opts-grid')
			let answered = false
			it.options.forEach((opt, oi) => {
				const ob = h('button', 'acad-opt-btn', opt)
				ob.addEventListener('click', () => {
					if (answered) return
					answered = true
					const ok = oi === it.correct
					if (ok) { score++; ob.classList.add('ok'); audio.correct?.(2) }
					else { ob.classList.add('bad'); audio.wrong?.() }
					const ex = h('div', 'acad-res-explain', `${ok ? '✓ ' : '✗ '}${it.explain}`)
					const nxt = h('button', 'btn acad-next-btn', idx + 1 >= sprint.items.length ? 'Nhận thưởng ⚡' : 'Câu tiếp ▶')
					nxt.addEventListener('click', () => { idx++; renderStep() })
					wrap.append(ex, nxt)
				})
				opts.append(ob)
			})
			wrap.append(opts)
			stage.replaceChildren(wrap)
		}
		renderStep()
	}

	const renderActiveTab = () => {
		refreshChrome()
		if (state.tab === 'listen') renderListenTab()
		else if (state.tab === 'speak') renderSpeakTab()
		else if (state.tab === 'read') renderReadTab()
		else if (state.tab === 'write') renderWriteTab()
		else if (state.tab === 'grammar') renderGrammarTab()
		else if (state.tab === 'sprint') renderSprintTab()
		else renderCefrTab()
	}

	return {
		el: root,
		stopMic,
		open(initialTab = null) {
			if (initialTab && ['listen', 'speak', 'read', 'write', 'grammar', 'sprint', 'cefr'].includes(initialTab)) {
				state.tab = initialTab
			}
			closePopover()
			renderActiveTab()
		},
		refresh: refreshChrome,
		buffMeta: ACADEMY_BUFF_META,
	}
}
