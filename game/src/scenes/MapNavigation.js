import Phaser from 'phaser';
import { SAMPLE_ASSETS } from '../assetsManifest.js';
import { MONSTERS_BY_ZONE } from '../data/monsters.js';
import { ZONE_BANNERS } from '../storyData.js';
import { ZONE_SUBZONES, findSubzoneAt, ESTATE_MINIMAP_BOUNDS, getZoneRoads, getZoneRivers } from '../data/subzones.js';
import { WORLD_EXPANSION } from '../data/worldExpansion.js';
import { decorateCourtyardFramework, attachGroundQuestTrail, getBuildingDef, ZONE_FRAMING_KIT } from './CourtyardLayout.js';
import SpatialGuard from '../utils/SpatialGuard.js';

export { decorateCourtyardFramework, attachGroundQuestTrail, getBuildingDef, ZONE_FRAMING_KIT };
import quests from '../quests.js';
import progress from '../progress.js';
import equipment from '../equipment.js';
import pets from '../pets.js';
import { storyProgress } from '../ui/cutscenes.js';
import { openNpcDialogue } from '../ui/npcDialogue.js';
import { openCraftingModal } from '../ui/craftingModal.js';
import { attachOpenWorldSystems } from './OpenWorldSystems.js';
import {
	TIME_PHASES,
	ZONE_WEATHER_CYCLE,
	WEATHER_META,
	ZONE_SCENIC_FEATURES,
	ZONE_EXPLORATION_POINTS,
	ZONE_RESOURCE_NODES,
} from '../data/openWorldSystems.js';
import trucLamSecret, { TRUC_LAM_SEVEN_ZONES, REGION_GUIDE_META } from '../data/trucLamSecret.js';
import hoNguyetSecret, { HO_NGUYET_SEVEN_ZONES } from '../data/hoNguyetSecret.js';
import {
	registerPhaserGame,
	isAnyDomModalOpen,
	wasModalClosedRecently,
	restoreGameFocus,
	pushModal,
	popModal,
} from '../ui/modalManager.js';

export const HERO_SPRITE_MAP = {
	hero_1: 'kiem_khach',
	hero_2: 'dao_si',
	hero_3: 'nu_hiep',
	hero_4: 'phap_su',
	hero_5: 'anh_ve',
};

// Tỉ lệ chuẩn hóa theo bounding box thực tế (hero=54–55px, NPC người lớn=55–58px, trẻ em=45–49px trong ô 64×64)
export const HERO_MAP_SCALE = 2.15; // ~116–118 px
export const NPC_MAP_SCALE = 1.85;  // ~102–107 px (người lớn), ~83–91 px (trẻ em)

// Bộ nạp xếp hàng an toàn tránh đụng độ 2 lần gọi scene.load.start() trong Phaser 3.55.2 (BUG-01)
export function safeQueueLoad(scene, onDone) {
	if (!scene?.load || !onDone) return;
	if (!scene.__queuedLoadCallbacks) scene.__queuedLoadCallbacks = [];
	scene.__queuedLoadCallbacks.push(onDone);
	if (scene.__queuedLoadHooked) return;
	scene.__queuedLoadHooked = true;
	const flush = () => {
		scene.__queuedLoadHooked = false;
		const cbs = scene.__queuedLoadCallbacks || [];
		scene.__queuedLoadCallbacks = [];
		for (const fn of cbs) {
			try { fn(); } catch (err) { console.error('[safeQueueLoad]', err); }
		}
	};
	scene.load.once('complete', flush);
	if (!scene.load.isLoading()) {
		scene.load.start();
	}
}

export function ensureSprintDustTexture(scene) {
	if (scene.textures.exists('sprint_dust_puff')) return 'sprint_dust_puff';
	const c = scene.textures.createCanvas('sprint_dust_puff', 16, 16);
	const ctx = c.context;
	const g = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
	g.addColorStop(0, 'rgba(235, 224, 196, 0.72)');
	g.addColorStop(1, 'rgba(235, 224, 196, 0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 16, 16);
	c.refresh();
	return 'sprint_dust_puff';
}

// Gắn chạy nhanh (Shift 1.75x), Ngự Kiếm Phi Hành (F 3.5x), Camera Culling (mỗi 120ms) & FPS/Chunk HUD (F3)
export function attachMapPerformanceAndSprint(scene, { baseSpeed = 260, sprintMult = 1.75, swordMult = 3.5 } = {}) {
	scene.isSprintingToggle = false;
	scene.isFlyingSword = false;
	scene.shiftKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
	scene.fKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
	scene.f3Key = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F3);
	scene.sprintMult = sprintMult;
	scene.swordMult = swordMult;
	scene.baseMoveSpeed = baseSpeed;
	scene.getMoveSpeed = () => {
		const pet = pets.getActivePetDef();
		if (scene.isFlyingSword) return Math.round(baseSpeed * swordMult * (pet?.flyMult || 1));
		const hold = Boolean(scene.shiftKey?.isDown);
		const raw = (hold || scene.isSprintingToggle) ? baseSpeed * sprintMult : baseSpeed;
		return Math.round(raw * (pet?.moveMult || 1));
	};
	attachCompanionPet(scene);
	attachAmbientLighting(scene);
	scene.isSprinting = () => Boolean(scene.shiftKey?.isDown || scene.isSprintingToggle || scene.isFlyingSword);

	// Reset camera sạch mỗi lần vào lại map (BUG-04)
	scene.isTransitioning = false;
	scene.inBattle = false;
	if (scene.cameras?.main) {
		scene.cameras.main.resetFX?.();
		scene.cameras.main.setZoom(1);
	}

	// Phi kiếm thật (assets/items/kiem.png) + hào quang kiếm + mây dưới chân khi Ngự Kiếm [F]
	const ensureSwordTex = () => scene.textures.exists('fly_sword_jade');
	const swordCloud = scene.add.ellipse(0, 0, 74, 24, 0xe0f2fe, 0.5).setDepth(4).setVisible(false);
	const swordGlow = scene.add.ellipse(0, 0, 68, 18, 0x38bdf8, 0.38).setBlendMode(Phaser.BlendModes.ADD).setDepth(5).setVisible(false);
	let swordSprite = ensureSwordTex()
		? scene.add.image(0, 0, 'fly_sword_jade').setOrigin(0.5, 0.5).setScale(1.44).setDepth(6).setVisible(false)
		: scene.add.rectangle(0, 0, 68, 8, 0x7dd3fc, 0.94).setStrokeStyle(1.5, 0xfef08a, 1).setDepth(6).setVisible(false);
	if (!ensureSwordTex() && SAMPLE_ASSETS.items?.kiem) {
		scene.load.image('fly_sword_jade', SAMPLE_ASSETS.items.kiem);
		safeQueueLoad(scene, () => {
			if (!scene.sys || !scene.textures.exists('fly_sword_jade')) return;
			swordSprite?.destroy?.();
			swordSprite = scene.add.image(0, 0, 'fly_sword_jade').setOrigin(0.5, 0.5).setScale(1.44).setDepth(6).setVisible(Boolean(scene.isFlyingSword));
		});
	}
	scene.heroDirAngle = 0;
	scene.heroFacing = 'E';
	scene.__flyLift = 0;

	const resetLandingVisuals = () => {
		scene.__flyLift = 0;
		swordSprite?.setVisible?.(false);
		swordGlow.setVisible(false);
		swordCloud.setVisible(false);
		if (scene.player?.active) {
			scene.player.setOrigin(0.5, 1);
			scene.player.setCrop?.();
		}
		if (scene.playerShadow?.active) {
			scene.playerShadow.setAlpha(0.92).setScale(1);
		}
	};
	const nudgeOffWaterIfNeeded = () => {
		if (!scene.player || !scene.overlapsCollider) return;
		if (!scene.overlapsCollider(scene.player.x, scene.player.y)) return;
		const origX = scene.player.x;
		const origY = scene.player.y;
		for (let r = 32; r <= 480; r += 32) {
			for (let i = 0; i < 16; i++) {
				const a = (i / 16) * Math.PI * 2;
				const nx = Math.round(origX + Math.cos(a) * r);
				const ny = Math.round(origY + Math.sin(a) * r);
				if (!scene.overlapsCollider(nx, ny)) {
					scene.player.setPosition(nx, ny);
					return;
				}
			}
		}
	};
	const toggleFlyingSword = () => {
		const next = !scene.isFlyingSword;
		scene.isFlyingSword = next;
		if (!next) {
			nudgeOffWaterIfNeeded();
			resetLandingVisuals();
		}
		syncButtons();
	};
	scene.__disableFlyingSword = () => {
		scene.isFlyingSword = false;
		nudgeOffWaterIfNeeded();
		resetLandingVisuals();
		syncButtons();
	};

	// Nút Ngự Kiếm [F] + Chạy [Shift] gọn cạnh nhau góc dưới phải
	const runBtn = scene.add
		.text(1260, 692, '🏃 Chạy [Shift]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(27, 30, 43, 0.92)',
			padding: { x: 12, y: 9 },
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });
	const swordBtn = scene.add
		.text(1118, 692, '⚔ Ngự Kiếm [F]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#bae6fd',
			backgroundColor: 'rgba(27, 30, 43, 0.92)',
			padding: { x: 12, y: 9 },
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });

	const syncButtons = () => {
		const spActive = Boolean(scene.shiftKey?.isDown || scene.isSprintingToggle);
		runBtn.setStyle({
			color: spActive && !scene.isFlyingSword ? '#1B1E2B' : '#F6EFD9',
			backgroundColor: spActive && !scene.isFlyingSword ? '#C9A24B' : 'rgba(27, 30, 43, 0.92)',
		});
		runBtn.setText(spActive && !scene.isFlyingSword ? '⚡ Đang chạy' : '🏃 Chạy [Shift]');

		const fw = Boolean(scene.isFlyingSword);
		swordBtn.setStyle({
			color: fw ? '#1B1E2B' : '#bae6fd',
			backgroundColor: fw ? '#7dd3fc' : 'rgba(27, 30, 43, 0.92)',
		});
		swordBtn.setText(fw ? '✨ Đang Ngự Kiếm [F]' : '⚔ Ngự Kiếm [F]');
	};
	runBtn.on('pointerdown', () => {
		scene.isSprintingToggle = !scene.isSprintingToggle;
		syncButtons();
	});
	swordBtn.on('pointerdown', () => toggleFlyingSword());

	// FPS + Chunk Streaming HUD (F3 để bật/tắt)
	let fpsVisible = false;
	const fpsText = scene.add
		.text(16, 696, 'FPS: --', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(27, 30, 43, 0.90)',
			padding: { x: 10, y: 5 },
		})
		.setOrigin(0, 1)
		.setScrollFactor(0)
		.setDepth(9250)
		.setVisible(false);

	// Bụi chạy / vệt kiếm quang đuôi kiếm + gợn sóng nước khi lướt qua mặt nước
	ensureSprintDustTexture(scene);
	let dustTimer = 0;
	let wakeTimer = 0;
	const dustPool = [];
	const spawnDust = (x, y, flying = false, angle = 0) => {
		if (dustPool.length > 26) return;
		const puff = scene.add
			.image(x, y - (flying ? 4 : 2), 'sprint_dust_puff')
			.setDepth(flying ? Math.max(8, (scene.player?.depth || y) - 2) : Math.max(5, y - 4))
			.setTint(flying ? 0x7dd3fc : 0xffffff)
			.setBlendMode(flying ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
			.setAlpha(flying ? 0.92 : 0.65)
			.setScale(flying ? 1.25 : 0.72);
		dustPool.push(puff);
		scene.tweens.add({
			targets: puff,
			x: x - (flying ? Math.cos(angle) * 32 : 0),
			y: y - (flying ? Math.sin(angle) * 24 + 4 : 10),
			scale: flying ? 1.8 : 1.4,
			alpha: 0,
			duration: flying ? 380 : 300,
			ease: 'Cubic.out',
			onComplete: () => {
				puff.destroy();
				const idx = dustPool.indexOf(puff);
				if (idx >= 0) dustPool.splice(idx, 1);
			},
		});
		if (flying) {
			const mote = scene.add
				.circle(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 10, 2.8, Math.random() > 0.45 ? 0xfef08a : 0xa5f3fc, 0.95)
				.setBlendMode(Phaser.BlendModes.ADD)
				.setDepth(Math.max(8, (scene.player?.depth || y) - 1));
			scene.tweens.add({
				targets: mote,
				x: mote.x - Math.cos(angle) * 38,
				y: mote.y - Math.sin(angle) * 26 - 6,
				alpha: 0,
				scale: 0.3,
				duration: 420,
				ease: 'Sine.out',
				onComplete: () => mote.destroy(),
			});
		}
	};
	const spawnWaterWake = (x, y) => {
		const ring = scene.add.ellipse(x, y + 4, 24, 9, 0xe0f2fe, 0.14).setStrokeStyle(1.8, 0xe0f2fe, 0.78).setDepth(5);
		scene.tweens.add({
			targets: ring,
			scaleX: 2.6,
			scaleY: 2.1,
			alpha: 0,
			duration: 620,
			ease: 'Sine.out',
			onComplete: () => ring.destroy(),
		});
	};

	// Camera Culling tiết kiệm FPS (quét mỗi 120ms, chừa đệm 260px ngoài viewport)
	// Tự tạm dừng animation & particle emitter ngoài camera khi bay Ngự Kiếm [F]
	if (!scene.cullables) scene.cullables = [];
	if (!scene.cullableAnims) scene.cullableAnims = [];
	if (!scene.cullableEmitters) scene.cullableEmitters = [];
	if (!scene.windFlora) scene.windFlora = [];
	let cullAccum = 0;
	let fpsAccum = 0;
	let lastSprintState = false;
	const onPerfUpdate = (time, delta) => {
		const dt = Math.min(delta, 100);
		if (Phaser.Input.Keyboard.JustDown(scene.f3Key)) {
			fpsVisible = !fpsVisible;
			fpsText.setVisible(fpsVisible);
		}
		if (Phaser.Input.Keyboard.JustDown(scene.fKey)) {
			toggleFlyingSword();
		}
		if (fpsVisible) {
			fpsAccum += dt;
			if (fpsAccum >= 220) {
				fpsAccum = 0;
				const fps = Math.round(scene.game?.loop?.actualFps || 0);
				const cs = scene.chunkManager?.getStats?.();
				const posTxt = scene.player ? `Pos (${Math.round(scene.player.x)}, ${Math.round(scene.player.y)})` : '';
				const chTxt = cs ? ` | Chunk (${cs.cx},${cs.cy}) · ${cs.activeCount}/${cs.totalChunks}` : '';
				fpsText.setText(`FPS: ${fps}${chTxt} | ${posTxt}`).setColor(fps >= 45 ? '#86efac' : '#fca5a5');
			}
		}
		const sprinting = scene.isSprinting();
		if (sprinting !== lastSprintState) {
			lastSprintState = sprinting;
			syncButtons();
		}
		if (scene.player) {
			const fw = Boolean(scene.isFlyingSword);
			swordSprite?.setVisible?.(fw);
			swordGlow.setVisible(fw);
			swordCloud.setVisible(fw);
			if (fw) {
				const flyLift = 26 + Math.sin((time || 0) * 0.007) * 4;
				const ang = scene.heroDirAngle ?? 0;
				scene.__flyLift = flyLift;
				const baseDepth = scene.player.y + 450;
				const frameH = (scene.player.height || 64) * (scene.player.scaleY || HERO_MAP_SCALE);
				// Nâng toàn thân nhân vật lơ lửng bằng originY (giữ tọa độ player.x, player.y chính xác trên mặt đất!)
				scene.player.setOrigin(0.5, 1 + flyLift / Math.max(64, frameH));
				scene.player.setDepth(baseDepth);
				const sy = scene.player.y - flyLift + 8;
				swordSprite?.setPosition?.(scene.player.x, sy);
				swordSprite?.setDepth?.(baseDepth - 1);
				// kiem.png mũi kiếm hướng Tây-Nam (3π/4) → xoay đúng hướng bay 8 hướng!
				if (swordSprite?.texture?.key === 'fly_sword_jade') {
					swordSprite.setRotation(ang - (3 * Math.PI) / 4);
				} else {
					swordSprite?.setRotation?.(ang);
				}
				swordGlow.setPosition(scene.player.x, sy + 2).setRotation(ang).setDepth(baseDepth - 2);
				swordCloud.setPosition(scene.player.x, sy + 7).setDepth(baseDepth - 3);
				if (scene.playerShadow?.active) {
					scene.playerShadow.setPosition(scene.player.x, scene.player.y + 4).setAlpha(0.52).setScale(1.18).setDepth(Math.max(4, scene.player.y - 2));
				}
				if (scene.playerLabel?.active) {
					scene.playerLabel.setPosition(scene.player.x, scene.player.y + 12).setDepth(baseDepth + 12);
				}
				dustTimer += dt;
				if (dustTimer >= 55) {
					dustTimer = 0;
					spawnDust(scene.player.x - Math.cos(ang) * 32, sy - Math.sin(ang) * 26, true, ang);
				}
				wakeTimer += dt;
				if (wakeTimer >= 150 && scene.chunkManager?.isInRiver?.(scene.player.x, scene.player.y, 6)) {
					wakeTimer = 0;
					spawnWaterWake(scene.player.x, scene.player.y);
				}
			} else {
				if (scene.__flyLift) resetLandingVisuals();
				if (sprinting) {
					dustTimer += dt;
					if (dustTimer >= 95 && scene.player.anims?.currentAnim?.key?.includes('walk')) {
						dustTimer = 0;
						spawnDust(scene.player.x, scene.player.y, false, 0);
					}
				}
			}
		}

		// Unified wind-sway update (1 vòng duy nhất, lệch pha theo vị trí, chỉ tính trong camera!)
		const cam = scene.cameras?.main;
		if (cam && scene.windFlora?.length) {
			const v = cam.worldView;
			const wPad = 200;
			const tSec = (time || 0) * 0.001;
			const wf = scene.windFlora;
			for (let i = 0; i < wf.length; i++) {
				const it = wf[i];
				if (!it?.spr || !it.spr.active) continue;
				const ix = it.x ?? it.spr.x;
				const iy = it.y ?? it.spr.y;
				if (ix < v.x - wPad || ix > v.x + v.width + wPad || iy < v.y - wPad || iy > v.y + v.height + wPad) continue;
				const wave = Math.sin(tSec * (it.freq || 1.7) + (it.phase || 0));
				if (it.mode === 'bob') {
					it.spr.y = (it.baseY ?? iy) + wave * (it.amp || 5);
				} else if (it.mode === 'banner') {
					it.spr.rotation = (it.baseRot || 0) + wave * (it.amp || 0.08);
					it.spr.scaleX = (it.baseSx || 1) * (1 + wave * 0.05);
				} else if (it.mode === 'lantern') {
					it.spr.rotation = (it.baseRot || 0) + wave * (it.amp || 0.06);
				} else {
					it.spr.rotation = (it.baseRot || 0) + wave * (it.amp || 0.035);
				}
			}
		}

		cullAccum += dt;
		if (cullAccum >= 120 && cam) {
			cullAccum = 0;
			const v = cam.worldView;
			const pad = 260;
			const minX = v.x - pad;
			const maxX = v.x + v.width + pad;
			const minY = v.y - pad;
			const maxY = v.y + v.height + pad;
			const list = scene.cullables || [];
			for (let i = 0; i < list.length; i++) {
				const obj = list[i];
				if (!obj || !obj.active) continue;
				if (obj.type === 'Graphics' && obj.x === 0 && obj.y === 0) continue;
				const inside = obj.x >= minX && obj.x <= maxX && obj.y >= minY && obj.y <= maxY;
				if (obj.visible !== inside) obj.setVisible(inside);
			}
			const animList = scene.cullableAnims || [];
			for (let i = 0; i < animList.length; i++) {
				const sp = animList[i];
				if (!sp || !sp.active) continue;
				const inside = sp.x >= minX && sp.x <= maxX && sp.y >= minY && sp.y <= maxY;
				if (sp.visible !== inside) sp.setVisible(inside);
				if (sp.anims) {
					if (inside && sp.anims.isPaused) sp.anims.resume();
					else if (!inside && sp.anims.isPlaying && !sp.anims.isPaused) sp.anims.pause();
				}
			}
			const emList = scene.cullableEmitters || [];
			for (let i = 0; i < emList.length; i++) {
				const e = emList[i];
				if (!e?.emitter) continue;
				const ep = e.pad ?? 340;
				e.emitter.on = e.x >= v.x - ep && e.x <= v.x + v.width + ep && e.y >= v.y - ep && e.y <= v.y + v.height + ep;
			}
			const patrols = scene.activePatrolEntries || [];
			for (let i = 0; i < patrols.length; i++) {
				const e = patrols[i];
				if (!e || !e.active || !e.spr?.active) continue;
				const inside = e.spr.x >= minX && e.spr.x <= maxX && e.spr.y >= minY && e.spr.y <= maxY;
				if (e.spr.visible !== inside) {
					e.spr.setVisible(inside);
					e.sh?.setVisible(inside);
					e.tag?.setVisible(inside);
					if (e.spr.anims) {
						if (inside && e.spr.anims.isPaused) e.spr.anims.resume();
						else if (!inside && e.spr.anims.isPlaying) e.spr.anims.pause();
					}
				}
			}
		}
	};

	scene.events.on('update', onPerfUpdate);
	scene.events.once('shutdown', () => {
		scene.events.off('update', onPerfUpdate);
		swordSprite?.destroy?.();
		swordGlow.destroy();
		swordCloud.destroy();
		dustPool.forEach((p) => p?.destroy());
		dustPool.length = 0;
	});
	return { runBtn, swordBtn, fpsText };
}

