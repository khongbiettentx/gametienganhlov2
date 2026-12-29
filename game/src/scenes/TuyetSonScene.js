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

const MAP = SAMPLE_ASSETS.scenicV3.tuyet_son

// Vùng 5 — Tuyết Sơn (chuẩn 1:1 theo tuyet son.mp4):
// Làng Nhà Gỗ Tuyết & 3 Lửa Trại + Chuồng Yak → 2 Cầu Treo Vực Băng (Sói Tuyết) → Mỏ Pha Lê Băng (Thợ Mỏ) → Hồ Băng Nứt & Hang Cổ Ngữ (Băng Cự Nhân + Boss Tuyết Quái Vương)
export default class TuyetSonScene extends Phaser.Scene {
	constructor() {
		super('TuyetSonScene')
	}

	preload() {
		this.load.on('loaderror', (f) => console.error(`[TuyetSon] load error: ${f.url}`))
		preloadScenicCommons(this, {
			mapKey: MAP.key,
			mapPath: MAP.path,
			vfxKeys: ['campfire', 'torch', 'ice_crystal'],
			v3NpcKeys: ['miner', 'tea_vendor', 'mage', 'blacksmith'],
			v3WildKeys: ['snow_wolf'],
			v3MobKeys: ['ice_golem'],
			v3BossKeys: ['ice_yeti'],
			extraNpcStand: [
				'ts_npc_doitruong_s', 'ts_npc_ysi_s', 'ts_npc_thosan_s', 'ts_npc_tieuphu_s', 'ts_npc_cobeyak_s',
				'vil_npc_soup_vendor_s', 'vil_npc_peddler_s', 'tl_npc_lukhach_s', 'sm_disc_forge1',
			],
		})
	}

	init(data) {
		this.spawnPos = data?.spawn || null
	}

