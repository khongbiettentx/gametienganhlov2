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
import { pushModal, popModal } from '../ui/modalManager.js'

const MAP = SAMPLE_ASSETS.scenicV3.lang_khoi_dau

// Vùng 1 — Làng Khởi Đầu (Tranh nền pixel liền mạch 3840×2160 — 6 phân khu phong thủy "Tựa núi nhìn sông"):
// Đồi Hoa Đào & Miếu Cổ (TB) · Học Viện 4 Kỹ Năng (ĐB) · Võ Đường Bát Quái (T) · Quảng Trường & Phố Chợ (Trung Tâm) · Rừng Trúc & Sơn Trại Boss (Đ) · Sông 3 Cầu & Ruộng Lúa (N)
export default class LangKhoiDauScene extends Phaser.Scene {
	constructor() {
		super('LangKhoiDauScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[LangKhoiDau] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['campfire', 'brazier', 'spirit_flame', 'ripples'],
			v3NpcKeys: ['martial', 'farmer', 'blacksmith', 'tea_vendor', 'fisherman', 'soup_chef', 'sweeper'],
			v3WildKeys: ['wild_boar'],
			v3MobKeys: ['bandit'],
			v3BossKeys: ['bandit_lord'],
			extraSheets: ['su_phu', 'thon_truong', 'tieu_thuong'],
			extraNpcStand: [],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 1380
		const sy = this.spawnPos?.y ?? 1255

		createScenicWorld(this, {
			zoneKey: 'lang_khoi_dau',
			zoneTitle: '🏡 Làng Khởi Đầu',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			particles: { kind: 'petal', count: 22, vx: [-22, -6], vy: [18, 40] },
			glows: [
				{ x: 1428, y: 1460, r: 58, color: 0xff8c3a, alpha: 0.24 },
				{ x: 1345, y: 1070, r: 88, color: 0xffb347, alpha: 0.18 },
				{ x: 3245, y: 1075, r: 68, color: 0xff8c3a, alpha: 0.24 },
				{ x: 3320, y: 1310, r: 68, color: 0xff8c3a, alpha: 0.24 },
				{ x: 3575, y: 1000, r: 118, color: 0x22d3ee, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Quảng Trường Làng & Võ Đường', safe: true, x: 1380, y: 1255, desc: 'Trung tâm Làng Khởi Đầu, Sư phụ Huyền Chân, Khách Điếm, Trà Quán, Lò Rèn & Võ Đài Bát Quái.' },
				{ name: 'Học Viện Cổ Ngữ (4 Kỹ Năng)', safe: true, x: 2115, y: 580, desc: 'Khuôn viên tường bao đối xứng với 4 đình: Thính Phong Đình, Khẩu Ngữ Đài, Tàng Kinh Lâu, Thư Pháp Quán.' },
				{ name: 'Bờ Sông, Bến Câu & Ruộng Lúa', safe: false, x: 1345, y: 1845, desc: '3 cầu gỗ bắc qua sông xanh, guồng nước, Bến Câu Cá Cổ Ngữ & ruộng lúa bậc thang phía Nam.' },
				{ name: 'Sơn Trại Thủ Lĩnh (Đông)', safe: false, x: 3240, y: 1120, desc: 'Vượt Rừng Trúc phục kích tiến vào Sơn Trại & Cổng Cổ Ngữ lên Sơn Môn.' },
			],
			portals: [
				{ id: 'lkd_to_sm_portal', x: 3555, y: 1030, radius: 96, color: 0x22d3ee, alwaysBadge: true, label: '🌀 Cổng Cổ Ngữ → Sơn Môn', prompt: '[E] hoặc Click: Bước qua Cổng Cổ Ngữ tới Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
				{ id: 'lkd_to_sm', x: 3640, y: 970, radius: 96, color: 0xfbbf24, alwaysBadge: true, label: '⛩ Lên Sơn Môn', prompt: '[E] hoặc Click: Tiến tới Sơn Môn (Vùng 2)', onTrigger: () => this.goToSonMon() },
			],
		})

		// Hiệu ứng VFX pixel-art thật khớp từng pixel trên tranh v4 (đo trên lưới 50px)
		spawnPixelfxLoop(this, 'brazier', 1428, 1468, { scale: 0.44 })
		spawnPixelfxLoop(this, 'campfire', 3245, 1085, { scale: 0.76 })
		spawnPixelfxLoop(this, 'campfire', 3320, 1322, { scale: 0.76 })
		spawnPixelfxLoop(this, 'spirit_flame', 3575, 1005, { scale: 0.88 })
		spawnPixelfxLoop(this, 'ripples', 1545, 1795, { scale: 1.15, alpha: 0.72 })
		spawnPixelfxLoop(this, 'ripples', 1355, 1815, { scale: 1.0, alpha: 0.65 })

		// === KHU 1: VÕ ĐƯỜNG & SÂN BÁT QUÁI (Tây) ===
		this.master = spawnActionNpc(this, {
			id: 'lkd_master', sheetKey: 'su_phu', action: 'breathe', name: 'Huyền Chân (Sư phụ)', x: 1255, y: 1225,
			greet: 'Huyền Chân: Lại đây con — "Welcome back!"',
			prompt: '[E] hoặc Click: Trò chuyện Sư phụ Huyền Chân',
			onTrigger: () => this.openMasterDialogue(),
		})
		this.questIcon = this.add.sprite(1255, 1130, 'quest_icons', 0).setScale(1.0).setDepth(1350)
		this.tweens.add({ targets: this.questIcon, y: 1122, duration: 650, yoyo: true, repeat: -1 })

		spawnActionNpc(this, {
			id: 'lkd_mart_0', v3Key: 'martial', action: 'martial', name: 'Đệ Tử Lâm', x: 355, y: 1240, flip: false, hideLabel: true,
			greet: 'Luyện kiếm mỗi sáng! "Practice makes perfect!"',
			dialog: 'Kiếm khách muốn giỏi trước hết phải vững tấn bộ. Trong Cổ Ngữ, "Sword" nghĩa là thanh kiếm — hãy thử rèn thêm tại Lò Rèn nhé!',
		})
		spawnActionNpc(this, {
			id: 'lkd_mart_1', v3Key: 'martial', action: 'martial', name: 'Đệ Tử Phong', x: 560, y: 1240, flip: true, hideLabel: true,
			greet: 'Đỡ chiêu này! "Focus and strike!"',
			dialog: 'Ta và huynh đệ đang tập phối hợp chiêu thức. Nhớ ghé Học Viện 4 Kỹ Năng phía Đông Bắc quảng trường trước khi lên Sơn Môn!',
		})
		spawnActionNpc(this, {
			id: 'lkd_sweep', v3Key: 'sweeper', action: 'sweep', name: 'Tiểu Đồng Quét Sân', x: 460, y: 1410, flip: false, hideLabel: true,
			greet: 'Sân sạch rồi! "Clean courtyard, clear mind."',
			dialog: 'Hoa đào rụng đầy võ đài đẹp thật! Trong tiếng Anh, "Courtyard" là khoảng sân trong khuôn viên võ đường đó.',
		})

		// === KHU 2: LÒ RÈN & PHỐ CHỢ (Trung Tâm) ===
		spawnActionNpc(this, {
			id: 'lkd_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Làng', x: 1465, y: 1510, flip: false,
			greet: 'Cần rèn kiếm mới? "Visit the blacksmith!"',
			prompt: '[E] hoặc Click: Thợ Rèn — Cửa Hàng & Trang Bị',
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})
		spawnActionNpc(this, {
			id: 'lkd_smith_2', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Phụ Lò Nam', x: 1560, y: 1510, flip: true, hideLabel: true,
			greet: 'Lò rèn đỏ lửa! "Ready to forge?"',
			prompt: '[E] hoặc Click: Mở Lò Rèn & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'lkd_chief', sheetKey: 'thon_truong', action: 'patrol', dx: 110,
			name: 'Thôn Trưởng', x: 1595, y: 1255,
			greet: 'Chào vị anh hùng! "Safe journey ahead!"',
			dialog: 'Chúc con lên đường thuận buồm xuôi gió! Làng giờ quy hoạch chuẩn Bắc–Nam–Đông–Tây tựa núi nhìn sông, hãy khám phá hết nhé!',
		})
		spawnActionNpc(this, {
			id: 'lkd_merchant', sheetKey: 'tieu_thuong', action: 'patrol', dx: 84,
			name: 'Tiểu Thương', x: 1735, y: 1235,
			greet: 'Đan dược mới đây! "Fresh goods today!"',
			dialog: 'Hôm nay đan dược & bánh bao nóng mới ra lò! Nếu thiếu nguyên liệu, hãy nhấn [C] xem công thức chế tạo nhé.',
		})
		spawnActionNpc(this, {
			id: 'lkd_soup', v3Key: 'soup_chef', action: 'vendor', name: 'Quán Phở Sáng', x: 1680, y: 1520,
			greet: 'Nóng hổi vừa thổi vừa ăn! "Hot soup ready!"',
			dialog: 'Phở nóng nghi ngút khói, hồi lực trước giờ luyện kiếm đây! Trong tiếng Anh, "Soup" vừa ấm bụng vừa dễ nhớ.',
		})
		spawnActionNpc(this, {
			id: 'lkd_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Chủ Quán Trà', x: 1905, y: 1225,
			greet: 'Mời dùng trà thơm! "Have a cup of tea."',
			dialog: 'Chào mừng tới Làng Khởi Đầu! Rẽ lên phía Bắc ngay cổng đá là khuôn viên Học Viện 4 Kỹ Năng đối xứng tuyệt đẹp đó.',
		})

		// === KHU 3: BỜ SÔNG, BẾN CÂU & RUỘNG LÚA (Nam) ===
		spawnActionNpc(this, {
			id: 'lkd_fisher', v3Key: 'fisherman', action: 'fish', name: 'Lão Ngư Bờ Suối', x: 1345, y: 1890, flip: false, waterDx: 0, waterDy: 40, hideLabel: true,
			greet: 'Cá đang cắn câu! "Quiet by the river."',
			dialog: 'Dòng sông chảy qua 3 cây cầu gỗ nuôi sống cả cánh đồng lúa phía Nam. Nhớ nhé: "River" là dòng sông, "Bridge" là cây cầu!',
		})
		;[
			[820, 1960, false, 'Bác Nông Dân Hai', 'Mùa lúa chín vàng rực! Trong Cổ Ngữ, "Harvest" nghĩa là thu hoạch mùa màng.'],
			[1190, 1995, true, 'Cô Gái Gặt Lúa', 'Gặt nhanh kẻo đàn lợn rừng ra phá ruộng! Nhấn [E] khi tới gần quái để vào trận.'],
			[1990, 1980, true, 'Chú Nông Phu', 'Lúa gạo từ đồng này sẽ nuôi sống cả sơn trại. Nhớ giữ vững sức khỏe nhé — "Field" là cánh đồng!'],
		].forEach(([fx, fy, fl, fname, fdlg], i) => {
			spawnActionNpc(this, {
				id: `lkd_farm_${i}`, v3Key: 'farmer', action: 'harvest', name: fname, x: fx, y: fy, flip: fl, hideLabel: true,
				greet: 'Mùa vàng bội thu! "Golden harvest!"',
				dialog: fdlg,
			})
		})

		// Thú nuôi làng + khói bếp / lò rèn
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 1090, y: 1275, dx: 82, duration: 3600 })
		spawnVillagePet(this, { petKey: 'pet_cat', x: 1525, y: 1470, dx: 44, duration: 4100 })
		spawnAmbientSmoke(this, 1428, 1395, { color: 0x94a3b8, radius: 10, height: 68 })
		spawnAmbientSmoke(this, 1350, 955, { color: 0xf1f5f9, radius: 9, height: 58 })

		// Các điểm chế độ chơi ngay tại làng
		this.addInteractable({
			id: 'lkd_academy', x: 2115, y: 600, radius: 92, alwaysBadge: true, label: '🎓 Học Viện Cổ Ngữ (4 Kỹ Năng)', labelOffset: 44, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Mở Học Viện Cổ Ngữ Studio (Nghe·Nói·Đọc·Viết)',
			onTrigger: () => this.__openAcademyStudio ? this.__openAcademyStudio('listen') : this.exitPreview('daily', { tab: 'listen' }),
		})
		this.addInteractable({
			id: 'lkd_dojo', x: 455, y: 1120, radius: 88, alwaysBadge: true, label: '⚔ Vượt Ải / Diễn Võ', labelOffset: 42, labelColor: '#fca5a5', ringColor: 0xef4444,
			prompt: '[E] hoặc Click: Chọn Chế Độ Chiến Đấu / Vượt Ải',
			onTrigger: () => this.toggleMiniModeMenu(),
		})
		this.addInteractable({
			id: 'lkd_library', x: 970, y: 425, radius: 88, label: '📚 Sổ Từ Vựng (Miếu Cổ)', labelOffset: 42, labelColor: '#fde68a', ringColor: 0xf59e0b,
			prompt: '[E] hoặc Click: Mở Sổ Từ Vựng',
			onTrigger: () => this.openDomModal((ui, done) => ui.h.onOpenLibrary ? ui.h.onOpenLibrary(done) : this.scene.get('BattleScene')?.game?.extras?.openLibrary(done)),
		})
		this.addInteractable({
			id: 'lkd_practice', x: 2115, y: 860, radius: 82, label: '📜 Luyện Thẻ Từ', labelOffset: 40, labelColor: '#86efac', ringColor: 0x4ade80,
			prompt: '[E] hoặc Click: Mở Flashcard Từ Vựng',
			onTrigger: () => this.exitPreview('practice'),
		})
		this.addInteractable({
			id: 'lkd_to_wilds', x: 3060, y: 1255, radius: 92, alwaysBadge: true, label: '🌲 Hậu Sơn Hoang Dã (5120×3072)', labelOffset: 44, labelColor: '#86efac', ringColor: 0x34d399,
			prompt: '[E] hoặc Click: Tiến vào Hậu Sơn Khởi Đầu – Trúc Lâm Ngoại Vi',
			onTrigger: () => this.__enterRegionWilds?.(),
		})

		// Quái trận (Lợn Rừng ruộng Nam + Sơn Tặc Rừng Trúc Đông) & BOSS Thủ Lĩnh Sơn Tặc!
		const lkdBoarPack = [V3_VIDEO_ROSTER.wild_boar, V3_VIDEO_ROSTER.wild_boar]
		const lkdBanditPack = [V3_VIDEO_ROSTER.bandit, V3_VIDEO_ROSTER.bandit]
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.wild_boar, groupObjs: lkdBoarPack, x: 2430, y: 1970, dx: 48, scale: 0.62, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.wild_boar, groupObjs: lkdBoarPack, x: 2700, y: 1985, dx: -46, scale: 0.60, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.wild_boar, groupObjs: lkdBoarPack, x: 3120, y: 1965, dx: 42, scale: 0.62, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.bandit, groupObjs: lkdBanditPack, x: 2420, y: 1250, dx: 46, scale: 0.66, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.bandit, groupObjs: lkdBanditPack, x: 2710, y: 1260, dx: -44, scale: 0.66, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.bandit, groupObjs: lkdBanditPack, x: 2855, y: 1225, dx: 38, scale: 0.66, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.bandit, groupObjs: lkdBanditPack, x: 2980, y: 465, dx: 40, scale: 0.66, safePos: { x: 1380, y: 1255 } })
		spawnScenicPatrol(this, { zoneKey: 'lang_khoi_dau', monsterObj: V3_VIDEO_ROSTER.boss_bandit_lord, groupObjs: lkdBanditPack, isBoss: true, x: 3255, y: 1135, dx: 0, scale: 1.12, safePos: { x: 1380, y: 1255 }, label: '👑 Thủ Lĩnh Sơn Tặc' })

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
			['🗼 Tháp Luyện Đạo (50 Tầng + Vô Tận)', () => window.__kktvOpenModal?.('tower')],
			['⚔ Vượt Ải (3 Ải)', () => this.exitPreview('menu')],
			['👹 Đấu Boss Mẫu', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('boss_trial')) }],
			['🔥 Phục Thù Từ Sai', () => { if (!storage.getWrongList().length) return this.showNotice('Chưa có từ sai — hãy đấu 1 trận trước!'); const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('revenge')) }],
			['♾ Đài Vô Tận', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.runWhenAwake?.(() => b.game?.start('endless')) }],
			['🛡 Thủ Thành', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openDefense(done))],
			['🃏 Ghép Cặp', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openPairs(done))],
		]
		const closeMenu = () => {
			if (!box.isConnected) return
			box.remove()
			popModal('sm_mode_menu', this)
		}
		box.addEventListener('pointerdown', (ev) => {
			ev.stopPropagation()
			if (ev.target === box) closeMenu()
		})
		const card = document.createElement('div')
		card.style.cssText = 'background:#1B1E2B;border:2px solid #C9A24B;border-radius:14px;padding:18px 22px;width:min(380px,92vw);display:grid;gap:9px;color:#F6EFD9;'
		card.innerHTML = '<div style="font-size:18px;font-weight:700;color:#fde68a;text-align:center;margin-bottom:4px;">⚔ Diễn Võ Trường Khởi Đầu</div>'
		btns.forEach(([txt, fn]) => {
			const b = document.createElement('button')
			b.type = 'button'
			b.textContent = txt
			b.style.cssText = 'padding:10px 14px;border-radius:9px;border:1.5px solid #C9A24B;background:#262c40;color:#F6EFD9;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;'
			b.onclick = () => { closeMenu(); fn() }
			card.appendChild(b)
		})
		const close = document.createElement('button')
		close.type = 'button'
		close.textContent = 'Đóng'
		close.style.cssText = 'padding:7px;border-radius:8px;border:1px solid #64748b;background:#0f172a;color:#cbd5e1;cursor:pointer;'
		close.onclick = () => closeMenu()
		card.appendChild(close)
		box.appendChild(card)
		pushModal('sm_mode_menu', closeMenu, () => box.isConnected)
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
			lines: [{ speaker: 'Huyền Chân', text: 'Hãy khám phá Học Viện 4 Kỹ Năng phía Đông, bờ sông lúa phía Nam và Sơn Trại Thủ Lĩnh rồi tiến lên Sơn Môn!' }],
		})
	}

	refreshQuestMarker() {
		if (!this.questIcon) return
		const list = quests.getAll()
		const hasReady = list.some((q) => q.status === 'ready')
		const hasAvail = list.some((q) => q.status === 'available')
		this.questIcon.setFrame(hasReady ? 2 : hasAvail ? 0 : 1).setVisible(hasReady || hasAvail)
	}

	exitPreview(target, opts = {}) {
		closeNpcDialogue()
		if (this.isTransitioning) return
		this.isTransitioning = true
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('LangKhoiDauScene')
		this.scene.wake('BattleScene')
		if (target === 'daily') battle?.game?.ui?.showDaily?.(opts.tab || null)
		else if (target === 'practice') battle?.game?.ui?.showPractice?.()
		else if (target === 'menu') battle?.game?.ui?.showMenu?.()
	}

	goToSonMon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('LangKhoiDauScene')
		this.scene.start('SonMonPreviewScene', { spawn: { x: 560, y: 1450 } })
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