// Cập nhật hướng 4/8 hướng, depth nguyên thân & gợn sóng mép nước cho Nhân vật chính (dùng chung cả 6 scene!)
export function updateHeroDirectionalState(scene, vx, vy, time = 0) {
	const pl = scene?.player;
	if (!pl || !pl.active) return;
	pl.setCrop?.();
	const moving = vx !== 0 || vy !== 0;
	if (moving) {
		scene.heroDirAngle = Math.atan2(vy, vx);
		if (Math.abs(vx) >= Math.abs(vy)) scene.heroFacing = vx < 0 ? 'W' : 'E';
		else scene.heroFacing = vy < 0 ? 'N' : 'S';
		if (vx !== 0) pl.setFlipX(vx < 0);
	}
	const fw = Boolean(scene.isFlyingSword);
	if (fw) {
		pl.setDepth(pl.y + 450);
		pl.setScale(HERO_MAP_SCALE, HERO_MAP_SCALE);
		pl.setRotation((vx !== 0 ? (vx < 0 ? -0.05 : 0.05) : 0));
	} else {
		pl.setOrigin(0.5, 1);
		pl.setDepth(pl.y + 4);
		if (moving && vy < 0 && vx === 0) {
			pl.setScale(HERO_MAP_SCALE * 0.98, HERO_MAP_SCALE * 0.96);
			pl.setRotation(Math.sin((time || 0) * 0.012) * 0.025);
		} else if (moving && vy > 0 && vx === 0) {
			pl.setScale(HERO_MAP_SCALE * 1.01, HERO_MAP_SCALE * 1.02);
			pl.setRotation(Math.sin((time || 0) * 0.012) * 0.025);
		} else {
			pl.setScale(HERO_MAP_SCALE, HERO_MAP_SCALE);
			pl.setRotation(0);
		}
		if (scene.playerShadow?.active) {
			scene.playerShadow.setPosition(pl.x, pl.y + 2).setDepth(pl.y + 1);
		}
		if (scene.playerLabel?.active) {
			scene.playerLabel.setPosition(pl.x, pl.y + 8).setDepth(pl.y + 14);
		}
		// Gợn sóng nhỏ khi bước sát mép sông
		if (moving && scene.chunkManager?.isInRiver?.(pl.x, pl.y, 28)) {
			const now = time || performance.now();
			if (!scene.__lastShoreRip || now - scene.__lastShoreRip > 360) {
				scene.__lastShoreRip = now;
				const rip = scene.add.ellipse(pl.x, pl.y + 2, 18, 7, 0xe0f2fe, 0.14).setStrokeStyle(1.4, 0xffffff, 0.65).setDepth(5);
				scene.tweens.add({ targets: rip, scaleX: 2.2, scaleY: 1.8, alpha: 0, duration: 540, onComplete: () => rip.destroy() });
			}
		}
	}
}

const WATER_FX_PALETTE = {
	son_mon: { wave: 0xbae6fd, glint: 0xfff7ed, spec: 0xffd6c2 },
	truc_lam: { wave: 0x6ee7b7, glint: 0xecfdf5, spec: 0xfde68a },
	tang_kinh_cac: { wave: 0x99f6e4, glint: 0xfef3c7, spec: 0xfbbf24 },
	tuyet_son: { wave: 0xe0f2fe, glint: 0xffffff, spec: 0x7dd3fc },
	ma_vuc: { wave: 0xfb923c, glint: 0xfef08a, spec: 0xf87171 },
	thien_gioi: { wave: 0xbae6fd, glint: 0xfef9c3, spec: 0xfef08a },
};

// Hiệu ứng nước sống động (dải sóng chảy liên tục + lấp lánh phản sáng) — Camera Culling, pool cố định 0 GC!
export function attachLivingWaterEffects(scene, zoneKey) {
	const rivers = getZoneRivers(zoneKey);
	if (!rivers.length) return;
	const pal = WATER_FX_PALETTE[zoneKey] || WATER_FX_PALETTE.son_mon;
	const bars = [];
	const glints = [];
	for (let i = 0; i < 20; i++) {
		const bar = scene.add.rectangle(0, 0, 34 + (i % 3) * 14, 4, pal.wave, 0.42).setDepth(4).setVisible(false);
		bars.push({ spr: bar, rIdx: i % rivers.length, offX: ((i * 47) % 100) / 100 - 0.5, offY: (i * 97) % 720, spd: 28 + (i % 4) * 9, ph: i * 0.9 });
	}
	for (let i = 0; i < 14; i++) {
		const g = scene.add.circle(0, 0, 2.4 + (i % 2) * 1.1, pal.glint, 0.72).setBlendMode(Phaser.BlendModes.ADD).setDepth(4).setVisible(false);
		glints.push({ spr: g, rIdx: i % rivers.length, offX: ((i * 61) % 100) / 100 - 0.5, offY: (i * 113) % 720, ph: i * 1.3 });
	}

	const onTick = (time) => {
		const cam = scene.cameras?.main;
		if (!cam) return;
		const v = cam.worldView;
		const t = (time || 0) * 0.001;
		for (let i = 0; i < bars.length; i++) {
			const b = bars[i];
			const rv = rivers[b.rIdx];
			if (rv.x + rv.halfW < v.x - 40 || rv.x - rv.halfW > v.x + v.width + 40) {
				b.spr.setVisible(false);
				continue;
			}
			const y = v.y + ((b.offY + t * b.spd) % (v.height + 64)) - 32;
			const sway = Math.sin(y * 0.0022) * 10;
			const x = rv.x + sway + b.offX * (rv.halfW * 1.25);
			b.spr.setPosition(x, y).setAlpha(0.28 + Math.sin(t * 2.4 + b.ph) * 0.16).setVisible(true);
		}
		for (let i = 0; i < glints.length; i++) {
			const gl = glints[i];
			const rv = rivers[gl.rIdx];
			if (rv.x + rv.halfW < v.x - 40 || rv.x - rv.halfW > v.x + v.width + 40) {
				gl.spr.setVisible(false);
				continue;
			}
			const y = v.y + ((gl.offY + t * 14) % (v.height + 40)) - 20;
			const sway = Math.sin(y * 0.0022) * 10;
			const x = rv.x + sway + gl.offX * (rv.halfW * 1.15);
			const pulse = Math.max(0, Math.sin(t * 3.8 + gl.ph));
			gl.spr.setPosition(x, y).setAlpha(pulse * 0.78).setScale(0.6 + pulse * 0.7).setVisible(pulse > 0.15);
		}
	};
	scene.events.on('update', onTick);
	scene.events.once('shutdown', () => {
		scene.events.off('update', onTick);
		bars.forEach((b) => b.spr.destroy());
		glints.forEach((g) => g.spr.destroy());
	});
}

export function getActiveHeroId(scene) {
	const battle = scene?.scene?.get('BattleScene');
	return battle?.game?.ui?.heroId || battle?.game?.heroData?.id || 'hero_1';
}

export function ensureSoftShadowTexture(scene) {
	if (scene.textures.exists('soft_contact_shadow')) return 'soft_contact_shadow';
	const w = 128;
	const h = 40;
	const canvas = scene.textures.createCanvas('soft_contact_shadow', w, h);
	const ctx = canvas.context;
	const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
	g.addColorStop(0, 'rgba(6, 10, 18, 0.42)');
	g.addColorStop(0.55, 'rgba(6, 10, 18, 0.20)');
	g.addColorStop(1, 'rgba(6, 10, 18, 0)');
	ctx.save();
	ctx.translate(0, h / 2);
	ctx.scale(1, h / w);
	ctx.translate(0, -w / 2);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, w);
	ctx.restore();
	canvas.refresh();
	return 'soft_contact_shadow';
}

export function addContactShadow(scene, x, y, w = 88, h = 24, depth = 1) {
	ensureSoftShadowTexture(scene);
	return scene.add
		.image(x, y, 'soft_contact_shadow')
		.setDisplaySize(w, h)
		.setAlpha(0.92)
		.setDepth(depth);
}

export function showZoneStoryBanner(scene, zoneKey) {
	const info = ZONE_BANNERS[zoneKey];
	if (!info) return;
	const wrap = scene.add.container(640, 86).setScrollFactor(0).setDepth(9400).setAlpha(0);
	const bg = scene.add.rectangle(0, 0, 560, 68, 0x0b1220, 0.88).setStrokeStyle(2, 0xe6be5c, 0.96);
	const t = scene.add
		.text(0, -12, info.title, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '20px',
			fontStyle: 'bold',
			color: '#fef08a',
		})
		.setOrigin(0.5);
	const sub = scene.add
		.text(0, 15, info.sub, {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12px',
			color: '#e2e8f0',
			wordWrap: { width: 520 },
			align: 'center',
		})
		.setOrigin(0.5);
	wrap.add([bg, t, sub]);

	scene.tweens.add({
		targets: wrap,
		alpha: 1,
		y: 96,
		duration: 280,
		ease: 'Cubic.out',
		onComplete: () => {
			scene.time.delayedCall(2200, () => {
				if (!wrap.active) return;
				scene.tweens.add({
					targets: wrap,
					alpha: 0,
					y: 82,
					duration: 480,
					ease: 'Sine.in',
					onComplete: () => wrap.destroy(),
				});
			});
		},
	});
}

export function attachZoneHudAndQuestCard(scene, { zoneKey, zoneName, extraLine = '' }) {
	const topBar = scene.add
		.text(16, 14, `${zoneName} · Cấp ${progress.level()} · 💎 ${progress.coins}${extraLine ? ' · ' + extraLine : ''}`, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '13px',
			fontStyle: 'bold',
			color: '#fef3c7',
			backgroundColor: 'rgba(11, 18, 32, 0.86)',
			padding: { x: 11, y: 6 },
		})
		.setScrollFactor(0)
		.setDepth(9200);

	// Thẻ nhiệm vụ gọn viền vàng đồng, thu gọn/mở rộng được
	const cardW = 248;
	const cardX = 16;
	const cardY = 50;
	let collapsed = false;

	const cardBg = scene.add
		.rectangle(cardX, cardY, cardW, 66, 0x0b1220, 0.86)
		.setOrigin(0, 0)
		.setStrokeStyle(1.6, 0xd97706, 0.95)
		.setScrollFactor(0)
		.setDepth(9200);

	const qHead = scene.add
		.text(cardX + 10, cardY + 7, '📜 Nhiệm vụ ▾', {
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fbbf24',
		})
		.setScrollFactor(0)
		.setDepth(9202)
		.setInteractive({ useHandCursor: true });

	const qBody = scene.add
		.text(cardX + 10, cardY + 26, '', {
			fontSize: '11px',
			color: '#e2e8f0',
			wordWrap: { width: cardW - 20 },
			lineSpacing: 3,
		})
		.setScrollFactor(0)
		.setDepth(9202);

	const refresh = (extra = '') => {
		topBar.setText(`${zoneName} · Cấp ${progress.level()} · 💎 ${progress.coins}${extra ? ' · ' + extra : ''}`);
		const q = quests.getZoneActiveQuest?.(zoneKey) || quests.getAll().find((x) => x.status === 'active' || x.status === 'available');
		if (!q) {
			qBody.setText('✓ Đã xong nhiệm vụ vùng này.');
		} else {
			const mark = q.status === 'ready' ? '? Trả Sư phụ' : q.status === 'available' ? '! Chưa nhận' : '★ Đang làm';
			qBody.setText(`${mark} · ${q.title}\n${q.desc}`);
		}
		const h = collapsed ? 30 : Math.max(72, Math.ceil(qBody.height) + 42);
		cardBg.setSize(cardW, h);
		cardBg.updateDisplayOrigin?.();
		qBody.setVisible(!collapsed);
		qHead.setText(collapsed ? '▸ Nhiệm vụ' : '▾ Nhiệm vụ');
	};
	qHead.on('pointerdown', () => {
		collapsed = !collapsed;
		refresh(extraLine);
	});
	refresh(extraLine);

	// Tự hiện banner cốt truyện khi vào vùng (fade-out sau ~2.9s)
	showZoneStoryBanner(scene, zoneKey);

	return { topBar, refresh };
}

export function applyHeroVisualEquipment(scene, sprite) {
	if (!sprite || !sprite.active) return;
	// Giữ màu gốc sắc nét của nhân vật (KHÔNG nhuộm xanh/đỏ đè mặt tóc, KHÔNG vẽ icon lơ lửng cạnh vai!)
	sprite.clearTint();
	if (scene.__heroEqLayers) {
		for (const l of scene.__heroEqLayers) l.sp?.destroy?.();
	}
	if (scene.__heroAuraRing) {
		scene.__heroAuraRing.destroy?.();
		scene.__heroAuraRing = null;
	}
	scene.__heroEqLayers = [];
	const heroId = getActiveHeroId(scene);
	const layers = equipment.getHeroEquipVisualLayers(heroId);
	const equippedCount = Object.values(layers || {}).filter(Boolean).length;

	// Nếu mặc >= 2 món trang bị, hiển thị vòng linh quang mảnh gọn dưới chân nhân vật
	if (equippedCount >= 2) {
		const ringColor = equippedCount >= 6 ? 0xfbbf24 : equippedCount >= 4 ? 0x38bdf8 : 0x6ee7b7;
		scene.__heroAuraRing = scene.add
			.ellipse(sprite.x, sprite.y - 2, 54, 18, ringColor, 0.14)
			.setStrokeStyle(1.6, ringColor, 0.55)
			.setDepth(Math.max(4, sprite.y - 2));
	}

	// Chỉ hiển thị đôi cánh (canh) gắn sát lưng nếu thực sự có trang bị cánh
	const defs = layers?.canh?.icon
		? [{ slot: 'canh', dx: 0, dy: -64, scale: 0.92, depthOff: -0.5 }]
		: [];
	let needLoad = false;
	for (const d of defs) {
		const it = layers[d.slot];
		if (!it?.icon) continue;
		const key = `map_eq_${it.id}`;
		if (!scene.textures.exists(key)) {
			scene.load.image(key, it.icon);
			needLoad = true;
		}
	}
	const build = () => {
		if (!scene.sys || !sprite.active) return;
		for (const l of scene.__heroEqLayers) l.sp?.destroy?.();
		scene.__heroEqLayers = [];
		for (const d of defs) {
			const it = layers[d.slot];
			if (!it?.icon) continue;
			const key = `map_eq_${it.id}`;
			if (!scene.textures.exists(key)) continue;
			const sp = scene.add.image(sprite.x + d.dx, sprite.y + d.dy, key)
				.setScale(d.scale)
				.setAngle(d.angle || 0)
				.setDepth(sprite.depth + d.depthOff);
			scene.__heroEqLayers.push({ sp, ...d });
		}
	};
	if (needLoad) safeQueueLoad(scene, build);
	else build();

	if (!scene.__heroEqHooked) {
		scene.__heroEqHooked = true;
		const sync = () => {
			if (!sprite.active) return;
			if (scene.__heroAuraRing?.active) {
				scene.__heroAuraRing.setPosition(sprite.x, sprite.y - 2).setDepth(Math.max(4, sprite.y - 2));
			}
			if (!scene.__heroEqLayers) return;
			const fl = sprite.flipX ? -1 : 1;
			const lift = scene.__flyLift || 0;
			for (const l of scene.__heroEqLayers) {
				if (!l.sp?.active) continue;
				l.sp.setPosition(sprite.x + l.dx * fl, sprite.y + l.dy - lift)
					.setFlipX(Boolean(sprite.flipX))
					.setAngle((l.angle || 0) * fl)
					.setDepth(sprite.depth + l.depthOff);
			}
		};
		scene.events.on('update', sync);
		scene.events.once('shutdown', () => {
			scene.events.off('update', sync);
			scene.__heroEqHooked = false;
			if (scene.__heroAuraRing) {
				scene.__heroAuraRing.destroy?.();
				scene.__heroAuraRing = null;
			}
			if (scene.__heroEqLayers) {
				for (const l of scene.__heroEqLayers) l.sp?.destroy?.();
				scene.__heroEqLayers = [];
			}
		});
	}
}

export function refreshHeroVisualEquipment(scene) {
	if (scene?.player) applyHeroVisualEquipment(scene, scene.player);
	scene?.__refreshCompanionPet?.();
}

// Hệ thống Linh Thú Đồng Hành (Pet) — theo sau người chơi, lật flipX, bay theo khi Ngự Kiếm [F]
export function attachCompanionPet(scene) {
	const state = { spr: null, sh: null, cloud: null, def: null, facingLeft: false };
	const destroyPet = () => {
		state.spr?.destroy?.(); state.spr = null;
		state.sh?.destroy?.(); state.sh = null;
		state.cloud?.destroy?.(); state.cloud = null;
		state.def = null;
	};
	const spawnPet = () => {
		if (!scene.sys) return;
		destroyPet();
		const def = pets.getActivePetDef();
		if (!def) return;
		const px = (scene.player?.x ?? 2200) - 54;
		const py = (scene.player?.y ?? 6320) + 12;
		const build = () => {
			if (!scene.sys || !scene.textures.exists(def.sheetKey)) return;
			const animKey = `${def.sheetKey}_anim`;
			if (!scene.anims.exists(animKey)) {
				scene.anims.create({
					key: animKey,
					frames: scene.anims.generateFrameNumbers(def.sheetKey, { start: 0, end: 3 }),
					frameRate: def.frameRate || 8,
					repeat: -1,
				});
			}
			state.def = def;
			state.sh = addContactShadow(scene, px, py + 2, 42, 13, Math.max(4, py - 2));
			state.cloud = scene.add.ellipse(px, py + 4, 48, 16, 0xe0f2fe, 0.55).setDepth(Math.max(3, py - 3)).setVisible(false);
			state.spr = scene.add.sprite(px, py, def.sheetKey, 0).setOrigin(0.5, 0.94).setScale(1.15).setDepth(py);
			state.spr.play(animKey);
		};
		if (!scene.textures.exists(def.sheetKey)) {
			scene.load.spritesheet(def.sheetKey, def.path, { frameWidth: def.frameWidth, frameHeight: def.frameHeight });
			safeQueueLoad(scene, build);
		} else {
			build();
		}
	};
	scene.__refreshCompanionPet = spawnPet;
	scene.time.delayedCall(250, spawnPet);

	const onPetUpdate = (time, delta) => {
		if (!state.spr || !state.spr.active || !scene.player) return;
		const dt = Math.min(delta || 16, 60) / 1000;
		const flying = Boolean(scene.isFlyingSword || state.def?.flyMode);
		const targetOffX = scene.player.flipX ? 58 : -58;
		const tx = scene.player.x + targetOffX;
		const ty = scene.player.y + (flying ? -8 : 10);
		const dx = tx - state.spr.x;
		const dy = ty - state.spr.y;
		const dist = Math.hypot(dx, dy);
		if (dist > 260) {
			state.spr.setPosition(tx, ty);
		} else if (dist > 6) {
			const followRate = Math.min(1, dt * (flying ? 7.5 : 5.6));
			state.spr.x += dx * followRate;
			state.spr.y += dy * followRate;
			if (Math.abs(dx) > 4) state.facingLeft = dx < 0;
		} else {
			state.facingLeft = Boolean(scene.player.flipX);
		}
		const moving = dist > 10;
		const hover = flying ? Math.sin((time || 0) * 0.008) * 6 - 10 : (moving ? Math.abs(Math.sin((time || 0) * 0.015)) * -4 : 0);
		state.spr.setFlipX(state.facingLeft);
		state.spr.setDepth(state.spr.y);
		state.spr.setOrigin(0.5, 0.94);
		if (state.sh) state.sh.setPosition(state.spr.x, state.spr.y + 2).setDepth(Math.max(3, state.spr.y - 2));
		if (state.cloud) {
			state.cloud.setVisible(Boolean(scene.isFlyingSword)).setPosition(state.spr.x, state.spr.y + 5 + hover * 0.4).setDepth(Math.max(3, state.spr.y - 3));
		}
		const animKey = `${state.def?.sheetKey}_anim`;
		if (moving || flying) {
			if (state.spr.anims.currentAnim?.key !== animKey || !state.spr.anims.isPlaying) state.spr.play(animKey);
			state.spr.setScale(1.15, 1.15);
		} else {
			if (state.spr.anims.isPlaying) state.spr.anims.stop();
			state.spr.setFrame(0);
			state.spr.setScale(1.15, 1.15 + Math.sin((time || 0) * 0.0032) * 0.04);
		}
	};
	scene.events.on('update', onPetUpdate);
	scene.events.once('shutdown', () => {
		scene.events.off('update', onPetUpdate);
		destroyPet();
	});
}

