import Phaser from 'phaser';
import { SAMPLE_ASSETS } from '../assetsManifest.js';
import { ZONE_BANNERS } from '../storyData.js';
import { ZONE_SUBZONES, findSubzoneAt, ESTATE_MINIMAP_BOUNDS, getZoneRoads, getZoneRivers } from '../data/subzones.js';
import { WORLD_EXPANSION } from '../data/worldExpansion.js';
import quests from '../quests.js';
import leitner from '../leitner.js';
import progress from '../progress.js';
import audio from '../audio.js';
import equipment from '../equipment.js';
import academy from '../academy.js';
import cultivation from '../cultivation.js';
import { openCultivatorProfileModal } from '../ui/cultivatorProfileModal.js';
import { openTowerModal } from '../ui/towerModal.js';
import { evaluateZoneGate } from '../world/progressionGates.js';
import { getWildsKeyForHub } from '../world/wildsBlueprints.js';
import { getZoneMapBlocks } from '../data/mapBlocks.js';
import pets, { computeMountedSpeed } from '../pets.js';
import { findNearestWalkable } from './walkMask.js';
import { storyProgress } from '../ui/cutscenes.js';
import { openNpcDialogue } from '../ui/npcDialogue.js';
import { openCraftingModal } from '../ui/craftingModal.js';
import { renderAchievementsModal, renderQuestsModal, renderShortcutsModal } from '../ui/settingsAndQuests.js';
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
	scene.isMountedPet = pets.isMounted();
	scene.__isFlyingMount = false;
	scene.__mountLift = 0;
	scene.shiftKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
	scene.fKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
	scene.rKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
	scene.f3Key = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F3);
	scene.sprintMult = sprintMult;
	scene.swordMult = swordMult;
	scene.baseMoveSpeed = baseSpeed;
	scene.getMoveSpeed = () => {
		const pet = pets.getActivePetDef();
		if (scene.isFlyingSword) return Math.round(baseSpeed * swordMult * (pet?.flyMult || 1));
		const hold = Boolean(scene.shiftKey?.isDown);
		const isSprinting = Boolean(hold || scene.isSprintingToggle);
		if (scene.isMountedPet && pet) {
			return computeMountedSpeed(baseSpeed, pet, { isMounted: true, isSprinting, sprintMult });
		}
		return computeMountedSpeed(baseSpeed, pet, { isMounted: false, isSprinting, sprintMult });
	};
	window.__kktvCurrentScene = scene;
	attachCompanionPet(scene);
	attachAmbientLighting(scene);
	scene.isSprinting = () => Boolean(scene.shiftKey?.isDown || scene.isSprintingToggle || scene.isFlyingSword || scene.isMountedPet);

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
		if (scene.walkMask) {
			const safe = findNearestWalkable(scene.walkMask, scene.player.x, scene.player.y, 28, 8, 6);
			if (!scene.overlapsCollider(safe.x, safe.y)) {
				scene.player.setPosition(safe.x, safe.y);
				return;
			}
		}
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
	const toggleMountPet = (forceState = null) => {
		const next = forceState === null ? !scene.isMountedPet : Boolean(forceState);
		scene.isMountedPet = next;
		pets.setMounted(next);
		if (next) {
			if (scene.isFlyingSword) {
				scene.isFlyingSword = false;
				resetLandingVisuals();
			}
			scene.__refreshCompanionPet?.();
			const pet = pets.getActivePetDef();
			scene.__isFlyingMount = Boolean(pet?.flyMount);
			audio.item?.();
			scene.showNotice?.(`🐾 Đang cưỡi ${pet?.name || 'Linh Thú'} (${pet?.mountDesc || '+48% tốc độ'})!`);
		} else {
			scene.__isFlyingMount = false;
			scene.__mountLift = 0;
			if (scene.player) {
				const bsc = scene.__baseHeroScale ?? scene.player.scaleX;
				scene.player.setOrigin?.(0.5, 1);
				scene.player.setScale?.(bsc, bsc);
				scene.player.setAngle?.(0);
			}
			nudgeOffWaterIfNeeded();
			scene.showNotice?.('⬇ Đã xuống khỏi Linh Thú.');
		}
		syncButtons();
	};
	scene.__toggleMountPet = toggleMountPet;
	window.__kktvSyncMountState = () => {
		scene.isMountedPet = pets.isMounted();
		const pet = pets.getActivePetDef();
		scene.__isFlyingMount = Boolean(scene.isMountedPet && pet?.flyMount);
		if (scene.isMountedPet && scene.isFlyingSword) {
			scene.isFlyingSword = false;
			resetLandingVisuals();
		}
		if (!scene.isMountedPet && !scene.isFlyingSword && scene.player) {
			scene.__mountLift = 0;
			const bsc = scene.__baseHeroScale ?? scene.player.scaleX;
			scene.player.setOrigin?.(0.5, 1);
			scene.player.setScale?.(bsc, bsc);
			scene.player.setAngle?.(0);
		}
		scene.__refreshCompanionPet?.();
		syncButtons();
	};

	const toggleFlyingSword = () => {
		const next = !scene.isFlyingSword;
		scene.isFlyingSword = next;
		if (next && scene.isMountedPet) {
			scene.isMountedPet = false;
			scene.__isFlyingMount = false;
			scene.__mountLift = 0;
			pets.setMounted(false);
			if (scene.player) {
				const bsc = scene.__baseHeroScale ?? scene.player.scaleX;
				scene.player.setScale?.(bsc, bsc);
				scene.player.setAngle?.(0);
			}
		}
		window.__kktvOnboardAdvance?.('fly');
		if (!next) {
			nudgeOffWaterIfNeeded();
			resetLandingVisuals();
		}
		syncButtons();
	};
	scene.__toggleFlyingSword = toggleFlyingSword;
	scene.__disableFlyingSword = () => {
		scene.isFlyingSword = false;
		nudgeOffWaterIfNeeded();
		resetLandingVisuals();
		syncButtons();
	};

	// Thanh điều khiển gọn góc dưới phải (đủ chỗ cho 5 nút, không chồng đè)
	scene.add
		.rectangle(1264, 698, 620, 38, 0x141824, 0.92)
		.setStrokeStyle(1.6, 0xc9a24b, 0.92)
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9215);

	// Nút Cưỡi [R] + Ngự Kiếm [F] + Chạy [Shift] gọn cạnh nhau góc dưới phải
	const runBtn = scene.add
		.text(1258, 693, '🏃 Chạy [Shift]', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(31, 37, 56, 0.95)',
			padding: { x: 10, y: 6 },
			resolution: 2,
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });
	const swordBtn = scene.add
		.text(1140, 693, '⚔ Ngự Kiếm [F]', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#bae6fd',
			backgroundColor: 'rgba(31, 37, 56, 0.95)',
			padding: { x: 10, y: 6 },
			resolution: 2,
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });
	const mountBtn = scene.add
		.text(1008, 693, '🐾 Cưỡi [R]', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(31, 37, 56, 0.95)',
			padding: { x: 10, y: 6 },
			resolution: 2,
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });

	const syncButtons = () => {
		const spActive = Boolean(scene.shiftKey?.isDown || scene.isSprintingToggle);
		runBtn.setStyle({
			color: spActive && !scene.isFlyingSword ? '#1B1E2B' : '#F6EFD9',
			backgroundColor: spActive && !scene.isFlyingSword ? '#C9A24B' : 'rgba(31, 37, 56, 0.95)',
		});
		runBtn.setText(spActive && !scene.isFlyingSword ? '⚡ Đang chạy' : '🏃 Chạy [Shift]');

		const fw = Boolean(scene.isFlyingSword);
		swordBtn.setStyle({
			color: fw ? '#1B1E2B' : '#bae6fd',
			backgroundColor: fw ? '#7dd3fc' : 'rgba(31, 37, 56, 0.95)',
		});
		swordBtn.setText(fw ? '✨ Đang Bay [F]' : '⚔ Ngự Kiếm [F]');

		const mt = Boolean(scene.isMountedPet);
		mountBtn.setStyle({
			color: mt ? '#1B1E2B' : '#fde68a',
			backgroundColor: mt ? '#facc15' : 'rgba(31, 37, 56, 0.95)',
		});
		mountBtn.setText(mt ? '🐴 Đang Cưỡi [R]' : '🐾 Cưỡi [R]');
	};
	runBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		scene.isSprintingToggle = !scene.isSprintingToggle;
		syncButtons();
	});
	swordBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		toggleFlyingSword();
	});
	mountBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		toggleMountPet();
	});
	scene.input.keyboard.on('keydown-R', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		toggleMountPet();
	});
	syncButtons();

	// FPS + Max-Frame (ms) + Culling HUD (tắt mặc định ở production, nhấn [F3] để ẩn/hiện)
	let fpsVisible = Boolean(import.meta.env?.DEV);
	const fpsText = scene.add
		.text(16, 696, 'FPS: -- · Max: --ms [F3]', {
			fontFamily: '"Segoe UI", sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#86efac',
			backgroundColor: 'rgba(15, 23, 42, 0.90)',
			padding: { x: 10, y: 5 },
		})
		.setOrigin(0, 1)
		.setScrollFactor(0)
		.setDepth(9250)
		.setVisible(fpsVisible);

	// Zero-allocation Pool cho bụi chạy, tia sáng Ngự Kiếm & gợn sóng nước (M9 — KHÔNG gọi add/destroy trong update!)
	ensureSprintDustTexture(scene);
	let dustTimer = 0;
	let wakeTimer = 0;
	const freeDust = [];
	const freeMotes = [];
	const activeDust = [];
	const freeWakes = [];
	const activeWakes = [];
	for (let i = 0; i < 18; i++) {
		freeDust.push(scene.add.image(0, 0, 'sprint_dust_puff').setVisible(false));
		freeMotes.push(scene.add.image(0, 0, 'sprint_dust_puff').setVisible(false).setBlendMode(Phaser.BlendModes.ADD));
	}
	for (let i = 0; i < 4; i++) {
		freeWakes.push(scene.add.ellipse(0, 0, 24, 9, 0xe0f2fe, 0.14).setStrokeStyle(1.8, 0xe0f2fe, 0.78).setDepth(5).setVisible(false));
	}
	const spawnDust = (x, y, flying = false, angle = 0) => {
		const puff = freeDust.pop();
		if (puff) {
			puff.setPosition(x, y - (flying ? 4 : 2))
				.setDepth(flying ? Math.max(8, (scene.player?.depth || y) - 2) : Math.max(5, y - 4))
				.setTint(flying ? 0x7dd3fc : 0xffffff)
				.setBlendMode(flying ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
				.setAlpha(flying ? 0.88 : 0.62)
				.setScale(flying ? 1.2 : 0.72)
				.setVisible(true);
			activeDust.push({
				im: puff,
				pool: freeDust,
				vx: flying ? -Math.cos(angle) * 85 : 0,
				vy: flying ? -(Math.sin(angle) * 65 + 10) : -32,
				life: 0,
				maxLife: flying ? 0.36 : 0.28,
				sc0: flying ? 1.2 : 0.72,
				sc1: flying ? 1.75 : 1.35,
				a0: flying ? 0.88 : 0.62,
			});
		}
		if (flying) {
			const mote = freeMotes.pop();
			if (mote) {
				mote.setPosition(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 10)
					.setTint(Math.random() > 0.45 ? 0xfef08a : 0xa5f3fc)
					.setDepth(Math.max(8, (scene.player?.depth || y) - 1))
					.setScale(0.38)
					.setAlpha(0.95)
					.setVisible(true);
				activeDust.push({
					im: mote,
					pool: freeMotes,
					vx: -Math.cos(angle) * 95,
					vy: -Math.sin(angle) * 62 - 14,
					life: 0,
					maxLife: 0.40,
					sc0: 0.38,
					sc1: 0.14,
					a0: 0.95,
				});
			}
		}
	};
	const spawnWaterWake = (x, y) => {
		const ring = freeWakes.pop();
		if (!ring) return;
		ring.setPosition(x, y + 4).setScale(1).setAlpha(0.8).setVisible(true);
		activeWakes.push({ im: ring, life: 0, maxLife: 0.6 });
	};

	// Bộ đo hiệu năng 180 khung lăn (bỏ qua 1.2s warmup đầu scene)
	const frameTimes = new Float32Array(180);
	let ftIdx = 0;
	let ftCount = 0;
	let lastNow = performance.now();
	const sceneBootNow = lastNow;
	scene.__perfMetrics = { avgFps: 60, maxMs: 0, avgMs: 16.7, over50: 0, sampleCount: 0 };

	// Camera Culling tiết kiệm FPS (quét mỗi 120ms, chừa đệm 260px ngoài viewport)
	if (!scene.cullables) scene.cullables = [];
	if (!scene.cullableAnims) scene.cullableAnims = [];
	if (!scene.cullableEmitters) scene.cullableEmitters = [];
	if (!scene.windFlora) scene.windFlora = [];
	let cullAccum = 0;
	let fpsAccum = 0;
	let lastSprintState = false;
	const onPerfUpdate = (time, delta) => {
		const dt = Math.min(delta, 100);
		const dtSec = dt / 1000;
		const now = performance.now();
		const realFrameMs = now - lastNow;
		lastNow = now;
		if (now - sceneBootNow > 1200 && realFrameMs > 0 && realFrameMs < 500) {
			frameTimes[ftIdx] = realFrameMs;
			ftIdx = (ftIdx + 1) % frameTimes.length;
			if (ftCount < frameTimes.length) ftCount++;
		}

		// Cập nhật pooled dust/motes & water wakes (0 cấp phát GC!)
		for (let i = activeDust.length - 1; i >= 0; i--) {
			const d = activeDust[i];
			d.life += dtSec;
			if (d.life >= d.maxLife) {
				d.im.setVisible(false);
				d.pool.push(d.im);
				activeDust[i] = activeDust[activeDust.length - 1];
				activeDust.pop();
				continue;
			}
			const t = d.life / d.maxLife;
			d.im.x += d.vx * dtSec;
			d.im.y += d.vy * dtSec;
			d.im.setScale(d.sc0 + (d.sc1 - d.sc0) * t).setAlpha(d.a0 * (1 - t));
		}
		for (let i = activeWakes.length - 1; i >= 0; i--) {
			const w = activeWakes[i];
			w.life += dtSec;
			if (w.life >= w.maxLife) {
				w.im.setVisible(false);
				freeWakes.push(w.im);
				activeWakes[i] = activeWakes[activeWakes.length - 1];
				activeWakes.pop();
				continue;
			}
			const t = w.life / w.maxLife;
			w.im.setScale(1 + 1.6 * t, 1 + 1.1 * t).setAlpha(0.8 * (1 - t));
		}

		if (Phaser.Input.Keyboard.JustDown(scene.f3Key)) {
			fpsVisible = !fpsVisible;
			fpsText.setVisible(fpsVisible);
		}
		if (Phaser.Input.Keyboard.JustDown(scene.fKey)) {
			toggleFlyingSword();
		}
		fpsAccum += dt;
		if (fpsAccum >= 250) {
			fpsAccum = 0;
			let sum = 0;
			let maxMs = 0;
			let over50 = 0;
			for (let i = 0; i < ftCount; i++) {
				const v = frameTimes[i];
				sum += v;
				if (v > maxMs) maxMs = v;
				if (v > 50) over50++;
			}
			const avgMs = ftCount > 0 ? sum / ftCount : (1000 / Math.max(1, scene.game?.loop?.actualFps || 60));
			const avgFps = ftCount > 0 ? Math.min(120, Math.round(1000 / Math.max(1, avgMs))) : Math.round(scene.game?.loop?.actualFps || 0);
			scene.__perfMetrics = { avgFps, maxMs: Number(maxMs.toFixed(1)), avgMs: Number(avgMs.toFixed(1)), over50, sampleCount: ftCount };
			if (fpsVisible) {
				const cs = scene.__cullingStats;
				const cullTxt = cs ? ` · Cull: ${cs.culled}/${cs.total}` : '';
				const maxCol = avgFps >= 50 && maxMs <= 50 ? '#86efac' : avgFps >= 40 ? '#fde047' : '#fca5a5';
				fpsText.setText(`FPS: ${avgFps} · Max: ${maxMs.toFixed(1)}ms${cullTxt} [F3]`).setColor(maxCol);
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
			const list = scene.__scenicOwnsCulling ? [] : (scene.cullables || []);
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
		freeDust.forEach((p) => p?.destroy());
		freeMotes.forEach((p) => p?.destroy());
		activeDust.forEach((d) => d.im?.destroy());
		freeWakes.forEach((w) => w?.destroy());
		activeWakes.forEach((w) => w.im?.destroy());
		freeDust.length = 0;
		freeMotes.length = 0;
		activeDust.length = 0;
		freeWakes.length = 0;
		activeWakes.length = 0;
	});
	return { runBtn, swordBtn, fpsText };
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
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '13px',
			fontStyle: 'bold',
			color: '#fef3c7',
			backgroundColor: 'rgba(11, 18, 32, 0.86)',
			padding: { x: 11, y: 6 },
			resolution: 2,
		})
		.setScrollFactor(0)
		.setDepth(9200);

	// Badge nhắc ôn tập từ vựng đến hạn (Leitner SRS)
	const dueBtn = scene.add
		.text(280, 14, '', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#1b1e2b',
			backgroundColor: '#fde047',
			padding: { x: 9, y: 5 },
			resolution: 2,
		})
		.setScrollFactor(0)
		.setDepth(9201)
		.setVisible(false)
		.setInteractive({ useHandCursor: true });
	dueBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		if (typeof scene.exitPreview === 'function') {
			scene.exitPreview('daily');
			return;
		}
		const b = scene.scene.get('BattleScene');
		b?.game?.ui?.showDaily?.();
	});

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
		.text(cardX + 10, cardY + 7, '▾ Nhiệm vụ', {
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#fbbf24',
		})
		.setScrollFactor(0)
		.setDepth(9202)
		.setInteractive({ useHandCursor: true });

	const achBtn = scene.add
		.text(cardX + cardW - 10, cardY + 7, '🏆 Danh hiệu', {
			fontSize: '11px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(120,76,12,0.72)',
			padding: { x: 6, y: 2 },
		})
		.setOrigin(1, 0)
		.setScrollFactor(0)
		.setDepth(9203)
		.setInteractive({ useHandCursor: true });
	achBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		window.__kktvOpenModal?.('achievements');
	});

	const qBody = scene.add
		.text(cardX + 10, cardY + 28, '', {
			fontSize: '11px',
			color: '#e2e8f0',
			wordWrap: { width: cardW - 20 },
			lineSpacing: 3,
		})
		.setScrollFactor(0)
		.setDepth(9202);

	const qCompass = scene.add
		.text(cardX + 10, cardY + 62, '', {
			fontSize: '11px',
			fontStyle: 'bold',
			color: '#7dd3fc',
			wordWrap: { width: cardW - 20 },
		})
		.setScrollFactor(0)
		.setDepth(9202)
		.setInteractive({ useHandCursor: true });
	qCompass.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		if (scene.__questTarget?.mode === 'other_zone') {
			scene.__openWorldMap?.();
		}
	});

	// Badge Buff Tu Luyện Học Viện đang kích hoạt (10 phút)
	const buffPill = scene.add
		.text(440, 14, '', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#bbf7d0',
			backgroundColor: 'rgba(20, 83, 45, 0.88)',
			padding: { x: 9, y: 5 },
			resolution: 2,
		})
		.setScrollFactor(0)
		.setDepth(9201)
		.setVisible(false);

	const realmBtn = scene.add
		.text(16, 14, '🧘 Hồ Sơ [P]', {
			fontFamily: '"Segoe UI", system-ui, -apple-system, Arial, sans-serif',
			fontSize: '11.5px',
			fontStyle: 'bold',
			color: '#fde68a',
			backgroundColor: 'rgba(30, 41, 59, 0.90)',
			padding: { x: 9, y: 5 },
			resolution: 2,
		})
		.setScrollFactor(0)
		.setDepth(9201)
		.setInteractive({ useHandCursor: true });
	const openProfile = () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(200)) return;
		openCultivatorProfileModal({
			onRealmChanged: () => refresh(extraLine),
			onClose: () => { refresh(extraLine); restoreGameFocus(scene); },
		});
	};
	realmBtn.on('pointerdown', openProfile);
	const onKeyP = (ev) => {
		const tag = (ev?.target?.tagName || '').toUpperCase();
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
		if (isAnyDomModalOpen() || wasModalClosedRecently(200)) return;
		openProfile();
	};
	scene.input?.keyboard?.on?.('keydown-P', onKeyP);

	const onAcadBuffChanged = () => refresh(extraLine);
	const onRealmChangedHud = () => refresh(extraLine);
	if (typeof window !== 'undefined') {
		window.addEventListener('kktv:academy-buff-changed', onAcadBuffChanged);
		window.addEventListener('kktv:realm-changed', onRealmChangedHud);
	}
	scene.events?.once?.('shutdown', () => {
		scene.input?.keyboard?.off?.('keydown-P', onKeyP);
		if (typeof window !== 'undefined') {
			window.removeEventListener('kktv:academy-buff-changed', onAcadBuffChanged);
			window.removeEventListener('kktv:realm-changed', onRealmChangedHud);
		}
	});

	const refresh = (extra = '') => {
		const curRealm = cultivation.getCurrentRealm();
		topBar.setText(`${zoneName} · ✨ ${curRealm.name} (${curRealm.cefr}) · Cấp ${progress.level()} · 💎 ${progress.coins}${extra ? ' · ' + extra : ''}`);
		const dueCount = leitner.getDueCount?.() || 0;
		let nextRightX = topBar.x + Math.ceil(topBar.width) + 10;
		const btReady = cultivation.canAttemptBreakthrough({ level: progress.level(), wordsLearned: Object.keys(leitner.getAll?.() || {}).length }).ready;
		realmBtn.setText(btReady ? '⚡ ĐỘ KIẾP! [P]' : '🧘 Hồ Sơ [P]');
		realmBtn.setBackgroundColor(btReady ? 'rgba(180, 83, 9, 0.95)' : 'rgba(30, 41, 59, 0.90)');
		realmBtn.setPosition(nextRightX, topBar.y + 1);
		nextRightX += Math.ceil(realmBtn.width) + 8;
		if (dueCount > 0) {
			dueBtn.setText(`🔔 ${dueCount} từ cần ôn`);
			dueBtn.setPosition(nextRightX, topBar.y + 1);
			dueBtn.setVisible(true);
			nextRightX += Math.ceil(dueBtn.width) + 8;
		} else {
			dueBtn.setVisible(false);
		}
		const activeBuffs = academy.getActiveBuffs?.()?.list || [];
		if (activeBuffs.length) {
			buffPill.setText(`✨ ${activeBuffs.map((b) => b.icon).join(' ')} Buff (${activeBuffs.length}/4)`);
			buffPill.setPosition(nextRightX, topBar.y + 2);
			buffPill.setVisible(true);
		} else {
			buffPill.setVisible(false);
		}
		const q = quests.getZoneActiveQuest?.(zoneKey) || quests.getAll().find((x) => x.status === 'active' || x.status === 'available');
		if (!q) {
			qBody.setText('✓ Đã xong nhiệm vụ vùng này.');
		} else {
			const mark = q.status === 'ready' ? '? Trả Sư phụ' : q.status === 'available' ? '! Chưa nhận' : '★ Đang làm';
			qBody.setText(`${mark} · ${q.title}\n${q.desc}`);
		}
		qCompass.setPosition(cardX + 10, cardY + 30 + Math.ceil(qBody.height) + 4);
		const showCompassLine = !collapsed && Boolean(qCompass.text);
		qCompass.setVisible(showCompassLine);
		const compassH = showCompassLine ? Math.ceil(qCompass.height) + 6 : 0;
		const h = collapsed ? 30 : Math.max(76, Math.ceil(qBody.height) + 42 + compassH);
		cardBg.setSize(cardW, h);
		cardBg.updateDisplayOrigin?.();
		qBody.setVisible(!collapsed);
		qHead.setText(collapsed ? '▸ Nhiệm vụ' : '▾ Nhiệm vụ');
	};
	qHead.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		collapsed = !collapsed;
		refresh(extraLine);
	});
	refresh(extraLine);

	// Tự hiện banner cốt truyện khi vào vùng (fade-out sau ~2.9s)
	showZoneStoryBanner(scene, zoneKey);

	return {
		topBar,
		refresh,
		setCompassText: (txt) => {
			if (qCompass.text === txt) return;
			qCompass.setText(txt || '');
			const show = !collapsed && Boolean(txt);
			qCompass.setVisible(show);
			const compassH = show ? Math.ceil(qCompass.height) + 6 : 0;
			const h = collapsed ? 30 : Math.max(76, Math.ceil(qBody.height) + 42 + compassH);
			cardBg.setSize(cardW, h);
			cardBg.updateDisplayOrigin?.();
		},
	};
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

	// Chỉ hiển thị đôi cánh (canh) gắn sát vai/lưng nhân vật (nằm trước thú cưỡi, sau lưng nhân vật)
	const defs = layers?.canh?.icon
		? [{ slot: 'canh', dx: 0, dy: -44, scale: 0.92, depthOff: -0.22 }]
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
		const sync = (time = 0) => {
			const spPlayer = scene.player || sprite;
			if (!spPlayer || !spPlayer.active) return;
			if (scene.__heroAuraRing?.active) {
				scene.__heroAuraRing.setPosition(spPlayer.x, spPlayer.y - 2).setDepth(Math.max(4, spPlayer.y - 2));
			}
			if (!scene.__heroEqLayers) return;
			const fl = spPlayer.flipX ? -1 : 1;
			const lift = (scene.__flyLift || 0) + (scene.isMountedPet ? (scene.__mountLift || 0) : 0);
			const curSpd = Math.hypot(scene.__moveVx || 0, scene.__moveVy || 0);
			const moving = curSpd > 15 || Boolean(scene.isFlyingSword);
			const nowT = Number(time) || 0;
			const freq = scene.isFlyingSword ? 0.017 : (moving ? 0.013 : 0.005);
			const flap = Math.sin(nowT * freq);
			const flapAmpX = moving ? 0.15 : 0.07;
			const flapAmpY = moving ? 0.05 : 0.03;
			const bobY = flap * (moving ? -2.5 : -1.5);
			const flapAng = flap * (moving ? 4 : 1.5);
			const sitRatio = scene.isMountedPet ? 0.94 : 1.0;

			for (const l of scene.__heroEqLayers) {
				if (!l.sp?.active) continue;
				l.sp.setPosition(spPlayer.x + l.dx * fl, spPlayer.y + l.dy - lift + bobY)
					.setFlipX(Boolean(spPlayer.flipX))
					.setScale(l.scale * (1 + flap * flapAmpX), l.scale * sitRatio * (1 + flap * flapAmpY))
					.setAngle((spPlayer.angle || 0) + ((l.angle || 0) + flapAng) * fl)
					.setDepth(spPlayer.depth + l.depthOff);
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
		const animKey = `${state.def?.sheetKey}_anim`;
		const mounted = Boolean(scene.isMountedPet && !scene.isFlyingSword && state.def);

		if (mounted) {
			if (scene.__baseHeroScale == null) scene.__baseHeroScale = scene.player.scaleX;
			const baseSc = scene.__baseHeroScale;
			const def = state.def;
			const curSpd = Math.hypot(scene.__moveVx || 0, scene.__moveVy || 0);
			const moving = curSpd > 15;
			const isFlyM = Boolean(def.flyMount);
			const hoverY = isFlyM
				? Math.sin((time || 0) * 0.007) * 5 - 10
				: (moving ? Math.abs(Math.sin((time || 0) * 0.02)) * -4 : Math.sin((time || 0) * 0.0035) * 1.2);

			state.spr.setPosition(scene.player.x, scene.player.y + 4 + hoverY);
			state.spr.setFlipX(Boolean(scene.player.flipX));
			state.spr.setOrigin(0.5, 0.92);
			state.spr.setScale(def.mountScale || 1.6);
			state.spr.setDepth(scene.player.y - 0.35);

			// Dáng ngồi gọn trên lưng thú: thu nhẹ chiều cao chân & nghiêng nhẹ về hướng phi
			scene.player.setScale(baseSc * 1.03, baseSc * 0.90);
			scene.player.setAngle(moving ? (scene.player.flipX ? -4 : 4) : 0);
			const dispH = Math.max(40, scene.player.displayHeight || 58);
			const liftPx = Math.abs((def.riderOffsetY || -22) + hoverY);
			scene.__mountLift = liftPx;
			scene.player.setOrigin(0.5, 1 + liftPx / dispH);
			scene.player.setDepth(scene.player.y + 0.15);

			if (state.sh) state.sh.setPosition(scene.player.x, scene.player.y + 4).setScale(1.35, 1.15).setDepth(Math.max(3, scene.player.y - 2));
			if (state.cloud) {
				state.cloud.setVisible(isFlyM).setPosition(scene.player.x, scene.player.y + 6 + hoverY * 0.35).setScale(1.35, 1.1).setDepth(Math.max(3, scene.player.y - 1.5));
			}
			if (moving || isFlyM) {
				if (state.spr.anims.currentAnim?.key !== animKey || !state.spr.anims.isPlaying) state.spr.play(animKey);
				state.spr.anims.timeScale = isFlyM ? 1.15 : Phaser.Math.Clamp(curSpd / 255, 1.0, 1.9);
			} else {
				if (state.spr.anims.isPlaying) state.spr.anims.stop();
				state.spr.setFrame(0);
			}
			return;
		}

		// Chế độ chạy theo sau bình thường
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
		state.spr.anims.timeScale = 1;
		if (state.sh) state.sh.setPosition(state.spr.x, state.spr.y + 2).setScale(1, 1).setDepth(Math.max(3, state.spr.y - 2));
		if (state.cloud) {
			state.cloud.setVisible(Boolean(scene.isFlyingSword)).setPosition(state.spr.x, state.spr.y + 5 + hover * 0.4).setScale(1, 1).setDepth(Math.max(3, state.spr.y - 3));
		}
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
	LangKhoiDauScene: 'lang_khoi_dau',
	SonMonPreviewScene: 'son_mon',
	TrucLamScene: 'truc_lam',
	TangKinhCacScene: 'tang_kinh_cac',
	TuyetSonScene: 'tuyet_son',
	MaVucScene: 'ma_vuc',
	ThienGioiScene: 'thien_gioi',
};

const ZONE_ATMOSPHERE = {
	lang_khoi_dau: { wash: 0xfff3d4, washA: 0.08, mist: 0xfff7ed, mistA: 0.13, mote: [0xfde68a, 0xffb7cf], mode: 'drift_down' },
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

export function attachAmbientLighting(scene, zoneKeyOverride = null) {
	registerPhaserGame(scene?.game);
	const zoneKey = zoneKeyOverride || scene.__scenicZoneKey || SCENE_TO_ZONE[scene.scene?.key] || 'son_mon';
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
		.text(864, 693, TIME_PHASES[0].label, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#F6EFD9',
			backgroundColor: 'rgba(31, 37, 56, 0.95)',
			padding: { x: 10, y: 6 },
		})
		.setOrigin(1, 1)
		.setScrollFactor(0)
		.setDepth(9220)
		.setInteractive({ useHandCursor: true });

	const weatherBtn = scene.add
		.text(756, 693, WEATHER_META[weatherList[0]].label, {
			fontFamily: '"Noto Serif", Georgia, serif',
			fontSize: '12px',
			fontStyle: 'bold',
			color: '#bae6fd',
			backgroundColor: 'rgba(31, 37, 56, 0.95)',
			padding: { x: 10, y: 6 },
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
		const postFxActive = Boolean(scene.worldPostFX?.active);
		const rawAlpha = m.key === 'morning' ? atm.washA : m.alpha;
		const tunedAlpha = postFxActive && (m.key === 'sunset' || m.key === 'afternoon' || m.key === 'dusk' || m.key === 'night')
			? rawAlpha * 0.55
			: rawAlpha;
		overlay.setFillStyle(m.key === 'morning' ? atm.wash : m.wash, tunedAlpha);
		scene.worldPostFX?.setTimePhase?.(m.key);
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
	btn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		cycle();
	});
	weatherBtn.on('pointerdown', () => {
		if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return;
		cycleWeather();
	});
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
	{ key: 'LangKhoiDauScene', zone: 'lang_khoi_dau', icon: '🏡', name: 'Làng Khởi Đầu', recLevel: 'Cấp 1–5', resources: 'Thảo dược, Lúa gạo, Gỗ trúc', teaser: 'Ngôi làng yên bình đầu tiên trên hành trình.', unlockText: 'Đã mở sẵn', x: 146, y: 468, color: 0xfbbf24 },
	{ key: 'SonMonPreviewScene', zone: 'son_mon', icon: '⛩', name: 'Sơn Môn', recLevel: 'Cấp 5–10', resources: 'Đá mài, Tùng lộ', teaser: 'Võ đường & cầu treo trên đỉnh núi mây.', unlockText: 'Đã mở sẵn', x: 268, y: 248, color: 0xf59e0b },
	{ key: 'TrucLamScene', zone: 'truc_lam', icon: '🎋', name: 'Trúc Lâm', recLevel: 'Cấp 10–18', resources: 'Linh thảo, Gỗ linh', teaser: 'Rừng trúc sương mờ — ẩn giấu Bạch Hổ Linh Vương.', unlockText: 'Trúc Cơ (A2) / Chìa Khóa Bí Cảnh', x: 432, y: 492, color: 0x34d399 },
	{ key: 'TangKinhCacScene', zone: 'tang_kinh_cac', icon: '🌙', name: 'Hồ Nguyệt', recLevel: 'Cấp 18–26', resources: 'Thủy tinh, Ngọc nguyệt', teaser: 'Hồ trăng & Thủy Cung chìm dưới mặt nước.', unlockText: 'Hạ Boss Trúc Lâm', x: 598, y: 288, color: 0x38bdf8 },
	{ key: 'TuyetSonScene', zone: 'tuyet_son', icon: '❄️', name: 'Tuyết Sơn', recLevel: 'Cấp 26–36', resources: 'Hàn thiết, Băng tinh', teaser: 'Mỏ pha lê băng & hang Tuyết Quái Vương.', unlockText: 'Hạ Boss Hồ Nguyệt', x: 758, y: 178, color: 0x7dd3fc },
	{ key: 'MaVucScene', zone: 'ma_vuc', icon: '🔥', name: 'Ma Vực', recLevel: 'Cấp 36–48', resources: 'Ma tinh, Hồn thạch', teaser: 'Kết giới xanh giữa biển lửa dung nham.', unlockText: 'Hạ Boss Tuyết Sơn', x: 912, y: 496, color: 0xef4444 },
	{ key: 'ThienGioiScene', zone: 'thien_gioi', icon: '✨', name: 'Thần Giới', recLevel: 'Cấp 50+', resources: 'Thiên tinh, Cổ văn', teaser: 'Thiên cung trên mây & Cổ Ngữ Thần Long.', unlockText: 'Hạ Boss Ma Vực', x: 1038, y: 238, color: 0xfef08a },
];

export function isZoneUnlocked(zoneKey) {
	if (zoneKey === 'lang_khoi_dau' || zoneKey === 'son_mon') return true;
	try {
		const devUnlockAll = localStorage.getItem('kktv_unlock_all_dev') === '1';
		const meta = JSON.parse(localStorage.getItem('kktv_save_meta_v1') || '{}');
		const legacyUnlocked = meta.previousVersion === 1 && !localStorage.getItem('kktv_strict_fog_v1');
		const qRaw = localStorage.getItem('kktv_quests_v1') || '';
		const res = evaluateZoneGate(zoneKey, {
			realmIdx: cultivation.getCurrentRealm()?.idx || 0,
			level: progress.level(),
			questRaw: qRaw,
			devUnlockAll,
			legacyUnlocked,
		});
		if (res.unlocked) return true;
	} catch { /* ignore */ }
	return false;
}

export function getZoneGateStatus(zoneKey) {
	try {
		const devUnlockAll = localStorage.getItem('kktv_unlock_all_dev') === '1';
		const meta = JSON.parse(localStorage.getItem('kktv_save_meta_v1') || '{}');
		const legacyUnlocked = meta.previousVersion === 1 && !localStorage.getItem('kktv_strict_fog_v1');
		const qRaw = localStorage.getItem('kktv_quests_v1') || '';
		return evaluateZoneGate(zoneKey, {
			realmIdx: cultivation.getCurrentRealm()?.idx || 0,
			level: progress.level(),
			questRaw: qRaw,
			devUnlockAll,
			legacyUnlocked,
		});
	} catch {
		return { unlocked: true, shortText: 'Đã mở khóa' };
	}
}

export const ZONE_SAFE_SPAWN = {
	LangKhoiDauScene: { x: 1380, y: 1255 },
	SonMonPreviewScene: { x: 560, y: 1620 },
	TrucLamScene: { x: 480, y: 1200 },
	TangKinhCacScene: { x: 620, y: 1245 },
	TuyetSonScene: { x: 1720, y: 1340 },
	MaVucScene: { x: 600, y: 885 },
	ThienGioiScene: { x: 525, y: 1185 },
};


const ZONE_MM_TITLE = {
	LangKhoiDauScene: 'Làng Khởi Đầu',
	SonMonPreviewScene: 'Sơn Môn',
	TrucLamScene: 'Trúc Lâm',
	TangKinhCacScene: 'Hồ Nguyệt',
	TuyetSonScene: 'Tuyết Sơn',
	MaVucScene: 'Ma Vực',
	ThienGioiScene: 'Thần Giới',
};

export function attachMinimapAndWorldMap(scene, { worldW, worldH, portals = [], currentKey, features = [], viewBounds = ESTATE_MINIMAP_BOUNDS, mapTextureKey = null, layout = null }) {
	const mmW = layout ? 200 : 178;
	const mmH = layout ? 120 : 104;
	const mmX = 1260 - mmW;
	const mmY = 58;
	const vb = viewBounds || { x0: 0, y0: 0, x1: worldW, y1: worldH };
	const vbW = Math.max(1, vb.x1 - vb.x0);
	const vbH = Math.max(1, vb.y1 - vb.y0);
	const toMmX = (wx) => mmX + Phaser.Math.Clamp((wx - vb.x0) / vbW, 0.02, 0.98) * mmW;
	const toMmY = (wy) => mmY + Phaser.Math.Clamp((wy - vb.y0) / vbH, 0.04, 0.96) * mmH;
	const mmZoneMap = {
		LangKhoiDauScene: 'lang_khoi_dau',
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

	// Minimap chiến thuật 2D tỉ lệ chuẩn (địa hình, sông, cầu, quảng trường, khối kiến trúc, 4 Học Xá)
	const mmG = scene.add.graphics().setScrollFactor(0).setDepth(9151);
	if (layout?.renderMode === 'painted_scenic' && mapTextureKey && scene.textures.exists(mapTextureKey)) {
		scene.add.image(mmX, mmY, mapTextureKey).setOrigin(0, 0).setDisplaySize(mmW, mmH).setScrollFactor(0).setDepth(9150.5);
		for (const sh of layout.skillShrines || []) {
			scene.add
				.circle(toMmX(sh.x), toMmY(sh.y), 3.6, sh.color || 0xfde047, 0.98)
				.setStrokeStyle(1, 0x0f172a, 1)
				.setScrollFactor(0)
				.setDepth(9153);
		}
	} else if (layout) {
		const biomeGround = {
			village: 0x3b5e34,
			sect: 0x3e613b,
			bamboo: 0x264831,
			moon_lake: 0x23384d,
			snow: 0x9bb0c4,
			demon: 0x3b2222,
			celestial: 0x9ea58e,
		}[layout.biome] || 0x2d4a36;
		const waterCol = layout.biome === 'demon' ? 0xea580c : 0x2563eb;
		mmG.fillStyle(biomeGround, 0.96);
		mmG.fillRect(mmX + 1, mmY + 1, mmW - 2, mmH - 2);
		for (const cl of layout.cliffRects || []) {
			mmG.fillStyle(0x475569, 0.85);
			mmG.fillRect(toMmX(cl.x), toMmY(cl.y), Math.max(2, (cl.w / vbW) * mmW), Math.max(2, (cl.h / vbH) * mmH));
		}
		for (const wt of layout.waterRects || []) {
			mmG.fillStyle(waterCol, 0.9);
			mmG.fillRect(toMmX(wt.x), toMmY(wt.y), Math.max(2, (wt.w / vbW) * mmW), Math.max(2, (wt.h / vbH) * mmH));
		}
		for (const rd of layout.roads || []) {
			mmG.fillStyle(rd.style === 'stone' ? 0xb8b29e : 0xa08256, 0.88);
			mmG.fillRect(toMmX(rd.x), toMmY(rd.y), Math.max(2, (rd.w / vbW) * mmW), Math.max(2, (rd.h / vbH) * mmH));
		}
		for (const pl of layout.plazas || []) {
			mmG.fillStyle(pl.style === 'academy' ? 0xd9c28a : pl.style === 'arena' ? 0xa35d42 : 0xc7bfb0, 0.92);
			mmG.fillRect(toMmX(pl.x), toMmY(pl.y), Math.max(3, (pl.w / vbW) * mmW), Math.max(3, (pl.h / vbH) * mmH));
		}
		for (const br of layout.bridgeRects || []) {
			mmG.fillStyle(0xd99b52, 0.96);
			mmG.fillRect(toMmX(br.x), toMmY(br.y), Math.max(3, (br.w / vbW) * mmW), Math.max(3, (br.h / vbH) * mmH));
		}
		for (const b of layout.blocks || []) {
			if (!b.footprint) continue;
			mmG.fillStyle(0x1f2937, 0.85);
			mmG.fillRect(toMmX(b.x) - 1.5, toMmY(b.y) - 1.5, 3, 3);
		}
		for (const sh of layout.skillShrines || []) {
			scene.add
				.circle(toMmX(sh.x), toMmY(sh.y), 3.6, sh.color || 0xfde047, 0.98)
				.setStrokeStyle(1, 0x0f172a, 1)
				.setScrollFactor(0)
				.setDepth(9153);
		}
	} else if (mapTextureKey && scene.textures.exists(mapTextureKey)) {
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

	// Khung viewport camera hiện tại trên minimap 2D + chấm đỏ theo dõi quái tuần tra
	const camBox = scene.add
		.rectangle(mmX + mmW / 2, mmY + mmH / 2, (1280 / vbW) * mmW, (720 / vbH) * mmH, 0x000000, 0)
		.setStrokeStyle(1, 0xfef08a, 0.72)
		.setScrollFactor(0)
		.setDepth(9152.5)
		.setVisible(Boolean(layout));
	const mobDots = [];
	const playerDot = scene.add
		.circle(mmX + mmW / 2, mmY + mmH / 2, 4.2, 0x38bdf8, 1)
		.setStrokeStyle(1.4, 0xffffff, 1)
		.setScrollFactor(0)
		.setDepth(9154);

	// Khung menu Tiên Hiệp gọn gàng duy nhất ngay dưới Minimap (không để nút lơ lửng lung tung)
	const dockX = mmX;
	const dockY = mmY + mmH + 6;
	const dockW = mmW;
	const dockH = 136;
	scene.add
		.rectangle(dockX, dockY, dockW, dockH, 0x141824, 0.94)
		.setOrigin(0, 0)
		.setStrokeStyle(1.8, 0xc9a24b, 0.96)
		.setScrollFactor(0)
		.setDepth(9150);
	scene.add
		.rectangle(dockX + 2, dockY + 2, dockW - 4, dockH - 4, 0x000000, 0)
		.setOrigin(0, 0)
		.setStrokeStyle(1, 0xf3d37a, 0.25)
		.setScrollFactor(0)
		.setDepth(9151);

	const makeDockBtn = (x, y, w, h, label, { color = '#F6EFD9', bgCol = 0x1f2538, hoverBg = 0xc9a24b, border = 0x6b5c34, fontSize = '11px' } = {}) => {
		const r = scene.add
			.rectangle(x, y, w, h, bgCol, 0.96)
			.setOrigin(0, 0)
			.setStrokeStyle(1.2, border, 0.95)
			.setScrollFactor(0)
			.setDepth(9152)
			.setInteractive({ useHandCursor: true });
		const t = scene.add
			.text(x + w / 2, y + h / 2, label, {
				fontFamily: '"Noto Serif", Georgia, serif',
				fontSize,
				fontStyle: 'bold',
				color,
			})
			.setOrigin(0.5, 0.5)
			.setScrollFactor(0)
			.setDepth(9153);
		r.on('pointerover', () => { r.setFillStyle(hoverBg, 0.96).setStrokeStyle(1.4, 0xfef08a, 1); t.setColor('#1B1E2B'); });
		r.on('pointerout', () => { r.setFillStyle(bgCol, 0.96).setStrokeStyle(1.2, border, 0.95); t.setColor(color); });
		return r;
	};

	const halfW = Math.floor((dockW - 16) / 2);
	const col2X = dockX + 5 + halfW + 6;
	const rowH = 27;
	const mapBtn = makeDockBtn(dockX + 5, dockY + 6, halfW, rowH, '🗺 Bản đồ [M]', { color: '#fef08a', border: 0xc9a24b, fontSize: '10.5px' });
	const quickBag = makeDockBtn(col2X, dockY + 6, halfW, rowH, '🎒 Túi [I]', { color: '#fde68a', border: 0x8e7238, fontSize: '10.5px' });
	const quickSkill = makeDockBtn(dockX + 5, dockY + 38, halfW, rowH, '🌟 Kỹ năng [K]', { color: '#bae6fd', border: 0x3b6e8f, fontSize: '10.5px' });
	const quickCraft = makeDockBtn(col2X, dockY + 38, halfW, rowH, '⚒ Chế tạo [C]', { color: '#bbf7d0', border: 0x2d7a50, fontSize: '10.5px' });
	const quickParty = makeDockBtn(dockX + 5, dockY + 70, dockW - 10, 27, '👥 Đội hình & Nhân vật', { color: '#fef3c7', bgCol: 0x5b3410, border: 0xc9a24b, fontSize: '10.5px' });
	const quickTower = makeDockBtn(dockX + 5, dockY + 102, halfW, rowH, '🗼 Tháp [T]', { color: '#fef08a', bgCol: 0x2e1f47, border: 0xa855f7, fontSize: '10.5px' });
	const wildsBtnLabel = scene.scene?.key === 'WildsScene' ? '🏘 Về Thành' : '🌲 Hoang Dã';
	const quickWilds = makeDockBtn(col2X, dockY + 102, halfW, rowH, wildsBtnLabel, { color: '#bbf7d0', bgCol: 0x163827, border: 0x34d399, fontSize: '10.5px' });

	const openOverlayModal = (kind) => {
		if (kind === 'worldmap') { toggleModal(); return; }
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
		if (kind === 'achievements') {
			renderAchievementsModal(ui.root || document.body, () => {
				window.__kktvRefreshHeroTitle?.();
				scene.zoneHud?.refresh?.();
			}, { onClose: onDone });
		}
		if (kind === 'quests') {
			renderQuestsModal(ui.root || document.body, {
				onClose: onDone,
				onTitleChanged: () => {
					window.__kktvRefreshHeroTitle?.();
					scene.zoneHud?.refresh?.();
				},
			});
		}
		if (kind === 'shortcuts') {
			renderShortcutsModal(ui.root || document.body, { onClose: onDone });
		}
		if (kind === 'tower') {
			openTowerModal({
				onStartFloor: (floorCfg, activeRun) => {
					const bScene = scene.scene.get('BattleScene');
					if (!bScene?.game) return;
					audio.stopAmbient?.();
					const retKey = scene.scene.key;
					const retOpts = {
						returnPos: scene.player ? { x: Math.round(scene.player.x), y: Math.round(scene.player.y) } : null,
						wildsKey: scene.wildsKey || null,
					};
					scene.scene.sleep(retKey);
					const launch = () => bScene.game.startTowerFloor(floorCfg, activeRun, retKey, retOpts);
					if (bScene.runWhenAwake) bScene.runWhenAwake(launch);
					else {
						uiEl.style.display = '';
						scene.scene.wake('BattleScene');
						scene.scene.bringToTop('BattleScene');
						setTimeout(launch, 30);
					}
				},
				onClose: onDone,
			});
		}
	};
	window.__kktvOpenModal = openOverlayModal;
	const enterRegionWilds = () => {
		if (scene.isTransitioning) return;
		if (scene.scene.key === 'WildsScene') {
			scene.returnToHub?.();
			return;
		}
		const targetWildsKey = getWildsKeyForHub(zKey || 'lang_khoi_dau');
		scene.isTransitioning = true;
		scene.scene.stop(scene.scene.key);
		scene.scene.start('WildsScene', {
			wildsKey: targetWildsKey,
			returnScene: scene.scene.key,
			returnPos: scene.player ? { x: Math.round(scene.player.x), y: Math.round(scene.player.y) } : null,
		});
	};
	scene.__enterRegionWilds = enterRegionWilds;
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
	quickBag.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; openOverlayModal('bag'); });
	quickSkill.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; openOverlayModal('skill'); });
	quickParty.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; openOverlayModal('party'); });
	quickCraft.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; openOverlayModal('craft'); });
	quickTower.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; openOverlayModal('tower'); });
	quickWilds.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; enterRegionWilds(); });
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
	const onKeyH = (ev) => {
		if (guardTextInput(ev) || isAnyDomModalOpen()) return;
		openOverlayModal('shortcuts');
	};
	const onKeyT = (ev) => {
		if (guardTextInput(ev) || isAnyDomModalOpen()) return;
		openOverlayModal('tower');
	};
	scene.input.keyboard.on('keydown-I', onKeyI);
	scene.input.keyboard.on('keydown-K', onKeyK);
	scene.input.keyboard.on('keydown-C', onKeyC);
	scene.input.keyboard.on('keydown-H', onKeyH);
	scene.input.keyboard.on('keydown-T', onKeyT);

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
		window.__kktvOnboardAdvance?.('worldmap');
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
		header.innerHTML = `<div class="wm-title-pill">🗺️ Bản Đồ Lục Địa — 7 Thế Giới Cổ Ngữ</div>`;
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
		closeBtn.onclick = (ev) => { ev.stopPropagation(); closeDomWorldMap(); };
		sideHead.appendChild(closeBtn);
		sidePane.appendChild(sideHead);

		const legend = document.createElement('div');
		legend.className = 'wm-legend';
		legend.innerHTML = '<span>✦ Truyền tống</span><span>· 👹 Boss</span><span>· 📦 Bí mật</span><span>· 🌿 Tài nguyên</span>';
		sidePane.appendChild(legend);

		// Nhật ký Khám phá đồng bộ trực tiếp từ Scenic V3 (mapBlocks + storyProgress)
		let blkState = {};
		try { blkState = JSON.parse(localStorage.getItem('kktv_map_blocks_v1') || '{}') || {}; } catch { /* ignore */ }
		const zoneBlocks = getZoneMapBlocks(curZoneKey) || [];
		const chestsList = zoneBlocks.filter((b) => b.kind === 'chest');
		const stelesList = zoneBlocks.filter((b) => b.kind === 'stele');
		const resList = zoneBlocks.filter((b) => b.kind === 'ore' || b.kind === 'herb');
		const chestsDone = chestsList.filter((b) => blkState[b.id]?.opened || storyProgress.isChestOpened(b.id)).length;
		const runesDone = stelesList.filter((b) => blkState[b.id]?.readDate || storyProgress.isRuneSolved(b.id)).length;
		const resDone = resList.filter((b) => blkState[b.id]?.respawnAt || storyProgress.isResourceCollected(b.id)).length;
		const npcIds = Array.isArray(scene.__actionNpcIds) ? scene.__actionNpcIds : [];
		const npcsDone = npcIds.filter((id) => storyProgress.isNpcMet(id)).length;
		const logBox = document.createElement('div');
		logBox.style.cssText = 'margin:6px 0 8px;padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.72);border:1px solid rgba(201,162,75,0.45);font-size:11.5px;line-height:1.5;color:#fef3c7;';
		logBox.innerHTML = `<div style="font-weight:700;color:#7dd3fc;margin-bottom:2px;">📖 Nhật ký Khám phá</div>` +
			`📦 Rương: <b>${chestsDone}/${chestsList.length}</b> · 📜 Bia: <b>${runesDone}/${stelesList.length}</b><br>` +
			`🌿 Tài nguyên: <b>${resDone}/${resList.length}</b> · 🧑 NPC đã gặp: <b>${npcsDone}/${npcIds.length || npcsDone}</b>`;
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
						scene.worldCamJuice?.snapToTarget?.(wp.x, wp.y);
						scene.cameras?.main?.centerOn?.(wp.x, wp.y);
						scene.cameras?.main?.flash?.(160, 255, 244, 214);
					}
				};
				card.appendChild(tpBtn);
				sidePane.appendChild(card);
			});
		} else {
			const fallbackNote = document.createElement('div');
			fallbackNote.className = 'wm-sub-card visited';
			fallbackNote.innerHTML = `<div class="wm-sub-desc">Bấm vào ghim vùng trên bản đồ để dịch chuyển tức thì giữa 7 thế giới Scenic V3.</div>`;
			sidePane.appendChild(fallbackNote);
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
		let pinBlkState = {};
		try { pinBlkState = JSON.parse(localStorage.getItem('kktv_map_blocks_v1') || '{}') || {}; } catch { /* ignore */ }
		WORLD_MAPS.forEach((m) => {
			const isCurrent = m.key === currentKey;
			const gateStatus = getZoneGateStatus(m.zone);
			const unlocked = gateStatus.unlocked;
			const mInter = (getZoneMapBlocks(m.zone) || []).filter((b) => b.kind !== 'scenery');
			const doneBlocks = mInter.filter((b) => pinBlkState[b.id]?.opened || pinBlkState[b.id]?.readDate || pinBlkState[b.id]?.respawnAt || storyProgress.isChestOpened(b.id) || storyProgress.isRuneSolved(b.id)).length;
			const chestLeft = mInter.filter((b) => b.kind === 'chest' && !pinBlkState[b.id]?.opened && !storyProgress.isChestOpened(b.id)).length;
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
			pin.textContent = unlocked ? m.icon : '🔒';

			const tag = document.createElement('div');
			tag.className = 'wm-pin-tag';
			if (!unlocked) {
				tag.innerHTML = `<div class="wm-tag-name">🔒 ${m.name}</div><div class="wm-tag-meta">${gateStatus.shortText || m.unlockText}</div>`;
			} else {
				const wpTag = storyProgress.isWaypointUnlocked(m.zone) ? '✦' : '🔒';
				const extra = chestLeft > 0 ? ` · 📦${chestLeft}` : '';
				tag.innerHTML = `<div class="wm-tag-name">${wpTag} ${m.name}</div><div class="wm-tag-meta">${doneBlocks}/${mInter.length || 1} mốc${extra}${isCurrent ? ' · Ở đây' : ''}</div>`;
			}

			wrap.append(pin, tag);
			wrap.addEventListener('mouseenter', () => updateSign(m));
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
			} else {
				wrap.onclick = () => {
					const gt = gateStatus.guideTarget;
					hangingSign.innerHTML = `<div class="wm-sign-name">🔒 ${m.name} — ${gateStatus.shortText}</div>` +
						`<div class="wm-sign-sub">${gateStatus.guideHint || m.unlockText} ` +
						`<button type="button" class="wm-tp-btn" id="wm-gate-guide-btn" style="display:inline-block;width:auto;margin-left:8px;padding:3px 10px;">🧭 ${gt?.label || 'Mở Hồ Sơ Độ Kiếp'}</button></div>`;
					const gb = document.getElementById('wm-gate-guide-btn');
					if (gb) {
						gb.onclick = (ev) => {
							ev.stopPropagation();
							closeDomWorldMap();
							if (gt?.type === 'wilds' && gt.key) {
								scene.isTransitioning = true;
								scene.scene.stop(scene.scene.key);
								scene.scene.start('WildsScene', { wildsKey: gt.key, returnScene: currentKey });
							} else {
								openCultivatorProfileModal({ onClose: () => restoreGameFocus(scene) });
							}
						};
					}
				};
			}
			mapPane.appendChild(wrap);
		});

		box.append(mapPane, sidePane);
		frame.append(box, hangingSign);
		el.appendChild(frame);
		el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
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
	bg.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; toggleModal(); });
	mapBtn.on('pointerdown', () => { if (isAnyDomModalOpen() || wasModalClosedRecently(300)) return; toggleModal(); });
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
		if (layout && scene.cameras?.main) {
			const c = scene.cameras.main;
			camBox.setPosition(toMmX(c.scrollX + 640), toMmY(c.scrollY + 360));
		}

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
		if (window.__kktvOpenModal === openOverlayModal) delete window.__kktvOpenModal;
		scene.events.off('update', onUpdate);
		scene.input.keyboard.off('keydown-M', onKeyM);
		scene.input.keyboard.off('keydown-I', onKeyI);
		scene.input.keyboard.off('keydown-K', onKeyK);
		scene.input.keyboard.off('keydown-C', onKeyC);
		scene.input.keyboard.off('keydown-H', onKeyH);
		scene.input.keyboard.off('keydown-T', onKeyT);
	});

	return { minimapBg: bg, playerDot, toggleModal };
}

