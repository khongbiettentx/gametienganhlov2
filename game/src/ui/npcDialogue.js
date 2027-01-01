// Hộp thoại NPC phong cách Celeste (tông mực tối #1B1E2B, viền vàng đồng #C9A24B, chữ kem #F6EFD9)
// Hỗ trợ chân dung sprite thật bên trái, tự động tô màu từ khóa (địa danh / vật phẩm / từ vựng tiếng Anh)
// và mũi tên nhỏ báo bấm tiếp. Phím Esc luôn đóng qua modalManager.
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { HEROES } from '../characters.js'
import { pushModal, popModal } from './modalManager.js'
import { loadGameSettings } from './settingsAndQuests.js'

const PLACE_WORDS = [
	'Sơn Môn', 'Trúc Lâm', 'Làng Trúc', 'Rừng Trúc Sâu', 'Suối Ngọc', 'Đầm Sương Độc',
	'Miếu Cổ', 'Tàng Kinh Các', 'Gian Đông', 'Gian Tây', 'Tầng Mật', 'Tuyết Sơn',
	'Sườn Thông Tuyết', 'Đỉnh Long', 'Ma Vực', 'Lò Đảo Nghĩa', 'Điện Ma Long',
	'Thiên Giới', 'Vườn Đào Tiên', 'Hồ Linh Khí', 'Học Viện Cổ Ngữ', 'Võ Đường',
	'Rèn Phường', 'Diễn Võ Trường', 'Chính Điện', 'Đường rừng',
	'Tháp & Thác 3 Tầng', 'Tháp Thử Thách', 'Chợ Sơn Môn', 'Sân Hồ Sen',
	'Hang Băng', 'Cầu Treo', 'Đồng Dung Nham', 'Làng Cháy', 'Bậc Mây Đăng Tiên',
	'Thác Ngân Hà', 'Thư Đài', 'Đỉnh Trang Cuối', 'Bệ Truyền Tống',
]

const ITEM_WORDS = [
	'Cổ Ngữ', 'Linh Thảo', 'Linh Khí', 'Linh thạch', 'Con diều', 'thành giếng',
	'nghiên mực', 'Sổ Trời', 'Ấn Ký', 'Trúc Linh', 'Tinh Thể Băng', 'Trang rơi',
	'Đan Hồi Xuân', 'Ngự Kiếm', 'Vô Tự', 'Trúc Yêu Vương', 'Tàng Kinh Hộ Pháp',
	'Băng Long', 'Ma Long', 'Cổ Ngữ Thần Long', 'Huyết Ma Hộ Pháp', 'Huyền Chân',
	'Sơn Tặc', 'Túi đồ', 'Linh Thú', 'mực cổ', 'kệ thứ ba',
]