	create() {
		const sx = this.spawnPos?.x ?? 520
		const sy = this.spawnPos?.y ?? 485

		const solidRects = [
			{ x: 0, y: 0, w: 5800, h: 100 },
		]
		const waterRects = [
			{ x: 2040, y: 200, w: 660, h: 660 }, // Hẻm vực băng sâu (chừa 2 cầu treo)
		]
		const bridgeRects = [
			{ x: 1990, y: 245, w: 740, h: 145 }, // Cầu treo trên
			{ x: 1990, y: 410, w: 740, h: 145 }, // Cầu treo dưới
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
			baseSpeed: 260,
			fadeColor: [10, 18, 30],
			particles: { kind: 'snow', count: 26, vx: [-24, -6], vy: [34, 72] },
			glows: [
				{ x: 525, y: 425, r: 95, color: 0xff8c3a, alpha: 0.28 },
				{ x: 3560, y: 470, r: 145, color: 0x38bdf8, alpha: 0.26 },
				{ x: 5400, y: 420, r: 145, color: 0x22d3ee, alpha: 0.34 },
			],
			waypoints: [
				{ name: 'Làng Tuyết & Chuồng Yak', safe: true, x: 520, y: 485, desc: 'Nhà gỗ mái tuyết, 3 lửa trại ấm áp & đàn bò yak trong rào.' },
				{ name: '2 Cầu Treo Vực Băng', safe: false, x: 2350, y: 475, desc: 'Hai cầu treo tuyết giữa hai tháp canh & bầy sói tuyết trắng.' },
				{ name: 'Mỏ Pha Lê Băng', safe: false, x: 3560, y: 485, desc: 'Thợ mỏ vung cuốc bên các cụm tinh thể băng phát sáng xanh.' },
				{ name: 'Hồ Băng & Hang Tuyết Quái', safe: false, x: 4920, y: 495, desc: 'Băng Cự Nhân tuần tra hồ băng nứt trước Hang Tuyết Quái Vương!' },
			],
			portals: [
				{ id: 'ts_to_hn', x: 145, y: 550, color: 0x38bdf8, label: '🌙 Về Hồ Nguyệt', prompt: '[E] hoặc Click: Quay về Hồ Nguyệt (Vùng 4)', onTrigger: () => this.goToHoNguyet() },
				{ id: 'ts_to_mv', x: 5625, y: 525, color: 0xef4444, label: '🔥 Vào Ma Vực', prompt: '[E] hoặc Click: Tiến vào Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
			],
		})

		// Hiệu ứng VFX pixel-art thật (pixelfx)
		spawnPixelfxLoop(this, 'campfire', 555, 465, { scale: 0.88 })
		spawnPixelfxLoop(this, 'campfire', 585, 675, { scale: 0.84 })
		spawnPixelfxLoop(this, 'campfire', 3690, 560, { scale: 0.82 })
		spawnPixelfxLoop(this, 'torch', 2015, 290, { scale: 0.72 })
		spawnPixelfxLoop(this, 'torch', 2690, 340, { scale: 0.72 })
		spawnPixelfxLoop(this, 'ice_crystal', 3320, 445, { scale: 0.85 })
		spawnPixelfxLoop(this, 'ice_crystal', 3580, 515, { scale: 0.92 })
		spawnPixelfxLoop(this, 'ice_crystal', 4940, 365, { scale: 0.95 })

		// 5 chú bò yak sống động gọn trong chuồng rào gỗ!
		if (this.textures.exists('ts_prop_yak')) {
			[[1135, 515, false, 0.80], [1195, 490, true, 0.78], [1245, 535, false, 0.82], [1165, 560, true, 0.76], [1225, 575, false, 0.74]].forEach(([yx, yy, fl, sc], idx) => {
				const yk = this.add.image(yx, yy, 'ts_prop_yak').setOrigin(0.5, 1).setScale(sc).setFlipX(fl).setDepth(yy)
				this.tweens.add({ targets: yk, y: yy - 3, duration: 920 + idx * 170, yoyo: true, repeat: -1 })
			})
		}

		// Chia rõ 4 tiểu khu Tuyết Sơn (Lửa Trại Bắc/Nam & Rừng Thông / Lều Chợ & Lò Rèn / Chuồng Yak & Đường Đông / Mỏ Pha Lê)
		// === KHU 1: LỬA TRẠI GIỮA LÀNG & BÌA RỪNG THÔNG TÂY (x = 330..670) ===
		spawnActionNpc(this, { id: 'ts_med', key: 'ts_npc_ysi_s', action: 'campfire', x: 515, y: 360, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_traveler', key: 'tl_npc_lukhach_s', action: 'campfire', x: 650, y: 360, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_wood', key: 'ts_npc_tieuphu_s', action: 'harvest', x: 340, y: 505, hideLabel: true })
		spawnActionNpc(this, {
			id: 'ts_guide', v3Key: 'mage', action: 'read', name: 'Trưởng Trạm Tuyết', x: 540, y: 475,
			dialog: 'Bên phải là chuồng yak, qua 2 cầu treo vực băng là tới mỏ pha lê xanh. Hãy sưởi ấm trước nhé!',
		})
		spawnActionNpc(this, { id: 'ts_soup', key: 'vil_npc_soup_vendor_s', action: 'vendor', x: 495, y: 695, hideLabel: true })

		// === KHU 2: LỀU CHỢ, LÒ RÈN & ĐƯỜNG CHÍNH (trước hiên lều, không đè mái) ===
		spawnActionNpc(this, { id: 'ts_tea', v3Key: 'tea_vendor', action: 'vendor', x: 755, y: 495, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_smith', v3Key: 'blacksmith', action: 'forge', x: 890, y: 525, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_subsmith', key: 'sm_disc_forge1', action: 'forge', x: 970, y: 555, flip: true, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_cap', key: 'ts_npc_doitruong_s', action: 'guard', x: 685, y: 540, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_water', key: 'vil_npc_peddler_s', action: 'water_carry', dx: 115, duration: 4600, x: 770, y: 585, hideLabel: true })

		// === KHU 3: CHUỒNG BÒ YAK & ĐƯỜNG ĐÔNG (x = 920..1070) ===
		spawnActionNpc(this, { id: 'ts_yak_girl', key: 'ts_npc_cobeyak_s', action: 'breathe', x: 1070, y: 560, flip: false, hideLabel: true })
		spawnActionNpc(this, { id: 'ts_hunter', key: 'ts_npc_thosan_s', action: 'patrol', dx: 110, duration: 4200, x: 920, y: 635, hideLabel: true })

		// === KHU 4: MỎ PHA LÊ BĂNG (5 thợ mỏ chia đều tại các vỉa pha lê đi bộ được!) ===
		;[
			[3120, 440, false], [3280, 472, true], [3600, 370, false], [3825, 435, true],
		].forEach(([mx, my, fl], i) => {
			spawnActionNpc(this, { id: `ts_miner_${i}`, v3Key: 'miner', action: 'mine', x: mx, y: my, flip: fl, hideLabel: true })
		})
		spawnActionNpc(this, {
			id: 'ts_miner_lead', v3Key: 'miner', action: 'mine', name: 'Đội Trưởng Mỏ Băng', x: 3440, y: 435, flip: false,
			dialog: 'Hàn thiết và tinh thể băng ở đây dùng để rèn binh khí khắc chế Hỏa Ma Vực!',
		})

		// Thú nuôi sưởi ấm + khói ống khói nhà gỗ tuyết + cờ trạm tuyết
		spawnVillagePet(this, { petKey: 'pet_fox', x: 540, y: 525, dx: 64, duration: 3600 })
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 405, y: 625, dx: 52, duration: 3900 })
		spawnAmbientSmoke(this, 420, 325, { color: 0xe0f2fe, radius: 9, height: 64 })
		spawnAmbientSmoke(this, 865, 345, { color: 0xcbd5e1, radius: 8, height: 58 })
		spawnAmbientBanner(this, 695, 415, { color: 0x0284c7, accent: 0xe0f2fe })
		this.addInteractable({
			id: 'ts_listen_pool', x: 5260, y: 635, radius: 92, label: '🎧 Đài Nghe Cổ Ngữ', labelOffset: 42, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Luyện Nghe Cổ Ngữ (Listening)',
			onTrigger: () => this.openListening(),
		})

		// Quái vật & Boss đúng video tuyet son.mp4
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, x: 2290, y: 315, dx: 74, scale: 0.56, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, x: 2430, y: 485, dx: -72, scale: 0.58, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, x: 4595, y: 485, dx: 48, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, x: 4840, y: 585, dx: -44, scale: 0.62, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.boss_ice_yeti, isBoss: true, x: 5090, y: 465, dx: 22, scale: 1.04, safePos: { x: 520, y: 485 }, label: '👑 Tuyết Quái Vương' })
	}

	openListening() {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TuyetSonScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.('listen')
	}

	goToHoNguyet() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('TangKinhCacScene', { spawn: { x: 5440, y: 455 } })
	}

	goToMaVuc() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('MaVucScene', { spawn: { x: 840, y: 515 } })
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