function ensureSoftWarmGlowTexture(scene) {
	const key = 'soft_warm_glow';
	if (scene.textures.exists(key)) return key;
	const tex = scene.textures.createCanvas(key, 128, 128);
	const ctx = tex.context;
	const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
	g.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)');
	g.addColorStop(0.32, 'rgba(255, 255, 255, 0.44)');
	g.addColorStop(0.68, 'rgba(255, 255, 255, 0.14)');
	g.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 128, 128);
	tex.refresh();
	return key;
}

// Ánh sáng đồng bộ (Sáng / Hoàng hôn / Đêm) + Quầng sáng ấm radial-gradient mượt (không viền tròn cứng!)
export function addWarmGlow(scene, x, y, radius = 64, color = 0xffb85c, baseAlpha = 0.22) {
	if (!scene.__warmGlows) scene.__warmGlows = [];
	const texKey = ensureSoftWarmGlowTexture(scene);
	const baseScale = (radius * 2) / 128;
	const glow = scene.add
		.image(x, y, texKey)
		.setTint(color)
		.setAlpha(baseAlpha)
		.setScale(baseScale)
		.setBlendMode(Phaser.BlendModes.ADD)
		.setDepth(Math.max(12, y + 6));
	scene.tweens.add({ targets: glow, scale: baseScale * 1.14, alpha: Math.min(0.65, baseAlpha * 1.28), duration: 1500 + (Math.abs(Math.round(x)) % 5) * 140, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
	scene.__warmGlows.push({ glow, baseAlpha });
	if (!scene.cullables) scene.cullables = [];
	scene.cullables.push(glow);
	return glow;
}

const SCENE_TO_ZONE = {
	SonMonPreviewScene: 'son_mon',
	TrucLamScene: 'truc_lam',
	TangKinhCacScene: 'tang_kinh_cac',
	TuyetSonScene: 'tuyet_son',
	MaVucScene: 'ma_vuc',
	ThienGioiScene: 'thien_gioi',
};

const ZONE_ATMOSPHERE = {
	son_mon: { wash: 0xffd6c2, washA: 0.085, mist: 0xffe8dc, mistA: 0.14, mote: [0xffb7cf, 0xfef08a], mode: 'drift_down' },
	truc_lam: { wash: 0x6ee7b7, washA: 0.075, mist: 0xd1fae5, mistA: 0.16, mote: [0x6ee7b7, 0xfde047], mode: 'firefly' },
	tang_kinh_cac: { wash: 0xfbbf24, washA: 0.085, mist: 0xfde68a, mistA: 0.11, mote: [0xfef08a, 0xf59e0b], mode: 'rise' },
	tuyet_son: { wash: 0x93c5fd, washA: 0.095, mist: 0xe0f2fe, mistA: 0.18, mote: [0xffffff, 0xbae6fd], mode: 'snow' },
	ma_vuc: { wash: 0x7f1d1d, washA: 0.14, mist: 0x991b1b, mistA: 0.14, mote: [0xf97316, 0xfca5a5], mode: 'rise' },
	thien_gioi: { wash: 0xfef3c7, washA: 0.075, mist: 0xfef9c3, mistA: 0.17, mote: [0xfef08a, 0xfbcfe8], mode: 'firefly' },
};

function ensureSoftMistTexture(scene) {
	const key = 'soft_mist_band';
	if (scene.textures.exists(key)) return key;
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 96;
	const ctx = c.getContext('2d');
	const grad = ctx.createRadialGradient(128, 48, 8, 128, 48, 124);
	grad.addColorStop(0, 'rgba(255,255,255,0.68)');
	grad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
	grad.addColorStop(1, 'rgba(255,255,255,0)');
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 256, 96);
	scene.textures.addCanvas(key, c);
	return key;
}

function ensureAncientRuneTexture(scene) {
	const key = 'ancient_rune_ring';
	if (scene.textures.exists(key)) return key;
	const c = document.createElement('canvas');
	c.width = 160;
	c.height = 160;
	const ctx = c.getContext('2d');
	ctx.translate(80, 80);
	ctx.strokeStyle = 'rgba(255,255,255,0.92)';
	ctx.lineWidth = 3;
	ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.stroke();
	ctx.lineWidth = 1.6;
	ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
	ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();
	for (let i = 0; i < 8; i++) {
		const a = (i * Math.PI) / 4;
		ctx.save();
		ctx.rotate(a);
		ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(68, 0); ctx.stroke();
		ctx.fillStyle = 'rgba(255,255,255,0.95)';
		ctx.beginPath(); ctx.moveTo(60, -4); ctx.lineTo(64, 0); ctx.lineTo(60, 4); ctx.lineTo(56, 0); ctx.closePath(); ctx.fill();
		ctx.restore();
	}
	scene.textures.addCanvas(key, c);
	return key;
}

const AMBIENT_MOODS = [
	{ key: 'day', label: '☀ Sáng', color: null, alphaMult: 1.0, glowMult: 1.0 },
	{ key: 'sunset', label: '🌇 Hoàng hôn', color: 0xf97316, alphaMult: 1.45, glowMult: 1.45 },
	{ key: 'night', label: '🌙 Đêm', color: 0x0f172a, alphaMult: 2.8, glowMult: 1.95 },
];

export function attachAmbientLighting(scene) {
	registerPhaserGame(scene?.game);
	const zoneKey = SCENE_TO_ZONE[scene.scene?.key] || 'son_mon';
	const atm = ZONE_ATMOSPHERE[zoneKey] || ZONE_ATMOSPHERE.son_mon;
	const overlay = scene.add.rectangle(640, 360, 1300, 740, atm.wash, atm.washA).setScrollFactor(0).setDepth(8950);

	// Lớp sương mù là là mặt đất (Layered Ground Mist — pool cố định 10 dải, trôi ngang viewport)
	const mistKey = ensureSoftMistTexture(scene);
	const mistBands = [];
	for (let i = 0; i < 10; i++) {
		const mb = scene.add
			.image((i * 155) % 1360, 120 + (i * 67) % 520, mistKey)
			.setScrollFactor(0)
			.setDepth(9.5)
			.setTint(atm.mist)
			.setScale(1.45 + (i % 3) * 0.45, 0.95 + (i % 2) * 0.35)
			.setAlpha(atm.mistA * (0.7 + (i % 3) * 0.2));
		mistBands.push({ spr: mb, x: mb.x, spd: 12 + (i % 4) * 5, ph: i * 1.1 });
	}

	// Hạt không khí đặc trưng từng vùng (cánh hoa đào / đom đóm ngọc / bụi vàng / tuyết nghiêng / tàn tro)
	const motes = [];
	for (let i = 0; i < 18; i++) {
		const col = atm.mote[i % atm.mote.length];
		const m = scene.add
			.circle((i * 79) % 1280, (i * 53) % 720, atm.mode === 'snow' ? 2.6 + (i % 2) : 2.2 + (i % 3) * 0.8, col, 0.72)
			.setScrollFactor(0)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(8960);
		motes.push({
			spr: m,
			x: m.x,
			y: m.y,
			vx: atm.mode === 'snow' ? -36 - (i % 3) * 10 : atm.mode === 'drift_down' ? -18 - (i % 3) * 6 : (i % 2 ? 12 : -12),
			vy: atm.mode === 'rise' ? -24 - (i % 4) * 8 : atm.mode === 'snow' ? 38 + (i % 3) * 12 : atm.mode === 'drift_down' ? 18 + (i % 3) * 7 : -6 + (i % 3) * 5,
			ph: i * 0.85,
		});
	}

	const onAtmTick = (time, delta) => {
		const dt = Math.min(delta || 16, 60) / 1000;
		const t = (time || 0) * 0.001;
		for (let i = 0; i < mistBands.length; i++) {
			const b = mistBands[i];
			b.x += b.spd * dt;
			if (b.x > 1460) b.x = -180;
			b.spr.x = b.x;
			b.spr.setAlpha(atm.mistA * (0.68 + Math.sin(t * 0.65 + b.ph) * 0.28));
		}
		for (let i = 0; i < motes.length; i++) {
			const m = motes[i];
			m.x += (m.vx + Math.sin(t * 1.4 + m.ph) * 14) * dt;
			m.y += (m.vy + Math.cos(t * 1.1 + m.ph) * (atm.mode === 'firefly' ? 14 : 4)) * dt;
			if (m.x < -16) m.x = 1296;
			else if (m.x > 1296) m.x = -16;
			if (m.y < -16) m.y = 736;
			else if (m.y > 736) m.y = -16;
			const pulse = atm.mode === 'firefly' ? 0.35 + Math.max(0, Math.sin(t * 2.8 + m.ph)) * 0.65 : 0.68;
			m.spr.setPosition(m.x, m.y).setAlpha(pulse);
		}
	};
	scene.events.on('update', onAtmTick);

	let moodIdx = 0;
	const weatherList = ZONE_WEATHER_CYCLE[zoneKey] || ['sunny', 'fog'];
	let weatherIdx = 0;
	let autoPhaseTimer = 0;
	scene.__worldPhase = TIME_PHASES[0].key;
	scene.__worldWeather = weatherList[0];

	// Pool dải mưa nhẹ (chỉ hiển thị khi thời tiết = 'rain')
	const rainDrops = [];
	for (let i = 0; i < 24; i++) {
		const rd = scene.add
			.rectangle((i * 57) % 1280, (i * 83) % 720, 2, 18, 0xbae6fd, 0.42)
			.setAngle(14)
			.setScrollFactor(0)
			.setDepth(8955)
			.setVisible(false);
		rainDrops.push({ spr: rd, x: rd.x, y: rd.y, spd: 520 + (i % 4) * 65 });
	}

	const onWeatherTick = (_t, delta) => {
		const dt = Math.min(delta || 16, 60) / 1000;
		autoPhaseTimer += dt;
		if (autoPhaseTimer >= 75) {
			autoPhaseTimer = 0;
			moodIdx = (moodIdx + 1) % TIME_PHASES.length;
			applyMood();
		}
		const wKey = weatherList[weatherIdx];
		if (wKey === 'rain') {
			for (let i = 0; i < rainDrops.length; i++) {
				const d = rainDrops[i];
				d.x -= d.spd * 0.24 * dt;
				d.y += d.spd * dt;
				if (d.y > 740) { d.y = -24; d.x = Math.random() * 1380; }
				d.spr.setPosition(d.x, d.y).setVisible(true);
			}
		}
	};
	scene.events.on('update', onWeatherTick);

	const btn = scene.add
		.text(952, 692, TIME_PHASES[0].label, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '13px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(27, 30, 43, 0.92)',
			padding: { x: 10, y: 7 },
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });

	const weatherBtn = scene.add
		.text(858, 692, WEATHER_META[weatherList[0]].label, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12.5px',
			fontStyle: 'bold',
			color: '#bae6fd',
			backgroundColor: 'rgba(27, 30, 43, 0.92)',
			padding: { x: 9, y: 7 },
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });

	const applyMood = () => {
		const m = TIME_PHASES[moodIdx];
		const wKey = weatherList[weatherIdx];
		const wm = WEATHER_META[wKey] || WEATHER_META.sunny;
		scene.__worldPhase = m.key;
		scene.__worldWeather = wKey;
		overlay.setFillStyle(m.key === 'morning' ? atm.wash : m.wash, m.key === 'morning' ? atm.washA : m.alpha);
		btn.setText(m.label);
		weatherBtn.setText(wm.label);
		rainDrops.forEach((d) => d.spr.setVisible(Boolean(wm.rain)));
		for (const mb of mistBands) {
			mb.spr.setAlpha(Math.min(0.32, atm.mistA * wm.mistMult));
		}
		for (const wg of scene.__warmGlows || []) {
			if (wg.glow?.active) wg.glow.setAlpha(Math.min(0.72, wg.baseAlpha * m.glowMult));
		}
		scene.events.emit('world-time-weather', { phase: m.key, weather: wKey });
	};
	const cycle = () => {
		autoPhaseTimer = 0;
		moodIdx = (moodIdx + 1) % TIME_PHASES.length;
		applyMood();
	};
	const cycleWeather = () => {
		weatherIdx = (weatherIdx + 1) % weatherList.length;
		applyMood();
	};
	btn.on('pointerdown', cycle);
	weatherBtn.on('pointerdown', cycleWeather);
	// Dùng window keydown (capture) thay vì Phaser JustDown để phím L luôn nhạy sau khi đóng DOM modal
	const onKeyL = (ev) => {
		if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey) return;
		const isL = ev.code === 'KeyL' || (ev.key || '').toLowerCase() === 'l';
		if (!isL) return;
		const tag = (ev.target?.tagName || '').toUpperCase();
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
		if (!scene.sys?.isActive?.() || scene.sys.isSleeping?.()) return;
		if (isAnyDomModalOpen()) return;
		const uiEl = document.getElementById('ui');
		if (uiEl && uiEl.style.display !== 'none') return;
		cycle();
	};
	window.addEventListener('keydown', onKeyL, true);
	scene.events.once('shutdown', () => {
		scene.events.off('update', onAtmTick);
		scene.events.off('update', onWeatherTick);
		window.removeEventListener('keydown', onKeyL, true);
		mistBands.forEach((b) => b.spr.destroy());
		motes.forEach((m) => m.spr.destroy());
		rainDrops.forEach((d) => d.spr.destroy());
		overlay.destroy();
		btn.destroy();
		weatherBtn.destroy();
	});
	applyMood();
}

export function preloadHeroSpritesheets(scene) {
	for (const spriteName of Object.values(HERO_SPRITE_MAP)) {
		const cfg = SAMPLE_ASSETS.spritesheets[spriteName];
		if (cfg && !scene.textures.exists(cfg.key)) {
			scene.load.spritesheet(cfg.key, cfg.path, {
				frameWidth: cfg.frameWidth,
				frameHeight: cfg.frameHeight,
			});
		}
	}
}

export function resolveHeroAvatar(scene) {
	const heroId = getActiveHeroId(scene);
	const spriteName = HERO_SPRITE_MAP[heroId] || 'kiem_khach';
	const cfg = SAMPLE_ASSETS.spritesheets[spriteName] || SAMPLE_ASSETS.spritesheets.kiem_khach;
	if (!scene.anims.exists(cfg.anims.idle.key)) {
		scene.anims.create({
			key: cfg.anims.idle.key,
			frames: scene.anims.generateFrameNumbers(cfg.key, { start: cfg.anims.idle.start, end: cfg.anims.idle.end }),
			frameRate: cfg.anims.idle.frameRate,
			repeat: cfg.anims.idle.repeat,
		});
	}
	if (!scene.anims.exists(cfg.anims.walk.key)) {
		scene.anims.create({
			key: cfg.anims.walk.key,
			frames: scene.anims.generateFrameNumbers(cfg.key, { start: cfg.anims.walk.start, end: cfg.anims.walk.end }),
			frameRate: cfg.anims.walk.frameRate,
			repeat: cfg.anims.walk.repeat,
		});
	}
	return cfg;
}

export const WORLD_MAPS = [
	{ key: 'SonMonPreviewScene', zone: 'son_mon', icon: '⛩', name: 'Sơn Môn', recLevel: 'Cấp 1–5', resources: 'Thảo dược nhập môn, Đá mài', teaser: 'Điểm khởi hành của mọi kiếm khách.', unlockText: 'Đã mở sẵn', x: 196, y: 292, color: 0xfbbf24 },
	{ key: 'TrucLamScene', zone: 'truc_lam', icon: '🎋', name: 'Trúc Lâm', recLevel: 'Cấp 5–15', resources: 'Linh thảo, Gỗ linh', teaser: 'Tre ngả trong sương mờ — ẩn giấu Động Phủ Vô Danh.', unlockText: 'Hoàn tất mở đầu Sơn Môn', x: 356, y: 504, color: 0x34d399 },
	{ key: 'TangKinhCacScene', zone: 'tang_kinh_cac', icon: '📚', name: 'Tàng Kinh Các · Hồ Nguyệt', recLevel: 'Cấp 15–25', resources: 'Thủy tinh, Ngọc nguyệt / Cổ thư', teaser: 'Một cửa sổ còn sáng đèn soi xuống Thủy Cung dưới trăng.', unlockText: 'Hạ Boss Trúc Yêu Vương', x: 566, y: 368, color: 0xf59e0b },
	{ key: 'TuyetSonScene', zone: 'tuyet_son', icon: '❄️', name: 'Tuyết Sơn', recLevel: 'Cấp 25–35', resources: 'Hàn thiết, Băng tinh', teaser: 'Đỉnh núi trắng sau mây.', unlockText: 'Hạ Boss Tàng Kinh Hộ Pháp', x: 706, y: 198, color: 0x38bdf8 },
	{ key: 'MaVucScene', zone: 'ma_vuc', icon: '🔥', name: 'Ma Vực', recLevel: 'Cấp 35–50', resources: 'Ma tinh, Hồn thạch', teaser: 'Ánh lửa đỏ cuối chân trời.', unlockText: 'Hạ Boss Băng Long', x: 896, y: 492, color: 0xef4444 },
	{ key: 'ThienGioiScene', zone: 'thien_gioi', icon: '✨', name: 'Thiên Giới', recLevel: 'Cấp 50+', resources: 'Thiên tinh, Cổ văn', teaser: 'Một bóng rồng giữa mây.', unlockText: 'Hạ Boss Ma Long', x: 1018, y: 248, color: 0xfef08a },
];

export function isZoneUnlocked(zoneKey) {
	if (zoneKey === 'son_mon' || zoneKey === 'truc_lam') return true;
	try {
		if (localStorage.getItem('kktv_unlock_all_dev') === '1') return true;
		// Giữ mở toàn bộ cho người chơi cũ (đã có tiến độ > cấp 1 hoặc save trước khi có progressive unlock)
		const meta = JSON.parse(localStorage.getItem('kktv_save_meta_v1') || '{}');
		if (meta.previousVersion === 1 && !localStorage.getItem('kktv_strict_fog_v1')) return true;
		const qRaw = localStorage.getItem('kktv_quests_v1') || '';
		if (zoneKey === 'tang_kinh_cac') return qRaw.includes('boss_truc_lam_win') || progress.level() >= 6;
		if (zoneKey === 'tuyet_son') return qRaw.includes('boss_tang_kinh_cac_win') || progress.level() >= 11;
		if (zoneKey === 'ma_vuc') return qRaw.includes('boss_tuyet_son_win') || progress.level() >= 17;
		if (zoneKey === 'thien_gioi') return qRaw.includes('boss_ma_vuc_win') || progress.level() >= 23;
	} catch { /* ignore */ }
	return true;
}

export const ZONE_SAFE_SPAWN = {
	SonMonPreviewScene: { x: 4704, y: 5936 },
	TrucLamScene: { x: 4512, y: 5920 },
	TangKinhCacScene: { x: 4704, y: 5936 },
	TuyetSonScene: { x: 4704, y: 5936 },
	MaVucScene: { x: 4704, y: 5936 },
	ThienGioiScene: { x: 4704, y: 5936 },
};

export function preloadOpenWorldAssets(scene) {
	for (const k of [
		'ow_cliff_rock', 'ow_cliff_ice', 'ow_cliff_lava', 'ow_cliff_jade',
		'ow_wall_ruin', 'ow_waypoint_pad', 'ow_signpost', 'ow_bridge_grand',
		'vil_sm_teahouse', 'vil_ts_log_cabin', 'vil_tk_reading_pav', 'vil_tl_stilt_house',
		'vil_mv_forge_stall', 'vil_mv_basalt_house', 'vil_tg_jade_tea', 'vil_tg_crane_pav',
		'vil_sm_inn', 'vil_tl_watermill', 'vil_tk_scroll_shop', 'vil_ts_hotspring_hut',
		'hn_wooden_boat', 'vid_sm_wood_arch_bridge', 'vid_ts_ice_cave_arch', 'vid_mv_rune_stele',
		'vid_tg_gold_rune_pillar', 'vid_sm_tea_table', 'vid_pink_lotus', 'vid_cloud_puff',
	]) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
	}
	for (const nk of ['vil_npc_peddler_s', 'vil_npc_scholar_s', 'vil_npc_soup_vendor_s', 'vil_npc_peach_maiden_s']) {
		if (SAMPLE_ASSETS.npcStand?.[nk] && !scene.textures.exists(nk)) {
			scene.load.image(nk, SAMPLE_ASSETS.npcStand[nk]);
		}
	}
	if (SAMPLE_ASSETS.items?.kiem && !scene.textures.exists('fly_sword_jade')) {
		scene.load.image('fly_sword_jade', SAMPLE_ASSETS.items.kiem);
	}
	preloadPolishAssets(scene);
}

