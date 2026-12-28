// Đọc to từ tiếng Anh bằng Web Speech API
export function speak(text, queue = false) {
	if (!('speechSynthesis' in window) || !text) return
	try {
		if (!queue) window.speechSynthesis.cancel()
		const u = new SpeechSynthesisUtterance(text)
		u.lang = 'en-US'
		u.rate = 0.85
		window.speechSynthesis.speak(u)
	} catch {
		/* trình duyệt không hỗ trợ giọng đọc */
	}
}