const NAME_PORTRAIT_MAP = [
	['huyền chân', { src: SAMPLE_ASSETS.spritesheets.su_phu.path, isSheet: true, cols: 4, rows: 1, fx: 0, fy: 0 }],
	['sư phụ', { src: SAMPLE_ASSETS.spritesheets.su_phu.path, isSheet: true, cols: 4, rows: 1, fx: 0, fy: 0 }],
	['trưởng làng', { src: SAMPLE_ASSETS.spritesheets.thon_truong.path, isSheet: true, cols: 8, rows: 4, fx: 2, fy: 0 }],
	['tiểu thương', { src: SAMPLE_ASSETS.spritesheets.tieu_thuong.path, isSheet: true, cols: 8, rows: 4, fx: 2, fy: 0 }],
	['thợ rèn sơn môn', { src: SAMPLE_ASSETS.npcStand.sm_npc_thoren_s }],
	['thợ rèn', { src: SAMPLE_ASSETS.npcStand.mv_npc_thoren_s }],
	['minh tâm', { src: SAMPLE_ASSETS.npcStand.sm_disc_meditate1 }],
	['thanh liên', { src: SAMPLE_ASSETS.npcStand.sm_disc_meditate2 }],
	['tịnh trần', { src: SAMPLE_ASSETS.npcStand.sm_disc_sweep }],
	['nhã khanh', { src: SAMPLE_ASSETS.npcStand.sm_disc_read }],
	['thiết hầu', { src: SAMPLE_ASSETS.npcStand.sm_disc_forge1 }],
	['lục phong', { src: SAMPLE_ASSETS.npcStand.sm_disc_forge2 }],
	['kiếm nam', { src: SAMPLE_ASSETS.npcStand.sm_disc_sword1 }],
	['băng nhi', { src: SAMPLE_ASSETS.npcStand.sm_disc_sword2 }],
	['thợ giấy', { src: SAMPLE_ASSETS.npcStand.tl_npc_thogiay_s }],
	['ông câu cá', { src: SAMPLE_ASSETS.npcStand.tl_npc_ongcauca_s }],
	['bé na', { src: SAMPLE_ASSETS.npcStand.tl_npc_bena_s }],
	['bé tí', { src: SAMPLE_ASSETS.npcStand.tl_npc_beti_s }],
	['lính gác', { src: SAMPLE_ASSETS.npcStand.tl_npc_linhgac_s }],
	['lữ khách', { src: SAMPLE_ASSETS.npcStand.tl_npc_lukhach_s }],
	['thủ thư', { src: SAMPLE_ASSETS.npcStand.tk_npc_thuthu_s }],
	['tiểu đồng', { src: SAMPLE_ASSETS.npcStand.tk_npc_tieudong_s }],
	['chép kinh', { src: SAMPLE_ASSETS.npcStand.tk_npc_laochep_s }],
	['học giả', { src: SAMPLE_ASSETS.npcStand.tk_npc_hocgia_s }],
	['bà quét', { src: SAMPLE_ASSETS.npcStand.tk_npc_baquet_s }],
	['đội trưởng sơn', { src: SAMPLE_ASSETS.npcStand.ts_npc_doitruong_s }],
	['y sĩ', { src: SAMPLE_ASSETS.npcStand.ts_npc_ysi_s }],
	['thợ săn', { src: SAMPLE_ASSETS.npcStand.ts_npc_thosan_s }],
	['tiều phu', { src: SAMPLE_ASSETS.npcStand.ts_npc_tieuphu_s }],
	['cô bé', { src: SAMPLE_ASSETS.npcStand.ts_npc_cobeyak_s }],
	['khải', { src: SAMPLE_ASSETS.npcStand.mv_npc_khai_s }],
	['thầy đồng', { src: SAMPLE_ASSETS.npcStand.mv_npc_thaydong_s }],
	['lái buôn', { src: SAMPLE_ASSETS.npcStand.mv_npc_laibuon_s }],
	['hồn đứa trẻ', { src: SAMPLE_ASSETS.npcStand.mv_npc_hontre_s }],
	['tiên lại vân', { src: SAMPLE_ASSETS.npcStand.tg_npc_van_s }],
	['hạc đồng', { src: SAMPLE_ASSETS.npcStand.tg_npc_hacdong_s }],
	['giữ vườn', { src: SAMPLE_ASSETS.npcStand.tg_npc_giuvuon_s }],
	['sử quan', { src: SAMPLE_ASSETS.npcStand.tg_npc_suquan_s }],
	['trúc yêu vương', { src: SAMPLE_ASSETS.monsters.boss_truc_yeu_vuong, hd: true }],
	['tàng kinh hộ pháp', { src: SAMPLE_ASSETS.monsters.boss_tang_kinh_ho_phap, hd: true }],
	['băng long', { src: SAMPLE_ASSETS.monsters.boss_bang_long, hd: true }],
	['ma long', { src: SAMPLE_ASSETS.monsters.boss_ma_long, hd: true }],
	['cổ ngữ thần long', { src: SAMPLE_ASSETS.monsters.boss_co_ngu_than_long, hd: true }],
	['huyết ma hộ pháp', { src: SAMPLE_ASSETS.monsters.boss_ma_long, hd: true }],
]

