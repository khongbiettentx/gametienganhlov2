// Tàng Kinh Các: tra cứu, nghe, thêm, sửa, xoá từ vựng
import { getAllWords } from './wordBank.js'
import { renderBestiaryModal } from './ui/bagAndBestiary'

export function allWords() {
	return getAllWords()
}

export function createLibrary(parent, onChange, onClose = null) {
	return {
		open() {
			renderBestiaryModal(parent, null, {
				initialTab: 'vocab',
				onVocabChange: (words) => onChange?.(words),
				onClose: () => onClose?.(),
			})
		},
		close() {
			parent.querySelector('.codex-modal')?.remove()
		},
	}
}
