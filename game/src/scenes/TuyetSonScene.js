import Phaser from 'phaser';
import { attachMinimapAndWorldMap, attachZoneHudAndQuestCard, attachMapPerformanceAndSprint, attachSubzoneSystem, addLivingWaterfall, populateZoneNpcsAndSecrets, addContactShadow, spawnPatrolMonsters, preloadHeroSpritesheets, resolveHeroAvatar, applyHeroVisualEquipment } from './MapNavigation.js';
import { playZoneIntroCutscene } from '../ui/cutscenes.js';
import audio from '../audio.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = 3200;
const WORLD_H = 2400;
const TILE_SIZE = 32;
const MAP_COLS = 100; // 3200 / 32
const TILE_TOP_Y = 384; // Leave upper 384px for ice cave arch & peaks
const MAP_ROWS = 63; // 63 * 32 = 2016 -> 384 + 2016 = 2400

const BOUNDS = {
	minX: 44,
	maxX: WORLD_W - 44,
	minY: TILE_TOP_Y + 36,
	maxY: WORLD_H - 28,
};

// Tile indices in ts_tileset_v2.png (256x32 -> 8 tiles of 32x32):
// 0=smooth snow, 1=sparkling frost, 2=vertical path, 3=cracked stone, 4=frozen ice, 5=ice bank, 6=cliff, 7=tundra
const T_SNOW = 0;
const T_PATH = 3;
const T_ICE = 4;
const T_EDGE_PATH = 1;
const T_ICE_BANK = 5;
const T_TOP_TUFT = 6;

