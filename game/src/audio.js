// Âm thanh tổng hợp (SFX via Web Audio API) + Nhạc nền theo màn (BGM via Howler)
import { Howl } from 'howler'

const AUDIO_KEY = 'kktv_audio_v1'
const AVAILABLE_SFX = typeof __PUBLIC_SFX__ !== 'undefined' ? __PUBLIC_SFX__ : []
const BGM_TRACKS = {
	hub: 'bgm_hub',
	battle: 'bgm_battle',
	boss: 'bgm_boss',
}

function loadPrefs() {
	try {
		const p = JSON.parse(localStorage.getItem(AUDIO_KEY) || '{}')
		return {
			bgm: p.bgm !== false,
			sfx: p.sfx !== false,
			bgmVol: typeof p.bgmVol === 'number' ? p.bgmVol : 0.35,
			sfxVol: typeof p.sfxVol === 'number' ? p.sfxVol : 0.6,
		}
	} catch {
		return { bgm: true, sfx: true, bgmVol: 0.35, sfxVol: 0.6 }
	}
}

function savePrefs(p) {
	try {
		localStorage.setItem(AUDIO_KEY, JSON.stringify(p))
	} catch {
		/* bỏ qua nếu localStorage bị chặn */
	}
}

const prefs = loadPrefs()

let ctx = null
let noiseBuf = null
let master = null

const howls = {}
let currentTrack = null
let activeHowl = null

function ensure() {
	if (!ctx) {
		const AC = window.AudioContext || window.webkitAudioContext
		if (!AC) return null
		ctx = new AC()
		master = ctx.createGain()
		master.gain.value = prefs.sfxVol ?? 0.6
		master.connect(ctx.destination)
		noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
		const d = noiseBuf.getChannelData(0)
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
	}
	if (ctx.state === 'suspended') ctx.resume()
	return ctx
}

function tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
	if (!prefs.sfx || !ensure()) return
	const t = ctx.currentTime + delay
	const o = ctx.createOscillator()
	const g = ctx.createGain()
	o.type = type
	o.frequency.setValueAtTime(f0, t)
	o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur)
	g.gain.setValueAtTime(0.0001, t)
	g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
	o.connect(g).connect(master)
	o.start(t)
	o.stop(t + dur + 0.05)
}

function noise(filterType, f0, f1, dur, vol = 0.4, delay = 0, q = 1) {
	if (!prefs.sfx || !ensure()) return
	const t = ctx.currentTime + delay
	const src = ctx.createBufferSource()
	src.buffer = noiseBuf
	const f = ctx.createBiquadFilter()
	f.type = filterType
	f.Q.value = q
	const k = 0.88 + Math.random() * 0.24 // mỗi lần nghe hơi khác nhau
	f0 *= k
	f1 *= k
	f.frequency.setValueAtTime(f0, t)
	f.frequency.exponentialRampToValueAtTime(f1, t + dur)
	const g = ctx.createGain()
	g.gain.setValueAtTime(0.0001, t)
	g.gain.exponentialRampToValueAtTime(vol, t + 0.02)
	g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
	src.connect(f).connect(g).connect(master)
	src.start(t)
	src.stop(t + dur + 0.05)
}

function getHowl(trackKey) {
	const name = BGM_TRACKS[trackKey]
	if (!name || !AVAILABLE_SFX.includes(name)) return null
	if (!howls[trackKey]) {
		howls[trackKey] = new Howl({
			src: [`sfx/${name}.mp3`],
			loop: true,
			volume: 0.35,
			onloaderror: () => {
				/* fallback an toàn: không treo game nếu thiếu file mp3 */
			},
		})
	}
	return howls[trackKey]
}