export function preloadPolishAssets(scene) {
	for (const k of [
		'wf_grand_jade', 'wf_grand_celestial', 'portal_grand_jade', 'portal_grand_gold',
		'var_cliff_moss_a', 'var_cliff_moss_b', 'var_cliff_bamboo_rock', 'var_cliff_flower_rock',
		'var_tree_ancient_pine', 'var_tree_maple_gold', 'var_bamboo_arch', 'var_bush_blossom',
		'var_stone_bench', 'var_flower_bed', 'var_drying_rack', 'var_low_wood_fence',
	]) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
	}
	// Preload animated 4-frame prop sheets & NPC sheets (lazy fallback-safe)
	for (const cfg of Object.values(SAMPLE_ASSETS.animatedPropSheets || {})) {
		if (cfg?.key && cfg.path && !scene.textures.exists(cfg.key)) {
			scene.load.spritesheet(cfg.key, cfg.path, { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight });
		}
	}
}

export function preloadGrandAssets(scene, keys = []) {
	for (const k of keys) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
	}
}

export function buildZoneExclusions(zoneKey, extra = []) {
	const out = [...extra];
	const subs = ZONE_SUBZONES[zoneKey] || [];
	for (const s of subs) {
		if (s.teleport) out.push({ x: s.teleport.x, y: s.teleport.y, r: 150 });
		if (s.stele) out.push({ x: s.stele.x, y: s.stele.y, r: 72 });
	}
	const data = WORLD_EXPANSION[zoneKey];
	if (data) {
		for (const b of data.buildings || []) {
			out.push({ x: b.x, y: b.y, r: Math.max(120, (b.hw || 96) * 1.25) });
		}
		for (const br of data.bridges || []) {
			out.push({ x: br.x, y: br.y, r: br.r || 190 });
		}
	}
	for (const pd of ZONE_SCENIC_FEATURES[zoneKey]?.ponds || []) {
		out.push({ x: pd.x, y: pd.y, r: Math.max(pd.rx, pd.ry) + 28 });
	}
	for (const ep of ZONE_EXPLORATION_POINTS[zoneKey] || []) {
		out.push({ x: ep.x, y: ep.y, r: 92 });
	}
	for (const rn of ZONE_RESOURCE_NODES[zoneKey] || []) {
		out.push({ x: rn.x, y: rn.y, r: 72 });
	}
	return out;
}

export function registerWindFlora(scene, spr, opts = {}) {
	if (!scene || !spr) return spr;
	if (!scene.windFlora) scene.windFlora = [];
	scene.windFlora.push({
		spr,
		x: opts.x ?? spr.x,
		y: opts.y ?? spr.y,
		baseY: opts.baseY ?? spr.y,
		baseRot: opts.baseRot ?? spr.rotation ?? 0,
		baseSx: opts.baseSx ?? spr.scaleX ?? 1,
		amp: opts.amp ?? 0.035,
		freq: opts.freq ?? (1.45 + ((Math.abs(Math.round(spr.x * 3)) % 5) * 0.18)),
		phase: opts.phase ?? (spr.x * 0.013 + spr.y * 0.007),
		mode: opts.mode || 'sway',
	});
	return spr;
}

export function registerCullableAnim(scene, spr) {
	if (!scene || !spr) return spr;
	if (!scene.cullableAnims) scene.cullableAnims = [];
	scene.cullableAnims.push(spr);
	return spr;
}

export function registerCullableEmitter(scene, x, y, emitter, pad = 360) {
	if (!scene || !emitter) return emitter;
	if (!scene.cullableEmitters) scene.cullableEmitters = [];
	scene.cullableEmitters.push({ x, y, emitter, pad });
	return emitter;
}

export function createAnimatedProp(scene, x, y, baseKey, { originX = 0.5, originY = 1, scale = 1, depth = null, frameRate = null, flipX = false } = {}) {
	const cfg = SAMPLE_ASSETS.animatedPropSheets?.[baseKey];
	const d = depth ?? y;
	if (cfg && scene.textures.exists(cfg.key)) {
		const animKey = `${cfg.key}_loop`;
		if (!scene.anims.exists(animKey)) {
			scene.anims.create({
				key: animKey,
				frames: scene.anims.generateFrameNumbers(cfg.key, { start: 0, end: (cfg.frames || 4) - 1 }),
				frameRate: frameRate || cfg.frameRate || 6,
				repeat: -1,
			});
		}
		const spr = scene.add.sprite(x, y, cfg.key, 0).setOrigin(originX, originY).setScale(scale).setFlipX(flipX).setDepth(d);
		spr.play(animKey);
		registerCullableAnim(scene, spr);
		return spr;
	}
	if (cfg && cfg.path) {
		// Fallback image immediately, then swap if lazily loaded
		const spr = scene.textures.exists(baseKey)
			? scene.add.image(x, y, baseKey).setOrigin(originX, originY).setScale(scale).setFlipX(flipX).setDepth(d)
			: null;
		if (spr) {
			if (!scene.cullables) scene.cullables = [];
			scene.cullables.push(spr);
		}
		return spr;
	}
	if (!scene.textures.exists(baseKey)) return null;
	const spr = scene.add.image(x, y, baseKey).setOrigin(originX, originY).setScale(scale).setFlipX(flipX).setDepth(d);
	if (!scene.cullables) scene.cullables = [];
	scene.cullables.push(spr);
	return spr;
}

export function attachBuildingLivingDetails(scene, b) {
	if (!scene || !b) return;
	const ensureDot = () => {
		if (scene.textures.exists('ow_soft_smoke')) return 'ow_soft_smoke';
		const g = scene.make.graphics({ add: false });
		g.fillStyle(0xffffff, 1);
		g.fillCircle(5, 5, 5);
		g.generateTexture('ow_soft_smoke', 10, 10);
		g.destroy();
		return 'ow_soft_smoke';
	};
	if (b.smoke) {
		const tex = ensureDot();
		const sx = b.x + (b.smoke.ox || 0);
		const sy = b.y + (b.smoke.oy || -125);
		const ps = scene.add.particles(tex).setDepth(b.y + 8);
		const em = ps.createEmitter({
			x: { min: sx - 5, max: sx + 5 },
			y: sy,
			speedY: { min: -24, max: -12 },
			speedX: { min: -8, max: 14 },
			lifespan: 2100,
			frequency: 420,
			maxParticles: 8,
			scale: { start: 0.7, end: 2.1 },
			alpha: { start: 0.34, end: 0 },
			tint: b.smoke.color || 0xdbe4ee,
		});
		registerCullableEmitter(scene, sx, sy, em, 380);
		scene.events.once('shutdown', () => { em?.stop?.(); ps?.destroy?.(); });
	}
	if (b.lantern) {
		const lx = b.x + (b.lantern.ox || 48);
		const ly = b.y + (b.lantern.oy || -54);
		const lk = b.lantern.key || 'sm_flora_lantern';
		const lSpr = createAnimatedProp(scene, lx, ly, lk, { scale: b.lantern.scale || 0.72, depth: b.y + 6 });
		if (lSpr) registerWindFlora(scene, lSpr, { mode: 'lantern', amp: 0.05 });
		addWarmGlow(scene, lx, ly - 24, b.lantern.radius || 52, b.lantern.color || 0xffc86b, 0.22);
	}
	if (b.banner) {
		const bx = b.x + (b.banner.ox || -46);
		const by = b.y + (b.banner.oy || -72);
		const bk = b.banner.key || 'mv_flora_banner';
		const bSpr = createAnimatedProp(scene, bx, by, bk, { scale: b.banner.scale || 0.72, depth: b.y + 7 });
		if (bSpr) registerWindFlora(scene, bSpr, { mode: 'banner', amp: 0.07 });
	}
}

const ZONE_MM_TITLE = {
	SonMonPreviewScene: 'Sơn Môn',
	TrucLamScene: 'Trúc Lâm',
	TangKinhCacScene: 'Tàng Kinh Các',
	TuyetSonScene: 'Tuyết Sơn',
	MaVucScene: 'Ma Vực',
	ThienGioiScene: 'Thiên Giới',
};

