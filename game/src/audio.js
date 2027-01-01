// Âm thanh tổng hợp (SFX via Web Audio API) + Nhạc nền theo màn (BGM via Howler) + Ambient 7 vùng
import { Howl } from 'howler'
import { AMBIENT_PROFILES, resolveAmbientZone } from './ambientProfiles.js'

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
let compressor = null
let lowHpTimer = null
let lowHpActive = false

// Âm giai Ngũ Cung (C5 -> G6) leo thang theo chuỗi Combo đúng
export const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98]

export function getComboPentatonicFreq(combo = 1) {
	const idx = Math.max(0, Math.min(PENTATONIC_SCALE.length - 1, Math.floor((Number(combo) || 1) - 1)))
	return PENTATONIC_SCALE[idx]
}

export function resolveZoneFootstepSurface(zoneKey) {
	const z = String(zoneKey || '').toLowerCase()
	if (z === 'tuyet_son') return 'snow'
	if (z === 'ma_vuc') return 'lava'
	if (z === 'tang_kinh_cac' || z === 'ho_nguyet') return 'water'
	if (z === 'son_mon' || z === 'thien_gioi') return 'stone'
	return 'grass'
}

const howls = {}
let currentTrack = null
let activeHowl = null

let ambientBus = null
let ambientZone = null
let ambientBedSrc = null
let ambientBedGain = null
let ambientLfo = null
let ambientMotifTimer = null
let ambientMasterDuck = 1

function teardownAmbientNodes() {
	if (ambientMotifTimer) {
		clearTimeout(ambientMotifTimer)
		ambientMotifTimer = null
	}
	try { ambientBedSrc?.stop?.() } catch { /* ignore */ }
	try { ambientBedSrc?.disconnect?.() } catch { /* ignore */ }
	try { ambientLfo?.stop?.() } catch { /* ignore */ }
	try { ambientLfo?.disconnect?.() } catch { /* ignore */ }
	try { ambientBedGain?.disconnect?.() } catch { /* ignore */ }
	ambientBedSrc = null
	ambientLfo = null
	ambientBedGain = null
}

function playAmbientMotif(profile) {
	if (!prefs.bgm || !ctx || ctx.state !== 'running' || !profile?.motif) return
	const m = profile.motif
	const vol = Math.max(0.005, (m.gain ?? 0.035) * (prefs.bgmVol ?? 0.35) * 2.1 * ambientMasterDuck)
	const freq = m.notes[Math.floor(Math.random() * m.notes.length)] || 440
	const now = ctx.currentTime
	const osc = ctx.createOscillator()
	const g = ctx.createGain()
	if (m.kind === 'bird') {
		osc.type = 'sine'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 1.24, now + 0.09)
		osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.19)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.025)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
		osc.connect(g).connect(ambientBus || compressor || ctx.destination)
		osc.start(now)
		osc.stop(now + 0.26)
	} else if (m.kind === 'bell' || m.kind === 'chime' || m.kind === 'celestial') {
		osc.type = m.kind === 'bell' ? 'triangle' : 'sine'
		osc.frequency.setValueAtTime(freq, now)
		const dur = m.kind === 'bell' ? 2.4 : 1.4
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.04)
		g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
		osc.connect(g).connect(ambientBus || compressor || ctx.destination)
		osc.start(now)
		osc.stop(now + dur + 0.08)
	} else if (m.kind === 'wind_ice') {
		osc.type = 'sine'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.9)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol * 0.75, now + 0.08)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95)
		osc.connect(g).connect(ambientBus || compressor || ctx.destination)
		osc.start(now)
		osc.stop(now + 1.0)
	} else if (m.kind === 'ember') {
		osc.type = 'triangle'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.65)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.04)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7)
		osc.connect(g).connect(ambientBus || compressor || ctx.destination)
		osc.start(now)
		osc.stop(now + 0.74)
	} else {
		osc.type = 'sine'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.16)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.02)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
		osc.connect(g).connect(ambientBus || compressor || ctx.destination)
		osc.start(now)
		osc.stop(now + 0.28)
	}
}

