import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnScenicNpc,
	spawnScenicPatrol,
	updateScenicScene,
} from './ScenicMapBase.js'
import progress from '../progress.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'

const MAP = SAMPLE_ASSETS.scenicV2.truc_lam

// Trúc Lâm — Scenic Map v2 liền mạch theo sát Clip 1 (00:08–00:14):
// 2 nhà sàn tre + sạp dược liệu + chuồng gà rào gỗ (4 gà động) → Cầu đá vòm qua suối thác & đom đóm → Miếu cổ + sương mỏng + Hang Cổ Ngữ xanh ngọc.
export default class TrucLamScene extends Phaser.Scene {
	constructor() {
		super('TrucLamScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[TrucLam] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['tl_npc_thogiay_s', 'tl_npc_ongcauca_s', 'tl_npc_bena_s', 'tl_sec_npc_lam_duoc_su', 'tl_sec_npc_gac_mieu'],
			extraNpcAnim: ['tl_npc_thogiay_s', 'tl_npc_ongcauca_s', 'tl_npc_bena_s', 'tl_sec_npc_lam_duoc_su', 'tl_sec_npc_gac_mieu'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		this.herbsCollected = 0
		const sx = this.spawnPos?.x ?? 770
		const sy = this.spawnPos?.y ?? 2090

		const solidRects = [
			{ x: 0, y: 1730, w: 390, h: 270 },      // Nhà sàn tre trái
			{ x: 420, y: 1620, w: 390, h: 210 },    // Nhà sàn tre giữa
			{ x: 520, y: 1850, w: 200, h: 115 },    // Sạp thảo dược
			{ x: 0, y: 0, w: 660, h: 420 },         // Vách hang trái
			{ x: 990, y: 0, w: 660, h: 420 },       // Vách hang phải
			{ x: 0, y: 0, w: 1650, h: 230 },        // Đỉnh hang tối
		]
		const waterRects = [
			{ x: 860, y: 980, w: 720, h: 520 },     // Suối xanh bên phải cầu đá
			{ x: 100, y: 1060, w: 380, h: 260 },    // Suối nhánh trái cầu đá
			{ x: 1290, y: 1620, w: 360, h: 320 },   // Suối góc phải dưới
		]
		const bridgeRects = [
			{ x: 455, y: 1120, w: 485, h: 300 },    // Cầu đá vòm rêu chính
			{ x: 1300, y: 1660, w: 310, h: 240 },   // Cầu đá nhánh phải dưới
		]

		createScenicWorld(this, {
			zoneKey: 'truc_lam',
			zoneTitle: '🎋 Trúc Lâm',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			extraHud: `🌿 0/5`,
			glows: [
				{ x: 640, y: 425, r: 62, color: 0x34d399, alpha: 0.34 },
				{ x: 1015, y: 425, r: 62, color: 0x34d399, alpha: 0.34 },
				{ x: 825, y: 390, r: 95, color: 0x10b981, alpha: 0.22 },
				{ x: 560, y: 740, r: 44, color: 0xfde047, alpha: 0.20 },
			],
			waterfalls: [
				{ x: 1210, y: 1150, w: 108, h: 36, color: 0xd8f8ff },
			],
			particles: { kind: 'leaf', count: 22, vx: [-34, -10], vy: [22, 48] },
			waypoints: [
				{ name: 'Làng Trúc & Chuồng Gà', safe: true, x: 770, y: 2090, desc: 'Nhà sàn tre, sạp thảo dược và chuồng gà rào gỗ.' },
				{ name: 'Cầu Đá & Thác Suối', safe: true, x: 690, y: 1280, desc: 'Cầu đá rêu phong bắc qua suối xanh và thác nhỏ.' },
				{ name: 'Miếu Cổ & Hang Cổ Ngữ', safe: false, x: 825, y: 785, desc: 'Động Phủ Vô Danh với 2 trụ Cổ Ngữ phát sáng xanh ngọc.' },
			],
			portals: [
				{ id: 'tl_to_sm', x: 240, y: 2390, color: 0xfbbf24, label: '⛩ Về Sơn Môn', prompt: '[E] hoặc Click: Quay về Sơn Môn', onTrigger: () => this.goToSonMon() },
				{ id: 'tl_to_tk', x: 1510, y: 1790, color: 0x38bdf8, label: '📚 Tàng Kinh Các · Hồ Nguyệt', prompt: '[E] hoặc Click: Sang Tàng Kinh Các · Hồ Nguyệt', onTrigger: () => this.goToTangKinhCac() },
			],
		})

		// 4 chú gà sống động mổ thóc bên trong chuồng gà rào gỗ trống!
		if (this.textures.exists('tl_critter_ga')) {
			[
				[980, 2215, false],
				[1050, 2200, true],
				[1090, 2255, false],
				[1005, 2270, true],
			].forEach(([gx, gy, fl], idx) => {
				const ch = this.add.image(gx, gy, 'tl_critter_ga').setOrigin(0.5, 1).setScale(1.05).setFlipX(fl).setDepth(gy)
				this.tweens.add({ targets: ch, y: gy - 4, duration: 520 + idx * 110, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
				this.tweens.add({ targets: ch, x: gx + (fl ? -8 : 8), duration: 2400 + idx * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut', onYoyo: () => ch.setFlipX(!fl), onRepeat: () => ch.setFlipX(fl) })
			})
		}

		// 5 bụi Linh Thảo thu thập trên lối mòn rừng trúc
		[
			[410, 2250], [1160, 1980], [420, 1460], [1040, 960], [735, 745],
		].forEach(([hx, hy], idx) => {
			if (!this.textures.exists('spirit_herb')) return
			const sp = this.add.image(hx, hy, 'spirit_herb').setOrigin(0.5, 1).setScale(0.9).setDepth(hy)
			this.tweens.add({ targets: sp, y: hy - 5, duration: 950 + idx * 100, yoyo: true, repeat: -1 })
			const item = {
				id: `tl_herb_${idx}`, x: hx, y: hy, radius: 66, ringColor: 0x4ade80, sprite: sp, collected: false,
				prompt: '[E] hoặc Click: Hái Linh Thảo (+15 KN, +12 💎)',
				onTrigger: () => {
					if (item.collected) return
					item.collected = true
					sp.destroy()
					item.ringObj?.destroy?.()
					this.herbsCollected++
					progress.reward(15, 12)
					this.refreshHud(`🌿 ${this.herbsCollected}/5`)
					this.showNotice(`🌿 Hái được Linh Thảo (${this.herbsCollected}/5)! +15 KN · +12 💎`)
				},
			}
			this.addInteractable(item)
		})

		// NPC làng trúc & miếu cổ
		spawnScenicNpc(this, {
			id: 'tl_herb_npc', key: 'tl_sec_npc_lam_duoc_su', name: 'Lâm Dược Sư', x: 505, y: 2065,
			dialog: 'Ta pha trà thảo dược giữa rừng trúc! Hái 5 Linh Thảo dọc lối mòn về đây đổi thuốc bổ nhé.',
		})
		spawnScenicNpc(this, {
			id: 'tl_bena', key: 'tl_npc_bena_s', name: 'Bé Na', x: 870, y: 2050,
			dialog: 'Nhìn kìa, đàn gà nhỏ trong chuồng đang mổ thóc vui quá!',
		})
		spawnScenicNpc(this, {
			id: 'tl_angler', key: 'tl_npc_ongcauca_s', name: 'Ông Câu Cá', x: 1270, y: 1995,
			dialog: 'Qua cầu đá rẽ phải là sang Tàng Kinh Các · Hồ Nguyệt dưới ánh trăng!',
		})
		spawnScenicNpc(this, {
			id: 'tl_shrine_npc', key: 'tl_sec_npc_gac_mieu', name: 'Người Gác Miếu', x: 545, y: 805,
			dialog: 'Sau 2 trụ Cổ Ngữ xanh ngọc kia là hang của Thanh Trúc Xà Vương — hãy cẩn trọng!',
		})

		// Hang Cổ Ngữ & Quái tuần tra / Boss
		this.addInteractable({
			id: 'tl_cave_portal', x: 825, y: 470, radius: 96, label: '🌀 Hang Cổ Ngữ Trúc Lâm', labelOffset: 42, labelColor: '#6ee7b7', ringColor: 0x34d399,
			prompt: '[E] hoặc Click: Đọc Cổ Ngữ trước cửa hang',
			onTrigger: () => openNpcDialogue({
				lines: [{ speaker: 'Cổ Ngữ Xanh Ngọc', text: '“WIND (Gió) → WOOD (Mộc) → SPIRIT (Linh)”. Hãy đánh bại Thanh Trúc Xà Vương trấn giữ cửa hang!' }],
			}),
		})

		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterId: 'truc_lam_m2', x: 880, y: 940, dx: 48, safePos: { x: 770, y: 2090 }, groupIds: ['truc_lam_m5'] })
		spawnScenicPatrol(this, { zoneKey: 'truc_lam', monsterId: 'boss_thanh_truc_xa_vuong', isBoss: true, x: 825, y: 635, dx: 28, safePos: { x: 770, y: 2090 }, label: '👑 Thanh Trúc Xà Vương' })
	}

	goToSonMon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('SonMonPreviewScene', { spawn: { x: 825, y: 2290 } })
	}

	goToTangKinhCac() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TrucLamScene')
		this.scene.start('TangKinhCacScene')
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TrucLamScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
