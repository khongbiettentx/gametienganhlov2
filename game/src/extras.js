import { lobbySakura } from './sakura'
// Nút Trang bị ở sảnh, nút nghe lại và câu ví dụ cho bài nghe
import progress, { GEAR, ITEMS } from './progress'
import { speak } from './speech'
import storage from './storage'
import { createLibrary } from './library'
import { createModes } from './modes'

export const SENTENCES = {
	apple: 'I eat an apple every morning.', water: 'Can I have some water, please?',
	friend: 'She is my best friend.', happy: 'The children look very happy.',
	run: 'I run in the park after work.', house: 'They live in a small house.',
	book: 'He is reading an interesting book.', appointment: 'I have an appointment with the doctor.',
	borrow: 'Can I borrow your pen?', comfortable: 'This chair is very comfortable.',
	deadline: 'The deadline is next Friday.', recommend: 'Can you recommend a good restaurant?',
	invite: 'We will invite them to dinner.', reliable: 'He is a reliable worker.',
	ambiguous: 'His answer was ambiguous.', meticulous: 'She keeps meticulous records.',
	ephemeral: 'Fame can be ephemeral.', mitigate: 'Trees help mitigate the heat.',
	substantiate: 'You need evidence to substantiate that claim.', pragmatic: 'We need a pragmatic solution.',
	dog: 'The dog is sleeping by the door.', cat: 'A white cat sits on the wall.',
	milk: 'She drinks warm milk before bed.', rice: 'We eat rice with grilled fish.',
	school: 'The children walk to school together.', teacher: 'Our teacher explains the lesson clearly.',
	family: 'My family gathers every Sunday.', mother: 'My mother cooks delicious soup.',
	father: 'His father works at a hospital.', chair: 'Please sit on this wooden chair.',
	window: 'Open the window for fresh air.', eat: 'Let us eat lunch at noon.',
	drink: 'Remember to drink enough water.', sleep: 'You should sleep eight hours tonight.',
	read: 'I like to read before going to bed.', write: 'Please write your name here.',
	big: 'They stayed in a big hotel.', small: 'This small town is very peaceful.',
	hot: 'Be careful, the tea is very hot.', cold: 'It gets cold in the mountains.',
	airport: 'We arrived at the airport early.', luggage: 'Keep your luggage close to you.',
	ticket: 'I bought a train ticket online.', meeting: 'The morning meeting starts at nine.',
	salary: 'He received his monthly salary today.', colleague: 'My colleague helped me finish the report.',
	receipt: 'Please keep the receipt for your purchase.', schedule: 'Check the train schedule before leaving.',
	discount: 'Students get a ten percent discount.', neighbor: 'Our neighbor is very friendly.',
	cancel: 'They had to cancel the flight.', improve: 'Practice daily to improve your English.',
	decide: 'We need to decide before tomorrow.', explain: 'Could you explain that rule again?',
	prepare: 'She needs time to prepare her speech.', arrive: 'What time will the guests arrive?',
	available: 'Is this room available tonight?', expensive: 'That restaurant is too expensive.',
	polite: 'He is always polite to customers.', crowded: 'The market is crowded on weekends.',
	hypothesis: 'They tested the new hypothesis in the lab.', phenomenon: 'Gravity is a natural phenomenon.',
	consensus: 'The team reached a clear consensus.', criterion: 'Accuracy is the main criterion.',
	discrepancy: 'We found a discrepancy in the data.', paradigm: 'This discovery created a new paradigm.',
	implication: 'Consider every implication of this plan.', analyze: 'Scientists analyze samples carefully.',
	allocate: 'We must allocate resources wisely.', advocate: 'Many doctors advocate regular exercise.',
	deteriorate: 'Without care, the road will deteriorate.', facilitate: 'Good tools facilitate teamwork.',
	undermine: 'False rumors can undermine trust.', coherent: 'She gave a coherent argument.',
	empirical: 'The theory lacks empirical proof.', inevitable: 'Change is an inevitable part of life.',
	arbitrary: 'The rule seemed completely arbitrary.', comprehensive: 'This is a comprehensive study guide.',
	plausible: 'That sounds like a plausible excuse.', resilient: 'Bamboo is flexible and resilient.',
}

const make = (tag, css, text, parent) => {
	const el = document.createElement(tag)
	el.style.cssText = css
	if (text) el.textContent = text
	if (parent) parent.append(el)
	return el
}
const BTN = 'pointer-events:auto;cursor:pointer;white-space:nowrap;flex-shrink:0;background:#1c2836;color:#ffe3a0;border:2px solid #cfa346;border-radius:8px;padding:8px 16px;font:700 18px "Noto Serif",serif;'

