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

// Vùng 5 — Tuyết Sơn (Tranh nền pixel liền mạch 3840×2160)
export default class TuyetSonScene extends Phaser.Scene {
	constructor() {
		super('TuyetSonScene')
	}

	preload() {
		const onLoadErr = (f) => console.error(`[TuyetSon] load error: ${f.url}`)
		this.load.on('loaderror', onLoadErr)
		this.events.once('shutdown', () => this.load.off('loaderror', onLoadErr))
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
		const sx = this.spawnPos?.x ?? 1720
		const sy = this.spawnPos?.y ?? 1340

		createScenicWorld(this, {
			zoneKey: 'tuyet_son',
			zoneTitle: '❄️ Tuyết Sơn',
			mapKey: MAP.key,
			worldW: MAP.worldW,
			worldH: MAP.worldH,
			spawnX: sx,
			spawnY: sy,
			baseSpeed: 280,
			fadeColor: [10, 18, 30],
			particles: { kind: 'snow', count: 26, vx: [-24, -6], vy: [34, 72] },
			glows: [
				{ x: 2045, y: 1385, r: 105, color: 0xff8c3a, alpha: 0.28 },
				{ x: 1925, y: 420, r: 135, color: 0x38bdf8, alpha: 0.26 },
				{ x: 3325, y: 550, r: 145, color: 0x22d3ee, alpha: 0.28 },
				{ x: 3565, y: 1185, r: 120, color: 0xef4444, alpha: 0.30 },
			],
			waypoints: [
				{ name: 'Trạm Tuyết & Suối Nước Nóng', safe: true, x: 1620, y: 1220, desc: 'Nhà gỗ mái tuyết, suối nước nóng, lửa trại ấm áp & đàn bò yak.' },
				{ name: 'Động Băng & 2 Đình Học (Bắc)', safe: true, x: 1925, y: 540, desc: 'Hàn Băng Khẩu Đài, Tuyết Phong Thư Quán & hang pha lê xanh.' },
				{ name: 'Sông Băng & Hố Câu Cá (Nam)', safe: false, x: 2215, y: 1865, desc: 'Cầu gỗ vượt sông băng & sàn câu cá trên băng.' },
				{ name: 'Đài Băng Tuyết Quái Vương (Đông)', safe: false, x: 3325, y: 550, desc: 'Đài cổ ngữ băng & Boss Tuyết Quái Vương!' },
			],
			portals: [
				{ id: 'ts_to_hn', x: 520, y: 895, radius: 96, color: 0x38bdf8, alwaysBadge: true, label: '↩ Về Hồ Nguyệt', prompt: '[E] hoặc Click: Quay về Hồ Nguyệt (Vùng 4)', onTrigger: () => this.goToHoNguyet() },
				{ id: 'ts_to_mv', x: 3565, y: 1210, radius: 96, color: 0xef4444, alwaysBadge: true, label: '🔥 Sang Ma Vực', prompt: '[E] hoặc Click: Tiến vào Ma Vực (Vùng 6)', onTrigger: () => this.goToMaVuc() },
			],
		})

		spawnPixelfxLoop(this, 'campfire', 2045, 1390, { scale: 0.84 })
		spawnPixelfxLoop(this, 'ice_crystal', 1925, 420, { scale: 0.90 })
		spawnPixelfxLoop(this, 'ice_crystal', 3160, 480, { scale: 0.82 })
		spawnPixelfxLoop(this, 'ice_crystal', 3490, 480, { scale: 0.82 })

		if (this.textures.exists('ts_prop_yak')) {
			[[1660, 1420, false, 0.86], [1740, 1455, true, 0.84], [1815, 1435, false, 0.88], [1705, 1495, true, 0.82]].forEach(([yx, yy, fl, sc], idx) => {
				const yk = this.add.image(yx, yy, 'ts_prop_yak').setOrigin(0.5, 1).setScale(sc).setFlipX(fl).setDepth(yy)
				this.tweens.add({ targets: yk, y: yy - 3, duration: 920 + idx * 170, yoyo: true, repeat: -1 })
			})
		}

		spawnActionNpc(this, {
			id: 'ts_wood_1', v3Key: 'woodcutter', action: 'harvest', name: 'Tiều Phu Tây Trạm', x: 1890, y: 1185, flip: false, hideLabel: true,
			greet: 'Gom củi giữ lửa! "Stay warm!"',
			dialog: 'Gió tuyết lạnh lắm, ta chặt gỗ thông giữ ấm cho trạm. Trong tiếng Anh, "Wood" là gỗ!',
		})
		spawnActionNpc(this, {
			id: 'ts_wood_2', v3Key: 'woodcutter', action: 'harvest', name: 'Tiều Phu Bắc Trạm', x: 2040, y: 1120, flip: true, hideLabel: true,
			greet: 'Tuyết rơi dày quá! "Snow is falling."',
			dialog: 'Củi thông khô cháy rất lâu. Từ tiếng Anh hôm nay: "Winter" nghĩa là mùa đông giá lạnh.',
		})
		spawnActionNpc(this, {
			id: 'ts_spring_host', v3Key: 'tea_vendor', action: 'vendor', name: 'Bà Chủ Suối Nóng', x: 1585, y: 1150, flip: true, hideLabel: true,
			greet: 'Suối nước nóng thư giãn! "Hot spring!"',
			dialog: 'Ngâm mình trong làn nước ấm giúp hồi phục tinh thần sau chuyến leo núi. "Spring" nghĩa là suối nước!',
		})
		spawnActionNpc(this, {
			id: 'ts_guide', v3Key: 'mage', action: 'read', name: 'Trưởng Trạm Tuyết', x: 1935, y: 1295,
			greet: 'Sưởi ấm trước nhé! "Warm by the fire."',
			dialog: 'Phía Bắc có hang pha lê băng, phía Đông Bắc là Đài Băng Tuyết Quái Vương. "Snow" là tuyết trắng phủ đầy núi.',
		})
		spawnActionNpc(this, {
			id: 'ts_tea', v3Key: 'tea_vendor', action: 'vendor', name: 'Quán Trà Gừng Tuyết', x: 2215, y: 1235, hideLabel: true,
			greet: 'Trà gừng nóng hổi! "Hot ginger tea!"',
			dialog: 'Uống một ngụm trà gừng cho ấm người trước khi qua sông băng lạnh. "Warm" nghĩa là ấm áp!',
		})
		spawnActionNpc(this, {
			id: 'ts_smith', v3Key: 'blacksmith', action: 'forge', name: 'Thợ Rèn Hàn Thiết', x: 2335, y: 1320, flip: false, hideLabel: true,
			greet: 'Rèn giáp kháng băng! "Cold steel!"',
			prompt: '[E] hoặc Click: Mở Lò Rèn & Chế Tạo [C]',
			onTrigger: () => this.__openCraftingModal?.('weapon'),
		})
		spawnActionNpc(this, {
			id: 'ts_yak_girl', v3Key: 'yak_herder', action: 'harvest', name: 'Cô Bé Chăn Yak', x: 1850, y: 1475, flip: false, hideLabel: true,
			greet: 'Đàn yak ngoan lắm! "Gentle yaks!"',
			dialog: 'Đàn yak này chở quặng pha lê từ mỏ về trạm. Nhớ tránh xa sói tuyết phía Đông nhé!',
		})
		;[
			[2595, 1345, false, 'Thợ Mỏ Tây', 'Quặng xanh này gọi là "Crystal" trong Cổ Ngữ — rất cứng và phát sáng giữa đêm!'],
			[2845, 1085, true, 'Thợ Mỏ Giữa', 'Nhấn [C] để xem công thức Băng Phách Ngoa nhé!'],
			[3040, 900, false, 'Đội Trưởng Mỏ Băng', 'Hàn thiết ở đây dùng để rèn binh khí khắc chế Hỏa Ma Vực!'],
		].forEach(([mx, my, fl, mname, mdlg], i) => {
			spawnActionNpc(this, {
				id: `ts_miner_${i}`, v3Key: 'miner', action: 'mine', name: mname, x: mx, y: my, flip: fl, hideLabel: i < 2,
				greet: 'Keng! Quặng xanh! "Shiny crystal!"',
				dialog: mdlg,
			})
		})

		spawnVillagePet(this, { petKey: 'pet_fox', x: 1960, y: 1510, dx: 64, duration: 3600 })
		spawnVillagePet(this, { petKey: 'pet_shiba', x: 1675, y: 1290, dx: 52, duration: 3900 })
		spawnAmbientSmoke(this, 1340, 1185, { color: 0xe0f2fe, radius: 11, height: 58 })

		this.addInteractable({
			id: 'ts_listen_pool', x: 1925, y: 455, radius: 92, label: '🎧 Đài Nghe Cổ Ngữ (Bắc)', labelOffset: 44, labelColor: '#7dd3fc', ringColor: 0x38bdf8,
			prompt: '[E] hoặc Click: Luyện Nghe Cổ Ngữ (Listening)',
			onTrigger: () => this.openListening('listen'),
		})

		const tsWolfPack = [V3_VIDEO_ROSTER.snow_wolf, V3_VIDEO_ROSTER.snow_wolf]
		const tsGolemPack = [V3_VIDEO_ROSTER.ice_golem, V3_VIDEO_ROSTER.snow_wolf]
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 1090, y: 1985, dx: 42, scale: 0.62, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2660, y: 1985, dx: -42, scale: 0.62, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.snow_wolf, groupObjs: tsWolfPack, x: 2945, y: 1045, dx: 38, scale: 0.62, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 3120, y: 745, dx: 34, scale: 0.68, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 3325, y: 1125, dx: -36, scale: 0.68, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.ice_golem, groupObjs: tsGolemPack, x: 3495, y: 695, dx: 30, scale: 0.68, safePos: { x: 1620, y: 1220 } })
		spawnScenicPatrol(this, { zoneKey: 'tuyet_son', monsterObj: V3_VIDEO_ROSTER.boss_ice_yeti, groupObjs: [V3_VIDEO_ROSTER.snow_wolf, V3_VIDEO_ROSTER.ice_golem], isBoss: true, x: 3325, y: 525, dx: 0, scale: 1.15, safePos: { x: 1620, y: 1220 }, label: '👑 Tuyết Quái Vương' })
	}

	openListening(tab = 'listen') {
		const uiEl = document.getElementById('ui')
		if (uiEl) uiEl.style.display = ''
		const battle = this.scene.get('BattleScene')
		this.scene.stop('TuyetSonScene')
		this.scene.wake('BattleScene')
		battle?.game?.ui?.showDaily?.(tab)
	}

	goToHoNguyet() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('TangKinhCacScene', { spawn: { x: 3390, y: 1180 } })
	}

	goToMaVuc() {
		if (this.isTransitioning) return
		this.isTransitioning = true
		this.scene.stop('TuyetSonScene')
		this.scene.start('MaVucScene', { spawn: { x: 600, y: 885 } })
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