export default class TuyetSonScene extends Phaser.Scene {
	constructor() {
		super({ key: 'TuyetSonScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'tang_kinh_cac';
	}

	preload() {
		this.load.image('tuyet_son_bg', SAMPLE_ASSETS.backgrounds.tuyet_son_bg);
		this.load.image('tuyet_son_tiles', SAMPLE_ASSETS.tilesets.tuyet_son_tiles.path);

		this.load.image('ice_crystal', SAMPLE_ASSETS.obstacles.ice_crystal);
		this.load.image('pine_snow', SAMPLE_ASSETS.obstacles.pine_snow);
		this.load.image('frost_altar', SAMPLE_ASSETS.obstacles.frost_altar);
		this.load.image('snow_lantern', SAMPLE_ASSETS.obstacles.snow_lantern);
		this.load.image('frost_rock', SAMPLE_ASSETS.obstacles.frost_rock);
		this.load.image('frozen_bush', SAMPLE_ASSETS.obstacles.frozen_bush);
		this.load.image('portal_gate', SAMPLE_ASSETS.obstacles.portal_gate);
		for (const k of [
			'ts_prop_leu_trai', 'ts_prop_lua_trai', 'ts_prop_tinh_the', 'ts_prop_cay_thong',
			'ts_prop_cui_kho', 'ts_prop_den_da', 'ts_prop_coc_cau', 'ts_prop_ruong_bang', 'ts_prop_yak',
			'ts_str_tent', 'ts_str_gate_monster', 'ts_str_gate_boss',
			'ts_str_fence_h', 'ts_str_fence_v', 'ts_str_bridge_rail',
			'ts_flora_pine_tall', 'ts_flora_pine_med', 'ts_flora_pine_sm', 'ts_flora_stump',
			'ts_flora_shrub', 'ts_flora_berry', 'ts_flora_snow_lg', 'ts_flora_snow_md', 'ts_flora_snow_sm',
			'ts_flora_rock_lg', 'ts_flora_rock_md', 'ts_flora_rock_sm', 'ts_flora_crystals', 'ts_flora_torch',
			'lm_wf_ice', 'lm_tree_wind_spruce', 'lm_bonfire', 'lm_crystal_boulder', 'lm_bridge_stone', 'lm_stele_lore', 'lm_gazebo',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}

		preloadHeroSpritesheets(this);
		this.avatarCfg = resolveHeroAvatar(this);

		if (!this.textures.exists('vfx_magic_circle')) {
			this.load.atlas('vfx_magic_circle', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json');
		}
		if (!this.textures.exists('vfx_halo')) {
			this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json');
		}
	}

	init(data) {
		this.spawnPos = data?.spawn || null;
	}

	create() {
		this.colliders = [];
		this.interactables = [];
		this.crystals = [];
		this.collectedCount = 0;
		this.snowFar = [];
		this.snowNear = [];
		this.mistPuffs = [];
		this.isTransitioning = false;

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(260, 10, 18, 30);
		if (this.physics?.world) {
			this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
		}

		// 1. Parallax 2K Ice Cave & Mountain Background (zero black edges at 3200x2400)
		this.add
			.image(0, 0, 'tuyet_son_bg')
			.setOrigin(0, 0)
			.setScale(1.38)
			.setScrollFactor(0.2, 0.15)
			.setDepth(0);

		// 2. Tilemap Terrain (100 x 63 tiles of 32x32)
		this.buildTilemap();

		// 3. Animations (Player & VFX)
		this.ensureAnimations();

		// 4. Props, Landmarks, Portals & Living Effects
		this.createAreasAndProps();
		this.createPlayer();
		this.createLowMist();
		this.createSnowParticles();
		this.createHud();

		// 5. Camera follow
		this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

		// 6. Controls
		this.cursors = this.input.keyboard.createCursorKeys();
		this.keys = this.input.keyboard.addKeys({
			up: Phaser.Input.Keyboard.KeyCodes.W,
			down: Phaser.Input.Keyboard.KeyCodes.S,
			left: Phaser.Input.Keyboard.KeyCodes.A,
			right: Phaser.Input.Keyboard.KeyCodes.D,
			interact: Phaser.Input.Keyboard.KeyCodes.E,
		});

		this.input.keyboard.on('keydown-E', () => this.tryInteract());
		this.input.keyboard.on('keydown-ESC', () => this.exitToLobby());

		this.showBanner('❄️ Tuyết Sơn – Lắng Nghe Cổ Ngữ Giữa Băng Tuyết');
	}

	buildTilemap() {
		const grid = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(T_SNOW));

		const paintRect = (c0, r0, c1, r1, tileId) => {
			for (let r = Math.max(0, r0); r <= Math.min(MAP_ROWS - 1, r1); r++) {
				for (let c = Math.max(0, c0); c <= Math.min(MAP_COLS - 1, c1); c++) {
					grid[r][c] = tileId;
				}
			}
		};

		// Top tufted snow border along TILE_TOP_Y
		for (let c = 0; c < MAP_COLS; c++) {
			grid[0][c] = T_TOP_TUFT;
		}

		// Main west-to-east stone path (Cửa hang băng -> Đài nghe Cổ Ngữ -> Cổng Ma Vực)
		// Rows 25..28 correspond to y ~ 1184..1312
		paintRect(3, 25, 95, 28, T_PATH);

		// Central Plaza around Frost Altar (x ~ 1750..2280, y ~ 1080..1460)
		// cols 55..71, rows 22..33
		paintRect(55, 22, 71, 33, T_PATH);
		paintRect(58, 24, 68, 31, T_EDGE_PATH);
		paintRect(60, 25, 66, 30, T_PATH);

		// Upper branch: Rừng tùng phủ tuyết (x: 580..1760, y: 520..1020 -> cols 18..55, rows 4..20)
		paintRect(22, 12, 24, 25, T_EDGE_PATH); // North connector from main path
		paintRect(22, 10, 52, 12, T_EDGE_PATH); // Winding pine forest trail
		paintRect(50, 12, 52, 25, T_EDGE_PATH); // Rejoin near Frost Altar plaza
		paintRect(32, 6, 42, 10, T_EDGE_PATH); // Secret northern clearing for rare crystals

		// Lower branch: Hồ băng đóng cứng (x: 680..1860, y: 1520..2260 -> cols 21..58, rows 35..58)
		paintRect(25, 29, 27, 36, T_EDGE_PATH); // South connector
		paintRect(53, 29, 55, 36, T_EDGE_PATH); // East-south connector
		// Frozen lake basin
		paintRect(22, 37, 57, 56, T_ICE);
		// Ice bank borders around lake
		paintRect(22, 36, 57, 36, T_ICE_BANK);
		paintRect(22, 57, 57, 57, T_ICE_BANK);
		// Small snowy island in the middle of the frozen lake (cols 37..44, rows 44..49)
		paintRect(37, 44, 44, 49, T_SNOW);
		paintRect(39, 45, 42, 48, T_PATH);
		// Ice path connecting island north & south
		paintRect(39, 37, 41, 44, T_ICE);

		// Soft edge borders along main path
		for (let c = 4; c < 95; c++) {
			if (grid[24][c] === T_SNOW) grid[24][c] = T_EDGE_PATH;
			if (grid[29][c] === T_SNOW) grid[29][c] = T_EDGE_PATH;
		}

		const map = this.make.tilemap({
			data: grid,
			tileWidth: TILE_SIZE,
			tileHeight: TILE_SIZE,
		});
		const tiles = map.addTilesetImage('tuyet_son_tiles', 'tuyet_son_tiles', TILE_SIZE, TILE_SIZE, 0, 0);
		const layer = map.createLayer(0, tiles, 0, TILE_TOP_Y);
		layer.setDepth(2);
	}

	ensureAnimations() {
		this.avatarCfg = resolveHeroAvatar(this);
		if (this.textures.exists('vfx_magic_circle') && !this.anims.exists('tuyet_son_magic_circle')) {
			const mcFrames = this.textures
				.get('vfx_magic_circle')
				.getFrameNames()
				.filter((f) => f !== '__BASE')
				.map((frame) => ({ key: 'vfx_magic_circle', frame }));
			if (mcFrames.length > 0) {
				this.anims.create({
					key: 'tuyet_son_magic_circle',
					frames: mcFrames,
					frameRate: 12,
					repeat: -1,
				});
			}
		}
		if (this.textures.exists('vfx_halo') && !this.anims.exists('tuyet_son_halo')) {
			const haloFrames = this.textures
				.get('vfx_halo')
				.getFrameNames()
				.filter((f) => f !== '__BASE')
				.map((frame) => ({ key: 'vfx_halo', frame }));
			if (haloFrames.length > 0) {
				this.anims.create({
					key: 'tuyet_son_halo',
					frames: haloFrames,
					frameRate: 12,
					repeat: -1,
				});
			}
		}
	}

	addShadow(x, y, rx = 44, ry = 14, alpha = 0.28) {
		const sh = addContactShadow(this, x, y, rx * 2.2, ry * 2.2, 4);
		sh.setDepth(Math.max(4, y - 4));
		return sh;
	}

	addProp(x, y, textureKey, scale = 1, colliderW = 0, colliderH = 0, shadowRx = 42) {
		this.addShadow(x, y + 2, shadowRx, Math.max(10, Math.round(shadowRx * 0.3)), 0.26);
		const spr = this.add.image(x, y, textureKey).setOrigin(0.5, 0.9).setScale(scale);
		spr.setDepth(y);
		if (colliderW > 0 && colliderH > 0) {
			this.colliders.push({
				x: x - colliderW / 2,
				y: y - colliderH,
				w: colliderW,
				h: colliderH,
			});
		}
		return spr;
	}

	addPortalVfx(x, y, tint = 0x38bdf8, scale = 0.95) {
		if (this.anims.exists('tuyet_son_magic_circle')) {
			const circle = this.add
				.sprite(x, y + 4, 'vfx_magic_circle')
				.setScale(scale)
				.setTint(tint)
				.setAlpha(0.75)
				.setDepth(5);
			circle.play('tuyet_son_magic_circle');
		}
		if (this.anims.exists('tuyet_son_halo')) {
			const halo = this.add
				.sprite(x, y - 24, 'vfx_halo')
				.setScale(scale * 0.85)
				.setTint(tint)
				.setAlpha(0.45)
				.setDepth(y + 2);
			halo.play('tuyet_son_halo');
		}
	}

	createAreasAndProps() {
		// 1) Cửa hang băng (Portal back to Tàng Kinh Các)
		this.addPortalVfx(180, 1265, 0x38bdf8, 0.95);
		const backPortal = this.addProp(180, 1265, 'portal_gate', 0.92, 74, 34, 48);
		this.add
			.text(180, 1140, '📚 Về Tàng Kinh Các', {
				fontSize: '14px',
				fontStyle: 'bold',
				color: '#e0f2fe',
				backgroundColor: 'rgba(15, 23, 42, 0.78)',
				padding: { x: 8, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(backPortal, 180, 1265, 115, '[E] Về Tàng Kinh Các', () => this.goToTangKinhCac());

		// Entrance lanterns & rocks
		this.addProp(320, 1145, 'snow_lantern', 0.95, 36, 20, 26);
		this.addProp(320, 1385, 'snow_lantern', 0.95, 36, 20, 26);
		this.addProp(115, 1085, 'frost_rock', 1.05, 68, 32, 38);
		this.addProp(125, 1445, 'frost_rock', 1.1, 70, 32, 40);
		this.addProp(440, 1095, 'frozen_bush', 0.95, 0, 0, 28);
		this.addProp(460, 1410, 'frozen_bush', 0.95, 0, 0, 28);

		// 2) Rừng tùng phủ tuyết (Upper branch: x 580..1760, y 520..1020)
		this.add
			.text(1180, 480, '🌲 Rừng Tùng Phủ Tuyết', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#bae6fd',
				backgroundColor: 'rgba(15, 23, 42, 0.72)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);

		const pinePositions = [
			[640, 620],
			[820, 560],
			[1020, 540],
			[1380, 540],
			[1580, 600],
			[1720, 740],
			[610, 860],
			[920, 920],
			[1220, 910],
			[1510, 930],
			[890, 680],
			[1420, 690],
		];
		pinePositions.forEach(([px, py]) => {
			this.addProp(px, py, 'pine_snow', 1.05, 58, 28, 52);
		});

		const upperDetails = [
			['frost_rock', 740, 720, 0.95, 62, 28],
			['frost_rock', 1640, 830, 1.0, 64, 28],
			['frozen_bush', 790, 830, 0.9, 0, 0],
			['frozen_bush', 1120, 640, 0.95, 0, 0],
			['frozen_bush', 1320, 840, 0.9, 0, 0],
			['snow_lantern', 750, 1020, 0.9, 34, 18],
			['snow_lantern', 1650, 1020, 0.9, 34, 18],
		];
		upperDetails.forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 30));

		// 3) Hồ băng đóng cứng & đảo băng nhỏ (Lower branch: x 680..1860, y 1520..2260)
		this.add
			.text(1290, 1520, '🧊 Hồ Băng Đóng Cứng', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#a5f3fc',
				backgroundColor: 'rgba(15, 23, 42, 0.72)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(2350);

		// Island props (island center x: 1180..1440, y: 1820..2020)
		this.addProp(1240, 1860, 'pine_snow', 0.9, 48, 24, 44);
		this.addProp(1380, 1930, 'snow_lantern', 0.95, 34, 18, 24);
		this.addProp(1290, 1965, 'frozen_bush', 0.9, 0, 0, 26);

		// Lake perimeter rocks & pines
		[
			['frost_rock', 730, 1630, 1.1, 70, 30],
			['frost_rock', 1800, 1650, 1.05, 68, 30],
			['frost_rock', 760, 2170, 1.1, 70, 30],
			['frost_rock', 1780, 2190, 1.05, 68, 30],
			['pine_snow', 640, 1880, 1.0, 56, 26],
			['pine_snow', 1920, 1900, 1.0, 56, 26],
			['snow_lantern', 860, 1540, 0.9, 34, 18],
			['snow_lantern', 1700, 1540, 0.9, 34, 18],
		].forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 36));

		// Collectible Ice Crystals across Rừng tùng, Hồ băng, and main path (6 crystals)
		const crystalSpots = [
			{ x: 1160, y: 630, label: 'Tinh Thể Băng Cổ (Rừng Tùng)' },
			{ x: 1500, y: 770, label: 'Tinh Thể Băng Tinh Khiết' },
			{ x: 1320, y: 1875, label: 'Băng Tâm Đảo Tuyết' },
			{ x: 960, y: 2050, label: 'Tinh Thể Hồ Băng' },
			{ x: 1640, y: 2060, label: 'Tinh Thể Băng Hàn' },
			{ x: 1120, y: 1220, label: 'Tinh Thể Tuyết Sơn' },
		];
		crystalSpots.forEach((spot, idx) => {
			const sh = this.addShadow(spot.x, spot.y + 2, 26, 9, 0.25);
			const spr = this.add.image(spot.x, spot.y, 'ice_crystal').setOrigin(0.5, 0.9).setScale(0.75);
			spr.setDepth(spot.y);
			this.tweens.add({
				targets: spr,
				y: spot.y - 5,
				duration: 1300 + idx * 140,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.easeInOut',
			});
			const item = { spr, sh, x: spot.x, y: spot.y, collected: false };
			this.crystals.push(item);
			this.registerInteractable(spr, spot.x, spot.y, 90, `[E] Thu thập ${spot.label}`, () => {
				if (item.collected) return;
				item.collected = true;
				spr.destroy();
				sh.destroy();
				this.collectedCount += 1;
				this.zoneHud?.refresh(`❄️ ${this.collectedCount}/6`);
				this.showBanner(`✨ Đã thu thập ${spot.label} (${this.collectedCount}/6)!`);
			});
		});

		// 4) Đài nghe Cổ Ngữ (frost_altar) at center peak (2020, 1230)
		this.addPortalVfx(2020, 1230, 0x67e8f9, 1.15);
		const altar = this.addProp(2020, 1230, 'frost_altar', 1.05, 86, 40, 56);
		this.add
			.text(2020, 1065, '🎧 Đài Nghe Cổ Ngữ (Listening)', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#67e8f9',
				backgroundColor: 'rgba(15, 23, 42, 0.84)',
				padding: { x: 10, y: 5 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(altar, 2020, 1230, 125, '[E] Luyện Listening – Đài Cổ Ngữ', () =>
			this.openListening()
		);

		// 4 lanterns framing Frost Altar plaza
		[
			[1810, 1110],
			[2230, 1110],
			[1810, 1390],
			[2230, 1390],
		].forEach(([lx, ly]) => this.addProp(lx, ly, 'snow_lantern', 0.95, 36, 20, 26));

		// Eastward snowy scenery between Frost Altar and Ma Vực gate
		this.addProp(2450, 1070, 'pine_snow', 1.05, 56, 28, 50);
		this.addProp(2480, 1440, 'pine_snow', 1.0, 54, 26, 48);
		this.addProp(2680, 1110, 'frost_rock', 1.05, 68, 30, 38);
		this.addProp(2720, 1420, 'frozen_bush', 0.95, 0, 0, 28);

		// 5) Cổng Ma Vực (Unlocked two-way portal at x=2980, y=1240)
		this.addPortalVfx(2980, 1240, 0xef4444, 0.95);
		const maVucPortal = this.addProp(2980, 1240, 'portal_gate', 0.95, 74, 34, 48);
		maVucPortal.setTint(0xf87171);
		this.add
			.text(2980, 1115, '🔥 Cổng Ma Vực', {
				fontSize: '14px',
				fontStyle: 'bold',
				color: '#fecaca',
				backgroundColor: 'rgba(15, 23, 42, 0.8)',
				padding: { x: 8, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(maVucPortal, 2980, 1240, 115, '[E] Tiến vào Ma Vực', () => {
			this.goToMaVuc();
		});
	}

	registerInteractable(target, x, y, radius, label, callback) {
		this.interactables.push({ target, x, y, radius, label, callback });
		target.setInteractive({ useHandCursor: true });
		target.on('pointerdown', () => {
			const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
			if (dist <= radius + 90) {
				callback();
			} else {
				this.showBanner('Hãy tiến lại gần hơn để tương tác!');
			}
		});
	}

	createPlayer() {
		let startX = this.spawnPos?.x ?? 320;
		let startY = this.spawnPos?.y ?? 1260;
		if (!this.spawnPos && this.spawnFrom === 'ma_vuc') {
			startX = 2820;
			startY = 1260;
		}
		this.playerShadow = addContactShadow(this, startX, startY + 2, 46, 15, startY - 2);
		this.player = this.add.sprite(startX, startY, this.avatarCfg.key, 0);
		this.player.setOrigin(0.5, 0.86);
		this.player.setScale(1.12);
		this.player.setDepth(startY);
		this.playerShadow.setDepth(startY - 2);
		applyHeroVisualEquipment(this, this.player);
		this.player.play(this.avatarCfg.anims.idle.key);
	}

	createLowMist() {
		for (let i = 0; i < 14; i++) {
			const mx = Phaser.Math.Between(120, WORLD_W - 120);
			const my = Phaser.Math.Between(TILE_TOP_Y + 80, WORLD_H - 90);
			const mist = this.add
				.ellipse(mx, my, Phaser.Math.Between(220, 380), Phaser.Math.Between(36, 62), 0xe0f2fe, 0.14)
				.setDepth(3);
			this.mistPuffs.push({
				spr: mist,
				vx: Phaser.Math.FloatBetween(8, 18) * (i % 2 === 0 ? 1 : -1),
			});
		}
	}

	createSnowParticles() {
		// Layer 1: Far slow tiny snow
		for (let i = 0; i < 55; i++) {
			const fl = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xe0f2fe, 0.55)
				.setScrollFactor(0)
				.setDepth(9000);
			this.snowFar.push({
				spr: fl,
				vy: Phaser.Math.FloatBetween(22, 40),
				vx: Phaser.Math.FloatBetween(-12, -4),
			});
		}
		// Layer 2: Near larger faster snow
		for (let i = 0; i < 36; i++) {
			const fl = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 4), 0xffffff, 0.82)
				.setScrollFactor(0)
				.setDepth(9001);
			this.snowNear.push({
				spr: fl,
				vy: Phaser.Math.FloatBetween(55, 90),
				vx: Phaser.Math.FloatBetween(-26, -10),
			});
		}
	}

	createHud() {
		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'tuyet_son',
			zoneName: '❄️ Tuyết Sơn',
			extraLine: '❄️ 0/6',
		});

		this.promptText = this.add
			.text(640, 650, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(15, 23, 42, 0.86)',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5)
			.setScrollFactor(0)
			.setDepth(9100)
			.setVisible(false);

		const exitBtn = this.add
			.text(1260, 12, '⛩ Về Sảnh', {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize: '13px',
				fontStyle: 'bold',
				color: '#fef3c7',
				backgroundColor: 'rgba(27, 30, 43, 0.94)',
				padding: { x: 10, y: 6 },
			})
			.setOrigin(1, 0)
			.setScrollFactor(0)
			.setDepth(9200)
			.setInteractive({ useHandCursor: true });
		exitBtn.on('pointerdown', () => this.exitToLobby());
		attachMapPerformanceAndSprint(this, { baseSpeed: 255, sprintMult: 1.75 });
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W,
			worldH: WORLD_H,
			currentKey: 'TuyetSonScene',
			portals: [
				{ x: 180, y: 1265, color: 0xf59e0b },
				{ x: 2020, y: 1230, color: 0x67e8f9 },
				{ x: 2980, y: 1240, color: 0xef4444 },
			],
		});
		// Tách khu Bãi Quái & Đỉnh Long (Boss ở phía Đông Bắc xa Đài Nghe Cổ Ngữ và xa Cổng Ma Vực!)
		spawnPatrolMonsters(this, 'tuyet_son', [
			{ x: 1180, y: 740, patrolDx: 80 },
			{ x: 1460, y: 1960, patrolDx: -75 },
			{ x: 2660, y: 1580, patrolDx: 70 },
			{ x: 2760, y: 780, patrolDx: 70, bossOnly: true },
		]);
		// Danh lam thắng cảnh Thác Băng pha lê, thông nghiêng gió & lửa trại
		addLivingWaterfall(this, { x: 1290, y: 1705, texKey: 'lm_wf_ice', scale: 1.48, foamColor: 0xbae6fd, mistColor: 0xf0f9ff });
		if (this.textures.exists('lm_bonfire')) this.add.image(490, 1295, 'lm_bonfire').setOrigin(0.5, 1).setScale(1.05).setDepth(1295);
		if (this.textures.exists('lm_tree_wind_spruce')) {
			this.add.image(760, 740, 'lm_tree_wind_spruce').setOrigin(0.5, 1).setScale(1.12).setDepth(740);
			this.add.image(2520, 760, 'lm_tree_wind_spruce').setOrigin(0.5, 1).setScale(1.18).setFlipX(true).setDepth(760);
		}
		if (this.textures.exists('lm_crystal_boulder')) {
			this.add.image(1540, 1860, 'lm_crystal_boulder').setOrigin(0.5, 1).setScale(1.15).setDepth(1860);
			this.add.image(2860, 820, 'lm_crystal_boulder').setOrigin(0.5, 1).setScale(1.22).setDepth(820);
		}
		if (this.textures.exists('lm_bridge_stone')) this.add.image(1290, 2060, 'lm_bridge_stone').setOrigin(0.5, 1).setScale(1.08).setDepth(14);
		attachSubzoneSystem(this, 'tuyet_son');
		// M10 + Refresh B: Trại lều da lông, cổng Bãi Quái, cổng băng Đỉnh Long, thông tuyết & đống tuyết dày
		[
			['ts_str_tent', 390, 1215, 1.15, 108, 42, 62],
			['ts_str_tent', 540, 1170, 0.96, 86, 36, 52],
			['ts_prop_lua_trai', 525, 1285, 1.0, 48, 22, 34],
			['ts_str_gate_monster', 910, 1090, 1.08, 0, 0, 56],
			['ts_str_gate_boss', 2480, 1210, 1.12, 0, 0, 62],
			['ts_str_fence_h', 690, 1140, 0.95, 80, 18, 48],
			['ts_str_fence_h', 690, 1380, 0.95, 80, 18, 48],
			['ts_str_fence_v', 770, 1200, 0.95, 18, 30, 22],
			['ts_str_bridge_rail', 1290, 1525, 1.0, 0, 0, 48],
			['ts_prop_cui_kho', 780, 1495, 1.0, 52, 24, 34],
			['ts_prop_yak', 1560, 1650, 1.05, 56, 24, 38],
			['ts_prop_yak', 1690, 1715, 0.95, 50, 22, 34],
			['ts_flora_pine_tall', 240, 1060, 1.06, 36, 18, 48],
			['ts_flora_pine_med', 330, 1040, 0.98, 32, 16, 44],
			['ts_flora_pine_sm', 605, 1055, 0.95, 24, 14, 36],
			['ts_flora_pine_tall', 1020, 610, 1.08, 36, 18, 48],
			['ts_flora_pine_med', 1260, 595, 1.0, 32, 16, 44],
			['ts_flora_pine_tall', 1540, 645, 1.06, 36, 18, 48],
			['ts_flora_pine_med', 1840, 1040, 1.0, 32, 16, 44],
			['ts_flora_pine_tall', 2280, 1030, 1.08, 36, 18, 48],
			['ts_flora_stump', 820, 1365, 0.95, 28, 14, 30],
			['ts_flora_shrub', 465, 1395, 0.92, 0, 0, 32],
			['ts_flora_berry', 625, 1395, 0.92, 0, 0, 32],
			['ts_flora_snow_lg', 1015, 1140, 0.96, 0, 0, 42],
			['ts_flora_snow_md', 1145, 1345, 0.96, 0, 0, 36],
			['ts_flora_snow_sm', 1650, 1295, 0.96, 0, 0, 28],
			['ts_flora_snow_lg', 2145, 1390, 0.96, 0, 0, 42],
			['ts_flora_rock_lg', 1420, 1060, 0.98, 42, 20, 42],
			['ts_flora_rock_md', 1525, 1090, 0.92, 32, 16, 34],
			['ts_flora_rock_sm', 1630, 1110, 0.92, 0, 0, 26],
			['ts_flora_crystals', 1430, 675, 1.08, 36, 18, 36],
			['ts_flora_crystals', 2405, 1135, 1.05, 36, 18, 36],
			['ts_flora_crystals', 2560, 1320, 1.05, 36, 18, 36],
			['ts_flora_torch', 855, 1140, 1.0, 14, 10, 22],
			['ts_flora_torch', 965, 1140, 1.0, 14, 10, 22],
			['ts_flora_torch', 2425, 1255, 1.0, 14, 10, 22],
			['ts_flora_torch', 2535, 1255, 1.0, 14, 10, 22],
		].forEach(([k, x, y, sc, cw, ch, sh]) => {
			if (this.textures.exists(k)) this.addProp(x, y, k, sc, cw, ch, sh);
		});
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'tuyet_son',
			npcs: [
				{ id: 'ts_son', name: 'Đội trưởng Sơn', imgKey: 'ts_npc_doitruong_s', x: 460, y: 1265, dialog: '🛡 Đội trưởng Sơn: "Gọi nhau mà không ra tiếng… hãy thắp lửa trại giữ ấm đường lên đỉnh!"', event: 'ts_fire_done' },
				{ id: 'ts_tuyet', name: 'Y sĩ Tuyết', imgKey: 'ts_npc_ysi_s', x: 580, y: 1310, dialog: '🍵 Y sĩ Tuyết: "Uống chén trà nóng đi — nhớ mang giáp chống Băng khi gặp Băng Long!"' },
				{ id: 'ts_hunter', name: 'Thợ săn câm', imgKey: 'ts_npc_thosan_s', x: 1220, y: 1080, dialog: '🤫 Thợ săn câm: "(chỉ tay về Hang băng — lắng nghe kỹ tiếng vang dưới lớp tinh thể!)"', event: 'ts_listen_done' },
				{ id: 'ts_wood', name: 'Tiều phu', imgKey: 'ts_npc_tieuphu_s', x: 840, y: 1520, flip: true, dialog: '🪵 Tiều phu: "Lạnh thì chữ cũng đóng cứng. Ta để sẵn bó củi cạnh cầu treo!"' },
				{ id: 'ts_yak', name: 'Cô bé chăn yak', imgKey: 'ts_npc_cobeyak_s', x: 1620, y: 1680, dialog: '❄ Cô bé chăn yak: "Con nghe tiếng hát dưới hang băng phía Bắc… đàn yak cứ đứng nhìn hoài."', event: 'ts_yak_done' },
			],
			chests: [
				{ id: 'ts_chest_1', x: 920, y: 920, imgKey: 'ts_prop_ruong_bang', label: 'Rương Sườn tuyết', coins: 115, xp: 65 },
				{ id: 'ts_chest_2', x: 1840, y: 1840, imgKey: 'ts_prop_ruong_bang', label: 'Rương Cầu treo', coins: 145, xp: 80, event: 'ts_crystal_done' },
				{ id: 'ts_chest_hidden', x: 1480, y: 640, imgKey: 'ts_prop_ruong_bang', label: 'Hang băng ẩn', coins: 260, xp: 130, msg: '✨ Khám phá Hang băng ẩn! +260 💎 · +130 KN' },
			],
		});
		audio.playBgm('tuyet_son');
		playZoneIntroCutscene('tuyet_son');

		this.bannerText = this.add
			.text(640, 74, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#e0f2fe',
				backgroundColor: 'rgba(15, 23, 42, 0.86)',
				padding: { x: 14, y: 7 },
			})
			.setOrigin(0.5)
			.setScrollFactor(0)
			.setDepth(9200)
			.setVisible(false);
	}

