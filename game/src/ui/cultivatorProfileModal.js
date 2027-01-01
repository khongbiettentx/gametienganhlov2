// Modal Hồ Sơ Tu Sĩ, 7 Cảnh Giới Độ Kiếp CEFR, SVG Radar 4 kỹ năng, Heatmap 30 ngày & 3 Ô Lưu (Gói A)
import cultivation, { CULTIVATION_REALMS } from '../cultivation.js'
import academy, { computeCefrDashboard } from '../academy.js'
import progress from '../progress.js'
import skillTree from '../skillTree.js'
import leitner from '../leitner.js'
import storage, { saveToSlot, loadFromSlot, deleteSaveSlot, listSaveSlots } from '../storage.js'
import { ZONE_VOCAB } from '../zoneVocab.js'
import { getFishingCollection } from '../fishingEngine.js'
import { ZONE_PUZZLES, isPuzzleSolved } from '../world/WorldPuzzleEngine.js'
import { pushModal, popModal } from './modalManager.js'
import { speak } from '../speech.js'
import audio from '../audio.js'

const h = (tag, cls, text) => {
	const el = document.createElement(tag)
	if (cls) el.className = cls
	if (text != null) el.textContent = text
	return el
}

function buildRadarSvg(axes) {
	const cx = 110, cy = 110, maxR = 78
	const ns = 'http://www.w3.org/2000/svg'
	const mk = (tag, attrs = {}) => {
		const e = document.createElementNS(ns, tag)
		for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v))
		return e
	}
	const svg = mk('svg', { viewBox: '0 0 220 220', class: 'cult-radar-svg' })
	const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]]
	;[0.33, 0.66, 1].forEach((f) => {
		const pts = dirs.map(([dx, dy]) => `${cx + dx * maxR * f},${cy + dy * maxR * f}`).join(' ')
		svg.append(mk('polygon', { points: pts, fill: 'none', stroke: '#334155', 'stroke-width': 1 }))
	})
	dirs.forEach(([dx, dy]) => {
		svg.append(mk('line', { x1: cx, y1: cy, x2: cx + dx * maxR, y2: cy + dy * maxR, stroke: '#334155', 'stroke-width': 1 }))
	})
	const valPts = axes.map((a, i) => {
		const f = Math.max(0.12, (a.score || 0) / 100)
		return `${cx + dirs[i][0] * maxR * f},${cy + dirs[i][1] * maxR * f}`
	}).join(' ')
	svg.append(mk('polygon', { points: valPts, fill: 'rgba(201,162,75,0.34)', stroke: '#fde047', 'stroke-width': 2.2 }))
	axes.forEach((a, i) => {
		const lx = cx + dirs[i][0] * (maxR + 20)
		const ly = cy + dirs[i][1] * (maxR + 18) + 4
		const t = mk('text', { x: lx, y: ly, fill: '#fef3c7', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' })
		t.textContent = `${a.label} ${a.score}`
		svg.append(t)
	})
	return svg
}

export function openCultivatorProfileModal({ initialTab = 'realm', onClose = null, onRealmChanged = null } = {}) {
	document.getElementById('cult-profile-modal')?.remove()

	const overlay = h('div', 'cult-overlay')
	overlay.id = 'cult-profile-modal'
	const shell = h('div', 'cult-shell')

	const close = () => {
		overlay.remove()
		popModal('cult_profile')
		onClose?.()
	}

	const head = h('div', 'cult-head')
	head.append(
		h('div', 'cult-title', '🧘 Hồ Sơ Tu Sĩ & Độ Kiếp CEFR'),
		(() => {
			const b = h('button', 'btn alt cult-close-btn', '✕ [Esc]')
			b.addEventListener('click', close)
			return b
		})()
	)

	const tabBar = h('div', 'cult-tabs')
	const stage = h('div', 'cult-stage')
	let activeTab = initialTab

	const renderRealmTab = () => {
		const dash = computeCefrDashboard({
			zoneVocab: ZONE_VOCAB,
			leitnerAll: leitner.getAll(),
			wrongWords: storage.getWrongList(),
			academyStats: academy.getStats(),
		})
		const status = cultivation.canAttemptBreakthrough({ level: progress.level(), wordsLearned: dash.totalLearned })
		const cur = status.currentRealm
		const next = status.nextRealm

		const wrap = h('div', 'cult-realm-wrap')
		const banner = h('div', 'cult-realm-banner')
		banner.style.borderColor = cur.color
		banner.append(
			h('div', 'cult-realm-badge', `CEFR ${cur.cefr}`),
			(() => {
				const n = h('div', 'cult-realm-name', `✨ ${cur.name}`)
				n.style.color = cur.color
				return n
			})(),
			h('div', 'cult-realm-bonus', `Thưởng vĩnh viễn: +${cur.bonus.atk} Công · +${cur.bonus.hp} HP · +${cur.bonus.crit}% Chí mạng`)
		)

		const ladder = h('div', 'cult-ladder')
		CULTIVATION_REALMS.forEach((rm) => {
			const st = rm.idx < cur.idx ? 'done' : rm.idx === cur.idx ? 'cur' : 'lock'
			const pill = h('span', `cult-step ${st}`, `${rm.name} (${rm.cefr})`)
			if (st === 'cur') pill.style.borderColor = rm.color
			ladder.append(pill)
		})

		wrap.append(banner, ladder)

		if (status.isMax) {
			wrap.append(h('div', 'cult-max-box', '🏆 Bạn đã đạt cảnh giới tối cao Phi Thăng (C1)! Mọi cổ ngữ đều sáng rõ dưới chân.'))
			stage.replaceChildren(wrap)
			return
		}

		const reqBox = h('div', 'cult-req-box')
		reqBox.append(h('div', 'cult-sec-title', `🎯 Điều kiện đột phá lên ${next.name} (${next.cefr})`))
		const mkBar = (label, curV, reqV, ok) => {
			const pct = Math.min(100, Math.round((curV / Math.max(1, reqV)) * 100))
			const row = h('div', 'cult-req-row')
			row.append(
				h('div', 'cult-req-meta', `${ok ? '✓' : '○'} ${label}: ${curV} / ${reqV}`),
				(() => {
					const b = h('div', 'cult-bar')
					const f = h('div', `cult-bar-fill ${ok ? 'ok' : ''}`)
					f.style.width = `${pct}%`
					b.append(f)
					return b
				})()
			)
			return row
		}
		reqBox.append(
			mkBar('Cấp độ nhân vật', progress.level(), next.minLevel, status.levelOk),
			mkBar('Từ vựng đã gặp (Leitner)', dash.totalLearned, next.minWords, status.wordsOk)
		)
		const rewardHint = h('div', 'cult-reward-hint', `Phần thưởng Độ Kiếp: +${next.rewardCoins} 💎 · +${next.rewardSkillPts} Điểm Kỹ Năng · +${next.bonus.atk - cur.bonus.atk} Công · +${next.bonus.hp - cur.bonus.hp} HP`)
		reqBox.append(rewardHint)

		const actRow = h('div', 'cult-act-row')
		const breakBtn = h('button', `btn cult-break-btn ${status.ready ? '' : 'is-practice'}`, status.ready ? `⚡ Khai Mở Lôi Kiếp (${next.name})` : '⚡ Thử Luyện Lôi Kiếp (Luyện Tập)')
		breakBtn.addEventListener('click', () => startTribulation(next, status.ready))
		actRow.append(breakBtn)
		reqBox.append(actRow)
		wrap.append(reqBox)
		stage.replaceChildren(wrap)
	}

	const startTribulation = (nextRealm, isReal) => {
		const bolts = cultivation.buildTribulationExam(nextRealm.idx)
		let idx = 0
		let passed = 0

		const renderBolt = () => {
			if (idx >= bolts.length) {
				const wrap = h('div', 'cult-trib-result')
				if (isReal) {
					const res = cultivation.completeBreakthrough(passed, bolts.length, {
						onRewardCoins: (c) => progress.reward(0, c),
						onAddSkillPoints: (p) => skillTree.addPoints(p),
					})
					if (res.ok) {
						audio.loot?.()
						onRealmChanged?.(res.realm)
						wrap.append(
							h('div', 'cult-trib-big', `⚡ ĐỘ KIẾP THÀNH CÔNG!`),
							h('div', 'cult-trib-sub', `Chúc mừng phi thăng ${res.realm.name} (${res.realm.cefr})!`),
							h('div', 'cult-reward-hint', `Vượt ${passed}/${bolts.length} đạo lôi · Nhận +${res.rewardCoins} 💎 & +${res.rewardSkillPts} Điểm Kỹ Năng!`)
						)
					} else {
						audio.wrong?.()
						wrap.append(
							h('div', 'cult-trib-big bad', `⛈ Độ kiếp chưa thành (${passed}/${bolts.length})`),
							h('div', 'cult-trib-sub', 'Cần vượt ít nhất 3/4 đạo lôi để đột phá. Hãy ôn luyện rồi thử lại!')
						)
					}
				} else {
					wrap.append(
						h('div', 'cult-trib-big', `📝 Kết quả Luyện Lôi Kiếp: ${passed}/${bolts.length}`),
						h('div', 'cult-trib-sub', passed >= 3 ? 'Bạn đã đủ sức! Hoàn thành điều kiện cấp & từ vựng để đột phá thật.' : 'Cần tối thiểu 3/4 câu đúng để đột phá.')
					)
				}
				const backBtn = h('button', 'btn alt cult-close-btn', '← Quay lại Cảnh Giới')
				backBtn.addEventListener('click', renderRealmTab)
				wrap.append(backBtn)
				stage.replaceChildren(wrap)
				return
			}

			const b = bolts[idx]
			const wrap = h('div', 'cult-trib-box')
			const prog = h('div', 'cult-trib-pills')
			bolts.forEach((_, bi) => {
				prog.append(h('span', `cult-bolt-pill ${bi < idx ? 'done' : bi === idx ? 'cur' : ''}`, `⚡ ${bi + 1}`))
			})
			wrap.append(
				prog,
				h('div', 'cult-sec-title', `${b.icon} ${b.title}`),
				h('div', 'cult-trib-prompt', b.prompt)
			)
			if (b.audioText) {
				const spBtn = h('button', 'quiz-spk-btn', '🔊 Nghe phát âm')
				spBtn.addEventListener('click', () => speak(b.audioText))
				wrap.append(spBtn)
			}
			const opts = h('div', 'cult-trib-opts')
			let answered = false
			b.options.forEach((opt, oi) => {
				const ob = h('button', 'cult-opt-btn', opt)
				ob.addEventListener('click', () => {
					if (answered) return
					answered = true
					const ok = oi === b.correct
					if (ok) { passed++; ob.classList.add('ok'); audio.correct?.(2) }
					else { ob.classList.add('bad'); audio.wrong?.() }
					const ex = h('div', 'cult-trib-explain', `${ok ? '✓ Chính xác!' : '✗ Chưa đúng.'} ${b.explain}`)
					const nxt = h('button', 'btn cult-next-btn', idx + 1 >= bolts.length ? 'Xem kết quả' : 'Đạo lôi tiếp theo ⚡')
					nxt.addEventListener('click', () => { idx++; renderBolt() })
					wrap.append(ex, nxt)
				})
				opts.append(ob)
			})
			wrap.append(opts)
			stage.replaceChildren(wrap)
			if (b.skill === 'listen' && b.audioText) setTimeout(() => speak(b.audioText), 150)
		}

		renderBolt()
	}

	const renderProfileTab = () => {
		const aStats = academy.getStats()
		const dash = computeCefrDashboard({
			zoneVocab: ZONE_VOCAB,
			leitnerAll: leitner.getAll(),
			wrongWords: storage.getWrongList(),
			academyStats: aStats,
		})
		const radar = cultivation.computeSkillRadar(aStats)
		const heatmap = cultivation.getStudyHeatmap30Days()
		const fishCol = getFishingCollection()
		const puzzlesDone = Object.keys(ZONE_PUZZLES).filter((z) => isPuzzleSolved(z)).length
		const cur = cultivation.getCurrentRealm()

		const wrap = h('div', 'cult-prof-grid')
		const left = h('div', 'cult-panel')
		left.append(h('div', 'cult-sec-title', '🧭 Radar 4 Kỹ Năng'), buildRadarSvg(radar))

		const right = h('div', 'cult-panel')
		right.append(h('div', 'cult-sec-title', '📅 Lịch nhiệt tu luyện 30 ngày'))
		const hm = h('div', 'cult-heatmap')
		heatmap.forEach((cell) => {
			const sq = h('span', `cult-hm-cell lv${cell.level}`)
			sq.title = `${cell.date}: ${cell.count} hoạt động học`
			hm.append(sq)
		})
		const statsBox = h('div', 'cult-stat-pills')
		;[
			[`✨ ${cur.name}`, `CEFR ${cur.cefr}`],
			[`🔥 ${aStats.streak} ngày`, 'Chuỗi học'],
			[`${dash.totalLearned}`, `Đã học (Thành thạo ${dash.totalMastered})`],
			[`🎣 ${fishCol.caughtCount}/${fishCol.totalSpecies}`, 'Cá Cổ Ngữ'],
			[`🪨 ${puzzlesDone}/${Object.keys(ZONE_PUZZLES).length}`, 'Giải đố vùng'],
			[`⚡ ${cultivation.getTribulationsPassed()}`, 'Lần độ kiếp'],
		].forEach(([v, k]) => {
			const p = h('div', 'cult-stat-pill')
			p.append(h('b', null, v), h('span', null, k))
			statsBox.append(p)
		})
		right.append(hm, statsBox)
		wrap.append(left, right)
		stage.replaceChildren(wrap)
	}

	const renderSlotsTab = () => {
		const slots = listSaveSlots()
		const cur = cultivation.getCurrentRealm()
		const wrap = h('div', 'cult-slots-wrap')
		wrap.append(h('div', 'cult-reward-hint', 'Lưu tối đa 3 hành trình độc lập trên trình duyệt. Khôi phục sẽ nạp lại tiến độ khi tải lại trang.'))
		const msg = h('div', 'cult-slot-msg')
		slots.forEach((sl) => {
			const card = h('div', `cult-slot-card ${sl.empty ? 'empty' : ''}`)
			const info = h('div', 'cult-slot-info')
			if (sl.empty) {
				info.append(h('b', null, `Ô lưu #${sl.slot} — Trống`), h('span', null, 'Chưa có dữ liệu lưu.'))
			} else {
				const dt = sl.savedAt ? sl.savedAt.slice(0, 16).replace('T', ' ') : ''
				info.append(
					h('b', null, `Ô lưu #${sl.slot} · ${sl.meta.realm || 'Luyện Khí'} (${sl.meta.cefr || 'A1'})`),
					h('span', null, `Cấp ${sl.meta.level || 1} · 💎 ${sl.meta.coins || 0} · ${dt}`)
				)
			}
			const btns = h('div', 'cult-slot-btns')
			const bSave = h('button', 'btn cult-s-btn', '💾 Lưu')
			bSave.addEventListener('click', () => {
				const r = saveToSlot(sl.slot, { realm: cur.name, cefr: cur.cefr, level: progress.level(), coins: progress.coins })
				msg.textContent = r.ok ? `✓ Đã lưu vào Ô #${sl.slot}!` : (r.msg || 'Lưu thất bại.')
				renderSlotsTab()
			})
			btns.append(bSave)
			if (!sl.empty) {
				const bLoad = h('button', 'btn alt cult-s-btn', '📂 Tải')
				bLoad.addEventListener('click', () => {
					const r = loadFromSlot(sl.slot)
					if (r.ok && typeof window !== 'undefined') {
						msg.textContent = `✓ Đã nạp Ô #${sl.slot}! Đang tải lại...`
						setTimeout(() => window.location.reload(), 650)
					} else {
						msg.textContent = r.msg || 'Không tải được.'
					}
				})
				const bDel = h('button', 'btn alt cult-s-btn', '🗑 Xóa')
				bDel.addEventListener('click', () => { deleteSaveSlot(sl.slot); renderSlotsTab() })
				btns.append(bLoad, bDel)
			}
			card.append(info, btns)
			wrap.append(card)
		})
		wrap.append(msg)
		stage.replaceChildren(wrap)
	}

	const renderTabs = () => {
		tabBar.replaceChildren()
		;[
			['realm', '⚡ Cảnh Giới & Độ Kiếp'],
			['profile', '📊 Hồ Sơ & Radar'],
			['slots', '💾 3 Ô Lưu'],
		].forEach(([id, lbl]) => {
			const b = h('button', `cult-tab ${activeTab === id ? 'sel' : ''}`, lbl)
			b.addEventListener('click', () => { activeTab = id; renderTabs(); renderActive() })
			tabBar.append(b)
		})
	}
	const renderActive = () => {
		if (activeTab === 'realm') renderRealmTab()
		else if (activeTab === 'profile') renderProfileTab()
		else renderSlotsTab()
	}

	renderTabs()
	renderActive()
	shell.append(head, tabBar, stage)
	overlay.append(shell)
	overlay.addEventListener('click', (ev) => { if (ev.target === overlay) close() })
	document.body.appendChild(overlay)
	pushModal('cult_profile', close, () => overlay.isConnected)
}
