import audio from './audio'

// Đọc to từ tiếng Anh bằng Web Speech API (kèm hạ nhạc nền khi phát âm — M8)
export function speak(text, queue = false) {
	if (!('speechSynthesis' in window) || !text) return
	try {
		if (!queue) window.speechSynthesis.cancel()
		audio.duckForSpeech?.(Math.min(2600, Math.max(1100, text.length * 140)))
		const u = new SpeechSynthesisUtterance(text)
		u.lang = 'en-US'
		u.rate = 0.85
		window.speechSynthesis.speak(u)
	} catch {
		/* trình duyệt không hỗ trợ giọng đọc */
	}
}
