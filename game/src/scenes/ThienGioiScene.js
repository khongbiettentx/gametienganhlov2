import Phaser from 'phaser';
import { attachMinimapAndWorldMap, attachZoneHudAndQuestCard, attachMapPerformanceAndSprint, attachSubzoneSystem, addLivingWaterfall, populateZoneNpcsAndSecrets, addContactShadow, spawnPatrolMonsters, preloadHeroSpritesheets, resolveHeroAvatar, applyHeroVisualEquipment } from './MapNavigation.js';
import { playZoneIntroCutscene } from '../ui/cutscenes.js';
import audio from '../audio.js';
import storage from '../storage.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = 3200;
const WORLD_H = 2400;
const TILE_SIZE = 32;
const MAP_COLS = 100; // 3200 / 32
const TILE_TOP_Y = 384; // Leave upper 384px for floating celestial palaces & sunbeams
const MAP_ROWS = 63; // 63 * 32 = 2016 -> 384 + 2016 = 2400

const BOUNDS = {
	minX: 44,
	maxX: WORLD_W - 44,
	minY: TILE_TOP_Y + 36,
	maxY: WORLD_H - 28,
};

// Tile indices in thien_gioi_tiles.png (192x32 -> 6 tiles of 32x32)
const T_JADE = 0;
const T_CLOUD = 1;
const T_CARPET = 2;
const T_WATER = 3;
const T_STAIR = 4;
const T_BORDER = 5;

