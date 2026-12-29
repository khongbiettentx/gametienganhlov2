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
import storage from '../storage.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = OW_WORLD_W;
const WORLD_H = OW_WORLD_H;
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 };

export default class ThienGioiScene extends Phaser.Scene {
	constructor() {
		super({ key: 'ThienGioiScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'ma_vuc';
		this.spawnPos = data?.spawn || null;
	}

	preload() {
		this.load.image('thien_gioi_tiles', SAMPLE_ASSETS.tilesets.thien_gioi_tiles.path);
		preloadOpenWorldAssets(this);
		for (const k of [
			'peach_tree', 'jade_pillar', 'celestial_altar', 'golden_lotus_pedestal', 'palace_lantern', 'jade_burner', 'cloud_cluster', 'portal_gate',
			'tg_prop_thu_dai', 'tg_prop_sen_vang', 'tg_prop_cot_ngoc', 'tg_prop_cay_dao', 'tg_prop_den_cung', 'tg_prop_lu_ngoc', 'tg_prop_ruong_tien',
			'tg_str_pavilion', 'tg_str_gate_garden', 'tg_str_gate_boss', 'tg_str_rail_h', 'tg_str_rail_v', 'tg_str_rail_corner',
			'tg_flora_peach_1', 'tg_flora_peach_2', 'tg_flora_peach_sm', 'tg_flora_lotus_gold', 'tg_flora_lotus_pink',
			'tg_flora_flowers_1', 'tg_flora_flowers_2', 'tg_flora_flowers_3', 'tg_flora_cloud_lg', 'tg_flora_cloud_sm', 'tg_flora_crane_statue', 'tg_flora_lantern',
			'lm_wf_celestial', 'lm_bridge_jade', 'lm_tree_golden', 'lm_pergola_flower', 'lm_gazebo', 'lm_flower_garden', 'lm_pond_koi', 'lm_stele_lore',
			'spirit_herb', 'mv_flora_banner',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
		preloadGrandAssets(this, ['grand_tg_celestial_palace', 'grand_tg_sky_library', 'grand_tg_water_pavilion', 'grand_tg_cloud_bridge']);
		preloadHeroSpritesheets(this);
		if (SAMPLE_ASSETS.pets?.pet_crane && !this.textures.exists(SAMPLE_ASSETS.pets.pet_crane.key)) {
			this.load.spritesheet(SAMPLE_ASSETS.pets.pet_crane.key, SAMPLE_ASSETS.pets.pet_crane.path, {
				frameWidth: SAMPLE_ASSETS.pets.pet_crane.frameWidth,
				frameHeight: SAMPLE_ASSETS.pets.pet_crane.frameHeight,
			});
		}
		if (SAMPLE_ASSETS.obstacles?.koi_fish && !this.textures.exists('koi_fish')) {
			this.load.image('koi_fish', SAMPLE_ASSETS.obstacles.koi_fish);
		}
		this.avatarCfg = resolveHeroAvatar(this);
		if (!this.textures.exists('vfx_holy_pillar')) this.load.atlas('vfx_holy_pillar', 'vfx/holy-pillar.png', 'vfx/holy-pillar.json');
		if (!this.textures.exists('vfx_halo')) this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json');
	}

	create() {
		this.colliders = [];
		this.interactables = [];
		this.cullables = [];
		this.petals = [];
		this.qiFar = [];
		this.qiNear = [];
		this.isTransitioning = false;

		const sz = ZONE_SUBZONES.thien_gioi;
		const h0 = sz[0].teleport; // (4704, 5824) Bậc Mây Đăng Tiên
		const h1 = sz[1].teleport; // (6400, 4544) Vườn Đào Tiên
		const h2 = sz[2].teleport; // (6464, 7200) Hồ Linh Khí & Thác Ngân Hà
		const h3 = sz[3].teleport; // (6496, 5824) Thư Đài Sổ Trời
		const h4 = sz[4].teleport; // (8384, 5792) Đỉnh Trang Cuối (Boss)
		const kit = ZONE_FRAMING_KIT.thien_gioi;

		const sx = this.spawnPos?.x ?? h0.x;
		const sy = this.spawnPos?.y ?? (h0.y + 112);

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(280, 255, 248, 220);

		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'thien_gioi',
			seed: 606,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'thien_gioi_tiles',
			tiles: kit.tiles,
			curbColor: kit.curbColor,
			curbOuterColor: kit.curbOuterColor,
			floraKeys: [
				'tg_flora_peach_1', 'tg_flora_peach_2', 'tg_flora_peach_sm',
				'tg_flora_flowers_1', 'tg_flora_flowers_2', 'tg_flora_flowers_3',
				'tg_flora_cloud_lg', 'tg_flora_cloud_sm', 'lm_tree_golden', 'lm_flower_garden',
				'var_tree_maple_gold', 'var_bush_blossom',
			],
			cliffKeys: ['ow_cliff_jade', 'var_cliff_flower_rock', 'var_cliff_moss_a'],
			subzones: sz,
			courtyards: getZoneCourtyards('thien_gioi'),
			roads: getZoneRoads('thien_gioi'),
			rivers: getZoneRivers('thien_gioi'),
			exclusions: buildZoneExclusions('thien_gioi'),
			ridgeLines: [],
			density: 11,
		});

		this.ensureAnimations();
		this.createAreasAndProps(h0, h1, h2, h3, h4);
		this.createPlayer(sx, sy);
		this.createAmbientParticles();
		this.createHud(sz, h0, h2, h3, h4);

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
		this.showBanner('✨ Thiên Giới – Đỉnh Cao Tu Tiên & Cổ Ngữ');
	}

	createAtlasAnim(animKey, texKey, frameRate = 12) {
		if (!this.textures.exists(texKey) || this.anims.exists(animKey)) return;
		const frames = this.textures.get(texKey).getFrameNames().filter((f) => f !== '__BASE').map((frame) => ({ key: texKey, frame }));
		if (frames.length) this.anims.create({ key: animKey, frames, frameRate, repeat: -1 });
	}

	ensureAnimations() {
		this.avatarCfg = resolveHeroAvatar(this);
		this.createAtlasAnim('thien_gioi_holy_pillar', 'vfx_holy_pillar', 12);
		this.createAtlasAnim('thien_gioi_halo', 'vfx_halo', 12);
	}

	addProp(x, y, key, scale = 1, cw = 0, ch = 0, shRx = 42) {
		if (!this.textures.exists(key)) return null;
		const sh = addContactShadow(this, x, y, shRx * 2.2, Math.max(12, Math.round(shRx * 0.6)), Math.max(4, y - 4));
		const spr = createAnimatedProp(this, x, y, key, { originX: 0.5, originY: 0.9, scale, depth: y });
		this.cullables.push(sh);
		if (spr && /peach|golden|flower|lotus/i.test(key)) registerWindFlora(this, spr, { amp: 0.028 });
		if (spr && /lantern/i.test(key)) registerWindFlora(this, spr, { mode: 'lantern', amp: 0.038 });
		if (cw > 0 && ch > 0) this.colliders.push({ x: x - cw / 2, y: y - ch, w: cw, h: ch });
		return spr;
	}

	addCelestialVfx(x, y, tint = 0xfef08a, scale = 1.0) {
		if (this.anims.exists('thien_gioi_holy_pillar')) this.add.sprite(x, y - 10, 'vfx_holy_pillar').setScale(scale * 0.9).setTint(tint).setAlpha(0.55).setDepth(y + 1).play('thien_gioi_holy_pillar');
		if (this.anims.exists('thien_gioi_halo')) this.add.sprite(x, y - 24, 'vfx_halo').setScale(scale * 0.9).setTint(tint).setAlpha(0.6).setDepth(y + 2).play('thien_gioi_halo');
	}

	createAreasAndProps(h0, h1, h2, h3, h4) {
		const sz = ZONE_SUBZONES.thien_gioi;
		const bPeach = getBuildingDef('thien_gioi', 'tg_peach_pav');
		const bSkyLib = getBuildingDef('thien_gioi', 'tg_sky_lib');
		const bSeal = getBuildingDef('thien_gioi', 'tg_seal_room');
		const bPal = getBuildingDef('thien_gioi', 'tg_boss_palace');
		const bGate = getBuildingDef('thien_gioi', 'tg_boss_gate');

		// h0: Bậc Mây Đăng Tiên — sân bạch ngọc viền vàng đối xứng
		const backPos = { x: sz[0].courtyard.x0 + 160, y: h0.y - 220 };
		addGrandPortal(this, { x: backPos.x, y: backPos.y, texKey: 'portal_grand_gold', tint: 0xfbbf24, scale: 0.9, label: '🔥 Về Ma Vực', prompt: '[E] Quay lại Ma Vực', colliderMode: 'topleft', onTrigger: () => this.goToMaVuc() });
		this.addProp(h0.x - 196, h0.y - 120, 'jade_pillar', 0.92, 38, 22, 28);
		this.addProp(h0.x + 196, h0.y - 120, 'jade_pillar', 0.92, 38, 22, 28);
		this.addProp(h0.x - 196, h0.y + 112, 'tg_flora_crane_statue', 0.95, 22, 14, 24);
		this.addProp(h0.x + 196, h0.y + 112, 'tg_flora_crane_statue', 0.95, 22, 14, 24);

		// h1: Vườn Đào Tiên (2 công trình đối xứng)
		this.addProp(bPeach.x, bPeach.y, 'lm_pergola_flower', 1.06, 48, 22, 48);

		// h2: Hồ Linh Khí & Thác Ngân Hà tự nhiên NGOÀI mép Nam sân South (vách ngọc + hồ thiên quang!)
		const wfX = 6920;
		const wfY = sz[2].courtyard.y1 + 170;
		addLivingWaterfall(this, { x: wfX, y: wfY, texKey: this.textures.exists('wf_grand_celestial') ? 'wf_grand_celestial' : 'lm_wf_celestial', scale: this.textures.exists('wf_grand_celestial') ? 0.88 : 1.32, foamColor: 0xbae6fd, mistColor: 0xffffff, wide: true, zoneKey: 'thien_gioi', colliderMode: 'topleft' });
		addWarmGlow(this, bSkyLib.x, bSkyLib.y + 12, 118, 0xfef08a, 0.25);
		if (this.textures.exists('lm_pond_koi')) createAnimatedProp(this, wfX, wfY + 48, 'lm_pond_koi', { originX: 0.5, originY: 0.5, scale: 1.08, depth: 5 });
		this.addCelestialVfx(h2.x + 420, h2.y + 80, 0xfde047, 0.95);
		const lotusShrine = this.addProp(h2.x + 420, h2.y + 80, 'golden_lotus_pedestal', 1.0, 84, 38, 54);
		if (lotusShrine) this.registerInteractable(lotusShrine, h2.x + 420, h2.y + 80, 120, '[E] Khiêu Chiến Thiên Kiếp (Boss)', () => this.openBossChallenge());

		// h3: Thư Đài Sổ Trời & Phòng Ấn Thiên Đàn (Safe zone!)
		const skyLibKey = this.textures.exists('grand_tg_sky_library') ? 'grand_tg_sky_library' : 'tg_str_pavilion';
		this.addProp(bSkyLib.x, bSkyLib.y, skyLibKey, 1.1, 122, 46, 86);
		this.addCelestialVfx(bSeal.x, bSeal.y, 0xfde047, 1.2);
		const celestialAltar = this.addProp(bSeal.x, bSeal.y, 'celestial_altar', 1.06, 96, 44, 62);
		this.add.text(bSeal.x, bSeal.y - 160, '👑 Thiên Đàn Tối Thượng (Tổng Ôn Cổ Ngữ)', { fontSize: '15px', fontStyle: 'bold', color: '#fef08a', backgroundColor: 'rgba(30,41,59,0.88)', padding: { x: 10, y: 5 } }).setOrigin(0.5).setDepth(bSeal.y + 30);
		if (celestialAltar) this.registerInteractable(celestialAltar, bSeal.x, bSeal.y, 135, '[E] Tổng Ôn Từ Vựng Cổ Ngữ', () => this.openAcademyReview());

		// h4: Đại Điện Đỉnh Trang Cuối bạch ngọc mái ngọc bích viền vàng kim!
		const palKey = this.textures.exists('grand_tg_celestial_palace') ? 'grand_tg_celestial_palace' : 'lm_gazebo';
		this.addProp(bPal.x, bPal.y, palKey, 1.16, 146, 52, 98);
		this.addProp(bGate.x, bGate.y, 'tg_str_gate_boss', 1.1, 0, 0, 62);
		// Sân đá cẩm thạch + hoa văn Âm Dương Bát Quái + bậc thang rộng + 4 trụ Cổ Ngữ vàng phát sáng dẫn lên Thiên Cung!
		const baguaX = bPal.x, baguaY = bPal.y + 186;
		const bgG = this.add.graphics().setDepth(4.5);
		bgG.fillStyle(0xeae2d0, 0.90);
		bgG.fillRoundedRect(baguaX - 240, baguaY - 120, 480, 240, 28);
		bgG.lineStyle(4, 0xc9a24b, 0.85);
		bgG.strokeRoundedRect(baguaX - 228, baguaY - 108, 456, 216, 22);
		bgG.lineStyle(3, 0xb8964e, 0.72);
		bgG.strokeCircle(baguaX, baguaY, 72);
		bgG.lineStyle(2, 0xc9a24b, 0.56);
		bgG.strokeCircle(baguaX, baguaY, 44);
		// Bậc thang bạch ngọc rộng
		for (let i = 0; i < 4; i++) {
			bgG.fillStyle(i % 2 ? 0xf6f1e4 : 0xe3dac5, 0.94);
			bgG.fillRect(baguaX - 110, bPal.y + 24 + i * 14, 220, 12);
		}
		this.cullables.push(bgG);
		if (this.textures.exists('vid_tg_gold_rune_pillar')) {
			const pillarCoords = [
				[bPal.x - 210, bPal.y + 120],
				[bPal.x + 210, bPal.y + 120],
				[bPal.x - 210, bPal.y + 260],
				[bPal.x + 210, bPal.y + 260],
			];
			for (const [px, py] of pillarCoords) {
				addContactShadow(this, px, py - 2, 58, 16, py - 3);
				const pil = this.add.image(px, py, 'vid_tg_gold_rune_pillar').setOrigin(0.5, 1).setScale(0.96).setDepth(py);
				addWarmGlow(this, px, py - 76, 56, 0xfde047, 0.30);
				this.cullables.push(pil);
			}
		}
		// Tia sáng bình minh vàng kim dịu từ Thiên Cung
		for (const ox of [-90, 0, 90]) {
			const beam = this.add.rectangle(bPal.x + ox, bPal.y - 60, 44, 340, 0xfef9c3, 0.08).setBlendMode(Phaser.BlendModes.ADD).setDepth(bPal.y + 8).setAngle(ox * 0.08);
			this.cullables.push(beam);
		}
		// 3 chim hạc trắng đầu đỏ đi dạo trên sân cẩm thạch trắng h0 & h3
		const craneKey = SAMPLE_ASSETS.pets?.pet_crane?.key;
		if (craneKey && this.textures.exists(craneKey)) {
			const ca = `${craneKey}_stroll`;
			if (!this.anims.exists(ca)) {
				this.anims.create({
					key: ca,
					frames: this.anims.generateFrameNumbers(craneKey, { start: 0, end: 3 }),
					frameRate: 5,
					repeat: -1,
				});
			}
			for (const [cx, cy, dx] of [[h0.x - 110, h0.y - 30, 86], [h0.x + 120, h0.y + 38, -78], [h3.x + 148, h3.y - 60, 72]]) {
				const cr = this.add.sprite(cx, cy, craneKey, 0).setOrigin(0.5, 1).setScale(1.28).setDepth(cy).play(ca);
				this.tweens.add({
					targets: cr, x: cx + dx, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.inOut',
					onYoyo: () => cr.setFlipX(dx > 0),
					onRepeat: () => cr.setFlipX(dx < 0),
				});
				this.cullables.push(cr);
			}
		}
		// Đám mây bông vàng trắng, hoa sen hồng & cá chép koi dưới cầu vòm ngọc xanh
		for (const rx of [5472, 7552]) {
			const by = 5824;
			const bx = rx + Math.sin(by * 0.0020) * 16 + Math.sin(by * 0.0046) * 7;
			if (this.textures.exists('vid_cloud_puff')) {
				for (const [ox, oy, sc, fl] of [[-128, -110, 1.05, false], [128, -96, 1.0, true], [-116, 108, 0.96, true], [122, 114, 1.04, false]]) {
					const cp = this.add.image(bx + ox, by + oy, 'vid_cloud_puff').setScale(sc).setFlipX(fl).setAlpha(0.92).setDepth(6.5);
					this.tweens.add({ targets: cp, x: bx + ox + (fl ? -14 : 14), duration: 3800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
					this.cullables.push(cp);
				}
			}
			if (this.textures.exists('vid_pink_lotus')) {
				for (const [ox, oy, sc] of [[-38, -138, 0.88], [42, -158, 0.82], [-28, 146, 0.86], [36, 128, 0.80]]) {
					const lt = this.add.image(bx + ox, by + oy, 'vid_pink_lotus').setScale(sc).setDepth(4.2);
					this.cullables.push(lt);
				}
			}
			if (this.textures.exists('koi_fish')) {
				const koi = this.add.image(bx, by - 142, 'koi_fish').setScale(0.76).setAlpha(0).setDepth(by - 134);
				const jump = () => {
					if (!this.scene.isActive('ThienGioiScene')) return;
					const dir = Math.random() < 0.5 ? 1 : -1;
					koi.setPosition(bx - dir * 18, by - 140).setFlipX(dir < 0).setAngle(-dir * 20).setAlpha(1);
					this.tweens.add({
						targets: koi, x: bx + dir * 18, angle: dir * 28, duration: 760,
						onComplete: () => { koi.setAlpha(0); this.time.delayedCall(2500 + Math.random() * 1900, jump); },
					});
					this.tweens.add({ targets: koi, y: by - 178, duration: 380, yoyo: true, ease: 'Sine.out' });
				};
				this.time.delayedCall(500, jump);
			}
		}
		this.backPos = backPos;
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

	createAmbientParticles() {
		for (let i = 0; i < 30; i++) {
			this.petals.push({ spr: this.add.ellipse(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(4, 7), Phaser.Math.Between(2, 4), i % 2 === 0 ? 0xf9a8d4 : 0xfbcfe8, 0.82).setScrollFactor(0).setDepth(9000), vy: Phaser.Math.FloatBetween(26, 52), vx: Phaser.Math.FloatBetween(-22, 12), rot: Phaser.Math.FloatBetween(-1.5, 1.5) });
		}
		for (let i = 0; i < 28; i++) {
			this.qiFar.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xfde047, 0.55).setScrollFactor(0).setDepth(9001), vy: Phaser.Math.FloatBetween(-28, -14), vx: Phaser.Math.FloatBetween(-8, 8) });
		}
		for (let i = 0; i < 18; i++) {
			this.qiNear.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 3), 0xfef9c3, 0.8).setScrollFactor(0).setDepth(9002), vy: Phaser.Math.FloatBetween(-56, -32), vx: Phaser.Math.FloatBetween(-14, 14) });
		}
	}

	createHud(sz, h0, h2, h3, h4) {
		const h1 = sz[1].teleport;
		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'thien_gioi', zoneName: '✨ Thiên Giới' });
		this.promptText = this.add.text(640, 650, '', { fontSize: '15px', fontStyle: 'bold', color: '#fef08a', backgroundColor: 'rgba(30,41,59,0.88)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9100).setVisible(false);
		const exitBtn = this.add.text(1260, 12, '⛩ Về Sảnh', { fontFamily: '"Noto Serif", Georgia, serif', fontSize: '13px', fontStyle: 'bold', color: '#fef3c7', backgroundColor: 'rgba(27,30,43,0.94)', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true });
		exitBtn.on('pointerdown', () => this.exitToLobby());

		attachSubzoneSystem(this, 'thien_gioi');
		attachLivingWaterEffects(this, 'thien_gioi');
		attachMapPerformanceAndSprint(this, { baseSpeed: 255, sprintMult: 1.75, swordMult: 3.5 });
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W, worldH: WORLD_H, currentKey: 'ThienGioiScene',
			features: sz.map((s, idx) => ({
				x: s.teleport.x - 360, y: s.teleport.y - 300, w: 720, h: 600,
				color: [0xe0f2fe, 0xf9a8d4, 0x38bdf8, 0xfbbf24, 0xfef08a][idx] || 0xfde047, alpha: 0.45,
			})),
			portals: [
				{ x: this.backPos.x, y: this.backPos.y, color: 0xef4444 },
				{ x: h2.x, y: h2.y + 20, color: 0xfde047 },
				{ x: h3.x, y: h3.y - 80, color: 0xfbbf24 },
			],
		});

		// Mở rộng Thiên Giới: 12 công trình, 13 NPC bám công trình, sân bạch ngọc chữ nhật & vệt sáng vàng
		spawnZoneBuildingsAndExpansion(this, 'thien_gioi', { colliderMode: 'topleft' });
		attachGroundQuestTrail(this, 'thien_gioi', () => ({ x: h3.x, y: h3.y, label: 'Thư Đài Sổ Trời' }));

		spawnPatrolMonsters(this, 'thien_gioi', WORLD_EXPANSION.thien_gioi.patrolSpots);
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'thien_gioi',
			npcs: [
				{ id: 'tg_van', name: 'Tiên lại Vân', imgKey: 'tg_npc_van_s', x: h0.x + 110, y: h0.y - 10, action: 'sit_read', dialog: '☁ Tiên lại Vân: "Sổ Trời chỉ còn đúng một trang… Vượt 3 ấn Nghe–Đọc–Cổ Ngữ nhé!"', event: 'tg_seals_done' },
				{
					id: 'tg_hac', name: 'Hạc đồng (Dịch chuyển)', imgKey: 'tg_npc_hacdong_s', x: h0.x + 210, y: h0.y - 40, action: 'meditate',
					onInteract: (notify) => { if (this.player) this.player.setPosition(h4.x, h4.y + 120); notify('🕊 Hạc đồng đưa ngươi thẳng lên Đỉnh Trang Cuối!'); },
				},
				{ id: 'tg_vuon', name: 'Người giữ vườn', imgKey: 'tg_npc_giuvuon_s', x: h1.x - 60, y: h1.y + 20, flip: true, action: 'sweep', dialog: '🌸 Người giữ vườn: "Hoa tiên nở khi nghe đúng tên. Đây là chúc phúc hồi lực!"', event: 'tg_garden_done' },
				{
					id: 'tg_su_quan', name: 'Sử quan', imgKey: 'tg_npc_suquan_s', x: h3.x + 120, y: h3.y + 10, action: 'sit_read',
					onInteract: (notify) => { const s = storage.getSummary(); notify(`📜 Sử quan: Ngươi đã đúng ${s.totalRight} câu, thuộc ${s.masteredCount} từ. Cố lên!`); },
					event: 'tg_book_done',
				},
				{ id: 'tg_huyen_chan', name: 'Huyền Chân', sheetKey: 'su_phu_sheet', x: h3.x - 100, y: h3.y + 20, action: 'meditate', dialog: '🙏 Huyền Chân: "Ta đã sai khi muốn xóa lời đau lòng… Nay mọi hy vọng trao lại cho ngươi!"', event: 'tg_bond_done' },
			],
			chests: [
				{ id: 'tg_chest_1', x: h1.x + 180, y: h1.y + 40, imgKey: 'tg_prop_ruong_tien', label: 'Rương Vườn tiên', coins: 220, xp: 120 },
				{ id: 'tg_chest_2', x: h3.x + 210, y: h3.y + 60, imgKey: 'tg_prop_ruong_tien', label: 'Rương Thư đài', coins: 280, xp: 150 },
				{ id: 'tg_chest_hidden', x: h1.x - 210, y: h1.y - 160, imgKey: 'tg_prop_ruong_tien', label: 'Ngách ẩn Bậc mây', coins: 420, xp: 200, msg: '✨ Khám phá Ngách ẩn Thiên Giới! +420 💎 · +200 KN' },
			],
		});

		audio.playBgm('thien_gioi');
		playZoneIntroCutscene('thien_gioi');
		this.bannerText = this.add.text(640, 74, '', { fontSize: '15px', fontStyle: 'bold', color: '#fef08a', backgroundColor: 'rgba(30,41,59,0.88)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9200).setVisible(false);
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

	openAcademyReview() {
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene'); this.scene.wake('BattleScene');
		if (battle?.game?.ui?.showDaily) battle.game.ui.showDaily();
		else battle?.game?.ui?.showLobby?.();
	}

	openBossChallenge() {
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene'); this.scene.wake('BattleScene');
		if (battle?.game?.ui?.h?.onStart) battle.game.ui.h.onStart('endless', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all');
		else battle?.game?.ui?.showLobby?.();
	}

	goToMaVuc() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 20, 8, 12);
		this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('MaVucScene', { from: 'thien_gioi' }));
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('ThienGioiScene'); this.scene.wake('BattleScene');
		if (battle?.game?.backToLobby) battle.game.backToLobby();
		else if (battle?.game?.ui?.showLobby) battle.game.ui.showLobby();
		else this.scene.start('SonMonPreviewScene');
	}

	update(_time, delta) {
		const dt = Math.min(delta, 50) / 1000;
		for (const p of this.petals) { p.spr.x += p.vx * dt; p.spr.y += p.vy * dt; p.spr.rotation += p.rot * dt; if (p.spr.y > 725) p.spr.y = -5; if (p.spr.x < -5) p.spr.x = 1285; if (p.spr.x > 1285) p.spr.x = -5; }
		for (const q of this.qiFar) { q.spr.x += q.vx * dt; q.spr.y += q.vy * dt; if (q.spr.y < -5) q.spr.y = 725; if (q.spr.x < -5) q.spr.x = 1285; if (q.spr.x > 1285) q.spr.x = -5; }
		for (const q of this.qiNear) { q.spr.x += q.vx * dt; q.spr.y += q.vy * dt; if (q.spr.y < -5) q.spr.y = 725; if (q.spr.x < -5) q.spr.x = 1285; if (q.spr.x > 1285) q.spr.x = -5; }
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
