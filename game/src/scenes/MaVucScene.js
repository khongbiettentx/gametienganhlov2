import Phaser from 'phaser';
import {
	attachMinimapAndWorldMap,
	attachZoneHudAndQuestCard,
	attachMapPerformanceAndSprint,
	attachSubzoneSystem,
	addLivingWaterfall,
	addGrandPortal,
	addWarmGlow,
	createAnimatedProp,
	registerWindFlora,
	populateZoneNpcsAndSecrets,
	spawnZoneBuildingsAndExpansion,
	addContactShadow,
	spawnPatrolMonsters,
	preloadHeroSpritesheets,
	preloadOpenWorldAssets,
	resolveHeroAvatar,
	applyHeroVisualEquipment,
} from './MapNavigation.js';
import ChunkManager, { OW_WORLD_W, OW_WORLD_H } from './ChunkManager.js';
import { ZONE_SUBZONES, getZoneRoads } from '../data/subzones.js';
import { WORLD_EXPANSION } from '../data/worldExpansion.js';
import { playZoneIntroCutscene } from '../ui/cutscenes.js';
import { isAnyDomModalOpen, wasModalClosedRecently } from '../ui/modalManager.js';
import audio from '../audio.js';
import { SAMPLE_ASSETS } from '../assetsManifest.js';

const WORLD_W = OW_WORLD_W;
const WORLD_H = OW_WORLD_H;
const BOUNDS = { minX: 220, maxX: WORLD_W - 220, minY: 260, maxY: WORLD_H - 180 };

export default class MaVucScene extends Phaser.Scene {
	constructor() {
		super({ key: 'MaVucScene' });
	}

	init(data) {
		this.spawnFrom = data?.from || 'tuyet_son';
		this.spawnPos = data?.spawn || null;
	}