export function attachMinimapAndWorldMap(scene, { worldW, worldH, portals = [], currentKey, features = [], viewBounds = ESTATE_MINIMAP_BOUNDS, mapTextureKey = null }) {
	const mmW = 178;
	const mmH = 104;
	const mmX = 1260 - mmW;
	const mmY = 58;
	const vb = viewBounds || { x0: 0, y0: 0, x1: worldW, y1: worldH };
	const vbW = Math.max(1, vb.x1 - vb.x0);
	const vbH = Math.max(1, vb.y1 - vb.y0);
	const toMmX = (wx) => mmX + Phaser.Math.Clamp((wx - vb.x0) / vbW, 0.02, 0.98) * mmW;
	const toMmY = (wy) => mmY + Phaser.Math.Clamp((wy - vb.y0) / vbH, 0.04, 0.96) * mmH;
	const mmZoneMap = {
		SonMonPreviewScene: 'son_mon',
		TrucLamScene: 'truc_lam',
		TangKinhCacScene: 'tang_kinh_cac',
		TuyetSonScene: 'tuyet_son',
		MaVucScene: 'ma_vuc',
		ThienGioiScene: 'thien_gioi',
	};
	const zKey = mmZoneMap[currentKey];

	// Load 2K World Map scroll texture lazily without racing spawnPatrolMonsters (BUG-01)
	if (!scene.textures.exists('ui_world_map_scroll')) {
		scene.load.image('ui_world_map_scroll', SAMPLE_ASSETS.ui.world_map_scroll);
		safeQueueLoad(scene, () => {});
	}

	const bg = scene.add
		.rectangle(mmX, mmY, mmW, mmH, 0x0f172a, 0.88)
		.setOrigin(0, 0)
		.setStrokeStyle(1.8, 0xe6be5c, 0.95)
		.setScrollFactor(0)
		.setDepth(9150)
		.setInteractive({ useHandCursor: true });

	// Minimap live thumbnail trực tiếp từ ảnh scenic map (bỏ vẽ lưới 16K cũ!)
	const mmG = scene.add.graphics().setScrollFactor(0).setDepth(9151);
	if (mapTextureKey && scene.textures.exists(mapTextureKey)) {
		scene.add.image(mmX, mmY, mapTextureKey).setOrigin(0, 0).setDisplaySize(mmW, mmH).setScrollFactor(0).setDepth(9150.5);
	} else if (zKey) {
		for (const rv of getZoneRivers(zKey)) {
			const rx0 = toMmX(rv.x - rv.halfW);
			const rx1 = toMmX(rv.x + rv.halfW);
			mmG.fillStyle(zKey === 'ma_vuc' ? 0xea580c : 0x2e86c1, 0.78);
			mmG.fillRect(rx0, mmY + 1, Math.max(2, rx1 - rx0), mmH - 2);
		}
		mmG.lineStyle(2, 0xd4c39a, 0.85);
		for (const rd of getZoneRoads(zKey)) {
			mmG.lineBetween(toMmX(rd[0]), toMmY(rd[1]), toMmX(rd[2]), toMmY(rd[3]));
		}
		for (const s of ZONE_SUBZONES[zKey] || []) {
			if (!s.courtyard) continue;
			const c = s.courtyard;
			const x0 = toMmX(c.x0);
			const y0 = toMmY(c.y0);
			const w = Math.max(4, toMmX(c.x1) - x0);
			const h = Math.max(4, toMmY(c.y1) - y0);
			mmG.fillStyle(s.safe ? 0xd9c394 : 0xa16207, 0.82);
			mmG.fillRect(x0, y0, w, h);
			mmG.lineStyle(1, s.safe ? 0x4ade80 : 0xf87171, 0.75);
			mmG.strokeRect(x0, y0, w, h);
		}
	} else {
		features.forEach((f) => {
			const fx = toMmX(f.x);
			const fy = toMmY(f.y);
			const fw = Math.max(2, (f.w / vbW) * mmW);
			const fh = Math.max(2, (f.h / vbH) * mmH);
			mmG.fillStyle(f.color, f.alpha ?? 0.78);
			mmG.fillRect(fx, fy, fw, fh);
		});
	}

	// Nhãn tên vùng ngay trên minimap
	scene.add
		.text(mmX + 5, mmY + 3, ZONE_MM_TITLE[currentKey] || currentKey, {
			fontSize: '10px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(15, 23, 42, 0.78)',
			padding: { x: 4, y: 1 },
		})
		.setScrollFactor(0)
		.setDepth(9155);

	portals.forEach((p) => {
		const px = toMmX(p.x);
		const py = toMmY(p.y);
		scene.add
			.circle(px, py, 3.8, p.color || 0xfbbf24, 0.95)
			.setStrokeStyle(1, 0x0f172a, 1)
			.setScrollFactor(0)
			.setDepth(9152);
	});

	// Chấm đỏ theo dõi quái tuần tra trên minimap
	const mobDots = [];
	const playerDot = scene.add
		.circle(mmX + mmW / 2, mmY + mmH / 2, 4.2, 0x38bdf8, 1)
		.setStrokeStyle(1.4, 0xffffff, 1)
		.setScrollFactor(0)
		.setDepth(9154);

	const mapBtn = scene.add
		.text(mmX + mmW / 2, mmY + mmH + 6, '🗺 Bản đồ [M]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(27, 30, 43, 0.94)',
			padding: { x: 18, y: 4 },
		})
		.setOrigin(0.5, 0)
		.setScrollFactor(0)
		.setDepth(9152)
		.setInteractive({ useHandCursor: true });

	// Cụm nút gọn ngay dưới Bản đồ [M], cách nhau 6px — KHÔNG bao giờ chồng chữ
	const quickBag = scene.add
		.text(mmX, mmY + mmH + 34, '🎒 Túi [I]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(27, 30, 43, 0.94)',
			padding: { x: 9, y: 4 },
		})
		.setOrigin(0, 0)
		.setScrollFactor(0)
		.setDepth(9152)
		.setInteractive({ useHandCursor: true });
	const quickSkill = scene.add
		.text(mmX + mmW, mmY + mmH + 34, '🌟 Kỹ năng [K]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#bae6fd',
			backgroundColor: 'rgba(27, 30, 43, 0.94)',
			padding: { x: 9, y: 4 },
		})
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9152)
		.setInteractive({ useHandCursor: true });
	const quickParty = scene.add
		.text(mmX + mmW / 2, mmY + mmH + 62, '👥 Đội hình & Nhân vật', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(120, 53, 15, 0.92)',
			padding: { x: 11, y: 4 },
		})
		.setOrigin(0.5, 0)
		.setScrollFactor(0)
		.setDepth(9152)
		.setInteractive({ useHandCursor: true });
	const quickCraft = scene.add
		.text(mmX + mmW / 2, mmY + mmH + 90, '⚒ Chế tạo [C]', {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#dcfce7',
			backgroundColor: 'rgba(20, 83, 45, 0.92)',
			padding: { x: 12, y: 4 },
		})
		.setOrigin(0.5, 0)
		.setScrollFactor(0)
		.setDepth(9152)
		.setInteractive({ useHandCursor: true });

	const openOverlayModal = (kind) => {
		const battle = scene.scene.get('BattleScene');
		const ui = battle?.game?.ui;
		const uiEl = document.getElementById('ui');
		if (!ui || !uiEl) return;
		if (uiEl.style.display === 'none') {
			uiEl.style.display = '';
			['mainmenu', 'settings', 'lobby', 'menu', 'practice', 'daily', 'hud', 'quiz', 'result'].forEach((id) => {
				document.getElementById(id)?.classList.add('hidden');
			});
		}
		const onDone = () => {
			uiEl.style.display = 'none';
			refreshHeroVisualEquipment(scene);
			restoreGameFocus(scene);
		};
		if (kind === 'bag' || kind === 'party') {
			ui.showBag100?.(onDone, () => refreshHeroVisualEquipment(scene));
		}
		if (kind === 'skill') ui.showSkillTree?.(() => { uiEl.style.display = 'none'; restoreGameFocus(scene); });
		if (kind === 'craft') openCraftingModal(ui.root || document.body, { onCrafted: () => scene.zoneHud?.refresh?.(), onClose: onDone });
	};
	scene.__openCraftingModal = (tab = 'alchemy') => {
		const battle = scene.scene.get('BattleScene');
		const ui = battle?.game?.ui;
		const uiEl = document.getElementById('ui');
		if (uiEl) uiEl.style.display = '';
		openCraftingModal(ui?.root || document.body, {
			initialTab: tab,
			onCrafted: () => scene.zoneHud?.refresh?.(),
			onClose: () => { if (uiEl) uiEl.style.display = 'none'; refreshHeroVisualEquipment(scene); restoreGameFocus(scene); },
		});
	};
	quickBag.on('pointerdown', () => openOverlayModal('bag'));
	quickSkill.on('pointerdown', () => openOverlayModal('skill'));
	quickParty.on('pointerdown', () => openOverlayModal('party'));
	quickCraft.on('pointerdown', () => openOverlayModal('craft'));
	const guardTextInput = (ev) => {
		const tag = (ev?.target?.tagName || '').toUpperCase();
		return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
	};
	const onKeyI = (ev) => {
		if (guardTextInput(ev) || isAnyDomModalOpen()) return;
		openOverlayModal('bag');
	};
	const onKeyK = (ev) => {
		if (guardTextInput(ev) || isAnyDomModalOpen()) return;
		openOverlayModal('skill');
	};
	const onKeyC = (ev) => {
		if (guardTextInput(ev) || isAnyDomModalOpen()) return;
		openOverlayModal('craft');
	};
	scene.input.keyboard.on('keydown-I', onKeyI);
	scene.input.keyboard.on('keydown-K', onKeyK);
	scene.input.keyboard.on('keydown-C', onKeyC);

	// World Map Overlay bằng HTML/CSS — khung gỗ cổ trang kiểu Stardew Valley (tránh lệch hit-test Phaser Container)
	let modalOpen = false;
	const closeDomWorldMap = () => {
		if (!modalOpen && !document.getElementById('worldmap-modal')) return;
		modalOpen = false;
		const el = document.getElementById('worldmap-modal');
		if (el) el.remove();
		popModal('worldmap', scene);
	};
	const openDomWorldMap = () => {
		closeDomWorldMap();
		modalOpen = true;
		const el = document.createElement('div');
		el.id = 'worldmap-modal';
		el.className = 'wm-overlay';

		// Khung gỗ đồng có gờ nổi + 4 đinh tán góc + tấm biển tên treo dưới cạnh đáy
		const frame = document.createElement('div');
		frame.className = 'wm-frame';
		frame.innerHTML = `
			<span class="wm-rivet tl" aria-hidden="true"></span>
			<span class="wm-rivet tr" aria-hidden="true"></span>
			<span class="wm-rivet bl" aria-hidden="true"></span>
			<span class="wm-rivet br" aria-hidden="true"></span>
		`;

		const box = document.createElement('div');
		box.className = 'wm-inner';

		const mapPane = document.createElement('div');
		mapPane.className = 'wm-map-pane';

		const header = document.createElement('div');
		header.className = 'wm-header';
		header.innerHTML = `<div class="wm-title-pill">🗺️ Bản Đồ Lục Địa — 6 Vùng Cổ Ngữ</div>`;
		mapPane.appendChild(header);

		const curZoneObj = WORLD_MAPS.find((m) => m.key === currentKey) || WORLD_MAPS[0];
		const curZoneKey = curZoneObj.zone || 'son_mon';

		// Biển tên treo dưới cạnh đáy khung bản đồ (kiểu Pelican Town — Stardew Valley)
		const hangingSign = document.createElement('div');
		hangingSign.className = 'wm-hanging-sign';
		const updateSign = (m) => {
			if (!m) return;
			const meta = REGION_GUIDE_META[m.zone];
			const resTxt = m.resources || meta?.resources || '';
			hangingSign.innerHTML = `<div class="wm-sign-name">${m.icon} ${m.name} · <span>${m.recLevel}</span></div><div class="wm-sign-sub">${m.teaser}${resTxt ? ` · 🌿 ${resTxt}` : ''}</div>`;
		};
		updateSign(curZoneObj);

		const sidePane = document.createElement('div');
		sidePane.className = 'wm-side-pane';
		const sideHead = document.createElement('div');
		sideHead.className = 'wm-side-head';
		sideHead.innerHTML = `<div class="wm-side-title">📍 ${ZONE_MM_TITLE[currentKey] || curZoneKey}</div>`;
		const closeBtn = document.createElement('button');
		closeBtn.type = 'button';
		closeBtn.className = 'wm-close-btn';
		closeBtn.textContent = '✕ [Esc]';
		closeBtn.onclick = closeDomWorldMap;
		sideHead.appendChild(closeBtn);
		sidePane.appendChild(sideHead);

		const legend = document.createElement('div');
		legend.className = 'wm-legend';
		legend.innerHTML = '<span>✦ Truyền tống</span><span>· 👹 Boss</span><span>· 📦 Bí mật</span><span>· 🌿 Tài nguyên</span>';
		sidePane.appendChild(legend);

		// 2.9. Nhật ký Khám phá ngay trong [M]
		const expStats = storyProgress.getZoneExplorationStats(
			ZONE_EXPLORATION_POINTS[curZoneKey] || [],
			ZONE_RESOURCE_NODES[curZoneKey] || [],
			WORLD_EXPANSION[curZoneKey]?.addedNpcs || []
		);
		const logBox = document.createElement('div');
		logBox.style.cssText = 'margin:6px 0 8px;padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.72);border:1px solid rgba(201,162,75,0.45);font-size:11.5px;line-height:1.5;color:#fef3c7;';
		logBox.innerHTML = `<div style="font-weight:700;color:#7dd3fc;margin-bottom:2px;">📖 Nhật ký Khám phá</div>` +
			`📦 Rương: <b>${expStats.chestsDone}/${expStats.chestsTotal}</b> · 📜 Bia: <b>${expStats.runesDone}/${expStats.runesTotal}</b><br>` +
			`🕳 Bí mật: <b>${expStats.secretsDone}/${expStats.secretsTotal}</b> · 🌿 TN: <b>${expStats.resDone}/${expStats.resTotal}</b> · 🧑 NPC: <b>${expStats.npcsDone}/${expStats.npcsTotal}</b>`;
		sidePane.appendChild(logBox);

		if (Array.isArray(scene.__scenicWaypoints) && scene.__scenicWaypoints.length) {
			scene.__scenicWaypoints.forEach((wp, idx) => {
				const card = document.createElement('div');
				card.className = 'wm-sub-card visited';
				card.innerHTML = `<div class="wm-sub-top"><b>${idx + 1}. ${wp.name}</b><span class="wm-sub-badge ${wp.safe ? 'safe' : 'danger'}">${wp.badge || (wp.safe ? 'Khu an toàn' : 'Nguy hiểm')}</span></div><div class="wm-sub-desc">${wp.desc || ''}</div>`;
				const tpBtn = document.createElement('button');
				tpBtn.type = 'button';
				tpBtn.className = 'wm-tp-btn';
				tpBtn.textContent = '⚡ Dịch chuyển tới đây';
				tpBtn.onclick = () => {
					closeDomWorldMap();
					if (scene.player) {
						scene.player.setPosition(wp.x, wp.y);
						scene.cameras?.main?.centerOn?.(wp.x, wp.y);
						scene.cameras?.main?.flash?.(160, 255, 244, 214);
					}
				};
				card.appendChild(tpBtn);
				sidePane.appendChild(card);
			});
		} else if (curZoneKey === 'truc_lam') {
			const stInfo = trucLamSecret.getCurrentStepInfo();
			const qBox = document.createElement('div');
			qBox.style.cssText = 'margin:0 0 8px;padding:7px 9px;border-radius:8px;background:rgba(6,78,59,0.55);border:1px solid #34d399;font-size:11.5px;line-height:1.45;color:#ecfdf5;';
			qBox.innerHTML = `<div style="font-weight:700;color:#6ee7b7;">📜 Bí Mật Sau Rừng Trúc (${stInfo.done ? 'Hoàn tất ✓' : `Bước ${stInfo.step}/${stInfo.total}`})</div><div>${stInfo.title}</div><div style="opacity:0.86;font-size:11px;">${stInfo.short}</div>`;
			sidePane.appendChild(qBox);

			TRUC_LAM_SEVEN_ZONES.forEach((sz, idx) => {
				const card = document.createElement('div');
				card.className = 'wm-sub-card visited';
				card.innerHTML = `<div class="wm-sub-top"><b>${idx + 1}. ${sz.name}</b><span class="wm-sub-badge ${sz.safe ? 'safe' : 'danger'}">${sz.recLevel}</span></div><div class="wm-sub-desc">${sz.activity} — ${sz.desc}</div>`;
				const tpBtn = document.createElement('button');
				tpBtn.type = 'button';
				tpBtn.className = 'wm-tp-btn';
				tpBtn.textContent = idx === 0 ? '⚡ Dịch chuyển tới khu vực' : '🧭 Chỉ đường / Di chuyển';
				tpBtn.onclick = () => {
					closeDomWorldMap();
					if (scene.player && (idx === 0 || trucLamSecret.isNamelessUnlocked() || sz.id !== 'tl_7_nameless')) {
						scene.player.setPosition(sz.x, sz.y);
						scene.cameras?.main?.flash?.(180, 110, 231, 183);
						scene.__forceSubzoneCheck?.();
					} else {
						scene.showNotice?.(`🧭 ${sz.name} (${sz.x}, ${sz.y}) — kích hoạt 3 cột đá cổ để mở cửa!`);
					}
				};
				card.appendChild(tpBtn);
				sidePane.appendChild(card);
			});
		} else if (curZoneKey === 'tang_kinh_cac') {
			const stInfo = hoNguyetSecret.getCurrentStepInfo();
			const qBox = document.createElement('div');
			qBox.style.cssText = 'margin:0 0 8px;padding:7px 9px;border-radius:8px;background:rgba(12,74,110,0.58);border:1px solid #38bdf8;font-size:11.5px;line-height:1.45;color:#e0f2fe;';
			qBox.innerHTML = `<div style="font-weight:700;color:#7dd3fc;">🌙 Cung Điện Dưới Trăng (${stInfo.done ? 'Hoàn tất ✓' : `Bước ${stInfo.step}/${stInfo.total}`})</div><div>${stInfo.title}</div><div style="opacity:0.88;font-size:11px;">${stInfo.short}</div>`;
			sidePane.appendChild(qBox);

			HO_NGUYET_SEVEN_ZONES.forEach((sz, idx) => {
				const card = document.createElement('div');
				card.className = 'wm-sub-card visited';
				card.innerHTML = `<div class="wm-sub-top"><b>${idx + 1}. ${sz.name}</b><span class="wm-sub-badge ${sz.safe ? 'safe' : 'danger'}">${sz.recLevel}</span></div><div class="wm-sub-desc">${sz.activity} — ${sz.desc}</div>`;
				const tpBtn = document.createElement('button');
				tpBtn.type = 'button';
				tpBtn.className = 'wm-tp-btn';
				tpBtn.textContent = idx === 0 ? '⚡ Dịch chuyển tới Bến Nguyệt' : '🧭 Di chuyển / Khám phá';
				tpBtn.onclick = () => {
					closeDomWorldMap();
					if (scene.player && (sz.id !== 'hn_7_palace' || hoNguyetSecret.canEnterDeepOrPalace())) {
						scene.player.setPosition(sz.x, sz.y);
						scene.cameras?.main?.flash?.(180, 125, 211, 252);
						scene.__forceSubzoneCheck?.();
					} else {
						scene.showNotice?.(`🌊 ${sz.name} — bật 3 trụ đá ánh trăng ban đêm [L] hoặc gặp Thủy Linh Cô để mở lối!`);
					}
				};
				card.appendChild(tpBtn);
				sidePane.appendChild(card);
			});
		} else {
		const subList = ZONE_SUBZONES[curZoneKey] || [];
		subList.forEach((sz, idx) => {
			const visited = idx === 0 || storyProgress.isSubzoneVisited(sz.id);
			const wpUnlocked = (curZoneKey === 'son_mon' && idx === 0) || storyProgress.isWaypointUnlocked(sz.id);
			const card = document.createElement('div');
			card.className = `wm-sub-card ${visited ? 'visited' : ''}`;
			card.innerHTML = `<div class="wm-sub-top"><b>${idx + 1}. ${sz.name}</b><span class="wm-sub-badge ${sz.safe ? 'safe' : 'danger'}">${sz.recLevel}</span></div><div class="wm-sub-desc">${sz.desc}</div>`;
			const tpBtn = document.createElement('button');
			tpBtn.type = 'button';
			tpBtn.className = 'wm-tp-btn';
			tpBtn.textContent = wpUnlocked ? '⚡ Dịch chuyển nhanh' : '🔒 Tới mốc để mở (Chỉ đường)';
			tpBtn.onclick = () => {
				closeDomWorldMap();
				if (wpUnlocked && scene.player && (sz.spawn || sz.teleport)) {
					const dest = sz.spawn || sz.teleport;
					storyProgress.markSubzoneVisited(sz.id);
					scene.player.setPosition(dest.x, dest.y);
					scene.cameras?.main?.flash?.(180, 255, 244, 214);
					scene.__forceSubzoneCheck?.();
				} else if (sz.teleport) {
					scene.showNotice?.(`🧭 Hãy tới gần ${sz.name} (${sz.teleport.x}, ${sz.teleport.y}) để kích hoạt điểm dịch chuyển!`);
				}
			};
			card.appendChild(tpBtn);
			sidePane.appendChild(card);
		});
		}

		// SVG đường nối 6 vùng
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('viewBox', '0 0 1280 720');
		svg.setAttribute('preserveAspectRatio', 'none');
		svg.classList.add('wm-svg');
		for (let i = 0; i < WORLD_MAPS.length - 1; i++) {
			const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
			ln.setAttribute('x1', String(WORLD_MAPS[i].x));
			ln.setAttribute('y1', String(WORLD_MAPS[i].y));
			ln.setAttribute('x2', String(WORLD_MAPS[i + 1].x));
			ln.setAttribute('y2', String(WORLD_MAPS[i + 1].y));
			ln.setAttribute('stroke', '#C9A24B');
			ln.setAttribute('stroke-width', '5');
			ln.setAttribute('stroke-dasharray', '10 6');
			ln.setAttribute('opacity', '0.9');
			svg.appendChild(ln);
		}
		mapPane.appendChild(svg);

		// 6 ghim vùng + nhãn tên treo ở cạnh dưới mỗi khu vực
		const ZONE_CHEST_IDS = {
			son_mon: [],
			truc_lam: ['tl_chest_1', 'tl_chest_2', 'tl_chest_hidden'],
			tang_kinh_cac: ['tk_chest_1', 'tk_chest_2', 'tk_chest_hidden'],
			tuyet_son: ['ts_chest_1', 'ts_chest_2', 'ts_chest_hidden'],
			ma_vuc: ['mv_chest_1', 'mv_chest_2', 'mv_chest_hidden'],
			thien_gioi: ['tg_chest_1', 'tg_chest_2', 'tg_chest_hidden'],
		};
		WORLD_MAPS.forEach((m) => {
			const isCurrent = m.key === currentKey;
			const unlocked = isZoneUnlocked(m.zone);
			const zSubs = ZONE_SUBZONES[m.zone] || [];
			const visitedCnt = zSubs.filter((s, idx) => idx === 0 || storyProgress.isSubzoneVisited(s.id)).length;
			const chestLeft = (ZONE_CHEST_IDS[m.zone] || []).filter((id) => !storyProgress.isChestOpened(id)).length;
			const pctX = (m.x / 1280) * 100;
			const pctY = (m.y / 720) * 100;
			const hex = '#' + m.color.toString(16).padStart(6, '0');

			const wrap = document.createElement('button');
			wrap.type = 'button';
			wrap.className = `wm-node ${isCurrent ? 'current' : ''} ${unlocked ? '' : 'locked'}`;
			wrap.style.left = `${pctX}%`;
			wrap.style.top = `${pctY}%`;
			wrap.style.setProperty('--zone-color', unlocked ? hex : '#64748b');

			const pin = document.createElement('div');
			pin.className = 'wm-pin';
			pin.textContent = unlocked ? m.icon : '☁';

			const tag = document.createElement('div');
			tag.className = 'wm-pin-tag';
			if (!unlocked) {
				tag.innerHTML = `<div class="wm-tag-name">🔒 ${m.name}</div><div class="wm-tag-meta">${m.recLevel} · ${m.unlockText}</div>`;
			} else {
				const wpTag = storyProgress.isWaypointUnlocked(m.zone) ? '✦' : '🔒';
				const extra = chestLeft > 0 ? ` · 📦${chestLeft}` : '';
				tag.innerHTML = `<div class="wm-tag-name">${wpTag} ${m.name}</div><div class="wm-tag-meta">${visitedCnt}/${zSubs.length || 5} khu${extra}${isCurrent ? ' · Ở đây' : ''}</div>`;
			}

			wrap.append(pin, tag);
			wrap.addEventListener('mouseenter', () => {
				if (unlocked) updateSign(m);
			});
			wrap.addEventListener('mouseleave', () => updateSign(curZoneObj));
			if (unlocked) {
				wrap.onclick = () => {
					closeDomWorldMap();
					if (isCurrent) return;
					scene.isTransitioning = true;
					scene.switchingMap = true;
					const uiEl = document.getElementById('ui');
					if (uiEl) uiEl.style.display = 'none';
					scene.scene.start(m.key, { from: currentKey });
				};
			}
			mapPane.appendChild(wrap);
		});

		box.append(mapPane, sidePane);
		frame.append(box, hangingSign);
		el.appendChild(frame);
		el.addEventListener('click', (ev) => {
			if (ev.target === el) closeDomWorldMap();
		});
		pushModal('worldmap', closeDomWorldMap, () => el.isConnected);
		document.body.appendChild(el);
	};

	const toggleModal = () => {
		if (modalOpen) closeDomWorldMap();
		else openDomWorldMap();
	};
	scene.__openWorldMap = openDomWorldMap;
	bg.on('pointerdown', toggleModal);
	mapBtn.on('pointerdown', toggleModal);
	const onKeyM = (ev) => {
		if (guardTextInput(ev)) return;
		if (!modalOpen && isAnyDomModalOpen()) return;
		toggleModal();
	};
	scene.input.keyboard.on('keydown-M', onKeyM);

	const onUpdate = () => {
		if (!scene.player) return;
		const px = toMmX(scene.player.x);
		const py = toMmY(scene.player.y);
		playerDot.setPosition(px, py);

		const patrols = scene.activePatrolEntries || [];
		while (mobDots.length < patrols.length) {
			mobDots.push(scene.add.circle(mmX, mmY, 2.8, 0xef4444, 0.95).setScrollFactor(0).setDepth(9153));
		}
		patrols.forEach((e, i) => {
			const d = mobDots[i];
			if (!d) return;
			const alive = Boolean(e.active && e.spr?.active);
			d.setVisible(alive);
			if (alive) {
				d.setPosition(toMmX(e.spr.x), toMmY(e.spr.y));
			}
		});
	};
	scene.events.on('update', onUpdate);
	scene.events.once('shutdown', () => {
		closeDomWorldMap();
		scene.events.off('update', onUpdate);
		scene.input.keyboard.off('keydown-M', onKeyM);
		scene.input.keyboard.off('keydown-I', onKeyI);
		scene.input.keyboard.off('keydown-K', onKeyK);
	});

	return { minimapBg: bg, playerDot, toggleModal };
}

export function spawnPatrolMonsters(scene, zone, spots = []) {
	const list = (MONSTERS_BY_ZONE[zone] || []).filter((m) => !m.isBoss);
	const boss = (MONSTERS_BY_ZONE[zone] || []).find((m) => m.isBoss);
	if (!list.length || !spots.length) return [];

	const battle = scene.scene.get('BattleScene');
	const defeatedMap = battle?.game?.defeatedPatrols || {};
	const spawned = [];
	const keysToLoad = new Set();

	spots.forEach((sp, i) => {
		let m = list[(i * 3) % list.length];
		let group = [];
		if (sp.bossOnly && boss) {
			m = boss;
			const snake = list.find((x) => x.id === 'truc_lam_m4') || list[0];
			const plant = list.find((x) => x.id === 'truc_lam_m7') || list[1];
			group = zone === 'truc_lam' ? [boss, snake, plant] : [boss, list[0], list[1] || list[0]];
		} else if (Array.isArray(sp.monsterIds) && sp.monsterIds.length) {
			group = sp.monsterIds.map((id) => list.find((x) => x.id === id) || list[0]);
			m = group[0];
		} else if (zone === 'truc_lam') {
			const snake = list.find((x) => x.id === 'truc_lam_m4') || list[0];
			const plant = list.find((x) => x.id === 'truc_lam_m7') || list[1];
			if (i % 2 === 0) {
				m = snake;
				group = [snake, plant, snake];
			} else {
				m = plant;
				group = [plant, snake, plant];
			}
		} else {
			const m2 = list[(i * 3 + 1) % list.length];
			const m3 = list[(i * 3 + 2) % list.length];
			group = i % 2 === 0 ? [m, m2, m] : [m, m2, m3];
		}

		const patrolId = `${zone}_patrol_${i}`;
		const usePixelSheet = Boolean(m.pixelPath && m.pixelSize);
		const texKey = usePixelSheet
			? `pmob_${zone}_${m.pixelId}`
			: `mob_${(m.sprite || '').replace(/[^a-z0-9]/gi, '_')}`;

		if (!scene.textures.exists(texKey) && !keysToLoad.has(texKey)) {
			if (usePixelSheet) {
				scene.load.spritesheet(texKey, m.pixelPath, {
					frameWidth: m.pixelSize,
					frameHeight: m.pixelSize,
				});
			} else {
				scene.load.image(texKey, m.sprite);
			}
			keysToLoad.add(texKey);
		}
		spawned.push({ spot: sp, monster: m, group, patrolId, texKey, usePixelSheet });
	});

	const activeEntries = [];
	scene.activePatrolEntries = activeEntries;
	let triggering = false;

	const placeAll = () => {
		spawned.forEach(({ spot, monster, group, patrolId, texKey, usePixelSheet }, i) => {
			if (!scene.sys || !scene.textures.exists(texKey)) return;
			const isBoss = Boolean(monster.isBoss);
			const sh = addContactShadow(scene, spot.x, spot.y + 4, isBoss ? 98 : 62, isBoss ? 26 : 18, spot.y - 2);
			let spr;
			if (usePixelSheet) {
				spr = scene.add
					.sprite(spot.x, spot.y, texKey, 0)
					.setOrigin(0.5, 0.94)
					.setScale(isBoss ? 1.25 : 1.55)
					.setDepth(spot.y)
					.setInteractive({ useHandCursor: true });
				const animKey = `${texKey}_walk`;
				if (!scene.anims.exists(animKey)) {
					scene.anims.create({
						key: animKey,
						frames: scene.anims.generateFrameNumbers(texKey, { start: 0, end: 3 }),
						frameRate: isBoss ? 6 : 7,
						repeat: -1,
					});
				}
				spr.play(animKey);
			} else {
				spr = scene.add
					.image(spot.x, spot.y, texKey)
					.setOrigin(0.5, 0.94)
					.setScale(isBoss ? 0.68 : 0.48)
					.setDepth(spot.y)
					.setInteractive({ useHandCursor: true });
			}
			const labelText = group.length > 1 ? `⚔ ${monster.name} (×${group.length})` : `⚔ ${monster.name}`;
			const tag = scene.add
				.text(spot.x, spot.y - (isBoss ? 148 : 98), labelText, {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '11.5px',
					fontStyle: 'bold',
					color: isBoss ? '#fef08a' : '#fecaca',
					backgroundColor: 'rgba(27, 30, 43, 0.90)',
					padding: { x: 6, y: 2 },
				})
				.setOrigin(0.5)
				.setDepth(spot.y + 5)
				.setInteractive({ useHandCursor: true });

			const dxSpan = Math.abs(spot.patrolDx || 75);
			const entry = {
				spr, sh, tag, monster, group, patrolId, active: true,
				minX: spot.x - dxSpan,
				maxX: spot.x + dxSpan,
				dir: (spot.patrolDx || 75) >= 0 ? 1 : -1,
				speed: isBoss ? 36 : 48 + (i % 3) * 5,
				dustT: 0,
				isBoss,
			};
			spr.setFlipX(entry.dir < 0);
			activeEntries.push(entry);

			const respawnAt = defeatedMap[patrolId] || 0;
			if (respawnAt > Date.now()) {
				entry.active = false;
				spr.setVisible(false);
				sh.setVisible(false);
				tag.setVisible(false);
				scene.time.delayedCall(respawnAt - Date.now(), () => {
					if (!scene.sys?.isActive()) return;
					entry.active = true;
					spr.setVisible(true);
					sh.setVisible(true);
					tag.setVisible(true);
				});
			}

			const startSoloBattle = () => {
				if (triggering || !entry.active || scene.isTransitioning || scene.inBattle) return;
				triggering = true;
				scene.isTransitioning = true;
				scene.inBattle = true;
				scene.__disableFlyingSword?.();
				const returnPos = scene.player ? { x: scene.player.x, y: scene.player.y } : null;
				const safePos = ZONE_SAFE_SPAWN[scene.scene.key] || { x: 260, y: 1080 };
				// Hiệu ứng chuyển cảnh rõ giữa map pixel và trận HD
				scene.cameras.main.flash(180, 255, 244, 214);
				scene.cameras.main.zoomTo(1.18, 280);
				scene.cameras.main.fadeOut(280, 0, 0, 0);
				scene.cameras.main.once('camerafadeoutcomplete', () => {
					const originKey = scene.scene.key;
					const uiEl = document.getElementById('ui');
					if (uiEl) uiEl.style.display = '';
					scene.switchingMap = true;
					const mgr = battle?.scene || scene.scene;
					mgr.stop(originKey);
					if (battle?.cameras?.main) {
						battle.cameras.main.resetFX?.();
						battle.cameras.main.setAlpha?.(1);
					}
					if (mgr.isSleeping?.('BattleScene')) mgr.wake('BattleScene');
					else if (!mgr.isActive?.('BattleScene')) mgr.wake('BattleScene');
					mgr.bringToTop?.('BattleScene');
					setTimeout(() => {
						try {
							if (battle?.game?.startSoloMonster) {
								battle.game.startSoloMonster(monster, originKey, {
									group,
									patrolId,
									returnPos,
									safePos,
								});
							} else if (battle?.game?.backToLobby) {
								battle.game.backToLobby();
							}
						} catch (err) {
							console.error('[MapNavigation] Lỗi khởi động trận Solo:', err?.stack || err);
							battle?.game?.backToLobby?.();
						}
					}, 0);
				});
			};
			entry.trigger = startSoloBattle;
			spr.on('pointerdown', startSoloBattle);
			tag.on('pointerdown', startSoloBattle);
		});
	};

	ensureSprintDustTexture(scene);
	const onTouchUpdate = (_time, delta) => {
		const dt = Math.min(delta || 16, 50) / 1000;
		const heroLv = progress.getLevel ? progress.getLevel() : (progress.state?.level || 1);
		for (const e of activeEntries) {
			if (!e.active || !e.spr?.active) continue;
			if (!e.homeX) { e.homeX = e.spr.x; e.homeY = e.spr.y; }
			if (!e.alertTag && scene.add) {
				e.alertTag = scene.add.text(e.spr.x, e.spr.y - 68, '!', {
					fontSize: '18px', fontStyle: 'bold', color: '#ef4444', stroke: '#0f172a', strokeThickness: 3,
				}).setOrigin(0.5).setDepth(e.spr.y + 12).setVisible(false);
			}
			let chasing = false;
			let fleeing = false;
			if (!triggering && scene.player && !scene.isFlyingSword) {
				const dist = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, e.spr.x, e.spr.y);
				const leash = Phaser.Math.Distance.Between(e.homeX, e.homeY, e.spr.x, e.spr.y);
				if (dist <= 195 && leash <= 240) {
					const dx = scene.player.x - e.spr.x;
					const dy = scene.player.y - e.spr.y;
					const len = Math.max(1, Math.hypot(dx, dy));
					const tier = e.monster?.tier || 1;
					if (!e.isBoss && heroLv >= tier * 4 + 2) {
						fleeing = true;
						e.spr.x -= (dx / len) * e.speed * 1.15 * dt;
						e.spr.y -= (dy / len) * e.speed * 0.65 * dt;
						e.spr.setFlipX(dx > 0);
					} else {
						chasing = true;
						e.spr.x += (dx / len) * e.speed * 1.45 * dt;
						e.spr.y += (dy / len) * e.speed * 0.85 * dt;
						e.spr.setFlipX(dx < 0);
					}
				}
			}
			if (!chasing && !fleeing) {
				let nx = e.spr.x + e.dir * e.speed * dt;
				if (nx >= e.maxX) { nx = e.maxX; e.dir = -1; }
				else if (nx <= e.minX) { nx = e.minX; e.dir = 1; }
				e.spr.x = Math.round(nx);
				e.spr.setFlipX(e.dir < 0);
			}
			const rx = Math.round(e.spr.x);
			const ry = Math.round(e.spr.y);
			e.spr.setDepth(ry);
			e.sh.setPosition(rx, ry + 4);
			e.tag.setPosition(rx, ry - (e.isBoss ? 112 : 66));
			if (e.alertTag) {
				e.alertTag.setPosition(rx, ry - (e.isBoss ? 132 : 84))
					.setText(fleeing ? '💨' : '!')
					.setVisible(chasing || fleeing);
			}
			e.dustT += dt;
			if (e.spr.visible && e.dustT >= 0.42) {
				e.dustT = 0;
				const puff = scene.add.image(rx - e.dir * 8, ry - 2, 'sprint_dust_puff').setDepth(Math.max(4, ry - 3)).setAlpha(0.5).setScale(e.isBoss ? 0.9 : 0.6);
				scene.tweens.add({ targets: puff, y: ry - 10, alpha: 0, scale: 1.25, duration: 300, onComplete: () => puff.destroy() });
			}
			if (!triggering && scene.player) {
				const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, e.spr.x, e.spr.y);
				if (d < (e.isBoss ? 64 : 52)) {
					e.trigger();
					break;
				}
			}
		}
	};
	scene.events.on('update', onTouchUpdate);
	scene.events.once('shutdown', () => scene.events.off('update', onTouchUpdate));

	if (keysToLoad.size > 0) {
		safeQueueLoad(scene, placeAll);
	} else {
		placeAll();
	}
	return spawned;
}