export function setupExtras(game, ui) {
	const root = ui.root || ui.lobby
	const open = make('button', BTN + 'position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:30', '', ui.lobby)
	const panel = make('div', 'pointer-events:auto;position:absolute;left:340px;top:110px;width:600px;padding:20px;background:#101721;color:#f3e6c4;border:3px solid #cfa346;border-radius:12px;z-index:65;display:none;font:600 18px "Noto Serif",serif;box-shadow:0 18px 54px rgba(0,0,0,.85)', '', root)
	let shopOnClose = null

	const render = () => {
		open.textContent = `⚒ Trang bị & Cửa hàng · Cấp ${progress.level()} · 💎 ${progress.coins}`
		panel.replaceChildren()
		make('div', 'margin-bottom:10px;color:#ffe694', `Cấp ${progress.level()} · KN ${progress.xp}/${progress.nextXp()} · Linh thạch 💎${progress.coins}`, panel)
		make('div', 'font-size:14px;color:#d8b24a;margin:6px 0 4px', 'TRANG BỊ', panel)
		for (const [id, g] of Object.entries(GEAR)) {
			const row = make('div', 'display:flex;justify-content:space-between;align-items:center;margin:6px 0', '', panel)
			make('span', '', `${g.name} ${progress.lv(id)}/${g.max} (${g.effect})`, row)
			const full = progress.lv(id) >= g.max
			const b = make('button', BTN, full ? 'Tối đa' : `Nâng 💎${progress.cost(id)}`, row)
			b.disabled = full || progress.coins < progress.cost(id)
			if (b.disabled) b.style.opacity = 0.45
			b.onclick = () => { progress.upgrade(id); render() }
		}
		make('div', 'font-size:14px;color:#d8b24a;margin:12px 0 4px;border-top:1px solid #334;padding-top:8px', 'CỬA HÀNG LINH THẠCH', panel)
		for (const [id, it] of Object.entries(ITEMS)) {
			const row = make('div', 'display:flex;justify-content:space-between;align-items:center;gap:12px;margin:6px 0', '', panel)
			make('span', '', `${it.name} (có ${progress.itemCount(id)}) · ${it.desc}`, row)
			const b = make('button', BTN, `Mua 💎${it.cost}`, row)
			b.disabled = progress.coins < it.cost
			if (b.disabled) b.style.opacity = 0.45
			b.onclick = () => { progress.buyItem(id); render(); ui.refreshBattleItems() }
		}
		make('button', BTN + 'margin-top:8px', 'Đóng', panel).onclick = () => {
			panel.style.display = 'none'
			const cb = shopOnClose
			shopOnClose = null
			cb?.()
		}
	}
	open.onclick = () => { shopOnClose = null; render(); panel.style.display = 'block' }

	const replay = make('button', BTN + 'position:absolute;right:12px;top:-52px;display:none', '🔊 Nghe lại (R)', ui.quiz)
	replay.onclick = () => speak(game.q?.audioText)
	window.addEventListener('keydown', (e) => {
		const tag = (e.target?.tagName || '').toUpperCase()
		if (e.key.toLowerCase() === 'r' && game.state === 'question' && tag !== 'TEXTAREA' && tag !== 'INPUT' && tag !== 'SELECT' && game.q?.audioText) speak(game.q.audioText)
	})

	let libOnClose = null
	const library = createLibrary(root, (words) => {
		game.custom = words
		ui.setCustomCount(words.length)
		ui.refreshLobby()
	}, () => {
		const cb = libOnClose
		libOnClose = null
		cb?.()
	})
	ui.h.onLibrary = () => library.open()
	ui.h.onRevenge = () => {
		if (!storage.getWrongList().length) return ui.showLobbyNotice('Chưa có từ nào cần phục thù!')
		game.start('revenge')
	}

	lobbySakura(ui.lobby)
	let modeOnClose = null
	const modes = createModes(root, () => game.start('endless'), () => {
		ui.refreshLobby()
		render()
		const cb = modeOnClose
		modeOnClose = null
		cb?.()
	}, ui.lobby)
	const previewBtn = make('button', BTN + 'position:absolute;right:14px;bottom:14px;z-index:30', '⛩ Khám Phá Sơn Môn', ui.lobby)
	previewBtn.onclick = () => {
		game.scene.scene.sleep('BattleScene')
		game.scene.scene.launch('SonMonPreviewScene')
	}

	const showLobby = ui.showLobby.bind(ui)
	ui.showLobby = () => { showLobby(); panel.style.display = 'none'; library.close(); modes.close(); render() }
	render()
	return {
		showReplay: (on) => (replay.style.display = on ? 'block' : 'none'),
		openShop: (onClose = null) => {
			shopOnClose = onClose
			render()
			panel.style.display = 'block'
		},
		openLibrary: (onClose = null) => {
			libOnClose = onClose
			library.open()
		},
		openDefense: (onClose = null) => {
			modeOnClose = onClose
			modes.openDefense()
		},
		openPairs: (onClose = null) => {
			modeOnClose = onClose
			modes.openPairs()
		},
		closeAll: () => {
			panel.style.display = 'none'
			library.close()
			modes.close()
		},
	}
}
