// Tiện ích thuật toán dùng chung (thuần JS, 0 phụ thuộc DOM/Phaser)

export const normEn = (s) => String(s || '').trim().toLowerCase()

export const escapeRegExp = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Thay thế an toàn từ/cụm từ tiếng Anh trong câu theo biên từ (tránh regex injection và tránh đục giữa từ dài hơn như "art" trong "start")
export function maskWordInSentence(sentence, wordEn, placeholder = '_____') {
	const text = String(sentence || '')
	const target = String(wordEn || '').trim()
	if (!text || !target) return text
	const escaped = escapeRegExp(target)
	const startsWord = /[A-Za-z0-9]/.test(target[0])
	const endsWord = /[A-Za-z0-9]/.test(target[target.length - 1])
	const pattern = `${startsWord ? '\\b' : ''}${escaped}${endsWord ? '\\b' : ''}`
	return text.replace(new RegExp(pattern, 'i'), placeholder)
}

// Fisher-Yates shuffle chuẩn xác O(N), không thiên lệch như .sort(() => Math.random() - 0.5)
export function shuffleInPlace(arr, rng = Math.random) {
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1)) % (i + 1)
		const tmp = arr[i]
		arr[i] = arr[j]
		arr[j] = tmp
	}
	return arr
}

// Partial Fisher-Yates O(k) lấy k phần tử không lặp trên bản sao nông (không đột biến mảng gốc)
export function sampleWithoutReplacement(arr, k, rng = Math.random) {
	const n = arr.length
	const take = Math.max(0, Math.min(n, Math.floor(Number(k) || 0)))
	if (take === 0) return []
	const copy = arr.slice()
	for (let i = 0; i < take; i++) {
		const j = i + (Math.floor(rng() * (n - i)) % (n - i))
		const tmp = copy[i]
		copy[i] = copy[j]
		copy[j] = tmp
	}
	return copy.slice(0, take)
}

// Máy trạng thái giải đố dùng chung cho WorldPuzzleEngine & secretRealms (sequence / antonym)
export function stepWordPuzzle(cfg, rawWord, progressList = [], alreadySolved = false, msgs = {}) {
	if (!cfg) return { status: 'invalid', progress: [], message: msgs.invalid || 'Không tìm thấy câu đố.' }
	if (alreadySolved) {
		return {
			status: 'already_solved',
			progress: [...cfg.answer],
			message: msgs.alreadySolved || `✓ ${cfg.title} đã được giải mở trước đó!`,
		}
	}
	const word = String(rawWord || '').trim().toUpperCase()
	if (progressList.includes(word)) {
		return {
			status: 'progress',
			progress: [...progressList],
			message: msgs.duplicate ? msgs.duplicate(word) : `Trụ ${word} đã sáng sẵn rồi.`,
		}
	}

	if (cfg.type === 'sequence') {
		const expected = cfg.answer[progressList.length]
		if (word === expected) {
			const next = [...progressList, word]
			if (next.length >= cfg.answer.length) {
				return {
					status: 'solved',
					progress: next,
					message: msgs.solvedSeq
						? msgs.solvedSeq(cfg)
						: `🎉 Giải thành công ${cfg.title} (${cfg.answer.join(' → ')})!`,
				}
			}
			return {
				status: 'progress',
				progress: next,
				message: `✨ Đúng bước ${next.length}/${cfg.answer.length}: ${next.join(' → ')}`,
			}
		}
		return {
			status: 'wrong',
			progress: [],
			message: msgs.wrongSeq ? msgs.wrongSeq(word, cfg) : `✗ Sai thứ tự (${word})! Gợi ý: ${cfg.hint}`,
		}
	}

	// antonym
	if (!cfg.answer.includes(word)) {
		return {
			status: 'wrong',
			progress: [],
			message: msgs.wrongAnt ? msgs.wrongAnt(word, cfg) : `✗ “${word}” không thuộc cặp trái nghĩa! Gợi ý: ${cfg.hint}`,
		}
	}
	const next = [...progressList, word]
	if (next.length >= cfg.answer.length) {
		return {
			status: 'solved',
			progress: next,
			message: msgs.solvedAnt
				? msgs.solvedAnt(cfg)
				: `🎉 Đúng cặp trái nghĩa ${cfg.answer[0]} ↔ ${cfg.answer[1]}!`,
		}
	}
	return {
		status: 'progress',
		progress: next,
		message: msgs.progressAnt ? msgs.progressAnt(word) : `✨ Đã thắp ${word}! Hãy tìm từ trái nghĩa với nó.`,
	}
}
