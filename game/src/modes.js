// Chế độ Thủ Thành (gõ từ) và Ghép Cặp (lật thẻ)
import { allWords } from './library'
import storage from './storage'
import leitner from './leitner.js'
import progress from './progress'
import { speak } from './speech'
import { shuffleInPlace } from './utils/algo.js'

const mix = (a) => shuffleInPlace(a.slice())
const make = (tag, css, text, parent) => {
	const el = document.createElement(tag)
	el.style.cssText = css
	if (text) el.textContent = text
	if (parent) parent.append(el)
	return el
}
const BTN = 'pointer-events:auto;cursor:pointer;background:#1c2836;color:#ffe3a0;border:2px solid #cfa346;border-radius:8px;padding:8px 14px;font:700 18px "Noto Serif",serif;'
export const best = (key, value) => {
	const k = `kktv_best_${key}`
	let old = 0
	try {
		old = Number(localStorage.getItem(k)) || 0
		if (value > old) localStorage.setItem(k, value)
	} catch { /* ignore */ }
	return Math.max(old, value || 0)
}

export function createModes(parent, onEndless, onExit, barParent = parent) {
	const bar = make('div', 'position:absolute;left:14px;bottom:14px;display:flex;gap:8px;z-index:30', '', barParent)
	const box = make('div', 'pointer-events:auto;position:absolute;inset:0;background:#0d131b;color:#f3e6c4;z-index:70;display:none;font:700 20px "Noto Serif",serif', '', parent)
	let timer = null
	const close = () => {
		clearInterval(timer)
		box.style.display = 'none'
		box.replaceChildren()
	}
	const screen = (title, restart) => {
		close()
		box.style.display = 'block'
		box.style.background = '#0d131b'
		const head = make('div', 'display:flex;gap:20px;align-items:center;padding:14px 20px', '', box)
		make('span', 'flex:1', title, head)
		const info = make('span', '', '', head)
		make('button', BTN, 'Chơi lại', head).onclick = restart
		make('button', BTN, 'Thoát', head).onclick = () => { close(); onExit() }
		return info
	}
	const finish = (key, score) => {
		clearInterval(timer)
		make('div', 'position:absolute;left:340px;top:300px;width:600px;text-align:center;padding:24px;background:#1c2836;border:3px solid #cfa346;border-radius:12px', `Kết thúc! Điểm: ${score} · Kỷ lục: ${best(key, score)}`, box)
	}

	function defense() {
		const info = screen('🏯 Thủ Thành — gõ từ tiếng Anh rồi Enter (tắt Telex)', defense)
		box.style.background = 'linear-gradient(180deg,rgba(8,12,20,.55) 0 64px,rgba(8,12,20,0) 90px),url(images/bg_defense.webp) center/cover no-repeat'
		// Inject CSS keyframes cho hoạt ảnh bước đi 4 frame & hiệu ứng nổ tiêu diệt
		if (!document.getElementById('def-anim-css')) {
			const st = document.createElement('style')
			st.id = 'def-anim-css'
			st.textContent = `
				@keyframes defWalk4{0%{background-position:0% 0}25%{background-position:33.3333% 0}50%{background-position:66.6667% 0}75%{background-position:100% 0}}
				@keyframes defBoom{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(-50%,-50%) scale(2.1);opacity:0}}
				.def-foe{position:absolute;display:flex;flex-direction:column;align-items:center;pointer-events:none;transition:transform .24s ease-out,opacity .26s ease-out,filter .12s ease}
				.def-foe.dying{filter:brightness(3.2) contrast(1.2);transform:translateX(36px) scale(1.06);opacity:0}
				.def-label{white-space:nowrap;padding:3px 10px;background:rgba(28,16,24,.88);border:1.5px solid #ff8a66;border-radius:7px;font-size:15px;color:#fff2cc;box-shadow:0 3px 8px rgba(0,0,0,.6);margin-bottom:2px}
				.def-sprite-wrap{position:relative;width:118px;height:98px;display:flex;align-items:flex-end;justify-content:center}
				.def-shadow{position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:68px;height:14px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.62) 0%,rgba(0,0,0,0) 74%);pointer-events:none}
				.def-sprite{width:112px;height:94px;background-repeat:no-repeat;background-size:400% 100%;transform:scaleX(-1);animation:defWalk4 .56s steps(1) infinite;position:relative;z-index:2}
				.def-boom{position:absolute;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle,#fff9c4 0%,#ff9800 45%,rgba(255,61,0,0) 72%);pointer-events:none;z-index:25;animation:defBoom .3s ease-out forwards}
			`
			document.head.appendChild(st)
		}
		// 5 làn đường khớp với bg_defense.webp (cổng thành bên trái ở x ~ 190)
		const LANES = [132, 222, 312, 402, 492]
		const input = make('input', BTN + 'position:absolute;left:390px;bottom:24px;width:500px;text-align:center;z-index:30;background:rgba(16,24,34,.92)', '', box)
		input.placeholder = 'Gõ từ tiếng Anh rồi nhấn Enter...'
		input.autocomplete = 'off'
		let deck = [], foes = [], score = 0, lives = 3, wait = 0
		timer = setInterval(() => {
			if (--wait <= 0) {
				if (!deck.length) deck = mix(allWords())
				const word = deck.pop()
				const laneIdx = Math.floor(Math.random() * LANES.length)
				const kind = [1, 2, 3, 'wolf'][Math.floor(Math.random() * 4)]
				const el = make('div', '', '', box)
				el.className = 'def-foe'
				el.style.top = `${LANES[laneIdx]}px`
				el.style.zIndex = String(laneIdx + 4)
				make('div', '', `${word.vi} (${word.en[0]}… ${word.en.length})`, el).className = 'def-label'
				const wrap = make('div', '', '', el)
				wrap.className = 'def-sprite-wrap'
				make('div', '', '', wrap).className = 'def-shadow'
				const sp = make('div', '', '', wrap)
				sp.className = 'def-sprite'
				sp.style.backgroundImage = `url(images/enemy_${kind}_walk.webp)`
				sp.style.animationDelay = `${(-Math.random() * 0.5).toFixed(2)}s`
				foes.push({ word, el, x: 1080, y: LANES[laneIdx] })
				wait = Math.max(48, 96 - score * 2)
			}
			for (let i = foes.length - 1; i >= 0; i--) {
				const f = foes[i]
				f.x -= 1.2 + score * 0.045
				f.el.style.left = `${f.x}px`
				if (f.x > 190) continue
				lives--
				storage.recordAnswer(f.word, false)
				leitner.record(f.word, false)
				speak(f.word.en)
				f.el.remove()
				foes.splice(i, 1)
				// hiện đáp án của từ vừa để lọt
				info.dataset.miss = `Lọt: ${f.word.en} · `
			}
			info.textContent = `${info.dataset.miss || ''}Mạng ${'❤'.repeat(Math.max(0, lives))} · Điểm ${score}`
			if (lives <= 0) {
				input.disabled = true
				finish('defense', score)
			}
		}, 50)
		input.onkeydown = (e) => {
			if (e.key !== 'Enter') return
			const typed = input.value.trim().toLowerCase()
			const hitIdx = foes.findIndex((f) => f.word.en.toLowerCase() === typed)
			if (hitIdx < 0) return (input.style.borderColor = '#ff6666')
			const hit = foes[hitIdx]
			input.style.borderColor = '#cfa346'
			input.value = ''
			score++
			progress.reward(12, 6)
			storage.recordAnswer(hit.word, true)
			leitner.record(hit.word, true)
			speak(hit.word.en)
			foes.splice(hitIdx, 1)
			const boom = make('div', '', '', box)
			boom.className = 'def-boom'
			boom.style.left = `${hit.x + 58}px`
			boom.style.top = `${hit.y + 72}px`
			setTimeout(() => boom.remove(), 320)
			hit.el.classList.add('dying')
			setTimeout(() => hit.el.remove(), 270)
		}
		input.focus()
	}

	function pairs() {
		const info = screen('🀄 Ghép Cặp — 60 giây', pairs)
		const grid = make('div', 'display:grid;grid-template-columns:repeat(4,260px);gap:16px;justify-content:center;margin-top:30px', '', box)
		let time = 60, score = 0, open = [], left = 0, busy = false
		const show = () => (info.textContent = `⏳ ${time}s · Cặp đúng ${score}`)
		const deal = () => {
			const words = mix(allWords()).slice(0, 6)
			left = words.length
			grid.replaceChildren()
			for (const c of mix(words.flatMap((w) => [{ w, text: w.en }, { w, text: w.vi }]))) {
				const b = make('button', BTN + 'height:140px', '?', grid)
				b.onclick = () => {
					if (busy || time <= 0 || b.textContent !== '?') return
					b.textContent = c.text
					open.push({ b, w: c.w })
					if (c.text === c.w.en) speak(c.text)
					if (open.length < 2) return
					const [x, y] = open
					open = []
					if (x.w === y.w) {
						x.b.style.opacity = y.b.style.opacity = 0.35
						score++
						storage.recordAnswer(x.w, true)
						leitner.record(x.w, true)
						progress.reward(5, 3)
						show()
						if (--left === 0) deal()
					} else {
						storage.recordAnswer(x.w, false)
						leitner.record(x.w, false)
						busy = true
						setTimeout(() => {
							x.b.textContent = y.b.textContent = '?'
							busy = false
						}, 800)
					}
				}
			}
		}
		deal()
		show()
		timer = setInterval(() => {
			time--
			show()
			if (time <= 0) finish('pairs', score)
		}, 1000)
	}

	const add = (label, fn) => (make('button', BTN, label, bar).onclick = fn)
	add('🏯 Thủ Thành', defense)
	add('♾ Vô Tận', onEndless)
	add('🀄 Ghép Cặp', pairs)
	return { close, openDefense: defense, openPairs: pairs }
}
