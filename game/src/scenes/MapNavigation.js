import Phaser from 'phaser';
import { SAMPLE_ASSETS } from '../assetsManifest.js';
import { MONSTERS_BY_ZONE } from '../data/monsters.js';
import { ZONE_BANNERS } from '../storyData.js';
import { ZONE_SUBZONES, findSubzoneAt } from '../data/subzones.js';
import quests from '../quests.js';
import progress from '../progress.js';
import equipment from '../equipment.js';
import { storyProgress } from '../ui/cutscenes.js';

export const HERO_SPRITE_MAP = {
	hero_1: 'kiem_khach',
	hero_2: 'dao_si',
	hero_3: 'nu_hiep',
	hero_4: 'phap_su',
	hero_5: 'anh_ve',
};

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
		if (scene.isFlyingSword) return Math.round(baseSpeed * swordMult);
		const hold = Boolean(scene.shiftKey?.isDown);
		return (hold || scene.isSprintingToggle) ? Math.round(baseSpeed * sprintMult) : baseSpeed;
	};
	scene.isSprinting = () => Boolean(scene.shiftKey?.isDown || scene.isSprintingToggle || scene.isFlyingSword);

	// Reset camera sạch mỗi lần vào lại map (BUG-04)
	scene.isTransitioning = false;
	scene.inBattle = false;
	if (scene.cameras?.main) {
		scene.cameras.main.resetFX?.();
		scene.cameras.main.setZoom(1);
	}

	// Kiếm quang + mây dưới chân khi Ngự Kiếm Phi Hành
	const swordBlade = scene.add.rectangle(0, 0, 56, 7, 0x7dd3fc, 0.92).setStrokeStyle(1.5, 0xfef08a, 1).setDepth(5).setVisible(false);
	const swordCloud = scene.add.ellipse(0, 0, 68, 22, 0xe0f2fe, 0.55).setDepth(4).setVisible(false);
	scene.__disableFlyingSword = () => {
		scene.isFlyingSword = false;
		swordBlade.setVisible(false);
		swordCloud.setVisible(false);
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
	swordBtn.on('pointerdown', () => {
		scene.isFlyingSword = !scene.isFlyingSword;
		syncButtons();
	});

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

	// Bụi chạy / vệt kiếm quang nhẹ (pool giới hạn <= 14 hạt)
	ensureSprintDustTexture(scene);
	let dustTimer = 0;
	const dustPool = [];
	const spawnDust = (x, y, flying = false) => {
		if (dustPool.length > 14) return;
		const puff = scene.add
			.image(x, y - (flying ? 4 : 2), 'sprint_dust_puff')
			.setDepth(Math.max(5, y - 4))
			.setTint(flying ? 0x7dd3fc : 0xffffff)
			.setAlpha(flying ? 0.85 : 0.65)
			.setScale(flying ? 1.15 : 0.75);
		dustPool.push(puff);
		scene.tweens.add({
			targets: puff,
			y: y - (flying ? 12 : 10),
			scale: flying ? 1.85 : 1.45,
			alpha: 0,
			duration: flying ? 360 : 320,
			ease: 'Cubic.out',
			onComplete: () => {
				puff.destroy();
				const idx = dustPool.indexOf(puff);
				if (idx >= 0) dustPool.splice(idx, 1);
			},
		});
	};

	// Camera Culling tiết kiệm FPS (quét mỗi 120ms, chừa đệm 220px ngoài viewport)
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
			scene.isFlyingSword = !scene.isFlyingSword;
			syncButtons();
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
			swordBlade.setVisible(fw);
			swordCloud.setVisible(fw);
			if (fw) {
				const hover = Math.sin((time || 0) * 0.008) * 3;
				swordBlade.setPosition(scene.player.x, scene.player.y + 2 + hover).setDepth(Math.max(4, scene.player.y - 1));
				swordCloud.setPosition(scene.player.x, scene.player.y + 6 + hover).setDepth(Math.max(3, scene.player.y - 2));
				dustTimer += dt;
				if (dustTimer >= 60) {
					dustTimer = 0;
					spawnDust(scene.player.x, scene.player.y + 4, true);
				}
			} else if (sprinting) {
				dustTimer += dt;
				if (dustTimer >= 95 && scene.player.anims?.currentAnim?.key?.includes('walk')) {
					dustTimer = 0;
					spawnDust(scene.player.x, scene.player.y, false);
				}
			}
		}

		cullAccum += dt;
		if (cullAccum >= 120 && scene.cameras?.main) {
			cullAccum = 0;
			const v = scene.cameras.main.worldView;
			const pad = 260;
			const minX = v.x - pad;
			const maxX = v.x + v.width + pad;
			const minY = v.y - pad;
			const maxY = v.y + v.height + pad;
			const list = scene.cullables || [];
			for (let i = 0; i < list.length; i++) {
				const obj = list[i];
				if (!obj || !obj.active) continue;
				const inside = obj.x >= minX && obj.x <= maxX && obj.y >= minY && obj.y <= maxY;
				if (obj.visible !== inside) obj.setVisible(inside);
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
				}
			}
		}
	};

	scene.events.on('update', onPerfUpdate);
	scene.events.once('shutdown', () => {
		scene.events.off('update', onPerfUpdate);
		swordBlade.destroy();
		swordCloud.destroy();
		dustPool.forEach((p) => p?.destroy());
		dustPool.length = 0;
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
		const h = collapsed ? 28 : Math.max(66, qBody.height + 34);
		cardBg.height = h;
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
	// Giữ màu gốc sắc nét của nhân vật (KHÔNG nhuộm xanh/đỏ đè mặt tóc!)
	sprite.clearTint();
	if (scene.__heroEqLayers) {
		for (const l of scene.__heroEqLayers) l.sp?.destroy?.();
	}
	scene.__heroEqLayers = [];
	const heroId = getActiveHeroId(scene);
	const layers = equipment.getHeroEquipVisualLayers(heroId);
	const defs = [
		{ slot: 'canh', dx: 0, dy: -66, scale: 0.92, depthOff: -0.5 },
		{ slot: 'mu', dx: 0, dy: -116, scale: 0.44, depthOff: 0.4 },
		{ slot: 'vu_khi', dx: 26, dy: -46, scale: 0.56, depthOff: 0.5, angle: 24 },
		{ slot: 'ao', dx: -22, dy: -42, scale: 0.36, depthOff: 0.35 },
	];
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
			if (!sprite.active || !scene.__heroEqLayers) return;
			const fl = sprite.flipX ? -1 : 1;
			for (const l of scene.__heroEqLayers) {
				if (!l.sp?.active) continue;
				l.sp.setPosition(sprite.x + l.dx * fl, sprite.y + l.dy)
					.setFlipX(Boolean(sprite.flipX))
					.setAngle((l.angle || 0) * fl)
					.setDepth(sprite.depth + l.depthOff);
			}
		};
		scene.events.on('update', sync);
		scene.events.once('shutdown', () => {
			scene.events.off('update', sync);
			scene.__heroEqHooked = false;
			if (scene.__heroEqLayers) {
				for (const l of scene.__heroEqLayers) l.sp?.destroy?.();
				scene.__heroEqLayers = [];
			}
		});
	}
}

