// Giao diện DOM phủ lên canvas (khung 1280x720, tự co giãn khớp với Phaser FIT)
import { LEVELS, TOPICS, VOCAB, loadCustom } from './vocab'
import { getAllWords, validateFreeWriting } from './wordBank.js'
import { HEROES } from './characters'
import { renderBagModal, renderBestiaryModal } from './ui/bagAndBestiary'
import { buildSettingsScreen, renderQuestsModal } from './ui/settingsAndQuests'
import { renderSkillTreeModal, showLevelUpModal, openReviveReviewModal } from './ui/progressionScreens'
import { openNpcDialogue } from './ui/npcDialogue'
import { storyProgress } from './ui/cutscenes.js'
import achievements, { collectLiveSnapshot } from './achievements.js'
import { speak, speakSlow } from './speech'
import { ZONE_VOCAB } from './zoneVocab'
import leitner from './leitner'
import storage from './storage'
import progress from './progress'
import quests from './quests'
import academy, { ACADEMY_LEVELS, ACADEMY_BANK, scoreSpeechMatch, computeCefrDashboard } from './academy'
import { createAcademyStudio } from './ui/academyStudio.js'
import audio from './audio'

function h(tag, cls, text) {
	const e = document.createElement(tag)
	if (cls) e.className = cls
	if (text != null) e.textContent = text
	return e
}

export default class UI {
	// handlers: onSelectHero(heroId), onStart(levelId, heroId), onCustomPlay(text), onAnswer(i), onReplay(), onMenu()
	constructor(handlers, { customCount = 0, heroPreviews = {} } = {}) {
		this.h = handlers
		this.level = 'easy'
		this.heroId = HEROES[0].id
		this.customCount = customCount
		this.heroPreviews = heroPreviews

		this.root = h('div')
		this.root.id = 'ui'
		const menuBgUrl = new URL('assets/ui/main_menu_moon_bg.webp', document.baseURI).href
		document.documentElement.style.setProperty('--menu-bg-image', `url("${menuBgUrl}")`)
		const wmBgUrl = new URL('assets/ui/world_map_scroll.webp', document.baseURI).href
		document.documentElement.style.setProperty('--world-map-scroll-bg', `url("${wmBgUrl}")`)
		document.body.appendChild(this.root)

		this.buildHUD()
		this.buildQuiz()
		this.buildMainMenu()
		this.settingsEl = buildSettingsScreen(this.root, () => this.showMainMenu(), () => this.syncAudioBtns())
		this.buildLobby()
		this.buildMenu()
		this.buildPractice()
		this.buildDaily()
		this.buildCustom()
		this.buildResult()
		this.buildAudioBar()

		const unlockAudio = () => audio.unlock()
		window.addEventListener('pointerdown', unlockAudio, { once: true })
		window.addEventListener('keydown', unlockAudio, { once: true })

		window.addEventListener('resize', () => this.fit())
		window.addEventListener('orientationchange', () => {
			this.fit()
			setTimeout(() => this.fit(), 180)
		})
		this.fit()
		window.addEventListener('keydown', (e) => {
			const tag = (e.target?.tagName || '').toUpperCase()
			if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return
			if (!this.practice.classList.contains('hidden')) {
				if (e.code === 'Space') {
					e.preventDefault()
					this.flipCard()
				} else if (e.key === 'ArrowRight') this.stepPractice(1)
				else if (e.key === 'ArrowLeft') this.stepPractice(-1)
				return
			}
			if (this.quiz.classList.contains('hidden')) return
			const k = e.key.toLowerCase()
			if (e.code === 'Space') {
				e.preventDefault()
				if (this.h.onUltimate) this.h.onUltimate()
				return
			}
			if (k === '1' && this.h.onUseItem) return this.h.onUseItem('heal_pill')
			if (k === '2' && this.h.onUseItem) return this.h.onUseItem('ward_charm')
			const i = 'abcd'.indexOf(k)
			if (i >= 0) this.h.onAnswer(i)
		})
		this.showMainMenu()
	}

	buildMainMenu() {
		const mm = h('div', 'overlay')
		mm.id = 'mainmenu'

		const plaque = h('div')
		plaque.id = 'mm-plaque'
		const title = h('div', null, 'Kiếm Khách Chuyển Sinh')
		title.id = 'mm-title'
		const sub = h('div', null, '— Bí Mật Cổ Ngữ —')
		sub.id = 'mm-sub'
		plaque.append(title, sub)

		const btns = h('div')
		btns.id = 'mm-btns'
		const items = [
			['▶ Tiếp Tục', () => this.h.onExploreSonMon?.(), true],
			['🏯 Học Viện Cổ Ngữ', () => this.showDaily(), false],
			['🎒 Túi Đồ', () => this.showBag100(), false],
			['📜 Nhiệm Vụ', () => renderQuestsModal(this.root), false],
			['⚙️ Cài Đặt', () => this.showSettings(), false],
			['🚪 Thoát Game', () => this.exitToIdle(), false],
		]
		items.forEach(([label, fn, isPrimary]) => {
			const b = h('button', `mmbtn${isPrimary ? ' primary' : ''}`, label)
			b.addEventListener('click', () => {
				audio.unlock()
				fn()
			})
			btns.append(b)
		})

		const ver = h('div', null, '✨ 7 Thế Giới Scenic V3 · 4 Kỹ Năng Tiếng Anh A1–C1 · Chiến Đấu Theo Lượt')
		ver.id = 'mm-ver'

		mm.append(plaque, btns, ver)
		this.mainMenu = mm
		this.root.append(mm)
	}

	showSettings() {
		this.mainMenu?.classList.add('hidden')
		this.settingsEl?.classList.remove('hidden')
	}

	exitToIdle() {
		this.root.querySelector('.bagmodal')?.remove()
		this.settingsEl?.classList.add('hidden')
		this.showMainMenu()
	}

	showMainMenu() {
		this.mainMenu?.classList.remove('hidden')
		this.settingsEl?.classList.add('hidden')
		this.lobby?.classList.add('hidden')
		this.menu?.classList.add('hidden')
		this.practice?.classList.add('hidden')
		this.daily?.classList.add('hidden')
		this.hud?.classList.add('hidden')
		this.quiz?.classList.add('hidden')
		this.result?.classList.add('hidden')
		this.hideBanner()
		this.notifyScreen('lobby')
	}

