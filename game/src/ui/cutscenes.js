// Cutscene & Intro Storyboard system (M5, M5b, M12 — Mục 3.5, 3.6 & Chương 16)
// Hỗ trợ phát video .webm/.mp4 (<5MB) nếu có trong public/assets/video/, tự động fallback
// sang Animated Storyboard Cutscene (HTML/CSS + hạt chữ cổ + zoom/pan) không bao giờ lỗi!

const STORY_KEY = 'kktv_story_v1'

export const ZONE_INTRO_SCENES = {
	lang_khoi_dau: {
		title: 'Mở Đầu · Làng Khởi Đầu',
		bg: 'assets/maps/arenas/lkd_stage_hd.webp',
		video: 'assets/video/zone_lang_khoi_dau.mp4',
		accent: '#D9A441',
		lines: [
			'Bình minh rọi xuống mái tranh, cối xay nước và rặng đào nở rộ.',
			'Từ ngôi làng yên bình này, hành trình tìm lại Cổ Ngữ bắt đầu!',
		],
	},
	son_mon: {
		title: 'Chương 0 · Sơn Môn',
		bg: 'assets/maps/backgrounds/son_mon_bg.webp',
		video: 'assets/video/zone_son_mon.mp4',
		accent: '#F3D37A',
		lines: [
			'Cổng đá Sơn Môn sừng sững giữa biển mây và tiếng chuông sớm.',
			'Vượt qua bậc đá cổ để chứng minh bản lĩnh trước Hộ Pháp!',
		],
	},
	truc_lam: {
		title: 'Chương 1 · Làng Không Tên',
		bg: 'assets/maps/backgrounds/truc_lam_bg.webp',
		video: 'assets/video/zone_truc_lam.mp4',
		accent: '#4F7D4A',
		lines: [
			'Ngôi làng này đã quên tên của chính mình.',
			'Những bảng hiệu ngoài giếng đá đều hóa trắng… hãy tìm lại chữ đầu tiên!',
		],
	},
	tang_kinh_cac: {
		title: 'Chương 2 · Sách Rỗng',
		bg: 'assets/maps/backgrounds/tang_kinh_cac_bg.webp',
		video: 'assets/video/zone_ho_nguyet.mp4',
		accent: '#38BDF8',
		lines: [
			'Vạn quyển kinh soi bóng dưới ánh trăng Hồ Nguyệt.',
			'Tàng Kinh Hộ Pháp chỉ mở lối cho kẻ đọc thông Cổ Ngữ.',
		],
	},
	tuyet_son: {
		title: 'Chương 3 · Lời Bị Đóng Băng',
		bg: 'assets/maps/backgrounds/tuyet_son_bg.webp',
		video: 'assets/video/zone_tuyet_son.mp4',
		accent: '#6FB7D6',
		lines: [
			'Ở đây, lời nói ra liền hóa băng.',
			'Hãy lắng nghe từng âm tiết xuyên qua gió tuyết để đánh thức Đỉnh Long.',
		],
	},
	ma_vuc: {
		title: 'Chương 4 · Chữ Bị Bẻ Cong',
		bg: 'assets/maps/backgrounds/ma_vuc_bg.webp',
		video: 'assets/video/zone_ma_vuc.mp4',
		accent: '#E2521F',
		lines: [
			'Mỗi câu nói đều bị bẻ ngược nghĩa.',
			'Phía sau ánh lửa Ma Long là sự thật về Sư phụ Huyền Chân.',
		],
	},
	thien_gioi: {
		title: 'Chương 5 · Trang Cuối',
		bg: 'assets/maps/backgrounds/thien_gioi_bg.webp',
		video: 'assets/video/zone_thien_gioi.mp4',
		accent: '#D9A441',
		lines: [
			'Cuốn Sổ Trời chỉ còn một trang.',
			'Cổ Ngữ Thần Long đang chờ ngươi viết lại thiên đạo!',
		],
	},
}

