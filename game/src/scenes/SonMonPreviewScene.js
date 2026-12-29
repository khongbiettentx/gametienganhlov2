import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnScenicNpc,
	spawnScenicJumpingKoi,
	updateScenicScene,
} from './ScenicMapBase.js'
import { INTRO_REINCARNATION } from '../storyData.js'
import quests from '../quests.js'
import storage from '../storage.js'
import { playIntroCutscene } from '../ui/cutscenes.js'
import { openNpcDialogue, closeNpcDialogue } from '../ui/npcDialogue.js'

const MAP = SAMPLE_ASSETS.scenicV2.son_mon

// Sơn Môn — Scenic Map v2 liền mạch theo sát Clip 1 (00:00–00:06):
// Sân tập võ + sạp trà góc phải → Cầu vòm gỗ qua hồ cá koi & hoa sen → Đường đất mòn rừng thông → Bậc đá Chính Điện & lư hương bốc khói.
export default class SonMonPreviewScene extends Phaser.Scene {
	constructor() {
		super('SonMonPreviewScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[SonMon] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['sm_disc_sword1', 'sm_disc_sword2', 'sm_disc_read', 'sm_disc_sweep', 'sm_npc_thoren_s'],
			extraNpcAnim: ['sm_disc_sword1', 'sm_disc_sword2', 'sm_disc_read', 'sm_disc_sweep', 'sm_npc_thoren_s'],
			extraSheets: ['su_phu'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 825
		const sy = this.spawnPos?.y ?? 2020

		// Collision gọn nhẹ, khớp chính xác nền vẽ
		const solidRects = [
			{ x: 0, y: 1520, w: 745, h: 120 },     // Tường thành trái
			{ x: 905, y: 1520, w: 745, h: 120 },   // Tường thành phải
			{ x: 0, y: 1640, w: 195, h: 660 },     // Nhà Tây sân dưới
			{ x: 1455, y: 1640, w: 195, h: 660 },  // Nhà Đông sân dưới
			{ x: 0, y: 2240, w: 620, h: 260 },     // Mái nhà góc dưới trái
			{ x: 1090, y: 2150, w: 320, h: 160 },  // Quầy sạp trà góc dưới phải
			{ x: 0, y: 0, w: 1650, h: 170 },       // Đỉnh Chính Điện phía Bắc
		]
		const waterRects = [
			{ x: 120, y: 1170, w: 1410, h: 265 },  // Hồ cá koi & hoa sen uốn cong
		]
		const bridgeRects = [
			{ x: 725, y: 1135, w: 200, h: 350 },   // Cầu vòm gỗ bắc qua hồ cá koi
		]

		createScenicWorld(this, {
			zoneKey: 'son_mon',
			zoneTitle: '⛩ Sơn Môn',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			fadeColor: [0, 0, 0],
			glows: [
				{ x: 825, y: 315, r: 92, color: 0xffc86b, alpha: 0.25 },
				{ x: 310, y: 1765, r: 64, color: 0xff6b54, alpha: 0.24 },
				{ x: 1350, y: 1765, r: 64, color: 0xff6b54, alpha: 0.24 },
				{ x: 1185, y: 2225, r: 68, color: 0xffc86b, alpha: 0.22 },
			],
			particles: { kind: 'petal', count: 22, vx: [-22, -6], vy: [20, 44] },
			waypoints: [
				{ name: 'Sân Tập Võ', safe: true, x: 825, y: 2020, desc: 'Sân chính có võ đường, sạp trà và cổng xuống Trúc Lâm.' },
				{ name: 'Cầu Vòm Hồ Sen', safe: true, x: 825, y: 1310, desc: 'Cầu gỗ vòm bắc qua hồ cá koi & hoa sen hồng.' },
				{ name: 'Chính Điện Sơn Môn', safe: true, x: 825, y: 435, desc: 'Sư phụ Huyền Chân, lư hương đồng và cặp đào hồng đối xứng.' },
			],
			portals: [
				{ id: 'sm_to_tl', x: 825, y: 2410, color: 0x34d399, label: '🎋 Cổng Trúc Lâm', prompt: '[E] hoặc Click: Sang Trúc Lâm', onTrigger: () => this.goToTrucLam() },
				{ id: 'sm_to_tk', x: 1370, y: 980, color: 0x38bdf8, label: '📚 Tàng Kinh Các · Hồ Nguyệt', prompt: '[E] hoặc Click: Tới Tàng Kinh Các · Hồ Nguyệt', onTrigger: () => this.goToTangKinhCac() },
			],
		})

		// Cá koi nhảy sinh động hai bên cầu vòm gỗ
		spawnScenicJumpingKoi(this, 560, 1300, 400, 0.7)
		spawnScenicJumpingKoi(this, 1110, 1320, 1500, 0.72)

		// Khói hương mảnh bay lên từ lư hương đồng trước Chính Điện
		const smokeTick = () => {
			if (!this.sys?.isActive?.()) return
			const s = this.add.circle(825 + (Math.random() - 0.5) * 10, 292, 6 + Math.random() * 4, 0xf1f5f9, 0.34).setDepth(320)
			this.tweens.add({ targets: s, y: 220, x: s.x + (Math.random() - 0.5) * 18, scale: 2.2, alpha: 0, duration: 2200, onComplete: () => s.destroy() })
			this.time.delayedCall(620, smokeTick)
		}
		smokeTick()

		// NPC cốt lõi & các công trình chế độ game (bảo toàn 100% chức năng!)
		this.master = spawnScenicNpc(this, {
			id: 'sm_master', sheetKey: 'su_phu', name: 'Huyền Chân (Sư phụ)', x: 825, y: 345,
			prompt: '[E] hoặc Click: Trò chuyện Sư phụ Huyền Chân',
			onTrigger: () => this.openMasterDialogue(),
		})
		this.questIcon = this.add.sprite(825, 250, 'quest_icons', 0).setScale(1.0).setDepth(390)
		this.tweens.add({ targets: this.questIcon, y: 242, duration: 650, yoyo: true, repeat: -1 })

		spawnScenicNpc(this, {
			id: 'sm_spar_1', key: 'sm_disc_sword1', name: 'Kiếm Nam', x: 675, y: 1995,
			dialog: 'Xuất chiêu gọn, giữ nhịp chắc! Đúng 3 câu tiếng Anh liên tiếp thưởng thêm +1 Linh Khí!',
		})
		spawnScenicNpc(this, {
			id: 'sm_spar_2', key: 'sm_disc_sword2', name: 'Băng Nhi', x: 965, y: 1995, flip: true,
			dialog: 'Thế thủ vững giảm 50% sát thương! Tới đây luyện tập mỗi ngày nhé.',
		})
		spawnScenicNpc(this, {
			id: 'sm_sweep', key: 'sm_disc_sweep', name: 'Tịnh Trần', x: 510, y: 1845,
			dialog: 'Sân đá lúc nào cũng sạch bóng lá đào. Nhớ ghé Học Viện bên trái nhé!',
		})
		spawnScenicNpc(this, {
			id: 'sm_tea_npc', key: 'sm_disc_read', name: 'Trà Sư Nhã Khanh', x: 1070, y: 2295, labelOffset: 68,
			dialog: 'Ngồi nhâm nhi chén trà nóng dưới gốc đào, ôn 5 từ Cổ Ngữ mới mỗi sáng nhé!',
		})
		spawnScenicNpc(this, {
			id: 'sm_forge_npc', key: 'sm_npc_thoren_s', name: 'Thợ Rèn Sơn Môn', x: 1270, y: 2085,
			prompt: '[E] hoặc Click: Thợ Rèn — Trang bị & Cửa Hàng',
			onTrigger: () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openShop(done)),
		})

		// Điểm tương tác chế độ chơi tại các gian nhà quanh sân
		this.addInteractable({
			id: 'sm_academy', x: 275, y: 1930, radius: 92, label: '🎧 Học Viện Cổ Ngữ', labelOffset: 42, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Mở Học Viện Cổ Ngữ (4 kỹ năng)',
			onTrigger: () => this.exitPreview('daily'),
		})
		this.addInteractable({
			id: 'sm_library', x: 350, y: 2080, radius: 84, label: '📚 Sổ Từ Vựng', labelOffset: 42, labelColor: '#fde68a', ringColor: 0xf59e0b,
			prompt: '[E] hoặc Click: Mở Sổ Từ Vựng',
			onTrigger: () => this.openDomModal((ui, done) => ui.h.onOpenLibrary ? ui.h.onOpenLibrary(done) : this.scene.get('BattleScene')?.game?.extras?.openLibrary(done)),
		})
		this.addInteractable({
			id: 'sm_dojo', x: 825, y: 1860, radius: 88, label: '⚔ Vượt Ải / Diễn Võ', labelOffset: 38, labelColor: '#fca5a5', ringColor: 0xef4444,
			prompt: '[E] hoặc Click: Chọn Chế Độ Chiến Đấu / Vượt Ải',
			onTrigger: () => this.toggleMiniModeMenu(),
		})
		this.addInteractable({
			id: 'sm_practice', x: 825, y: 2145, radius: 74, label: '📜 Luyện Thẻ Từ', labelOffset: 36, labelColor: '#86efac', ringColor: 0x4ade80,
			prompt: '[E] hoặc Click: Mở Flashcard Từ Vựng',
			onTrigger: () => this.exitPreview('practice'),
		})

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
			['👹 Đấu Boss Mẫu', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.game?.start('boss_trial') }],
			['🔥 Phục Thù Từ Sai', () => { if (!storage.getWrongList().length) return this.showNotice('Chưa có từ sai — hãy đấu 1 trận trước!'); const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.game?.start('revenge') }],
			['♾ Đài Vô Tận', () => { const b = this.scene.get('BattleScene'); this.exitPreview('lobby'); b?.game?.start('endless') }],
			['🛡 Thủ Thành', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openDefense(done))],
			['🃏 Ghép Cặp', () => this.openDomModal((_, done) => this.scene.get('BattleScene')?.game?.extras?.openPairs(done))],
		]
		const card = document.createElement('div')
		card.style.cssText = 'background:#1B1E2B;border:2px solid #C9A24B;border-radius:14px;padding:18px 22px;width:min(380px,92vw);display:grid;gap:9px;color:#F6EFD9;'
		card.innerHTML = '<div style="font-size:18px;font-weight:700;color:#fde68a;text-align:center;margin-bottom:4px;">⚔ Diễn Võ Trường Sơn Môn</div>'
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
			lines: [{ speaker: 'Huyền Chân', text: 'Hãy bước xuống Cổng Trúc Lâm phía Nam để điều tra Bí Mật Sau Rừng Trúc, hoặc nhấn [M] xem toàn bộ 6 vùng!' }],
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
		this.scene.stop('SonMonPreviewScene')
		this.scene.wake('BattleScene')
		if (target === 'daily') battle?.game?.ui?.showDaily?.()
		else if (target === 'practice') battle?.game?.ui?.showPractice?.()
		else if (target === 'menu') battle?.game?.ui?.showMenu?.()
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('TrucLamScene')
	}

	goToTangKinhCac() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('SonMonPreviewScene')
		this.scene.start('TangKinhCacScene')
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