function ensure() {
	if (!ctx) {
		const AC = window.AudioContext || window.webkitAudioContext
		if (!AC) return null
		ctx = new AC()
		master = ctx.createGain()
		master.gain.value = prefs.sfxVol ?? 0.6
		// Master bus: DynamicsCompressor + vang kiếm hiệp nhẹ (delay lọc lowpass ngắn)
		try {
			if (typeof ctx.createDynamicsCompressor === 'function') {
				compressor = ctx.createDynamicsCompressor()
				compressor.threshold.value = -16
				compressor.knee.value = 18
				compressor.ratio.value = 6
				compressor.attack.value = 0.004
				compressor.release.value = 0.14
				master.connect(compressor)
				compressor.connect(ctx.destination)
				if (typeof ctx.createDelay === 'function') {
					const delay = ctx.createDelay(0.5)
					delay.delayTime.value = 0.095
					const damp = ctx.createBiquadFilter()
					damp.type = 'lowpass'
					damp.frequency.value = 2400
					const wet = ctx.createGain()
					wet.gain.value = 0.14
					const fb = ctx.createGain()
					fb.gain.value = 0.22
					master.connect(delay)
					delay.connect(damp)
					damp.connect(wet)
					wet.connect(compressor)
					damp.connect(fb)
					fb.connect(delay)
				}
			} else {
				master.connect(ctx.destination)
			}
		} catch {
			master.connect(ctx.destination)
		}
		ambientBus = ctx.createGain()
		ambientBus.gain.value = 1.0
		ambientBus.connect(compressor || ctx.destination)
		// Bộ đệm tiếng ồn hồng 5 giây có crossfade biên 0.15s giúp loop ambient mượt không vết nối
		const len = ctx.sampleRate * 5
		noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
		const d = noiseBuf.getChannelData(0)
		let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
		for (let i = 0; i < len; i++) {
			const white = Math.random() * 2 - 1
			b0 = 0.99886 * b0 + white * 0.0555179
			b1 = 0.99332 * b1 + white * 0.0750759
			b2 = 0.96900 * b2 + white * 0.1538520
			b3 = 0.86650 * b3 + white * 0.3104856
			b4 = 0.55000 * b4 + white * 0.5329522
			b5 = -0.7616 * b5 - white * 0.0168980
			d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14
			b6 = white * 0.115926
		}
		const fadeLen = Math.floor(ctx.sampleRate * 0.15)
		for (let i = 0; i < fadeLen; i++) {
			const t = i / fadeLen
			d[i] = d[i] * t + d[len - fadeLen + i] * (1 - t)
		}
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
		if (prefs.bgm && ambientZone && !ambientBedSrc) {
			audio.startAmbient(ambientZone)
		}
	},

	getAmbientZone: () => ambientZone,

	startAmbient(zoneKey) {
		const resolved = resolveAmbientZone(zoneKey)
		ambientZone = resolved
		if (!prefs.bgm) {
			teardownAmbientNodes()
			return resolved
		}
		const c = ensure()
		if (!c || !noiseBuf) return resolved
		teardownAmbientNodes()
		const profile = AMBIENT_PROFILES[resolved]
		const b = profile.bed
		try {
			const src = c.createBufferSource()
			src.buffer = noiseBuf
			src.loop = true
			const filter = c.createBiquadFilter()
			filter.type = b.filterType
			filter.frequency.value = b.freq
			filter.Q.value = b.q
			const gainNode = c.createGain()
			const targetGain = Math.max(0.0001, b.gain * (prefs.bgmVol ?? 0.35) * 2.2 * ambientMasterDuck)
			gainNode.gain.setValueAtTime(0.0001, c.currentTime)
			gainNode.gain.linearRampToValueAtTime(targetGain, c.currentTime + 0.65)
			const lfo = c.createOscillator()
			const lfoGain = c.createGain()
			lfo.frequency.value = b.lfoRate
			lfoGain.gain.value = b.lfoDepth
			lfo.connect(lfoGain).connect(filter.frequency)
			src.connect(filter).connect(gainNode).connect(ambientBus || compressor || c.destination)
			src.start()
			lfo.start()
			ambientBedSrc = src
			ambientBedGain = gainNode
			ambientLfo = lfo
			const scheduleNextMotif = () => {
				ambientMotifTimer = setTimeout(() => {
					if (ambientZone !== resolved) return
					if (typeof document === 'undefined' || !document.hidden) {
						playAmbientMotif(profile)
					}
					scheduleNextMotif()
				}, profile.motif.intervalMs)
			}
			scheduleNextMotif()
		} catch {
			teardownAmbientNodes()
		}
		return resolved
	},

	stopAmbient() {
		ambientZone = null
		teardownAmbientNodes()
	},

	isBgmEnabled: () => prefs.bgm,
	isSfxEnabled: () => prefs.sfx,

	toggleBgm() {
		prefs.bgm = !prefs.bgm
		savePrefs(prefs)
		if (prefs.bgm) {
			this.playBgm(currentTrack || 'hub')
			if (ambientZone) this.startAmbient(ambientZone)
		} else {
			if (activeHowl) activeHowl.pause()
			teardownAmbientNodes()
		}
		return prefs.bgm
	},

	toggleSfx() {
		prefs.sfx = !prefs.sfx
		savePrefs(prefs)
		if (!prefs.sfx && lowHpTimer) {
			clearInterval(lowHpTimer)
			lowHpTimer = null
		} else if (prefs.sfx && lowHpActive) {
			audio.setLowHpTension(true)
		}
		return prefs.sfx
	},

	getBgmVolume: () => prefs.bgmVol ?? 0.35,
	getSfxVolume: () => prefs.sfxVol ?? 0.6,

	setBgmVolume(v) {
		prefs.bgmVol = Math.max(0, Math.min(1, Number(v)))
		savePrefs(prefs)
		if (activeHowl) activeHowl.volume(prefs.bgmVol)
		if (ambientBedGain && ambientZone && ctx) {
			const base = AMBIENT_PROFILES[ambientZone]?.bed?.gain ?? 0.05
			ambientBedGain.gain.setTargetAtTime(Math.max(0.0001, base * prefs.bgmVol * 2.2 * ambientMasterDuck), ctx.currentTime, 0.08)
		}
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
			const prev = activeHowl
			// Crossfade mượt 0.5 giây giữa các vùng / trận đấu (M8)
			try {
				if (typeof prev.fade === 'function') {
					prev.fade(prev.volume(), 0, 500)
					setTimeout(() => { if (prev !== activeHowl) prev.stop() }, 520)
				} else {
					prev.stop()
				}
			} catch { prev.stop() }
		}
		activeHowl = next
		if (!prefs.bgm || !next) return
		const vol = prefs.bgmVol ?? 0.35
		try {
			if (!next.playing()) next.play()
			if (typeof next.fade === 'function') next.fade(0, vol, 500)
			else next.volume(vol)
		} catch { /* ignore */ }
	},

	// Hạ nhạc nền + ambient xuống 25% khi phát âm từ tiếng Anh (M8)
	duckForSpeech(durationMs = 1500) {
		ambientMasterDuck = 0.25
		if (ambientBedGain && ambientZone && ctx) {
			const base = AMBIENT_PROFILES[ambientZone]?.bed?.gain ?? 0.05
			ambientBedGain.gain.setTargetAtTime(Math.max(0.0001, base * (prefs.bgmVol ?? 0.35) * 2.2 * ambientMasterDuck), ctx.currentTime, 0.06)
		}
		clearTimeout(audio.__ambDuckTimer)
		audio.__ambDuckTimer = setTimeout(() => audio.releaseSpeechDuck(), durationMs)
		if (!activeHowl || !prefs.bgm) return
		const target = prefs.bgmVol ?? 0.35
		try {
			const cur = typeof activeHowl.volume === 'function' ? activeHowl.volume() : target
			if (typeof activeHowl.fade === 'function') activeHowl.fade(cur, target * 0.25, 180)
			else activeHowl.volume(target * 0.25)
			clearTimeout(activeHowl.__duckTimer)
			activeHowl.__duckTimer = setTimeout(() => audio.releaseSpeechDuck(), durationMs)
		} catch { /* ignore */ }
	},

	// Khôi phục âm lượng ngay khi Web Speech API phát xong (onend / onerror)
	releaseSpeechDuck() {
		clearTimeout(audio.__ambDuckTimer)
		ambientMasterDuck = 1
		if (ambientBedGain && ambientZone && ctx) {
			const base = AMBIENT_PROFILES[ambientZone]?.bed?.gain ?? 0.05
			ambientBedGain.gain.setTargetAtTime(Math.max(0.0001, base * (prefs.bgmVol ?? 0.35) * 2.2), ctx.currentTime, 0.14)
		}
		if (activeHowl) {
			clearTimeout(activeHowl.__duckTimer)
			if (prefs.bgm) {
				const target = prefs.bgmVol ?? 0.35
				try {
					const cur = typeof activeHowl.volume === 'function' ? activeHowl.volume() : target * 0.25
					if (typeof activeHowl.fade === 'function') activeHowl.fade(cur, target, 180)
					else activeHowl.volume(target)
				} catch { /* ignore */ }
			}
		}
	},

	// Tiếng bước chân theo mặt đất (cỏ / đá / gỗ / tuyết / nước / đá núi lửa)
	footstep(surface = 'grass') {
		if (!prefs.sfx) return
		const p = 0.92 + Math.random() * 0.16
		if (surface === 'stone') noise('bandpass', 720 * p, 1450 * p, 0.045, 0.085, 0, 2.0)
		else if (surface === 'wood') tone('triangle', 165 * p, 92 * p, 0.055, 0.08)
		else if (surface === 'snow') noise('highpass', 1800 * p, 3600 * p, 0.07, 0.075)
		else if (surface === 'water') {
			noise('bandpass', 620 * p, 1900 * p, 0.09, 0.08, 0, 2.4)
			tone('sine', 340 * p, 520 * p, 0.06, 0.03)
		} else if (surface === 'lava') {
			noise('bandpass', 420 * p, 980 * p, 0.06, 0.09, 0, 1.5)
			noise('highpass', 2400 * p, 4200 * p, 0.03, 0.035)
		} else noise('lowpass', 520 * p, 880 * p, 0.05, 0.07)
	},

	// Phối lớp SFX nguyên tố nhẹ khi vung chiêu (không át giọng đọc tiếng Anh)
	elementalLayer(elem = '') {
		if (!prefs.sfx) return
		const e = String(elem || '').toLowerCase()
		if (e === 'hoa' || e === 'hỏa' || e === 'fire') {
			noise('lowpass', 1400, 260, 0.18, 0.14, 0.02)
			tone('sawtooth', 260, 105, 0.16, 0.06, 0.02)
		} else if (e === 'bang' || e === 'băng' || e === 'ice') {
			tone('triangle', 2200, 3100, 0.14, 0.08, 0.02)
			noise('highpass', 3200, 6200, 0.12, 0.09, 0.02)
		} else if (e === 'loi' || e === 'lôi' || e === 'lightning' || e === 'thunder') {
			tone('square', 1350, 260, 0.1, 0.07, 0.02)
			noise('bandpass', 2400, 700, 0.16, 0.14, 0.02, 2.4)
		} else if (e === 'doc' || e === 'độc' || e === 'poison') {
			noise('bandpass', 1600, 620, 0.16, 0.11, 0.03, 3.2)
		}
	},

	// Nhịp tim căng thẳng khi HP đội ta < 25%
	setLowHpTension(active) {
		lowHpActive = Boolean(active)
		if (!lowHpActive || !prefs.sfx) {
			if (lowHpTimer) {
				clearInterval(lowHpTimer)
				lowHpTimer = null
			}
			return
		}
		if (lowHpTimer) return
		const beat = () => {
			if (!lowHpActive || !prefs.sfx) return
			tone('sine', 64, 34, 0.13, 0.14, 0)
			tone('sine', 56, 30, 0.11, 0.1, 0.18)
		}
		beat()
		lowHpTimer = setInterval(beat, 860)
	},

	shieldBreak() {
		noise('highpass', 2200, 6800, 0.28, 0.45)
		tone('triangle', 1100, 440, 0.22, 0.22)
		tone('sine', 1650, 660, 0.32, 0.18, 0.04)
	},

	// SFX riêng theo 9 nhóm loài quái / Boss (M5)
	monsterSfx(kind = 'blade') {
		switch (kind) {
			case 'boar':
				tone('sawtooth', 130, 62, 0.24, 0.24)
				noise('lowpass', 620, 120, 0.22, 0.42)
				break
			case 'claw':
				noise('highpass', 2200, 5400, 0.11, 0.34, 0)
				noise('highpass', 2400, 5800, 0.11, 0.32, 0.07)
				tone('triangle', 680, 220, 0.16, 0.14, 0.03)
				break
			case 'slam':
				tone('sine', 110, 28, 0.32, 0.36)
				noise('lowpass', 950, 140, 0.3, 0.5)
				break
			case 'venom':
				noise('bandpass', 1400, 650, 0.28, 0.32, 0, 3.5)
				tone('sine', 460, 240, 0.24, 0.16, 0.04)
				break
			case 'water':
				noise('bandpass', 700, 2600, 0.26, 0.34, 0, 1.8)
				tone('sine', 520, 920, 0.12, 0.14, 0.04)
				tone('sine', 640, 1080, 0.12, 0.12, 0.11)
				break
			case 'ice':
				triangleChime()
				break
			case 'fire':
				noise('lowpass', 1600, 280, 0.35, 0.46)
				tone('sawtooth', 260, 95, 0.28, 0.18, 0.02)
				break
			case 'thunder':
				tone('square', 1200, 180, 0.14, 0.2)
				noise('lowpass', 2400, 120, 0.36, 0.48, 0.03)
				break
			case 'blade':
			default:
				noise('highpass', 1800, 6200, 0.2, 0.38)
				tone('sawtooth', 1900, 580, 0.14, 0.12)
				tone('triangle', 3400, 2600, 0.2, 0.08, 0.02)
				break
		}
		function triangleChime() {
			tone('triangle', 2600, 1700, 0.18, 0.2)
			tone('sine', 3800, 2400, 0.22, 0.14, 0.05)
			noise('highpass', 3200, 7200, 0.18, 0.26, 0.02)
		}
	},

	// SFX kỹ năng theo nguyên tố tướng (M6)
	iceSkill() {
		tone('triangle', 2400, 3200, 0.2, 0.16)
		tone('sine', 1800, 2800, 0.24, 0.12, 0.05)
		noise('highpass', 3000, 6800, 0.2, 0.24)
	},
	thunderSkill() {
		tone('square', 1600, 240, 0.16, 0.18)
		noise('bandpass', 2600, 600, 0.24, 0.36, 0.02, 2.2)
	},
	fireSkill() {
		noise('lowpass', 2000, 320, 0.3, 0.4)
		tone('sawtooth', 320, 110, 0.26, 0.18, 0.03)
	},
	poisonSkill() {
		tone('triangle', 1400, 820, 0.12, 0.14)
		noise('bandpass', 1800, 700, 0.22, 0.28, 0.04, 3.0)
	},
	shieldCast() {
		tone('sine', 540, 810, 0.32, 0.22)
		tone('triangle', 1080, 1620, 0.38, 0.16, 0.04)
	},
	evade() {
		noise('bandpass', 1600, 420, 0.16, 0.28, 0, 2.0)
		tone('sine', 640, 260, 0.12, 0.1)
	},
	telegraph() {
		tone('sawtooth', 190, 140, 0.22, 0.18, 0)
		tone('sawtooth', 190, 130, 0.26, 0.2, 0.28)
	},

	uiHover() { tone('sine', 740, 820, 0.04, 0.05) },
	uiClick() { tone('triangle', 520, 410, 0.06, 0.09) },
	bagOpen() { noise('bandpass', 900, 1900, 0.09, 0.12) },
	loot() {
		tone('triangle', 784, 784, 0.09, 0.18)
		tone('triangle', 1046, 1046, 0.14, 0.2, 0.07)
	},
	levelUp() {
		tone('triangle', 523, 523, 0.14, 0.22)
		tone('triangle', 659, 659, 0.14, 0.22, 0.1)
		tone('triangle', 784, 784, 0.16, 0.22, 0.2)
		tone('triangle', 1046, 1046, 0.32, 0.25, 0.32)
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
	correct(combo = 1) {
		const base = getComboPentatonicFreq(combo)
		tone('triangle', base, base * 1.004, 0.13, 0.24)
		tone('triangle', base * 1.25, base * 1.255, 0.15, 0.22, 0.08)
		tone('triangle', base * 1.5, base * 1.5, 0.26, 0.2, 0.16)
		// Hợp âm chuông ngọc ở mốc Combo 3 / 5 / 8 / 10+
		if (combo >= 3) {
			tone('sine', base * 2, base * 2.01, 0.32, 0.11, 0.2)
		}
		if (combo >= 5) {
			tone('sine', base * 2.5, base * 2.5, 0.36, 0.09, 0.26)
		}
	},
	wrong() {
		tone('sawtooth', 240, 120, 0.28, 0.22)
		tone('sawtooth', 180, 70, 0.4, 0.22, 0.18)
	},
}

export default audio