export function refreshHeroVisualEquipment(scene) {
	if (scene?.player) applyHeroVisualEquipment(scene, scene.player);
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
	{ key: 'SonMonPreviewScene', zone: 'son_mon', name: '⛩ Sơn Môn', teaser: 'Điểm khởi hành của mọi kiếm khách.', unlockText: 'Đã mở sẵn', x: 145, y: 245, color: 0xfbbf24 },
	{ key: 'TrucLamScene', zone: 'truc_lam', name: '🎋 Trúc Lâm', teaser: 'Tre ngả trong sương mờ.', unlockText: 'Hoàn tất mở đầu Sơn Môn', x: 270, y: 465, color: 0x34d399 },
	{ key: 'TangKinhCacScene', zone: 'tang_kinh_cac', name: '📚 Tàng Kinh Các', teaser: 'Một cửa sổ còn sáng đèn.', unlockText: 'Hạ Boss Trúc Yêu Vương', x: 465, y: 255, color: 0xf59e0b },
	{ key: 'TuyetSonScene', zone: 'tuyet_son', name: '❄️ Tuyết Sơn', teaser: 'Đỉnh núi trắng sau mây.', unlockText: 'Hạ Boss Tàng Kinh Hộ Pháp', x: 655, y: 465, color: 0x38bdf8 },
	{ key: 'MaVucScene', zone: 'ma_vuc', name: '🔥 Ma Vực', teaser: 'Ánh lửa đỏ cuối chân trời.', unlockText: 'Hạ Boss Băng Long', x: 875, y: 255, color: 0xef4444 },
	{ key: 'ThienGioiScene', zone: 'thien_gioi', name: '✨ Thiên Giới', teaser: 'Một bóng rồng giữa mây.', unlockText: 'Hạ Boss Ma Long', x: 1095, y: 430, color: 0xfef08a },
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
	SonMonPreviewScene: { x: 2200, y: 6320 },
	TrucLamScene: { x: 2400, y: 6320 },
	TangKinhCacScene: { x: 2400, y: 6320 },
	TuyetSonScene: { x: 2400, y: 6320 },
	MaVucScene: { x: 2400, y: 6320 },
	ThienGioiScene: { x: 2400, y: 6320 },
};