	preload() {
		this.load.image('ma_vuc_tiles', SAMPLE_ASSETS.tilesets.ma_vuc_tiles.path);
		preloadOpenWorldAssets(this);
		for (const k of [
			'demon_brazier', 'broken_pillar', 'demon_barrier', 'demon_altar', 'demon_banner', 'broken_crate', 'lava_rock', 'portal_gate',
			'mv_prop_nha_chay', 'mv_prop_lo_dao_nghia', 'mv_prop_cot_vo', 'mv_prop_lo_lua',
			'mv_prop_bia_ma', 'mv_prop_co_rach', 'mv_prop_ruong_ma',
			'mv_str_camp', 'mv_str_gate_monster', 'mv_str_gate_boss',
			'mv_str_fence_bone', 'mv_str_fence_iron', 'mv_str_forge',
			'mv_flora_dead_tree_1', 'mv_flora_dead_tree_2', 'mv_flora_thorn_bush',
			'mv_flora_rock_lg', 'mv_flora_rock_md', 'mv_flora_rock_sm',
			'mv_flora_lava_crystal', 'mv_flora_pillar', 'mv_flora_lava_crack',
			'mv_flora_bones', 'mv_flora_banner',
			'lm_wf_lava', 'lm_bonfire', 'lm_statue_lion', 'lm_bridge_stone', 'lm_crystal_boulder', 'lm_stele_lore',
			'spirit_herb',
		]) {
			if (SAMPLE_ASSETS.obstacles[k]) this.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
		preloadHeroSpritesheets(this);
		this.avatarCfg = resolveHeroAvatar(this);
		if (!this.textures.exists('vfx_fire_ring')) this.load.atlas('vfx_fire_ring', 'vfx/fire-ring.png', 'vfx/fire-ring.json');
		if (!this.textures.exists('vfx_fire_tornado')) this.load.atlas('vfx_fire_tornado', 'vfx/fire-tornado.png', 'vfx/fire-tornado.json');
		if (!this.textures.exists('vfx_magic_circle')) this.load.atlas('vfx_magic_circle', 'vfx/magic-circle-cast.png', 'vfx/magic-circle-cast.json');
		if (!this.textures.exists('vfx_halo')) this.load.atlas('vfx_halo', 'vfx/halo.png', 'vfx/halo.json');
	}

	create() {
		this.colliders = [];
		this.interactables = [];
		this.cullables = [];
		this.embersFar = [];
		this.embersNear = [];
		this.isTransitioning = false;

		// Lấy phân khu đúng theo ID (sửa lỗi lệch index cũ!)
		const sz = ZONE_SUBZONES.ma_vuc;
		const byId = (id) => sz.find((s) => s.id === id) || sz[0];
		const hGate = byId('mv_gate').teleport;       // (2400, 6200) Cổng Đổ Nát (safe)
		const hLava = byId('mv_lava').teleport;       // (8400, 9500) Đồng Dung Nham
		const hVillage = byId('mv_village').teleport; // (4800, 2800) Làng Cháy
		const hFurnace = byId('mv_furnace').teleport; // (7600, 6200) Lò Đảo Nghĩa (safe)
		const hHall = byId('mv_hall').teleport;       // (12800, 3800) Điện Ma Long (Boss)

		const sx = this.spawnPos?.x ?? (this.spawnFrom === 'thien_gioi' ? hHall.x + 120 : hGate.x);
		const sy = this.spawnPos?.y ?? (this.spawnFrom === 'thien_gioi' ? hHall.y + 80 : hGate.y + 120);

		this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
		this.cameras.main.fadeIn(260, 20, 8, 12);

		this.chunkManager = new ChunkManager(this, {
			zoneKey: 'ma_vuc',
			seed: 505,
			initialPos: { x: sx, y: sy },
			tilesetKey: 'ma_vuc_tiles',
			tiles: { base: 0, alt: 2, road: 1, plaza: 1, water: 3, bank: 4 },
			floraKeys: [
				'mv_flora_dead_tree_1', 'mv_flora_dead_tree_2', 'mv_flora_thorn_bush',
				'mv_flora_rock_lg', 'mv_flora_rock_md', 'mv_flora_lava_crystal',
				'mv_flora_pillar', 'mv_flora_bones', 'lava_rock',
			],
			cliffKeys: ['ow_cliff_lava', 'var_cliff_moss_b', 'ow_wall_ruin'],
			subzones: sz,
			roads: getZoneRoads('ma_vuc'),
			ridgeLines: [
				[3400, 4500, 5900, 4500],
				[10000, 2400, 10200, 8000],
			],
			density: 15,
		});

		this.ensureAnimations();
		this.createAreasAndProps(hGate, hLava, hVillage, hFurnace, hHall);
		this.createPlayer(sx, sy);
		this.createEmberParticles();
		this.createHud(sz, hGate, hLava, hVillage, hFurnace, hHall);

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
		this.showBanner('🔥 Ma Vực – Chiến Trường Huyết Ma Hộ Pháp');
	}

	createAtlasAnim(animKey, texKey, frameRate = 12) {
		if (!this.textures.exists(texKey) || this.anims.exists(animKey)) return;
		const frames = this.textures.get(texKey).getFrameNames().filter((f) => f !== '__BASE').map((frame) => ({ key: texKey, frame }));
		if (frames.length) this.anims.create({ key: animKey, frames, frameRate, repeat: -1 });
	}

	ensureAnimations() {
		this.avatarCfg = resolveHeroAvatar(this);
		this.createAtlasAnim('ma_vuc_fire_ring', 'vfx_fire_ring', 12);
		this.createAtlasAnim('ma_vuc_fire_tornado', 'vfx_fire_tornado', 12);
		this.createAtlasAnim('ma_vuc_magic_circle', 'vfx_magic_circle', 12);
		this.createAtlasAnim('ma_vuc_halo', 'vfx_halo', 12);
	}

	addProp(x, y, key, scale = 1, cw = 0, ch = 0, shRx = 42) {
		if (!this.textures.exists(key)) return null;
		const sh = addContactShadow(this, x, y, shRx * 2.2, Math.max(12, Math.round(shRx * 0.6)), Math.max(4, y - 4));
		const spr = createAnimatedProp(this, x, y, key, { originX: 0.5, originY: 0.9, scale, depth: y });
		this.cullables.push(sh);
		if (spr && /banner|co_rach/i.test(key)) registerWindFlora(this, spr, { mode: 'banner', amp: 0.06 });
		if (spr && /dead_tree|thorn_bush/i.test(key)) registerWindFlora(this, spr, { amp: 0.025 });
		if (cw > 0 && ch > 0) this.colliders.push({ x: x - cw / 2, y: y - ch, w: cw, h: ch });
		return spr;
	}

	addBrazierWithFire(x, y, scale = 1) {
		this.addProp(x, y, 'demon_brazier', scale, 48, 26, 36);
		if (this.anims.exists('ma_vuc_fire_ring')) {
			this.add.sprite(x, y - 48 * scale, 'vfx_fire_ring').setScale(0.45 * scale).setAlpha(0.75).setDepth(y + 1).play('ma_vuc_fire_ring');
		}
	}

	addPortalVfx(x, y, tint = 0xef4444, scale = 0.95) {
		if (this.anims.exists('ma_vuc_magic_circle')) this.add.sprite(x, y + 4, 'vfx_magic_circle').setScale(scale).setTint(tint).setAlpha(0.78).setDepth(5).play('ma_vuc_magic_circle');
		if (this.anims.exists('ma_vuc_halo')) this.add.sprite(x, y - 24, 'vfx_halo').setScale(scale * 0.85).setTint(tint).setAlpha(0.5).setDepth(y + 2).play('ma_vuc_halo');
	}

	createAreasAndProps(hGate, hLava, hVillage, hFurnace, hHall) {
		// mv_gate: Cổng Đổ Nát + cổng lớn 4 khung về Tuyết Sơn
		const backPos = { x: hGate.x - 310, y: hGate.y + 40 };
		addGrandPortal(this, { x: backPos.x, y: backPos.y, texKey: 'portal_grand_jade', tint: 0x38bdf8, scale: 0.94, label: '❄️ Về Tuyết Sơn', prompt: '[E] Quay lại Tuyết Sơn', colliderMode: 'topleft', onTrigger: () => this.goToTuyetSon() });
		this.addProp(hGate.x - 140, hGate.y - 90, 'mv_str_camp', 1.15, 108, 42, 62);
		this.addProp(hGate.x + 20, hGate.y - 20, 'lm_bonfire', 1.05, 48, 22, 34);
		this.addBrazierWithFire(hGate.x - 180, hGate.y + 70, 0.95);
		this.addBrazierWithFire(hGate.x + 190, hGate.y + 70, 0.95);
		this.addProp(hGate.x + 150, hGate.y - 90, 'mv_str_fence_bone', 0.95, 80, 18, 48);

		// mv_village: Làng Cháy (Tây Bắc)
		this.addProp(hVillage.x - 180, hVillage.y + 90, 'mv_str_gate_monster', 1.08, 0, 0, 56);
		this.addProp(hVillage.x - 120, hVillage.y - 110, 'mv_prop_nha_chay', 1.15, 92, 38, 60);
		this.addProp(hVillage.x + 150, hVillage.y - 90, 'broken_pillar', 1.02, 56, 28, 44);
		this.addProp(hVillage.x + 40, hVillage.y + 60, 'demon_barrier', 0.95, 92, 30, 48);

		// mv_furnace: Lò Đảo Nghĩa (Trung tâm — safe)
		this.addProp(hFurnace.x, hFurnace.y - 95, 'mv_str_forge', 1.15, 76, 34, 52);
		this.addBrazierWithFire(hFurnace.x - 170, hFurnace.y - 60, 1.0);
		this.addBrazierWithFire(hFurnace.x + 170, hFurnace.y - 60, 1.0);
		this.addProp(hFurnace.x - 140, hFurnace.y + 110, 'mv_flora_banner', 1.05, 24, 14, 24);
		this.addProp(hFurnace.x + 140, hFurnace.y + 110, 'mv_flora_banner', 1.05, 24, 14, 24);

		// mv_lava: Đồng Dung Nham & Thác Dung Nham 4 khung Flow (Nam)
		addLivingWaterfall(this, { x: hLava.x, y: hLava.y - 125, texKey: 'lm_wf_lava', scale: 1.65, foamColor: 0xf97316, mistColor: 0xfef08a, wide: true });
		addWarmGlow(this, hGate.x + 20, hGate.y - 45, 92, 0xff6b33, 0.28);
		addWarmGlow(this, hFurnace.x, hFurnace.y - 120, 108, 0xff5a22, 0.3);
		if (this.anims.exists('ma_vuc_fire_tornado')) {
			const ft1 = this.add.sprite(hLava.x - 170, hLava.y + 20, 'vfx_fire_tornado').setScale(0.65).setAlpha(0.72).setDepth(hLava.y + 25).play('ma_vuc_fire_tornado');
			const ft2 = this.add.sprite(hLava.x + 170, hLava.y + 40, 'vfx_fire_tornado').setScale(0.65).setAlpha(0.72).setDepth(hLava.y + 45).play('ma_vuc_fire_tornado');
			this.cullableAnims?.push?.(ft1, ft2);
		}
		this.addProp(hLava.x, hLava.y + 145, 'lm_bridge_stone', 1.1, 0, 0, 48);
		this.addProp(hLava.x - 110, hLava.y + 95, 'mv_flora_lava_crack', 1.0, 0, 0, 34);
		this.addProp(hLava.x + 110, hLava.y + 95, 'mv_flora_lava_crack', 1.0, 0, 0, 34);

		// mv_hall: Điện Ma Long (Boss) + cổng lớn 4 khung lên Thiên Giới
		this.addProp(hHall.x - 340, hHall.y + 30, 'mv_str_gate_boss', 1.14, 0, 0, 64);
		this.addPortalVfx(hHall.x, hHall.y - 90, 0xef4444, 1.2);
		const bossAltar = this.addProp(hHall.x, hHall.y - 90, 'demon_altar', 1.08, 92, 42, 60);
		this.add.text(hHall.x, hHall.y - 225, '👹 Đài Boss Ma Long', { fontSize: '15px', fontStyle: 'bold', color: '#fecaca', backgroundColor: 'rgba(69,10,10,0.88)', padding: { x: 10, y: 5 } }).setOrigin(0.5).setDepth(hHall.y + 30);
		if (bossAltar) this.registerInteractable(bossAltar, hHall.x, hHall.y - 90, 130, '[E] Khiêu Chiến Huyết Ma Hộ Pháp', () => this.openBossChallenge());
		this.addBrazierWithFire(hHall.x - 180, hHall.y - 120, 1.0);
		this.addBrazierWithFire(hHall.x + 180, hHall.y - 120, 1.0);
		const l1 = this.addProp(hHall.x - 170, hHall.y + 100, 'lm_statue_lion', 1.05, 32, 16, 34); if (l1) l1.setTint(0xa8929b);
		const l2 = this.addProp(hHall.x + 170, hHall.y + 100, 'lm_statue_lion', 1.05, 32, 16, 34); if (l2) l2.setFlipX(true).setTint(0xa8929b);

		const tgPos = { x: hHall.x + 340, y: hHall.y + 40 };
		addGrandPortal(this, { x: tgPos.x, y: tgPos.y, texKey: 'portal_grand_gold', tint: 0xfbbf24, scale: 0.94, label: '✨ Cổng Thiên Giới', prompt: '[E] Phi thăng Thiên Giới', colliderMode: 'topleft', onTrigger: () => this.goToThienGioi() });

		this.backPos = backPos;
		this.tgPos = tgPos;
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
		this.playerShadow = addContactShadow(this, startX, startY + 2, 46, 15, startY - 2);
		this.player = this.add.sprite(startX, startY, this.avatarCfg.key, 0).setOrigin(0.5, 0.86).setScale(1.12).setDepth(startY);
		this.playerShadow.setDepth(startY - 2);
		applyHeroVisualEquipment(this, this.player);
		this.player.play(this.avatarCfg.anims.idle.key);
	}

	createEmberParticles() {
		for (let i = 0; i < 36; i++) {
			this.embersFar.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(1, 2), 0xf97316, 0.55).setScrollFactor(0).setDepth(9000), vy: Phaser.Math.FloatBetween(-32, -16), vx: Phaser.Math.FloatBetween(-14, 14) });
		}
		for (let i = 0; i < 24; i++) {
			this.embersNear.push({ spr: this.add.circle(Phaser.Math.Between(0, 1280), Phaser.Math.Between(0, 720), Phaser.Math.Between(2, 3), 0xfef08a, 0.8).setScrollFactor(0).setDepth(9001), vy: Phaser.Math.FloatBetween(-70, -40), vx: Phaser.Math.FloatBetween(-22, 22) });
		}
	}

	createHud(sz, hGate, hLava, hVillage, hFurnace, hHall) {
		this.zoneHud = attachZoneHudAndQuestCard(this, { zoneKey: 'ma_vuc', zoneName: '🔥 Ma Vực' });
		this.promptText = this.add.text(640, 650, '', { fontSize: '15px', fontStyle: 'bold', color: '#fef08a', backgroundColor: 'rgba(24,12,18,0.88)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9100).setVisible(false);
		const exitBtn = this.add.text(1260, 12, '⛩ Về Sảnh', { fontFamily: '"Noto Serif", Georgia, serif', fontSize: '13px', fontStyle: 'bold', color: '#fef3c7', backgroundColor: 'rgba(27,30,43,0.94)', padding: { x: 10, y: 6 } }).setOrigin(1, 0).setScrollFactor(0).setDepth(9200).setInteractive({ useHandCursor: true });
		exitBtn.on('pointerdown', () => this.exitToLobby());

		attachSubzoneSystem(this, 'ma_vuc');
		attachMapPerformanceAndSprint(this, { baseSpeed: 255, sprintMult: 1.75, swordMult: 3.5 });
		attachMinimapAndWorldMap(this, {
			worldW: WORLD_W, worldH: WORLD_H, currentKey: 'MaVucScene',
			features: sz.map((s, idx) => ({
				x: s.teleport.x - 360, y: s.teleport.y - 300, w: 720, h: 600,
				color: [0x94a3b8, 0xea580c, 0xf97316, 0x991b1b, 0xef4444][idx] || 0xef4444, alpha: 0.45,
			})),
			portals: [
				{ x: this.backPos.x, y: this.backPos.y, color: 0x38bdf8 },
				{ x: hHall.x, y: hHall.y - 90, color: 0xef4444 },
				{ x: this.tgPos.x, y: this.tgPos.y, color: 0xfbbf24 },
			],
		});

		// Mở rộng Ma Vực: 15 công trình (>=300px), 13 NPC mới & Linh Thảo hành lang nối
		spawnZoneBuildingsAndExpansion(this, 'ma_vuc', { colliderMode: 'topleft' });

		spawnPatrolMonsters(this, 'ma_vuc', WORLD_EXPANSION.ma_vuc.patrolSpots);
		populateZoneNpcsAndSecrets(this, {
			zoneKey: 'ma_vuc',
			npcs: [
				{ id: 'mv_khai', name: 'Tướng lưu vong Khải', imgKey: 'mv_npc_khai_s', x: hGate.x + 120, y: hGate.y - 10, action: 'spar', dialog: '⚔ Khải: "Lệnh ‘tiến’ bị đảo thành ‘lùi’… Thế là tan quân! Hãy phá Lò Đảo Nghĩa!"', event: 'mv_flip_done' },
				{ id: 'mv_thay_dong', name: 'Thầy đồng', imgKey: 'mv_npc_thaydong_s', x: hVillage.x - 60, y: hVillage.y + 40, action: 'meditate', dialog: '🔮 Thầy đồng: "Nói đúng thứ tự câu Cổ Ngữ thì oán hồn mới được yên nghỉ…"', event: 'mv_soul_done' },
				{ id: 'mv_lai_buon', name: 'Lái buôn đen', imgKey: 'mv_npc_laibuon_s', x: hFurnace.x - 120, y: hFurnace.y + 30, flip: true, action: 'idle', dialog: '💰 Lái buôn đen: "Đồ hiếm Ma Vực ở đây đắt nhưng sắc — đừng hỏi nguồn gốc!"' },
				{ id: 'mv_child', name: 'Hồn đứa trẻ', imgKey: 'mv_npc_hontre_s', x: hLava.x - 80, y: hLava.y + 40, action: 'meditate', dialog: '👻 Hồn đứa trẻ: "Con từng biết tên mình… Người tạo ra Vô Tự từng khóc trước lò lửa này."', event: 'mv_shadow_done' },
				{ id: 'mv_smith', name: 'Thợ rèn què', imgKey: 'mv_npc_thoren_s', x: hFurnace.x + 110, y: hFurnace.y - 10, flip: true, action: 'forge_hammer', dialog: '🔥 Thợ rèn què: "Sự thật về Sư phụ Huyền Chân nằm ngay sau khi hạ Ma Long…"', event: 'mv_hunt_done' },
			],
			chests: [
				{ id: 'mv_chest_1', x: hVillage.x + 200, y: hVillage.y - 30, imgKey: 'mv_prop_ruong_ma', label: 'Rương Làng nguyền', coins: 150, xp: 85 },
				{ id: 'mv_chest_2', x: hLava.x + 200, y: hLava.y + 50, imgKey: 'mv_prop_ruong_ma', label: 'Rương Đồng dung nham', coins: 190, xp: 105 },
				{ id: 'mv_chest_hidden', x: hVillage.x - 210, y: hVillage.y - 160, imgKey: 'mv_prop_ruong_ma', label: 'Ngách ẩn Dung nham', coins: 320, xp: 160, msg: '✨ Phát hiện Ngách ẩn Dung nham! +320 💎 · +160 KN' },
			],
		});

		audio.playBgm('ma_vuc');
		playZoneIntroCutscene('ma_vuc');
		this.bannerText = this.add.text(640, 74, '', { fontSize: '15px', fontStyle: 'bold', color: '#fecaca', backgroundColor: 'rgba(24,12,18,0.88)', padding: { x: 14, y: 7 } }).setOrigin(0.5).setScrollFactor(0).setDepth(9200).setVisible(false);
	}

	showBanner(msg) {
		if (!this.bannerText) return;
		this.bannerText.setText(msg).setVisible(true).setAlpha(1);
		this.tweens.killTweensOf(this.bannerText);
		this.tweens.add({ targets: this.bannerText, alpha: 0, delay: 2400, duration: 450, onComplete: () => this.bannerText?.setVisible(false) });
	}

	overlapsCollider(x, y) {
		if (this.chunkManager?.overlapsCollider(x, y, 16, 10)) return true;
		const px0 = x - 12, px1 = x + 12, py0 = y - 14, py1 = y;
		for (const c of this.colliders) {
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

	openBossChallenge() {
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('MaVucScene'); this.scene.wake('BattleScene');
		if (battle?.game?.ui?.h?.onStart) battle.game.ui.h.onStart('boss_trial', battle.game.ui.heroId || 'hero_1', battle.game.ui.topic || 'all');
		else battle?.game?.ui?.showLobby?.();
	}

	goToTuyetSon() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 15, 10, 18);
		this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('TuyetSonScene', { from: 'ma_vuc' }));
	}

	goToThienGioi() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		this.cameras.main.fadeOut(220, 255, 248, 220);
		this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('ThienGioiScene', { from: 'ma_vuc' }));
	}

	exitToLobby() {
		if (this.isTransitioning) return;
		this.isTransitioning = true;
		const uiEl = document.getElementById('ui'); if (uiEl) uiEl.style.display = '';
		const battle = this.scene.get('BattleScene');
		this.scene.stop('MaVucScene'); this.scene.wake('BattleScene');
		if (battle?.game?.backToLobby) battle.game.backToLobby();
		else if (battle?.game?.ui?.showLobby) battle.game.ui.showLobby();
		else this.scene.start('SonMonPreviewScene');
	}

	update(_time, delta) {
		const dt = Math.min(delta, 50) / 1000;
		for (const e of this.embersFar) { e.spr.x += e.vx * dt; e.spr.y += e.vy * dt; if (e.spr.y < -5) e.spr.y = 725; if (e.spr.x < -5) e.spr.x = 1285; if (e.spr.x > 1285) e.spr.x = -5; }
		for (const e of this.embersNear) { e.spr.x += e.vx * dt; e.spr.y += e.vy * dt; if (e.spr.y < -5) e.spr.y = 725; if (e.spr.x < -5) e.spr.x = 1285; if (e.spr.x > 1285) e.spr.x = -5; }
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
			if (vx < 0) this.player.setFlipX(true); else if (vx > 0) this.player.setFlipX(false);
			if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.walk.key) this.player.play(this.avatarCfg.anims.walk.key);
		} else if (this.player.anims.currentAnim?.key !== this.avatarCfg.anims.idle.key) {
			this.player.play(this.avatarCfg.anims.idle.key);
		}

		this.player.setDepth(this.player.y);
		this.playerShadow.setPosition(this.player.x, this.player.y + 2).setDepth(this.player.y - 2);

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