const INTRO_SLIDES = [
	{
		id: 'c1',
		durationMs: 8400,
		bg: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 55%,#312e81 100%)',
		art: 'assets/ui/cg_intro_study.webp',
		video: 'assets/video/intro_1_study.mp4',
		caption: 'Ngươi có nhớ từ đầu tiên mình từng học không?',
		sub: 'Đêm khuya trong phòng học, quyển sách tiếng Anh bỗng phát sáng rực rỡ…',
		glyphs: ['WORD', 'LIGHT', 'SWORD', 'WIND', 'HOPE', 'BOOK'],
	},
	{
		id: 'c2',
		durationMs: 8400,
		bg: 'radial-gradient(circle at center,#fef08a 0%,#d97706 32%,#1e1b4b 82%)',
		art: 'assets/ui/cg_intro_beam.webp',
		video: 'assets/video/intro_2_beam.mp4',
		caption: 'Khi thế giới này mất đi chữ viết, mọi thứ đều hóa hư vô…',
		sub: 'Một luồng linh quang trắng vàng cuốn theo hàng vạn Cổ Ngữ xuyên không.',
		glyphs: ['FIRE', 'ICE', 'SKY', 'SOUL', 'TRUTH', 'PATH'],
	},
	{
		id: 'c3',
		durationMs: 8400,
		bg: 'linear-gradient(160deg,#1B1E2B 0%,#3b0764 48%,#450a0a 100%)',
		art: 'assets/ui/cg_intro_votu.webp',
		video: 'assets/video/intro_3_votu.mp4',
		caption: 'Kẻ mang tên Vô Tự đang xóa sạch Cổ Ngữ khỏi thế gian.',
		sub: 'Qua năm vùng đất, bảng hiệu hóa trắng, kinh sách rỗng không…',
		glyphs: ['???', '∅', 'SILENCE', 'FADE', 'VOID', 'LOST'],
	},
	{
		id: 'c4',
		durationMs: 5500,
		bg: 'linear-gradient(180deg,#1e3a5f 0%,#1B1E2B 100%)',
		art: 'assets/maps/backgrounds/son_mon_bg.webp',
		caption: 'Huyền Chân: “Tỉnh rồi à. Đọc thử tấm bảng kia xem.”',
		sub: 'Bậc đá Sơn Môn hiện ra trước mắt — tấm bảng gỗ vẫn còn nhòe chữ.',
		glyphs: ['SWORD', 'S_O_D', 'SW__D'],
	},
]

function loadStoryState() {
	try {
		const raw = JSON.parse(localStorage.getItem(STORY_KEY) || '{}')
		return {
			introSeen: Boolean(raw.introSeen),
			seenZoneIntros: raw.seenZoneIntros && typeof raw.seenZoneIntros === 'object' ? raw.seenZoneIntros : {},
			seenMonsters: raw.seenMonsters && typeof raw.seenMonsters === 'object' ? raw.seenMonsters : {},
			openedChests: raw.openedChests && typeof raw.openedChests === 'object' ? raw.openedChests : {},
			endlessPlusUnlocked: Boolean(raw.endlessPlusUnlocked),
			endingSeen: Boolean(raw.endingSeen),
			unlockedFeatures: raw.unlockedFeatures && typeof raw.unlockedFeatures === 'object' ? raw.unlockedFeatures : {},
			visitedSubzones: raw.visitedSubzones && typeof raw.visitedSubzones === 'object' ? raw.visitedSubzones : {},
			unlockedWaypoints: raw.unlockedWaypoints && typeof raw.unlockedWaypoints === 'object' ? { son_mon: true, sm_plaza: true, ...raw.unlockedWaypoints } : { son_mon: true, sm_plaza: true },
			discoveredSecrets: raw.discoveredSecrets && typeof raw.discoveredSecrets === 'object' ? raw.discoveredSecrets : {},
			activatedViewpoints: raw.activatedViewpoints && typeof raw.activatedViewpoints === 'object' ? raw.activatedViewpoints : {},
			foundLostItems: raw.foundLostItems && typeof raw.foundLostItems === 'object' ? raw.foundLostItems : {},
			metNpcs: raw.metNpcs && typeof raw.metNpcs === 'object' ? raw.metNpcs : {},
			collectedResources: raw.collectedResources && typeof raw.collectedResources === 'object' ? raw.collectedResources : {},
			solvedRunes: raw.solvedRunes && typeof raw.solvedRunes === 'object' ? raw.solvedRunes : {},
		}
	} catch {
		return {
			introSeen: false,
			seenZoneIntros: {},
			seenMonsters: {},
			openedChests: {},
			endlessPlusUnlocked: false,
			endingSeen: false,
			unlockedFeatures: {},
			visitedSubzones: {},
			unlockedWaypoints: { son_mon: true, sm_plaza: true },
			discoveredSecrets: {},
			activatedViewpoints: {},
			foundLostItems: {},
			metNpcs: {},
			collectedResources: {},
			solvedRunes: {},
		}
	}
}