	showBanner(msg) {
		if (!this.bannerText) return;
		this.bannerText.setText(msg).setVisible(true).setAlpha(1);
		this.tweens.killTweensOf(this.bannerText);
		this.tweens.add({
			targets: this.bannerText,
			alpha: 0,
			delay: 2400,
			duration: 450,
			onComplete: () => this.bannerText?.setVisible(false),
		});
	}

	overlapsCollider(x, y) {
		const pw = 24;
		const ph = 14;
		const px0 = x - pw / 2;
		const px1 = x + pw / 2;
		const py0 = y - ph;
		const py1 = y;
		for (const c of this.colliders) {
			if (px0 < c.x + c.w && px1 > c.x && py0 < c.y + c.h && py1 > c.y) {
				return true;
			}
		}
		return false;
	}

	moveWithCollision(dx, dy) {
		const nextX = Phaser.Math.Clamp(this.player.x + dx, BOUNDS.minX, BOUNDS.maxX);
		if (!this.overlapsCollider(nextX, this.player.y)) {
			this.player.x = nextX;
		}
		const nextY = Phaser.Math.Clamp(this.player.y + dy, BOUNDS.minY, BOUNDS.maxY);
		if (!this.overlapsCollider(this.player.x, nextY)) {
			this.player.y = nextY;
		}
	}

