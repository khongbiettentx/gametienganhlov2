// Âm thanh tổng hợp (SFX via Web Audio API) + Nhạc nền theo màn (BGM via Howler) + Ambient 7 vùng
import { Howl } from 'howler'
import { AMBIENT_PROFILES, resolveAmbientZone } from './ambientProfiles'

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

let ambientZone = null
let ambientBedSrc = null
let ambientBedGain = null
let ambientLfo = null
let ambientMotifTimer = null
let ambientMasterDuck = 1

function teardownAmbientNodes() {
	if (ambientMotifTimer) {
		clearInterval(ambientMotifTimer)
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
		osc.connect(g).connect(ctx.destination)
		osc.start(now)
		osc.stop(now + 0.26)
	} else if (m.kind === 'bell' || m.kind === 'chime' || m.kind === 'celestial') {
		osc.type = m.kind === 'bell' ? 'triangle' : 'sine'
		osc.frequency.setValueAtTime(freq, now)
		const dur = m.kind === 'bell' ? 2.4 : 1.4
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.04)
		g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
		osc.connect(g).connect(ctx.destination)
		osc.start(now)
		osc.stop(now + dur + 0.08)
	} else if (m.kind === 'wind_ice') {
		osc.type = 'sine'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.9)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol * 0.75, now + 0.08)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95)
		osc.connect(g).connect(ctx.destination)
		osc.start(now)
		osc.stop(now + 1.0)
	} else if (m.kind === 'ember') {
		osc.type = 'triangle'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.65)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.04)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7)
		osc.connect(g).connect(ctx.destination)
		osc.start(now)
		osc.stop(now + 0.74)
	} else {
		osc.type = 'sine'
		osc.frequency.setValueAtTime(freq, now)
		osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.16)
		g.gain.setValueAtTime(0.0001, now)
		g.gain.exponentialRampToValueAtTime(vol, now + 0.02)
		g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25)
		osc.connect(g).connect(ctx.destination)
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
			src.connect(filter).connect(gainNode).connect(c.destination)
			src.start()
			lfo.start()
			ambientBedSrc = src
			ambientBedGain = gainNode
			ambientLfo = lfo
			ambientMotifTimer = setInterval(() => {
				if (ambientZone === resolved) playAmbientMotif(profile)
			}, profile.motif.intervalMs)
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
		audio.__ambDuckTimer = setTimeout(() => {
			ambientMasterDuck = 1
			if (ambientBedGain && ambientZone && ctx) {
				const base = AMBIENT_PROFILES[ambientZone]?.bed?.gain ?? 0.05
				ambientBedGain.gain.setTargetAtTime(Math.max(0.0001, base * (prefs.bgmVol ?? 0.35) * 2.2), ctx.currentTime, 0.14)
			}
		}, durationMs)
		if (!activeHowl || !prefs.bgm) return
		const target = prefs.bgmVol ?? 0.35
		try {
			activeHowl.volume(target * 0.25)
			clearTimeout(activeHowl.__duckTimer)
			activeHowl.__duckTimer = setTimeout(() => {
				try { activeHowl?.volume(prefs.bgmVol ?? 0.35) } catch { /* ignore */ }
			}, durationMs)
		} catch { /* ignore */ }
	},

	// Tiếng bước chân theo mặt đất (M8: cỏ / đá / gỗ / tuyết)
	footstep(surface = 'grass') {
		if (surface === 'stone') noise('bandpass', 700, 1400, 0.05, 0.1)
		else if (surface === 'wood') tone('triangle', 165, 95, 0.06, 0.09)
		else if (surface === 'snow') noise('highpass', 1800, 3600, 0.07, 0.08)
		else noise('lowpass', 550, 900, 0.05, 0.08)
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