const audio = {
	// gọi trong sự kiện click/chạm đầu tiên để trình duyệt cho phép phát tiếng
	unlock: () => {
		ensure()
		if (prefs.bgm && currentTrack && activeHowl && !activeHowl.playing()) {
			activeHowl.play()
		}
	},

	isBgmEnabled: () => prefs.bgm,
	isSfxEnabled: () => prefs.sfx,

	toggleBgm() {
		prefs.bgm = !prefs.bgm
		savePrefs(prefs)
		if (prefs.bgm) {
			this.playBgm(currentTrack || 'hub')
		} else if (activeHowl) {
			activeHowl.pause()
		}
		return prefs.bgm
	},

	toggleSfx() {
		prefs.sfx = !prefs.sfx
		savePrefs(prefs)
		return prefs.sfx
	},

	getBgmVolume: () => prefs.bgmVol ?? 0.35,
	getSfxVolume: () => prefs.sfxVol ?? 0.6,

	setBgmVolume(v) {
		prefs.bgmVol = Math.max(0, Math.min(1, Number(v)))
		savePrefs(prefs)
		if (activeHowl) activeHowl.volume(prefs.bgmVol)
		return prefs.bgmVol
	},

	setSfxVolume(v) {
		prefs.sfxVol = Math.max(0, Math.min(1, Number(v)))
		savePrefs(prefs)
		if (master) master.gain.value = prefs.sfxVol
		return prefs.sfxVol
	},

	playBgm(trackKey) {
		currentTrack = trackKey
		const next = getHowl(trackKey)
		if (activeHowl && activeHowl !== next) {
			activeHowl.stop()
		}
		activeHowl = next
		if (!prefs.bgm || !next) return
		if (!next.playing()) next.play()
	},

	whoosh() {
		noise('bandpass', 400, 2400, 0.18, 0.25, 0, 2)
	},
	// tiếng chém kiếm: gió rít + tiếng kim loại
	slash(crit = false) {
		noise('highpass', 1500, 6000, crit ? 0.32 : 0.2, crit ? 0.55 : 0.4)
		tone('sawtooth', 1800, 500, 0.12, 0.08)
		tone('triangle', 3200, 2400, 0.25, 0.06, 0.03)
		if (crit) tone('square', 220, 55, 0.35, 0.18)
	},
	hit(crit = false) {
		tone('square', crit ? 190 : 140, 38, crit ? 0.28 : 0.18, crit ? 0.36 : 0.28)
		noise('lowpass', crit ? 2400 : 1800, 180, crit ? 0.28 : 0.2, crit ? 0.65 : 0.4)
		if (crit) {
			tone('sawtooth', 90, 28, 0.36, 0.26, 0.02)
			tone('triangle', 2600, 1400, 0.22, 0.12, 0.01)
		}
	},
	critFlash() {
		tone('sine', 1200, 320, 0.18, 0.18)
		noise('bandpass', 2800, 900, 0.22, 0.45, 0, 2.5)
	},
	ult() {
		tone('sawtooth', 180, 620, 0.35, 0.24)
		tone('triangle', 440, 1320, 0.42, 0.22, 0.08)
		noise('bandpass', 900, 4200, 0.45, 0.48, 0.05, 1.8)
	},
	poison() {
		tone('sine', 380, 210, 0.25, 0.18)
		noise('bandpass', 1200, 500, 0.22, 0.22, 0, 3)
	},
	item() {
		tone('sine', 640, 960, 0.15, 0.22)
		tone('triangle', 960, 1440, 0.2, 0.18, 0.08)
	},
	heal() {
		tone('sine', 520, 780, 0.22, 0.18)
		tone('triangle', 780, 1180, 0.28, 0.16, 0.1)
		tone('sine', 1040, 1560, 0.35, 0.14, 0.2)
	},
	// tiếng keng kim loại khi Đỡ đòn (Parry)
	parry() {
		tone('triangle', 2200, 3400, 0.14, 0.28)
		tone('sine', 1480, 1960, 0.26, 0.22, 0.02)
		noise('highpass', 3000, 7000, 0.14, 0.35)
	},
	// tiếng đập xuống sàn khi bị đánh ngã (Knockdown)
	knockdown() {
		tone('sine', 120, 34, 0.24, 0.32)
		noise('lowpass', 700, 120, 0.24, 0.45)
	},
	correct() {
		tone('triangle', 660, 660, 0.14, 0.28)
		tone('triangle', 880, 880, 0.14, 0.28, 0.1)
		tone('triangle', 1320, 1320, 0.3, 0.26, 0.2)
	},
	wrong() {
		tone('sawtooth', 240, 120, 0.28, 0.22)
		tone('sawtooth', 180, 70, 0.4, 0.22, 0.18)
	},
}

export default audio
