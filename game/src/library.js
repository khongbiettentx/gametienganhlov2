// Tàng Kinh Các: tra cứu, nghe, thêm, sửa, xoá từ vựng
import { VOCAB, LEVELS, loadCustom, saveCustom, parseCustom } from './vocab'
import storage from './storage'
import { speak } from './speech'
import { renderBestiaryModal } from './ui/bagAndBestiary'

const norm = (s) => s.trim().toLowerCase()

export function allWords() {
	const map = new Map()
	for (const L of LEVELS) for (const w of VOCAB[L.id]) map.set(norm(w.en), { ...w, group: L.id })
	for (const w of loadCustom()) map.set(norm(w.en), { ...w, group: 'custom' })
	return [...map.values()]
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
