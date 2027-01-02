import Phaser from 'phaser'
import { loadGameSettings } from '../ui/settingsAndQuests.js'

export const BATTLE_POSTFX_KEY = 'BattlePostFX'
export const WORLD_POSTFX_KEY = 'WorldBiomePostFX'

const BIOME_SHADER_MAP = {
	lang_khoi_dau: 0,
	son_mon: 0,
	truc_lam: 0,
	ho_nguyet: 1,
	tang_kinh_cac: 1,
	tuyet_son: 2,
	ma_vuc: 3,
	thien_gioi: 4,
}

export function resolveBiomeShaderId(zoneKey) {
	return BIOME_SHADER_MAP[String(zoneKey || '').toLowerCase()] ?? 0
}

export function getQualityIntensity(quality = 'high') {
	if (quality === 'off') return 0
	if (quality === 'medium') return 0.55
	return 1.0
}

const BATTLE_FRAG_SHADER = `
precision highp float;

uniform sampler2D uMainSampler;
uniform float uTime;
uniform float uIntensity;
uniform float uChroma;
uniform float uShockTime;
uniform float uShockAmp;
uniform vec2 uShockCenter;
uniform float uLowHp;
uniform float uRageGlow;
uniform float uBossCharge;
uniform float uNightFactor;

varying vec2 outTexCoord;

void main() {
	vec2 uv = outTexCoord;
	vec2 delta = uv - uShockCenter;
	float dist = length(delta);

	// 1. Song chan dong radial nhe (Shockwave) khi Crit / Parry / Tuyet Ky
	if (uShockAmp > 0.0001 && uShockTime > 0.0 && uShockTime < 1.0) {
		float radius = uShockTime * 0.85;
		float width = 0.09;
		float ring = smoothstep(radius - width, radius, dist) * (1.0 - smoothstep(radius, radius + width, dist));
		float wave = sin((dist - radius) * 42.0) * ring * (1.0 - uShockTime);
		vec2 dir = dist > 0.0001 ? (delta / dist) : vec2(0.0);
		uv += dir * wave * uShockAmp * uIntensity;
	}

	uv = clamp(uv, vec2(0.001), vec2(0.999));

	// 2. Tach kenh RGB nhe (Chromatic Aberration) giu chu van sac net
	float ca = uChroma * 0.0055 * uIntensity;
	vec3 col;
	if (ca > 0.0001) {
		vec2 caDir = dist > 0.0001 ? (delta / dist) : vec2(1.0, 0.0);
		vec2 offset = caDir * ca * (0.45 + dist * 0.85);
		col.r = texture2D(uMainSampler, clamp(uv + offset, vec2(0.001), vec2(0.999))).r;
		col.g = texture2D(uMainSampler, uv).g;
		col.b = texture2D(uMainSampler, clamp(uv - offset, vec2(0.001), vec2(0.999))).b;
	} else {
		col = texture2D(uMainSampler, uv).rgb;
	}

	// 3. Vignette tam trang (HP thap / Do day / Boss tu chieu)
	vec2 centered = outTexCoord - vec2(0.5);
	float vig = smoothstep(0.30, 0.82, length(centered * vec2(1.0, 1.16)));

	if (uLowHp > 0.001) {
		float pulse = 0.58 + 0.42 * sin(uTime * 5.2);
		vec3 bloodInk = vec3(0.68, 0.09, 0.14);
		col = mix(col, bloodInk, vig * uLowHp * pulse * 0.46 * uIntensity);
	}

	if (uRageGlow > 0.001) {
		float shimmer = 0.82 + 0.18 * sin(uTime * 3.1 + centered.x * 4.0);
		vec3 goldAura = vec3(0.98, 0.78, 0.28);
		col += goldAura * vig * uRageGlow * shimmer * 0.15 * uIntensity;
	}

	if (uBossCharge > 0.001) {
		vec3 abyssTint = vec3(0.14, 0.04, 0.18);
		col = mix(col, abyssTint, vig * uBossCharge * 0.48 * uIntensity);
	}

	// Do tuong phan thuy mac nhe giup mau sac trong treo
	float lum = dot(col, vec3(0.299, 0.587, 0.114));
	col = mix(vec3(lum), col, 1.0 + 0.04 * uIntensity);

	// Dong bo sac dem xanh mat khi nguoi choi doi pha [L]
	float nf = clamp(uNightFactor, 0.0, 1.0);
	col = mix(col, col * vec3(0.84, 0.90, 1.06), nf * 0.35 * uIntensity);

	gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

const WORLD_FRAG_SHADER = `
precision highp float;