// Helper nâng cấp cho toàn bộ NPC cũ & mới (spritesheet 4 khung strip4/walk4, di chuyển 4 hướng, Camera Culling),
// rương kho báu 4 khung lấp lánh (lưu localStorage) + hành động sinh hoạt theo vùng.
export function populateZoneNpcsAndSecrets(scene, { zoneKey, npcs = [], chests = [] } = {}) {
	const spriteKeys = new Set();
	const animNpcToLoad = [];
	const imgKeys = [];
	for (const n of npcs) {
		const baseImg = n.imgKey;
		const animCfg = baseImg ? SAMPLE_ASSETS.animatedNpcSheets?.[baseImg] : null;
		const wantsWalk = Array.isArray(n.patrol) && n.patrol.length >= 2;
		if (animCfg) {
			if (wantsWalk && animCfg.walkKey && animCfg.walkPath && !scene.textures.exists(animCfg.walkKey)) {
				animNpcToLoad.push({ key: animCfg.walkKey, path: animCfg.walkPath, fw: 64, fh: 64 });
			}
			if (!scene.textures.exists(animCfg.key)) {
				animNpcToLoad.push({ key: animCfg.key, path: animCfg.path, fw: animCfg.frameWidth || 64, fh: animCfg.frameHeight || 64 });
			}
		}
		if (baseImg && SAMPLE_ASSETS.npcStand?.[baseImg]) {
			if (!scene.textures.exists(baseImg)) imgKeys.push({ key: baseImg, path: SAMPLE_ASSETS.npcStand[baseImg] });
			continue;
		}
		const k = n.sheetKey || 'su_phu_sheet';
		if (!scene.textures.exists(k)) spriteKeys.add(k);
	}
	for (const c of chests) {
		const pCfg = c.imgKey ? SAMPLE_ASSETS.animatedPropSheets?.[c.imgKey] : null;
		if (pCfg && !scene.textures.exists(pCfg.key)) {
			animNpcToLoad.push({ key: pCfg.key, path: pCfg.path, fw: pCfg.frameWidth, fh: pCfg.frameHeight });
		}
		if (c.imgKey && SAMPLE_ASSETS.obstacles?.[c.imgKey] && !scene.textures.exists(c.imgKey)) {
			imgKeys.push({ key: c.imgKey, path: SAMPLE_ASSETS.obstacles[c.imgKey] });
		}
		if (c.openKey && SAMPLE_ASSETS.obstacles?.[c.openKey] && !scene.textures.exists(c.openKey)) {
			imgKeys.push({ key: c.openKey, path: SAMPLE_ASSETS.obstacles[c.openKey] });
		}
	}
	const cfgMap = {
		su_phu_sheet: SAMPLE_ASSETS.spritesheets.su_phu,
		thon_truong_sheet: SAMPLE_ASSETS.spritesheets.thon_truong,
		tieu_thuong_sheet: SAMPLE_ASSETS.spritesheets.tieu_thuong,
	};
	for (const k of spriteKeys) {
		const cfg = cfgMap[k];
		if (cfg) scene.load.spritesheet(cfg.key, cfg.path, { frameWidth: cfg.frameWidth, frameHeight: cfg.frameHeight });
	}
	const loadedKeys = new Set();
	for (const it of animNpcToLoad) {
		if (loadedKeys.has(it.key)) continue;
		loadedKeys.add(it.key);
		scene.load.spritesheet(it.key, it.path, { frameWidth: it.fw, frameHeight: it.fh });
	}
	for (const it of imgKeys) {
		if (loadedKeys.has(it.key)) continue;
		loadedKeys.add(it.key);
		scene.load.image(it.key, it.path);
	}

	const ensureWalk4Anims = (walkKey, fps = 7) => {
		const dirs = [['S', 0], ['E', 1], ['N', 2], ['W', 3]];
		for (const [d, row] of dirs) {
			const ak = `${walkKey}_${d}`;
			if (!scene.anims.exists(ak)) {
				scene.anims.create({
					key: ak,
					frames: scene.anims.generateFrameNumbers(walkKey, { start: row * 4, end: row * 4 + 3 }),
					frameRate: fps,
					repeat: -1,
				});
			}
		}
	};

	const npcEntries = [];
	const buildAll = () => {
		if (!scene.sys) return;
		const notify = (msg) => {
			if (scene.showNotice) scene.showNotice(msg);
			else if (scene.showBanner) scene.showBanner(msg);
			else if (scene.showToastBanner) scene.showToastBanner(msg);
		};
		for (const n of npcs) {
			const baseImg = n.imgKey;
			const animCfg = baseImg ? SAMPLE_ASSETS.animatedNpcSheets?.[baseImg] : null;
			const hasPatrol = Array.isArray(n.patrol) && n.patrol.length >= 2;
			const useWalk4 = Boolean(hasPatrol && animCfg?.walkKey && scene.textures.exists(animCfg.walkKey));
			const useStrip4 = Boolean(animCfg?.key && scene.textures.exists(animCfg.key));
			const useStandImg = Boolean(baseImg && scene.textures.exists(baseImg));
			const startX = hasPatrol ? n.patrol[0].x : n.x;
			const startY = hasPatrol ? n.patrol[0].y : n.y;
			const baseScale = n.scale || NPC_MAP_SCALE;
			const sh = addContactShadow(scene, startX, startY - 2, 44, 13, startY - 1);

			let spr;
			let idleAnimKey = null;
			let walkBaseKey = null;
			if (useWalk4) {
				walkBaseKey = animCfg.walkKey;
				ensureWalk4Anims(walkBaseKey, n.walkFps || 7);
				spr = scene.add.sprite(startX, startY, walkBaseKey, 0).setOrigin(0.5, 1).setScale(baseScale).setDepth(startY).setInteractive({ useHandCursor: true });
				if (useStrip4) {
					idleAnimKey = `${animCfg.key}_idle`;
					if (!scene.anims.exists(idleAnimKey)) {
						scene.anims.create({
							key: idleAnimKey,
							frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }),
							frameRate: animCfg.frameRate || 5,
							repeat: -1,
						});
					}
					spr.play(idleAnimKey);
				}
			} else if (useStrip4) {
				idleAnimKey = `${animCfg.key}_idle`;
				if (!scene.anims.exists(idleAnimKey)) {
					scene.anims.create({
						key: idleAnimKey,
						frames: scene.anims.generateFrameNumbers(animCfg.key, { start: 0, end: 3 }),
						frameRate: animCfg.frameRate || 5,
						repeat: -1,
					});
				}
				spr = scene.add.sprite(startX, startY, animCfg.key, 0).setOrigin(0.5, 1).setScale(baseScale).setFlipX(Boolean(n.flip)).setDepth(startY).setInteractive({ useHandCursor: true });
				spr.play(idleAnimKey);
			} else if (useStandImg) {
				spr = scene.add.image(startX, startY, baseImg).setOrigin(0.5, 1).setScale(baseScale).setFlipX(Boolean(n.flip)).setDepth(startY).setInteractive({ useHandCursor: true });
			} else {
				const tex = scene.textures.exists(n.sheetKey || 'su_phu_sheet') ? (n.sheetKey || 'su_phu_sheet') : 'su_phu_sheet';
				const frame = tex === 'su_phu_sheet' ? 0 : 2;
				spr = scene.add.sprite(startX, startY, tex, frame).setOrigin(0.5, 1).setScale(baseScale).setFlipX(Boolean(n.flip)).setDepth(startY).setInteractive({ useHandCursor: true });
				if (tex === 'su_phu_sheet' && scene.anims.exists('su_phu_idle')) spr.play('su_phu_idle');
			}

			const tag = scene.add
				.text(startX, startY - 108, n.name, {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '13px',
					fontStyle: 'bold',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(startY + 30)
				.setVisible(false);
			spr.on('pointerover', () => tag.setVisible(true));
			spr.on('pointerout', () => {
				if (scene.player && Phaser.Math.Distance.Between(scene.player.x, scene.player.y, spr.x, spr.y) > 150) tag.setVisible(false);
			});
			const trigger = () => {
				if (isAnyDomModalOpen() || wasModalClosedRecently()) return;
				if (n.event) {
					quests.recordEvent(n.event);
					scene.zoneHud?.refresh?.();
				}
				if (typeof n.onInteract === 'function') {
					n.onInteract(notify);
					return;
				}
				const dynText = scene.__getNpcDynamicDialog ? scene.__getNpcDynamicDialog(n) : (n.dialog || '');
				const rawText = String(dynText).replace(/^[^"“”]+:\s*/, '').replace(/^["“]|["”]$/g, '');
				const portrait = baseImg && SAMPLE_ASSETS.npcStand?.[baseImg]
					? { src: SAMPLE_ASSETS.npcStand[baseImg] }
					: undefined;
				openNpcDialogue({
					lines: [{ speaker: n.name, text: rawText || dynText, portrait }],
				});
			};
			spr.on('pointerdown', trigger);
			const inter = {
				id: n.id,
				x: startX,
				y: startY,
				radius: 98,
				label: `[E] ${n.name}`,
				prompt: `[E] hoặc Click: ${n.name}`,
				callback: trigger,
				onTrigger: trigger,
				target: spr,
			};
			if (scene.interactables) scene.interactables.push(inter);
			if (!scene.__npcEntries) scene.__npcEntries = npcEntries;
			npcEntries.push({
				id: n.id,
				name: n.name,
				group: n.group || null,
				x: startX,
				y: startY,
				spr,
				sh,
				tag,
				inter,
				baseScale,
				ph: startX * 0.01,
				action: n.action || 'idle',
				fxT: 0,
				idleAnimKey,
				walkBaseKey,
				useStrip4,
				patrol: hasPatrol ? n.patrol : null,
				wpIdx: hasPatrol ? 1 : 0,
				waitT: hasPatrol ? (n.pauseSec ?? 1.8) * 0.5 : 0,
				pauseSec: n.pauseSec ?? 2.2,
				speed: n.speed ?? 52,
				facing: 'S',
				baseFlip: Boolean(n.flip),
				greetCd: 0,
				greetText: n.greet || `[E] Chào đạo hữu!`,
			});
		}

		for (const c of chests) {
			const isOpened = storyProgress.isChestOpened(c.id);
			const useChestImg = Boolean(c.imgKey && (scene.textures.exists(c.imgKey) || SAMPLE_ASSETS.animatedPropSheets?.[c.imgKey]));
			if (isOpened) {
				if (c.openKey && scene.textures.exists(c.openKey)) {
					addContactShadow(scene, c.x, c.y - 2, 54, 15, c.y - 3);
					scene.add.image(c.x, c.y, c.openKey).setOrigin(0.5, 1).setScale(1.0).setDepth(c.y);
				}
				continue;
			}
			if (useChestImg) addContactShadow(scene, c.x, c.y - 2, 54, 15, c.y - 3);
			const animChest = c.imgKey ? createAnimatedProp(scene, c.x, c.y, c.imgKey, { scale: 1.0, depth: c.y }) : null;
			const spr = animChest
				? animChest.setInteractive({ useHandCursor: true })
				: scene.add.text(c.x, c.y - 10, c.icon || '📦', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(c.y).setInteractive({ useHandCursor: true });
			if (!animChest) registerWindFlora(scene, spr, { mode: 'bob', baseY: c.y - 10, amp: 5, freq: 2.2 });
			let opened = false;
			const open = () => {
				if (opened || isAnyDomModalOpen() || wasModalClosedRecently()) return;
				opened = true;
				storyProgress.markChestOpened(c.id);
				if (useChestImg && c.openKey && scene.textures.exists(c.openKey)) {
					spr.anims?.stop?.();
					spr.setTexture(c.openKey);
				} else {
					spr.destroy();
				}
				progress.reward(c.xp || 60, c.coins || 90);
				if (c.event) quests.recordEvent(c.event);
				scene.zoneHud?.refresh?.();
				notify(c.msg || `📦 Mở ${c.label}! +${c.coins || 90} 💎 · +${c.xp || 60} KN`);
			};
			spr.on('pointerdown', open);
			if (scene.interactables) {
				scene.interactables.push({
					id: c.id,
					x: c.x,
					y: c.y,
					radius: 82,
					label: `[E] ${c.label}`,
					prompt: `[E] hoặc Click: ${c.label}`,
					callback: open,
					onTrigger: open,
					target: spr,
				});
			}
		}
	};

	const ZONE_AMBIENT_CHATS = {
		son_mon: [
			['Hôm nay luyện sword nhé!', 'Sẵn sàng đối chiêu! ⚔'],
			['Đọc rõ scroll này chưa?', 'Ta nhớ rồi! ♪'],
			['Sân sạch, spirit sáng!', 'Quét tiếp nào! ...'],
			['Thử rèn iron blade mới?', 'Lửa đang đẹp lắm! !'],
		],
		truc_lam: [
			['Nhìn bamboo cao chưa kìa!', 'Gió thổi mát quá! ♪'],
			['Giữ kỹ herb tươi nhé!', 'Ta phơi nắng rồi! ...'],
			['Hôm nay câu được fish chưa?', 'Cắn câu rồi nè! !'],
			['Nghe đồn temple có bảo vật!', 'Cẩn thận quái độc! ?'],
		],
		tang_kinh_cac: [
			['Đọc kỹ scroll này nào!', 'Nghĩa rõ lắm rồi! ♪'],
			['Cẩn thận ngọn candle nhé.', 'Để ta canh lửa! ...'],
			['Chép xong chapter 3 chưa?', 'Sắp xong rồi! !'],
			['Có nghe whisper quanh kệ?', 'Chắc gió qua cửa! ?'],
		],
		tuyet_son: [
			['Nghe tiếng frost gió thổi!', 'Giữ ấm bên fire nhé! ...'],
			['Đàn yak về chuồng chưa?', 'Đủ cả đàn rồi! ♪'],
			['Nhớ mài sword trước đỉnh!', 'Chặn băng cực tốt! ⚔'],
			['Pha lê ice sáng rực kia!', 'Đẹp thật đấy! !'],
		],
		ma_vuc: [
			['Giữ vững truth trước flame!', 'Đừng để bị đảo nghĩa! ⚔'],
			['Thắp thêm torch giữ cổng!', 'Đang châm lửa rồi! !'],
			['Lò rèn forge nóng rực quá.', 'Rèn giáp kháng lửa! ...'],
			['Có thấy shadow di chuyển?', 'Cảnh giác cao độ! ?'],
		],
		thien_gioi: [
			['Mây cloud trắng quá!', 'Linh khí tràn đầy! ♪'],
			['Đào peach năm nay thơm!', 'Sắp chín rộ rồi! !'],
			['Ghi tên vào star scroll nhé.', 'Đã khắc vàng kim! ...'],
			['Thần dragon sắp tỉnh giấc!', 'Chuẩn bị ứng chiến! ⚔'],
		],
	};
	const chatPairs = ZONE_AMBIENT_CHATS[zoneKey] || ZONE_AMBIENT_CHATS.son_mon;
	let activeBubbles = 0;
	let nextChatCd = 4.2 + Math.random() * 2.5;
	let clashTimer = 0;
	const showBubble = (entry, text, dur = 2500) => {
		if (!entry?.spr?.active || activeBubbles >= 2) return;
		activeBubbles++;
		const b = scene.add
			.text(entry.spr.x, entry.spr.y - 118, text, {
				fontFamily: '"Segoe UI", sans-serif',
				fontSize: '11px',
				fontStyle: 'bold',
				color: '#1b1e2b',
				backgroundColor: 'rgba(254, 249, 195, 0.96)',
				padding: { x: 7, y: 3 },
			})
			.setOrigin(0.5, 1)
			.setDepth(entry.spr.y + 42)
			.setAlpha(0);
		scene.tweens.add({ targets: b, alpha: 1, y: entry.spr.y - 126, duration: 220, ease: 'Cubic.out' });
		scene.time.delayedCall(dur, () => {
			if (!b.active) { activeBubbles = Math.max(0, activeBubbles - 1); return; }
			scene.tweens.add({
				targets: b,
				alpha: 0,
				y: b.y - 10,
				duration: 280,
				onComplete: () => { b.destroy(); activeBubbles = Math.max(0, activeBubbles - 1); },
			});
		});
	};

	const onTick = (_t, delta) => {
		if (!scene.player) return;
		const cam = scene.cameras?.main;
		const v = cam?.worldView;
		const pad = 280;
		const now = performance.now();
		const dt = Math.min(delta || 16, 60) / 1000;

		// Phản hồi trò chuyện tự động giữa các cặp NPC gần nhau (6–12s, chỉ trong camera!)
		nextChatCd -= dt;
		if (nextChatCd <= 0 && activeBubbles === 0 && npcEntries.length >= 2) {
			nextChatCd = 6 + Math.random() * 6;
			const vis = npcEntries.filter((e) => e.spr?.active && e.spr.visible);
			let pair = null;
			for (let i = 0; i < vis.length && !pair; i++) {
				for (let j = i + 1; j < vis.length; j++) {
					const dist = Math.hypot(vis[i].spr.x - vis[j].spr.x, vis[i].spr.y - vis[j].spr.y);
					if (dist <= 165) { pair = [vis[i], vis[j]]; break; }
				}
			}
			if (pair) {
				const lines = chatPairs[Math.floor(Math.random() * chatPairs.length)];
				showBubble(pair[0], lines[0], 2500);
				scene.time.delayedCall(1450, () => {
					if (pair[1]?.spr?.active && pair[1].spr.visible) showBubble(pair[1], lines[1], 2300);
				});
			}
		}

		// Tia lửa giao kiếm giữa các cặp đối luyện (spar) đứng đối diện nhau!
		clashTimer -= dt;
		if (clashTimer <= 0) {
			clashTimer = 1.7;
			const sparrers = npcEntries.filter((e) => e.spr?.active && e.spr.visible && e.action === 'spar');
			for (let i = 0; i < sparrers.length; i++) {
				for (let j = i + 1; j < sparrers.length; j++) {
					const a = sparrers[i], b = sparrers[j];
					const dist = Math.hypot(a.spr.x - b.spr.x, a.spr.y - b.spr.y);
					if (dist <= 155) {
						const mx = (a.spr.x + b.spr.x) * 0.5;
						const my = (a.spr.y + b.spr.y) * 0.5 - 42;
						const flash = scene.add.star(mx, my, 4, 4, 12, 0xfef08a, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(my + 50);
						scene.tweens.add({ targets: flash, scale: 1.5, angle: 45, alpha: 0, duration: 240, onComplete: () => flash.destroy() });
					}
				}
			}
		}

		for (const e of npcEntries) {
			if (!e.spr?.active) continue;
			const inside = !v || (e.spr.x >= v.x - pad && e.spr.x <= v.x + v.width + pad && e.spr.y >= v.y - pad && e.spr.y <= v.y + v.height + pad);
			// Tạm dừng animation & ẩn khi ngoài camera (Camera Culling!)
			if (!inside && !e.patrol) {
				if (e.spr.visible) {
					e.spr.setVisible(false);
					e.sh?.setVisible(false);
					e.tag?.setVisible(false);
					e.spr.anims?.pause?.();
				}
				continue;
			}
			if (inside && !e.spr.visible) {
				e.spr.setVisible(true);
				e.sh?.setVisible(true);
				e.spr.anims?.resume?.();
			}

			const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, e.spr.x, e.spr.y);
			if (e.greetCd > 0) e.greetCd -= dt;
			// Phản ứng khi Kiếm Khách lại gần (<= 96px): tạm dừng & quay mặt về phía người chơi + chào ngắn!
			const playerNear = d <= 96;
			if (playerNear && !e.patrol) {
				e.spr.setFlipX(scene.player.x < e.spr.x);
			}
			if (playerNear && e.greetCd <= 0 && e.spr.visible && activeBubbles < 2) {
				e.greetCd = 9.5;
				showBubble(e, e.greetText, 1900);
			}
			let moving = false;
			if (e.patrol) {
				if (playerNear) {
					const pdx = scene.player.x - e.spr.x;
					const pdy = scene.player.y - e.spr.y;
					e.facing = Math.abs(pdx) > Math.abs(pdy) * 1.1 ? (pdx >= 0 ? 'E' : 'W') : (pdy >= 0 ? 'S' : 'N');
					e.spr.setFlipX(pdx < 0);
				} else if (e.waitT > 0) {
					e.waitT -= dt;
					e.facing = 'S';
				} else {
					const tgt = e.patrol[e.wpIdx];
					const dx = tgt.x - e.spr.x;
					const dy = tgt.y - e.spr.y;
					const dist = Math.hypot(dx, dy);
					if (dist <= 5) {
						e.spr.setPosition(tgt.x, tgt.y);
						e.wpIdx = (e.wpIdx + 1) % e.patrol.length;
						e.waitT = e.pauseSec;
						e.facing = 'S';
					} else {
						const step = Math.min(dist, e.speed * dt);
						e.spr.setPosition(e.spr.x + (dx / dist) * step, e.spr.y + (dy / dist) * step);
						e.facing = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'E' : 'W') : (dy >= 0 ? 'S' : 'N');
						moving = true;
					}
				}
				e.x = e.spr.x;
				e.y = e.spr.y;
				e.inter.x = e.x;
				e.inter.y = e.y;
				e.sh?.setPosition(e.x, e.y - 2).setDepth(e.y - 1);
				e.spr.setDepth(e.y);
				e.tag?.setPosition(e.x, e.y - 108).setDepth(e.y + 30);

				if (!inside) {
					if (e.spr.visible) {
						e.spr.setVisible(false);
						e.sh?.setVisible(false);
						e.tag?.setVisible(false);
						e.spr.anims?.pause?.();
					}
					continue;
				}
				if (moving && e.walkBaseKey) {
					const wk = `${e.walkBaseKey}_${e.facing}`;
					e.spr.setFlipX(false);
					if (e.spr.anims.currentAnim?.key !== wk || !e.spr.anims.isPlaying) e.spr.play(wk);
				} else if (e.idleAnimKey) {
					if (!playerNear) e.spr.setFlipX(e.baseFlip);
					if (e.spr.anims.currentAnim?.key !== e.idleAnimKey || !e.spr.anims.isPlaying) e.spr.play(e.idleAnimKey);
				}
			}

			e.tag?.setVisible(d <= 150);
			const p = now * 0.001 + e.ph;
			if (!moving && e.action === 'meditate') {
				e.spr.setScale(e.baseScale, e.baseScale + Math.sin(p * 2.1) * 0.03);
				e.fxT += dt;
				if (d <= 540 && e.fxT >= 1.25) {
					e.fxT = 0;
					const qiRing = scene.add.ellipse(e.x, e.y - 4, 34, 12, 0x38bdf8, 0).setStrokeStyle(1.8, 0x7dd3fc, 0.72).setDepth(e.y - 1);
					scene.tweens.add({ targets: qiRing, scaleX: 1.8, scaleY: 1.6, alpha: 0, duration: 920, onComplete: () => qiRing.destroy() });
					const qi = scene.add.circle(e.x + (Math.random() - 0.5) * 28, e.y - 36, 3.6, 0x7dd3fc, 0.85).setDepth(e.y + 4).setBlendMode(Phaser.BlendModes.ADD);
					scene.tweens.add({ targets: qi, y: e.y - 84, alpha: 0, scale: 0.3, duration: 1050, onComplete: () => qi.destroy() });
				}
			} else if (!moving && e.action === 'sweep') {
				e.spr.angle = Math.sin(p * 3.1) * 4.2;
				e.fxT += dt;
				if (d <= 540 && e.fxT >= 1.15 && scene.textures.exists('sprint_dust_puff')) {
					e.fxT = 0;
					const dust = scene.add.image(e.x + Math.sin(p * 3.1) * 14, e.y - 2, 'sprint_dust_puff').setDepth(e.y + 1).setAlpha(0.55).setScale(0.75);
					scene.tweens.add({ targets: dust, y: e.y - 16, alpha: 0, scale: 1.45, duration: 500, onComplete: () => dust.destroy() });
				}
			} else if (!moving && e.action === 'sit_read') {
				e.spr.setScale(e.baseScale, e.baseScale - Math.abs(Math.sin(p * 1.8)) * 0.028);
				e.fxT += dt;
				if (d <= 540 && e.fxT >= 1.55) {
					e.fxT = 0;
					const rune = scene.add.text(e.x + (Math.random() - 0.5) * 22, e.y - 82, Math.random() > 0.5 ? '✦' : '📜', { fontSize: '11px', color: '#fde68a' }).setOrigin(0.5).setDepth(e.y + 8).setAlpha(0.9);
					scene.tweens.add({ targets: rune, y: e.y - 114, alpha: 0, duration: 1050, onComplete: () => rune.destroy() });
				}
			} else if (!moving && e.action === 'spar') {
				const cyc = p % 2.2;
				const lunge = cyc < 0.36 ? Math.sin((cyc / 0.36) * Math.PI) * 9 : 0;
				e.spr.x = e.x + (e.spr.flipX ? -lunge : lunge);
				e.fxT += dt;
				if (d <= 540 && cyc > 0.14 && cyc < 0.28 && e.fxT >= 0.75) {
					e.fxT = 0;
					const sx = e.x + (e.spr.flipX ? -26 : 26);
					const slash = scene.add.arc(sx, e.y - 42, 18, e.spr.flipX ? 120 : -60, e.spr.flipX ? 240 : 60, false, 0x7dd3fc, 0).setStrokeStyle(3, 0xe0f2fe, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(e.y + 8);
					scene.tweens.add({ targets: slash, scale: 1.45, alpha: 0, duration: 240, onComplete: () => slash.destroy() });
				}
			} else if (!moving && e.action === 'forge_hammer') {
				const cyc = p % 1.8;
				e.spr.angle = cyc < 0.32 ? -5 : (cyc < 0.48 ? 6 : 0);
				e.fxT += dt;
				if (d <= 540 && cyc > 0.32 && cyc < 0.48 && e.fxT >= 0.48) {
					e.fxT = 0;
					for (let k = 0; k < 2; k++) {
						const spk = scene.add.circle(e.x + 12, e.y - 32, 3.2, k === 0 ? 0xfef08a : 0xf97316, 0.95).setDepth(e.y + 6).setBlendMode(Phaser.BlendModes.ADD);
						scene.tweens.add({ targets: spk, x: e.x + 26 + k * 14, y: e.y - 48 - k * 10, alpha: 0, duration: 300, onComplete: () => spk.destroy() });
					}
				}
			} else if (!moving && e.action === 'fish') {
				e.spr.angle = Math.sin(p * 1.4) * 2.2;
				e.fxT += dt;
				if (d <= 540 && e.fxT >= 1.6) {
					e.fxT = 0;
					const bx = e.x + (e.spr.flipX ? -38 : 38);
					const rip = scene.add.ellipse(bx, e.y + 4, 18, 6, 0xbae6fd, 0).setStrokeStyle(1.6, 0xe0f2fe, 0.72).setDepth(e.y - 2);
					scene.tweens.add({ targets: rip, scaleX: 2.3, scaleY: 2.0, alpha: 0, duration: 920, onComplete: () => rip.destroy() });
				}
			} else if (!moving && e.action === 'sell') {
				e.spr.setScale(e.baseScale, e.baseScale + Math.sin(p * 3.0) * 0.032);
				e.fxT += dt;
				if (d <= 540 && e.fxT >= 1.75) {
					e.fxT = 0;
					const coin = scene.add.circle(e.x + (Math.random() - 0.5) * 18, e.y - 78, 4, 0xfbbf24, 0.92).setStrokeStyle(1, 0x78350f, 1).setDepth(e.y + 8);
					scene.tweens.add({ targets: coin, y: e.y - 106, alpha: 0, scale: 0.7, duration: 760, onComplete: () => coin.destroy() });
				}
			} else if (!moving && !e.useStrip4 && !e.walkBaseKey) {
				e.spr.setScale(e.baseScale, e.baseScale + Math.sin(p * 2.6) * 0.02);
			}
		}
	};
	scene.events.on('update', onTick);
	scene.events.once('shutdown', () => scene.events.off('update', onTick));

	if (spriteKeys.size > 0 || loadedKeys.size > 0) safeQueueLoad(scene, buildAll);
	else buildAll();
}

const WF_BIOME_PALETTE = {
	son_mon: { cliff: 'ow_cliff_rock', rock: 'sm_flora_rock_lg', bank: 0x5c6b54, rim: 0x7c8570, deep: 0x1f6f9f, mid: 0x3b96c4, hi: 0xbae6fd },
	truc_lam: { cliff: 'var_cliff_bamboo_rock', rock: 'tl_flora_rock_lg', bank: 0x4e6642, rim: 0x6f8760, deep: 0x1e6b6b, mid: 0x37948d, hi: 0xcdf7ee },
	tang_kinh_cac: { cliff: 'var_cliff_moss_a', rock: 'lm_rockery', bank: 0x5b5245, rim: 0x807564, deep: 0x1d6870, mid: 0x359191, hi: 0xd1fae5 },
	tuyet_son: { cliff: 'ow_cliff_ice', rock: 'ts_flora_rock_lg', bank: 0x6b8299, rim: 0xa8c5dc, deep: 0x2b6f9c, mid: 0x67b3d8, hi: 0xe0f2fe },
	ma_vuc: { cliff: 'ow_cliff_lava', rock: 'lava_rock', bank: 0x362226, rim: 0x5e3430, deep: 0x991b1b, mid: 0xea580c, hi: 0xfde047 },
	thien_gioi: { cliff: 'ow_cliff_jade', rock: 'var_cliff_flower_rock', bank: 0x8fa3a3, rim: 0xd4af37, deep: 0x1e7e99, mid: 0x42b4c9, hi: 0xf0fdfa },
};

function pushWaterCollider(scene, cx, cy, hw, hh, colliderMode = 'center') {
	if (!scene.colliders) return;
	if (colliderMode === 'topleft') scene.colliders.push({ x: cx - hw, y: cy - hh, w: hw * 2, h: hh * 2, isWater: true });
	else scene.colliders.push({ x: cx, y: cy, hw, hh, isWater: true });
}

// Danh lam thắng cảnh thác nước TỰ NHIÊN: vách đá ôm lưng & 2 bên + hồ nước thật bờ đá rêu + va chạm isWater
export function addLivingWaterfall(scene, { x, y, texKey, scale = 1.25, foamColor = 0xe0f2fe, mistColor = 0xffffff, wide = false, zoneKey = 'son_mon', colliderMode = 'center', skipBasin = false } = {}) {
	if (!scene.textures.exists(texKey) && !SAMPLE_ASSETS.animatedPropSheets?.[texKey]) return null;
	if (!scene.cullables) scene.cullables = [];
	const pal = WF_BIOME_PALETTE[zoneKey] || WF_BIOME_PALETTE.son_mon;
	const dispW = wide ? Math.round(290 * scale) : Math.round(160 * scale);

	if (!skipBasin) {
		// 1. Vách đá tự nhiên ôm phía sau & hai bên thác
		const cliffKey = scene.textures.exists(pal.cliff) ? pal.cliff : (scene.textures.exists('ow_cliff_rock') ? 'ow_cliff_rock' : null);
		const rockKey = scene.textures.exists(pal.rock) ? pal.rock : (scene.textures.exists('sm_flora_rock_lg') ? 'sm_flora_rock_lg' : null);
		if (cliffKey) {
			const cBack = scene.add.image(x, y - 42 * scale, cliffKey).setOrigin(0.5, 1).setScale(1.32 * scale).setDepth(y - 16);
			const cLeft = scene.add.image(x - dispW * 0.44, y - 6 * scale, cliffKey).setOrigin(0.5, 1).setScale(0.95 * scale).setDepth(y - 8);
			const cRight = scene.add.image(x + dispW * 0.44, y - 6 * scale, cliffKey).setOrigin(0.5, 1).setScale(0.95 * scale).setFlipX(true).setDepth(y - 8);
			scene.cullables.push(cBack, cLeft, cRight);
		}
		if (rockKey) {
			for (const [rx, ry, rsc, fl] of [
				[x - dispW * 0.56, y + 36, 0.92 * scale, false],
				[x + dispW * 0.56, y + 36, 0.92 * scale, true],
				[x - dispW * 0.34, y + 92, 0.72 * scale, true],
				[x + dispW * 0.34, y + 92, 0.72 * scale, false],
			]) {
				const shR = addContactShadow(scene, rx, ry - 2, 68 * rsc, 16 * rsc, ry - 3);
				const rk = scene.add.image(rx, ry, rockKey).setOrigin(0.5, 1).setScale(rsc).setFlipX(fl).setDepth(ry);
				scene.cullables.push(shR, rk);
			}
		}

		// 2. Hồ nước tự nhiên có viền đá rêu ở chân thác (depth = 4, nằm DƯỚI nhân vật & dưới mặt thác!)
		const poolW = Math.round(dispW * 1.18);
		const poolH = Math.round(118 * scale);
		const poolY = y + Math.round(42 * scale);
		const basin = scene.add.graphics().setDepth(4);
		basin.fillStyle(pal.bank, 0.96);
		basin.fillEllipse(x, poolY, poolW + 34, poolH + 26);
		basin.fillStyle(pal.rim, 0.92);
		basin.fillEllipse(x, poolY, poolW + 18, poolH + 14);
		basin.fillStyle(pal.deep, 0.98);
		basin.fillEllipse(x, poolY, poolW, poolH);
		basin.fillStyle(pal.mid, 0.9);
		basin.fillEllipse(x, poolY + 4, poolW * 0.78, poolH * 0.72);
		basin.fillStyle(pal.hi, 0.42);
		basin.fillEllipse(x - 12, poolY - 6, poolW * 0.42, poolH * 0.32);
		scene.cullables.push(basin);

		// Va chạm cứng cho thác + hồ nước khi đi bộ thường (bay Ngự Kiếm [F] xuyên qua được!)
		pushWaterCollider(scene, x, y - 36 * scale, dispW * 0.46, 48 * scale, colliderMode);
		pushWaterCollider(scene, x, poolY, poolW * 0.44, poolH * 0.42, colliderMode);
	}

	const sh = addContactShadow(scene, x, y - 2, dispW * 0.96, (wide ? 38 : 28) * scale, y - 4);
	const spr = createAnimatedProp(scene, x, y, texKey, { scale, depth: y });
	scene.cullables.push(sh);

	// 3 dải nước chảy dọc liên tục trên thân thác
	const streamCount = wide ? 4 : 2;
	const streamSpan = wide ? 150 * scale : 58 * scale;
	for (let i = 0; i < streamCount; i++) {
		const sx = x - streamSpan * 0.5 + (streamCount === 1 ? 0 : (streamSpan * i) / (streamCount - 1));
		const ribbon = scene.add.rectangle(sx, y - 108 * scale, (wide ? 22 : 13) * scale, 52 * scale, foamColor, 0.20)
			.setBlendMode(Phaser.BlendModes.ADD)
			.setDepth(y + 1);
		scene.tweens.add({
			targets: ribbon,
			y: y - 22 * scale,
			alpha: 0.05,
			duration: 680 + i * 110,
			repeat: -1,
			ease: 'Linear',
		});
		scene.cullables.push(ribbon);
	}

	// Gợn sóng đồng tâm rộng ở chân thác
	for (let r = 0; r < 2; r++) {
		const ripple = scene.add.ellipse(x, y + 6, (wide ? 175 : 88) * scale, (wide ? 36 : 22) * scale, foamColor, 0.18)
			.setStrokeStyle(2, mistColor, 0.65)
			.setDepth(y + 1);
		scene.tweens.add({
			targets: ripple,
			scaleX: 1.32,
			scaleY: 1.25,
			alpha: 0.04,
			delay: r * 700,
			duration: 1450,
			repeat: -1,
			ease: 'Sine.out',
		});
		scene.cullables.push(ripple);
	}

	// Bọt trắng tung + sương mờ bay nhẹ (Camera Culling qua cullableEmitters)
	const texDot = 'wf_foam_dot';
	if (!scene.textures.exists(texDot)) {
		const g = scene.make.graphics({ add: false });
		g.fillStyle(0xffffff, 1);
		g.fillCircle(4, 4, 4);
		g.generateTexture(texDot, 8, 8);
		g.destroy();
	}
	const ps = scene.add.particles(texDot).setDepth(y + 2);
	const emFoam = ps.createEmitter({
		x: { min: x - streamSpan * 0.55, max: x + streamSpan * 0.55 },
		y: { min: y - (wide ? 148 : 96) * scale, max: y - 8 },
		speedY: { min: 52, max: 112 },
		speedX: { min: -18, max: 18 },
		lifespan: 720,
		frequency: wide ? 85 : 125,
		maxParticles: wide ? 24 : 14,
		scale: { start: wide ? 0.9 : 0.72, end: 0.2 },
		alpha: { start: 0.78, end: 0 },
		tint: [foamColor, mistColor],
	});
	const emMist = ps.createEmitter({
		x: { min: x - streamSpan * 0.7, max: x + streamSpan * 0.7 },
		y: y - 10,
		speedY: { min: -18, max: -6 },
		speedX: { min: -14, max: 14 },
		lifespan: 1400,
		frequency: wide ? 180 : 280,
		maxParticles: wide ? 10 : 6,
		scale: { start: wide ? 2.2 : 1.5, end: wide ? 3.2 : 2.1 },
		alpha: { start: 0.24, end: 0 },
		tint: mistColor,
	});
	registerCullableEmitter(scene, x, y, emFoam, 380);
	registerCullableEmitter(scene, x, y, emMist, 380);
	scene.events.once('shutdown', () => {
		emFoam?.stop?.();
		emMist?.stop?.();
		ps?.destroy?.();
	});
	return spr;
}

// Thác nước 3 tầng hùng vĩ có vách đá núi ôm trọn lưng & đổ vào hồ nước tự nhiên phía dưới
export function addThreeTierWaterfall(scene, { x, y, texKey = 'wf_grand_jade', scale = 1.0, zoneKey = 'son_mon', colliderMode = 'center' } = {}) {
	addLivingWaterfall(scene, { x: x - 14, y: y - 178 * scale, texKey, scale: scale * 0.76, foamColor: 0xe0f2fe, wide: true, zoneKey, colliderMode, skipBasin: true });
	addLivingWaterfall(scene, { x: x + 10, y: y - 88 * scale, texKey, scale: scale * 0.90, foamColor: 0xdff6ff, wide: true, zoneKey, colliderMode, skipBasin: true });
	return addLivingWaterfall(scene, { x, y, texKey, scale: scale * 1.05, foamColor: 0xe0f2fe, wide: true, zoneKey, colliderMode });
}

// Cổng dịch chuyển cổ trang lớn 4 khung có vòng xoáy linh quang, rune xoay nhẹ & nhãn gần (<= 160px)
export function addGrandPortal(scene, { x, y, texKey = 'portal_grand_jade', tint = 0x5ec8ff, scale = 0.96, label = '', prompt = '', radius = 120, colliderMode = 'center', onTrigger }) {
	const actualKey = (scene.textures.exists(texKey) || SAMPLE_ASSETS.animatedPropSheets?.[texKey]) ? texKey : 'portal_gate';
	const sh = addContactShadow(scene, x, y - 2, 168 * scale, 34 * scale, y - 4);
	const spr = createAnimatedProp(scene, x, y, actualKey, { scale, depth: y });
	if (spr) spr.setInteractive({ useHandCursor: true });
	const runeTex = ensureAncientRuneTexture(scene);
	const runeOuter = scene.add.image(x, y - 74 * scale, runeTex).setScale(0.76 * scale).setTint(tint).setAlpha(0.78).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 1);
	const runeInner = scene.add.image(x, y - 74 * scale, runeTex).setScale(0.46 * scale).setTint(0xffffff).setAlpha(0.62).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 1);
	scene.tweens.add({ targets: runeOuter, angle: 360, duration: 9000, repeat: -1 });
	scene.tweens.add({ targets: runeInner, angle: -360, duration: 5200, repeat: -1 });
	const rune = scene.add.circle(x, y - 74 * scale, 48 * scale, tint, 0.16).setStrokeStyle(2.5, tint, 0.88).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 1);
	scene.tweens.add({ targets: rune, scale: 1.18, alpha: 0.36, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
	addWarmGlow(scene, x, y - 74 * scale, 104 * scale, tint, 0.28);
	if (scene.anims.exists('sm_gate_circle')) {
		const mc = scene.add.sprite(x, y + 6, 'vfx_magic-circle-cast').setScale(0.95 * scale, 0.42 * scale).setAlpha(0.55).setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setDepth(12).play('sm_gate_circle');
		registerCullableAnim(scene, mc);
	}
	if (!scene.cullables) scene.cullables = [];
	scene.cullables.push(sh, rune, runeOuter, runeInner);
	if (colliderMode === 'topleft') scene.colliders?.push?.({ x: x - 46 * scale, y: y - 28, w: 92 * scale, h: 28 });
	else scene.colliders?.push?.({ x, y: y - 14, hw: 46 * scale, hh: 14 });
	if (scene.addInteractable) {
		scene.addInteractable({ id: `gportal_${x}_${y}`, x, y, radius, label, prompt, ringColor: tint, sprite: spr, onTrigger });
	} else {
		spr?.on?.('pointerdown', onTrigger);
		scene.interactables?.push?.({ target: spr, x, y, radius, label: prompt || label, prompt: prompt || label, callback: onTrigger, onTrigger });
	}
	return spr;
}

// Hệ thống 5 phân khu cho mỗi vùng: banner tên + mô tả (mờ sau 3s), bia tương tác từng phân khu, lưu visitedSubzones
// QUY CHUẨN: Đặt ĐÚNG 1 Bệ Truyền Tống (4 khung xoay rune) tại phân khu đầu tiên của mỗi vùng!
export function attachSubzoneSystem(scene, zoneKey) {
	const list = ZONE_SUBZONES[zoneKey] || [];
	if (!list.length) return;
	if (list[0]) storyProgress.markSubzoneVisited(list[0].id);

	const wrap = scene.add.container(640, 174).setScrollFactor(0).setDepth(9380).setAlpha(0);
	const bg = scene.add.rectangle(0, 0, 560, 60, 0x1B1E2B, 0.92).setStrokeStyle(2, 0xC9A24B, 0.96);
	const title = scene.add.text(0, -11, '', {
		fontFamily: '"Noto Serif", Georgia, serif',
		fontSize: '16.5px',
		fontStyle: 'bold',
		color: '#fde68a',
	}).setOrigin(0.5);
	const desc = scene.add.text(0, 13, '', {
		fontFamily: '"Segoe UI", sans-serif',
		fontSize: '12px',
		color: '#F6EFD9',
		wordWrap: { width: 528 },
		align: 'center',
	}).setOrigin(0.5);
	wrap.add([bg, title, desc]);

	let lastId = list[0]?.id || null;
	const showSubBanner = (sz) => {
		title.setText(`📍 ${sz.name} · ${sz.recLevel}`);
		desc.setText(sz.desc);
		scene.tweens.killTweensOf(wrap);
		wrap.setAlpha(0).setY(164);
		scene.tweens.add({ targets: wrap, alpha: 1, y: 174, duration: 260, ease: 'Cubic.out' });
		scene.tweens.add({ targets: wrap, alpha: 0, delay: 3000, duration: 500, ease: 'Cubic.in' });
	};

	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg);
		else if (scene.showBanner) scene.showBanner(msg);
		else if (scene.showToastBanner) scene.showToastBanner(msg);
	};

	const ensureQiDot = () => {
		if (scene.textures.exists('stele_qi_dot')) return 'stele_qi_dot';
		const g = scene.make.graphics({ add: false });
		g.fillStyle(0x7dd3fc, 1);
		g.fillCircle(3, 3, 3);
		g.generateTexture('stele_qi_dot', 6, 6);
		g.destroy();
		return 'stele_qi_dot';
	};

	// Đặt ĐÚNG 1 Bệ Truyền Tống ở phân khu đầu tiên (list[0]) + bia cổ ở cả 5 phân khu
	const placeSteles = () => {
		if (!scene.sys) return;
		const useSteleImg = scene.textures.exists('lm_stele_lore');
		const firstSz = list[0];
		if (firstSz?.teleport) {
			const wpX = firstSz.teleport.x;
			const wpY = firstSz.teleport.y;
			const pad = createAnimatedProp(scene, wpX, wpY, 'ow_waypoint_pad', { originX: 0.5, originY: 0.5, scale: 1.0, depth: 10 });
			const wpRuneKey = ensureAncientRuneTexture(scene);
			const wpOuter = scene.add.image(wpX, wpY, wpRuneKey).setScale(0.92, 0.52).setTint(0x38bdf8).setAlpha(0.75).setBlendMode(Phaser.BlendModes.ADD).setDepth(9);
			const wpInner = scene.add.image(wpX, wpY, wpRuneKey).setScale(0.56, 0.32).setTint(0xfef08a).setAlpha(0.68).setBlendMode(Phaser.BlendModes.ADD).setDepth(9);
			scene.tweens.add({ targets: wpOuter, angle: 360, duration: 8200, repeat: -1 });
			scene.tweens.add({ targets: wpInner, angle: -360, duration: 4800, repeat: -1 });
			if (scene.cullables) scene.cullables.push(wpOuter, wpInner);
			addWarmGlow(scene, wpX, wpY - 6, 86, 0x38bdf8, 0.28);
			const openWp = () => {
				if (scene.__openWorldMap) scene.__openWorldMap();
				else notify('✦ Nhấn [M] để mở Bản Đồ Lục Địa & dịch chuyển nhanh!');
			};
			if (pad) {
				pad.setInteractive({ useHandCursor: true });
				pad.on('pointerdown', openWp);
				if (scene.interactables) {
					scene.interactables.push({
						id: `waypoint_${zoneKey}`,
						x: wpX,
						y: wpY,
						radius: 96,
						label: '✦ Bệ Truyền Tống',
						prompt: '[E] hoặc Click: Bệ Truyền Tống — Dịch chuyển nhanh [M]',
						callback: openWp,
						onTrigger: openWp,
						target: pad,
					});
				}
			}
		}

		const qiTex = ensureQiDot();
		for (const sz of list) {
			if (!sz.stele) continue;
			const { x, y, title: stTitle, lines } = sz.stele;
			const sh = addContactShadow(scene, x, y - 2, 54, 15, y - 3);
			const spr = useSteleImg
				? scene.add.image(x, y, 'lm_stele_lore').setOrigin(0.5, 1).setScale(0.92).setDepth(y).setInteractive({ useHandCursor: true })
				: scene.add.text(x, y, '🪨', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(y).setInteractive({ useHandCursor: true });
			const trigger = () => notify(`📜 ${stTitle}: ${lines.join(' ')}`);
			spr.on('pointerdown', trigger);
			if (scene.cullables) scene.cullables.push(sh, spr);
			// Hạt linh khí bay quanh bia cổ (Camera Culling!)
			const ps = scene.add.particles(qiTex).setDepth(y + 3);
			const em = ps.createEmitter({
				x: { min: x - 26, max: x + 26 },
				y: { min: y - 70, max: y - 16 },
				speedY: { min: -18, max: -7 },
				speedX: { min: -6, max: 6 },
				lifespan: 1400,
				frequency: 420,
				maxParticles: 6,
				scale: { start: 0.9, end: 0.2 },
				alpha: { start: 0.72, end: 0 },
				tint: [0x7dd3fc, 0xfef08a],
			});
			registerCullableEmitter(scene, x, y, em, 320);
			scene.events.once('shutdown', () => { em?.stop?.(); ps?.destroy?.(); });
			if (scene.interactables) {
				scene.interactables.push({
					id: `stele_${sz.id}`,
					x,
					y,
					radius: 92,
					label: `[E] ${stTitle}`,
					prompt: `[E] hoặc Click: Đọc ${stTitle}`,
					callback: trigger,
					onTrigger: trigger,
					target: spr,
				});
			}
		}
	};
	const loadExtra = [];
	if (!scene.textures.exists('lm_stele_lore') && SAMPLE_ASSETS.obstacles.lm_stele_lore) {
		scene.load.image('lm_stele_lore', SAMPLE_ASSETS.obstacles.lm_stele_lore);
		loadExtra.push('lm_stele_lore');
	}
	if (!scene.textures.exists('ow_waypoint_pad') && SAMPLE_ASSETS.obstacles.ow_waypoint_pad) {
		scene.load.image('ow_waypoint_pad', SAMPLE_ASSETS.obstacles.ow_waypoint_pad);
		loadExtra.push('ow_waypoint_pad');
	}
	const wpAnim = SAMPLE_ASSETS.animatedPropSheets?.ow_waypoint_pad;
	if (wpAnim && !scene.textures.exists(wpAnim.key)) {
		scene.load.spritesheet(wpAnim.key, wpAnim.path, { frameWidth: wpAnim.frameWidth, frameHeight: wpAnim.frameHeight });
		loadExtra.push(wpAnim.key);
	}
	if (loadExtra.length) safeQueueLoad(scene, placeSteles);
	else placeSteles();

	const checkSubzone = (force = false) => {
		if (!scene.player) return;
		const cur = findSubzoneAt(zoneKey, scene.player.x, scene.player.y);
		if (!cur) return;
		if (force || cur.id !== lastId) {
			lastId = cur.id;
			const firstVisit = !storyProgress.isSubzoneVisited(cur.id);
			storyProgress.markSubzoneVisited(cur.id);
			showSubBanner(cur);
			if (firstVisit && cur.teleport) {
				scene.cameras?.main?.flash?.(120, 125, 211, 252);
			}
		}
		// 2.10. Tự kích hoạt điểm dịch chuyển khi người chơi lại gần <= 140px
		if (cur.teleport) {
			const dWp = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, cur.teleport.x, cur.teleport.y);
			if (dWp <= 140 && !storyProgress.isWaypointUnlocked(cur.id)) {
				storyProgress.unlockWaypoint(cur.id);
				storyProgress.unlockWaypoint(zoneKey);
				const burst = scene.add.circle(cur.teleport.x, cur.teleport.y, 26, 0x38bdf8, 0.35).setStrokeStyle(3, 0xfde047, 0.95).setBlendMode(Phaser.BlendModes.ADD).setDepth(18);
				scene.tweens.add({ targets: burst, scale: 3.4, alpha: 0, duration: 760, ease: 'Cubic.out', onComplete: () => burst.destroy() });
				notify(`✦ Đã mở khóa điểm dịch chuyển: ${cur.name}`);
			}
		}
	};
	scene.__forceSubzoneCheck = () => checkSubzone(true);
	let acc = 0;
	const onTick = (_t, delta) => {
		acc += delta || 16;
		if (acc < 260) return;
		acc = 0;
		checkSubzone(false);
	};
	scene.events.on('update', onTick);
	scene.events.once('shutdown', () => scene.events.off('update', onTick));
	scene.time.delayedCall(600, () => checkSubzone(false));
}