	fit() {
		const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720)
		this.root.style.transform = `scale(${s})`
		this.root.style.left = `${(window.innerWidth - 1280 * s) / 2}px`
		this.root.style.top = `${(window.innerHeight - 720 * s) / 2}px`
	}

	// ---------- HUD ----------
	buildHUD() {
		const hud = h('div')
		hud.id = 'hud'
		const mk = (cls, name) => {
			const w = h('div', `hpwrap ${cls}`)
			const nameEl = h('div', 'hpname', name)
			const frame = h('div', 'hpframe')
			const bar = h('div', 'hpbar')
			const dmg = h('div', 'hpdmg')
			const fill = h('div', 'hpfill')
			const txt = h('div', 'hptext', '100 / 100')
			bar.append(dmg, fill, txt)
			frame.append(bar)
			w.append(nameEl, frame)
			hud.append(w)
			return { nameEl, frame, dmg, fill, txt, pct: 100 }
		}
		this.hpHero = mk('team-left', '⚔ Đội ta (4/4)')
		this.hpEnemy = mk('enemy-left', '👹 Địch (3/3)')

		const sc = h('div', 'panel')
		sc.id = 'score'
		this.stageBadge = h('div', null, 'Ải 1/3')
		this.stageBadge.id = 'stagebadge'
		this.spiritGems = h('div')
		this.spiritGems.id = 'spirit-gems'
		this.spiritBadge = h('span', null, '✨ Linh Khí 0/9')
		this.spiritBadge.id = 'spiritbadge'
		const line = h('div')
		line.id = 'scoreline'
		this.scoreEl = h('b', null, '0')
		this.comboEl = h('span')
		this.comboEl.id = 'combo'
		line.append(document.createTextNode('ĐIỂM '), this.scoreEl, document.createTextNode('  '), this.comboEl)
		sc.append(this.stageBadge, this.spiritBadge, this.spiritGems, line)
		hud.append(sc)

		this.toast = h('div', 'panel hidden')
		this.toast.id = 'toast'
		hud.append(this.toast)

		this.banner = h('div', 'panel hidden')
		this.banner.id = 'banner'
		hud.append(this.banner)

		this.matchupEl = h('div', 'hidden', '')
		this.matchupEl.id = 'matchup'
		hud.append(this.matchupEl)

		// Thanh Nộ + nút Tuyệt kỹ + badge trạng thái
		const rageWrap = h('div')
		rageWrap.id = 'ragewrap'
		const rageBar = h('div')
		rageBar.id = 'ragebar'
		this.rageFill = h('div')
		this.rageFill.id = 'ragefill'
		this.rageText = h('div', null, '🔥 Nộ 0%')
		this.rageText.id = 'ragetext'
		rageBar.append(this.rageFill, this.rageText)
		this.ultBtn = h('button', null, '⚡ Tuyệt kỹ')
		this.ultBtn.id = 'ultbtn'
		this.ultBtn.disabled = true
		this.ultBtn.addEventListener('click', () => this.h.onUltimate && this.h.onUltimate())
		rageWrap.append(rageBar, this.ultBtn)
		hud.append(rageWrap)

		this.statusesEl = h('div')
		this.statusesEl.id = 'statuses'
		hud.append(this.statusesEl)

		// Góc trên phải: ⏩ x1/x2 · 🤖 Tự động · ℹ Nội tại · 🏃 Bỏ chạy
		const rightCtrl = h('div')
		rightCtrl.id = 'rightctrl'
		this.speedBtn = h('button', 'ctrlbtn', '⏩ x1')
		this.speedBtn.addEventListener('click', () => this.h.onToggleSpeed && this.h.onToggleSpeed())
		this.autoBtn = h('button', 'ctrlbtn', '🤖 Tự động')
		this.autoBtn.addEventListener('click', () => this.h.onToggleAuto && this.h.onToggleAuto())
		this.skillInfoBtn = h('button', 'ctrlbtn', 'i Nội tại')
		this.skillInfoBtn.id = 'skillinfobtn'
		this.skillBarEl = h('div', 'hidden')
		this.skillBarEl.id = 'skillbar'
		this.skillInfoBtn.addEventListener('click', () => this.skillBarEl.classList.toggle('hidden'))
		const fleeBtn = h('button', 'ctrlbtn flee', '🏃 Bỏ chạy')
		fleeBtn.addEventListener('click', () => this.h.onFlee && this.h.onFlee())
		this.boostBtn = h('button', 'ctrlbtn', '⚡ Boost 0')
		this.boostBtn.title = 'Dồn thêm Linh Khí tăng sát thương chiêu (×1.35 / ×1.75 / ×2.25)'
		this.boostBtn.addEventListener('click', () => this.h.onCycleBoost && this.h.onCycleBoost())
		this.synergyBtn = h('button', 'ctrlbtn hidden', '🤝 Hợp Kích')
		this.synergyBtn.title = 'Tung chiêu Hợp Kích 2 tướng (tốn 4 Linh Khí)'
		this.synergyBtn.addEventListener('click', () => this.h.onSynergy && this.h.onSynergy())
		rightCtrl.append(this.boostBtn, this.synergyBtn, this.speedBtn, this.autoBtn, this.skillInfoBtn, fleeBtn)
		hud.append(rightCtrl, this.skillBarEl)

		const hudBack = h('button', 'back-sm hidden', '⛩ Về Sơn Môn')
		hudBack.id = 'hudback'
		hudBack.addEventListener('click', () => this.h.onLobby())
		hud.append(hudBack)

		this.hud = hud
		this.hud.classList.add('hidden')
		this.root.append(hud)
		this.setTeamSpirit(0, 9)
	}

	setTeamCounts(hAlive, hTot, eAlive, eTot) {
		this.teamCountsText = { hAlive, hTot, eAlive, eTot }
	}

	setFighterNames(heroName, enemyName) {
		const c = this.teamCountsText
		this.hpHero.nameEl.textContent = c ? `⚔ Đội ta (${c.hAlive}/${c.hTot}) · ${heroName}` : `⚔ Đội ta · ${heroName}`
		this.hpEnemy.nameEl.textContent = c ? `👹 Địch (${c.eAlive}/${c.eTot}) · ${enemyName}` : `👹 Địch · ${enemyName}`
	}

	setAutoMode(on) {
		if (!this.autoBtn) return
		this.autoBtn.textContent = on ? '🤖 Tự động: Bật' : '🤖 Tự động'
		this.autoBtn.classList.toggle('active', Boolean(on))
	}

	setSpeedMode(spd) {
		if (!this.speedBtn) return
		this.speedBtn.textContent = spd === 2 ? '⏩ x2' : '⏩ x1'
		this.speedBtn.classList.toggle('active', spd === 2)
	}

	setShieldButtonVisible(vis) {
		if (this.shieldBtn) this.shieldBtn.classList.toggle('hidden', !vis)
	}

	setTurnOrder(queue = [], activeUnit = null) {
		if (!this.turnOrderEl) return
		if (!Array.isArray(queue) || !queue.length) {
			this.turnOrderEl.replaceChildren()
			return
		}
		const els = []
		queue.slice(0, 6).forEach((u) => {
			const isAct = activeUnit && u === activeUnit
			const card = h('div', `to-card ${u.side} ${isAct ? 'active' : ''}`)
			const img = document.createElement('img')
			img.src = u.side === 'hero'
				? (this.heroPreviews[u.data?.id] || u.data?.image || 'images/hero_1.webp')
				: (u.data?.hdSprite || u.data?.sprite || u.data?.image || 'images/enemy_1.webp')
			img.alt = u.data?.name || ''
			card.append(img, h('span', null, isAct ? 'Lượt' : `${u.tu ?? 0} TU`))
			els.push(card)
		})
		this.turnOrderEl.replaceChildren(...els)
	}

	setQuizPromptVisible(vis) {
		if (!vis) this.clearShieldExtras?.()
		if (this.quiz) this.quiz.classList.toggle('idle-turn', !vis)
	}

	clearShieldExtras() {
		try { this._shieldRec?.stop?.() } catch { /* ignore */ }
		this._shieldRec = null
		if (this.shieldModesEl) {
			this.shieldModesEl.classList.add('hidden')
			this.shieldModesEl.replaceChildren()
		}
		if (this.shieldInteractiveEl) {
			this.shieldInteractiveEl.classList.add('hidden')
			this.shieldInteractiveEl.replaceChildren()
		}
		if (this.optsEl) this.optsEl.style.display = ''
	}

	showShieldModes({ activeMode = 'standard', onSwitch } = {}) {
		if (!this.shieldModesEl) return
		this.shieldModesEl.replaceChildren()
		const defs = [
			['standard', '🎧 Nghe / Đọc'],
			['write', '✍ Viết (+25% ST)'],
			['speak', '🎤 Nói (+40% ST · +2 LK)'],
		]
		for (const [id, label] of defs) {
			const btn = h('button', 'audiobtn', label)
			btn.style.cssText = id === activeMode
				? 'padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1.5px solid #fde047;background:#78350f;color:#fef9c3;cursor:pointer;'
				: 'padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid #64748b;background:rgba(15,23,42,.88);color:#cbd5e1;cursor:pointer;'
			btn.addEventListener('click', (ev) => {
				ev.stopPropagation()
				onSwitch?.(id)
			})
			this.shieldModesEl.append(btn)
		}
		this.shieldModesEl.classList.remove('hidden')
	}

	showShieldWriteChallenge({ cefr, item, onResolve }) {
		if (!this.shieldInteractiveEl || !item) return
		this.qtext.textContent = `✍ [Phá Khiên Viết · CEFR ${cefr} · +25% ST] ${item.prompt}`
		if (item.hint) {
			const s = h('small', null, `  (${item.hint})`)
			this.qtext.append(s)
		}
		this.currentSpeakText = ''
		this.quizAudioBtns?.classList.add('hidden')
		if (this.optsEl) this.optsEl.style.display = 'none'
		this.shieldInteractiveEl.replaceChildren()
		const row = h('div')
		row.style.cssText = 'display:flex;gap:8px;align-items:center;margin:6px 0 4px;'
		const inp = h('input')
		inp.type = 'text'
		inp.placeholder = 'Gõ câu/từ tiếng Anh rồi nhấn Enter…'
		inp.style.cssText = 'flex:1;padding:10px 12px;border-radius:8px;border:1.5px solid #fbbf24;background:#0f172a;color:#fef9c3;font:600 15px "Segoe UI",sans-serif;'
		const submit = () => {
			const raw = inp.value.trim()
			const norm = (s) => String(s || '').toLowerCase().replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ').trim()
			let ok = false
			if (item.mode === 'free') {
				ok = validateFreeWriting(raw, item).ok
			} else {
				const accepted = [item.answer, ...(item.altAnswers || [])].map(norm)
				ok = accepted.includes(norm(raw))
			}
			onResolve?.(ok)
		}
		inp.addEventListener('keydown', (ev) => {
			ev.stopPropagation()
			if (ev.key === 'Enter') submit()
		})
		const okBtn = h('button', 'audiobtn', '⚔ Phá Khiên')
		okBtn.style.cssText = 'padding:10px 16px;border-radius:8px;border:1.5px solid #86efac;background:#14532d;color:#dcfce7;font-weight:700;cursor:pointer;'
		okBtn.addEventListener('click', submit)
		row.append(inp, okBtn)
		this.shieldInteractiveEl.append(row)
		this.shieldInteractiveEl.classList.remove('hidden')
		setTimeout(() => inp.focus?.(), 30)
	}

	showShieldSpeakChallenge({ cefr, item, onResolve }) {
		if (!this.shieldInteractiveEl || !item) return
		this.qtext.textContent = `🎤 [Phá Khiên Nói · CEFR ${cefr} · +40% ST · +2 LK] Đọc câu: “${item.phrase}”`
		this.currentSpeakText = item.phrase
		this.quizAudioBtns?.classList.remove('hidden')
		if (this.optsEl) this.optsEl.style.display = ''
		this.optBtns.forEach((b, i) => {
			const has = i < (item.choices?.length || 0)
			b.style.visibility = has ? 'visible' : 'hidden'
			b.className = 'opt'
			b.disabled = false
			if (has) b.lastChild.textContent = item.choices[i]
		})
		this.shieldInteractiveEl.replaceChildren()
		const row = h('div')
		row.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0;'
		const status = h('span', null, item.vi ? `Nghĩa: ${item.vi} · (hoặc chọn đáp án bên dưới)` : '(Hoặc chọn đáp án bên dưới)')
		status.style.cssText = 'font-size:12.5px;color:#cbd5e1;'
		const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
		if (SR) {
			const micBtn = h('button', 'audiobtn', '🎤 Bấm Niệm Chú (Mic)')
			micBtn.style.cssText = 'padding:7px 14px;border-radius:8px;border:1.5px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font-weight:700;cursor:pointer;'
			micBtn.addEventListener('click', (ev) => {
				ev.stopPropagation()
				try {
					this._shieldRec?.stop?.()
					const rec = new SR()
					this._shieldRec = rec
					rec.lang = 'en-US'
					rec.interimResults = false
					micBtn.textContent = '🔴 Đang nghe…'
					rec.onresult = (e) => {
						const said = e.results?.[0]?.[0]?.transcript || ''
						const score = scoreSpeechMatch(item.phrase, said)
						status.textContent = `Bạn đọc: “${said}” (${score.pct}%)`
						onResolve?.(score.passed)
					}
					rec.onerror = () => {
						micBtn.textContent = '🎤 Bấm Niệm Chú (Mic)'
						status.textContent = 'Không nghe rõ — bạn có thể thử lại hoặc chọn đáp án bên dưới.'
					}
					rec.onend = () => {
						if (this._shieldRec === rec) this._shieldRec = null
						micBtn.textContent = '🎤 Bấm Niệm Chú (Mic)'
					}
					rec.start()
				} catch {
					status.textContent = 'Trình duyệt chưa cấp quyền Mic — hãy chọn đáp án bên dưới.'
				}
			})
			row.append(micBtn)
		}
		row.append(status)
		this.shieldInteractiveEl.append(row)
		this.shieldInteractiveEl.classList.remove('hidden')
	}

	setStage(stage, total = 3) {
		this.stageBadge.textContent = `Ải ${stage}/${total}`
	}

	setStageLabel(label) {
		this.stageBadge.textContent = label
	}

	setMatchup(heroName, enemyName) {
		this.matchupEl.textContent = `⚔ ${heroName} đấu ${enemyName}`
	}

	setRage(val) {
		const v = Math.max(0, Math.min(100, Math.round(val)))
		this.rageFill.style.width = `${v}%`
		this.rageText.textContent = v >= 100 ? '🔥 NỘ ĐẦY 100%!' : `🔥 Nộ ${v}%`
		const ready = v >= 100
		this.ultBtn.disabled = !ready
		this.ultBtn.classList.toggle('ready', ready)
	}

	setSpirit(val, max = 9) {
		this.setTeamSpirit(val, max)
	}

	setTeamSpirit(val, max = 9) {
		if (this.spiritBadge) this.spiritBadge.textContent = `✨ Linh Khí ${val}/${max}`
		if (this.arcSpiritEl) this.arcSpiritEl.textContent = `✨ ${val}/${max}`
		if (this.spiritGems) {
			this.spiritGems.replaceChildren()
			for (let i = 0; i < max; i++) {
				this.spiritGems.append(h('i', `sgem ${i < val ? 'on' : ''}`))
			}
		}
		;(this.skillBtns || []).forEach(({ btn, cost }) => {
			if (cost > 0) btn.disabled = val < cost
		})
	}

	setActiveHeroPortrait(hero) {
		if (!this.arcPortraitImg || !hero) return
		this.arcPortraitImg.src = this.heroPreviews[hero.id] || hero.image
		this.arcPortraitImg.alt = hero.name
	}

	setHeroStatuses({ poisoned = false, poisonTurns = 0, burnTurns = 0, frozenTurns = 0, shieldHp = 0, evade = false, ward = false, guard = false, shield = false } = {}) {
		this.statusesEl.replaceChildren()
		if (shieldHp > 0) this.statusesEl.append(h('span', 'stbadge ward', `🛡 Khiên (${shieldHp})`))
		if (evade) this.statusesEl.append(h('span', 'stbadge ward', '💨 Né đòn kế'))
		if (burnTurns > 0) this.statusesEl.append(h('span', 'stbadge poison', `🔥 Cháy (${burnTurns})`))
		if (poisoned || poisonTurns > 0) this.statusesEl.append(h('span', 'stbadge poison', poisonTurns > 0 ? `☠ Độc (${poisonTurns})` : '☠ Trúng độc'))
		if (frozenTurns > 0) this.statusesEl.append(h('span', 'stbadge ward', `❄ Đóng băng (${frozenTurns})`))
		if (ward) this.statusesEl.append(h('span', 'stbadge ward', '🧿 Bùa Miễn Ngã'))
		if (guard) this.statusesEl.append(h('span', 'stbadge ward', '🛡 Phòng thủ (-50%)'))
		if (shield) this.statusesEl.append(h('span', 'stbadge poison', '🛡 Boss Khiên Cổ Ngữ'))
	}

	setHeroKit(hero) {
		if (!hero) return
		const skills = hero.skills || []
		// Cập nhật động nút Chiêu 1–3 theo từng tướng đang tới lượt (M6)
		;(this.skillBtns || []).forEach(({ id, btn, cost }) => {
			const idx = id === 'skill_1' ? 0 : id === 'skill_2' ? 1 : id === 'skill_3' ? 2 : -1
			if (idx < 0 || !skills[idx]) return
			const sk = skills[idx]
			const label = `${sk.icon || '⚔'} ${sk.name}`
			const costTxt = `-${sk.cost ?? cost}`
			btn.replaceChildren(document.createTextNode(label), h('span', 'sp-cost', costTxt))
			btn.title = `${sk.name} (-${sk.cost ?? cost} Linh Khí): ${sk.desc || ''}`
		})
		if (this.ultBtn && hero.ultimate) {
			this.ultBtn.textContent = `${hero.ultimate.icon || '⚡'} ${hero.ultimate.name}`
			this.ultBtn.title = `Tuyệt kỹ (100% Nộ): ${hero.ultimate.desc || ''}`
		}
		if (!this.skillBarEl) return
		this.skillBarEl.replaceChildren()
		const actRow = h('div', 'skrow')
		skills.forEach((s, i) => {
			const chip = h('span', 'skchip', `${s.icon || '⚔'} ${i + 1}. ${s.name} (-${s.cost ?? '?'})`)
			if (s.desc) chip.title = s.desc
			actRow.append(chip)
		})
		if (hero.ultimate) {
			const uChip = h('span', 'skchip ult', `${hero.ultimate.icon || '⚡'} ${hero.ultimate.name}`)
			if (hero.ultimate.desc) uChip.title = hero.ultimate.desc
			actRow.append(uChip)
		}
		const pasRow = h('div', 'skrow')
		;(hero.passives || []).forEach((p) => {
			pasRow.append(h('span', 'skchip pas', `✦ ${p.name}: ${p.desc}`))
		})
		this.skillBarEl.append(actRow, pasRow)
	}

	setBoostLevel(lv = 0) {
		if (!this.boostBtn) return
		this.boostBtn.textContent = lv > 0 ? `⚡ Boost ×${lv}` : '⚡ Boost 0'
		this.boostBtn.classList.toggle('boost-on', lv > 0)
	}

	setSynergyState(combo = null) {
		if (!this.synergyBtn) return
		this.synergyBtn.classList.toggle('hidden', !combo)
		if (combo) {
			this.synergyBtn.textContent = `🤝 ${combo.name.replace(/^[^\s]+\s/, '')}`
			this.synergyBtn.title = `${combo.name} (-${combo.cost} LK): ${combo.desc}`
		}
	}

	showRelicPicker(choices = [], ownedCount = 0) {
		return new Promise((resolve) => {
			document.getElementById('relic-picker-ov')?.remove()
			const ov = h('div', 'relic-overlay')
			ov.id = 'relic-picker-ov'
			ov.setAttribute('role', 'dialog')
			ov.setAttribute('aria-modal', 'true')
			ov.setAttribute('aria-label', 'Chọn Cổ Vật')
			const box = h('div', 'relic-box')
			box.append(h('div', 'relic-title', `🏺 Chọn 1 Cổ Vật Tháp Bí Cảnh (Đã giữ: ${ownedCount})`))
			const grid = h('div', 'relic-grid')
			let done = false
			const cards = []
			const finish = (id) => {
				if (done) return
				done = true
				window.removeEventListener('keydown', onKey, true)
				ov.remove()
				resolve(id)
			}
			const onKey = (ev) => {
				if (done) return
				if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
					const idx = Number(ev.key) - 1
					if (choices[idx]) {
						ev.preventDefault()
						finish(choices[idx].id)
					}
					return
				}
				if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
					const cur = cards.indexOf(document.activeElement)
					const next = ev.key === 'ArrowRight'
						? (cur + 1 + cards.length) % cards.length
						: (cur - 1 + cards.length) % cards.length
					ev.preventDefault()
					cards[next]?.focus?.()
				} else if (ev.key === 'Tab' && cards.length) {
					const first = cards[0]
					const last = cards[cards.length - 1]
					if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus() }
					else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus() }
				}
			}
			choices.forEach((r, idx) => {
				const c = h('button', 'relic-card')
				c.type = 'button'
				c.append(
					h('div', 'relic-icon', r.icon),
					h('div', 'relic-name', `[${idx + 1}] ${r.name} (${r.rarity})`),
					h('div', 'relic-desc', r.desc)
				)
				c.addEventListener('click', () => finish(r.id))
				cards.push(c)
				grid.append(c)
			})
			box.append(grid)
			ov.append(box)
			window.addEventListener('keydown', onKey, true)
			document.body.appendChild(ov)
			setTimeout(() => cards[0]?.focus?.(), 20)
		})
	}

	showQuickParryPrompt(prompt) {
		return new Promise((resolve) => {
			document.getElementById('quick-parry-ov')?.remove()
			const ov = h('div', 'parry-overlay')
			ov.id = 'quick-parry-ov'
			const box = h('div', 'parry-box')
			box.append(
				h('div', 'parry-head', `⚔ PHẢN ĐÒN NHANH! “${prompt.word}” ${prompt.ipa || ''}`),
				h('div', 'parry-bar-bg', '')
			)
			const bar = h('div', 'parry-bar-fill')
			box.lastChild.append(bar)
			const row = h('div', 'parry-row')
			let done = false
			const timer = setTimeout(() => finish(false), prompt.durationMs || 2600)
			const finish = (ok) => {
				if (done) return
				done = true
				clearTimeout(timer)
				ov.remove()
				resolve(Boolean(ok))
			}
			prompt.options.forEach((opt, i) => {
				const b = h('button', 'parry-btn', opt)
				b.addEventListener('click', () => finish(i === prompt.correct))
				row.append(b)
			})
			box.append(row)
			ov.append(box)
			document.body.appendChild(ov)
			requestAnimationFrame(() => {
				bar.style.transition = `width ${(prompt.durationMs || 2600)}ms linear`
				bar.style.width = '0%'
			})
		})
	}

	setHP(side, hp, max = 100) {
		const o = side === 'hero' ? this.hpHero : this.hpEnemy
		const pct = Math.max(0, Math.min(1, hp / max)) * 100
		const isDamage = pct < o.pct - 0.1
		o.fill.style.width = `${pct}%`
		if (isDamage) {
			o.dmg.classList.remove('instant')
			void o.dmg.offsetWidth
			o.dmg.style.width = `${pct}%`
			o.frame.classList.remove('hit-shake')
			void o.frame.offsetWidth
			o.frame.classList.add('hit-shake')
		} else {
			// Hồi máu hoặc reset ải mới: thanh tàn máu khớp ngay không trễ
			o.dmg.classList.add('instant')
			o.dmg.style.width = `${pct}%`
		}
		o.pct = pct
		o.txt.textContent = `${Math.max(0, Math.round(hp))} / ${max}`
	}

	setScore(score, combo) {
		this.scoreEl.textContent = score
		this.comboEl.textContent = combo > 1 ? `🔥 Combo x${combo}` : ' '
	}

	showToast(w) {
		this.toast.replaceChildren()
		this.toast.append(h('div', 'w', w.en))
		if (w.ipa || w.pos) this.toast.append(h('div', 'p', [w.ipa, w.pos].filter(Boolean).join('  ·  ')))
		this.toast.append(h('div', 'm', w.vi))
		this.toast.classList.remove('hidden')
		clearTimeout(this.toastTimer)
		this.toastTimer = setTimeout(() => this.hideToast(), 1700)
	}
	hideToast() {
		clearTimeout(this.toastTimer)
		this.toast.classList.add('hidden')
	}

	showBanner(text) {
		this.banner.textContent = text
		this.banner.classList.remove('hidden')
	}
	hideBanner() {
		this.banner.classList.add('hidden')
	}

	// ---------- câu hỏi ----------
	buildQuiz() {
		const q = h('div', 'panel hidden')
		q.id = 'quiz'
		const bar = h('div')
		bar.id = 'timerbar'
		this.timerFill = h('div')
		this.timerFill.id = 'timerfill'
		bar.append(this.timerFill)
		const row = h('div')
		row.id = 'qrow'
		this.qtext = h('div')
		this.qtext.id = 'qtext'
		this.currentSpeakText = ''
		const audioBtns = h('div', 'quiz-audio-btns hidden')
		const qSpk = h('button', 'quiz-spk-btn', '🔊')
		qSpk.title = 'Nghe phát âm'
		qSpk.addEventListener('click', (e) => {
			e.stopPropagation()
			if (this.currentSpeakText) speak(this.currentSpeakText)
		})
		const qSpkSlow = h('button', 'quiz-spk-btn', '🐢 0.7x')
		qSpkSlow.title = 'Nghe chậm 0.7x'
		qSpkSlow.addEventListener('click', (e) => {
			e.stopPropagation()
			if (this.currentSpeakText) speakSlow(this.currentSpeakText)
		})
		audioBtns.append(qSpk, qSpkSlow)
		this.quizAudioBtns = audioBtns
		this.qcue = h('div')
		this.qcue.id = 'qcue'
		this.timerNum = h('div')
		this.timerNum.id = 'timernum'
		row.append(this.qtext, audioBtns, this.qcue, this.timerNum)
		const shieldModes = h('div', 'hidden')
		shieldModes.id = 'shield-modes'
		shieldModes.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px;justify-content:center;'
		this.shieldModesEl = shieldModes
		const shieldInteractive = h('div', 'hidden')
		shieldInteractive.id = 'shield-interactive'
		this.shieldInteractiveEl = shieldInteractive
		const opts = h('div')
		opts.id = 'opts'
		this.optsEl = opts
		this.optBtns = []
		for (let i = 0; i < 4; i++) {
			const b = h('button', 'opt')
			b.append(h('i', null, 'ABCD'[i]), h('span'))
			b.addEventListener('click', () => this.h.onAnswer(i))
			opts.append(b)
			this.optBtns.push(b)
		}
		q.append(bar, row, shieldModes, shieldInteractive, opts)

		// Thanh vật phẩm chiến đấu ở góc dưới trái (phím 1, 2)
		const itemBar = h('div')
		itemBar.id = 'itembar'
		this.healBtn = h('button', 'itembtn')
		this.healBtn.addEventListener('click', () => this.h.onUseItem && this.h.onUseItem('heal_pill'))
		this.wardBtn = h('button', 'itembtn')
		this.wardBtn.addEventListener('click', () => this.h.onUseItem && this.h.onUseItem('ward_charm'))
		itemBar.append(this.healBtn, this.wardBtn)
		q.append(itemBar)

		// Vòng cung kỹ năng & chân dung người đang đánh ở góc dưới phải
		const actionBar = h('div')
		actionBar.id = 'actionbar'
		const arcPortrait = h('div')
		arcPortrait.id = 'arc-portrait'
		this.arcPortraitImg = document.createElement('img')
		this.arcPortraitImg.src = this.heroPreviews[HEROES[0].id] || HEROES[0].image
		arcPortrait.append(this.arcPortraitImg)
		this.arcSpiritEl = h('div', null, '✨ 0/9')
		this.arcSpiritEl.id = 'arc-spirit'
		actionBar.append(arcPortrait, this.arcSpiritEl)

		this.skillBtns = []
		const spActions = [
			['potion', '💊 Thuốc · 60', '0', 'pos-pot', 0],
			['guard', '🛡 Thủ · 60', '0', 'pos-guard', 0],
			['basic', '⚔ Đánh · 100', '+1 Hỏi', 'pos-basic', 0],
			['skill_1', '🔥 Chiêu 1 · 130', '-2', 'pos-s1', 2],
			['skill_2', '⚡ Chiêu 2 · 180', '-3', 'pos-s2', 3],
			['skill_3', '💥 Chiêu 3 · 250', '-5', 'pos-s3', 5],
		]
		spActions.forEach(([id, label, costTxt, posCls, cost]) => {
			const btn = h('button', `spbtn ${posCls}`)
			btn.append(document.createTextNode(label), h('span', 'sp-cost', costTxt))
			if (cost > 0) btn.disabled = true
			btn.addEventListener('click', () => this.h.onSpiritAction && this.h.onSpiritAction(id))
			actionBar.append(btn)
			this.skillBtns.push({ id, btn, cost })
		})
		this.shieldBtn = h('button', 'spbtn shield-btn hidden', '🛡 Phá Khiên Boss!')
		this.shieldBtn.addEventListener('click', () => this.h.onBreakShield && this.h.onBreakShield())
		actionBar.append(this.shieldBtn)
		q.append(actionBar)

		this.turnOrderEl = h('div')
		this.turnOrderEl.id = 'turnorder'
		q.append(this.turnOrderEl)
		this.setTurnOrder('hero')

		this.qexplain = h('div', 'hidden')
		this.qexplain.id = 'qexplain'
		q.append(this.qexplain)

		this.quiz = q
		this.root.append(q)
		this.refreshBattleItems(false)
	}

	refreshBattleItems(wardActive = false) {
		if (!this.healBtn || !this.wardBtn) return
		const hCount = progress.itemCount('heal_pill')
		const wCount = progress.itemCount('ward_charm')
		this.healBtn.textContent = `[1] 💊 Hồi Máu (x${hCount})`
		this.healBtn.disabled = hCount <= 0
		this.wardBtn.textContent = wardActive ? '[2] 🧿 Đang bật!' : `[2] 🧿 Miễn Ngã (x${wCount})`
		this.wardBtn.disabled = !wardActive && wCount <= 0
		this.wardBtn.classList.toggle('armed', Boolean(wardActive))
	}

	setCombatCue(text, cls = '') {
		this.qcue.textContent = text || ''
		this.qcue.className = cls
	}

	setExplain(text = '') {
		if (!this.qexplain) return
		clearTimeout(this.explainTimer)
		if (!text) {
			this.qexplain.textContent = ''
			this.qexplain.classList.add('hidden')
			return
		}
		this.qexplain.textContent = text
		this.qexplain.classList.remove('hidden')
		this.explainTimer = setTimeout(() => {
			if (this.qexplain) this.qexplain.classList.add('hidden')
		}, 4200)
	}

	setQuestion(text, hint, options, speakText = '') {
		try { this._shieldRec?.stop?.() } catch { /* ignore */ }
		this._shieldRec = null
		if (this.shieldInteractiveEl) {
			this.shieldInteractiveEl.classList.add('hidden')
			this.shieldInteractiveEl.replaceChildren()
		}
		if (this.optsEl) this.optsEl.style.display = ''
		this.qtext.replaceChildren(document.createTextNode(text))
		if (hint) {
			const s = h('small', null, `  ${hint}`)
			this.qtext.append(s)
		}
		this.currentSpeakText = String(speakText || '').trim()
		this.quizAudioBtns?.classList.toggle('hidden', !this.currentSpeakText)
		this.optBtns.forEach((b, i) => {
			const has = i < options.length
			b.style.visibility = has ? 'visible' : 'hidden'
			b.className = 'opt'
			b.disabled = false
			if (has) b.lastChild.textContent = options[i]
		})
	}

	markAnswers(correct, chosen) {
		this.optBtns.forEach((b, i) => {
			b.disabled = true
			if (i === correct) b.classList.add('ok')
			else if (i === chosen) b.classList.add('bad')
		})
	}

	setTimer(t, max) {
		const f = Math.max(0, t / max)
		this.timerFill.style.width = `${f * 100}%`
		this.timerFill.style.background = f > 0.5 ? '#5be37d' : f > 0.25 ? '#ffd34a' : '#ff6a6a'
		this.timerNum.textContent = `⏱ ${Math.ceil(Math.max(0, t))}s`
	}

	buildAudioBar() {
		const bar = h('div')
		bar.id = 'audiobar'
		const bgmBtn = h('button', 'audiobtn')
		const sfxBtn = h('button', 'audiobtn')
		const sync = () => {
			const bgmOn = audio.isBgmEnabled()
			const sfxOn = audio.isSfxEnabled()
			bgmBtn.textContent = bgmOn ? '🎵 Nhạc: Bật' : '🔇 Nhạc: Tắt'
			bgmBtn.classList.toggle('off', !bgmOn)
			sfxBtn.textContent = sfxOn ? '🔊 SFX: Bật' : '🔇 SFX: Tắt'
			sfxBtn.classList.toggle('off', !sfxOn)
		}
		bgmBtn.addEventListener('click', () => {
			audio.unlock()
			audio.toggleBgm()
			sync()
		})
		sfxBtn.addEventListener('click', () => {
			audio.unlock()
			audio.toggleSfx()
			sync()
		})
		sync()
		this.syncAudioBtns = sync
		bar.append(bgmBtn, sfxBtn)
		this.root.append(bar)
	}

	notifyScreen(screen) {
		if (screen !== 'battle') audio.playBgm('hub')
		if (this.h.onScreenChange) this.h.onScreenChange(screen)
	}

	// ---------- Sảnh chờ Sơn Môn (Bản đồ tương tác 1280x720) ----------
	buildLobby() {
		const l = h('div', 'overlay')
		l.id = 'lobby'

		// Ảnh bản đồ phủ kín 1280x720
		const map = h('img')
		map.id = 'lobbymap'
		map.src = 'images/lobby_map.webp'
		map.alt = 'Bản đồ Sơn Môn'
		l.append(map)

		// Lớp hiệu ứng mây trôi & lá rơi trên bản đồ
		const fx = h('div')
		fx.id = 'lobbyfx'
		const clouds = [
			{ top: 28, w: 340, h: 68, dur: 42, delay: -8 },
			{ top: 108, w: 410, h: 78, dur: 54, delay: -28 },
			{ top: 215, w: 290, h: 56, dur: 38, delay: -14 },
			{ top: 485, w: 460, h: 90, dur: 48, delay: -22 },
			{ top: 590, w: 520, h: 98, dur: 60, delay: -40 },
		]
		for (const cl of clouds) {
			const c = h('div', 'lcloud')
			c.style.cssText = `top:${cl.top}px;width:${cl.w}px;height:${cl.h}px;animation-duration:${cl.dur}s;animation-delay:${cl.delay}s`
			fx.append(c)
		}
		const leafPalette = ['#4f8545', '#6ea65b', '#3c6b36', '#c9a64c', '#a8843c']
		for (let i = 0; i < 16; i++) {
			const lf = h('div', 'lleaf')
			const left = 80 + ((i * 89) % 1260)
			const dur = 8 + (i % 5) * 1.9
			const delay = -(i * 1.15)
			const sc = 0.75 + (i % 4) * 0.18
			lf.style.cssText = `left:${left}px;background:${leafPalette[i % leafPalette.length]};width:${Math.round(18 * sc)}px;height:${Math.round(7 * sc)}px;animation-duration:${dur}s;animation-delay:${delay}s`
			fx.append(lf)
		}
		l.append(fx)

		// Tiêu đề cổ trang gọn trên cùng (không che Đấu trường)
		const title = h('div', null, 'Kiếm Khách Từ Vựng · Sơn Môn')
		title.id = 'lobbytitle'
		l.append(title)

		// Góc trên trái: ảnh tướng đang chọn + chỉ số (bấm vào mở màn chọn tướng)
		const heroBtn = h('button')
		heroBtn.id = 'lobbyhero'
		heroBtn.title = 'Bấm để đổi tướng'
		const hFrame = h('div', 'lh-frame')
		this.lobbyHeroImg = h('img')
		this.lobbyHeroImg.alt = 'Tướng đã chọn'
		hFrame.append(this.lobbyHeroImg)
		const hInfo = h('div', 'lh-info')
		this.lobbyHeroName = h('div', 'lh-name')
		this.lobbyHeroStat = h('div', 'lh-stat')
		hInfo.append(h('div', 'lh-tag', 'Tướng xuất trận'), this.lobbyHeroName, this.lobbyHeroStat)
		heroBtn.append(hFrame, hInfo)
		heroBtn.addEventListener('click', () => {
			audio.unlock()
			this.showMenu()
		})
		l.append(heroBtn)

		// Góc trên phải: số từ đã thuộc & số từ cần phục thù
		this.lobbyStat = h('div')
		this.lobbyStat.id = 'lobbystat'
		l.append(this.lobbyStat)

		// 4 công trình tương ứng 4 nút bấm đặt khớp theo ảnh lobby_map.webp (1280x720)
		const spots = [
			{
				id: 'arena',
				label: '⚔ Vượt Ải',
				tip: 'Đấu trường — Chọn tướng, vượt 3 ải Boss Ma Giáo',
				cls: 'primary',
				box: 'left:445px;top:52px;width:390px;height:258px;padding-bottom:8px',
				glow: 'rgba(255,204,88,.62)',
				delay: '0s',
				onClick: () => this.showMenu(),
			},
			{
				id: 'pavilion',
				label: '📜 Luyện Công',
				tip: 'Đình trúc — Lật thẻ từ vựng, không tính giờ',
				cls: '',
				box: 'left:105px;top:205px;width:320px;height:258px;padding-bottom:10px',
				glow: 'rgba(110,238,150,.55)',
				delay: '-0.8s',
				onClick: () => this.showPractice(),
			},
			{
				id: 'academy',
				label: '🎧 Học Viện Cổ Ngữ',
				tip: 'Tu luyện mỗi ngày: nghe, nói, đọc, viết tiếng Anh',
				cls: '',
				box: 'left:28px;top:470px;width:300px;height:190px;padding-bottom:8px',
				glow: 'rgba(100,190,255,.62)',
				delay: '-1.2s',
				onClick: () => this.showDaily(),
			},
			{
				id: 'altar',
				label: '🔥 Phục Thù',
				tip: 'Tế đàn lửa — Đấu lại các từ từng trả lời sai',
				cls: '',
				box: 'left:840px;top:155px;width:360px;height:315px;padding-bottom:14px',
				glow: 'rgba(255,96,52,.66)',
				delay: '-1.6s',
				onClick: () => {
					this.h.onRevenge()
				},
			},
			{
				id: 'pagoda',
				label: '📚 Tàng Kinh Các',
				tip: 'Tháp cổ — Tra cứu, lọc & thêm từ mới',
				cls: '',
				box: 'left:535px;top:340px;width:270px;height:275px;padding-bottom:6px',
				glow: 'rgba(255,216,118,.58)',
				delay: '-2.3s',
				onClick: () => {
					this.h.onLibrary()
				},
			},
		]

		this.spotRefs = {}
		for (const sp of spots) {
			const b = h('button', `spot ${sp.cls}`)
			b.dataset.spot = sp.id
			b.style.cssText = `${sp.box};--glow:${sp.glow}`
			const glow = h('div', 'spot-glow')
			const bob = h('div', 'sign-bob')
			bob.style.animationDelay = sp.delay
			const sign = h('div', 'sign', sp.label)
			let badge = null
			if (sp.id === 'altar') {
				badge = h('span', 'spot-count hidden', '0')
				sign.append(badge)
			}
			const tip = h('div', 'spot-tip', sp.tip)
			bob.append(sign, tip)
			b.append(glow, bob)
			b.addEventListener('click', () => {
				audio.unlock()
				sp.onClick()
			})
			l.append(b)
			this.spotRefs[sp.id] = { b, sign, tip, badge }
		}

		const dock = h('div')
		dock.id = 'lobbydock'
		const dockDefs = [
			['⚔ Chọn Đánh Solo', 'assets/items/kiem.png', () => this.showMenu()],
			['🎒 Túi đồ (100)', 'assets/items/thuoc.png', () => this.showBag100()],
			['👹 Sổ Quái (100)', 'assets/items/binh_khi.png', () => this.showBestiary100()],
			['⛩ Khám Phá 6 Map', 'assets/items/trang_suc.png', () => this.h.onExploreSonMon && this.h.onExploreSonMon()],
		]
		dockDefs.forEach(([label, icon, fn]) => {
			const db = h('button', 'dockbtn')
			const im = h('img')
			im.src = icon
			im.alt = label
			db.append(im, h('span', null, label))
			db.addEventListener('click', () => {
				audio.unlock()
				fn()
			})
			dock.append(db)
		})
		l.append(dock)

		this.lobbyMsg = h('div')
		this.lobbyMsg.id = 'lobbymsg'
		l.append(this.lobbyMsg)

		this.lobby = l
		this.root.append(l)
	}

	showBag100(onClose = null, onEquipChanged = null) {
		renderBagModal(this.root, onClose, onEquipChanged)
	}

	showStoryDialogue(lines = [], onDone = null) {
		openNpcDialogue({ lines, skippable: true, onDone })
	}

	showSkillTree(onClose = null) {
		renderSkillTreeModal(this.root, this.heroId || HEROES[0].id, onClose)
	}

	showBestiary100(onClose = null) {
		renderBestiaryModal(this.root, (m) => this.h.onSoloMonster?.(m), { onClose })
	}

	showLobbyNotice(msg) {
		this.lobbyMsg.textContent = msg
		clearTimeout(this.lobbyMsgTimer)
		this.lobbyMsgTimer = setTimeout(() => {
			if (this.lobbyMsg) this.lobbyMsg.textContent = ''
		}, 3500)
	}

	refreshLobby() {
		const s = storage.getSummary()
		const hero = HEROES.find((x) => x.id === this.heroId) || HEROES[0]
		this.lobbyHeroImg.src = this.heroPreviews[hero.id] || hero.image
		this.lobbyHeroImg.alt = hero.name
		this.lobbyHeroName.textContent = hero.name
		this.lobbyHeroStat.textContent = `HP ${hero.hp} · ATK ${hero.attack}`

		const mkStat = (label, val, cls = '') => {
			const d = h('div', `ls-item ${cls}`)
			d.append(h('span', null, label), h('b', null, String(val)))
			return d
		}
		this.lobbyStat.replaceChildren(
			mkStat('Đã thuộc', s.masteredCount),
			h('div', 'ls-sep'),
			mkStat('Cần phục thù', s.wrongCount, 'revenge')
		)
		const altar = this.spotRefs.altar
		if (altar && altar.badge) {
			altar.badge.textContent = String(s.wrongCount)
			altar.badge.classList.toggle('hidden', s.wrongCount === 0)
			altar.tip.textContent =
				s.wrongCount > 0
					? `Tế đàn lửa — Ôn lại ${s.wrongCount} từ từng trả lời sai`
					: 'Tế đàn lửa — Đấu lại các từ từng trả lời sai'
		}
		this.lobbyMsg.textContent = ''
	}

	showLobby() {
		this.refreshLobby()
		this.mainMenu?.classList.add('hidden')
		this.lobby.classList.add('hidden')
		this.menu.classList.add('hidden')
		this.practice.classList.add('hidden')
		this.daily.classList.add('hidden')
		this.hud.classList.add('hidden')
		this.quiz.classList.add('hidden')
		this.result.classList.add('hidden')
		this.hideToast()
		this.hideBanner()
		// Bỏ sảnh ảnh tĩnh cũ: vào thẳng map Sơn Môn đã đủ mọi chức năng
		if (this.h.onExploreSonMon) {
			this.notifyScreen('lobby')
			this.h.onExploreSonMon()
			return
		}
		this.lobby.classList.remove('hidden')
		this.notifyScreen('lobby')
	}

	// ---------- Luyện Công (Flashcard lật 3D, không tính giờ) ----------
	buildPractice() {
		const p = h('div', 'overlay hidden')
		p.id = 'practice'
		const card = h('div', 'card panel')

		const head = h('div', 'headrow')
		head.append(h('h1', null, '📜 Luyện Công'))
		const back = h('button', 'back-sm', '⛩ Về Sơn Môn')
		back.addEventListener('click', () => (this.h.onLobby ? this.h.onLobby() : this.showLobby()))
		head.append(back)
		card.append(head)

		// Bộ lọc cấp độ luyện công
		const decks = h('div')
		decks.id = 'pdecks'
		this.pDeckBtns = {}
		const deckDefs = [
			['all', 'Tất cả'],
			['due', '🔔 Đến hạn ôn'],
			...LEVELS.map((l) => [l.id, l.label.split(' ')[0]]),
			['custom', 'Tự nhập'],
		]
		for (const [id, label] of deckDefs) {
			const b = h('button', 'pdeck', label)
			b.addEventListener('click', () => this.setPracticeDeck(id))
			decks.append(b)
			this.pDeckBtns[id] = b
		}
		card.append(decks)

		// Bộ lọc chủ đề luyện công
		const pTopics = h('div', 'topics')
		this.pTopicBtns = {}
		this.pTopic = 'Tất cả'
		for (const tp of TOPICS) {
			const b = h('button', 'tbtn', tp)
			b.addEventListener('click', () => this.setPracticeTopic(tp))
			pTopics.append(b)
			this.pTopicBtns[tp] = b
		}
		card.append(pTopics)

		this.pMeta = h('div')
		this.pMeta.id = 'pmeta'
		card.append(this.pMeta)

		// Thẻ lật 3D
		const wrap = h('div', 'fc-wrap')
		const fc = h('div', 'fc-card')
		fc.addEventListener('click', () => this.flipCard())

		const front = h('div', 'fc-face fc-front')
		this.fcBadge = h('div', 'fc-badge')
		this.fcEn = h('div', 'fc-en')
		this.fcIpa = h('div', 'fc-ipa')
		const spFrontRow = h('div', 'fc-spk-row')
		const spFront = h('button', 'fc-speak', '🔊 Nghe phát âm')
		spFront.addEventListener('click', (e) => {
			e.stopPropagation()
			const w = this.currentPracticeWord()
			if (w) speak(w.en)
		})
		const spFrontSlow = h('button', 'fc-speak', '🐢 0.7x')
		spFrontSlow.addEventListener('click', (e) => {
			e.stopPropagation()
			const w = this.currentPracticeWord()
			if (w) speakSlow(w.en)
		})
		spFrontRow.append(spFront, spFrontSlow)
		front.append(this.fcBadge, this.fcEn, this.fcIpa, spFrontRow, h('div', 'fc-hint', 'Bấm vào thẻ hoặc Space để lật xem nghĩa'))

		const backFace = h('div', 'fc-face fc-back')
		this.fcBadgeBack = h('div', 'fc-badge')
		this.fcVi = h('div', 'fc-vi')
		this.fcBackSub = h('div', 'fc-sub')
		this.fcStat = h('div', 'fc-stat')
		const spBackRow = h('div', 'fc-spk-row')
		const spBack = h('button', 'fc-speak', '🔊 Nghe lại')
		spBack.addEventListener('click', (e) => {
			e.stopPropagation()
			const w = this.currentPracticeWord()
			if (w) speak(w.en)
		})
		const spBackSlow = h('button', 'fc-speak', '🐢 0.7x')
		spBackSlow.addEventListener('click', (e) => {
			e.stopPropagation()
			const w = this.currentPracticeWord()
			if (w) speakSlow(w.en)
		})
		spBackRow.append(spBack, spBackSlow)
		backFace.append(this.fcBadgeBack, this.fcVi, this.fcBackSub, this.fcStat, spBackRow)

		fc.append(front, backFace)
		wrap.append(fc)
		card.append(wrap)
		this.fcCard = fc

		// Nút chuyển thẻ
		const nav = h('div', 'pnav')
		const prev = h('button', 'btn alt', '◀ Trước')
		prev.addEventListener('click', () => this.stepPractice(-1))
		const flip = h('button', 'btn alt', '🔄 Lật thẻ')
		flip.addEventListener('click', () => this.flipCard())
		const next = h('button', 'btn alt', 'Sau ▶')
		next.addEventListener('click', () => this.stepPractice(1))
		nav.append(prev, flip, next)
		card.append(nav)

		// Nút Đã thuộc / Chưa thuộc
		const mark = h('div', 'pmark')
		const yes = h('button', 'btn okbtn', '✓ Đã thuộc')
		yes.addEventListener('click', () => this.markPractice(true))
		const no = h('button', 'btn badbtn', '✗ Chưa thuộc')
		no.addEventListener('click', () => this.markPractice(false))
		mark.append(yes, no)
		card.append(mark)

		p.append(card)
		this.practice = p
		this.root.append(p)
		this.pDeck = 'all'
		this.pWords = []
		this.pIdx = 0
	}

	// ---------- Học Viện Cổ Ngữ Studio: 4 kỹ năng tương tác chuyên sâu + Bảng CEFR + Buff 10 phút ----------
	buildDaily() {
		this._dailyOnClose = null
		this.academyLevel = 'basic'
		this.academyQIdx = { listen: 0, speak: 0, read: 0, write: 0 }
		this.academyStudio = createAcademyStudio({
			onClose: () => this.closeDaily(),
			renderQuickWrongDrill: (host, words) => this.renderQuickWrongDrill(host, words),
		})
		this.stopActiveMic = () => this.academyStudio?.stopMic?.()
		this.daily = this.academyStudio.el
		this.root.append(this.daily)
	}

	closeDaily() {
		this.stopActiveMic?.()
		this.daily?.classList?.add('hidden')
		const cb = this._dailyOnClose
		this._dailyOnClose = null
		if (cb) {
			cb()
			return
		}
		this.showLobby()
	}

	renderCefrDashboard() {
		this.academyStudio?.open?.('cefr')
	}

	renderQuickWrongDrill(host, words) {
		if (!words?.length) return
		let idx = 0
		const showCard = () => {
			host.replaceChildren()
			const cur = words[idx % words.length]
			const card = h('div', 'cefr-drill-card')
			const top = h('div', null, `⚡ Thẻ ôn nhanh ${idx + 1}/${words.length}: “${cur.en}” ${cur.ipa || ''}`)
			top.style.fontWeight = '700'
			const ans = h('div', null, `Nghĩa: ${cur.vi || '—'}`)
			ans.style.cssText = 'margin:6px 0;color:#86efac;display:none'
			const row = h('div', 'fc-spk-row')
			row.style.justifyContent = 'flex-start'
			const sp1 = h('button', 'quiz-spk-btn', '🔊 Nghe')
			sp1.addEventListener('click', () => speak(cur.en))
			const sp2 = h('button', 'quiz-spk-btn', '🐢 0.7x')
			sp2.addEventListener('click', () => speakSlow(cur.en))
			const reveal = h('button', 'quiz-spk-btn', '👁 Xem nghĩa')
			reveal.addEventListener('click', () => { ans.style.display = 'block' })
			const next = h('button', 'quiz-spk-btn', 'Từ tiếp ▶')
			next.addEventListener('click', () => { idx = (idx + 1) % words.length; showCard() })
			row.append(sp1, sp2, reveal, next)
			card.append(top, ans, row)
			host.append(card)
		}
		showCard()
	}

	refreshDaily() {
		this.academyStudio?.refresh?.()
	}

	completeDaily(id, explainText = '') {
		const res = academy.completeSkill(id)
		achievements.syncAndReward(
			collectLiveSnapshot({ progress, leitner, academy, storyProgress, quests }),
			progress,
			true
		)
		this.refreshDaily()
		const box = this.dailyExercise
		box.replaceChildren()
		const okTitle = h('div')
		okTitle.style.cssText = 'font-size:21px;color:#a8ffbe;font-weight:bold'
		okTitle.textContent = `✨ Hoàn thành bài luyện! (+${res.xp} KN · +${res.coins} 💎 · Streak ${res.streak} ngày)`
		const note = h('p')
		note.style.cssText = 'color:#d5e5d9;margin:8px 0'
		note.textContent = explainText || 'Tri thức Cổ Ngữ đã chuyển hóa thành tu vi.'
		const nextBtn = this.dailyActionButton('↻ Làm bài tiếp theo', () => this.runDailyExercise(id))
		box.append(okTitle, note, nextBtn)
	}

	dailyActionButton(label, fn) {
		const b = h('button', 'btn alt', label)
		b.style.width = 'auto'
		b.style.display = 'inline-block'
		b.style.padding = '8px 14px'
		b.style.margin = '8px 8px 0 0'
		b.addEventListener('click', fn)
		return b
	}

	runDailyExercise(id) {
		const pool = ACADEMY_BANK[id]?.[this.academyLevel] || ACADEMY_BANK[id]?.basic || []
		const idx = this.academyQIdx[id] % pool.length
		this.academyQIdx[id]++
		const item = pool[idx]

		const box = this.dailyExercise
		box.replaceChildren()
		box.style.display = 'block'
		const title = h('div')
		title.style.cssText = 'font:bold 20px Georgia;color:#ffe6a5;margin-bottom:8px'
		const prompt = h('p')
		prompt.style.cssText = 'font-size:15px;line-height:1.6;color:#e3edf5;margin:6px 0'
		const feedback = h('div')
		feedback.style.cssText = 'margin-top:10px;font-size:14px;line-height:1.5;min-height:24px'
		box.append(title, prompt)

		const showError = (msg) => {
			feedback.style.color = '#ff9a9a'
			feedback.textContent = `❌ ${msg}`
		}
		const mixOpts = (arr, correctIdx) =>
			arr
				.map((label, i) => ({ label, isOk: i === correctIdx, r: Math.random() }))
				.sort((a, b) => a.r - b.r)

		if (id === 'listen') {
			title.textContent = `🎧 Thính Ngữ (${this.academyLevel.toUpperCase()} · Bài ${idx + 1}/${pool.length}) — Nghe và chọn nghĩa`
			prompt.textContent = 'Nhấn “Phát câu nghe” (hoặc “Nghe chậm 0.7x”), lắng nghe kỹ rồi chọn nghĩa tiếng Việt đúng.'
			box.append(
				this.dailyActionButton('🔊 Phát câu nghe', () => speak(item.phrase)),
				this.dailyActionButton('🐢 Nghe chậm 0.7x', () => speakSlow(item.phrase))
			)
			box.append(h('div'))
			for (const opt of mixOpts(item.options, item.correct)) {
				box.append(
					this.dailyActionButton(opt.label, () => {
						academy.recordAttempt('listen', opt.isOk)
						if (opt.isOk) {
							this.completeDaily('listen', `Câu gốc: “${item.phrase}” — ${item.explain}`)
						} else {
							this.refreshDaily()
							showError(`Chưa đúng! Đáp án đúng: “${item.options[item.correct]}”. Giải thích: ${item.explain}`)
						}
					})
				)
			}
		} else if (id === 'speak') {
			title.textContent = `🗣️ Khẩu Ngữ (${this.academyLevel.toUpperCase()} · Bài ${idx + 1}/${pool.length}) — Giao tiếp & Phát âm`
			prompt.textContent = `${item.situation}\nMẫu câu: “${item.phrase}” (${item.vi})`
			box.append(
				this.dailyActionButton('🔊 Nghe mẫu', () => speak(item.phrase)),
				this.dailyActionButton('🐢 Nghe chậm 0.7x', () => speakSlow(item.phrase))
			)
			const diffHost = h('div')
			const SR = window.SpeechRecognition || window.webkitSpeechRecognition
			if (SR) {
				let recBtn = null
				recBtn = this.dailyActionButton('🎙 Thu âm đọc câu mẫu', () => {
					if (this.activeMicRec) {
						this.stopActiveMic()
						recBtn.textContent = '🎙 Thu âm đọc câu mẫu'
						recBtn.classList.remove('mic-btn-rec')
						feedback.style.color = '#d8edff'
						feedback.textContent = 'Đã dừng thu âm.'
						return
					}
					const rec = new SR()
					rec.lang = 'en-US'
					rec.interimResults = false
					rec.maxAlternatives = 1
					this.activeMicRec = rec
					recBtn.textContent = '⏹ Đang nghe… (Bấm để dừng)'
					recBtn.classList.add('mic-btn-rec')
					feedback.style.color = '#9ee7ff'
					feedback.textContent = 'Đang nghe… hãy đọc to câu mẫu tiếng Anh.'
					diffHost.replaceChildren()
					const resetMicBtn = () => {
						this.activeMicRec = null
						recBtn.textContent = '🎙 Thu âm đọc câu mẫu'
						recBtn.classList.remove('mic-btn-rec')
					}
					rec.onresult = (e) => {
						resetMicBtn()
						const said = e.results?.[0]?.[0]?.transcript || ''
						const res = scoreSpeechMatch(item.phrase, said)
						const diffWrap = h('div', 'speech-diff-wrap')
						diffWrap.append(h('span', null, `Độ khớp ${res.pct}% (${res.matchedCount}/${res.totalCount} từ): `))
						res.words.forEach((w) => {
							diffWrap.append(h('span', `speech-word ${w.matched ? 'ok' : 'miss'}`, w.text))
						})
						diffHost.replaceChildren(diffWrap)
						academy.recordAttempt('speak', res.passed)
						if (res.passed) {
							this.completeDaily('speak', `Bạn đạt ${res.pct}%! Bạn đọc: “${said}”. ${item.explain}`)
						} else {
							this.refreshDaily()
							showError(`Khớp ${res.pct}% (“${said}”). Các từ cần đọc rõ hơn: ${res.missedWords.join(', ')}. ${item.explain}`)
						}
					}
					rec.onerror = (ev) => {
						resetMicBtn()
						const code = ev?.error || ''
						if (code === 'not-allowed' || code === 'service-not-allowed') {
							showError('Trình duyệt chưa cấp quyền micro. Hãy cấp quyền hoặc chọn câu giao tiếp đúng bên dưới.')
						} else if (code === 'network') {
							showError('Nhận diện giọng nói cần kết nối mạng. Bạn vẫn có thể chọn câu giao tiếp đúng bên dưới.')
						} else {
							showError('Chưa nghe rõ giọng nói từ micro. Hãy thử đọc gần hơn hoặc chọn câu giao tiếp đúng bên dưới.')
						}
					}
					rec.onend = () => {
						if (this.activeMicRec === rec) resetMicBtn()
					}
					try {
						rec.start()
					} catch {
						resetMicBtn()
						showError('Không khởi động được micro. Bạn có thể chọn câu giao tiếp đúng bên dưới.')
					}
				})
				box.append(recBtn)
			}
			box.append(diffHost)
			const sub = h('div')
			sub.style.cssText = 'margin-top:10px;color:#b9d9f0;font-size:13px'
			sub.textContent = 'Hoặc chọn câu giao tiếp phù hợp tình huống (hoạt động trên mọi trình duyệt):'
			box.append(sub)
			for (const opt of mixOpts(item.choices, item.correct)) {
				box.append(
					this.dailyActionButton(opt.label, () => {
						academy.recordAttempt('speak', opt.isOk)
						if (opt.isOk) {
							speak(item.phrase)
							this.completeDaily('speak', `Chính xác! “${item.phrase}” (${item.vi}) — ${item.explain}`)
						} else {
							this.refreshDaily()
							showError(`Chưa phù hợp! Câu đúng là: “${item.choices[item.correct]}”. Giải thích: ${item.explain}`)
						}
					})
				)
			}
		} else if (id === 'read') {
			title.textContent = `📖 Đọc Kinh (${this.academyLevel.toUpperCase()}) — Đọc hiểu Bí Kíp`
			prompt.innerHTML = `<div style="padding:10px 12px;background:#101d2a;border-left:3px solid #5ec8ff;margin-bottom:8px">${item.passage}</div><div style="color:#9fe8ff;font-size:13px;margin-bottom:6px">📘 Từ mới: ${item.vocab}</div><div><b>Câu hỏi:</b> ${item.question}</div>`
			for (const opt of mixOpts(item.options, item.correct)) {
				box.append(
					this.dailyActionButton(opt.label, () => {
						academy.recordAttempt('read', opt.isOk)
						if (opt.isOk) {
							this.completeDaily('read', `Chính xác! ${item.explain}`)
						} else {
							this.refreshDaily()
							showError(`Chưa đúng! Đáp án: “${item.options[item.correct]}”. Giải thích: ${item.explain}`)
						}
					})
				)
			}
		} else {
			title.textContent = `✍️ Chấp Bút (${this.academyLevel.toUpperCase()}) — Luyện Viết`
			prompt.textContent = `${item.prompt}\n(${item.hint})`
			const input = h('input')
			input.type = 'text'
			input.placeholder = 'Nhập đáp án tiếng Anh tại đây…'
			input.style.cssText = 'width:100%;padding:10px 12px;border-radius:7px;background:#101d2a;color:#fff;border:1px solid #6887a0;font:16px Arial;margin:8px 0'
			const check = () => {
				const raw = input.value.trim()
				const norm = (s) => s.toLowerCase().replace(/[.!?,]+$/g, '').replace(/\s+/g, ' ').trim()
				let ok = false
				let errHint = ''
				if (item.mode === 'free') {
					const wRes = validateFreeWriting(raw, item)
					ok = wRes.ok
					errHint = wRes.reason || ''
				} else {
					const val = norm(raw)
					const accepted = [item.answer, ...(item.altAnswers || [])].map(norm)
					ok = accepted.includes(val)
				}
				academy.recordAttempt('write', ok)
				if (ok) {
					this.completeDaily('write', item.explain)
				} else {
					this.refreshDaily()
					showError(
						item.mode === 'free'
							? `${errHint || `Câu cần ít nhất ${item.minWords || 5} từ tiếng Anh.`} ${item.explain}`
							: `Chưa đúng! Đáp án mẫu: “${item.answer}”. Giải thích: ${item.explain}`
					)
				}
			}
			input.addEventListener('keydown', (e) => {
				if (e.key === 'Enter') check()
			})
			box.append(input, this.dailyActionButton('✓ Kiểm tra bài viết', check))
		}
		box.append(feedback)
	}
	showDaily(initialTab = null, opts = {}) {
		for (const el of [this.mainMenu, this.settingsEl, this.lobby, this.menu, this.practice, this.hud, this.quiz, this.result]) el?.classList?.add('hidden')
		this._dailyOnClose = typeof opts?.onClose === 'function' ? opts.onClose : null
		this.daily.style.zIndex = '55'
		this.daily.classList.remove('hidden')
		this.academyStudio?.open?.(initialTab)
		this.notifyScreen('daily')
	}

	showPractice() {
		this.mainMenu?.classList.add('hidden')
		this.lobby.classList.add('hidden')
		this.menu.classList.add('hidden')
		this.daily.classList.add('hidden')
		this.hud.classList.add('hidden')
		this.quiz.classList.add('hidden')
		this.result.classList.add('hidden')
		this.practice.classList.remove('hidden')
		const hasCustom = loadCustom().length > 0
		this.pDeckBtns.custom.classList.toggle('hidden', !hasCustom)
		if (!hasCustom && this.pDeck === 'custom') this.pDeck = 'all'
		this.setPracticeDeck(this.pDeck)
		this.notifyScreen('practice')
	}

	setPracticeDeck(id) {
		this.pDeck = id
		this.applyPracticeFilter()
	}

	setPracticeTopic(tp) {
		this.pTopic = tp
		this.applyPracticeFilter()
	}

	applyPracticeFilter() {
		const id = this.pDeck
		for (const k in this.pDeckBtns) this.pDeckBtns[k].classList.toggle('sel', k === id)
		for (const k in this.pTopicBtns) this.pTopicBtns[k].classList.toggle('sel', k === this.pTopic)
		let base = []
		if (id === 'all') {
			base = getAllWords()
		} else if (id === 'due') {
			const nowMs = Date.now()
			const lAll = leitner.getAll()
			base = getAllWords().filter((w) => {
				const st = lAll[String(w?.en || '').trim().toLowerCase()]
				return st && Number(st.nextDue || 0) <= nowMs
			})
		} else if (id === 'custom') {
			base = loadCustom()
		} else {
			base = [...(VOCAB[id] || [])]
		}
		this.pWords = this.pTopic === 'Tất cả' ? base : base.filter((w) => (w.topic || 'Giao tiếp') === this.pTopic)
		this.pIdx = 0
		this.renderPracticeCard()
	}

	currentPracticeWord() {
		return this.pWords[this.pIdx] || null
	}

	renderPracticeCard() {
		this.fcCard.classList.remove('flipped')
		const w = this.currentPracticeWord()
		const total = this.pWords.length
		const masteredInDeck = this.pWords.filter((x) => storage.isMastered(x.en)).length
		this.pMeta.replaceChildren(
			h('span', null, `Thẻ ${total ? this.pIdx + 1 : 0} / ${total}`),
			h('span', null, `Đã thuộc bộ này: ${masteredInDeck}/${total}`)
		)
		if (!w) {
			this.fcEn.textContent = 'Chưa có từ vựng'
			this.fcIpa.textContent = ''
			this.fcVi.textContent = ''
			this.fcBackSub.textContent = ''
			this.fcStat.textContent = ''
			return
		}
		const mastered = storage.isMastered(w.en)
		const st = storage.getWordStats(w.en)
		const badgeText = mastered ? '✓ Đã thuộc' : 'Chưa thuộc'
		for (const b of [this.fcBadge, this.fcBadgeBack]) {
			b.textContent = badgeText
			b.className = mastered ? 'fc-badge ok' : 'fc-badge'
		}
		this.fcEn.textContent = w.en
		this.fcIpa.textContent = [w.ipa, w.pos].filter(Boolean).join('  ·  ') || '—'
		this.fcVi.textContent = w.vi
		this.fcBackSub.textContent = w.example
			? `${[w.en, w.ipa].filter(Boolean).join('  ·  ')}  —  ${w.example}`
			: [w.en, w.ipa].filter(Boolean).join('  ·  ')
		this.fcStat.textContent = `Thống kê đấu: Đúng ${st.right} · Sai ${st.wrong}`
	}

	flipCard() {
		if (!this.currentPracticeWord()) return
		this.fcCard.classList.toggle('flipped')
	}

	stepPractice(delta) {
		if (!this.pWords.length) return
		this.pIdx = (this.pIdx + delta + this.pWords.length) % this.pWords.length
		this.renderPracticeCard()
	}

	markPractice(isMastered) {
		const w = this.currentPracticeWord()
		if (!w) return
		storage.setMastered(w, isMastered)
		leitner.record(w, Boolean(isMastered))
		quests.recordEvent('practice_done')
		if (isMastered) audio.correct()
		else audio.whoosh()
		this.stepPractice(1)
	}

	// ---------- menu Vượt Ải ----------
	buildMenu() {
		const m = h('div', 'overlay hidden')
		m.id = 'menu'
		const card = h('div', 'card panel')
		const head = h('div', 'headrow')
		head.append(h('h1', null, '⚔ Chọn Nhân Vật & Đánh Solo'))
		const navBtns = h('div', null)
		navBtns.style.cssText = 'display:flex;gap:8px'
		const homeBtn = h('button', 'back-sm', '🏠 Màn Chính')
		homeBtn.addEventListener('click', () => this.showMainMenu())
		const back = h('button', 'back-sm', '⛩ Về Sơn Môn')
		back.addEventListener('click', () => (this.h.onLobby ? this.h.onLobby() : this.showLobby()))
		navBtns.append(homeBtn, back)
		head.append(navBtns)
		card.append(head, h('div', 'sub', 'Chọn tướng và cấp độ từ vựng để vượt 3 ải Ma Giáo!'))

		// Hàng chọn nhân vật HEROES
		card.append(h('div', 'sec', '1. Chọn Tướng'))
		const hGrid = h('div')
		hGrid.id = 'heroes'
		this.heroBtns = {}
		for (const hero of HEROES) {
			const b = h('button', 'hcard')
			const img = h('img', 'himg')
			img.alt = hero.name
			img.src = this.heroPreviews[hero.id] || hero.image
			const sk = h('div', 'hskill', hero.skillName)
			sk.style.color = hero.vfxColor
			b.append(
				img,
				h('div', 'hname', hero.name),
				h('div', 'hdesc', hero.desc),
				h('div', 'hstat', `HP ${hero.hp} · ATK ${hero.attack}`),
				sk
			)
			b.addEventListener('click', () => this.selectHero(hero.id))
			hGrid.append(b)
			this.heroBtns[hero.id] = b
		}
		card.append(hGrid)

		// Phần chọn cấp độ từ vựng
		card.append(h('div', 'sec', '2. Cấp độ từ vựng'))
		const lGrid = h('div')
		lGrid.id = 'lvls'
		this.lvlBtns = {}
		const mkLvl = (id, label, full = false) => {
			const b = h('button', full ? 'lvl full' : 'lvl', label)
			b.addEventListener('click', () => this.selectLevel(id))
			lGrid.append(b)
			this.lvlBtns[id] = b
		}
		LEVELS.forEach((l) => mkLvl(l.id, l.label))
		mkLvl('custom', '', true)
		card.append(lGrid)

		// Phần chọn chủ đề
		card.append(h('div', 'sec', '3. Chủ đề từ vựng'))
		const tBar = h('div', 'topics')
		this.topicBtns = {}
		this.topic = 'Tất cả'
		for (const tp of TOPICS) {
			const b = h('button', 'tbtn', tp)
			b.addEventListener('click', () => this.selectTopic(tp))
			tBar.append(b)
			this.topicBtns[tp] = b
		}
		card.append(tBar)

		// Nút bắt đầu vượt ải + đấu Boss mẫu + tự nhập từ vựng
		const row = h('div', 'row')
		row.style.marginTop = '10px'
		const start = h('button', 'btn primary', '⚔ Bắt đầu vượt ải')
		start.style.flex = '2'
		start.addEventListener('click', () => this.h.onStart(this.level, this.heroId, this.topic))
		const trial = h('button', 'btn alt', '👹 Đấu Boss Mẫu')
		trial.style.flex = '1.2'
		trial.style.borderColor = '#ff8a66'
		trial.style.color = '#ffd7b8'
		trial.addEventListener('click', () => this.h.onStart('boss_trial', this.heroId, this.topic))
		const cust = h('button', 'btn alt', '✎ Tự nhập từ')
		cust.style.flex = '1'
		cust.addEventListener('click', () => this.showCustom())
		row.append(start, trial, cust)
		card.append(row)

		m.append(card)
		this.menu = m
		this.root.append(m)
		this.selectHero(HEROES[0].id, false)
		this.selectLevel('easy')
		this.selectTopic('Tất cả')
		this.setCustomCount(this.customCount)
	}

	selectTopic(tp) {
		this.topic = tp
		for (const k in this.topicBtns) this.topicBtns[k].classList.toggle('sel', k === tp)
	}

	selectHero(id, notify = true) {
		this.heroId = id
		for (const k in this.heroBtns) this.heroBtns[k].classList.toggle('sel', k === id)
		if (notify && this.h.onSelectHero) this.h.onSelectHero(id)
	}

	selectLevel(id) {
		this.level = id
		for (const k in this.lvlBtns) this.lvlBtns[k].classList.toggle('sel', k === id)
	}

	setCustomCount(n) {
		this.customCount = n
		const b = this.lvlBtns.custom
		b.textContent = `Từ vựng của bạn (${n} từ)`
		b.classList.toggle('hidden', n === 0)
		if (n === 0 && this.level === 'custom') this.selectLevel('easy')
	}

	showMenu() {
		this.mainMenu?.classList.add('hidden')
		this.lobby.classList.add('hidden')
		this.practice.classList.add('hidden')
		this.daily.classList.add('hidden')
		this.menu.classList.remove('hidden')
		this.hud.classList.add('hidden')
		this.quiz.classList.add('hidden')
		this.result.classList.add('hidden')
		this.hideBanner()
		this.notifyScreen('menu')
	}

	showBattle() {
		this.mainMenu?.classList.add('hidden')
		this.lobby.classList.add('hidden')
		this.practice.classList.add('hidden')
		this.menu.classList.add('hidden')
		this.result.classList.add('hidden')
		this.hud.classList.remove('hidden')
		this.quiz.classList.remove('hidden')
		this.hideToast()
		this.hideBanner()
		this.notifyScreen('battle')
	}

	// ---------- modal tự nhập ----------
	buildCustom() {
		const c = h('div', 'overlay hidden')
		c.id = 'custom'
		const card = h('div', 'card panel')
		card.append(h('h1', null, 'Tự nhập từ vựng'))
		card.append(h('div', 'sub', 'Mỗi dòng một từ theo định dạng:  English - Tiếng Việt   (tối thiểu 4 từ)'))
		this.ta = h('textarea')
		this.ta.placeholder = 'apple - quả táo\nbeautiful - xinh đẹp\ndangerous - nguy hiểm\nknowledge - kiến thức'
		this.cerr = h('div')
		this.cerr.id = 'cerr'
		const row = h('div', 'row')
		const play = h('button', 'btn primary', 'Lưu & chơi ngay')
		play.style.marginTop = '4px'
		play.addEventListener('click', () => {
			const r = this.h.onCustomPlay(this.ta.value)
			if (!r.ok) this.cerr.textContent = r.msg
			else this.c.classList.add('hidden')
		})
		const close = h('button', 'btn alt', 'Đóng')
		close.addEventListener('click', () => this.c.classList.add('hidden'))
		row.append(play, close)
		card.append(this.ta, this.cerr, row)
		c.append(card)
		this.c = c
		this.root.append(c)
	}

	showCustom(prefill) {
		if (prefill != null) this.ta.value = prefill
		this.cerr.textContent = ''
		this.c.classList.remove('hidden')
	}

	// ---------- kết quả (Chiến thắng / Thất bại + Ôn từ sai hồi sinh + Lên cấp) ----------
	buildResult() {
		const r = h('div', 'overlay hidden')
		r.id = 'result'
		const card = h('div', 'card panel pop-result')
		this.rBadge = h('div', 'pop-badge win', 'CHIẾN THẮNG')
		this.rTitle = h('h1', 'hidden')
		this.rHeroImg = document.createElement('img')
		this.rHeroImg.className = 'pop-hero'
		this.rStats = h('div')
		this.rStats.id = 'stats'
		this.rLoot = h('div', 'pop-box')
		this.rWrongTitle = h('div', 'sub')
		this.rWrong = h('div')
		this.rWrong.id = 'wrong'
		const row = h('div', 'row')
		this.rReviveBtn = h('button', 'btn primary hidden', '📖 Ôn lại từ sai để hồi sinh đầy máu')
		this.rReviveBtn.addEventListener('click', () => {
			openReviveReviewModal(this.root, this.lastWrongWords || [], () => {
				this.result.classList.add('hidden')
				this.lastOnRevive?.()
			})
		})
		const again = h('button', 'btn primary', '↻ Chơi lại')
		again.addEventListener('click', () => this.h.onReplay())
		const menu = h('button', 'btn alt', 'Chọn tướng')
		menu.addEventListener('click', () => this.h.onMenu())
		const lobby = h('button', 'btn alt', '⛩ Về Sơn Môn')
		lobby.addEventListener('click', () => this.h.onLobby())
		this.rBackMap = h('button', 'btn primary hidden', '🗺 Tiếp tục (Về Bản Đồ)')
		this.rBackMap.addEventListener('click', () => {
			if (this.resultReturnScene) this.h.onReturnMap?.(this.resultReturnScene, this.resultReturnOpts || {})
		})
		row.append(this.rReviveBtn, this.rBackMap, again, menu, lobby)
		card.append(this.rBadge, this.rTitle, this.rHeroImg, this.rStats, this.rLoot, this.rWrongTitle, this.rWrong, row)
		r.append(card)
		this.result = r
		this.root.append(r)
	}

	showResult({
		note = '',
		win,
		xpGain = 0,
		coinGain = 0,
		loot = [],
		levelUp = null,
		hero = null,
		stage,
		totalStages,
		score,
		maxCombo,
		correct,
		total,
		wrong,
		returnSceneKey = null,
		returnOpts = {},
		onRevive = null,
	}) {
		this.resultReturnScene = returnSceneKey
		this.resultReturnOpts = returnOpts
		this.lastWrongWords = wrong || []
		this.lastOnRevive = onRevive
		this.rBackMap.classList.toggle('hidden', !returnSceneKey)
		this.rReviveBtn.classList.toggle('hidden', win || !onRevive)

		this.rBadge.textContent = win ? 'CHIẾN THẮNG' : 'THẤT BẠI'
		this.rBadge.className = `pop-badge ${win ? 'win' : 'lose'}`
		this.rTitle.textContent = win ? 'CHIẾN THẮNG' : 'THẤT BẠI'
		this.rTitle.className = 'hidden'
		this.rHeroImg.src = hero ? (this.heroPreviews[hero.id] || hero.image) : 'images/hero_1.webp'

		const stat = (label, v) => {
			const d = h('div')
			d.append(h('div', null, label), h('b', null, String(v)))
			return d
		}
		this.rStats.replaceChildren(
			stat('Điểm', score),
			stat('Combo max', maxCombo),
			stat('Từ đã ôn', `${correct}/${total}`),
			stat('Ải', win ? `${totalStages}/${totalStages}` : `${stage}/${totalStages}`)
		)

		this.rLoot.replaceChildren()
		if (win) {
			const header = h('div', null, `⭐ +${xpGain} kinh nghiệm   ·   💎 +${coinGain} linh thạch`)
			header.style.marginBottom = '8px'
			header.style.fontWeight = '700'
			header.style.color = '#fde68a'
			const rowWrap = h('div', null)
			rowWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;'
			if (loot.length) {
				const iconFor = (id = '', name = '') => {
					const s = `${id} ${name}`.toLowerCase()
					if (/bang|tuyet|ice/.test(s)) return '❄️'
					if (/ma|huyet|hoa|fire/.test(s)) return '🔥'
					if (/truc|moc|leaf/.test(s)) return '🌿'
					if (/muc|co_ngu|tinh_the|bi_kip/.test(s)) return '✨'
					if (/tien|ngoc|quang/.test(s)) return '🌟'
					if (/dan|thuoc|hoi/.test(s)) return '🧪'
					if (/kiem|dao|thiet/.test(s)) return '⚔️'
					return '🎁'
				}
				for (const d of loot) {
					const pill = h('span', null, `${iconFor(d.id, d.name)} ${d.name} ×${d.qty}`)
					pill.style.cssText = 'padding:5px 11px;border-radius:999px;background:rgba(27,30,43,0.92);border:1.5px solid #c9a24b;color:#f6efd9;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,0.28);'
					rowWrap.append(pill)
				}
			} else {
				rowWrap.append(h('span', null, 'Không có vật phẩm rơi thêm'))
			}
			this.rLoot.append(header, rowWrap)
		} else {
			const cnt = Math.max(1, (wrong || []).length || 3)
			this.rLoot.append(h('div', null, `Ôn lại ${cnt} từ trả lời sai để hồi sinh đầy máu`))
		}

		this.rWrong.replaceChildren()
		if (!wrong || wrong.length === 0) {
			this.rWrongTitle.textContent = win ? 'Tuyệt vời — bạn không sai từ nào!' : 'Chưa ghi nhận từ sai — nhấn Ôn lại để hồi sinh.'
			this.rWrong.classList.add('hidden')
		} else {
			this.rWrongTitle.textContent = `Từ vựng cần ôn lại (${wrong.length})`
			this.rWrong.classList.remove('hidden')
			for (const w of wrong) {
				const it = h('div', 'it')
				const sp = h('button', null, '🔊')
				sp.addEventListener('click', () => speak(w.en))
				it.append(h('b', null, w.en), h('em', null, w.ipa || ''), h('span', null, w.vi), sp)
				this.rWrong.append(it)
			}
		}
		if (note) this.rWrongTitle.textContent = note + this.rWrongTitle.textContent
		this.hud.classList.add('hidden')
		this.quiz.classList.add('hidden')
		this.hideToast()
		this.hideBanner()
		this.result.classList.remove('hidden')
		if (levelUp) showLevelUpModal(this.root, levelUp, hero)
	}
}
