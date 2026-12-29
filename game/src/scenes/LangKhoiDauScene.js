import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import { V3_VIDEO_ROSTER } from '../data/monsters.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnActionNpc,
	spawnScenicPatrol,
	spawnPixelfxLoop,
	spawnVillagePet,
	spawnAmbientSmoke,
	spawnAmbientBanner,
	updateScenicScene,
} from './ScenicMapBase.js'
import { INTRO_REINCARNATION } from '../storyData.js'
import quests from '../quests.js'
import storage from '../storage.js'
import { playIntroCutscene } from '../ui/cutscenes.js'
import { openNpcDialogue, closeNpcDialogue } from '../ui/npcDialogue.js'

const MAP = SAMPLE_ASSETS.scenicV3.lang_khoi_dau

// Vùng 1 — Làng Khởi Đầu (chuẩn 1:1 theo lang khoi dau.mp4):
// Làng Khởi Đầu & Sân Võ → Ruộng Bậc Thang & Guồng Nước → Rừng Trúc Phục Kích (Xe Hàng Lật) → Sơn Trại (Boss Thủ Lĩnh Sơn Tặc) → Đường lên Sơn Môn
export default class LangKhoiDauScene extends Phaser.Scene {
	constructor() {
		super('LangKhoiDauScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[LangKhoiDau] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['campfire', 'brazier', 'spirit_flame', 'ripples'],
			v3NpcKeys: ['martial', 'farmer', 'blacksmith', 'tea_vendor', 'fisherman'],
			v3WildKeys: ['wild_boar'],
			v3MobKeys: ['bandit'],
			v3BossKeys: ['bandit_lord'],
			extraSheets: ['su_phu', 'thon_truong', 'tieu_thuong'],
			extraNpcStand: [
				'vil_npc_peddler_s', 'vil_npc_scholar_s', 'vil_npc_soup_vendor_s', 'vil_npc_peach_maiden_s',
				'sm_disc_sword1', 'sm_disc_sword2', 'sm_disc_sweep',
				'tl_npc_bena_s', 'tl_npc_beti_s', 'tl_npc_lukhach_s',
			],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 720
		const sy = this.spawnPos?.y ?? 430

		const solidRects = [
			{ x: 640, y: 0, w: 690, h: 250 },   // Dãy nhà ngói phố chợ
			{ x: 0, y: 0, w: 640, h: 120 },     // Rìa đào trên sân võ
		]
		const waterRects = [
			{ x: 1470, y: 240, w: 1240, h: 480 }, // Mương ruộng guồng nước (chừa cầu gỗ)
		]
		const bridgeRects = [
			{ x: 1640, y: 290, w: 280, h: 210 }, // Cầu gỗ trên
			{ x: 2040, y: 480, w: 320, h: 220 }, // Cầu gỗ dưới
			{ x: 5210, y: 390, w: 320, h: 210 }, // Cầu gỗ cổng Đông sơn trại
		]

		createScenicWorld(this, {
			zoneKey: 'lang_khoi_dau',
			zoneTitle: '🏡 Làng Khởi Đầu',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 260,
			particles: { kind: 'petal', count: 22, vx: [-22, -6], vy: [18, 40] },
			glows: [
				{ x: 515, y: 235, r: 82, color: 0xff8c3a, alpha: 0.25 },
				{ x: 5210, y: 265, r: 95, color: 0x22d3ee, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Làng & Sân Võ', safe: true, x: 720, y: 430, desc: 'Quảng trường võ đường, lò rèn, sạp trà, Học Viện & Sư phụ Huyền Chân.' },
				{ name: 'Ruộng Lúa & Guồng Nước', safe: false, x: 2160, y: 390, desc: 'Nông dân thu hoạch bên 4 guồng nước lớn & đàn lợn rừng.' },
				{ name: 'Rừng Trúc Phục Kích', safe: false, x: 3560, y: 500, desc: 'Xe hàng lật giữa rừng trúc — toán Sơn Tặc mai phục!' },
				{ name: 'Sơn Trại & Cổng Sơn Môn', safe: false, x: 4880, y: 470, desc: 'Trại gỗ Thủ Lĩnh Sơn Tặc & con đường dẫn thẳng lên Sơn Môn.' },
			],
			portals: [
				{ id: 'lkd_to_sm', x: 5640, y: 465, color: 0xfbbf24, label: '⛩ Lên Sơn Môn', prompt: '[E] hoặc Click: Tiến tới Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
			],
		})

		// Hiệu ứng VFX pixel-art thật từ tools/pixelfx-main
		spawnPixelfxLoop(this, 'brazier', 505, 250, { scale: 0.72 })
		spawnPixelfxLoop(this, 'brazier', 845, 515, { scale: 0.62 })
		spawnPixelfxLoop(this, 'campfire', 4745, 395, { scale: 0.85 })
		spawnPixelfxLoop(this, 'campfire', 4865, 555, { scale: 0.82 })
		spawnPixelfxLoop(this, 'spirit_flame', 5210, 290, { scale: 0.95 })
		spawnPixelfxLoop(this, 'ripples', 1840, 495, { scale: 1.1, alpha: 0.7 })
		spawnPixelfxLoop(this, 'ripples', 2280, 665, { scale: 1.15, alpha: 0.7 })

		// Chuẩn làng sống M7+ — chia rõ 4 tiểu khu (Võ Đài / Lò Rèn / Phố Chợ 3 hàng / Bờ Suối & Ruộng Lúa)
		// === KHU 1: VÕ ĐÀI LÀNG (x = 160..400, y = 215..365) ===
		this.master = spawnActionNpc(this, {
			id: 'lkd_master', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân (Sư phụ)', x: 255, y: 220,
			prompt: '[E] hoặc Click: Trò chuyện Sư phụ Huyền Chân',
			onTrigger: () => this.openMasterDialogue(),
		})
		this.questIcon = this.add.sprite(255, 130, 'quest_icons', 0).setScale(0.95).setDepth(350)
		this.tweens.add({ targets: this.questIcon, y: 123, duration: 650, yoyo: true, repeat: -1 })

		// Cặp đệ tử đấu luyện đối mặt nhau trên cùng hàng ngang y=295 + 1 đệ tử luyện chiêu + 1 quét sân
		spawnActionNpc(this, { id: 'lkd_mart_0', key: 'sm_disc_sword2', action: 'martial', x: 175, y: 295, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_mart_1', key: 'sm_disc_sword1', action: 'martial', x: 325, y: 295, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_mart_2', v3Key: 'martial', action: 'martial', x: 190, y: 360, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_sweep', key: 'sm_disc_sweep', action: 'sweep', x: 365, y: 360, flip: true, hideLabel: true })

		// === KHU 2: LÒ RÈN & TRỤC ĐƯỜNG GIỮA LÀNG (x = 480..720) ===
		spawnActionNpc(this, {
			id: 'lkd_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Làng', x: 565, y: 280, flip: false,
			prompt: '[E] hoặc Click: Thợ Rèn — Cửa Hàng & Trang Bị',
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})
		spawnActionNpc(this, {
			id: 'lkd_chief', sheetKey: 'thon_truong', action: 'patrol', dx: 120, duration: 4800,
			name: 'Thôn Trưởng', x: 495, y: 385,
			dialog: 'Chúc con lên đường thuận buồm xuôi gió! Làng luôn chào đón con quay về nghỉ ngơi.',
		})

		// === KHU 3: PHỐ CHỢ QUÁN TRỌ (3 hàng ngang rõ ràng, không chồng chéo!) ===
		// Hàng Bắc (trước sạp đỏ, sạp vàng, hiên thư viện — y = 355..360)
		spawnActionNpc(this, { id: 'lkd_soup', key: 'vil_npc_soup_vendor_s', action: 'vendor', name: 'Quán Phở Sáng', x: 840, y: 355, dialog: 'Phở nóng hồi lực trước giờ luyện kiếm đây!' })
		spawnActionNpc(this, {
			id: 'lkd_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Chủ Quán Trà', x: 1030, y: 360,
			dialog: 'Chào mừng tới Làng Khởi Đầu! Nhâm nhi chén trà nóng rồi theo đường đá phía Đông lên Sơn Môn nhé.',
		})
		spawnActionNpc(this, { id: 'lkd_scholar', key: 'vil_npc_scholar_s', action: 'read', x: 1210, y: 360, hideLabel: true })

		// Đường Chính Giữa Phố (y = 450)
		spawnActionNpc(this, {
			id: 'lkd_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 140, duration: 4600,
			name: 'Tiểu Thương', x: 780, y: 450,
			dialog: 'Hôm nay đan dược & bánh bao nóng mới ra lò, ghé lò rèn xem thêm nhé!',
		})
		spawnActionNpc(this, { id: 'lkd_water', key: 'vil_npc_peach_maiden_s', action: 'water_carry', dx: 130, duration: 4800, x: 1065, y: 450, hideLabel: true })

		// Hàng Nam (trước sạp nâu/xanh & sân hoa đào Tây Nam — y = 565..585)
		spawnActionNpc(this, { id: 'lkd_traveler', key: 'tl_npc_lukhach_s', action: 'breathe', x: 880, y: 565, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_peddler', key: 'vil_npc_peddler_s', action: 'patrol', dx: 110, duration: 4400, x: 1020, y: 575, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_kid_1', key: 'tl_npc_bena_s', action: 'patrol', dx: 65, duration: 3000, x: 335, y: 585, hideLabel: true })
		spawnActionNpc(this, { id: 'lkd_kid_2', key: 'tl_npc_beti_s', action: 'breathe', x: 470, y: 585, flip: true, hideLabel: true })

		// === KHU 4: BỜ SUỐI & RUỘNG LÚA BẬC THANG (x = 1650..2700) ===
		spawnActionNpc(this, { id: 'lkd_fisher', v3Key: 'fisherman', action: 'fish', x: 1680, y: 365, flip: false, waterDx: 34, waterDy: 14, hideLabel: true })
		;[
			[2090, 225, false], [2320, 225, true], [2520, 355, false], [2690, 360, true],
		].forEach(([fx, fy, fl], i) => {
			spawnActionNpc(this, { id: `lkd_farm_${i}`, v3Key: 'farmer', action: 'harvest', x: fx, y: fy, flip: fl, hideLabel: true })
		})

		// Thú nuôi làng + khói bếp / lò rèn + cờ võ đường
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 380, y: 485, dx: 92, duration: 3600 })
		spawnVillagePet(this, { petKey: 'pet_cat', x: 925, y: 395, dx: 44, duration: 4100 })
		spawnAmbientSmoke(this, 565, 215, { color: 0x94a3b8, radius: 9, height: 64 })
		spawnAmbientSmoke(this, 965, 240, { color: 0xf1f5f9, radius: 8, height: 56 })
		spawnAmbientSmoke(this, 695, 240, { color: 0xf8fafc, radius: 7, height: 50 })
		spawnAmbientBanner(this, 130, 315, { color: 0xb91c1c, accent: 0xfbbf24 })
		spawnAmbientBanner(this, 395, 245, { color: 0xb91c1c, accent: 0xfbbf24 })

		// Các điểm chế độ chơi ngay tại làng
		this.addInteractable({
			id: 'lkd_academy', x: 785, y: 380, radius: 84, label: '🎧 Học Viện Cổ Ngữ', labelOffset: 42, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Mở Học Viện Cổ Ngữ (4 kỹ năng)',
			onTrigger: () => this.exitPreview('daily'),
		})
		this.addInteractable({
			id: 'lkd_dojo', x: 255, y: 465, radius: 84, label: '⚔ Vượt Ải / Diễn Võ', labelOffset: 40, labelColor: '#fca5a5', ringColor: 0xef4444,
			prompt: '[E] hoặc Click: Chọn Chế Độ Chiến Đấu / Vượt Ải',
			onTrigger: () => this.toggleMiniModeMenu(),
		})
		this.addInteractable({
			id: 'lkd_library', x: 1125, y: 395, radius: 82, label: '📚 Sổ Từ Vựng', labelOffset: 40, labelColor: '#fde68a', ringColor: 0xf59e0b,
			prompt: '[E] hoặc Click: Mở Sổ Từ Vựng',
			onTrigger: () => this.openDomModal((ui, done) => ui.h.onOpenLibrary ? ui.h.onOpenLibrary(done) : this.scene.get('BattleScene')?.game?.extras?.openLibrary(done)),
		})
		this.addInteractable({
			id: 'lkd_practice', x: 435, y: 430, radius: 78, label: '📜 Luyện Thẻ Từ', labelOffset: 38, labelColor: '#86efac', ringColor: 0x4ade80,
			prompt: '[E] hoặc Click: Mở Flashcard Từ Vựng',
			onTrigger: () => this.exitPreview('practice'),
		})

		// Quái vật & Boss theo đúng video lang khoi dau.mp4
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.wild_boar, x: 2360, y: 380, dx: 54, scale: 0.56, safePos: { x: 720, y: 430 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.wild_boar, x: 2510, y: 435, dx: -48, scale: 0.52, safePos: { x: 720, y: 430 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bandit, x: 3440, y: 505, dx: 62, scale: 0.62, safePos: { x: 720, y: 430 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.bandit, x: 3760, y: 530, dx: -52, scale: 0.62, safePos: { x: 720, y: 430 } })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterObj: V3_VIDEO_ROSTER.boss_bandit_lord, isBoss: true, x: 5060, y: 465, dx: 30, scale: 0.98, safePos: { x: 720, y: 430 }, label: '👑 Thủ Lĩnh Sơn Tặc' })

		this.refreshQuestMarker()
		this.checkFirstTimeIntro()
	}

	openDomModal(fn) {
		const battle = this.scene.get('BattleScene')
		const ui = battle?.game?.ui
		if (!ui) return
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		this.scene.pause()
		fn(ui, () => {
			if (uiEl) uiEl.style.display = 'none'
			this.scene.resume()
			this.refreshQuestMarker()
		})
	}

	toggleMiniModeMenu() {
		document.getElementById('sm-mode-menu')?.remove()
		const box = document.createElement('div')
		box.id = 'sm-mode-menu'
		box.style.cssText = 'position:fixed;inset:0;z-index:9900;background:rgba(11,14,22,0.72);display:flex;align-items:center;justify-content:center;font-family:"Noto Serif",Georgia,serif;'
		const btns = [
			['⚔ Vượt Ải (3 Ải)', () => this.exitPreview('menu')],
			['👹 Đấu Boss Mẫu', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('boss_trial')) }],
			['🔥 Phục Thù Từ Sai', () => { if (!storage.getWrongList().length) return this.showNotice('Chưa có từ sai — hãy đấu 1 trận trước!'); const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('revenge')) }],
			['♾ Đài Vô Tận', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('endless')) }],
			['🛡 Thủ Thành', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openDefense(done))],
			['🃏 Ghép Cặp', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openPairs(done))],
		]
		const card = document.createElement('div')
		card.style.cssText = 'background:#1B1E2B;border:2px solid #C9A24B;border-radius:14px;padding:18px 22px;width:min(380px,92vw);display:grid;gap:9px;color:#F6EFD9;'
		card.innerHTML = '<div style="font-size:18px;font-weight:700;color:#fde68a;text-align:center;margin-bottom:4px;">⚔ Diễn Võ Trường Khởi Đầu</div>'
		btns.forEach(([txt, fn]) => {
			const b = document.createElement('button')
			b.type = 'button'
			b.textContent = txt
			b.style.cssText = 'padding:10px 14px;border-radius:9px;border:1.5px solid #C9A24B;background:#262c40;color:#F6EFD9;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;'
			b.onclick = () => { box.remove(); fn() }
			card.appendChild(b)
		})
		const close = document.createElement('button')
		close.type = 'button'
		close.textContent = 'Đóng'
		close.style.cssText = 'padding:7px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;cursor:pointer;'
		close.onclick = () => box.remove()
		card.appendChild(close)
		box.appendChild(card)
		document.body.appendChild(box)
	}

	checkFirstTimeIntro() {
		if (!quests.isIntroSeen()) {
			quests.markIntroSeen()
			playIntroCutscene(() => {
				openNpcDialogue({ lines: INTRO_REINCARNATION, onDone: () => this.refreshQuestMarker() })
			})
		}
	}

	openMasterDialogue() {
		const res = quests.claimReady()
		if (res.claimed.length) {
			const titles = res.claimed.map((q) => q.title).join(', ')
			this.showNotice(`🎉 Hoàn tất "${titles}"! +${res.totalXp} KN · +${res.totalCoins} 💎`)
			this.refreshQuestMarker()
			this.refreshHud()
			return
		}
		const accepted = quests.acceptAvailable()
		if (accepted.length) {
			const first = accepted[0]
			openNpcDialogue({
				lines: [{ speaker: 'Huyền Chân', text: `Nhận nhiệm vụ: "${first.title}" — ${first.desc}` }],
				onDone: () => { this.refreshQuestMarker(); this.refreshHud() },
			})
			return
		}
		openNpcDialogue({
			lines: [{ speaker: 'Huyền Chân', text: 'Hãy theo con đường phía Đông qua ruộng guồng nước, đánh bại Thủ Lĩnh Sơn Tặc rồi tiến lên Sơn Môn!' }],
		})
	}

	refreshQuestMarker() {
		if (!this.questIcon) return
		const list = quests.getAll()
		const hasReady = list.some((q) => q.status === 'ready')
		const hasAvail = list.some((q) => q.status === 'available')
		this.questIcon.setFrame(hasReady ? 2 : hasAvail ? 0 : 1).setVisible(hasReady || hasAvail)
	}

	exitPreview(target) {
		closeNpcDialogue()
		if (this.isTransitioning) return
		this.isTransitioning = true
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('LangKhoiDauScene')
		this.scene.wake('BattleScene')
		if (target === 'daily') battle?.game?.ui?.showDaily?.()
		else if (target === 'practice') battle?.game?.ui?.showPractice?.()
		else if (target === 'menu') battle?.game?.ui?.showMenu?.()
	}

	goToSonMon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('LangKhoiDauScene')
		this.scene.start('SonMonPreviewScene', { spawn: { x: 240, y: 520 } })
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