function escapeHtml(s) {
	return String(s || '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
}

function escapeRegExp(s) {
	return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const EN_LEXICON = [
	'Reading', 'Listening', 'Speaking', 'Writing', 'Black', 'White', 'Rise', 'Fall',
	'Word', 'Sword', 'Well', 'Fish', 'Book', 'Fire', 'Ice', 'Sky', 'Soul', 'Truth',
	'Light', 'Wind', 'Hope', 'Path', 'Mountain', 'Boss', 'NPC', 'HP', 'ATK', 'DEF', 'TU',
]
const PLACE_RE = new RegExp(`(${[...PLACE_WORDS].sort((a, b) => b.length - a.length).map(escapeRegExp).join('|')})`, 'g')
const ITEM_RE = new RegExp(`(${[...ITEM_WORDS].sort((a, b) => b.length - a.length).map(escapeRegExp).join('|')})`, 'g')
const EN_LEX_RE = new RegExp(`(?<![A-Za-zÀ-ỹ\\[])(?:${EN_LEXICON.map(escapeRegExp).join('|')})(?![A-Za-zÀ-ỹ\\]])`, 'gi')
// Từ tiếng Anh viết IN HOA >= 2 chữ cái (VD: WELL, FISH, SWORD) hoặc trong ngoặc kép ASCII
const EN_UPPER_RE = /(?<![A-Za-zÀ-ỹ\[])([A-Z]{2,}(?:[ -][A-Z]{2,})*)(?![A-Za-zÀ-ỹ\]])/g

export function formatDialogueHtml(rawText) {
	// Tokenize để tránh lồng thẻ span hoặc tô nhầm bên trong HTML attribute
	const placeholders = []
	const stash = (html) => {
		const idx = placeholders.push(html) - 1
		return `\u0000${idx}\u0000`
	}

	let s = escapeHtml(rawText).replace(/\n/g, '<br/>')

	// Giữ nguyên phím tắt [E], [F], [I], [K], [M], [Esc] thành pill gọn đẹp
	s = s.replace(/\[(E|F|I|K|M|L|Esc|Shift|Space)\]/g, (m) =>
		stash(`<span class="dlg-kw-key">${m}</span>`)
	)
	// Giữ nguyên tag vai trò [Chính] / [Phụ] nếu có
	s = s.replace(/\[(Chính|Phụ)\]/g, (m) =>
		stash(`<span class="dlg-kw-item">${m}</span>`)
	)
	// 1. Từ vựng tiếng Anh (chữ IN HOA như WELL, FISH, SWORD hoặc nằm trong từ điển từ vựng game)
	s = s.replace(EN_UPPER_RE, (m) => stash(`<span class="dlg-kw-en">${m}</span>`))
	s = s.replace(EN_LEX_RE, (m) => stash(`<span class="dlg-kw-en">${m}</span>`))
	// 2. Tên địa danh (xanh da trời #7dd3fc giống "Mountain" trong mẫu Celeste)
	s = s.replace(PLACE_RE, (m) => stash(`<span class="dlg-kw-place">${m}</span>`))
	// 3. Vật phẩm nhiệm vụ / danh từ trọng tâm / Boss (vàng kim #fde047)
	s = s.replace(ITEM_RE, (m) => stash(`<span class="dlg-kw-item">${m}</span>`))

	return s.replace(/\u0000(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] || '')
}

export function resolvePortraitForSpeaker(speaker = '', explicit = null) {
	if (explicit && explicit.src) {
		if (explicit.mode === 'strip4') return { src: explicit.src, isSheet: true, cols: 4, rows: 1, fx: explicit.fx ?? 0, fy: 0 }
		if (explicit.mode === 'walk4') return { src: explicit.src, isSheet: true, cols: 4, rows: 4, fx: explicit.fx ?? 0, fy: 0 }
		return explicit
	}
	const lower = String(speaker || '').toLowerCase()
	for (const hero of HEROES) {
		if (lower.includes(hero.name.toLowerCase())) {
			return { src: hero.image, hd: true }
		}
	}
	for (const [kw, spec] of NAME_PORTRAIT_MAP) {
		if (lower.includes(kw)) return spec
	}
	return { src: SAMPLE_ASSETS.spritesheets.su_phu.path, isSheet: true, cols: 4, rows: 1, fx: 0, fy: 0 }
}

function buildPortraitEl(spec, speaker) {
	const frame = document.createElement('div')
	frame.className = 'celeste-portrait'
	if (!spec || !spec.src) {
		frame.textContent = (speaker || '?').slice(0, 1).toUpperCase()
		return frame
	}
	if (spec.isSheet) {
		const cols = spec.cols || 1
		const rows = spec.rows || 1
		const fx = spec.fx || 0
		const fy = spec.fy || 0
		const inner = document.createElement('div')
		inner.className = 'celeste-portrait-sheet'
		inner.style.backgroundImage = `url("${spec.src}")`
		inner.style.backgroundSize = `${cols * 100}% ${rows * 100}%`
		const posX = cols > 1 ? (fx / (cols - 1)) * 100 : 0
		const posY = rows > 1 ? (fy / (rows - 1)) * 100 : 0
		inner.style.backgroundPosition = `${posX}% ${posY}%`
		frame.appendChild(inner)
	} else {
		const img = document.createElement('img')
		img.src = spec.src
		img.alt = speaker || 'NPC'
		img.className = spec.hd ? 'hd' : 'pixel'
		frame.appendChild(img)
	}
	return frame
}

let activeClose = null

export function closeNpcDialogue() {
	if (activeClose) activeClose()
	else document.getElementById('npc-dialogue-modal')?.remove()
}

export function openNpcDialogue({ lines = [], skippable = false, onDone = null } = {}) {
	if (!Array.isArray(lines) || !lines.length) {
		onDone?.()
		return
	}
	if (activeClose) activeClose(true)

	const ov = document.createElement('div')
	ov.id = 'npc-dialogue-modal'
	ov.className = 'celeste-overlay'

	const box = document.createElement('div')
	box.className = 'celeste-box'
	box.innerHTML = `
		<div class="celeste-orn-top" aria-hidden="true"></div>
		<span class="celeste-corner tl" aria-hidden="true"></span>
		<span class="celeste-corner tr" aria-hidden="true"></span>
		<span class="celeste-corner bl" aria-hidden="true"></span>
		<span class="celeste-corner br" aria-hidden="true"></span>
	`

	const inner = document.createElement('div')
	inner.className = 'celeste-inner'
	const portraitHost = document.createElement('div')
	portraitHost.className = 'celeste-portrait-host'
	const content = document.createElement('div')
	content.className = 'celeste-content'

	const head = document.createElement('div')
	head.className = 'celeste-head'
	const speakerEl = document.createElement('div')
	speakerEl.className = 'celeste-speaker'
	const skipBtn = document.createElement('button')
	skipBtn.type = 'button'
	skipBtn.className = 'celeste-skip'
	skipBtn.textContent = 'Bỏ qua ⏭'
	skipBtn.style.display = skippable || lines.length > 1 ? 'inline-flex' : 'none'
	head.append(speakerEl, skipBtn)

	const textEl = document.createElement('div')
	textEl.className = 'celeste-text'

	const choicesEl = document.createElement('div')
	choicesEl.className = 'celeste-choices'

	const foot = document.createElement('div')
	foot.className = 'celeste-foot'
	const hintEl = document.createElement('span')
	hintEl.className = 'celeste-hint'
	const arrowEl = document.createElement('span')
	arrowEl.className = 'celeste-arrow'
	arrowEl.textContent = '▼'
	foot.append(hintEl, arrowEl)

	content.append(head, textEl, choicesEl, foot)
	inner.append(portraitHost, content)
	box.appendChild(inner)
	ov.appendChild(box)

	const queue = [...lines]
	let idx = 0
	let closed = false
	let isTyping = false
	let typeTimer = null
	let currentFullHtml = ''
	let activeChoices = null

	const stopTyping = () => {
		if (typeTimer) {
			clearInterval(typeTimer)
			typeTimer = null
		}
		if (isTyping) {
			isTyping = false
			textEl.innerHTML = currentFullHtml
		}
	}

	const finish = (silent = false) => {
		if (closed) return
		closed = true
		if (typeTimer) {
			clearInterval(typeTimer)
			typeTimer = null
		}
		isTyping = false
		window.removeEventListener('keydown', onKey)
		if (activeClose === finish) activeClose = null
		ov.remove()
		popModal('npc-dialogue')
		if (!silent) onDone?.()
	}
	activeClose = finish

	const renderLine = () => {
		if (typeTimer) {
			clearInterval(typeTimer)
			typeTimer = null
		}
		const ln = queue[idx] || {}
		const speaker = ln.speaker || 'Cổ Ngữ'
		const spec = resolvePortraitForSpeaker(speaker, ln.portrait)
		portraitHost.replaceChildren(buildPortraitEl(spec, speaker))
		speakerEl.textContent = speaker
		const plainText = String(ln.text || '')
		currentFullHtml = formatDialogueHtml(plainText)
		choicesEl.replaceChildren()
		activeChoices = Array.isArray(ln.choices) && ln.choices.length ? ln.choices : null
		const spd = loadGameSettings?.()?.textSpeed || 'normal'
		const msPerChar = spd === 'slow' ? 34 : spd === 'fast' ? 0 : 16
		if (msPerChar > 0 && plainText.length > 0 && !activeChoices) {
			isTyping = true
			let pos = 0
			textEl.textContent = ''
			typeTimer = setInterval(() => {
				pos += 2
				if (pos >= plainText.length) {
					stopTyping()
				} else {
					textEl.textContent = plainText.slice(0, pos)
				}
			}, msPerChar)
		} else {
			isTyping = false
			textEl.innerHTML = currentFullHtml
		}
		if (activeChoices) {
			activeChoices.forEach((ch, ci) => {
				const btn = document.createElement('button')
				btn.type = 'button'
				btn.className = 'celeste-choice-btn'
				btn.innerHTML = `<span class="celeste-ch-num">${ci + 1}</span><span><b>${escapeHtml(ch.label || '')}</b>${ch.sub ? `<br/><small>${escapeHtml(ch.sub)}</small>` : ''}</span>`
				btn.addEventListener('click', (ev) => {
					ev.stopPropagation()
					pickChoice(ci)
				})
				choicesEl.appendChild(btn)
			})
			hintEl.textContent = 'Chọn câu trả lời (Click hoặc phím 1–3) · [Esc] Đóng'
			arrowEl.style.visibility = 'hidden'
		} else {
			const isLast = idx >= queue.length - 1
			const countTxt = queue.length > 1 ? `(${idx + 1}/${queue.length}) · ` : ''
			hintEl.textContent = `${countTxt}${isLast ? '[E] / Click để đóng' : '[E] / Click để tiếp'} · [Esc] Đóng`
			arrowEl.style.visibility = 'visible'
		}
	}

	const pickChoice = (ci) => {
		if (!activeChoices || !activeChoices[ci]) return
		const ch = activeChoices[ci]
		activeChoices = null
		const insertLines = (newLines = []) => {
			if (Array.isArray(newLines) && newLines.length) {
				queue.splice(idx + 1, 0, ...newLines)
			}
		}
		ch.onSelect?.(insertLines)
		idx++
		if (idx >= queue.length) finish(false)
		else renderLine()
	}

	const advance = () => {
		if (activeChoices) return
		if (isTyping) {
			stopTyping()
			return
		}
		idx++
		if (idx >= queue.length) finish(false)
		else renderLine()
	}

	const onKey = (ev) => {
		if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey) return
		const k = ev.key
		if (activeChoices && (k === '1' || k === '2' || k === '3')) {
			ev.preventDefault()
			ev.stopPropagation()
			pickChoice(Number(k) - 1)
			return
		}
		if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter') {
			ev.preventDefault()
			ev.stopPropagation()
			advance()
		}
	}

	skipBtn.addEventListener('click', (ev) => {
		ev.stopPropagation()
		finish(false)
	})
	box.addEventListener('click', () => advance())
	ov.addEventListener('click', (ev) => {
		if (ev.target === ov) advance()
	})
	window.addEventListener('keydown', onKey)
	pushModal('npc-dialogue', () => finish(false), () => ov.isConnected)
	renderLine()
	document.body.appendChild(ov)
}
