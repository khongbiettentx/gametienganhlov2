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

const MAP = SAMPLE_ASSETS.scenicV2.tuyet_son

// Tuyết Sơn — Scenic Map v2 theo sát Clip 2 (00:04–00:10):
// 3 nhà gỗ mái tuyết + lửa trại trung tâm + chuồng nuôi yak (3 yak động) → Cầu treo dây gỗ phủ nhũ băng qua hẻm vực → Đường đá bia Cổ Ngữ tới Hang Băng Cổ Ngữ xanh.
export default class TuyetSonScene extends Phaser.Scene {
	constructor() {
		super('TuyetSonScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[TuyetSon] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			extraNpcStand: ['ts_npc_doitruong_s', 'ts_npc_ysi_s', 'ts_npc_thosan_s', 'ts_npc_cobeyak_s'],
			extraNpcAnim: ['ts_npc_doitruong_s', 'ts_npc_ysi_s', 'ts_npc_thosan_s', 'ts_npc_cobeyak_s'],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 760
		const sy = this.spawnPos?.y ?? 640

		const solidRects = [
			{ x: 180, y: 0, w: 360, h: 380 },        // Nhà gỗ tuyết trái
			{ x: 560, y: 0, w: 390, h: 310 },        // Nhà gỗ tuyết giữa
			{ x: 960, y: 0, w: 360, h: 410 },        // Nhà gỗ tuyết phải
			{ x: 3950, y: 0, w: 695, h: 460 },       // Vách hang băng trên
		]
		const waterRects = [
			{ x: 1860, y: 0, w: 880, h: 920 },       // Hẻm vực băng sâu
		]
		const bridgeRects = [
			{ x: 1830, y: 390, w: 940, h: 195 },     // Cầu treo dây gỗ phủ nhũ băng
		]

		createScenicWorld(this, {
			zoneKey: 'tuyet_son',
			zoneTitle: '❄️ Tuyết Sơn',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			solidRects,
			waterRects,
			bridgeRects,
			baseSpeed: 245,
			fadeColor: [10, 18, 30],
			glows: [
				{ x: 760, y: 505, r: 120, color: 0xff8c3a, alpha: 0.30 },
				{ x: 1890, y: 350, r: 58, color: 0xffa654, alpha: 0.28 },
				{ x: 2740, y: 350, r: 58, color: 0xffa654, alpha: 0.28 },
				{ x: 4220, y: 490, r: 120, color: 0x38bdf8, alpha: 0.34 },
				{ x: 4320, y: 800, r: 88, color: 0x22d3ee, alpha: 0.26 },
			],
			particles: { kind: 'snow', count: 26, vx: [-24, -6], vy: [34, 72] },
			waypoints: [
				{ name: 'Làng Tuyết & Chuồng Yak', safe: true, x: 760, y: 640, desc: '3 nhà gỗ tuyết quây quanh lửa trại ấm và chuồng đàn yak.' },
				{ name: 'Cầu Treo Vực Băng', safe: true, x: 2300, y: 485, desc: 'Cầu treo dây gỗ rủ nhũ băng bắc qua hẻm vực sâu.' },
				{ name: 'Hang Băng Cổ Ngữ', safe: false, x: 3980, y: 615, desc: 'Cổng vòm hang băng phát sáng xanh & lãnh địa Băng Long.' },
			],
			portals: [
				{ id: 'ts_to_hn', x: 240, y: 495, color: 0x38bdf8, label: '📚 Về Hồ Nguyệt', prompt: '[E] hoặc Click: Quay về Tàng Kinh Các · Hồ Nguyệt', onTrigger: () => this.goToTangKinhCac() },
				{ id: 'ts_to_mv', x: 4460, y: 635, color: 0xef4444, label: '🔥 Tiến vào Ma Vực', prompt: '[E] hoặc Click: Sang Ma Vực', onTrigger: () => this.goToMaVuc() },
			],
		})

		// 3 chú bò yak lông dày sống động bên trong chuồng rào gỗ trống góc dưới trái!
		if (this.textures.exists('ts_prop_yak')) {
			[
				[330, 745, false, 1.0],
				[465, 710, true, 0.94],
				[565, 785, false, 0.88],
			].forEach(([yx, yy, fl, sc], idx) => {
				const yk = this.add.image(yx, yy, 'ts_prop_yak').setOrigin(0.5, 1).setScale(sc).setFlipX(fl).setDepth(yy)
				this.tweens.add({ targets: yk, y: yy - 3, duration: 900 + idx * 180, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
			})
		}

		// NPCs & Tương tác Listening (Đài Nghe Cổ Ngữ)
		spawnScenicNpc(this, {
			id: 'ts_captain', key: 'ts_npc_doitruong_s', name: 'Đội Trưởng Sơn', x: 965, y: 575,
			dialog: 'Ngoài kia gió rít lạnh buốt! Hãy sưởi ấm bên lửa trại rồi vượt Cầu Treo sang Hang Băng nhé.',
		})
		spawnScenicNpc(this, {
			id: 'ts_healer', key: 'ts_npc_ysi_s', name: 'Y Sĩ Tuyết', x: 600, y: 425,
			dialog: 'Đứng trước Hang Băng lắng nghe kỹ âm thanh — chiêu hệ Hỏa khắc chế Băng Long (+30% ST)!',
		})
		spawnScenicNpc(this, {
			id: 'ts_yak_girl', key: 'ts_npc_cobeyak_s', name: 'Cô Bé Chăn Yak', x: 745, y: 715,
			dialog: 'Đàn yak ấm áp trong chuồng gỗ rồi! Chạm vào hồ băng Cổ Ngữ phía Đông để luyện Listening nhé.',
		})
		spawnScenicNpc(this, {
			id: 'ts_hunter', key: 'ts_npc_thosan_s', name: 'Thợ Săn Tuyết', x: 3020, y: 520,
			dialog: 'Cầu treo an toàn rồi — đi theo các bia đá Cổ Ngữ là tới cổng Hang Băng!',
		})

		this.addInteractable({
			id: 'ts_listen_pool', x: 4320, y: 800, radius: 96, label: '🎧 Đài Nghe Cổ Ngữ', labelOffset: 42, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Luyện Nghe Cổ Ngữ (Listening)',
			onTrigger: () => this.openListening(),
		})

		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterId: 'tuyet_son_m2', x: 3440, y: 585, dx: 46, safePos: { x: 760, y: 640 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterId: 'boss_bang_long', isBoss: true, x: 4040, y: 605, dx: 30, safePos: { x: 760, y: 640 }, label: '👑 Boss Băng Long' })
	}

	openListening() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TuyetSonScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.('listen')
	}

	goToTangKinhCac() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('TangKinhCacScene', { spawn: { x: 3760, y: 790 } })
	}

	goToMaVuc() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('MaVucScene')
	}

	exitToLobby() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TuyetSonScene')
		this.scene.wake('BattleScene')
		battle?.game?.backToLobby?.()
	}

	update(_time, delta) {
		updateScenicScene(this, delta)
	}
}
