// Tàng Kinh Các: tra cứu, nghe, thêm, sửa, xoá từ vựng
import { VOCAB, LEVELS, loadCustom, saveCustom, parseCustom } from './vocab'
import storage from './storage'
import { speak } from './speech'

const norm = (s) => s.trim().toLowerCase()

export function allWords() {
	const map = new Map()
	for (const L of LEVELS) for (const w of VOCAB[L.id]) map.set(norm(w.en), { ...w, group: L.id })
	for (const w of loadCustom()) map.set(norm(w.en), { ...w, group: 'custom' })
	return [...map.values()]
}

const make = (tag, css, text, parent) => {
	const el = document.createElement(tag)
	el.style.cssText = css
	if (text) el.textContent = text
	if (parent) parent.append(el)
	return el
}
const FIELD = 'pointer-events:auto;background:#1c2836;color:#ffe3a0;border:2px solid #cfa346;border-radius:8px;padding:6px 12px;margin:0 6px 8px 0;font:600 17px "Noto Serif",serif;'
const button = (text, parent, onclick) => {
	const b = make('button', FIELD + 'cursor:pointer', text, parent)
	b.onclick = onclick
	return b
}

export function createLibrary(parent, onChange, onClose = null) {
	const box = make('div', 'pointer-events:auto;position:absolute;left:140px;top:40px;width:960px;height:600px;padding:18px;background:#101721;color:#f3e6c4;border:3px solid #cfa346;border-radius:12px;z-index:65;display:none;flex-direction:column;font:600 17px "Noto Serif",serif', '', parent)
	const bar = make('div', '', '', box)
	const search = make('input', FIELD + 'width:300px', '', bar)
	search.placeholder = 'Tìm tiếng Anh / tiếng Việt'
	const filter = make('select', FIELD, '', bar)
	for (const [value, label] of [['', 'Tất cả'], ...LEVELS.map((l) => [l.id, l.label]), ['custom', 'Từ của bạn'], ['wrong', 'Hay sai']]) {
		make('option', '', label, filter).value = value
	}
	button('Đóng', bar, () => {
		box.style.display = 'none'
		onClose?.()
	})
	const form = make('div', '', '', box)
	const input = make('input', FIELD + 'width:520px', '', form)
	input.placeholder = 'Thêm hoặc sửa: English - Tiếng Việt'
	const list = make('div', 'overflow-y:auto;flex:1;min-height:0', '', box)

	const commit = (words) => {
		saveCustom(words)
		onChange(words)
		render()
	}
	button('Lưu từ', form, () => {
		const [w] = parseCustom(input.value).words
		if (!w) return (input.style.borderColor = '#ff6666')
		input.style.borderColor = '#cfa346'
		input.value = ''
		commit([...loadCustom().filter((c) => norm(c.en) !== norm(w.en)), w])
	})

	function render() {
		const q = norm(search.value)
		const wrong = new Set(storage.getWrongList().map((w) => norm(w.en)))
		const rows = allWords().filter(
			(w) =>
				(!q || norm(w.en).includes(q) || norm(w.vi).includes(q)) &&
				(!filter.value || (filter.value === 'wrong' ? wrong.has(norm(w.en)) : w.group === filter.value))
		)
		list.replaceChildren()
		make('div', 'opacity:.7;margin-bottom:6px', `${rows.length} từ`, list)
		for (const w of rows) {
			const row = make('div', 'display:flex;align-items:center;gap:10px;border-bottom:1px solid #33404f;padding:4px 0', '', list)
			const st = storage.getWordStats(w.en)
			make('span', 'flex:1', `${w.en} ${w.ipa || ''} — ${w.vi}${storage.isMastered(w.en) ? ' ✅' : ''}`, row)
			make('span', 'opacity:.7', `đúng ${st.right} · sai ${st.wrong}`, row)
			button('🔊', row, () => speak(w.en))
			if (w.group === 'custom') {
				button('Sửa', row, () => (input.value = `${w.en} - ${w.vi}`))
				button('Xoá', row, () => commit(loadCustom().filter((c) => norm(c.en) !== norm(w.en))))
			}
		}
	}
	search.oninput = render
	filter.onchange = render

	return {
		open() {
			box.style.display = 'flex'
			render()
		},
		close: () => (box.style.display = 'none'),
	}
}