// Gắn trọn bộ công trình mới, cầu nội khu, chi tiết sống trên mái, Linh Thảo giữa các phân khu và NPC mới của 1 vùng
export function spawnZoneBuildingsAndExpansion(scene, zoneKey, { colliderMode = 'center', onHerbCollect = null } = {}) {
	const data = WORLD_EXPANSION[zoneKey];
	if (!data) return;
	if (!scene.spatialGuard) scene.spatialGuard = new SpatialGuard();

	// Đặt trước vùng an toàn cho Bệ Truyền Tống & bia đá để không vật thể nào chạm vào
	for (const s of ZONE_SUBZONES[zoneKey] || []) {
		if (s.teleport) scene.spatialGuard.reserve(s.teleport.x, s.teleport.y, 120, `tp_${s.id}`);
		if (s.stele) scene.spatialGuard.reserve(s.stele.x, s.stele.y, 65, `st_${s.id}`);
	}

	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg);
		else if (scene.showBanner) scene.showBanner(msg);
		else if (scene.showToastBanner) scene.showToastBanner(msg);
	};

	// Cầu nội khu (cầu đá vòm Sơn Môn, cầu hành lang hồ sen Tàng Kinh Các, cầu mây Thiên Giới...)
	for (const br of data.bridges || []) {
		if (!scene.textures.exists(br.key)) continue;
		const spr = scene.add.image(br.x, br.y, br.key).setOrigin(0.5, 0.5).setScale(br.scale || 1.15).setDepth(br.depth ?? 9);
		if (scene.cullables) scene.cullables.push(spr);
		scene.spatialGuard.reserve(br.x, br.y, br.r || 175, br.id || 'bridge');
	}

	const blds = data.buildings || [];
	for (const b of blds) {
		if (b.existing) {
			attachBuildingLivingDetails(scene, b);
			continue;
		}
		if (!scene.textures.exists(b.key)) continue;
		const sc = b.scale || 1;
		const hw = b.hw || 72;
		const hh = b.hh || 28;
		const sh = addContactShadow(scene, b.x, b.y - 2, b.shW || hw * 2.4, Math.max(20, hh * 1.15), (b.depth ?? b.y) - 3);
		const spr = createAnimatedProp(scene, b.x, b.y, b.key, { scale: sc, flipX: Boolean(b.flip), depth: b.depth ?? b.y });
		if (spr && b.tint != null && spr.setTint) spr.setTint(b.tint);
		if (scene.cullables) scene.cullables.push(sh);
		if (b.solid !== false && scene.colliders) {
			if (colliderMode === 'topleft') scene.colliders.push({ x: b.x - hw, y: b.y - hh * 2, w: hw * 2, h: hh * 2 });
			else scene.colliders.push({ x: b.x, y: b.y - Math.round(hh * 0.4), hw, hh });
		}
		attachBuildingLivingDetails(scene, b);
		if (spr && (b.dialog || b.label)) {
			const CRAFT_BUILDING_TABS = {
				sm_forge_hall: 'weapon',
				sm_pill_shop: 'alchemy',
				tl_doc_stilt: 'alchemy',
				tk_ink_shop: 'armor',
				ts_lodge_med: 'alchemy',
				mv_smithy: 'weapon',
				tg_cloud_tea: 'artifact',
			};
			const trigger = () => {
				if (isAnyDomModalOpen() || wasModalClosedRecently()) return;
				if (CRAFT_BUILDING_TABS[b.id] && scene.__openCraftingModal) {
					scene.__openCraftingModal(CRAFT_BUILDING_TABS[b.id]);
					return;
				}
				if (b.dialog) openNpcDialogue({ lines: [{ speaker: b.label || b.id, text: b.dialog }] });
				else notify(`🏯 ${b.label}`);
			};
			spr.setInteractive({ useHandCursor: true });
			spr.on('pointerdown', trigger);
			if (scene.interactables && b.interactable !== false) {
				scene.interactables.push({
					id: b.id,
					x: b.x,
					y: b.y,
					radius: Math.max(95, hw + 24),
					label: `[E] ${b.label}`,
					prompt: `[E] hoặc Click: ${b.label}`,
					callback: trigger,
					onTrigger: trigger,
					target: spr,
				});
			}
		}
	}

	// Linh Thảo rải ở khoảng giữa các phân khu (dùng unified windFlora bob + Camera Culling)
	const herbs = data.corridorHerbs || [];
	for (const hb of herbs) {
		const hk = hb.key || 'spirit_herb';
		if (!scene.textures.exists(hk)) continue;
		const spr = scene.add.image(hb.x, hb.y, hk).setOrigin(0.5, 1).setScale(hb.scale || 1.0).setDepth(hb.y).setInteractive({ useHandCursor: true });
		if (!scene.cullables) scene.cullables = [];
		scene.cullables.push(spr);
		registerWindFlora(scene, spr, { mode: 'bob', baseY: hb.y, amp: 4, freq: 2.0 });
		let collected = false;
		const pick = () => {
			if (collected || isAnyDomModalOpen() || wasModalClosedRecently()) return;
			collected = true;
			spr.destroy();
			progress.reward(hb.xp || 10, hb.coins || 10);
			if (onHerbCollect) onHerbCollect(hb);
			else {
				scene.zoneHud?.refresh?.();
				notify(`🌿 Đã hái ${hb.label || 'Linh Thảo'}! +${hb.xp || 10} KN · +${hb.coins || 10} 💎`);
			}
		};
		spr.on('pointerdown', pick);
		if (scene.interactables) {
			scene.interactables.push({
				id: hb.id,
				x: hb.x,
				y: hb.y,
				radius: 76,
				label: `[E] ${hb.label || 'Linh Thảo'}`,
				prompt: `[E] hoặc Click: Thu thập ${hb.label || 'Linh Thảo'}`,
				callback: pick,
				onTrigger: pick,
				target: spr,
			});
		}
	}

	// Toàn bộ NPC mới (bám cửa nhà, mép chợ, cầu & trục đường chính)
	if (data.addedNpcs?.length) {
		populateZoneNpcsAndSecrets(scene, { zoneKey, npcs: data.addedNpcs });
	}

	// Áp dụng quy luật trang trí sân chữ nhật đối xứng, hàng rào mép sân & cây đóng khung
	decorateCourtyardFramework(scene, zoneKey);

	// Tích hợp trọn bộ hệ thống thế giới mở 2.1–2.8 (hồ nước/đường tắt/hang, 8 điểm khám phá, tài nguyên, lịch NPC)
	attachOpenWorldSystems(scene, zoneKey, scene.spatialGuard);
}