uniform sampler2D uMainSampler;
uniform float uTime;
uniform float uIntensity;
uniform float uBiome;
uniform float uAllowDistort;
uniform float uNightFactor;

varying vec2 outTexCoord;

void main() {
	vec2 uv = outTexCoord;

	// Song nhiet nhe chi danh cho Ma Vuc (biome 3) khi khong bat Giam rung
	if (uBiome > 2.5 && uBiome < 3.5 && uAllowDistort > 0.5) {
		float heatMask = smoothstep(0.22, 0.96, uv.y);
		float heat = sin(uv.y * 46.0 - uTime * 3.6 + uv.x * 9.0) * 0.0012 * heatMask * uIntensity;
		uv.x = clamp(uv.x + heat, 0.001, 0.999);
	}

	vec3 col = texture2D(uMainSampler, uv).rgb;
	vec2 centered = outTexCoord - vec2(0.5);
	float vig = smoothstep(0.34, 0.88, length(centered * vec2(1.0, 1.15)));

	if (uBiome < 0.5) {
		// 0: Lang Khoi Dau / Son Mon / Truc Lam - nang am diu cheo goc tren trai (giam dan ve dem)
		float sunRay = pow(max(0.0, 1.0 - length(uv - vec2(0.08, 0.06)) * 1.15), 2.0);
		float sway = 0.88 + 0.12 * sin(uTime * 0.9 + uv.x * 5.0);
		float dayMask = 1.0 - clamp(uNightFactor, 0.0, 1.0) * 0.92;
		col += vec3(1.0, 0.91, 0.68) * sunRay * sway * 0.09 * dayMask * uIntensity;
		col *= mix(1.0, 0.96, vig * 0.4 * uIntensity);
	} else if (uBiome < 1.5) {
		// 1: Ho Nguyet / Tang Kinh Cac - anh trang lam ngoc + gon nuoc nhe phia duoi
		float moonGlow = pow(max(0.0, 1.0 - length(uv - vec2(0.5, 0.16)) * 1.2), 2.0);
		float waterBand = smoothstep(0.52, 0.95, uv.y);
		float ripple = 0.5 + 0.5 * sin(uv.x * 28.0 + uTime * 1.8) * sin(uv.y * 18.0 - uTime * 1.1);
		col += vec3(0.32, 0.72, 0.92) * (moonGlow * 0.075 + waterBand * ripple * 0.032) * uIntensity;
		col = mix(col, col * vec3(0.86, 0.94, 1.05), vig * 0.35 * uIntensity);
	} else if (uBiome < 2.5) {
		// 2: Tuyet Son - suong bang mat + tinh the lap lanh rat nhe
		float frostRim = vig * 0.24 * uIntensity;
		float sparkle = smoothstep(0.985, 1.0, sin(uv.x * 110.0 + uTime * 1.4) * sin(uv.y * 85.0 - uTime * 0.9));
		col = mix(col, vec3(0.82, 0.93, 1.0), frostRim * 0.42);
		col += vec3(0.85, 0.95, 1.0) * sparkle * 0.07 * uIntensity;
	} else if (uBiome < 3.5) {
		// 3: Ma Vuc - anh than hong am o mep duoi
		float emberGlow = smoothstep(0.45, 1.0, uv.y) * (0.72 + 0.28 * sin(uTime * 2.4));
		col += vec3(0.95, 0.32, 0.08) * (emberGlow * 0.075 + vig * 0.06) * uIntensity;
		col *= mix(1.0, 0.88, vig * 0.48 * uIntensity);
	} else {
		// 4: Thien Gioi - hao quang may vang tien o phia tren
		float cloudAura = pow(max(0.0, 1.0 - uv.y * 1.25), 1.8);
		float breathe = 0.90 + 0.10 * sin(uTime * 1.2);
		col += vec3(1.0, 0.93, 0.72) * cloudAura * breathe * 0.095 * uIntensity;
	}

	// Dong bo sac dem xanh mat + giu am vung sang (khong xam duc) khi doi pha [L]
	float nf = clamp(uNightFactor, 0.0, 1.0);
	if (nf > 0.001) {
		float luma = dot(col, vec3(0.299, 0.587, 0.114));
		float warmth = clamp((col.r - col.b) * 1.35 + max(0.0, luma - 0.62) * 0.9, 0.0, 1.0);
		vec3 moonTint = vec3(0.76, 0.87, 1.08);
		vec3 warmGlow = vec3(1.06, 0.98, 0.88);
		vec3 nightGrade = mix(col * moonTint, col * warmGlow, warmth * 0.72);
		col = mix(col, nightGrade, nf * 0.58 * uIntensity);
	}

	gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

let _BattlePostFXClass = null
let _WorldPostFXClass = null

function createPostFXClasses() {
	if (_BattlePostFXClass && _WorldPostFXClass) return true
	const Base = Phaser?.Renderer?.WebGL?.Pipelines?.PostFXPipeline
	if (!Base) return false

	_BattlePostFXClass = class BattlePostFXPipeline extends Base {
		constructor(game) {
			super({
				game,
				name: BATTLE_POSTFX_KEY,
				fragShader: BATTLE_FRAG_SHADER,
			})
			this._time = 0
			this._lastNow = 0
			this._intensity = 1.0
			this._chroma = 0
			this._shockTime = 0
			this._shockAmp = 0
			this._shockCx = 0.5
			this._shockCy = 0.5
			this._lowHp = 0
			this._rageGlow = 0
			this._bossCharge = 0
			this._nightFactor = 0.0
		}

		setIntensity(v) {
			this._intensity = Phaser.Math.Clamp(Number(v) || 0, 0, 1)
		}

		setNightFactor(v) {
			this._nightFactor = Phaser.Math.Clamp(Number(v) || 0, 0, 1)
		}

		triggerImpact({ chroma = 0.5, shockAmp = 0.01, cx = 0.5, cy = 0.5 } = {}) {
			this._chroma = Math.max(this._chroma, Phaser.Math.Clamp(chroma, 0, 1))
			if (shockAmp > 0) {
				this._shockAmp = Math.max(this._shockAmp, Phaser.Math.Clamp(shockAmp, 0, 0.02))
				this._shockTime = 0.01
				this._shockCx = Phaser.Math.Clamp(cx, 0.08, 0.92)
				this._shockCy = Phaser.Math.Clamp(cy, 0.08, 0.92)
			}
		}

		setMoodState({ lowHp = 0, rageGlow = 0, bossCharge = 0 } = {}) {
			this._lowHp = Phaser.Math.Clamp(lowHp, 0, 1)
			this._rageGlow = Phaser.Math.Clamp(rageGlow, 0, 1)
			this._bossCharge = Phaser.Math.Clamp(bossCharge, 0, 1)
		}

		resetEffects() {
			this._chroma = 0
			this._shockTime = 0
			this._shockAmp = 0
			this._lowHp = 0
			this._rageGlow = 0
			this._bossCharge = 0
		}

		onPreRender() {
			const now = (typeof performance !== 'undefined' ? performance.now() : Date.now())
			const dt = this._lastNow ? Math.min(0.05, Math.max(0.001, (now - this._lastNow) / 1000)) : 0.016
			this._lastNow = now
			this._time = (this._time + dt) % 3600.0

			if (this._chroma > 0) {
				this._chroma = Math.max(0, this._chroma - dt * 3.8)
			}
			if (this._shockTime > 0) {
				this._shockTime += dt * 2.5
				if (this._shockTime >= 1) {
					this._shockTime = 0
					this._shockAmp = 0
				}
			}

			this.set1f('uTime', this._time)
			this.set1f('uIntensity', this._intensity)
			this.set1f('uChroma', this._chroma)
			this.set1f('uShockTime', this._shockTime)
			this.set1f('uShockAmp', this._shockAmp)
			this.set2f('uShockCenter', this._shockCx, this._shockCy)
			this.set1f('uLowHp', this._lowHp)
			this.set1f('uRageGlow', this._rageGlow)
			this.set1f('uBossCharge', this._bossCharge)
			this.set1f('uNightFactor', this._nightFactor)
		}
	}

	_WorldPostFXClass = class WorldBiomePostFXPipeline extends Base {
		constructor(game) {
			super({
				game,
				name: WORLD_POSTFX_KEY,
				fragShader: WORLD_FRAG_SHADER,
			})
			this._time = 0
			this._lastNow = 0
			this._intensity = 1.0
			this._biome = 0
			this._allowDistort = 1.0
			this._nightFactor = 0.0
		}

		setIntensity(v) {
			this._intensity = Phaser.Math.Clamp(Number(v) || 0, 0, 1)
		}

		setBiome(zoneKeyOrId) {
			this._biome = typeof zoneKeyOrId === 'number' ? zoneKeyOrId : resolveBiomeShaderId(zoneKeyOrId)
		}

		setAllowDistort(allow) {
			this._allowDistort = allow ? 1.0 : 0.0
		}

		setNightFactor(v) {
			this._nightFactor = Phaser.Math.Clamp(Number(v) || 0, 0, 1)
		}

		onPreRender() {
			const now = (typeof performance !== 'undefined' ? performance.now() : Date.now())
			const dt = this._lastNow ? Math.min(0.05, Math.max(0.001, (now - this._lastNow) / 1000)) : 0.016
			this._lastNow = now
			this._time = (this._time + dt) % 3600.0

			this.set1f('uTime', this._time)
			this.set1f('uIntensity', this._intensity)
			this.set1f('uBiome', this._biome)
			this.set1f('uAllowDistort', this._allowDistort)
			this.set1f('uNightFactor', this._nightFactor)
		}
	}

	return true
}

export function isWebGLGame(game) {
	return Boolean(game?.renderer && game.renderer.type === Phaser.WEBGL && game.renderer.pipelines?.addPostPipeline)
}

export function registerGamePostPipelines(game) {
	const doRegister = () => {
		if (!isWebGLGame(game)) return false
		if (!createPostFXClasses()) return false
		try {
			const pm = game.renderer.pipelines
			if (!pm.postPipelineClasses?.has(BATTLE_POSTFX_KEY)) {
				pm.addPostPipeline(BATTLE_POSTFX_KEY, _BattlePostFXClass)
			}
			if (!pm.postPipelineClasses?.has(WORLD_POSTFX_KEY)) {
				pm.addPostPipeline(WORLD_POSTFX_KEY, _WorldPostFXClass)
			}
			return true
		} catch (err) {
			console.warn('[PostFX] Không thể đăng ký WebGL shader, chạy chế độ thường:', err)
			return false
		}
	}
	if (isWebGLGame(game)) return doRegister()
	if (game?.events?.once) game.events.once('ready', doRegister)
	return false
}

function getCameraPipeline(cam, key) {
	if (!cam?.getPostPipeline) return null
	const p = cam.getPostPipeline(key)
	if (Array.isArray(p)) return p[0] || null
	return p || null
}

function removeCameraPipeline(cam, key) {
	if (!cam?.removePostPipeline) return
	try {
		cam.removePostPipeline(key)
	} catch { /* ignore */ }
}

export function attachBattlePostFX(scene) {
	const noop = {
		active: false,
		triggerImpact() {},
		setMoodState() {},
		setTimePhase() {},
		syncQuality() {},
		reset() {},
		detach() {},
	}
	if (!scene || !isWebGLGame(scene.game)) return noop
	registerGamePostPipelines(scene.game)

	let pipeline = null
	let detached = false

	const syncQuality = (settingsOverride) => {
		if (detached) return
		const cam = scene.cameras?.main
		if (!cam) return
		const st = settingsOverride || loadGameSettings()
		const intensity = getQualityIntensity(st.graphicsQuality)
		if (intensity <= 0) {
			removeCameraPipeline(cam, BATTLE_POSTFX_KEY)
			pipeline = null
			return
		}
		try {
			pipeline = getCameraPipeline(cam, BATTLE_POSTFX_KEY)
			if (!pipeline) {
				cam.setPostPipeline(BATTLE_POSTFX_KEY)
				pipeline = getCameraPipeline(cam, BATTLE_POSTFX_KEY)
			}
			if (pipeline) pipeline.setIntensity(intensity)
		} catch (err) {
			console.warn('[PostFX] Tắt BattlePostFX do lỗi WebGL:', err)
			pipeline = null
		}
	}

	const onSettings = (ev) => syncQuality(ev?.detail)
	if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', onSettings)
	syncQuality()

	const detach = () => {
		if (detached) return
		detached = true
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', onSettings)
		pipeline?.resetEffects?.()
		removeCameraPipeline(scene.cameras?.main, BATTLE_POSTFX_KEY)
		pipeline = null
	}
	scene.events?.once('shutdown', detach)

	return {
		get active() { return Boolean(pipeline) },
		triggerImpact({ chroma = 0.5, shockAmp = 0.01, cx = 0.5, cy = 0.5 } = {}) {
			if (!pipeline) return
			const st = loadGameSettings()
			const factor = st.reduceShake ? 0.25 : 1.0
			pipeline.triggerImpact({
				chroma: chroma * factor,
				shockAmp: shockAmp * factor,
				cx,
				cy,
			})
		},
		setMoodState(mood) {
			if (!pipeline) return
			pipeline.setMoodState(mood)
		},
		setTimePhase(phaseKey) {
			if (!pipeline) return
			pipeline.setNightFactor?.(resolveTimePhaseNightFactor(phaseKey))
		},
		syncQuality,
		reset() {
			pipeline?.resetEffects?.()
		},
		detach,
	}
}

export function resolveTimePhaseNightFactor(phaseKey) {
	if (phaseKey === 'night') return 1.0
	if (phaseKey === 'sunset' || phaseKey === 'afternoon' || phaseKey === 'dusk') return 0.4
	return 0.0
}

export function attachWorldPostFX(scene, zoneKey) {
	const noop = {
		active: false,
		setZone() {},
		setTimePhase() {},
		syncQuality() {},
		detach() {},
	}
	if (!scene || !isWebGLGame(scene.game)) return noop
	registerGamePostPipelines(scene.game)

	let pipeline = null
	let currentZone = zoneKey
	let currentNightFactor = 0.0
	let detached = false

	const syncQuality = (settingsOverride) => {
		if (detached) return
		const cam = scene.cameras?.main
		if (!cam) return
		const st = settingsOverride || loadGameSettings()
		const intensity = getQualityIntensity(st.graphicsQuality)
		if (intensity <= 0) {
			removeCameraPipeline(cam, WORLD_POSTFX_KEY)
			pipeline = null
			return
		}
		try {
			pipeline = getCameraPipeline(cam, WORLD_POSTFX_KEY)
			if (!pipeline) {
				cam.setPostPipeline(WORLD_POSTFX_KEY)
				pipeline = getCameraPipeline(cam, WORLD_POSTFX_KEY)
			}
			if (pipeline) {
				pipeline.setIntensity(intensity)
				pipeline.setBiome(currentZone)
				pipeline.setAllowDistort(!st.reduceShake)
				pipeline.setNightFactor(currentNightFactor)
			}
		} catch (err) {
			console.warn('[PostFX] Tắt WorldBiomePostFX do lỗi WebGL:', err)
			pipeline = null
		}
	}

	const onSettings = (ev) => syncQuality(ev?.detail)
	if (typeof window !== 'undefined') window.addEventListener('kktv:settings-changed', onSettings)
	syncQuality()

	const detach = () => {
		if (detached) return
		detached = true
		if (typeof window !== 'undefined') window.removeEventListener('kktv:settings-changed', onSettings)
		removeCameraPipeline(scene.cameras?.main, WORLD_POSTFX_KEY)
		pipeline = null
	}
	scene.events?.once('shutdown', detach)

	return {
		get active() { return Boolean(pipeline) },
		setZone(nextZone) {
			currentZone = nextZone
			pipeline?.setBiome?.(nextZone)
		},
		setTimePhase(phaseKey) {
			currentNightFactor = resolveTimePhaseNightFactor(phaseKey)
			pipeline?.setNightFactor?.(currentNightFactor)
		},
		syncQuality,
		detach,
	}
}