let storyState = loadStoryState()

function saveStoryState() {
	try {
		localStorage.setItem(STORY_KEY, JSON.stringify(storyState))
	} catch { /* ignore */ }
}

export const storyProgress = {
	isIntroSeen: () => storyState.introSeen,
	markIntroSeen() {
		storyState.introSeen = true
		saveStoryState()
	},
	hasSeenZoneIntro: (z) => Boolean(storyState.seenZoneIntros[z]),
	markZoneIntroSeen(z) {
		storyState.seenZoneIntros[z] = true
		saveStoryState()
	},
	markMonsterSeen(id) {
		if (!id) return
		storyState.seenMonsters[id] = true
		saveStoryState()
	},
	isMonsterSeen(id) {
		return Boolean(storyState.seenMonsters[id])
	},
	isChestOpened: (id) => Boolean(storyState.openedChests[id]),
	markChestOpened(id) {
		storyState.openedChests[id] = true
		saveStoryState()
	},
	isEndlessPlusUnlocked: () => storyState.endlessPlusUnlocked,
	unlockEndlessPlus() {
		storyState.endlessPlusUnlocked = true
		storyState.endingSeen = true
		saveStoryState()
	},
	isFeatureUnlocked(name) {
		// Giữ mở toàn bộ cho người chơi cũ đã có cấp > 1
		try {
			const rpg = JSON.parse(localStorage.getItem('kktv_rpg_v1') || '{}')
			if (Number(rpg.level || 1) > 1 || Number(rpg.xp || 0) > 0) return true
		} catch { /* ignore */ }
		return Boolean(storyState.unlockedFeatures[name])
	},
	unlockFeature(name) {
		storyState.unlockedFeatures[name] = true
		saveStoryState()
	},
	isSubzoneVisited: (id) => Boolean(storyState.visitedSubzones?.[id]),
	markSubzoneVisited(id) {
		if (!id) return
		if (!storyState.visitedSubzones) storyState.visitedSubzones = {}
		if (storyState.visitedSubzones[id]) return
		storyState.visitedSubzones[id] = true
		saveStoryState()
	},
	isWaypointUnlocked: (id) => id === 'lang_khoi_dau' || id === 'son_mon' || id === 'sm_plaza' || Boolean(storyState.unlockedWaypoints?.[id]),
	unlockWaypoint(id) {
		if (!id) return false
		if (!storyState.unlockedWaypoints) storyState.unlockedWaypoints = { son_mon: true, sm_plaza: true }
		if (storyState.unlockedWaypoints[id]) return false
		storyState.unlockedWaypoints[id] = true
		saveStoryState()
		return true
	},
	isSecretDiscovered: (id) => Boolean(storyState.discoveredSecrets?.[id]),
	markSecretDiscovered(id) {
		if (!id) return
		if (!storyState.discoveredSecrets) storyState.discoveredSecrets = {}
		storyState.discoveredSecrets[id] = true
		saveStoryState()
	},
	isViewpointActivated: (id) => Boolean(storyState.activatedViewpoints?.[id]),
	markViewpointActivated(id) {
		if (!id) return
		if (!storyState.activatedViewpoints) storyState.activatedViewpoints = {}
		storyState.activatedViewpoints[id] = true
		saveStoryState()
	},
	isLostItemFound: (id) => Boolean(storyState.foundLostItems?.[id]),
	markLostItemFound(id) {
		if (!id) return
		if (!storyState.foundLostItems) storyState.foundLostItems = {}
		storyState.foundLostItems[id] = true
		saveStoryState()
	},
	isNpcMet: (id) => Boolean(storyState.metNpcs?.[id]),
	markNpcMet(id) {
		if (!id) return
		if (!storyState.metNpcs) storyState.metNpcs = {}
		if (storyState.metNpcs[id]) return
		storyState.metNpcs[id] = true
		saveStoryState()
	},
	markResourceCollected(id) {
		if (!id) return
		if (!storyState.collectedResources) storyState.collectedResources = {}
		storyState.collectedResources[id] = (storyState.collectedResources[id] || 0) + 1
		saveStoryState()
	},
	isResourceCollected: (id) => Boolean(storyState.collectedResources?.[id]),
	isRuneSolved: (id) => Boolean(storyState.solvedRunes?.[id]),
	markRuneSolved(id) {
		if (!id) return
		if (!storyState.solvedRunes) storyState.solvedRunes = {}
		storyState.solvedRunes[id] = true
		saveStoryState()
	},
	getZoneExplorationStats(pts = [], resources = [], npcs = []) {
		const chests = pts.filter((p) => p.type === 'secret_chest')
		const runes = pts.filter((p) => p.type === 'stele_rune' || p.type === 'ruin')
		const secrets = pts.filter((p) => p.type === 'cave' || p.type === 'secret_realm' || p.type === 'viewpoint' || p.type === 'lost_item')
		return {
			chestsDone: chests.filter((c) => storyState.openedChests?.[c.id] || storyState.discoveredSecrets?.[c.id]).length,
			chestsTotal: chests.length,
			runesDone: runes.filter((r) => storyState.solvedRunes?.[r.id]).length,
			runesTotal: runes.length,
			secretsDone: secrets.filter((s) => storyState.discoveredSecrets?.[s.id] || storyState.activatedViewpoints?.[s.id] || storyState.foundLostItems?.[s.id]).length,
			secretsTotal: secrets.length,
			resDone: resources.filter((r) => storyState.collectedResources?.[r.id]).length,
			resTotal: resources.length,
			npcsDone: npcs.filter((n) => storyState.metNpcs?.[n.id]).length,
			npcsTotal: npcs.length,
		}
	},
}

