import Phaser from 'phaser';
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	attachGroundQuestTrail,
	attachLivingWaterEffects,
	updateHeroDirectionalState,
	getBuildingDef,
	ZONE_FRAMING_KIT,
	addLivingWaterfall,
	addGrandPortal,
	addWarmGlow,
	createAnimatedProp,
	registerWindFlora,
	populateZoneNpcsAndSecrets,
	spawnZoneBuildingsAndExpansion,
	preloadGrandAssets,
	buildZoneExclusions,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	preloadOpenWorldAssets,
	resolveHeroAvatar,
	applyHeroVisualEquipment,
	HERO_MAP_SCALE,
} from './MapNavigation.js';
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager.js';
import { ZONE_SUBZONES, getZoneRoads, getZoneCourtyards, getZoneRivers } from '../data/subzones.js';
import { WORLD_EXPANSION } from '../data/worldExpansion.js';
import { playZoneIntroCutscene } from '../ui/cutscenes.js';
import { isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js';
import audio from '../audio.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = OW_WORLD_W;
const WORLD_H = OW_WORLD_H;
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 };

export default class TuyetSonScene extends Phaser.Scene {
	constructor() {
		super({ key: 'TuyetSonScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'tang_kinh_cac';
		this.spawnPos = data?.spawn || null;
	}

	preload() {
		this.load.image('tuyet_son_tiles', SAMPLE_ASSETS.tilesets.tuyet_son_tiles.path);
		preloadOpenWorldAssets(this);
		for (const k of [
			'ice_crystal', 'pine_snow', 'frost_altar', 'snow_lantern', 'frost_rock', 'frozen_bush', 'portal_gate',
			'ts_prop_leu_trai', 'ts_prop_lua_trai', 'ts_prop_tinh_the', 'ts_prop_cay_thong',
			'ts_prop_cui_kho', 'ts_prop_den_da', 'ts_prop_coc_cau', 'ts_prop_ruong_bang', 'ts_prop_yak',
			'ts_str_tent', 'ts_str_gate_monster', 'ts_str_gate_boss',
			'ts_str_fence_h', 'ts_str_fence_v', 'ts_str_bridge_rail',
			'ts_flora_pine_tall', 'ts_flora_pine_med', 'ts_flora_pine_sm', 'ts_flora_stump',
			'ts_flora_shrub', 'ts_flora_berry', 'ts_flora_snow_lg', 'ts_flora_snow_md', 'ts_flora_snow_sm',
			'ts_flora_rock_lg', 'ts_flora_rock_md', 'ts_flora_rock_sm', 'ts_flora_crystals', 'ts_flora_torch',
			'lm_wf_ice', 'lm_tree_wind_spruce', 'lm_bonfire', 'lm_crystal_boulder', 'lm_bridge_stone', 'lm_stele_lore', 'lm_gazebo',
			'spirit_herb',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
		preloadGrandAssets(this, ['grand_ts_ice_altar', 'grand_ts_lodge', 'grand_ts_guard_post', 'grand_ts_suspension_bridge']);
		preloadHeroSpritesheets(this);
		this.avatarCfg = resolveHeroAvatar(this);
		if (!this.textures.exists('vfx_magic_circle')) this.load.atlas('vfx_magic_circle', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json');
		if (!this.textures.exists('vfx_halo')) this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json');
	}

	create() {
		this.colliders = [];
		this.interactables = [];
		this.cullables = [];
		this.crystals = [];
		this.collectedCount = 0;
		this.snowFar = [];
		this.snowNear = [];
		this.isTransitioning = false;

		const sz = ZONE_SUBZONES.tuyet_son;
		const h0 = sz[0].teleport; // (4704, 5824) Trại Chân Núi
		const h1 = sz[1].teleport; // (6400, 4544) Sườn Thông Tuyết
		const h2 = sz[2].teleport; // (6464, 7200) Hang Băng Pha Lê & Thác Băng
		const h3 = sz[3].teleport; // (6496, 5824) Cầu Treo Vực Sâu (Đài Nghe Cổ Ngữ)
		const h4 = sz[4].teleport; // (8384, 5792) Đỉnh Long Tuyết (Boss Băng Long)
		const kit = ZONE_FRAMING_KIT.tuyet_son;

		const sx = this.spawnPos?.x ?? (this.spawnFrom === 'ma_vuc' ? h4.x : h0.x);
		const sy = this.spawnPos?.y ?? (this.spawnFrom === 'ma_vuc' ? h4.y + 80 : h0.y + 112);

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(260, 10, 18, 30);

		// 1. ChunkManager 16K × 12K — sân đá tuyết chữ nhật sạch, đường trục liên thông, 2 sông băng + cầu treo
		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'tuyet_son',
			seed: 404,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'tuyet_son_tiles',
			tiles: kit.tiles,
			curbColor: kit.curbColor,
			curbOuterColor: kit.curbOuterColor,
			floraKeys: [
				'ts_flora_pine_tall', 'ts_flora_pine_med', 'ts_flora_pine_sm', 'ts_flora_stump',
				'ts_flora_shrub', 'ts_flora_berry',
				'lm_tree_wind_spruce',
			],
			cliffKeys: ['ow_cliff_ice', 'var_cliff_moss_a', 'var_cliff_flower_rock'],
			subzones: sz,
			courtyards: getZoneCourtyards('tuyet_son'),
			roads: getZoneRoads('tuyet_son'),
			rivers: getZoneRivers('tuyet_son'),
			exclusions: buildZoneExclusions('tuyet_son'),
			ridgeLines: [],
			density: 11,
		});

		this.ensureAnimations();
		this.createAreasAndProps(h0, h1, h2, h3, h4);
		this.createPlayer(sx, sy);
		this.createSnowParticles();
		this.createHud(sz, h0, h3, h4);

		this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
		this.cursors = this.input.keyboard.createCursorKeys();
		this.keys = this.input.keyboard.addKeys({
			up: Phaser.Input.Keyboard.KeyCodes.W,
			down: Phaser.Input.Keyboard.KeyCodes.S,
			left: Phaser.Input.Keyboard.KeyCodes.A,
			right: Phaser.Input.Keyboard.KeyCodes.D,
			interact: Phaser.Input.Keyboard.KeyCodes.E,
		});
		this.input.keyboard.on('keydown-E', () => this.tryInteract());
		this.input.keyboard.on('keydown-ESC', () => {
			if (isAnyDomModalOpen() || wasModalClosedRecently()) return;
			this.exitToLobby();
		});
		this.showBanner('❄️ Tuyết Sơn – Lắng Nghe Cổ Ngữ Giữa Băng Tuyết');
	}

	ensureAnimations() {
		this.avatarCfg = resolveHeroAvatar(this);
		if (this.textures.exists('vfx_magic_circle') && !this.anims.exists('tuyet_son_magic_circle')) {
			const f = this.textures.get('vfx_magic_circle').getFrameNames().filter((n) => n !== '__BASE').map((frame) => ({ key: 'vfx_magic_circle', frame }));
			if (f.length) this.anims.create({ key: 'tuyet_son_magic_circle', frames: f, frameRate: 12, repeat: -1 });
		}
		if (this.textures.exists('vfx_halo') && !this.anims.exists('tuyet_son_halo')) {
			const f = this.textures.get('vfx_halo').getFrameNames().filter((n) => n !== '__BASE').map((frame) => ({ key: 'vfx_halo', frame }));
			if (f.length) this.anims.create({ key: 'tuyet_son_halo', frames: f, frameRate: 12, repeat: -1 });
		}
	}

	addProp(x, y, key, scale = 1, cw = 0, ch = 0, shRx = 42) {
		if (!this.textures.exists(key)) return null;
		const sh = addContactShadow(this, x, y, shRx * 2.2, Math.max(12, Math.round(shRx * 0.6)), Math.max(4, y - 4));
		const spr = createAnimatedProp(this, x, y, key, { originX: 0.5, originY: 0.9, scale, depth: y });
		this.cullables.push(sh);
		if (spr && /pine|spruce|shrub/i.test(key)) registerWindFlora(this, spr, { amp: 0.03 });
		if (spr && key === 'snow_lantern') registerWindFlora(this, spr, { mode: 'lantern', amp: 0.038 });
		if (cw > 0 && ch > 0) this.colliders.push({ x: x - cw / 2, y: y - ch, w: cw, h: ch });
		return spr;
	}

	addPortalVfx(x, y, tint = 0x38bdf8, scale = 0.95) {
		if (this.anims.exists('tuyet_son_magic_circle')) this.add.sprite(x, y + 4, 'vfx_magic_circle').setScale(scale).setTint(tint).setAlpha(0.75).setDepth(5).play('tuyet_son_magic_circle');
		if (this.anims.exists('tuyet_son_halo')) this.add.sprite(x, y - 24, 'vfx_halo').setScale(scale * 0.85).setTint(tint).setAlpha(0.45).setDepth(y + 2).play('tuyet_son_halo');
	}

	createAreasAndProps(h0, h1, h2, h3, h4) {
		const sz = ZONE_SUBZONES.tuyet_son;
		const bTent1 = getBuildingDef('tuyet_son', 'ts_tent_1');
		const bTent2 = getBuildingDef('tuyet_son', 'ts_tent_2');
		const bIceBoss = getBuildingDef('tuyet_son', 'ts_ice_altar_boss');

		// h0: Trại Chân Núi (lục giác 6 lều/nhà quanh lửa trại ấm!)
		const backPos = { x: sz[0].courtyard.x0 + 160, y: h0.y - 220 };
		addGrandPortal(this, { x: backPos.x, y: backPos.y, texKey: 'portal_grand_jade', tint: 0x38bdf8, scale: 0.9, label: '📚 Về Tàng Kinh Các', prompt: '[E] Về Tàng Kinh Các', colliderMode: 'topleft', onTrigger: () => this.goToTangKinhCac() });
		this.addProp(bTent1.x, bTent1.y, 'ts_str_tent', 1.04, 96, 36, 54);
		this.addProp(bTent2.x, bTent2.y, 'ts_str_tent', 1.02, 92, 36, 52);
		this.addProp(h0.x, h0.y - 165, 'lm_bonfire', 1.05, 46, 22, 32);
		addWarmGlow(this, h0.x, h0.y - 178, 128, 0xff8c3a, 0.34);
		this.addProp(h0.x - 168, h0.y + 112, 'ts_prop_cui_kho', 0.96, 48, 22, 32);
		// Chuồng nuôi yak có hàng rào gỗ tại Trại Chân Núi
		const ypX = h0.x - 196, ypY = h0.y + 236;
		const ypG = this.add.graphics().setDepth(4.3);
		ypG.fillStyle(0x9b8e7e, 0.62);
		ypG.fillRoundedRect(ypX - 96, ypY - 46, 192, 92, 16);
		ypG.lineStyle(6, 0x6b4d32, 0.95);
		ypG.strokeRoundedRect(ypX - 94, ypY - 44, 188, 88, 14);
		for (let i = 0; i <= 5; i++) {
			const px = ypX - 88 + i * 35;
			ypG.fillStyle(0x8c6844, 1);
			ypG.fillRect(px - 3, ypY - 52, 6, 14);
			ypG.fillRect(px - 3, ypY + 38, 6, 14);
		}
		this.cullables.push(ypG);
		for (const [ox, oy, fl, sc] of [[-40, 8, false, 0.94], [38, -6, true, 0.88], [4, 24, false, 0.82]]) {
			const yk = this.addProp(ypX + ox, ypY + oy, 'ts_prop_yak', sc, 0, 0, 32);
			if (yk && fl) yk.setFlipX(true);
		}
		this.addProp(ypX + 98, ypY + 36, 'snow_lantern', 0.84, 0, 0, 22);
		addWarmGlow(this, ypX + 98, ypY - 12, 46, 0xffa654, 0.24);
		// Nhũ băng rủ quanh khe vực sâu & đèn ấm hai đầu Cầu Treo
		const icicleG = this.add.graphics().setDepth(7.5);
		for (const rx of [5472, 7552]) {
			for (const by of [4544, 5824]) {
				const cx = rx + Math.sin(by * 0.0020) * 16 + Math.sin(by * 0.0046) * 7;
				icicleG.fillStyle(0xbae6fd, 0.88);
				for (let k = -4; k <= 4; k++) {
					const ix = cx + k * 24;
					const il = 12 + Math.abs(k % 3) * 8;
					icicleG.fillTriangle(ix - 5, by + 34, ix + 5, by + 34, ix, by + 34 + il);
				}
			}
		}
		this.cullables.push(icicleG);

		// h1: Sườn Thông Tuyết (cổng quái bám mép Nam sân NW)
		this.addProp(h1.x, sz[1].courtyard.y1 - 12, 'ts_str_gate_monster', 1.02, 0, 0, 52);

		// h2: Hang Băng Pha Lê & Thác Băng tự nhiên NGOÀI mép Nam sân South (vách băng + hồ nước!)
		addLivingWaterfall(this, { x: 6920, y: sz[2].courtyard.y1 + 170, texKey: 'lm_wf_ice', scale: 1.32, foamColor: 0xbae6fd, mistColor: 0xf0f9ff, wide: true, zoneKey: 'tuyet_son', colliderMode: 'topleft' });
		addWarmGlow(this, h0.x, h0.y - 185, 88, 0xff8c3a, 0.28);
		this.addProp(h2.x + 480, h2.y - 80, 'lm_crystal_boulder', 1.1, 52, 24, 44);
		this.addProp(h2.x - 320, h2.y + 180, 'ts_prop_yak', 1.0, 52, 22, 36);
		this.addProp(h2.x + 320, h2.y + 180, 'ts_prop_yak', 0.94, 48, 20, 32);

		// h3: Cầu Treo Vực Sâu (Đài Nghe Cổ Ngữ ở Bắc-trung tâm sân Center, 2 trạm gác hai bên!)
		this.addPortalVfx(h3.x, h3.y - 260, 0x67e8f9, 1.12);
		const altar = this.addProp(h3.x, h3.y - 260, 'frost_altar', 1.05, 86, 40, 56);
		this.add.text(h3.x, h3.y - 395, '🎧 Đài Nghe Cổ Ngữ (Listening)', { fontSize: '15px', fontStyle: 'bold', color: '#67e8f9', backgroundColor: 'rgba(15,23,42,0.84)', padding: { x: 10, y: 5 } }).setOrigin(0.5).setDepth(h3.y + 30);
		if (altar) this.registerInteractable(altar, h3.x, h3.y - 260, 125, '[E] Luyện Listening – Đài Cổ Ngữ', () => this.openListening());

		// h4: Đỉnh Long Tuyết (Đài Tế Băng 4 cột rồng + Cổng vòm hang băng phát sáng Cổ Ngữ xanh!)
		const iceBossKey = this.textures.exists('grand_ts_ice_altar') ? 'grand_ts_ice_altar' : 'ts_str_gate_boss';
		this.addProp(bIceBoss.x, bIceBoss.y, iceBossKey, 1.12, 120, 48, 86);
		if (this.textures.exists('vid_ts_ice_cave_arch')) {
			const cx = h4.x, cy = sz[4].courtyard.y0 + 188;
			addContactShadow(this, cx, cy - 2, 240, 44, cy - 4);
			const cave = this.add.image(cx, cy, 'vid_ts_ice_cave_arch').setOrigin(0.5, 1).setScale(1.16).setDepth(cy);
			const shaft = this.add.ellipse(cx, cy - 36, 130, 88, 0x38bdf8, 0.24).setBlendMode(Phaser.BlendModes.ADD).setDepth(cy + 2);
			this.tweens.add({ targets: shaft, alpha: 0.42, duration: 1500, yoyo: true, repeat: -1 });
			this.cullables.push(cave, shaft);
			this.addProp(cx - 140, cy + 16, 'lm_bonfire', 0.72, 0, 0, 22);
			this.addProp(cx + 140, cy + 16, 'lm_bonfire', 0.72, 0, 0, 22);
			addWarmGlow(this, cx - 140, cy - 6, 48, 0xff9234, 0.26);
			addWarmGlow(this, cx + 140, cy - 6, 48, 0xff9234, 0.26);
			// Thêm cổng hang băng ở Hang Băng Ẩn (5200, 4820)
			const c2 = this.add.image(5200, 4820, 'vid_ts_ice_cave_arch').setOrigin(0.5, 1).setScale(0.92).setDepth(4820);
			addWarmGlow(this, 5200, 4780, 72, 0x38bdf8, 0.28);
			this.cullables.push(c2);
		}
		const mvPos = { x: sz[4].courtyard.x1 - 170, y: h4.y };
		addGrandPortal(this, { x: mvPos.x, y: mvPos.y, texKey: 'portal_grand_gold', tint: 0xef4444, scale: 0.9, label: '🔥 Cổng Ma Vực', prompt: '[E] Tiến vào Ma Vực', colliderMode: 'topleft', onTrigger: () => this.goToMaVuc() });

		// 6 Tinh Thể Băng trải khắp các khu
		const crystalSpots = [
			{ x: h1.x - 80, y: h1.y + 40, label: 'Tinh Thể Băng Cổ' },
			{ x: h1.x + 130, y: h1.y - 40, label: 'Tinh Thể Sườn Tuyết' },
			{ x: h2.x - 90, y: h2.y - 10, label: 'Băng Tâm Pha Lê' },
			{ x: h2.x + 140, y: h2.y + 50, label: 'Tinh Thể Hồ Băng' },
			{ x: h3.x + 240, y: h3.y - 40, label: 'Tinh Thể Vực Sâu' },
			{ x: h4.x - 120, y: h4.y + 130, label: 'Tinh Thể Long Tuyết' },
		];
		crystalSpots.forEach((spot, idx) => {
			const sh = addContactShadow(this, spot.x, spot.y + 2, 52, 16, Math.max(4, spot.y - 4));
			const spr = this.add.image(spot.x, spot.y, 'ice_crystal').setOrigin(0.5, 0.9).setScale(0.75).setDepth(spot.y);
			this.tweens.add({ targets: spr, y: spot.y - 5, duration: 1300 + idx * 140, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
			const item = { spr, sh, x: spot.x, y: spot.y, collected: false };
			this.crystals.push(item);
			this.registerInteractable(spr, spot.x, spot.y, 90, `[E] Thu thập ${spot.label}`, () => {
				if (item.collected) return;
				item.collected = true;
				spr.destroy(); sh.destroy();
				this.collectedCount += 1;
				this.zoneHud?.refresh(`❄️ ${this.collectedCount}/6`);
				this.showBanner(`✨ Đã thu thập ${spot.label} (${this.collectedCount}/6)!`);
			});
		});

		this.backPos = backPos;
		this.mvPos = mvPos;
	}

	registerInteractable(target, x, y, radius, label, callback) {
		this.interactables.push({ target, x, y, radius, label, callback });
		target.setInteractive({ useHandCursor: true });
		target.on('pointerdown', () => {
			if (Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y) <= radius + 90) callback();
			else this.showBanner('Hãy tiến lại gần hơn để tương tác!');
		});
	}

	createPlayer(startX, startY) {
		this.playerShadow = addContactShadow(this, startX, startY + 2, 48, 15, startY - 2);
		this.player = this.add.sprite(startX, startY, this.avatarCfg.key, 0).setOrigin(0.5, 1).setScale(HERO_MAP_SCALE).setDepth(startY);
		this.playerShadow.setDepth(startY - 2);
		applyHeroVisualEquipment(this, this.player);
		this.player.play(this.avatarCfg.anims.idle.key);
	}

	createSnowParticles() {
		for (let i = 0; i < 42; i++) {
			this.snowFar.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xe0f2fe, 0.55).setScrollFactor(0).setDepth(9000), vy: Phaser.Math.FloatBetween(22, 40), vx: Phaser.Math.FloatBetween(-12, -4) });
		}
		for (let i = 0; i < 28; i++) {
			this.snowNear.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 4), 0xffffff, 0.82).setScrollFactor(0).setDepth(9001), vy: Phaser.Math.FloatBetween(55, 90), vx: Phaser.Math.FloatBetween(-26, -10) });
		}
	}

	createHud(sz, h0, h3, h4) {
		const h1 = sz[1].teleport;
		const h2 = sz[2].teleport;
		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'tuyet_son', zoneName: '❄️ Tuyết Sơn', extraLine: '❄️ 0/6' });
		this.promptText = this.add.text(640, 650, '', { fontSize: '15px', fontStyle: 'bold', color: '#fef08a', backgroundColor: 'rgba(15,23,42,0.86)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9100).setVisible(false);

		const exitBtn = this.add.text(1260, 12, '⛩ Về Sảnh', { fontFamily: '"Noto Serif", Georgia, serif', fontSize: '13px', fontStyle: 'bold', color: '#fef3c7', backgroundColor: 'rgba(27,30,43,0.94)', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true });
		exitBtn.on('pointerdown', () => this.exitToLobby());

		attachSubzoneSystem(this, 'tuyet_son');
		attachLivingWaterEffects(this, 'tuyet_son');
		attachMapPerformanceAndSprint(this, { baseSpeed: 255, sprintMult: 1.75, swordMult: 3.5 });
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W, worldH: WORLD_H, currentKey: 'TuyetSonScene',
			features: [
				...sz.map((s, idx) => ({
					x: s.teleport.x - 360, y: s.teleport.y - 300, w: 720, h: 600,
					color: [0xf97316, 0x94a3b8, 0x38bdf8, 0x67e8f9, 0xef4444][idx] || 0x38bdf8, alpha: 0.45,
				})),
				{ x: 9660, y: 0, w: 280, h: WORLD_H, color: 0x0ea5e9, alpha: 0.72 },
			],
			portals: [
				{ x: this.backPos.x, y: this.backPos.y, color: 0xf59e0b },
				{ x: h3.x, y: h3.y - 80, color: 0x67e8f9 },
				{ x: this.mvPos.x, y: this.mvPos.y, color: 0xef4444 },
			],
		});

		// Mở rộng Tuyết Sơn: 11 công trình, 12 NPC bám công trình, sân tuyết chữ nhật & vệt sáng vàng
		spawnZoneBuildingsAndExpansion(this, 'tuyet_son', { colliderMode: 'topleft' });
		attachGroundQuestTrail(this, 'tuyet_son', () => ({ x: h3.x, y: h3.y - 260, label: 'Đài Nghe Cổ Ngữ' }));

		spawnPatrolMonsters(this, 'tuyet_son', WORLD_EXPANSION.tuyet_son.patrolSpots);
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'tuyet_son',
			npcs: [
				{ id: 'ts_son', name: 'Đội trưởng Sơn', imgKey: 'ts_npc_doitruong_s', x: h0.x - 80, y: h0.y - 10, action: 'spar', dialog: '🛡 Đội trưởng Sơn: "Nhấn [F] Ngự Kiếm bay thẳng qua Sườn Thông Tuyết để gặp Thợ săn!"', event: 'ts_fire_done' },
				{ id: 'ts_tuyet', name: 'Y sĩ Tuyết', imgKey: 'ts_npc_ysi_s', x: h0.x + 110, y: h0.y + 10, action: 'meditate', dialog: '🍵 Y sĩ Tuyết: "Uống chén trà nóng đi — nhớ mang giáp chống Băng khi gặp Băng Long!"' },
				{ id: 'ts_hunter', name: 'Thợ săn câm', imgKey: 'ts_npc_thosan_s', x: h1.x - 120, y: h1.y + 10, action: 'spar', dialog: '🤫 Thợ săn câm: "(chỉ tay về Hang băng phía Nam — lắng nghe tiếng vang dưới lớp tinh thể!)"', event: 'ts_listen_done' },
				{ id: 'ts_wood', name: 'Tiều phu', imgKey: 'ts_npc_tieuphu_s', x: h0.x + 190, y: h0.y + 95, flip: true, action: 'forge_hammer', dialog: '🪵 Tiều phu: "Lạnh thì chữ cũng đóng cứng. Ta để sẵn bó củi cạnh cầu treo!"' },
				{ id: 'ts_yak', name: 'Cô bé chăn yak', imgKey: 'ts_npc_cobeyak_s', x: h2.x - 60, y: h2.y + 70, action: 'sell', dialog: '❄ Cô bé chăn yak: "Con nghe tiếng hát dưới thác băng… đàn yak cứ đứng nhìn hoài."', event: 'ts_yak_done' },
			],
			chests: [
				{ id: 'ts_chest_1', x: h1.x + 180, y: h1.y + 30, imgKey: 'ts_prop_ruong_bang', label: 'Rương Sườn tuyết', coins: 115, xp: 65 },
				{ id: 'ts_chest_2', x: h2.x + 190, y: h2.y + 70, imgKey: 'ts_prop_ruong_bang', label: 'Rương Hang băng', coins: 145, xp: 80, event: 'ts_crystal_done' },
				{ id: 'ts_chest_hidden', x: h1.x - 210, y: h1.y - 160, imgKey: 'ts_prop_ruong_bang', label: 'Hang băng ẩn', coins: 260, xp: 130, msg: '✨ Khám phá Hang băng ẩn! +260 💎 · +130 KN' },
			],
		});

		audio.playBgm('tuyet_son');
		playZoneIntroCutscene('tuyet_son');
		this.bannerText = this.add.text(640, 74, '', { fontSize: '15px', fontStyle: 'bold', color: '#e0f2fe', backgroundColor: 'rgba(15,23,42,0.86)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9200).setVisible(false);
	}

	showBanner(msg) {
		if (!this.bannerText) return;
		this.bannerText.setText(msg).setVisible(true).setAlpha(1);
		this.tweens.killTweensOf(this.bannerText);
		this.tweens.add({ targets: this.bannerText, alpha: 0, delay: 2400, duration: 450, onComplete: () => this.bannerText?.setVisible(false) });
	}

	overlapsCollider(x, y) {
		const ignoreWater = Boolean(this.isFlyingSword);
		if (this.chunkManager?.overlapsCollider(x, y, 16, 10, { ignoreWater })) return true;
		const px0 = x - 12, px1 = x + 12, py0 = y - 14, py1 = y;
		for (const c of this.colliders) {
			if (ignoreWater && c.isWater) continue;
			if (px0 < c.x + c.w && px1 > c.x && py0 < c.y + c.h && py1 > c.y) return true;
		}
		return false;
	}

	moveWithCollision(dx, dy) {
		const nextX = Phaser.Math.Clamp(this.player.x + dx, BOUNDS.minX, BOUNDS.maxX);
		if (!this.overlapsCollider(nextX, this.player.y)) this.player.x = nextX;
		const nextY = Phaser.Math.Clamp(this.player.y + dy, BOUNDS.minY, BOUNDS.maxY);
		if (!this.overlapsCollider(this.player.x, nextY)) this.player.y = nextY;
	}

	tryInteract() {
		let best = null, bestDist = Infinity;
		for (const it of this.interactables) {
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
			if (d <= it.radius && d < bestDist) { bestDist = d; best = it; }
		}
		if (best) best.callback();
	}

	openListening() {
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('TuyetSonScene'); this.scene.wake('BattleScene');
		battle?.game?.ui?.showDaily?.('listen');
	}

	goToTangKinhCac() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 10, 15, 25);
		this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('TangKinhCacScene', { from: 'tuyet_son' }));
	}

	goToMaVuc() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 20, 8, 12);
		this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MaVucScene', { from: 'tuyet_son' }));
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('TuyetSonScene'); this.scene.wake('BattleScene');
		if (battle?.game?.backToLobby) battle.game.backToLobby();
		else if (battle?.game?.ui?.showLobby) battle.game.ui.showLobby();
		else this.scene.start('SonMonPreviewScene');
	}

	update(_time, delta) {
		const dt = Math.min(delta, 50) / 1000;
		for (const f of this.snowFar) { f.spr.x += f.vx * dt; f.spr.y += f.vy * dt; if (f.spr.y > 725) f.spr.y = -5; if (f.spr.x < -5) f.spr.x = 1285; }
		for (const f of this.snowNear) { f.spr.x += f.vx * dt; f.spr.y += f.vy * dt; if (f.spr.y > 725) f.spr.y = -5; if (f.spr.x < -5) f.spr.x = 1285; }
		if (this.isTransitioning) return;

		let vx = 0, vy = 0;
		if (this.cursors.left.isDown || this.keys.left.isDown) vx -= 1;
		if (this.cursors.right.isDown || this.keys.right.isDown) vx += 1;
		if (this.cursors.up.isDown || this.keys.up.isDown) vy -= 1;
		if (this.cursors.down.isDown || this.keys.down.isDown) vy += 1;

		if (vx !== 0 || vy !== 0) {
			const len = Math.hypot(vx, vy);
			const speed = this.getMoveSpeed ? this.getMoveSpeed() : 255;
			this.moveWithCollision((vx / len) * speed * dt, (vy / len) * speed * dt);
			if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.walk.key) this.player.play(this.avatarCfg.anims.walk.key);
		} else if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.idle.key) {
			this.player.play(this.avatarCfg.anims.idle.key);
		}

		updateHeroDirectionalState(this, vx, vy, performance.now());

		let nearest = null, minD = Infinity;
		for (const it of this.interactables) {
			if (it.target && !it.target.active) continue;
			const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
			if (d <= it.radius && d < minD) { minD = d; nearest = it; }
		}
		if (nearest) this.promptText.setText(nearest.label).setVisible(true);
		else this.promptText.setVisible(false);
	}
}
