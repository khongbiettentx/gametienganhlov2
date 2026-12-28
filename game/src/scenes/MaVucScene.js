import Phaser from 'phaser';
import { attachMinimapAndWorldMap, attachZoneHudAndQuestCard, attachMapPerformanceAndSprint, attachSubzoneSystem, addLivingWaterfall, populateZoneNpcsAndSecrets, addContactShadow, spawnPatrolMonsters, preloadHeroSpritesheets, resolveHeroAvatar, applyHeroVisualEquipment } from './MapNavigation.js';
import { playZoneIntroCutscene } from '../ui/cutscenes.js';
import audio from '../audio.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = 3200;
const WORLD_H = 2400;
const TILE_SIZE = 32;
const MAP_COLS = 100; // 3200 / 32
const TILE_TOP_Y = 384; // Leave upper 384px for ruined crimson fortress & dark mist
const MAP_ROWS = 63; // 63 * 32 = 2016 -> 384 + 2016 = 2400

const BOUNDS = {
	minX: 44,
	maxX: WORLD_W - 44,
	minY: TILE_TOP_Y + 36,
	maxY: WORLD_H - 28,
};

// Tile indices in ma_vuc_tiles.png (192x32 -> 6 tiles of 32x32)
const T_STONE = 0;
const T_CARPET = 1;
const T_ASH = 2;
const T_LAVA = 3;
const T_BORDER = 4;
const T_CLIFF = 5;