function ensureCutsceneStyles() {
	if (document.getElementById('kktv-cutscene-style')) return
	const st = document.createElement('style')
	st.id = 'kktv-cutscene-style'
	st.textContent = `
		@keyframes csKenBurns { from { transform: scale(1.0); } to { transform: scale(1.12); } }
		@keyframes csFloatGlyph { 0% { opacity: 0; transform: translateY(32px) scale(0.9); } 30% { opacity: 0.78; } 100% { opacity: 0; transform: translateY(-110px) scale(1.15); } }
		.cs-overlay { position: fixed; inset: 0; z-index: 12000; background: #0d1018; color: #F6EFD9; font-family: "Noto Serif", Georgia, serif; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; overflow: hidden; }
		.cs-bg { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0.78; animation: csKenBurns 8s ease-out forwards; }
		.cs-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; opacity: 0; transition: opacity .45s ease; pointer-events: none; }
		.cs-video.ready { opacity: 0.94; }
		.cs-glyph { position: absolute; z-index: 2; font-weight: 700; color: #fef08a; text-shadow: 0 0 18px rgba(201,162,75,0.85); pointer-events: none; animation: csFloatGlyph 4.6s ease-out infinite; }
		.cs-top-bar { position: absolute; top: 18px; right: 22px; z-index: 6; display: flex; gap: 10px; align-items: center; }
		.cs-skip { min-width: 112px; min-height: 42px; padding: 0 14px; background: rgba(27,30,43,0.92); color: #F6EFD9; border: 2px solid #C9A24B; border-radius: 10px; font-size: 14.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
		.cs-skip:hover { background: #C9A24B; color: #1B1E2B; }
		.cs-box { position: relative; z-index: 4; width: min(860px, 92vw); margin-bottom: 42px; padding: 20px 26px; background: rgba(27,30,43,0.92); border: 2px solid #C9A24B; border-radius: 14px; box-shadow: 0 20px 56px rgba(0,0,0,0.65); text-align: center; }
		.cs-title { font-size: 20px; font-weight: 700; color: #fef08a; margin-bottom: 8px; }
		.cs-line { font-size: 18px; line-height: 1.5; color: #F6EFD9; }
		.cs-sub { font-size: 15px; color: #cbd5e1; margin-top: 6px; }
		.cs-btn-row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 14px; }
		.cs-btn { min-width: 120px; min-height: 44px; padding: 8px 18px; background: #262c40; color: #F6EFD9; border: 1.8px solid #C9A24B; border-radius: 10px; font-size: 16px; font-weight: 700; cursor: pointer; font-family: inherit; }
		.cs-btn:hover { background: #C9A24B; color: #1B1E2B; }
		.cs-btn.ok { background: #14532d; border-color: #86efac; color: #dcfce7; }
		.cs-btn.bad { background: #7f1d1d; border-color: #fca5a5; color: #fee2e2; }
	`
	document.head.appendChild(st)
}