export default class ThienGioiScene extends Phaser.Scene {
	constructor() {
		super({ key: 'ThienGioiScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'ma_vuc';
	}

	preload() {
		this.load.image('thien_gioi_bg', SAMPLE_ASSETS.backgrounds.thien_gioi_bg);
		this.load.image('thien_gioi_tiles', SAMPLE_ASSETS.tilesets.thien_gioi_tiles.path);

		this.load.image('peach_tree', SAMPLE_ASSETS.obstacles.peach_tree);
		this.load.image('jade_pillar', SAMPLE_ASSETS.obstacles.jade_pillar);
		this.load.image('celestial_altar', SAMPLE_ASSETS.obstacles.celestial_altar);
		this.load.image('golden_lotus_pedestal', SAMPLE_ASSETS.obstacles.golden_lotus_pedestal);
		this.load.image('palace_lantern', SAMPLE_ASSETS.obstacles.palace_lantern);
		this.load.image('jade_burner', SAMPLE_ASSETS.obstacles.jade_burner);
		this.load.image('cloud_cluster', SAMPLE_ASSETS.obstacles.cloud_cluster);
		this.load.image('portal_gate', SAMPLE_ASSETS.obstacles.portal_gate);
		for (const k of [
			'tg_prop_thu_dai', 'tg_prop_sen_vang', 'tg_prop_cot_ngoc', 'tg_prop_cay_dao',
			'tg_prop_den_cung', 'tg_prop_lu_ngoc', 'tg_prop_ruong_tien',
			'tg_str_pavilion', 'tg_str_gate_garden', 'tg_str_gate_boss',
			'tg_str_rail_h', 'tg_str_rail_v', 'tg_str_rail_corner',
			'tg_flora_peach_1', 'tg_flora_peach_2', 'tg_flora_peach_sm',
			'tg_flora_lotus_gold', 'tg_flora_lotus_pink',
			'tg_flora_flowers_1', 'tg_flora_flowers_2', 'tg_flora_flowers_3',
			'tg_flora_cloud_lg', 'tg_flora_cloud_sm', 'tg_flora_crane_statue', 'tg_flora_lantern',
			'lm_wf_celestial', 'lm_bridge_jade', 'lm_tree_golden', 'lm_pergola_flower', 'lm_gazebo', 'lm_flower_garden', 'lm_pond_koi', 'lm_stele_lore',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}

		preloadHeroSpritesheets(this);
		this.avatarCfg = resolveHeroAvatar(this);

		if (!this.textures.exists('vfx_holy_pillar')) {
			this.load.atlas('vfx_holy_pillar', 'vfx/holy-pillar.png', 'vfx/holy-pillar.json');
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
		this.petals = [];
		this.qiFar = [];
		this.qiNear = [];
		this.isTransitioning = false;

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(280, 255, 248, 220);
		if (this.physics?.world) {
			this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
		}

		// 1. Parallax 2K Celestial Palace & Cloud Sea Background (zero black edges at 3200x2400)
		this.add
			.image(0, 0, 'thien_gioi_bg')
			.setOrigin(0, 0)
			.setScale(1.38)
			.setScrollFactor(0.2, 0.15)
			.setDepth(0);

		// 2. Tilemap Terrain (100 x 63 tiles of 32x32)
		this.buildTilemap();

		// 3. Animations (Player & pixelfx VFX)
		this.ensureAnimations();

		// 4. Areas, Props, Celestial Altar, Portals & Living Effects
		this.createAreasAndProps();
		this.createPlayer();
		this.createAmbientParticles();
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

		this.showBanner('✨ Thiên Giới – Đỉnh Cao Tu Tiên & Cổ Ngữ');
	}

	buildTilemap() {
		// Base terrain: luminous solid walkable clouds & white jade patches
		const grid = Array.from({ length: MAP_ROWS }, (_, r) =>
			Array.from({ length: MAP_COLS }, (__, c) => {
				const h = (r * 29 + c * 53 + r * c) % 10;
				return h < 3 ? T_JADE : T_CLOUD;
			})
		);

		const paintRect = (c0, r0, c1, r1, tileId) => {
			for (let r = Math.max(0, r0); r <= Math.min(MAP_ROWS - 1, r1); r++) {
				for (let c = Math.max(0, c0); c <= Math.min(MAP_COLS - 1, c1); c++) {
					grid[r][c] = tileId;
				}
			}
		};

		// Top celestial stair / jade terrace edge along TILE_TOP_Y
		for (let c = 0; c < MAP_COLS; c++) {
			grid[0][c] = T_STAIR;
		}

		// Main White Jade & Golden Carpet Avenue (Cổng Ma Vực -> Thiên Đàn Tối Thượng)
		paintRect(3, 25, 92, 28, T_CARPET);
		paintRect(3, 24, 92, 24, T_BORDER);
		paintRect(3, 29, 92, 29, T_BORDER);

		// Upper branch: Con đường Bạch Ngọc & Vườn Đào Tiên (x: 560..1760, y: 520..1020 -> cols 18..55, rows 4..20)
		paintRect(21, 10, 24, 24, T_JADE);
		paintRect(21, 7, 53, 11, T_JADE);
		paintRect(31, 8, 43, 10, T_CARPET);
		paintRect(50, 11, 53, 24, T_JADE);
		paintRect(22, 12, 23, 12, T_STAIR);
		paintRect(51, 12, 52, 12, T_STAIR);

		// Lower branch: Hồ Linh Khí & Đài Sen Vàng (x: 680..1860, y: 1520..2260 -> cols 21..58, rows 35..58)
		paintRect(24, 30, 27, 36, T_JADE);
		paintRect(52, 30, 55, 36, T_JADE);
		// Spiritual pool basin
		paintRect(22, 37, 57, 56, T_WATER);
		paintRect(22, 36, 57, 36, T_BORDER);
		paintRect(22, 57, 57, 57, T_BORDER);
		// Central white jade island & bridges for Đài Sen Vàng (cols 36..44, rows 43..50)
		paintRect(36, 43, 44, 50, T_JADE);
		paintRect(38, 44, 42, 49, T_BORDER);
		paintRect(39, 37, 41, 43, T_STAIR); // North jade bridge
		paintRect(39, 50, 41, 56, T_STAIR); // South jade bridge

		// Thiên Đàn Tối Thượng Plaza (center-east x: 1880..2520, y: 1000..1500 -> cols 58..79, rows 20..35)
		paintRect(58, 20, 79, 35, T_JADE);
		paintRect(61, 22, 76, 33, T_BORDER);
		paintRect(63, 23, 74, 32, T_CARPET);
		paintRect(58, 25, 59, 28, T_STAIR);

		const map = this.make.tilemap({
			data: grid,
			tileWidth: TILE_SIZE,
			tileHeight: TILE_SIZE,
		});
		const tiles = map.addTilesetImage('thien_gioi_tiles', 'thien_gioi_tiles', TILE_SIZE, TILE_SIZE, 0, 0);
		const layer = map.createLayer(0, tiles, 0, TILE_TOP_Y);
		layer.setDepth(2);
	}

	createAtlasAnim(animKey, texKey, frameRate = 12) {
		if (!this.textures.exists(texKey) || this.anims.exists(animKey)) return;
		const frames = this.textures
			.get(texKey)
			.getFrameNames()
			.filter((f) => f !== '__BASE')
			.map((frame) => ({ key: texKey, frame }));
		if (frames.length > 0) {
			this.anims.create({
				key: animKey,
				frames,
				frameRate,
				repeat: -1,
			});
		}
	}

	ensureAnimations() {
		this.avatarCfg = resolveHeroAvatar(this);
		this.createAtlasAnim('thien_gioi_holy_pillar', 'vfx_holy_pillar', 12);
		this.createAtlasAnim('thien_gioi_halo', 'vfx_halo', 12);
	}

	addShadow(x, y, rx = 44, ry = 14, alpha = 0.22) {
		const sh = addContactShadow(this, x, y, rx * 2.2, ry * 2.2, 4);
		sh.setDepth(Math.max(4, y - 4));
		return sh;
	}

	addProp(x, y, textureKey, scale = 1, colliderW = 0, colliderH = 0, shadowRx = 42) {
		this.addShadow(x, y + 2, shadowRx, Math.max(10, Math.round(shadowRx * 0.3)), 0.22);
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

	addCelestialVfx(x, y, tint = 0xfef08a, scale = 1.0) {
		if (this.anims.exists('thien_gioi_holy_pillar')) {
			const pillar = this.add
				.sprite(x, y - 10, 'vfx_holy_pillar')
				.setScale(scale * 0.9)
				.setTint(tint)
				.setAlpha(0.55)
				.setDepth(y + 1);
			pillar.play('thien_gioi_holy_pillar');
		}
		if (this.anims.exists('thien_gioi_halo')) {
			const halo = this.add
				.sprite(x, y - 24, 'vfx_halo')
				.setScale(scale * 0.9)
				.setTint(tint)
				.setAlpha(0.6)
				.setDepth(y + 2);
			halo.play('thien_gioi_halo');
		}
	}

	createAreasAndProps() {
		// 1) Cổng lên Thiên Giới (Two-way portal back to Ma Vực)
		this.addCelestialVfx(180, 1265, 0xfbbf24, 0.95);
		const backPortal = this.addProp(180, 1265, 'portal_gate', 0.92, 74, 34, 48);
		backPortal.setTint(0xfef3c7);
		this.add
			.text(180, 1140, '🔥 Về Ma Vực', {
				fontSize: '14px',
				fontStyle: 'bold',
				color: '#fef3c7',
				backgroundColor: 'rgba(30, 41, 59, 0.8)',
				padding: { x: 8, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(backPortal, 180, 1265, 115, '[E] Quay lại Ma Vực', () => this.goToMaVuc());

		// Entrance jade pillars & lanterns
		this.addProp(320, 1135, 'jade_pillar', 0.95, 42, 24, 32);
		this.addProp(320, 1395, 'jade_pillar', 0.95, 42, 24, 32);
		this.addProp(440, 1135, 'palace_lantern', 0.95, 28, 16, 22);
		this.addProp(440, 1395, 'palace_lantern', 0.95, 28, 16, 22);
		this.addProp(120, 1065, 'cloud_cluster', 1.0, 0, 0, 36);
		this.addProp(130, 1455, 'cloud_cluster', 1.0, 0, 0, 36);

		// 2) Con đường Bạch Ngọc & Vườn Đào Tiên (Upper branch: x 560..1760, y 520..1020)
		this.add
			.text(1180, 480, '🌸 Vườn Đào Tiên Bạch Ngọc', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fbcfe8',
				backgroundColor: 'rgba(30, 41, 59, 0.8)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);

		[
			[660, 610],
			[940, 560],
			[1220, 550],
			[1500, 580],
			[1700, 690],
			[840, 910],
			[1160, 900],
			[1480, 910],
		].forEach(([tx, ty]) => this.addProp(tx, ty, 'peach_tree', 1.05, 56, 26, 52));

		[
			['jade_pillar', 740, 1020, 0.9, 40, 22],
			['jade_pillar', 1620, 1020, 0.9, 40, 22],
			['palace_lantern', 790, 680, 0.95, 28, 16],
			['palace_lantern', 1360, 680, 0.95, 28, 16],
			['jade_burner', 1180, 660, 0.95, 44, 22],
			['cloud_cluster', 610, 820, 0.95, 0, 0],
			['cloud_cluster', 1620, 820, 0.95, 0, 0],
		].forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 30));

		// 3) Hồ Linh Khí & Đài Sen Vàng (Lower branch: x 680..1860, y 1520..2260)
		this.add
			.text(1290, 1520, '🌸 Hồ Linh Khí & Thác Ngân Hà', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(30, 41, 59, 0.8)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(2350);

		// Golden Lotus Pedestal on central island (x=1290, y=1890)
		this.addCelestialVfx(1290, 1890, 0xfde047, 0.95);
		const lotusShrine = this.addProp(1290, 1890, 'golden_lotus_pedestal', 1.0, 84, 38, 54);
		this.registerInteractable(lotusShrine, 1290, 1890, 120, '[E] Khiêu Chiến Thiên Kiếp (Boss)', () =>
			this.openBossChallenge()
		);

		[
			['jade_pillar', 820, 1540, 0.9, 40, 22],
			['jade_pillar', 1720, 1540, 0.9, 40, 22],
			['palace_lantern', 1200, 1820, 0.9, 28, 16],
			['palace_lantern', 1380, 1820, 0.9, 28, 16],
			['peach_tree', 640, 1860, 0.95, 52, 24],
			['peach_tree', 1920, 1880, 0.95, 52, 24],
			['cloud_cluster', 740, 2170, 1.05, 0, 0],
			['cloud_cluster', 1790, 2170, 1.05, 0, 0],
		].forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 34));

		// 4) Thiên Đàn Tối Thượng (center-east x=2190, y=1240)
		this.addCelestialVfx(2190, 1240, 0xfde047, 1.25);
		const celestialAltar = this.addProp(2190, 1240, 'celestial_altar', 1.08, 96, 44, 62);
		this.add
			.text(2190, 1055, '👑 Thiên Đàn Tối Thượng (Tổng Ôn Cổ Ngữ)', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(30, 41, 59, 0.88)',
				padding: { x: 10, y: 5 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(celestialAltar, 2190, 1240, 135, '[E] Tổng Ôn Từ Vựng Cổ Ngữ', () =>
			this.openAcademyReview()
		);

		// Framing jade pillars, lanterns, burners & peach trees around Thiên Đàn
		[
			[1920, 1080],
			[2460, 1080],
			[1920, 1410],
			[2460, 1410],
		].forEach(([px, py]) => this.addProp(px, py, 'jade_pillar', 1.02, 42, 24, 34));
		[
			[2010, 1130],
			[2370, 1130],
			[2010, 1360],
			[2370, 1360],
		].forEach(([lx, ly]) => this.addProp(lx, ly, 'palace_lantern', 0.95, 28, 16, 22));
		this.addProp(2060, 1240, 'jade_burner', 0.95, 44, 22, 30);
		this.addProp(2320, 1240, 'jade_burner', 0.95, 44, 22, 30);
		this.addProp(2680, 1120, 'peach_tree', 1.0, 54, 24, 48);
		this.addProp(2680, 1400, 'peach_tree', 1.0, 54, 24, 48);
		this.addProp(2920, 1260, 'cloud_cluster', 1.15, 0, 0, 42);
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
		const startX = this.spawnPos?.x ?? 320;
		const startY = this.spawnPos?.y ?? 1260;
		this.playerShadow = addContactShadow(this, startX, startY + 2, 46, 15, startY - 2);
		this.player = this.add.sprite(startX, startY, this.avatarCfg.key, 0);
		this.player.setOrigin(0.5, 0.86);
		this.player.setScale(1.12);
		this.player.setDepth(startY);
		this.playerShadow.setDepth(startY - 2);
		applyHeroVisualEquipment(this, this.player);
		this.player.play(this.avatarCfg.anims.idle.key);
	}

	createAmbientParticles() {
		// Falling pink peach petals
		for (let i = 0; i < 36; i++) {
			const p = this.add
				.ellipse(
					Phaser.Math.Between(0, 1280),
					Phaser.Math.Between(0, 720),
					Phaser.Math.Between(4, 7),
					Phaser.Math.Between(2, 4),
					i % 2 === 0 ? 0xf9a8d4 : 0xfbcfe8,
					0.82
				)
				.setScrollFactor(0)
				.setDepth(9000);
			this.petals.push({
				spr: p,
				vy: Phaser.Math.FloatBetween(26, 52),
				vx: Phaser.Math.FloatBetween(-22, 12),
				rot: Phaser.Math.FloatBetween(-1.5, 1.5),
			});
		}
		// Layer 1: Far rising golden spirit qi
		for (let i = 0; i < 35; i++) {
			const q = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xfde047, 0.55)
				.setScrollFactor(0)
				.setDepth(9001);
			this.qiFar.push({
				spr: q,
				vy: Phaser.Math.FloatBetween(-28, -14),
				vx: Phaser.Math.FloatBetween(-8, 8),
			});
		}
		// Layer 2: Near rising bright spirit qi
		for (let i = 0; i < 24; i++) {
			const q = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 3), 0xfef9c3, 0.8)
				.setScrollFactor(0)
				.setDepth(9002);
			this.qiNear.push({
				spr: q,
				vy: Phaser.Math.FloatBetween(-56, -32),
				vx: Phaser.Math.FloatBetween(-14, 14),
			});
		}
	}

	createHud() {
		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'thien_gioi',
			zoneName: '✨ Thiên Giới',
		});

		this.promptText = this.add
			.text(640, 650, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(30, 41, 59, 0.88)',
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
			currentKey: 'ThienGioiScene',
			portals: [
				{ x: 180, y: 1265, color: 0xef4444 },
				{ x: 1290, y: 1890, color: 0xfde047 },
				{ x: 2190, y: 1240, color: 0xfbbf24 },
			],
		});
		// Tách Vườn Tiên khỏi Bãi Quái & Đỉnh Trang Cuối (Boss phía Đông Bắc!)
		spawnPatrolMonsters(this, 'thien_gioi', [
			{ x: 1180, y: 740, patrolDx: 80 },
			{ x: 1580, y: 1880, patrolDx: -75 },
			{ x: 2680, y: 1560, patrolDx: 70 },
			{ x: 2740, y: 820, patrolDx: 70, bossOnly: true },
		]);
		// Danh lam thắng cảnh Thác Ngân Hà 3 tầng, cầu ngọc, cây thần lá vàng & giàn hoa tiên
		addLivingWaterfall(this, { x: 1290, y: 1695, texKey: 'lm_wf_celestial', scale: 1.56, foamColor: 0xbae6fd, mistColor: 0xffffff });
		if (this.textures.exists('lm_bridge_jade')) this.add.image(1290, 2060, 'lm_bridge_jade').setOrigin(0.5, 1).setScale(1.18).setDepth(14);
		if (this.textures.exists('lm_tree_golden')) {
			this.add.image(1960, 1180, 'lm_tree_golden').setOrigin(0.5, 1).setScale(1.14).setDepth(1180);
			this.add.image(2520, 740, 'lm_tree_golden').setOrigin(0.5, 1).setScale(1.18).setFlipX(true).setDepth(740);
		}
		if (this.textures.exists('lm_pergola_flower')) this.add.image(1020, 1160, 'lm_pergola_flower').setOrigin(0.5, 1).setScale(1.06).setDepth(1160);
		if (this.textures.exists('lm_gazebo')) this.add.image(2040, 1140, 'lm_gazebo').setOrigin(0.5, 1).setScale(1.08).setDepth(1140);
		if (this.textures.exists('lm_flower_garden')) {
			this.add.image(560, 1340, 'lm_flower_garden').setOrigin(0.5, 1).setScale(1.05).setDepth(1340);
			this.add.image(1260, 880, 'lm_flower_garden').setOrigin(0.5, 1).setScale(1.08).setDepth(880);
		}
		if (this.textures.exists('lm_pond_koi')) this.add.image(1180, 1960, 'lm_pond_koi').setOrigin(0.5, 0.5).setScale(1.02).setDepth(12);
		attachSubzoneSystem(this, 'thien_gioi');
		// M12 + Refresh C: Vọng lâu bạch ngọc, cổng Vườn Tiên, cổng vàng Boss, lan can & đào tiên/hoa mây dày
		[
			['tg_str_pavilion', 1590, 1210, 1.08, 86, 36, 56],
			['tg_str_gate_garden', 860, 1185, 1.08, 0, 0, 56],
			['tg_str_gate_boss', 2390, 1220, 1.14, 0, 0, 64],
			['tg_str_rail_h', 660, 1140, 0.96, 80, 16, 48],
			['tg_str_rail_h', 660, 1385, 0.96, 80, 16, 48],
			['tg_str_rail_v', 755, 1200, 0.96, 16, 28, 20],
			['tg_str_rail_corner', 1040, 1385, 0.96, 42, 20, 34],
			['tg_flora_peach_1', 310, 1055, 1.06, 42, 20, 52],
			['tg_flora_peach_2', 440, 1035, 1.02, 34, 18, 46],
			['tg_flora_peach_sm', 565, 1070, 0.95, 26, 14, 34],
			['tg_flora_peach_1', 1150, 1525, 1.08, 42, 20, 52],
			['tg_flora_peach_2', 1430, 1065, 1.02, 34, 18, 46],
			['tg_flora_peach_1', 1940, 1045, 1.08, 42, 20, 52],
			['tg_flora_lotus_gold', 1290, 1795, 1.08, 42, 20, 44],
			['tg_flora_lotus_pink', 1170, 1860, 1.02, 0, 0, 40],
			['tg_flora_lotus_pink', 1410, 1860, 1.02, 0, 0, 40],
			['tg_flora_flowers_1', 490, 1390, 0.95, 0, 0, 34],
			['tg_flora_flowers_2', 990, 1320, 0.92, 0, 0, 34],
			['tg_flora_flowers_3', 1320, 1390, 0.95, 0, 0, 34],
			['tg_flora_flowers_1', 1800, 1375, 0.95, 0, 0, 34],
			['tg_flora_cloud_lg', 250, 1430, 1.08, 0, 0, 48],
			['tg_flora_cloud_sm', 1020, 1110, 1.0, 0, 0, 36],
			['tg_flora_cloud_lg', 2180, 1410, 1.08, 0, 0, 48],
			['tg_flora_crane_statue', 610, 1210, 1.0, 22, 14, 24],
			['tg_flora_crane_statue', 2310, 1265, 1.0, 22, 14, 24],
			['tg_flora_lantern', 720, 1265, 1.0, 20, 12, 22],
			['tg_flora_lantern', 1765, 1345, 1.0, 20, 12, 22],
			['tg_flora_lantern', 2465, 1280, 1.0, 20, 12, 22],
		].forEach(([k, x, y, sc, cw, ch, sh]) => {
			if (this.textures.exists(k)) this.addProp(x, y, k, sc, cw, ch, sh);
		});
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'thien_gioi',
			npcs: [
				{ id: 'tg_van', name: 'Tiên lại Vân', imgKey: 'tg_npc_van_s', x: 520, y: 1240, dialog: '☁ Tiên lại Vân: "Sổ Trời chỉ còn đúng một trang… Vượt 3 ấn Nghe–Đọc–Cổ Ngữ nhé!"', event: 'tg_seals_done' },
				{
					id: 'tg_hac',
					name: 'Hạc đồng (Dịch chuyển)',
					imgKey: 'tg_npc_hacdong_s',
					x: 780,
					y: 1180,
					onInteract: (notify) => {
						if (this.player) this.player.setPosition(2220, 1260);
						notify('🕊 Hạc đồng đưa ngươi thẳng lên Đỉnh Trang Cuối!');
					},
				},
				{ id: 'tg_vuon', name: 'Người giữ vườn', imgKey: 'tg_npc_giuvuon_s', x: 1240, y: 1580, flip: true, dialog: '🌸 Người giữ vườn: "Hoa tiên nở khi nghe đúng tên. Đây là chúc phúc hồi lực!"', event: 'tg_garden_done' },
				{
					id: 'tg_su_quan',
					name: 'Sử quan',
					imgKey: 'tg_npc_suquan_s',
					x: 1680,
					y: 1320,
					onInteract: (notify) => {
						const s = storage.getSummary();
						notify(`📜 Sử quan: Ngươi đã đúng ${s.totalRight} câu, thuộc ${s.masteredCount} từ. Cố lên!`);
					},
					event: 'tg_book_done',
				},
				{ id: 'tg_huyen_chan', name: 'Huyền Chân', sheetKey: 'su_phu_sheet', x: 2060, y: 1210, dialog: '🙏 Huyền Chân: "Ta đã sai khi muốn xóa lời đau lòng… Nay mọi hy vọng trao lại cho ngươi!"', event: 'tg_bond_done' },
			],
			chests: [
				{ id: 'tg_chest_1', x: 960, y: 880, imgKey: 'tg_prop_ruong_tien', label: 'Rương Vườn tiên', coins: 220, xp: 120 },
				{ id: 'tg_chest_2', x: 1780, y: 1760, imgKey: 'tg_prop_ruong_tien', label: 'Rương Thư đài', coins: 280, xp: 150 },
				{ id: 'tg_chest_hidden', x: 1420, y: 580, imgKey: 'tg_prop_ruong_tien', label: 'Ngách ẩn Bậc mây', coins: 420, xp: 200, msg: '✨ Khám phá Ngách ẩn Thiên Giới! +420 💎 · +200 KN' },
			],
		});
		audio.playBgm('thien_gioi');
		playZoneIntroCutscene('thien_gioi');

		this.bannerText = this.add
			.text(640, 74, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(30, 41, 59, 0.88)',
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

	openAcademyReview() {
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene');
		this.scene.wake('BattleScene');
		if (battle?.game?.ui?.showDaily) {
			battle.game.ui.showDaily();
		} else if (battle?.game?.ui?.showLobby) {
			battle.game.ui.showLobby();
		}
	}

	openBossChallenge() {
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene');
		this.scene.wake('BattleScene');
		if (battle?.game?.ui?.h?.onStart) {
			battle.game.ui.h.onStart('endless', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all');
		} else if (battle?.game?.ui?.showLobby) {
			battle.game.ui.showLobby();
		}
	}

	goToMaVuc() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 20, 8, 12);
		this.cameras.main.once('camerafadeoutcomplete', () => {
			this.scene.start('MaVucScene', { from: 'thien_gioi' });
		});
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene');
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

		for (const p of this.petals) {
			p.spr.x += p.vx * dt;
			p.spr.y += p.vy * dt;
			p.spr.rotation += p.rot * dt;
			if (p.spr.y > 725) p.spr.y = -5;
			if (p.spr.x < -5) p.spr.x = 1285;
			if (p.spr.x > 1285) p.spr.x = -5;
		}
		for (const q of this.qiFar) {
			q.spr.x += q.vx * dt;
			q.spr.y += q.vy * dt;
			if (q.spr.y < -5) q.spr.y = 725;
			if (q.spr.x < -5) q.spr.x = 1285;
			if (q.spr.x > 1285) q.spr.x = -5;
		}
		for (const q of this.qiNear) {
			q.spr.x += q.vx * dt;
			q.spr.y += q.vy * dt;
			if (q.spr.y < -5) q.spr.y = 725;
			if (q.spr.x < -5) q.spr.x = 1285;
			if (q.spr.x > 1285) q.spr.x = -5;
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