	tryInteract() {
		let best = null;
		let bestDist = Infinity;
		for (const it of this.interactables) {
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
			if (d <= it.radius && d < bestDist) {
				bestDist = d;
				best = it;
			}
		}
		if (best) best.callback();
	}

	openListening() {
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('TuyetSonScene');
		this.scene.wake('BattleScene');
		if (battle?.game?.ui?.showDaily) {
			battle.game.ui.showDaily('listen');
		}
	}

	goToTangKinhCac() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 10, 15, 25);
		this.cameras.main.once('camerafadeoutcomplete', () => {
			this.scene.start('TangKinhCacScene', { from: 'tuyet_son' });
		});
	}

	goToMaVuc() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 20, 8, 12);
		this.cameras.main.once('camerafadeoutcomplete', () => {
			this.scene.start('MaVucScene', { from: 'tuyet_son' });
		});
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('TuyetSonScene');
		this.scene.wake('BattleScene');
		if (battle?.game?.backToLobby) {
			battle.game.backToLobby();
		} else if (battle?.game?.ui?.showLobby) {
			battle.game.ui.showLobby();
		} else {
			this.scene.start('SonMonPreviewScene');
		}
	}

	update(_time, delta) {
		const dt = Math.min(delta, 50) / 1000;

		// Animate low mist
		for (const m of this.mistPuffs) {
			m.spr.x += m.vx * dt;
			if (m.spr.x > WORLD_W + 180) m.spr.x = -180;
			if (m.spr.x < -180) m.spr.x = WORLD_W + 180;
		}

		// Animate 2-layer snow
		for (const f of this.snowFar) {
			f.spr.x += f.vx * dt;
			f.spr.y += f.vy * dt;
			if (f.spr.y > 725) f.spr.y = -5;
			if (f.spr.x < -5) f.spr.x = 1285;
		}
		for (const f of this.snowNear) {
			f.spr.x += f.vx * dt;
			f.spr.y += f.vy * dt;
			if (f.spr.y > 725) f.spr.y = -5;
			if (f.spr.x < -5) f.spr.x = 1285;
		}

		if (this.isTransitioning) return;

		let vx = 0;
		let vy = 0;
		if (this.cursors.left.isDown || this.keys.left.isDown) vx -= 1;
		if (this.cursors.right.isDown || this.keys.right.isDown) vx += 1;
		if (this.cursors.up.isDown || this.keys.up.isDown) vy -= 1;
		if (this.cursors.down.isDown || this.keys.down.isDown) vy += 1;

		if (vx !== 0 || vy !== 0) {
			const len = Math.hypot(vx, vy);
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 255;
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt);
			if (vx < 0) this.player.setFlipX(true);
			else if (vx > 0) this.player.setFlipX(false);
			if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.walk.key) {
				this.player.play(this.avatarCfg.anims.walk.key);
			}
		} else if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.idle.key) {
			this.player.play(this.avatarCfg.anims.idle.key);
		}

		this.player.setDepth(this.player.y);
		this.playerShadow.setPosition(this.player.x, this.player.y + 2);
		this.playerShadow.setDepth(this.player.y - 2);

		// Update interaction prompt
		let nearest = null;
		let minD = Infinity;
		for (const it of this.interactables) {
			if (it.target && !it.target.active) continue;
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
			if (d <= it.radius && d < minD) {
				minD = d;
				nearest = it;
			}
		}
		if (nearest) {
			this.promptText.setText(nearest.label).setVisible(true);
		} else {
			this.promptText.setVisible(false);
		}
	}
}