let cutsceneMuted = true

function attachCutsceneVideo(el, src, poster, { loop = false, onEnded = null } = {}) {
	if (!src) return null
	const vid = document.createElement('video')
	vid.className = 'cs-video'
	vid.src = src
	if (poster) vid.poster = poster
	vid.autoplay = true
	vid.playsInline = true
	vid.muted = cutsceneMuted
	vid.loop = loop
	vid.preload = 'auto'
	const reveal = () => vid.classList.add('ready')
	vid.addEventListener('loadeddata', reveal, { once: true })
	vid.addEventListener('playing', reveal, { once: true })
	vid.addEventListener('error', () => {
		vid.classList.remove('ready')
		vid.remove()
	}, { once: true })
	if (onEnded) vid.addEventListener('ended', onEnded, { once: true })
	el.prepend(vid)
	const p = vid.play?.()
	if (p && typeof p.catch === 'function') p.catch(() => {})
	return vid
}

function disposeVideo(vid) {
	if (!vid) return
	try {
		vid.pause?.()
		vid.removeAttribute?.('src')
		vid.load?.()
	} catch { /* ignore */ }
	vid.remove?.()
}

export function playIntroCutscene(onDone, { forceReplay = false } = {}) {
	if (!forceReplay && storyState.introSeen) {
		onDone?.()
		return
	}
	ensureCutsceneStyles()
	document.getElementById('kktv-cutscene')?.remove()
	const el = document.createElement('div')
	el.id = 'kktv-cutscene'
	el.className = 'cs-overlay'
	el.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	let idx = 0
	let timer = null
	let activeVid = null
	let closed = false

	const finish = () => {
		if (closed) return
		closed = true
		if (timer) clearTimeout(timer)
		disposeVideo(activeVid)
		activeVid = null
		window.removeEventListener('keydown', onKey)
		el.remove()
		storyProgress.markIntroSeen()
		onDone?.()
	}
	const onKey = (ev) => {
		if (ev.key === 'Escape') finish()
	}
	window.addEventListener('keydown', onKey)

	const renderSlide = () => {
		if (closed) return
		disposeVideo(activeVid)
		activeVid = null
		if (idx >= INTRO_SLIDES.length) return renderFirstQuestion()
		const s = INTRO_SLIDES[idx]
		el.style.background = s.bg
		el.innerHTML = `
			<div class="cs-bg" style="background-image:url('${s.art}')"></div>
			<div class="cs-top-bar">
				${s.video ? `<button class="cs-skip" id="cs-mute-btn">${cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'}</button>` : ''}
				<button class="cs-skip" id="cs-skip-btn">Bỏ qua ⏭</button>
			</div>
			${(s.glyphs || [])
				.map(
					(g, i) =>
						`<div class="cs-glyph" style="left:${12 + ((i * 15) % 76)}%;top:${48 + (i % 3) * 10}%;font-size:${20 + (i % 3) * 8}px;animation-delay:${i * 0.45}s">${g}</div>`
				)
				.join('')}
			<div class="cs-box">
				<div class="cs-title">Ký Ức Chuyển Sinh (${idx + 1}/5)</div>
				<div class="cs-line">${s.caption}</div>
				<div class="cs-sub">${s.sub}</div>
				<div class="cs-btn-row">
					<button class="cs-btn" id="cs-next-btn">Tiếp ▸</button>
				</div>
			</div>
		`
		const advanceSlide = () => {
			if (timer) clearTimeout(timer)
			idx++
			renderSlide()
		}
		if (s.video) {
			activeVid = attachCutsceneVideo(el, s.video, s.art, { loop: false })
			const muteBtn = el.querySelector('#cs-mute-btn')
			muteBtn?.addEventListener('click', (ev) => {
				ev.stopPropagation()
				cutsceneMuted = !cutsceneMuted
				if (activeVid) activeVid.muted = cutsceneMuted
				muteBtn.textContent = cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'
			})
		}
		el.querySelector('#cs-skip-btn').onclick = (ev) => { ev.stopPropagation(); finish() }
		el.querySelector('#cs-next-btn').onclick = (ev) => { ev.stopPropagation(); advanceSlide() }
		timer = setTimeout(advanceSlide, s.durationMs)
	}

	// Cảnh 5 tương tác: câu hỏi đầu tiên cực dễ ("sword" = ?)
	const renderFirstQuestion = () => {
		el.style.background = 'linear-gradient(180deg,#1e3a5f 0%,#1B1E2B 100%)'
		el.innerHTML = `
			<div class="cs-bg" style="background-image:url('assets/maps/backgrounds/son_mon_bg.webp');opacity:0.55"></div>
			<div class="cs-top-bar"><button class="cs-skip" id="cs-skip-btn">Bỏ qua ⏭</button></div>
			<div class="cs-box">
				<div class="cs-title">Cổ Ngữ Đầu Tiên (5/5) · Tấm bảng gỗ nhòe chữ</div>
				<div class="cs-line">Huyền Chân: “Đọc thử xem — <strong style="color:#fef08a">sword</strong> có nghĩa là gì?”</div>
				<div class="cs-btn-row" id="cs-q-btns">
					<button class="cs-btn" data-ok="1">Thanh kiếm</button>
					<button class="cs-btn" data-ok="0">Quyển sách</button>
					<button class="cs-btn" data-ok="0">Cây trúc</button>
					<button class="cs-btn" data-ok="0">Ngọn gió</button>
				</div>
				<div class="cs-sub" id="cs-q-fb"></div>
			</div>
		`
		el.querySelector('#cs-skip-btn').onclick = finish
		const fb = el.querySelector('#cs-q-fb')
		el.querySelectorAll('#cs-q-btns .cs-btn').forEach((btn) => {
			btn.onclick = () => {
				if (btn.dataset.ok === '1') {
					btn.classList.add('ok')
					fb.innerHTML = '✨ Tấm bảng sáng rực chữ <strong>SWORD</strong>! “Mỗi chữ ngươi lấy lại là một phần sức mạnh. Hãy xuống Làng Trúc!”'
					setTimeout(finish, 1200)
				} else {
					btn.classList.add('bad')
					fb.textContent = 'Thử lại nhé — gợi ý: vũ khí của Kiếm Khách!'
				}
			}
		})
	}

	document.body.appendChild(el)
	renderSlide()
}

export function playZoneIntroCutscene(zoneKey, onDone, { forceReplay = false } = {}) {
	const resolvedKey = zoneKey === 'ho_nguyet' ? 'tang_kinh_cac' : zoneKey
	const info = ZONE_INTRO_SCENES[resolvedKey]
	if (!info || (!forceReplay && storyProgress.hasSeenZoneIntro(resolvedKey))) {
		onDone?.()
		return
	}
	ensureCutsceneStyles()
	document.getElementById('kktv-cutscene')?.remove()
	const el = document.createElement('div')
	el.id = 'kktv-cutscene'
	el.className = 'cs-overlay'
	el.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	el.innerHTML = `
		<div class="cs-bg" style="background-image:url('${info.bg}');opacity:0.62"></div>
		<div class="cs-top-bar">
			${info.video ? `<button class="cs-skip" id="cs-mute-btn">${cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'}</button>` : ''}
			<button class="cs-skip" id="cs-skip-btn">Bỏ qua ⏭</button>
		</div>
		<div class="cs-box" style="border-color:${info.accent}">
			<div class="cs-title">${info.title}</div>
			<div class="cs-line">${info.lines[0]}</div>
			<div class="cs-sub">${info.lines[1]}</div>
		</div>
	`
	const zVid = info.video ? attachCutsceneVideo(el, info.video, info.bg, { loop: false }) : null
	const muteBtn = el.querySelector('#cs-mute-btn')
	muteBtn?.addEventListener('click', (ev) => {
		ev.stopPropagation()
		cutsceneMuted = !cutsceneMuted
		if (zVid) zVid.muted = cutsceneMuted
		muteBtn.textContent = cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'
	})
	let closed = false
	const finish = () => {
		if (closed) return
		closed = true
		clearTimeout(timer)
		disposeVideo(zVid)
		window.removeEventListener('keydown', onKey)
		el.remove()
		storyProgress.markZoneIntroSeen(resolvedKey)
		onDone?.()
	}
	const onKey = (ev) => {
		if (ev.key === 'Escape') finish()
	}
	window.addEventListener('keydown', onKey)
	el.querySelector('#cs-skip-btn').onclick = (ev) => { ev.stopPropagation(); finish() }
	const timer = setTimeout(finish, info.video ? 8400 : 5600)
	document.body.appendChild(el)
}

export function playEndingCutscene(stats = {}, onDone) {
	ensureCutsceneStyles()
	document.getElementById('kktv-cutscene')?.remove()
	storyProgress.unlockEndlessPlus()
	const el = document.createElement('div')
	el.id = 'kktv-cutscene'
	el.className = 'cs-overlay'
	el.addEventListener('pointerdown', (ev) => ev.stopPropagation())
	el.innerHTML = `
		<div class="cs-bg" style="background-image:url('assets/ui/cg_ending_sotroi.webp');opacity:0.86"></div>
		<div class="cs-glyph" style="left:22%;top:45%;font-size:30px">SỔ TRỜI</div>
		<div class="cs-glyph" style="left:65%;top:50%;font-size:28px;animation-delay:0.8s">CỔ NGỮ</div>
		<div class="cs-top-bar">
			<button class="cs-skip" id="cs-mute-btn">${cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'}</button>
			<button class="cs-skip" id="cs-skip-btn">Đóng [Esc]</button>
		</div>
		<div class="cs-box" style="border-color:#D9A441">
			<div class="cs-title">✨ Kết Thúc · Cuốn Sổ Trời Sáng Chữ Trở Lại</div>
			<div class="cs-line">Cổ Ngữ đã lan tỏa khắp 6 vùng trời đất. Ngươi đã đánh bại Vô Tự!</div>
			<div class="cs-sub" style="font-size:16px;color:#fef08a;margin-top:10px">
				Từ đã luyện: <strong>${stats.totalWords || 0}</strong> · Câu đúng: <strong>${stats.totalRight || 0}</strong> · Độ chính xác: <strong>${stats.accuracy || 0}%</strong> · Combo cao nhất: <strong>${stats.maxCombo || 0}</strong>
			</div>
			<div class="cs-sub" style="color:#86efac">Đã mở khóa chế độ <strong>♾ Vô Tận+</strong>!</div>
			<div class="cs-btn-row">
				<button class="cs-btn ok" id="cs-end-btn">Tiếp tục hành trình</button>
			</div>
		</div>
	`
	const endVid = attachCutsceneVideo(el, 'assets/video/ending_sotroi.mp4', 'assets/ui/cg_ending_sotroi.webp', { loop: true })
	const muteBtn = el.querySelector('#cs-mute-btn')
	muteBtn?.addEventListener('click', (ev) => {
		ev.stopPropagation()
		cutsceneMuted = !cutsceneMuted
		if (endVid) endVid.muted = cutsceneMuted
		muteBtn.textContent = cutsceneMuted ? '🔇 Bật tiếng' : '🔊 Tắt tiếng'
	})
	const finish = () => {
		disposeVideo(endVid)
		window.removeEventListener('keydown', onKey)
		el.remove()
		onDone?.()
	}
	const onKey = (ev) => {
		if (ev.key === 'Escape') finish()
	}
	window.addEventListener('keydown', onKey)
	el.querySelector('#cs-skip-btn').onclick = (ev) => { ev.stopPropagation(); finish() }
	el.querySelector('#cs-end-btn').onclick = (ev) => { ev.stopPropagation(); finish() }
	document.body.appendChild(el)
}
