import audio from './audio'

let cachedVoice = null
let preferredLocked = false
let voicesHooked = false

function pickBestEnglishVoice() {
	if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
	const voices = window.speechSynthesis.getVoices?.() || []
	if (!voices.length) return null
	const enVoices = voices.filter((v) => /^en(-|_|$)/i.test(v.lang || ''))
	const usVoices = enVoices.filter((v) => /^en(-|_)US/i.test(v.lang || ''))
	const preferred = [
		/google us english/i,
		/microsoft aria/i,
		/microsoft jenny/i,
		/natural/i,
		/samantha/i,
		/alex/i,
	]
	for (const re of preferred) {
		const hit = usVoices.find((v) => re.test(v.name || '')) || enVoices.find((v) => re.test(v.name || ''))
		if (hit) {
			cachedVoice = hit
			preferredLocked = true
			return hit
		}
	}
	cachedVoice = usVoices[0] || enVoices[0] || null
	return cachedVoice
}

function ensureVoicesChangedHook() {
	if (voicesHooked || typeof window === 'undefined' || !('speechSynthesis' in window)) return
	voicesHooked = true
	const synth = window.speechSynthesis
	const prev = synth.onvoiceschanged
	synth.onvoiceschanged = (ev) => {
		if (!preferredLocked) pickBestEnglishVoice()
		if (typeof prev === 'function') prev(ev)
	}
}

// Đọc to từ/câu tiếng Anh bằng Web Speech API (tương thích ngược speak(text, true) & hỗ trợ { queue, rate })
export function speak(text, opts = false) {
	if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return
	ensureVoicesChangedHook()
	const queue = typeof opts === 'boolean' ? opts : Boolean(opts?.queue)
	const rawRate = typeof opts === 'object' && typeof opts?.rate === 'number' ? opts.rate : 0.9
	const rate = Math.max(0.5, Math.min(1.4, rawRate))
	const onStart = typeof opts === 'object' ? opts?.onStart : null
	const onEnd = typeof opts === 'object' ? opts?.onEnd : null
	try {
		if (!queue) window.speechSynthesis.cancel()
		const duckMs = Math.round(Math.min(7000, Math.max(2000, (text.length * 160) / rate)))
		audio.duckForSpeech?.(duckMs)
		const u = new SpeechSynthesisUtterance(String(text))
		u.lang = 'en-US'
		u.rate = rate
		u.onstart = () => onStart?.()
		u.onend = () => { audio.releaseSpeechDuck?.(); onEnd?.() }
		u.onerror = () => { audio.releaseSpeechDuck?.(); onEnd?.() }
		const v = preferredLocked ? cachedVoice : pickBestEnglishVoice()
		if (v) u.voice = v
		window.speechSynthesis.speak(u)
	} catch {
		audio.releaseSpeechDuck?.()
		onEnd?.()
	}
}

export function speakSlow(text, queue = false) {
	return speak(text, { queue, rate: 0.7 })
}