export default class MaVucScene extends Phaser.Scene {
	constructor() {
		super({ key: 'MaVucScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'tuyet_son';
	}

	preload() {
		this.load.image('ma_vuc_bg', SAMPLE_ASSETS.backgrounds.ma_vuc_bg);
		this.load.image('ma_vuc_tiles', SAMPLE_ASSETS.tilesets.ma_vuc_tiles.path);

		this.load.image('demon_brazier', SAMPLE_ASSETS.obstacles.demon_brazier);
		this.load.image('broken_pillar', SAMPLE_ASSETS.obstacles.broken_pillar);
		this.load.image('demon_barrier', SAMPLE_ASSETS.obstacles.demon_barrier);
		this.load.image('demon_altar', SAMPLE_ASSETS.obstacles.demon_altar);
		this.load.image('demon_banner', SAMPLE_ASSETS.obstacles.demon_banner);
		this.load.image('broken_crate', SAMPLE_ASSETS.obstacles.broken_crate);
		this.load.image('lava_rock', SAMPLE_ASSETS.obstacles.lava_rock);
		this.load.image('portal_gate', SAMPLE_ASSETS.obstacles.portal_gate);
		for (const k of [
			'mv_prop_nha_chay', 'mv_prop_lo_dao_nghia', 'mv_prop_cot_vo', 'mv_prop_lo_lua',
			'mv_prop_bia_ma', 'mv_prop_co_rach', 'mv_prop_ruong_ma',
			'mv_str_camp', 'mv_str_gate_monster', 'mv_str_gate_boss',
			'mv_str_fence_bone', 'mv_str_fence_iron', 'mv_str_forge',
			'mv_flora_dead_tree_1', 'mv_flora_dead_tree_2', 'mv_flora_thorn_bush',
			'mv_flora_rock_lg', 'mv_flora_rock_md', 'mv_flora_rock_sm',
			'mv_flora_lava_crystal', 'mv_flora_pillar', 'mv_flora_lava_crack',
			'mv_flora_bones', 'mv_flora_banner',
			'lm_wf_lava', 'lm_bonfire', 'lm_statue_lion', 'lm_bridge_stone', 'lm_crystal_boulder', 'lm_stele_lore',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}

		preloadHeroSpritesheets(this);
		this.avatarCfg = resolveHeroAvatar(this);

		if (!this.textures.exists('vfx_fire_ring')) {
			this.load.atlas('vfx_fire_ring', 'vfx/fire-ring.png', 'vfx/fire-ring.json');
		}
		if (!this.textures.exists('vfx_fire_tornado')) {
			this.load.atlas('vfx_fire_tornado', 'vfx/fire-tornado.png', 'vfx/fire-tornado.json');
		}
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
		this.embersFar = [];
		this.embersNear = [];
		this.mistPuffs = [];
		this.isTransitioning = false;

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(260, 20, 8, 12);
		if (this.physics?.world) {
			this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
		}

		// 1. Parallax 2K Crimson Fortress Background (zero black edges at 3200x2400)
		this.add
			.image(0, 0, 'ma_vuc_bg')
			.setOrigin(0, 0)
			.setScale(1.38)
			.setScrollFactor(0.2, 0.15)
			.setDepth(0);

		// 2. Tilemap Terrain (100 x 63 tiles of 32x32)
		this.buildTilemap();

		// 3. Animations (Player & pixelfx VFX)
		this.ensureAnimations();

		// 4. Areas, Props, Boss Altar, Portals & Living Effects
		this.createAreasAndProps();
		this.createPlayer();
		this.createDemonMist();
		this.createEmberParticles();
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

		this.showBanner('🔥 Ma Vực – Chiến Trường Huyết Ma Hộ Pháp');
	}

	buildTilemap() {
		// Base terrain: varied dark volcanic stone & scorched ash patches to avoid uniform grid repetition
		const grid = Array.from({ length: MAP_ROWS }, (_, r) =>
			Array.from({ length: MAP_COLS }, (__, c) => {
				const h = (r * 37 + c * 73 + r * c) % 11;
				return h < 3 ? T_ASH : T_STONE;
			})
		);

		const paintRect = (c0, r0, c1, r1, tileId) => {
			for (let r = Math.max(0, r0); r <= Math.min(MAP_ROWS - 1, r1); r++) {
				for (let c = Math.max(0, c0); c <= Math.min(MAP_COLS - 1, c1); c++) {
					grid[r][c] = tileId;
				}
			}
		};

		// Top cliff edge along TILE_TOP_Y
		for (let c = 0; c < MAP_COLS; c++) {
			grid[0][c] = T_CLIFF;
		}

		// Main ceremonial crimson war road (Cổng Tuyết Sơn -> Đài Boss -> Cổng Thiên Giới)
		// Rows 25..28 correspond to y ~ 1184..1312
		paintRect(3, 25, 95, 28, T_CARPET);
		paintRect(3, 24, 95, 24, T_BORDER);
		paintRect(3, 29, 95, 29, T_BORDER);

		// Upper branch: Tàn tích thành đỏ sẫm (x: 560..1760, y: 520..1020 -> cols 18..55, rows 4..20)
		paintRect(21, 10, 24, 24, T_STONE);
		paintRect(21, 7, 53, 11, T_STONE);
		paintRect(30, 8, 44, 10, T_CARPET);
		paintRect(50, 11, 53, 24, T_STONE);

		// Lower branch: Lò lửa & vết nứt dung nham (x: 680..1860, y: 1520..2260 -> cols 21..58, rows 35..58)
		paintRect(24, 30, 27, 37, T_ASH);
		paintRect(52, 30, 55, 37, T_ASH);
		// Scorched ash battleground with glowing magma fissures
		paintRect(22, 37, 57, 56, T_ASH);
		paintRect(27, 41, 34, 44, T_LAVA);
		paintRect(43, 47, 52, 51, T_LAVA);
		paintRect(34, 45, 42, 47, T_LAVA);
		// Safe stone bridge across magma fissure
		paintRect(36, 38, 42, 55, T_STONE);
		paintRect(38, 39, 40, 54, T_CARPET);

		// Đài Boss Huyết Ma Hộ Pháp Plaza (center-east x: 1860..2440, y: 1020..1500 -> cols 58..76, rows 20..35)
		paintRect(58, 20, 76, 35, T_STONE);
		paintRect(61, 22, 73, 33, T_CARPET);
		paintRect(60, 22, 60, 33, T_BORDER);
		paintRect(74, 22, 74, 33, T_BORDER);
		// Corner lava pits framing Boss arena
		paintRect(59, 21, 60, 22, T_LAVA);
		paintRect(74, 21, 75, 22, T_LAVA);
		paintRect(59, 33, 60, 34, T_LAVA);
		paintRect(74, 33, 75, 34, T_LAVA);

		const map = this.make.tilemap({
			data: grid,
			tileWidth: TILE_SIZE,
			tileHeight: TILE_SIZE,
		});
		const tiles = map.addTilesetImage('ma_vuc_tiles', 'ma_vuc_tiles', TILE_SIZE, TILE_SIZE, 0, 0);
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
		this.createAtlasAnim('ma_vuc_fire_ring', 'vfx_fire_ring', 12);
		this.createAtlasAnim('ma_vuc_fire_tornado', 'vfx_fire_tornado', 12);
		this.createAtlasAnim('ma_vuc_magic_circle', 'vfx_magic_circle', 12);
		this.createAtlasAnim('ma_vuc_halo', 'vfx_halo', 12);
	}

	addShadow(x, y, rx = 44, ry = 14, alpha = 0.34) {
		const sh = addContactShadow(this, x, y, rx * 2.2, ry * 2.2, 4);
		sh.setDepth(Math.max(4, y - 4));
		return sh;
	}

	addProp(x, y, textureKey, scale = 1, colliderW = 0, colliderH = 0, shadowRx = 42) {
		this.addShadow(x, y + 2, shadowRx, Math.max(10, Math.round(shadowRx * 0.3)), 0.34);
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

	addBrazierWithFire(x, y, scale = 1) {
		this.addProp(x, y, 'demon_brazier', scale, 48, 26, 36);
		if (this.anims.exists('ma_vuc_fire_ring')) {
			const ring = this.add
				.sprite(x, y - 48 * scale, 'vfx_fire_ring')
				.setScale(0.45 * scale)
				.setAlpha(0.75)
				.setDepth(y + 1);
			ring.play('ma_vuc_fire_ring');
		}
	}

	addPortalVfx(x, y, tint = 0xef4444, scale = 0.95) {
		if (this.anims.exists('ma_vuc_magic_circle')) {
			const circle = this.add
				.sprite(x, y + 4, 'vfx_magic_circle')
				.setScale(scale)
				.setTint(tint)
				.setAlpha(0.78)
				.setDepth(5);
			circle.play('ma_vuc_magic_circle');
		}
		if (this.anims.exists('ma_vuc_halo')) {
			const halo = this.add
				.sprite(x, y - 24, 'vfx_halo')
				.setScale(scale * 0.85)
				.setTint(tint)
				.setAlpha(0.5)
				.setDepth(y + 2);
			halo.play('ma_vuc_halo');
		}
	}

	createAreasAndProps() {
		// 1) Cổng vào Ma Vực (Two-way portal back to Tuyết Sơn)
		this.addPortalVfx(180, 1265, 0x38bdf8, 0.95);
		const backPortal = this.addProp(180, 1265, 'portal_gate', 0.92, 74, 34, 48);
		this.add
			.text(180, 1140, '❄️ Về Tuyết Sơn', {
				fontSize: '14px',
				fontStyle: 'bold',
				color: '#e0f2fe',
				backgroundColor: 'rgba(24, 12, 18, 0.82)',
				padding: { x: 8, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(backPortal, 180, 1265, 115, '[E] Quay lại Tuyết Sơn', () => this.goToTuyetSon());

		// Entrance fortifications
		this.addBrazierWithFire(330, 1135, 0.95);
		this.addBrazierWithFire(330, 1395, 0.95);
		this.addProp(120, 1080, 'lava_rock', 1.05, 64, 30, 38);
		this.addProp(125, 1445, 'lava_rock', 1.05, 64, 30, 38);
		this.addProp(450, 1090, 'demon_banner', 0.95, 24, 16, 22);
		this.addProp(450, 1425, 'demon_banner', 0.95, 24, 16, 22);

		// 2) Tàn tích thành đỏ sẫm (Upper branch: x 560..1760, y 520..1020)
		this.add
			.text(1180, 480, '🏚️ Tàn Tích Thành Đỏ Sẫm', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fca5a5',
				backgroundColor: 'rgba(24, 12, 18, 0.8)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);

		[
			[650, 620],
			[980, 560],
			[1380, 560],
			[1660, 660],
			[860, 920],
			[1460, 920],
		].forEach(([px, py]) => this.addProp(px, py, 'broken_pillar', 1.0, 56, 28, 44));

		[
			[820, 660],
			[1160, 620],
			[1520, 740],
			[1040, 820],
		].forEach(([bx, by]) => this.addProp(bx, by, 'demon_barrier', 0.92, 92, 30, 48));

		[
			['demon_banner', 740, 570, 0.95, 24, 16],
			['demon_banner', 1240, 560, 0.95, 24, 16],
			['broken_crate', 770, 820, 0.95, 56, 24],
			['broken_crate', 1320, 840, 0.95, 56, 24],
			['lava_rock', 610, 850, 0.95, 58, 26],
		].forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 30));
		this.addBrazierWithFire(750, 1020, 0.9);
		this.addBrazierWithFire(1630, 1020, 0.9);

		// 3) Lò lửa & vết nứt dung nham (Lower branch: x 680..1860, y 1520..2260)
		this.add
			.text(1270, 1520, '🌋 Lò Lửa & Vết Nứt Dung Nham', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fdba74',
				backgroundColor: 'rgba(24, 12, 18, 0.8)',
				padding: { x: 10, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(2350);

		[
			[860, 1640],
			[1680, 1640],
			[860, 2120],
			[1680, 2120],
			[1260, 1920],
		].forEach(([fx, fy]) => this.addBrazierWithFire(fx, fy, 1.0));

		// Fire tornado swirling over the magma fissure
		if (this.anims.exists('ma_vuc_fire_tornado')) {
			this.add
				.sprite(1020, 1740, 'vfx_fire_tornado')
				.setScale(0.65)
				.setAlpha(0.72)
				.setDepth(1745)
				.play('ma_vuc_fire_tornado');
			this.add
				.sprite(1520, 2000, 'vfx_fire_tornado')
				.setScale(0.65)
				.setAlpha(0.72)
				.setDepth(2005)
				.play('ma_vuc_fire_tornado');
		}

		[
			['lava_rock', 730, 1720, 1.1, 66, 30],
			['lava_rock', 1800, 1740, 1.05, 64, 30],
			['lava_rock', 750, 2180, 1.1, 66, 30],
			['lava_rock', 1790, 2180, 1.05, 64, 30],
			['broken_pillar', 1120, 1640, 0.95, 52, 26],
			['broken_crate', 1420, 2160, 0.95, 56, 24],
		].forEach(([k, x, y, sc, cw, ch]) => this.addProp(x, y, k, sc, cw, ch, 36));

		// 4) Đài Boss Huyết Ma Hộ Pháp (center-east x=2160, y=1240)
		this.addPortalVfx(2160, 1240, 0xef4444, 1.2);
		const bossAltar = this.addProp(2160, 1240, 'demon_altar', 1.08, 92, 42, 60);
		this.add
			.text(2160, 1065, '👹 Đài Boss Huyết Ma Hộ Pháp', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fecaca',
				backgroundColor: 'rgba(69, 10, 10, 0.88)',
				padding: { x: 10, y: 5 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(bossAltar, 2160, 1240, 130, '[E] Khiêu Chiến Huyết Ma Hộ Pháp', () =>
			this.openBossChallenge()
		);

		// Braziers & banners framing Boss Arena
		[
			[1920, 1090],
			[2400, 1090],
			[1920, 1410],
			[2400, 1410],
		].forEach(([bx, by]) => this.addBrazierWithFire(bx, by, 1.0));
		this.addProp(1990, 1050, 'demon_banner', 1.0, 24, 16, 22);
		this.addProp(2330, 1050, 'demon_banner', 1.0, 24, 16, 22);

		// East road details toward Thiên Giới gate
		this.addProp(2620, 1090, 'broken_pillar', 1.0, 56, 28, 44);
		this.addProp(2660, 1415, 'demon_barrier', 0.95, 92, 30, 48);
		this.addProp(2800, 1115, 'broken_crate', 0.95, 56, 24, 30);

		// 5) Cổng Thiên Giới (Unlocked two-way portal at x=2980, y=1240)
		this.addPortalVfx(2980, 1240, 0xfbbf24, 0.95);
		const thienGioiPortal = this.addProp(2980, 1240, 'portal_gate', 0.95, 74, 34, 48);
		thienGioiPortal.setTint(0xfde68a);
		this.add
			.text(2980, 1115, '✨ Cổng Thiên Giới', {
				fontSize: '14px',
				fontStyle: 'bold',
				color: '#fef3c7',
				backgroundColor: 'rgba(24, 12, 18, 0.84)',
				padding: { x: 8, y: 4 },
			})
			.setOrigin(0.5)
			.setDepth(1400);
		this.registerInteractable(thienGioiPortal, 2980, 1240, 115, '[E] Phi thăng Thiên Giới', () => {
			this.goToThienGioi();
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
		if (!this.spawnPos && this.spawnFrom === 'thien_gioi') {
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

	createDemonMist() {
		for (let i = 0; i < 14; i++) {
			const mx = Phaser.Math.Between(120, WORLD_W - 120);
			const my = Phaser.Math.Between(TILE_TOP_Y + 80, WORLD_H - 90);
			const mist = this.add
				.ellipse(mx, my, Phaser.Math.Between(220, 380), Phaser.Math.Between(36, 64), 0x991b1b, 0.14)
				.setDepth(3);
			this.mistPuffs.push({
				spr: mist,
				vx: Phaser.Math.FloatBetween(8, 18) * (i % 2 === 0 ? 1 : -1),
			});
		}
	}

	createEmberParticles() {
		// Layer 1: Far drifting ash/purple-red embers
		for (let i = 0; i < 48; i++) {
			const em = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xf97316, 0.55)
				.setScrollFactor(0)
				.setDepth(9000);
			this.embersFar.push({
				spr: em,
				vy: Phaser.Math.FloatBetween(-32, -16),
				vx: Phaser.Math.FloatBetween(-14, 14),
			});
		}
		// Layer 2: Near glowing fire sparks rising
		for (let i = 0; i < 32; i++) {
			const em = this.add
				.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 3), 0xfef08a, 0.8)
				.setScrollFactor(0)
				.setDepth(9001);
			this.embersNear.push({
				spr: em,
				vy: Phaser.Math.FloatBetween(-70, -40),
				vx: Phaser.Math.FloatBetween(-22, 22),
			});
		}
	}

	createHud() {
		this.zoneHud = attachZoneHudAndQuestCard(this, {
			zoneKey: 'ma_vuc',
			zoneName: '🔥 Ma Vực',
		});

		this.promptText = this.add
			.text(640, 650, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fef08a',
				backgroundColor: 'rgba(24, 12, 18, 0.88)',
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
			currentKey: 'MaVucScene',
			portals: [
				{ x: 180, y: 1265, color: 0x38bdf8 },
				{ x: 2160, y: 1240, color: 0xef4444 },
				{ x: 2980, y: 1240, color: 0xfbbf24 },
			],
		});
		// Tách khu Bãi Quái & Điện Ma Long (Boss phía Đông Bắc tách biệt hẳn Lò Đảo Nghĩa!)
		spawnPatrolMonsters(this, 'ma_vuc', [
			{ x: 1140, y: 760, patrolDx: 80 },
			{ x: 1320, y: 1840, patrolDx: -75 },
			{ x: 2680, y: 1560, patrolDx: 65 },
			{ x: 2700, y: 820, patrolDx: 70, bossOnly: true },
		]);
		// Danh lam thắng cảnh Thác Dung Nham chảy, lửa trại & cầu đá
		addLivingWaterfall(this, { x: 1260, y: 1705, texKey: 'lm_wf_lava', scale: 1.48, foamColor: 0xf97316, mistColor: 0xfef08a });
		if (this.textures.exists('lm_bonfire')) this.add.image(500, 1300, 'lm_bonfire').setOrigin(0.5, 1).setScale(1.05).setDepth(1300);
		if (this.textures.exists('lm_bridge_stone')) this.add.image(1260, 2060, 'lm_bridge_stone').setOrigin(0.5, 1).setScale(1.08).setDepth(14);
		if (this.textures.exists('lm_statue_lion')) {
			this.add.image(2510, 860, 'lm_statue_lion').setOrigin(0.5, 1).setScale(1.05).setTint(0xa8929b).setDepth(860);
			this.add.image(2890, 860, 'lm_statue_lion').setOrigin(0.5, 1).setScale(1.05).setFlipX(true).setTint(0xa8929b).setDepth(860);
		}
		attachSubzoneSystem(this, 'ma_vuc');
		// M11 + Refresh C: Trại lưu vong, cổng Bãi Quái, cổng Boss, rào xương & thực vật cháy dày đặc
		[
			['mv_str_camp', 390, 1210, 1.15, 108, 42, 62],
			['mv_str_forge', 1825, 1170, 1.05, 76, 34, 52],
			['mv_str_gate_monster', 820, 1185, 1.08, 0, 0, 56],
			['mv_str_gate_boss', 2380, 1215, 1.14, 0, 0, 64],
			['mv_str_fence_bone', 640, 1140, 0.95, 80, 18, 48],
			['mv_str_fence_bone', 640, 1380, 0.95, 80, 18, 48],
			['mv_str_fence_iron', 730, 1200, 0.95, 22, 30, 24],
			['mv_flora_dead_tree_1', 260, 1050, 1.06, 34, 18, 46],
			['mv_flora_dead_tree_2', 520, 1035, 1.02, 32, 16, 42],
			['mv_flora_dead_tree_1', 1120, 640, 1.06, 34, 18, 46],
			['mv_flora_dead_tree_2', 1480, 660, 1.04, 32, 16, 42],
			['mv_flora_dead_tree_1', 2160, 1040, 1.06, 34, 18, 46],
			['mv_flora_thorn_bush', 475, 1390, 0.92, 0, 0, 34],
			['mv_flora_thorn_bush', 960, 1395, 0.92, 0, 0, 34],
			['mv_flora_thorn_bush', 1620, 1410, 0.92, 0, 0, 34],
			['mv_flora_rock_lg', 1080, 1060, 0.98, 42, 20, 42],
			['mv_flora_rock_md', 1200, 1090, 0.92, 32, 16, 34],
			['mv_flora_rock_sm', 1320, 1110, 0.9, 0, 0, 26],
			['mv_flora_lava_crystal', 1460, 1090, 1.02, 34, 16, 34],
			['mv_flora_lava_crystal', 2295, 1140, 1.06, 36, 18, 36],
			['mv_flora_lava_crystal', 2465, 1315, 1.06, 36, 18, 36],
			['mv_flora_pillar', 1240, 1165, 1.05, 40, 20, 30],
			['mv_flora_lava_crack', 1100, 1345, 0.98, 0, 0, 34],
			['mv_flora_lava_crack', 1680, 1740, 0.98, 0, 0, 34],
			['mv_flora_bones', 920, 1490, 0.96, 0, 0, 32],
			['mv_flora_bones', 1760, 1480, 0.96, 0, 0, 32],
			['mv_flora_banner', 540, 1185, 1.05, 24, 14, 24],
			['mv_flora_banner', 2310, 1280, 1.05, 24, 14, 24],
			['mv_prop_nha_chay', 1480, 1590, 1.15, 92, 38, 60],
		].forEach(([k, x, y, sc, cw, ch, sh]) => {
			if (this.textures.exists(k)) this.addProp(x, y, k, sc, cw, ch, sh);
		});
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'ma_vuc',
			npcs: [
				{ id: 'mv_khai', name: 'Tướng lưu vong Khải', imgKey: 'mv_npc_khai_s', x: 480, y: 1265, dialog: '⚔ Khải: "Lệnh ‘tiến’ bị đảo thành ‘lùi’… Thế là tan quân! Hãy phá Lò Đảo Nghĩa!"', event: 'mv_flip_done' },
				{ id: 'mv_thay_dong', name: 'Thầy đồng', imgKey: 'mv_npc_thaydong_s', x: 880, y: 1460, dialog: '🔮 Thầy đồng: "Nói đúng thứ tự câu Cổ Ngữ thì oán hồn mới được yên nghỉ…"', event: 'mv_soul_done' },
				{ id: 'mv_lai_buon', name: 'Lái buôn đen', imgKey: 'mv_npc_laibuon_s', x: 1180, y: 1320, flip: true, dialog: '💰 Lái buôn đen: "Đồ hiếm Ma Vực ở đây đắt nhưng sắc — đừng hỏi nguồn gốc!"' },
				{ id: 'mv_child', name: 'Hồn đứa trẻ', imgKey: 'mv_npc_hontre_s', x: 1580, y: 1620, dialog: '👻 Hồn đứa trẻ: "Con từng biết tên mình… Người tạo ra Vô Tự từng khóc trước lò lửa này."', event: 'mv_shadow_done' },
				{ id: 'mv_smith', name: 'Thợ rèn què', imgKey: 'mv_npc_thoren_s', x: 1860, y: 1180, flip: true, dialog: '🔥 Thợ rèn què: "Sự thật về Sư phụ Huyền Chân nằm ngay sau khi hạ Ma Long…"', event: 'mv_hunt_done' },
			],
			chests: [
				{ id: 'mv_chest_1', x: 760, y: 820, imgKey: 'mv_prop_ruong_ma', label: 'Rương Cổng đổ nát', coins: 150, xp: 85 },
				{ id: 'mv_chest_2', x: 1820, y: 1820, imgKey: 'mv_prop_ruong_ma', label: 'Rương Làng nguyền', coins: 190, xp: 105 },
				{ id: 'mv_chest_hidden', x: 1380, y: 610, imgKey: 'mv_prop_ruong_ma', label: 'Ngách ẩn Dung nham', coins: 320, xp: 160, msg: '✨ Phát hiện Ngách ẩn Dung nham! +320 💎 · +160 KN' },
			],
		});
		audio.playBgm('ma_vuc');
		playZoneIntroCutscene('ma_vuc');

		this.bannerText = this.add
			.text(640, 74, '', {
				fontSize: '15px',
				fontStyle: 'bold',
				color: '#fecaca',
				backgroundColor: 'rgba(24, 12, 18, 0.88)',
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

	openBossChallenge() {
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('MaVucScene');
		this.scene.wake('BattleScene');
		if (battle?.game?.ui?.h?.onStart) {
			battle.game.ui.h.onStart('boss_trial', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all');
		} else if (battle?.game?.ui?.showLobby) {
			battle.game.ui.showLobby();
		}
	}

	goToTuyetSon() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 15, 10, 18);
		this.cameras.main.once('camerafadeoutcomplete', () => {
			this.scene.start('TuyetSonScene', { from: 'ma_vuc' });
		});
	}

	goToThienGioi() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 255, 248, 220);
		this.cameras.main.once('camerafadeoutcomplete', () => {
			this.scene.start('ThienGioiScene', { from: 'ma_vuc' });
		});
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('MaVucScene');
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

		for (const m of this.mistPuffs) {
			m.spr.x += m.vx * dt;
			if (m.spr.x > WORLD_W + 180) m.spr.x = -180;
			if (m.spr.x < -180) m.spr.x = WORLD_W + 180;
		}

		for (const e of this.embersFar) {
			e.spr.x += e.vx * dt;
			e.spr.y += e.vy * dt;
			if (e.spr.y < -5) e.spr.y = 725;
			if (e.spr.x < -5) e.spr.x = 1285;
			if (e.spr.x > 1285) e.spr.x = -5;
		}
		for (const e of this.embersNear) {
			e.spr.x += e.vx * dt;
			e.spr.y += e.vy * dt;
			if (e.spr.y < -5) e.spr.y = 725;
			if (e.spr.x < -5) e.spr.x = 1285;
			if (e.spr.x > 1285) e.spr.x = -5;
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
