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
			v3NpcKeys: ['miner', 'tea_vendor', 'mage', 'blacksmith', 'woodcutter', 'yak_herder'],
			v3WildKeys: ['snow_wolf'],
			v3MobKeys: ['ice_golem'],
			v3BossKeys: ['ice_yeti'],
			extraNpcStand: [],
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
				{ id: 'ts_to_mv', x: 5505, y: 525, color: 0xef4444, label: '🔥 Vào Ma Vực', prompt: '[E] hoặc Click: Tiến vào Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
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

		// Trạm Tuyết Sơn — 100% NPC có hoạt ảnh thật gắn đúng nghề vùng tuyết & tương tác được!
		// === KHU 1: LỬA TRẠI & RỪNG THÔNG ===
		spawnActionNpc(this, {
			id: 'ts_wood_1', v3Key: 'woodcutter', action: 'harvest', name: 'Tiều Phu Tây Trạm', x: 340, y: 505, flip: false, hideLabel: true,
			greet: 'Gom củi giữ lửa! "Stay warm!"',
			dialog: 'Gió tuyết lạnh lắm, ta chặt gỗ thông giữ ấm cho 2 bếp lửa trại. Trong tiếng Anh, "Wood" là gỗ!',
		})
		spawnActionNpc(this, {
			id: 'ts_wood_2', v3Key: 'woodcutter', action: 'harvest', name: 'Tiều Phu Bắc Trạm', x: 645, y: 390, flip: true, hideLabel: true,
			greet: 'Tuyết rơi dày quá! "Snow is falling."',
			dialog: 'Củi thông khô cháy rất lâu. Từ tiếng Anh hôm nay: "Winter" nghĩa là mùa đông giá lạnh.',
		})
		spawnActionNpc(this, {
			id: 'ts_guide', v3Key: 'mage', action: 'read', name: 'Trưởng Trạm Tuyết', x: 470, y: 465,
			greet: 'Sưởi ấm trước nhé! "Warm by the fire."',
			dialog: 'Bên phải là chuồng yak, qua 2 cầu treo vực băng là tới mỏ pha lê xanh. Hãy sưởi ấm trước nhé! "Snow" là tuyết trắng phủ đầy núi.',
		})
		spawnActionNpc(this, {
			id: 'ts_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Trà Gừng Tuyết', x: 735, y: 475, hideLabel: true,
			greet: 'Trà gừng nóng hổi! "Hot ginger tea!"',
			dialog: 'Uống một ngụm trà gừng cho ấm người trước khi qua cầu treo gió lạnh. "Warm" nghĩa là ấm áp!',
		})

		// === KHU 2: LÒ RÈN TUYẾT SƠN & CHUỒNG BÒ YAK ===
		spawnActionNpc(this, {
			id: 'ts_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Hàn Thiết', x: 900, y: 535, flip: false, hideLabel: true,
			greet: 'Rèn giáp kháng băng! "Cold steel!"',
			prompt: '[E] hoặc Click: Mở Lò Rèn & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'ts_yak_girl', v3Key: 'yak_herder', action: 'harvest', name: 'Cô Bé Chăn Yak', x: 1050, y: 610, flip: false, hideLabel: true,
			greet: 'Đàn yak ngoan lắm! "Gentle yaks!"',
			dialog: '5 chú bò yak này chở quặng pha lê từ mỏ về trạm. Nhớ tránh xa sói tuyết ngoài 2 cầu treo nhé!',
		})

		// === KHU 4: MỎ PHA LÊ BĂNG (5 thợ mỏ chia đều tại các vỉa pha lê đi bộ được!) ===
		;[
			[3120, 440, false, 'Thợ Mỏ Bắc', 'Quặng xanh này gọi là "Crystal" trong Cổ Ngữ — rất cứng và phát sáng giữa đêm!'],
			[3280, 472, true, 'Thợ Mỏ Tây', 'Đào pha lê cần kiên nhẫn từng nhát cuốc. Nhấn [C] để xem công thức Băng Phách Ngoa nhé!'],
			[3600, 370, false, 'Thợ Mỏ Giữa', 'Cẩn thận trơn trượt quanh hồ băng nứt phía Đông — "Ice" là lớp băng dày đó!'],
			[3825, 435, true, 'Thợ Mỏ Đông', 'Chúng ta sắp gom đủ Hàn thiết cho trạm rồi. Chúc đạo hữu sớm hạ Tuyết Quái Vương!'],
		].forEach(([mx, my, fl, mname, mdlg], i) => {
			spawnActionNpc(this, {
				id: `ts_miner_${i}`, v3Key: 'miner', action: 'mine', name: mname, x: mx, y: my, flip: fl, hideLabel: true,
				greet: 'Keng! Quặng xanh! "Shiny crystal!"',
				dialog: mdlg,
			})
		})
		spawnActionNpc(this, {
			id: 'ts_miner_lead', v3Key: 'miner', action: 'mine', name: 'Đội Trưởng Mỏ Băng', x: 3440, y: 435, flip: false,
			greet: 'Hàn thiết thượng hạng! "Strong iron!"',
			dialog: 'Hàn thiết và tinh thể băng ở đây dùng để rèn binh khí khắc chế Hỏa Ma Vực! Nhớ mang đủ đan dược trước khi vào hang.',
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

		// Quái trận đông đảo (4 Sói Tuyết + 4 Băng Cự Nhân) & BOSS Tuyết Quái Vương ngay TÂM cửa hang Cổ Ngữ!
		const tsWolfPack = [V3_VIDEO_ROSTER.snow_wolf, V3_VIDEO_ROSTER.snow_wolf]
		const tsGolemPack = [V3_VIDEO_ROSTER.ice_golem, V3_VIDEO_ROSTER.snow_wolf]
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2180, y: 315, dx: 54, scale: 0.56, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2430, y: 485, dx: -52, scale: 0.58, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2610, y: 330, dx: -44, scale: 0.56, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2820, y: 465, dx: 40, scale: 0.56, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 4420, y: 465, dx: 38, scale: 0.62, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 4660, y: 540, dx: -38, scale: 0.62, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 4880, y: 460, dx: 40, scale: 0.64, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 5060, y: 585, dx: -36, scale: 0.62, safePos: { x: 520, y: 485 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.boss_ice_yeti, groupObjs: [V3_VIDEO_ROSTER.snow_wolf, V3_VIDEO_ROSTER.ice_golem], isBoss: true, x: 5385, y: 535, dx: 0, scale: 1.12, safePos: { x: 520, y: 485 }, label: '👑 Tuyết Quái Vương' })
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
