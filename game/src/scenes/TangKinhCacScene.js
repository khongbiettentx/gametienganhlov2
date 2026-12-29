import Phaser from 'phaser'
import { SAMPLE_ASSETS } from '../assetsManifest.js'
import {
	preloadScenicCommons,
	createScenicWorld,
	spawnScenicNpc,
	spawnScenicPatrol,
	updateScenicScene,
} from './ScenicMapBase.js'
import { openNpcDialogue } from '../ui/npcDialogue.js'

const MAP = SAMPLE_ASSETS.scenicV2.ho_nguyet

// Tàng Kinh Các · Hồ Nguyệt — Scenic Map v2 theo sát Clip 1 (00:16–00:18) & Clip 2 (00:00–00:02):
// Đình bát giác đèn ấm + bờ đá rêu + Bến Nguyệt & thuyền gỗ → Đảo Trăng 3 trụ Cổ Ngữ phản chiếu ánh sáng cyan → Liễu rủ + thác nước lớn + Thủy Động.
export default class TangKinhCacScene extends Phaser.Scene {
	constructor() {
		super('TangKinhCacScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[HoNguyet] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['tk_npc_thuthu_s', 'tk_npc_hocgia_s', 'tl_npc_ongcauca_s', 'tg_npc_giuvuon_s', 'mv_npc_laibuon_s'],
			extraNpcAnim: ['tk_npc_thuthu_s', 'tk_npc_hocgia_s', 'tl_npc_ongcauca_s', 'tg_npc_giuvuon_s', 'mv_npc_laibuon_s'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 620
		const sy = this.spawnPos?.y ?? 580

		const solidRects = [
			{ x: 0, y: 0, w: 460, h: 460 },          // Đình bát giác bờ Tây
			{ x: 740, y: 0, w: 510, h: 280 },        // 2 nhà nhỏ ven hồ phía Bắc
			{ x: 4060, y: 0, w: 556, h: 540 },       // Vách thác nước phía Đông
		]
		// Mặt hồ sâu — người đi bộ bám bờ đá, Đảo Trăng & bến gỗ; qua hồ bằng thuyền [E] hoặc Ngự Kiếm [F]!
		const waterRects = [
			{ x: 1380, y: 0, w: 2040, h: 920 },      // Mặt hồ giữa Bến Nguyệt ↔ Thác Ngân Hà
		]
		const bridgeRects = [
			{ x: 2040, y: 310, w: 540, h: 330 },     // Đảo đá tròn Đảo Trăng
		]

		createScenicWorld(this, {
			zoneKey: 'tang_kinh_cac',
			zoneTitle: '📚 Tàng Kinh Các · Hồ Nguyệt',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			fadeColor: [8, 16, 28],
			glows: [
				{ x: 295, y: 345, r: 88, color: 0xffbe5c, alpha: 0.30 },
				{ x: 1210, y: 465, r: 58, color: 0xffb84d, alpha: 0.28 },
				{ x: 2310, y: 355, r: 105, color: 0x38bdf8, alpha: 0.32 },
				{ x: 2310, y: 690, r: 90, color: 0x22d3ee, alpha: 0.22 },
			],
			waterfalls: [
				{ x: 3930, y: 560, w: 180, h: 60, color: 0xe0f2fe },
			],
			particles: { kind: 'mote', count: 24, color: 0x67e8f9, vx: [-10, 10], vy: [-18, -5] },
			waypoints: [
				{ name: 'Bến Nguyệt & Đình Bát Giác', safe: true, x: 620, y: 580, desc: 'Bến thuyền gỗ đèn ấm, gặp Thủ thư An & Ngư Ông.' },
				{ name: 'Đảo Trăng (3 Trụ Cổ Ngữ)', safe: true, x: 2310, y: 600, desc: 'Đảo đá tròn giữa hồ với 3 trụ Cổ Ngữ phản chiếu ánh sáng xanh ngọc.' },
				{ name: 'Thác Ngân Hà & Thủy Động', safe: false, x: 3760, y: 790, desc: 'Chân thác lớn cạnh hang ngập nước — Boss Nguyệt Giao trấn giữ!' },
			],
			portals: [
				{ id: 'hn_to_tl', x: 150, y: 740, color: 0x34d399, label: '🎋 Về Trúc Lâm', prompt: '[E] hoặc Click: Quay về Trúc Lâm', onTrigger: () => this.goToTrucLam() },
				{ id: 'hn_to_ts', x: 4460, y: 790, color: 0x7dd3fc, label: '❄️ Sang Tuyết Sơn', prompt: '[E] hoặc Click: Tiến tới Tuyết Sơn', onTrigger: () => this.goToTuyetSon() },
			],
		})

		// 3 thuyền gỗ mái chèo đèn lồng ấm neo sát cầu tàu Bến Nguyệt!
		if (this.textures.exists('hn_wooden_boat')) {
			const boats = [
				{ x: 1210, y: 690, sc: 0.92, fl: false, destX: 2310, destY: 540, dest: 'Đảo Trăng' },
				{ x: 1365, y: 590, sc: 0.86, fl: true, destX: 2310, destY: 540, dest: 'Đảo Trăng' },
				{ x: 1090, y: 730, sc: 0.82, fl: false, destX: 3760, destY: 790, dest: 'Thác Ngân Hà' },
			]
			boats.forEach((b, idx) => {
				const sp = this.add.image(b.x, b.y, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(b.sc).setFlipX(b.fl).setDepth(b.y)
				this.tweens.add({ targets: sp, y: b.y - 4, duration: 1400 + idx * 240, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
				if (idx === 0 || idx === 2) {
					this.addInteractable({
						id: `hn_boat_${idx}`, x: b.x, y: b.y, radius: 92, ringColor: 0x38bdf8, sprite: sp,
						prompt: `[E] hoặc Click: Chèo thuyền sang ${b.dest}`,
						onTrigger: () => {
							this.cameras.main.flash(180, 125, 211, 252)
							this.player.setPosition(b.destX, b.destY)
							this.cameras.main.centerOn(b.destX, b.destY)
							this.showNotice(`⛵ Đã cập bến ${b.dest}!`)
						},
					})
				}
			})
			// Thuyền gỗ nhỏ bên Đảo Trăng để quay về Bến Nguyệt hoặc sang Thác Ngân Hà
			const bIsl = this.add.image(2095, 625, 'hn_wooden_boat').setOrigin(0.5, 0.65).setScale(0.84).setDepth(625)
			this.tweens.add({ targets: bIsl, y: 621, duration: 1400, yoyo: true, repeat: -1 })
			this.addInteractable({
				id: 'hn_boat_return', x: 2095, y: 625, radius: 96, ringColor: 0x38bdf8, sprite: bIsl,
				prompt: '[E] hoặc Click: Chèo thuyền sang Thác Ngân Hà (hoặc nhấn [M])',
				onTrigger: () => {
					this.cameras.main.flash(180, 125, 211, 252)
					this.player.setPosition(3760, 790)
					this.cameras.main.centerOn(3760, 790)
					this.showNotice('⛵ Đã cập bến Thác Ngân Hà & Thủy Động!')
				},
			})
		}

		// NPCs & Tương tác Reading / Học Viện Cổ Ngữ
		spawnScenicNpc(this, {
			id: 'hn_an', key: 'tk_npc_thuthu_s', name: 'Thủ Thư An', x: 420, y: 495,
			prompt: '[E] hoặc Click: Luyện Đọc Cổ Ngữ (Reading)',
			onTrigger: () => this.openReading(),
		})
		spawnScenicNpc(this, {
			id: 'hn_ngu_ong', key: 'tl_npc_ongcauca_s', name: 'Ngư Ông', x: 930, y: 580,
			dialog: 'Thuyền neo ngay Bến Nguyệt — nhấn [E] chèo sang Đảo Trăng xem 3 trụ Cổ Ngữ phản chiếu ánh sáng xanh nhé!',
		})
		spawnScenicNpc(this, {
			id: 'hn_thuong_nhan', key: 'mv_npc_laibuon_s', name: 'Thương Nhân Bến', x: 865, y: 385,
			dialog: 'Ta thu mua Thủy Tinh và Ngọc Nguyệt. Có thể nhấn [I] kiểm tra túi đồ hoặc [C] rèn trang bị!',
		})
		spawnScenicNpc(this, {
			id: 'hn_thuy_linh', key: 'tg_npc_giuvuon_s', name: 'Thủy Linh Cô', x: 2310, y: 535,
			dialog: '3 trụ Cổ Ngữ trên Đảo Trăng khắc mật mã: MOON → TIDE → MIRROR!',
		})

		// Boss Nguyệt Giao tại Thủy Động / Thác Ngân Hà
		spawnScenicPatrol(this, {
			zoneKey: 'tang_kinh_cac',
			monsterId: 'boss_nguyet_giao',
			isBoss: true,
			x: 4160,
			y: 785,
			dx: 36,
			safePos: { x: 620, y: 580 },
			label: '👑 Boss Nguyệt Giao',
		})
	}

	openReading() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.('read')
	}

	goToTrucLam() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TrucLamScene', { spawn: { x: 1410, y: 1840 } })
	}

	goToTuyetSon() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TangKinhCacScene')
		this.scene.start('TuyetSonScene')
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TangKinhCacScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