export function preloadOpenWorldAssets(scene) {
	for (const k of [
		'ow_cliff_rock', 'ow_cliff_ice', 'ow_cliff_lava', 'ow_cliff_jade',
		'ow_wall_ruin', 'ow_waypoint_pad', 'ow_signpost', 'ow_bridge_grand',
	]) {
		if (SAMPLE_ASSETS.obstacles?.[k] && !scene.textures.exists(k)) {
			scene.load.image(k, SAMPLE_ASSETS.obstacles[k]);
		}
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

export function attachMinimapAndWorldMap(scene, { worldW, worldH, portals = [], currentKey, features = [] }) {
	const mmW = 178;
	const mmH = 104;
	const mmX = 1260 - mmW;
	const mmY = 58;

	// Load 2K World Map scroll texture lazily without racing spawnPatrolMonsters (BUG-01)
	if (!scene.textures.exists('ui_world_map_scroll')) {
		scene.load.image('ui_world_map_scroll', SAMPLE_ASSETS.ui.world_map_scroll);
		safeQueueLoad(scene, () => {});
	}

	const bg = scene.add
		.rectangle(mmX, mmY, mmW, mmH, 0x0f172a, 0.86)
		.setOrigin(0, 0)
		.setStrokeStyle(1.8, 0xe6be5c, 0.95)
		.setScrollFactor(0)
		.setDepth(9150)
		.setInteractive({ useHandCursor: true });

	// Vẽ địa hình đặc trưng trên minimap (suối, cầu, đường chính)
	const mmG = scene.add.graphics().setScrollFactor(0).setDepth(9151);
	features.forEach((f) => {
		const fx = mmX + (f.x / worldW) * mmW;
		const fy = mmY + (f.y / worldH) * mmH;
		const fw = Math.max(2, (f.w / worldW) * mmW);
		const fh = Math.max(2, (f.h / worldH) * mmH);
		mmG.fillStyle(f.color, f.alpha ?? 0.78);
		mmG.fillRect(fx, fy, fw, fh);
	});
	// Lưới nhẹ cho dễ định vị
	mmG.lineStyle(1, 0x334155, 0.35);
	mmG.lineBetween(mmX + mmW / 2, mmY, mmX + mmW / 2, mmY + mmH);
	mmG.lineBetween(mmX, mmY + mmH / 2, mmX + mmW, mmY + mmH / 2);

	// Nhãn tên vùng ngay trên minimap
	scene.add
		.text(mmX + 5, mmY + 3, ZONE_MM_TITLE[currentKey] || currentKey, {
			fontSize: '10px',
			fontStyle: 'bold',
			color: '#fef08a',
			backgroundColor: 'rgba(15, 23, 42, 0.75)',
			padding: { x: 4, y: 1 },
		})
		.setScrollFactor(0)
		.setDepth(9155);

	portals.forEach((p) => {
		const px = mmX + Phaser.Math.Clamp(p.x / worldW, 0.04, 0.96) * mmW;
		const py = mmY + Phaser.Math.Clamp(p.y / worldH, 0.08, 0.92) * mmH;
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
		if (kind === 'bag' || kind === 'party') {
			ui.showBag100?.(() => {
				uiEl.style.display = 'none';
				refreshHeroVisualEquipment(scene);
			}, () => refreshHeroVisualEquipment(scene));
		}
		if (kind === 'skill') ui.showSkillTree?.(() => { uiEl.style.display = 'none'; });
	};
	quickBag.on('pointerdown', () => openOverlayModal('bag'));
	quickSkill.on('pointerdown', () => openOverlayModal('skill'));
	quickParty.on('pointerdown', () => openOverlayModal('party'));
	const onKeyI = () => openOverlayModal('bag');
	const onKeyK = () => openOverlayModal('skill');
	scene.input.keyboard.on('keydown-I', onKeyI);
	scene.input.keyboard.on('keydown-K', onKeyK);

	// World Map Overlay bằng HTML/CSS (tránh triệt để lỗi lệch hit-test của Phaser 3.55.2 Container — BUG-03)
	// Đồng thời hỗ trợ sương mù khám phá dần (Chương 16 / M5b) & phím Esc
	let modalOpen = false;
	const closeDomWorldMap = () => {
		modalOpen = false;
		const el = document.getElementById('worldmap-modal');
		if (el) el.remove();
	};
	const openDomWorldMap = () => {
		closeDomWorldMap();
		modalOpen = true;
		const el = document.createElement('div');
		el.id = 'worldmap-modal';
		el.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(8,12,22,0.86);display:flex;align-items:center;justify-content:center;font-family:"Noto Serif",Georgia,serif;pointer-events:auto;';
		const box = document.createElement('div');
		box.style.cssText = 'position:relative;width:min(1180px,95vw);height:min(620px,88vh);display:grid;grid-template-columns:1fr 330px;background:#1B1E2B;border:2px solid #C9A24B;border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,0.72);overflow:hidden;';
		const mapPane = document.createElement('div');
		mapPane.style.cssText = 'position:relative;background:linear-gradient(135deg,#1B1E2B 0%,#141824 100%) url("assets/ui/world_map_scroll.png") center/cover no-repeat;overflow:hidden;';
		const header = document.createElement('div');
		header.style.cssText = 'position:absolute;top:14px;left:18px;right:18px;display:flex;align-items:center;justify-content:space-between;z-index:3;';
		header.innerHTML = `<div style="background:rgba(27,30,43,0.92);border:1.5px solid #C9A24B;border-radius:8px;padding:7px 14px;color:#F6EFD9;font-size:16px;font-weight:700;">🗺️ Bản Đồ Thế Giới — 6 Khu Vực</div>`;
		mapPane.appendChild(header);
		const sidePane = document.createElement('div');
		sidePane.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:14px;background:rgba(15,19,30,0.97);border-left:2px solid #C9A24B;overflow-y:auto;';
		const sideHead = document.createElement('div');
		sideHead.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(201,162,75,0.4);padding-bottom:8px;';
		const curZoneKey = WORLD_MAPS.find((m) => m.key === currentKey)?.zone || 'son_mon';
		sideHead.innerHTML = `<div style="color:#fde68a;font-size:15px;font-weight:700;">📍 Phân khu: ${ZONE_MM_TITLE[currentKey] || curZoneKey}</div>`;
		const closeBtn = document.createElement('button');
		closeBtn.textContent = '✕ [Esc]';
		closeBtn.style.cssText = 'min-height:32px;padding:0 10px;background:rgba(127,29,29,0.95);color:#fee2e2;border:1.5px solid #fca5a5;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;';
		closeBtn.onclick = closeDomWorldMap;
		sideHead.appendChild(closeBtn);
		sidePane.appendChild(sideHead);
		const subList = ZONE_SUBZONES[curZoneKey] || [];
		subList.forEach((sz, idx) => {
			const visited = idx === 0 || storyProgress.isSubzoneVisited(sz.id);
			const card = document.createElement('div');
			card.style.cssText = `padding:9px 10px;border-radius:10px;border:1.5px solid ${visited ? '#C9A24B' : '#475569'};background:rgba(27,30,43,0.92);display:flex;flex-direction:column;gap:4px;`;
			card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><b style="color:${visited ? '#fef08a' : '#cbd5e1'};font-size:13.5px;">${idx + 1}. ${sz.name}</b><span style="font-size:11px;padding:1px 6px;border-radius:6px;background:${sz.safe ? '#14532d' : '#7f1d1d'};color:#F6EFD9;white-space:nowrap;">${sz.recLevel}</span></div><div style="font-size:12px;line-height:1.4;color:#cbd5e1;">${sz.desc}</div>`;
			const tpBtn = document.createElement('button');
			tpBtn.textContent = visited ? '⚡ Dịch chuyển nhanh' : '⚡ Tới điểm mốc (chưa khám phá)';
			tpBtn.style.cssText = 'margin-top:4px;min-height:30px;padding:3px 10px;border-radius:7px;border:1.2px solid #C9A24B;background:#262c40;color:#fde68a;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;text-align:center;';
			tpBtn.onmouseenter = () => { tpBtn.style.background = '#C9A24B'; tpBtn.style.color = '#1B1E2B'; };
			tpBtn.onmouseleave = () => { tpBtn.style.background = '#262c40'; tpBtn.style.color = '#fde68a'; };
			tpBtn.onclick = () => {
				closeDomWorldMap();
				if (scene.player && (sz.spawn || sz.teleport)) {
					const dest = sz.spawn || sz.teleport;
					storyProgress.markSubzoneVisited(sz.id);
					scene.player.setPosition(dest.x, dest.y);
					scene.cameras?.main?.flash?.(180, 255, 244, 214);
					scene.__forceSubzoneCheck?.();
				}
			};
			card.appendChild(tpBtn);
			sidePane.appendChild(card);
		});

		// SVG đường nối 6 vùng
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('viewBox', '0 0 1280 720');
		svg.setAttribute('preserveAspectRatio', 'none');
		svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;';
		for (let i = 0; i < WORLD_MAPS.length - 1; i++) {
			const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
			ln.setAttribute('x1', String(WORLD_MAPS[i].x));
			ln.setAttribute('y1', String(WORLD_MAPS[i].y));
			ln.setAttribute('x2', String(WORLD_MAPS[i + 1].x));
			ln.setAttribute('y2', String(WORLD_MAPS[i + 1].y));
			ln.setAttribute('stroke', '#C9A24B');
			ln.setAttribute('stroke-width', '5');
			ln.setAttribute('stroke-dasharray', '10 6');
			ln.setAttribute('opacity', '0.85');
			svg.appendChild(ln);
		}
		mapPane.appendChild(svg);

		// 6 nút vùng (có sương mù khám phá dần nếu khóa)
		WORLD_MAPS.forEach((m) => {
			const isCurrent = m.key === currentKey;
			const unlocked = isZoneUnlocked(m.zone);
			const btn = document.createElement('button');
			const pctX = (m.x / 1280) * 100;
			const pctY = (m.y / 720) * 100;
			const hex = '#' + m.color.toString(16).padStart(6, '0');
			btn.style.cssText = `position:absolute;left:${pctX}%;top:${pctY}%;transform:translate(-50%,-50%);min-width:112px;max-width:148px;min-height:52px;padding:6px 8px;border-radius:11px;border:2px solid ${isCurrent ? '#ffffff' : unlocked ? hex : '#64748b'};background:${unlocked ? 'rgba(27,30,43,0.94)' : 'rgba(15,23,42,0.90)'};color:${unlocked ? '#F6EFD9' : '#cbd5e1'};cursor:${unlocked ? 'pointer' : 'not-allowed'};z-index:2;box-shadow:0 8px 24px rgba(0,0,0,0.45);text-align:center;font-family:inherit;white-space:nowrap;`;
			if (!unlocked) {
				btn.innerHTML = `<div style="font-size:12.5px;font-weight:700;">☁ ???</div><div style="font-size:10.5px;color:#94a3b8;margin-top:2px;white-space:normal;">${m.teaser}</div><div style="font-size:10px;color:#fbbf24;margin-top:2px;white-space:normal;">Mở: ${m.unlockText}</div>`;
			} else {
				btn.innerHTML = `<div style="font-size:12.5px;font-weight:700;color:${isCurrent ? '#fef08a' : '#F6EFD9'};">${m.name}</div><div style="font-size:10.5px;color:${isCurrent ? '#86efac' : '#C9A24B'};margin-top:2px;">${isCurrent ? 'Đang ở đây' : 'Nhấn để tới'}</div>`;
				btn.onclick = () => {
					closeDomWorldMap();
					if (isCurrent) return;
					scene.isTransitioning = true;
					scene.switchingMap = true;
					const uiEl = document.getElementById('ui');
					if (uiEl) uiEl.style.display = 'none';
					scene.scene.start(m.key, { from: currentKey });
				};
			}
			mapPane.appendChild(btn);
		});

		const foot = document.createElement('div');
		foot.style.cssText = 'position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(27,30,43,0.92);border:1px solid #C9A24B;border-radius:8px;padding:5px 12px;color:#e2e8f0;font-size:12px;z-index:3;max-width:92%;text-align:center;white-space:normal;';
		foot.textContent = 'Chọn phân khu bên phải để dịch chuyển nhanh!';
		mapPane.appendChild(foot);
		box.append(mapPane, sidePane);

		el.appendChild(box);
		el.addEventListener('click', (ev) => {
			if (ev.target === el) closeDomWorldMap();
		});
		document.body.appendChild(el);
	};

	const toggleModal = () => {
		if (modalOpen) closeDomWorldMap();
		else openDomWorldMap();
	};
	bg.on('pointerdown', toggleModal);
	mapBtn.on('pointerdown', toggleModal);
	const onKeyM = () => toggleModal();
	const onKeyEsc = (ev) => {
		if (ev.key === 'Escape' && modalOpen) closeDomWorldMap();
	};
	scene.input.keyboard.on('keydown-M', onKeyM);
	window.addEventListener('keydown', onKeyEsc);

	const onUpdate = () => {
		if (!scene.player) return;
		const px = mmX + Phaser.Math.Clamp(scene.player.x / worldW, 0.03, 0.97) * mmW;
		const py = mmY + Phaser.Math.Clamp(scene.player.y / worldH, 0.06, 0.94) * mmH;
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
				d.setPosition(
					mmX + Phaser.Math.Clamp(e.spr.x / worldW, 0.04, 0.96) * mmW,
					mmY + Phaser.Math.Clamp(e.spr.y / worldH, 0.08, 0.92) * mmH
				);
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
		window.removeEventListener('keydown', onKeyEsc);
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
					const uiEl = document.getElementById('ui');
					if (uiEl) uiEl.style.display = '';
					scene.switchingMap = true;
					scene.scene.stop(scene.scene.key);
					scene.scene.wake('BattleScene');
					if (battle?.game?.startSoloMonster) {
						battle.game.startSoloMonster(monster, scene.scene.key, {
							group,
							patrolId,
							returnPos,
							safePos,
						});
					} else if (battle?.game?.backToLobby) {
						battle.game.backToLobby();
					}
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
		for (const e of activeEntries) {
			if (!e.active || !e.spr?.active) continue;
			let nx = e.spr.x + e.dir * e.speed * dt;
			if (nx >= e.maxX) { nx = e.maxX; e.dir = -1; }
			else if (nx <= e.minX) { nx = e.minX; e.dir = 1; }
			const rx = Math.round(nx);
			e.spr.x = rx;
			e.spr.setFlipX(e.dir < 0);
			e.sh.x = rx;
			e.tag.x = rx;
			e.dustT += dt;
			if (e.spr.visible && e.dustT >= 0.42) {
				e.dustT = 0;
				const puff = scene.add.image(rx - e.dir * 8, e.spr.y - 2, 'sprint_dust_puff').setDepth(Math.max(4, e.spr.y - 3)).setAlpha(0.5).setScale(e.isBoss ? 0.9 : 0.6);
				scene.tweens.add({ targets: puff, y: e.spr.y - 10, alpha: 0, scale: 1.25, duration: 300, onComplete: () => puff.destroy() });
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

// Helper dùng chung cho M9-M12 (Tàng Kinh Các, Tuyết Sơn, Ma Vực, Thiên Giới):
// Gắn 5 NPC (hỗ trợ cả sprite đơn `imgKey` vẽ qua Flow lẫn spritesheet cũ, ẩn/hiện tên khi <= 140px hoặc hover),
// 3 rương kho báu (hỗ trợ ảnh rương đóng/mở `imgKey`/`openKey`, lưu localStorage) + 1 ngách ẩn.
export function populateZoneNpcsAndSecrets(scene, { zoneKey, npcs = [], chests = [] } = {}) {
	const spriteKeys = new Set();
	const imgKeys = new Set();
	for (const n of npcs) {
		if (n.imgKey && SAMPLE_ASSETS.npcStand?.[n.imgKey]) {
			if (!scene.textures.exists(n.imgKey)) imgKeys.add({ key: n.imgKey, path: SAMPLE_ASSETS.npcStand[n.imgKey] });
			continue;
		}
		const k = n.sheetKey || 'su_phu_sheet';
		if (!scene.textures.exists(k)) spriteKeys.add(k);
	}
	for (const c of chests) {
		if (c.imgKey && SAMPLE_ASSETS.obstacles?.[c.imgKey] && !scene.textures.exists(c.imgKey)) {
			imgKeys.add({ key: c.imgKey, path: SAMPLE_ASSETS.obstacles[c.imgKey] });
		}
		if (c.openKey && SAMPLE_ASSETS.obstacles?.[c.openKey] && !scene.textures.exists(c.openKey)) {
			imgKeys.add({ key: c.openKey, path: SAMPLE_ASSETS.obstacles[c.openKey] });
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
	const loadedPaths = new Set();
	for (const it of imgKeys) {
		if (loadedPaths.has(it.key)) continue;
		loadedPaths.add(it.key);
		scene.load.image(it.key, it.path);
	}

	const npcEntries = [];
	const buildAll = () => {
		if (!scene.sys) return;
		const notify = (msg) => {
			if (scene.showNotice) scene.showNotice(msg);
			else if (scene.showBanner) scene.showBanner(msg);
		};
		for (const n of npcs) {
			const useStandImg = Boolean(n.imgKey && scene.textures.exists(n.imgKey));
			const tex = useStandImg ? n.imgKey : (scene.textures.exists(n.sheetKey || 'su_phu_sheet') ? (n.sheetKey || 'su_phu_sheet') : 'su_phu_sheet');
			const frame = tex === 'su_phu_sheet' ? 0 : 2;
			const baseScale = useStandImg ? (n.scale || 2) : (n.scale || 1.9);
			const sh = addContactShadow(scene, n.x, n.y - 2, 46, 14, n.y - 1);
			const spr = useStandImg
				? scene.add.image(n.x, n.y, tex).setOrigin(0.5, 1).setScale(baseScale).setFlipX(Boolean(n.flip)).setDepth(n.y).setInteractive({ useHandCursor: true })
				: scene.add.sprite(n.x, n.y, tex, frame).setOrigin(0.5, 1).setScale(baseScale).setFlipX(Boolean(n.flip)).setDepth(n.y).setInteractive({ useHandCursor: true });
			const tag = scene.add
				.text(n.x, n.y - 118, n.name, {
					fontFamily: '"Noto Serif", Georgia, serif',
					fontSize: '13px',
					fontStyle: 'bold',
					color: '#F6EFD9',
					backgroundColor: 'rgba(27,30,43,0.92)',
					padding: { x: 7, y: 2 },
				})
				.setOrigin(0.5, 1)
				.setDepth(2250)
				.setVisible(false);
			spr.on('pointerover', () => tag.setVisible(true));
			spr.on('pointerout', () => {
				if (scene.player && Phaser.Math.Distance.Between(scene.player.x, scene.player.y, n.x, n.y) > 140) tag.setVisible(false);
			});
			const trigger = () => {
				if (n.event) {
					quests.recordEvent(n.event);
					scene.zoneHud?.refresh?.();
				}
				if (typeof n.onInteract === 'function') n.onInteract(notify);
				else notify(n.dialog);
			};
			spr.on('pointerdown', trigger);
			if (scene.interactables) {
				scene.interactables.push({
					id: n.id,
					x: n.x,
					y: n.y,
					radius: 98,
					label: `[E] ${n.name}`,
					prompt: `[E] hoặc Click: ${n.name}`,
					callback: trigger,
					onTrigger: trigger,
					target: spr,
				});
			}
			npcEntries.push({ x: n.x, y: n.y, spr, sh, tag, baseScale, ph: n.x * 0.01 });
		}

		for (const c of chests) {
			const isOpened = storyProgress.isChestOpened(c.id);
			const useChestImg = Boolean(c.imgKey && scene.textures.exists(c.imgKey));
			if (isOpened) {
				if (c.openKey && scene.textures.exists(c.openKey)) {
					addContactShadow(scene, c.x, c.y - 2, 54, 15, c.y - 3);
					scene.add.image(c.x, c.y, c.openKey).setOrigin(0.5, 1).setScale(1.0).setDepth(c.y);
				}
				continue;
			}
			if (useChestImg) addContactShadow(scene, c.x, c.y - 2, 54, 15, c.y - 3);
			const spr = useChestImg
				? scene.add.image(c.x, c.y, c.imgKey).setOrigin(0.5, 1).setScale(1.0).setDepth(c.y).setInteractive({ useHandCursor: true })
				: scene.add.text(c.x, c.y - 10, c.icon || '📦', { fontSize: '28px' }).setOrigin(0.5, 1).setDepth(c.y).setInteractive({ useHandCursor: true });
			if (!useChestImg) scene.tweens.add({ targets: spr, y: c.y - 18, duration: 920, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
			let opened = false;
			const open = () => {
				if (opened) return;
				opened = true;
				storyProgress.markChestOpened(c.id);
				if (useChestImg && c.openKey && scene.textures.exists(c.openKey)) spr.setTexture(c.openKey);
				else spr.destroy();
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

	const onTick = () => {
		if (!scene.player) return;
		const t = performance.now() * 0.0028;
		for (const e of npcEntries) {
			const d = Phaser.Math.Distance.Between(scene.player.x, scene.player.y, e.x, e.y);
			e.tag.setVisible(d <= 140);
			e.spr.setScale(e.baseScale, e.baseScale + Math.sin(t + e.ph) * 0.02);
		}
	};
	scene.events.on('update', onTick);
	scene.events.once('shutdown', () => scene.events.off('update', onTick));

	if (spriteKeys.size > 0 || loadedPaths.size > 0) safeQueueLoad(scene, buildAll);
	else buildAll();
}

// Danh lam thắng cảnh thác nước sống động: bọt nước tung, gợn sóng đồng tâm & Camera Culling
export function addLivingWaterfall(scene, { x, y, texKey, scale = 1.25, foamColor = 0xe0f2fe, mistColor = 0xffffff } = {}) {
	if (!scene.textures.exists(texKey)) return null;
	const sh = addContactShadow(scene, x, y - 2, 160 * scale, 34 * scale, y - 4);
	const spr = scene.add.image(x, y, texKey).setOrigin(0.5, 1).setScale(scale).setDepth(y);
	if (!scene.cullables) scene.cullables = [];
	scene.cullables.push(sh, spr);

	// Gợn sóng ở chân thác
	const ripple = scene.add.ellipse(x, y - 6, 84 * scale, 22 * scale, foamColor, 0.24).setDepth(y + 1);
	ripple.setStrokeStyle(2, mistColor, 0.7);
	scene.tweens.add({ targets: ripple, scaleX: 1.28, scaleY: 1.22, alpha: 0.08, duration: 1450, repeat: -1, ease: 'Sine.out' });
	scene.cullables.push(ripple);

	// Bọt nước rơi dọc thân thác (giới hạn 8 hạt nhẹ)
	const texDot = 'wf_foam_dot';
	if (!scene.textures.exists(texDot)) {
		const g = scene.make.graphics({ add: false });
		g.fillStyle(0xffffff, 1);
		g.fillCircle(4, 4, 4);
		g.generateTexture(texDot, 8, 8);
		g.destroy();
	}
	const ps = scene.add.particles(texDot).setDepth(y + 2);
	const em = ps.createEmitter({
		x: { min: x - 34 * scale, max: x + 34 * scale },
		y: { min: y - 92 * scale, max: y - 10 },
		speedY: { min: 48, max: 95 },
		speedX: { min: -14, max: 14 },
		lifespan: 700,
		frequency: 120,
		maxParticles: 14,
		scale: { start: 0.75, end: 0.2 },
		alpha: { start: 0.72, end: 0 },
		tint: [foamColor, mistColor],
	});
	scene.events.once('shutdown', () => {
		em?.stop?.();
		ps?.destroy?.();
	});
	return spr;
}

// Hệ thống 5 phân khu cho mỗi vùng: banner tên + mô tả (mờ sau 3s), bia tương tác từng phân khu, lưu visitedSubzones
export function attachSubzoneSystem(scene, zoneKey) {
	const list = ZONE_SUBZONES[zoneKey] || [];
	if (!list.length) return;
	if (list[0]) storyProgress.markSubzoneVisited(list[0].id);

	// Banner phân khu gọn phía trên (tự mờ sau 3s)
	const wrap = scene.add.container(640, 128).setScrollFactor(0).setDepth(9380).setAlpha(0);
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

	let lastId = null;
	const showSubBanner = (sz) => {
		title.setText(`📍 ${sz.name} · ${sz.recLevel}`);
		desc.setText(sz.desc);
		scene.tweens.killTweensOf(wrap);
		wrap.setAlpha(0).setY(120);
		scene.tweens.add({ targets: wrap, alpha: 1, y: 128, duration: 260, ease: 'Cubic.out' });
		scene.tweens.add({ targets: wrap, alpha: 0, delay: 3000, duration: 500, ease: 'Cubic.in' });
	};

	const notify = (msg) => {
		if (scene.showNotice) scene.showNotice(msg);
		else if (scene.showBanner) scene.showBanner(msg);
		else if (scene.showToastBanner) scene.showToastBanner(msg);
	};

	// Đặt bia thông tin & Bệ Truyền Tống (ow_waypoint_pad) cho từng phân khu
	const placeSteles = () => {
		if (!scene.sys) return;
		const useSteleImg = scene.textures.exists('lm_stele_lore');
		const useWpImg = scene.textures.exists('ow_waypoint_pad');
		for (const sz of list) {
			if (sz.teleport && useWpImg) {
				const pad = scene.add.image(sz.teleport.x, sz.teleport.y, 'ow_waypoint_pad')
					.setOrigin(0.5, 0.5).setScale(0.95).setDepth(10);
				if (scene.cullables) scene.cullables.push(pad);
			}
			if (!sz.stele) continue;
			const { x, y, title: stTitle, lines } = sz.stele;
			const sh = addContactShadow(scene, x, y - 2, 54, 15, y - 3);
			const spr = useSteleImg
				? scene.add.image(x, y, 'lm_stele_lore').setOrigin(0.5, 1).setScale(0.92).setDepth(y).setInteractive({ useHandCursor: true })
				: scene.add.text(x, y, '🪨', { fontSize: '26px' }).setOrigin(0.5, 1).setDepth(y).setInteractive({ useHandCursor: true });
			const trigger = () => notify(`📜 ${stTitle}: ${lines.join(' ')}`);
			spr.on('pointerdown', trigger);
			if (scene.cullables) scene.cullables.push(sh, spr);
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
